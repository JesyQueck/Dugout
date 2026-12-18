import {generateMultiLeagueWorld,rolloverDirectWorld} from '../simulation/world/multiLeague.js';
import type {MultiLeagueWorld} from '../simulation/world/multiLeague.js';
import {createYouthBatch} from '../simulation/youth/intake.js';
import {projectQuote} from '../simulation/board/projects.js';
import type {FacilityType,FacilityProject} from '../simulation/board/projects.js';
import {evaluateRenewal} from '../simulation/transfers/contracts.js';
import type {RenewalOffer,RenewalDecision} from '../simulation/transfers/contracts.js';
import {runAIStaffWeek} from '../simulation/staff/aiMarket.js';
import type {StaffActivity} from '../simulation/staff/aiMarket.js';
import {evaluateStaffContract,staffSeverance,staffPoachingCompensation} from '../simulation/staff/market.js';
import type {StaffOffer,StaffDecision} from '../simulation/staff/market.js';
/** Career orchestration. No browser globals, worker or persistence dependencies. */
import { generateWorld } from '../data/worldGenerator.js';
import type { Club, Fixture, Player, PositionId, RoleId, Duty, Tactics, World } from '../data/types.js';
import { calculateOverall } from '../simulation/overall.js';
import type { EngineResult, MatchInput, MatchTeamInput } from '../simulation/match/types.js';
import { BALANCE } from '../config/balance.js';
import { trainWeek } from '../simulation/training/weekly.js';
import type { Intensity } from '../simulation/training/weekly.js';
import type { AttributeGroup } from '../data/types.js';
import {monthlyCashflow,gateReceipts} from '../simulation/finances/cashflow.js';
import {evaluateOffer} from '../simulation/transfers/offers.js';
import type {TransferOffer,OfferDecision} from '../simulation/transfers/offers.js';
import {advanceInternational} from '../simulation/world/calendarTournament.js';
import type {InternationalHistory} from '../simulation/world/calendarTournament.js';
import {recordViewing} from '../simulation/scouting/reports.js';
import type {Knowledge} from '../simulation/scouting/reports.js';

