import {MatchEngine,simulateFast} from '../dist/simulation/match/index.js';
import {fixture} from './match-fixture.mjs';
import {performance} from 'node:perf_hooks';
const n=Number(process.env.MATCHES??1000), strongN=Number(process.env.STRONG_MATCHES??n);
if(!Number.isInteger(n)||n<1||!Number.isInteger(strongN)||strongN<1)throw new Error('MATCHES and STRONG_MATCHES must be positive integers');
function sample(mode,count,stronger=0){const base=fixture(1,stronger), sum={goals:0,shots:0,on:0,xg:0,pos:0,pass:0,fouls:0,yellow:0,red:0,corners:0,home:0,draw:0,away:0};const start=performance.now();
 for(let i=0;i<count;i++){const input={...base,seed:i+1000};const r=mode==='full'?new MatchEngine(input).finish():simulateFast(input),h=r.stats.home,a=r.stats.away;sum.goals+=r.homeScore+r.awayScore;sum.shots+=(h.shots+a.shots)/2;sum.on+=(h.shotsOnTarget+a.shotsOnTarget)/2;sum.xg+=h.xG+a.xG;sum.pos+=h.possession;sum.pass+=(h.passAccuracy+a.passAccuracy)/2;sum.fouls+=h.fouls+a.fouls;sum.yellow+=h.yellowCards+a.yellowCards;sum.red+=h.redCards+a.redCards;sum.corners+=h.corners+a.corners;sum[r.homeScore>r.awayScore?'home':r.homeScore===r.awayScore?'draw':'away']++;}
 for(const k of Object.keys(sum))sum[k]/=count;return {sum,ms:(performance.now()-start)/count};}
const full=sample('full',n);console.log(`Equal teams, full mode: ${n} matches, ${full.ms.toFixed(1)} ms/match`);
const fast=sample('fast',n);console.log(`Equal teams, fast mode: ${n} matches, ${fast.ms.toFixed(2)} ms/match`);
const strong=sample('full',strongN,10);console.log(`Stronger home team (+10 attribute points), full mode: ${strongN} matches`);
const rows=[['Goals / match','goals',2.6,2.9],['Shots / team','shots',11,14],['On target / team','on',4,5],['xG / match','xg',2.6,2.9],['Home possession %','pos',48,52],['Pass accuracy %','pass',78,85],['Fouls / match','fouls',20,26],['Yellow / match','yellow',3,4.5],['Red / match','red',0.05,0.15],['Corners / match','corners',9,11],['Home win %','home',0.41,0.47],['Draw %','draw',0.23,0.29],['Away win %','away',0.27,0.33]];
const tolerance={goals:0.25,shots:1,on:0.5,xg:0.25,pos:2,pass:2,fouls:2,yellow:0.5,red:0.05,corners:1,home:0.05,draw:0.05,away:0.05};
console.log('\nMetric                   Full       Fast    Target      Full  Fast  Match');
for(const [label,k,lo,hi] of rows){const pct=['home','draw','away'].includes(k),mult=pct?100:1, f=full.sum[k]*mult,g=fast.sum[k]*mult;console.log(`${label.padEnd(24)} ${f.toFixed(2).padStart(6)}     ${g.toFixed(2).padStart(6)}    ${(lo*mult).toFixed(2)}–${(hi*mult).toFixed(2)}   ${full.sum[k]>=lo&&full.sum[k]<=hi?'PASS':'FAIL'}  ${fast.sum[k]>=lo&&fast.sum[k]<=hi?'PASS':'FAIL'}  ${Math.abs(full.sum[k]-fast.sum[k])<=tolerance[k]?'PASS':'FAIL'}`);}
console.log(`\nStronger home win ${(100*strong.sum.home).toFixed(1)}%, draw ${(100*strong.sum.draw).toFixed(1)}%, away win ${(100*strong.sum.away).toFixed(1)}%.`);
console.log('Full/Fast: target-range checks. Match: |full-fast| within explicit per-metric tolerance in tests/calibrate.mjs.');
