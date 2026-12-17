"use strict";
(() => {
  // src/config/balance.ts
  var BALANCE = {
    version: 1,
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
        CB: { x: 24, y: 27 },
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
      mentalityAttackShift: 5,
      mentalityDefendShift: -5,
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
      shotBase: 0.19,
      shotAttemptGate: 0.051,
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
    const clamp2 = (v) => Math.max(BALANCE.attributes.min, Math.min(BALANCE.attributes.max, v));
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
      for (const key of ratingKeys) ratings[key] = clamp2(between(ability - c.staffVariation, ability + c.staffVariation) + (relevant[role].includes(key) ? c.staffRoleBonus : 0));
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
          attrs[key] = clamp2(between(ability - c.variation, ability + c.variation) + (weights[key] ? c.keyAttributeBonus : 0) - penalty);
        }
        const overall = calculateOverall(attrs, position);
        const hidden = () => between(BALANCE.attributes.min, BALANCE.attributes.max);
        const player2 = { id: pid, name: name(), age, dateOfBirth: `${Number(c.startDate.slice(0, 4)) - age}${c.startDate.slice(4)}`, nationality: "Northland", primaryPosition: position, positions: [{ position, familiarity: c.defaultFamiliarity }], role: roles[position], attributes: attrs, hidden: { consistency: hidden(), injuryProneness: hidden(), bigMatchTemperament: hidden(), professionalism: hidden(), ambition: hidden(), loyalty: hidden() }, currentAbility: overall, potentialAbility: clamp2(overall + between(c.potentialGrowthMin, c.potentialGrowthMax)), condition: c.initialCondition, sharpness: c.initialSharpness, morale: c.initialMorale, form: 0, happiness: c.initialHappiness, injury: null, contract: { startDate: c.startDate, endDate: date(c.contractYears), wage: overall / c.salaryDivisor, transferStatus: "not-for-sale", transferValue: overall * c.valueMultiplier }, personality: "Professional", squadStatus: "rotation", stats: { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0, averageRating: 0 }, clubId: id };
        players[pid] = player2;
        squad.push(pid);
      }
      for (const role of STAFF_ROLES) clubStaff.push(createStaff(role, id, ability + c.staffBaseOffset));
      const budget = ability * c.transferBudgetMultiplier, wage = ability * c.wageBudgetMultiplier;
      const facility = () => clamp2(ability + c.facilityOffset + between(-c.variation, c.variation));
      const club = { id, name: CLUB_NAMES[i], shortName: CLUB_NAMES[i].split(" ")[0], colors: { primary: ["#244c88", "#a42f3b", "#26755d", "#6b4386"][i % 4], secondary: "#ffffff" }, squad, staff: clubStaff, stadium: { name: `${CLUB_NAMES[i].split(" ")[0]} Park`, capacity: Math.round(c.stadiumBase + ability * c.stadiumAbilityMultiplier), condition: c.stadiumCondition }, facilities: { training: facility(), youth: facility(), youthRecruitment: facility(), medical: facility(), dataAnalysis: facility(), scouting: facility() }, finances: { balance: ability * c.balanceMultiplier, transferBudget: budget, wageBudget: wage, income: [{ name: "Sponsorship", amount: ability * c.sponsorshipMultiplier, frequency: "seasonal" }], sponsorshipValue: ability * c.sponsorshipMultiplier, ticketPrice: c.ticketPrice, debt: 0 }, reputation: clamp2(ability + c.reputationOffset), fanBase: Math.round(ability * c.fanBaseMultiplier), fanMood: c.initialMorale, board: { confidence: c.boardConfidence, objectives: [], transferBudget: budget, wageBudget: wage, patience: c.boardPatience, jobSecurity: "safe", contractEndDate: date(c.contractYears) }, tactics: { formation: "4-3-3", mentality: "balanced", style: "balanced", pressingIntensity: c.initialTacticalValue, defensiveLine: c.initialTacticalValue, width: c.initialTacticalValue, tempo: c.initialTacticalValue, playerRoles: {}, setPieces: { attackingCorners: "Default", defendingCorners: "Default", attackingFreeKicks: "Default", defendingFreeKicks: "Default" } }, tier };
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
      return errors;
    }
    const names = /* @__PURE__ */ new Set();
    d.clubs.forEach((c, i) => {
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
            else for (const [key, value] of Object.entries(p.attributes)) if (!ALL_ATTRIBUTES.includes(key) || typeof value !== "number" || !Number.isFinite(value) || value < 1 || value > max) errors.push(`${x}.attributes.${key} invalid attribute or rating.`);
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
  function importedWorld(data, seed2 = 42) {
    const errors = validateDatabase(data);
    if (errors.length) throw Error(errors.join("\n"));
    const template = generateWorld(seed2), baseClubs = Object.values(template.clubs), basePlayers = Object.values(template.players), baseStaff = Object.values(template.staff);
    const clubs = {}, players = {}, staff = {};
    const ids = [];
    data.clubs.forEach((source, i) => {
      const id = `import-club-${i + 1}`, c = structuredClone(baseClubs[i]);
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
    let hash2 = 2166136261;
    for (const c of id) {
      hash2 = Math.imul(hash2 ^ c.charCodeAt(0), 16777619) >>> 0;
    }
    const v = (shift, n) => (hash2 >>> shift) % n;
    const skin = ["#f5d4bc", "#e9b893", "#d59a73", "#bb7d59", "#9a603f", "#7b492f", "#5a3428", "#38221e"][v(0, 8)], hair = ["#211916", "#403027", "#69412e", "#8b6542", "#c09a65", "#b45b37", "#aeb2ac"][age > 55 ? 6 : v(5, 6)], shape = [15, 16, 17, 18][v(8, 4)], style = v(11, 4), beard = age > 18 && v(15, 4) === 0, glasses = staff && v(18, 4) === 0;
    const hairs = [`<path d="M15 25Q14 5 32 6Q50 7 49 25Q43 14 32 15Q21 14 15 25"/>`, `<path d="M14 27Q10 7 31 6Q55 5 50 30L45 22Q35 10 18 23Z"/>`, `<path d="M15 21Q12 10 21 9Q25 2 32 7Q40 2 44 9Q53 10 49 22Q39 14 32 16Q23 14 15 21"/>`, `<path d="M16 21Q19 8 32 8Q45 8 48 21Q32 14 16 21"/>`][style];
    const color = /^#[0-9a-f]{6}$/i.test(shirt) ? shirt : "#407a64";
    return `<svg class="avatar avatar-${size}" viewBox="0 0 64 64" role="img" aria-label="Fictional portrait of ${name.replace(/[<>&"']/g, "")}"><circle cx="32" cy="32" r="32" fill="#b6c7be"/><path d="M5 64Q8 49 24 48H40Q56 49 59 64" fill="${color}"/><path d="M27 41h10v12H27z" fill="${skin}"/><ellipse cx="32" cy="28" rx="${shape}" ry="20" fill="${skin}"/><g fill="${hair}">${hairs}${beard ? '<path d="M18 32Q18 49 32 49Q46 49 46 32Q42 43 32 43Q22 43 18 32"/>' : ""}</g><g fill="#28221f"><circle cx="26" cy="28" r="1.3"/><circle cx="38" cy="28" r="1.3"/></g><path d="M28 38Q32 40 36 38" stroke="#754b42" fill="none" stroke-width="1.2"/>${age > 45 ? '<path d="M21 33h6m10 0h6" stroke="#8c695c" opacity=".5"/>' : ""}${glasses ? '<g fill="none" stroke="#33413c" stroke-width="1.4"><circle cx="26" cy="28" r="5"/><circle cx="38" cy="28" r="5"/><path d="M31 28h2"/></g>' : ""}</svg>`;
  }

  // src/game/career.ts
  var SAVE_VERSION = 1;
  var ENGINE_VERSION = "2c-step3-1";
  var FORMATIONS = {
    "4-4-2": ["GK", "LB", "CB", "CB", "RB", "LM", "CM", "CM", "RM", "ST", "ST"],
    "4-3-3": ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CM", "LW", "RW", "ST"],
    "4-2-3-1": ["GK", "LB", "CB", "CB", "RB", "CDM", "CDM", "LM", "CAM", "RM", "ST"],
    "3-5-2": ["GK", "CB", "CB", "CB", "LM", "CM", "CDM", "CM", "RM", "ST", "ST"],
    "5-3-2": ["GK", "LWB", "CB", "CB", "CB", "RWB", "CM", "CDM", "CM", "ST", "ST"]
  };
  var DEFAULT_ROLES = { GK: "GK", LB: "FB", CB: "CB", RB: "FB", LWB: "WB", RWB: "WB", CDM: "DM", CM: "B2B", CAM: "AM", LM: "WM", RM: "WM", LW: "WG", RW: "WG", ST: "CF" };
  function defaultLineup(club, world, formation = "4-3-3") {
    const pool = club.squad.map((id) => world.players[id]).filter((p) => !p.injury);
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
    const state2 = { version: SAVE_VERSION, engineVersion: ENGINE_VERSION, world, userClubId: clubId, managerName: managerName.trim() || "Manager", currentDate: world.generatedAt, seasonNumber: 1, results: {}, lineup, inbox: [], settings: { theme: "dark" } };
    setFormation(state2, "4-3-3");
    message(state2, "Welcome to the club", `The board welcomes ${state2.managerName}. A new league season awaits.`);
    return state2;
  }
  function message(s, subject, body) {
    s.inbox.unshift({ id: `message-${s.seasonNumber}-${s.inbox.length + 1}`, date: s.currentDate, subject, body, read: false });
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
    }
    return f;
  }
  function hash(str) {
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
    return { club, starters: selection.starters.map((p) => s.world.players[p]), bench: selection.bench.map((p) => s.world.players[p]), tactics: club.tactics };
  }
  function matchInput(s, f) {
    return { seed: hash(`${s.world.seed}-${s.seasonNumber}-${f.id}`), home: teamInput(s, f.homeClubId), away: teamInput(s, f.awayClubId), ai: true, aiSides: f.homeClubId === s.userClubId ? ["away"] : f.awayClubId === s.userClubId ? ["home"] : ["home", "away"] };
  }
  function recordMatch(s, fid, r) {
    const f = s.world.season.fixtures.find((x) => x.id === fid);
    if (!f || f.played) throw Error("Fixture missing or already played");
    if (r.homeId !== f.homeClubId || r.awayId !== f.awayClubId) throw Error("Result does not match fixture");
    f.played = true;
    f.homeScore = r.homeScore;
    f.awayScore = r.awayScore;
    f.matchId = f.id;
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
    const champ = table(s)[0];
    s.seasonNumber++;
    const old = s.world.season, year = Number(old.year.slice(0, 4)) + 1;
    const nextDate = (date) => {
      const d = /* @__PURE__ */ new Date(date + "T00:00:00Z");
      d.setUTCFullYear(d.getUTCFullYear() + 1);
      return d.toISOString().slice(0, 10);
    };
    const fixtures = old.fixtures.map((f) => ({ id: `s${s.seasonNumber}-${f.round}-${f.id}`, homeClubId: f.awayClubId, awayClubId: f.homeClubId, date: nextDate(f.date), competition: "league", round: f.round, played: false }));
    s.world.season = { id: `season-${s.seasonNumber}`, year: `${year}/${String((year + 1) % 100).padStart(2, "0")}`, leagueId: old.leagueId, fixtures, currentRound: 1 };
    s.results = {};
    s.currentDate = `${year}-08-01`;
    for (const p of Object.values(s.world.players)) {
      p.age++;
      const rate = p.age <= BALANCE.match.careerYouthAge ? BALANCE.match.careerYouthGrowth : p.age >= BALANCE.match.careerDeclineAge ? -BALANCE.match.careerDecline : 0;
      for (const key of Object.keys(p.attributes)) p.attributes[key] = Math.max(1, Math.min(100, p.attributes[key] + rate));
      p.currentAbility = calculateOverall(p.attributes, p.primaryPosition);
      p.potentialAbility = Math.max(p.currentAbility, p.potentialAbility);
      p.stats = { appearances: 0, starts: 0, minutes: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0, averageRating: 0 };
    }
    message(s, "New season", `${s.world.clubs[champ.clubId].name} were champions last season. The new campaign begins.`);
  }
  function roleFor(s, id, role, duty) {
    const r = s.world.clubs[s.userClubId].tactics.playerRoles[id];
    if (r) {
      r.role = role;
      r.duty = duty;
    }
  }

  // src/ui/pitch.ts
  var spots = { GK: [50, 89], LB: [13, 72], CB: [50, 72], RB: [87, 72], LWB: [8, 63], RWB: [92, 63], CDM: [50, 59], CM: [50, 48], CAM: [50, 35], LM: [12, 48], RM: [88, 48], LW: [14, 25], RW: [86, 25], ST: [50, 16] };
  var esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function token(p, position, number2, shirt, selected = false, role) {
    const familiar = p.positions.find((x) => x.position === position)?.familiarity ?? 0;
    const condition = p.injury ? "bad" : p.condition >= 80 ? "fit" : p.condition >= 65 ? "tired" : "bad";
    return `<button type="button" class="pitch-token ${selected ? "token-selected" : ""}" data-action="token" data-value="${esc(p.id)}" draggable="true" aria-label="${esc(p.name)}, ${position}, condition ${Math.round(p.condition)} percent"><span class="token-face ${condition}">${avatar(p.id, p.name, p.age, "medium", shirt)}<b>${number2}</b>${familiar < 65 || role && roleScore(p, role) < p.currentAbility - 12 ? '<i class="warn" title="Position or role fit">!</i>' : ""}</span><span class="token-name">${esc(p.name.split(" ").slice(-1)[0] || p.name)}</span><small>${position}</small></button>`;
  }
  function pitch(s, selected = "", ids = s.lineup.starters, override) {
    const c = s.world.clubs[s.userClubId], t = override ?? c.tactics, slots = FORMATIONS[t.formation] ?? FORMATIONS["4-3-3"];
    const list = ids.map((id, i) => {
      const p = s.world.players[id], position = t.playerRoles[id]?.position ?? slots[i] ?? p.primaryPosition;
      return { p, position, i };
    });
    return `<div class="pitch" aria-label="Tactical formation"><div class="pitch-half"></div><div class="pitch-circle"></div><div class="penalty top"></div><div class="penalty bottom"></div><div class="goal top"></div><div class="goal bottom"></div><div class="press-zone" style="height:${Math.max(8, t.pressingIntensity * 0.4)}%"></div><div class="def-line" style="top:${78 - t.defensiveLine * 0.45}%"><span>Defensive line</span></div><div class="width-arrow" style="width:${25 + t.width * 0.65}%">\u2190 &nbsp; WIDTH &nbsp; \u2192</div>${list.map((x) => {
      const same = list.filter((z) => z.position === x.position), index = same.indexOf(x), pt = spots[x.position], left = Math.max(7, Math.min(93, pt[0] + (index - (same.length - 1) / 2) * 18));
      return `<div class="token-position" style="left:${left}%;top:${pt[1]}%">${token(x.p, x.position, x.i + 1, c.colors.primary, x.p.id === selected, t.playerRoles[x.p.id]?.role)}</div>`;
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
  function finalize(result) {
    for (const side2 of ["home", "away"]) {
      const s = result.stats[side2];
      s.passAccuracy = s.passes ? 100 * s.passesCompleted / s.passes : 0;
    }
    const b = BALANCE.match;
    for (const p of Object.values(result.players)) {
      if (!p.minutes) continue;
      const impact = p.goals * b.ratingGoal + p.assists * b.ratingAssist + p.keyPasses * b.ratingKeyPass + p.tackles * b.ratingTackle + p.interceptions * b.ratingInterception + p.dribblesCompleted * b.ratingDribble + p.saves * b.ratingSave + p.passesCompleted * b.ratingPassComplete + (p.passes - p.passesCompleted) * b.ratingPassFailed + p.fouls * b.ratingFoul + p.yellowCards * b.ratingYellow + p.redCards * b.ratingRed + p.shotsOnTarget * b.ratingShotOnTarget;
      p.rating = clamp(b.ratingBase + impact * b.ratingFullMinutes / Math.max(p.minutes, b.ratingFullMinutes), b.ratingMin, b.ratingMax);
    }
    return result;
  }
  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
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
        base.y = clamp(base.y + (i % B.legacyLiterals.setup.value01 - 1) * B.legacyLiterals.setup.value02, 2, B.pitchWidth - 2);
        players.push({ player: player2, side: side2, position: fromAttacking(base, side2, 1), velocity: { x: 0, y: 0 }, stamina: clamp(player2.condition, B.minEnergy, B.initialEnergy), morale: player2.morale, role: tactical?.role ?? player2.role, duty: tactical?.duty ?? "support", slot, yellows: 0, red: false, injured: false, active: true });
      });
      this.state = { time: 0, half: 1, phase: "kick-off", homeScore: 0, awayScore: 0, players, ball: { position: { x: B.pitchLength / 2, y: B.pitchWidth / 2 }, velocity: { x: 0, y: 0 }, ownerId: null }, tactics: { home: structuredClone(input.home.tactics ?? input.home.club.tactics), away: structuredClone(input.away.tactics ?? input.away.club.tactics) }, subsRemaining: { home: B.subs, away: B.subs } };
      this.result = { mode: "full", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: 0 };
      for (const p of [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench]) this.result.players[p.id] = blankPlayer(p.id);
      if (input.recordSnapshots) {
        this.snapshotBuffer = new Float32Array(B.snapshotStride * B.snapshotInitialFrames);
        this.result.snapshots = { interval: B.tick, stride: B.snapshotStride, frameCount: 0, frames: this.snapshotBuffer.subarray(0, 0), identityHeaders: [{ startFrame: 0, playerIds: players.map((p) => p.player.id) }] };
      }
      this.kickoff("home");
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
      const team = this.active(side2);
      const p = team.find((x) => x.slot === "ST") ?? team[0];
      if (p) {
        p.position = { x: B.pitchLength / 2, y: B.pitchWidth / 2 };
        this.state.ball.ownerId = p.player.id;
        this.state.ball.position = { ...p.position };
      }
      this.state.phase = "kick-off";
      this.event("kickoff", side2, p);
      this.nextDecision = this.state.time + B.decisionInterval;
    }
    owner() {
      return this.state.players.find((p) => p.player.id === this.state.ball.ownerId && p.active && !p.red && !p.injured);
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
      const weather = clamp(this.input.weather ?? N, 0, N), pitch2 = clamp(this.input.pitch ?? N, 0, N);
      return 1 - B.fitPenalty * (N - fit) / N + (p.side === "home" ? B.homeAdvantage : 0) + (p.morale - B.legacyLiterals.contextual.value01) / N * B.initialMoraleScale + a.form * B.formScale + (a.sharpness - N) / N * B.sharpnessScale - (N - p.stamina) / N * B.fatigueAccuracyPenalty - (N - weather) / N * B.weatherPenalty - (N - pitch2) / N * B.pitchPenalty + (this.lastScorer === p.side && this.state.time - this.lastGoal < B.momentumDuration ? B.momentumBoost : 0);
    }
    move() {
      const owner = this.owner(), ball = this.state.ball.position;
      for (const p of this.state.players) {
        if (!p.active || p.red || p.injured) continue;
        const t = this.state.tactics[p.side], relBall = toAttacking(ball, p.side, this.state.half), base = SLOT[p.slot];
        const mentalityShift = t.mentality === "attacking" || t.mentality === "very-attacking" ? B.mentalityAttackShift : t.mentality === "defensive" || t.mentality === "very-defensive" ? B.mentalityDefendShift : 0;
        let x = base.x + mentalityShift + (relBall.x - B.pitchLength / 2) * B.ballShift + (t.defensiveLine - B.legacyLiterals.move.value01) / N * B.tacticalShift;
        let y = B.pitchWidth / 2 + (base.y - B.pitchWidth / 2) * (1 + (t.width - B.legacyLiterals.move.value02) / N * B.widthScale) + (relBall.y - B.pitchWidth / 2) * B.ballShift;
        if (owner?.side === p.side) {
          x += p.duty === "attack" ? B.legacyLiterals.move.value03 : p.duty === "defend" ? -B.legacyLiterals.move.value04 : 0;
          if (p.role === "WB") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value05 : B.legacyLiterals.move.value06;
          if (p.role === "B2B") x += B.legacyLiterals.move.value07;
          if (p.role === "DLP") x -= B.legacyLiterals.move.value08;
          if (p.role === "WG" || p.role === "IF") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value09 : B.legacyLiterals.move.value10;
        }
        let target = fromAttacking({ x: clamp(x, 1, B.pitchLength - 1), y: clamp(y, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        const pressing = !!owner && owner.side !== p.side && dist(p.position, owner.position) < B.pressDistance * (t.pressingIntensity / N) * (p.player.attributes.workRate / N) * (p.stamina / N);
        if (pressing) target = owner.position;
        if (owner === p) {
          const attacking = toAttacking(p.position, p.side, this.state.half);
          target = fromAttacking({ x: Math.min(B.pitchLength - 2, attacking.x + B.legacyLiterals.move.value11), y: clamp(attacking.y + (B.pitchWidth / 2 - attacking.y) * B.legacyLiterals.move.value12, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        }
        const dx = target.x - p.position.x, dy = target.y - p.position.y, d = Math.hypot(dx, dy), energy = B.minEnergySpeed + (1 - B.minEnergySpeed) * p.stamina / N;
        const speed2 = (B.minSpeed + B.paceSpeed * p.player.attributes.pace / N) * energy, accel = (B.minAcceleration + B.paceAcceleration * p.player.attributes.pace / N) * energy;
        const desired = d ? Math.min(speed2, d / B.tick) : 0, vx = d ? dx / d * desired : 0, vy = d ? dy / d * desired : 0;
        const dvx = vx - p.velocity.x, dvy = vy - p.velocity.y, delta = Math.hypot(dvx, dvy), limit = accel * B.tick, factor = delta > limit ? limit / delta : 1;
        p.velocity.x += dvx * factor;
        p.velocity.y += dvy * factor;
        p.position.x = clamp(p.position.x + p.velocity.x * B.tick, 0, B.pitchLength);
        p.position.y = clamp(p.position.y + p.velocity.y * B.tick, 0, B.pitchWidth);
        const ps = this.result.players[p.player.id];
        ps.minutes += B.tick / B.legacyLiterals.move.value13;
        ps.distanceCovered += Math.hypot(p.velocity.x, p.velocity.y) * B.tick;
        p.stamina = clamp(p.stamina - (B.drainBase + B.drainSpeed * Math.hypot(p.velocity.x, p.velocity.y) / speed2 + (B.drainPress * (pressing ? t.pressingIntensity / N : 0) + B.pressingAlwaysCost * t.pressingIntensity / N)) * (B.legacyLiterals.move.value14 + p.player.attributes.workRate / N * B.legacyLiterals.move.value15) * B.tick * (B.legacyLiterals.move.value16 - p.player.attributes.stamina / N * B.legacyLiterals.move.value17), B.minEnergy, N);
      }
      if (owner) {
        this.state.ball.position = { ...owner.position };
        this.state.ball.velocity = { ...owner.velocity };
        this.possessionTicks[owner.side]++;
      }
    }
    decision() {
      const p = this.owner();
      if (!p) {
        this.kickoff(this.rng.chance(B.legacyLiterals.decision.value01) ? "home" : "away");
        return;
      }
      const a = p.player.attributes, team = this.active(p.side).filter((q) => q !== p), opponents = this.active(other(p.side));
      if (!team.length || !opponents.length) return;
      const pressure = this.pressure(p), rel = toAttacking(p.position, p.side, this.state.half), tactic = this.state.tactics[p.side], opponentTactic = this.state.tactics[other(p.side)];
      const target = team.reduce((best, q) => {
        const r = toAttacking(q.position, p.side, this.state.half);
        const score2 = r.x - rel.x - dist(q.position, p.position) * B.legacyLiterals.decision.value02 - this.pressure(q) * B.legacyLiterals.decision.value03;
        return score2 > best.score ? { p: q, score: score2 } : best;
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
      if (choice === "shot") {
        const attackers = this.active(p.side).filter((q) => SLOT[q.slot].x >= B.forwardPaceThreshold);
        const attackPace = attackers.reduce((sum, q) => sum + q.player.attributes.pace, 0) / Math.max(1, attackers.length);
        const defenderPace = opponents.reduce((sum, q) => sum + q.player.attributes.pace, 0) / opponents.length;
        const matchupFactor = clamp(1 + B.paceLineFactor * (attackPace - defenderPace) / N * opponentTactic.defensiveLine / N + B.widthMismatchFactor * (tactic.width / N * (N - opponentTactic.width) / N - B.widthNeutral), 0, 2);
        const mentalityFactor = tactic.mentality === "attacking" || tactic.mentality === "very-attacking" ? B.mentalityAttackShotFactor : tactic.mentality === "defensive" || tactic.mentality === "very-defensive" ? B.mentalityDefendShotFactor : 1;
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
          this.state.ball.ownerId = defender.player.id;
          this.result.stats[defender.side].tackles++;
          this.result.players[defender.player.id].tackles++;
        }
        return;
      }
      if (choice === "clear") {
        this.lastPass = null;
        const defender = opponents[this.rng.int(opponents.length)];
        this.event("clearance", p.side, p, "recovered", false, void 0, defender);
        this.state.ball.ownerId = defender.player.id;
        return;
      }
      const distance = dist(p.position, target.position), s = this.result.stats[p.side], ps = this.result.players[p.player.id];
      s.passes++;
      ps.passes++;
      if (choice === "through-ball" && this.rng.chance(B.offsidePerDecision) && toAttacking(target.position, p.side, this.state.half).x > B.legacyLiterals.decision.value25) {
        this.event("offside", p.side, target, "free-kick");
        this.state.ball.ownerId = opponents[this.rng.int(opponents.length)].player.id;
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
        this.state.ball.ownerId = target.player.id;
        this.lastPass = { side: p.side, passer: p.player.id, receiver: target.player.id, kind: choice };
      } else {
        this.state.ball.ownerId = interceptor.player.id;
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
      const goal = this.rng.chance(goalProbability);
      if (goal) {
        stat.goals++;
        stat.shotsOnTarget++;
        ps.shotsOnTarget++;
        ps.goals++;
        if (this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id) this.result.players[this.lastPass.passer].assists++;
        this.lastPass = null;
        this.state[p.side === "home" ? "homeScore" : "awayScore"]++;
        this.result[p.side === "home" ? "homeScore" : "awayScore"]++;
        this.lastGoal = this.state.time;
        this.lastScorer = p.side;
        this.additional += B.goalDelay;
        this.state.phase = "goal";
        this.event("goal", p.side, p, "goal", true, { xG: xg, goalProbability, distance, shotType });
        this.kickoff(other(p.side));
        return;
      }
      const saveChance = B.keeperSaveBase + B.keeperSaveSkill * ((keeper?.player.attributes.gkReflexes ?? B.legacyLiterals.shot.value02) + (keeper?.player.attributes.gkPositioning ?? B.legacyLiterals.shot.value03) + (keeper?.player.attributes.handling ?? B.legacyLiterals.shot.value04)) / (B.legacyLiterals.shot.value05 * N);
      let outcome;
      if (this.rng.chance(B.blockChance)) outcome = "blocked";
      else if (this.rng.chance(saveChance)) {
        outcome = "saved";
        stat.shotsOnTarget++;
        ps.shotsOnTarget++;
      } else outcome = "off-target";
      this.event("shot", p.side, p, outcome, true, { xG: xg, goalProbability, distance, shotType });
      if (outcome === "saved") {
        if (keeper) this.result.players[keeper.player.id].saves++;
        this.event("save", other(p.side), keeper, "saved", true);
      }
      this.lastPass = null;
      if (outcome === "saved" && this.rng.chance(B.reboundChance)) {
        this.event("rebound", p.side, p);
        this.state.ball.ownerId = p.player.id;
      } else {
        const defenders = this.active(other(p.side));
        this.state.ball.ownerId = (keeper ?? defenders[0])?.player.id ?? null;
        this.event(outcome === "off-target" ? "goal-kick" : "possession-change", other(p.side), keeper);
      }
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
      if (this.state.time >= this.nextDecision) {
        this.state.phase = "open-play";
        this.decision();
        this.nextDecision = this.state.time + B.decisionInterval;
      }
      if (this.input.ai && this.state.time - this.lastAi >= B.aiInterval) {
        this.lastAi = this.state.time;
        this.ai();
      }
      this.snapshot();
      if (this.state.time >= this.halfEnd + Math.min(this.additional, B.maxStoppage)) {
        if (this.state.half === 1) {
          this.event("half-time", void 0, void 0, void 0, true);
          this.state.phase = "half-time";
          this.state.half = 2;
          this.halfEnd = this.state.time + B.halfSeconds;
          this.additional = 0;
          for (const p of this.state.players) {
            p.stamina = clamp(p.stamina + B.halfTimeRecovery * (p.player.attributes.stamina + p.player.hidden.professionalism) / (2 * N), 0, N);
            p.position = fromAttacking(SLOT[p.slot], p.side, 2);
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
      const replacement = { ...out, player: incoming, stamina: incoming.condition, morale: incoming.morale, role: incoming.role, yellows: 0, red: false, injured: false, active: true, velocity: { x: 0, y: 0 } };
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
      this.event("substitution", side2, out, "replaced", true, { incomingId: inId });
    }
    changeRole(playerId, role) {
      const p = this.state.players.find((x) => x.player.id === playerId && x.active);
      if (!p) throw new Error("Player not active");
      p.role = role;
    }
    teamTalk(side2, type) {
      this.requireSide(side2);
      const effect = type === "demand" ? -B.talkEffect : B.talkEffect;
      for (const p of this.active(side2)) p.morale = clamp(p.morale + effect, 0, N);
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
      return structuredClone({ state: e.state, stats: e.liveStats(), players: e.result.players, events, result: e.state.phase === "full-time" ? e.finish() : void 0 });
    }
    async execute(command, progress) {
      const { type, fields: f } = command;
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
          const url = kind === "file" ? new URL("worker.js", document.baseURI).href : blobUrl = URL.createObjectURL(new Blob([`"use strict";
(() => {
  // src/config/balance.ts
  var BALANCE = {
    version: 1,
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
        CB: { x: 24, y: 27 },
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
      // Player rating: event contribution scaled by actual minutes, clamped to 1\u201310.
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
      mentalityAttackShift: 5,
      mentalityDefendShift: -5,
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
      shotBase: 0.19,
      shotAttemptGate: 0.051,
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
     * Weekly growth = base \xD7 coach/100 \xD7 facilities/100 \xD7 professionalism/100,
     * capped by potential; age and fatigue modifiers remain to be calibrated.
     * Weekly injury probability = base \xD7 proneness/50 \xD7 workload/50 \xD7 (1 - medical/200).
     * Scout confidence = knowledge \xD7 judging/100; report uncertainty narrows as confidence rises.
     */
    future: { weeklyGrowthBase: 0.3, weeklyInjuryProbability: 0.015, medicalRiskDivisor: 200, scoutScale: 100, boardSackingThreshold: 20, weeksPerSeverityPoint: 0.12 }
  };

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
  function finalize(result) {
    for (const side of ["home", "away"]) {
      const s = result.stats[side];
      s.passAccuracy = s.passes ? 100 * s.passesCompleted / s.passes : 0;
    }
    const b = BALANCE.match;
    for (const p of Object.values(result.players)) {
      if (!p.minutes) continue;
      const impact = p.goals * b.ratingGoal + p.assists * b.ratingAssist + p.keyPasses * b.ratingKeyPass + p.tackles * b.ratingTackle + p.interceptions * b.ratingInterception + p.dribblesCompleted * b.ratingDribble + p.saves * b.ratingSave + p.passesCompleted * b.ratingPassComplete + (p.passes - p.passesCompleted) * b.ratingPassFailed + p.fouls * b.ratingFoul + p.yellowCards * b.ratingYellow + p.redCards * b.ratingRed + p.shotsOnTarget * b.ratingShotOnTarget;
      p.rating = clamp(b.ratingBase + impact * b.ratingFullMinutes / Math.max(p.minutes, b.ratingFullMinutes), b.ratingMin, b.ratingMax);
    }
    return result;
  }
  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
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
      this.result = { mode: "full", homeId: input.home.club.id, awayId: input.away.club.id, homeScore: 0, awayScore: 0, events: [], stats: { home: blankTeam(), away: blankTeam() }, players: {}, durationSeconds: 0 };
      for (const p of [...input.home.starters, ...input.away.starters, ...input.home.bench, ...input.away.bench]) this.result.players[p.id] = blankPlayer(p.id);
      if (input.recordSnapshots) {
        this.snapshotBuffer = new Float32Array(B.snapshotStride * B.snapshotInitialFrames);
        this.result.snapshots = { interval: B.tick, stride: B.snapshotStride, frameCount: 0, frames: this.snapshotBuffer.subarray(0, 0), identityHeaders: [{ startFrame: 0, playerIds: players.map((p) => p.player.id) }] };
      }
      this.kickoff("home");
    }
    active(side) {
      return this.state.players.filter((p) => p.side === side && p.active && !p.red && !p.injured);
    }
    event(type, side, p, outcome, key = false, data, target) {
      const e = { id: \`event-\${this.result.events.length + 1}\`, matchTime: this.state.time, type, key };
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
      const team = this.active(side);
      const p = team.find((x) => x.slot === "ST") ?? team[0];
      if (p) {
        p.position = { x: B.pitchLength / 2, y: B.pitchWidth / 2 };
        this.state.ball.ownerId = p.player.id;
        this.state.ball.position = { ...p.position };
      }
      this.state.phase = "kick-off";
      this.event("kickoff", side, p);
      this.nextDecision = this.state.time + B.decisionInterval;
    }
    owner() {
      return this.state.players.find((p) => p.player.id === this.state.ball.ownerId && p.active && !p.red && !p.injured);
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
      const owner = this.owner(), ball = this.state.ball.position;
      for (const p of this.state.players) {
        if (!p.active || p.red || p.injured) continue;
        const t = this.state.tactics[p.side], relBall = toAttacking(ball, p.side, this.state.half), base = SLOT[p.slot];
        const mentalityShift = t.mentality === "attacking" || t.mentality === "very-attacking" ? B.mentalityAttackShift : t.mentality === "defensive" || t.mentality === "very-defensive" ? B.mentalityDefendShift : 0;
        let x = base.x + mentalityShift + (relBall.x - B.pitchLength / 2) * B.ballShift + (t.defensiveLine - B.legacyLiterals.move.value01) / N * B.tacticalShift;
        let y = B.pitchWidth / 2 + (base.y - B.pitchWidth / 2) * (1 + (t.width - B.legacyLiterals.move.value02) / N * B.widthScale) + (relBall.y - B.pitchWidth / 2) * B.ballShift;
        if (owner?.side === p.side) {
          x += p.duty === "attack" ? B.legacyLiterals.move.value03 : p.duty === "defend" ? -B.legacyLiterals.move.value04 : 0;
          if (p.role === "WB") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value05 : B.legacyLiterals.move.value06;
          if (p.role === "B2B") x += B.legacyLiterals.move.value07;
          if (p.role === "DLP") x -= B.legacyLiterals.move.value08;
          if (p.role === "WG" || p.role === "IF") y += base.y < B.pitchWidth / 2 ? -B.legacyLiterals.move.value09 : B.legacyLiterals.move.value10;
        }
        let target = fromAttacking({ x: clamp(x, 1, B.pitchLength - 1), y: clamp(y, 1, B.pitchWidth - 1) }, p.side, this.state.half);
        const pressing = !!owner && owner.side !== p.side && dist(p.position, owner.position) < B.pressDistance * (t.pressingIntensity / N) * (p.player.attributes.workRate / N) * (p.stamina / N);
        if (pressing) target = owner.position;
        if (owner === p) {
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
        const ps = this.result.players[p.player.id];
        ps.minutes += B.tick / B.legacyLiterals.move.value13;
        ps.distanceCovered += Math.hypot(p.velocity.x, p.velocity.y) * B.tick;
        p.stamina = clamp(p.stamina - (B.drainBase + B.drainSpeed * Math.hypot(p.velocity.x, p.velocity.y) / speed + (B.drainPress * (pressing ? t.pressingIntensity / N : 0) + B.pressingAlwaysCost * t.pressingIntensity / N)) * (B.legacyLiterals.move.value14 + p.player.attributes.workRate / N * B.legacyLiterals.move.value15) * B.tick * (B.legacyLiterals.move.value16 - p.player.attributes.stamina / N * B.legacyLiterals.move.value17), B.minEnergy, N);
      }
      if (owner) {
        this.state.ball.position = { ...owner.position };
        this.state.ball.velocity = { ...owner.velocity };
        this.possessionTicks[owner.side]++;
      }
    }
    decision() {
      const p = this.owner();
      if (!p) {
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
      if (choice === "shot") {
        const attackers = this.active(p.side).filter((q) => SLOT[q.slot].x >= B.forwardPaceThreshold);
        const attackPace = attackers.reduce((sum, q) => sum + q.player.attributes.pace, 0) / Math.max(1, attackers.length);
        const defenderPace = opponents.reduce((sum, q) => sum + q.player.attributes.pace, 0) / opponents.length;
        const matchupFactor = clamp(1 + B.paceLineFactor * (attackPace - defenderPace) / N * opponentTactic.defensiveLine / N + B.widthMismatchFactor * (tactic.width / N * (N - opponentTactic.width) / N - B.widthNeutral), 0, 2);
        const mentalityFactor = tactic.mentality === "attacking" || tactic.mentality === "very-attacking" ? B.mentalityAttackShotFactor : tactic.mentality === "defensive" || tactic.mentality === "very-defensive" ? B.mentalityDefendShotFactor : 1;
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
          this.state.ball.ownerId = defender.player.id;
          this.result.stats[defender.side].tackles++;
          this.result.players[defender.player.id].tackles++;
        }
        return;
      }
      if (choice === "clear") {
        this.lastPass = null;
        const defender = opponents[this.rng.int(opponents.length)];
        this.event("clearance", p.side, p, "recovered", false, void 0, defender);
        this.state.ball.ownerId = defender.player.id;
        return;
      }
      const distance = dist(p.position, target.position), s = this.result.stats[p.side], ps = this.result.players[p.player.id];
      s.passes++;
      ps.passes++;
      if (choice === "through-ball" && this.rng.chance(B.offsidePerDecision) && toAttacking(target.position, p.side, this.state.half).x > B.legacyLiterals.decision.value25) {
        this.event("offside", p.side, target, "free-kick");
        this.state.ball.ownerId = opponents[this.rng.int(opponents.length)].player.id;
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
        this.state.ball.ownerId = target.player.id;
        this.lastPass = { side: p.side, passer: p.player.id, receiver: target.player.id, kind: choice };
      } else {
        this.state.ball.ownerId = interceptor.player.id;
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
      const goal = this.rng.chance(goalProbability);
      if (goal) {
        stat.goals++;
        stat.shotsOnTarget++;
        ps.shotsOnTarget++;
        ps.goals++;
        if (this.lastPass?.side === p.side && this.lastPass.receiver === p.player.id) this.result.players[this.lastPass.passer].assists++;
        this.lastPass = null;
        this.state[p.side === "home" ? "homeScore" : "awayScore"]++;
        this.result[p.side === "home" ? "homeScore" : "awayScore"]++;
        this.lastGoal = this.state.time;
        this.lastScorer = p.side;
        this.additional += B.goalDelay;
        this.state.phase = "goal";
        this.event("goal", p.side, p, "goal", true, { xG: xg, goalProbability, distance, shotType });
        this.kickoff(other(p.side));
        return;
      }
      const saveChance = B.keeperSaveBase + B.keeperSaveSkill * ((keeper?.player.attributes.gkReflexes ?? B.legacyLiterals.shot.value02) + (keeper?.player.attributes.gkPositioning ?? B.legacyLiterals.shot.value03) + (keeper?.player.attributes.handling ?? B.legacyLiterals.shot.value04)) / (B.legacyLiterals.shot.value05 * N);
      let outcome;
      if (this.rng.chance(B.blockChance)) outcome = "blocked";
      else if (this.rng.chance(saveChance)) {
        outcome = "saved";
        stat.shotsOnTarget++;
        ps.shotsOnTarget++;
      } else outcome = "off-target";
      this.event("shot", p.side, p, outcome, true, { xG: xg, goalProbability, distance, shotType });
      if (outcome === "saved") {
        if (keeper) this.result.players[keeper.player.id].saves++;
        this.event("save", other(p.side), keeper, "saved", true);
      }
      this.lastPass = null;
      if (outcome === "saved" && this.rng.chance(B.reboundChance)) {
        this.event("rebound", p.side, p);
        this.state.ball.ownerId = p.player.id;
      } else {
        const defenders = this.active(other(p.side));
        this.state.ball.ownerId = (keeper ?? defenders[0])?.player.id ?? null;
        this.event(outcome === "off-target" ? "goal-kick" : "possession-change", other(p.side), keeper);
      }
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
      if (this.state.time >= this.nextDecision) {
        this.state.phase = "open-play";
        this.decision();
        this.nextDecision = this.state.time + B.decisionInterval;
      }
      if (this.input.ai && this.state.time - this.lastAi >= B.aiInterval) {
        this.lastAi = this.state.time;
        this.ai();
      }
      this.snapshot();
      if (this.state.time >= this.halfEnd + Math.min(this.additional, B.maxStoppage)) {
        if (this.state.half === 1) {
          this.event("half-time", void 0, void 0, void 0, true);
          this.state.phase = "half-time";
          this.state.half = 2;
          this.halfEnd = this.state.time + B.halfSeconds;
          this.additional = 0;
          for (const p of this.state.players) {
            p.stamina = clamp(p.stamina + B.halfTimeRecovery * (p.player.attributes.stamina + p.player.hidden.professionalism) / (2 * N), 0, N);
            p.position = fromAttacking(SLOT[p.slot], p.side, 2);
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
      const replacement = { ...out, player: incoming, stamina: incoming.condition, morale: incoming.morale, role: incoming.role, yellows: 0, red: false, injured: false, active: true, velocity: { x: 0, y: 0 } };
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
      this.event("substitution", side, out, "replaced", true, { incomingId: inId });
    }
    changeRole(playerId, role) {
      const p = this.state.players.find((x) => x.player.id === playerId && x.active);
      if (!p) throw new Error("Player not active");
      p.role = role;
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
    return { state: engine.state, stats: engine.liveStats(), players: result.players, events, result: engine.state.phase === "full-time" ? engine.finish() : void 0 };
  }
  scope.onmessage = ({ data: m }) => {
    try {
      let payload;
      if (m.type === "ping") {
        scope.postMessage({ id: m.id, ok: true, payload: "pong" });
        return;
      }
      if (m.type === "batch") {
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
`], { type: "text/javascript" }));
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
          if (type !== "batch") this.history.push(cmd);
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
        if (type !== "batch") this.history.push(cmd);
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
    if (slot.state.version !== SAVE_VERSION) throw Error("Unsupported save version");
    if (slot.state.engineVersion !== ENGINE_VERSION) throw Error("This save requires a different engine version");
    return slot.state;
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
  var playerReturnScreen = "squad";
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
  var speed = "key";
  var tab = "commentary";
  var pending;
  var h = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var number = (x) => Math.round(x);
  var btn = (label, action2, extra = "") => `<button data-action="${action2}" ${extra}>${h(label)}</button>`;
  function player(id) {
    return state.world.players[id];
  }
  function playerName(id) {
    return id && state?.world.players[id]?.name || "A player";
  }
  function clubName(id) {
    return state.world.clubs[id]?.name || id;
  }
  function score(f) {
    return f.homeScore === void 0 ? "vs" : `${f.homeScore} \u2013 ${f.awayScore}`;
  }
  function field(id) {
    return document.getElementById(id)?.value ?? "";
  }
  function nav() {
    const items = [["home", "Home"], ["squad", "Squad"], ["tactics", "Tactics"], ["fixtures", "Fixtures"], ["table", "League"], ["inbox", "Inbox"], ["staff", "Staff"], ["saves", "Saves"], ["settings", "Settings"]];
    const icons = { home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', squad: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>', tactics: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="3"/>', fixtures: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>', table: '<path d="M5 4h14v5a7 7 0 0 1-14 0zM8 21h8m-4-5v5M5 6H2v2a4 4 0 0 0 4 4m13-6h3v2a4 4 0 0 1-4 4"/>', inbox: '<path d="M4 5h16v14H4zM4 6l8 7 8-7"/>', staff: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>', saves: '<path d="M4 3h14l3 3v15H3V3zM7 3v6h10V3M7 21v-8h10v8"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/><circle cx="12" cy="12" r="8"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>' };
    const icon = (id) => `<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg></span>`;
    const mainScreen = screen === "player" ? playerReturnScreen : screen === "club" ? "table" : screen;
    const item = (id, label, mobile = false) => {
      const active = id === "more" ? ["more", "table", "inbox", "staff", "saves", "settings", "club"].includes(mainScreen) : mainScreen === id;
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
  function renderClubPreview(world) {
    const id = field("wizard-club") || world.league.clubs[0], club = world.clubs[id], node = document.getElementById("club-preview");
    if (!node || !club) return;
    const avg = club.squad.reduce((sum, p) => sum + world.players[p].currentAbility, 0) / club.squad.length;
    node.innerHTML = `<div class="club-preview"><span class="club-badge large">${h(club.shortName.slice(0, 2).toUpperCase())}</span><div><h2>${h(club.name)}</h2><p>${h(club.stadium.name)} \xB7 ${club.stadium.capacity.toLocaleString()} capacity</p><p>Reputation ${number(club.reputation)} \xB7 Squad ${number(avg)} OVR \xB7 Transfer budget ${number(club.finances.transferBudget)}k</p><p>Board expectation: compete in the league.</p></div></div>`;
  }
  function render() {
    document.body.classList.toggle("landing", !state && menuScreen === "menu");
    document.body.classList.toggle("pre-career", !state && menuScreen !== "menu");
    document.body.classList.toggle("in-career", !!state);
    document.body.dataset.screen = state ? screen : menuScreen;
    let content = "";
    if (!state) {
      const world = wizardSource === "imported" && importData ? importedWorld(importData, seed) : generateWorld(seed);
      if (menuScreen === "menu") {
        content = `<section class="landing-hero" aria-label="Dugout main menu"><div class="landing-copy"><div class="landing-kicker"><span class="kicker-line"></span> YOUR CAREER STARTS HERE <span class="kicker-dot"></span></div><h1>THE GAME<br>IS <em>YOURS.</em></h1><p>Every decision matters. Every match tells a story. Step into the dugout and make your mark.</p><div class="landing-actions"><button class="landing-button landing-primary" data-action="wizard"><span class="play-icon" aria-hidden="true">\u25B6</span><span><b>NEW CAREER</b><small>Start your story</small></span><span class="button-arrow" aria-hidden="true">\u2197</span></button><button class="landing-button landing-secondary" data-action="continue-career"><span class="continue-icon" aria-hidden="true">\u21BB</span><span><b>CONTINUE CAREER</b><small>Pick up where you left off</small></span><span class="button-arrow" aria-hidden="true">\u2192</span></button></div><div class="landing-links"><button data-action="loads">Load game</button><span>\xB7</span><button data-action="menu-import">Import database</button><span>\xB7</span><button data-action="menu-settings">Settings</button><span>\xB7</span><button data-action="menu-about">About</button></div></div><div class="landing-aside" aria-hidden="true"><div class="aside-rule"></div><span>THE TOUCHLINE AWAITS</span><strong>YOUR CLUB.<br>YOUR LEGACY.</strong><div class="aside-index">01 \u2014 \u221E</div></div><div class="landing-bottom"><span><i></i> READY FOR KICK-OFF</span><span>OFFLINE FOOTBALL MANAGEMENT</span><span>EST. 2026</span></div></section>`;
      } else if (menuScreen === "wizard") {
        if (wizardStep === 1) {
          content = `<div class="pagehead"><div><span class="eyebrow">NEW CAREER \xB7 STEP 1 OF 3</span><h1>Choose your league</h1><p>Choose a database for this career.</p></div></div><section class="card"><label>Database<select id="wizard-source"><option value="fictional" ${wizardSource === "fictional" ? "selected" : ""}>Fictional Northland league</option>${importData ? `<option value="imported" ${wizardSource === "imported" ? "selected" : ""}>${h(importData.name)} \u2014 ${h(importData.league.name)}</option>` : ""}</select></label><p>Imported databases can be added from the main menu.</p>${btn("Back", "menu-back")} ${btn("Choose club", "wizard-next", 'class="primary"')}</section>`;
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
      root.innerHTML = shell(content);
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
      content = `<div class="pagehead"><h1>More</h1></div><section class="card menu-actions">${[["table", "League"], ["inbox", "Inbox"], ["staff", "Staff"], ["saves", "Saves"], ["settings", "Settings"]].map(([id, label]) => btn(label, "nav", `data-value="${id}"`)).join("")}</section>`;
    } else if (screen === "prematch") {
      const f = userFixture(s);
      const injuries = s.lineup.starters.filter((id) => player(id).injury);
      const opponent = f.homeClubId === s.userClubId ? f.awayClubId : f.homeClubId;
      content = `<div class="pagehead"><div><span class="eyebrow">MATCH DAY \xB7 ROUND ${f.round}</span><h1>Pre-match briefing</h1><p>${h(clubName(f.homeClubId))} vs ${h(clubName(f.awayClubId))} \xB7 ${h(f.date)}</p></div></div><div class="grid"><section class="card"><h3>Lineup check</h3>${injuries.length ? `<p class="danger">${injuries.map((id) => h(player(id).name)).join(", ")} injured. The assistant will choose available replacements.</p>` : "<p>Starting XI available.</p>"}${btn("Review tactics", "nav", 'data-value="tactics"')}</section><section class="card"><h3>Opposition</h3><p>${h(clubName(opponent))} \xB7 league position ${rows.findIndex((r) => r.clubId === opponent) + 1}</p><p>Detailed opposition reports are not yet available.</p></section><section class="card"><h3>Team talk</h3><p>Talks can be given after kick-off when the match is paused.</p></section></div>`;
    } else if (screen === "season-review") {
      const top = Object.values(s.world.players).sort((a, b) => b.stats.goals - a.stats.goals)[0];
      content = `<div class="pagehead"><div><span class="eyebrow">SEASON REVIEW</span><h1>${h(clubName(rows[0].clubId))} are champions</h1><p>Your club finished ${pos} of ${rows.length} with ${rows[pos - 1].points} points.</p></div></div><section class="card"><h3>Final table</h3>${tableHTML()}</section><section class="card"><h3>Golden boot</h3><p>${h(top?.name || "No scorer")} \xB7 ${top?.stats.goals ?? 0} goals</p>${btn("Start next season", "next-season", 'class="primary"')}</section>`;
    } else if (screen === "club") {
      const team = s.world.clubs[detail];
      const r = rows.find((row) => row.clubId === team.id);
      const key = team.squad.map((id) => player(id)).sort((a, b) => b.currentAbility - a.currentAbility).slice(0, 5);
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB PROFILE</span><h1>${h(team.name)}</h1><p>${h(team.stadium.name)} \xB7 ${team.stadium.capacity.toLocaleString()} capacity</p></div></div><div class="grid"><section class="card"><h3>League</h3><p>Position ${rows.findIndex((x) => x.clubId === team.id) + 1} \xB7 ${r.points} points \xB7 Form ${h(r.form.slice(-5).join(" ") || "\u2014")}</p><p>Reputation ${number(team.reputation)}</p></section><section class="card"><h3>Key players</h3>${key.map((p) => `<div class="line">${btn(p.name, "player", `data-value="${h(p.id)}" class="link"`)}<b>${number(p.currentAbility)}</b></div>`).join("")}</section></div>`;
    } else if (screen === "squad") {
      content = `<div class="pagehead"><div><span class="eyebrow">FIRST TEAM</span><h1>Squad</h1><p>Tap a player for attributes and season statistics.</p></div></div><div class="card scroll"><table><thead><tr><th>Player</th><th>Pos</th><th>Age</th><th>OVR</th><th>Cond.</th><th>Morale</th><th>Form</th><th>Wage / week</th><th>Contract</th></tr></thead><tbody>${c.squad.map((id) => {
        const p = player(id);
        return `<tr><td><button class="link" data-action="player" data-value="${h(id)}">${avatar(p.id, p.name, p.age, "small", c.colors.primary)} ${h(p.name)}</button>${p.injury ? ' <span class="danger">INJ</span>' : ""}</td><td>${p.primaryPosition}</td><td>${number(p.age)}</td><td><b>${number(p.currentAbility)}</b></td><td class="${p.condition >= 80 ? "rating-good" : p.condition >= 65 ? "rating-mid" : "rating-low"}">${number(p.condition)}%</td><td>${number(p.morale)}</td><td>${p.form.toFixed(1)}</td><td>${p.contract.wage.toFixed(1)}k</td><td>${h(p.contract.endDate)}</td></tr>`;
      }).join("")}</tbody></table></div>`;
    } else if (screen === "player") {
      const p = player(detail);
      content = `${btn("\u2190 Back", "player-back")}<div class="pagehead"><div><span class="eyebrow">${p.primaryPosition} \xB7 ${number(p.age)} YEARS OLD</span><h1>${avatar(p.id, p.name, p.age, "large", c.colors.primary)} ${h(p.name)}</h1><p>Overall ${number(p.currentAbility)} \xB7 Potential ${number(p.potentialAbility)} \xB7 ${h(p.nationality)}</p></div></div><div class="grid">${Object.entries(ATTRIBUTE_GROUPS).map(([group, keys]) => `<section class="card"><h3>${h(group)}</h3><div class="attributes">${keys.map((k) => `<span>${h(k.replace(/([A-Z])/g, " $1"))}</span><b class="${p.attributes[k] >= 75 ? "rating-good" : p.attributes[k] >= 50 ? "rating-mid" : "rating-low"}">${number(p.attributes[k])}</b>`).join("")}</div></section>`).join("")}<section class="card"><h3>Season</h3><p>Apps ${p.stats.appearances} \xB7 Goals ${p.stats.goals} \xB7 Assists ${p.stats.assists}</p><p>Average rating ${p.stats.averageRating.toFixed(2)} \xB7 Minutes ${p.stats.minutes}</p><p>Condition ${number(p.condition)}% \xB7 Morale ${number(p.morale)}</p></section></div>`;
    } else if (screen === "staff") {
      content = `<div class="pagehead"><div><span class="eyebrow">CLUB PERSONNEL</span><h1>Staff</h1><p>Current club staff and their specialties.</p></div></div><section class="card">${c.staff.map((id) => {
        const m = s.world.staff[id];
        return `<div class="line">${avatar(m.id, m.name, m.age, "small", c.colors.primary, true)} <span><b>${h(m.name)}</b><small>${h(m.role.replace(/-/g, " "))} \xB7 ${h(m.specialty)}</small></span></div>`;
      }).join("")}</section>`;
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
      content = `<div class="pagehead"><div><span class="eyebrow">FULL TIME \xB7 ROUND ${f.round}</span><h1>${h(clubName(f.homeClubId))} ${r.homeScore} \u2013 ${r.awayScore} ${h(clubName(f.awayClubId))}</h1><p>${scorers.length ? h(scorers.join(" \xB7 ")) : "No goals scored"}</p></div>${btn("Return to dashboard", "post-home", 'class="primary"')}</div><div class="grid"><section class="card"><h3>Man of the match</h3><p>${h(playerName(ratings[0]?.playerId))} \xB7 ${ratings[0]?.rating.toFixed(1) ?? "\u2014"}</p><h3>Match stats</h3><p>Shots ${r.stats.home.shots}\u2013${r.stats.away.shots} \xB7 Possession ${number(r.stats.home.possession)}%\u2013${number(r.stats.away.possession)}%</p><h3>Press conference</h3><p>Press conferences are not yet available.</p><h3>Manager notes</h3><p>Review your lineup, fitness and tactics before the next round.</p></section><section class="card"><h3>Player ratings</h3>${ratings.map((p) => `<div class="line">${h(playerName(p.playerId))} <b>${p.rating.toFixed(1)}</b></div>`).join("")}</section></div>`;
    }
    root.innerHTML = shell(content);
    if (screen === "saves") void renderSaves();
  }
  function commentary(e) {
    const p = playerName(e.playerId), team = e.teamId ? clubName(e.teamId) : "The teams", m = Math.floor(e.matchTime / 60);
    const variants = { goal: [`GOAL! ${p} scores for ${team}!`, `${team} celebrate \u2014 ${p} finds the net!`], shot: [`${p} shoots: ${e.outcome?.replace(/-/g, " ")}.`, `${p} tries their luck \u2014 ${e.outcome?.replace(/-/g, " ")}.`], save: [`${p} makes the save.`, `A stop by ${p}!`], foul: [`A foul by ${p}.`], "yellow-card": [`${p} is booked.`], "red-card": [`${p} is sent off!`], injury: [`${p} is injured.`], substitution: [`${p} comes off; ${playerName(String(e.data?.incomingId))} comes on.`], "half-time": ["Half-time. The teams head in."], "full-time": ["Full-time. The match is over."], kickoff: [`${team} kick off.`], penalty: [`Penalty awarded to ${team}!`], corner: [`Corner to ${team}.`], offside: [`${p} is caught offside.`] };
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
  function matchHTML() {
    if (!match) return '<section class="card">Preparing match\u2026</section>';
    const v = match, r = v.state, f = state.world.season.fixtures.find((x) => x.id === fixtureId), home = clubName(f.homeClubId), away = clubName(f.awayClubId), ended = r.phase === "full-time";
    const userPlayers = r.players.filter((p) => p.side === side && p.active && !p.red), used = new Set(r.players.map((p) => p.player.id));
    const substitutes = state.lineup.bench.filter((id) => !used.has(id) && !player(id).injury);
    const lineups = r.players.map((p) => `<div class="line">${avatar(p.player.id, p.player.name, p.player.age, "small")} ${h(playerName(p.player.id))}<small>${p.side} \xB7 ${p.slot}${p.red ? " \xB7 RED" : ""}${p.injured ? " \xB7 INJ" : ""}</small><b>${v.players[p.player.id]?.rating.toFixed(1) ?? "\u2014"}</b></div>`).join("");
    const lines = matchEvents.map((e) => ({ e, text: commentary(e) })).filter((x) => x.text).reverse().slice(0, 120);
    return `<div class="scoreboard"><div><span class="club-badge">${h(home.slice(0, 2).toUpperCase())}</span><small>${h(home)}</small><strong>${r.homeScore}</strong></div><div class="clock"><span>${ended ? "FULL TIME" : `${Math.floor(r.time / 60)}\u2032 ${String(Math.floor(r.time % 60)).padStart(2, "0")}\u2033`}</span><small>${h(r.phase.replace(/-/g, " "))}</small></div><div><span class="club-badge">${h(away.slice(0, 2).toUpperCase())}</span><small>${h(away)}</small><strong>${r.awayScore}</strong></div></div><div class="momentum" title="Possession share, not a simulated momentum statistic"><span style="width:${v.stats.home.possession}%"></span></div><small>Possession share</small><div class="match-controls">${btn(playing ? "Pause" : "Play", playing ? "pause" : "play", `class="primary" ${ended || busy ? "disabled" : ""}`)}<label>Speed<select id="speed"><option value="1" ${speed === "1" ? "selected" : ""}>1\xD7</option><option value="4" ${speed === "4" ? "selected" : ""}>4\xD7</option><option value="key" ${speed === "key" ? "selected" : ""}>Key moments</option><option value="skip">Skip to end</option></select></label>${btn("Next key event", "step", ended || busy ? "disabled" : "")}${btn("Skip to end", "skip", ended || busy ? "disabled" : "")}${busy ? '<span class="muted">Simulating\u2026</span><progress aria-label="Simulating match"></progress>' : ""}${ended && pending && !busy ? btn("Retry round processing", "retry-round") : ""}</div><div class="tabs">${[["commentary", "Commentary"], ["stats", "Live stats"], ["lineups", "Lineups & ratings"], ["manage", "Manage team"]].map(([id, label]) => `<button data-action="tab" data-value="${id}" class="${tab === id ? "active" : ""}">${label}</button>`).join("")}</div><section class="card">${tab === "commentary" ? `<h3>Match feed</h3>${lines.length ? lines.map((l) => `<div class="comment ${l.e.type === "goal" ? "goal-comment" : l.e.key ? "key-comment" : ""}">${l.e.key ? '<span aria-label="Key event">\u25C6</span> ' : ""}${l.e.playerId && state.world.players[l.e.playerId] ? avatar(l.e.playerId, playerName(l.e.playerId), player(l.e.playerId).age, "small") : ""} ${h(l.text)}</div>`).join("") : "Kick-off is approaching."}` : tab === "stats" ? `<h3>Live statistics</h3>${["possession", "shots", "shotsOnTarget", "xG", "passes", "passAccuracy", "fouls", "yellowCards", "corners"].map((k) => `<div class="stat"><b>${v.stats.home[k].toFixed(k === "xG" ? 2 : k === "possession" || k === "passAccuracy" ? 1 : 0)}</b><span>${h(k.replace(/([A-Z])/g, " $1"))}</span><b>${v.stats.away[k].toFixed(k === "xG" ? 2 : k === "possession" || k === "passAccuracy" ? 1 : 0)}</b></div>`).join("")}` : tab === "lineups" ? `<h3>Team shape</h3>${pitch(state, "", userPlayers.map((p) => p.player.id), r.tactics[side])}<h3>Players & ratings</h3>${lineups}` : `<h3>Manager instructions</h3>${pitch(state, "", userPlayers.map((p) => p.player.id), r.tactics[side])}<p>Pause before making changes. Substitutions remaining: ${r.subsRemaining[side]}.</p>${playing ? "<p>Pause the match to make changes.</p>" : `<div class="controls"><label>Outgoing<select id="match-out">${userPlayers.map((p) => `<option value="${p.player.id}">${h(p.player.name)}</option>`).join("")}</select></label><label>Incoming<select id="match-in">${substitutes.map((id) => `<option value="${id}">${h(playerName(id))}</option>`).join("")}</select></label>${btn("Make substitution", "match-sub", ended || busy || !substitutes.length ? "disabled" : "")}</div><hr><div class="controls"><label>Mentality<select id="match-mentality">${["defensive", "cautious", "balanced", "positive", "attacking"].map((x) => `<option ${r.tactics[side].mentality === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Pressing<input type="number" id="match-press" min="1" max="100" value="${r.tactics[side].pressingIntensity}"></label>${["defensiveLine", "width", "tempo"].map((k) => `<label>${h(k.replace(/([A-Z])/g, " $1"))}<input type="number" id="match-${k}" min="1" max="100" value="${r.tactics[side][k]}"></label>`).join("")}${btn("Apply match tactics", "match-tactics", ended || busy ? "disabled" : "")}</div><hr><div class="controls"><label>Player<select id="match-role-player">${userPlayers.map((p) => `<option value="${p.player.id}">${h(p.player.name)}</option>`).join("")}</select></label><label>Role<select id="match-role">${["GK", "FB", "CB", "BPD", "WB", "DM", "B2B", "DLP", "AM", "AP", "WM", "WG", "IF", "TM", "CF"].map((x) => `<option>${x}</option>`).join("")}</select></label>${btn("Change role", "match-role", ended || busy ? "disabled" : "")}</div><hr><div class="controls"><label>Team talk<select id="talk"><option value="encourage">Encourage</option><option value="calm">Calm</option><option value="demand">Demand more</option></select></label>${btn("Give team talk", "talk", ended || busy ? "disabled" : "")}</div>`}`}</section>`;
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
    busy = true;
    render();
    try {
      const next = kind === "next" ? await worker.next() : kind === "finish" ? await worker.finish() : await worker.run(match.state.time + Number(speed));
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
    }, 1e3);
  }
  async function completeRound() {
    if (!state || !pending || !worker) return;
    notice = "Simulating the other league fixtures\u2026";
    render();
    const round = nextRound(state);
    const others = round.filter((f) => f.id !== fixtureId);
    const inputs = others.map((f) => ({ fixtureId: f.id, input: matchInput(state, f) }));
    const outcomes = await worker.batch(inputs, (done, total) => {
      notice = `Simulating other fixtures: ${done} / ${total}`;
      render();
    });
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
    } else if (t.id === "wizard-club") {
      wizardClub = t.value;
      renderClubPreview(wizardSource === "imported" && importData ? importedWorld(importData, seed) : generateWorld(seed));
    } else if (t.id === "main-thread-toggle") {
      setMainThreadPreferred(t.checked);
      resetWorkerStrategy();
      fallbackActive = false;
      notice = "Engine preference saved for the next match.";
      render();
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
          const w = wizardSource === "imported" && importData ? importedWorld(importData, seed) : generateWorld(seed);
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
        wizardSource = "fictional";
        importReport = "Fictional generator selected. Existing careers are unchanged.";
        render();
      } else if (action2 === "import-file") {
        const file = document.getElementById("database-file").files?.[0];
        if (!file) throw Error("Choose a JSON file first.");
        if (file.size > 5e6) throw Error("Database must be smaller than 5 MB.");
        let parsed;
        try {
          parsed = JSON.parse(await file.text());
        } catch (e) {
          importReport = `Invalid JSON: ${String(e)}`;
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
        wizardSource = "imported";
        importReport = `Imported ${importData.name}. Select it when starting a new career.`;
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
        state = newCareer(seed, wizardClub || "club-1", wizardManager, world);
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
        detail = value;
        screen = "player";
        render();
      } else if (action2 === "player-back") {
        screen = playerReturnScreen === "club" ? "table" : playerReturnScreen;
        render();
      } else if (action2 === "club") {
        detail = value;
        screen = "club";
        render();
      } else if (action2 === "tactics-tab") {
        tacticsTab = value;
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
        const t = structuredClone(match.state.tactics[side]);
        t.mentality = field("match-mentality");
        t.pressingIntensity = Math.max(1, Math.min(100, Number(field("match-press")) || 50));
        for (const k of ["defensiveLine", "width", "tempo"]) t[k] = Math.max(1, Math.min(100, Number(field("match-" + k)) || 50));
        match = await worker.tactics(side, t);
        state.world.clubs[state.userClubId].tactics = t;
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
    if (data && !validateDatabase(data).length) {
      importData = data;
      wizardSource = "imported";
    }
  }).catch(() => {
  });
})();
