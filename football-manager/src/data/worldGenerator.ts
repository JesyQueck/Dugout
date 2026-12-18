import { BALANCE, STAFF_ROLES } from '../config/balance.js';
import { ALL_ATTRIBUTES } from './types.js';
import type { AttributeId, Attributes, Club, Fixture, Player, PositionId, RoleId, StaffMember, StaffRatings, StaffRole, StaffSpecialty, World } from './types.js';
import { CLUB_NAMES, FIRST_NAMES, LAST_NAMES } from './names.js';
import { calculateOverall } from '../simulation/overall.js';

/** Deterministic seed -> world: no wall clock or Math.random. */
export function generateWorld(seed: number = BALANCE.world.seed): World {
  const c = BALANCE.world;
  let state = seed >>> 0;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const between = (min: number, max: number) => min + random() * (max - min);
  const integer = (min: number, max: number) => Math.floor(between(min, max + 1));
  const clamp = (v: number) => Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, v));
  const pick = <T>(items: readonly T[]): T => items[integer(0, items.length - 1)];
  const name = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
  const date = (yearOffset: number) => `${Number(c.startDate.slice(0,4)) + yearOffset}${c.startDate.slice(4)}`;
  const clubs: World['clubs'] = {}, players: World['players'] = {}, staff: World['staff'] = {};
  const leagueIds: string[] = [], freeAgentStaff: string[] = [];
  const roles: Record<PositionId, RoleId> = {GK:'GK',LB:'FB',CB:'CB',RB:'FB',LWB:'WB',RWB:'WB',CDM:'DM',CM:'B2B',CAM:'AP',LM:'WM',RM:'WM',LW:'WG',RW:'WG',ST:'CF'};
  const special: Record<StaffRole, StaffSpecialty> = {'assistant-manager':'general','first-team-coach':'technical','fitness-coach':'fitness',physio:'medical','head-of-youth':'youth',analyst:'analysis','chief-scout':'scouting',scout:'scouting',doctor:'medical','youth-coach':'youth','goalkeeping-coach':'goalkeeping','director-of-football':'general'};
  const relevant: Record<StaffRole, (keyof StaffRatings)[]> = {'assistant-manager':['manManagement','tacticalKnowledge'], 'first-team-coach':['coachingAbility','technicalKnowledge'], 'fitness-coach':['coachingAbility','fitnessKnowledge'],physio:['physiotherapyKnowledge'], 'head-of-youth':['youthKnowledge','judgingAbility'],analyst:['analysisKnowledge'], 'chief-scout':['scoutingKnowledge','judgingAbility'], scout:['scoutingKnowledge','judgingAbility'],doctor:['medicalKnowledge'], 'youth-coach':['coachingAbility','youthKnowledge'], 'goalkeeping-coach':['coachingAbility','goalkeepingKnowledge'], 'director-of-football':['judgingAbility','manManagement']};
  const ratingKeys: (keyof StaffRatings)[] = ['coachingAbility','motivation','tacticalKnowledge','judgingAbility','manManagement','attackingKnowledge','defendingKnowledge','technicalKnowledge','fitnessKnowledge','goalkeepingKnowledge','youthKnowledge','analysisKnowledge','scoutingKnowledge','physiotherapyKnowledge','medicalKnowledge','reputation'];
  let staffCount = 0;
  function createStaff(role: StaffRole, clubId: string | null, ability: number): string {
    const id = `staff-${++staffCount}`;
    const ratings = {} as StaffRatings;
    for (const key of ratingKeys) ratings[key] = clamp(between(ability-c.staffVariation, ability+c.staffVariation) + (relevant[role].includes(key) ? c.staffRoleBonus : 0));
    const age = integer(c.minStaffAge,c.maxStaffAge);
    const member: StaffMember = { id, name:name(), role, specialty:special[role], age, nationality:'Northland', ratings, personality:'Professional', contract:{startDate:c.startDate,endDate:date(c.contractYears),wage:ability/c.staffSalaryDivisor}, experience:Math.max(0, age-c.staffExperienceOffset),formerPlayer:random()<0.5,clubId };
    if (role === 'scout' || role === 'chief-scout') member.preferredRegion = c.scoutRegion;
    staff[id] = member; return id;
  }
  for (let i=0; i<c.leagueSize; i++) {
    const id = `club-${i+1}`, tier = Math.floor(i / (c.leagueSize / c.tierAbility.length)), ability = c.tierAbility[tier];
    leagueIds.push(id);
    const squad: string[] = [], clubStaff: string[] = [];
    for (let j=0; j<c.squadSize; j++) {
      const position = c.squadPositions[j], pid = `player-${i*c.squadSize+j+1}`, age = integer(c.minAge,c.maxAge);
      const attrs = {} as Attributes;
      const weights = BALANCE.positionWeights[position] as Partial<Record<AttributeId, number>>;
      for (const key of ALL_ATTRIBUTES) {
        const isGk = key.startsWith('gk') || ['handling','aerialAbility','commandOfArea','communication','oneOnOnes'].includes(key);
        const penalty = position === 'GK' ? (isGk ? 0 : c.goalkeeperOutfieldPenalty) : (isGk ? c.nonGoalkeeperGkPenalty : 0);
        attrs[key] = clamp(between(ability-c.variation,ability+c.variation) + (weights[key] ? c.keyAttributeBonus : 0) - penalty);
      }
      const overall = calculateOverall(attrs,position);
      const hidden = () => between(BALANCE.attributes.min,BALANCE.attributes.max);
      const player: Player = {id:pid,name:name(),age,dateOfBirth:`${Number(c.startDate.slice(0,4))-age}${c.startDate.slice(4)}`,nationality:'Northland',primaryPosition:position,positions:[{position,familiarity:c.defaultFamiliarity}],role:roles[position],attributes:attrs,hidden:{consistency:hidden(),injuryProneness:hidden(),bigMatchTemperament:hidden(),professionalism:hidden(),ambition:hidden(),loyalty:hidden()},currentAbility:overall,potentialAbility:clamp(overall+between(c.potentialGrowthMin,c.potentialGrowthMax)),condition:c.initialCondition,sharpness:c.initialSharpness,morale:c.initialMorale,form:0,happiness:c.initialHappiness,injury:null,contract:{startDate:c.startDate,endDate:date(c.contractYears),wage:overall/c.salaryDivisor,transferStatus:'not-for-sale',transferValue:overall*c.valueMultiplier},personality:'Professional',squadStatus:'rotation',stats:{appearances:0,starts:0,minutes:0,goals:0,assists:0,cleanSheets:0,yellowCards:0,redCards:0,averageRating:0},clubId:id};
      players[pid]=player; squad.push(pid);
    }
    for (const role of STAFF_ROLES) clubStaff.push(createStaff(role,id,ability+c.staffBaseOffset));
    const budget = ability*c.transferBudgetMultiplier, wage = ability*c.wageBudgetMultiplier;
    const facility = () => clamp(ability+c.facilityOffset+between(-c.variation,c.variation));
    const club: Club = {id,name:CLUB_NAMES[i],shortName:CLUB_NAMES[i].split(' ')[0],colors:{primary:['#244c88','#a42f3b','#26755d','#6b4386'][i%4],secondary:'#ffffff'},squad,staff:clubStaff,stadium:{name:`${CLUB_NAMES[i].split(' ')[0]} Park`,capacity:Math.round(c.stadiumBase+ability*c.stadiumAbilityMultiplier),condition:c.stadiumCondition},facilities:{training:facility(),youth:facility(),youthRecruitment:facility(),medical:facility(),dataAnalysis:facility(),scouting:facility()},finances:{balance:ability*c.balanceMultiplier,transferBudget:budget,wageBudget:wage,income:[{name:'Sponsorship',amount:ability*c.sponsorshipMultiplier,frequency:'seasonal'}],sponsorshipValue:ability*c.sponsorshipMultiplier,ticketPrice:c.ticketPrice,debt:0},reputation:clamp(ability+c.reputationOffset),fanBase:Math.round(ability*c.fanBaseMultiplier),fanMood:c.initialMorale,board:{confidence:c.boardConfidence,objectives:[],transferBudget:budget,wageBudget:wage,patience:c.boardPatience,jobSecurity:'safe',contractEndDate:date(c.contractYears)},tactics:{formation:'4-3-3',mentality:'balanced',style:'balanced',pressingIntensity:c.initialTacticalValue,defensiveLine:c.initialTacticalValue,width:c.initialTacticalValue,tempo:c.initialTacticalValue,playerRoles:{},setPieces:{attackingCorners:'Default',defendingCorners:'Default',attackingFreeKicks:'Default',defendingFreeKicks:'Default'}},tier};
    clubs[id]=club;
  }
  for (const role of STAFF_ROLES) for(let i=0;i<c.freeStaffPerRole;i++) freeAgentStaff.push(createStaff(role,null,pick(c.tierAbility)));
  // Circle method: 19 rounds each half, each pair meets once home and once away.
  const fixtures: Fixture[] = [], rotation = [...leagueIds], rounds = leagueIds.length - 1;
  for (let r=0;r<rounds;r++) {
    for (let i=0;i<rotation.length/2;i++) {
      let home=rotation[i], away=rotation[rotation.length-1-i];
      if ((r+i)%2) [home,away]=[away,home];
      for (let leg=0;leg<2;leg++) {
        const round=r+1+leg*rounds, d=new Date(`${c.startDate}T00:00:00Z`);
        d.setUTCDate(d.getUTCDate()+(round-1)*c.seasonRoundDays+(leg ? c.midSeasonBreakDays : 0));
        fixtures.push({id:`fixture-${round}-${i+1}`,homeClubId:leg?away:home,awayClubId:leg?home:away,date:d.toISOString().slice(0,10),competition:'league',round,played:false});
      }
    }
    rotation.splice(1,0,rotation.pop()!);
  }
  fixtures.sort((a,b)=>a.round-b.round || a.id.localeCompare(b.id));
  return {seed,generatedAt:c.startDate,league:{id:'league-1',name:'Northland Premier League',country:'Northland',clubs:leagueIds,level:1,promotionSlots:0,relegationSlots:3},season:{id:'season-1',year:c.season,leagueId:'league-1',fixtures,currentRound:1},clubs,players,staff,freeAgentStaff,vacancies:[],staffOffers:[],jobOffers:[],knowledge:{},shortlists:[],transferTargets:[],oppositionReports:[],scoutAssignments:[]};
}
