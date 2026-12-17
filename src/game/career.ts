/** Career orchestration. No browser globals, worker or persistence dependencies. */
import { generateWorld } from '../data/worldGenerator.js';
import type { Club, Fixture, Player, PositionId, RoleId, Duty, Tactics, World } from '../data/types.js';
import { calculateOverall } from '../simulation/overall.js';
import type { EngineResult, MatchInput, MatchTeamInput } from '../simulation/match/types.js';
import { BALANCE } from '../config/balance.js';

export const SAVE_VERSION=1, ENGINE_VERSION='2c-step3-1';
export interface Message { id:string;date:string;subject:string;body:string;read:boolean }
export interface Lineup { starters:string[];bench:string[] }
export interface CareerState { version:number;engineVersion:string;world:World;userClubId:string;managerName:string;managerDetails?:{nationality:string;age:number;preferredStyle:string};currentDate:string;seasonNumber:number;results:Record<string,EngineResult>;lineup:Lineup;inbox:Message[];settings:{theme:'dark'|'light'} }
export interface TableRow {clubId:string;played:number;won:number;drawn:number;lost:number;gf:number;ga:number;points:number;form:string[]}
export const FORMATIONS:Record<string,PositionId[]>={
 '4-4-2':['GK','LB','CB','CB','RB','LM','CM','CM','RM','ST','ST'],
 '4-3-3':['GK','LB','CB','CB','RB','CDM','CM','CM','LW','RW','ST'],
 '4-2-3-1':['GK','LB','CB','CB','RB','CDM','CDM','LM','CAM','RM','ST'],
 '3-5-2':['GK','CB','CB','CB','LM','CM','CDM','CM','RM','ST','ST'],
 '5-3-2':['GK','LWB','CB','CB','CB','RWB','CM','CDM','CM','ST','ST'],
};
const DEFAULT_ROLES:Record<PositionId,RoleId>={GK:'GK',LB:'FB',CB:'CB',RB:'FB',LWB:'WB',RWB:'WB',CDM:'DM',CM:'B2B',CAM:'AM',LM:'WM',RM:'WM',LW:'WG',RW:'WG',ST:'CF'};
export function defaultLineup(club:Club,world:World,formation='4-3-3'):Lineup {
 const pool=club.squad.map(id=>world.players[id]).filter(p=>!p.injury);const starters:string[]=[];
 for(const position of FORMATIONS[formation]??FORMATIONS['4-3-3']){pool.sort((a,b)=>{const score=(p:Player)=>calculateOverall(p.attributes,position)+(p.primaryPosition===position?25:0)+(p.positions.find(q=>q.position===position)?.familiarity??0)*0.1;return score(b)-score(a)});const p=pool.shift();if(!p)throw new Error('Not enough fit players for a lineup');starters.push(p.id);}
 return {starters,bench:pool.slice(0,9).map(p=>p.id)};
}
export function availableClubs(seed:number):{id:string;name:string}[]{const w=generateWorld(seed);return w.league.clubs.map(id=>({id,name:w.clubs[id].name}));}
export function newCareer(seed:number,clubId:string,managerName:string, suppliedWorld?:World):CareerState {
 const world=suppliedWorld?structuredClone(suppliedWorld):generateWorld(seed);if(!world.clubs[clubId])throw Error('Club not found');const lineup=defaultLineup(world.clubs[clubId],world);
 const state:CareerState={version:SAVE_VERSION,engineVersion:ENGINE_VERSION,world,userClubId:clubId,managerName:managerName.trim()||'Manager',currentDate:world.generatedAt,seasonNumber:1,results:{},lineup,inbox:[],settings:{theme:'dark'}};
 setFormation(state,'4-3-3');message(state,'Welcome to the club',`The board welcomes ${state.managerName}. A new league season awaits.`);return state;
}
function message(s:CareerState,subject:string,body:string){s.inbox.unshift({id:`message-${s.seasonNumber}-${s.inbox.length+1}`,date:s.currentDate,subject,body,read:false});}
export function setFormation(s:CareerState,formation:string):void {const slots=FORMATIONS[formation];if(!slots)throw Error('Unsupported formation');const t=s.world.clubs[s.userClubId].tactics;t.formation=formation;t.playerRoles={};s.lineup.starters.forEach((id,i)=>{const position=slots[i];t.playerRoles[id]={playerId:id,position,role:DEFAULT_ROLES[position],duty:'support'};});}
export function changeSelection(s:CareerState,outId:string,inId:string):void {const idx=s.lineup.starters.indexOf(outId),b=s.lineup.bench.indexOf(inId);if(idx<0||b<0)throw Error('Choose a starter and a bench player');const old=s.world.clubs[s.userClubId].tactics.playerRoles[outId];s.lineup.starters[idx]=inId;s.lineup.bench[b]=outId;delete s.world.clubs[s.userClubId].tactics.playerRoles[outId];s.world.clubs[s.userClubId].tactics.playerRoles[inId]={...old,playerId:inId};}
export function table(s:CareerState):TableRow[] {const rows=s.world.league.clubs.map(clubId=>({clubId,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0,form:[]} as TableRow));const map=Object.fromEntries(rows.map(r=>[r.clubId,r]));for(const f of s.world.season.fixtures){if(!f.played||f.homeScore===undefined||f.awayScore===undefined)continue;const h=map[f.homeClubId],a=map[f.awayClubId];h.played++;a.played++;h.gf+=f.homeScore;h.ga+=f.awayScore;a.gf+=f.awayScore;a.ga+=f.homeScore;if(f.homeScore>f.awayScore){h.won++;h.points+=3;a.lost++;h.form.push('W');a.form.push('L');}else if(f.homeScore<f.awayScore){a.won++;a.points+=3;h.lost++;a.form.push('W');h.form.push('L');}else{h.drawn++;a.drawn++;h.points++;a.points++;h.form.push('D');a.form.push('D');}}return rows.sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||s.world.clubs[a.clubId].name.localeCompare(s.world.clubs[b.clubId].name));}
export function nextRound(s:CareerState):Fixture[]{const first=s.world.season.fixtures.find(f=>!f.played);return first?s.world.season.fixtures.filter(f=>f.round===first.round&&!f.played):[];}
export function userFixture(s:CareerState):Fixture|undefined{return nextRound(s).find(f=>f.homeClubId===s.userClubId||f.awayClubId===s.userClubId);}
export function advance(s:CareerState):Fixture|undefined {
 const f=userFixture(s);if(!f)return undefined;
 // Advance each calendar day, applying recovery; no unimplemented training or finances.
 while(s.currentDate<f.date){const d=new Date(s.currentDate+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);s.currentDate=d.toISOString().slice(0,10);for(const p of Object.values(s.world.players)){p.condition=Math.min(100,p.condition+1.2);if(p.injury){const days=Math.floor((Date.parse(s.currentDate+'T00:00:00Z')-Date.parse(p.injury.date+'T00:00:00Z'))/86400000);p.injury.weeksOut=Math.max(0,Math.ceil((7-days)/7));if(days>=7)p.injury=null;}}}
 return f;
}
function hash(str:string):number {let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function teamInput(s:CareerState,id:string):MatchTeamInput {const club=s.world.clubs[id];let selection=id===s.userClubId?s.lineup:defaultLineup(club,s.world,club.tactics.formation);if(selection.starters.some(pid=>s.world.players[pid].injury)){selection=defaultLineup(club,s.world,club.tactics.formation);if(id===s.userClubId){s.lineup=selection;setFormation(s,club.tactics.formation);}}return {club,starters:selection.starters.map(p=>s.world.players[p]),bench:selection.bench.map(p=>s.world.players[p]),tactics:club.tactics};}
export function matchInput(s:CareerState,f:Fixture):MatchInput{return {seed:hash(`${s.world.seed}-${s.seasonNumber}-${f.id}`),home:teamInput(s,f.homeClubId),away:teamInput(s,f.awayClubId),ai:true,aiSides:f.homeClubId===s.userClubId?['away']:f.awayClubId===s.userClubId?['home']:['home','away']};}
export function recordMatch(s:CareerState,fid:string,r:EngineResult):void {const f=s.world.season.fixtures.find(x=>x.id===fid);if(!f||f.played)throw Error('Fixture missing or already played');if(r.homeId!==f.homeClubId||r.awayId!==f.awayClubId)throw Error('Result does not match fixture');f.played=true;f.homeScore=r.homeScore;f.awayScore=r.awayScore;f.matchId=f.id;s.results[f.id]=(f.homeClubId===s.userClubId||f.awayClubId===s.userClubId)?r:{...r,events:[]};
 for(const [pid,stats] of Object.entries(r.players)){const p=s.world.players[pid];if(!p||stats.minutes<=0)continue;const old=p.stats.appearances;p.stats.appearances++;p.stats.minutes+=Math.round(stats.minutes);p.stats.goals+=stats.goals;p.stats.assists+=stats.assists;p.stats.yellowCards+=stats.yellowCards;p.stats.redCards+=stats.redCards;p.stats.averageRating=(p.stats.averageRating*old+stats.rating)/(old+1);p.form=Math.max(-10,Math.min(10,(stats.rating-6.5)*3));p.condition=Math.max(30,p.condition-stats.minutes*0.16);p.morale=Math.max(0,Math.min(100,p.morale+(stats.rating-6.5)));}
 for(const e of r.events.filter(e=>e.type==='injury'&&e.playerId)){const p=s.world.players[e.playerId!];if(p){p.injury={type:'knock',bodyPart:'unspecified',severity:10,weeksOut:1,date:s.currentDate};if(p.clubId===s.userClubId)message(s,'Injury news',`${p.name} picked up an injury and is expected to miss a week.`);}}
 if(f.homeClubId===s.userClubId||f.awayClubId===s.userClubId)message(s,'Match report',`${s.world.clubs[f.homeClubId].name} ${r.homeScore}–${r.awayScore} ${s.world.clubs[f.awayClubId].name}.`);
}
/** Mark the round complete; recovery happens on daily calendar advancement. */
export function finishRound(s:CareerState):void {s.world.season.currentRound++;}
export function seasonOver(s:CareerState):boolean{return s.world.season.fixtures.every(f=>f.played);}
export function startNextSeason(s:CareerState):void {if(!seasonOver(s))throw Error('Season not finished');const champ=table(s)[0];s.seasonNumber++;const old=s.world.season,year=Number(old.year.slice(0,4))+1;const nextDate=(date:string)=>{const d=new Date(date+'T00:00:00Z');d.setUTCFullYear(d.getUTCFullYear()+1);return d.toISOString().slice(0,10)};
 const fixtures=old.fixtures.map(f=>({id:`s${s.seasonNumber}-${f.round}-${f.id}`,homeClubId:f.awayClubId,awayClubId:f.homeClubId,date:nextDate(f.date),competition:'league' as const,round:f.round,played:false}));
 s.world.season={id:`season-${s.seasonNumber}`,year:`${year}/${String((year+1)%100).padStart(2,'0')}`,leagueId:old.leagueId,fixtures,currentRound:1};s.results={};s.currentDate=`${year}-08-01`;
 for(const p of Object.values(s.world.players)){p.age++;const rate=p.age<=BALANCE.match.careerYouthAge?BALANCE.match.careerYouthGrowth:p.age>=BALANCE.match.careerDeclineAge?-BALANCE.match.careerDecline:0;for(const key of Object.keys(p.attributes) as (keyof typeof p.attributes)[])p.attributes[key]=Math.max(1,Math.min(100,p.attributes[key]+rate));p.currentAbility=calculateOverall(p.attributes,p.primaryPosition);p.potentialAbility=Math.max(p.currentAbility,p.potentialAbility);p.stats={appearances:0,starts:0,minutes:0,goals:0,assists:0,cleanSheets:0,yellowCards:0,redCards:0,averageRating:0};}message(s,'New season',`${s.world.clubs[champ.clubId].name} were champions last season. The new campaign begins.`);}
export function updateTactics(s:CareerState,t:Tactics):void {s.world.clubs[s.userClubId].tactics=structuredClone(t);}
export function roleFor(s:CareerState,id:string,role:RoleId,duty:Duty):void {const r=s.world.clubs[s.userClubId].tactics.playerRoles[id];if(r){r.role=role;r.duty=duty;}}
