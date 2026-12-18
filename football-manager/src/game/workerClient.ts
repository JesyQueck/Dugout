import {BALANCE} from '../config/balance.js';
import {simulateFast} from '../simulation/match/fast.js';
import {MatchEngine} from '../simulation/match/engine.js';
import {report,mainThreadPreferred,setStrategy} from './diagnostics.js';
import type { EngineEvent, EngineResult, MatchInput, MatchState, Side, TeamStats, PlayerStats } from '../simulation/match/types.js';
import type { Tactics,RoleId } from '../data/types.js';
declare const __MATCH_WORKER_SOURCE__:string;
declare const __MATCH_WORKER_FILE__:string;
export interface MatchView {state:MatchState;stats:Record<Side,TeamStats>;players:Record<string,PlayerStats>;events:EngineEvent[];result?:EngineResult}
type Command={type:string;fields:Record<string,any>};
type Strategy='file'|'blob'|'main';
let remembered:Strategy|undefined;
export function resetWorkerStrategy(){remembered=undefined;}
const yieldUI=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
/** Process bounded ticks, yielding after ~8ms. An individual engine tick is not preemptible. */
async function runSliced(engine:MatchEngine,end:number,stopOnKey=false){const initial=engine.result.events.length;let clock=performance.now();while(engine.state.phase!=='full-time'&&engine.state.time<end){engine.runUntil(Math.min(end,engine.state.time+0.5));if(stopOnKey&&engine.result.events.slice(initial).some(e=>e.key))break;if(performance.now()-clock>=8){await yieldUI();clock=performance.now();}}}
class LocalEngine {
 private engine?:MatchEngine;private offset=0;
 private view():MatchView {if(!this.engine)throw Error('No match started');const e=this.engine,events=e.result.events.slice(this.offset);this.offset=e.result.events.length;return structuredClone({state:e.state,stats:e.liveStats(),players:e.livePlayers(),events,result:e.state.phase==='full-time'?e.finish():undefined});}
 async execute(command:Command,progress?:(done:number,total:number)=>void):Promise<any>{const {type,fields:f}=command;
  if(type==='batch-fast'){const results=[];for(const item of f.inputs){const r=simulateFast(item.input);results.push({leagueId:item.leagueId,fixtureId:item.fixtureId,homeScore:r.homeScore,awayScore:r.awayScore});if(results.length%BALANCE.worldCompetitions.fastBatchProgressEvery===0||results.length===f.inputs.length){progress?.(results.length,f.inputs.length);await yieldUI();}}return results;}
  if(type==='batch'){const results=[];for(const item of f.inputs){const engine=new MatchEngine(item.input);await runSliced(engine,Infinity);results.push({fixtureId:item.fixtureId,result:engine.finish()});progress?.(results.length,f.inputs.length);await yieldUI();}return results;}
  if(type==='start'){this.engine=new MatchEngine(f.input);this.offset=0;return this.view();}const engine=this.engine;if(!engine)throw Error('No match started');
  if(type==='next')await runSliced(engine,Infinity,true);else if(type==='run'||type==='finish')await runSliced(engine,type==='run'?f.until:Infinity);else if(type==='tactics')engine.applyTactics(f.side,f.tactics);else if(type==='sub')engine.makeSubstitution(f.side,f.out,f.incoming);else if(type==='role')engine.changeRole(f.playerId,f.role);else if(type==='talk')engine.teamTalk(f.side,f.talk);else throw Error('Unknown command '+type);return this.view();
 }
}
export class MatchWorker {
 private worker?:Worker;private serial=0;private fallback=false;private local?:LocalEngine;private history:Command[]=[];private timeoutMs=15000;private ready:Promise<void>;private failure?:{step:string;error:unknown};private announced=false;
 private waiting=new Map<number,{resolve:(v:any)=>void;reject:(e:Error)=>void;progress?:(done:number,total:number)=>void;timer:ReturnType<typeof setTimeout>}>();
 constructor(){this.ready=this.initialize();}
 private async initialize(){if(mainThreadPreferred()){this.useMain();setStrategy('main thread (user selected)');return;}
  const available:Strategy[]=__MATCH_WORKER_FILE__?['file','blob']:['blob'];const order=remembered&&remembered!=='main'&&available.includes(remembered)?[remembered,...available.filter(x=>x!==remembered)]:remembered==='main'?[]:available;
  for(const kind of order){let blobUrl='';try{if(typeof Worker==='undefined')throw Error('Web Workers are not supported');const url=kind==='file'?new URL(__MATCH_WORKER_FILE__,document.baseURI).href:(blobUrl=URL.createObjectURL(new Blob([__MATCH_WORKER_SOURCE__],{type:'text/javascript'})));this.worker=new Worker(url);this.attach();const pong=await this.runWorker({type:'ping',fields:{}},undefined,1800);if(pong!=='pong')throw Error('Invalid worker ping reply');remembered=kind;setStrategy(kind==='file'?'worker.js file':'inline Blob worker');if(this.failure){report(this.failure.step,this.failure.error,'recovered');this.failure=undefined;}return;}catch(error){this.failure={step:`${kind} worker startup`,error};this.worker?.terminate();this.worker=undefined;}finally{if(blobUrl)URL.revokeObjectURL(blobUrl);}}
  this.useMain();remembered='main';setStrategy('main thread (worker restricted)');}
 private attach(){const w=this.worker!;w.onmessage=({data})=>{const p=this.waiting.get(data.id);if(!p)return;if(data.progress){clearTimeout(p.timer);p.timer=setTimeout(()=>{this.waiting.delete(data.id);p.reject(Error('Worker timed out receiving progress'));},this.timeoutMs);p.progress?.(data.progress.done,data.progress.total);return;}clearTimeout(p.timer);this.waiting.delete(data.id);if(data.ok)p.resolve(data.payload);else{const e=new Error(data.error?.message||data.error||'Worker engine error');if(data.error?.stack)e.stack=data.error.stack;p.reject(e);}};w.onerror=(e)=>{const error=new Error(`${e.message||'Worker failed to load'} (${e.filename||'unknown source'}:${e.lineno||0}:${e.colno||0})`);for(const p of this.waiting.values()){clearTimeout(p.timer);p.reject(error);}this.waiting.clear();};w.onmessageerror=()=>{for(const p of this.waiting.values()){clearTimeout(p.timer);p.reject(Error('Could not deserialize worker response'));}this.waiting.clear();};}
 private useMain(){this.fallback=true;this.local=new LocalEngine();this.worker?.terminate();this.worker=undefined;}
 private recovered(){if(this.failure){report(this.failure.step,this.failure.error,'recovered');this.failure=undefined;}if(!this.announced){this.announced=true;globalThis.dispatchEvent(new CustomEvent('manager-fallback',{detail:{preferred:mainThreadPreferred()}}));}}
 private runWorker(command:Command,progress?:(done:number,total:number)=>void,timeout=this.timeoutMs):Promise<any>{return new Promise((resolve,reject)=>{const id=++this.serial;const timer=setTimeout(()=>{this.waiting.delete(id);reject(Error(`Worker timed out during ${command.type}`));},timeout);this.waiting.set(id,{resolve,reject,progress,timer});try{this.worker!.postMessage({id,type:command.type,...command.fields});}catch(e){clearTimeout(timer);this.waiting.delete(id);reject(e);}});}
 private async send<T>(type:string,fields:Record<string,any>={},progress?:(done:number,total:number)=>void):Promise<T>{await this.ready;let copy=fields;try{copy=structuredClone(fields);}catch(error){this.failure={step:`Cloning input for ${type}`,error};this.useMain();remembered='main';setStrategy('main thread (uncloneable input)');try{for(const previous of this.history)await this.local!.execute(previous);}catch(replayError){report('Replaying match on main thread',replayError);throw replayError;}}const cmd={type,fields:copy};
  if(!this.fallback){try{const result=await this.runWorker(cmd,progress);if(type!=='batch'&&type!=='batch-fast')this.history.push(cmd);return result;}catch(error){this.failure={step:`Worker ${type}: sending, running or receiving`,error};this.useMain();remembered='main';setStrategy('main thread (worker restricted)');try{for(const previous of this.history)await this.local!.execute(previous);}catch(error){report('Replaying match on main thread',error);throw error;}}}
  try{const result=await this.local!.execute(cmd,progress);if(type!=='batch'&&type!=='batch-fast')this.history.push(cmd);this.recovered();return result;}catch(error){report(`Main-thread fallback: ${type}`,error);throw error;}}
 start(input:MatchInput){return this.send<MatchView>('start',{input});}next(){return this.send<MatchView>('next');}run(until:number){return this.send<MatchView>('run',{until});}finish(){return this.send<MatchView>('finish');}
 tactics(side:Side,tactics:Tactics){return this.send<MatchView>('tactics',{side,tactics});}sub(side:Side,out:string,incoming:string){return this.send<MatchView>('sub',{side,out,incoming});}role(playerId:string,role:RoleId){return this.send<MatchView>('role',{playerId,role});}talk(side:Side,talk:'encourage'|'calm'|'demand'){return this.send<MatchView>('talk',{side,talk});}
 batch(inputs:{fixtureId:string;input:MatchInput}[],progress:(done:number,total:number)=>void){return this.send<{fixtureId:string;result:EngineResult}[]>('batch',{inputs},progress);}
 batchFast(inputs:{leagueId:string;fixtureId:string;input:MatchInput}[],progress:(done:number,total:number)=>void){return this.send<{leagueId:string;fixtureId:string;homeScore:number;awayScore:number}[]>('batch-fast',{inputs},progress);}
 close(){this.worker?.terminate();for(const p of this.waiting.values()){clearTimeout(p.timer);p.reject(Error('Worker closed'));}this.waiting.clear();}
}
