/** National selection and break effects, independent of the career UI and save. */
import {BALANCE} from '../../config/balance.js';
import type {Player, Injury} from '../../data/types.js';
import {Random} from '../match/random.js';

export interface InternationalEffect {playerId:string;condition:number;injury:Injury|null}
/** Eligible, uninjured players sorted by configured ability/form score, reserving goalkeeper slots. */
export function nationalSquad(players:readonly Player[],nation:string):string[]{
 const c=BALANCE.worldCompetitions.international;
 if(!nation)throw Error('Nation required');
 if(new Set(players.map(p=>p.id)).size!==players.length)throw Error('Duplicate player ID');
 const eligible=players.filter(p=>p.nationality===nation&&!p.injury);
 const ranking=(a:Player,b:Player)=>(b.currentAbility*c.abilityWeight+b.form*c.formWeight)-(a.currentAbility*c.abilityWeight+a.form*c.formWeight)||(a.id<b.id?-1:a.id>b.id?1:0);
 const keepers=eligible.filter(p=>p.primaryPosition==='GK').sort(ranking).slice(0,c.minimumGoalkeepers);
 const selected=new Set(keepers.map(p=>p.id)),others=eligible.filter(p=>!selected.has(p.id)).sort(ranking).slice(0,Math.max(0,c.squadSize-keepers.length));
 return [...keepers,...others].map(p=>p.id);
}
/** A deterministic, non-mutating break effect. Players retain existing injuries. */
export function internationalBreak(players:readonly Player[],selectedIds:readonly string[],date:string,seed:number):InternationalEffect[]{
 const c=BALANCE.worldCompetitions.international,byId=new Map(players.map(p=>[p.id,p]));
 if(byId.size!==players.length||new Set(selectedIds).size!==selectedIds.length||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid international break input');
 return selectedIds.map(id=>{const player=byId.get(id);if(!player||player.injury)throw Error('Unavailable international player');
  // Stable per-player seed means changing squad order does not change injury outcomes.
  let x=seed>>>0;for(const char of id)x=Math.imul(x^char.charCodeAt(0),16777619)>>>0;
  const injury=new Random(x).chance(c.baseInjuryRisk*player.hidden.injuryProneness/c.pronenessBaseline)?{type:'knock' as const,bodyPart:'unspecified',severity:c.injurySeverity,weeksOut:c.injuryWeeks,date}:null;
  return {playerId:id,condition:Math.max(c.minimumCondition,player.condition-c.breakConditionCost),injury};
 });
}
