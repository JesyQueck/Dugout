/** Deterministic AI-club staffing actions. Mutates only the supplied world. */
import {BALANCE,STAFF_ROLES} from '../../config/balance.js';
import type {World,Club,StaffMember,StaffRole} from '../../data/types.js';
import {Random} from '../match/random.js';
import {evaluateStaffContract,staffMinimumWage,staffPoachingCompensation,staffSeverance} from './market.js';
export interface StaffActivity {date:string;kind:'hire'|'dismiss'|'poach';staffId:string;fromClubId:string|null;toClubId:string|null;amount:number}
function hash(text:string):number{let x=2166136261;for(const c of text)x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0;}
function best(a:StaffMember,b:StaffMember):number{return b.ratings.reputation-a.ratings.reputation||(a.id<b.id?-1:a.id>b.id?1:0);}
/** Run one weekly cycle; user club is excluded from automatic changes or poaching. */
export function runAIStaffWeek(world:World,userClubId:string,date:string,seed:number,options?:{dismissalProbability?:number}):StaffActivity[]{
 const c=BALANCE.staffMarket,events:StaffActivity[]=[],released=new Set<string>(),clubs=Object.values(world.clubs).filter(club=>club.id!==userClubId).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const members=(club:Club)=>club.staff.map(id=>world.staff[id]).filter(Boolean);
 const announce=(event:StaffActivity)=>events.push(event);
 for(const club of clubs){
  const rng=new Random(hash(`${seed}:${date}:${club.id}`)),current=members(club);
  if(current.length&&rng.chance(options?.dismissalProbability??c.aiWeeklyDismissalProbability)){
   const member=[...current].sort((a,b)=>a.ratings.reputation-b.ratings.reputation||(a.id<b.id?-1:a.id>b.id?1:0))[0],cost=staffSeverance(member);
   if(club.finances.balance>=cost){club.finances.balance-=cost;club.staff=club.staff.filter(id=>id!==member.id);member.clubId=null;member.contract.endDate=date;if(!world.freeAgentStaff.includes(member.id))world.freeAgentStaff.push(member.id);released.add(member.id);announce({date,kind:'dismiss',staffId:member.id,fromClubId:club.id,toClubId:null,amount:cost});}
  }
  for(const role of STAFF_ROLES as readonly StaffRole[]){
   if(members(club).filter(m=>m.role===role).length>=c.aiMinimumPerRole)continue;
   const free=world.freeAgentStaff.map(id=>world.staff[id]).filter(m=>m&&m.role===role&&m.clubId===null&&!released.has(m.id)).sort(best);
   // AI poaches only from other AI clubs that retain at least one person in that role.
   const employed=clubs.filter(other=>other.id!==club.id&&members(other).filter(m=>m.role===role).length>c.aiMinimumPerRole).flatMap(other=>members(other).filter(m=>m.role===role)).sort(best);
   for(const candidate of [...free,...employed]){
    const poaching=candidate.clubId!==null,offer={weeklyWage:staffMinimumWage(candidate,poaching),years:c.minContractYears};
    const verdict=evaluateStaffContract(club,club.squad.map(id=>world.players[id]).filter(Boolean),members(club),candidate,offer,false,poaching);if(!verdict.accepted)continue;
    const former=candidate.clubId,fee=poaching?staffPoachingCompensation(candidate):0;
    if(former){const old=world.clubs[former];if(!old)continue;old.staff=old.staff.filter(id=>id!==candidate.id);old.finances.balance+=fee;club.finances.balance-=fee;}else world.freeAgentStaff=world.freeAgentStaff.filter(id=>id!==candidate.id);
    const end=new Date(`${date}T00:00:00Z`);end.setUTCFullYear(end.getUTCFullYear()+offer.years);candidate.clubId=club.id;candidate.contract={startDate:date,endDate:end.toISOString().slice(0,10),wage:offer.weeklyWage};club.staff.push(candidate.id);
    announce({date,kind:poaching?'poach':'hire',staffId:candidate.id,fromClubId:former,toClubId:club.id,amount:fee});break;
   }
  }
 }
 return events;
}
