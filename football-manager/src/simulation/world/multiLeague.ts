/** Experimental multi-league generation. No coupling to the playable career/save. */
import { BALANCE } from '../../config/balance.js';
import { generateWorld } from '../../data/worldGenerator.js';
import { roundRobin, standings, tierMovement } from './competition.js';
import type { World } from '../../data/types.js';

export interface MultiLeagueWorld {version:1;seed:number;leagueIds:string[];leagues:Record<string,World>; imported?:{database:import('../../game/databaseV2.js').WorldDatabaseImport; nationalOnlyPlayers:Record<string,import('../../data/types.js').Player>}}

/** Namespace generated IDs and every reference that the base generator actually creates.
 * Starting from a fresh generated world only: this is not a migration for arbitrary saves. */
function namespaceFreshWorld(world:World,leagueId:string,country:string,level:number):World {
 const prefix=(id:string)=>`${leagueId}:${id}`;
 const clubs:World['clubs']={},players:World['players']={},staff:World['staff']={};
 for(const p of Object.values(world.players)){p.id=prefix(p.id);p.clubId=p.clubId?prefix(p.clubId):null;p.nationality=country;players[p.id]=p;}
 for(const m of Object.values(world.staff)){m.id=prefix(m.id);m.clubId=m.clubId?prefix(m.clubId):null;m.nationality=country;staff[m.id]=m;}
 for(const c of Object.values(world.clubs)){
  c.id=prefix(c.id);c.name=`${c.name} ${country} ${level}`;c.squad=c.squad.map(prefix);c.staff=c.staff.map(prefix);
  c.tactics.playerRoles=Object.fromEntries(Object.entries(c.tactics.playerRoles).map(([id,role])=>[prefix(id),{...role,playerId:prefix(role.playerId)}]));
  clubs[c.id]=c;
 }
 world.clubs=clubs;world.players=players;world.staff=staff;world.freeAgentStaff=world.freeAgentStaff.map(prefix);
 world.league={...world.league,id:leagueId,name:`${country} ${level===1?'Premier':'Second'} League`,country,level,clubs:world.league.clubs.map(prefix),promotionSlots:level===2?BALANCE.worldCompetitions.directMovementPlaces:0,relegationSlots:level===1&&(BALANCE.worldCompetitions.secondTierCountries as readonly string[]).includes(country)?BALANCE.worldCompetitions.directMovementPlaces:0};
 world.season={...world.season,id:prefix(world.season.id),leagueId,fixtures:world.season.fixtures.map(f=>({...f,id:prefix(f.id),homeClubId:prefix(f.homeClubId),awayClubId:prefix(f.awayClubId)}))};
 return world;
}

/** Generate 15 provisional top divisions and six second divisions deterministically. */
export function generateMultiLeagueWorld(seed:number):MultiLeagueWorld {
 const config=BALANCE.worldCompetitions,leagues:Record<string,World>={},leagueIds:string[]=[];
 for(const country of config.countries){for(const level of (config.secondTierCountries as readonly string[]).includes(country)?[1,2]:[1]){
  const id=`${country.toLowerCase()}-${level}`;
  // FNV-style integer hash is used for independent deterministic streams, not tuning.
  let leagueSeed=seed>>>0;for(const ch of id)leagueSeed=Math.imul(leagueSeed^ch.charCodeAt(0),16777619)>>>0;
  leagues[id]=namespaceFreshWorld(generateWorld(leagueSeed),id,country,level);leagueIds.push(id);
 }}
 return {version:1,seed,leagueIds,leagues};
}

/** Offline prototype rollover for completed double-round-robin leagues.
 * Direct promotion/relegation only; no playoffs, continental qualification or calendar events. */
