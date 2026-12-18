/** Pure staff-market rules; all financial amounts are in thousands. */
import {BALANCE} from '../../config/balance.js';
import type {Club,Player,StaffMember} from '../../data/types.js';
export interface StaffOffer {weeklyWage:number;years:number}
export type StaffDecision={accepted:true}|{accepted:false;reason:string};
export function staffMinimumWage(staff:StaffMember,poaching=false):number{const c=BALANCE.staffMarket;return Math.ceil(staff.contract.wage*(poaching?c.poachDemandMultiplier:c.demandMultiplier)*c.wagePrecision)/c.wagePrecision;}
export function staffSeverance(staff:StaffMember):number{return staff.contract.wage*BALANCE.staffMarket.severanceWeeks;}
export function staffRatingRange(value:number,interviewed=false):{low:number;high:number}{const c=BALANCE.staffMarket,range=interviewed?c.interviewRatingRange:c.ratingRange;return {low:Math.max(BALANCE.attributes.min,Math.round(value-range)),high:Math.min(BALANCE.attributes.max,Math.round(value+range))};}
export function staffPoachingCompensation(staff:StaffMember):number{return staff.contract.wage*BALANCE.staffMarket.poachCompensationWeeks;}
export function evaluateStaffContract(club:Club,players:readonly Player[],staff:readonly StaffMember[],candidate:StaffMember,offer:StaffOffer,renewal:boolean,poaching=false):StaffDecision {
 const c=BALANCE.staffMarket,no=(reason:string):StaffDecision=>({accepted:false,reason});
 if(renewal?candidate.clubId!==club.id:poaching?candidate.clubId===null||candidate.clubId===club.id:candidate.clubId!==null)return no('Staff member is not available for this offer.');
 if(!Number.isFinite(offer.weeklyWage)||offer.weeklyWage<0||!Number.isInteger(offer.years)||offer.years<c.minContractYears||offer.years>c.maxContractYears)return no(`Enter a valid wage and ${c.minContractYears}–${c.maxContractYears} years.`);
 if(offer.weeklyWage<staffMinimumWage(candidate,poaching))return no(`The candidate wants at least ${staffMinimumWage(candidate,poaching)}k per week.`);
 if(poaching&&club.finances.balance<staffPoachingCompensation(candidate))return no('Insufficient cash for the required compensation.');
 if(!renewal&&staff.filter(m=>m.role===candidate.role).length>=c.maxStaffPerRole)return no('No vacancy for this role.');
 const payroll=players.reduce((n,p)=>n+p.contract.wage,0)+staff.reduce((n,m)=>n+m.contract.wage,0)-(renewal?candidate.contract.wage:0)+offer.weeklyWage;
 if(payroll>club.finances.wageBudget)return no('Insufficient weekly wage budget.');
 return {accepted:true};
}
