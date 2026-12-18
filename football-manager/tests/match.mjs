import assert from 'node:assert/strict';
import {MatchEngine,simulateFast,toAttacking,fromAttacking} from '../dist/simulation/match/index.js';
import {fixture} from './match-fixture.mjs';
const input=fixture(21);const a=new MatchEngine(input).finish(),b=new MatchEngine(input).finish();
assert.deepEqual(a,b);assert.deepEqual(simulateFast(input),simulateFast(input));
assert.deepEqual(fromAttacking(toAttacking({x:10,y:20},'away',1),'away',1),{x:10,y:20});
assert.ok(a.durationSeconds>=5400);
for (const side of ['home','away']) {
 const team=[...input[side].starters,...input[side].bench];
 const sum=(key)=>team.reduce((acc,p)=>acc+a.players[p.id][key],0);
 assert.equal(sum('passes'),a.stats[side].passes);
 assert.equal(sum('passesCompleted'),a.stats[side].passesCompleted);
 assert.equal(sum('shots'),a.stats[side].shots);
 assert.equal(sum('goals'),a.stats[side].goals);
 assert.equal(a.stats[side].goals,side==='home'?a.homeScore:a.awayScore);
 assert.equal(sum('shotsOnTarget'),a.stats[side].shotsOnTarget);
 assert.ok(team.every(p=>a.players[p.id].rating>=1&&a.players[p.id].rating<=10));
 assert.ok(team.every(p=>a.players[p.id].minutes>=0&&a.players[p.id].distanceCovered>=0));
}
assert.ok(a.events.some(e=>e.type==='half-time'));assert.equal(a.events.at(-1).type,'full-time');
const e=new MatchEngine({...fixture(23),recordSnapshots:true});e.runUntil(10);assert.equal(e.result.snapshots.frameCount,20);assert.equal(e.result.snapshots.frames.length,20*46);
const out=e.state.players[0].player.id,sub=input.home.bench[0].id;e.makeSubstitution('home',out,sub);assert.equal(e.state.subsRemaining.home,4);assert.equal(e.result.snapshots.identityHeaders.at(-1).startFrame,20);assert.equal(e.result.snapshots.identityHeaders.at(-1).playerIds[0],sub);e.runUntil(10.5);assert.equal(e.result.snapshots.frameCount,21);assert.throws(()=>e.makeSubstitution('home',out,sub));
assert.equal(input.home.starters[0].condition,95);console.log('Match determinism, coordinates, clock, snapshots and substitutions passed.');

// Every full and fast shot records both chances, and team/player xG sums agree.
for(const r of [a,simulateFast(input)]) {
 for(const event of r.events.filter(x=>x.type==='shot'||x.type==='goal')) {assert.ok(event.data.xG>=0&&event.data.xG<=1);assert.ok(event.data.goalProbability>=0&&event.data.goalProbability<=1);}
 for(const side of ['home','away']) {const total=[...input[side].starters,...input[side].bench].reduce((sum,p)=>sum+r.players[p.id].xG,0);assert.ok(Math.abs(total-r.stats[side].xG)<1e-9);}
}
// Force injury to exercise automatic substitution, then restore shared balance.
const {BALANCE}=await import('../dist/config/balance.js');const original=BALANCE.match.injuryPerSecond;try {BALANCE.match.injuryPerSecond=100;const m=new MatchEngine(fixture(91));m.runUntil(0.5);assert.ok(m.result.events.some(x=>x.type==='injury'));assert.ok(m.result.events.some(x=>x.type==='substitution'));}finally{BALANCE.match.injuryPerSecond=original;}
console.log('xG accounting, packed snapshot identity and injury replacement passed.');
// Identical chance geometry/shooter must not change pre-keeper xG.
const k1=fixture(501),k2=structuredClone(k1);for(const key of ['gkReflexes','gkPositioning','oneOnOnes','handling'])k2.away.starters[0].attributes[key]=99;
const shot = input=>{const m=new MatchEngine(input),p=m.state.players.find(q=>q.side==='home'&&q.slot==='ST');p.position={x:90,y:34};m.shot(p,0);return m.result.events.findLast(v=>v.type==='shot'||v.type==='goal').data;};
const low=shot(k1),high=shot(k2);assert.equal(low.xG,high.xG);assert.ok(high.goalProbability<low.goalProbability);
// Exercise AI chase/protect, then compare movement with unchanged tactics.
const ai=new MatchEngine({...fixture(67),ai:true}),control=new MatchEngine(fixture(67));
for(const m of [ai,control]){m.state.time=4500;m.state.homeScore=0;m.state.awayScore=1;}
ai.ai();assert.equal(ai.state.tactics.home.mentality,'attacking');assert.equal(ai.state.tactics.away.mentality,'defensive');
for(let i=0;i<40;i++){ai.move();control.move();}
const mid=m=>m.state.players.find(p=>p.side==='home'&&p.slot==='CM').position.x;
assert.ok(mid(ai)>mid(control),'AI chase must affect on-pitch movement');
console.log('Pre-keeper xG isolation and AI mentality effects passed.');
