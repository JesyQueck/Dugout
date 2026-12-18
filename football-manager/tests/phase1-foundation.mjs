import assert from 'node:assert/strict';
import {roundRobin,standings,tierMovement} from '../dist/simulation/world/competition.js';
import {BALANCE} from '../dist/config/balance.js';
for(const n of [3,4,5,20]){const ids=Array.from({length:n},(_,i)=>`c${i}`),f=roundRobin(ids,2);assert.equal(f.length,n*(n-1));for(const a of ids)for(const b of ids)if(a!==b)assert.equal(f.filter(x=>x.homeClubId===a&&x.awayClubId===b).length,1);for(const round of new Set(f.map(x=>x.round))){let all=f.filter(x=>x.round===round).flatMap(x=>[x.homeClubId,x.awayClubId]);assert.equal(new Set(all).size,all.length)}assert.deepEqual(f,roundRobin(ids,2));}
const rules=BALANCE.worldCompetitions.points;
assert.deepEqual(standings(['a','b','c'],[{homeClubId:'a',awayClubId:'b',homeScore:2,awayScore:1},{homeClubId:'c',awayClubId:'a',homeScore:0,awayScore:0}],rules).map(x=>x.clubId),['a','c','b']);
assert.deepEqual(tierMovement(['u1','u2','u3','u4'],['l1','l2','l3','l4'],{directPlaces:1,playoffPlaces:1},['l3']),{promoted:['l1','l3'],relegated:['u3','u4']});
assert.throws(()=>tierMovement(['a','b'],['c','d'],{directPlaces:1,playoffPlaces:1},['c']));
assert.throws(()=>roundRobin(['a','a'],2));
console.log('Phase 1 foundation: deterministic schedules, standings and configured tier movement passed.');
