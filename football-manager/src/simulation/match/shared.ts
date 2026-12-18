import { BALANCE } from '../../config/balance.js';
import type { EngineResult, MatchInput, PlayerStats, Side, TeamStats } from './types.js';
export function validateInput(input:MatchInput):void {
  if(input.home.club.id===input.away.club.id) throw new Error('Teams must be different clubs');
  const all=[...input.home.starters,...input.away.starters,...input.home.bench,...input.away.bench];
  if(input.home.starters.length!==11 || input.away.starters.length!==11) throw new Error('Each team needs exactly 11 starters');
  if(new Set(all.map(p=>p.id)).size!==all.length) throw new Error('A player cannot be selected twice');
}
export function blankTeam():TeamStats{return {possession:0,goals:0,shots:0,shotsOnTarget:0,xG:0,goalProbability:0,passes:0,passesCompleted:0,passAccuracy:0,tackles:0,fouls:0,yellowCards:0,redCards:0,corners:0};}
export function blankPlayer(id:string):PlayerStats{return {playerId:id,minutes:0,goals:0,assists:0,shots:0,shotsOnTarget:0,xG:0,goalProbability:0,passes:0,passesCompleted:0,keyPasses:0,tackles:0,interceptions:0,dribbles:0,dribblesCompleted:0,fouls:0,saves:0,distanceCovered:0,yellowCards:0,redCards:0,rating:BALANCE.match.ratingBase};}
export function playerRating(p:PlayerStats):number {const b=BALANCE.match;if(!p.minutes)return b.ratingBase;const impact=p.goals*b.ratingGoal+p.assists*b.ratingAssist+p.keyPasses*b.ratingKeyPass+p.tackles*b.ratingTackle+p.interceptions*b.ratingInterception+p.dribblesCompleted*b.ratingDribble+p.saves*b.ratingSave+p.passesCompleted*b.ratingPassComplete+(p.passes-p.passesCompleted)*b.ratingPassFailed+p.fouls*b.ratingFoul+p.yellowCards*b.ratingYellow+p.redCards*b.ratingRed+p.shotsOnTarget*b.ratingShotOnTarget;return clamp(b.ratingBase+impact*b.ratingFullMinutes/Math.max(p.minutes,b.ratingFullMinutes),b.ratingMin,b.ratingMax);}
export function finalize(result:EngineResult):EngineResult {for(const side of ['home','away'] as Side[]){const s=result.stats[side];s.passAccuracy=s.passes?100*s.passesCompleted/s.passes:0;}for(const p of Object.values(result.players))p.rating=playerRating(p);return result;}
export function clamp(v:number,min:number,max:number):number{return Math.min(max,Math.max(min,v));}
