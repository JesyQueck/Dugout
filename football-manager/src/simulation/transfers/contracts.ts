/** Pure renewal rules; wages and values are in thousands. */
import {BALANCE} from '../../config/balance.js';
import type {Club,Player,StaffMember} from '../../data/types.js';
export interface RenewalOffer {weeklyWage:number;years:number}
export type RenewalDecision={accepted:true}|{accepted:false;reason:string};
export function playerWageDemand(player:Player):number{const c=BALANCE.playerContracts;return Math.ceil(player.contract.wage*c.wageMultiplier*c.wagePrecision)/c.wagePrecision;}
export function evaluateRenewal(player:Player,club:Club,players:readonly Player[],staff:readonly StaffMember[],offer:RenewalOffer):RenewalDecision{
 const c=BALANCE.playerContracts,no=(reason:string):RenewalDecision=>({accepted:false,reason});
 if(player.clubId!==club.id||!club.squad.includes(player.id))return no('Only your own players can renew.');
 if(!Number.isFinite(offer.weeklyWage)||offer.weeklyWage<0||!Number.isInteger(offer.years)||offer.years<c.minYears||offer.years>c.maxYears)return no(`Enter a valid wage and ${c.minYears}–${c.maxYears} years.`);
 if(offer.weeklyWage<playerWageDemand(player))return no(`The player wants at least ${playerWageDemand(player)}k per week.`);
 const payroll=players.reduce((sum,p)=>sum+p.contract.wage,0)+staff.reduce((sum,m)=>sum+m.contract.wage,0)-player.contract.wage+offer.weeklyWage;
 if(payroll>club.finances.wageBudget)return no('Insufficient weekly wage budget.');return {accepted:true};
}
