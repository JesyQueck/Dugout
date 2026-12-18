/** Headless prototype group and knockout tournament orchestration. */
import {roundRobin,standings} from './competition.js';
import type {PointsRules} from './competition.js';
import {drawKnockout,resolveTie} from './formats.js';
import type {Score,TieInput} from './formats.js';

export interface GroupMatch {id:string;groupId:string;round:number;homeId:string;awayId:string;score?:Score}
export interface KnockoutTie {id:string;homeId:string;awayId:string;outcome?:TieInput;winnerId?:string}
export interface Tournament {
 id:string;seed:number;phase:'groups'|'knockout'|'complete';groups:Record<string,string[]>;
 qualifiersPerGroup:number;points:PointsRules;groupMatches:GroupMatch[];
 knockoutRound:number;ties:KnockoutTie[];byes:string[];championId?:string;
}
function validateGroupConfig(id:string,groups:Record<string,string[]>,qualifiers:number):void{
 const entries=Object.entries(groups),clubs=entries.flatMap(([,ids])=>ids);
 if(!id||entries.length<1||new Set(clubs).size!==clubs.length||clubs.some(x=>!x)||!Number.isInteger(qualifiers)||qualifiers<1||entries.some(([,ids])=>ids.length<2||qualifiers>ids.length))throw Error('Invalid tournament groups');
 if(entries.length*qualifiers<2)throw Error('At least two qualifiers required');
}
/** Generate group fixtures; callers supply league points and qualifiers, not invented real-world rules. */
export function createGroupTournament(id:string,groups:Record<string,string[]>,qualifiersPerGroup:number,legs:number,points:PointsRules,seed:number):Tournament{
 validateGroupConfig(id,groups,qualifiersPerGroup);
 if(Object.values(points).some(n=>!Number.isFinite(n)||n<0))throw Error('Invalid points');
 const groupMatches=Object.entries(groups).flatMap(([groupId,ids])=>roundRobin(ids,legs).map((f,i)=>({id:`${id}:${groupId}:${i+1}`,groupId,round:f.round,homeId:f.homeClubId,awayId:f.awayClubId})));
 return {id,seed,phase:'groups',groups:structuredClone(groups),qualifiersPerGroup,points:{...points},groupMatches,knockoutRound:0,ties:[],byes:[]};
}
/** Start a knockout-only cup. */
export function createKnockoutCup(id:string,clubs:readonly string[],seed:number):Tournament{
 if(!id)throw Error('Tournament ID required');const t:Tournament={id,seed,phase:'knockout',groups:{},qualifiersPerGroup:0,points:{win:0,draw:0,loss:0},groupMatches:[],knockoutRound:0,ties:[],byes:[]};return newRound(t,clubs);
}
function newRound(t:Tournament,clubs:readonly string[]):Tournament {
 if(clubs.length===1)return {...t,phase:'complete',championId:clubs[0],ties:[],byes:[]};
 const round=t.knockoutRound+1,draw=drawKnockout(clubs,t.seed+round);
 return {...t,phase:'knockout',knockoutRound:round,ties:draw.matches.map((m,i)=>({id:`${t.id}:knockout:${round}:${i+1}`,homeId:m.homeId,awayId:m.awayId})),byes:draw.byes};
}
export function recordGroupScore(t:Tournament,matchId:string,score:Score):Tournament{
 if(t.phase!=='groups'||!Number.isInteger(score.home)||!Number.isInteger(score.away)||score.home<0||score.away<0)throw Error('Invalid group score or phase');
 const match=t.groupMatches.find(m=>m.id===matchId);if(!match||match.score)throw Error('Match missing or already played');
 return {...t,groupMatches:t.groupMatches.map(m=>m.id===matchId?{...m,score:{...score}}:m)};
}
/** Advance after all group matches or knockout ties have winners. */
export function advanceTournament(t:Tournament):Tournament{
 if(t.phase==='groups'){
  if(t.groupMatches.some(m=>!m.score))throw Error('Group stage incomplete');
  const qualifiers=Object.entries(t.groups).flatMap(([id,clubs])=>standings(clubs,t.groupMatches.filter(m=>m.groupId===id).map(m=>({homeClubId:m.homeId,awayClubId:m.awayId,homeScore:m.score!.home,awayScore:m.score!.away})),t.points).slice(0,t.qualifiersPerGroup).map(r=>r.clubId));
  return newRound(t,qualifiers);
 }
 if(t.phase==='knockout'){
  if(t.ties.some(x=>!x.winnerId))throw Error('Knockout round incomplete');
  return newRound(t,[...t.byes,...t.ties.map(x=>x.winnerId!)]);
 }
 throw Error('Tournament complete');
}
/** Store only a completed tie. Replay, extra time and penalties must be supplied as needed. */
export function recordTie(t:Tournament,tieId:string,outcome:Omit<TieInput,'homeId'|'awayId'>):Tournament{
 if(t.phase!=='knockout')throw Error('Not in knockout phase');const tie=t.ties.find(x=>x.id===tieId);if(!tie||tie.winnerId)throw Error('Tie missing or already decided');
 const input={...outcome,homeId:tie.homeId,awayId:tie.awayId},result=resolveTie(input);
 if(result.kind!=='winner')throw Error(`Tie requires ${result.kind}`);
 return {...t,ties:t.ties.map(x=>x.id===tieId?{...x,outcome:structuredClone(input),winnerId:result.winnerId}:x)};
}
