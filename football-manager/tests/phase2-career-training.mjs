import assert from 'node:assert/strict';
import {newCareer,availableClubs,advance,migrateCareer,setTrainingPlan} from '../dist/game/career.js';
const s=newCareer(42,availableClubs(42)[0].id,'Tester');assert.equal(s.version,10);const legacy=structuredClone(s);legacy.version=1;delete legacy.training;const migrated=migrateCareer(legacy);assert.equal(migrated.version,10);assert.equal(migrated.training.enabled,false);assert.equal(legacy.version,1);assert.throws(()=>migrateCareer({...legacy,version:99}));
const clone=structuredClone(s),club=s.world.clubs[s.userClubId],id=club.squad[0],opponentId=Object.keys(s.world.clubs).find(id=>id!==s.userClubId),other=s.world.clubs[opponentId].squad[0];const before=s.world.players[id].attributes.finishing,untouched=s.world.players[other].attributes.finishing;
for(const state of [s,clone]){state.world.season.fixtures.filter(f=>f.round===1).forEach(f=>f.date='2026-08-11');setTrainingPlan(state,'technical','normal',true);advance(state)}
assert(s.training.lastReport);assert(s.inbox.some(m=>m.subject==='Weekly training report'));assert(s.world.players[id].attributes.finishing>=before);assert.equal(s.world.players[other].attributes.finishing,untouched);assert.deepEqual(s,clone);
const n=s.inbox.filter(m=>m.subject==='Weekly training report').length;advance(s);assert.equal(s.inbox.filter(m=>m.subject==='Weekly training report').length,n);assert.throws(()=>setTrainingPlan(s,'invalid','normal',true));
console.log('Phase 2 career: optional weekly training, deterministic advancement and v1 migration passed.');
