"use strict";
(() => {
  // src/config/balance.ts
  var BALANCE = {
    version: 1,
    /** Maximum local JSON import size: 20 MB (20,000,000 bytes). */
    databaseImport: { maxBytes: 25e6 },
    /** Standard league scoring; competition-specific rules may override these values. */
    worldCompetitions: {
      points: { win: 3, draw: 1, loss: 0 },
      /** Provisional fictional league structure, not a claim about real-world rules.
       * Each tier currently uses the existing 20-club generator; playoffs and formats
       * must be configured explicitly before this model is connected to careers. */
      countries: ["ENG", "ESP", "ITA", "GER", "FRA", "NED", "POR", "BEL", "SCO", "TUR", "BRA", "ARG", "USA", "JPN", "MEX"],
      secondTierCountries: ["ENG", "ESP", "ITA", "GER", "FRA", "NED"],
      directMovementPlaces: 3,
      /** Fast world-fixture batch progress frequency. */
      fastBatchProgressEvery: 20,
      /** Fictional automatic international tournament; editable calendar and teams.
       * The prototype uses isolated generated squads, not career club call-ups. */
      calendarTournament: {
        firstYear: 2028,
        intervalYears: 4,
        startMonth: 6,
        startDay: 1,
        daysBetweenRounds: 5,
        legs: 1,
        qualifiersPerGroup: 2,
        groups: { A: ["ENG", "ESP", "BRA", "JPN"], B: ["ITA", "GER", "ARG", "MEX"] },
        startingPositions: ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"],
        /** Simplified deterministic shootout scores, not individual penalty kicks. */
        shootoutWinnerGoals: 5,
        shootoutLoserGoals: 4,
        shootoutHomeWinProbability: 0.5
      },
      /** Experimental international selection and break effects; not calibrated. */
      international: {
        squadSize: 23,
        minimumGoalkeepers: 3,
        abilityWeight: 1,
        formWeight: 1.5,
        breakConditionCost: 12,
        minimumCondition: 0,
        baseInjuryRisk: 0.015,
        pronenessBaseline: 50,
        injurySeverity: 15,
        injuryWeeks: 1
      }
    },
    attributes: { min: 1, max: 100 },
    world: {
      seed: 42,
      startDate: "2026-08-01",
      season: "2026/27",
      leagueSize: 20,
      squadSize: 25,
      freeStaffPerRole: 3,
      squadPositions: ["GK", "GK", "GK", "LB", "LB", "CB", "CB", "CB", "CB", "RB", "RB", "CDM", "CDM", "CM", "CM", "CM", "CAM", "LM", "RM", "LW", "LW", "RW", "RW", "ST", "ST"],
      tierAbility: [76, 68, 60, 52],
      variation: 10,
      keyAttributeBonus: 8,
      nonGoalkeeperGkPenalty: 30,
      goalkeeperOutfieldPenalty: 14,
      minAge: 18,
      maxAge: 34,
      potentialGrowthMin: 1,
      potentialGrowthMax: 16,
      minStaffAge: 30,
      maxStaffAge: 65,
      staffVariation: 13,
      staffRoleBonus: 12,
      staffBaseOffset: -3,
      staffExperienceOffset: 25,
      facilityOffset: -5,
      reputationOffset: 0,
      initialCondition: 95,
      initialSharpness: 70,
      initialMorale: 65,
      initialHappiness: 70,
      defaultFamiliarity: 100,
      initialTacticalValue: 50,
      contractYears: 3,
      salaryDivisor: 10,
      staffSalaryDivisor: 30,
      valueMultiplier: 25,
      balanceMultiplier: 600,
      transferBudgetMultiplier: 150,
      wageBudgetMultiplier: 15,
      sponsorshipMultiplier: 30,
      stadiumBase: 1e4,
      stadiumAbilityMultiplier: 500,
      fanBaseMultiplier: 2e3,
      stadiumCondition: 80,
      ticketPrice: 0.03,
      boardConfidence: 65,
      boardPatience: 65,
      scoutRegion: "Northland",
      seasonRoundDays: 7,
      midSeasonBreakDays: 14
    },
    /** Weighted averages use these relative weights (normalised automatically). */
    positionWeights: {
      GK: { gkReflexes: 4, handling: 3, gkPositioning: 3, oneOnOnes: 2, aerialAbility: 2, communication: 1, decisions: 1 },
      LB: { tackling: 3, positioning: 3, pace: 3, crossing: 2, stamina: 2, teamwork: 1 },
      CB: { tackling: 4, marking: 4, positioning: 3, heading: 3, strength: 2, concentration: 2 },
      RB: { tackling: 3, positioning: 3, pace: 3, crossing: 2, stamina: 2, teamwork: 1 },
      LWB: { crossing: 3, pace: 3, stamina: 3, tackling: 2, dribbling: 2, teamwork: 1 },
      RWB: { crossing: 3, pace: 3, stamina: 3, tackling: 2, dribbling: 2, teamwork: 1 },
      CDM: { tackling: 3, positioning: 3, passing: 3, decisions: 2, strength: 2, teamwork: 1 },
      CM: { passing: 4, decisions: 3, stamina: 2, firstTouch: 2, teamwork: 2, vision: 2 },
      CAM: { passing: 3, vision: 3, creativity: 3, firstTouch: 2, decisions: 2, dribbling: 2 },
      LM: { crossing: 3, pace: 3, dribbling: 3, stamina: 2, passing: 2, teamwork: 1 },
      RM: { crossing: 3, pace: 3, dribbling: 3, stamina: 2, passing: 2, teamwork: 1 },
      LW: { dribbling: 4, pace: 3, crossing: 2, finishing: 2, offTheBall: 2, flair: 1 },
      RW: { dribbling: 4, pace: 3, crossing: 2, finishing: 2, offTheBall: 2, flair: 1 },
      ST: { finishing: 4, offTheBall: 3, composure: 3, firstTouch: 2, pace: 2, heading: 1 }
    },
    /** Prototype weekly training. Uncalibrated; not connected to career advancement.
     * Gain per targeted attribute = base × intensity × (floor + coach weight ×
     * coach/scale) × facilities/scale × professionalism/scale × potential factor.
     * Injury chance = base × intensity × proneness/scale × (1 - medical/medicalDivisor).
     * Fitness coach adds weekly recovery. All rates are per week. */
    trainingPrototype: {
      baseAttributeGain: 0.55,
      normalizer: 100,
      coachFloor: 0.25,
      coachWeight: 0.75,
      missingCoachRating: 20,
      potentialFloor: 0,
      potentialScale: 30,
      intensity: { light: 0.6, normal: 1, heavy: 1.4 },
      recoveryBase: 4,
      recoveryFitnessWeight: 5,
      workloadCost: 6,
      injuryBaseProbability: 0.018,
      medicalDivisor: 200,
      injurySeverity: 20,
      injuryWeeks: 1,
      /** Weekly training is applied on Monday (UTC); default disabled preserves old careers. */
      trainingWeekday: 1,
      maxCondition: 100,
      minCondition: 0,
      growthSearchIterations: 32
    },
    /** Simplified staff-market offers. Wages are weekly and in thousands.
     * The minimum wage is the previous wage times demandMultiplier; severance
     * is weeks of current wage. Rating intervals are intentionally approximate. */
    staffMarket: {
      demandMultiplier: 1.1,
      wagePrecision: 100,
      minContractYears: 1,
      maxContractYears: 4,
      maxStaffPerRole: 2,
      severanceWeeks: 4,
      ratingRange: 10,
      interviewRatingRange: 4,
      poachDemandMultiplier: 1.4,
      poachCompensationWeeks: 12,
      /** AI reviews staff on Mondays; max events bounds saved history. */
      aiWeeklyDismissalProbability: 4e-3,
      aiMinimumPerRole: 1,
      maxActivityEntries: 40
    },
    /** Provisional youth intake: academy quality blends youth facility and head of
     * youth rating; it affects initial ability and potential. Ratings remain 1–100. */
    youthPrototype: {
      positions: ["GK", "CB", "CM", "ST"],
      minAge: 16,
      maxAge: 18,
      facilityWeight: 0.5,
      headWeight: 0.5,
      missingHeadRating: 25,
      baseAbility: 12,
      qualityAbilityWeight: 0.55,
      maxAttributeDeviation: 15,
      potentialBase: 12,
      potentialQualityWeight: 0.15,
      contractYears: 3
    },
    /** Basic contract renewals: wage demand is current wage × multiplier.
     * Wages are weekly, in thousands, and a renewal extends the current term. */
    playerContracts: { wageMultiplier: 1.15, wagePrecision: 100, minYears: 1, maxYears: 5 },
    /** Simplified one-at-a-time facility projects; money is in thousands. */
    facilityProjects: {
      durationDays: 90,
      trainingCost: 3e3,
      youthCost: 2500,
      stadiumCost: 5e3,
      trainingGain: 5,
      youthGain: 5,
      stadiumSeats: 2e3
    },
    /** Basic user-club finances, in thousands. Monthly wages = weekly payroll ×
     * weeksPerMonth. Gate receipts = capacity × attendance factor × ticket price.
     * The attendance factor interpolates between minAttendance and maxAttendance
     * using fan mood/normalizer. Sponsorship is paid in twelve equal monthly parts. */
    financePrototype: {
      weeksPerMonth: 4.333333333333333,
      monthsPerYear: 12,
      normalizer: 100,
      minAttendance: 0.45,
      maxAttendance: 0.95
    },
    /** Simplified transfer offer rules. Fees and wages are in thousands.
     * An offer succeeds at or above value × feeMultiplier and current wage × wageMultiplier,
     * subject to budgets and seller squad protections. These are provisional, not calibrated. */
    transferPrototype: {
      windows: [{ start: "01-01", end: "01-31" }, { start: "08-01", end: "08-31" }],
      feeMultiplier: 1.2,
      wageMultiplier: 1.2,
      wagePrecision: 100,
      minContractYears: 2,
      maxContractYears: 5,
      sellerMinimumSquad: 18,
      sellerMinimumFitPlayers: 11,
      sellerMinimumFitGoalkeepers: 1
    },
    /** Experimental scouting estimates: viewings reduce uncertainty; judgment sets
     * the remaining error floor. Bias is seeded and grows as judgment declines. */
    scoutingPrototype: {
      initialHalfRange: 30,
      improvementPerViewing: 5,
      minimumHalfRange: 2,
      judgmentRangeWeight: 0.12,
      judgmentBiasWeight: 0.12,
      ratingScale: 100,
      maxViewings: 20
    },
    /** Match-engine tuning. All time is seconds, distances metres, speeds m/s. */
    match: {
      /** Previously inline coefficients grouped by engine method. Each occurrence is independent.
       * The adjacent source-expression comment identifies its purpose; rename on future refactors. */
      legacyLiterals: {
        setup: {
          value01: 3,
          // base.y+((i%3)-1)*5
          value02: 5
          // base.y+((i%3)-1)*5
        },
        contextual: {
          value01: 50
          // (p.morale-50)/N*B.initialMoraleScale
        },
        move: {
          value01: 50,
          // t.defensiveLine-50
          value02: 50,
          // (t.width-50)/N*B.widthScale
          value03: 8,
          // p.duty==='attack'?8:p.duty==='defend'?-5:0
          value04: 5,
          // p.duty==='defend'?-5:0
          value05: 7,
          // base.y<B.pitchWidth/2?-7:7
          value06: 7,
          // base.y<B.pitchWidth/2?-7:7
          value07: 5,
          // x+=5;
          value08: 6,
          // x-=6;
          value09: 4,
          // base.y<B.pitchWidth/2?-4:4
          value10: 4,
          // base.y<B.pitchWidth/2?-4:4
          value11: 8,
          // Math.min(B.pitchLength-2,attacking.x+8)
          value12: 0.08,
          // (B.pitchWidth/2-attacking.y)*0.08
          value13: 60,
          // ps.minutes+=B.tick/60
          value14: 0.7,
          // 0.7+p.player.attributes.workRate/N*0.3
          value15: 0.3,
          // p.player.attributes.workRate/N*0.3
          value16: 1.1,
          // 1.1-p.player.attributes.stamina/N*0.2
          value17: 0.2
          // p.player.attributes.stamina/N*0.2
        },
        decision: {
          value01: 0.5,
          // this.rng.chance(0.5)
          value02: 0.35,
          // dist(q.position,p.position)*0.35
          value03: 12,
          // this.pressure(q)*12
          value04: 2.5,
          // ['short-pass',2.5+a.passing/N]
          value05: 1.3,
          // 1.3+a.vision/N+(tactic.tempo-50)/N
          value06: 50,
          // (tactic.tempo-50)/N
          value07: 0.8,
          // ['long-pass',0.8+a.technique/N]
          value08: 70,
          // rel.x>70&&Math.abs(rel.y-34)>15
          value09: 34,
          // Math.abs(rel.y-34)
          value10: 15,
          // Math.abs(rel.y-34)>15
          value11: 3,
          // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3
          value12: 0.3,
          // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3
          value13: 65,
          // rel.x>65?1+(rel.x-65)/8+a.finishing/N:0
          value14: 65,
          // 1+(rel.x-65)/8+a.finishing/N
          value15: 8,
          // 1+(rel.x-65)/8+a.finishing/N
          value16: 3,
          // pressure*3+(rel.x<25?1:0)
          value17: 25,
          // pressure*3+(rel.x<25?1:0)
          value18: 0.2,
          // (N-p.stamina)/N*0.2
          value19: 3,
          // (a.dribbling+a.agility+a.balance)/3
          value20: 3,
          // (defender.player.attributes.tackling+defender.player.attributes.strength+defender.player.attributes.
          value21: 0.5,
          // 0.5+(attack-def)/N*B.duelSkill
          value22: 0.15,
          // 0.5+(attack-def)/N*B.duelSkill-pressure*0.15
          value23: 0.1,
          // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)
          value24: 0.9,
          // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)
          value25: 70,
          // toAttacking(target.position,p.side,this.state.half).x>70
          value26: 10,
          // clamp((10-nearest)/10,0,1)
          value27: 10,
          // clamp((10-nearest)/10,0,1)
          value28: 3,
          // B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)
          value29: 0.2,
          // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist
          value30: 0.97
          // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist
        },
        shot: {
          value01: 4,
          // (keeper.player.attributes.gkReflexes+keeper.player.attributes.gkPositioning+keeper.player.attributes
          value02: 50,
          // keeper?.player.attributes.gkReflexes??50
          value03: 50,
          // keeper?.player.attributes.gkPositioning??50
          value04: 50,
          // keeper?.player.attributes.handling??50
          value05: 3
          // B.keeperSaveSkill*((keeper?.player.attributes.gkReflexes??50)+(keeper?.player.attributes.gkPositioni
        },
        incidents: {
          value01: 50,
          // this.input.refereeStrictness??50
          value02: 50,
          // (this.input.refereeStrictness??50)/50
          value03: 0.3,
          // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)
          value04: 1.7,
          // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)
          value05: 0.5
          // 0.5+owner.player.hidden.injuryProneness/N
        },
        tick: {
          value01: 100,
          // 100*this.possessionTicks.home
          value02: 50,
          // total?100*this.possessionTicks.home/total:50
          value03: 100
          // 100-this.result.stats.home.possession
        },
        ai: {
          value01: 60
          // this.state.time/60
        }
      },
      /** Formation slots in metres, expressed in the side's attacking direction. */
      slotPositions: {
        GK: { x: 5, y: 34 },
        LB: { x: 25, y: 9 },
        CB: { x: 24, y: 34 },
        RB: { x: 25, y: 59 },
        LWB: { x: 35, y: 7 },
        RWB: { x: 35, y: 61 },
        CDM: { x: 40, y: 34 },
        CM: { x: 52, y: 34 },
        CAM: { x: 65, y: 34 },
        LM: { x: 52, y: 12 },
        RM: { x: 52, y: 56 },
        LW: { x: 70, y: 11 },
        RW: { x: 70, y: 57 },
        ST: { x: 78, y: 34 }
      },
      pitchLength: 105,
      pitchWidth: 68,
      tick: 0.5,
      halfSeconds: 2700,
      careerYouthAge: 23,
      careerYouthGrowth: 0.25,
      careerDeclineAge: 31,
      careerDecline: 0.25,
      // Player rating: event contribution scaled by actual minutes, clamped to 1–10.
      ratingBase: 6.5,
      ratingMin: 1,
      ratingMax: 10,
      ratingFullMinutes: 90,
      ratingGoal: 0.8,
      ratingAssist: 0.55,
      ratingKeyPass: 0.035,
      ratingTackle: 0.025,
      ratingInterception: 0.025,
      ratingDribble: 0.02,
      ratingSave: 0.08,
      ratingPassComplete: 2e-3,
      ratingPassFailed: -6e-3,
      ratingFoul: -0.015,
      ratingYellow: -0.15,
      ratingRed: -0.6,
      ratingShotOnTarget: 0.025,
      subs: 5,
      goalDelay: 30,
      cardDelay: 20,
      injuryDelay: 45,
      substitutionDelay: 25,
      halfTimeRecovery: 5,
      maxStoppage: 600,
      minSpeed: 4.2,
      paceSpeed: 3.8,
      minAcceleration: 1.4,
      paceAcceleration: 2.2,
      minEnergySpeed: 0.65,
      drainBase: 9e-5,
      drainSpeed: 36e-5,
      drainPress: 8e-5,
      normalizer: 100,
      minEnergy: 1,
      initialEnergy: 100,
      pressureRadius: 10,
      pressureScale: 5,
      decisionInterval: 7.5,
      /** Ground-plane visual/simulation ball travel speed in metres per second. */
      ballTravelSpeed: 22,
      goalBallPauseSeconds: 2,
      shotOutcomeDelaySeconds: 1.5,
      /** Ground-plane presentation: carry the ball visibly ahead of the player token. */
      ballCarryOffset: 3.8,
      ballCarryMinSpeed: 0.3,
      ballCarryMinSeparationFactor: 0.6,
      /** Goal and miss destinations, metres. Net extends beyond the goal line. */
      goalNetDepth: 2.2,
      goalMouthHalfWidth: 3.66,
      shotMissMargin: 3,
      actionTemperature: 0.7,
      decisionTemperature: 1.3,
      passBase: 0.73,
      passSkill: 0.23,
      passDefenderSkill: 0.19,
      skillBaseline: 68,
      duelSkill: 0.6,
      qualityShotFactor: 0.017,
      fitPenalty: 0.16,
      passDistancePenalty: 2e-3,
      passPressurePenalty: 0.06,
      interceptionPenalty: 0.05,
      // Chance quality is independent of goalkeeper; goal chance adds keeper/context.
      shotAngleFloor: 0.35,
      shotAngleWeight: 0.65,
      headerShotFactor: 0.8,
      mentalityAttackShotFactor: 1.25,
      mentalityDefendShotFactor: 0.8,
      /** Positive/cautious are intermediate mentalities, not aliases for balanced. */
      mentalityPositiveShotFactor: 1.12,
      mentalityCautiousShotFactor: 0.9,
      mentalityAttackShift: 5,
      mentalityDefendShift: -5,
      mentalityPositiveShift: 2.5,
      mentalityCautiousShift: -2.5,
      // Abstract tactical interactions; sensitivity tests are needed to validate magnitudes.
      paceLineFactor: 0.8,
      widthMismatchFactor: 0.32,
      widthNeutral: 0.25,
      pressSkillFactor: 0.18,
      pressingAlwaysCost: 1e-3,
      pressSkillBaseline: 68,
      widthMidpoint: 50,
      forwardPaceThreshold: 65,
      snapshotStride: 46,
      snapshotBallX: 44,
      snapshotBallY: 45,
      snapshotInitialFrames: 1024,
      // Provisional shot gate raised after ball travel reduced decision frequency; requires broader calibration.
      shotBase: 0.19,
      shotAttemptGate: 0.075,
      shotDistanceDecay: 0.045,
      shotPressurePenalty: 0.025,
      shotSkillScale: 0.5,
      shotSkillBase: 0.65,
      shotMinXg: 0.015,
      shotMaxXg: 0.7,
      keeperSaveBase: 0.16,
      keeperSaveSkill: 0.23,
      blockChance: 0.12,
      reboundChance: 0.12,
      foulPerSecond: 42e-4,
      yellowPerFoul: 0.16,
      redPerFoul: 3e-3,
      secondYellowFactor: 0.2,
      injuryPerSecond: 35e-6,
      nonContactFraction: 0.55,
      cornerPerSecond: 18e-4,
      offsidePerDecision: 0.025,
      penaltyPerFoul: 0.025,
      homeAdvantage: 0.035,
      weatherPenalty: 0.06,
      pitchPenalty: 0.06,
      momentumDuration: 300,
      momentumBoost: 0.05,
      fatigueAccuracyPenalty: 0.35,
      tacticalShift: 14,
      ballShift: 0.22,
      widthScale: 0.6,
      pressDistance: 16,
      /** Shape anchors: players sharing a slot spread laterally; pressers cannot abandon their assigned zone. */
      shapeSlotSpacing: 16,
      shapePressMaxDistance: 18,
      /** Goalkeeper positioning in own attacking-coordinate frame, metres from own goal and centre. */
      keeperMinDepth: 2,
      keeperMaxDepth: 12,
      keeperLateralRange: 12,
      keeperBallDepthFactor: 0.08,
      keeperBallLateralFactor: 0.22,
      initialMoraleScale: 0.12,
      formScale: 6e-3,
      sharpnessScale: 0.1,
      substitutionEnergy: 47,
      aiInterval: 300,
      chaseMinute: 60,
      protectMinute: 70,
      talkEffect: 4,
      talkMax: 100,
      fastShotsPerTeam: 12.5,
      fastXgPerShot: 0.11,
      fastOnTarget: 0.35,
      fastPassesPerTeam: 420,
      fastPassAccuracy: 0.82,
      fastFoulsPerTeam: 11.5,
      fastYellowPerTeam: 1.85,
      fastRedPerTeam: 0.05,
      fastCornersPerTeam: 5,
      strengthGoalFactor: 0.018,
      fastHomeGoalFactor: 1.12,
      fastAwayGoalFactor: 0.94,
      fastPossessionStrengthFactor: 0.45,
      fastShotStrengthFactor: 0.01
    },
    /** Future models: coefficients below are illustrative, not implemented.
     * Weekly growth = base × coach/100 × facilities/100 × professionalism/100,
     * capped by potential; age and fatigue modifiers remain to be calibrated.
     * Weekly injury probability = base × proneness/50 × workload/50 × (1 - medical/200).
     * Scout confidence = knowledge × judging/100; report uncertainty narrows as confidence rises.
     */
    future: { weeklyGrowthBase: 0.3, weeklyInjuryProbability: 0.015, medicalRiskDivisor: 200, scoutScale: 100, boardSackingThreshold: 20, weeksPerSeverityPoint: 0.12 }
  };

  // src/simulation/overall.ts
  function calculateOverall(attributes, position) {
    const entries = Object.entries(BALANCE.positionWeights[position]);
    const sum = entries.reduce((n, [key, weight]) => n + attributes[key] * weight, 0);
    return sum / entries.reduce((n, [, weight]) => n + weight, 0);
  }

  // src/simulation/match/random.ts
  var Random = class {
    constructor(seed) {
      let x = seed >>> 0;
      x = Math.imul(x ^ x >>> 16, 2146121005);
      x = Math.imul(x ^ x >>> 15, 2221713035);
      this.state = (x ^ x >>> 16) >>> 0;
    }
    next() {
      this.state = Math.imul(this.state, 1664525) + 1013904223 >>> 0;
      return this.state / 4294967296;
    }
    int(n) {
      return Math.floor(this.next() * n);
    }
    chance(p) {
      return this.next() < Math.max(0, Math.min(1, p));
    }
    poisson(mean) {
      let k = 0, p = 1;
      const limit = Math.exp(-Math.max(0, mean));
      do {
        k++;
        p *= this.next();
      } while (p > limit);
      return k - 1;
    }
  };

  // src/simulation/match/shared.ts
  function validateInput(input) {
    if (input.home.club.id === input.away.club.id) throw new Error("Teams must be different clubs");
    const all = [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench];
    if (input.home.starters.length !== 11 || input.away.starters.length !== 11) throw new Error("Each team needs exactly 11 starters");
    if (new Set(all.map((p) => p.id)).size !== all.length) throw new Error("A player cannot be selected twice");
  }
  function blankTeam() {
    return { possession: 0, goals: 0, shots: 0, shotsOnTarget: 0, xG: 0, goalProbability: 0, passes: 0, passesCompleted: 0, passAccuracy: 0, tackles: 0, fouls: 0, yellowCards: 0, redCards: 0, corners: 0 };
  }
  function blankPlayer(id) {
    return { playerId: id, minutes: 0, goals: 0, assists: 0, shots: 0, shotsOnTarget: 0, xG: 0, goalProbability: 0, passes: 0, passesCompleted: 0, keyPasses: 0, tackles: 0, interceptions: 0, dribbles: 0, dribblesCompleted: 0, fouls: 0, saves: 0, distanceCovered: 0, yellowCards: 0, redCards: 0, rating: BALANCE.match.ratingBase };
  }
  function playerRating(p) {
    const b = BALANCE.match;
    if (!p.minutes) return b.ratingBase;
    const impact = p.goals * b.ratingGoal + p.assists * b.ratingAssist + p.keyPasses * b.ratingKeyPass + p.tackles * b.ratingTackle + p.interceptions * b.ratingInterception + p.dribblesCompleted * b.ratingDribble + p.saves * b.ratingSave + p.passesCompleted * b.ratingPassComplete + (p.passes - p.passesCompleted) * b.ratingPassFailed + p.fouls * b.ratingFoul + p.yellowCards * b.ratingYellow + p.redCards * b.ratingRed + p.shotsOnTarget * b.ratingShotOnTarget;
    return clamp(b.ratingBase + impact * b.ratingFullMinutes / Math.max(p.minutes, b.ratingFullMinutes), b.ratingMin, b.ratingMax);
  }
  function finalize(result) {
    for (const side of ["home", "away"]) {
      const s = result.stats[side];
      s.passAccuracy = s.passes ? 100 * s.passesCompleted / s.passes : 0;
    }
    for (const p of Object.values(result.players)) p.rating = playerRating(p);
    return result;
  }
  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  // src/simulation/match/fast.ts
  function simulateFast(input) {
    validateInput(input);
    const b = BALANCE.match, rng = new Random(input.seed);
    const result = { mode: "fast", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: b.halfSeconds * 2 };
    const ability = (side) => input[side].starters.reduce((n, p) => n + calculateOverall(p.attributes, p.primaryPosition), 0) / 11;
    const diff = ability("home") - ability("away");
    const pos = clamp(50 + diff * b.fastPossessionStrengthFactor, 30, 70);
    result.stats.home.possession = pos;
    result.stats.away.possession = 100 - pos;
    let counter = 0;
    const add = (type, side, playerId, outcome, data) => {
      result.events.push({ id: `temp-${++counter}`, matchTime: rng.next() * result.durationSeconds, type, teamId: input[side].club.id, playerId, outcome, key: true, data });
    };
    for (const side of ["home", "away"]) {
      const team = input[side].starters, s = result.stats[side], direction = side === "home" ? 1 : -1;
      for (const p of [...team, ...input[side].bench]) result.players[p.id] = blankPlayer(p.id);
      for (const p of team) result.players[p.id].minutes = 90;
      const shotMean = b.fastShotsPerTeam * Math.exp(direction * diff * b.fastShotStrengthFactor) * (side === "home" ? b.fastHomeGoalFactor : b.fastAwayGoalFactor);
      s.shots = rng.poisson(shotMean);
      for (let i = 0; i < s.shots; i++) {
        const p = team[1 + rng.int(10)], ps = result.players[p.id], xg = clamp(b.fastXgPerShot * Math.exp(direction * diff * b.strengthGoalFactor), 0.01, 0.7);
        s.xG += xg;
        s.goalProbability += xg;
        ps.xG += xg;
        ps.goalProbability += xg;
        ps.shots++;
        const goal = rng.chance(xg);
        const on = goal || rng.chance((b.fastOnTarget - xg) / (1 - xg));
        if (on) {
          s.shotsOnTarget++;
          ps.shotsOnTarget++;
        }
        if (goal) {
          s.goals++;
          ps.goals++;
          ps.rating++;
          if (side === "home") result.homeScore++;
          else result.awayScore++;
        }
        add(goal ? "goal" : "shot", side, p.id, goal ? "goal" : on ? "saved" : "off-target", { xG: xg, goalProbability: xg, shotType: "statistical" });
      }
      s.passes = rng.poisson(b.fastPassesPerTeam * (side === "home" ? pos : 100 - pos) / 50);
      s.passesCompleted = 0;
      for (let i = 0; i < s.passes; i++) if (rng.chance(b.fastPassAccuracy)) s.passesCompleted++;
      s.fouls = rng.poisson(b.fastFoulsPerTeam * (input.refereeStrictness ?? 50) / 50);
      s.yellowCards = rng.poisson(b.fastYellowPerTeam * (input.refereeStrictness ?? 50) / 50);
      s.redCards = rng.poisson(b.fastRedPerTeam * (input.refereeStrictness ?? 50) / 50);
      s.corners = rng.poisson(b.fastCornersPerTeam);
      s.tackles = rng.poisson(15);
      for (let i = 0; i < s.yellowCards; i++) {
        const p = team[1 + rng.int(10)];
        result.players[p.id].yellowCards++;
        add("yellow-card", side, p.id, "booked");
      }
      for (let i = 0; i < s.redCards; i++) {
        const p = team[1 + rng.int(10)];
        result.players[p.id].redCards++;
        add("red-card", side, p.id, "dismissed");
      }
    }
    result.events.sort((a, b2) => a.matchTime - b2.matchTime);
    result.events.forEach((e, i) => e.id = `event-${i + 1}`);
    return finalize(result);
  }

  // src/simulation/match/coordinates.ts
  function attacksRight(side, half) {
    return side === "home" === (half === 1);
  }
  function toAttacking(p, side, half) {
    return attacksRight(side, half) ? { ...p } : { x: BALANCE.match.pitchLength - p.x, y: BALANCE.match.pitchWidth - p.y };
  }
  function fromAttacking(p, side, half) {
    return toAttacking(p, side, half);
  }

  // src/simulation/match/engine.ts
  var B = BALANCE.match;
  var N = B.normalizer;
  var SLOT = B.slotPositions;
  var other = (s) => s === "home" ? "away" : "home";
  var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var MatchEngine = class {
    constructor(input) {
      this.snapshotBuffer = new Float32Array(0);
      this.nextDecision = 0;
      this.halfEnd = B.halfSeconds;
      this.additional = 0;
      this.keyCounter = 0;
      this.lastAi = 0;
      this.possessionTicks = { home: 0, away: 0 };
      this.lastPass = null;
      this.lastGoal = -Infinity;
      this.lastScorer = null;
      validateInput(input);
      this.input = input;
      this.rng = new Random(input.seed);
      this.benches = { home: [...input.home.bench], away: [...input.away.bench] };
      const players = [];
      for (const side of ["home", "away"]) input[side].starters.forEach((player, i) => {
        const tactical = (input[side].tactics ?? input[side].club.tactics).playerRoles[player.id];
        const slot = tactical?.position ?? player.primaryPosition;
        const base = { ...SLOT[slot] };
        base.y = clamp(base.y + (i % B.legacyLiterals.setup.value01 - 1) * B.legacyLiterals.setup.value02, 2, B.pitchWidth - 2);
        players.push({ player, side, position: fromAttacking(base, side, 1), velocity: { x: 0, y: 0 }, stamina: clamp(player.condition, B.minEnergy, B.initialEnergy), morale: player.morale, role: tactical?.role ?? player.role, duty: tactical?.duty ?? "support", slot, yellows: 0, red: false, injured: false, active: true });
      });
      this.state = { time: 0, half: 1, phase: "kick-off", homeScore: 0, awayScore: 0, players, ball: { position: { x: B.pitchLength / 2, y: B.pitchWidth / 2 }, velocity: { x: 0, y: 0 }, ownerId: null }, tactics: { home: structuredClone(input.home.tactics ?? input.home.club.tactics), away: structuredClone(input.away.tactics ?? input.away.club.tactics) }, subsRemaining: { home: B.subs, away: B.subs } };
      for (const p of this.state.players) p.position = fromAttacking(this.shapeAnchor(p), p.side, 1);
      this.result = { mode: "full", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: 0 };
      for (const p of [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench]) this.result.players[p.id] = blankPlayer(p.id);
      if (input.recordSnapshots) {
        this.snapshotBuffer = new Float32Array(B.snapshotStride * B.snapshotInitialFrames);
        this.result.snapshots = { interval: B.tick, stride: B.snapshotStride, frameCount: 0, frames: this.snapshotBuffer.subarray(0, 0), identityHeaders: [{ startFrame: 0, playerIds: players.map((p) => p.player.id) }] };
      }
      this.kickoff("home");
    }
    /** Formation-relative starting anchor, including separation of duplicate slots. */
    shapeAnchor(p) {
      const base = { ...SLOT[p.slot] }, peers = this.state.players.filter((q) => q.side === p.side && q.active && !q.red && !q.injured && q.slot === p.slot), lane = peers.indexOf(p) - (peers.length - 1) / 2;
      if (p.slot !== "GK" && peers.includes(p)) base.y = clamp(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);
      return base;
    }
    active(side) {
      return this.state.players.filter((p) => p.side === side && p.active && !p.red && !p.injured);
    }
    event(type, side, p, outcome, key = false, data, target) {
      const e = { id: `event-${this.result.events.length + 1}`, matchTime: this.state.time, type, key };
      if (side) e.teamId = this.input[side].club.id;
      if (p) e.playerId = p.player.id;
      if (target) e.targetPlayerId = target.player.id;
      e.position = { ...p?.position ?? this.state.ball.position };
      if (outcome) e.outcome = outcome;
      if (data) e.data = data;
      this.result.events.push(e);
      if (key) this.keyCounter++;
    }
    kickoff(side) {
      this.ballFlight = void 0;
      this.goalRestart = void 0;
      this.pendingShot = void 0;
      const team = this.active(side);
      const p = team.find((x) => x.slot === "ST") ?? team[0];
      if (p) {
        p.position = { x: B.pitchLength / 2, y: B.pitchWidth / 2 };
        this.state.ball.ownerId = p.player.id;
        this.state.ball.position = this.carriedBallPoint(p);
      }
      this.state.phase = "kick-off";
      this.event("kickoff", side, p);
      this.nextDecision = this.state.time + B.decisionInterval;
    }
    owner() {
      return this.state.players.find((p) => p.player.id === this.state.ball.ownerId && p.active && !p.red && !p.injured);
    }
    /** Visible carry position, following movement or facing the attacking goal when stationary. */
    carriedBallPoint(p) {
      const v = Math.hypot(p.velocity.x, p.velocity.y), forward = fromAttacking({ x: B.pitchLength, y: B.pitchWidth / 2 }, p.side, this.state.half), dx = v > B.ballCarryMinSpeed ? p.velocity.x / v : forward.x > p.position.x ? 1 : -1, dy = v > B.ballCarryMinSpeed ? p.velocity.y / v : 0;
      let point = { x: clamp(p.position.x + dx * B.ballCarryOffset, 0, B.pitchLength), y: clamp(p.position.y + dy * B.ballCarryOffset, 0, B.pitchWidth) };
      if (dist(point, p.position) < B.ballCarryOffset * B.ballCarryMinSeparationFactor) {
        const cx = B.pitchLength / 2 - p.position.x, cy = B.pitchWidth / 2 - p.position.y, centre = Math.hypot(cx, cy) || 1;
        point = { x: clamp(p.position.x + cx / centre * B.ballCarryOffset, 0, B.pitchLength), y: clamp(p.position.y + cy / centre * B.ballCarryOffset, 0, B.pitchWidth) };
      }
      return point;
    }
    /** Move possession across the pitch over time rather than teleporting it. */
    sendBall(target) {
      this.ballFlight = { targetId: target.player.id, side: target.side };
      this.state.ball.ownerId = null;
    }
    /** Send an already-decided shot to the goal, keeper, defender or miss point. */
    sendShot(shot, recipient) {
      const end = shot.outcome === "goal" ? fromAttacking({ x: B.pitchLength + B.goalNetDepth, y: B.pitchWidth / 2 }, shot.side, this.state.half) : shot.outcome === "off-target" ? fromAttacking({ x: B.pitchLength + B.goalNetDepth, y: B.pitchWidth / 2 + B.goalMouthHalfWidth + B.shotMissMargin }, shot.side, this.state.half) : void 0;
      this.ballFlight = { side: shot.side, ...end ? { end } : { targetId: recipient?.player.id }, shot };
      this.state.ball.ownerId = null;
    }
    /** Resolve the shot when the ball reaches the net or the defending player. */
    resolveShot(shot, recipient) {
      const shooter = this.state.players.find((p) => p.player.id === shot.shooterId), stat = this.result.stats[shot.side], ps = this.result.players[shot.shooterId];
      if (shot.outcome === "goal") {
        stat.goals++;
        stat.shotsOnTarget++;
        ps.goals++;
        ps.shotsOnTarget++;
        if (shot.assistId && this.result.players[shot.assistId]) this.result.players[shot.assistId].assists++;
        this.state[shot.side === "home" ? "homeScore" : "awayScore"]++;
        this.result[shot.side === "home" ? "homeScore" : "awayScore"]++;
        this.lastGoal = this.state.time;
        this.lastScorer = shot.side;
        this.additional += B.goalDelay;
        this.state.phase = "goal";
        this.event("goal", shot.side, shooter, "goal", true, shot.data);
        this.goalRestart = { at: this.state.time + B.goalBallPauseSeconds, side: other(shot.side) };
        return;
      }
      if (shot.outcome === "saved" && recipient) {
        stat.shotsOnTarget++;
        ps.shotsOnTarget++;
        this.result.players[recipient.player.id].saves++;
        this.event("save", recipient.side, recipient, "saved", true);
        if (shot.rebound && shooter && shooter.active && !shooter.red && !shooter.injured) {
          this.event("rebound", shot.side, shooter);
          this.sendBall(shooter);
        } else this.state.ball.ownerId = recipient.player.id;
        return;
      }
      this.event("shot-outcome", shot.side, shooter, shot.outcome, true, shot.data);
      if (shot.outcome === "blocked" && recipient) {
        this.state.ball.ownerId = recipient.player.id;
        return;
      }
      const defenders = this.active(other(shot.side)), keeper = defenders.find((p) => p.slot === "GK") ?? defenders[0];
      if (keeper) {
        this.event("goal-kick", keeper.side, keeper);
        this.sendBall(keeper);
      } else this.state.ball.ownerId = null;
    }
    pressure(p) {
      let n = 0;
      for (const o of this.active(other(p.side))) {
        const d = dist(p.position, o.position);
        if (d < B.pressureRadius) n += (B.pressureRadius - d) / B.pressureRadius;
      }
      return clamp(n / B.pressureScale, 0, 1);
    }
    contextual(p) {
      const a = p.player;
      const fit = a.positions.find((x) => x.position === p.slot)?.familiarity ?? 0;
      const weather = clamp(this.input.weather ?? N, 0, N), pitch = clamp(this.input.pitch ?? N, 0, N);
      return 1 - B.fitPenalty * (N - fit) / N + (p.side === "home" ? B.homeAdvantage : 0) + (p.morale - B.legacyLiterals.contextual.value01) / N * B.initialMoraleScale + a.form * B.formScale + (a.sharpness - N) / N * B.sharpnessScale - (N - p.stamina) / N * B.fatigueAccuracyPenalty - (N - weather) / N * B.weatherPenalty - (N - pitch) / N * B.pitchPenalty + (this.lastScorer === p.side && this.state.time - this.lastGoal < B.momentumDuration ? B.momentumBoost : 0);
    }
    move() {
      const owner = this.owner(), ball = this.state.ball.position, groups = /* @__PURE__ */ new Map();
      for (const p of this.state.players) if (p.active && !p.red && !p.injured) {
        const key = `${p.side}:${p.slot}`, group = groups.get(key) ?? [];
        group.push(p);
        groups.set(key, group);
      }
      for (const p of this.state.players) {
        if (!p.active || p.red || p.injured) continue;
        const t = this.state.tactics[p.side], relBall = toAttacking(ball, p.side, this.state.half), base = { ...SLOT[p.slot] };
        const peers = groups.get(`${p.side}:${p.slot}`), lane = peers.indexOf(p) - (peers.length - 1) / 2;
        if (p.slot !== "GK") base.y = clamp(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);
        const mentalityShift = t.mentality === "attacking" || t.mentality === "very-attacking" ? B.mentalityAttackShift : t.mentality === "defensive" || t.mentality === "very-defensive" ? B.mentalityDefendShift : t.mentality === "positive" ? B.mentalityPositiveShift : t.mentality === "cautious" ? B.mentalityCautiousShift : 0;
        let x = base.x + mentalityShift + (relBall.x - B.pitchLength / 2) * B.ballShift + (t.defensiveLine - B.legacyLiterals.move.value01) / N * B.tacticalShift;
        let y = B.pitchWidth / 2 + (base.y - B.pitchWidth / 2) * (1 + (t.width - B.legacyLiterals.move.value02) / N * B.widthScale) + (relBall.y - B.pitchWidth / 2) * B.ballShift;
        if (owner?.side === p.side) {
          x += p.duty === "attack" ? B.legacyLiterals.move.value03 : p.duty === "defend" ? -B.legacyLiterals.move.value04 : 0;
          if (p.role === "WB") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value05 : B.legacyLiterals.move.value06;
          if (p.role === "B2B") x += B.legacyLiterals.move.value07;
          if (p.role === "DLP") x -= B.legacyLiterals.move.value08;
          if (p.role === "WG" || p.role === "IF") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value09 : B.legacyLiterals.move.value10;
        }
        const keeper = p.slot === "GK";
        if (keeper) {
          x = clamp(base.x + (relBall.x - base.x) * B.keeperBallDepthFactor, B.keeperMinDepth, B.keeperMaxDepth);
          y = clamp(B.pitchWidth / 2 + (relBall.y - B.pitchWidth / 2) * B.keeperBallLateralFactor, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange);
        }
        let target = fromAttacking({ x: clamp(x, 1, B.pitchLength - 1), y: clamp(y, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        const pressing = !keeper && !!owner && owner.side !== p.side && dist(p.position, owner.position) < B.pressDistance * (t.pressingIntensity / N) * (p.player.attributes.workRate / N) * (p.stamina / N) && dist(target, owner.position) < B.shapePressMaxDistance;
        if (pressing) target = owner.position;
        if (owner === p && !keeper) {
          const attacking = toAttacking(p.position, p.side, this.state.half);
          target = fromAttacking({ x: Math.min(B.pitchLength - 2, attacking.x + B.legacyLiterals.move.value11), y: clamp(attacking.y + (B.pitchWidth / 2 - attacking.y) * B.legacyLiterals.move.value12, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        }
        const dx = target.x - p.position.x, dy = target.y - p.position.y, d = Math.hypot(dx, dy), energy = B.minEnergySpeed + (1 - B.minEnergySpeed) * p.stamina / N;
        const speed = (B.minSpeed + B.paceSpeed * p.player.attributes.pace / N) * energy, accel = (B.minAcceleration + B.paceAcceleration * p.player.attributes.pace / N) * energy;
        const desired = d ? Math.min(speed, d / B.tick) : 0, vx = d ? dx / d * desired : 0, vy = d ? dy / d * desired : 0;
        const dvx = vx - p.velocity.x, dvy = vy - p.velocity.y, delta = Math.hypot(dvx, dvy), limit = accel * B.tick, factor = delta > limit ? limit / delta : 1;
        p.velocity.x += dvx * factor;
        p.velocity.y += dvy * factor;
        p.position.x = clamp(p.position.x + p.velocity.x * B.tick, 0, B.pitchLength);
        p.position.y = clamp(p.position.y + p.velocity.y * B.tick, 0, B.pitchWidth);
        if (keeper) {
          const before = toAttacking(p.position, p.side, this.state.half), bounded = { x: clamp(before.x, B.keeperMinDepth, B.keeperMaxDepth), y: clamp(before.y, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange) };
          if (bounded.x !== before.x || bounded.y !== before.y) {
            p.position = fromAttacking(bounded, p.side, this.state.half);
            p.velocity = { x: 0, y: 0 };
          }
        }
        const ps = this.result.players[p.player.id];
        ps.minutes += B.tick / B.legacyLiterals.move.value13;
        ps.distanceCovered += Math.hypot(p.velocity.x, p.velocity.y) * B.tick;
        p.stamina = clamp(p.stamina - (B.drainBase + B.drainSpeed * Math.hypot(p.velocity.x, p.velocity.y) / speed + (B.drainPress * (pressing ? t.pressingIntensity / N : 0) + B.pressingAlwaysCost * t.pressingIntensity / N)) * (B.legacyLiterals.move.value14 + p.player.attributes.workRate / N * B.legacyLiterals.move.value15) * B.tick * (B.legacyLiterals.move.value16 - p.player.attributes.stamina / N * B.legacyLiterals.move.value17), B.minEnergy, N);
      }
      if (owner) {
        this.state.ball.position = this.carriedBallPoint(owner);
        this.state.ball.velocity = { ...owner.velocity };
        this.possessionTicks[owner.side]++;
      } else if (this.ballFlight) {
        const flight = this.ballFlight, target = flight.targetId ? this.state.players.find((p) => p.player.id === flight.targetId && p.active && !p.red && !p.injured) ?? this.active(flight.shot ? other(flight.side) : flight.side)[0] : void 0, destination = flight.end ?? (target ? this.carriedBallPoint(target) : void 0);
        if (!destination) {
          this.ballFlight = void 0;
          this.state.ball.velocity = { x: 0, y: 0 };
          if (flight.shot) this.pendingShot = { at: this.state.time + B.shotOutcomeDelaySeconds, shot: { ...flight.shot, outcome: "off-target" } };
        } else {
          const ball2 = this.state.ball, dx = destination.x - ball2.position.x, dy = destination.y - ball2.position.y, d = Math.hypot(dx, dy), step = B.ballTravelSpeed * B.tick;
          if (d <= step) {
            ball2.position = { ...destination };
            ball2.velocity = target ? { ...target.velocity } : { x: 0, y: 0 };
            this.ballFlight = void 0;
            if (flight.shot) this.pendingShot = { at: this.state.time + B.shotOutcomeDelaySeconds, shot: flight.shot, recipientId: target?.player.id };
            else if (target) ball2.ownerId = target.player.id;
          } else {
            ball2.velocity = { x: dx / d * B.ballTravelSpeed, y: dy / d * B.ballTravelSpeed };
            ball2.position = { x: ball2.position.x + ball2.velocity.x * B.tick, y: ball2.position.y + ball2.velocity.y * B.tick };
          }
          this.possessionTicks[flight.side]++;
        }
      } else if (this.pendingShot?.recipientId) {
        const recipient = this.state.players.find((p) => p.player.id === this.pendingShot.recipientId && p.active && !p.red && !p.injured);
        if (recipient) {
          this.state.ball.position = this.carriedBallPoint(recipient);
          this.state.ball.velocity = { ...recipient.velocity };
        }
      }
    }
    decision() {
      const p = this.owner();
      if (!p) {
        if (this.ballFlight) return;
        this.kickoff(this.rng.chance(B.legacyLiterals.decision.value01) ? "home" : "away");
        return;
      }
      const a = p.player.attributes, team = this.active(p.side).filter((q) => q !== p), opponents = this.active(other(p.side));
      if (!team.length || !opponents.length) return;
      const pressure = this.pressure(p), rel = toAttacking(p.position, p.side, this.state.half), tactic = this.state.tactics[p.side], opponentTactic = this.state.tactics[other(p.side)];
      const target = team.reduce((best, q) => {
        const r = toAttacking(q.position, p.side, this.state.half);
        const score = r.x - rel.x - dist(q.position, p.position) * B.legacyLiterals.decision.value02 - this.pressure(q) * B.legacyLiterals.decision.value03;
        return score > best.score ? { p: q, score } : best;
      }, { p: team[0], score: -Infinity }).p;
      const weights = [["short-pass", B.legacyLiterals.decision.value04 + a.passing / N], ["through-ball", B.legacyLiterals.decision.value05 + a.vision / N + (tactic.tempo - B.legacyLiterals.decision.value06) / N], ["long-pass", B.legacyLiterals.decision.value07 + a.technique / N], ["cross", rel.x > B.legacyLiterals.decision.value08 && Math.abs(rel.y - B.legacyLiterals.decision.value09) > B.legacyLiterals.decision.value10 ? B.legacyLiterals.decision.value11 : B.legacyLiterals.decision.value12], ["dribble", 1 + a.dribbling / N - pressure], ["shot", rel.x > B.legacyLiterals.decision.value13 ? 1 + (rel.x - B.legacyLiterals.decision.value14) / B.legacyLiterals.decision.value15 + a.finishing / N : 0], ["hold", 1 + a.composure / N - pressure], ["clear", pressure * B.legacyLiterals.decision.value16 + (rel.x < B.legacyLiterals.decision.value17 ? 1 : 0)]];
      const temp = B.actionTemperature + B.decisionTemperature * (1 - a.decisions / N + (N - p.stamina) / N * B.legacyLiterals.decision.value18);
      const max = Math.max(...weights.map((x) => x[1])), exps = weights.map((x) => Math.exp((x[1] - max) / temp));
      let draw = this.rng.next() * exps.reduce((x, y) => x + y, 0), choice = weights[0][0];
      for (let i = 0; i < weights.length; i++) {
        draw -= exps[i];
        if (draw <= 0) {
          choice = weights[i][0];
          break;
        }
      }
      if (p.slot === "GK" && (choice === "dribble" || choice === "shot" || choice === "cross" || choice === "through-ball")) choice = "short-pass";
      if (choice === "shot") {
        const attackers = this.active(p.side).filter((q) => SLOT[q.slot].x >= B.forwardPaceThreshold);
        const attackPace = attackers.reduce((sum, q) => sum + q.player.attributes.pace, 0) / Math.max(1, attackers.length);
        const defenderPace = opponents.reduce((sum, q) => sum + q.player.attributes.pace, 0) / opponents.length;
        const matchupFactor = clamp(1 + B.paceLineFactor * (attackPace - defenderPace) / N * opponentTactic.defensiveLine / N + B.widthMismatchFactor * (tactic.width / N * (N - opponentTactic.width) / N - B.widthNeutral), 0, 2);
        const mentalityFactor = tactic.mentality === "attacking" || tactic.mentality === "very-attacking" ? B.mentalityAttackShotFactor : tactic.mentality === "defensive" || tactic.mentality === "very-defensive" ? B.mentalityDefendShotFactor : tactic.mentality === "positive" ? B.mentalityPositiveShotFactor : tactic.mentality === "cautious" ? B.mentalityCautiousShotFactor : 1;
        if (this.rng.chance(B.shotAttemptGate * mentalityFactor * matchupFactor)) {
          this.shot(p, pressure);
          return;
        }
        choice = "short-pass";
      }
      if (choice === "hold") {
        this.event("hold", p.side, p);
        return;
      }
      if (choice === "dribble") {
        const dribbleStats = this.result.players[p.player.id];
        dribbleStats.dribbles++;
        const defender = opponents.reduce((b, q) => dist(q.position, p.position) < dist(b.position, p.position) ? q : b, opponents[0]);
        const attack = (a.dribbling + a.agility + a.balance) / B.legacyLiterals.decision.value19, def = (defender.player.attributes.tackling + defender.player.attributes.strength + defender.player.attributes.positioning) / B.legacyLiterals.decision.value20;
        const success2 = this.rng.chance(clamp(B.legacyLiterals.decision.value21 + (attack - def) / N * B.duelSkill - pressure * B.legacyLiterals.decision.value22, B.legacyLiterals.decision.value23, B.legacyLiterals.decision.value24));
        if (success2) dribbleStats.dribblesCompleted++;
        else this.lastPass = null;
        this.event("dribble", p.side, p, success2 ? "success" : "tackled", false, void 0, defender);
        if (!success2) {
          this.sendBall(defender);
          this.result.stats[defender.side].tackles++;
          this.result.players[defender.player.id].tackles++;
        }
        return;
      }
      if (choice === "clear") {
        this.lastPass = null;
        const defender = opponents[this.rng.int(opponents.length)];
        this.event("clearance", p.side, p, "recovered", false, void 0, defender);
        this.sendBall(defender);
        return;
      }
      const distance = dist(p.position, target.position), s = this.result.stats[p.side], ps = this.result.players[p.player.id];
      s.passes++;
      ps.passes++;
      if (choice === "through-ball" && this.rng.chance(B.offsidePerDecision) && toAttacking(target.position, p.side, this.state.half).x > B.legacyLiterals.decision.value25) {
        this.event("offside", p.side, target, "free-kick");
        this.sendBall(opponents[this.rng.int(opponents.length)]);
        this.state.phase = "set-piece";
        return;
      }
      const interceptor = opponents.reduce((best, q) => dist(q.position, target.position) < dist(best.position, target.position) ? q : best, opponents[0]);
      const nearest = dist(interceptor.position, target.position), intercept = clamp((B.legacyLiterals.decision.value26 - nearest) / B.legacyLiterals.decision.value27, 0, 1);
      const defensiveSkill = (interceptor.player.attributes.positioning + interceptor.player.attributes.anticipation) / 2;
      const pressSkill = (a.technique + a.passing) / 2;
      const pressPenalty = B.pressSkillFactor * opponentTactic.pressingIntensity / N * (B.pressSkillBaseline - pressSkill) / N;
      const chance = clamp((B.passBase - pressPenalty + B.passSkill * (a.passing + a.technique + target.player.attributes.firstTouch) / (B.legacyLiterals.decision.value28 * N) - distance * B.passDistancePenalty - pressure * B.passPressurePenalty - intercept * B.interceptionPenalty - (defensiveSkill - B.skillBaseline) / N * B.passDefenderSkill) * this.contextual(p), B.legacyLiterals.decision.value29, B.legacyLiterals.decision.value30);
      const success = this.rng.chance(chance);
      if (success) {
        s.passesCompleted++;
        ps.passesCompleted++;
        this.sendBall(target);
        this.lastPass = { side: p.side, passer: p.player.id, receiver: target.player.id, kind: choice };
      } else {
        this.sendBall(interceptor);
        this.result.players[interceptor.player.id].interceptions++;
        this.lastPass = null;
      }
      this.event(choice, p.side, p, success ? "complete" : "intercepted", false, { distance, probability: chance }, target);
    }
    shot(p, pressure) {
      const pos = toAttacking(p.position, p.side, this.state.half), distance = Math.hypot(B.pitchLength - pos.x, pos.y - B.pitchWidth / 2), a = p.player.attributes;
      const keeper = this.active(other(p.side)).find((q) => q.slot === "GK");
      const keeperQuality = keeper ? (keeper.player.attributes.gkReflexes + keeper.player.attributes.gkPositioning + keeper.player.attributes.oneOnOnes + keeper.player.attributes.handling) / B.legacyLiterals.shot.value01 : B.skillBaseline;
      const finishing = (a.finishing + a.composure) / 2;
      const angleFactor = B.shotAngleFloor + B.shotAngleWeight * Math.max(0, (B.pitchLength - pos.x) / Math.max(distance, 1));
      const shotType = this.lastPass?.kind === "cross" ? "header" : "open-play";
      const typeFactor = shotType === "header" ? B.headerShotFactor : 1;
      const xg = clamp(B.shotBase * Math.exp(-B.shotDistanceDecay * distance) * (B.shotSkillBase + B.shotSkillScale * finishing / N) * (1 - pressure * B.shotPressurePenalty) * angleFactor * typeFactor, B.shotMinXg, B.shotMaxXg);
      const goalProbability = clamp(xg * Math.exp((finishing - keeperQuality) * B.qualityShotFactor) * this.contextual(p), B.shotMinXg, B.shotMaxXg);
      const stat = this.result.stats[p.side], ps = this.result.players[p.player.id];
      if (this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id) this.result.players[this.lastPass.passer].keyPasses++;
      stat.shots++;
      stat.xG += xg;
      stat.goalProbability += goalProbability;
      ps.shots++;
      ps.xG += xg;
      ps.goalProbability += goalProbability;
      const goal = this.rng.chance(goalProbability), saveChance = B.keeperSaveBase + B.keeperSaveSkill * ((keeper?.player.attributes.gkReflexes ?? B.legacyLiterals.shot.value02) + (keeper?.player.attributes.gkPositioning ?? B.legacyLiterals.shot.value03) + (keeper?.player.attributes.handling ?? B.legacyLiterals.shot.value04)) / (B.legacyLiterals.shot.value05 * N);
      const outcome = goal ? "goal" : this.rng.chance(B.blockChance) ? "blocked" : keeper && this.rng.chance(saveChance) ? "saved" : "off-target";
      const defenders = this.active(other(p.side)), blocker = defenders.length ? defenders.reduce((best, q) => dist(q.position, p.position) < dist(best.position, p.position) ? q : best, defenders[0]) : void 0;
      const shot = { shooterId: p.player.id, side: p.side, outcome, data: { xG: xg, goalProbability, distance, shotType }, assistId: this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id ? this.lastPass.passer : void 0, rebound: outcome === "saved" && this.rng.chance(B.reboundChance) };
      this.lastPass = null;
      this.event("shot", p.side, p, "attempt", true, shot.data);
      this.sendShot(shot, outcome === "saved" ? keeper : outcome === "blocked" ? blocker : void 0);
    }
    incidents() {
      const owner = this.owner();
      if (!owner) return;
      const opposing = this.active(other(owner.side));
      if (!opposing.length) return;
      const strict = clamp((this.input.refereeStrictness ?? B.legacyLiterals.incidents.value01) / B.legacyLiterals.incidents.value02, B.legacyLiterals.incidents.value03, B.legacyLiterals.incidents.value04);
      if (this.rng.chance(B.foulPerSecond * B.tick * strict)) {
        const offender = opposing[this.rng.int(opposing.length)], s = this.result.stats[offender.side], ps = this.result.players[offender.player.id];
        s.fouls++;
        ps.fouls++;
        this.event("foul", offender.side, offender, "free-kick");
        this.state.phase = "set-piece";
        if (this.rng.chance(B.redPerFoul * strict)) {
          offender.red = true;
          s.redCards++;
          ps.redCards++;
          this.additional += B.cardDelay;
          this.event("red-card", offender.side, offender, "dismissed", true);
        } else if (this.rng.chance(B.yellowPerFoul * strict * (offender.yellows ? B.secondYellowFactor : 1))) {
          offender.yellows++;
          s.yellowCards++;
          ps.yellowCards++;
          this.additional += B.cardDelay;
          this.event("yellow-card", offender.side, offender, "booked", true);
          if (offender.yellows >= 2) {
            offender.red = true;
            s.redCards++;
            ps.redCards++;
            this.event("red-card", offender.side, offender, "second-yellow", true);
          }
        }
        if (this.rng.chance(B.penaltyPerFoul)) {
          this.event("penalty", owner.side, owner, "awarded", true);
          this.shot(owner, 0);
        }
      }
      if (this.rng.chance(B.injuryPerSecond * B.tick * (B.legacyLiterals.incidents.value05 + owner.player.hidden.injuryProneness / N) * (1 + (N - owner.stamina) / N))) {
        owner.injured = true;
        this.additional += B.injuryDelay;
        this.event("injury", owner.side, owner, this.rng.chance(B.nonContactFraction) ? "non-contact" : "contact", true);
        const bench = this.benches[owner.side];
        if (this.state.subsRemaining[owner.side] > 0 && bench.length) {
          const fit = (candidate) => candidate.positions.find((pos) => pos.position === owner.slot)?.familiarity ?? 0;
          const replacement = bench.reduce((best, q) => fit(q) > fit(best) ? q : best, bench[0]);
          this.makeSubstitution(owner.side, owner.player.id, replacement.id);
        } else {
          const replacement = this.active(owner.side)[0];
          this.state.ball.ownerId = replacement?.player.id ?? null;
        }
      }
      if (this.rng.chance(B.cornerPerSecond * B.tick)) {
        this.result.stats[owner.side].corners++;
        this.event("corner", owner.side, owner, "awarded");
        this.state.phase = "set-piece";
      }
    }
    snapshot() {
      const track = this.result.snapshots;
      if (!track) return;
      const offset2 = track.frameCount * track.stride;
      if (offset2 + track.stride > this.snapshotBuffer.length) {
        const grown = new Float32Array(this.snapshotBuffer.length * 2);
        grown.set(this.snapshotBuffer);
        this.snapshotBuffer = grown;
      }
      this.state.players.forEach((p, i) => {
        this.snapshotBuffer[offset2 + i * 2] = p.active && !p.red && !p.injured ? p.position.x : NaN;
        this.snapshotBuffer[offset2 + i * 2 + 1] = p.active && !p.red && !p.injured ? p.position.y : NaN;
      });
      this.snapshotBuffer[offset2 + B.snapshotBallX] = this.state.ball.position.x;
      this.snapshotBuffer[offset2 + B.snapshotBallY] = this.state.ball.position.y;
      track.frameCount++;
      track.frames = this.snapshotBuffer.subarray(0, track.frameCount * track.stride);
    }
    tick() {
      if (this.state.phase === "full-time") return;
      this.state.time += B.tick;
      this.move();
      this.incidents();
      if (this.pendingShot && this.state.time >= this.pendingShot.at) {
        const pending = this.pendingShot;
        this.pendingShot = void 0;
        const recipient = pending.recipientId ? this.state.players.find((p) => p.player.id === pending.recipientId && p.active && !p.red && !p.injured) : void 0;
        this.resolveShot(pending.shot, recipient);
      }
      if (this.goalRestart && this.state.time >= this.goalRestart.at) this.kickoff(this.goalRestart.side);
      if (this.state.time >= this.nextDecision && !this.ballFlight && !this.goalRestart && !this.pendingShot) {
        this.state.phase = "open-play";
        this.decision();
        this.nextDecision = this.state.time + B.decisionInterval;
      }
      if (this.input.ai && this.state.time - this.lastAi >= B.aiInterval) {
        this.lastAi = this.state.time;
        this.ai();
      }
      this.snapshot();
      if (this.state.time >= this.halfEnd + Math.min(this.additional, B.maxStoppage) && !this.ballFlight && !this.goalRestart && !this.pendingShot) {
        if (this.state.half === 1) {
          this.event("half-time", void 0, void 0, void 0, true);
          this.state.phase = "half-time";
          this.state.half = 2;
          this.halfEnd = this.state.time + B.halfSeconds;
          this.additional = 0;
          for (const p of this.state.players) {
            p.stamina = clamp(p.stamina + B.halfTimeRecovery * (p.player.attributes.stamina + p.player.hidden.professionalism) / (2 * N), 0, N);
            p.position = fromAttacking(this.shapeAnchor(p), p.side, 2);
            p.velocity = { x: 0, y: 0 };
          }
          this.kickoff("away");
        } else {
          this.state.phase = "full-time";
          this.event("full-time");
          this.result.durationSeconds = this.state.time;
          const total = this.possessionTicks.home + this.possessionTicks.away;
          this.result.stats.home.possession = total ? B.legacyLiterals.tick.value01 * this.possessionTicks.home / total : B.legacyLiterals.tick.value02;
          this.result.stats.away.possession = B.legacyLiterals.tick.value03 - this.result.stats.home.possession;
          finalize(this.result);
        }
      }
    }
    /** Current possession and accuracy without waiting for full time. */
    liveStats() {
      const h = this.result.stats.home, a = this.result.stats.away, total = this.possessionTicks.home + this.possessionTicks.away;
      const hp = total ? N * this.possessionTicks.home / total : N / 2;
      return { home: { ...h, possession: hp, passAccuracy: h.passes ? N * h.passesCompleted / h.passes : 0 }, away: { ...a, possession: N - hp, passAccuracy: a.passes ? N * a.passesCompleted / a.passes : 0 } };
    }
    /** Rating estimates use the same non-mutating calculation as full-time ratings. */
    livePlayers() {
      return Object.fromEntries(Object.entries(this.result.players).map(([id, p]) => [id, { ...p, rating: playerRating(p) }]));
    }
    runUntil(seconds) {
      if (!Number.isFinite(seconds) || seconds < this.state.time) throw new Error("Time must be finite and not earlier than the current time");
      while (this.state.time < seconds && this.state.phase !== "full-time") this.tick();
      return this.state;
    }
    runUntilNextKeyEvent() {
      const start = this.keyCounter;
      while (this.keyCounter === start && this.state.phase !== "full-time") this.tick();
      return this.state;
    }
    finish() {
      while (this.state.phase !== "full-time") this.tick();
      if (this.result.snapshots && this.result.snapshots.frames.length !== this.result.snapshots.frames.buffer.byteLength / Float32Array.BYTES_PER_ELEMENT) this.result.snapshots.frames = this.result.snapshots.frames.slice();
      return this.result;
    }
    applyTactics(side, tactics) {
      this.requireSide(side);
      this.state.tactics[side] = structuredClone(tactics);
      for (const p of this.state.players) {
        const role = tactics.playerRoles[p.player.id];
        if (p.side === side && role) {
          p.slot = role.position;
          p.role = role.role;
          p.duty = role.duty;
        }
      }
    }
    makeSubstitution(side, outId, inId) {
      this.requireSide(side);
      if (this.state.phase === "full-time") throw new Error("Match is over");
      if (this.state.subsRemaining[side] <= 0) throw new Error("No substitutions remaining");
      const index = this.state.players.findIndex((p) => p.side === side && p.player.id === outId && p.active && !p.red), benchIndex = this.benches[side].findIndex((p) => p.id === inId);
      if (index < 0 || benchIndex < 0) throw new Error("Invalid substitution: player must be active and replacement on bench");
      const out = this.state.players[index], incoming = this.benches[side].splice(benchIndex, 1)[0];
      const replacement = { ...out, player: incoming, stamina: incoming.condition, morale: incoming.morale, yellows: 0, red: false, injured: false, active: true, velocity: { x: 0, y: 0 } };
      const roles = this.state.tactics[side].playerRoles, assignment = roles[outId];
      delete roles[outId];
      roles[inId] = assignment ? { ...assignment, playerId: inId } : { playerId: inId, position: out.slot, role: out.role, duty: out.duty };
      this.state.players[index] = replacement;
      if (this.result.snapshots) {
        const track = this.result.snapshots;
        const header = { startFrame: track.frameCount, playerIds: this.state.players.map((p) => p.player.id) };
        if (track.identityHeaders[track.identityHeaders.length - 1]?.startFrame === header.startFrame) track.identityHeaders[track.identityHeaders.length - 1] = header;
        else track.identityHeaders.push(header);
      }
      this.state.subsRemaining[side]--;
      this.additional += B.substitutionDelay;
      if (this.state.ball.ownerId === outId) this.state.ball.ownerId = inId;
      if (this.ballFlight?.targetId === outId) this.ballFlight.targetId = inId;
      if (this.pendingShot?.recipientId === outId) this.pendingShot.recipientId = inId;
      this.event("substitution", side, out, "replaced", true, { incomingId: inId });
    }
    changeRole(playerId, role) {
      const p = this.state.players.find((x) => x.player.id === playerId && x.active);
      if (!p) throw new Error("Player not active");
      p.role = role;
      const roles = this.state.tactics[p.side].playerRoles;
      roles[playerId] = { playerId, position: p.slot, role, duty: p.duty };
    }
    teamTalk(side, type) {
      this.requireSide(side);
      const effect = type === "demand" ? -B.talkEffect : B.talkEffect;
      for (const p of this.active(side)) p.morale = clamp(p.morale + effect, 0, N);
      this.event("team-talk", side, void 0, type, false, { moraleEffect: effect });
      return effect;
    }
    requireSide(side) {
      if (side !== "home" && side !== "away") throw new Error("Invalid side");
    }
    ai() {
      for (const side of ["home", "away"]) {
        if (this.input.aiSides && !this.input.aiSides.includes(side)) continue;
        const team = this.active(side), tired = team.filter((p) => p.slot !== "GK").sort((a, b) => a.stamina - b.stamina)[0], bench = this.benches[side];
        if (tired && tired.stamina < B.substitutionEnergy && bench.length && this.state.subsRemaining[side]) this.makeSubstitution(side, tired.player.id, bench[0].id);
        const lead = side === "home" ? this.state.homeScore - this.state.awayScore : this.state.awayScore - this.state.homeScore;
        const minute = this.state.time / B.legacyLiterals.ai.value01;
        if (lead < 0 && minute > B.chaseMinute || lead > 0 && minute > B.protectMinute) {
          const t = structuredClone(this.state.tactics[side]);
          t.mentality = lead < 0 ? "attacking" : "defensive";
          this.applyTactics(side, t);
        }
      }
    }
  };

  // src/game/engineWorker.ts
  var scope = globalThis;
  var engine;
  var offset = 0;
  function view() {
    if (!engine) throw Error("No match started");
    const result = engine.result, events = result.events.slice(offset);
    offset = result.events.length;
    return { state: engine.state, stats: engine.liveStats(), players: engine.livePlayers(), events, result: engine.state.phase === "full-time" ? engine.finish() : void 0 };
  }
  scope.onmessage = ({ data: m }) => {
    try {
      let payload;
      if (m.type === "ping") {
        scope.postMessage({ id: m.id, ok: true, payload: "pong" });
        return;
      }
      if (m.type === "batch-fast") {
        const list = m.inputs ?? [], results = [];
        for (let i = 0; i < list.length; i++) {
          const r = simulateFast(list[i].input);
          results.push({ leagueId: list[i].leagueId, fixtureId: list[i].fixtureId, homeScore: r.homeScore, awayScore: r.awayScore });
          if ((i + 1) % BALANCE.worldCompetitions.fastBatchProgressEvery === 0 || i + 1 === list.length) scope.postMessage({ id: m.id, progress: { done: i + 1, total: list.length } });
        }
        payload = results;
      } else if (m.type === "batch") {
        const list = m.inputs ?? [], results = [];
        for (let i = 0; i < list.length; i++) {
          results.push({ fixtureId: list[i].fixtureId, result: new MatchEngine(list[i].input).finish() });
          scope.postMessage({ id: m.id, progress: { done: i + 1, total: list.length } });
        }
        payload = results;
      } else if (m.type === "start") {
        engine = new MatchEngine(m.input);
        offset = 0;
        payload = view();
      } else {
        if (!engine) throw Error("No match started");
        if (m.type === "next") engine.runUntilNextKeyEvent();
        else if (m.type === "run") engine.runUntil(m.until);
        else if (m.type === "finish") engine.finish();
        else if (m.type === "tactics") engine.applyTactics(m.side, m.tactics);
        else if (m.type === "sub") engine.makeSubstitution(m.side, m.out, m.incoming);
        else if (m.type === "role") engine.changeRole(m.playerId, m.role);
        else if (m.type === "talk") engine.teamTalk(m.side, m.talk);
        else throw Error("Unknown command");
        payload = view();
      }
      scope.postMessage({ id: m.id, ok: true, payload });
    } catch (e) {
      scope.postMessage({ id: m.id, ok: false, error: { message: e instanceof Error ? e.message : String(e), stack: e instanceof Error ? e.stack : void 0 } });
    }
  };
})();
