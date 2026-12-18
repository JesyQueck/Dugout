import assert from 'node:assert/strict';
import {generateMultiLeagueWorld,rolloverDirectWorld} from '../dist/simulation/world/multiLeague.js';
const start=performance.now(),world=generateMultiLeagueWorld(42),generated=performance.now()-start;
assert.equal(world.leagueIds.length,21);assert.equal(world.leagueIds.filter(x=>x.endsWith('-1')).length,15);assert.equal(world.leagueIds.filter(x=>x.endsWith('-2')).length,6);
const seen=new Set();let count=0;
for(const id of world.leagueIds){const w=world.leagues[id];assert.equal(w.league.id,id);assert.equal(w.season.leagueId,id);assert.equal(w.league.clubs.length,20);assert.equal(w.season.fixtures.length,380);
 for(const group of [w.clubs,w.players,w.staff])for(const key of Object.keys(group)){assert(!seen.has(key),key);assert.equal(group[key].id,key);seen.add(key)}
 for(const club of Object.values(w.clubs)){for(const player of club.squad)assert.equal(w.players[player].clubId,club.id);for(const staff of club.staff)assert.equal(w.staff[staff].clubId,club.id)}
 for(const f of w.season.fixtures){assert(w.clubs[f.homeClubId]);assert(w.clubs[f.awayClubId]);count++}
}
const repeat=generateMultiLeagueWorld(42);assert.deepEqual(repeat.leagueIds,world.leagueIds);assert.deepEqual(repeat.leagues['eng-1'].players,world.leagues['eng-1'].players);assert.notDeepEqual(generateMultiLeagueWorld(43).leagues['eng-1'].players,world.leagues['eng-1'].players);
console.log(`Phase 1 multi-league prototype: ${world.leagueIds.length} divisions, ${count} fixtures, generated in ${generated.toFixed(0)}ms (not season simulation).`);

assert.throws(()=>rolloverDirectWorld(world),/not complete/);
for(const w of Object.values(world.leagues))for(const f of w.season.fixtures)Object.assign(f,{played:true,homeScore:1,awayScore:0});
const oldUpper=new Set(world.leagues['eng-1'].league.clubs),oldLower=new Set(world.leagues['eng-2'].league.clubs);
const next=rolloverDirectWorld(world);assert.equal(next.leagues['eng-1'].league.clubs.filter(id=>oldLower.has(id)).length,3);assert.equal(next.leagues['eng-2'].league.clubs.filter(id=>oldUpper.has(id)).length,3);
for(const w of Object.values(next.leagues)){assert.equal(w.league.clubs.length,20);assert.equal(w.season.fixtures.length,380);assert(w.season.fixtures.every(f=>!f.played&&w.clubs[f.homeClubId]&&w.clubs[f.awayClubId]));for(const c of Object.values(w.clubs))for(const id of c.squad)assert.equal(w.players[id].clubId,c.id)}
assert(world.leagues['eng-1'].season.fixtures.every(f=>f.played));
console.log('Prototype direct promotion/relegation and non-mutating rollover passed for all divisions.');
