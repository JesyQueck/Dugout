/** Basic pure, deterministic cash-flow estimates, in thousands. */
import {BALANCE} from '../../config/balance.js';
import type {Club,Player,StaffMember} from '../../data/types.js';
export interface MonthlyCashflow {sponsorship:number;playerWages:number;staffWages:number;net:number}
export function monthlyCashflow(club:Club,players:readonly Player[],staff:readonly StaffMember[]):MonthlyCashflow {
 const c=BALANCE.financePrototype,sponsorship=club.finances.sponsorshipValue/c.monthsPerYear,playerWages=players.reduce((n,p)=>n+p.contract.wage,0)*c.weeksPerMonth,staffWages=staff.reduce((n,m)=>n+m.contract.wage,0)*c.weeksPerMonth;
 return {sponsorship,playerWages,staffWages,net:sponsorship-playerWages-staffWages};
}
export function gateReceipts(club:Club):number{const c=BALANCE.financePrototype,mood=Math.max(0,Math.min(c.normalizer,club.fanMood))/c.normalizer;return Math.round(club.stadium.capacity*(c.minAttendance+(c.maxAttendance-c.minAttendance)*mood))*club.finances.ticketPrice;}
