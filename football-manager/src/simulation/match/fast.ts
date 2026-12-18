import { BALANCE } from '../../config/balance.js';
import { calculateOverall } from '../overall.js';
import { Random } from './random.js';
import { blankPlayer, blankTeam, clamp, finalize, validateInput } from './shared.js';
import type { EngineEvent, EngineResult, MatchInput, Side } from './types.js';

/** Approximate aggregate simulator; not a positional replay. */
export function simulateFast(input:MatchInput):EngineResult {
  validateInput(input);const b=BALANCE.match,rng=new Random(input.seed);
  const result:EngineResult={mode:'fast',homeId:input.home.club.id,awayId:input.away.club.id,homeScore:0,awayScore:0,events:[],stats:{home:blankTeam(),away:blankTeam()},players:{},durationSeconds:b.halfSeconds*2};
  const ability=(side:Side)=>input[side].starters.reduce((n,p)=>n+calculateOverall(p.attributes,p.primaryPosition),0)/11;
  const diff=ability('home')-ability('away');
  const pos=clamp(50+diff*b.fastPossessionStrengthFactor,30,70);
  result.stats.home.possession=pos;result.stats.away.possession=100-pos;
  let counter=0;
  const add=(type:string,side:Side,playerId:string,outcome:string,data?:EngineEvent['data'])=>{result.events.push({id:`temp-${++counter}`,matchTime:rng.next()*result.durationSeconds,type,teamId:input[side].club.id,playerId,outcome,key:true,data});};
  for(const side of ['home','away'] as Side[]){
    const team=input[side].starters, s=result.stats[side], direction=side==='home'?1:-1;
    for(const p of [...team,...input[side].bench])result.players[p.id]=blankPlayer(p.id);
    for(const p of team)result.players[p.id].minutes=90;
    const shotMean=b.fastShotsPerTeam*Math.exp(direction*diff*b.fastShotStrengthFactor)*(side==='home'?b.fastHomeGoalFactor:b.fastAwayGoalFactor);
    s.shots=rng.poisson(shotMean);
    for(let i=0;i<s.shots;i++){
      const p=team[1+rng.int(10)], ps=result.players[p.id], xg=clamp(b.fastXgPerShot*Math.exp(direction*diff*b.strengthGoalFactor),0.01,0.7);s.xG+=xg;s.goalProbability+=xg;ps.xG+=xg;ps.goalProbability+=xg;ps.shots++;
      const goal=rng.chance(xg);const on=goal||rng.chance((b.fastOnTarget-xg)/(1-xg));
      if(on){s.shotsOnTarget++;ps.shotsOnTarget++;}
      if(goal){s.goals++;ps.goals++;ps.rating++;if(side==='home')result.homeScore++;else result.awayScore++;}
      add(goal?'goal':'shot',side,p.id,goal?'goal':on?'saved':'off-target',{xG:xg,goalProbability:xg,shotType:"statistical"});
    }
    s.passes=rng.poisson(b.fastPassesPerTeam*(side==='home'?pos:100-pos)/50);s.passesCompleted=0;
    for(let i=0;i<s.passes;i++)if(rng.chance(b.fastPassAccuracy))s.passesCompleted++;
    s.fouls=rng.poisson(b.fastFoulsPerTeam*(input.refereeStrictness??50)/50);s.yellowCards=rng.poisson(b.fastYellowPerTeam*(input.refereeStrictness??50)/50);s.redCards=rng.poisson(b.fastRedPerTeam*(input.refereeStrictness??50)/50);s.corners=rng.poisson(b.fastCornersPerTeam);s.tackles=rng.poisson(15);
    for(let i=0;i<s.yellowCards;i++){const p=team[1+rng.int(10)];result.players[p.id].yellowCards++;add('yellow-card',side,p.id,'booked');}
    for(let i=0;i<s.redCards;i++){const p=team[1+rng.int(10)];result.players[p.id].redCards++;add('red-card',side,p.id,'dismissed');}
  }
  result.events.sort((a,b)=>a.matchTime-b.matchTime);result.events.forEach((e,i)=>e.id=`event-${i+1}`);
  return finalize(result);
}
