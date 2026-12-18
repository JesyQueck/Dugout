/** All tunable generation values and proposed simulation coefficients.
 * Simulation formulas here are design starting points, not a working engine.
 * Money values are in thousands; wages are weekly. Attributes are decimals.
 */
import type { AttributeId, PositionId, StaffRole } from '../data/types.js';

export const BALANCE = {
  version: 1,
  /** Maximum local JSON import size: 20 MB (20,000,000 bytes). */
  databaseImport: { maxBytes: 25_000_000 },
  /** Standard league scoring; competition-specific rules may override these values. */
  worldCompetitions: {
    points: { win: 3, draw: 1, loss: 0 },
    /** Provisional fictional league structure, not a claim about real-world rules.
     * Each tier currently uses the existing 20-club generator; playoffs and formats
     * must be configured explicitly before this model is connected to careers. */
    countries: ['ENG','ESP','ITA','GER','FRA','NED','POR','BEL','SCO','TUR','BRA','ARG','USA','JPN','MEX'],
    secondTierCountries: ['ENG','ESP','ITA','GER','FRA','NED'],
    directMovementPlaces: 3,
    /** Fast world-fixture batch progress frequency. */
    fastBatchProgressEvery: 20,
    /** Fictional automatic international tournament; editable calendar and teams.
     * The prototype uses isolated generated squads, not career club call-ups. */
    calendarTournament: {
      firstYear: 2028, intervalYears: 4, startMonth: 6, startDay: 1,
      daysBetweenRounds: 5, legs: 1, qualifiersPerGroup: 2,
      groups: { A: ['ENG','ESP','BRA','JPN'], B: ['ITA','GER','ARG','MEX'] },
      startingPositions: ['GK','LB','CB','CB','RB','CDM','CM','CAM','LW','RW','ST'] as PositionId[],
      /** Simplified deterministic shootout scores, not individual penalty kicks. */
      shootoutWinnerGoals: 5, shootoutLoserGoals: 4, shootoutHomeWinProbability: 0.5,
    },
    /** Experimental international selection and break effects; not calibrated. */
    international: {
      squadSize: 23, minimumGoalkeepers: 3,
      abilityWeight: 1, formWeight: 1.5,
      breakConditionCost: 12, minimumCondition: 0,
      baseInjuryRisk: 0.015, pronenessBaseline: 50,
      injurySeverity: 15, injuryWeeks: 1,
    },
  },
  attributes: { min: 1, max: 100 },
  world: {
    seed: 42, startDate: '2026-08-01', season: '2026/27',
    leagueSize: 20, squadSize: 25, freeStaffPerRole: 3,
    squadPositions: ['GK','GK','GK','LB','LB','CB','CB','CB','CB','RB','RB','CDM','CDM','CM','CM','CM','CAM','LM','RM','LW','LW','RW','RW','ST','ST'] as PositionId[],
    tierAbility: [76, 68, 60, 52], variation: 10, keyAttributeBonus: 8,
    nonGoalkeeperGkPenalty: 30, goalkeeperOutfieldPenalty: 14,
    minAge: 18, maxAge: 34, potentialGrowthMin: 1, potentialGrowthMax: 16,
    minStaffAge: 30, maxStaffAge: 65, staffVariation: 13,
    staffRoleBonus: 12, staffBaseOffset: -3, staffExperienceOffset: 25,
    facilityOffset: -5, reputationOffset: 0,
    initialCondition: 95, initialSharpness: 70, initialMorale: 65, initialHappiness: 70,
    defaultFamiliarity: 100, initialTacticalValue: 50,
    contractYears: 3, salaryDivisor: 10, staffSalaryDivisor: 30,
    valueMultiplier: 25, balanceMultiplier: 600, transferBudgetMultiplier: 150,
    wageBudgetMultiplier: 15, sponsorshipMultiplier: 30,
    stadiumBase: 10000, stadiumAbilityMultiplier: 500, fanBaseMultiplier: 2000,
    stadiumCondition: 80, ticketPrice: 0.03, boardConfidence: 65, boardPatience: 65,
    scoutRegion: 'Northland', seasonRoundDays: 7, midSeasonBreakDays: 14,
  },
  /** Weighted averages use these relative weights (normalised automatically). */
  positionWeights: {
    GK: {gkReflexes:4, handling:3, gkPositioning:3, oneOnOnes:2, aerialAbility:2, communication:1, decisions:1},
    LB: {tackling:3, positioning:3, pace:3, crossing:2, stamina:2, teamwork:1},
    CB: {tackling:4, marking:4, positioning:3, heading:3, strength:2, concentration:2},
    RB: {tackling:3, positioning:3, pace:3, crossing:2, stamina:2, teamwork:1},
    LWB: {crossing:3, pace:3, stamina:3, tackling:2, dribbling:2, teamwork:1},
    RWB: {crossing:3, pace:3, stamina:3, tackling:2, dribbling:2, teamwork:1},
    CDM: {tackling:3, positioning:3, passing:3, decisions:2, strength:2, teamwork:1},
    CM: {passing:4, decisions:3, stamina:2, firstTouch:2, teamwork:2, vision:2},
    CAM: {passing:3, vision:3, creativity:3, firstTouch:2, decisions:2, dribbling:2},
    LM: {crossing:3, pace:3, dribbling:3, stamina:2, passing:2, teamwork:1},
    RM: {crossing:3, pace:3, dribbling:3, stamina:2, passing:2, teamwork:1},
    LW: {dribbling:4, pace:3, crossing:2, finishing:2, offTheBall:2, flair:1},
    RW: {dribbling:4, pace:3, crossing:2, finishing:2, offTheBall:2, flair:1},
    ST: {finishing:4, offTheBall:3, composure:3, firstTouch:2, pace:2, heading:1},
  } satisfies Record<PositionId, Partial<Record<AttributeId, number>>>,
  /** Prototype weekly training. Uncalibrated; not connected to career advancement.
   * Gain per targeted attribute = base × intensity × (floor + coach weight ×
   * coach/scale) × facilities/scale × professionalism/scale × potential factor.
   * Injury chance = base × intensity × proneness/scale × (1 - medical/medicalDivisor).
   * Fitness coach adds weekly recovery. All rates are per week. */
  trainingPrototype: {
    baseAttributeGain: 0.55, normalizer: 100, coachFloor: 0.25, coachWeight: 0.75,
    missingCoachRating: 20, potentialFloor: 0, potentialScale: 30,
    intensity: { light: 0.6, normal: 1, heavy: 1.4 },
    recoveryBase: 4, recoveryFitnessWeight: 5, workloadCost: 6,
    injuryBaseProbability: 0.018, medicalDivisor: 200, injurySeverity: 20, injuryWeeks: 1,
    /** Weekly training is applied on Monday (UTC); default disabled preserves old careers. */
    trainingWeekday: 1,
    maxCondition: 100, minCondition: 0, growthSearchIterations: 32,
  },
  /** Simplified staff-market offers. Wages are weekly and in thousands.
   * The minimum wage is the previous wage times demandMultiplier; severance
   * is weeks of current wage. Rating intervals are intentionally approximate. */
  staffMarket: {
    demandMultiplier: 1.1, wagePrecision: 100, minContractYears: 1,
    maxContractYears: 4, maxStaffPerRole: 2, severanceWeeks: 4, ratingRange: 10,
    interviewRatingRange: 4, poachDemandMultiplier: 1.4, poachCompensationWeeks: 12,
    /** AI reviews staff on Mondays; max events bounds saved history. */
    aiWeeklyDismissalProbability: 0.004, aiMinimumPerRole: 1, maxActivityEntries: 40,
  },
  /** Provisional youth intake: academy quality blends youth facility and head of
   * youth rating; it affects initial ability and potential. Ratings remain 1–100. */
  youthPrototype: {
    positions: ['GK','CB','CM','ST'] as PositionId[], minAge:16, maxAge:18,
    facilityWeight:0.5, headWeight:0.5, missingHeadRating:25,
    baseAbility:12, qualityAbilityWeight:0.55, maxAttributeDeviation:15,
    potentialBase:12, potentialQualityWeight:0.15, contractYears:3,
  },
  /** Basic contract renewals: wage demand is current wage × multiplier.
   * Wages are weekly, in thousands, and a renewal extends the current term. */
  playerContracts: {wageMultiplier:1.15,wagePrecision:100,minYears:1,maxYears:5},
  /** Simplified one-at-a-time facility projects; money is in thousands. */
  facilityProjects: {
    durationDays:90, trainingCost:3000, youthCost:2500, stadiumCost:5000,
    trainingGain:5, youthGain:5, stadiumSeats:2000,
  },
  /** Basic user-club finances, in thousands. Monthly wages = weekly payroll ×
   * weeksPerMonth. Gate receipts = capacity × attendance factor × ticket price.
   * The attendance factor interpolates between minAttendance and maxAttendance
   * using fan mood/normalizer. Sponsorship is paid in twelve equal monthly parts. */
  financePrototype: {
    weeksPerMonth: 4.333333333333333, monthsPerYear: 12, normalizer: 100,
    minAttendance: 0.45, maxAttendance: 0.95,
  },
  /** Simplified transfer offer rules. Fees and wages are in thousands.
   * An offer succeeds at or above value × feeMultiplier and current wage × wageMultiplier,
   * subject to budgets and seller squad protections. These are provisional, not calibrated. */
  transferPrototype: {
    windows: [{start:'01-01',end:'01-31'},{start:'08-01',end:'08-31'}],
    feeMultiplier: 1.2, wageMultiplier: 1.2, wagePrecision: 100,
    minContractYears: 2, maxContractYears: 5, sellerMinimumSquad: 18,
    sellerMinimumFitPlayers: 11, sellerMinimumFitGoalkeepers: 1,
  },
  /** Experimental scouting estimates: viewings reduce uncertainty; judgment sets
   * the remaining error floor. Bias is seeded and grows as judgment declines. */
  scoutingPrototype: {
    initialHalfRange: 30, improvementPerViewing: 5, minimumHalfRange: 2,
    judgmentRangeWeight: 0.12, judgmentBiasWeight: 0.12, ratingScale: 100,
    maxViewings: 20,
  },
  /** Match-engine tuning. All time is seconds, distances metres, speeds m/s. */
  match: {
    /** Previously inline coefficients grouped by engine method. Each occurrence is independent.
     * The adjacent source-expression comment identifies its purpose; rename on future refactors. */
    legacyLiterals: {
      setup: {
        value01: 3, // base.y+((i%3)-1)*5
        value02: 5, // base.y+((i%3)-1)*5
      },
      contextual: {
        value01: 50, // (p.morale-50)/N*B.initialMoraleScale
      },
      move: {
        value01: 50, // t.defensiveLine-50
        value02: 50, // (t.width-50)/N*B.widthScale
        value03: 8, // p.duty==='attack'?8:p.duty==='defend'?-5:0
        value04: 5, // p.duty==='defend'?-5:0
        value05: 7, // base.y<B.pitchWidth/2?-7:7
        value06: 7, // base.y<B.pitchWidth/2?-7:7
        value07: 5, // x+=5;
        value08: 6, // x-=6;
        value09: 4, // base.y<B.pitchWidth/2?-4:4
        value10: 4, // base.y<B.pitchWidth/2?-4:4
        value11: 8, // Math.min(B.pitchLength-2,attacking.x+8)
        value12: 0.08, // (B.pitchWidth/2-attacking.y)*0.08
        value13: 60, // ps.minutes+=B.tick/60
        value14: 0.7, // 0.7+p.player.attributes.workRate/N*0.3
        value15: 0.3, // p.player.attributes.workRate/N*0.3
        value16: 1.1, // 1.1-p.player.attributes.stamina/N*0.2
        value17: 0.2, // p.player.attributes.stamina/N*0.2
      },
      decision: {
        value01: 0.5, // this.rng.chance(0.5)
        value02: 0.35, // dist(q.position,p.position)*0.35
        value03: 12, // this.pressure(q)*12
        value04: 2.5, // ['short-pass',2.5+a.passing/N]
        value05: 1.3, // 1.3+a.vision/N+(tactic.tempo-50)/N
        value06: 50, // (tactic.tempo-50)/N
        value07: 0.8, // ['long-pass',0.8+a.technique/N]
        value08: 70, // rel.x>70&&Math.abs(rel.y-34)>15
        value09: 34, // Math.abs(rel.y-34)
        value10: 15, // Math.abs(rel.y-34)>15
        value11: 3, // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3
        value12: 0.3, // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3
        value13: 65, // rel.x>65?1+(rel.x-65)/8+a.finishing/N:0
        value14: 65, // 1+(rel.x-65)/8+a.finishing/N
        value15: 8, // 1+(rel.x-65)/8+a.finishing/N
        value16: 3, // pressure*3+(rel.x<25?1:0)
        value17: 25, // pressure*3+(rel.x<25?1:0)
        value18: 0.2, // (N-p.stamina)/N*0.2
        value19: 3, // (a.dribbling+a.agility+a.balance)/3
        value20: 3, // (defender.player.attributes.tackling+defender.player.attributes.strength+defender.player.attributes.
        value21: 0.5, // 0.5+(attack-def)/N*B.duelSkill
        value22: 0.15, // 0.5+(attack-def)/N*B.duelSkill-pressure*0.15
        value23: 0.1, // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)
        value24: 0.9, // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)
        value25: 70, // toAttacking(target.position,p.side,this.state.half).x>70
        value26: 10, // clamp((10-nearest)/10,0,1)
        value27: 10, // clamp((10-nearest)/10,0,1)
        value28: 3, // B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)
        value29: 0.2, // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist
        value30: 0.97, // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist
      },
      shot: {
        value01: 4, // (keeper.player.attributes.gkReflexes+keeper.player.attributes.gkPositioning+keeper.player.attributes
        value02: 50, // keeper?.player.attributes.gkReflexes??50
        value03: 50, // keeper?.player.attributes.gkPositioning??50
        value04: 50, // keeper?.player.attributes.handling??50
        value05: 3, // B.keeperSaveSkill*((keeper?.player.attributes.gkReflexes??50)+(keeper?.player.attributes.gkPositioni
      },
      incidents: {
        value01: 50, // this.input.refereeStrictness??50
        value02: 50, // (this.input.refereeStrictness??50)/50
        value03: 0.3, // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)
        value04: 1.7, // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)
        value05: 0.5, // 0.5+owner.player.hidden.injuryProneness/N
      },
      tick: {
        value01: 100, // 100*this.possessionTicks.home
        value02: 50, // total?100*this.possessionTicks.home/total:50
        value03: 100, // 100-this.result.stats.home.possession
      },
      ai: {
        value01: 60, // this.state.time/60
      },
    },
    /** Formation slots in metres, expressed in the side's attacking direction. */
    slotPositions: {
      GK:{x:5,y:34}, LB:{x:25,y:9}, CB:{x:24,y:34}, RB:{x:25,y:59},
      LWB:{x:35,y:7}, RWB:{x:35,y:61}, CDM:{x:40,y:34}, CM:{x:52,y:34},
      CAM:{x:65,y:34}, LM:{x:52,y:12}, RM:{x:52,y:56}, LW:{x:70,y:11},
      RW:{x:70,y:57}, ST:{x:78,y:34},
    } satisfies Record<PositionId,{x:number;y:number}>,
    pitchLength: 105, pitchWidth: 68, tick: 0.5, halfSeconds: 2700,
    careerYouthAge: 23, careerYouthGrowth: 0.25, careerDeclineAge: 31, careerDecline: 0.25,
    // Player rating: event contribution scaled by actual minutes, clamped to 1–10.
    ratingBase: 6.5, ratingMin: 1, ratingMax: 10, ratingFullMinutes: 90,
    ratingGoal: 0.8, ratingAssist: 0.55, ratingKeyPass: 0.035, ratingTackle: 0.025,
    ratingInterception: 0.025, ratingDribble: 0.02, ratingSave: 0.08,
    ratingPassComplete: 0.002, ratingPassFailed: -0.006, ratingFoul: -0.015,
    ratingYellow: -0.15, ratingRed: -0.6, ratingShotOnTarget: 0.025,
    subs: 5, goalDelay: 30, cardDelay: 20, injuryDelay: 45, substitutionDelay: 25,
    halfTimeRecovery: 5, maxStoppage: 600,
    minSpeed: 4.2, paceSpeed: 3.8, minAcceleration: 1.4, paceAcceleration: 2.2,
    minEnergySpeed: 0.65, drainBase: 0.00009, drainSpeed: 0.00036, drainPress: 0.00008,
    normalizer: 100, minEnergy: 1, initialEnergy: 100,
    pressureRadius: 10, pressureScale: 5, decisionInterval: 7.5,
    /** Ground-plane visual/simulation ball travel speed in metres per second. */
    ballTravelSpeed: 22, goalBallPauseSeconds: 2, shotOutcomeDelaySeconds: 1.5,
    /** Ground-plane presentation: carry the ball visibly ahead of the player token. */
    ballCarryOffset: 3.8, ballCarryMinSpeed: 0.3, ballCarryMinSeparationFactor: 0.6,
    /** Goal and miss destinations, metres. Net extends beyond the goal line. */
    goalNetDepth: 2.2, goalMouthHalfWidth: 3.66, shotMissMargin: 3,
    actionTemperature: 0.7, decisionTemperature: 1.3,
    passBase: 0.73, passSkill: 0.23, passDefenderSkill: 0.19, skillBaseline: 68, duelSkill: 0.60, qualityShotFactor: 0.017, fitPenalty: 0.16, passDistancePenalty: 0.002,
    passPressurePenalty: 0.06, interceptionPenalty: 0.05,
    // Chance quality is independent of goalkeeper; goal chance adds keeper/context.
    shotAngleFloor: 0.35, shotAngleWeight: 0.65, headerShotFactor: 0.8,
    mentalityAttackShotFactor: 1.25, mentalityDefendShotFactor: 0.8,
    /** Positive/cautious are intermediate mentalities, not aliases for balanced. */
    mentalityPositiveShotFactor: 1.12, mentalityCautiousShotFactor: 0.9,
    mentalityAttackShift: 5, mentalityDefendShift: -5, mentalityPositiveShift: 2.5, mentalityCautiousShift: -2.5,
    // Abstract tactical interactions; sensitivity tests are needed to validate magnitudes.
    paceLineFactor: 0.8, widthMismatchFactor: 0.32, widthNeutral: 0.25, pressSkillFactor: 0.18,
    pressingAlwaysCost: 0.001, pressSkillBaseline: 68, widthMidpoint: 50,
    forwardPaceThreshold: 65,

    snapshotStride: 46, snapshotBallX: 44, snapshotBallY: 45, snapshotInitialFrames: 1024,
    // Provisional shot gate raised after ball travel reduced decision frequency; requires broader calibration.
    shotBase: 0.19, shotAttemptGate: 0.075, shotDistanceDecay: 0.045, shotPressurePenalty: 0.025,
    shotSkillScale: 0.5, shotSkillBase: 0.65, shotMinXg: 0.015, shotMaxXg: 0.7,
    keeperSaveBase: 0.16, keeperSaveSkill: 0.23, blockChance: 0.12, reboundChance: 0.12,
    foulPerSecond: 0.0042, yellowPerFoul: 0.16, redPerFoul: 0.003, secondYellowFactor: 0.2,
    injuryPerSecond: 0.000035, nonContactFraction: 0.55,
    cornerPerSecond: 0.0018, offsidePerDecision: 0.025, penaltyPerFoul: 0.025,
    homeAdvantage: 0.035, weatherPenalty: 0.06, pitchPenalty: 0.06,
    momentumDuration: 300, momentumBoost: 0.05, fatigueAccuracyPenalty: 0.35,
    tacticalShift: 14, ballShift: 0.22, widthScale: 0.6, pressDistance: 16,
    /** Shape anchors: players sharing a slot spread laterally; pressers cannot abandon their assigned zone. */
    shapeSlotSpacing: 16, shapePressMaxDistance: 18,
    /** Goalkeeper positioning in own attacking-coordinate frame, metres from own goal and centre. */
    keeperMinDepth: 2, keeperMaxDepth: 12, keeperLateralRange: 12,
    keeperBallDepthFactor: 0.08, keeperBallLateralFactor: 0.22,

    initialMoraleScale: 0.12, formScale: 0.006, sharpnessScale: 0.10,
    substitutionEnergy: 47, aiInterval: 300, chaseMinute: 60, protectMinute: 70,
    talkEffect: 4, talkMax: 100,
    fastShotsPerTeam: 12.5, fastXgPerShot: 0.11, fastOnTarget: 0.35,
    fastPassesPerTeam: 420, fastPassAccuracy: 0.82, fastFoulsPerTeam: 11.5,
    fastYellowPerTeam: 1.85, fastRedPerTeam: 0.05, fastCornersPerTeam: 5,
    strengthGoalFactor: 0.018, fastHomeGoalFactor: 1.12, fastAwayGoalFactor: 0.94,
    fastPossessionStrengthFactor: 0.45, fastShotStrengthFactor: 0.010,
  },
  /** Future models: coefficients below are illustrative, not implemented.
   * Weekly growth = base × coach/100 × facilities/100 × professionalism/100,
   * capped by potential; age and fatigue modifiers remain to be calibrated.
   * Weekly injury probability = base × proneness/50 × workload/50 × (1 - medical/200).
   * Scout confidence = knowledge × judging/100; report uncertainty narrows as confidence rises.
   */
  future: { weeklyGrowthBase: 0.3, weeklyInjuryProbability: 0.015, medicalRiskDivisor: 200, scoutScale: 100, boardSackingThreshold: 20, weeksPerSeverityPoint: 0.12 },
} as const;

export const STAFF_ROLES: StaffRole[] = ['assistant-manager','first-team-coach','fitness-coach','physio','head-of-youth','analyst','chief-scout','scout','doctor','youth-coach','goalkeeping-coach','director-of-football'];
