"use strict";
(() => {
  // src/data/types.ts
  var ATTRIBUTE_GROUPS = {
    technical: [
      "finishing",
      "dribbling",
      "passing",
      "firstTouch",
      "technique",
      "crossing",
      "longShots",
      "tackling",
      "marking",
      "heading",
      "positioning",
      "vision",
      "creativity",
      "flair",
      "offTheBall",
      "corners",
      "freeKicks",
      "penaltyTaking"
    ],
    mental: [
      "decisions",
      "composure",
      "concentration",
      "anticipation",
      "bravery",
      "determination",
      "leadership",
      "teamwork",
      "workRate",
      "aggression"
    ],
    physical: ["pace", "stamina", "strength", "jumpingReach", "balance", "agility"],
    goalkeeping: [
      "gkReflexes",
      "handling",
      "aerialAbility",
      "commandOfArea",
      "communication",
      "oneOnOnes",
      "gkPositioning"
    ]
  };
  var ALL_ATTRIBUTES = [
    ...ATTRIBUTE_GROUPS.technical,
    ...ATTRIBUTE_GROUPS.mental,
    ...ATTRIBUTE_GROUPS.physical,
    ...ATTRIBUTE_GROUPS.goalkeeping
  ];
  var ALL_POSITIONS = [
    "GK",
    "LB",
    "CB",
    "RB",
    "LWB",
    "RWB",
    "CDM",
    "CM",
    "CAM",
    "LM",
    "RM",
    "LW",
    "RW",
    "ST"
  ];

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
  var STAFF_ROLES = ["assistant-manager", "first-team-coach", "fitness-coach", "physio", "head-of-youth", "analyst", "chief-scout", "scout", "doctor", "youth-coach", "goalkeeping-coach", "director-of-football"];

  // src/data/names.ts
  var FIRST_NAMES = ["Aren", "Bren", "Corin", "Darin", "Elian", "Ferran", "Galen", "Halen", "Ivor", "Jorin", "Kelan", "Lorin", "Maren", "Nolan", "Orin", "Perrin", "Quin", "Rylan", "Soren", "Tavin", "Ulric", "Varen", "Wylan", "Xavian", "Yoren", "Zevan"];
  var LAST_NAMES = ["Alder", "Bramwell", "Corvale", "Dunmere", "Ellery", "Fenwick", "Graysen", "Harrow", "Iverson", "Kestrel", "Larkspur", "Merrick", "Norwood", "Oakley", "Pryden", "Quillan", "Rookwood", "Starling", "Thorne", "Umber", "Vale", "Westmere", "Yarrow", "Zephyr"];
  var CLUB_NAMES = ["Alderhaven FC", "Brackenford United", "Cinderport Athletic", "Dunvale City", "Eastmere Rovers", "Fairhaven FC", "Glenwick Town", "Highford Albion", "Ironbridge United", "Juniper Athletic", "Kingsmere FC", "Larkhaven City", "Moonridge Rovers", "Northvale United", "Oakenshire FC", "Pineford Athletic", "Queensbridge City", "Redhaven Town", "Stonewick Albion", "Westhaven Rovers"];

  // src/simulation/overall.ts
  function calculateOverall(attributes, position) {
    const entries = Object.entries(BALANCE.positionWeights[position]);
    const sum = entries.reduce((n, [key, weight]) => n + attributes[key] * weight, 0);
    return sum / entries.reduce((n, [, weight]) => n + weight, 0);
  }

  // src/data/worldGenerator.ts
  function generateWorld(seed2 = BALANCE.world.seed) {
    const c = BALANCE.world;
    let state2 = seed2 >>> 0;
    const random = () => {
      state2 = Math.imul(state2, 1664525) + 1013904223 >>> 0;
      return state2 / 4294967296;
    };
    const between = (min, max) => min + random() * (max - min);
    const integer = (min, max) => Math.floor(between(min, max + 1));
    const clamp4 = (v) => Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, v));
    const pick = (items) => items[integer(0, items.length - 1)];
    const name = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    const date = (yearOffset) => `${Number(c.startDate.slice(0, 4)) + yearOffset}${c.startDate.slice(4)}`;
    const clubs = {}, players = {}, staff = {};
    const leagueIds = [], freeAgentStaff = [];
    const roles = { GK: "GK", LB: "FB", CB: "CB", RB: "FB", LWB: "WB", RWB: "WB", CDM: "DM", CM: "B2B", CAM: "AP", LM: "WM", RM: "WM", LW: "WG", RW: "WG", ST: "CF" };
    const special = { "assistant-manager": "general", "first-team-coach": "technical", "fitness-coach": "fitness", physio: "medical", "head-of-youth": "youth", analyst: "analysis", "chief-scout": "scouting", scout: "scouting", doctor: "medical", "youth-coach": "youth", "goalkeeping-coach": "goalkeeping", "director-of-football": "general" };
    const relevant = { "assistant-manager": ["manManagement", "tacticalKnowledge"], "first-team-coach": ["coachingAbility", "technicalKnowledge"], "fitness-coach": ["coachingAbility", "fitnessKnowledge"], physio: ["physiotherapyKnowledge"], "head-of-youth": ["youthKnowledge", "judgingAbility"], analyst: ["analysisKnowledge"], "chief-scout": ["scoutingKnowledge", "judgingAbility"], scout: ["scoutingKnowledge", "judgingAbility"], doctor: ["medicalKnowledge"], "youth-coach": ["coachingAbility", "youthKnowledge"], "goalkeeping-coach": ["coachingAbility", "goalkeepingKnowledge"], "director-of-football": ["judgingAbility", "manManagement"] };
    const ratingKeys = ["coachingAbility", "motivation", "tacticalKnowledge", "judgingAbility", "manManagement", "attackingKnowledge", "defendingKnowledge", "technicalKnowledge", "fitnessKnowledge", "goalkeepingKnowledge", "youthKnowledge", "analysisKnowledge", "scoutingKnowledge", "physiotherapyKnowledge", "medicalKnowledge", "reputation"];
    let staffCount = 0;
    function createStaff(role, clubId, ability) {
      const id = `staff-${++staffCount}`;
      const ratings = {};
      for (const key of ratingKeys) ratings[key] = clamp4(between(ability - c.staffVariation, ability + c.staffVariation) + (relevant[role].includes(key) ? c.staffRoleBonus : 0));
      const age = integer(c.minStaffAge, c.maxStaffAge);
      const member = { id, name: name(), role, specialty: special[role], age, nationality: "Northland", ratings, personality: "Professional", contract: { startDate: c.startDate, endDate: date(c.contractYears), wage: ability / c.staffSalaryDivisor }, experience: Math.max(0, age - c.staffExperienceOffset), formerPlayer: random() < 0.5, clubId };
      if (role === "scout" || role === "chief-scout") member.preferredRegion = c.scoutRegion;
      staff[id] = member;
      return id;
    }
    for (let i = 0; i < c.leagueSize; i++) {
      const id = `club-${i + 1}`, tier = Math.floor(i / (c.leagueSize / c.tierAbility.length)), ability = c.tierAbility[tier];
      leagueIds.push(id);
      const squad = [], clubStaff = [];
      for (let j = 0; j < c.squadSize; j++) {
        const position = c.squadPositions[j], pid = `player-${i * c.squadSize + j + 1}`, age = integer(c.minAge, c.maxAge);
        const attrs = {};
        const weights = BALANCE.positionWeights[position];
        for (const key of ALL_ATTRIBUTES) {
          const isGk = key.startsWith("gk") || ["handling", "aerialAbility", "commandOfArea", "communication", "oneOnOnes"].includes(key);
          const penalty = position === "GK" ? isGk ? 0 : c.goalkeeperOutfieldPenalty : isGk ? c.nonGoalkeeperGkPenalty : 0;
          attrs[key] = clamp4(between(ability - c.variation, ability + c.variation) + (weights[key] ? c.keyAttributeBonus : 0) - penalty);
        }
        const overall = calculateOverall(attrs, position);
        const hidden = () => between(BALANCE.attributes.min, BALANCE.attributes.max);
        const player2 = { id: pid, name: name(), age, dateOfBirth: `${Number(c.startDate.slice(0, 4)) - age}${c.startDate.slice(4)}`, nationality: "Northland", primaryPosition: position, positions: [{ position, familiarity: c.defaultFamiliarity }], role: roles[position], attributes: attrs, hidden: { consistency: hidden(), injuryProneness: hidden(), bigMatchTemperament: hidden(), professionalism: hidden(), ambition: hidden(), loyalty: hidden() }, currentAbility: overall, potentialAbility: clamp4(overall + between(c.potentialGrowthMin, c.potentialGrowthMax)), condition: c.initialCondition, sharpness: c.initialSharpness, morale: c.initialMorale, form: 0, happiness: c.initialHappiness, injury: null, contract: { startDate: c.startDate, endDate: date(c.contractYears), wage: overall / c.salaryDivisor, transferStatus: "not-for-sale", transferValue: overall * c.valueMultiplier }, personality: "Professional", squadStatus: "rotation", stats: { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0, averageRating: 0 }, clubId: id };
        players[pid] = player2;
        squad.push(pid);
      }
      for (const role of STAFF_ROLES) clubStaff.push(createStaff(role, id, ability + c.staffBaseOffset));
      const budget = ability * c.transferBudgetMultiplier, wage = ability * c.wageBudgetMultiplier;
      const facility = () => clamp4(ability + c.facilityOffset + between(-c.variation, c.variation));
      const club = { id, name: CLUB_NAMES[i], shortName: CLUB_NAMES[i].split(" ")[0], colors: { primary: ["#244c88", "#a42f3b", "#26755d", "#6b4386"][i % 4], secondary: "#ffffff" }, squad, staff: clubStaff, stadium: { name: `${CLUB_NAMES[i].split(" ")[0]} Park`, capacity: Math.round(c.stadiumBase + ability * c.stadiumAbilityMultiplier), condition: c.stadiumCondition }, facilities: { training: facility(), youth: facility(), youthRecruitment: facility(), medical: facility(), dataAnalysis: facility(), scouting: facility() }, finances: { balance: ability * c.balanceMultiplier, transferBudget: budget, wageBudget: wage, income: [{ name: "Sponsorship", amount: ability * c.sponsorshipMultiplier, frequency: "seasonal" }], sponsorshipValue: ability * c.sponsorshipMultiplier, ticketPrice: c.ticketPrice, debt: 0 }, reputation: clamp4(ability + c.reputationOffset), fanBase: Math.round(ability * c.fanBaseMultiplier), fanMood: c.initialMorale, board: { confidence: c.boardConfidence, objectives: [], transferBudget: budget, wageBudget: wage, patience: c.boardPatience, jobSecurity: "safe", contractEndDate: date(c.contractYears) }, tactics: { formation: "4-3-3", mentality: "balanced", style: "balanced", pressingIntensity: c.initialTacticalValue, defensiveLine: c.initialTacticalValue, width: c.initialTacticalValue, tempo: c.initialTacticalValue, playerRoles: {}, setPieces: { attackingCorners: "Default", defendingCorners: "Default", attackingFreeKicks: "Default", defendingFreeKicks: "Default" } }, tier };
      clubs[id] = club;
    }
    for (const role of STAFF_ROLES) for (let i = 0; i < c.freeStaffPerRole; i++) freeAgentStaff.push(createStaff(role, null, pick(c.tierAbility)));
    const fixtures = [], rotation = [...leagueIds], rounds = leagueIds.length - 1;
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < rotation.length / 2; i++) {
        let home = rotation[i], away = rotation[rotation.length - 1 - i];
        if ((r + i) % 2) [home, away] = [away, home];
        for (let leg = 0; leg < 2; leg++) {
          const round = r + 1 + leg * rounds, d = /* @__PURE__ */ new Date(`${c.startDate}T00:00:00Z`);
          d.setUTCDate(d.getUTCDate() + (round - 1) * c.seasonRoundDays + (leg ? c.midSeasonBreakDays : 0));
          fixtures.push({ id: `fixture-${round}-${i + 1}`, homeClubId: leg ? away : home, awayClubId: leg ? home : away, date: d.toISOString().slice(0, 10), competition: "league", round, played: false });
        }
      }
      rotation.splice(1, 0, rotation.pop());
    }
    fixtures.sort((a, b) => a.round - b.round || a.id.localeCompare(b.id));
    return { seed: seed2, generatedAt: c.startDate, league: { id: "league-1", name: "Northland Premier League", country: "Northland", clubs: leagueIds, level: 1, promotionSlots: 0, relegationSlots: 3 }, season: { id: "season-1", year: c.season, leagueId: "league-1", fixtures, currentRound: 1 }, clubs, players, staff, freeAgentStaff, vacancies: [], staffOffers: [], jobOffers: [], knowledge: {}, shortlists: [], transferTargets: [], oppositionReports: [], scoutAssignments: [] };
  }

  // src/game/databaseImport.ts
  function validateDatabase(data) {
    const errors = [];
    const d = data;
    if (!d || typeof d !== "object") return ["Database must be a JSON object."];
    if (d.version !== 1) errors.push("version must be 1.");
    if (typeof d.name !== "string" || !d.name.trim()) errors.push("name is required.");
    if (!d.league || typeof d.league.name !== "string" || !d.league.name.trim() || typeof d.league.country !== "string" || !d.league.country.trim()) errors.push("league.name and league.country are required.");
    if (d.ratingScale !== 20 && d.ratingScale !== 100) errors.push("ratingScale must be 20 or 100.");
    const max = d.ratingScale === 20 ? 20 : 100;
    if (!Array.isArray(d.clubs) || d.clubs.length < 2 || d.clubs.length > 20 || d.clubs.length % 2 !== 0) {
      errors.push("clubs must contain an even number between 2 and 20.");
    }
    const names = /* @__PURE__ */ new Set();
    (Array.isArray(d.clubs) ? d.clubs : []).forEach((c, i) => {
      const at = `clubs[${i}]`;
      if (!c || typeof c !== "object") {
        errors.push(`${at} must be an object.`);
        return;
      }
      if (typeof c.name !== "string" || !c.name.trim()) errors.push(`${at}.name is required.`);
      else {
        if (names.has(c.name.toLowerCase())) errors.push(`${at}.name is duplicated.`);
        names.add(c.name.toLowerCase());
      }
      if (typeof c.stadium !== "string" || !c.stadium.trim()) errors.push(`${at}.stadium is required.`);
      if (!Number.isInteger(c.capacity) || c.capacity < 100) errors.push(`${at}.capacity must be an integer of at least 100.`);
      if (!Number.isFinite(c.reputation) || c.reputation < 1 || c.reputation > max) errors.push(`${at}.reputation must be 1\u2013${max}.`);
      if (!Number.isFinite(c.budget) || c.budget < 0) errors.push(`${at}.budget must be a non-negative number (thousands).`);
      if (!Array.isArray(c.players) || c.players.length < 11) {
        errors.push(`${at}.players needs at least 11 players.`);
      } else {
        if (!c.players.some((p) => p && p.position === "GK")) errors.push(`${at}.players needs a goalkeeper.`);
        c.players.forEach((p, j) => {
          const x = `${at}.players[${j}]`;
          if (!p || typeof p !== "object") {
            errors.push(`${x} must be an object.`);
            return;
          }
          if (typeof p.name !== "string" || !p.name.trim()) errors.push(`${x}.name is required.`);
          if (!Number.isInteger(p.age) || p.age < 16 || p.age > 55) errors.push(`${x}.age must be 16\u201355.`);
          if (!ALL_POSITIONS.includes(p.position)) errors.push(`${x}.position is invalid.`);
          if (!Number.isFinite(p.rating) || p.rating < 1 || p.rating > max) errors.push(`${x}.rating must be 1\u2013${max}.`);
          if (p.attributes) {
            if (typeof p.attributes !== "object" || Array.isArray(p.attributes)) errors.push(`${x}.attributes must be an object.`);
            else for (const [key, value] of Object.entries(p.attributes)) if (typeof value !== "number" || !Number.isFinite(value) || value < 1 || value > max) errors.push(`${x}.attributes.${key} invalid attribute or rating.`);
          }
        });
      }
      if (!Array.isArray(c.staff) || !c.staff.length) errors.push(`${at}.staff needs at least one staff member.`);
      else c.staff.forEach((x, j) => {
        if (!x || typeof x.name !== "string" || !x.name.trim() || !Number.isFinite(x.rating) || x.rating < 1 || x.rating > max) errors.push(`${at}.staff[${j}] requires name and rating (1\u2013${max}).`);
      });
    });
    return errors;
  }
  function convertRating(value, scale) {
    return scale === 20 ? 1 + (value - 1) * 99 / 19 : value;
  }
  function importedWorld(data, seed2 = 42, prevalidated = false) {
    const errors = prevalidated ? [] : validateDatabase(data);
    if (errors.length) throw Error(errors.join("\n"));
    const template = generateWorld(seed2), baseClubs = Object.values(template.clubs), basePlayers = Object.values(template.players), baseStaff = Object.values(template.staff);
    const clubs = {}, players = {}, staff = {};
    const ids = [];
    data.clubs.forEach((source, i) => {
      const id = `import-club-${i + 1}`, c = structuredClone(baseClubs[i % baseClubs.length]);
      c.id = id;
      c.name = source.name;
      c.shortName = source.name.slice(0, 18);
      c.stadium.name = source.stadium;
      c.stadium.capacity = source.capacity;
      c.reputation = convertRating(source.reputation, data.ratingScale);
      c.finances.transferBudget = source.budget;
      c.board.transferBudget = source.budget;
      c.squad = [];
      c.staff = [];
      ids.push(id);
      source.players.forEach((p, j) => {
        const prototype = basePlayers.find((x) => x.primaryPosition === p.position) ?? basePlayers.find((x) => x.primaryPosition === "CM");
        const item = structuredClone(prototype);
        item.primaryPosition = p.position;
        item.positions = [{ position: p.position, familiarity: 100 }];
        if (p.position === "LWB" || p.position === "RWB") item.role = "WB";
        item.id = `import-player-${i + 1}-${j + 1}`;
        item.clubId = id;
        item.name = p.name;
        item.age = p.age;
        item.dateOfBirth = `${2026 - p.age}-08-01`;
        const rating = convertRating(p.rating, data.ratingScale);
        for (const key of ALL_ATTRIBUTES) item.attributes[key] = p.attributes?.[key] !== void 0 ? convertRating(p.attributes[key], data.ratingScale) : rating;
        item.currentAbility = calculateOverall(item.attributes, item.primaryPosition);
        item.potentialAbility = item.currentAbility;
        players[item.id] = item;
        c.squad.push(item.id);
      });
      source.staff.forEach((x, j) => {
        const member = structuredClone(baseStaff[j % baseStaff.length]);
        member.id = `import-staff-${i + 1}-${j + 1}`;
        member.clubId = id;
        member.name = x.name;
        const r = convertRating(x.rating, data.ratingScale);
        for (const key of Object.keys(member.ratings)) member.ratings[key] = r;
        staff[member.id] = member;
        c.staff.push(member.id);
      });
      clubs[id] = c;
    });
    const fixtures = [], rotation = [...ids], rounds = ids.length - 1;
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < ids.length / 2; i++) {
        let home = rotation[i], away = rotation[rotation.length - 1 - i];
        if ((r + i) % 2) [home, away] = [away, home];
        for (let leg = 0; leg < 2; leg++) {
          const round = r + 1 + leg * rounds, d = /* @__PURE__ */ new Date("2026-08-01T00:00:00Z");
          d.setUTCDate(d.getUTCDate() + 7 * (round - 1));
          fixtures.push({ id: `fixture-${round}-${i + 1}`, homeClubId: leg ? away : home, awayClubId: leg ? home : away, date: d.toISOString().slice(0, 10), competition: "league", round, played: false });
        }
      }
      rotation.splice(1, 0, rotation.pop());
    }
    fixtures.sort((a, b) => a.round - b.round || a.id.localeCompare(b.id));
    return { ...template, clubs, players, staff, freeAgentStaff: [], league: { ...template.league, name: data.league.name, country: data.league.country, clubs: ids, relegationSlots: 0 }, season: { ...template.season, fixtures } };
  }

  // src/simulation/world/competition.ts
  function roundRobin(clubIds, legs) {
    if (new Set(clubIds).size !== clubIds.length || clubIds.length < 2 || !Number.isInteger(legs) || legs < 1) throw Error("Invalid clubs or number of legs");
    const rotation = [...clubIds];
    if (rotation.length % 2) rotation.push(null);
    const rounds = rotation.length - 1, perLeg = [];
    for (let round = 0; round < rounds; round++) {
      for (let i = 0; i < rotation.length / 2; i++) {
        let home = rotation[i], away = rotation[rotation.length - 1 - i];
        if (home === null || away === null) continue;
        if ((round + i) % 2) [home, away] = [away, home];
        perLeg.push({ round: round + 1, homeClubId: home, awayClubId: away });
      }
      rotation.splice(1, 0, rotation.pop());
    }
    return Array.from({ length: legs }, (_, leg) => perLeg.map((f) => ({ round: f.round + leg * rounds, homeClubId: leg % 2 ? f.awayClubId : f.homeClubId, awayClubId: leg % 2 ? f.homeClubId : f.awayClubId }))).flat();
  }
  function standings(clubIds, fixtures, rules) {
    if (new Set(clubIds).size !== clubIds.length) throw Error("Duplicate club ID");
    const rows = new Map(clubIds.map((clubId) => [clubId, { clubId, points: 0, goalsFor: 0, goalsAgainst: 0, wins: 0 }]));
    for (const f of fixtures) {
      const home = rows.get(f.homeClubId), away = rows.get(f.awayClubId);
      if (!home || !away || home === away || !Number.isInteger(f.homeScore) || !Number.isInteger(f.awayScore) || f.homeScore < 0 || f.awayScore < 0) throw Error("Invalid fixture");
      home.goalsFor += f.homeScore;
      home.goalsAgainst += f.awayScore;
      away.goalsFor += f.awayScore;
      away.goalsAgainst += f.homeScore;
      if (f.homeScore === f.awayScore) {
        home.points += rules.draw;
        away.points += rules.draw;
      } else if (f.homeScore > f.awayScore) {
        home.points += rules.win;
        away.points += rules.loss;
        home.wins++;
      } else {
        away.points += rules.win;
        home.points += rules.loss;
        away.wins++;
      }
    }
    return [...rows.values()].sort((a, b) => b.points - a.points || b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) || b.goalsFor - a.goalsFor || b.wins - a.wins || (a.clubId < b.clubId ? -1 : a.clubId > b.clubId ? 1 : 0));
  }
  function tierMovement(upper, lower, rules, playoffWinners) {
    const { directPlaces, playoffPlaces } = rules;
    if (!Number.isInteger(directPlaces) || !Number.isInteger(playoffPlaces) || directPlaces < 0 || playoffPlaces < 0 || directPlaces + playoffPlaces > Math.min(upper.length, lower.length)) throw Error("Invalid movement rules");
    if ((/* @__PURE__ */ new Set([...upper, ...lower])).size !== upper.length + lower.length) throw Error("Club appears in multiple positions");
    if (playoffWinners.length !== playoffPlaces || new Set(playoffWinners).size !== playoffWinners.length || playoffWinners.some((id) => !lower.slice(directPlaces).includes(id))) throw Error("Invalid playoff winners");
    return { promoted: [...lower.slice(0, directPlaces), ...playoffWinners], relegated: upper.slice(upper.length - directPlaces - playoffPlaces) };
  }

  // src/game/databaseV2.ts
  function inspectWorldDatabase(input) {
    const report2 = { issues: [], warnings: [], ignoredKeys: [], estimatedFields: [], counts: { leagues: 0, clubs: 0, players: 0, nationalTeams: 0, nationalOnlyPlayers: 0 } }, err = report2.issues, ignored = /* @__PURE__ */ new Set(), ids = /* @__PURE__ */ new Map(), playerIds = /* @__PURE__ */ new Set();
    const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
    const required = (v, path) => {
      if (typeof v !== "string" || !v.trim()) err.push(`${path} is required.`);
    };
    const unique2 = (v, path) => {
      required(v, path);
      if (typeof v === "string" && v.trim()) {
        if (ids.has(v)) err.push(`${path} duplicates ${ids.get(v)}.`);
        else ids.set(v, path);
      }
    };
    const rating = (v, path) => {
      if (typeof v !== "number" || !Number.isFinite(v) || v < 1 || v > 100) err.push(`${path} must be 1\u2013100.`);
    };
    const estimated = (v, path) => {
      if (v === void 0) return;
      if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) err.push(`${path}.estimated must be a list of strings.`);
      else for (const x of v) report2.estimatedFields.push(`${path}: ${x}`);
    };
    const player2 = (p, path) => {
      if (!obj(p)) {
        err.push(`${path} must be an object.`);
        return;
      }
      unique2(p.id, `${path}.id`);
      if (typeof p.id === "string") playerIds.add(p.id);
      required(p.name, `${path}.name`);
      if (!Number.isInteger(p.age) || p.age < 16 || p.age > 55) err.push(`${path}.age must be 16\u201355.`);
      if (!ALL_POSITIONS.includes(p.position)) err.push(`${path}.position is invalid.`);
      rating(p.rating, `${path}.rating`);
      estimated(p.estimated, path);
      if (p.attributes !== void 0) {
        if (!obj(p.attributes)) err.push(`${path}.attributes must be an object.`);
        else for (const [key, value] of Object.entries(p.attributes)) {
          rating(value, `${path}.attributes.${key}`);
          if (!ALL_ATTRIBUTES.includes(key)) ignored.add(key);
        }
      }
    };
    if (!obj(input)) {
      err.push("Database must be a JSON object.");
      return report2;
    }
    if (input.version !== 2) err.push("version must be 2.");
    required(input.name, "name");
    if (input.ratingScale !== 100) err.push("ratingScale must be 100.");
    if (typeof input.asOf !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(input.asOf) || Number.isNaN(Date.parse(input.asOf))) err.push("asOf must be an ISO date (YYYY-MM-DD).");
    const leagues = Array.isArray(input.leagues) ? input.leagues : [];
    if (!Array.isArray(input.leagues) || !leagues.length) err.push("leagues must contain at least one league.");
    report2.counts.leagues = leagues.length;
    for (let i = 0; i < leagues.length; i++) {
      const l = leagues[i], path = `leagues[${i}]`;
      if (!obj(l)) {
        err.push(`${path} must be an object.`);
        continue;
      }
      unique2(l.id, `${path}.id`);
      required(l.name, `${path}.name`);
      required(l.country, `${path}.country`);
      if (!Number.isInteger(l.tier) || l.tier < 1) err.push(`${path}.tier must be a positive integer.`);
      for (const field2 of ["seasonStartMonth", "seasonEndMonth"]) if (!Number.isInteger(l[field2]) || l[field2] < 1 || l[field2] > 12) err.push(`${path}.${field2} must be 1\u201312.`);
      const clubs = Array.isArray(l.clubs) ? l.clubs : [];
      report2.counts.clubs += clubs.length;
      if (!Array.isArray(l.clubs) || clubs.length < 2 || clubs.length > 40 || clubs.length % 2) err.push(`${path}.clubs must contain an even number between 2 and 40.`);
      if (l.numberOfClubs !== clubs.length) err.push(`${path}.numberOfClubs must match clubs.length.`);
      for (let j = 0; j < clubs.length; j++) {
        const c = clubs[j], cp = `${path}.clubs[${j}]`;
        if (!obj(c)) {
          err.push(`${cp} must be an object.`);
          continue;
        }
        unique2(c.id, `${cp}.id`);
        required(c.name, `${cp}.name`);
        required(c.stadium, `${cp}.stadium`);
        if (!Number.isInteger(c.capacity) || c.capacity < 100) err.push(`${cp}.capacity must be an integer of at least 100.`);
        rating(c.reputation, `${cp}.reputation`);
        if (typeof c.budget !== "number" || !Number.isFinite(c.budget) || c.budget < 0) err.push(`${cp}.budget must be non-negative.`);
        estimated(c.estimated, cp);
        const ps = Array.isArray(c.players) ? c.players : [];
        report2.counts.players += ps.length;
        if (!Array.isArray(c.players) || ps.length < 11) err.push(`${cp}.players needs at least 11 players.`);
        if (!ps.some((p) => obj(p) && p.position === "GK")) err.push(`${cp}.players needs a goalkeeper.`);
        ps.forEach((p, k) => player2(p, `${cp}.players[${k}]`));
        if (!Array.isArray(c.staff) || !c.staff.length) err.push(`${cp}.staff needs at least one staff member.`);
        else c.staff.forEach((m, k) => {
          const sp = `${cp}.staff[${k}]`;
          if (!obj(m)) err.push(`${sp} must be an object.`);
          else {
            required(m.name, `${sp}.name`);
            rating(m.rating, `${sp}.rating`);
          }
        });
      }
    }
    const only = Array.isArray(input.nationalOnlyPlayers) ? input.nationalOnlyPlayers : [];
    if (input.nationalOnlyPlayers !== void 0 && !Array.isArray(input.nationalOnlyPlayers)) err.push("nationalOnlyPlayers must be an array.");
    report2.counts.nationalOnlyPlayers = only.length;
    report2.counts.players += only.length;
    only.forEach((p, i) => player2(p, `nationalOnlyPlayers[${i}]`));
    const teams = Array.isArray(input.nationalTeams) ? input.nationalTeams : [];
    if (input.nationalTeams !== void 0 && !Array.isArray(input.nationalTeams)) err.push("nationalTeams must be an array.");
    report2.counts.nationalTeams = teams.length;
    teams.forEach((t, i) => {
      const path = `nationalTeams[${i}]`;
      if (!obj(t)) {
        err.push(`${path} must be an object.`);
        return;
      }
      unique2(t.id, `${path}.id`);
      required(t.name, `${path}.name`);
      if (!Array.isArray(t.squad)) err.push(`${path}.squad must be an array.`);
      else {
        const seen = /* @__PURE__ */ new Set();
        t.squad.forEach((id, j) => {
          if (typeof id !== "string" || !playerIds.has(id)) err.push(`${path}.squad[${j}] references an unknown player.`);
          else if (seen.has(id)) err.push(`${path}.squad[${j}] duplicates a player.`);
          else seen.add(id);
        });
      }
      if (t.squadIncomplete !== void 0 && typeof t.squadIncomplete !== "boolean") err.push(`${path}.squadIncomplete must be boolean.`);
    });
    const leagueIds = new Set(leagues.filter(obj).map((l) => l.id));
    for (let i = 0; i < leagues.length; i++) {
      const l = leagues[i];
      if (!obj(l)) continue;
      for (const field2 of ["promotesToLeagueId", "relegatesToLeagueId"]) if (l[field2] != null && (typeof l[field2] !== "string" || !leagueIds.has(l[field2]) || l[field2] === l.id)) err.push(`leagues[${i}].${field2} must reference another league.`);
    }
    const validLeagues = leagues.filter(obj);
    for (const l of validLeagues) {
      if (l.promotesToLeagueId) {
        const up = validLeagues.find((x) => x.id === l.promotesToLeagueId);
        if (up && up.tier >= l.tier) err.push(`League ${l.id} promotesToLeagueId must point to a higher tier.`);
        if (up?.relegatesToLeagueId && up.relegatesToLeagueId !== l.id) err.push(`League ${l.id} has conflicting promotion/relegation links.`);
      }
      if (l.relegatesToLeagueId) {
        const down = validLeagues.find((x) => x.id === l.relegatesToLeagueId);
        if (down && down.tier <= l.tier) err.push(`League ${l.id} relegatesToLeagueId must point to a lower tier.`);
        if (down?.promotesToLeagueId && down.promotesToLeagueId !== l.id) err.push(`League ${l.id} has conflicting promotion/relegation links.`);
      }
    }
    report2.warnings.push("Every league uses double round-robin; specified formats, playoff rules, cups and continental places are retained as metadata only.");
    if (teams.length < 8) report2.warnings.push("The calendar tournament requires eight eligible imported national teams; it will be skipped if fewer are available.");
    if (validLeagues.some((l) => l.promotesToLeagueId || l.relegatesToLeagueId)) report2.warnings.push("Direct movement uses the configured default, capped for small leagues; imported playoff rules are not yet simulated.");
    report2.ignoredKeys = [...ignored].sort();
    if (report2.ignoredKeys.length) report2.warnings.push(`Unknown attributes will be ignored: ${report2.ignoredKeys.join(", ")}.`);
    return report2;
  }
  function buildImportedMultiWorld(data, seed2 = 42) {
    const report2 = inspectWorldDatabase(data);
    if (report2.issues.length) throw Error(report2.issues.join("\n"));
    const leagues = {}, leagueIds = [];
    for (const source of data.leagues) {
      const w = importedWorld({ version: 1, name: data.name, ratingScale: 100, league: { name: source.name, country: source.country }, clubs: source.clubs }, seed2, true);
      const clubs = {}, players = {}, staff = {};
      source.clubs.forEach((c, i) => {
        const old = w.clubs[`import-club-${i + 1}`], playerMap = /* @__PURE__ */ new Map();
        old.id = c.id;
        old.shortName = typeof c.shortName === "string" ? c.shortName : c.name.slice(0, 18);
        old.captainId = void 0;
        old.viceCaptainId = void 0;
        if (typeof c.primaryColour === "string") old.colors.primary = c.primaryColour;
        if (typeof c.secondaryColour === "string") old.colors.secondary = c.secondaryColour;
        c.players.forEach((p, j) => {
          const previous = `import-player-${i + 1}-${j + 1}`, item = w.players[previous];
          playerMap.set(previous, p.id);
          item.id = p.id;
          item.clubId = c.id;
          if (p.nationality) item.nationality = p.nationality;
          if (typeof p.dateOfBirth === "string") item.dateOfBirth = p.dateOfBirth;
          if (Array.isArray(p.altPositions)) {
            for (const position of p.altPositions) if (ALL_POSITIONS.includes(position) && !item.positions.some((x) => x.position === position)) item.positions.push({ position, familiarity: 100 });
          }
          players[p.id] = item;
        });
        old.squad = c.players.map((p) => p.id);
        old.tactics.playerRoles = Object.fromEntries(Object.entries(old.tactics.playerRoles).filter(([id]) => playerMap.has(id)).map(([id, r]) => [playerMap.get(id), { ...r, playerId: playerMap.get(id) }]));
        c.staff.forEach((m, j) => {
          const member = w.staff[`import-staff-${i + 1}-${j + 1}`];
          member.id = `staff:${source.id}:${c.id}:${j + 1}`;
          member.clubId = c.id;
          if (m.role && STAFF_ROLES.includes(m.role)) member.role = m.role;
          staff[member.id] = member;
        });
        old.staff = c.staff.map((_, j) => `staff:${source.id}:${c.id}:${j + 1}`);
        clubs[c.id] = old;
      });
      const year = Number(data.asOf.slice(0, 4)), start = new Date(Date.UTC(year, source.seasonStartMonth - 1, 1)), end = new Date(Date.UTC(year + (source.seasonEndMonth < source.seasonStartMonth ? 1 : 0), source.seasonEndMonth, 0));
      const rounds = 2 * (source.clubs.length - 1), days = (end.getTime() - start.getTime()) / 864e5;
      w.clubs = clubs;
      w.players = players;
      w.staff = staff;
      w.league = { ...w.league, id: source.id, name: source.name, country: source.country, level: source.tier, clubs: source.clubs.map((c) => c.id), promotionSlots: source.promotesToLeagueId ? BALANCE.worldCompetitions.directMovementPlaces : 0, relegationSlots: source.relegatesToLeagueId ? BALANCE.worldCompetitions.directMovementPlaces : 0 };
      w.generatedAt = start.toISOString().slice(0, 10);
      w.season = { id: `${source.id}:season-${year}`, year: `${year}/${String((year + 1) % 100).padStart(2, "0")}`, leagueId: source.id, currentRound: 1, fixtures: roundRobin(w.league.clubs, 2).map((f, i) => {
        const d = new Date(start);
        d.setUTCDate(d.getUTCDate() + Math.floor((f.round - 1) * days / Math.max(1, rounds - 1)));
        return { id: `${source.id}:fixture:${year}:${i + 1}`, homeClubId: f.homeClubId, awayClubId: f.awayClubId, date: d.toISOString().slice(0, 10), round: f.round, competition: "league", played: false };
      }) };
      leagues[source.id] = w;
      leagueIds.push(source.id);
    }
    const nationalOnlyPlayers = {}, prototype = Object.values(leagues[leagueIds[0]].players)[0];
    for (const p of data.nationalOnlyPlayers ?? []) {
      const item = structuredClone(prototype);
      item.id = p.id;
      item.name = p.name;
      item.age = p.age;
      item.clubId = null;
      item.primaryPosition = p.position;
      item.positions = [{ position: p.position, familiarity: 100 }];
      item.nationality = p.nationality ?? "";
      if (typeof p.dateOfBirth === "string") item.dateOfBirth = p.dateOfBirth;
      for (const key of ALL_ATTRIBUTES) item.attributes[key] = p.attributes?.[key] ?? p.rating;
      item.currentAbility = calculateOverall(item.attributes, item.primaryPosition);
      item.potentialAbility = item.currentAbility;
      nationalOnlyPlayers[p.id] = item;
    }
    return { version: 1, seed: seed2, leagueIds, leagues, imported: { database: structuredClone(data), nationalOnlyPlayers } };
  }
  function importedNationalCallUp(world, teamId) {
    const data = world.imported;
    if (!data) throw Error("Not an imported world");
    const team = (data.database.nationalTeams ?? []).find((t) => t.id === teamId);
    if (!team) throw Error("National team not found");
    const all = [...Object.values(world.leagues).flatMap((w) => Object.values(w.players)), ...Object.values(data.nationalOnlyPlayers)], byId = new Map(all.map((p) => [p.id, p]));
    const selected = team.squad.filter((id) => byId.has(id) && !byId.get(id).injury);
    if (team.squadIncomplete) {
      const sourcePlayers = [...data.database.leagues.flatMap((l) => l.clubs.flatMap((c) => c.players)), ...data.database.nationalOnlyPlayers ?? []], source = new Map(sourcePlayers.map((p) => [p.id, p]));
      const eligible = all.filter((p) => !p.injury && !selected.includes(p.id) && (p.nationality === team.name || source.get(p.id)?.secondNationality === team.name)).sort((a, b) => b.currentAbility - a.currentAbility || a.id.localeCompare(b.id));
      for (const p of eligible) {
        if (selected.length >= BALANCE.worldCompetitions.international.squadSize) break;
        selected.push(p.id);
      }
    }
    return selected;
  }

  // src/simulation/world/multiLeague.ts
  function namespaceFreshWorld(world, leagueId, country, level) {
    const prefix = (id) => `${leagueId}:${id}`;
    const clubs = {}, players = {}, staff = {};
    for (const p of Object.values(world.players)) {
      p.id = prefix(p.id);
      p.clubId = p.clubId ? prefix(p.clubId) : null;
      p.nationality = country;
      players[p.id] = p;
    }
    for (const m of Object.values(world.staff)) {
      m.id = prefix(m.id);
      m.clubId = m.clubId ? prefix(m.clubId) : null;
      m.nationality = country;
      staff[m.id] = m;
    }
    for (const c of Object.values(world.clubs)) {
      c.id = prefix(c.id);
      c.name = `${c.name} ${country} ${level}`;
      c.squad = c.squad.map(prefix);
      c.staff = c.staff.map(prefix);
      c.tactics.playerRoles = Object.fromEntries(Object.entries(c.tactics.playerRoles).map(([id, role]) => [prefix(id), { ...role, playerId: prefix(role.playerId) }]));
      clubs[c.id] = c;
    }
    world.clubs = clubs;
    world.players = players;
    world.staff = staff;
    world.freeAgentStaff = world.freeAgentStaff.map(prefix);
    world.league = { ...world.league, id: leagueId, name: `${country} ${level === 1 ? "Premier" : "Second"} League`, country, level, clubs: world.league.clubs.map(prefix), promotionSlots: level === 2 ? BALANCE.worldCompetitions.directMovementPlaces : 0, relegationSlots: level === 1 && BALANCE.worldCompetitions.secondTierCountries.includes(country) ? BALANCE.worldCompetitions.directMovementPlaces : 0 };
    world.season = { ...world.season, id: prefix(world.season.id), leagueId, fixtures: world.season.fixtures.map((f) => ({ ...f, id: prefix(f.id), homeClubId: prefix(f.homeClubId), awayClubId: prefix(f.awayClubId) })) };
    return world;
  }
  function generateMultiLeagueWorld(seed2) {
    const config = BALANCE.worldCompetitions, leagues = {}, leagueIds = [];
    for (const country of config.countries) {
      for (const level of config.secondTierCountries.includes(country) ? [1, 2] : [1]) {
        const id = `${country.toLowerCase()}-${level}`;
        let leagueSeed = seed2 >>> 0;
        for (const ch of id) leagueSeed = Math.imul(leagueSeed ^ ch.charCodeAt(0), 16777619) >>> 0;
        leagues[id] = namespaceFreshWorld(generateWorld(leagueSeed), id, country, level);
        leagueIds.push(id);
      }
    }
    return { version: 1, seed: seed2, leagueIds, leagues };
  }
  function rolloverDirectWorld(input) {
    const output = structuredClone(input), config = BALANCE.worldCompetitions;
    const ranks = {};
    for (const id of output.leagueIds) {
      const w = output.leagues[id];
      if (w.season.fixtures.some((f) => !f.played || f.homeScore === void 0 || f.awayScore === void 0)) throw Error(`League ${id} is not complete`);
      ranks[id] = standings(w.league.clubs, w.season.fixtures.map((f) => ({ homeClubId: f.homeClubId, awayClubId: f.awayClubId, homeScore: f.homeScore, awayScore: f.awayScore })), config.points).map((r) => r.clubId);
    }
    const transfer = (clubId, from, to) => {
      const club = from.clubs[clubId];
      if (!club || to.clubs[clubId]) throw Error("Invalid transfer between leagues");
      to.clubs[clubId] = club;
      delete from.clubs[clubId];
      for (const id of club.squad) if (!from.players[id] || to.players[id]) throw Error("Invalid squad reference");
      for (const id of club.staff) if (!from.staff[id] || to.staff[id]) throw Error("Invalid staff reference");
      for (const player2 of Object.values(from.players).filter((p) => p.clubId === clubId)) {
        if (to.players[player2.id]) throw Error("Duplicate player");
        to.players[player2.id] = player2;
        delete from.players[player2.id];
      }
      for (const member of Object.values(from.staff).filter((m) => m.clubId === clubId)) {
        if (to.staff[member.id]) throw Error("Duplicate staff");
        to.staff[member.id] = member;
        delete from.staff[member.id];
      }
    };
    const pairs = output.imported ? output.imported.database.leagues.flatMap((l) => [...l.promotesToLeagueId ? [{ first: l.promotesToLeagueId, second: l.id }] : [], ...l.relegatesToLeagueId ? [{ first: l.id, second: l.relegatesToLeagueId }] : []]).filter((p, i, list) => list.findIndex((q) => q.first === p.first && q.second === p.second) === i) : config.secondTierCountries.map((country) => ({ first: `${country.toLowerCase()}-1`, second: `${country.toLowerCase()}-2` }));
    const alreadyMoved = /* @__PURE__ */ new Set();
    for (const { first, second } of pairs) {
      const upper = output.leagues[first], lower = output.leagues[second];
      const upperEligible = ranks[first].filter((id) => !alreadyMoved.has(id)), lowerEligible = ranks[second].filter((id) => !alreadyMoved.has(id));
      const places = output.imported ? Math.min(config.directMovementPlaces, Math.floor(ranks[first].length / 2), Math.floor(ranks[second].length / 2), upperEligible.length, lowerEligible.length) : config.directMovementPlaces;
      const movement = tierMovement(upperEligible, lowerEligible, { directPlaces: places, playoffPlaces: 0 }, []);
      for (const id of [...movement.promoted, ...movement.relegated]) alreadyMoved.add(id);
      for (const clubId of movement.relegated) transfer(clubId, upper, lower);
      for (const clubId of movement.promoted) transfer(clubId, lower, upper);
      const relegated = new Set(movement.relegated), promoted = new Set(movement.promoted);
      ranks[first] = [...ranks[first].filter((id) => !relegated.has(id)), ...movement.promoted];
      ranks[second] = [...ranks[second].filter((id) => !promoted.has(id)), ...movement.relegated];
    }
    for (const id of output.leagueIds) {
      const w = output.leagues[id], year = Number(w.season.year.slice(0, 4)) + 1;
      if (!Number.isInteger(year)) throw Error("Invalid season year");
      const spec = output.imported?.database.leagues.find((l) => l.id === id);
      const start = spec ? `${year}-${String(spec.seasonStartMonth).padStart(2, "0")}-01` : `${year}${BALANCE.world.startDate.slice(4)}`;
      const startDate = /* @__PURE__ */ new Date(`${start}T00:00:00Z`), endDate = spec ? new Date(Date.UTC(year + (spec.seasonEndMonth < spec.seasonStartMonth ? 1 : 0), spec.seasonEndMonth, 0)) : void 0;
      w.league.clubs = ranks[id];
      w.generatedAt = start;
      w.season = { id: `${id}:season-${year}`, year: `${year}/${String((year + 1) % 100).padStart(2, "0")}`, leagueId: id, currentRound: 1, fixtures: roundRobin(w.league.clubs, 2).map((f, i) => {
        const d = new Date(startDate), half = w.league.clubs.length - 1;
        const days = endDate ? Math.floor((f.round - 1) * (endDate.getTime() - startDate.getTime()) / 864e5 / Math.max(1, 2 * half - 1)) : (f.round - 1) * BALANCE.world.seasonRoundDays + (f.round > half ? BALANCE.world.midSeasonBreakDays : 0);
        d.setUTCDate(d.getUTCDate() + days);
        return { id: `${id}:${year}:${i + 1}`, homeClubId: f.homeClubId, awayClubId: f.awayClubId, date: d.toISOString().slice(0, 10), competition: "league", round: f.round, played: false };
      }) };
    }
    return output;
  }

  // src/simulation/board/projects.ts
  function projectQuote(club, type) {
    const c = BALANCE.facilityProjects;
    if (type === "training") return { cost: c.trainingCost, gain: Math.min(c.trainingGain, BALANCE.attributes.max - club.facilities.training), eligible: club.facilities.training < BALANCE.attributes.max };
    if (type === "youth") return { cost: c.youthCost, gain: Math.min(c.youthGain, BALANCE.attributes.max - club.facilities.youth), eligible: club.facilities.youth < BALANCE.attributes.max };
    if (type === "stadium") return { cost: c.stadiumCost, gain: c.stadiumSeats, eligible: true };
    throw Error("Invalid facility type");
  }

  // src/simulation/transfers/contracts.ts
  function playerWageDemand(player2) {
    const c = BALANCE.playerContracts;
    return Math.ceil(player2.contract.wage * c.wageMultiplier * c.wagePrecision) / c.wagePrecision;
  }
  function evaluateRenewal(player2, club, players, staff, offer) {
    const c = BALANCE.playerContracts, no = (reason) => ({ accepted: false, reason });
    if (player2.clubId !== club.id || !club.squad.includes(player2.id)) return no("Only your own players can renew.");
    if (!Number.isFinite(offer.weeklyWage) || offer.weeklyWage < 0 || !Number.isInteger(offer.years) || offer.years < c.minYears || offer.years > c.maxYears) return no(`Enter a valid wage and ${c.minYears}\u2013${c.maxYears} years.`);
    if (offer.weeklyWage < playerWageDemand(player2)) return no(`The player wants at least ${playerWageDemand(player2)}k per week.`);
    const payroll = players.reduce((sum, p) => sum + p.contract.wage, 0) + staff.reduce((sum, m) => sum + m.contract.wage, 0) - player2.contract.wage + offer.weeklyWage;
    if (payroll > club.finances.wageBudget) return no("Insufficient weekly wage budget.");
    return { accepted: true };
  }

  // src/simulation/staff/market.ts
  function staffMinimumWage(staff, poaching = false) {
    const c = BALANCE.staffMarket;
    return Math.ceil(staff.contract.wage * (poaching ? c.poachDemandMultiplier : c.demandMultiplier) * c.wagePrecision) / c.wagePrecision;
  }
  function staffSeverance(staff) {
    return staff.contract.wage * BALANCE.staffMarket.severanceWeeks;
  }
  function staffRatingRange(value, interviewed = false) {
    const c = BALANCE.staffMarket, range = interviewed ? c.interviewRatingRange : c.ratingRange;
    return { low: Math.max(BALANCE.attributes.min, Math.round(value - range)), high: Math.min(BALANCE.attributes.max, Math.round(value + range)) };
  }
  function staffPoachingCompensation(staff) {
    return staff.contract.wage * BALANCE.staffMarket.poachCompensationWeeks;
  }
  function evaluateStaffContract(club, players, staff, candidate, offer, renewal, poaching = false) {
    const c = BALANCE.staffMarket, no = (reason) => ({ accepted: false, reason });
    if (renewal ? candidate.clubId !== club.id : poaching ? candidate.clubId === null || candidate.clubId === club.id : candidate.clubId !== null) return no("Staff member is not available for this offer.");
    if (!Number.isFinite(offer.weeklyWage) || offer.weeklyWage < 0 || !Number.isInteger(offer.years) || offer.years < c.minContractYears || offer.years > c.maxContractYears) return no(`Enter a valid wage and ${c.minContractYears}\u2013${c.maxContractYears} years.`);
    if (offer.weeklyWage < staffMinimumWage(candidate, poaching)) return no(`The candidate wants at least ${staffMinimumWage(candidate, poaching)}k per week.`);
    if (poaching && club.finances.balance < staffPoachingCompensation(candidate)) return no("Insufficient cash for the required compensation.");
    if (!renewal && staff.filter((m) => m.role === candidate.role).length >= c.maxStaffPerRole) return no("No vacancy for this role.");
    const payroll = players.reduce((n, p) => n + p.contract.wage, 0) + staff.reduce((n, m) => n + m.contract.wage, 0) - (renewal ? candidate.contract.wage : 0) + offer.weeklyWage;
    if (payroll > club.finances.wageBudget) return no("Insufficient weekly wage budget.");
    return { accepted: true };
  }

  // src/simulation/finances/cashflow.ts
  function monthlyCashflow(club, players, staff) {
    const c = BALANCE.financePrototype, sponsorship = club.finances.sponsorshipValue / c.monthsPerYear, playerWages = players.reduce((n, p) => n + p.contract.wage, 0) * c.weeksPerMonth, staffWages = staff.reduce((n, m) => n + m.contract.wage, 0) * c.weeksPerMonth;
    return { sponsorship, playerWages, staffWages, net: sponsorship - playerWages - staffWages };
  }
  function gateReceipts(club) {
    const c = BALANCE.financePrototype, mood = Math.max(0, Math.min(c.normalizer, club.fanMood)) / c.normalizer;
    return Math.round(club.stadium.capacity * (c.minAttendance + (c.maxAttendance - c.minAttendance) * mood)) * club.finances.ticketPrice;
  }

  // src/simulation/transfers/offers.ts
  function transferWindowOpen(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error("Invalid calendar date");
    const md = date.slice(5);
    return BALANCE.transferPrototype.windows.some((w) => w.start <= md && md <= w.end);
  }
  function transferQuote(player2, date) {
    const c = BALANCE.transferPrototype;
    return { askingFee: Math.ceil(player2.contract.transferValue * c.feeMultiplier), minimumWage: Math.ceil(player2.contract.wage * c.wageMultiplier * c.wagePrecision) / c.wagePrecision, windowOpen: transferWindowOpen(date) };
  }
  function evaluateOffer(player2, seller, buyer, sellerPlayers, buyerPlayers, date, offer, buyerStaff = []) {
    const c = BALANCE.transferPrototype, quote = transferQuote(player2, date);
    const no = (reason) => ({ accepted: false, reason });
    if (player2.clubId !== seller.id || seller.id === buyer.id || !seller.squad.includes(player2.id)) return no("This player is not available from that club.");
    if (!quote.windowOpen) return no("The transfer window is closed.");
    if (!Number.isFinite(offer.fee) || !Number.isFinite(offer.weeklyWage) || offer.fee < 0 || offer.weeklyWage < 0 || !Number.isInteger(offer.years) || offer.years < c.minContractYears || offer.years > c.maxContractYears) return no(`Enter a valid fee, wage and contract length (${c.minContractYears}\u2013${c.maxContractYears} years).`);
    if (offer.fee < quote.askingFee) return no(`The club wants at least ${quote.askingFee}k.`);
    if (offer.weeklyWage < quote.minimumWage) return no(`The player wants at least ${quote.minimumWage}k per week.`);
    if (offer.fee > buyer.finances.transferBudget || offer.fee > buyer.finances.balance) return no("Insufficient transfer budget or cash.");
    if (buyerPlayers.reduce((n, p) => n + p.contract.wage, 0) + buyerStaff.reduce((n, m) => n + m.contract.wage, 0) + offer.weeklyWage > buyer.finances.wageBudget) return no("Insufficient wage budget.");
    const remaining = sellerPlayers.filter((p) => p.id !== player2.id);
    if (remaining.length < c.sellerMinimumSquad || remaining.filter((p) => !p.injury).length < c.sellerMinimumFitPlayers || remaining.filter((p) => !p.injury && p.primaryPosition === "GK").length < c.sellerMinimumFitGoalkeepers) return no("The selling club needs this player for squad cover.");
    return { accepted: true };
  }

  // src/ui/roleInfo.ts
  var ROLE_INFO = {
    GK: { label: "Goalkeeper", description: "Protects the goal and distributes the ball.", attributes: ["gkReflexes", "handling", "gkPositioning"] },
    FB: { label: "Full-back", description: "Defends the flank and supports wide play.", attributes: ["tackling", "positioning", "stamina"] },
    CB: { label: "Centre-back", description: "Protects the middle of the defence.", attributes: ["tackling", "marking", "heading"] },
    BPD: { label: "Ball-playing defender", description: "Defends centrally and starts moves with passes.", attributes: ["passing", "tackling", "decisions"] },
    WB: { label: "Wing-back", description: "Runs the flank in attack and defence.", attributes: ["crossing", "pace", "stamina"] },
    DM: { label: "Defensive midfielder", description: "Shields the defence and breaks up play.", attributes: ["tackling", "positioning", "teamwork"] },
    B2B: { label: "Box-to-box", description: "Covers ground between both boxes.", attributes: ["stamina", "passing", "workRate"] },
    DLP: { label: "Deep playmaker", description: "Creates passing moves from deeper positions.", attributes: ["passing", "vision", "decisions"] },
    AM: { label: "Attacking midfielder", description: "Supports the attack from central areas.", attributes: ["passing", "creativity", "firstTouch"] },
    AP: { label: "Advanced playmaker", description: "Creates chances in advanced areas.", attributes: ["passing", "vision", "creativity"] },
    WM: { label: "Wide midfielder", description: "Works the flank in both phases.", attributes: ["crossing", "stamina", "teamwork"] },
    WG: { label: "Winger", description: "Stretches the defence and crosses.", attributes: ["pace", "dribbling", "crossing"] },
    IF: { label: "Inside forward", description: "Moves inside to attack the goal.", attributes: ["dribbling", "finishing", "pace"] },
    TM: { label: "Target man", description: "Holds up the ball and contests aerial passes.", attributes: ["strength", "heading", "firstTouch"] },
    CF: { label: "Centre forward", description: "Leads the line and finishes chances.", attributes: ["finishing", "offTheBall", "composure"] }
  };
  function roleScore(p, role) {
    const keys = ROLE_INFO[role]?.attributes ?? [];
    return keys.length ? keys.reduce((sum, key) => sum + p.attributes[key], 0) / keys.length : 0;
  }

  // src/ui/avatar.ts
  function avatar(id, name, age = 25, size = "small", shirt = "#407a64", staff = false) {
    if (!id) {
      const initials = name.split(" ").slice(0, 2).map((x) => x[0] || "").join("");
      return `<span class="avatar avatar-${size}">${initials.replace(/[^a-z]/gi, "").toUpperCase()}</span>`;
    }
    let hash5 = 2166136261;
    for (const c of id) {
      hash5 = Math.imul(hash5 ^ c.charCodeAt(0), 16777619) >>> 0;
    }
    const v = (shift, n) => (hash5 >>> shift) % n;
    const skin = ["#f5d4bc", "#e9b893", "#d59a73", "#bb7d59", "#9a603f", "#7b492f", "#5a3428", "#38221e"][v(0, 8)], hair = ["#211916", "#403027", "#69412e", "#8b6542", "#c09a65", "#b45b37", "#aeb2ac"][age > 55 ? 6 : v(5, 6)], shape = [15, 16, 17, 18][v(8, 4)], style = v(11, 4), beard = age > 18 && v(15, 4) === 0, glasses = staff && v(18, 4) === 0;
    const hairs = [`<path d="M15 25Q14 5 32 6Q50 7 49 25Q43 14 32 15Q21 14 15 25"/>`, `<path d="M14 27Q10 7 31 6Q55 5 50 30L45 22Q35 10 18 23Z"/>`, `<path d="M15 21Q12 10 21 9Q25 2 32 7Q40 2 44 9Q53 10 49 22Q39 14 32 16Q23 14 15 21"/>`, `<path d="M16 21Q19 8 32 8Q45 8 48 21Q32 14 16 21"/>`][style];
    const color = /^#[0-9a-f]{6}$/i.test(shirt) ? shirt : "#407a64";
    return `<svg class="avatar avatar-${size}" viewBox="0 0 64 64" role="img" aria-label="Fictional portrait of ${name.replace(/[<>&"']/g, "")}"><circle cx="32" cy="32" r="32" fill="#b6c7be"/><path d="M5 64Q8 49 24 48H40Q56 49 59 64" fill="${color}"/><path d="M27 41h10v12H27z" fill="${skin}"/><ellipse cx="32" cy="28" rx="${shape}" ry="20" fill="${skin}"/><g fill="${hair}">${hairs}${beard ? '<path d="M18 32Q18 49 32 49Q46 49 46 32Q42 43 32 43Q22 43 18 32"/>' : ""}</g><g fill="#28221f"><circle cx="26" cy="28" r="1.3"/><circle cx="38" cy="28" r="1.3"/></g><path d="M28 38Q32 40 36 38" stroke="#754b42" fill="none" stroke-width="1.2"/>${age > 45 ? '<path d="M21 33h6m10 0h6" stroke="#8c695c" opacity=".5"/>' : ""}${glasses ? '<g fill="none" stroke="#33413c" stroke-width="1.4"><circle cx="26" cy="28" r="5"/><circle cx="38" cy="28" r="5"/><path d="M31 28h2"/></g>' : ""}</svg>`;
  }

  // src/simulation/match/random.ts
  var Random = class {
    constructor(seed2) {
      let x = seed2 >>> 0;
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

  // src/simulation/youth/intake.ts
  function hash(text) {
    let h2 = 2166136261;
    for (const c of text) h2 = Math.imul(h2 ^ c.charCodeAt(0), 16777619);
    return h2 >>> 0;
  }
  var clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  function createYouthBatch(world, club, seasonNumber, seed2) {
    const c = BALANCE.youthPrototype, year = Number(world.season.year.slice(0, 4));
    if (!Number.isInteger(year) || !Number.isInteger(seasonNumber) || seasonNumber < 1) throw Error("Invalid youth season");
    const localSeed = hash(`${seed2}:${club.id}:academy:${seasonNumber}`), generated = generateWorld(localSeed), rng = new Random(localSeed);
    const head = club.staff.map((id) => world.staff[id]).filter((m) => m?.role === "head-of-youth").reduce((best2, m) => Math.max(best2, m.ratings.youthKnowledge), c.missingHeadRating);
    const quality = club.facilities.youth * c.facilityWeight + head * c.headWeight, target = c.baseAbility + quality * c.qualityAbilityWeight;
    return c.positions.map((position, index) => {
      const source = Object.values(generated.players).find((p2) => p2.primaryPosition === position);
      if (!source) throw Error("Missing generated youth template");
      const p = structuredClone(source);
      p.id = `academy:${club.id}:${seasonNumber}:${index + 1}`;
      p.clubId = club.id;
      p.age = c.minAge + rng.int(c.maxAge - c.minAge + 1);
      p.dateOfBirth = `${year - p.age}-08-01`;
      p.nationality = world.league.country;
      for (const key of ALL_ATTRIBUTES) {
        const deviation = clamp(source.attributes[key] - source.currentAbility, -c.maxAttributeDeviation, c.maxAttributeDeviation);
        p.attributes[key] = clamp(target + deviation, BALANCE.attributes.min, BALANCE.attributes.max);
      }
      p.currentAbility = calculateOverall(p.attributes, p.primaryPosition);
      p.potentialAbility = clamp(p.currentAbility + c.potentialBase + quality * c.potentialQualityWeight, p.currentAbility, BALANCE.attributes.max);
      p.contract = { ...p.contract, startDate: `${year}-08-01`, endDate: `${year + c.contractYears}-08-01`, wage: p.currentAbility / BALANCE.world.salaryDivisor, transferValue: p.currentAbility * BALANCE.world.valueMultiplier, transferStatus: "not-for-sale" };
      p.squadStatus = "prospect";
      return p;
    });
  }

  // src/simulation/staff/aiMarket.ts
  function hash2(text) {
    let x = 2166136261;
    for (const c of text) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
    return x >>> 0;
  }
  function best(a, b) {
    return b.ratings.reputation - a.ratings.reputation || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  function runAIStaffWeek(world, userClubId, date, seed2, options) {
    const c = BALANCE.staffMarket, events = [], released = /* @__PURE__ */ new Set(), clubs = Object.values(world.clubs).filter((club) => club.id !== userClubId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const members = (club) => club.staff.map((id) => world.staff[id]).filter(Boolean);
    const announce = (event) => events.push(event);
    for (const club of clubs) {
      const rng = new Random(hash2(`${seed2}:${date}:${club.id}`)), current = members(club);
      if (current.length && rng.chance(options?.dismissalProbability ?? c.aiWeeklyDismissalProbability)) {
        const member = [...current].sort((a, b) => a.ratings.reputation - b.ratings.reputation || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0], cost = staffSeverance(member);
        if (club.finances.balance >= cost) {
          club.finances.balance -= cost;
          club.staff = club.staff.filter((id) => id !== member.id);
          member.clubId = null;
          member.contract.endDate = date;
          if (!world.freeAgentStaff.includes(member.id)) world.freeAgentStaff.push(member.id);
          released.add(member.id);
          announce({ date, kind: "dismiss", staffId: member.id, fromClubId: club.id, toClubId: null, amount: cost });
        }
      }
      for (const role of STAFF_ROLES) {
        if (members(club).filter((m) => m.role === role).length >= c.aiMinimumPerRole) continue;
        const free = world.freeAgentStaff.map((id) => world.staff[id]).filter((m) => m && m.role === role && m.clubId === null && !released.has(m.id)).sort(best);
        const employed = clubs.filter((other2) => other2.id !== club.id && members(other2).filter((m) => m.role === role).length > c.aiMinimumPerRole).flatMap((other2) => members(other2).filter((m) => m.role === role)).sort(best);
        for (const candidate of [...free, ...employed]) {
          const poaching = candidate.clubId !== null, offer = { weeklyWage: staffMinimumWage(candidate, poaching), years: c.minContractYears };
          const verdict = evaluateStaffContract(club, club.squad.map((id) => world.players[id]).filter(Boolean), members(club), candidate, offer, false, poaching);
          if (!verdict.accepted) continue;
          const former = candidate.clubId, fee = poaching ? staffPoachingCompensation(candidate) : 0;
          if (former) {
            const old = world.clubs[former];
            if (!old) continue;
            old.staff = old.staff.filter((id) => id !== candidate.id);
            old.finances.balance += fee;
            club.finances.balance -= fee;
          } else world.freeAgentStaff = world.freeAgentStaff.filter((id) => id !== candidate.id);
          const end = /* @__PURE__ */ new Date(`${date}T00:00:00Z`);
          end.setUTCFullYear(end.getUTCFullYear() + offer.years);
          candidate.clubId = club.id;
          candidate.contract = { startDate: date, endDate: end.toISOString().slice(0, 10), wage: offer.weeklyWage };
          club.staff.push(candidate.id);
          announce({ date, kind: poaching ? "poach" : "hire", staffId: candidate.id, fromClubId: former, toClubId: club.id, amount: fee });
          break;
        }
      }
    }
    return events;
  }

  // src/simulation/training/weekly.ts
  var clamp2 = (value, min, max) => Math.max(min, Math.min(max, value));
  function staffRating(staff, roles, rating, fallback) {
    const ratings = staff.filter((s) => roles.includes(s.role)).map((s) => s.ratings[rating]);
    return ratings.length ? Math.max(...ratings) : fallback;
  }
  function trainWeek(player2, staff, plan) {
    const c = BALANCE.trainingPrototype;
    if (!ATTRIBUTE_GROUPS[plan.category] || !(plan.intensity in c.intensity) || !Number.isFinite(plan.facilities) || plan.facilities < BALANCE.attributes.min || plan.facilities > BALANCE.attributes.max || !/^\d{4}-\d{2}-\d{2}$/.test(plan.date)) throw Error("Invalid training plan");
    const p = structuredClone(player2), intensity = c.intensity[plan.intensity];
    const role = plan.category === "physical" ? ["fitness-coach"] : plan.category === "goalkeeping" ? ["goalkeeping-coach"] : ["first-team-coach"];
    const coach = staffRating(staff, role, "coachingAbility", c.missingCoachRating), fitness = staffRating(staff, ["fitness-coach"], "fitnessKnowledge", c.missingCoachRating), medical = staffRating(staff, ["physio", "doctor"], "physiotherapyKnowledge", c.missingCoachRating);
    if (p.injury) return { player: p, attributeGain: 0, overallGain: 0, injured: false, coachRating: coach, summary: "Already injured; no training applied." };
    const oldOverall = calculateOverall(p.attributes, p.primaryPosition), potentialFactor = clamp2((p.potentialAbility - oldOverall) / c.potentialScale, c.potentialFloor, 1);
    const gain = c.baseAttributeGain * intensity * (c.coachFloor + c.coachWeight * coach / c.normalizer) * (plan.facilities / c.normalizer) * (p.hidden.professionalism / c.normalizer) * potentialFactor;
    const keys = ATTRIBUTE_GROUPS[plan.category], before = { ...p.attributes };
    const apply = (factor) => {
      for (const key of keys) p.attributes[key] = clamp2(before[key] + gain * factor, BALANCE.attributes.min, BALANCE.attributes.max);
      return calculateOverall(p.attributes, p.primaryPosition);
    };
    let full = apply(1);
    if (full > p.potentialAbility && oldOverall < p.potentialAbility) {
      let lo = 0, hi = 1;
      for (let n = 0; n < c.growthSearchIterations; n++) {
        const mid = (lo + hi) / 2;
        if (apply(mid) <= p.potentialAbility) lo = mid;
        else hi = mid;
      }
      full = apply(lo);
    } else if (oldOverall >= p.potentialAbility) {
      full = apply(0);
    }
    p.currentAbility = full;
    p.condition = clamp2(p.condition + c.recoveryBase + c.recoveryFitnessWeight * fitness / c.normalizer - c.workloadCost * intensity, c.minCondition, c.maxCondition);
    let seed2 = plan.seed >>> 0;
    for (const ch of p.id) seed2 = Math.imul(seed2 ^ ch.charCodeAt(0), 16777619) >>> 0;
    const risk = c.injuryBaseProbability * intensity * p.hidden.injuryProneness / c.normalizer * Math.max(0, 1 - medical / c.medicalDivisor);
    const injured = new Random(seed2).chance(risk);
    if (injured) p.injury = { type: "muscle-strain", bodyPart: "unspecified", severity: c.injurySeverity, weeksOut: c.injuryWeeks, date: plan.date };
    const attributeGain = keys.reduce((sum, key) => sum + (p.attributes[key] - before[key]), 0);
    return { player: p, attributeGain, overallGain: p.currentAbility - oldOverall, injured, coachRating: coach, summary: injured ? "Training completed; player sustained an injury." : `Training completed with ${plan.intensity} ${plan.category} work.` };
  }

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
    return clamp3(b.ratingBase + impact * b.ratingFullMinutes / Math.max(p.minutes, b.ratingFullMinutes), b.ratingMin, b.ratingMax);
  }
  function finalize(result) {
    for (const side2 of ["home", "away"]) {
      const s = result.stats[side2];
      s.passAccuracy = s.passes ? 100 * s.passesCompleted / s.passes : 0;
    }
    for (const p of Object.values(result.players)) p.rating = playerRating(p);
    return result;
  }
  function clamp3(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  // src/simulation/match/fast.ts
  function simulateFast(input) {
    validateInput(input);
    const b = BALANCE.match, rng = new Random(input.seed);
    const result = { mode: "fast", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: b.halfSeconds * 2 };
    const ability = (side2) => input[side2].starters.reduce((n, p) => n + calculateOverall(p.attributes, p.primaryPosition), 0) / 11;
    const diff = ability("home") - ability("away");
    const pos = clamp3(50 + diff * b.fastPossessionStrengthFactor, 30, 70);
    result.stats.home.possession = pos;
    result.stats.away.possession = 100 - pos;
    let counter = 0;
    const add = (type, side2, playerId, outcome, data) => {
      result.events.push({ id: `temp-${++counter}`, matchTime: rng.next() * result.durationSeconds, type, teamId: input[side2].club.id, playerId, outcome, key: true, data });
    };
    for (const side2 of ["home", "away"]) {
      const team = input[side2].starters, s = result.stats[side2], direction = side2 === "home" ? 1 : -1;
      for (const p of [...team, ...input[side2].bench]) result.players[p.id] = blankPlayer(p.id);
      for (const p of team) result.players[p.id].minutes = 90;
      const shotMean = b.fastShotsPerTeam * Math.exp(direction * diff * b.fastShotStrengthFactor) * (side2 === "home" ? b.fastHomeGoalFactor : b.fastAwayGoalFactor);
      s.shots = rng.poisson(shotMean);
      for (let i = 0; i < s.shots; i++) {
        const p = team[1 + rng.int(10)], ps = result.players[p.id], xg = clamp3(b.fastXgPerShot * Math.exp(direction * diff * b.strengthGoalFactor), 0.01, 0.7);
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
          if (side2 === "home") result.homeScore++;
          else result.awayScore++;
        }
        add(goal ? "goal" : "shot", side2, p.id, goal ? "goal" : on ? "saved" : "off-target", { xG: xg, goalProbability: xg, shotType: "statistical" });
      }
      s.passes = rng.poisson(b.fastPassesPerTeam * (side2 === "home" ? pos : 100 - pos) / 50);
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
        add("yellow-card", side2, p.id, "booked");
      }
      for (let i = 0; i < s.redCards; i++) {
        const p = team[1 + rng.int(10)];
        result.players[p.id].redCards++;
        add("red-card", side2, p.id, "dismissed");
      }
    }
    result.events.sort((a, b2) => a.matchTime - b2.matchTime);
    result.events.forEach((e, i) => e.id = `event-${i + 1}`);
    return finalize(result);
  }

  // src/simulation/world/formats.ts
  function unique(ids) {
    if (ids.length < 2 || new Set(ids).size !== ids.length || ids.some((id) => !id)) throw Error("Clubs must be unique, non-empty IDs");
  }
  function scoreValid(score2) {
    return Number.isInteger(score2.home) && Number.isInteger(score2.away) && score2.home >= 0 && score2.away >= 0;
  }
  function drawKnockout(clubIds, seed2) {
    unique(clubIds);
    const ids = [...clubIds], rng = new Random(seed2);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = rng.int(i + 1);
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const byes = ids.length % 2 ? [ids.pop()] : [], matches = [];
    for (let i = 0; i < ids.length; i += 2) matches.push({ homeId: ids[i], awayId: ids[i + 1] });
    return { matches, byes };
  }
  function resolveTie(input) {
    if (!input.homeId || !input.awayId || input.homeId === input.awayId || !scoreValid(input.regulation) || [input.replay, input.extraTime, input.penalties].some((s) => s && !scoreValid(s))) throw Error("Invalid tie or score");
    if (input.replay && !input.replayAllowed) throw Error("Replay not allowed");
    const winner = (score2, home2, away2, decidedBy) => ({ kind: "winner", winnerId: score2.home > score2.away ? home2 : away2, decidedBy });
    if (input.regulation.home !== input.regulation.away) {
      if (input.replay || input.extraTime || input.penalties) throw Error("Unexpected score after decided tie");
      return winner(input.regulation, input.homeId, input.awayId, "regulation");
    }
    if (input.replayAllowed && !input.replay) {
      if (input.extraTime || input.penalties) throw Error("Replay required first");
      return { kind: "replay" };
    }
    const home = input.replay ? input.awayId : input.homeId, away = input.replay ? input.homeId : input.awayId;
    if (input.replay && input.replay.home !== input.replay.away) {
      if (input.extraTime || input.penalties) throw Error("Unexpected score after decided replay");
      return winner(input.replay, home, away, "replay");
    }
    if (!input.extraTime) {
      if (input.penalties) throw Error("Extra time required first");
      return { kind: "extra-time" };
    }
    if (input.extraTime.home !== input.extraTime.away) {
      if (input.penalties) throw Error("Unexpected penalties after extra time");
      return winner(input.extraTime, home, away, "extra-time");
    }
    if (!input.penalties) return { kind: "penalties" };
    if (input.penalties.home === input.penalties.away) throw Error("Penalty shootout must have a winner");
    return winner(input.penalties, home, away, "penalties");
  }

  // src/simulation/world/tournament.ts
  function validateGroupConfig(id, groups, qualifiers) {
    const entries = Object.entries(groups), clubs = entries.flatMap(([, ids]) => ids);
    if (!id || entries.length < 1 || new Set(clubs).size !== clubs.length || clubs.some((x) => !x) || !Number.isInteger(qualifiers) || qualifiers < 1 || entries.some(([, ids]) => ids.length < 2 || qualifiers > ids.length)) throw Error("Invalid tournament groups");
    if (entries.length * qualifiers < 2) throw Error("At least two qualifiers required");
  }
  function createGroupTournament(id, groups, qualifiersPerGroup, legs, points, seed2) {
    validateGroupConfig(id, groups, qualifiersPerGroup);
    if (Object.values(points).some((n) => !Number.isFinite(n) || n < 0)) throw Error("Invalid points");
    const groupMatches = Object.entries(groups).flatMap(([groupId, ids]) => roundRobin(ids, legs).map((f, i) => ({ id: `${id}:${groupId}:${i + 1}`, groupId, round: f.round, homeId: f.homeClubId, awayId: f.awayClubId })));
    return { id, seed: seed2, phase: "groups", groups: structuredClone(groups), qualifiersPerGroup, points: { ...points }, groupMatches, knockoutRound: 0, ties: [], byes: [] };
  }
  function newRound(t, clubs) {
    if (clubs.length === 1) return { ...t, phase: "complete", championId: clubs[0], ties: [], byes: [] };
    const round = t.knockoutRound + 1, draw = drawKnockout(clubs, t.seed + round);
    return { ...t, phase: "knockout", knockoutRound: round, ties: draw.matches.map((m, i) => ({ id: `${t.id}:knockout:${round}:${i + 1}`, homeId: m.homeId, awayId: m.awayId })), byes: draw.byes };
  }
  function recordGroupScore(t, matchId, score2) {
    if (t.phase !== "groups" || !Number.isInteger(score2.home) || !Number.isInteger(score2.away) || score2.home < 0 || score2.away < 0) throw Error("Invalid group score or phase");
    const match2 = t.groupMatches.find((m) => m.id === matchId);
    if (!match2 || match2.score) throw Error("Match missing or already played");
    return { ...t, groupMatches: t.groupMatches.map((m) => m.id === matchId ? { ...m, score: { ...score2 } } : m) };
  }
  function advanceTournament(t) {
    if (t.phase === "groups") {
      if (t.groupMatches.some((m) => !m.score)) throw Error("Group stage incomplete");
      const qualifiers = Object.entries(t.groups).flatMap(([id, clubs]) => standings(clubs, t.groupMatches.filter((m) => m.groupId === id).map((m) => ({ homeClubId: m.homeId, awayClubId: m.awayId, homeScore: m.score.home, awayScore: m.score.away })), t.points).slice(0, t.qualifiersPerGroup).map((r) => r.clubId));
      return newRound(t, qualifiers);
    }
    if (t.phase === "knockout") {
      if (t.ties.some((x) => !x.winnerId)) throw Error("Knockout round incomplete");
      return newRound(t, [...t.byes, ...t.ties.map((x) => x.winnerId)]);
    }
    throw Error("Tournament complete");
  }
  function recordTie(t, tieId, outcome) {
    if (t.phase !== "knockout") throw Error("Not in knockout phase");
    const tie = t.ties.find((x) => x.id === tieId);
    if (!tie || tie.winnerId) throw Error("Tie missing or already decided");
    const input = { ...outcome, homeId: tie.homeId, awayId: tie.awayId }, result = resolveTie(input);
    if (result.kind !== "winner") throw Error(`Tie requires ${result.kind}`);
    return { ...t, ties: t.ties.map((x) => x.id === tieId ? { ...x, outcome: structuredClone(input), winnerId: result.winnerId } : x) };
  }

  // src/simulation/world/calendarTournament.ts
  function hash3(text) {
    let x = 2166136261;
    for (const c of text) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
    return x >>> 0;
  }
  function dateForRound(year, round) {
    const c = BALANCE.worldCompetitions.calendarTournament, d = new Date(Date.UTC(year, c.startMonth - 1, c.startDay + (round - 1) * c.daysBetweenRounds));
    return d.toISOString().slice(0, 10);
  }
  function yearsBetween(from, to) {
    const c = BALANCE.worldCompetitions.calendarTournament, start = Number(from.slice(0, 4)), end = Number(to.slice(0, 4)), years = [];
    if (!Number.isInteger(start) || !Number.isInteger(end) || from > to) throw Error("Invalid calendar interval");
    for (let y = Math.max(start, c.firstYear); y <= end; y++) if ((y - c.firstYear) % c.intervalYears === 0) years.push(y);
    return years;
  }
  function makeTeams(year, seed2) {
    const c = BALANCE.worldCompetitions.calendarTournament, world = generateWorld(hash3(`international-${seed2}-${year}`)), nations = Object.values(c.groups).flat(), teams = {};
    nations.forEach((id, index) => {
      const original = world.clubs[world.league.clubs[index]], pool = original.squad.map((pid) => structuredClone(world.players[pid])), starters = [];
      for (const pos of c.startingPositions) {
        const at = pool.findIndex((p) => p.primaryPosition === pos);
        if (at < 0) throw Error("Generated international team missing position");
        starters.push(pool.splice(at, 1)[0]);
      }
      const nationalId = `international-${id}`;
      for (const p of [...starters, ...pool]) {
        p.id = `${nationalId}:${p.id}`;
        p.clubId = nationalId;
        p.nationality = id;
      }
      const club = { ...structuredClone(original), id: nationalId, name: id, shortName: id, squad: [...starters, ...pool].map((p) => p.id) };
      teams[id] = { club, starters, bench: pool };
    });
    return teams;
  }
  function makeImportedTeams(world) {
    const source = world.imported;
    const pool = [...Object.values(world.leagues).flatMap((w) => Object.values(w.players)), ...Object.values(source.nationalOnlyPlayers)], byId = new Map(pool.map((p) => [p.id, p]));
    const first = world.leagues[world.leagueIds[0]], template = first.clubs[first.league.clubs[0]], teams = {};
    const claimed = /* @__PURE__ */ new Set();
    const national = [...source.database.nationalTeams ?? []].sort((a, b) => Number(a.fifaRank ?? 9999) - Number(b.fifaRank ?? 9999) || a.id.localeCompare(b.id));
    for (const team of national) {
      const available = importedNationalCallUp(world, team.id).map((id) => byId.get(id)).filter((p) => p && !claimed.has(p.id));
      if (available.length < 11 || !available.some((p) => p.primaryPosition === "GK")) continue;
      const starters = [], remaining = [...available];
      for (const pos of BALANCE.worldCompetitions.calendarTournament.startingPositions) {
        let i = remaining.findIndex((p) => p.primaryPosition === pos);
        if (i < 0) i = pos === "GK" ? remaining.findIndex((p) => p.primaryPosition === "GK") : remaining.findIndex((p) => p.primaryPosition !== "GK");
        if (i < 0) i = 0;
        starters.push(remaining.splice(i, 1)[0]);
      }
      for (const p of available) claimed.add(p.id);
      const club = { ...structuredClone(template), id: team.id, name: team.name, shortName: team.name.slice(0, 18), squad: available.map((p) => p.id) };
      teams[team.id] = { club, starters: structuredClone(starters), bench: structuredClone(remaining) };
    }
    return teams;
  }
  function play(year, id, homeId, awayId, teams, seed2) {
    const input = { seed: hash3(`${seed2}:${year}:${id}`), home: teams[homeId], away: teams[awayId] };
    if (!input.home || !input.away) throw Error("Unknown national team");
    return simulateFast(input);
  }
  function advanceInternational(history, from, to, seed2 = BALANCE.world.seed, world) {
    const result = history ? structuredClone(history) : { tournaments: {} }, c = BALANCE.worldCompetitions.calendarTournament;
    for (const year of yearsBetween(from, to)) {
      const key = String(year), start = dateForRound(year, 1);
      let entry = result.tournaments[key];
      if (!entry && start >= from && start <= to) {
        const imported = world?.imported ? makeImportedTeams(world) : void 0, ids = imported ? Object.keys(imported) : [], sizes = Object.values(c.groups).map((v) => v.length), required = sizes.reduce((a, b) => a + b, 0);
        if (imported && ids.length < required) continue;
        let cursor = 0;
        const groups = Object.fromEntries(Object.entries(c.groups).map(([k, v]) => [k, imported ? ids.slice(cursor, cursor += v.length) : [...v]]));
        entry = result.tournaments[key] = { year, competition: createGroupTournament(`international-${year}`, groups, c.qualifiersPerGroup, c.legs, BALANCE.worldCompetitions.points, hash3(`${seed2}:${key}`)), games: [], ...imported ? { teams: imported } : {} };
      }
      if (!entry || entry.competition.phase === "complete") continue;
      let teams;
      const getTeams = () => teams ?? (teams = entry.teams ?? makeTeams(year, seed2));
      if (entry.competition.phase === "groups") {
        for (const m of entry.competition.groupMatches) {
          const date = dateForRound(year, m.round);
          if (m.score || date > to) continue;
          const r = play(year, m.id, m.homeId, m.awayId, getTeams(), seed2);
          entry.competition = recordGroupScore(entry.competition, m.id, { home: r.homeScore, away: r.awayScore });
          entry.games.push({ id: m.id, date, homeId: m.homeId, awayId: m.awayId, homeScore: r.homeScore, awayScore: r.awayScore, stage: `Group ${m.groupId}` });
        }
        if (entry.competition.groupMatches.every((m) => m.score)) entry.competition = advanceTournament(entry.competition);
      }
      const groupRounds = Math.max(...entry.competition.groupMatches.map((m) => m.round));
      while (entry.competition.phase === "knockout") {
        const t = entry.competition, date = dateForRound(year, groupRounds + t.knockoutRound);
        if (date > to) break;
        for (const tie of t.ties) {
          if (tie.winnerId) continue;
          const r = play(year, tie.id, tie.homeId, tie.awayId, getTeams(), seed2);
          let penalties;
          if (r.homeScore === r.awayScore) {
            const homeWins = new Random(hash3(`${seed2}:${year}:${tie.id}:penalties`)).chance(c.shootoutHomeWinProbability), win = c.shootoutWinnerGoals, lose = c.shootoutLoserGoals;
            penalties = { home: homeWins ? win : lose, away: homeWins ? lose : win };
          }
          entry.competition = recordTie(entry.competition, tie.id, { regulation: { home: r.homeScore, away: r.awayScore }, replayAllowed: false, ...penalties ? { extraTime: { home: 0, away: 0 }, penalties } : {} });
          entry.games.push({ id: tie.id, date, homeId: tie.homeId, awayId: tie.awayId, homeScore: r.homeScore, awayScore: r.awayScore, penalties, stage: t.ties.length === 1 ? "Final" : `Knockout ${t.knockoutRound}` });
        }
        entry.competition = advanceTournament(entry.competition);
      }
    }
    for (const entry of Object.values(result.tournaments)) entry.games.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    return result;
  }

  // src/simulation/scouting/reports.ts
  function recordViewing(knowledge) {
    const c = BALANCE.scoutingPrototype;
    if (!knowledge.playerId || !knowledge.scoutId || !Number.isInteger(knowledge.viewings) || knowledge.viewings < 0 || knowledge.viewings > c.maxViewings) throw Error("Invalid scouting knowledge");
    return { ...knowledge, viewings: Math.min(c.maxViewings, knowledge.viewings + 1) };
  }
  function scoutingReport(player2, scout, knowledge, ownClubId) {
    const c = BALANCE.scoutingPrototype;
    if (player2.id !== knowledge.playerId || scout.id !== knowledge.scoutId || !Number.isInteger(knowledge.viewings) || knowledge.viewings < 0 || knowledge.viewings > c.maxViewings) throw Error("Scouting identity mismatch");
    const own = !!ownClubId && player2.clubId === ownClubId, judge = Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, scout.ratings.judgingAbility));
    const uncertainty = Math.max(c.minimumHalfRange, c.initialHalfRange - c.improvementPerViewing * knowledge.viewings + (c.ratingScale - judge) * c.judgmentRangeWeight);
    let hash5 = knowledge.seed >>> 0;
    for (const ch of `${player2.id}:${scout.id}`) hash5 = Math.imul(hash5 ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rng = new Random(hash5);
    const attributes = {};
    for (const id of ALL_ATTRIBUTES) {
      const value = player2.attributes[id];
      if (own) {
        attributes[id] = { low: value, high: value };
        continue;
      }
      const bias = (rng.next() * 2 - 1) * (c.ratingScale - judge) * c.judgmentBiasWeight;
      attributes[id] = { low: Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, value + bias - uncertainty)), high: Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, value + bias + uncertainty)) };
    }
    return { playerId: player2.id, scoutId: scout.id, viewings: knowledge.viewings, attributes, fullyKnown: own };
  }

  // src/game/career.ts
  var SAVE_VERSION = 10;
  var ENGINE_VERSION = "2c-step3-1";
  function migrateCareer(input) {
    const state2 = structuredClone(input);
    if (state2.version === 1) {
      state2.training = { enabled: false, category: "technical", intensity: "normal" };
      state2.version = 2;
    }
    if (state2.version === 2) {
      state2.scouting = {};
      state2.version = 3;
    }
    if (state2.version === 3) {
      state2.international = { tournaments: {} };
      state2.version = 4;
    }
    if (state2.version === 4) {
      state2.transfers = [];
      state2.version = 5;
    }
    if (state2.version === 5) {
      state2.financeLedger = [];
      state2.version = 6;
    }
    if (state2.version === 6) {
      state2.staffInterviews = {};
      state2.staffActivity = [];
      state2.lastAIStaffDate = state2.currentDate;
      state2.version = 7;
    }
    if (state2.version === 7) {
      state2.facilityProjects = [];
      state2.version = 8;
    }
    if (state2.version === 8) {
      state2.youth = { prospectIds: [], lastIntakeSeason: state2.seasonNumber };
      state2.version = 9;
    }
    if (state2.version === 9) {
      state2.version = 10;
    }
    if (state2.version !== SAVE_VERSION) throw Error("Unsupported save version");
    if (state2.multiWorld && state2.activeLeagueId) {
      if (!state2.multiWorld.leagues[state2.activeLeagueId]) throw Error("Active league missing");
      state2.multiWorld.leagues[state2.activeLeagueId] = state2.world;
    }
    return state2;
  }
  function setTrainingPlan(s, category, intensity, enabled) {
    if (!["technical", "mental", "physical", "goalkeeping"].includes(category) || !["light", "normal", "heavy"].includes(intensity)) throw Error("Invalid training plan");
    s.training = { enabled, category, intensity, lastReport: s.training?.lastReport };
  }
  function assignScout(s, playerId) {
    const target = s.world.players[playerId], club = s.world.clubs[s.userClubId];
    if (!target || target.clubId === s.userClubId) throw Error("Choose a player outside your club");
    const scouts = club.staff.map((id) => s.world.staff[id]).filter((m) => m && (m.role === "scout" || m.role === "chief-scout"));
    if (!scouts.length) throw Error("Your club has no scouts");
    const assignments = s.scouting ?? (s.scouting = {});
    const existing = assignments[playerId];
    if (existing?.active) throw Error("Player already being scouted");
    if (existing && existing.viewings >= BALANCE.scoutingPrototype.maxViewings) throw Error("Maximum viewings reached");
    const used = new Set(Object.values(assignments).filter((x) => x.active).map((x) => x.scoutId));
    const scout = (existing ? scouts.find((m) => m.id === existing.scoutId && !used.has(m.id)) : void 0) ?? scouts.find((m) => !used.has(m.id));
    if (!scout) throw Error("No scout is available; stop another assignment first");
    assignments[playerId] = existing ? { ...existing, scoutId: scout.id, seed: existing.scoutId === scout.id ? existing.seed : hash4(`${s.world.seed}:${playerId}:${scout.id}`), active: true } : { playerId, scoutId: scout.id, viewings: 0, seed: hash4(`${s.world.seed}:${playerId}:${scout.id}`), active: true };
  }
  function stopScouting(s, playerId) {
    const target = s.scouting?.[playerId];
    if (!target || !target.active) throw Error("No active assignment");
    target.active = false;
  }
  function submitTransferOffer(s, playerId, offer) {
    const p = s.world.players[playerId], buyer = s.world.clubs[s.userClubId], seller = p?.clubId ? s.world.clubs[p.clubId] : void 0;
    if (!p || !buyer || !seller) return { accepted: false, reason: "This player is not available for transfer." };
    const sellerPlayers = seller.squad.map((id) => s.world.players[id]).filter(Boolean), buyerPlayers = buyer.squad.map((id) => s.world.players[id]).filter(Boolean);
    const decision = evaluateOffer(p, seller, buyer, sellerPlayers, buyerPlayers, s.currentDate, offer, buyer.staff.map((id) => s.world.staff[id]).filter(Boolean));
    if (!decision.accepted) return decision;
    const d = /* @__PURE__ */ new Date(`${s.currentDate}T00:00:00Z`);
    d.setUTCFullYear(d.getUTCFullYear() + offer.years);
    const record = { playerId, fromClubId: seller.id, toClubId: buyer.id, date: s.currentDate, fee: offer.fee, weeklyWage: offer.weeklyWage, years: offer.years };
    seller.squad = seller.squad.filter((id) => id !== playerId);
    buyer.squad.push(playerId);
    buyer.finances.balance -= offer.fee;
    buyer.finances.transferBudget -= offer.fee;
    seller.finances.balance += offer.fee;
    seller.finances.transferBudget += offer.fee;
    buyer.board.transferBudget = buyer.finances.transferBudget;
    seller.board.transferBudget = seller.finances.transferBudget;
    p.clubId = buyer.id;
    p.contract = { ...p.contract, startDate: s.currentDate, endDate: d.toISOString().slice(0, 10), wage: offer.weeklyWage, transferStatus: "not-for-sale" };
    if (s.scouting?.[playerId]) s.scouting[playerId].active = false;
    (s.transfers ?? (s.transfers = [])).unshift(record);
    (s.financeLedger ?? (s.financeLedger = [])).unshift({ id: `transfer:${s.seasonNumber}:${playerId}:${s.currentDate}`, date: s.currentDate, description: `Transfer fee: ${p.name}`, amount: -offer.fee });
    message(s, "Transfer completed", `${p.name} joins ${buyer.name} from ${seller.name} for ${offer.fee}k.`);
    return decision;
  }
  function interviewStaff(s, staffId) {
    const member = s.world.staff[staffId];
    if (!member || member.clubId === s.userClubId) return { accepted: false, reason: "Choose a candidate outside your club." };
    (s.staffInterviews ?? (s.staffInterviews = {}))[staffId] = true;
    return { accepted: true };
  }
  function submitStaffOffer(s, staffId, offer, renewal = false) {
    const member = s.world.staff[staffId], club = s.world.clubs[s.userClubId];
    if (!member) return { accepted: false, reason: "Staff member not found." };
    if (renewal && !club.staff.includes(staffId)) return { accepted: false, reason: "Staff member does not work for your club." };
    const oldClubId = member.clubId, poaching = !renewal && oldClubId !== null && oldClubId !== club.id, former = poaching ? s.world.clubs[oldClubId] : void 0;
    if (poaching && (!former || !former.staff.includes(staffId))) return { accepted: false, reason: "Current club not found." };
    if (!renewal && !poaching && !s.world.freeAgentStaff.includes(staffId)) return { accepted: false, reason: "Staff member is not available." };
    const decision = evaluateStaffContract(club, club.squad.map((id) => s.world.players[id]).filter(Boolean), club.staff.map((id) => s.world.staff[id]).filter(Boolean), member, offer, renewal, poaching);
    if (!decision.accepted) return decision;
    const compensation = poaching ? staffPoachingCompensation(member) : 0;
    const baseDate = renewal && member.contract.endDate > s.currentDate ? member.contract.endDate : s.currentDate;
    const d = /* @__PURE__ */ new Date(`${baseDate}T00:00:00Z`);
    d.setUTCFullYear(d.getUTCFullYear() + offer.years);
    if (former) {
      former.staff = former.staff.filter((id) => id !== staffId);
      former.finances.balance += compensation;
      club.finances.balance -= compensation;
      const ledger = s.financeLedger ?? (s.financeLedger = []);
      ledger.unshift({ id: `staff-compensation:${staffId}:${s.currentDate}:${ledger.length}`, date: s.currentDate, description: `Staff compensation: ${member.name}`, amount: -compensation });
    }
    member.contract = { startDate: s.currentDate, endDate: d.toISOString().slice(0, 10), wage: offer.weeklyWage };
    if (!renewal) {
      member.clubId = club.id;
      club.staff.push(staffId);
      s.world.freeAgentStaff = s.world.freeAgentStaff.filter((id) => id !== staffId);
    }
    message(s, renewal ? "Staff contract renewed" : "Staff member hired", `${member.name} ${renewal ? "renewed their contract" : "joined the club"} at ${offer.weeklyWage}k per week.`);
    return decision;
  }
  function advanceAIStaff(s, from, to) {
    if (from > to) throw Error("Invalid staff calendar interval");
    const d = /* @__PURE__ */ new Date(`${from}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    while (d.toISOString().slice(0, 10) <= to) {
      const date = d.toISOString().slice(0, 10);
      if (d.getUTCDay() === BALANCE.trainingPrototype.trainingWeekday && (!s.lastAIStaffDate || date > s.lastAIStaffDate)) {
        const activity = runAIStaffWeek(s.world, s.userClubId, date, s.world.seed);
        s.staffActivity = [...activity.reverse(), ...s.staffActivity ?? []].slice(0, BALANCE.staffMarket.maxActivityEntries);
        s.lastAIStaffDate = date;
      }
      d.setUTCDate(d.getUTCDate() + 1);
    }
  }
  function dismissStaff(s, staffId) {
    const member = s.world.staff[staffId], club = s.world.clubs[s.userClubId];
    if (!member || member.clubId !== club.id || !club.staff.includes(staffId)) return { accepted: false, reason: "Staff member does not work for your club." };
    const severance = staffSeverance(member);
    if (club.finances.balance < severance) return { accepted: false, reason: "Insufficient cash to pay severance." };
    club.finances.balance -= severance;
    club.staff = club.staff.filter((id) => id !== staffId);
    member.clubId = null;
    member.contract.endDate = s.currentDate;
    if (!s.world.freeAgentStaff.includes(staffId)) s.world.freeAgentStaff.push(staffId);
    for (const assignment of Object.values(s.scouting ?? {})) if (assignment.scoutId === staffId) assignment.active = false;
    const ledger = s.financeLedger ?? (s.financeLedger = []);
    ledger.unshift({ id: `staff-severance:${staffId}:${s.currentDate}:${ledger.length}`, date: s.currentDate, description: `Staff severance: ${member.name}`, amount: -severance });
    message(s, "Staff member dismissed", `${member.name} left the club; severance was ${severance.toFixed(1)}k.`);
    return { accepted: true };
  }
  function renewPlayerContract(s, playerId, offer) {
    const p = s.world.players[playerId], club = s.world.clubs[s.userClubId];
    if (!p) return { accepted: false, reason: "Player not found." };
    const decision = evaluateRenewal(p, club, club.squad.map((id) => s.world.players[id]).filter(Boolean), club.staff.map((id) => s.world.staff[id]).filter(Boolean), offer);
    if (!decision.accepted) return decision;
    const start = p.contract.endDate > s.currentDate ? p.contract.endDate : s.currentDate, d = /* @__PURE__ */ new Date(`${start}T00:00:00Z`);
    d.setUTCFullYear(d.getUTCFullYear() + offer.years);
    p.contract = { ...p.contract, startDate: s.currentDate, endDate: d.toISOString().slice(0, 10), wage: offer.weeklyWage };
    message(s, "Player contract renewed", `${p.name} renewed at ${offer.weeklyWage}k per week until ${p.contract.endDate}.`);
    return decision;
  }
  function startFacilityProject(s, type) {
    if (!["training", "youth", "stadium"].includes(type)) return { accepted: false, reason: "Invalid facility type." };
    const club = s.world.clubs[s.userClubId], q = projectQuote(club, type);
    if (!q.eligible) return { accepted: false, reason: "This facility is already at its maximum." };
    const projects = s.facilityProjects ?? (s.facilityProjects = []);
    if (projects.some((p) => p.status === "building")) return { accepted: false, reason: "Another project is already in progress." };
    if (club.finances.balance < q.cost) return { accepted: false, reason: "Insufficient cash for this project." };
    const d = /* @__PURE__ */ new Date(`${s.currentDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + BALANCE.facilityProjects.durationDays);
    const project = { id: `${type}:${s.currentDate}`, type, cost: q.cost, startDate: s.currentDate, completionDate: d.toISOString().slice(0, 10), status: "building" };
    club.finances.balance -= q.cost;
    projects.unshift(project);
    (s.financeLedger ?? (s.financeLedger = [])).unshift({ id: `facility:${project.id}`, date: s.currentDate, description: `${type} facility project`, amount: -q.cost });
    message(s, "Facility project started", `${type} project started; expected completion ${project.completionDate}.`);
    return { accepted: true };
  }
  function advanceFacilityProjects(s, to) {
    const club = s.world.clubs[s.userClubId];
    for (const p of s.facilityProjects ?? []) {
      if (p.status !== "building" || p.completionDate > to) continue;
      const q = projectQuote(club, p.type);
      if (p.type === "training") club.facilities.training += q.gain;
      else if (p.type === "youth") club.facilities.youth += q.gain;
      else club.stadium.capacity += q.gain;
      p.status = "complete";
      message(s, "Facility project completed", `${p.type} project completed on ${p.completionDate}.`);
    }
  }
  function generateYouthIntake(s) {
    const youth = s.youth ?? (s.youth = { prospectIds: [], lastIntakeSeason: 0 });
    if (youth.lastIntakeSeason >= s.seasonNumber) return;
    const players = createYouthBatch(s.world, s.world.clubs[s.userClubId], s.seasonNumber, s.world.seed);
    for (const p of players) {
      if (s.world.players[p.id]) throw Error("Youth player ID collision");
    }
    for (const p of players) {
      s.world.players[p.id] = p;
      youth.prospectIds.push(p.id);
    }
    youth.lastIntakeSeason = s.seasonNumber;
    message(s, "Youth intake", `${players.length} academy prospects have joined the youth intake.`);
  }
  function promoteYouth(s, playerId) {
    const youth = s.youth, p = s.world.players[playerId], club = s.world.clubs[s.userClubId];
    if (!youth?.prospectIds.includes(playerId) || !p || p.clubId !== club.id) return { accepted: false, reason: "Prospect not found in your academy." };
    if (club.squad.includes(playerId)) return { accepted: false, reason: "Player is already in the senior squad." };
    const payroll = club.squad.reduce((n, id) => n + (s.world.players[id]?.contract.wage ?? 0), 0) + club.staff.reduce((n, id) => n + (s.world.staff[id]?.contract.wage ?? 0), 0);
    if (payroll + p.contract.wage > club.finances.wageBudget) return { accepted: false, reason: "Insufficient weekly wage budget to promote this player." };
    club.squad.push(playerId);
    youth.prospectIds = youth.prospectIds.filter((id) => id !== playerId);
    message(s, "Youth promotion", `${p.name} has joined the senior squad.`);
    return { accepted: true };
  }
  function releaseYouth(s, playerId) {
    const youth = s.youth, p = s.world.players[playerId];
    if (!youth?.prospectIds.includes(playerId) || !p || p.clubId !== s.userClubId) return { accepted: false, reason: "Prospect not found in your academy." };
    youth.prospectIds = youth.prospectIds.filter((id) => id !== playerId);
    p.clubId = null;
    message(s, "Youth release", `${p.name} has been released from the academy.`);
    return { accepted: true };
  }
  var FORMATIONS = {
    "4-4-2": ["GK", "LB", "CB", "CB", "RB", "LM", "CM", "CM", "RM", "ST", "ST"],
    "4-3-3": ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CM", "LW", "RW", "ST"],
    "4-2-3-1": ["GK", "LB", "CB", "CB", "RB", "CDM", "CDM", "LM", "CAM", "RM", "ST"],
    "3-5-2": ["GK", "CB", "CB", "CB", "LM", "CM", "CDM", "CM", "RM", "ST", "ST"],
    "5-3-2": ["GK", "LWB", "CB", "CB", "CB", "RWB", "CM", "CDM", "CM", "ST", "ST"]
  };
  var DEFAULT_ROLES = { GK: "GK", LB: "FB", CB: "CB", RB: "FB", LWB: "WB", RWB: "WB", CDM: "DM", CM: "B2B", CAM: "AM", LM: "WM", RM: "WM", LW: "WG", RW: "WG", ST: "CF" };
  function defaultLineup(club, world, formation = "4-3-3") {
    const roster = club.squad.map((id) => world.players[id]).filter(Boolean), pool = roster.filter((p) => !p.injury);
    if (pool.length < 11) pool.push(...roster.filter((p) => !!p.injury).slice(0, 11 - pool.length));
    const starters = [];
    for (const position of FORMATIONS[formation] ?? FORMATIONS["4-3-3"]) {
      pool.sort((a, b) => {
        const score2 = (p2) => calculateOverall(p2.attributes, position) + (p2.primaryPosition === position ? 25 : 0) + (p2.positions.find((q) => q.position === position)?.familiarity ?? 0) * 0.1;
        return score2(b) - score2(a);
      });
      const p = pool.shift();
      if (!p) throw new Error("Not enough fit players for a lineup");
      starters.push(p.id);
    }
    return { starters, bench: pool.slice(0, 9).map((p) => p.id) };
  }
  function newCareer(seed2, clubId, managerName, suppliedWorld) {
    const world = suppliedWorld ? structuredClone(suppliedWorld) : generateWorld(seed2);
    if (!world.clubs[clubId]) throw Error("Club not found");
    const lineup = defaultLineup(world.clubs[clubId], world);
    const state2 = { version: SAVE_VERSION, engineVersion: ENGINE_VERSION, world, userClubId: clubId, managerName: managerName.trim() || "Manager", currentDate: world.generatedAt, seasonNumber: 1, results: {}, lineup, inbox: [], settings: { theme: "dark" }, training: { enabled: false, category: "technical", intensity: "normal" }, scouting: {}, international: { tournaments: {} }, transfers: [], financeLedger: [], staffInterviews: {}, staffActivity: [], lastAIStaffDate: world.generatedAt, facilityProjects: [], youth: { prospectIds: [], lastIntakeSeason: 0 } };
    setFormation(state2, "4-3-3");
    generateYouthIntake(state2);
    message(state2, "Welcome to the club", `The board welcomes ${state2.managerName}. A new league season awaits.`);
    return state2;
  }
  function advanceFinances(s, from, to) {
    if (from > to) throw Error("Invalid finance interval");
    const d = /* @__PURE__ */ new Date(`${from.slice(0, 7)}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + 1);
    const ledger = s.financeLedger ?? (s.financeLedger = []), club = s.world.clubs[s.userClubId];
    while (d.toISOString().slice(0, 10) <= to) {
      const date = d.toISOString().slice(0, 10), id = `month:${date.slice(0, 7)}`;
      if (!ledger.some((e) => e.id === id)) {
        const cash = monthlyCashflow(club, club.squad.map((id2) => s.world.players[id2]).filter(Boolean), club.staff.map((id2) => s.world.staff[id2]).filter(Boolean));
        club.finances.balance += cash.net;
        ledger.unshift({ id, date, description: "Monthly sponsorship less player and staff wages", amount: cash.net });
      }
      d.setUTCMonth(d.getUTCMonth() + 1);
    }
  }
  function advanceInternationalCalendar(s, from, to) {
    const previous = s.international ?? { tournaments: {} }, oldWinners = new Set(Object.entries(previous.tournaments).filter(([, t]) => !!t.competition.championId).map(([year]) => year));
    s.international = advanceInternational(previous, from, to, s.world.seed, s.multiWorld);
    for (const [year, t] of Object.entries(s.international.tournaments)) if (t.competition.championId && !oldWinners.has(year)) message(s, "International competition", `${t.competition.championId} won the ${year} international tournament.`);
  }
  function newMultiCareer(seed2, leagueId, clubId, managerName, supplied) {
    const world = supplied ? structuredClone(supplied) : generateMultiLeagueWorld(seed2), league = world.leagues[leagueId];
    if (!league || !league.league.clubs.includes(clubId)) throw Error("Club is not in the selected league");
    const state2 = newCareer(seed2, clubId, managerName, league);
    world.leagues[leagueId] = state2.world;
    state2.multiWorld = world;
    state2.activeLeagueId = leagueId;
    return state2;
  }
  function externalDue(s, f) {
    if (!s.multiWorld?.imported) return f.round === s.world.season.currentRound && !f.played;
    const finalRound = s.world.season.fixtures.every((x) => x.played || x.round === s.world.season.currentRound);
    return !f.played && (f.date <= s.currentDate || finalRound);
  }
  function externalRoundInputs(s) {
    if (!s.multiWorld || !s.activeLeagueId) return [];
    const round = s.world.season.currentRound, result = [];
    for (const id of s.multiWorld.leagueIds) {
      if (id === s.activeLeagueId) continue;
      const world = s.multiWorld.leagues[id];
      const proxy = { ...s, world, userClubId: "", lineup: { starters: [], bench: [] } };
      for (const f of world.season.fixtures.filter((f2) => externalDue(s, f2))) result.push({ leagueId: id, fixtureId: f.id, input: matchInput(proxy, f) });
    }
    return result;
  }
  function applyExternalRound(s, scores) {
    if (!s.multiWorld || !s.activeLeagueId) {
      if (scores.length) throw Error("No multi-league world");
      return;
    }
    const round = s.world.season.currentRound, expected = /* @__PURE__ */ new Map();
    for (const id of s.multiWorld.leagueIds) {
      if (id === s.activeLeagueId) continue;
      for (const fixture of s.multiWorld.leagues[id].season.fixtures.filter((f) => externalDue(s, f))) expected.set(fixture.id, { leagueId: id, fixture });
    }
    if (scores.length !== expected.size || new Set(scores.map((x) => x.fixtureId)).size !== scores.length) throw Error("Incomplete world fixture batch");
    for (const r of scores) {
      const item = expected.get(r.fixtureId);
      if (!item || item.leagueId !== r.leagueId || !Number.isInteger(r.homeScore) || !Number.isInteger(r.awayScore) || r.homeScore < 0 || r.awayScore < 0) throw Error("Invalid world fixture score");
    }
    for (const r of scores) {
      const f = expected.get(r.fixtureId).fixture;
      f.played = true;
      f.homeScore = r.homeScore;
      f.awayScore = r.awayScore;
    }
    for (const id of s.multiWorld.leagueIds) if (id !== s.activeLeagueId) s.multiWorld.leagues[id].season.currentRound = s.multiWorld.leagues[id].season.fixtures.find((f) => !f.played)?.round ?? round + 1;
  }
  function message(s, subject, body) {
    s.inbox.unshift({ id: `message-${s.seasonNumber}-${s.inbox.length + 1}`, date: s.currentDate, subject, body, read: false });
  }
  function formationTactics(t, formation, ids) {
    const slots = FORMATIONS[formation];
    if (!slots || ids.length !== slots.length || new Set(ids).size !== ids.length) throw Error("Choose a valid formation with eleven active players");
    const next = structuredClone(t);
    next.formation = formation;
    next.playerRoles = {};
    ids.forEach((id, i) => {
      const position = slots[i];
      next.playerRoles[id] = { playerId: id, position, role: DEFAULT_ROLES[position], duty: "support" };
    });
    return next;
  }
  function setFormation(s, formation) {
    const slots = FORMATIONS[formation];
    if (!slots) throw Error("Unsupported formation");
    const t = s.world.clubs[s.userClubId].tactics;
    t.formation = formation;
    t.playerRoles = {};
    s.lineup.starters.forEach((id, i) => {
      const position = slots[i];
      t.playerRoles[id] = { playerId: id, position, role: DEFAULT_ROLES[position], duty: "support" };
    });
  }
  function changeSelection(s, outId, inId) {
    const idx = s.lineup.starters.indexOf(outId), b = s.lineup.bench.indexOf(inId);
    if (idx < 0 || b < 0) throw Error("Choose a starter and a bench player");
    const old = s.world.clubs[s.userClubId].tactics.playerRoles[outId];
    s.lineup.starters[idx] = inId;
    s.lineup.bench[b] = outId;
    delete s.world.clubs[s.userClubId].tactics.playerRoles[outId];
    s.world.clubs[s.userClubId].tactics.playerRoles[inId] = { ...old, playerId: inId };
  }
  function table(s) {
    const rows = s.world.league.clubs.map((clubId) => ({ clubId, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0, form: [] }));
    const map = Object.fromEntries(rows.map((r) => [r.clubId, r]));
    for (const f of s.world.season.fixtures) {
      if (!f.played || f.homeScore === void 0 || f.awayScore === void 0) continue;
      const h2 = map[f.homeClubId], a = map[f.awayClubId];
      h2.played++;
      a.played++;
      h2.gf += f.homeScore;
      h2.ga += f.awayScore;
      a.gf += f.awayScore;
      a.ga += f.homeScore;
      if (f.homeScore > f.awayScore) {
        h2.won++;
        h2.points += 3;
        a.lost++;
        h2.form.push("W");
        a.form.push("L");
      } else if (f.homeScore < f.awayScore) {
        a.won++;
        a.points += 3;
        h2.lost++;
        a.form.push("W");
        h2.form.push("L");
      } else {
        h2.drawn++;
        a.drawn++;
        h2.points++;
        a.points++;
        h2.form.push("D");
        a.form.push("D");
      }
    }
    return rows.sort((a, b) => b.points - a.points || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || s.world.clubs[a.clubId].name.localeCompare(s.world.clubs[b.clubId].name));
  }
  function nextRound(s) {
    const first = s.world.season.fixtures.find((f) => !f.played);
    return first ? s.world.season.fixtures.filter((f) => f.round === first.round && !f.played) : [];
  }
  function userFixture(s) {
    return nextRound(s).find((f) => f.homeClubId === s.userClubId || f.awayClubId === s.userClubId);
  }
  function advance(s) {
    const f = userFixture(s);
    if (!f) return void 0;
    while (s.currentDate < f.date) {
      const previousDate = s.currentDate;
      const d = /* @__PURE__ */ new Date(s.currentDate + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() + 1);
      s.currentDate = d.toISOString().slice(0, 10);
      for (const p of Object.values(s.world.players)) {
        p.condition = Math.min(100, p.condition + 1.2);
        if (p.injury) {
          const days = Math.floor((Date.parse(s.currentDate + "T00:00:00Z") - Date.parse(p.injury.date + "T00:00:00Z")) / 864e5);
          p.injury.weeksOut = Math.max(0, Math.ceil((7 - days) / 7));
          if (days >= 7) p.injury = null;
        }
      }
      advanceFacilityProjects(s, s.currentDate);
      if (s.training?.enabled && d.getUTCDay() === BALANCE.trainingPrototype.trainingWeekday) {
        const club = s.world.clubs[s.userClubId], staff = club.staff.map((id) => s.world.staff[id]).filter(Boolean);
        let trained = 0, injured = 0, gain = 0;
        for (const id of club.squad) {
          const p = s.world.players[id];
          if (!p || p.injury) continue;
          const result = trainWeek(p, staff, { category: s.training.category, intensity: s.training.intensity, facilities: club.facilities.training, date: s.currentDate, seed: hash4(`${s.world.seed}:${s.currentDate}:${id}`) });
          s.world.players[id] = result.player;
          trained++;
          gain += result.attributeGain;
          if (result.injured) injured++;
        }
        const report2 = `${trained} players trained \xB7 ${gain.toFixed(1)} total attribute points \xB7 ${injured} new injuries.`;
        s.training.lastReport = report2;
        message(s, "Weekly training report", report2);
      }
      advanceInternationalCalendar(s, previousDate, s.currentDate);
      advanceFinances(s, previousDate, s.currentDate);
      advanceAIStaff(s, previousDate, s.currentDate);
      if (d.getUTCDay() === BALANCE.trainingPrototype.trainingWeekday && s.scouting) {
        let visits = 0;
        for (const [id, k] of Object.entries(s.scouting)) {
          if (!k.active || !s.world.players[id] || !s.world.staff[k.scoutId] || k.viewings >= BALANCE.scoutingPrototype.maxViewings) continue;
          const next = recordViewing(k);
          s.scouting[id] = { ...next, active: next.viewings < BALANCE.scoutingPrototype.maxViewings };
          visits++;
        }
        if (visits) message(s, "Scouting update", `${visits} scouting assignment${visits === 1 ? "" : "s"} updated.`);
      }
    }
    return f;
  }
  function hash4(str) {
    let h2 = 2166136261;
    for (const c of str) {
      h2 ^= c.charCodeAt(0);
      h2 = Math.imul(h2, 16777619);
    }
    return h2 >>> 0;
  }
  function teamInput(s, id) {
    const club = s.world.clubs[id];
    let selection = id === s.userClubId ? s.lineup : defaultLineup(club, s.world, club.tactics.formation);
    if (selection.starters.some((pid) => s.world.players[pid].injury)) {
      selection = defaultLineup(club, s.world, club.tactics.formation);
      if (id === s.userClubId) {
        s.lineup = selection;
        setFormation(s, club.tactics.formation);
      }
    }
    const tactics = structuredClone(club.tactics);
    if (id !== s.userClubId && FORMATIONS[tactics.formation]) {
      const slots = FORMATIONS[tactics.formation];
      tactics.playerRoles = {};
      selection.starters.forEach((pid, i) => {
        const position = slots[i];
        tactics.playerRoles[pid] = { playerId: pid, position, role: DEFAULT_ROLES[position], duty: "support" };
      });
    }
    return { club, starters: selection.starters.map((p) => s.world.players[p]), bench: selection.bench.map((p) => s.world.players[p]), tactics };
  }
  function matchInput(s, f) {
    return { seed: hash4(`${s.world.seed}-${s.seasonNumber}-${f.id}`), home: teamInput(s, f.homeClubId), away: teamInput(s, f.awayClubId), ai: true, aiSides: f.homeClubId === s.userClubId ? ["away"] : f.awayClubId === s.userClubId ? ["home"] : ["home", "away"] };
  }
  function recordMatch(s, fid, r) {
    const f = s.world.season.fixtures.find((x) => x.id === fid);
    if (!f || f.played) throw Error("Fixture missing or already played");
    if (r.homeId !== f.homeClubId || r.awayId !== f.awayClubId) throw Error("Result does not match fixture");
    f.played = true;
    f.homeScore = r.homeScore;
    f.awayScore = r.awayScore;
    f.matchId = f.id;
    if (f.homeClubId === s.userClubId) {
      const club = s.world.clubs[s.userClubId], receipts = gateReceipts(club);
      club.finances.balance += receipts;
      (s.financeLedger ?? (s.financeLedger = [])).unshift({ id: `gate:${f.id}`, date: s.currentDate, description: `Matchday gate: ${s.world.clubs[f.awayClubId].name}`, amount: receipts });
    }
    s.results[f.id] = f.homeClubId === s.userClubId || f.awayClubId === s.userClubId ? r : { ...r, events: [] };
    for (const [pid, stats] of Object.entries(r.players)) {
      const p = s.world.players[pid];
      if (!p || stats.minutes <= 0) continue;
      const old = p.stats.appearances;
      p.stats.appearances++;
      p.stats.minutes += Math.round(stats.minutes);
      p.stats.goals += stats.goals;
      p.stats.assists += stats.assists;
      p.stats.yellowCards += stats.yellowCards;
      p.stats.redCards += stats.redCards;
      p.stats.averageRating = (p.stats.averageRating * old + stats.rating) / (old + 1);
      p.form = Math.max(-10, Math.min(10, (stats.rating - 6.5) * 3));
      p.condition = Math.max(30, p.condition - stats.minutes * 0.16);
      p.morale = Math.max(0, Math.min(100, p.morale + (stats.rating - 6.5)));
    }
    for (const e of r.events.filter((e2) => e2.type === "injury" && e2.playerId)) {
      const p = s.world.players[e.playerId];
      if (p) {
        p.injury = { type: "knock", bodyPart: "unspecified", severity: 10, weeksOut: 1, date: s.currentDate };
        if (p.clubId === s.userClubId) message(s, "Injury news", `${p.name} picked up an injury and is expected to miss a week.`);
      }
    }
    if (f.homeClubId === s.userClubId || f.awayClubId === s.userClubId) message(s, "Match report", `${s.world.clubs[f.homeClubId].name} ${r.homeScore}\u2013${r.awayScore} ${s.world.clubs[f.awayClubId].name}.`);
  }
  function finishRound(s) {
    s.world.season.currentRound++;
  }
  function seasonOver(s) {
    return s.world.season.fixtures.every((f) => f.played);
  }
  function startNextSeason(s) {
    if (!seasonOver(s)) throw Error("Season not finished");
    const champion = table(s)[0], championName = s.world.clubs[champion.clubId].name, old = s.world.season, year = Number(old.year.slice(0, 4)) + 1, nextSeason = s.seasonNumber + 1;
    if (s.multiWorld && s.multiWorld.leagueIds.some((id) => s.multiWorld.leagues[id].season.fixtures.some((f) => !f.played || f.homeScore === void 0 || f.awayScore === void 0))) throw Error("World league season not complete");
    const worldEnd = s.multiWorld?.imported ? Math.max(...s.multiWorld.leagueIds.flatMap((id) => s.multiWorld.leagues[id].season.fixtures.map((f) => Date.parse(f.date + "T00:00:00Z")))) : Date.parse(s.currentDate + "T00:00:00Z");
    const endDate = new Date(worldEnd).toISOString().slice(0, 10), provisional = `${year}-08-01`, nextStart = s.multiWorld?.imported ? endDate > s.currentDate ? endDate : s.currentDate : provisional;
    if (s.currentDate <= nextStart) {
      advanceInternationalCalendar(s, s.currentDate, nextStart);
      advanceFinances(s, s.currentDate, nextStart);
      advanceAIStaff(s, s.currentDate, nextStart);
      advanceFacilityProjects(s, nextStart);
    }
    const rolled = s.multiWorld ? rolloverDirectWorld(s.multiWorld) : void 0;
    if (rolled) {
      const nextLeagueId = rolled.leagueIds.find((id) => rolled.leagues[id].league.clubs.includes(s.userClubId));
      if (!nextLeagueId) throw Error("User club missing after world rollover");
      s.multiWorld = rolled;
      s.activeLeagueId = nextLeagueId;
      s.world = rolled.leagues[nextLeagueId];
      for (const assignment of Object.values(s.scouting ?? {})) if (!s.world.players[assignment.playerId] || !s.world.staff[assignment.scoutId]) assignment.active = false;
    } else {
      const nextDate = (date) => {
        const d = /* @__PURE__ */ new Date(date + "T00:00:00Z");
        d.setUTCFullYear(d.getUTCFullYear() + 1);
        return d.toISOString().slice(0, 10);
      };
      const fixtures = old.fixtures.map((f) => ({ id: `s${nextSeason}-${f.round}-${f.id}`, homeClubId: f.awayClubId, awayClubId: f.homeClubId, date: nextDate(f.date), competition: "league", round: f.round, played: false }));
      s.world.season = { id: `season-${nextSeason}`, year: `${year}/${String((year + 1) % 100).padStart(2, "0")}`, leagueId: old.leagueId, fixtures, currentRound: 1 };
    }
    s.seasonNumber = nextSeason;
    s.results = {};
    s.currentDate = nextStart;
    const worlds = s.multiWorld ? Object.values(s.multiWorld.leagues) : [s.world];
    for (const w of worlds) for (const p of Object.values(w.players)) {
      p.age++;
      const rate = p.age <= BALANCE.match.careerYouthAge ? BALANCE.match.careerYouthGrowth : p.age >= BALANCE.match.careerDeclineAge ? -BALANCE.match.careerDecline : 0;
      for (const key of Object.keys(p.attributes)) p.attributes[key] = Math.max(1, Math.min(100, p.attributes[key] + rate));
      p.currentAbility = calculateOverall(p.attributes, p.primaryPosition);
      p.potentialAbility = Math.max(p.currentAbility, p.potentialAbility);
      p.stats = { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0, averageRating: 0 };
    }
    generateYouthIntake(s);
    message(s, "New season", `${championName} were champions last season. The new campaign begins.`);
  }
  function roleFor(s, id, role, duty) {
    const r = s.world.clubs[s.userClubId].tactics.playerRoles[id];
    if (r) {
      r.role = role;
      r.duty = duty;
    }
  }

  // src/ui/pitch.ts
  var esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function token(p, position, number2, shirt, selected = false, role, rating, interactive = true) {
    const familiar = p.positions.find((x) => x.position === position)?.familiarity ?? 0;
    const condition = p.injury ? "bad" : p.condition >= 80 ? "fit" : p.condition >= 65 ? "tired" : "bad", label = `${p.name}, ${position}, condition ${Math.round(p.condition)} percent${rating !== void 0 ? `, match rating ${rating === null ? "not yet rated" : rating.toFixed(1)}` : ""}`;
    const inner = `<span class="token-face ${condition}">${avatar(p.id, p.name, p.age, "medium", shirt)}<b>${number2}</b>${familiar < 65 || role && roleScore(p, role) < p.currentAbility - 12 ? '<i class="warn" title="Position or role fit">!</i>' : ""}</span><span class="token-name">${esc(p.name.split(" ").slice(-1)[0] || p.name)}</span><small>${position}</small>${rating !== void 0 ? `<span class="live-token-rating" aria-label="Match rating ${rating === null ? "not yet available" : rating.toFixed(1)}">${rating === null ? "\u2014" : rating.toFixed(1)}</span>` : ""}`;
    return interactive ? `<button type="button" class="pitch-token ${selected ? "token-selected" : ""}" data-action="token" data-value="${esc(p.id)}" draggable="true" aria-label="${esc(label)}">${inner}</button>` : `<div class="pitch-token" role="img" aria-label="${esc(label)}">${inner}</div>`;
  }
  function pitch(s, selected = "", ids = s.lineup.starters, override, liveRatings) {
    const c = s.world.clubs[s.userClubId], t = override ?? c.tactics, slots = FORMATIONS[t.formation] ?? FORMATIONS["4-3-3"];
    const list = ids.map((id, i) => {
      const p = s.world.players[id], position = t.playerRoles[id]?.position ?? slots[i] ?? p.primaryPosition;
      return { p, position, i };
    });
    return `<div class="pitch ${liveRatings ? "live-match-pitch" : ""}" aria-label="Tactical formation"><div class="pitch-half"></div><div class="pitch-circle"></div><div class="penalty top"></div><div class="penalty bottom"></div><div class="goal top"></div><div class="goal bottom"></div><div class="press-zone" style="height:${Math.max(8, t.pressingIntensity * 0.4)}%"></div><div class="def-line" style="top:${78 - t.defensiveLine * 0.45}%"><span>Defensive line</span></div><div class="width-arrow" style="width:${25 + t.width * 0.65}%">\u2190 &nbsp; WIDTH &nbsp; \u2192</div>${list.map((x) => {
      const same = list.filter((z) => z.position === x.position), index = same.indexOf(x), pt = BALANCE.match.slotPositions[x.position], lane = index - (same.length - 1) / 2, left = Math.max(8, Math.min(92, (pt.y + lane * BALANCE.match.shapeSlotSpacing) / BALANCE.match.pitchWidth * 100)), top = Math.max(16, Math.min(86, (1 - pt.x / BALANCE.match.pitchLength) * 100));
      return `<div class="token-position" style="left:${left}%;top:${top}%">${token(x.p, x.position, x.i + 1, c.colors.primary, x.p.id === selected, t.playerRoles[x.p.id]?.role, liveRatings ? liveRatings[x.p.id]?.minutes ? liveRatings[x.p.id].rating : null : void 0, !liveRatings)}</div>`;
    }).join("")}</div>`;
  }

  // src/game/diagnostics.ts
  var last = null;
  var strategy = "not yet selected";
  var preferMain = false;
  try {
    preferMain = localStorage.getItem("manager-main-thread") === "true";
  } catch {
  }
  function mainThreadPreferred() {
    return preferMain;
  }
  function setMainThreadPreferred(value) {
    preferMain = value;
    strategy = "not yet selected";
    try {
      localStorage.setItem("manager-main-thread", String(value));
    } catch {
    }
  }
  function setStrategy(value) {
    strategy = value;
  }
  function report(step, error, status = "error") {
    const e = error instanceof Error ? error : new Error(String(error));
    last = { step, message: e.message, stack: e.stack || "(no stack provided)", time: (/* @__PURE__ */ new Date()).toISOString(), status };
    globalThis.dispatchEvent(new CustomEvent("manager-diagnostic", { detail: last }));
    return last;
  }
  function diagnostics() {
    return { browser: navigator.userAgent, loading: location.protocol, origin: location.origin, workers: typeof Worker !== "undefined", blob: typeof Blob !== "undefined" && typeof URL.createObjectURL === "function", strategy, mainThreadPreferred: preferMain, lastError: last };
  }

  // src/simulation/match/coordinates.ts
  function attacksRight(side2, half) {
    return side2 === "home" === (half === 1);
  }
  function toAttacking(p, side2, half) {
    return attacksRight(side2, half) ? { ...p } : { x: BALANCE.match.pitchLength - p.x, y: BALANCE.match.pitchWidth - p.y };
  }
  function fromAttacking(p, side2, half) {
    return toAttacking(p, side2, half);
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
      for (const side2 of ["home", "away"]) input[side2].starters.forEach((player2, i) => {
        const tactical = (input[side2].tactics ?? input[side2].club.tactics).playerRoles[player2.id];
        const slot = tactical?.position ?? player2.primaryPosition;
        const base = { ...SLOT[slot] };
        base.y = clamp3(base.y + (i % B.legacyLiterals.setup.value01 - 1) * B.legacyLiterals.setup.value02, 2, B.pitchWidth - 2);
        players.push({ player: player2, side: side2, position: fromAttacking(base, side2, 1), velocity: { x: 0, y: 0 }, stamina: clamp3(player2.condition, B.minEnergy, B.initialEnergy), morale: player2.morale, role: tactical?.role ?? player2.role, duty: tactical?.duty ?? "support", slot, yellows: 0, red: false, injured: false, active: true });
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
      if (p.slot !== "GK" && peers.includes(p)) base.y = clamp3(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);
      return base;
    }
    active(side2) {
      return this.state.players.filter((p) => p.side === side2 && p.active && !p.red && !p.injured);
    }
    event(type, side2, p, outcome, key = false, data, target) {
      const e = { id: `event-${this.result.events.length + 1}`, matchTime: this.state.time, type, key };
      if (side2) e.teamId = this.input[side2].club.id;
      if (p) e.playerId = p.player.id;
      if (target) e.targetPlayerId = target.player.id;
      e.position = { ...p?.position ?? this.state.ball.position };
      if (outcome) e.outcome = outcome;
      if (data) e.data = data;
      this.result.events.push(e);
      if (key) this.keyCounter++;
    }
    kickoff(side2) {
      this.ballFlight = void 0;
      this.goalRestart = void 0;
      this.pendingShot = void 0;
      const team = this.active(side2);
      const p = team.find((x) => x.slot === "ST") ?? team[0];
      if (p) {
        p.position = { x: B.pitchLength / 2, y: B.pitchWidth / 2 };
        this.state.ball.ownerId = p.player.id;
        this.state.ball.position = this.carriedBallPoint(p);
      }
      this.state.phase = "kick-off";
      this.event("kickoff", side2, p);
      this.nextDecision = this.state.time + B.decisionInterval;
    }
    owner() {
      return this.state.players.find((p) => p.player.id === this.state.ball.ownerId && p.active && !p.red && !p.injured);
    }
    /** Visible carry position, following movement or facing the attacking goal when stationary. */
    carriedBallPoint(p) {
      const v = Math.hypot(p.velocity.x, p.velocity.y), forward = fromAttacking({ x: B.pitchLength, y: B.pitchWidth / 2 }, p.side, this.state.half), dx = v > B.ballCarryMinSpeed ? p.velocity.x / v : forward.x > p.position.x ? 1 : -1, dy = v > B.ballCarryMinSpeed ? p.velocity.y / v : 0;
      let point = { x: clamp3(p.position.x + dx * B.ballCarryOffset, 0, B.pitchLength), y: clamp3(p.position.y + dy * B.ballCarryOffset, 0, B.pitchWidth) };
      if (dist(point, p.position) < B.ballCarryOffset * B.ballCarryMinSeparationFactor) {
        const cx = B.pitchLength / 2 - p.position.x, cy = B.pitchWidth / 2 - p.position.y, centre = Math.hypot(cx, cy) || 1;
        point = { x: clamp3(p.position.x + cx / centre * B.ballCarryOffset, 0, B.pitchLength), y: clamp3(p.position.y + cy / centre * B.ballCarryOffset, 0, B.pitchWidth) };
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
      return clamp3(n / B.pressureScale, 0, 1);
    }
    contextual(p) {
      const a = p.player;
      const fit = a.positions.find((x) => x.position === p.slot)?.familiarity ?? 0;
      const weather = clamp3(this.input.weather ?? N, 0, N), pitch2 = clamp3(this.input.pitch ?? N, 0, N);
      return 1 - B.fitPenalty * (N - fit) / N + (p.side === "home" ? B.homeAdvantage : 0) + (p.morale - B.legacyLiterals.contextual.value01) / N * B.initialMoraleScale + a.form * B.formScale + (a.sharpness - N) / N * B.sharpnessScale - (N - p.stamina) / N * B.fatigueAccuracyPenalty - (N - weather) / N * B.weatherPenalty - (N - pitch2) / N * B.pitchPenalty + (this.lastScorer === p.side && this.state.time - this.lastGoal < B.momentumDuration ? B.momentumBoost : 0);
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
        if (p.slot !== "GK") base.y = clamp3(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);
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
          x = clamp3(base.x + (relBall.x - base.x) * B.keeperBallDepthFactor, B.keeperMinDepth, B.keeperMaxDepth);
          y = clamp3(B.pitchWidth / 2 + (relBall.y - B.pitchWidth / 2) * B.keeperBallLateralFactor, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange);
        }
        let target = fromAttacking({ x: clamp3(x, 1, B.pitchLength - 1), y: clamp3(y, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        const pressing = !keeper && !!owner && owner.side !== p.side && dist(p.position, owner.position) < B.pressDistance * (t.pressingIntensity / N) * (p.player.attributes.workRate / N) * (p.stamina / N) && dist(target, owner.position) < B.shapePressMaxDistance;
        if (pressing) target = owner.position;
        if (owner === p && !keeper) {
          const attacking = toAttacking(p.position, p.side, this.state.half);
          target = fromAttacking({ x: Math.min(B.pitchLength - 2, attacking.x + B.legacyLiterals.move.value11), y: clamp3(attacking.y + (B.pitchWidth / 2 - attacking.y) * B.legacyLiterals.move.value12, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        }
        const dx = target.x - p.position.x, dy = target.y - p.position.y, d = Math.hypot(dx, dy), energy = B.minEnergySpeed + (1 - B.minEnergySpeed) * p.stamina / N;
        const speed2 = (B.minSpeed + B.paceSpeed * p.player.attributes.pace / N) * energy, accel = (B.minAcceleration + B.paceAcceleration * p.player.attributes.pace / N) * energy;
        const desired = d ? Math.min(speed2, d / B.tick) : 0, vx = d ? dx / d * desired : 0, vy = d ? dy / d * desired : 0;
        const dvx = vx - p.velocity.x, dvy = vy - p.velocity.y, delta = Math.hypot(dvx, dvy), limit = accel * B.tick, factor = delta > limit ? limit / delta : 1;
        p.velocity.x += dvx * factor;
        p.velocity.y += dvy * factor;
        p.position.x = clamp3(p.position.x + p.velocity.x * B.tick, 0, B.pitchLength);
        p.position.y = clamp3(p.position.y + p.velocity.y * B.tick, 0, B.pitchWidth);
        if (keeper) {
          const before = toAttacking(p.position, p.side, this.state.half), bounded = { x: clamp3(before.x, B.keeperMinDepth, B.keeperMaxDepth), y: clamp3(before.y, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange) };
          if (bounded.x !== before.x || bounded.y !== before.y) {
            p.position = fromAttacking(bounded, p.side, this.state.half);
            p.velocity = { x: 0, y: 0 };
          }
        }
        const ps = this.result.players[p.player.id];
        ps.minutes += B.tick / B.legacyLiterals.move.value13;
        ps.distanceCovered += Math.hypot(p.velocity.x, p.velocity.y) * B.tick;
        p.stamina = clamp3(p.stamina - (B.drainBase + B.drainSpeed * Math.hypot(p.velocity.x, p.velocity.y) / speed2 + (B.drainPress * (pressing ? t.pressingIntensity / N : 0) + B.pressingAlwaysCost * t.pressingIntensity / N)) * (B.legacyLiterals.move.value14 + p.player.attributes.workRate / N * B.legacyLiterals.move.value15) * B.tick * (B.legacyLiterals.move.value16 - p.player.attributes.stamina / N * B.legacyLiterals.move.value17), B.minEnergy, N);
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
      const target = team.reduce((best2, q) => {
        const r = toAttacking(q.position, p.side, this.state.half);
        const score2 = r.x - rel.x - dist(q.position, p.position) * B.legacyLiterals.decision.value02 - this.pressure(q) * B.legacyLiterals.decision.value03;
        return score2 > best2.score ? { p: q, score: score2 } : best2;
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
        const matchupFactor = clamp3(1 + B.paceLineFactor * (attackPace - defenderPace) / N * opponentTactic.defensiveLine / N + B.widthMismatchFactor * (tactic.width / N * (N - opponentTactic.width) / N - B.widthNeutral), 0, 2);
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
        const success2 = this.rng.chance(clamp3(B.legacyLiterals.decision.value21 + (attack - def) / N * B.duelSkill - pressure * B.legacyLiterals.decision.value22, B.legacyLiterals.decision.value23, B.legacyLiterals.decision.value24));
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
      const interceptor = opponents.reduce((best2, q) => dist(q.position, target.position) < dist(best2.position, target.position) ? q : best2, opponents[0]);
      const nearest = dist(interceptor.position, target.position), intercept = clamp3((B.legacyLiterals.decision.value26 - nearest) / B.legacyLiterals.decision.value27, 0, 1);
      const defensiveSkill = (interceptor.player.attributes.positioning + interceptor.player.attributes.anticipation) / 2;
      const pressSkill = (a.technique + a.passing) / 2;
      const pressPenalty = B.pressSkillFactor * opponentTactic.pressingIntensity / N * (B.pressSkillBaseline - pressSkill) / N;
      const chance = clamp3((B.passBase - pressPenalty + B.passSkill * (a.passing + a.technique + target.player.attributes.firstTouch) / (B.legacyLiterals.decision.value28 * N) - distance * B.passDistancePenalty - pressure * B.passPressurePenalty - intercept * B.interceptionPenalty - (defensiveSkill - B.skillBaseline) / N * B.passDefenderSkill) * this.contextual(p), B.legacyLiterals.decision.value29, B.legacyLiterals.decision.value30);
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
      const xg = clamp3(B.shotBase * Math.exp(-B.shotDistanceDecay * distance) * (B.shotSkillBase + B.shotSkillScale * finishing / N) * (1 - pressure * B.shotPressurePenalty) * angleFactor * typeFactor, B.shotMinXg, B.shotMaxXg);
      const goalProbability = clamp3(xg * Math.exp((finishing - keeperQuality) * B.qualityShotFactor) * this.contextual(p), B.shotMinXg, B.shotMaxXg);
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
      const defenders = this.active(other(p.side)), blocker = defenders.length ? defenders.reduce((best2, q) => dist(q.position, p.position) < dist(best2.position, p.position) ? q : best2, defenders[0]) : void 0;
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
      const strict = clamp3((this.input.refereeStrictness ?? B.legacyLiterals.incidents.value01) / B.legacyLiterals.incidents.value02, B.legacyLiterals.incidents.value03, B.legacyLiterals.incidents.value04);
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
          const replacement = bench.reduce((best2, q) => fit(q) > fit(best2) ? q : best2, bench[0]);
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
      const offset = track.frameCount * track.stride;
      if (offset + track.stride > this.snapshotBuffer.length) {
        const grown = new Float32Array(this.snapshotBuffer.length * 2);
        grown.set(this.snapshotBuffer);
        this.snapshotBuffer = grown;
      }
      this.state.players.forEach((p, i) => {
        this.snapshotBuffer[offset + i * 2] = p.active && !p.red && !p.injured ? p.position.x : NaN;
        this.snapshotBuffer[offset + i * 2 + 1] = p.active && !p.red && !p.injured ? p.position.y : NaN;
      });
      this.snapshotBuffer[offset + B.snapshotBallX] = this.state.ball.position.x;
      this.snapshotBuffer[offset + B.snapshotBallY] = this.state.ball.position.y;
      track.frameCount++;
      track.frames = this.snapshotBuffer.subarray(0, track.frameCount * track.stride);
    }
    tick() {
      if (this.state.phase === "full-time") return;
      this.state.time += B.tick;
      this.move();
      this.incidents();
      if (this.pendingShot && this.state.time >= this.pendingShot.at) {
        const pending2 = this.pendingShot;
        this.pendingShot = void 0;
        const recipient = pending2.recipientId ? this.state.players.find((p) => p.player.id === pending2.recipientId && p.active && !p.red && !p.injured) : void 0;
        this.resolveShot(pending2.shot, recipient);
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
            p.stamina = clamp3(p.stamina + B.halfTimeRecovery * (p.player.attributes.stamina + p.player.hidden.professionalism) / (2 * N), 0, N);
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
      const h2 = this.result.stats.home, a = this.result.stats.away, total = this.possessionTicks.home + this.possessionTicks.away;
      const hp = total ? N * this.possessionTicks.home / total : N / 2;
      return { home: { ...h2, possession: hp, passAccuracy: h2.passes ? N * h2.passesCompleted / h2.passes : 0 }, away: { ...a, possession: N - hp, passAccuracy: a.passes ? N * a.passesCompleted / a.passes : 0 } };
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
    applyTactics(side2, tactics) {
      this.requireSide(side2);
      this.state.tactics[side2] = structuredClone(tactics);
      for (const p of this.state.players) {
        const role = tactics.playerRoles[p.player.id];
        if (p.side === side2 && role) {
          p.slot = role.position;
          p.role = role.role;
          p.duty = role.duty;
        }
      }
    }
    makeSubstitution(side2, outId, inId) {
      this.requireSide(side2);
      if (this.state.phase === "full-time") throw new Error("Match is over");
      if (this.state.subsRemaining[side2] <= 0) throw new Error("No substitutions remaining");
      const index = this.state.players.findIndex((p) => p.side === side2 && p.player.id === outId && p.active && !p.red), benchIndex = this.benches[side2].findIndex((p) => p.id === inId);
      if (index < 0 || benchIndex < 0) throw new Error("Invalid substitution: player must be active and replacement on bench");
      const out = this.state.players[index], incoming = this.benches[side2].splice(benchIndex, 1)[0];
      const replacement = { ...out, player: incoming, stamina: incoming.condition, morale: incoming.morale, yellows: 0, red: false, injured: false, active: true, velocity: { x: 0, y: 0 } };
      const roles = this.state.tactics[side2].playerRoles, assignment = roles[outId];
      delete roles[outId];
      roles[inId] = assignment ? { ...assignment, playerId: inId } : { playerId: inId, position: out.slot, role: out.role, duty: out.duty };
      this.state.players[index] = replacement;
      if (this.result.snapshots) {
        const track = this.result.snapshots;
        const header = { startFrame: track.frameCount, playerIds: this.state.players.map((p) => p.player.id) };
        if (track.identityHeaders[track.identityHeaders.length - 1]?.startFrame === header.startFrame) track.identityHeaders[track.identityHeaders.length - 1] = header;
        else track.identityHeaders.push(header);
      }
      this.state.subsRemaining[side2]--;
      this.additional += B.substitutionDelay;
      if (this.state.ball.ownerId === outId) this.state.ball.ownerId = inId;
      if (this.ballFlight?.targetId === outId) this.ballFlight.targetId = inId;
      if (this.pendingShot?.recipientId === outId) this.pendingShot.recipientId = inId;
      this.event("substitution", side2, out, "replaced", true, { incomingId: inId });
    }
    changeRole(playerId, role) {
      const p = this.state.players.find((x) => x.player.id === playerId && x.active);
      if (!p) throw new Error("Player not active");
      p.role = role;
      const roles = this.state.tactics[p.side].playerRoles;
      roles[playerId] = { playerId, position: p.slot, role, duty: p.duty };
    }
    teamTalk(side2, type) {
      this.requireSide(side2);
      const effect = type === "demand" ? -B.talkEffect : B.talkEffect;
      for (const p of this.active(side2)) p.morale = clamp3(p.morale + effect, 0, N);
      this.event("team-talk", side2, void 0, type, false, { moraleEffect: effect });
      return effect;
    }
    requireSide(side2) {
      if (side2 !== "home" && side2 !== "away") throw new Error("Invalid side");
    }
    ai() {
      for (const side2 of ["home", "away"]) {
        if (this.input.aiSides && !this.input.aiSides.includes(side2)) continue;
        const team = this.active(side2), tired = team.filter((p) => p.slot !== "GK").sort((a, b) => a.stamina - b.stamina)[0], bench = this.benches[side2];
        if (tired && tired.stamina < B.substitutionEnergy && bench.length && this.state.subsRemaining[side2]) this.makeSubstitution(side2, tired.player.id, bench[0].id);
        const lead = side2 === "home" ? this.state.homeScore - this.state.awayScore : this.state.awayScore - this.state.homeScore;
        const minute = this.state.time / B.legacyLiterals.ai.value01;
        if (lead < 0 && minute > B.chaseMinute || lead > 0 && minute > B.protectMinute) {
          const t = structuredClone(this.state.tactics[side2]);
          t.mentality = lead < 0 ? "attacking" : "defensive";
          this.applyTactics(side2, t);
        }
      }
    }
  };

  // src/game/workerClient.ts
  var remembered;
  function resetWorkerStrategy() {
    remembered = void 0;
  }
  var yieldUI = () => new Promise((resolve) => setTimeout(resolve, 0));
  async function runSliced(engine, end, stopOnKey = false) {
    const initial = engine.result.events.length;
    let clock = performance.now();
    while (engine.state.phase !== "full-time" && engine.state.time < end) {
      engine.runUntil(Math.min(end, engine.state.time + 0.5));
      if (stopOnKey && engine.result.events.slice(initial).some((e) => e.key)) break;
      if (performance.now() - clock >= 8) {
        await yieldUI();
        clock = performance.now();
      }
    }
  }
  var LocalEngine = class {
    constructor() {
      this.offset = 0;
    }
    view() {
      if (!this.engine) throw Error("No match started");
      const e = this.engine, events = e.result.events.slice(this.offset);
      this.offset = e.result.events.length;
      return structuredClone({ state: e.state, stats: e.liveStats(), players: e.livePlayers(), events, result: e.state.phase === "full-time" ? e.finish() : void 0 });
    }
    async execute(command, progress) {
      const { type, fields: f } = command;
      if (type === "batch-fast") {
        const results = [];
        for (const item of f.inputs) {
          const r = simulateFast(item.input);
          results.push({ leagueId: item.leagueId, fixtureId: item.fixtureId, homeScore: r.homeScore, awayScore: r.awayScore });
          if (results.length % BALANCE.worldCompetitions.fastBatchProgressEvery === 0 || results.length === f.inputs.length) {
            progress?.(results.length, f.inputs.length);
            await yieldUI();
          }
        }
        return results;
      }
      if (type === "batch") {
        const results = [];
        for (const item of f.inputs) {
          const engine2 = new MatchEngine(item.input);
          await runSliced(engine2, Infinity);
          results.push({ fixtureId: item.fixtureId, result: engine2.finish() });
          progress?.(results.length, f.inputs.length);
          await yieldUI();
        }
        return results;
      }
      if (type === "start") {
        this.engine = new MatchEngine(f.input);
        this.offset = 0;
        return this.view();
      }
      const engine = this.engine;
      if (!engine) throw Error("No match started");
      if (type === "next") await runSliced(engine, Infinity, true);
      else if (type === "run" || type === "finish") await runSliced(engine, type === "run" ? f.until : Infinity);
      else if (type === "tactics") engine.applyTactics(f.side, f.tactics);
      else if (type === "sub") engine.makeSubstitution(f.side, f.out, f.incoming);
      else if (type === "role") engine.changeRole(f.playerId, f.role);
      else if (type === "talk") engine.teamTalk(f.side, f.talk);
      else throw Error("Unknown command " + type);
      return this.view();
    }
  };
  var MatchWorker = class {
    constructor() {
      this.serial = 0;
      this.fallback = false;
      this.history = [];
      this.timeoutMs = 15e3;
      this.announced = false;
      this.waiting = /* @__PURE__ */ new Map();
      this.ready = this.initialize();
    }
    async initialize() {
      if (mainThreadPreferred()) {
        this.useMain();
        setStrategy("main thread (user selected)");
        return;
      }
      const available = "worker.js" ? ["file", "blob"] : ["blob"];
      const order = remembered && remembered !== "main" && available.includes(remembered) ? [remembered, ...available.filter((x) => x !== remembered)] : remembered === "main" ? [] : available;
      for (const kind of order) {
        let blobUrl = "";
        try {
          if (typeof Worker === "undefined") throw Error("Web Workers are not supported");
          const url = kind === "file" ? new URL("worker.js", document.baseURI).href : blobUrl = URL.createObjectURL(new Blob(['"use strict";\n(() => {\n  // src/config/balance.ts\n  var BALANCE = {\n    version: 1,\n    /** Maximum local JSON import size: 20 MB (20,000,000 bytes). */\n    databaseImport: { maxBytes: 25e6 },\n    /** Standard league scoring; competition-specific rules may override these values. */\n    worldCompetitions: {\n      points: { win: 3, draw: 1, loss: 0 },\n      /** Provisional fictional league structure, not a claim about real-world rules.\n       * Each tier currently uses the existing 20-club generator; playoffs and formats\n       * must be configured explicitly before this model is connected to careers. */\n      countries: ["ENG", "ESP", "ITA", "GER", "FRA", "NED", "POR", "BEL", "SCO", "TUR", "BRA", "ARG", "USA", "JPN", "MEX"],\n      secondTierCountries: ["ENG", "ESP", "ITA", "GER", "FRA", "NED"],\n      directMovementPlaces: 3,\n      /** Fast world-fixture batch progress frequency. */\n      fastBatchProgressEvery: 20,\n      /** Fictional automatic international tournament; editable calendar and teams.\n       * The prototype uses isolated generated squads, not career club call-ups. */\n      calendarTournament: {\n        firstYear: 2028,\n        intervalYears: 4,\n        startMonth: 6,\n        startDay: 1,\n        daysBetweenRounds: 5,\n        legs: 1,\n        qualifiersPerGroup: 2,\n        groups: { A: ["ENG", "ESP", "BRA", "JPN"], B: ["ITA", "GER", "ARG", "MEX"] },\n        startingPositions: ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"],\n        /** Simplified deterministic shootout scores, not individual penalty kicks. */\n        shootoutWinnerGoals: 5,\n        shootoutLoserGoals: 4,\n        shootoutHomeWinProbability: 0.5\n      },\n      /** Experimental international selection and break effects; not calibrated. */\n      international: {\n        squadSize: 23,\n        minimumGoalkeepers: 3,\n        abilityWeight: 1,\n        formWeight: 1.5,\n        breakConditionCost: 12,\n        minimumCondition: 0,\n        baseInjuryRisk: 0.015,\n        pronenessBaseline: 50,\n        injurySeverity: 15,\n        injuryWeeks: 1\n      }\n    },\n    attributes: { min: 1, max: 100 },\n    world: {\n      seed: 42,\n      startDate: "2026-08-01",\n      season: "2026/27",\n      leagueSize: 20,\n      squadSize: 25,\n      freeStaffPerRole: 3,\n      squadPositions: ["GK", "GK", "GK", "LB", "LB", "CB", "CB", "CB", "CB", "RB", "RB", "CDM", "CDM", "CM", "CM", "CM", "CAM", "LM", "RM", "LW", "LW", "RW", "RW", "ST", "ST"],\n      tierAbility: [76, 68, 60, 52],\n      variation: 10,\n      keyAttributeBonus: 8,\n      nonGoalkeeperGkPenalty: 30,\n      goalkeeperOutfieldPenalty: 14,\n      minAge: 18,\n      maxAge: 34,\n      potentialGrowthMin: 1,\n      potentialGrowthMax: 16,\n      minStaffAge: 30,\n      maxStaffAge: 65,\n      staffVariation: 13,\n      staffRoleBonus: 12,\n      staffBaseOffset: -3,\n      staffExperienceOffset: 25,\n      facilityOffset: -5,\n      reputationOffset: 0,\n      initialCondition: 95,\n      initialSharpness: 70,\n      initialMorale: 65,\n      initialHappiness: 70,\n      defaultFamiliarity: 100,\n      initialTacticalValue: 50,\n      contractYears: 3,\n      salaryDivisor: 10,\n      staffSalaryDivisor: 30,\n      valueMultiplier: 25,\n      balanceMultiplier: 600,\n      transferBudgetMultiplier: 150,\n      wageBudgetMultiplier: 15,\n      sponsorshipMultiplier: 30,\n      stadiumBase: 1e4,\n      stadiumAbilityMultiplier: 500,\n      fanBaseMultiplier: 2e3,\n      stadiumCondition: 80,\n      ticketPrice: 0.03,\n      boardConfidence: 65,\n      boardPatience: 65,\n      scoutRegion: "Northland",\n      seasonRoundDays: 7,\n      midSeasonBreakDays: 14\n    },\n    /** Weighted averages use these relative weights (normalised automatically). */\n    positionWeights: {\n      GK: { gkReflexes: 4, handling: 3, gkPositioning: 3, oneOnOnes: 2, aerialAbility: 2, communication: 1, decisions: 1 },\n      LB: { tackling: 3, positioning: 3, pace: 3, crossing: 2, stamina: 2, teamwork: 1 },\n      CB: { tackling: 4, marking: 4, positioning: 3, heading: 3, strength: 2, concentration: 2 },\n      RB: { tackling: 3, positioning: 3, pace: 3, crossing: 2, stamina: 2, teamwork: 1 },\n      LWB: { crossing: 3, pace: 3, stamina: 3, tackling: 2, dribbling: 2, teamwork: 1 },\n      RWB: { crossing: 3, pace: 3, stamina: 3, tackling: 2, dribbling: 2, teamwork: 1 },\n      CDM: { tackling: 3, positioning: 3, passing: 3, decisions: 2, strength: 2, teamwork: 1 },\n      CM: { passing: 4, decisions: 3, stamina: 2, firstTouch: 2, teamwork: 2, vision: 2 },\n      CAM: { passing: 3, vision: 3, creativity: 3, firstTouch: 2, decisions: 2, dribbling: 2 },\n      LM: { crossing: 3, pace: 3, dribbling: 3, stamina: 2, passing: 2, teamwork: 1 },\n      RM: { crossing: 3, pace: 3, dribbling: 3, stamina: 2, passing: 2, teamwork: 1 },\n      LW: { dribbling: 4, pace: 3, crossing: 2, finishing: 2, offTheBall: 2, flair: 1 },\n      RW: { dribbling: 4, pace: 3, crossing: 2, finishing: 2, offTheBall: 2, flair: 1 },\n      ST: { finishing: 4, offTheBall: 3, composure: 3, firstTouch: 2, pace: 2, heading: 1 }\n    },\n    /** Prototype weekly training. Uncalibrated; not connected to career advancement.\n     * Gain per targeted attribute = base \xD7 intensity \xD7 (floor + coach weight \xD7\n     * coach/scale) \xD7 facilities/scale \xD7 professionalism/scale \xD7 potential factor.\n     * Injury chance = base \xD7 intensity \xD7 proneness/scale \xD7 (1 - medical/medicalDivisor).\n     * Fitness coach adds weekly recovery. All rates are per week. */\n    trainingPrototype: {\n      baseAttributeGain: 0.55,\n      normalizer: 100,\n      coachFloor: 0.25,\n      coachWeight: 0.75,\n      missingCoachRating: 20,\n      potentialFloor: 0,\n      potentialScale: 30,\n      intensity: { light: 0.6, normal: 1, heavy: 1.4 },\n      recoveryBase: 4,\n      recoveryFitnessWeight: 5,\n      workloadCost: 6,\n      injuryBaseProbability: 0.018,\n      medicalDivisor: 200,\n      injurySeverity: 20,\n      injuryWeeks: 1,\n      /** Weekly training is applied on Monday (UTC); default disabled preserves old careers. */\n      trainingWeekday: 1,\n      maxCondition: 100,\n      minCondition: 0,\n      growthSearchIterations: 32\n    },\n    /** Simplified staff-market offers. Wages are weekly and in thousands.\n     * The minimum wage is the previous wage times demandMultiplier; severance\n     * is weeks of current wage. Rating intervals are intentionally approximate. */\n    staffMarket: {\n      demandMultiplier: 1.1,\n      wagePrecision: 100,\n      minContractYears: 1,\n      maxContractYears: 4,\n      maxStaffPerRole: 2,\n      severanceWeeks: 4,\n      ratingRange: 10,\n      interviewRatingRange: 4,\n      poachDemandMultiplier: 1.4,\n      poachCompensationWeeks: 12,\n      /** AI reviews staff on Mondays; max events bounds saved history. */\n      aiWeeklyDismissalProbability: 4e-3,\n      aiMinimumPerRole: 1,\n      maxActivityEntries: 40\n    },\n    /** Provisional youth intake: academy quality blends youth facility and head of\n     * youth rating; it affects initial ability and potential. Ratings remain 1\u2013100. */\n    youthPrototype: {\n      positions: ["GK", "CB", "CM", "ST"],\n      minAge: 16,\n      maxAge: 18,\n      facilityWeight: 0.5,\n      headWeight: 0.5,\n      missingHeadRating: 25,\n      baseAbility: 12,\n      qualityAbilityWeight: 0.55,\n      maxAttributeDeviation: 15,\n      potentialBase: 12,\n      potentialQualityWeight: 0.15,\n      contractYears: 3\n    },\n    /** Basic contract renewals: wage demand is current wage \xD7 multiplier.\n     * Wages are weekly, in thousands, and a renewal extends the current term. */\n    playerContracts: { wageMultiplier: 1.15, wagePrecision: 100, minYears: 1, maxYears: 5 },\n    /** Simplified one-at-a-time facility projects; money is in thousands. */\n    facilityProjects: {\n      durationDays: 90,\n      trainingCost: 3e3,\n      youthCost: 2500,\n      stadiumCost: 5e3,\n      trainingGain: 5,\n      youthGain: 5,\n      stadiumSeats: 2e3\n    },\n    /** Basic user-club finances, in thousands. Monthly wages = weekly payroll \xD7\n     * weeksPerMonth. Gate receipts = capacity \xD7 attendance factor \xD7 ticket price.\n     * The attendance factor interpolates between minAttendance and maxAttendance\n     * using fan mood/normalizer. Sponsorship is paid in twelve equal monthly parts. */\n    financePrototype: {\n      weeksPerMonth: 4.333333333333333,\n      monthsPerYear: 12,\n      normalizer: 100,\n      minAttendance: 0.45,\n      maxAttendance: 0.95\n    },\n    /** Simplified transfer offer rules. Fees and wages are in thousands.\n     * An offer succeeds at or above value \xD7 feeMultiplier and current wage \xD7 wageMultiplier,\n     * subject to budgets and seller squad protections. These are provisional, not calibrated. */\n    transferPrototype: {\n      windows: [{ start: "01-01", end: "01-31" }, { start: "08-01", end: "08-31" }],\n      feeMultiplier: 1.2,\n      wageMultiplier: 1.2,\n      wagePrecision: 100,\n      minContractYears: 2,\n      maxContractYears: 5,\n      sellerMinimumSquad: 18,\n      sellerMinimumFitPlayers: 11,\n      sellerMinimumFitGoalkeepers: 1\n    },\n    /** Experimental scouting estimates: viewings reduce uncertainty; judgment sets\n     * the remaining error floor. Bias is seeded and grows as judgment declines. */\n    scoutingPrototype: {\n      initialHalfRange: 30,\n      improvementPerViewing: 5,\n      minimumHalfRange: 2,\n      judgmentRangeWeight: 0.12,\n      judgmentBiasWeight: 0.12,\n      ratingScale: 100,\n      maxViewings: 20\n    },\n    /** Match-engine tuning. All time is seconds, distances metres, speeds m/s. */\n    match: {\n      /** Previously inline coefficients grouped by engine method. Each occurrence is independent.\n       * The adjacent source-expression comment identifies its purpose; rename on future refactors. */\n      legacyLiterals: {\n        setup: {\n          value01: 3,\n          // base.y+((i%3)-1)*5\n          value02: 5\n          // base.y+((i%3)-1)*5\n        },\n        contextual: {\n          value01: 50\n          // (p.morale-50)/N*B.initialMoraleScale\n        },\n        move: {\n          value01: 50,\n          // t.defensiveLine-50\n          value02: 50,\n          // (t.width-50)/N*B.widthScale\n          value03: 8,\n          // p.duty===\'attack\'?8:p.duty===\'defend\'?-5:0\n          value04: 5,\n          // p.duty===\'defend\'?-5:0\n          value05: 7,\n          // base.y<B.pitchWidth/2?-7:7\n          value06: 7,\n          // base.y<B.pitchWidth/2?-7:7\n          value07: 5,\n          // x+=5;\n          value08: 6,\n          // x-=6;\n          value09: 4,\n          // base.y<B.pitchWidth/2?-4:4\n          value10: 4,\n          // base.y<B.pitchWidth/2?-4:4\n          value11: 8,\n          // Math.min(B.pitchLength-2,attacking.x+8)\n          value12: 0.08,\n          // (B.pitchWidth/2-attacking.y)*0.08\n          value13: 60,\n          // ps.minutes+=B.tick/60\n          value14: 0.7,\n          // 0.7+p.player.attributes.workRate/N*0.3\n          value15: 0.3,\n          // p.player.attributes.workRate/N*0.3\n          value16: 1.1,\n          // 1.1-p.player.attributes.stamina/N*0.2\n          value17: 0.2\n          // p.player.attributes.stamina/N*0.2\n        },\n        decision: {\n          value01: 0.5,\n          // this.rng.chance(0.5)\n          value02: 0.35,\n          // dist(q.position,p.position)*0.35\n          value03: 12,\n          // this.pressure(q)*12\n          value04: 2.5,\n          // [\'short-pass\',2.5+a.passing/N]\n          value05: 1.3,\n          // 1.3+a.vision/N+(tactic.tempo-50)/N\n          value06: 50,\n          // (tactic.tempo-50)/N\n          value07: 0.8,\n          // [\'long-pass\',0.8+a.technique/N]\n          value08: 70,\n          // rel.x>70&&Math.abs(rel.y-34)>15\n          value09: 34,\n          // Math.abs(rel.y-34)\n          value10: 15,\n          // Math.abs(rel.y-34)>15\n          value11: 3,\n          // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3\n          value12: 0.3,\n          // rel.x>70&&Math.abs(rel.y-34)>15?3:0.3\n          value13: 65,\n          // rel.x>65?1+(rel.x-65)/8+a.finishing/N:0\n          value14: 65,\n          // 1+(rel.x-65)/8+a.finishing/N\n          value15: 8,\n          // 1+(rel.x-65)/8+a.finishing/N\n          value16: 3,\n          // pressure*3+(rel.x<25?1:0)\n          value17: 25,\n          // pressure*3+(rel.x<25?1:0)\n          value18: 0.2,\n          // (N-p.stamina)/N*0.2\n          value19: 3,\n          // (a.dribbling+a.agility+a.balance)/3\n          value20: 3,\n          // (defender.player.attributes.tackling+defender.player.attributes.strength+defender.player.attributes.\n          value21: 0.5,\n          // 0.5+(attack-def)/N*B.duelSkill\n          value22: 0.15,\n          // 0.5+(attack-def)/N*B.duelSkill-pressure*0.15\n          value23: 0.1,\n          // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)\n          value24: 0.9,\n          // clamp(0.5+(attack-def)/N*B.duelSkill-pressure*0.15,0.1,0.9)\n          value25: 70,\n          // toAttacking(target.position,p.side,this.state.half).x>70\n          value26: 10,\n          // clamp((10-nearest)/10,0,1)\n          value27: 10,\n          // clamp((10-nearest)/10,0,1)\n          value28: 3,\n          // B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)\n          value29: 0.2,\n          // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist\n          value30: 0.97\n          // clamp((B.passBase+B.passSkill*(a.passing+a.technique+target.player.attributes.firstTouch)/(3*N)-dist\n        },\n        shot: {\n          value01: 4,\n          // (keeper.player.attributes.gkReflexes+keeper.player.attributes.gkPositioning+keeper.player.attributes\n          value02: 50,\n          // keeper?.player.attributes.gkReflexes??50\n          value03: 50,\n          // keeper?.player.attributes.gkPositioning??50\n          value04: 50,\n          // keeper?.player.attributes.handling??50\n          value05: 3\n          // B.keeperSaveSkill*((keeper?.player.attributes.gkReflexes??50)+(keeper?.player.attributes.gkPositioni\n        },\n        incidents: {\n          value01: 50,\n          // this.input.refereeStrictness??50\n          value02: 50,\n          // (this.input.refereeStrictness??50)/50\n          value03: 0.3,\n          // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)\n          value04: 1.7,\n          // clamp((this.input.refereeStrictness??50)/50,0.3,1.7)\n          value05: 0.5\n          // 0.5+owner.player.hidden.injuryProneness/N\n        },\n        tick: {\n          value01: 100,\n          // 100*this.possessionTicks.home\n          value02: 50,\n          // total?100*this.possessionTicks.home/total:50\n          value03: 100\n          // 100-this.result.stats.home.possession\n        },\n        ai: {\n          value01: 60\n          // this.state.time/60\n        }\n      },\n      /** Formation slots in metres, expressed in the side\'s attacking direction. */\n      slotPositions: {\n        GK: { x: 5, y: 34 },\n        LB: { x: 25, y: 9 },\n        CB: { x: 24, y: 34 },\n        RB: { x: 25, y: 59 },\n        LWB: { x: 35, y: 7 },\n        RWB: { x: 35, y: 61 },\n        CDM: { x: 40, y: 34 },\n        CM: { x: 52, y: 34 },\n        CAM: { x: 65, y: 34 },\n        LM: { x: 52, y: 12 },\n        RM: { x: 52, y: 56 },\n        LW: { x: 70, y: 11 },\n        RW: { x: 70, y: 57 },\n        ST: { x: 78, y: 34 }\n      },\n      pitchLength: 105,\n      pitchWidth: 68,\n      tick: 0.5,\n      halfSeconds: 2700,\n      careerYouthAge: 23,\n      careerYouthGrowth: 0.25,\n      careerDeclineAge: 31,\n      careerDecline: 0.25,\n      // Player rating: event contribution scaled by actual minutes, clamped to 1\u201310.\n      ratingBase: 6.5,\n      ratingMin: 1,\n      ratingMax: 10,\n      ratingFullMinutes: 90,\n      ratingGoal: 0.8,\n      ratingAssist: 0.55,\n      ratingKeyPass: 0.035,\n      ratingTackle: 0.025,\n      ratingInterception: 0.025,\n      ratingDribble: 0.02,\n      ratingSave: 0.08,\n      ratingPassComplete: 2e-3,\n      ratingPassFailed: -6e-3,\n      ratingFoul: -0.015,\n      ratingYellow: -0.15,\n      ratingRed: -0.6,\n      ratingShotOnTarget: 0.025,\n      subs: 5,\n      goalDelay: 30,\n      cardDelay: 20,\n      injuryDelay: 45,\n      substitutionDelay: 25,\n      halfTimeRecovery: 5,\n      maxStoppage: 600,\n      minSpeed: 4.2,\n      paceSpeed: 3.8,\n      minAcceleration: 1.4,\n      paceAcceleration: 2.2,\n      minEnergySpeed: 0.65,\n      drainBase: 9e-5,\n      drainSpeed: 36e-5,\n      drainPress: 8e-5,\n      normalizer: 100,\n      minEnergy: 1,\n      initialEnergy: 100,\n      pressureRadius: 10,\n      pressureScale: 5,\n      decisionInterval: 7.5,\n      /** Ground-plane visual/simulation ball travel speed in metres per second. */\n      ballTravelSpeed: 22,\n      goalBallPauseSeconds: 2,\n      shotOutcomeDelaySeconds: 1.5,\n      /** Ground-plane presentation: carry the ball visibly ahead of the player token. */\n      ballCarryOffset: 3.8,\n      ballCarryMinSpeed: 0.3,\n      ballCarryMinSeparationFactor: 0.6,\n      /** Goal and miss destinations, metres. Net extends beyond the goal line. */\n      goalNetDepth: 2.2,\n      goalMouthHalfWidth: 3.66,\n      shotMissMargin: 3,\n      actionTemperature: 0.7,\n      decisionTemperature: 1.3,\n      passBase: 0.73,\n      passSkill: 0.23,\n      passDefenderSkill: 0.19,\n      skillBaseline: 68,\n      duelSkill: 0.6,\n      qualityShotFactor: 0.017,\n      fitPenalty: 0.16,\n      passDistancePenalty: 2e-3,\n      passPressurePenalty: 0.06,\n      interceptionPenalty: 0.05,\n      // Chance quality is independent of goalkeeper; goal chance adds keeper/context.\n      shotAngleFloor: 0.35,\n      shotAngleWeight: 0.65,\n      headerShotFactor: 0.8,\n      mentalityAttackShotFactor: 1.25,\n      mentalityDefendShotFactor: 0.8,\n      /** Positive/cautious are intermediate mentalities, not aliases for balanced. */\n      mentalityPositiveShotFactor: 1.12,\n      mentalityCautiousShotFactor: 0.9,\n      mentalityAttackShift: 5,\n      mentalityDefendShift: -5,\n      mentalityPositiveShift: 2.5,\n      mentalityCautiousShift: -2.5,\n      // Abstract tactical interactions; sensitivity tests are needed to validate magnitudes.\n      paceLineFactor: 0.8,\n      widthMismatchFactor: 0.32,\n      widthNeutral: 0.25,\n      pressSkillFactor: 0.18,\n      pressingAlwaysCost: 1e-3,\n      pressSkillBaseline: 68,\n      widthMidpoint: 50,\n      forwardPaceThreshold: 65,\n      snapshotStride: 46,\n      snapshotBallX: 44,\n      snapshotBallY: 45,\n      snapshotInitialFrames: 1024,\n      // Provisional shot gate raised after ball travel reduced decision frequency; requires broader calibration.\n      shotBase: 0.19,\n      shotAttemptGate: 0.075,\n      shotDistanceDecay: 0.045,\n      shotPressurePenalty: 0.025,\n      shotSkillScale: 0.5,\n      shotSkillBase: 0.65,\n      shotMinXg: 0.015,\n      shotMaxXg: 0.7,\n      keeperSaveBase: 0.16,\n      keeperSaveSkill: 0.23,\n      blockChance: 0.12,\n      reboundChance: 0.12,\n      foulPerSecond: 42e-4,\n      yellowPerFoul: 0.16,\n      redPerFoul: 3e-3,\n      secondYellowFactor: 0.2,\n      injuryPerSecond: 35e-6,\n      nonContactFraction: 0.55,\n      cornerPerSecond: 18e-4,\n      offsidePerDecision: 0.025,\n      penaltyPerFoul: 0.025,\n      homeAdvantage: 0.035,\n      weatherPenalty: 0.06,\n      pitchPenalty: 0.06,\n      momentumDuration: 300,\n      momentumBoost: 0.05,\n      fatigueAccuracyPenalty: 0.35,\n      tacticalShift: 14,\n      ballShift: 0.22,\n      widthScale: 0.6,\n      pressDistance: 16,\n      /** Shape anchors: players sharing a slot spread laterally; pressers cannot abandon their assigned zone. */\n      shapeSlotSpacing: 16,\n      shapePressMaxDistance: 18,\n      /** Goalkeeper positioning in own attacking-coordinate frame, metres from own goal and centre. */\n      keeperMinDepth: 2,\n      keeperMaxDepth: 12,\n      keeperLateralRange: 12,\n      keeperBallDepthFactor: 0.08,\n      keeperBallLateralFactor: 0.22,\n      initialMoraleScale: 0.12,\n      formScale: 6e-3,\n      sharpnessScale: 0.1,\n      substitutionEnergy: 47,\n      aiInterval: 300,\n      chaseMinute: 60,\n      protectMinute: 70,\n      talkEffect: 4,\n      talkMax: 100,\n      fastShotsPerTeam: 12.5,\n      fastXgPerShot: 0.11,\n      fastOnTarget: 0.35,\n      fastPassesPerTeam: 420,\n      fastPassAccuracy: 0.82,\n      fastFoulsPerTeam: 11.5,\n      fastYellowPerTeam: 1.85,\n      fastRedPerTeam: 0.05,\n      fastCornersPerTeam: 5,\n      strengthGoalFactor: 0.018,\n      fastHomeGoalFactor: 1.12,\n      fastAwayGoalFactor: 0.94,\n      fastPossessionStrengthFactor: 0.45,\n      fastShotStrengthFactor: 0.01\n    },\n    /** Future models: coefficients below are illustrative, not implemented.\n     * Weekly growth = base \xD7 coach/100 \xD7 facilities/100 \xD7 professionalism/100,\n     * capped by potential; age and fatigue modifiers remain to be calibrated.\n     * Weekly injury probability = base \xD7 proneness/50 \xD7 workload/50 \xD7 (1 - medical/200).\n     * Scout confidence = knowledge \xD7 judging/100; report uncertainty narrows as confidence rises.\n     */\n    future: { weeklyGrowthBase: 0.3, weeklyInjuryProbability: 0.015, medicalRiskDivisor: 200, scoutScale: 100, boardSackingThreshold: 20, weeksPerSeverityPoint: 0.12 }\n  };\n\n  // src/simulation/overall.ts\n  function calculateOverall(attributes, position) {\n    const entries = Object.entries(BALANCE.positionWeights[position]);\n    const sum = entries.reduce((n, [key, weight]) => n + attributes[key] * weight, 0);\n    return sum / entries.reduce((n, [, weight]) => n + weight, 0);\n  }\n\n  // src/simulation/match/random.ts\n  var Random = class {\n    constructor(seed) {\n      let x = seed >>> 0;\n      x = Math.imul(x ^ x >>> 16, 2146121005);\n      x = Math.imul(x ^ x >>> 15, 2221713035);\n      this.state = (x ^ x >>> 16) >>> 0;\n    }\n    next() {\n      this.state = Math.imul(this.state, 1664525) + 1013904223 >>> 0;\n      return this.state / 4294967296;\n    }\n    int(n) {\n      return Math.floor(this.next() * n);\n    }\n    chance(p) {\n      return this.next() < Math.max(0, Math.min(1, p));\n    }\n    poisson(mean) {\n      let k = 0, p = 1;\n      const limit = Math.exp(-Math.max(0, mean));\n      do {\n        k++;\n        p *= this.next();\n      } while (p > limit);\n      return k - 1;\n    }\n  };\n\n  // src/simulation/match/shared.ts\n  function validateInput(input) {\n    if (input.home.club.id === input.away.club.id) throw new Error("Teams must be different clubs");\n    const all = [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench];\n    if (input.home.starters.length !== 11 || input.away.starters.length !== 11) throw new Error("Each team needs exactly 11 starters");\n    if (new Set(all.map((p) => p.id)).size !== all.length) throw new Error("A player cannot be selected twice");\n  }\n  function blankTeam() {\n    return { possession: 0, goals: 0, shots: 0, shotsOnTarget: 0, xG: 0, goalProbability: 0, passes: 0, passesCompleted: 0, passAccuracy: 0, tackles: 0, fouls: 0, yellowCards: 0, redCards: 0, corners: 0 };\n  }\n  function blankPlayer(id) {\n    return { playerId: id, minutes: 0, goals: 0, assists: 0, shots: 0, shotsOnTarget: 0, xG: 0, goalProbability: 0, passes: 0, passesCompleted: 0, keyPasses: 0, tackles: 0, interceptions: 0, dribbles: 0, dribblesCompleted: 0, fouls: 0, saves: 0, distanceCovered: 0, yellowCards: 0, redCards: 0, rating: BALANCE.match.ratingBase };\n  }\n  function playerRating(p) {\n    const b = BALANCE.match;\n    if (!p.minutes) return b.ratingBase;\n    const impact = p.goals * b.ratingGoal + p.assists * b.ratingAssist + p.keyPasses * b.ratingKeyPass + p.tackles * b.ratingTackle + p.interceptions * b.ratingInterception + p.dribblesCompleted * b.ratingDribble + p.saves * b.ratingSave + p.passesCompleted * b.ratingPassComplete + (p.passes - p.passesCompleted) * b.ratingPassFailed + p.fouls * b.ratingFoul + p.yellowCards * b.ratingYellow + p.redCards * b.ratingRed + p.shotsOnTarget * b.ratingShotOnTarget;\n    return clamp(b.ratingBase + impact * b.ratingFullMinutes / Math.max(p.minutes, b.ratingFullMinutes), b.ratingMin, b.ratingMax);\n  }\n  function finalize(result) {\n    for (const side of ["home", "away"]) {\n      const s = result.stats[side];\n      s.passAccuracy = s.passes ? 100 * s.passesCompleted / s.passes : 0;\n    }\n    for (const p of Object.values(result.players)) p.rating = playerRating(p);\n    return result;\n  }\n  function clamp(v, min, max) {\n    return Math.min(max, Math.max(min, v));\n  }\n\n  // src/simulation/match/fast.ts\n  function simulateFast(input) {\n    validateInput(input);\n    const b = BALANCE.match, rng = new Random(input.seed);\n    const result = { mode: "fast", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: b.halfSeconds * 2 };\n    const ability = (side) => input[side].starters.reduce((n, p) => n + calculateOverall(p.attributes, p.primaryPosition), 0) / 11;\n    const diff = ability("home") - ability("away");\n    const pos = clamp(50 + diff * b.fastPossessionStrengthFactor, 30, 70);\n    result.stats.home.possession = pos;\n    result.stats.away.possession = 100 - pos;\n    let counter = 0;\n    const add = (type, side, playerId, outcome, data) => {\n      result.events.push({ id: `temp-${++counter}`, matchTime: rng.next() * result.durationSeconds, type, teamId: input[side].club.id, playerId, outcome, key: true, data });\n    };\n    for (const side of ["home", "away"]) {\n      const team = input[side].starters, s = result.stats[side], direction = side === "home" ? 1 : -1;\n      for (const p of [...team, ...input[side].bench]) result.players[p.id] = blankPlayer(p.id);\n      for (const p of team) result.players[p.id].minutes = 90;\n      const shotMean = b.fastShotsPerTeam * Math.exp(direction * diff * b.fastShotStrengthFactor) * (side === "home" ? b.fastHomeGoalFactor : b.fastAwayGoalFactor);\n      s.shots = rng.poisson(shotMean);\n      for (let i = 0; i < s.shots; i++) {\n        const p = team[1 + rng.int(10)], ps = result.players[p.id], xg = clamp(b.fastXgPerShot * Math.exp(direction * diff * b.strengthGoalFactor), 0.01, 0.7);\n        s.xG += xg;\n        s.goalProbability += xg;\n        ps.xG += xg;\n        ps.goalProbability += xg;\n        ps.shots++;\n        const goal = rng.chance(xg);\n        const on = goal || rng.chance((b.fastOnTarget - xg) / (1 - xg));\n        if (on) {\n          s.shotsOnTarget++;\n          ps.shotsOnTarget++;\n        }\n        if (goal) {\n          s.goals++;\n          ps.goals++;\n          ps.rating++;\n          if (side === "home") result.homeScore++;\n          else result.awayScore++;\n        }\n        add(goal ? "goal" : "shot", side, p.id, goal ? "goal" : on ? "saved" : "off-target", { xG: xg, goalProbability: xg, shotType: "statistical" });\n      }\n      s.passes = rng.poisson(b.fastPassesPerTeam * (side === "home" ? pos : 100 - pos) / 50);\n      s.passesCompleted = 0;\n      for (let i = 0; i < s.passes; i++) if (rng.chance(b.fastPassAccuracy)) s.passesCompleted++;\n      s.fouls = rng.poisson(b.fastFoulsPerTeam * (input.refereeStrictness ?? 50) / 50);\n      s.yellowCards = rng.poisson(b.fastYellowPerTeam * (input.refereeStrictness ?? 50) / 50);\n      s.redCards = rng.poisson(b.fastRedPerTeam * (input.refereeStrictness ?? 50) / 50);\n      s.corners = rng.poisson(b.fastCornersPerTeam);\n      s.tackles = rng.poisson(15);\n      for (let i = 0; i < s.yellowCards; i++) {\n        const p = team[1 + rng.int(10)];\n        result.players[p.id].yellowCards++;\n        add("yellow-card", side, p.id, "booked");\n      }\n      for (let i = 0; i < s.redCards; i++) {\n        const p = team[1 + rng.int(10)];\n        result.players[p.id].redCards++;\n        add("red-card", side, p.id, "dismissed");\n      }\n    }\n    result.events.sort((a, b2) => a.matchTime - b2.matchTime);\n    result.events.forEach((e, i) => e.id = `event-${i + 1}`);\n    return finalize(result);\n  }\n\n  // src/simulation/match/coordinates.ts\n  function attacksRight(side, half) {\n    return side === "home" === (half === 1);\n  }\n  function toAttacking(p, side, half) {\n    return attacksRight(side, half) ? { ...p } : { x: BALANCE.match.pitchLength - p.x, y: BALANCE.match.pitchWidth - p.y };\n  }\n  function fromAttacking(p, side, half) {\n    return toAttacking(p, side, half);\n  }\n\n  // src/simulation/match/engine.ts\n  var B = BALANCE.match;\n  var N = B.normalizer;\n  var SLOT = B.slotPositions;\n  var other = (s) => s === "home" ? "away" : "home";\n  var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);\n  var MatchEngine = class {\n    constructor(input) {\n      this.snapshotBuffer = new Float32Array(0);\n      this.nextDecision = 0;\n      this.halfEnd = B.halfSeconds;\n      this.additional = 0;\n      this.keyCounter = 0;\n      this.lastAi = 0;\n      this.possessionTicks = { home: 0, away: 0 };\n      this.lastPass = null;\n      this.lastGoal = -Infinity;\n      this.lastScorer = null;\n      validateInput(input);\n      this.input = input;\n      this.rng = new Random(input.seed);\n      this.benches = { home: [...input.home.bench], away: [...input.away.bench] };\n      const players = [];\n      for (const side of ["home", "away"]) input[side].starters.forEach((player, i) => {\n        const tactical = (input[side].tactics ?? input[side].club.tactics).playerRoles[player.id];\n        const slot = tactical?.position ?? player.primaryPosition;\n        const base = { ...SLOT[slot] };\n        base.y = clamp(base.y + (i % B.legacyLiterals.setup.value01 - 1) * B.legacyLiterals.setup.value02, 2, B.pitchWidth - 2);\n        players.push({ player, side, position: fromAttacking(base, side, 1), velocity: { x: 0, y: 0 }, stamina: clamp(player.condition, B.minEnergy, B.initialEnergy), morale: player.morale, role: tactical?.role ?? player.role, duty: tactical?.duty ?? "support", slot, yellows: 0, red: false, injured: false, active: true });\n      });\n      this.state = { time: 0, half: 1, phase: "kick-off", homeScore: 0, awayScore: 0, players, ball: { position: { x: B.pitchLength / 2, y: B.pitchWidth / 2 }, velocity: { x: 0, y: 0 }, ownerId: null }, tactics: { home: structuredClone(input.home.tactics ?? input.home.club.tactics), away: structuredClone(input.away.tactics ?? input.away.club.tactics) }, subsRemaining: { home: B.subs, away: B.subs } };\n      for (const p of this.state.players) p.position = fromAttacking(this.shapeAnchor(p), p.side, 1);\n      this.result = { mode: "full", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: 0 };\n      for (const p of [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench]) this.result.players[p.id] = blankPlayer(p.id);\n      if (input.recordSnapshots) {\n        this.snapshotBuffer = new Float32Array(B.snapshotStride * B.snapshotInitialFrames);\n        this.result.snapshots = { interval: B.tick, stride: B.snapshotStride, frameCount: 0, frames: this.snapshotBuffer.subarray(0, 0), identityHeaders: [{ startFrame: 0, playerIds: players.map((p) => p.player.id) }] };\n      }\n      this.kickoff("home");\n    }\n    /** Formation-relative starting anchor, including separation of duplicate slots. */\n    shapeAnchor(p) {\n      const base = { ...SLOT[p.slot] }, peers = this.state.players.filter((q) => q.side === p.side && q.active && !q.red && !q.injured && q.slot === p.slot), lane = peers.indexOf(p) - (peers.length - 1) / 2;\n      if (p.slot !== "GK" && peers.includes(p)) base.y = clamp(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);\n      return base;\n    }\n    active(side) {\n      return this.state.players.filter((p) => p.side === side && p.active && !p.red && !p.injured);\n    }\n    event(type, side, p, outcome, key = false, data, target) {\n      const e = { id: `event-${this.result.events.length + 1}`, matchTime: this.state.time, type, key };\n      if (side) e.teamId = this.input[side].club.id;\n      if (p) e.playerId = p.player.id;\n      if (target) e.targetPlayerId = target.player.id;\n      e.position = { ...p?.position ?? this.state.ball.position };\n      if (outcome) e.outcome = outcome;\n      if (data) e.data = data;\n      this.result.events.push(e);\n      if (key) this.keyCounter++;\n    }\n    kickoff(side) {\n      this.ballFlight = void 0;\n      this.goalRestart = void 0;\n      this.pendingShot = void 0;\n      const team = this.active(side);\n      const p = team.find((x) => x.slot === "ST") ?? team[0];\n      if (p) {\n        p.position = { x: B.pitchLength / 2, y: B.pitchWidth / 2 };\n        this.state.ball.ownerId = p.player.id;\n        this.state.ball.position = this.carriedBallPoint(p);\n      }\n      this.state.phase = "kick-off";\n      this.event("kickoff", side, p);\n      this.nextDecision = this.state.time + B.decisionInterval;\n    }\n    owner() {\n      return this.state.players.find((p) => p.player.id === this.state.ball.ownerId && p.active && !p.red && !p.injured);\n    }\n    /** Visible carry position, following movement or facing the attacking goal when stationary. */\n    carriedBallPoint(p) {\n      const v = Math.hypot(p.velocity.x, p.velocity.y), forward = fromAttacking({ x: B.pitchLength, y: B.pitchWidth / 2 }, p.side, this.state.half), dx = v > B.ballCarryMinSpeed ? p.velocity.x / v : forward.x > p.position.x ? 1 : -1, dy = v > B.ballCarryMinSpeed ? p.velocity.y / v : 0;\n      let point = { x: clamp(p.position.x + dx * B.ballCarryOffset, 0, B.pitchLength), y: clamp(p.position.y + dy * B.ballCarryOffset, 0, B.pitchWidth) };\n      if (dist(point, p.position) < B.ballCarryOffset * B.ballCarryMinSeparationFactor) {\n        const cx = B.pitchLength / 2 - p.position.x, cy = B.pitchWidth / 2 - p.position.y, centre = Math.hypot(cx, cy) || 1;\n        point = { x: clamp(p.position.x + cx / centre * B.ballCarryOffset, 0, B.pitchLength), y: clamp(p.position.y + cy / centre * B.ballCarryOffset, 0, B.pitchWidth) };\n      }\n      return point;\n    }\n    /** Move possession across the pitch over time rather than teleporting it. */\n    sendBall(target) {\n      this.ballFlight = { targetId: target.player.id, side: target.side };\n      this.state.ball.ownerId = null;\n    }\n    /** Send an already-decided shot to the goal, keeper, defender or miss point. */\n    sendShot(shot, recipient) {\n      const end = shot.outcome === "goal" ? fromAttacking({ x: B.pitchLength + B.goalNetDepth, y: B.pitchWidth / 2 }, shot.side, this.state.half) : shot.outcome === "off-target" ? fromAttacking({ x: B.pitchLength + B.goalNetDepth, y: B.pitchWidth / 2 + B.goalMouthHalfWidth + B.shotMissMargin }, shot.side, this.state.half) : void 0;\n      this.ballFlight = { side: shot.side, ...end ? { end } : { targetId: recipient?.player.id }, shot };\n      this.state.ball.ownerId = null;\n    }\n    /** Resolve the shot when the ball reaches the net or the defending player. */\n    resolveShot(shot, recipient) {\n      const shooter = this.state.players.find((p) => p.player.id === shot.shooterId), stat = this.result.stats[shot.side], ps = this.result.players[shot.shooterId];\n      if (shot.outcome === "goal") {\n        stat.goals++;\n        stat.shotsOnTarget++;\n        ps.goals++;\n        ps.shotsOnTarget++;\n        if (shot.assistId && this.result.players[shot.assistId]) this.result.players[shot.assistId].assists++;\n        this.state[shot.side === "home" ? "homeScore" : "awayScore"]++;\n        this.result[shot.side === "home" ? "homeScore" : "awayScore"]++;\n        this.lastGoal = this.state.time;\n        this.lastScorer = shot.side;\n        this.additional += B.goalDelay;\n        this.state.phase = "goal";\n        this.event("goal", shot.side, shooter, "goal", true, shot.data);\n        this.goalRestart = { at: this.state.time + B.goalBallPauseSeconds, side: other(shot.side) };\n        return;\n      }\n      if (shot.outcome === "saved" && recipient) {\n        stat.shotsOnTarget++;\n        ps.shotsOnTarget++;\n        this.result.players[recipient.player.id].saves++;\n        this.event("save", recipient.side, recipient, "saved", true);\n        if (shot.rebound && shooter && shooter.active && !shooter.red && !shooter.injured) {\n          this.event("rebound", shot.side, shooter);\n          this.sendBall(shooter);\n        } else this.state.ball.ownerId = recipient.player.id;\n        return;\n      }\n      this.event("shot-outcome", shot.side, shooter, shot.outcome, true, shot.data);\n      if (shot.outcome === "blocked" && recipient) {\n        this.state.ball.ownerId = recipient.player.id;\n        return;\n      }\n      const defenders = this.active(other(shot.side)), keeper = defenders.find((p) => p.slot === "GK") ?? defenders[0];\n      if (keeper) {\n        this.event("goal-kick", keeper.side, keeper);\n        this.sendBall(keeper);\n      } else this.state.ball.ownerId = null;\n    }\n    pressure(p) {\n      let n = 0;\n      for (const o of this.active(other(p.side))) {\n        const d = dist(p.position, o.position);\n        if (d < B.pressureRadius) n += (B.pressureRadius - d) / B.pressureRadius;\n      }\n      return clamp(n / B.pressureScale, 0, 1);\n    }\n    contextual(p) {\n      const a = p.player;\n      const fit = a.positions.find((x) => x.position === p.slot)?.familiarity ?? 0;\n      const weather = clamp(this.input.weather ?? N, 0, N), pitch = clamp(this.input.pitch ?? N, 0, N);\n      return 1 - B.fitPenalty * (N - fit) / N + (p.side === "home" ? B.homeAdvantage : 0) + (p.morale - B.legacyLiterals.contextual.value01) / N * B.initialMoraleScale + a.form * B.formScale + (a.sharpness - N) / N * B.sharpnessScale - (N - p.stamina) / N * B.fatigueAccuracyPenalty - (N - weather) / N * B.weatherPenalty - (N - pitch) / N * B.pitchPenalty + (this.lastScorer === p.side && this.state.time - this.lastGoal < B.momentumDuration ? B.momentumBoost : 0);\n    }\n    move() {\n      const owner = this.owner(), ball = this.state.ball.position, groups = /* @__PURE__ */ new Map();\n      for (const p of this.state.players) if (p.active && !p.red && !p.injured) {\n        const key = `${p.side}:${p.slot}`, group = groups.get(key) ?? [];\n        group.push(p);\n        groups.set(key, group);\n      }\n      for (const p of this.state.players) {\n        if (!p.active || p.red || p.injured) continue;\n        const t = this.state.tactics[p.side], relBall = toAttacking(ball, p.side, this.state.half), base = { ...SLOT[p.slot] };\n        const peers = groups.get(`${p.side}:${p.slot}`), lane = peers.indexOf(p) - (peers.length - 1) / 2;\n        if (p.slot !== "GK") base.y = clamp(base.y + lane * B.shapeSlotSpacing, 1, B.pitchWidth - 1);\n        const mentalityShift = t.mentality === "attacking" || t.mentality === "very-attacking" ? B.mentalityAttackShift : t.mentality === "defensive" || t.mentality === "very-defensive" ? B.mentalityDefendShift : t.mentality === "positive" ? B.mentalityPositiveShift : t.mentality === "cautious" ? B.mentalityCautiousShift : 0;\n        let x = base.x + mentalityShift + (relBall.x - B.pitchLength / 2) * B.ballShift + (t.defensiveLine - B.legacyLiterals.move.value01) / N * B.tacticalShift;\n        let y = B.pitchWidth / 2 + (base.y - B.pitchWidth / 2) * (1 + (t.width - B.legacyLiterals.move.value02) / N * B.widthScale) + (relBall.y - B.pitchWidth / 2) * B.ballShift;\n        if (owner?.side === p.side) {\n          x += p.duty === "attack" ? B.legacyLiterals.move.value03 : p.duty === "defend" ? -B.legacyLiterals.move.value04 : 0;\n          if (p.role === "WB") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value05 : B.legacyLiterals.move.value06;\n          if (p.role === "B2B") x += B.legacyLiterals.move.value07;\n          if (p.role === "DLP") x -= B.legacyLiterals.move.value08;\n          if (p.role === "WG" || p.role === "IF") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value09 : B.legacyLiterals.move.value10;\n        }\n        const keeper = p.slot === "GK";\n        if (keeper) {\n          x = clamp(base.x + (relBall.x - base.x) * B.keeperBallDepthFactor, B.keeperMinDepth, B.keeperMaxDepth);\n          y = clamp(B.pitchWidth / 2 + (relBall.y - B.pitchWidth / 2) * B.keeperBallLateralFactor, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange);\n        }\n        let target = fromAttacking({ x: clamp(x, 1, B.pitchLength - 1), y: clamp(y, 1, B.pitchWidth - 1) }, p.side, this.state.half);\n        const pressing = !keeper && !!owner && owner.side !== p.side && dist(p.position, owner.position) < B.pressDistance * (t.pressingIntensity / N) * (p.player.attributes.workRate / N) * (p.stamina / N) && dist(target, owner.position) < B.shapePressMaxDistance;\n        if (pressing) target = owner.position;\n        if (owner === p && !keeper) {\n          const attacking = toAttacking(p.position, p.side, this.state.half);\n          target = fromAttacking({ x: Math.min(B.pitchLength - 2, attacking.x + B.legacyLiterals.move.value11), y: clamp(attacking.y + (B.pitchWidth / 2 - attacking.y) * B.legacyLiterals.move.value12, 1, B.pitchWidth - 1) }, p.side, this.state.half);\n        }\n        const dx = target.x - p.position.x, dy = target.y - p.position.y, d = Math.hypot(dx, dy), energy = B.minEnergySpeed + (1 - B.minEnergySpeed) * p.stamina / N;\n        const speed = (B.minSpeed + B.paceSpeed * p.player.attributes.pace / N) * energy, accel = (B.minAcceleration + B.paceAcceleration * p.player.attributes.pace / N) * energy;\n        const desired = d ? Math.min(speed, d / B.tick) : 0, vx = d ? dx / d * desired : 0, vy = d ? dy / d * desired : 0;\n        const dvx = vx - p.velocity.x, dvy = vy - p.velocity.y, delta = Math.hypot(dvx, dvy), limit = accel * B.tick, factor = delta > limit ? limit / delta : 1;\n        p.velocity.x += dvx * factor;\n        p.velocity.y += dvy * factor;\n        p.position.x = clamp(p.position.x + p.velocity.x * B.tick, 0, B.pitchLength);\n        p.position.y = clamp(p.position.y + p.velocity.y * B.tick, 0, B.pitchWidth);\n        if (keeper) {\n          const before = toAttacking(p.position, p.side, this.state.half), bounded = { x: clamp(before.x, B.keeperMinDepth, B.keeperMaxDepth), y: clamp(before.y, B.pitchWidth / 2 - B.keeperLateralRange, B.pitchWidth / 2 + B.keeperLateralRange) };\n          if (bounded.x !== before.x || bounded.y !== before.y) {\n            p.position = fromAttacking(bounded, p.side, this.state.half);\n            p.velocity = { x: 0, y: 0 };\n          }\n        }\n        const ps = this.result.players[p.player.id];\n        ps.minutes += B.tick / B.legacyLiterals.move.value13;\n        ps.distanceCovered += Math.hypot(p.velocity.x, p.velocity.y) * B.tick;\n        p.stamina = clamp(p.stamina - (B.drainBase + B.drainSpeed * Math.hypot(p.velocity.x, p.velocity.y) / speed + (B.drainPress * (pressing ? t.pressingIntensity / N : 0) + B.pressingAlwaysCost * t.pressingIntensity / N)) * (B.legacyLiterals.move.value14 + p.player.attributes.workRate / N * B.legacyLiterals.move.value15) * B.tick * (B.legacyLiterals.move.value16 - p.player.attributes.stamina / N * B.legacyLiterals.move.value17), B.minEnergy, N);\n      }\n      if (owner) {\n        this.state.ball.position = this.carriedBallPoint(owner);\n        this.state.ball.velocity = { ...owner.velocity };\n        this.possessionTicks[owner.side]++;\n      } else if (this.ballFlight) {\n        const flight = this.ballFlight, target = flight.targetId ? this.state.players.find((p) => p.player.id === flight.targetId && p.active && !p.red && !p.injured) ?? this.active(flight.shot ? other(flight.side) : flight.side)[0] : void 0, destination = flight.end ?? (target ? this.carriedBallPoint(target) : void 0);\n        if (!destination) {\n          this.ballFlight = void 0;\n          this.state.ball.velocity = { x: 0, y: 0 };\n          if (flight.shot) this.pendingShot = { at: this.state.time + B.shotOutcomeDelaySeconds, shot: { ...flight.shot, outcome: "off-target" } };\n        } else {\n          const ball2 = this.state.ball, dx = destination.x - ball2.position.x, dy = destination.y - ball2.position.y, d = Math.hypot(dx, dy), step = B.ballTravelSpeed * B.tick;\n          if (d <= step) {\n            ball2.position = { ...destination };\n            ball2.velocity = target ? { ...target.velocity } : { x: 0, y: 0 };\n            this.ballFlight = void 0;\n            if (flight.shot) this.pendingShot = { at: this.state.time + B.shotOutcomeDelaySeconds, shot: flight.shot, recipientId: target?.player.id };\n            else if (target) ball2.ownerId = target.player.id;\n          } else {\n            ball2.velocity = { x: dx / d * B.ballTravelSpeed, y: dy / d * B.ballTravelSpeed };\n            ball2.position = { x: ball2.position.x + ball2.velocity.x * B.tick, y: ball2.position.y + ball2.velocity.y * B.tick };\n          }\n          this.possessionTicks[flight.side]++;\n        }\n      } else if (this.pendingShot?.recipientId) {\n        const recipient = this.state.players.find((p) => p.player.id === this.pendingShot.recipientId && p.active && !p.red && !p.injured);\n        if (recipient) {\n          this.state.ball.position = this.carriedBallPoint(recipient);\n          this.state.ball.velocity = { ...recipient.velocity };\n        }\n      }\n    }\n    decision() {\n      const p = this.owner();\n      if (!p) {\n        if (this.ballFlight) return;\n        this.kickoff(this.rng.chance(B.legacyLiterals.decision.value01) ? "home" : "away");\n        return;\n      }\n      const a = p.player.attributes, team = this.active(p.side).filter((q) => q !== p), opponents = this.active(other(p.side));\n      if (!team.length || !opponents.length) return;\n      const pressure = this.pressure(p), rel = toAttacking(p.position, p.side, this.state.half), tactic = this.state.tactics[p.side], opponentTactic = this.state.tactics[other(p.side)];\n      const target = team.reduce((best, q) => {\n        const r = toAttacking(q.position, p.side, this.state.half);\n        const score = r.x - rel.x - dist(q.position, p.position) * B.legacyLiterals.decision.value02 - this.pressure(q) * B.legacyLiterals.decision.value03;\n        return score > best.score ? { p: q, score } : best;\n      }, { p: team[0], score: -Infinity }).p;\n      const weights = [["short-pass", B.legacyLiterals.decision.value04 + a.passing / N], ["through-ball", B.legacyLiterals.decision.value05 + a.vision / N + (tactic.tempo - B.legacyLiterals.decision.value06) / N], ["long-pass", B.legacyLiterals.decision.value07 + a.technique / N], ["cross", rel.x > B.legacyLiterals.decision.value08 && Math.abs(rel.y - B.legacyLiterals.decision.value09) > B.legacyLiterals.decision.value10 ? B.legacyLiterals.decision.value11 : B.legacyLiterals.decision.value12], ["dribble", 1 + a.dribbling / N - pressure], ["shot", rel.x > B.legacyLiterals.decision.value13 ? 1 + (rel.x - B.legacyLiterals.decision.value14) / B.legacyLiterals.decision.value15 + a.finishing / N : 0], ["hold", 1 + a.composure / N - pressure], ["clear", pressure * B.legacyLiterals.decision.value16 + (rel.x < B.legacyLiterals.decision.value17 ? 1 : 0)]];\n      const temp = B.actionTemperature + B.decisionTemperature * (1 - a.decisions / N + (N - p.stamina) / N * B.legacyLiterals.decision.value18);\n      const max = Math.max(...weights.map((x) => x[1])), exps = weights.map((x) => Math.exp((x[1] - max) / temp));\n      let draw = this.rng.next() * exps.reduce((x, y) => x + y, 0), choice = weights[0][0];\n      for (let i = 0; i < weights.length; i++) {\n        draw -= exps[i];\n        if (draw <= 0) {\n          choice = weights[i][0];\n          break;\n        }\n      }\n      if (p.slot === "GK" && (choice === "dribble" || choice === "shot" || choice === "cross" || choice === "through-ball")) choice = "short-pass";\n      if (choice === "shot") {\n        const attackers = this.active(p.side).filter((q) => SLOT[q.slot].x >= B.forwardPaceThreshold);\n        const attackPace = attackers.reduce((sum, q) => sum + q.player.attributes.pace, 0) / Math.max(1, attackers.length);\n        const defenderPace = opponents.reduce((sum, q) => sum + q.player.attributes.pace, 0) / opponents.length;\n        const matchupFactor = clamp(1 + B.paceLineFactor * (attackPace - defenderPace) / N * opponentTactic.defensiveLine / N + B.widthMismatchFactor * (tactic.width / N * (N - opponentTactic.width) / N - B.widthNeutral), 0, 2);\n        const mentalityFactor = tactic.mentality === "attacking" || tactic.mentality === "very-attacking" ? B.mentalityAttackShotFactor : tactic.mentality === "defensive" || tactic.mentality === "very-defensive" ? B.mentalityDefendShotFactor : tactic.mentality === "positive" ? B.mentalityPositiveShotFactor : tactic.mentality === "cautious" ? B.mentalityCautiousShotFactor : 1;\n        if (this.rng.chance(B.shotAttemptGate * mentalityFactor * matchupFactor)) {\n          this.shot(p, pressure);\n          return;\n        }\n        choice = "short-pass";\n      }\n      if (choice === "hold") {\n        this.event("hold", p.side, p);\n        return;\n      }\n      if (choice === "dribble") {\n        const dribbleStats = this.result.players[p.player.id];\n        dribbleStats.dribbles++;\n        const defender = opponents.reduce((b, q) => dist(q.position, p.position) < dist(b.position, p.position) ? q : b, opponents[0]);\n        const attack = (a.dribbling + a.agility + a.balance) / B.legacyLiterals.decision.value19, def = (defender.player.attributes.tackling + defender.player.attributes.strength + defender.player.attributes.positioning) / B.legacyLiterals.decision.value20;\n        const success2 = this.rng.chance(clamp(B.legacyLiterals.decision.value21 + (attack - def) / N * B.duelSkill - pressure * B.legacyLiterals.decision.value22, B.legacyLiterals.decision.value23, B.legacyLiterals.decision.value24));\n        if (success2) dribbleStats.dribblesCompleted++;\n        else this.lastPass = null;\n        this.event("dribble", p.side, p, success2 ? "success" : "tackled", false, void 0, defender);\n        if (!success2) {\n          this.sendBall(defender);\n          this.result.stats[defender.side].tackles++;\n          this.result.players[defender.player.id].tackles++;\n        }\n        return;\n      }\n      if (choice === "clear") {\n        this.lastPass = null;\n        const defender = opponents[this.rng.int(opponents.length)];\n        this.event("clearance", p.side, p, "recovered", false, void 0, defender);\n        this.sendBall(defender);\n        return;\n      }\n      const distance = dist(p.position, target.position), s = this.result.stats[p.side], ps = this.result.players[p.player.id];\n      s.passes++;\n      ps.passes++;\n      if (choice === "through-ball" && this.rng.chance(B.offsidePerDecision) && toAttacking(target.position, p.side, this.state.half).x > B.legacyLiterals.decision.value25) {\n        this.event("offside", p.side, target, "free-kick");\n        this.sendBall(opponents[this.rng.int(opponents.length)]);\n        this.state.phase = "set-piece";\n        return;\n      }\n      const interceptor = opponents.reduce((best, q) => dist(q.position, target.position) < dist(best.position, target.position) ? q : best, opponents[0]);\n      const nearest = dist(interceptor.position, target.position), intercept = clamp((B.legacyLiterals.decision.value26 - nearest) / B.legacyLiterals.decision.value27, 0, 1);\n      const defensiveSkill = (interceptor.player.attributes.positioning + interceptor.player.attributes.anticipation) / 2;\n      const pressSkill = (a.technique + a.passing) / 2;\n      const pressPenalty = B.pressSkillFactor * opponentTactic.pressingIntensity / N * (B.pressSkillBaseline - pressSkill) / N;\n      const chance = clamp((B.passBase - pressPenalty + B.passSkill * (a.passing + a.technique + target.player.attributes.firstTouch) / (B.legacyLiterals.decision.value28 * N) - distance * B.passDistancePenalty - pressure * B.passPressurePenalty - intercept * B.interceptionPenalty - (defensiveSkill - B.skillBaseline) / N * B.passDefenderSkill) * this.contextual(p), B.legacyLiterals.decision.value29, B.legacyLiterals.decision.value30);\n      const success = this.rng.chance(chance);\n      if (success) {\n        s.passesCompleted++;\n        ps.passesCompleted++;\n        this.sendBall(target);\n        this.lastPass = { side: p.side, passer: p.player.id, receiver: target.player.id, kind: choice };\n      } else {\n        this.sendBall(interceptor);\n        this.result.players[interceptor.player.id].interceptions++;\n        this.lastPass = null;\n      }\n      this.event(choice, p.side, p, success ? "complete" : "intercepted", false, { distance, probability: chance }, target);\n    }\n    shot(p, pressure) {\n      const pos = toAttacking(p.position, p.side, this.state.half), distance = Math.hypot(B.pitchLength - pos.x, pos.y - B.pitchWidth / 2), a = p.player.attributes;\n      const keeper = this.active(other(p.side)).find((q) => q.slot === "GK");\n      const keeperQuality = keeper ? (keeper.player.attributes.gkReflexes + keeper.player.attributes.gkPositioning + keeper.player.attributes.oneOnOnes + keeper.player.attributes.handling) / B.legacyLiterals.shot.value01 : B.skillBaseline;\n      const finishing = (a.finishing + a.composure) / 2;\n      const angleFactor = B.shotAngleFloor + B.shotAngleWeight * Math.max(0, (B.pitchLength - pos.x) / Math.max(distance, 1));\n      const shotType = this.lastPass?.kind === "cross" ? "header" : "open-play";\n      const typeFactor = shotType === "header" ? B.headerShotFactor : 1;\n      const xg = clamp(B.shotBase * Math.exp(-B.shotDistanceDecay * distance) * (B.shotSkillBase + B.shotSkillScale * finishing / N) * (1 - pressure * B.shotPressurePenalty) * angleFactor * typeFactor, B.shotMinXg, B.shotMaxXg);\n      const goalProbability = clamp(xg * Math.exp((finishing - keeperQuality) * B.qualityShotFactor) * this.contextual(p), B.shotMinXg, B.shotMaxXg);\n      const stat = this.result.stats[p.side], ps = this.result.players[p.player.id];\n      if (this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id) this.result.players[this.lastPass.passer].keyPasses++;\n      stat.shots++;\n      stat.xG += xg;\n      stat.goalProbability += goalProbability;\n      ps.shots++;\n      ps.xG += xg;\n      ps.goalProbability += goalProbability;\n      const goal = this.rng.chance(goalProbability), saveChance = B.keeperSaveBase + B.keeperSaveSkill * ((keeper?.player.attributes.gkReflexes ?? B.legacyLiterals.shot.value02) + (keeper?.player.attributes.gkPositioning ?? B.legacyLiterals.shot.value03) + (keeper?.player.attributes.handling ?? B.legacyLiterals.shot.value04)) / (B.legacyLiterals.shot.value05 * N);\n      const outcome = goal ? "goal" : this.rng.chance(B.blockChance) ? "blocked" : keeper && this.rng.chance(saveChance) ? "saved" : "off-target";\n      const defenders = this.active(other(p.side)), blocker = defenders.length ? defenders.reduce((best, q) => dist(q.position, p.position) < dist(best.position, p.position) ? q : best, defenders[0]) : void 0;\n      const shot = { shooterId: p.player.id, side: p.side, outcome, data: { xG: xg, goalProbability, distance, shotType }, assistId: this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id ? this.lastPass.passer : void 0, rebound: outcome === "saved" && this.rng.chance(B.reboundChance) };\n      this.lastPass = null;\n      this.event("shot", p.side, p, "attempt", true, shot.data);\n      this.sendShot(shot, outcome === "saved" ? keeper : outcome === "blocked" ? blocker : void 0);\n    }\n    incidents() {\n      const owner = this.owner();\n      if (!owner) return;\n      const opposing = this.active(other(owner.side));\n      if (!opposing.length) return;\n      const strict = clamp((this.input.refereeStrictness ?? B.legacyLiterals.incidents.value01) / B.legacyLiterals.incidents.value02, B.legacyLiterals.incidents.value03, B.legacyLiterals.incidents.value04);\n      if (this.rng.chance(B.foulPerSecond * B.tick * strict)) {\n        const offender = opposing[this.rng.int(opposing.length)], s = this.result.stats[offender.side], ps = this.result.players[offender.player.id];\n        s.fouls++;\n        ps.fouls++;\n        this.event("foul", offender.side, offender, "free-kick");\n        this.state.phase = "set-piece";\n        if (this.rng.chance(B.redPerFoul * strict)) {\n          offender.red = true;\n          s.redCards++;\n          ps.redCards++;\n          this.additional += B.cardDelay;\n          this.event("red-card", offender.side, offender, "dismissed", true);\n        } else if (this.rng.chance(B.yellowPerFoul * strict * (offender.yellows ? B.secondYellowFactor : 1))) {\n          offender.yellows++;\n          s.yellowCards++;\n          ps.yellowCards++;\n          this.additional += B.cardDelay;\n          this.event("yellow-card", offender.side, offender, "booked", true);\n          if (offender.yellows >= 2) {\n            offender.red = true;\n            s.redCards++;\n            ps.redCards++;\n            this.event("red-card", offender.side, offender, "second-yellow", true);\n          }\n        }\n        if (this.rng.chance(B.penaltyPerFoul)) {\n          this.event("penalty", owner.side, owner, "awarded", true);\n          this.shot(owner, 0);\n        }\n      }\n      if (this.rng.chance(B.injuryPerSecond * B.tick * (B.legacyLiterals.incidents.value05 + owner.player.hidden.injuryProneness / N) * (1 + (N - owner.stamina) / N))) {\n        owner.injured = true;\n        this.additional += B.injuryDelay;\n        this.event("injury", owner.side, owner, this.rng.chance(B.nonContactFraction) ? "non-contact" : "contact", true);\n        const bench = this.benches[owner.side];\n        if (this.state.subsRemaining[owner.side] > 0 && bench.length) {\n          const fit = (candidate) => candidate.positions.find((pos) => pos.position === owner.slot)?.familiarity ?? 0;\n          const replacement = bench.reduce((best, q) => fit(q) > fit(best) ? q : best, bench[0]);\n          this.makeSubstitution(owner.side, owner.player.id, replacement.id);\n        } else {\n          const replacement = this.active(owner.side)[0];\n          this.state.ball.ownerId = replacement?.player.id ?? null;\n        }\n      }\n      if (this.rng.chance(B.cornerPerSecond * B.tick)) {\n        this.result.stats[owner.side].corners++;\n        this.event("corner", owner.side, owner, "awarded");\n        this.state.phase = "set-piece";\n      }\n    }\n    snapshot() {\n      const track = this.result.snapshots;\n      if (!track) return;\n      const offset2 = track.frameCount * track.stride;\n      if (offset2 + track.stride > this.snapshotBuffer.length) {\n        const grown = new Float32Array(this.snapshotBuffer.length * 2);\n        grown.set(this.snapshotBuffer);\n        this.snapshotBuffer = grown;\n      }\n      this.state.players.forEach((p, i) => {\n        this.snapshotBuffer[offset2 + i * 2] = p.active && !p.red && !p.injured ? p.position.x : NaN;\n        this.snapshotBuffer[offset2 + i * 2 + 1] = p.active && !p.red && !p.injured ? p.position.y : NaN;\n      });\n      this.snapshotBuffer[offset2 + B.snapshotBallX] = this.state.ball.position.x;\n      this.snapshotBuffer[offset2 + B.snapshotBallY] = this.state.ball.position.y;\n      track.frameCount++;\n      track.frames = this.snapshotBuffer.subarray(0, track.frameCount * track.stride);\n    }\n    tick() {\n      if (this.state.phase === "full-time") return;\n      this.state.time += B.tick;\n      this.move();\n      this.incidents();\n      if (this.pendingShot && this.state.time >= this.pendingShot.at) {\n        const pending = this.pendingShot;\n        this.pendingShot = void 0;\n        const recipient = pending.recipientId ? this.state.players.find((p) => p.player.id === pending.recipientId && p.active && !p.red && !p.injured) : void 0;\n        this.resolveShot(pending.shot, recipient);\n      }\n      if (this.goalRestart && this.state.time >= this.goalRestart.at) this.kickoff(this.goalRestart.side);\n      if (this.state.time >= this.nextDecision && !this.ballFlight && !this.goalRestart && !this.pendingShot) {\n        this.state.phase = "open-play";\n        this.decision();\n        this.nextDecision = this.state.time + B.decisionInterval;\n      }\n      if (this.input.ai && this.state.time - this.lastAi >= B.aiInterval) {\n        this.lastAi = this.state.time;\n        this.ai();\n      }\n      this.snapshot();\n      if (this.state.time >= this.halfEnd + Math.min(this.additional, B.maxStoppage) && !this.ballFlight && !this.goalRestart && !this.pendingShot) {\n        if (this.state.half === 1) {\n          this.event("half-time", void 0, void 0, void 0, true);\n          this.state.phase = "half-time";\n          this.state.half = 2;\n          this.halfEnd = this.state.time + B.halfSeconds;\n          this.additional = 0;\n          for (const p of this.state.players) {\n            p.stamina = clamp(p.stamina + B.halfTimeRecovery * (p.player.attributes.stamina + p.player.hidden.professionalism) / (2 * N), 0, N);\n            p.position = fromAttacking(this.shapeAnchor(p), p.side, 2);\n            p.velocity = { x: 0, y: 0 };\n          }\n          this.kickoff("away");\n        } else {\n          this.state.phase = "full-time";\n          this.event("full-time");\n          this.result.durationSeconds = this.state.time;\n          const total = this.possessionTicks.home + this.possessionTicks.away;\n          this.result.stats.home.possession = total ? B.legacyLiterals.tick.value01 * this.possessionTicks.home / total : B.legacyLiterals.tick.value02;\n          this.result.stats.away.possession = B.legacyLiterals.tick.value03 - this.result.stats.home.possession;\n          finalize(this.result);\n        }\n      }\n    }\n    /** Current possession and accuracy without waiting for full time. */\n    liveStats() {\n      const h = this.result.stats.home, a = this.result.stats.away, total = this.possessionTicks.home + this.possessionTicks.away;\n      const hp = total ? N * this.possessionTicks.home / total : N / 2;\n      return { home: { ...h, possession: hp, passAccuracy: h.passes ? N * h.passesCompleted / h.passes : 0 }, away: { ...a, possession: N - hp, passAccuracy: a.passes ? N * a.passesCompleted / a.passes : 0 } };\n    }\n    /** Rating estimates use the same non-mutating calculation as full-time ratings. */\n    livePlayers() {\n      return Object.fromEntries(Object.entries(this.result.players).map(([id, p]) => [id, { ...p, rating: playerRating(p) }]));\n    }\n    runUntil(seconds) {\n      if (!Number.isFinite(seconds) || seconds < this.state.time) throw new Error("Time must be finite and not earlier than the current time");\n      while (this.state.time < seconds && this.state.phase !== "full-time") this.tick();\n      return this.state;\n    }\n    runUntilNextKeyEvent() {\n      const start = this.keyCounter;\n      while (this.keyCounter === start && this.state.phase !== "full-time") this.tick();\n      return this.state;\n    }\n    finish() {\n      while (this.state.phase !== "full-time") this.tick();\n      if (this.result.snapshots && this.result.snapshots.frames.length !== this.result.snapshots.frames.buffer.byteLength / Float32Array.BYTES_PER_ELEMENT) this.result.snapshots.frames = this.result.snapshots.frames.slice();\n      return this.result;\n    }\n    applyTactics(side, tactics) {\n      this.requireSide(side);\n      this.state.tactics[side] = structuredClone(tactics);\n      for (const p of this.state.players) {\n        const role = tactics.playerRoles[p.player.id];\n        if (p.side === side && role) {\n          p.slot = role.position;\n          p.role = role.role;\n          p.duty = role.duty;\n        }\n      }\n    }\n    makeSubstitution(side, outId, inId) {\n      this.requireSide(side);\n      if (this.state.phase === "full-time") throw new Error("Match is over");\n      if (this.state.subsRemaining[side] <= 0) throw new Error("No substitutions remaining");\n      const index = this.state.players.findIndex((p) => p.side === side && p.player.id === outId && p.active && !p.red), benchIndex = this.benches[side].findIndex((p) => p.id === inId);\n      if (index < 0 || benchIndex < 0) throw new Error("Invalid substitution: player must be active and replacement on bench");\n      const out = this.state.players[index], incoming = this.benches[side].splice(benchIndex, 1)[0];\n      const replacement = { ...out, player: incoming, stamina: incoming.condition, morale: incoming.morale, yellows: 0, red: false, injured: false, active: true, velocity: { x: 0, y: 0 } };\n      const roles = this.state.tactics[side].playerRoles, assignment = roles[outId];\n      delete roles[outId];\n      roles[inId] = assignment ? { ...assignment, playerId: inId } : { playerId: inId, position: out.slot, role: out.role, duty: out.duty };\n      this.state.players[index] = replacement;\n      if (this.result.snapshots) {\n        const track = this.result.snapshots;\n        const header = { startFrame: track.frameCount, playerIds: this.state.players.map((p) => p.player.id) };\n        if (track.identityHeaders[track.identityHeaders.length - 1]?.startFrame === header.startFrame) track.identityHeaders[track.identityHeaders.length - 1] = header;\n        else track.identityHeaders.push(header);\n      }\n      this.state.subsRemaining[side]--;\n      this.additional += B.substitutionDelay;\n      if (this.state.ball.ownerId === outId) this.state.ball.ownerId = inId;\n      if (this.ballFlight?.targetId === outId) this.ballFlight.targetId = inId;\n      if (this.pendingShot?.recipientId === outId) this.pendingShot.recipientId = inId;\n      this.event("substitution", side, out, "replaced", true, { incomingId: inId });\n    }\n    changeRole(playerId, role) {\n      const p = this.state.players.find((x) => x.player.id === playerId && x.active);\n      if (!p) throw new Error("Player not active");\n      p.role = role;\n      const roles = this.state.tactics[p.side].playerRoles;\n      roles[playerId] = { playerId, position: p.slot, role, duty: p.duty };\n    }\n    teamTalk(side, type) {\n      this.requireSide(side);\n      const effect = type === "demand" ? -B.talkEffect : B.talkEffect;\n      for (const p of this.active(side)) p.morale = clamp(p.morale + effect, 0, N);\n      this.event("team-talk", side, void 0, type, false, { moraleEffect: effect });\n      return effect;\n    }\n    requireSide(side) {\n      if (side !== "home" && side !== "away") throw new Error("Invalid side");\n    }\n    ai() {\n      for (const side of ["home", "away"]) {\n        if (this.input.aiSides && !this.input.aiSides.includes(side)) continue;\n        const team = this.active(side), tired = team.filter((p) => p.slot !== "GK").sort((a, b) => a.stamina - b.stamina)[0], bench = this.benches[side];\n        if (tired && tired.stamina < B.substitutionEnergy && bench.length && this.state.subsRemaining[side]) this.makeSubstitution(side, tired.player.id, bench[0].id);\n        const lead = side === "home" ? this.state.homeScore - this.state.awayScore : this.state.awayScore - this.state.homeScore;\n        const minute = this.state.time / B.legacyLiterals.ai.value01;\n        if (lead < 0 && minute > B.chaseMinute || lead > 0 && minute > B.protectMinute) {\n          const t = structuredClone(this.state.tactics[side]);\n          t.mentality = lead < 0 ? "attacking" : "defensive";\n          this.applyTactics(side, t);\n        }\n      }\n    }\n  };\n\n  // src/game/engineWorker.ts\n  var scope = globalThis;\n  var engine;\n  var offset = 0;\n  function view() {\n    if (!engine) throw Error("No match started");\n    const result = engine.result, events = result.events.slice(offset);\n    offset = result.events.length;\n    return { state: engine.state, stats: engine.liveStats(), players: engine.livePlayers(), events, result: engine.state.phase === "full-time" ? engine.finish() : void 0 };\n  }\n  scope.onmessage = ({ data: m }) => {\n    try {\n      let payload;\n      if (m.type === "ping") {\n        scope.postMessage({ id: m.id, ok: true, payload: "pong" });\n        return;\n      }\n      if (m.type === "batch-fast") {\n        const list = m.inputs ?? [], results = [];\n        for (let i = 0; i < list.length; i++) {\n          const r = simulateFast(list[i].input);\n          results.push({ leagueId: list[i].leagueId, fixtureId: list[i].fixtureId, homeScore: r.homeScore, awayScore: r.awayScore });\n          if ((i + 1) % BALANCE.worldCompetitions.fastBatchProgressEvery === 0 || i + 1 === list.length) scope.postMessage({ id: m.id, progress: { done: i + 1, total: list.length } });\n        }\n        payload = results;\n      } else if (m.type === "batch") {\n        const list = m.inputs ?? [], results = [];\n        for (let i = 0; i < list.length; i++) {\n          results.push({ fixtureId: list[i].fixtureId, result: new MatchEngine(list[i].input).finish() });\n          scope.postMessage({ id: m.id, progress: { done: i + 1, total: list.length } });\n        }\n        payload = results;\n      } else if (m.type === "start") {\n        engine = new MatchEngine(m.input);\n        offset = 0;\n        payload = view();\n      } else {\n        if (!engine) throw Error("No match started");\n        if (m.type === "next") engine.runUntilNextKeyEvent();\n        else if (m.type === "run") engine.runUntil(m.until);\n        else if (m.type === "finish") engine.finish();\n        else if (m.type === "tactics") engine.applyTactics(m.side, m.tactics);\n        else if (m.type === "sub") engine.makeSubstitution(m.side, m.out, m.incoming);\n        else if (m.type === "role") engine.changeRole(m.playerId, m.role);\n        else if (m.type === "talk") engine.teamTalk(m.side, m.talk);\n        else throw Error("Unknown command");\n        payload = view();\n      }\n      scope.postMessage({ id: m.id, ok: true, payload });\n    } catch (e) {\n      scope.postMessage({ id: m.id, ok: false, error: { message: e instanceof Error ? e.message : String(e), stack: e instanceof Error ? e.stack : void 0 } });\n    }\n  };\n})();\n'], { type: "text/javascript" }));
          this.worker = new Worker(url);
          this.attach();
          const pong = await this.runWorker({ type: "ping", fields: {} }, void 0, 1800);
          if (pong !== "pong") throw Error("Invalid worker ping reply");
          remembered = kind;
          setStrategy(kind === "file" ? "worker.js file" : "inline Blob worker");
          if (this.failure) {
            report(this.failure.step, this.failure.error, "recovered");
            this.failure = void 0;
          }
          return;
        } catch (error) {
          this.failure = { step: `${kind} worker startup`, error };
          this.worker?.terminate();
          this.worker = void 0;
        } finally {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
        }
      }
      this.useMain();
      remembered = "main";
      setStrategy("main thread (worker restricted)");
    }
    attach() {
      const w = this.worker;
      w.onmessage = ({ data }) => {
        const p = this.waiting.get(data.id);
        if (!p) return;
        if (data.progress) {
          clearTimeout(p.timer);
          p.timer = setTimeout(() => {
            this.waiting.delete(data.id);
            p.reject(Error("Worker timed out receiving progress"));
          }, this.timeoutMs);
          p.progress?.(data.progress.done, data.progress.total);
          return;
        }
        clearTimeout(p.timer);
        this.waiting.delete(data.id);
        if (data.ok) p.resolve(data.payload);
        else {
          const e = new Error(data.error?.message || data.error || "Worker engine error");
          if (data.error?.stack) e.stack = data.error.stack;
          p.reject(e);
        }
      };
      w.onerror = (e) => {
        const error = new Error(`${e.message || "Worker failed to load"} (${e.filename || "unknown source"}:${e.lineno || 0}:${e.colno || 0})`);
        for (const p of this.waiting.values()) {
          clearTimeout(p.timer);
          p.reject(error);
        }
        this.waiting.clear();
      };
      w.onmessageerror = () => {
        for (const p of this.waiting.values()) {
          clearTimeout(p.timer);
          p.reject(Error("Could not deserialize worker response"));
        }
        this.waiting.clear();
      };
    }
    useMain() {
      this.fallback = true;
      this.local = new LocalEngine();
      this.worker?.terminate();
      this.worker = void 0;
    }
    recovered() {
      if (this.failure) {
        report(this.failure.step, this.failure.error, "recovered");
        this.failure = void 0;
      }
      if (!this.announced) {
        this.announced = true;
        globalThis.dispatchEvent(new CustomEvent("manager-fallback", { detail: { preferred: mainThreadPreferred() } }));
      }
    }
    runWorker(command, progress, timeout = this.timeoutMs) {
      return new Promise((resolve, reject) => {
        const id = ++this.serial;
        const timer2 = setTimeout(() => {
          this.waiting.delete(id);
          reject(Error(`Worker timed out during ${command.type}`));
        }, timeout);
        this.waiting.set(id, { resolve, reject, progress, timer: timer2 });
        try {
          this.worker.postMessage({ id, type: command.type, ...command.fields });
        } catch (e) {
          clearTimeout(timer2);
          this.waiting.delete(id);
          reject(e);
        }
      });
    }
    async send(type, fields = {}, progress) {
      await this.ready;
      let copy = fields;
      try {
        copy = structuredClone(fields);
      } catch (error) {
        this.failure = { step: `Cloning input for ${type}`, error };
        this.useMain();
        remembered = "main";
        setStrategy("main thread (uncloneable input)");
        try {
          for (const previous of this.history) await this.local.execute(previous);
        } catch (replayError) {
          report("Replaying match on main thread", replayError);
          throw replayError;
        }
      }
      const cmd = { type, fields: copy };
      if (!this.fallback) {
        try {
          const result = await this.runWorker(cmd, progress);
          if (type !== "batch" && type !== "batch-fast") this.history.push(cmd);
          return result;
        } catch (error) {
          this.failure = { step: `Worker ${type}: sending, running or receiving`, error };
          this.useMain();
          remembered = "main";
          setStrategy("main thread (worker restricted)");
          try {
            for (const previous of this.history) await this.local.execute(previous);
          } catch (error2) {
            report("Replaying match on main thread", error2);
            throw error2;
          }
        }
      }
      try {
        const result = await this.local.execute(cmd, progress);
        if (type !== "batch" && type !== "batch-fast") this.history.push(cmd);
        this.recovered();
        return result;
      } catch (error) {
        report(`Main-thread fallback: ${type}`, error);
        throw error;
      }
    }
    start(input) {
      return this.send("start", { input });
    }
    next() {
      return this.send("next");
    }
    run(until) {
      return this.send("run", { until });
    }
    finish() {
      return this.send("finish");
    }
    tactics(side2, tactics) {
      return this.send("tactics", { side: side2, tactics });
    }
    sub(side2, out, incoming) {
      return this.send("sub", { side: side2, out, incoming });
    }
    role(playerId, role) {
      return this.send("role", { playerId, role });
    }
    talk(side2, talk) {
      return this.send("talk", { side: side2, talk });
    }
    batch(inputs, progress) {
      return this.send("batch", { inputs }, progress);
    }
    batchFast(inputs, progress) {
      return this.send("batch-fast", { inputs }, progress);
    }
    close() {
      this.worker?.terminate();
      for (const p of this.waiting.values()) {
        clearTimeout(p.timer);
        p.reject(Error("Worker closed"));
      }
      this.waiting.clear();
    }
  };

  // src/game/saves.ts
  var DB = "northland-manager";
  var STORE = "saves";
  function database() {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open(DB, 2);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: "id" });
        if (!r.result.objectStoreNames.contains("databases")) r.result.createObjectStore("databases", { keyPath: "id" });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async function action(mode, fn) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode), request = fn(tx.objectStore(STORE));
      let value;
      request.onsuccess = () => {
        value = request.result;
      };
      tx.oncomplete = () => {
        db.close();
        resolve(value);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error || Error("Save transaction aborted"));
      };
    });
  }
  async function save(id, name, state2) {
    await action("readwrite", (s) => s.put({ id, name, savedAt: (/* @__PURE__ */ new Date()).toISOString(), state: state2 }));
  }
  async function listSaves() {
    return (await action("readonly", (s) => s.getAll())).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  }
  async function load(id) {
    const slot = await action("readonly", (s) => s.get(id));
    if (!slot) throw Error("Save not found");
    if (slot.state.engineVersion !== ENGINE_VERSION) throw Error("This save requires a different engine version");
    return migrateCareer(slot.state);
  }
  async function removeSave(id) {
    await action("readwrite", (s) => s.delete(id));
  }
  async function putDatabase(data) {
    const db = await database();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("databases", "readwrite");
      tx.objectStore("databases").put({ id: "active", data });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }
  async function getDatabase() {
    const db = await database();
    const data = await new Promise((resolve, reject) => {
      const tx = db.transaction("databases", "readonly"), r = tx.objectStore("databases").get("active");
      r.onsuccess = () => resolve(r.result?.data ?? null);
      r.onerror = () => reject(r.error);
    });
    db.close();
    return data;
  }
  async function clearDatabase() {
    const db = await database();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("databases", "readwrite");
      tx.objectStore("databases").delete("active");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }

  // src/ui/app.ts
  var root = document.querySelector("#app");
  var seed = 42;
  var importData = null;
  var importWorldData = null;
  var wizardMulti = null;
  var wizardLeague = "eng-1";
  var worldLeagueView = "";
  var wizardSource = "fictional";
  var wizardStep = 1;
  var wizardClub = "";
  var wizardManager = "Manager";
  var wizardNationality = "Northland";
  var wizardAge = 40;
  var wizardStyle = "balanced";
  var menuScreen = "menu";
  var importReport = "";
  var theme = (() => {
    try {
      return localStorage.getItem("dugout-theme") || "dark";
    } catch {
      return "dark";
    }
  })();
  var reduceMotion = (() => {
    try {
      return localStorage.getItem("dugout-motion") === "reduce";
    } catch {
      return false;
    }
  })();
  var staffCandidate = "";
  var playerReturnScreen = "squad";
  var playerReturnClub = "";
  var clubReturnScreen = "table";
  var inboxFilter = "all";
  var selectedToken = "";
  var tacticsTab = "lineup";
  var benchSort = "position";
  var fallbackActive = false;
  var state = null;
  var screen = "start";
  var detail = "";
  var busy = false;
  var notice = "";
  var worker = null;
  var match = null;
  var matchEvents = [];
  var fixtureId = "";
  var side = "home";
  var playing = false;
  var timer;
  var speed = "1";
  var tab = "commentary";
  var pending;
  var h = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var number = (x) => Math.round(x);
  var btn = (label, action2, extra = "") => `<button data-action="${action2}" ${extra}>${h(label)}</button>`;
  function worldForClub(id) {
    const s = state;
    if (!s) return void 0;
    if (s.world.clubs[id]) return s.world;
    return s.multiWorld?.leagueIds.map((lid) => s.multiWorld.leagues[lid]).find((w) => !!w.clubs[id]);
  }
  function worldForPlayer(id) {
    const s = state;
    if (!s) return void 0;
    if (s.world.players[id]) return s.world;
    return s.multiWorld?.leagueIds.map((lid) => s.multiWorld.leagues[lid]).find((w) => !!w.players[id]);
  }
  function player(id) {
    return worldForPlayer(id).players[id];
  }
  function playerName(id) {
    return id && worldForPlayer(id)?.players[id]?.name || "A player";
  }
  function clubName(id) {
    return worldForClub(id)?.clubs[id]?.name || id;
  }
  function divisionStandings(w) {
    return standings(w.league.clubs, w.season.fixtures.filter((f) => f.played && f.homeScore !== void 0 && f.awayScore !== void 0).map((f) => ({ homeClubId: f.homeClubId, awayClubId: f.awayClubId, homeScore: f.homeScore, awayScore: f.awayScore })), BALANCE.worldCompetitions.points);
  }
  function divisionRecord(w, id) {
    const games = w.season.fixtures.filter((f) => f.played && (f.homeClubId === id || f.awayClubId === id) && f.homeScore !== void 0 && f.awayScore !== void 0), wins = games.filter((f) => f.homeClubId === id ? f.homeScore > f.awayScore : f.awayScore > f.homeScore).length, draws = games.filter((f) => f.homeScore === f.awayScore).length;
    return { played: games.length, wins, draws, losses: games.length - wins - draws };
  }
  function divisionFixtureList(w, fixtures) {
    return fixtures.length ? fixtures.map((f) => `<div class="world-fixture"><time>${h(f.date)}</time><button class="link" data-action="club" data-value="${h(f.homeClubId)}">${h(w.clubs[f.homeClubId]?.name ?? f.homeClubId)}</button><b>${h(score(f))}</b><button class="link" data-action="club" data-value="${h(f.awayClubId)}">${h(w.clubs[f.awayClubId]?.name ?? f.awayClubId)}</button></div>`).join("") : "<p>No fixtures to show.</p>";
  }
  function score(f) {
    return f.homeScore === void 0 ? "vs" : `${f.homeScore} \u2013 ${f.awayScore}`;
  }
  function field(id) {
    return document.getElementById(id)?.value ?? "";
  }
  function nav() {
    const items = [["home", "Home"], ["squad", "Squad"], ["tactics", "Tactics"], ["fixtures", "Fixtures"], ["training", "Training"], ["academy", "Academy"], ["scouting", "Scouting"], ["international", "International"], ["world", "World"], ["transfers", "Transfers"], ["finances", "Finances"], ["board", "Board"], ["table", "League"], ["inbox", "Inbox"], ["staff", "Staff"], ["saves", "Saves"], ["settings", "Settings"]];
    const icons = { home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', squad: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>', tactics: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="3"/>', fixtures: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>', table: '<path d="M5 4h14v5a7 7 0 0 1-14 0zM8 21h8m-4-5v5M5 6H2v2a4 4 0 0 0 4 4m13-6h3v2a4 4 0 0 1-4 4"/>', inbox: '<path d="M4 5h16v14H4zM4 6l8 7 8-7"/>', staff: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>', saves: '<path d="M4 3h14l3 3v15H3V3zM7 3v6h10V3M7 21v-8h10v8"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/><circle cx="12" cy="12" r="8"/>', board: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8m-4-3v3M7 13l3-3 3 2 4-4"/>', finances: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-5 5h2"/>', transfers: '<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>', world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', international: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', academy: '<path d="M4 19h16M6 19V9l6-5 6 5v10M9 19v-5h6v5"/>', scouting: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>', training: '<path d="M4 5h16v14H4zM8 9h8m-8 4h8m-8 4h5"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>' };
    const icon = (id) => `<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg></span>`;
    const mainScreen = screen === "player" ? playerReturnScreen === "club" ? clubReturnScreen : playerReturnScreen : screen === "club" ? clubReturnScreen : screen === "staff-contract" || screen === "staff-dismiss" ? "staff" : screen === "facility-review" ? "board" : screen === "academy-release" ? "academy" : screen;
    const item = (id, label, mobile = false) => {
      const active = id === "more" ? ["more", "training", "academy", "scouting", "international", "world", "transfers", "finances", "board", "table", "inbox", "staff", "saves", "settings", "club"].includes(mainScreen) : mainScreen === id;
      return `<button class="nav-item ${active ? "active" : ""}" data-action="nav" data-value="${id}" ${active ? 'aria-current="page"' : ""}>${icon(id)}<span class="nav-label">${label}</span>${!mobile && id === "inbox" && state?.inbox.filter((m) => !m.read).length ? `<span class="nav-badge">${state.inbox.filter((m) => !m.read).length}</span>` : ""}</button>`;
    };
    return `<nav class="side-nav" aria-label="Career navigation"><div class="side-title">DUGOUT <small>CAREER</small></div><div class="nav-group-label">YOUR WORKSPACE</div>${items.map(([id, label]) => item(id, label)).join("")}<div class="nav-foot"><span class="nav-status-dot"></span> CAREER MODE <small>OFFLINE</small></div></nav><nav class="mobile-nav" aria-label="Mobile career navigation">${[...items.slice(0, 4), ["more", "More"]].map(([id, label]) => item(id, label, true)).join("")}</nav>`;
  }
  function shell(content) {
    const c = state?.world.clubs[state.userClubId];
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = reduceMotion ? "reduce" : "normal";
    if (c && /^#[0-9a-f]{6}$/i.test(c.colors.primary)) document.documentElement.style.setProperty("--club", c.colors.primary);
    else document.documentElement.style.removeProperty("--club");
    const globalAction = state && screen !== "match" && screen !== "post" ? `<button class="primary top-continue" data-action="${seasonOver(state) ? screen === "season-review" ? "next-season" : "season-review" : screen === "prematch" ? "play-match" : "continue"}" ${busy ? "disabled" : ""}>${seasonOver(state) ? screen === "season-review" ? "Start next season" : "Next season" : screen === "prematch" ? "Play match" : "Go to match day"}</button>` : "";
    return `<header><div class="brand">DUGOUT<span> / FOOTBALL MANAGER</span></div>${state ? `<div class="header-career"><div class="top-club"><span class="club-badge" aria-hidden="true">${h((c?.shortName || "FC").slice(0, 2).toUpperCase())}</span><span class="top-club-copy"><small class="header-label">YOUR CLUB</small><strong>${h(clubName(state.userClubId))}</strong></span></div><div class="header-date"><small class="header-label">GAME DATE</small><strong>${h(state.currentDate)}</strong></div>${globalAction}</div>` : ""}</header>${state && screen !== "match" ? nav() : ""}<main>${fallbackActive ? `<div class="fallback-banner">${diagnostics().mainThreadPreferred ? "Running engine on the main thread as requested" : "Running without background worker: this environment restricts workers"} \xB7 <button data-action="nav" data-value="settings">Diagnostics</button></div>` : ""}${notice ? `<div class="notice" role="status">${h(notice)} ${diagnostics().lastError ? btn("Copy details", "copy-diagnostics") : ""}<button data-action="dismiss" aria-label="Dismiss">\xD7</button></div>` : ""}${content}</main>`;
  }
  function tableHTML() {
    const rows = table(state);
    return `<div class="scroll"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th><th>Form</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.clubId === state.userClubId ? "selected" : ""}"><td>${i + 1}</td><td><button class="link" data-action="club" data-value="${h(r.clubId)}">${h(clubName(r.clubId))}</button></td><td>${r.played}</td><td>${r.won}</td><td>${r.drawn}</td><td>${r.lost}</td><td>${r.gf - r.ga}</td><td><b>${r.points}</b></td><td>${r.form.slice(-5).map((x) => `<i class="form ${x}">${x}</i>`).join("")}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function wizardWorld() {
    if (wizardSource === "imported-world" && importWorldData) {
      wizardMulti ?? (wizardMulti = buildImportedMultiWorld(importWorldData, seed));
      if (!wizardMulti.leagues[wizardLeague]) wizardLeague = wizardMulti.leagueIds[0];
      return wizardMulti.leagues[wizardLeague];
    }
    if (wizardSource === "multi") {
      wizardMulti ?? (wizardMulti = generateMultiLeagueWorld(seed));
      return wizardMulti.leagues[wizardLeague];
    }
    return wizardSource === "imported" && importData ? importedWorld(importData, seed) : generateWorld(seed);
  }
  function renderClubPreview(world) {
    const id = field("wizard-club") || world.league.clubs[0], club = world.clubs[id], node = document.getElementById("club-preview");
    if (!node || !club) return;
    const avg = club.squad.reduce((sum, p) => sum + world.players[p].currentAbility, 0) / club.squad.length;
    node.innerHTML = `<div class="club-preview"><span class="club-badge large">${h(club.shortName.slice(0, 2).toUpperCase())}</span><div><h2>${h(club.name)}</h2><p>${h(club.stadium.name)} \xB7 ${club.stadium.capacity.toLocaleString()} capacity</p><p>Reputation ${number(club.reputation)} \xB7 Squad ${number(avg)} OVR \xB7 Transfer budget ${number(club.finances.transferBudget)}k</p><p>Board expectation: compete in the league.</p></div></div>`;
  }
  function showStaffCandidate() {
    const id = field("staff-candidate"), member = state?.world.staff[id], preview = document.getElementById("staff-candidate-preview"), wage = document.getElementById("staff-offer-wage");
    if (!member || !preview || !state) return;
    staffCandidate = id;
    const interviewed = !!state.staffInterviews?.[id], coach = staffRatingRange(member.ratings.coachingAbility, interviewed), judge = staffRatingRange(member.ratings.judgingAbility, interviewed), poach = !!member.clubId;
    preview.innerHTML = `<p>${h(member.role.replace(/-/g, " "))} \xB7 ${h(member.specialty)} \xB7 ${poach ? `At ${h(clubName(member.clubId))}` : "Free agent"}<br>Estimated coaching ${coach.low}\u2013${coach.high} \xB7 judging ${judge.low}\u2013${judge.high}${interviewed ? `<br>Personality: ${h(member.personality)} \xB7 Interview complete` : ""}</p><p>Minimum wage demand ${staffMinimumWage(member, poach)}k per week.${poach ? ` Compensation to current club: ${staffPoachingCompensation(member).toFixed(2)}k.` : ""}</p>`;
    if (wage) wage.value = String(staffMinimumWage(member, poach));
  }
  var renderedKey = "";
  function commitScreen(content) {
    const key = state ? screen : menuScreen, same = key === renderedKey, scrollY = window.scrollY, scrollX = window.scrollX;
    const scrollers = same ? [...root.querySelectorAll(".scroll,.tabs,.bench-strip")].map((el) => ({ top: el.scrollTop, left: el.scrollLeft })) : [];
    const active = same && document.activeElement instanceof HTMLElement && root.contains(document.activeElement) ? document.activeElement : null;
    const focusId = active?.id ?? "", focusValue = active instanceof HTMLInputElement || active instanceof HTMLSelectElement ? active.value : void 0;
    const oldView = same && screen === "match" ? root.querySelector(".live-view") : null;
    const markup = shell(content), holder = document.createElement("div");
    holder.innerHTML = markup;
    const newView = oldView ? holder.querySelector(".live-view") : null, oldMain = oldView?.parentElement, newMain = newView?.parentElement;
    if (oldView && newView && oldMain && newMain) {
      for (const selector of [".live-view-header", ".live-legend", ".live-hint"]) {
        const old = oldView.querySelector(selector), fresh = newView.querySelector(selector);
        if (old && fresh) old.innerHTML = fresh.innerHTML;
      }
      const oldPitch = oldView.querySelector(".live-pitch-svg"), newPitch = newView.querySelector(".live-pitch-svg"), oldActors = oldPitch.querySelector(".live-actors"), newActors = newPitch.querySelector(".live-actors"), keep = /* @__PURE__ */ new Set();
      const animate = playing && !reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && speed !== "key", duration = speed === "4" ? 225 : 900;
      for (const animation of oldPitch.getAnimations({ subtree: true })) {
        if (playing) animation.play();
        else animation.pause();
      }
      for (const item of newActors.querySelectorAll("[data-player-id]")) {
        const id = item.dataset.playerId;
        keep.add(id);
        const prior = [...oldActors.querySelectorAll("[data-player-id]")].find((e) => e.dataset.playerId === id);
        if (prior) {
          const target = item.getAttribute("transform"), previous = prior.getAttribute("transform"), computed = getComputedStyle(prior).transform;
          prior.setAttribute("class", item.getAttribute("class"));
          if (target !== previous) {
            prior.getAnimations().forEach((a) => a.cancel());
            prior.setAttribute("transform", target);
            if (animate) prior.animate([{ transform: computed }, { transform: target.replace("translate(", "translate(").replace(" ", "px, ").replace(")", "px)") }], { duration, easing: "linear" });
          }
        } else oldActors.appendChild(item.cloneNode(true));
      }
      for (const item of oldActors.querySelectorAll("[data-player-id]")) if (!keep.has(item.dataset.playerId)) item.remove();
      const ball = oldPitch.querySelector(".live-ball"), freshBall = newPitch.querySelector(".live-ball"), oldX = ball.getAttribute("cx"), oldY = ball.getAttribute("cy"), x = freshBall.getAttribute("cx"), y = freshBall.getAttribute("cy");
      if (x !== oldX || y !== oldY) {
        const style = getComputedStyle(ball), fromX = style.getPropertyValue("cx") || `${oldX}px`, fromY = style.getPropertyValue("cy") || `${oldY}px`;
        ball.getAnimations().forEach((a) => a.cancel());
        ball.setAttribute("cx", x);
        ball.setAttribute("cy", y);
        if (animate) ball.animate([{ cx: fromX, cy: fromY }, { cx: `${x}px`, cy: `${y}px` }], { duration, easing: "linear" });
      }
      for (const node of [...oldMain.childNodes]) if (node !== oldView) node.remove();
      let after = false;
      for (const node of [...newMain.childNodes]) {
        if (node === newView) {
          after = true;
          continue;
        }
        if (after) oldMain.appendChild(node);
        else oldMain.insertBefore(node, oldView);
      }
    } else root.innerHTML = markup;
    renderedKey = key;
    if (same) {
      root.querySelectorAll(".scroll,.tabs,.bench-strip").forEach((el, i) => {
        if (scrollers[i]) {
          el.scrollTop = scrollers[i].top;
          el.scrollLeft = scrollers[i].left;
        }
      });
      if (focusId) {
        const target = document.getElementById(focusId);
        if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
          if (focusValue !== void 0) target.value = focusValue;
          target.focus({ preventScroll: true });
        }
      }
      window.scrollTo(scrollX, scrollY);
    }
  }
  function render() {
    document.body.classList.toggle("landing", !state && menuScreen === "menu");
    document.body.classList.toggle("pre-career", !state && menuScreen !== "menu");
    document.body.classList.toggle("in-career", !!state);
    document.body.dataset.screen = state ? screen : menuScreen;
    let content = "";
    if (!state) {
      const world = wizardWorld();
      if (menuScreen === "menu") {
        content = `<section class="landing-hero" aria-label="Dugout main menu"><div class="landing-copy"><div class="landing-kicker"><span class="kicker-line"></span> YOUR CAREER STARTS HERE <span class="kicker-dot"></span></div><h1>THE GAME<br>IS <em>YOURS.</em></h1><p>Every decision matters. Every match tells a story. Step into the dugout and make your mark.</p><div class="landing-actions"><button class="landing-button landing-primary" data-action="wizard"><span class="play-icon" aria-hidden="true">\u25B6</span><span><b>NEW CAREER</b><small>Start your story</small></span><span class="button-arrow" aria-hidden="true">\u2197</span></button><button class="landing-button landing-secondary" data-action="continue-career"><span class="continue-icon" aria-hidden="true">\u21BB</span><span><b>CONTINUE CAREER</b><small>Pick up where you left off</small></span><span class="button-arrow" aria-hidden="true">\u2192</span></button></div><div class="landing-links"><button data-action="loads">Load game</button><span>\xB7</span><button data-action="menu-import">Import database</button><span>\xB7</span><button data-action="menu-settings">Settings</button><span>\xB7</span><button data-action="menu-about">About</button></div></div><div class="landing-aside" aria-hidden="true"><div class="aside-rule"></div><span>THE TOUCHLINE AWAITS</span><strong>YOUR CLUB.<br>YOUR LEGACY.</strong><div class="aside-index">01 \u2014 \u221E</div></div><div class="landing-bottom"><span><i></i> READY FOR KICK-OFF</span><span>OFFLINE FOOTBALL MANAGEMENT</span><span>EST. 2026</span></div></section>`;
      } else if (menuScreen === "wizard") {
        if (wizardStep === 1) {
          content = `<div class="pagehead"><div><span class="eyebrow">NEW CAREER \xB7 STEP 1 OF 3</span><h1>Choose your league</h1><p>Choose a database for this career.</p></div></div><section class="card"><label>Database<select id="wizard-source"><option value="fictional" ${wizardSource === "fictional" ? "selected" : ""}>Fictional Northland league</option><option value="multi" ${wizardSource === "multi" ? "selected" : ""}>Fictional multi-league world (21 divisions)</option>${importData ? `<option value="imported" ${wizardSource === "imported" ? "selected" : ""}>${h(importData.name)} \u2014 ${h(importData.league.name)}</option>` : ""}${importWorldData ? `<option value="imported-world" ${wizardSource === "imported-world" ? "selected" : ""}>${h(importWorldData.name)} \u2014 imported world</option>` : ""}</select></label>${wizardSource === "multi" || wizardSource === "imported-world" ? `<label>League<select id="wizard-league">${wizardMulti.leagueIds.map((id) => `<option value="${h(id)}" ${id === wizardLeague ? "selected" : ""}>${h(wizardMulti.leagues[id].league.name)}</option>`).join("")}</select></label><p>${wizardSource === "multi" ? "Fifteen top divisions and six second divisions; all clubs and players are fictional." : "Imported divisions use double round-robin and direct promotion/relegation."}</p>` : "<p>Imported databases can be added from the main menu.</p>"}${btn("Back", "menu-back")} ${btn("Choose club", "wizard-next", 'class="primary"')}</section>`;
        } else if (wizardStep === 2) {
          content = `<div class="pagehead"><div><span class="eyebrow">NEW CAREER \xB7 STEP 2 OF 3</span><h1>Choose your club</h1><p>${h(world.league.name)} \xB7 ${h(world.league.country)}</p></div></div><section class="card"><label>Club<select id="wizard-club">${world.league.clubs.map((id) => `<option value="${h(id)}" ${id === wizardClub ? "selected" : ""}>${h(world.clubs[id].name)}</option>`).join("")}</select></label><div id="club-preview"></div>${btn("Back", "wizard-back")} ${btn("Manager profile", "wizard-next", 'class="primary"')}</section>`;
        } else content = `<div class="pagehead"><div><span class="eyebrow">NEW CAREER \xB7 STEP 3 OF 3</span><h1>Meet the manager</h1><p>These details are for your career profile.</p></div></div><section class="card"><div class="controls"><label>Name<input id="manager" value="${h(wizardManager)}" maxlength="50"></label><label>Nationality<input id="manager-nationality" value="${h(wizardNationality)}"></label><label>Age<input id="manager-age" type="number" min="18" max="90" value="${wizardAge}"></label>${avatar("manager-" + wizardClub, wizardManager, wizardAge, "large")}<label>Preferred style<select id="manager-style">${["balanced", "possession", "counter", "direct"].map((x) => `<option ${x === wizardStyle ? "selected" : ""}>${x}</option>`).join("")}</select></label></div>${btn("Back", "wizard-back")} ${btn("Start career", "new", 'class="primary"')}</section>`;
      } else if (menuScreen === "import") {
        content = `<div class="pagehead"><h1>Import database</h1></div><section class="card"><p>Choose a local JSON file following the documented Dugout schema. Existing careers remain unchanged. Badge ZIPs and photos are not yet supported.</p><label>Database JSON<input id="database-file" type="file" accept="application/json,.json"></label>${btn("Validate & import", "import-file", 'class="primary"')} ${btn("Use fictional database", "clear-import")} ${btn("Back", "menu-back")}<pre class="diagnostic">${h(importReport || "No validation errors to show.")}</pre></section>`;
      } else if (menuScreen === "about") {
        content = `<section class="card"><h1>About Dugout</h1><p>A personal offline football management prototype. Match simulation is simplified; saves stay in this browser.</p>${btn("Back", "menu-back")}</section>`;
      } else if (menuScreen === "settings") {
        content = `<section class="card"><h1>Settings</h1><label>Theme<select id="theme-choice"><option value="dark" ${theme === "dark" ? "selected" : ""}>Dark</option><option value="light" ${theme === "light" ? "selected" : ""}>Light</option></select></label><label><input type="checkbox" id="motion-choice" ${reduceMotion ? "checked" : ""}> Reduce motion</label>${btn("Back", "menu-back")}</section>`;
      }
      if (menuScreen === "wizard") content = `<div class="career-progress" aria-label="Career setup progress">${["League", "Club", "Manager"].map((label, i) => `<div class="progress-step ${i + 1 === wizardStep ? "current" : i + 1 < wizardStep ? "completed" : ""}" ${i + 1 === wizardStep ? 'aria-current="step"' : ""}><span>${i + 1 < wizardStep ? "\u2713" : String(i + 1).padStart(2, "0")}</span><b>${label}</b></div>`).join("")}</div>${content}`;
      commitScreen(content);
      if (menuScreen === "wizard" && wizardStep === 2) renderClubPreview(world);
      return;
    }
    const s = state, c = s.world.clubs[s.userClubId], next = userFixture(s), rows = table(s), pos = rows.findIndex((x) => x.clubId === s.userClubId) + 1;
    if (screen === "home") {
      content = `<div class="dashboard-heading"><div><span class="eyebrow">THE MANAGER'S OFFICE <span class="live-dot"></span></span><h1>Welcome back,<br><em>${h(s.managerName)}.</em></h1><p>${h(c.name)} <span> / </span> ${h(s.world.season.year)} SEASON</p></div><div class="dashboard-date"><small>IN THE DUGOUT</small><strong>${h(s.currentDate)}</strong></div></div><div class="dashboard-layout"><div class="dashboard-main"><section class="match-card"><div class="match-card-top"><span class="eyebrow">${next ? "NEXT UP \xB7 MATCH DAY" : "SEASON COMPLETE"}</span><span class="match-tag">${next ? `ROUND ${next.round}` : "FULL TIME"}</span></div>${next ? `<div class="match-teams"><div><span class="match-crest">${h(clubName(next.homeClubId).slice(0, 2).toUpperCase())}</span><strong>${h(clubName(next.homeClubId))}</strong><small>HOME</small></div><span class="match-versus">VS</span><div><span class="match-crest away">${h(clubName(next.awayClubId).slice(0, 2).toUpperCase())}</span><strong>${h(clubName(next.awayClubId))}</strong><small>AWAY</small></div></div><div class="match-card-bottom"><span>\u25F7 &nbsp;${h(next.date)}</span>${btn("Prepare for match \u2192", "continue", 'class="primary"')}</div>` : `<h2>${h(clubName(rows[0].clubId))} are champions</h2><p>${h(c.name)} finished ${pos} of ${rows.length} with ${rows[pos - 1].points} points.</p>${btn("Season review \u2192", "season-review", 'class="primary"')}`}</section><div class="dashboard-section-head"><div><span class="eyebrow">YOUR CLUB AT A GLANCE</span><h2>The latest</h2></div></div><div class="dashboard-cards"><section class="card dashboard-tile"><span class="tile-icon">\u2197</span><span class="eyebrow">LEAGUE POSITION</span><div class="big">${pos}<small> / ${rows.length}</small></div><p>${rows.find((x) => x.clubId === s.userClubId)?.points ?? 0} POINTS \xB7 ${rows.find((x) => x.clubId === s.userClubId)?.form.slice(-5).join(" ") || "NO MATCHES PLAYED"}</p>${btn("View league \u2192", "nav", 'data-value="table" class="text-action"')}</section><section class="card dashboard-tile"><span class="tile-icon">\u2709</span><span class="eyebrow">INBOX</span><h2>${s.inbox.filter((m) => !m.read).length} unread</h2><p>${h(s.inbox[0]?.subject || "All caught up")}</p>${btn("Open inbox \u2192", "nav", 'data-value="inbox" class="text-action"')}</section><section class="card dashboard-tile"><span class="tile-icon">\u265F</span><span class="eyebrow">SQUAD REPORT</span><h2>First team</h2>${(() => {
        const injured = c.squad.filter((id) => player(id).injury), tired = c.squad.filter((id) => player(id).condition < 75);
        return `<p>${injured.length} INJURED \xB7 ${tired.length} TIRED</p>`;
      })()}${btn("Review squad \u2192", "nav", 'data-value="squad" class="text-action"')}</section></div></div><aside class="dashboard-rail"><section class="card"><div class="rail-head"><div><span class="eyebrow">THE RACE</span><h3>League snapshot</h3></div>${btn("View all", "nav", 'data-value="table" class="text-action"')}</div>${rows.slice(0, 5).map((r, i) => `<div class="league-mini"><span>${String(i + 1).padStart(2, "0")}</span>${btn(clubName(r.clubId), "club", `class="link" data-value="${h(r.clubId)}"`)}<b>${r.points} <small>PTS</small></b></div>`).join("")}</section><section class="card"><span class="eyebrow">CLUB NEWS</span><h3>From around the club</h3><p>${h(s.inbox[0]?.subject || "No updates yet.")}</p>${btn("Read messages \u2192", "nav", 'data-value="inbox" class="text-action"')}</section>${next ? (() => {
        const id = next.homeClubId === s.userClubId ? next.awayClubId : next.homeClubId, opp = s.world.clubs[id], row = rows.find((x) => x.clubId === id), key = opp.squad.map((pid) => player(pid)).sort((a, b) => b.currentAbility - a.currentAbility)[0];
        return `<section class="card"><span class="eyebrow">KNOW THE OPPOSITION</span><h3>Opposition watch</h3>${btn(opp.name, "club", `class="link" data-value="${h(id)}"`)}<p>Form: ${h(row.form.slice(-5).join(" ") || "No matches yet")}<br>Key player: ${h(key?.name || "\u2014")}</p></section>`;
      })() : ""}</aside></div>`;
    } else if (screen === "more") {
      content = `<div class="pagehead"><h1>More</h1></div><section class="card menu-actions">${[["training", "Training"], ["academy", "Academy"], ["scouting", "Scouting"], ["international", "International"], ["world", "World"], ["transfers", "Transfers"], ["finances", "Finances"], ["board", "Board"], ["table", "League"], ["inbox", "Inbox"], ["staff", "Staff"], ["saves", "Saves"], ["settings", "Settings"]].map(([id, label]) => btn(label, "nav", `data-value="${id}"`)).join("")}</section>`;
    } else if (screen === "prematch") {
      const f = userFixture(s);
      const injuries = s.lineup.starters.filter((id) => player(id).injury);
      const opponent = f.homeClubId === s.userClubId ? f.awayClubId : f.homeClubId;
      content = `<div class="pagehead"><div><span class="eyebrow">MATCH DAY \xB7 ROUND ${f.round}</span><h1>Pre-match briefing</h1><p>${h(clubName(f.homeClubId))} vs ${h(clubName(f.awayClubId))} \xB7 ${h(f.date)}</p></div></div><div class="grid"><section class="card"><h3>Lineup check</h3>${injuries.length ? `<p class="danger">${injuries.map((id) => h(player(id).name)).join(", ")} injured. The assistant will choose available replacements.</p>` : "<p>Starting XI available.</p>"}${btn("Review tactics", "nav", 'data-value="tactics"')}</section><section class="card"><h3>Opposition</h3><p>${h(clubName(opponent))} \xB7 league position ${rows.findIndex((r) => r.clubId === opponent) + 1}</p><p>Detailed opposition reports are not yet available.</p></section><section class="card"><h3>Team talk</h3><p>Talks can be given after kick-off when the match is paused.</p></section></div><section class="card round-card"><span class="eyebrow">${h(s.world.league.name)} \xB7 ROUND ${f.round}</span><h2>This round's fixtures</h2><p>Your fixture is highlighted.</p>${roundFixtures(f.round)}</section>`;
    } else if (screen === "season-review") {
      const top = Object.values(s.world.players).sort((a, b) => b.stats.goals - a.stats.goals)[0];
      content = `<div class="pagehead"><div><span class="eyebrow">SEASON REVIEW</span><h1>${h(clubName(rows[0].clubId))} are champions</h1><p>Your club finished ${pos} of ${rows.length} with ${rows[pos - 1].points} points.</p></div></div><section class="card"><h3>Final table</h3>${tableHTML()}</section><section class="card"><h3>Golden boot</h3><p>${h(top?.name || "No scorer")} \xB7 ${top?.stats.goals ?? 0} goals</p>${btn("Start next season", "next-season", 'class="primary"')}</section>`;
    } else if (screen === "club") {
      const w = worldForClub(detail);
      if (!w || !w.clubs[detail]) throw Error("Club not found");
      const team = w.clubs[detail], source = s.multiWorld?.imported?.database.leagues.flatMap((l) => l.clubs).find((c2) => c2.id === team.id), leagueRows = divisionStandings(w), r = leagueRows.find((row) => row.clubId === team.id), record = divisionRecord(w, team.id), isForeign = w !== s.world, fixtures = w.season.fixtures.filter((f) => f.homeClubId === team.id || f.awayClubId === team.id), recent = fixtures.filter((f) => f.played).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), nextFixtures = fixtures.filter((f) => !f.played).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
      content = `${btn(clubReturnScreen === "world" ? "\u2190 Back to world leagues" : "\u2190 Back to league", "club-back")}<div class="pagehead"><div><span class="eyebrow">CLUB PROFILE \xB7 ${h(w.league.name)}</span><h1>${h(team.name)}</h1><p>${h(w.league.country)} \xB7 ${h(team.stadium.name)} \xB7 ${team.stadium.capacity.toLocaleString()} capacity</p></div></div><div class="grid"><section class="card"><h3>League record</h3><p>Position ${leagueRows.findIndex((x) => x.clubId === team.id) + 1} of ${leagueRows.length} \xB7 ${r.points} points</p><p>Played ${record.played} \xB7 Won ${record.wins} \xB7 Drawn ${record.draws} \xB7 Lost ${record.losses}</p><p>Goals ${r.goalsFor} for / ${r.goalsAgainst} against \xB7 Reputation ${number(team.reputation)}</p></section><section class="card"><h3>Club details</h3><p>${source?.nickname ? `Nickname: ${h(source.nickname)}<br>` : ""}${source?.city ? `City: ${h(source.city)}<br>` : ""}${source?.founded ? `Founded: ${h(source.founded)}<br>` : ""}Stadium: ${h(team.stadium.name)}<br>Capacity: ${team.stadium.capacity.toLocaleString()}<br>League: ${h(w.league.name)} \xB7 Tier ${w.league.level}</p></section></div><section class="card"><h3>Key players</h3>${team.squad.map((id) => w.players[id]).filter(Boolean).sort((a, b) => b.currentAbility - a.currentAbility).slice(0, 5).map((p) => `<div class="line">${btn(p.name, "player", `data-value="${h(p.id)}" class="link"`)}<b>${p.clubId === s.userClubId ? number(p.currentAbility) : "\u2014"}</b></div>`).join("")}</section><section class="card"><div class="pagehead"><div><span class="eyebrow">FIRST TEAM</span><h2>Squad</h2><p>Select a player to view their profile.</p></div></div><div class="scroll"><table><thead><tr><th>Player</th><th>Position</th><th>Age</th><th>Nationality</th></tr></thead><tbody>${team.squad.map((id) => w.players[id]).filter(Boolean).map((p) => `<tr><td><button class="link" data-action="player" data-value="${h(p.id)}">${h(p.name)}</button></td><td>${h(p.primaryPosition)}</td><td>${number(p.age)}</td><td>${h(p.nationality)}</td></tr>`).join("")}</tbody></table></div>${isForeign ? "<p>Cross-division transfer offers and scouting assignments are not available yet.</p>" : ""}</section><div class="grid"><section class="card"><h3>Recent results</h3>${divisionFixtureList(w, recent)}</section><section class="card"><h3>Upcoming fixtures</h3>${divisionFixtureList(w, nextFixtures)}</section></div>`;
    } else if (screen === "squad") {
      content = `<div class="pagehead"><div><span class="eyebrow">FIRST TEAM</span><h1>Squad</h1><p>Tap a player for attributes and season statistics.</p></div></div><div class="card scroll"><table><thead><tr><th>Player</th><th>Pos</th><th>Age</th><th>OVR</th><th>Cond.</th><th>Morale</th><th>Form</th><th>Wage / week</th><th>Contract</th></tr></thead><tbody>${c.squad.map((id) => {
        const p = player(id);
        return `<tr><td><button class="link" data-action="player" data-value="${h(id)}">${avatar(p.id, p.name, p.age, "small", c.colors.primary)} ${h(p.name)}</button>${p.injury ? ' <span class="danger">INJ</span>' : ""}</td><td>${p.primaryPosition}</td><td>${number(p.age)}</td><td><b>${number(p.currentAbility)}</b></td><td class="${p.condition >= 80 ? "rating-good" : p.condition >= 65 ? "rating-mid" : "rating-low"}">${number(p.condition)}%</td><td>${number(p.morale)}</td><td>${p.form.toFixed(1)}</td><td>${p.contract.wage.toFixed(1)}k</td><td>${h(p.contract.endDate)}</td></tr>`;
      }).join("")}</tbody></table></div>`;
    } else if (screen === "player") {
      const p = player(detail), source = s.multiWorld?.imported?.database.leagues.flatMap((l) => l.clubs).flatMap((c2) => c2.players).find((x) => x.id === p.id), outside = !s.world.players[p.id], own = p.clubId === s.userClubId, senior = c.squad.includes(p.id), k = s.scouting?.[p.id], scout = k ? s.world.staff[k.scoutId] : void 0, report2 = !own && k && k.viewings > 0 && scout ? scoutingReport(p, scout, k, s.userClubId) : void 0;
      content = `${btn("\u2190 Back", "player-back")}<div class="pagehead"><div><span class="eyebrow">${p.primaryPosition} \xB7 ${number(p.age)} YEARS OLD</span><h1>${avatar(p.id, p.name, p.age, "large", c.colors.primary)} ${h(p.name)}</h1><p>${own || outside ? `Overall ${number(p.currentAbility)}${own ? ` \xB7 Potential ${number(p.potentialAbility)}` : ""} \xB7 ` : ""}${h(p.nationality)} \xB7 ${h(p.clubId ? clubName(p.clubId) : "Unattached")}</p></div></div>${outside ? `<section class="card"><h3>Player information</h3><p>Position: ${h(p.primaryPosition)}${p.positions.length > 1 ? ` \xB7 Also plays ${h(p.positions.slice(1).map((x) => x.position).join(", "))}` : ""}<br>Date of birth: ${h(p.dateOfBirth)}${source?.secondNationality ? `<br>Second nationality: ${h(source.secondNationality)}` : ""}${source?.heightCm ? `<br>Height: ${h(source.heightCm)} cm` : ""}${source?.preferredFoot ? `<br>Preferred foot: ${h(source.preferredFoot)}` : ""}${source?.shirtNumber ? `<br>Shirt number: ${h(source.shirtNumber)}` : ""}</p><p>Ratings are shown from the world database. Cross-division scouting and transfers are not available yet.</p></section>` : !own ? `<section class="card"><h3>Scouting</h3><p>${k ? `${k.viewings} completed viewing${k.viewings === 1 ? "" : "s"} \xB7 ${k.active ? "Assignment active" : "Assignment inactive"}` : "No scouting report yet. Assign a scout to see estimates after the calendar advances."}</p>${k?.active ? btn("Stop scouting", "stop-scouting", `data-value="${h(p.id)}"`) : btn(k ? "Resume scouting" : "Assign scout", "assign-scout", `data-value="${h(p.id)}" class="primary"`)} <small>Viewings are recorded on Mondays. Estimates may be inaccurate.</small></section>` : ""}${!own && !outside && p.clubId ? (() => {
        const q = transferQuote(p, s.currentDate), r = BALANCE.transferPrototype;
        return `<section class="card"><h3>Transfer offer</h3><p>${q.windowOpen ? "Transfer window open" : "Transfer window closed"} \xB7 Asking price ${q.askingFee}k \xB7 Wage demand ${q.minimumWage}k per week</p><div class="controls"><label>Fee (k)<input id="offer-fee" type="number" min="0" step="1" value="${q.askingFee}"></label><label>Weekly wage (k)<input id="offer-wage" type="number" min="0" step="0.01" value="${q.minimumWage}"></label><label>Contract years<input id="offer-years" type="number" min="${r.minContractYears}" max="${r.maxContractYears}" value="${r.minContractYears}"></label>${btn("Submit offer", "submit-transfer", `data-value="${h(p.id)}" class="primary" ${q.windowOpen ? "" : "disabled"}`)}</div><small>Offers are decided immediately using the shown price, wage, budgets and squad cover.</small></section>`;
      })() : ""}${own && senior ? `<section class="card"><h3>Player contract</h3><p>Current wage ${p.contract.wage.toFixed(2)}k/week \xB7 Expires ${h(p.contract.endDate)} \xB7 Minimum renewal wage ${playerWageDemand(p)}k/week</p><div class="controls"><label>Weekly wage (k)<input id="player-renew-wage" type="number" min="0" step="0.01" value="${playerWageDemand(p)}"></label><label>Additional years<input id="player-renew-years" type="number" min="${BALANCE.playerContracts.minYears}" max="${BALANCE.playerContracts.maxYears}" value="${BALANCE.playerContracts.minYears}"></label>${btn("Renew player contract", "renew-player", `data-value="${h(p.id)}" class="primary"`)}</div><small>Accepted renewals take effect immediately and extend the existing term.</small></section>` : ""}<div class="grid">${Object.entries(ATTRIBUTE_GROUPS).map(([group, keys]) => `<section class="card"><h3>${h(group)}</h3><div class="attributes">${keys.map((key) => `<span>${h(key.replace(/([A-Z])/g, " $1"))}</span><b ${own || outside ? `class="${p.attributes[key] >= 75 ? "rating-good" : p.attributes[key] >= 50 ? "rating-mid" : "rating-low"}"` : ""}>${own || outside ? number(p.attributes[key]) : report2 ? `${number(report2.attributes[key].low)}\u2013${number(report2.attributes[key].high)}` : "\u2014"}</b>`).join("")}</div></section>`).join("")}<section class="card"><h3>Season</h3>${outside ? "<p>Individual season statistics are not recorded for this division.</p>" : `<p>Apps ${p.stats.appearances} \xB7 Goals ${p.stats.goals} \xB7 Assists ${p.stats.assists}</p><p>Average rating ${p.stats.averageRating.toFixed(2)} \xB7 Minutes ${p.stats.minutes}</p>${own ? `<p>Condition ${number(p.condition)}% \xB7 Morale ${number(p.morale)}</p>` : ""}`}</section></div>`;
    } else if (screen === "board") {
      const active = (s.facilityProjects ?? []).find((p) => p.status === "building"), entries = [["training", "Training facility"], ["youth", "Youth facility"], ["stadium", "Stadium"]];
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB DEVELOPMENT</span><h1>Board & facilities</h1><p>Plan upgrades funded from club cash.</p></div></div><section class="card"><h3>Current facilities</h3><p>Training ${number(c.facilities.training)} / 100 \xB7 Youth ${number(c.facilities.youth)} / 100 \xB7 Stadium ${c.stadium.capacity.toLocaleString()} seats</p><p>Cash balance ${number(c.finances.balance)}k. ${active ? `Active project: ${h(active.type)} \xB7 due ${h(active.completionDate)}.` : "No project in progress."}</p></section><div class="grid">${entries.map(([type, label]) => {
        const q = projectQuote(c, type);
        return `<section class="card"><h3>${label}</h3><p>${q.cost}k \xB7 ${BALANCE.facilityProjects.durationDays} days \xB7 +${q.gain}${type === "stadium" ? " seats" : " facility points"}</p>${btn("Review project", "review-facility", `data-value="${type}" ${active || !q.eligible ? "disabled" : ""}`)}</section>`;
      }).join("")}</div><section class="card"><h3>Project history</h3>${(s.facilityProjects ?? []).length ? (s.facilityProjects ?? []).map((p) => `<div class="line"><span><b>${h(p.type)}</b><small>${h(p.startDate)} \u2192 ${h(p.completionDate)}</small></span><b>${p.status === "complete" ? "Completed" : "In progress"}</b></div>`).join("") : "<p>No projects yet.</p>"}</section>`;
    } else if (screen === "facility-review") {
      const type = detail, q = projectQuote(c, type);
      content = `<div class="pagehead"><div><span class="eyebrow">BOARD APPROVAL</span><h1>Confirm ${h(type)} project</h1></div></div><section class="card"><p>This project costs ${q.cost}k from club cash and takes ${BALANCE.facilityProjects.durationDays} days. On completion: +${q.gain}${type === "stadium" ? " seats" : " facility points"}.</p>${btn("Confirm project", "start-facility", `data-value="${h(type)}" class="primary"`)} ${btn("Cancel", "nav", 'data-value="board"')}</section>`;
    } else if (screen === "finances") {
      const cash = monthlyCashflow(c, c.squad.map((id) => s.world.players[id]).filter(Boolean), c.staff.map((id) => s.world.staff[id]).filter(Boolean)), ledger = s.financeLedger ?? [];
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB ACCOUNTS</span><h1>Finances</h1><p>Amounts in thousands. Monthly figures are estimates based on current contracts.</p></div></div><div class="grid"><section class="card"><h3>Cash balance</h3><div class="big">${number(c.finances.balance)}<small> k</small></div><p>Transfer budget ${number(c.finances.transferBudget)}k \xB7 Wage budget ${number(c.finances.wageBudget)}k per week</p></section><section class="card"><h3>Monthly estimate</h3><p>Sponsorship +${cash.sponsorship.toFixed(1)}k<br>Player wages \u2212${cash.playerWages.toFixed(1)}k<br>Staff wages \u2212${cash.staffWages.toFixed(1)}k</p><p>Estimated net ${cash.net.toFixed(1)}k / month</p></section><section class="card"><h3>Matchday</h3><p>Estimated home gate ${gateReceipts(c).toFixed(1)}k, based on capacity, ticket price and fan mood.</p><p>Gate receipts are added after home matches.</p></section></div><section class="card"><h3>Cash-flow ledger</h3>${ledger.length ? ledger.map((e) => `<div class="line"><span>${h(e.description)}<small>${h(e.date)}</small></span><b>${e.amount >= 0 ? "+" : ""}${e.amount.toFixed(1)}k</b></div>`).join("") : "<p>No transactions recorded yet.</p>"}</section>`;
    } else if (screen === "transfers") {
      const transfers = s.transfers ?? [], wage = c.squad.reduce((sum, id) => sum + (s.world.players[id]?.contract.wage ?? 0), 0) + c.staff.reduce((sum, id) => sum + (s.world.staff[id]?.contract.wage ?? 0), 0);
      content = `<div class="pagehead"><div><span class="eyebrow">RECRUITMENT</span><h1>Transfers</h1><p>${transferWindowOpen(s.currentDate) ? "Transfer window open" : "Transfer window closed"} \xB7 January and August</p></div></div><section class="card"><h3>Club budgets</h3><p>Transfer budget ${number(c.finances.transferBudget)}k \xB7 Cash ${number(c.finances.balance)}k</p><p>Weekly wage bill ${wage.toFixed(1)}k / ${c.finances.wageBudget.toFixed(1)}k</p><p>Open a rival club from the league table and select a player to make an offer.</p></section><section class="card"><h3>Completed transfers</h3>${transfers.length ? transfers.map((t) => `<div class="line"><span><b>${h(playerName(t.playerId))}</b><small>${h(clubName(t.fromClubId))} \u2192 ${h(clubName(t.toClubId))} \xB7 ${h(t.date)}</small></span><b>${t.fee}k</b></div>`).join("") : "<p>No completed transfers yet.</p>"}</section>`;
    } else if (screen === "world") {
      const multi = s.multiWorld;
      if (!multi) {
        content = `<div class="pagehead"><div><span class="eyebrow">WORLD FOOTBALL</span><h1>World leagues</h1></div></div><section class="card"><p>This career uses a single-league database. Start a multi-league career to browse more leagues.</p></section>`;
      } else {
        const id = worldLeagueView && multi.leagues[worldLeagueView] ? worldLeagueView : s.activeLeagueId, w = multi.leagues[id], leagueRows = divisionStandings(w), played = w.season.fixtures.filter((f) => f.played).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10), upcoming = w.season.fixtures.filter((f) => !f.played).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10);
        content = `<div class="pagehead"><div><span class="eyebrow">WORLD FOOTBALL \xB7 ${h(w.season.year)}</span><h1>World leagues</h1><p>Explore league tables, clubs and players.</p></div></div><section class="card"><label>Division<select id="world-league-choice">${multi.leagueIds.map((lid) => `<option value="${h(lid)}" ${lid === id ? "selected" : ""}>${h(multi.leagues[lid].league.name)}</option>`).join("")}</select></label><h2>${h(w.league.name)}</h2><p>${h(w.league.country)} \xB7 Tier ${w.league.level} \xB7 ${w.league.clubs.length} clubs</p><div class="scroll"><table><thead><tr><th>Pos</th><th>Club</th><th>Played</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Points</th></tr></thead><tbody>${leagueRows.map((r, i) => {
          const rec = divisionRecord(w, r.clubId);
          return `<tr><td>${i + 1}</td><td><button class="link" data-action="club" data-value="${h(r.clubId)}">${h(w.clubs[r.clubId].name)}</button></td><td>${rec.played}</td><td>${rec.wins}</td><td>${rec.draws}</td><td>${rec.losses}</td><td>${r.goalsFor}</td><td>${r.goalsAgainst}</td><td>${r.goalsFor - r.goalsAgainst}</td><td><b>${r.points}</b></td></tr>`;
        }).join("")}</tbody></table></div></section><div class="grid"><section class="card"><h3>Latest results</h3>${divisionFixtureList(w, played)}</section><section class="card"><h3>Upcoming fixtures</h3>${divisionFixtureList(w, upcoming)}</section></div>`;
      }
    } else if (screen === "international") {
      const cfg = BALANCE.worldCompetitions.calendarTournament, history = Object.values(s.international?.tournaments ?? {}).sort((a, b) => b.year - a.year), current = Number(s.currentDate.slice(0, 4));
      const nation = (id) => s.multiWorld?.imported?.database.nationalTeams?.find((t) => t.id === id)?.name ?? id;
      let next2 = cfg.firstYear;
      while (next2 < current || next2 === current && s.currentDate > `${next2}-${String(cfg.startMonth).padStart(2, "0")}-${String(cfg.startDay).padStart(2, "0")}`) next2 += cfg.intervalYears;
      content = `<div class="pagehead"><div><span class="eyebrow">WORLD FOOTBALL</span><h1>International competition</h1><p>Automatically simulated on calendar dates every ${cfg.intervalYears} years.</p></div></div><section class="card"><h3>Competition calendar</h3><p>Next scheduled tournament: ${next2}. ${s.multiWorld?.imported ? "Up to eight eligible imported national teams play a group stage and knockouts; tournaments are skipped if fewer than eight can field a squad." : "Eight fictional national sides play a group stage and knockouts."} There is no national-team management.</p></section>${history.length ? history.map((entry) => {
        const t = entry.competition;
        return `<section class="card"><span class="eyebrow">${entry.year} INTERNATIONAL TOURNAMENT</span><h2>${t.championId ? `${h(nation(t.championId))} are champions` : "Competition in progress"}</h2>${Object.entries(t.groups).map(([id, clubs]) => {
          const rows2 = standings(clubs, t.groupMatches.filter((m) => m.groupId === id && m.score).map((m) => ({ homeClubId: m.homeId, awayClubId: m.awayId, homeScore: m.score.home, awayScore: m.score.away })), t.points);
          return `<h3>Group ${h(id)}</h3>${rows2.map((r, i) => `<div class="line"><span>${i + 1}. ${h(nation(r.clubId))}</span><b>${r.points} pts</b></div>`).join("")}`;
        }).join("")}<h3>Results</h3>${entry.games.length ? entry.games.map((g) => `<div class="line"><span><small>${h(g.date)} \xB7 ${h(g.stage)}</small> ${h(nation(g.homeId))} ${g.homeScore}\u2013${g.awayScore} ${h(nation(g.awayId))}</span>${g.penalties ? `<small>Penalties ${g.penalties.home}\u2013${g.penalties.away}</small>` : ""}</div>`).join("") : "<p>No games played yet.</p>"}</section>`;
      }).join("") : '<section class="card"><p>No international tournament has been played yet.</p></section>'}`;
    } else if (screen === "scouting") {
      const assignments = Object.values(s.scouting ?? {});
      content = `<div class="pagehead"><div><span class="eyebrow">RECRUITMENT</span><h1>Scouting</h1><p>Scout players from club profiles. Each scout can follow one player at a time.</p></div></div><section class="card"><h3>Assignments & reports</h3>${assignments.length ? assignments.map((k) => `<div class="line"><span>${btn(playerName(k.playerId), "player", `class="link" data-value="${h(k.playerId)}"`)}<small>${k.viewings} viewings \xB7 ${k.active ? "Active" : "Inactive"} \xB7 ${h(s.world.staff[k.scoutId]?.name || "Scout unavailable")}</small></span>${k.active ? btn("Stop", "stop-scouting", `data-value="${h(k.playerId)}"`) : ""}</div>`).join("") : "<p>No scouting assignments yet. Open the league table, select a club, then select a player.</p>"}</section>`;
    } else if (screen === "academy") {
      const prospects = (s.youth?.prospectIds ?? []).map((id) => s.world.players[id]).filter(Boolean);
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB DEVELOPMENT</span><h1>Youth academy</h1><p>A new fictional intake arrives each season. Promote a prospect to make them available for the senior squad.</p></div></div><section class="card"><h3>Academy prospects</h3>${prospects.length ? prospects.map((p) => `<div class="line"><span>${btn(p.name, "player", `class="link" data-value="${h(p.id)}"`)}<small>${h(p.primaryPosition)} \xB7 Age ${number(p.age)} \xB7 Current ${number(p.currentAbility)} \xB7 Potential ${number(p.potentialAbility)}</small></span><span>${btn("Promote", "promote-youth", `data-value="${h(p.id)}"`)} ${btn("Release", "review-release-youth", `data-value="${h(p.id)}"`)}</span></div>`).join("") : "<p>No academy prospects yet. The next intake arrives at season rollover.</p>"}</section><section class="card"><p>Intake quality depends on the youth facility and head of youth. Academy players do not play youth fixtures or join weekly senior training until promoted.</p></section>`;
    } else if (screen === "academy-release") {
      const prospect = player(detail);
      content = `<div class="pagehead"><div><span class="eyebrow">ACADEMY DECISION</span><h1>Release ${h(prospect.name)}?</h1><p>The player will leave the academy and become unattached. There is no free-agent signing screen yet.</p></div></div><section class="card">${btn("Confirm release", "release-youth", `data-value="${h(prospect.id)}"`)} ${btn("Cancel", "nav", 'data-value="academy"')}</section>`;
    } else if (screen === "training") {
      const plan = s.training ?? { enabled: false, category: "technical", intensity: "normal" };
      content = `<div class="pagehead"><div><span class="eyebrow">PLAYER DEVELOPMENT</span><h1>Training</h1><p>Set a weekly focus for your first team.</p></div></div><section class="card"><h3>Weekly plan</h3><p>When enabled, training is applied on Mondays as the calendar advances to your next match. Coaching, facilities and workload affect the outcome.</p><div class="controls"><label>Category<select id="training-category">${["technical", "mental", "physical", "goalkeeping"].map((x) => `<option value="${x}" ${plan.category === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Intensity<select id="training-intensity">${["light", "normal", "heavy"].map((x) => `<option value="${x}" ${plan.intensity === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label><input id="training-enabled" type="checkbox" ${plan.enabled ? "checked" : ""}> Enable weekly training</label>${btn("Save training plan", "save-training", 'class="primary"')}</div><p>Higher intensity increases workload and injury risk. Injured players do not train.</p></section><section class="card"><h3>Latest weekly report</h3><p>${h(plan.lastReport || "No training report yet.")}</p></section>`;
    } else if (screen === "staff") {
      const market = [...s.world.freeAgentStaff.map((id) => s.world.staff[id]), ...Object.values(s.world.staff).filter((m) => m.clubId && m.clubId !== s.userClubId)].filter(Boolean), first = market.find((m) => m.id === staffCandidate) ?? market[0], rules = BALANCE.staffMarket;
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB PERSONNEL</span><h1>Staff</h1><p>Manage your staff, interview candidates, and recruit free agents or staff employed elsewhere.</p></div></div><section class="card"><h3>Current staff</h3>${c.staff.map((id) => {
        const m = s.world.staff[id];
        return `<div class="line">${avatar(m.id, m.name, m.age, "small", c.colors.primary, true)} <span><b>${h(m.name)}</b><small>${h(m.role.replace(/-/g, " "))} \xB7 ${h(m.specialty)} \xB7 ${m.contract.wage.toFixed(2)}k/week \xB7 until ${h(m.contract.endDate)}</small></span><span>${btn("Renew", "staff-contract", `data-value="${h(id)}"`)} ${btn("Dismiss", "staff-dismiss", `data-value="${h(id)}"`)}</span></div>`;
      }).join("") || "<p>No staff employed.</p>"}</section><section class="card"><h3>Staff market</h3><p>Interview a candidate for narrower rating estimates. Poaching employed staff requires compensation. Maximum ${rules.maxStaffPerRole} per role.</p>${first ? `<label>Candidate<select id="staff-candidate">${market.map((m) => `<option value="${h(m.id)}" ${m.id === first.id ? "selected" : ""}>${h(m.name)} \xB7 ${h(m.role.replace(/-/g, " "))} \xB7 ${m.clubId ? h(clubName(m.clubId)) : "Free agent"}</option>`).join("")}</select></label><div id="staff-candidate-preview"></div><div class="controls">${btn("Interview candidate", "interview-staff")}<label>Weekly wage (k)<input id="staff-offer-wage" type="number" min="0" step="0.01" value="${staffMinimumWage(first, !!first.clubId)}"></label><label>Contract years<input id="staff-offer-years" type="number" min="${rules.minContractYears}" max="${rules.maxContractYears}" value="${rules.minContractYears}"></label>${btn("Offer staff contract", "hire-staff", 'class="primary"')}</div>` : "<p>No candidates available.</p>"}</section><section class="card"><h3>World staff activity</h3>${(s.staffActivity ?? []).length ? (s.staffActivity ?? []).map((e) => `<div class="line"><span><b>${h(s.world.staff[e.staffId]?.name || "Staff member")}</b><small>${h(e.date)} \xB7 ${e.kind === "dismiss" ? "Dismissed by" : e.kind === "poach" ? "Poached by" : "Hired by"} ${h(e.kind === "dismiss" ? clubName(e.fromClubId) : clubName(e.toClubId))}</small></span></div>`).join("") : "<p>No AI staff moves recorded yet.</p>"}</section>`;
    } else if (screen === "staff-contract") {
      const m = s.world.staff[detail], rules = BALANCE.staffMarket;
      content = `<div class="pagehead"><div><span class="eyebrow">STAFF CONTRACT</span><h1>${h(m.name)}</h1><p>${h(m.role.replace(/-/g, " "))} \xB7 Current wage ${m.contract.wage.toFixed(2)}k/week \xB7 Contract ends ${h(m.contract.endDate)}</p></div></div><section class="card"><h3>Renew contract</h3><p>Minimum requested wage: ${staffMinimumWage(m)}k per week. Accepted offers take effect immediately.</p><div class="controls"><label>Weekly wage (k)<input id="staff-renew-wage" type="number" min="0" step="0.01" value="${staffMinimumWage(m)}"></label><label>Contract years<input id="staff-renew-years" type="number" min="${rules.minContractYears}" max="${rules.maxContractYears}" value="${rules.minContractYears}"></label>${btn("Submit renewal", "renew-staff", `class="primary" data-value="${h(m.id)}"`)} ${btn("Back to staff", "nav", 'data-value="staff"')}</div></section>`;
    } else if (screen === "staff-dismiss") {
      const m = s.world.staff[detail];
      content = `<div class="pagehead"><div><span class="eyebrow">STAFF DECISION</span><h1>Dismiss ${h(m.name)}?</h1><p>This releases the staff member and ends their active scouting assignments.</p></div></div><section class="card"><h3>Severance</h3><p>Severance cost: ${staffSeverance(m).toFixed(2)}k. The amount is paid from club cash immediately.</p>${btn("Confirm dismissal", "dismiss-staff", `data-value="${h(m.id)}"`)} ${btn("Cancel", "nav", 'data-value="staff"')}</section>`;
    } else if (screen === "tactics") {
      content = tacticsHTML();
    } else if (screen === "fixtures") {
      content = `<div class="pagehead"><div><span class="eyebrow">${h(s.world.season.year)}</span><h1>Fixtures & results</h1></div></div><section class="card"><h3>Your fixtures</h3>${s.world.season.fixtures.filter((f) => f.homeClubId === s.userClubId || f.awayClubId === s.userClubId).map((f) => `<div class="fixture"><small>R${f.round} \xB7 ${h(f.date)}</small><span>${h(clubName(f.homeClubId))}</span><b>${score(f)}</b><span>${h(clubName(f.awayClubId))}</span></div>`).join("")}</section><section class="card"><h3>Latest league results</h3>${s.world.season.fixtures.filter((f) => f.played && f.round === s.world.season.currentRound - 1).map((f) => `<div class="fixture"><small>R${f.round} \xB7 ${h(f.date)}</small><span>${h(clubName(f.homeClubId))}</span><b>${score(f)}</b><span>${h(clubName(f.awayClubId))}</span></div>`).join("") || "<p>No completed round yet.</p>"}</section>`;
    } else if (screen === "table") {
      const top = Object.values(s.world.players).filter((p) => p.stats.goals > 0).sort((a, b) => b.stats.goals - a.stats.goals).slice(0, 10);
      content = `<div class="pagehead"><div><span class="eyebrow">${h(s.world.league.name)}</span><h1>League table</h1></div></div><section class="card">${tableHTML()}</section><section class="card"><h3>Top scorers</h3>${top.length ? top.map((p, i) => `<div class="line"><span>${i + 1}. <button class="link" data-action="player" data-value="${h(p.id)}">${h(p.name)}</button> <small>${p.clubId ? h(clubName(p.clubId)) : ""}</small></span><b>${p.stats.goals}</b></div>`).join("") : "No goals yet."}</section>`;
    } else if (screen === "inbox") {
      const filtered = s.inbox.filter((m) => inboxFilter === "all" || (inboxFilter === "unread" ? !m.read : inboxFilter === "match" ? m.subject.toLowerCase().includes("match") : !m.subject.toLowerCase().includes("match")));
      content = `<div class="pagehead"><div><span class="eyebrow">${s.inbox.filter((m) => !m.read).length} UNREAD</span><h1>Inbox</h1></div>${btn("Mark all read", "read-all")}</div><div class="tabs">${[["all", "All"], ["unread", "Unread"], ["match", "Match"], ["club", "Club"]].map(([id, label]) => `<button class="${inboxFilter === id ? "active" : ""}" data-action="inbox-filter" data-value="${id}">${label}</button>`).join("")}</div>${filtered.length ? filtered.map((m) => `<section class="card ${m.read ? "" : "unread"}">${avatar("manager-" + s.userClubId, s.managerName, 40, "small", c.colors.primary, true)} <small>${h(m.date)}</small><h3>${h(m.subject)}</h3><p>${h(m.body)}</p>${m.subject.toLowerCase().includes("injury") ? btn("Review squad", "nav", 'data-value="squad"') : m.subject.toLowerCase().includes("match") ? btn("View fixtures", "nav", 'data-value="fixtures"') : ""}</section>`).join("") : '<section class="card"><h3>All caught up</h3><p>No messages in this category.</p></section>'}`;
    } else if (screen === "settings") {
      const d = diagnostics();
      content = `<div class="pagehead"><h1>Settings & diagnostics</h1></div><section class="card"><h3>Appearance</h3><label>Theme<select id="theme-choice"><option value="dark" ${theme === "dark" ? "selected" : ""}>Dark</option><option value="light" ${theme === "light" ? "selected" : ""}>Light</option></select></label><label><input type="checkbox" id="motion-choice" ${reduceMotion ? "checked" : ""}> Reduce motion</label><h3>Engine preference</h3><label><input id="main-thread-toggle" type="checkbox" ${d.mainThreadPreferred ? "checked" : ""}> Run engine on main thread</label><p>Applied to the next match. Worker strategy: ${h(d.strategy)}</p><h3>Diagnostics</h3><p>Browser: ${h(d.browser)}</p><p>Page protocol: ${h(d.loading)} \xB7 Origin: ${h(d.origin)}</p><p>Workers: ${d.workers ? "supported" : "not supported"} \xB7 Blob URLs: ${d.blob ? "supported" : "not supported"}</p><h3>Last diagnostic ${d.lastError ? `(${h(d.lastError.status)})` : ""}</h3><pre class="diagnostic">${h(d.lastError ? `${d.lastError.time} \u2014 ${d.lastError.step}
${d.lastError.message}
${d.lastError.stack}` : "No errors recorded in this session.")}</pre>${btn("Copy details", "copy-diagnostics")}</section>`;
    } else if (screen === "saves") {
      content = `<div class="pagehead"><h1>Save & load</h1></div><section class="card"><p>Saves are stored in this browser using IndexedDB. Use separate slots for multiple careers.</p><div class="controls"><label>Slot name<input id="slot-name" value="Career ${h(c.shortName)}"></label>${btn("Save to new slot", "save", 'class="primary"')}${btn("Refresh saves", "loads")}</div><div id="save-list">Loading\u2026</div></section>`;
    } else if (screen === "match") {
      content = matchHTML();
    } else if (screen === "post") {
      const r = pending, f = s.world.season.fixtures.find((x) => x.id === fixtureId);
      const scorers = r.events.filter((e) => e.type === "goal").map((e) => `${playerName(e.playerId)} ${Math.floor(e.matchTime / 60)}\u2032`);
      const ratings = Object.values(r.players).filter((p) => p.minutes > 0).sort((a, b) => b.rating - a.rating);
      const ratingGroup = (id) => {
        const team = ratings.filter((p) => s.world.players[p.playerId]?.clubId === id);
        return `<section class="rating-team"><div class="rating-team-head"><span class="team-dot ${id === f.homeClubId ? "home-key" : "away-key"}"></span><div><small>${id === f.homeClubId ? "HOME" : "AWAY"}</small><h3>${h(clubName(id))}</h3></div></div>${team.length ? team.map((p) => `<div class="rating-row"><span>${h(playerName(p.playerId))}</span><b>${p.rating.toFixed(1)}</b></div>`).join("") : "<p>No ratings available.</p>"}</section>`;
      };
      content = `<div class="pagehead post-head"><div><span class="eyebrow">FULL TIME \xB7 ROUND ${f.round}</span><h1>${h(clubName(f.homeClubId))} ${r.homeScore} \u2013 ${r.awayScore} ${h(clubName(f.awayClubId))}</h1><p>${scorers.length ? h(scorers.join(" \xB7 ")) : "No goals scored"}</p></div>${btn("Return to dashboard", "post-home", 'class="primary"')}</div><div class="post-layout"><div><section class="card match-summary"><span class="eyebrow">THE FINAL WHISTLE</span><h2>Match summary</h2><div class="summary-cards"><div><b>Man of the match</b><strong>${h(playerName(ratings[0]?.playerId))}</strong><span>${ratings[0]?.rating.toFixed(1) ?? "\u2014"} rating</span></div><div><small>MATCH STATS</small><b>${r.stats.home.shots} \u2013 ${r.stats.away.shots}</b><span>Shots</span></div><div><small>POSSESSION</small><b>${number(r.stats.home.possession)}% \u2013 ${number(r.stats.away.possession)}%</b><span>Home / away</span></div></div></section><section class="card round-card"><span class="eyebrow">${h(s.world.league.name)} \xB7 ROUND ${f.round}</span><h2>Results around the league</h2>${roundFixtures(f.round)}<div class="round-action">${btn("View league table", "nav", 'data-value="table"')}</div></section></div><section class="card ratings-card"><span class="eyebrow">PERFORMANCE</span><h2>Player ratings</h2><p>Ratings are grouped by team.</p>${ratingGroup(f.homeClubId)}${ratingGroup(f.awayClubId)}</section></div>`;
    }
    commitScreen(content);
    if (screen === "saves") void renderSaves();
    if (screen === "staff") showStaffCandidate();
  }
  function commentary(e) {
    const p = playerName(e.playerId), team = e.teamId ? clubName(e.teamId) : "The teams", m = Math.floor(e.matchTime / 60);
    const variants = { goal: [`GOAL! ${p} scores for ${team}!`, `${team} celebrate \u2014 ${p} finds the net!`], shot: [`${p} takes a shot.`, `${p} shoots towards goal.`], "shot-outcome": [`${p}'s shot is ${e.outcome?.replace(/-/g, " ")}.`], save: [`${p} makes the save.`, `A stop by ${p}!`], foul: [`A foul by ${p}.`], "yellow-card": [`${p} is booked.`], "red-card": [`${p} is sent off!`], injury: [`${p} is injured.`], substitution: [`${p} comes off; ${playerName(String(e.data?.incomingId))} comes on.`], "half-time": ["Half-time. The teams head in."], "full-time": ["Full-time. The match is over."], kickoff: [`${team} kick off.`], penalty: [`Penalty awarded to ${team}!`], corner: [`Corner to ${team}.`], offside: [`${p} is caught offside.`] };
    const list = variants[e.type];
    return list ? `${m}\u2032  ${list[(e.matchTime + e.type.length) % list.length | 0]}` : null;
  }
  function tacticsHTML() {
    const s = state, c = s.world.clubs[s.userClubId], t = c.tactics, all = [...s.lineup.bench, ...c.squad.filter((id) => !s.lineup.starters.includes(id) && !s.lineup.bench.includes(id))];
    all.sort((a, b) => benchSort === "overall" ? player(b).currentAbility - player(a).currentAbility : benchSort === "fitness" ? player(b).condition - player(a).condition : player(a).primaryPosition.localeCompare(player(b).primaryPosition));
    const weak = s.lineup.starters.map((id) => {
      const p = player(id), slot = t.playerRoles[id]?.position ?? p.primaryPosition;
      return { id, slot, score: p.positions.find((x) => x.position === slot)?.familiarity ?? 0 };
    }).sort((a, b) => a.score - b.score)[0];
    const avg = (key) => Math.round(s.lineup.starters.reduce((a, id) => a + player(id)[key], 0) / 11);
    const chosen = selectedToken ? s.world.players[selectedToken] : void 0, assignment = chosen ? t.playerRoles[chosen.id] : void 0;
    return `<div class="pagehead"><div><span class="eyebrow">YOUR SQUAD</span><h1>Tactics board</h1><p>${h(t.formation)} \xB7 average ${avg("currentAbility")} OVR \xB7 fitness ${avg("condition")}% \xB7 ${weak && weak.score < 65 ? "Weak fit at " + h(weak.slot) : "No major positional weakness"}</p></div></div><div class="tabs">${[["lineup", "Lineup"], ["instructions", "Instructions"], ["roles", "Roles"], ["setpieces", "Set Pieces"]].map(([id, label]) => `<button data-action="tactics-tab" data-value="${id}" class="${tacticsTab === id ? "active" : ""}">${label}</button>`).join("")}</div>${tacticsTab === "lineup" || tacticsTab === "roles" ? `<div class="tactics-grid"><section><div class="controls"><label>Formation<select id="formation">${[...Object.keys(FORMATIONS), "Custom"].map((x) => `<option ${x === t.formation ? "selected" : ""}>${x}</option>`).join("")}</select></label>${btn("Apply formation", "board-formation")}<span class="muted">Tap a player, then another to swap. Or drag and drop.</span></div>${pitch(s, selectedToken)}<div class="card"><div class="controls"><h3>Bench & reserves</h3><label>Sort<select id="bench-sort"><option value="position" ${benchSort === "position" ? "selected" : ""}>Position</option><option value="overall" ${benchSort === "overall" ? "selected" : ""}>Overall</option><option value="fitness" ${benchSort === "fitness" ? "selected" : ""}>Fitness</option></select></label></div><div class="bench-strip">${all.map((id, i) => {
      const p = player(id);
      return `<div>${token(p, p.primaryPosition, i + 12, c.colors.primary, id === selectedToken)}<small>${Math.round(p.currentAbility)} OVR</small></div>`;
    }).join("")}</div></div></section><aside class="card"><h3>Player details</h3>${chosen ? `${avatar(chosen.id, chosen.name, chosen.age, "large", c.colors.primary)}<h3>${h(chosen.name)}</h3><p>${h(chosen.primaryPosition)} \xB7 ${Math.round(chosen.condition)}% fitness \xB7 ${Math.round(chosen.morale)} morale</p>${assignment ? `<p>Position familiarity: ${Math.round(chosen.positions.find((p) => p.position === assignment.position)?.familiarity ?? 0)} / 100</p><p>\u26BD ${h(ROLE_INFO[assignment.role].label)} \xB7 ${h(assignment.duty)}<br>${h(ROLE_INFO[assignment.role].description)}</p><p>Key attributes: ${ROLE_INFO[assignment.role].attributes.map((key) => `${h(key.replace(/([A-Z])/g, " $1"))} ${Math.round(chosen.attributes[key])}`).join(" \xB7 ")} \xB7 role score ${Math.round(roleScore(chosen, assignment.role))}</p>${t.formation === "Custom" ? `<label>Custom position<select id="custom-position">${["GK", "LB", "CB", "RB", "LWB", "RWB", "CDM", "CM", "CAM", "LM", "RM", "LW", "RW", "ST"].map((pos) => `<option ${pos === assignment.position ? "selected" : ""}>${pos}</option>`).join("")}</select></label>` : ""}<div class="controls"><label>Role<select id="board-role">${["GK", "FB", "CB", "BPD", "WB", "DM", "B2B", "DLP", "AM", "AP", "WM", "WG", "IF", "TM", "CF"].map((r) => `<option ${r === assignment.role ? "selected" : ""}>${r}</option>`).join("")}</select></label><label>Duty<select id="board-duty">${["defend", "support", "attack"].map((d) => `<option ${d === assignment.duty ? "selected" : ""}>${d}</option>`).join("")}</select></label>${btn("Save role", "board-role")}</div><p>Defend holds position; support links play; attack makes more forward runs.</p>` : "<p>Bench or reserve player. Tap a starter to swap.</p>"}` : "<p>Tap a player to see their position, fitness and role.</p>"}</aside></div>` : tacticsTab === "instructions" ? `<section class="card"><h3>Instructions</h3><div class="controls"><label>Preset<select id="preset"><option>Balanced</option><option>Possession</option><option>Counter-attack</option><option>High press</option><option>Park the bus</option></select></label>${btn("Apply preset", "preset")}</div><div class="controls"><label>Mentality<select id="mentality">${["defensive", "cautious", "balanced", "positive", "attacking"].map((x) => `<option ${x === t.mentality ? "selected" : ""}>${x}</option>`).join("")}</select><small>How adventurous your team is.</small></label>${[["pressingIntensity", "Pressing", "How aggressively players close down."], ["defensiveLine", "Defensive line", "Where the defence holds its shape."], ["width", "Width", "How far players spread across the pitch."], ["tempo", "Tempo", "How quickly players look to move the ball."]].map(([key, label, help]) => `<label>${label}<input id="${key}" type="range" min="1" max="100" value="${t[key]}" data-instruction="${key}"><small>${help}</small></label>`).join("")}${btn("Apply tactics", "board-instructions")}</div></section>${pitch(s, selectedToken)}` : `<section class="card"><h3>Set pieces</h3><p>Routines: ${h(t.setPieces.attackingCorners)} attacking corners, ${h(t.setPieces.defendingCorners)} defending corners. Advanced routines are not yet available.</p></section>`}`;
  }
  function livePitch(view) {
    const r = view.state, length = BALANCE.match.pitchLength, width = BALANCE.match.pitchWidth;
    const actors = r.players.filter((p) => p.active && !p.red && !p.injured).map((p, i) => `<g class="live-player live-${p.side}" data-player-id="${h(p.player.id)}" transform="translate(${p.position.x.toFixed(2)} ${p.position.y.toFixed(2)})"><title>${h(p.player.name)} \xB7 ${p.side}</title><circle r="2.35"/><text y=".85" text-anchor="middle">${i % 11 + 1}</text></g>`).join("");
    return `<section class="live-view card" aria-label="Live 2D match view"><div class="live-view-header"><div><span class="eyebrow">ON THE PITCH</span><h2>2D match view</h2></div><span class="live-view-status"><i></i>${playing ? "LIVE" : "PAUSED"}</span></div><div class="live-legend"><span><i class="home-key"></i>${h(clubName(state.world.season.fixtures.find((f) => f.id === fixtureId).homeClubId))}</span><span><i class="away-key"></i>${h(clubName(state.world.season.fixtures.find((f) => f.id === fixtureId).awayClubId))}</span><small>Player positions update as the match advances</small></div><svg class="live-pitch-svg" viewBox="-4 -4 ${length + 8} ${width + 8}" role="img" aria-label="Live positions of both teams and the ball"><rect class="live-grass" x="0" y="0" width="${length}" height="${width}"/><g class="field-lines"><rect x="-${BALANCE.match.goalNetDepth}" y="${width / 2 - BALANCE.match.goalMouthHalfWidth}" width="${BALANCE.match.goalNetDepth}" height="${BALANCE.match.goalMouthHalfWidth * 2}"/><rect x="${length}" y="${width / 2 - BALANCE.match.goalMouthHalfWidth}" width="${BALANCE.match.goalNetDepth}" height="${BALANCE.match.goalMouthHalfWidth * 2}"/><rect x="0" y="0" width="${length}" height="${width}"/><line x1="${length / 2}" y1="0" x2="${length / 2}" y2="${width}"/><circle cx="${length / 2}" cy="${width / 2}" r="9.15"/><circle class="field-dot" cx="${length / 2}" cy="${width / 2}" r=".5"/><rect x="0" y="13.84" width="16.5" height="40.32"/><rect x="${length - 16.5}" y="13.84" width="16.5" height="40.32"/><rect x="0" y="24.84" width="5.5" height="18.32"/><rect x="${length - 5.5}" y="24.84" width="5.5" height="18.32"/></g><g class="live-actors">${actors}</g><circle class="live-ball" cx="${r.ball.position.x.toFixed(2)}" cy="${r.ball.position.y.toFixed(2)}" r="1.05"><title>Ball</title></circle></svg><p class="live-hint">Use 1\xD7 or 4\xD7 for continuous play. Key moments skip the time between events.</p></section>`;
  }
  function roundFixtures(round) {
    const w = state.world, fixtures = w.season.fixtures.filter((f) => f.round === round);
    return `<div class="round-fixtures">${fixtures.map((f) => `<div class="round-fixture ${f.homeClubId === state.userClubId || f.awayClubId === state.userClubId ? "your-fixture" : ""}"><span>${h(clubName(f.homeClubId))}</span><b>${f.played ? `${f.homeScore} <i>\u2013</i> ${f.awayScore}` : "vs"}</b><span>${h(clubName(f.awayClubId))}</span></div>`).join("")}</div>`;
  }
  function matchHTML() {
    if (!match) return '<section class="card">Preparing match\u2026</section>';
    const v = match, r = v.state, f = state.world.season.fixtures.find((x) => x.id === fixtureId), home = clubName(f.homeClubId), away = clubName(f.awayClubId), ended = r.phase === "full-time";
    const userPlayers = r.players.filter((p) => p.side === side && p.active && !p.red && !p.injured), used = new Set(r.players.map((p) => p.player.id));
    const substitutes = state.lineup.bench.filter((id) => !used.has(id) && !player(id).injury);
    const lineups = r.players.map((p) => `<div class="line">${avatar(p.player.id, p.player.name, p.player.age, "small")} ${h(playerName(p.player.id))}<small>${p.side} \xB7 ${p.slot}${p.red ? " \xB7 RED" : ""}${p.injured ? " \xB7 INJ" : ""}</small><b>${v.players[p.player.id]?.rating.toFixed(1) ?? "\u2014"}</b></div>`).join("");
    const lines = matchEvents.map((e) => ({ e, text: commentary(e) })).filter((x) => x.text).reverse().slice(0, 120);
    return `<div class="scoreboard"><div><span class="club-badge">${h(home.slice(0, 2).toUpperCase())}</span><small>${h(home)}</small><strong>${r.homeScore}</strong></div><div class="clock"><span>${ended ? "FULL TIME" : `${Math.floor(r.time / 60)}\u2032 ${String(Math.floor(r.time % 60)).padStart(2, "0")}\u2033`}</span><small>${h(r.phase.replace(/-/g, " "))}</small></div><div><span class="club-badge">${h(away.slice(0, 2).toUpperCase())}</span><small>${h(away)}</small><strong>${r.awayScore}</strong></div></div><div class="momentum" title="Possession share, not a simulated momentum statistic"><span style="width:${v.stats.home.possession}%"></span></div><small>Possession share</small><div class="match-controls">${btn(playing ? "Pause" : "Play", playing ? "pause" : "play", `class="primary" ${ended || busy ? "disabled" : ""}`)}<label>Speed<select id="speed"><option value="1" ${speed === "1" ? "selected" : ""}>1\xD7</option><option value="4" ${speed === "4" ? "selected" : ""}>4\xD7</option><option value="key" ${speed === "key" ? "selected" : ""}>Key moments</option><option value="skip">Skip to end</option></select></label>${btn("Next key event", "step", ended || busy ? "disabled" : "")}${btn("Skip to end", "skip", ended || busy ? "disabled" : "")}${busy ? '<span class="muted">Simulating\u2026</span><progress aria-label="Simulating match"></progress>' : ""}${ended && pending && !busy ? btn("Retry round processing", "retry-round") : ""}</div>${livePitch(v)}<div class="tabs">${[["commentary", "Commentary"], ["stats", "Live stats"], ["lineups", "Lineups & ratings"], ["manage", "Manage team"]].map(([id, label]) => `<button data-action="tab" data-value="${id}" class="${tab === id ? "active" : ""}">${label}</button>`).join("")}</div><section class="card">${tab === "commentary" ? `<h3>Match feed</h3>${lines.length ? lines.map((l) => `<div class="comment ${l.e.type === "goal" ? "goal-comment" : l.e.key ? "key-comment" : ""}">${l.e.key ? '<span aria-label="Key event">\u25C6</span> ' : ""}${l.e.playerId && state.world.players[l.e.playerId] ? avatar(l.e.playerId, playerName(l.e.playerId), player(l.e.playerId).age, "small") : ""} ${h(l.text)}</div>`).join("") : "Kick-off is approaching."}` : tab === "stats" ? `<h3>Live statistics</h3>${["possession", "shots", "shotsOnTarget", "xG", "passes", "passAccuracy", "fouls", "yellowCards", "corners"].map((k) => `<div class="stat"><b>${v.stats.home[k].toFixed(k === "xG" ? 2 : k === "possession" || k === "passAccuracy" ? 1 : 0)}</b><span>${h(k.replace(/([A-Z])/g, " $1"))}</span><b>${v.stats.away[k].toFixed(k === "xG" ? 2 : k === "possession" || k === "passAccuracy" ? 1 : 0)}</b></div>`).join("")}` : tab === "lineups" ? `<h3>Team shape \xB7 live ratings</h3><p class="muted">Ratings update during play; a dash means the player has not played yet.</p>${pitch(state, "", userPlayers.map((p) => p.player.id), r.tactics[side], v.players)}<h3>Players & ratings</h3>${lineups}` : `<h3>Manager instructions \xB7 live ratings</h3><p class="muted">The number below each player is their current match rating.</p>${pitch(state, "", userPlayers.map((p) => p.player.id), r.tactics[side], v.players)}<p>Pause before making changes. Substitutions remaining: ${r.subsRemaining[side]}.</p>${playing ? "<p>Pause the match to make changes.</p>" : `<div class="controls"><label>Outgoing<select id="match-out">${userPlayers.map((p) => `<option value="${p.player.id}">${h(p.player.name)}</option>`).join("")}</select></label><label>Incoming<select id="match-in">${substitutes.map((id) => `<option value="${id}">${h(playerName(id))}</option>`).join("")}</select></label>${btn("Make substitution", "match-sub", ended || busy || !substitutes.length ? "disabled" : "")}</div><hr><div class="controls"><label>Formation<select id="match-formation" ${userPlayers.length !== 11 ? "disabled" : ""}>${Object.keys(FORMATIONS).map((x) => `<option ${r.tactics[side].formation === x ? "selected" : ""}>${x}</option>`).join("")}${!FORMATIONS[r.tactics[side].formation] ? `<option selected>${h(r.tactics[side].formation)}</option>` : ""}</select></label><label>Mentality<select id="match-mentality">${["defensive", "cautious", "balanced", "positive", "attacking"].map((x) => `<option ${r.tactics[side].mentality === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Pressing<input type="number" id="match-press" min="1" max="100" value="${r.tactics[side].pressingIntensity}"></label>${["defensiveLine", "width", "tempo"].map((k) => `<label>${h(k.replace(/([A-Z])/g, " $1"))}<input type="number" id="match-${k}" min="1" max="100" value="${r.tactics[side][k]}"></label>`).join("")}${btn("Apply match tactics", "match-tactics", ended || busy ? "disabled" : "")}</div><hr><div class="controls"><label>Player<select id="match-role-player">${userPlayers.map((p) => `<option value="${p.player.id}">${h(p.player.name)}</option>`).join("")}</select></label><label>Role<select id="match-role">${["GK", "FB", "CB", "BPD", "WB", "DM", "B2B", "DLP", "AM", "AP", "WM", "WG", "IF", "TM", "CF"].map((x) => `<option>${x}</option>`).join("")}</select></label>${btn("Change role", "match-role", ended || busy ? "disabled" : "")}</div><hr><div class="controls"><label>Team talk<select id="talk"><option value="encourage">Encourage</option><option value="calm">Calm</option><option value="demand">Demand more</option></select></label>${btn("Give team talk", "talk", ended || busy ? "disabled" : "")}</div>`}`}</section>`;
  }
  async function renderSaves() {
    try {
      const slots = await listSaves();
      const box = document.getElementById("save-list");
      if (box) box.innerHTML = slots.length ? slots.map((s) => `<div class="line"><span><b>${h(s.name)}</b><small>${h(s.savedAt)} \xB7 ${h(s.state.world.season.year)}</small></span><span>${btn("Load", "load", `data-value="${h(s.id)}"`)} ${btn("Delete", "delete", `data-value="${h(s.id)}"`)}</span></div>`).join("") : "<p>No saves yet.</p>";
    } catch (e) {
      const box = document.getElementById("save-list");
      if (box) box.textContent = `Storage unavailable: ${String(e)}`;
    }
  }
  function showLoadStart() {
    document.body.classList.remove("landing", "in-career");
    document.body.classList.add("pre-career");
    root.innerHTML = shell(`<section class="card"><h1>Load a career</h1><p>Saved careers on this browser.</p>${btn("Back", "start-over")}<div id="save-list">Loading\u2026</div></section>`);
    void renderSaves();
  }
  async function begin() {
    const f = advance(state);
    if (!f) throw Error("No upcoming user fixture");
    fixtureId = f.id;
    pending = void 0;
    matchEvents = [];
    side = f.homeClubId === state.userClubId ? "home" : "away";
    worker?.close();
    worker = new MatchWorker();
    screen = "match";
    tab = "commentary";
    match = null;
    render();
    match = await worker.start(matchInput(state, f));
    matchEvents.push(...match.events);
    render();
  }
  function cancelTimer() {
    if (timer !== void 0) clearTimeout(timer);
    timer = void 0;
    playing = false;
  }
  async function runMatch(kind) {
    if (!worker || !match || busy) return;
    const started = performance.now();
    busy = true;
    render();
    try {
      const next = kind === "next" ? await worker.next() : kind === "finish" ? await worker.finish() : await worker.run(match.state.time + 1);
      match = next;
      matchEvents.push(...next.events);
      if (kind !== "finish" && next.events.some((e) => e.type === "half-time")) {
        cancelTimer();
        tab = "manage";
        notice = "Half-time: review tactics and give a team talk before continuing.";
      }
      if (next.result) {
        cancelTimer();
        pending = next.result;
        await completeRound();
      }
    } finally {
      busy = false;
      render();
    }
    if (playing && !pending) timer = window.setTimeout(() => {
      void guarded(() => runMatch(speed === "key" ? "next" : "run"));
    }, Math.max(0, (speed === "4" ? 250 : 1e3) - (performance.now() - started)));
  }
  async function completeRound() {
    if (!state || !pending || !worker) return;
    notice = "Finalising matchday\u2026";
    render();
    const round = nextRound(state);
    const others = round.filter((f) => f.id !== fixtureId);
    const inputs = others.map((f) => ({ fixtureId: f.id, input: matchInput(state, f) }));
    const outcomes = await worker.batch(inputs, () => {
    });
    const worldInputs = externalRoundInputs(state);
    const worldScores = worldInputs.length ? await worker.batchFast(worldInputs, () => {
    }) : [];
    applyExternalRound(state, worldScores);
    recordMatch(state, fixtureId, pending);
    for (const entry of outcomes) recordMatch(state, entry.fixtureId, entry.result);
    finishRound(state);
    notice = "Round complete. Autosaving\u2026";
    try {
      await save("autosave", "Autosave", state);
      notice = "Round complete \xB7 autosaved.";
    } catch (e) {
      notice = `Round complete, but autosave failed: ${String(e)}. Save manually.`;
    }
    worker.close();
    worker = null;
    screen = "post";
  }
  async function guarded(fn) {
    try {
      await fn();
    } catch (e) {
      cancelTimer();
      busy = false;
      const d = report("Application action", e);
      notice = `${d.step}: ${d.message} \u2014 see Settings for stack and copy details.`;
      render();
    }
  }
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "theme-choice") {
      theme = t.value;
      try {
        localStorage.setItem("dugout-theme", theme);
      } catch {
      }
      render();
    } else if (t.id === "motion-choice") {
      reduceMotion = t.checked;
      try {
        localStorage.setItem("dugout-motion", reduceMotion ? "reduce" : "normal");
      } catch {
      }
      render();
    } else if (t.id === "wizard-source") {
      wizardSource = t.value;
      wizardMulti = null;
      render();
    } else if (t.id === "wizard-league") {
      wizardLeague = t.value;
    } else if (t.id === "wizard-club") {
      wizardClub = t.value;
      renderClubPreview(wizardWorld());
    } else if (t.id === "main-thread-toggle") {
      setMainThreadPreferred(t.checked);
      resetWorkerStrategy();
      fallbackActive = false;
      notice = "Engine preference saved for the next match.";
      render();
    } else if (t.id === "world-league-choice") {
      worldLeagueView = t.value;
      render();
    } else if (t.id === "staff-candidate") {
      showStaffCandidate();
    } else if (t.id === "bench-sort") {
      benchSort = t.value;
      render();
    } else if (t.id === "speed") {
      speed = t.value;
      if (speed === "skip") {
        speed = "key";
        void guarded(() => runMatch("finish"));
      }
    }
  });
  root.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-action]");
    if (!target) return;
    const action2 = target.dataset.action, value = target.dataset.value;
    void guarded(async () => {
      if (action2 === "wizard") {
        menuScreen = "wizard";
        wizardStep = 1;
        render();
      } else if (action2 === "wizard-next") {
        if (wizardStep === 1) {
          wizardSource = field("wizard-source");
          if (wizardSource === "multi" || wizardSource === "imported-world") wizardLeague = field("wizard-league") || wizardLeague;
          const w = wizardWorld();
          wizardClub = w.league.clubs[0];
        } else if (wizardStep === 2) wizardClub = field("wizard-club");
        wizardStep = Math.min(3, wizardStep + 1);
        render();
      } else if (action2 === "wizard-back") {
        wizardStep = Math.max(1, wizardStep - 1);
        render();
      } else if (action2 === "menu-back") {
        menuScreen = "menu";
        render();
      } else if (action2 === "menu-import") {
        menuScreen = "import";
        render();
      } else if (action2 === "menu-settings") {
        menuScreen = "settings";
        render();
      } else if (action2 === "menu-about") {
        menuScreen = "about";
        render();
      } else if (action2 === "continue-career") {
        const slots = await listSaves();
        if (!slots.length) {
          notice = "No saved career yet. Start a new career.";
          render();
        } else {
          state = await load(slots[0].id);
          screen = "home";
          notice = "Career loaded.";
          render();
        }
      } else if (action2 === "clear-import") {
        await clearDatabase();
        importData = null;
        importWorldData = null;
        wizardMulti = null;
        wizardSource = "fictional";
        importReport = "Fictional generator selected. Existing careers are unchanged.";
        render();
      } else if (action2 === "import-file") {
        const file = document.getElementById("database-file").files?.[0];
        if (!file) throw Error("Choose a JSON file first.");
        if (file.size > BALANCE.databaseImport.maxBytes) throw Error("Database must be 25 MB or smaller.");
        let parsed;
        try {
          parsed = JSON.parse(await file.text());
        } catch (e) {
          importReport = `Invalid JSON: ${String(e)}`;
          render();
          return;
        }
        if (parsed?.version === 2) {
          const report2 = inspectWorldDatabase(parsed), counts = report2.counts;
          importReport = `${report2.issues.length ? "Not saved: validation issues" : "Version 2 validated and stored. Select the imported world in New Career."}
Leagues: ${counts.leagues}; clubs: ${counts.clubs}; players: ${counts.players} (including ${counts.nationalOnlyPlayers} national-only); national teams: ${counts.nationalTeams}.
${report2.issues.join("\n")}
Warnings: ${report2.warnings.join(" ")}
Estimated fields:
${report2.estimatedFields.join("\n") || "None listed."}`;
          if (!report2.issues.length) {
            await putDatabase(parsed);
            importData = null;
            importWorldData = parsed;
            wizardMulti = null;
            wizardLeague = importWorldData.leagues[0].id;
            wizardSource = "imported-world";
          }
          render();
          return;
        }
        const errors = validateDatabase(parsed);
        if (errors.length) {
          importReport = `Import not saved. ${errors.length} validation issue(s):
${errors.join("\n")}`;
          render();
          return;
        }
        await putDatabase(parsed);
        importData = parsed;
        importWorldData = null;
        wizardMulti = null;
        wizardSource = "imported";
        const ignored = [...new Set(importData.clubs.flatMap((c) => c.players.flatMap((p) => Object.keys(p.attributes ?? {}))).filter((k) => !ALL_ATTRIBUTES.includes(k)))].sort();
        importReport = `Imported ${importData.name}. Leagues: 1; clubs: ${importData.clubs.length}; players: ${importData.clubs.reduce((n, c) => n + c.players.length, 0)}; national teams: 0. ${ignored.length ? `Ignored unknown attributes: ${ignored.join(", ")}.` : "No unknown attributes."} Select it when starting a new career.`;
        render();
      } else if (action2 === "copy-diagnostics") {
        const d = diagnostics();
        const text = JSON.stringify(d, null, 2);
        try {
          await navigator.clipboard.writeText(text);
          notice = "Diagnostics copied.";
        } catch {
          const box = document.createElement("textarea");
          box.value = text;
          document.body.appendChild(box);
          box.select();
          document.execCommand("copy");
          box.remove();
          notice = "Diagnostics copied (if your browser permits).";
        }
        render();
      } else if (action2 === "dismiss") {
        notice = "";
        render();
      } else if (action2 === "new") {
        const world = wizardSource === "imported" && importData ? importedWorld(importData, seed) : void 0;
        wizardManager = field("manager") || "Manager";
        wizardNationality = field("manager-nationality") || "Northland";
        wizardAge = Math.max(18, Math.min(90, Number(field("manager-age")) || 40));
        wizardStyle = field("manager-style") || "balanced";
        state = wizardSource === "multi" || wizardSource === "imported-world" ? newMultiCareer(seed, wizardLeague, wizardClub, wizardManager, wizardMulti ?? void 0) : newCareer(seed, wizardClub || "club-1", wizardManager, world);
        wizardMulti = null;
        state.managerDetails = { nationality: wizardNationality, age: wizardAge, preferredStyle: wizardStyle };
        state.inbox.unshift({ id: "assistant-welcome", date: state.currentDate, subject: "Assistant manager briefing", body: "Welcome. Review your squad and tactics before the first match.", read: false });
        screen = "home";
        notice = "Welcome to Dugout. Review tactics, then go to match day.";
        render();
      } else if (action2 === "loads") {
        if (!state) showLoadStart();
        else {
          screen = "saves";
          render();
        }
      } else if (action2 === "start-over") {
        screen = "start";
        state = null;
        render();
      } else if (action2 === "nav") {
        screen = value;
        notice = "";
        render();
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (action2 === "player") {
        playerReturnScreen = screen;
        if (screen === "club") playerReturnClub = detail;
        detail = value;
        screen = "player";
        render();
      } else if (action2 === "player-back") {
        screen = playerReturnScreen;
        if (screen === "club") detail = playerReturnClub;
        render();
      } else if (action2 === "club") {
        if (screen !== "club") clubReturnScreen = screen === "world" ? "world" : "table";
        detail = value;
        screen = "club";
        notice = "";
        render();
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (action2 === "club-back") {
        screen = clubReturnScreen;
        notice = "";
        render();
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (action2 === "tactics-tab") {
        tacticsTab = value;
        render();
      } else if (action2 === "promote-youth") {
        const result = promoteYouth(state, value);
        notice = result.accepted ? "Prospect promoted to the senior squad." : result.reason;
        render();
      } else if (action2 === "review-release-youth") {
        detail = value;
        screen = "academy-release";
        notice = "";
        render();
      } else if (action2 === "release-youth") {
        const result = releaseYouth(state, value);
        notice = result.accepted ? "Prospect released." : result.reason;
        if (result.accepted) screen = "academy";
        render();
      } else if (action2 === "review-facility") {
        detail = value;
        screen = "facility-review";
        notice = "";
        render();
      } else if (action2 === "start-facility") {
        const result = startFacilityProject(state, value);
        notice = result.accepted ? "Facility project started." : result.reason;
        if (result.accepted) screen = "board";
        render();
      } else if (action2 === "renew-player") {
        const result = renewPlayerContract(state, value, { weeklyWage: Number(field("player-renew-wage")), years: Number(field("player-renew-years")) });
        notice = result.accepted ? "Player contract renewed." : result.reason;
        render();
      } else if (action2 === "staff-contract" || action2 === "staff-dismiss") {
        detail = value;
        screen = action2;
        notice = "";
        render();
      } else if (action2 === "interview-staff") {
        staffCandidate = field("staff-candidate");
        const result = interviewStaff(state, staffCandidate);
        notice = result.accepted ? "Interview complete. Rating estimates have narrowed." : result.reason;
        render();
      } else if (action2 === "hire-staff") {
        const result = submitStaffOffer(state, field("staff-candidate"), { weeklyWage: Number(field("staff-offer-wage")), years: Number(field("staff-offer-years")) });
        notice = result.accepted ? "Staff member hired." : result.reason;
        render();
      } else if (action2 === "renew-staff") {
        const result = submitStaffOffer(state, value, { weeklyWage: Number(field("staff-renew-wage")), years: Number(field("staff-renew-years")) }, true);
        notice = result.accepted ? "Staff contract renewed." : result.reason;
        if (result.accepted) screen = "staff";
        render();
      } else if (action2 === "dismiss-staff") {
        const result = dismissStaff(state, value);
        notice = result.accepted ? "Staff member dismissed." : result.reason;
        if (result.accepted) screen = "staff";
        render();
      } else if (action2 === "submit-transfer") {
        const result = submitTransferOffer(state, value, { fee: Number(field("offer-fee")), weeklyWage: Number(field("offer-wage")), years: Number(field("offer-years")) });
        notice = result.accepted ? "Transfer completed. The player has joined your squad." : result.reason;
        render();
      } else if (action2 === "assign-scout") {
        assignScout(state, value);
        notice = "Scout assigned. The first viewing will occur on a Monday as you advance to a match.";
        render();
      } else if (action2 === "stop-scouting") {
        stopScouting(state, value);
        notice = "Scouting assignment stopped.";
        render();
      } else if (action2 === "save-training") {
        setTrainingPlan(state, field("training-category"), field("training-intensity"), document.getElementById("training-enabled").checked);
        notice = "Training plan saved.";
        render();
      } else if (action2 === "board-formation") {
        const before = new Map([...root.querySelectorAll(".pitch .pitch-token")].map((el) => [el.dataset.value, el.getBoundingClientRect()]));
        const f = field("formation");
        if (f === "Custom") state.world.clubs[state.userClubId].tactics.formation = "Custom";
        else setFormation(state, f);
        render();
        for (const el of root.querySelectorAll(".pitch .pitch-token")) {
          const old = before.get(el.dataset.value);
          if (old) {
            const now = el.getBoundingClientRect();
            el.animate([{ transform: `translate(${old.left - now.left}px,${old.top - now.top}px)` }, { transform: "translate(0,0)" }], { duration: 350, easing: "ease-out" });
          }
        }
      } else if (action2 === "token") {
        if (screen === "match") return;
        const id = value;
        if (!selectedToken) {
          selectedToken = id;
        } else if (selectedToken === id) {
          selectedToken = "";
        } else {
          const st = state, a = st.lineup.starters.indexOf(selectedToken), b = st.lineup.starters.indexOf(id);
          if (a >= 0 && b >= 0) {
            [st.lineup.starters[a], st.lineup.starters[b]] = [st.lineup.starters[b], st.lineup.starters[a]];
            const t = st.world.clubs[st.userClubId].tactics.playerRoles, ra = t[selectedToken], rb = t[id];
            if (ra && rb) {
              t[selectedToken] = { ...rb, playerId: selectedToken };
              t[id] = { ...ra, playerId: id };
            }
          } else if (a >= 0 || b >= 0) {
            const start = a >= 0 ? selectedToken : id, incoming = a >= 0 ? id : selectedToken;
            if (!st.lineup.bench.includes(incoming)) {
              const res = st.world.clubs[st.userClubId].squad;
              if (!res.includes(incoming)) throw Error("Not a squad player");
              st.lineup.bench.push(incoming);
            }
            changeSelection(st, start, incoming);
          }
          selectedToken = "";
        }
        render();
      } else if (action2 === "board-role") {
        roleFor(state, selectedToken, field("board-role"), field("board-duty"));
        if (field("custom-position")) state.world.clubs[state.userClubId].tactics.playerRoles[selectedToken].position = field("custom-position");
        render();
      } else if (action2 === "board-instructions") {
        const t = state.world.clubs[state.userClubId].tactics;
        t.mentality = field("mentality");
        for (const k of ["pressingIntensity", "defensiveLine", "width", "tempo"]) t[k] = Number(field(k));
        notice = "Instructions updated.";
        render();
      } else if (action2 === "preset") {
        const t = state.world.clubs[state.userClubId].tactics;
        const presets = { "Balanced": ["balanced", 50, 50, 50, 50], "Possession": ["positive", 60, 60, 60, 45], "Counter-attack": ["cautious", 35, 35, 50, 75], "High press": ["attacking", 90, 80, 55, 75], "Park the bus": ["defensive", 20, 20, 35, 30] };
        [t.mentality, t.pressingIntensity, t.defensiveLine, t.width, t.tempo] = presets[field("preset")];
        render();
      } else if (action2 === "continue") {
        screen = "prematch";
        notice = "";
        render();
      } else if (action2 === "play-match") {
        await begin();
      } else if (action2 === "season-review") {
        screen = "season-review";
        render();
      } else if (action2 === "next-season") {
        startNextSeason(state);
        await save("autosave", "Autosave", state);
        screen = "home";
        render();
      } else if (action2 === "inbox-filter") {
        inboxFilter = value;
        render();
      } else if (action2 === "read-all") {
        state.inbox.forEach((m) => m.read = true);
        render();
      } else if (action2 === "apply-tactics") {
        const t = state.world.clubs[state.userClubId].tactics;
        const form = field("formation");
        if (form !== t.formation) setFormation(state, form);
        t.mentality = field("mentality");
        for (const k of ["pressingIntensity", "defensiveLine", "width", "tempo"]) t[k] = Math.max(1, Math.min(100, Number(field(k)) || 50));
        notice = "Tactics updated.";
        render();
      } else if (action2 === "save-roles") {
        for (const id of state.lineup.starters) {
          const role = document.querySelector(`[data-role="${id}"]`).value, duty = document.querySelector(`[data-duty="${id}"]`).value;
          roleFor(state, id, role, duty);
        }
        notice = "Roles updated.";
        render();
      } else if (action2 === "swap") {
        changeSelection(state, field("swap-out"), field("swap-in"));
        render();
      } else if (action2 === "save") {
        const name = field("slot-name").trim() || "Career";
        await save(`slot-${Date.now()}`, name, state);
        notice = "Saved successfully.";
        render();
      } else if (action2 === "load") {
        state = await load(value);
        screen = "home";
        notice = "Career loaded.";
        render();
      } else if (action2 === "delete") {
        await removeSave(value);
        await renderSaves();
      } else if (action2 === "tab") {
        tab = value;
        render();
      } else if (action2 === "play") {
        if (!match || match.state.phase === "full-time") return;
        speed = field("speed") || "key";
        if (speed === "skip") {
          speed = "key";
          await runMatch("finish");
          return;
        }
        playing = true;
        render();
        await runMatch(speed === "key" ? "next" : "run");
      } else if (action2 === "pause") {
        cancelTimer();
        render();
      } else if (action2 === "step") {
        cancelTimer();
        await runMatch("next");
      } else if (action2 === "skip") {
        cancelTimer();
        await runMatch("finish");
      } else if (action2 === "match-sub") {
        if (playing) throw Error("Pause first");
        match = await worker.sub(side, field("match-out"), field("match-in"));
        matchEvents.push(...match.events);
        render();
      } else if (action2 === "match-tactics") {
        if (playing) throw Error("Pause first");
        let t = structuredClone(match.state.tactics[side]);
        const formation = field("match-formation"), changed = !!formation && formation !== t.formation;
        if (changed) t = formationTactics(t, formation, match.state.players.filter((p) => p.side === side && p.active && !p.red && !p.injured).map((p) => p.player.id));
        t.mentality = field("match-mentality");
        t.pressingIntensity = Math.max(1, Math.min(100, Number(field("match-press")) || 50));
        for (const k of ["defensiveLine", "width", "tempo"]) t[k] = Math.max(1, Math.min(100, Number(field("match-" + k)) || 50));
        match = await worker.tactics(side, t);
        if (changed) setFormation(state, formation);
        const saved = state.world.clubs[state.userClubId].tactics;
        Object.assign(saved, { mentality: t.mentality, pressingIntensity: t.pressingIntensity, defensiveLine: t.defensiveLine, width: t.width, tempo: t.tempo });
        render();
      } else if (action2 === "match-role") {
        if (playing) throw Error("Pause first");
        match = await worker.role(field("match-role-player"), field("match-role"));
        render();
      } else if (action2 === "talk") {
        if (playing) throw Error("Pause first");
        match = await worker.talk(side, field("talk"));
        render();
      } else if (action2 === "retry-round") {
        busy = true;
        try {
          await completeRound();
        } finally {
          busy = false;
          render();
        }
      } else if (action2 === "post-home") {
        screen = "home";
        pending = void 0;
        notice = "";
        render();
      }
    });
  });
  render();
  window.addEventListener("manager-fallback", (event) => {
    fallbackActive = true;
    notice = event.detail?.preferred ? "Running engine on the main thread as requested." : "Running without background worker: this environment restricts workers.";
    render();
  });
  var dragId = "";
  root.addEventListener("dragstart", (e) => {
    const t = e.target.closest('[data-action="token"]');
    dragId = t?.dataset.value || "";
  });
  root.addEventListener("dragover", (e) => {
    if (e.target.closest('[data-action="token"]')) e.preventDefault();
  });
  root.addEventListener("drop", (e) => {
    const t = e.target.closest('[data-action="token"]');
    if (t && dragId) {
      e.preventDefault();
      selectedToken = dragId;
      t.click();
      dragId = "";
    }
  });
  root.addEventListener("input", (e) => {
    const el = e.target;
    const key = el.dataset.instruction;
    if (!key || !state) return;
    const line = root.querySelector(".def-line"), zone = root.querySelector(".press-zone"), arrow = root.querySelector(".width-arrow");
    if (key === "defensiveLine" && line) line.style.top = `${78 - Number(el.value) * 0.45}%`;
    if (key === "pressingIntensity" && zone) zone.style.height = `${Math.max(8, Number(el.value) * 0.4)}%`;
    if (key === "width" && arrow) arrow.style.width = `${25 + Number(el.value) * 0.65}%`;
  });
  var touchToken = "";
  var touchX = 0;
  var touchY = 0;
  root.addEventListener("touchstart", (e) => {
    const token2 = e.target.closest('[data-action="token"]');
    if (token2 && e.touches.length === 1) {
      touchToken = token2.dataset.value || "";
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }
  }, { passive: true });
  root.addEventListener("touchend", (e) => {
    if (!touchToken || !e.changedTouches.length) return;
    const touch = e.changedTouches[0];
    if (Math.hypot(touch.clientX - touchX, touch.clientY - touchY) > 15) {
      const target = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('[data-action="token"]');
      if (target) {
        e.preventDefault();
        selectedToken = touchToken;
        target.click();
      }
    }
    touchToken = "";
  }, { passive: false });
  void getDatabase().then((data) => {
    if (data?.version === 2 && !inspectWorldDatabase(data).issues.length) {
      importWorldData = data;
      wizardLeague = importWorldData.leagues[0].id;
      wizardSource = "imported-world";
    } else if (data && !validateDatabase(data).length) {
      importData = data;
      wizardSource = "imported";
    }
  }).catch(() => {
  });
})();