export const SAVE_VERSION=10, ENGINE_VERSION='2c-step3-1';
export interface FinanceEntry {id:string;date:string;description:string;amount:number}
export interface TransferRecord {playerId:string;fromClubId:string;toClubId:string;date:string;fee:number;weeklyWage:number;years:number}
export interface Message { id:string;date:string;subject:string;body:string;read:boolean }
export interface Lineup { starters:string[];bench:string[] }
export interface CareerState { version:number;engineVersion:string;world:World;userClubId:string;managerName:string;managerDetails?:{nationality:string;age:number;preferredStyle:string};currentDate:string;seasonNumber:number;results:Record<string,EngineResult>;lineup:Lineup;inbox:Message[];settings:{theme:'dark'|'light'};training?:{enabled:boolean;category:AttributeGroup;intensity:Intensity;lastReport?:string};scouting?:Record<string,Knowledge & {active:boolean}>;international?:InternationalHistory;transfers?:TransferRecord[];financeLedger?:FinanceEntry[];staffInterviews?:Record<string,boolean>;staffActivity?:StaffActivity[];lastAIStaffDate?:string;facilityProjects?:FacilityProject[];youth?:{prospectIds:string[];lastIntakeSeason:number};multiWorld?:MultiLeagueWorld;activeLeagueId?:string }
/** Copy and upgrade supported legacy saves; do not silently accept future versions. */
export function migrateCareer(input:CareerState):CareerState {
 const state=structuredClone(input);
 if(state.version===1){state.training={enabled:false,category:'technical',intensity:'normal'};state.version=2;}
 if(state.version===2){state.scouting={};state.version=3;}
 if(state.version===3){state.international={tournaments:{}};state.version=4;}
 if(state.version===4){state.transfers=[];state.version=5;}
 if(state.version===5){state.financeLedger=[];state.version=6;}
 if(state.version===6){state.staffInterviews={};state.staffActivity=[];state.lastAIStaffDate=state.currentDate;state.version=7;}
 if(state.version===7){state.facilityProjects=[];state.version=8;}
 if(state.version===8){state.youth={prospectIds:[],lastIntakeSeason:state.seasonNumber};state.version=9;}
 if(state.version===9){state.version=10;}
 if(state.version!==SAVE_VERSION)throw Error('Unsupported save version');
 if(state.multiWorld&&state.activeLeagueId){if(!state.multiWorld.leagues[state.activeLeagueId])throw Error('Active league missing');state.multiWorld.leagues[state.activeLeagueId]=state.world;}
 return state;
}
export function setTrainingPlan(s:CareerState,category:AttributeGroup,intensity:Intensity,enabled:boolean):void {
 if(!['technical','mental','physical','goalkeeping'].includes(category)||!['light','normal','heavy'].includes(intensity))throw Error('Invalid training plan');
 s.training={enabled,category,intensity,lastReport:s.training?.lastReport};
}
/** Assign the club's first available scout to a target; each scout handles one active target. */
export function assignScout(s:CareerState,playerId:string):void {
 const target=s.world.players[playerId],club=s.world.clubs[s.userClubId];
 if(!target||target.clubId===s.userClubId)throw Error('Choose a player outside your club');
 const scouts=club.staff.map(id=>s.world.staff[id]).filter(m=>m&&(m.role==='scout'||m.role==='chief-scout'));
 if(!scouts.length)throw Error('Your club has no scouts');
 const assignments=s.scouting??(s.scouting={});const existing=assignments[playerId];
 if(existing?.active)throw Error('Player already being scouted');if(existing&&existing.viewings>=BALANCE.scoutingPrototype.maxViewings)throw Error('Maximum viewings reached');
 const used=new Set(Object.values(assignments).filter(x=>x.active).map(x=>x.scoutId));
 const scout=(existing?scouts.find(m=>m.id===existing.scoutId&&!used.has(m.id)):undefined)??scouts.find(m=>!used.has(m.id));
 if(!scout)throw Error('No scout is available; stop another assignment first');
 assignments[playerId]=existing?{...existing,scoutId:scout.id,seed:existing.scoutId===scout.id?existing.seed:hash(`${s.world.seed}:${playerId}:${scout.id}`),active:true}:{playerId,scoutId:scout.id,viewings:0,seed:hash(`${s.world.seed}:${playerId}:${scout.id}`),active:true};
}
export function stopScouting(s:CareerState,playerId:string):void {const target=s.scouting?.[playerId];if(!target||!target.active)throw Error('No active assignment');target.active=false;}
/** Execute an accepted transfer atomically after validating all budgets and squad constraints. */
export function submitTransferOffer(s:CareerState,playerId:string,offer:TransferOffer):OfferDecision {
 const p=s.world.players[playerId],buyer=s.world.clubs[s.userClubId],seller=p?.clubId?s.world.clubs[p.clubId]:undefined;
 if(!p||!buyer||!seller)return {accepted:false,reason:'This player is not available for transfer.'};
 const sellerPlayers=seller.squad.map(id=>s.world.players[id]).filter(Boolean),buyerPlayers=buyer.squad.map(id=>s.world.players[id]).filter(Boolean);
 const decision=evaluateOffer(p,seller,buyer,sellerPlayers,buyerPlayers,s.currentDate,offer,buyer.staff.map(id=>s.world.staff[id]).filter(Boolean));if(!decision.accepted)return decision;
 const d=new Date(`${s.currentDate}T00:00:00Z`);d.setUTCFullYear(d.getUTCFullYear()+offer.years);
 const record:TransferRecord={playerId,fromClubId:seller.id,toClubId:buyer.id,date:s.currentDate,fee:offer.fee,weeklyWage:offer.weeklyWage,years:offer.years};
 seller.squad=seller.squad.filter(id=>id!==playerId);buyer.squad.push(playerId);buyer.finances.balance-=offer.fee;buyer.finances.transferBudget-=offer.fee;seller.finances.balance+=offer.fee;seller.finances.transferBudget+=offer.fee;buyer.board.transferBudget=buyer.finances.transferBudget;seller.board.transferBudget=seller.finances.transferBudget;
 p.clubId=buyer.id;p.contract={...p.contract,startDate:s.currentDate,endDate:d.toISOString().slice(0,10),wage:offer.weeklyWage,transferStatus:'not-for-sale'};
 if(s.scouting?.[playerId])s.scouting[playerId].active=false;
 (s.transfers??(s.transfers=[])).unshift(record);(s.financeLedger??(s.financeLedger=[])).unshift({id:`transfer:${s.seasonNumber}:${playerId}:${s.currentDate}`,date:s.currentDate,description:`Transfer fee: ${p.name}`,amount:-offer.fee});message(s,'Transfer completed',`${p.name} joins ${buyer.name} from ${seller.name} for ${offer.fee}k.`);
 return decision;
}
/** Interview a free or rival employee; narrows visible estimated rating ranges. */
export function interviewStaff(s:CareerState,staffId:string):StaffDecision {
 const member=s.world.staff[staffId];if(!member||member.clubId===s.userClubId)return {accepted:false,reason:'Choose a candidate outside your club.'};
 (s.staffInterviews??(s.staffInterviews={}))[staffId]=true;return {accepted:true};
}
/** Hire, poach or renew staff after validating wages, role capacity and compensation. */
export function submitStaffOffer(s:CareerState,staffId:string,offer:StaffOffer,renewal=false):StaffDecision {
 const member=s.world.staff[staffId],club=s.world.clubs[s.userClubId];if(!member)return {accepted:false,reason:'Staff member not found.'};
 if(renewal&&!club.staff.includes(staffId))return {accepted:false,reason:'Staff member does not work for your club.'};
 const oldClubId=member.clubId,poaching=!renewal&&oldClubId!==null&&oldClubId!==club.id,former=poaching?s.world.clubs[oldClubId!]:undefined;
 if(poaching&&(!former||!former.staff.includes(staffId)))return {accepted:false,reason:'Current club not found.'};
 if(!renewal&&!poaching&&!s.world.freeAgentStaff.includes(staffId))return {accepted:false,reason:'Staff member is not available.'};
 const decision=evaluateStaffContract(club,club.squad.map(id=>s.world.players[id]).filter(Boolean),club.staff.map(id=>s.world.staff[id]).filter(Boolean),member,offer,renewal,poaching);if(!decision.accepted)return decision;
 const compensation=poaching?staffPoachingCompensation(member):0;
 const baseDate=renewal&&member.contract.endDate>s.currentDate?member.contract.endDate:s.currentDate;const d=new Date(`${baseDate}T00:00:00Z`);d.setUTCFullYear(d.getUTCFullYear()+offer.years);
 if(former){former.staff=former.staff.filter(id=>id!==staffId);former.finances.balance+=compensation;club.finances.balance-=compensation;const ledger=s.financeLedger??(s.financeLedger=[]);ledger.unshift({id:`staff-compensation:${staffId}:${s.currentDate}:${ledger.length}`,date:s.currentDate,description:`Staff compensation: ${member.name}`,amount:-compensation});}
 member.contract={startDate:s.currentDate,endDate:d.toISOString().slice(0,10),wage:offer.weeklyWage};
 if(!renewal){member.clubId=club.id;club.staff.push(staffId);s.world.freeAgentStaff=s.world.freeAgentStaff.filter(id=>id!==staffId);}
 message(s,renewal?'Staff contract renewed':'Staff member hired',`${member.name} ${renewal?'renewed their contract':'joined the club'} at ${offer.weeklyWage}k per week.`);return decision;
}
/** Run deterministic AI staffing once per Monday, including during off-season jumps. */
export function advanceAIStaff(s:CareerState,from:string,to:string):void {
 if(from>to)throw Error('Invalid staff calendar interval');const d=new Date(`${from}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+1);
 while(d.toISOString().slice(0,10)<=to){const date=d.toISOString().slice(0,10);if(d.getUTCDay()===BALANCE.trainingPrototype.trainingWeekday&&(!s.lastAIStaffDate||date>s.lastAIStaffDate)){
  const activity=runAIStaffWeek(s.world,s.userClubId,date,s.world.seed);s.staffActivity=[...activity.reverse(),...(s.staffActivity??[])].slice(0,BALANCE.staffMarket.maxActivityEntries);s.lastAIStaffDate=date;
 }d.setUTCDate(d.getUTCDate()+1);}
}
/** Immediate dismissal: pay configured severance, release the staff member and stop active assignments. */
export function dismissStaff(s:CareerState,staffId:string):StaffDecision {
 const member=s.world.staff[staffId],club=s.world.clubs[s.userClubId];if(!member||member.clubId!==club.id||!club.staff.includes(staffId))return {accepted:false,reason:'Staff member does not work for your club.'};
 const severance=staffSeverance(member);if(club.finances.balance<severance)return {accepted:false,reason:'Insufficient cash to pay severance.'};
 club.finances.balance-=severance;club.staff=club.staff.filter(id=>id!==staffId);member.clubId=null;member.contract.endDate=s.currentDate;if(!s.world.freeAgentStaff.includes(staffId))s.world.freeAgentStaff.push(staffId);
 for(const assignment of Object.values(s.scouting??{}))if(assignment.scoutId===staffId)assignment.active=false;
 const ledger=s.financeLedger??(s.financeLedger=[]);ledger.unshift({id:`staff-severance:${staffId}:${s.currentDate}:${ledger.length}`,date:s.currentDate,description:`Staff severance: ${member.name}`,amount:-severance});
 message(s,'Staff member dismissed',`${member.name} left the club; severance was ${severance.toFixed(1)}k.`);return {accepted:true};
}
/** Renew an own-club player contract. Terms take effect immediately. */
export function renewPlayerContract(s:CareerState,playerId:string,offer:RenewalOffer):RenewalDecision {
 const p=s.world.players[playerId],club=s.world.clubs[s.userClubId];if(!p)return {accepted:false,reason:'Player not found.'};
 const decision=evaluateRenewal(p,club,club.squad.map(id=>s.world.players[id]).filter(Boolean),club.staff.map(id=>s.world.staff[id]).filter(Boolean),offer);if(!decision.accepted)return decision;
 const start=p.contract.endDate>s.currentDate?p.contract.endDate:s.currentDate,d=new Date(`${start}T00:00:00Z`);d.setUTCFullYear(d.getUTCFullYear()+offer.years);
 p.contract={...p.contract,startDate:s.currentDate,endDate:d.toISOString().slice(0,10),wage:offer.weeklyWage};message(s,'Player contract renewed',`${p.name} renewed at ${offer.weeklyWage}k per week until ${p.contract.endDate}.`);return decision;
}
/** One project can be active at a time; all costs are paid up front. */
export function startFacilityProject(s:CareerState,type:FacilityType):RenewalDecision {
 if(!['training','youth','stadium'].includes(type))return {accepted:false,reason:'Invalid facility type.'};
 const club=s.world.clubs[s.userClubId],q=projectQuote(club,type);if(!q.eligible)return {accepted:false,reason:'This facility is already at its maximum.'};
 const projects=s.facilityProjects??(s.facilityProjects=[]);if(projects.some(p=>p.status==='building'))return {accepted:false,reason:'Another project is already in progress.'};
 if(club.finances.balance<q.cost)return {accepted:false,reason:'Insufficient cash for this project.'};
 const d=new Date(`${s.currentDate}T00:00:00Z`);d.setUTCDate(d.getUTCDate()+BALANCE.facilityProjects.durationDays);const project:FacilityProject={id:`${type}:${s.currentDate}`,type,cost:q.cost,startDate:s.currentDate,completionDate:d.toISOString().slice(0,10),status:'building'};
 club.finances.balance-=q.cost;projects.unshift(project);(s.financeLedger??(s.financeLedger=[])).unshift({id:`facility:${project.id}`,date:s.currentDate,description:`${type} facility project`,amount:-q.cost});message(s,'Facility project started',`${type} project started; expected completion ${project.completionDate}.`);return {accepted:true};
}
/** Complete due projects once, including when the offseason skips calendar days. */
export function advanceFacilityProjects(s:CareerState,to:string):void {
 const club=s.world.clubs[s.userClubId];for(const p of s.facilityProjects??[]){if(p.status!=='building'||p.completionDate>to)continue;
  const q=projectQuote(club,p.type);if(p.type==='training')club.facilities.training+=q.gain;else if(p.type==='youth')club.facilities.youth+=q.gain;else club.stadium.capacity+=q.gain;
  p.status='complete';message(s,'Facility project completed',`${p.type} project completed on ${p.completionDate}.`);
 }
}
/** Create one intake per season, without placing academy prospects in the senior squad. */
export function generateYouthIntake(s:CareerState):void {
 const youth=s.youth??(s.youth={prospectIds:[],lastIntakeSeason:0});if(youth.lastIntakeSeason>=s.seasonNumber)return;
 const players=createYouthBatch(s.world,s.world.clubs[s.userClubId],s.seasonNumber,s.world.seed);
 for(const p of players){if(s.world.players[p.id])throw Error('Youth player ID collision');}
 for(const p of players){s.world.players[p.id]=p;youth.prospectIds.push(p.id);}youth.lastIntakeSeason=s.seasonNumber;message(s,'Youth intake',`${players.length} academy prospects have joined the youth intake.`);
}
export function promoteYouth(s:CareerState,playerId:string):RenewalDecision {
 const youth=s.youth,p=s.world.players[playerId],club=s.world.clubs[s.userClubId];if(!youth?.prospectIds.includes(playerId)||!p||p.clubId!==club.id)return {accepted:false,reason:'Prospect not found in your academy.'};
 if(club.squad.includes(playerId))return {accepted:false,reason:'Player is already in the senior squad.'};
 const payroll=club.squad.reduce((n,id)=>n+(s.world.players[id]?.contract.wage??0),0)+club.staff.reduce((n,id)=>n+(s.world.staff[id]?.contract.wage??0),0);if(payroll+p.contract.wage>club.finances.wageBudget)return {accepted:false,reason:'Insufficient weekly wage budget to promote this player.'};
 club.squad.push(playerId);youth.prospectIds=youth.prospectIds.filter(id=>id!==playerId);message(s,'Youth promotion',`${p.name} has joined the senior squad.`);return {accepted:true};
}
export function releaseYouth(s:CareerState,playerId:string):RenewalDecision {
 const youth=s.youth,p=s.world.players[playerId];if(!youth?.prospectIds.includes(playerId)||!p||p.clubId!==s.userClubId)return {accepted:false,reason:'Prospect not found in your academy.'};
 youth.prospectIds=youth.prospectIds.filter(id=>id!==playerId);p.clubId=null;message(s,'Youth release',`${p.name} has been released from the academy.`);return {accepted:true};
}
export interface TableRow {clubId:string;played:number;won:number;drawn:number;lost:number;gf:number;ga:number;points:number;form:string[]}
export const FORMATIONS:Record<string,PositionId[]>={
 '4-4-2':['GK','LB','CB','CB','RB','LM','CM','CM','RM','ST','ST'],
 '4-3-3':['GK','LB','CB','CB','RB','CDM','CM','CM','LW','RW','ST'],
 '4-2-3-1':['GK','LB','CB','CB','RB','CDM','CDM','LM','CAM','RM','ST'],
 '3-5-2':['GK','CB','CB','CB','LM','CM','CDM','CM','RM','ST','ST'],
 '5-3-2':['GK','LWB','CB','CB','CB','RWB','CM','CDM','CM','ST','ST'],
};
const DEFAULT_ROLES:Record<PositionId,RoleId>={GK:'GK',LB:'FB',CB:'CB',RB:'FB',LWB:'WB',RWB:'WB',CDM:'DM',CM:'B2B',CAM:'AM',LM:'WM',RM:'WM',LW:'WG',RW:'WG',ST:'CF'};
export function defaultLineup(club:Club,world:World,formation='4-3-3'):Lineup {
 const roster=club.squad.map(id=>world.players[id]).filter(Boolean),pool=roster.filter(p=>!p.injury);if(pool.length<11)pool.push(...roster.filter(p=>!!p.injury).slice(0,11-pool.length));const starters:string[]=[];
 for(const position of FORMATIONS[formation]??FORMATIONS['4-3-3']){pool.sort((a,b)=>{const score=(p:Player)=>calculateOverall(p.attributes,position)+(p.primaryPosition===position?25:0)+(p.positions.find(q=>q.position===position)?.familiarity??0)*0.1;return score(b)-score(a)});const p=pool.shift();if(!p)throw new Error('Not enough fit players for a lineup');starters.push(p.id);}
 return {starters,bench:pool.slice(0,9).map(p=>p.id)};
}
export function availableClubs(seed:number):{id:string;name:string}[]{const w=generateWorld(seed);return w.league.clubs.map(id=>({id,name:w.clubs[id].name}));}
export function newCareer(seed:number,clubId:string,managerName:string, suppliedWorld?:World):CareerState {
 const world=suppliedWorld?structuredClone(suppliedWorld):generateWorld(seed);if(!world.clubs[clubId])throw Error('Club not found');const lineup=defaultLineup(world.clubs[clubId],world);
 const state:CareerState={version:SAVE_VERSION,engineVersion:ENGINE_VERSION,world,userClubId:clubId,managerName:managerName.trim()||'Manager',currentDate:world.generatedAt,seasonNumber:1,results:{},lineup,inbox:[],settings:{theme:'dark'},training:{enabled:false,category:'technical',intensity:'normal'},scouting:{},international:{tournaments:{}},transfers:[],financeLedger:[],staffInterviews:{},staffActivity:[],lastAIStaffDate:world.generatedAt,facilityProjects:[],youth:{prospectIds:[],lastIntakeSeason:0}};
 setFormation(state,'4-3-3');generateYouthIntake(state);message(state,'Welcome to the club',`The board welcomes ${state.managerName}. A new league season awaits.`);return state;
}
/** Apply each crossed month once, including months skipped during offseason rollover. */
export function advanceFinances(s:CareerState,from:string,to:string):void {
 if(from>to)throw Error('Invalid finance interval');const d=new Date(`${from.slice(0,7)}-01T00:00:00Z`);d.setUTCMonth(d.getUTCMonth()+1);
 const ledger=s.financeLedger??(s.financeLedger=[]),club=s.world.clubs[s.userClubId];
 while(d.toISOString().slice(0,10)<=to){const date=d.toISOString().slice(0,10),id=`month:${date.slice(0,7)}`;
  if(!ledger.some(e=>e.id===id)){const cash=monthlyCashflow(club,club.squad.map(id=>s.world.players[id]).filter(Boolean),club.staff.map(id=>s.world.staff[id]).filter(Boolean));club.finances.balance+=cash.net;ledger.unshift({id,date,description:'Monthly sponsorship less player and staff wages',amount:cash.net});}
  d.setUTCMonth(d.getUTCMonth()+1);
 }
}
/** Advance the international calendar across match days and off-season jumps. */
export function advanceInternationalCalendar(s:CareerState,from:string,to:string):void {
 const previous=s.international??{tournaments:{}},oldWinners=new Set(Object.entries(previous.tournaments).filter(([,t])=>!!t.competition.championId).map(([year])=>year));
 s.international=advanceInternational(previous,from,to,s.world.seed,s.multiWorld);
 for(const [year,t] of Object.entries(s.international.tournaments))if(t.competition.championId&&!oldWinners.has(year))message(s,'International competition',`${t.competition.championId} won the ${year} international tournament.`);
}
/** Start a 21-division career without changing legacy/imported careers. */
export function newMultiCareer(seed:number,leagueId:string,clubId:string,managerName:string,supplied?:MultiLeagueWorld):CareerState {
 const world=supplied?structuredClone(supplied):generateMultiLeagueWorld(seed),league=world.leagues[leagueId];if(!league||!league.league.clubs.includes(clubId))throw Error('Club is not in the selected league');
 const state=newCareer(seed,clubId,managerName,league);world.leagues[leagueId]=state.world;state.multiWorld=world;state.activeLeagueId=leagueId;return state;
}
export interface WorldFixtureInput {leagueId:string;fixtureId:string;input:MatchInput}
export interface WorldFixtureScore {leagueId:string;fixtureId:string;homeScore:number;awayScore:number}
/** Imported divisions are advanced by calendar date, with remaining fixtures completed at season end. */
function externalDue(s:CareerState,f:Fixture):boolean {
 if(!s.multiWorld?.imported)return f.round===s.world.season.currentRound&&!f.played;
 const finalRound=s.world.season.fixtures.every(x=>x.played||x.round===s.world.season.currentRound);
 return !f.played&&(f.date<=s.currentDate||finalRound);
}
/** Fast inputs for this round outside the user's division; no UI or worker dependencies. */
export function externalRoundInputs(s:CareerState):WorldFixtureInput[]{
 if(!s.multiWorld||!s.activeLeagueId)return [];const round=s.world.season.currentRound,result:WorldFixtureInput[]=[];
 for(const id of s.multiWorld.leagueIds){if(id===s.activeLeagueId)continue;const world=s.multiWorld.leagues[id];
  const proxy={...s,world,userClubId:'',lineup:{starters:[],bench:[]}} as CareerState;
  for(const f of world.season.fixtures.filter(f=>externalDue(s,f)))result.push({leagueId:id,fixtureId:f.id,input:matchInput(proxy,f)});
 }return result;
}
/** Validate an entire result batch before mutating the world. */
export function applyExternalRound(s:CareerState,scores:readonly WorldFixtureScore[]):void {
 if(!s.multiWorld||!s.activeLeagueId){if(scores.length)throw Error('No multi-league world');return;}
 const round=s.world.season.currentRound,expected=new Map<string,{leagueId:string;fixture:Fixture}>();
 for(const id of s.multiWorld.leagueIds){if(id===s.activeLeagueId)continue;for(const fixture of s.multiWorld.leagues[id].season.fixtures.filter(f=>externalDue(s,f)))expected.set(fixture.id,{leagueId:id,fixture});}
 if(scores.length!==expected.size||new Set(scores.map(x=>x.fixtureId)).size!==scores.length)throw Error('Incomplete world fixture batch');
 for(const r of scores){const item=expected.get(r.fixtureId);if(!item||item.leagueId!==r.leagueId||!Number.isInteger(r.homeScore)||!Number.isInteger(r.awayScore)||r.homeScore<0||r.awayScore<0)throw Error('Invalid world fixture score');}
 for(const r of scores){const f=expected.get(r.fixtureId)!.fixture;f.played=true;f.homeScore=r.homeScore;f.awayScore=r.awayScore;}
 for(const id of s.multiWorld.leagueIds)if(id!==s.activeLeagueId)s.multiWorld.leagues[id].season.currentRound=(s.multiWorld.leagues[id].season.fixtures.find(f=>!f.played)?.round??round+1);
}
function message(s:CareerState,subject:string,body:string){s.inbox.unshift({id:`message-${s.seasonNumber}-${s.inbox.length+1}`,date:s.currentDate,subject,body,read:false});}
/** Assign a complete active XI to formation slots without mutating the supplied tactics. */
export function formationTactics(t:Tactics,formation:string,ids:readonly string[]):Tactics {const slots=FORMATIONS[formation];if(!slots||ids.length!==slots.length||new Set(ids).size!==ids.length)throw Error('Choose a valid formation with eleven active players');const next=structuredClone(t);next.formation=formation;next.playerRoles={};ids.forEach((id,i)=>{const position=slots[i];next.playerRoles[id]={playerId:id,position,role:DEFAULT_ROLES[position],duty:'support'};});return next;}
export function setFormation(s:CareerState,formation:string):void {const slots=FORMATIONS[formation];if(!slots)throw Error('Unsupported formation');const t=s.world.clubs[s.userClubId].tactics;t.formation=formation;t.playerRoles={};s.lineup.starters.forEach((id,i)=>{const position=slots[i];t.playerRoles[id]={playerId:id,position,role:DEFAULT_ROLES[position],duty:'support'};});}
export function changeSelection(s:CareerState,outId:string,inId:string):void {const idx=s.lineup.starters.indexOf(outId),b=s.lineup.bench.indexOf(inId);if(idx<0||b<0)throw Error('Choose a starter and a bench player');const old=s.world.clubs[s.userClubId].tactics.playerRoles[outId];s.lineup.starters[idx]=inId;s.lineup.bench[b]=outId;delete s.world.clubs[s.userClubId].tactics.playerRoles[outId];s.world.clubs[s.userClubId].tactics.playerRoles[inId]={...old,playerId:inId};}
export function table(s:CareerState):TableRow[] {const rows=s.world.league.clubs.map(clubId=>({clubId,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0,form:[]} as TableRow));const map=Object.fromEntries(rows.map(r=>[r.clubId,r]));for(const f of s.world.season.fixtures){if(!f.played||f.homeScore===undefined||f.awayScore===undefined)continue;const h=map[f.homeClubId],a=map[f.awayClubId];h.played++;a.played++;h.gf+=f.homeScore;h.ga+=f.awayScore;a.gf+=f.awayScore;a.ga+=f.homeScore;if(f.homeScore>f.awayScore){h.won++;h.points+=3;a.lost++;h.form.push('W');a.form.push('L');}else if(f.homeScore<f.awayScore){a.won++;a.points+=3;h.lost++;a.form.push('W');h.form.push('L');}else{h.drawn++;a.drawn++;h.points++;a.points++;h.form.push('D');a.form.push('D');}}return rows.sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||s.world.clubs[a.clubId].name.localeCompare(s.world.clubs[b.clubId].name));}
export function nextRound(s:CareerState):Fixture[]{const first=s.world.season.fixtures.find(f=>!f.played);return first?s.world.season.fixtures.filter(f=>f.round===first.round&&!f.played):[];}
export function userFixture(s:CareerState):Fixture|undefined{return nextRound(s).find(f=>f.homeClubId===s.userClubId||f.awayClubId===s.userClubId);}
export function advance(s:CareerState):Fixture|undefined {
 const f=userFixture(s);if(!f)return undefined;
 // Advance each calendar day, applying recovery and completed calendar systems.
 while(s.currentDate<f.date){const previousDate=s.currentDate;const d=new Date(s.currentDate+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);s.currentDate=d.toISOString().slice(0,10);for(const p of Object.values(s.world.players)){p.condition=Math.min(100,p.condition+1.2);if(p.injury){const days=Math.floor((Date.parse(s.currentDate+'T00:00:00Z')-Date.parse(p.injury.date+'T00:00:00Z'))/86400000);p.injury.weeksOut=Math.max(0,Math.ceil((7-days)/7));if(days>=7)p.injury=null;}}
  advanceFacilityProjects(s,s.currentDate);
  if(s.training?.enabled&&d.getUTCDay()===BALANCE.trainingPrototype.trainingWeekday){const club=s.world.clubs[s.userClubId],staff=club.staff.map(id=>s.world.staff[id]).filter(Boolean);let trained=0,injured=0,gain=0;for(const id of club.squad){const p=s.world.players[id];if(!p||p.injury)continue;const result=trainWeek(p,staff,{category:s.training.category,intensity:s.training.intensity,facilities:club.facilities.training,date:s.currentDate,seed:hash(`${s.world.seed}:${s.currentDate}:${id}`)});s.world.players[id]=result.player;trained++;gain+=result.attributeGain;if(result.injured)injured++;}const report=`${trained} players trained · ${gain.toFixed(1)} total attribute points · ${injured} new injuries.`;s.training.lastReport=report;message(s,'Weekly training report',report);}
  advanceInternationalCalendar(s,previousDate,s.currentDate);advanceFinances(s,previousDate,s.currentDate);advanceAIStaff(s,previousDate,s.currentDate);
  if(d.getUTCDay()===BALANCE.trainingPrototype.trainingWeekday&&s.scouting){let visits=0;for(const [id,k] of Object.entries(s.scouting)){if(!k.active||!s.world.players[id]||!s.world.staff[k.scoutId]||k.viewings>=BALANCE.scoutingPrototype.maxViewings)continue;const next=recordViewing(k);s.scouting[id]={...next,active:next.viewings<BALANCE.scoutingPrototype.maxViewings};visits++;}if(visits)message(s,'Scouting update',`${visits} scouting assignment${visits===1?'':'s'} updated.`);}
 }
 return f;
}
function hash(str:string):number {let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function teamInput(s:CareerState,id:string):MatchTeamInput {const club=s.world.clubs[id];let selection=id===s.userClubId?s.lineup:defaultLineup(club,s.world,club.tactics.formation);if(selection.starters.some(pid=>s.world.players[pid].injury)){selection=defaultLineup(club,s.world,club.tactics.formation);if(id===s.userClubId){s.lineup=selection;setFormation(s,club.tactics.formation);}}const tactics=structuredClone(club.tactics);if(id!==s.userClubId&&FORMATIONS[tactics.formation]){const slots=FORMATIONS[tactics.formation];tactics.playerRoles={};selection.starters.forEach((pid,i)=>{const position=slots[i];tactics.playerRoles[pid]={playerId:pid,position,role:DEFAULT_ROLES[position],duty:'support'};});}return {club,starters:selection.starters.map(p=>s.world.players[p]),bench:selection.bench.map(p=>s.world.players[p]),tactics};}
export function matchInput(s:CareerState,f:Fixture):MatchInput{return {seed:hash(`${s.world.seed}-${s.seasonNumber}-${f.id}`),home:teamInput(s,f.homeClubId),away:teamInput(s,f.awayClubId),ai:true,aiSides:f.homeClubId===s.userClubId?['away']:f.awayClubId===s.userClubId?['home']:['home','away']};}
export function recordMatch(s:CareerState,fid:string,r:EngineResult):void {const f=s.world.season.fixtures.find(x=>x.id===fid);if(!f||f.played)throw Error('Fixture missing or already played');if(r.homeId!==f.homeClubId||r.awayId!==f.awayClubId)throw Error('Result does not match fixture');f.played=true;f.homeScore=r.homeScore;f.awayScore=r.awayScore;f.matchId=f.id;if(f.homeClubId===s.userClubId){const club=s.world.clubs[s.userClubId],receipts=gateReceipts(club);club.finances.balance+=receipts;(s.financeLedger??(s.financeLedger=[])).unshift({id:`gate:${f.id}`,date:s.currentDate,description:`Matchday gate: ${s.world.clubs[f.awayClubId].name}`,amount:receipts});}s.results[f.id]=(f.homeClubId===s.userClubId||f.awayClubId===s.userClubId)?r:{...r,events:[]};
 for(const [pid,stats] of Object.entries(r.players)){const p=s.world.players[pid];if(!p||stats.minutes<=0)continue;const old=p.stats.appearances;p.stats.appearances++;p.stats.minutes+=Math.round(stats.minutes);p.stats.goals+=stats.goals;p.stats.assists+=stats.assists;p.stats.yellowCards+=stats.yellowCards;p.stats.redCards+=stats.redCards;p.stats.averageRating=(p.stats.averageRating*old+stats.rating)/(old+1);p.form=Math.max(-10,Math.min(10,(stats.rating-6.5)*3));p.condition=Math.max(30,p.condition-stats.minutes*0.16);p.morale=Math.max(0,Math.min(100,p.morale+(stats.rating-6.5)));}
 for(const e of r.events.filter(e=>e.type==='injury'&&e.playerId)){const p=s.world.players[e.playerId!];if(p){p.injury={type:'knock',bodyPart:'unspecified',severity:10,weeksOut:1,date:s.currentDate};if(p.clubId===s.userClubId)message(s,'Injury news',`${p.name} picked up an injury and is expected to miss a week.`);}}
 if(f.homeClubId===s.userClubId||f.awayClubId===s.userClubId)message(s,'Match report',`${s.world.clubs[f.homeClubId].name} ${r.homeScore}–${r.awayScore} ${s.world.clubs[f.awayClubId].name}.`);
}
/** Mark the round complete; recovery happens on daily calendar advancement. */
export function finishRound(s:CareerState):void {s.world.season.currentRound++;}
export function seasonOver(s:CareerState):boolean{return s.world.season.fixtures.every(f=>f.played);}
export function startNextSeason(s:CareerState):void {
 if(!seasonOver(s))throw Error('Season not finished');
 const champion=table(s)[0],championName=s.world.clubs[champion.clubId].name,old=s.world.season,year=Number(old.year.slice(0,4))+1,nextSeason=s.seasonNumber+1;
 // Validate all divisions before advancing the off-season or changing the career.
 if(s.multiWorld&&s.multiWorld.leagueIds.some(id=>s.multiWorld!.leagues[id].season.fixtures.some(f=>!f.played||f.homeScore===undefined||f.awayScore===undefined)))throw Error('World league season not complete');
 const worldEnd=s.multiWorld?.imported?Math.max(...s.multiWorld.leagueIds.flatMap(id=>s.multiWorld!.leagues[id].season.fixtures.map(f=>Date.parse(f.date+'T00:00:00Z')))):Date.parse(s.currentDate+'T00:00:00Z');
 const endDate=new Date(worldEnd).toISOString().slice(0,10), provisional=`${year}-08-01`,nextStart=s.multiWorld?.imported?(endDate>s.currentDate?endDate:s.currentDate):provisional;if(s.currentDate<=nextStart){advanceInternationalCalendar(s,s.currentDate,nextStart);advanceFinances(s,s.currentDate,nextStart);advanceAIStaff(s,s.currentDate,nextStart);advanceFacilityProjects(s,nextStart);}
 const rolled=s.multiWorld?rolloverDirectWorld(s.multiWorld):undefined;
 if(rolled){
  const nextLeagueId=rolled.leagueIds.find(id=>rolled.leagues[id].league.clubs.includes(s.userClubId));if(!nextLeagueId)throw Error('User club missing after world rollover');
  s.multiWorld=rolled;s.activeLeagueId=nextLeagueId;s.world=rolled.leagues[nextLeagueId];
  for(const assignment of Object.values(s.scouting??{}))if(!s.world.players[assignment.playerId]||!s.world.staff[assignment.scoutId])assignment.active=false;
 }else{
  const nextDate=(date:string)=>{const d=new Date(date+'T00:00:00Z');d.setUTCFullYear(d.getUTCFullYear()+1);return d.toISOString().slice(0,10)};
  const fixtures=old.fixtures.map(f=>({id:`s${nextSeason}-${f.round}-${f.id}`,homeClubId:f.awayClubId,awayClubId:f.homeClubId,date:nextDate(f.date),competition:'league' as const,round:f.round,played:false}));
  s.world.season={id:`season-${nextSeason}`,year:`${year}/${String((year+1)%100).padStart(2,'0')}`,leagueId:old.leagueId,fixtures,currentRound:1};
 }
 s.seasonNumber=nextSeason;s.results={};s.currentDate=nextStart;
 const worlds=s.multiWorld?Object.values(s.multiWorld.leagues):[s.world];
 for(const w of worlds)for(const p of Object.values(w.players)){p.age++;const rate=p.age<=BALANCE.match.careerYouthAge?BALANCE.match.careerYouthGrowth:p.age>=BALANCE.match.careerDeclineAge?-BALANCE.match.careerDecline:0;for(const key of Object.keys(p.attributes) as (keyof typeof p.attributes)[])p.attributes[key]=Math.max(1,Math.min(100,p.attributes[key]+rate));p.currentAbility=calculateOverall(p.attributes,p.primaryPosition);p.potentialAbility=Math.max(p.currentAbility,p.potentialAbility);p.stats={appearances:0,starts:0,minutes:0,goals:0,assists:0,cleanSheets:0,yellowCards:0,redCards:0,averageRating:0};}
 generateYouthIntake(s);message(s,'New season',`${championName} were champions last season. The new campaign begins.`);
}

export function updateTactics(s:CareerState,t:Tactics):void {s.world.clubs[s.userClubId].tactics=structuredClone(t);}
export function roleFor(s:CareerState,id:string,role:RoleId,duty:Duty):void {const r=s.world.clubs[s.userClubId].tactics.playerRoles[id];if(r){r.role=role;r.duty=duty;}}
