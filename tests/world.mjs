import assert from 'node:assert/strict';
import { generateWorld } from '../dist/data/worldGenerator.js';
import { calculateOverall } from '../dist/simulation/overall.js';
import { ALL_ATTRIBUTES } from '../dist/data/types.js';
const w=generateWorld(42);
assert.deepEqual(w,generateWorld(42));
assert.notDeepEqual(w,generateWorld(43));
assert.equal(w.league.clubs.length,20); assert.equal(Object.keys(w.players).length,500);
assert.equal(w.freeAgentStaff.length,36); assert.equal(w.season.fixtures.length,380);
for(const id of w.league.clubs) {
 const c=w.clubs[id]; assert.equal(c.squad.length,25); assert.equal(c.staff.length,12);
 for(const pid of c.squad) {const p=w.players[pid]; assert.equal(p.clubId,id); assert.equal(p.currentAbility,calculateOverall(p.attributes,p.primaryPosition)); assert.ok(p.potentialAbility>=p.currentAbility); for(const a of ALL_ATTRIBUTES) assert.ok(p.attributes[a]>=1 && p.attributes[a]<=100);}
 for(const sid of c.staff) assert.equal(w.staff[sid].clubId,id);
}
for(const sid of w.freeAgentStaff) assert.equal(w.staff[sid].clubId,null);
for(let r=1;r<=38;r++) { const matches=w.season.fixtures.filter(f=>f.round===r); assert.equal(matches.length,10); assert.equal(new Set(matches.flatMap(f=>[f.homeClubId,f.awayClubId])).size,20); }
for(const a of w.league.clubs) for(const b of w.league.clubs) if(a!==b) assert.equal(w.season.fixtures.filter(f=>f.homeClubId===a&&f.awayClubId===b).length,1);
console.log('World invariants, determinism, player attributes and all fixtures passed.');
