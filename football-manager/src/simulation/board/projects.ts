/** Project rules are pure; application is coordinated by the career calendar. */
import {BALANCE} from '../../config/balance.js';
import type {Club} from '../../data/types.js';
export type FacilityType='training'|'youth'|'stadium';
export interface FacilityProject {id:string;type:FacilityType;cost:number;startDate:string;completionDate:string;status:'building'|'complete'}
export function projectQuote(club:Club,type:FacilityType):{cost:number;gain:number;eligible:boolean}{
 const c=BALANCE.facilityProjects;
 if(type==='training')return {cost:c.trainingCost,gain:Math.min(c.trainingGain,BALANCE.attributes.max-club.facilities.training),eligible:club.facilities.training<BALANCE.attributes.max};
 if(type==='youth')return {cost:c.youthCost,gain:Math.min(c.youthGain,BALANCE.attributes.max-club.facilities.youth),eligible:club.facilities.youth<BALANCE.attributes.max};
 if(type==='stadium')return {cost:c.stadiumCost,gain:c.stadiumSeats,eligible:true};
 throw Error('Invalid facility type');
}
