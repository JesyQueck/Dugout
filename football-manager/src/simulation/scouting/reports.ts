/** Experimental data-agnostic scouting reports. No UI, persistence, or clock. */
import {BALANCE} from '../../config/balance.js';
import {ALL_ATTRIBUTES} from '../../data/types.js';
import type {AttributeId,Player,StaffMember} from '../../data/types.js';
import {Random} from '../match/random.js';
export interface Knowledge {playerId:string;scoutId:string;viewings:number;seed:number}
export interface Estimate {low:number;high:number}
export interface ScoutReport {playerId:string;scoutId:string;viewings:number;attributes:Record<AttributeId,Estimate>;fullyKnown:boolean}
/** New viewing is an immutable state change; assignment and travel are not yet modeled. */
export function recordViewing(knowledge:Knowledge):Knowledge{
 const c=BALANCE.scoutingPrototype;if(!knowledge.playerId||!knowledge.scoutId||!Number.isInteger(knowledge.viewings)||knowledge.viewings<0||knowledge.viewings>c.maxViewings)throw Error('Invalid scouting knowledge');
 return {...knowledge,viewings:Math.min(c.maxViewings,knowledge.viewings+1)};
}
/** Estimates can miss true value due to scout bias. Own-club players are exact. */
export function scoutingReport(player:Player,scout:StaffMember,knowledge:Knowledge,ownClubId:string):ScoutReport{
 const c=BALANCE.scoutingPrototype;if(player.id!==knowledge.playerId||scout.id!==knowledge.scoutId||!Number.isInteger(knowledge.viewings)||knowledge.viewings<0||knowledge.viewings>c.maxViewings)throw Error('Scouting identity mismatch');
 const own=!!ownClubId&&player.clubId===ownClubId,judge=Math.max(BALANCE.attributes.min,Math.min(BALANCE.attributes.max,scout.ratings.judgingAbility));
 const uncertainty=Math.max(c.minimumHalfRange,c.initialHalfRange-c.improvementPerViewing*knowledge.viewings+(c.ratingScale-judge)*c.judgmentRangeWeight);
 let hash=knowledge.seed>>>0;for(const ch of `${player.id}:${scout.id}`)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;const rng=new Random(hash);
 const attributes={} as Record<AttributeId,Estimate>;
 for(const id of ALL_ATTRIBUTES){const value=player.attributes[id];if(own){attributes[id]={low:value,high:value};continue;}
  const bias=(rng.next()*2-1)*(c.ratingScale-judge)*c.judgmentBiasWeight;
  attributes[id]={low:Math.max(BALANCE.attributes.min,Math.min(BALANCE.attributes.max,value+bias-uncertainty)),high:Math.max(BALANCE.attributes.min,Math.min(BALANCE.attributes.max,value+bias+uncertainty))};
 }
 return {playerId:player.id,scoutId:scout.id,viewings:knowledge.viewings,attributes,fullyKnown:own};
}