export function rolloverDirectWorld(input:MultiLeagueWorld):MultiLeagueWorld {
 const output=structuredClone(input), config=BALANCE.worldCompetitions;
 const ranks:Record<string,string[]>={};
 for(const id of output.leagueIds){
  const w=output.leagues[id];
  if(w.season.fixtures.some(f=>!f.played||f.homeScore===undefined||f.awayScore===undefined))throw Error(`League ${id} is not complete`);
  ranks[id]=standings(w.league.clubs,w.season.fixtures.map(f=>({homeClubId:f.homeClubId,awayClubId:f.awayClubId,homeScore:f.homeScore!,awayScore:f.awayScore!})),config.points).map(r=>r.clubId);
 }
 const transfer=(clubId:string,from:World,to:World)=>{
  const club=from.clubs[clubId];if(!club||to.clubs[clubId])throw Error('Invalid transfer between leagues');
  to.clubs[clubId]=club;delete from.clubs[clubId];
  for(const id of club.squad)if(!from.players[id]||to.players[id])throw Error('Invalid squad reference');
  for(const id of club.staff)if(!from.staff[id]||to.staff[id])throw Error('Invalid staff reference');
  // Include academy players and any other club-owned players, not only senior squad members.
  for(const player of Object.values(from.players).filter(p=>p.clubId===clubId)){if(to.players[player.id])throw Error('Duplicate player');to.players[player.id]=player;delete from.players[player.id];}
  for(const member of Object.values(from.staff).filter(m=>m.clubId===clubId)){if(to.staff[member.id])throw Error('Duplicate staff');to.staff[member.id]=member;delete from.staff[member.id];}
 };
 const pairs:{first:string;second:string}[]=output.imported?output.imported.database.leagues.flatMap(l=>[...(l.promotesToLeagueId?[{first:l.promotesToLeagueId,second:l.id}]:[]),...(l.relegatesToLeagueId?[{first:l.id,second:l.relegatesToLeagueId}]:[])]).filter((p,i,list)=>list.findIndex(q=>q.first===p.first&&q.second===p.second)===i):config.secondTierCountries.map(country=>({first:`${country.toLowerCase()}-1`,second:`${country.toLowerCase()}-2`}));
 const alreadyMoved=new Set<string>();
 for(const {first,second} of pairs){
  const upper=output.leagues[first],lower=output.leagues[second];
  const upperEligible=ranks[first].filter(id=>!alreadyMoved.has(id)),lowerEligible=ranks[second].filter(id=>!alreadyMoved.has(id));
  const places=output.imported?Math.min(config.directMovementPlaces,Math.floor(ranks[first].length/2),Math.floor(ranks[second].length/2),upperEligible.length,lowerEligible.length):config.directMovementPlaces;
  const movement=tierMovement(upperEligible,lowerEligible,{directPlaces:places,playoffPlaces:0},[]);
  for(const id of [...movement.promoted,...movement.relegated])alreadyMoved.add(id);
  for(const clubId of movement.relegated)transfer(clubId,upper,lower);
  for(const clubId of movement.promoted)transfer(clubId,lower,upper);
  const relegated=new Set(movement.relegated),promoted=new Set(movement.promoted);
  ranks[first]=[...ranks[first].filter(id=>!relegated.has(id)),...movement.promoted];
  ranks[second]=[...ranks[second].filter(id=>!promoted.has(id)),...movement.relegated];
 }
 for(const id of output.leagueIds){
  const w=output.leagues[id],year=Number(w.season.year.slice(0,4))+1;
  if(!Number.isInteger(year))throw Error('Invalid season year');
  const spec=output.imported?.database.leagues.find(l=>l.id===id);const start=spec?`${year}-${String(spec.seasonStartMonth).padStart(2,'0')}-01`:`${year}${BALANCE.world.startDate.slice(4)}`;
  const startDate=new Date(`${start}T00:00:00Z`),endDate=spec?new Date(Date.UTC(year+(spec.seasonEndMonth<spec.seasonStartMonth?1:0),spec.seasonEndMonth,0)):undefined;
  w.league.clubs=ranks[id];w.generatedAt=start;
  w.season={id:`${id}:season-${year}`,year:`${year}/${String((year+1)%100).padStart(2,'0')}`,leagueId:id,currentRound:1,fixtures:roundRobin(w.league.clubs,2).map((f,i)=>{
   const d=new Date(startDate),half=(w.league.clubs.length-1);const days=endDate?Math.floor((f.round-1)*(endDate.getTime()-startDate.getTime())/86400000/Math.max(1,2*half-1)):(f.round-1)*BALANCE.world.seasonRoundDays+(f.round>half?BALANCE.world.midSeasonBreakDays:0);d.setUTCDate(d.getUTCDate()+days);
   return {id:`${id}:${year}:${i+1}`,homeClubId:f.homeClubId,awayClubId:f.awayClubId,date:d.toISOString().slice(0,10),competition:'league' as const,round:f.round,played:false};
  })};
 }
 return output;
}
