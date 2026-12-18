/** Pure, ID-based competition format and knockout helpers; no UI or persistence. */
import {roundRobin} from './competition.js';
import type {Pairing} from './competition.js';
import {Random} from '../match/random.js';

export interface CompetitionStage {id:string; fixtures:Pairing[]}
export interface KnockoutMatch {homeId:string;awayId:string}
export type TieOutcome = {kind:'winner';winnerId:string;decidedBy:'regulation'|'replay'|'extra-time'|'penalties'}|{kind:'replay'}|{kind:'extra-time'}|{kind:'penalties'};
export interface Score {home:number;away:number}
export interface TieInput {homeId:string;awayId:string;regulation:Score;replayAllowed:boolean;replay?:Score;extraTime?:Score;penalties?:Score}
function unique(ids:readonly string[]):void{if(ids.length<2||new Set(ids).size!==ids.length||ids.some(id=>!id))throw Error('Clubs must be unique, non-empty IDs');}
function scoreValid(score:Score):boolean{return Number.isInteger(score.home)&&Number.isInteger(score.away)&&score.home>=0&&score.away>=0;}
/** Deterministic competition stages for independently scheduled conferences. */
export function conferenceStages(conferences:readonly (readonly string[])[],legs:number):CompetitionStage[]{
 const all=conferences.flat();unique(all);if(conferences.length<2)throw Error('At least two conferences required');
 return conferences.map((ids,index)=>({id:`conference-${index+1}`,fixtures:roundRobin(ids,legs)}));
}
/** Schedule split groups from a completed regular-season ordering. Group sizes must cover every club. */
export function splitStages(rankedIds:readonly string[],groupSizes:readonly number[],legs:number):CompetitionStage[]{
 unique(rankedIds);if(groupSizes.length<2||groupSizes.some(x=>!Number.isInteger(x)||x<2)||groupSizes.reduce((a,b)=>a+b,0)!==rankedIds.length)throw Error('Invalid split group sizes');
 let cursor=0;return groupSizes.map((size,index)=>{const members=rankedIds.slice(cursor,cursor+size);cursor+=size;return {id:`split-${index+1}`,fixtures:roundRobin(members,legs)};});
}
/** Independent opening and closing league phases; caller determines qualifiers and playoffs. */
export function aperturaClausuraStages(clubIds:readonly string[],legsPerStage:number):CompetitionStage[]{
 unique(clubIds);return [{id:'apertura',fixtures:roundRobin(clubIds,legsPerStage)},{id:'clausura',fixtures:roundRobin([...clubIds].reverse(),legsPerStage)}];
}
/** Seeded knockout draw. Odd fields receive a bye selected by the draw. */
export function drawKnockout(clubIds:readonly string[],seed:number):{matches:KnockoutMatch[];byes:string[]}{
 unique(clubIds);const ids=[...clubIds],rng=new Random(seed);
 for(let i=ids.length-1;i>0;i--){const j=rng.int(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}
 const byes=ids.length%2?[ids.pop()!]:[],matches:KnockoutMatch[]=[];
 for(let i=0;i<ids.length;i+=2)matches.push({homeId:ids[i],awayId:ids[i+1]});return {matches,byes};
}
/** Resolve caller-supplied match scores; extra time and penalties are separate score segments.
 * Replay scores use replay home/away order, which is the reverse of the original match. */
export function resolveTie(input:TieInput):TieOutcome {
 if(!input.homeId||!input.awayId||input.homeId===input.awayId||!scoreValid(input.regulation)||[input.replay,input.extraTime,input.penalties].some(s=>s&&!scoreValid(s)))throw Error('Invalid tie or score');
 if(input.replay&&!input.replayAllowed)throw Error('Replay not allowed');
 const winner=(score:Score,home:string,away:string,decidedBy:'regulation'|'replay'|'extra-time'|'penalties'):TieOutcome=>({kind:'winner',winnerId:score.home>score.away?home:away,decidedBy});
 if(input.regulation.home!==input.regulation.away){if(input.replay||input.extraTime||input.penalties)throw Error('Unexpected score after decided tie');return winner(input.regulation,input.homeId,input.awayId,'regulation');}
 if(input.replayAllowed&&!input.replay){if(input.extraTime||input.penalties)throw Error('Replay required first');return {kind:'replay'};}
 const home=input.replay?input.awayId:input.homeId,away=input.replay?input.homeId:input.awayId;
 if(input.replay&&input.replay.home!==input.replay.away){if(input.extraTime||input.penalties)throw Error('Unexpected score after decided replay');return winner(input.replay,home,away,'replay');}
 if(!input.extraTime){if(input.penalties)throw Error('Extra time required first');return {kind:'extra-time'};}
 if(input.extraTime.home!==input.extraTime.away){if(input.penalties)throw Error('Unexpected penalties after extra time');return winner(input.extraTime,home,away,'extra-time');}
 if(!input.penalties)return {kind:'penalties'};
 if(input.penalties.home===input.penalties.away)throw Error('Penalty shootout must have a winner');
 return winner(input.penalties,home,away,'penalties');
}
