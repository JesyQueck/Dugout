import {importedNationalCallUp} from '../../game/databaseV2.js';
import type {MultiLeagueWorld} from './multiLeague.js';
/** Calendar-driven fictional international competition, independent of browser APIs. */
import {BALANCE} from '../../config/balance.js';
import {generateWorld} from '../../data/worldGenerator.js';
import type {Club,Player,PositionId} from '../../data/types.js';
import type {MatchInput,MatchTeamInput} from '../match/types.js';
import {simulateFast} from '../match/fast.js';
import {Random} from '../match/random.js';
import {createGroupTournament,recordGroupScore,recordTie,advanceTournament} from './tournament.js';
import type {Tournament} from './tournament.js';

export interface InternationalGame {id:string;date:string;homeId:string;awayId:string;homeScore:number;awayScore:number;penalties?:{home:number;away:number};stage:string}
export interface CalendarTournament {year:number;competition:Tournament;games:InternationalGame[];teams?:Record<string,MatchTeamInput>}
export interface InternationalHistory {tournaments:Record<string,CalendarTournament>}
function hash(text:string):number{let x=2166136261;for(const c of text)x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0;}
function dateForRound(year:number,round:number):string{const c=BALANCE.worldCompetitions.calendarTournament,d=new Date(Date.UTC(year,c.startMonth-1,c.startDay+(round-1)*c.daysBetweenRounds));return d.toISOString().slice(0,10);}
function yearsBetween(from:string,to:string):number[]{
 const c=BALANCE.worldCompetitions.calendarTournament,start=Number(from.slice(0,4)),end=Number(to.slice(0,4)),years:number[]=[];
 if(!Number.isInteger(start)||!Number.isInteger(end)||from>to)throw Error('Invalid calendar interval');
 for(let y=Math.max(start,c.firstYear);y<=end;y++)if((y-c.firstYear)%c.intervalYears===0)years.push(y);return years;
}
/** Team rosters are reproducible fictional generated players, isolated from club careers. */
function makeTeams(year:number,seed:number):Record<string,MatchTeamInput>{
 const c=BALANCE.worldCompetitions.calendarTournament,world=generateWorld(hash(`international-${seed}-${year}`)),nations=Object.values(c.groups).flat(),teams:Record<string,MatchTeamInput>={};
 nations.forEach((id,index)=>{
  const original=world.clubs[world.league.clubs[index]],pool=original.squad.map(pid=>structuredClone(world.players[pid])),starters:Player[]=[];
  for(const pos of c.startingPositions as readonly PositionId[]){const at=pool.findIndex(p=>p.primaryPosition===pos);if(at<0)throw Error('Generated international team missing position');starters.push(pool.splice(at,1)[0]);}
  const nationalId=`international-${id}`;
  for(const p of [...starters,...pool]){p.id=`${nationalId}:${p.id}`;p.clubId=nationalId;p.nationality=id;}
  const club:Club={...structuredClone(original),id:nationalId,name:id,shortName:id,squad:[...starters,...pool].map(p=>p.id)};
  teams[id]={club,starters,bench:pool};
 });return teams;
}
/** Snapshot real imported squads at call-up; no fictional player substitution. */
function makeImportedTeams(world:MultiLeagueWorld):Record<string,MatchTeamInput>{
 const source=world.imported!;const pool=[...Object.values(world.leagues).flatMap(w=>Object.values(w.players)),...Object.values(source.nationalOnlyPlayers)],byId=new Map(pool.map(p=>[p.id,p]));const first=world.leagues[world.leagueIds[0]],template=first.clubs[first.league.clubs[0]],teams:Record<string,MatchTeamInput>={};
 const claimed=new Set<string>();const national=[...(source.database.nationalTeams??[])].sort((a,b)=>Number(a.fifaRank??9999)-Number(b.fifaRank??9999)||a.id.localeCompare(b.id));
 for(const team of national){const available=importedNationalCallUp(world,team.id).map(id=>byId.get(id)!).filter(p=>p&&!claimed.has(p.id));if(available.length<11||!available.some(p=>p.primaryPosition==='GK'))continue;
  const starters:Player[]=[],remaining=[...available];for(const pos of BALANCE.worldCompetitions.calendarTournament.startingPositions as readonly PositionId[]){let i=remaining.findIndex(p=>p.primaryPosition===pos);if(i<0)i=pos==='GK'?remaining.findIndex(p=>p.primaryPosition==='GK'):remaining.findIndex(p=>p.primaryPosition!=='GK');if(i<0)i=0;starters.push(remaining.splice(i,1)[0]);}
  for(const p of available)claimed.add(p.id);const club:Club={...structuredClone(template),id:team.id,name:team.name,shortName:team.name.slice(0,18),squad:available.map(p=>p.id)};teams[team.id]={club,starters:structuredClone(starters),bench:structuredClone(remaining)};
 }return teams;
}
function play(year:number,id:string,homeId:string,awayId:string,teams:Record<string,MatchTeamInput>,seed:number){
 const input:MatchInput={seed:hash(`${seed}:${year}:${id}`),home:teams[homeId],away:teams[awayId]};if(!input.home||!input.away)throw Error('Unknown national team');return simulateFast(input);
}
/** Advance all tournaments whose dates are crossed. The input is not mutated. */
export function advanceInternational(history:InternationalHistory|undefined,from:string,to:string,seed:number=BALANCE.world.seed,world?:MultiLeagueWorld):InternationalHistory{
 const result:InternationalHistory=history?structuredClone(history):{tournaments:{}},c=BALANCE.worldCompetitions.calendarTournament;
 for(const year of yearsBetween(from,to)){
  const key=String(year),start=dateForRound(year,1);let entry=result.tournaments[key];
  if(!entry&&start>=from&&start<=to){const imported=world?.imported?makeImportedTeams(world):undefined,ids=imported?Object.keys(imported):[],sizes=Object.values(c.groups).map(v=>v.length),required=sizes.reduce((a,b)=>a+b,0);if(imported&&ids.length<required)continue;let cursor=0;const groups=Object.fromEntries(Object.entries(c.groups).map(([k,v])=>[k,imported?ids.slice(cursor,cursor+=v.length):[...v]]));entry=result.tournaments[key]={year,competition:createGroupTournament(`international-${year}`,groups,c.qualifiersPerGroup,c.legs,BALANCE.worldCompetitions.points,hash(`${seed}:${key}`)),games:[],...(imported?{teams:imported}:{})};}
  if(!entry||entry.competition.phase==='complete')continue;
  let teams:Record<string,MatchTeamInput>|undefined;const getTeams=()=>teams??(teams=entry!.teams??makeTeams(year,seed));
  if(entry.competition.phase==='groups'){
   for(const m of entry.competition.groupMatches){const date=dateForRound(year,m.round);if(m.score||date>to)continue;
    const r=play(year,m.id,m.homeId,m.awayId,getTeams(),seed);entry.competition=recordGroupScore(entry.competition,m.id,{home:r.homeScore,away:r.awayScore});entry.games.push({id:m.id,date,homeId:m.homeId,awayId:m.awayId,homeScore:r.homeScore,awayScore:r.awayScore,stage:`Group ${m.groupId}`});
   }
   if(entry.competition.groupMatches.every(m=>m.score))entry.competition=advanceTournament(entry.competition);
  }
  const groupRounds=Math.max(...entry.competition.groupMatches.map(m=>m.round));
  while(entry.competition.phase==='knockout'){
   const t=entry.competition,date=dateForRound(year,groupRounds+t.knockoutRound);if(date>to)break;
   for(const tie of t.ties){if(tie.winnerId)continue;const r=play(year,tie.id,tie.homeId,tie.awayId,getTeams(),seed);let penalties:InternationalGame['penalties'];
    if(r.homeScore===r.awayScore){const homeWins=new Random(hash(`${seed}:${year}:${tie.id}:penalties`)).chance(c.shootoutHomeWinProbability),win=c.shootoutWinnerGoals,lose=c.shootoutLoserGoals;penalties={home:homeWins?win:lose,away:homeWins?lose:win};}
    entry.competition=recordTie(entry.competition,tie.id,{regulation:{home:r.homeScore,away:r.awayScore},replayAllowed:false,...(penalties?{extraTime:{home:0,away:0},penalties}:{})});
    entry.games.push({id:tie.id,date,homeId:tie.homeId,awayId:tie.awayId,homeScore:r.homeScore,awayScore:r.awayScore,penalties,stage:t.ties.length===1?'Final':`Knockout ${t.knockoutRound}`});
   }
   entry.competition=advanceTournament(entry.competition);
  }
 }
 for(const entry of Object.values(result.tournaments))entry.games.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.id<b.id?-1:a.id>b.id?1:0);
 return result;
}
