import { BALANCE } from '../../config/balance.js';
import type { Player, PositionId, RoleId, Tactics } from '../../data/types.js';
import { toAttacking, fromAttacking } from './coordinates.js';
import { Random } from './random.js';
import { blankPlayer, blankTeam, clamp, finalize, playerRating, validateInput } from './shared.js';
import type { EngineEvent, EngineResult, MatchInput, MatchPlayer, MatchState, Point, Side } from './types.js';

const B=BALANCE.match, N=B.normalizer;
const SLOT:Record<PositionId,Point>=B.slotPositions;
const other=(s:Side):Side=>s==='home'?'away':'home';
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);

type PendingShot={shooterId:string;side:Side;outcome:'goal'|'saved'|'blocked'|'off-target';data:{xG:number;goalProbability:number;distance:number;shotType:string};assistId?:string;rebound:boolean};

/** UI-free incremental engine; all mutable state is local to the instance. */
export class MatchEngine {
  readonly state:MatchState; readonly result:EngineResult;
  private rng:Random; private input:MatchInput; private ballFlight?:{targetId?:string;side:Side;end?:Point;shot?:PendingShot}; private goalRestart?:{at:number;side:Side}; private pendingShot?:{at:number;shot:PendingShot;recipientId?:string}; private snapshotBuffer=new Float32Array(0); private nextDecision=0; private halfEnd:number=B.halfSeconds;
  private additional=0; private keyCounter=0; private lastAi=0; private possessionTicks:Record<Side,number>={home:0,away:0};
  private benches:Record<Side,Player[]>; private lastPass:{side:Side;passer:string;receiver:string;kind:string}|null=null; private lastGoal=-Infinity; private lastScorer:Side|null=null;
  constructor(input:MatchInput){
    validateInput(input);this.input=input;this.rng=new Random(input.seed);
    this.benches={home:[...input.home.bench],away:[...input.away.bench]};
    const players:MatchPlayer[]=[];
    for(const side of ['home','away'] as Side[]) input[side].starters.forEach((player,i)=>{
      const tactical=(input[side].tactics??input[side].club.tactics).playerRoles[player.id];
      const slot=tactical?.position??player.primaryPosition;const base={...SLOT[slot]};
      // Separate players sharing a positional slot without changing their natural role.
      base.y=clamp(base.y+((i%B.legacyLiterals.setup.value01)-1)*B.legacyLiterals.setup.value02,2,B.pitchWidth-2);
      players.push({player,side,position:fromAttacking(base,side,1),velocity:{x:0,y:0},stamina:clamp(player.condition,B.minEnergy,B.initialEnergy),morale:player.morale,role:tactical?.role??player.role,duty:tactical?.duty??'support',slot,yellows:0,red:false,injured:false,active:true});
    });
    this.state={time:0,half:1,phase:'kick-off',homeScore:0,awayScore:0,players,ball:{position:{x:B.pitchLength/2,y:B.pitchWidth/2},velocity:{x:0,y:0},ownerId:null},tactics:{home:structuredClone(input.home.tactics??input.home.club.tactics),away:structuredClone(input.away.tactics??input.away.club.tactics)},subsRemaining:{home:B.subs,away:B.subs}};
    for(const p of this.state.players)p.position=fromAttacking(this.shapeAnchor(p),p.side,1);
    this.result={mode:'full',homeId:input.home.club.id,awayId:input.away.club.id,homeScore:0,awayScore:0,events:[],stats:{home:blankTeam(),away:blankTeam()},players:{},durationSeconds:0};
    for(const p of [...input.home.starters,...input.away.starters,...input.home.bench,...input.away.bench])this.result.players[p.id]=blankPlayer(p.id);
    if(input.recordSnapshots){this.snapshotBuffer=new Float32Array(B.snapshotStride*B.snapshotInitialFrames);this.result.snapshots={interval:B.tick,stride:B.snapshotStride,frameCount:0,frames:this.snapshotBuffer.subarray(0,0),identityHeaders:[{startFrame:0,playerIds:players.map(p=>p.player.id)}]};}
    this.kickoff('home');
  }
  /** Formation-relative starting anchor, including separation of duplicate slots. */
  private shapeAnchor(p:MatchPlayer):Point {const base={...SLOT[p.slot]},peers=this.state.players.filter(q=>q.side===p.side&&q.active&&!q.red&&!q.injured&&q.slot===p.slot),lane=peers.indexOf(p)-(peers.length-1)/2;if(p.slot!=='GK'&&peers.includes(p))base.y=clamp(base.y+lane*B.shapeSlotSpacing,1,B.pitchWidth-1);return base;}
  private active(side:Side):MatchPlayer[]{return this.state.players.filter(p=>p.side===side&&p.active&&!p.red&&!p.injured);}
  private event(type:string,side?:Side,p?:MatchPlayer,outcome?:string,key=false,data?:EngineEvent['data'],target?:MatchPlayer):void {
    const e:EngineEvent={id:`event-${this.result.events.length+1}`,matchTime:this.state.time,type,key};
    if(side)e.teamId=this.input[side].club.id;if(p)e.playerId=p.player.id;if(target)e.targetPlayerId=target.player.id;
    e.position={...(p?.position??this.state.ball.position)};if(outcome)e.outcome=outcome;if(data)e.data=data;
    this.result.events.push(e);if(key)this.keyCounter++;
  }
  private kickoff(side:Side):void {this.ballFlight=undefined;this.goalRestart=undefined;this.pendingShot=undefined;const team=this.active(side);const p=team.find(x=>x.slot==='ST')??team[0];if(p){p.position={x:B.pitchLength/2,y:B.pitchWidth/2};this.state.ball.ownerId=p.player.id;this.state.ball.position=this.carriedBallPoint(p);}this.state.phase='kick-off';this.event('kickoff',side,p);this.nextDecision=this.state.time+B.decisionInterval;}
  private owner():MatchPlayer|undefined{return this.state.players.find(p=>p.player.id===this.state.ball.ownerId&&p.active&&!p.red&&!p.injured);}
  /** Visible carry position, following movement or facing the attacking goal when stationary. */
  private carriedBallPoint(p:MatchPlayer):Point {const v=Math.hypot(p.velocity.x,p.velocity.y),forward=fromAttacking({x:B.pitchLength,y:B.pitchWidth/2},p.side,this.state.half),dx=v>B.ballCarryMinSpeed?p.velocity.x/v:(forward.x>p.position.x?1:-1),dy=v>B.ballCarryMinSpeed?p.velocity.y/v:0;let point={x:clamp(p.position.x+dx*B.ballCarryOffset,0,B.pitchLength),y:clamp(p.position.y+dy*B.ballCarryOffset,0,B.pitchWidth)};if(dist(point,p.position)<B.ballCarryOffset*B.ballCarryMinSeparationFactor){const cx=B.pitchLength/2-p.position.x,cy=B.pitchWidth/2-p.position.y,centre=Math.hypot(cx,cy)||1;point={x:clamp(p.position.x+cx/centre*B.ballCarryOffset,0,B.pitchLength),y:clamp(p.position.y+cy/centre*B.ballCarryOffset,0,B.pitchWidth)};}return point;}
  /** Move possession across the pitch over time rather than teleporting it. */
  private sendBall(target:MatchPlayer):void {this.ballFlight={targetId:target.player.id,side:target.side};this.state.ball.ownerId=null;}
  /** Send an already-decided shot to the goal, keeper, defender or miss point. */
  private sendShot(shot:PendingShot,recipient?:MatchPlayer):void {const end=shot.outcome==='goal'?fromAttacking({x:B.pitchLength+B.goalNetDepth,y:B.pitchWidth/2},shot.side,this.state.half):shot.outcome==='off-target'?fromAttacking({x:B.pitchLength+B.goalNetDepth,y:B.pitchWidth/2+B.goalMouthHalfWidth+B.shotMissMargin},shot.side,this.state.half):undefined;this.ballFlight={side:shot.side,...(end?{end}:{targetId:recipient?.player.id}),shot};this.state.ball.ownerId=null;}
  /** Resolve the shot when the ball reaches the net or the defending player. */
  private resolveShot(shot:PendingShot,recipient?:MatchPlayer):void {const shooter=this.state.players.find(p=>p.player.id===shot.shooterId),stat=this.result.stats[shot.side],ps=this.result.players[shot.shooterId];if(shot.outcome==='goal'){stat.goals++;stat.shotsOnTarget++;ps.goals++;ps.shotsOnTarget++;if(shot.assistId&&this.result.players[shot.assistId])this.result.players[shot.assistId].assists++;this.state[shot.side==='home'?'homeScore':'awayScore']++;this.result[shot.side==='home'?'homeScore':'awayScore']++;this.lastGoal=this.state.time;this.lastScorer=shot.side;this.additional+=B.goalDelay;this.state.phase='goal';this.event('goal',shot.side,shooter,'goal',true,shot.data);this.goalRestart={at:this.state.time+B.goalBallPauseSeconds,side:other(shot.side)};return;}
   if(shot.outcome==='saved'&&recipient){stat.shotsOnTarget++;ps.shotsOnTarget++;this.result.players[recipient.player.id].saves++;this.event('save',recipient.side,recipient,'saved',true);if(shot.rebound&&shooter&&shooter.active&&!shooter.red&&!shooter.injured){this.event('rebound',shot.side,shooter);this.sendBall(shooter);}else this.state.ball.ownerId=recipient.player.id;return;}
   this.event('shot-outcome',shot.side,shooter,shot.outcome,true,shot.data);if(shot.outcome==='blocked'&&recipient){this.state.ball.ownerId=recipient.player.id;return;}const defenders=this.active(other(shot.side)),keeper=defenders.find(p=>p.slot==='GK')??defenders[0];if(keeper){this.event('goal-kick',keeper.side,keeper);this.sendBall(keeper);}else this.state.ball.ownerId=null;
  }
  private pressure(p:MatchPlayer):number {let n=0;for(const o of this.active(other(p.side))){const d=dist(p.position,o.position);if(d<B.pressureRadius)n+=(B.pressureRadius-d)/B.pressureRadius;}return clamp(n/B.pressureScale,0,1);}
  private contextual(p:MatchPlayer):number {const a=p.player;const fit=a.positions.find(x=>x.position===p.slot)?.familiarity??0;const weather=clamp(this.input.weather??N,0,N), pitch=clamp(this.input.pitch??N,0,N);return 1-B.fitPenalty*(N-fit)/N+(p.side==='home'?B.homeAdvantage:0)+(p.morale-B.legacyLiterals.contextual.value01)/N*B.initialMoraleScale+a.form*B.formScale+(a.sharpness-N)/N*B.sharpnessScale-(N-p.stamina)/N*B.fatigueAccuracyPenalty-(N-weather)/N*B.weatherPenalty-(N-pitch)/N*B.pitchPenalty+(this.lastScorer===p.side&&this.state.time-this.lastGoal<B.momentumDuration?B.momentumBoost:0);}
  private move():void {
    const owner=this.owner(), ball=this.state.ball.position,groups=new Map<string,MatchPlayer[]>();
    for(const p of this.state.players)if(p.active&&!p.red&&!p.injured){const key=`${p.side}:${p.slot}`,group=groups.get(key)??[];group.push(p);groups.set(key,group);}
    for(const p of this.state.players){if(!p.active||p.red||p.injured)continue;
      const t=this.state.tactics[p.side], relBall=toAttacking(ball,p.side,this.state.half), base={...SLOT[p.slot]};
      // Keep players in shared slots (for example two centre-backs) in distinct lanes.
      const peers=groups.get(`${p.side}:${p.slot}`)!,lane=peers.indexOf(p)-(peers.length-1)/2;
      if(p.slot!=='GK')base.y=clamp(base.y+lane*B.shapeSlotSpacing,1,B.pitchWidth-1);
      const mentalityShift=t.mentality==='attacking'||t.mentality==='very-attacking'?B.mentalityAttackShift:t.mentality==='defensive'||t.mentality==='very-defensive'?B.mentalityDefendShift:t.mentality==='positive'?B.mentalityPositiveShift:t.mentality==='cautious'?B.mentalityCautiousShift:0;
      let x=base.x+mentalityShift+(relBall.x-B.pitchLength/2)*B.ballShift+(t.defensiveLine-B.legacyLiterals.move.value01)/N*B.tacticalShift;
      let y=B.pitchWidth/2+(base.y-B.pitchWidth/2)*(1+(t.width-B.legacyLiterals.move.value02)/N*B.widthScale)+(relBall.y-B.pitchWidth/2)*B.ballShift;
      if(owner?.side===p.side){x+=(p.duty==='attack'?B.legacyLiterals.move.value03:p.duty==='defend'?-B.legacyLiterals.move.value04:0); if(p.role==='WB')y+=base.y<B.pitchWidth/2?-B.legacyLiterals.move.value05:B.legacyLiterals.move.value06;if(p.role==='B2B')x+=B.legacyLiterals.move.value07;if(p.role==='DLP')x-=B.legacyLiterals.move.value08;if(p.role==='WG'||p.role==='IF')y+=base.y<B.pitchWidth/2?-B.legacyLiterals.move.value09:B.legacyLiterals.move.value10;}
      const keeper=p.slot==='GK';
      if(keeper){x=clamp(base.x+(relBall.x-base.x)*B.keeperBallDepthFactor,B.keeperMinDepth,B.keeperMaxDepth);y=clamp(B.pitchWidth/2+(relBall.y-B.pitchWidth/2)*B.keeperBallLateralFactor,B.pitchWidth/2-B.keeperLateralRange,B.pitchWidth/2+B.keeperLateralRange);}
      let target=fromAttacking({x:clamp(x,1,B.pitchLength-1),y:clamp(y,1,B.pitchWidth-1)},p.side,this.state.half);
      const pressing=!keeper&&!!owner&&owner.side!==p.side&&dist(p.position,owner.position)<B.pressDistance*(t.pressingIntensity/N)*(p.player.attributes.workRate/N)*(p.stamina/N)&&dist(target,owner.position)<B.shapePressMaxDistance;
      if(pressing)target=owner!.position;
      if(owner===p&&!keeper){const attacking=toAttacking(p.position,p.side,this.state.half);target=fromAttacking({x:Math.min(B.pitchLength-2,attacking.x+B.legacyLiterals.move.value11),y:clamp(attacking.y+(B.pitchWidth/2-attacking.y)*B.legacyLiterals.move.value12,1,B.pitchWidth-1)},p.side,this.state.half);}
      const dx=target.x-p.position.x,dy=target.y-p.position.y,d=Math.hypot(dx,dy), energy=B.minEnergySpeed+(1-B.minEnergySpeed)*p.stamina/N;
      const speed=(B.minSpeed+B.paceSpeed*p.player.attributes.pace/N)*energy, accel=(B.minAcceleration+B.paceAcceleration*p.player.attributes.pace/N)*energy;
      const desired=d?Math.min(speed,d/B.tick):0, vx=d?dx/d*desired:0,vy=d?dy/d*desired:0;
      const dvx=vx-p.velocity.x,dvy=vy-p.velocity.y,delta=Math.hypot(dvx,dvy),limit=accel*B.tick, factor=delta>limit?limit/delta:1;
      p.velocity.x+=dvx*factor;p.velocity.y+=dvy*factor;p.position.x=clamp(p.position.x+p.velocity.x*B.tick,0,B.pitchLength);p.position.y=clamp(p.position.y+p.velocity.y*B.tick,0,B.pitchWidth);
      if(keeper){const before=toAttacking(p.position,p.side,this.state.half),bounded={x:clamp(before.x,B.keeperMinDepth,B.keeperMaxDepth),y:clamp(before.y,B.pitchWidth/2-B.keeperLateralRange,B.pitchWidth/2+B.keeperLateralRange)};if(bounded.x!==before.x||bounded.y!==before.y){p.position=fromAttacking(bounded,p.side,this.state.half);p.velocity={x:0,y:0};}}
      const ps=this.result.players[p.player.id];ps.minutes+=B.tick/B.legacyLiterals.move.value13;ps.distanceCovered+=Math.hypot(p.velocity.x,p.velocity.y)*B.tick;
      p.stamina=clamp(p.stamina-(B.drainBase+B.drainSpeed*Math.hypot(p.velocity.x,p.velocity.y)/speed+(B.drainPress*(pressing?t.pressingIntensity/N:0)+B.pressingAlwaysCost*t.pressingIntensity/N))*(B.legacyLiterals.move.value14+p.player.attributes.workRate/N*B.legacyLiterals.move.value15)*B.tick*(B.legacyLiterals.move.value16-p.player.attributes.stamina/N*B.legacyLiterals.move.value17),B.minEnergy,N);
    }
    if(owner){this.state.ball.position=this.carriedBallPoint(owner);this.state.ball.velocity={...owner.velocity};this.possessionTicks[owner.side]++;}
    else if(this.ballFlight){const flight=this.ballFlight,target=flight.targetId?this.state.players.find(p=>p.player.id===flight.targetId&&p.active&&!p.red&&!p.injured)??this.active(flight.shot?other(flight.side):flight.side)[0]:undefined,destination=flight.end??(target?this.carriedBallPoint(target):undefined);if(!destination){this.ballFlight=undefined;this.state.ball.velocity={x:0,y:0};if(flight.shot)this.pendingShot={at:this.state.time+B.shotOutcomeDelaySeconds,shot:{...flight.shot,outcome:'off-target'}};}else{const ball=this.state.ball,dx=destination.x-ball.position.x,dy=destination.y-ball.position.y,d=Math.hypot(dx,dy),step=B.ballTravelSpeed*B.tick;if(d<=step){ball.position={...destination};ball.velocity=target?{...target.velocity}:{x:0,y:0};this.ballFlight=undefined;if(flight.shot)this.pendingShot={at:this.state.time+B.shotOutcomeDelaySeconds,shot:flight.shot,recipientId:target?.player.id};else if(target)ball.ownerId=target.player.id;}else{ball.velocity={x:dx/d*B.ballTravelSpeed,y:dy/d*B.ballTravelSpeed};ball.position={x:ball.position.x+ball.velocity.x*B.tick,y:ball.position.y+ball.velocity.y*B.tick};}this.possessionTicks[flight.side]++;}}

    else if(this.pendingShot?.recipientId){const recipient=this.state.players.find(p=>p.player.id===this.pendingShot!.recipientId&&p.active&&!p.red&&!p.injured);if(recipient){this.state.ball.position=this.carriedBallPoint(recipient);this.state.ball.velocity={...recipient.velocity};}}
  }
  private decision():void {
    const p=this.owner();if(!p){if(this.ballFlight)return;this.kickoff(this.rng.chance(B.legacyLiterals.decision.value01)?'home':'away');return;}
    const a=p.player.attributes,team=this.active(p.side).filter(q=>q!==p), opponents=this.active(other(p.side));if(!team.length||!opponents.length)return;
    const pressure=this.pressure(p), rel=toAttacking(p.position,p.side,this.state.half), tactic=this.state.tactics[p.side], opponentTactic=this.state.tactics[other(p.side)];
    const target=team.reduce((best,q)=>{const r=toAttacking(q.position,p.side,this.state.half);const score=r.x-rel.x-dist(q.position,p.position)*B.legacyLiterals.decision.value02-this.pressure(q)*B.legacyLiterals.decision.value03;return score>best.score?{p:q,score}:best;},{p:team[0],score:-Infinity}).p;
    const weights=[['short-pass',B.legacyLiterals.decision.value04+a.passing/N],['through-ball',B.legacyLiterals.decision.value05+a.vision/N+(tactic.tempo-B.legacyLiterals.decision.value06)/N],['long-pass',B.legacyLiterals.decision.value07+a.technique/N],['cross',rel.x>B.legacyLiterals.decision.value08&&Math.abs(rel.y-B.legacyLiterals.decision.value09)>B.legacyLiterals.decision.value10?B.legacyLiterals.decision.value11:B.legacyLiterals.decision.value12],['dribble',1+a.dribbling/N-pressure],['shot',rel.x>B.legacyLiterals.decision.value13?1+(rel.x-B.legacyLiterals.decision.value14)/B.legacyLiterals.decision.value15+a.finishing/N:0],['hold',1+a.composure/N-pressure],['clear',pressure*B.legacyLiterals.decision.value16+(rel.x<B.legacyLiterals.decision.value17?1:0)]] as const;
    const temp=B.actionTemperature+B.decisionTemperature*(1-a.decisions/N+(N-p.stamina)/N*B.legacyLiterals.decision.value18);
    const max=Math.max(...weights.map(x=>x[1])), exps=weights.map(x=>Math.exp((x[1]-max)/temp));let draw=this.rng.next()*exps.reduce((x,y)=>x+y,0),choice=weights[0][0] as string;
    for(let i=0;i<weights.length;i++){draw-=exps[i];if(draw<=0){choice=weights[i][0];break;}}
    if(p.slot==='GK'&&(choice==='dribble'||choice==='shot'||choice==='cross'||choice==='through-ball'))choice='short-pass';
    if(choice==='shot'){const attackers=this.active(p.side).filter(q=>SLOT[q.slot].x>=B.forwardPaceThreshold);const attackPace=attackers.reduce((sum,q)=>sum+q.player.attributes.pace,0)/Math.max(1,attackers.length);const defenderPace=opponents.reduce((sum,q)=>sum+q.player.attributes.pace,0)/opponents.length;const matchupFactor=clamp(1+B.paceLineFactor*(attackPace-defenderPace)/N*opponentTactic.defensiveLine/N+B.widthMismatchFactor*(tactic.width/N*(N-opponentTactic.width)/N-B.widthNeutral),0,2);const mentalityFactor=tactic.mentality==='attacking'||tactic.mentality==='very-attacking'?B.mentalityAttackShotFactor:tactic.mentality==='defensive'||tactic.mentality==='very-defensive'?B.mentalityDefendShotFactor:tactic.mentality==='positive'?B.mentalityPositiveShotFactor:tactic.mentality==='cautious'?B.mentalityCautiousShotFactor:1;if(this.rng.chance(B.shotAttemptGate*mentalityFactor*matchupFactor)){this.shot(p,pressure);return;}choice='short-pass';}
    if(choice==='hold'){this.event('hold',p.side,p);return;}
    if(choice==='dribble') {const dribbleStats=this.result.players[p.player.id];dribbleStats.dribbles++;const defender=opponents.reduce((b,q)=>dist(q.position,p.position)<dist(b.position,p.position)?q:b,opponents[0]);const attack=(a.dribbling+a.agility+a.balance)/B.legacyLiterals.decision.value19,def=(defender.player.attributes.tackling+defender.player.attributes.strength+defender.player.attributes.positioning)/B.legacyLiterals.decision.value20;const success=this.rng.chance(clamp(B.legacyLiterals.decision.value21+(attack-def)/N*B.duelSkill-pressure*B.legacyLiterals.decision.value22,B.legacyLiterals.decision.value23,B.legacyLiterals.decision.value24));if(success)dribbleStats.dribblesCompleted++;else this.lastPass=null;this.event('dribble',p.side,p,success?'success':'tackled',false,undefined,defender);if(!success){this.sendBall(defender);this.result.stats[defender.side].tackles++;this.result.players[defender.player.id].tackles++;}return;}
    if(choice==='clear'){this.lastPass=null;const defender=opponents[this.rng.int(opponents.length)];this.event('clearance',p.side,p,'recovered',false,undefined,defender);this.sendBall(defender);return;}
    const distance=dist(p.position,target.position),s=this.result.stats[p.side],ps=this.result.players[p.player.id];s.passes++;ps.passes++;
    if(choice==='through-ball'&&this.rng.chance(B.offsidePerDecision)&&toAttacking(target.position,p.side,this.state.half).x>B.legacyLiterals.decision.value25){this.event('offside',p.side,target,'free-kick');this.sendBall(opponents[this.rng.int(opponents.length)]);this.state.phase='set-piece';return;}
    const interceptor=opponents.reduce((best,q)=>dist(q.position,target.position)<dist(best.position,target.position)?q:best,opponents[0]);
    const nearest=dist(interceptor.position,target.position), intercept=clamp((B.legacyLiterals.decision.value26-nearest)/B.legacyLiterals.decision.value27,0,1);
    const defensiveSkill=(interceptor.player.attributes.positioning+interceptor.player.attributes.anticipation)/2;
    const pressSkill=(a.technique+a.passing)/2;const pressPenalty=B.pressSkillFactor*opponentTactic.pressingIntensity/N*(B.pressSkillBaseline-pressSkill)/N;
    const chance=clamp((B.passBase-pressPenalty+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(B.legacyLiterals.decision.value28*N)-distance*B.passDistancePenalty-pressure*B.passPressurePenalty-intercept*B.interceptionPenalty-(defensiveSkill-B.skillBaseline)/N*B.passDefenderSkill)*this.contextual(p),B.legacyLiterals.decision.value29,B.legacyLiterals.decision.value30);
    const success=this.rng.chance(chance);if(success){s.passesCompleted++;ps.passesCompleted++;this.sendBall(target);this.lastPass={side:p.side,passer:p.player.id,receiver:target.player.id,kind:choice};}else {this.sendBall(interceptor);this.result.players[interceptor.player.id].interceptions++;this.lastPass=null;}
    this.event(choice,p.side,p,success?'complete':'intercepted',false,{distance,probability:chance},target);
  }
  private shot(p:MatchPlayer,pressure:number):void {
    const pos=toAttacking(p.position,p.side,this.state.half), distance=Math.hypot(B.pitchLength-pos.x,pos.y-B.pitchWidth/2),a=p.player.attributes;
    const keeper=this.active(other(p.side)).find(q=>q.slot==='GK');
    const keeperQuality=keeper?(keeper.player.attributes.gkReflexes+keeper.player.attributes.gkPositioning+keeper.player.attributes.oneOnOnes+keeper.player.attributes.handling)/B.legacyLiterals.shot.value01:B.skillBaseline;
    const finishing=(a.finishing+a.composure)/2;
    const angleFactor=B.shotAngleFloor+B.shotAngleWeight*Math.max(0,(B.pitchLength-pos.x)/Math.max(distance,1));
    const shotType=this.lastPass?.kind==='cross'?'header':'open-play';
    const typeFactor=shotType==='header'?B.headerShotFactor:1;
    const xg=clamp(B.shotBase*Math.exp(-B.shotDistanceDecay*distance)*(B.shotSkillBase+B.shotSkillScale*finishing/N)*(1-pressure*B.shotPressurePenalty)*angleFactor*typeFactor,B.shotMinXg,B.shotMaxXg);
    const goalProbability=clamp(xg*Math.exp((finishing-keeperQuality)*B.qualityShotFactor)*this.contextual(p),B.shotMinXg,B.shotMaxXg);
    const stat=this.result.stats[p.side],ps=this.result.players[p.player.id];if(this.lastPass?.side===p.side&&this.lastPass.receiver===p.player.id)this.result.players[this.lastPass.passer].keyPasses++;stat.shots++;stat.xG+=xg;stat.goalProbability+=goalProbability;ps.shots++;ps.xG+=xg;ps.goalProbability+=goalProbability;
    const goal=this.rng.chance(goalProbability),saveChance=B.keeperSaveBase+B.keeperSaveSkill*((keeper?.player.attributes.gkReflexes??B.legacyLiterals.shot.value02)+(keeper?.player.attributes.gkPositioning??B.legacyLiterals.shot.value03)+(keeper?.player.attributes.handling??B.legacyLiterals.shot.value04))/(B.legacyLiterals.shot.value05*N);
    const outcome:PendingShot['outcome']=goal?'goal':this.rng.chance(B.blockChance)?'blocked':keeper&&this.rng.chance(saveChance)?'saved':'off-target';
    const defenders=this.active(other(p.side)),blocker=defenders.length?defenders.reduce((best,q)=>dist(q.position,p.position)<dist(best.position,p.position)?q:best,defenders[0]):undefined;
    const shot:PendingShot={shooterId:p.player.id,side:p.side,outcome,data:{xG:xg,goalProbability,distance,shotType},assistId:this.lastPass?.side===p.side&&this.lastPass.receiver===p.player.id?this.lastPass.passer:undefined,rebound:outcome==='saved'&&this.rng.chance(B.reboundChance)};
    this.lastPass=null;this.event('shot',p.side,p,'attempt',true,shot.data);this.sendShot(shot,outcome==='saved'?keeper:outcome==='blocked'?blocker:undefined);

  }
  private incidents():void {
    const owner=this.owner();if(!owner)return;
    const opposing=this.active(other(owner.side));if(!opposing.length)return;
    const strict=clamp((this.input.refereeStrictness??B.legacyLiterals.incidents.value01)/B.legacyLiterals.incidents.value02,B.legacyLiterals.incidents.value03,B.legacyLiterals.incidents.value04);
    if(this.rng.chance(B.foulPerSecond*B.tick*strict)){
      const offender=opposing[this.rng.int(opposing.length)],s=this.result.stats[offender.side],ps=this.result.players[offender.player.id];s.fouls++;ps.fouls++;this.event('foul',offender.side,offender,'free-kick');this.state.phase='set-piece';
      if(this.rng.chance(B.redPerFoul*strict)){offender.red=true;s.redCards++;ps.redCards++;this.additional+=B.cardDelay;this.event('red-card',offender.side,offender,'dismissed',true);}
      else if(this.rng.chance(B.yellowPerFoul*strict*(offender.yellows?B.secondYellowFactor:1))){offender.yellows++;s.yellowCards++;ps.yellowCards++;this.additional+=B.cardDelay;this.event('yellow-card',offender.side,offender,'booked',true);if(offender.yellows>=2){offender.red=true;s.redCards++;ps.redCards++;this.event('red-card',offender.side,offender,'second-yellow',true);}}
      if(this.rng.chance(B.penaltyPerFoul)){this.event('penalty',owner.side,owner,'awarded',true);this.shot(owner,0);}
    }
    if(this.rng.chance(B.injuryPerSecond*B.tick*(B.legacyLiterals.incidents.value05+owner.player.hidden.injuryProneness/N)*(1+(N-owner.stamina)/N))){owner.injured=true;this.additional+=B.injuryDelay;this.event('injury',owner.side,owner,this.rng.chance(B.nonContactFraction)?'non-contact':'contact',true);const bench=this.benches[owner.side];if(this.state.subsRemaining[owner.side]>0&&bench.length){const fit=(candidate:Player)=>candidate.positions.find(pos=>pos.position===owner.slot)?.familiarity??0;const replacement=bench.reduce((best,q)=>fit(q)>fit(best)?q:best,bench[0]);this.makeSubstitution(owner.side,owner.player.id,replacement.id);}else {const replacement=this.active(owner.side)[0];this.state.ball.ownerId=replacement?.player.id??null;}}
    if(this.rng.chance(B.cornerPerSecond*B.tick)){this.result.stats[owner.side].corners++;this.event('corner',owner.side,owner,'awarded');this.state.phase='set-piece';}
  }
  private snapshot():void {
    const track=this.result.snapshots;if(!track)return;
    const offset=track.frameCount*track.stride;
    if(offset+track.stride>this.snapshotBuffer.length){const grown=new Float32Array(this.snapshotBuffer.length*2);grown.set(this.snapshotBuffer);this.snapshotBuffer=grown;}
    this.state.players.forEach((p,i)=>{this.snapshotBuffer[offset+i*2]=p.active&&!p.red&&!p.injured?p.position.x:NaN;this.snapshotBuffer[offset+i*2+1]=p.active&&!p.red&&!p.injured?p.position.y:NaN;});
    this.snapshotBuffer[offset+B.snapshotBallX]=this.state.ball.position.x;this.snapshotBuffer[offset+B.snapshotBallY]=this.state.ball.position.y;
    track.frameCount++;track.frames=this.snapshotBuffer.subarray(0,track.frameCount*track.stride);
  }
  private tick():void {
    if(this.state.phase==='full-time')return;
    this.state.time+=B.tick;this.move();this.incidents();
    if(this.pendingShot&&this.state.time>=this.pendingShot.at){const pending=this.pendingShot;this.pendingShot=undefined;const recipient=pending.recipientId?this.state.players.find(p=>p.player.id===pending.recipientId&&p.active&&!p.red&&!p.injured):undefined;this.resolveShot(pending.shot,recipient);}
    if(this.goalRestart&&this.state.time>=this.goalRestart.at)this.kickoff(this.goalRestart.side);
    if(this.state.time>=this.nextDecision&&!this.ballFlight&&!this.goalRestart&&!this.pendingShot){this.state.phase='open-play';this.decision();this.nextDecision=this.state.time+B.decisionInterval;}
    if(this.input.ai&&this.state.time-this.lastAi>=B.aiInterval){this.lastAi=this.state.time;this.ai();}
    this.snapshot();
    if(this.state.time>=this.halfEnd+Math.min(this.additional,B.maxStoppage)&&!this.ballFlight&&!this.goalRestart&&!this.pendingShot){
      if(this.state.half===1){this.event('half-time',undefined,undefined,undefined,true);this.state.phase='half-time';this.state.half=2;this.halfEnd=this.state.time+B.halfSeconds;this.additional=0;for(const p of this.state.players){p.stamina=clamp(p.stamina+B.halfTimeRecovery*(p.player.attributes.stamina+p.player.hidden.professionalism)/(2*N),0,N);p.position=fromAttacking(this.shapeAnchor(p),p.side,2);p.velocity={x:0,y:0};}this.kickoff('away');}
      else{this.state.phase='full-time';this.event('full-time');this.result.durationSeconds=this.state.time;const total=this.possessionTicks.home+this.possessionTicks.away;this.result.stats.home.possession=total?B.legacyLiterals.tick.value01*this.possessionTicks.home/total:B.legacyLiterals.tick.value02;this.result.stats.away.possession=B.legacyLiterals.tick.value03-this.result.stats.home.possession;finalize(this.result);}
    }
  }
  /** Current possession and accuracy without waiting for full time. */
  liveStats():EngineResult['stats'] {const h=this.result.stats.home,a=this.result.stats.away,total=this.possessionTicks.home+this.possessionTicks.away;const hp=total?N*this.possessionTicks.home/total:N/2;return {home:{...h,possession:hp,passAccuracy:h.passes?N*h.passesCompleted/h.passes:0},away:{...a,possession:N-hp,passAccuracy:a.passes?N*a.passesCompleted/a.passes:0}};}
  /** Rating estimates use the same non-mutating calculation as full-time ratings. */
  livePlayers():EngineResult['players'] {return Object.fromEntries(Object.entries(this.result.players).map(([id,p])=>[id,{...p,rating:playerRating(p)}]));}
  runUntil(seconds:number):MatchState {if(!Number.isFinite(seconds)||seconds<this.state.time)throw new Error('Time must be finite and not earlier than the current time');while(this.state.time<seconds&&this.state.phase!=='full-time')this.tick();return this.state;}
  runUntilNextKeyEvent():MatchState {const start=this.keyCounter;while(this.keyCounter===start&&this.state.phase!=='full-time')this.tick();return this.state;}
  finish():EngineResult {while(this.state.phase!=='full-time')this.tick();if(this.result.snapshots&&this.result.snapshots.frames.length!==this.result.snapshots.frames.buffer.byteLength/Float32Array.BYTES_PER_ELEMENT)this.result.snapshots.frames=this.result.snapshots.frames.slice();return this.result;}
  applyTactics(side:Side,tactics:Tactics):void {this.requireSide(side);this.state.tactics[side]=structuredClone(tactics);for(const p of this.state.players){const role=tactics.playerRoles[p.player.id];if(p.side===side&&role){p.slot=role.position;p.role=role.role;p.duty=role.duty;}}}
  makeSubstitution(side:Side,outId:string,inId:string):void {
    this.requireSide(side);if(this.state.phase==='full-time')throw new Error('Match is over');if(this.state.subsRemaining[side]<=0)throw new Error('No substitutions remaining');
    const index=this.state.players.findIndex(p=>p.side===side&&p.player.id===outId&&p.active&&!p.red),benchIndex=this.benches[side].findIndex(p=>p.id===inId);
    if(index<0||benchIndex<0)throw new Error('Invalid substitution: player must be active and replacement on bench');
    const out=this.state.players[index],incoming=this.benches[side].splice(benchIndex,1)[0];
    const replacement:MatchPlayer={...out,player:incoming,stamina:incoming.condition,morale:incoming.morale,yellows:0,red:false,injured:false,active:true,velocity:{x:0,y:0}};
    const roles=this.state.tactics[side].playerRoles,assignment=roles[outId];delete roles[outId];roles[inId]=assignment?{...assignment,playerId:inId}:{playerId:inId,position:out.slot,role:out.role,duty:out.duty};
    this.state.players[index]=replacement;if(this.result.snapshots){const track=this.result.snapshots;const header={startFrame:track.frameCount,playerIds:this.state.players.map(p=>p.player.id)};if(track.identityHeaders[track.identityHeaders.length-1]?.startFrame===header.startFrame)track.identityHeaders[track.identityHeaders.length-1]=header;else track.identityHeaders.push(header);}this.state.subsRemaining[side]--;this.additional+=B.substitutionDelay;if(this.state.ball.ownerId===outId)this.state.ball.ownerId=inId;if(this.ballFlight?.targetId===outId)this.ballFlight.targetId=inId;if(this.pendingShot?.recipientId===outId)this.pendingShot.recipientId=inId;
    this.event('substitution',side,out,'replaced',true,{incomingId:inId});
  }
  changeRole(playerId:string,role:RoleId):void {const p=this.state.players.find(x=>x.player.id===playerId&&x.active);if(!p)throw new Error('Player not active');p.role=role;const roles=this.state.tactics[p.side].playerRoles;roles[playerId]={playerId,position:p.slot,role,duty:p.duty};}
  teamTalk(side:Side,type:'encourage'|'calm'|'demand'):number {this.requireSide(side);const effect=type==='demand'?-B.talkEffect:B.talkEffect;for(const p of this.active(side))p.morale=clamp(p.morale+effect,0,N);this.event('team-talk',side,undefined,type,false,{moraleEffect:effect});return effect;}
  private requireSide(side:Side):void {if(side!=='home'&&side!=='away')throw new Error('Invalid side');}
  private ai():void {for(const side of ['home','away'] as Side[]){if(this.input.aiSides&&!this.input.aiSides.includes(side))continue;const team=this.active(side),tired=team.filter(p=>p.slot!=='GK').sort((a,b)=>a.stamina-b.stamina)[0],bench=this.benches[side];if(tired&&tired.stamina<B.substitutionEnergy&&bench.length&&this.state.subsRemaining[side])this.makeSubstitution(side,tired.player.id,bench[0].id);const lead=(side==='home'?this.state.homeScore-this.state.awayScore:this.state.awayScore-this.state.homeScore);const minute=this.state.time/B.legacyLiterals.ai.value01;if((lead<0&&minute>B.chaseMinute)||(lead>0&&minute>B.protectMinute)){const t=structuredClone(this.state.tactics[side]);t.mentality=lead<0?'attacking':'defensive';this.applyTactics(side,t);}}}
}
