import assert from 'node:assert/strict';
import {newMultiCareer,externalRoundInputs,applyExternalRound,finishRound,startNextSeason,migrateCareer} from '../dist/game/career.js';
import {simulateFast} from '../dist/simulation/match/fast.js';
import {generateMultiLeagueWorld} from '../dist/simulation/world/multiLeague.js';
const base=generateMultiLeagueWorld(42),league='eng-2',clubId=base.leagues[league].league.clubs[0],s=newMultiCareer(42,league,clubId,'Tester',base);assert.equal(s.version,10);assert.equal(s.multiWorld.leagueIds.length,21);assert.equal(s.world,s.multiWorld.leagues[league]);assert.equal(s.youth.prospectIds.length,4);
const old=structuredClone(s);old.version=9;delete old.multiWorld;delete old.activeLeagueId;assert.equal(migrateCareer(old).version,10);assert.equal(migrateCareer(old).multiWorld,undefined);
const first=externalRoundInputs(s);assert.equal(first.length,200);const invalid=first.slice(1).map(x=>({leagueId:x.leagueId,fixtureId:x.fixtureId,homeScore:0,awayScore:0}));assert.throws(()=>applyExternalRound(s,invalid));assert.equal(s.multiWorld.leagues['eng-1'].season.fixtures.filter(f=>f.played).length,0);
const start=performance.now();for(let round=1;round<=38;round++){
 const scores=externalRoundInputs(s).map(x=>{const r=simulateFast(x.input);return {leagueId:x.leagueId,fixtureId:x.fixtureId,homeScore:r.homeScore,awayScore:r.awayScore}});applyExternalRound(s,scores);
 for(const f of s.world.season.fixtures.filter(f=>f.round===round)){f.played=true;f.homeScore=f.homeClubId===clubId?2:0;f.awayScore=f.awayClubId===clubId?2:0;}
 finishRound(s);
}
assert(s.multiWorld.leagueIds.every(id=>s.multiWorld.leagues[id].season.fixtures.every(f=>f.played)));s.currentDate=s.world.season.fixtures.at(-1).date;const youth=[...s.youth.prospectIds];startNextSeason(s);assert.equal(s.activeLeagueId,'eng-1');assert.equal(s.world,s.multiWorld.leagues['eng-1']);assert(s.world.league.clubs.includes(clubId));assert(youth.every(id=>s.world.players[id]));assert(s.lineup.starters.every(id=>s.world.players[id]));assert.equal(s.multiWorld.leagues['eng-1'].season.fixtures.filter(f=>f.played).length,0);assert.equal(s.youth.prospectIds.length,8);const reloaded=migrateCareer(s);assert.equal(reloaded.world,reloaded.multiWorld.leagues[reloaded.activeLeagueId]);console.log(`Multi-league career: 21 divisions, 7,600 fast fixtures, promotion, academy and 38-round rollover passed (${((performance.now()-start)/1000).toFixed(1)}s; user league scores mocked).`);
