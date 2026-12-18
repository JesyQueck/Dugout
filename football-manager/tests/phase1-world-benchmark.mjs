/** Explicit benchmark, not part of npm test. Prototype league-only world, not the complete game. */
import {performance} from 'node:perf_hooks';
import {generateMultiLeagueWorld,rolloverDirectWorld} from '../dist/simulation/world/multiLeague.js';
import {newCareer,matchInput} from '../dist/game/career.js';
import {MatchEngine,simulateFast} from '../dist/simulation/match/index.js';
const start=performance.now();const world=generateMultiLeagueWorld(42),generated=performance.now();let full=0,fast=0,goals=0;
for(const leagueId of world.leagueIds){
 const w=world.leagues[leagueId],career=newCareer(w.seed,w.league.clubs[0],'Benchmark',w);
 for(const f of w.season.fixtures){
  const input=matchInput(career,f);const result=leagueId==='eng-1'?new MatchEngine(input).finish():simulateFast(input);
  if(leagueId==='eng-1')full++;else fast++;
  f.played=true;f.homeScore=result.homeScore;f.awayScore=result.awayScore;goals+=result.homeScore+result.awayScore;
 }
}
const simulated=performance.now();const next=rolloverDirectWorld(world),rolled=performance.now();
if(full!==380||fast!==7600||next.leagueIds.length!==21)throw Error('Unexpected fixture count');
console.log(`Prototype league-only world; 21 divisions; fixtures: ${full} full, ${fast} fast; goals: ${goals}.`);
console.log(`Generation ${((generated-start)/1000).toFixed(2)} s; simulation ${((simulated-generated)/1000).toFixed(2)} s; direct rollover ${((rolled-simulated)/1000).toFixed(2)} s; total ${((rolled-start)/1000).toFixed(2)} s.`);
console.log('Excludes cups, continental/international competitions, calendar effects, career integration, persistence and browser rendering.');
