/** Measurement only: does not change calibration or claim fitted fast mode. */
import {MatchEngine,simulateFast} from '../dist/simulation/match/index.js';
import {fixture} from './match-fixture.mjs';
const cases=[['equal-balanced',0,false],['home-stronger',10,false],['away-stronger',-10,false],['equal-tactics',0,true]];
const count=500;console.log('Phase 1 baseline — each scenario: 500 full and 500 fast games; same seeds.');
console.log('Scenario | mode | goals/match | shots/match | yellow/match | red/match | home% | draw% | away%');
for(const [name,gap,tactical] of cases){
 const base=fixture(1,gap);if(tactical){base.home.tactics={...structuredClone(base.home.club.tactics),mentality:'attacking',pressingIntensity:85};base.away.tactics={...structuredClone(base.away.club.tactics),mentality:'defensive',pressingIntensity:25};}
 const totals=Object.fromEntries(['full','fast'].map(mode=>[mode,{goals:0,shots:0,yellow:0,red:0,home:0,draw:0,away:0}]));
 for(let i=0;i<count;i++)for(const mode of ['full','fast']){const input={...base,seed:10000+i};const r=mode==='full'?new MatchEngine(input).finish():simulateFast(input),s=totals[mode];s.goals+=r.homeScore+r.awayScore;s.shots+=r.stats.home.shots+r.stats.away.shots;s.yellow+=r.stats.home.yellowCards+r.stats.away.yellowCards;s.red+=r.stats.home.redCards+r.stats.away.redCards;s[r.homeScore>r.awayScore?'home':r.homeScore===r.awayScore?'draw':'away']++;}
 for(const mode of ['full','fast']){const s=totals[mode];console.log(`${name} | ${mode} | ${(s.goals/count).toFixed(2)} | ${(s.shots/count).toFixed(2)} | ${(s.yellow/count).toFixed(2)} | ${(s.red/count).toFixed(2)} | ${(100*s.home/count).toFixed(1)} | ${(100*s.draw/count).toFixed(1)} | ${(100*s.away/count).toFixed(1)}`)}
}
console.log('Baseline only; no fit applied. All games have home advantage; venue swaps are represented by strength sign, not neutral venues. Tactics case uses attacking/high press at home, defensive/low press away.');
