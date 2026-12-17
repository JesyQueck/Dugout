/**
 * ============================================================================
 * types.ts — EVERY typed data model in the game (TASK 2).
 * ============================================================================
 *
 * This file is the contract between the four layers:
 *   data  →  simulation  →  game loop  →  UI
 *
 * Conventions used throughout:
 *   - IDs are plain strings ("player-0001", "club-03", ...).
 *   - Dates are ISO strings ("2026-08-15"). No Date objects in save data.
 *   - Attributes are decimals 1–100 (see config/balance.ts). Display rounds.
 *   - Hidden traits are also 1–100 so every number in the game shares one scale.
 *   - Money is in thousands of the local currency unit (e.g. 500 = 500k).
 *   - Nothing in this file imports the DOM, the worker, or IndexedDB.
 *     The simulation layer must stay UI-free and headless-testable.
 * ============================================================================
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1. ATTRIBUTES
// ─────────────────────────────────────────────────────────────────────────────

/** Every attribute a player can have. 41 in total, in 4 groups. */
export type AttributeId =
  // Technical (18)
  | 'finishing' | 'dribbling' | 'passing' | 'firstTouch' | 'technique'
  | 'crossing' | 'longShots' | 'tackling' | 'marking' | 'heading'
  | 'positioning' | 'vision' | 'creativity' | 'flair' | 'offTheBall'
  | 'corners' | 'freeKicks' | 'penaltyTaking'
  // Mental (10)
  | 'decisions' | 'composure' | 'concentration' | 'anticipation'
  | 'bravery' | 'determination' | 'leadership' | 'teamwork'
  | 'workRate' | 'aggression'
  // Physical (6)
  | 'pace' | 'stamina' | 'strength' | 'jumpingReach' | 'balance' | 'agility'
  // Goalkeeping (7)
  | 'gkReflexes' | 'handling' | 'aerialAbility' | 'commandOfArea'
  | 'communication' | 'oneOnOnes' | 'gkPositioning';

export type AttributeGroup = 'technical' | 'mental' | 'physical' | 'goalkeeping';

/** A full attribute set. Decimals 1–100; display as whole numbers. */
export type Attributes = Record<AttributeId, number>;

/** Which attributes belong to which group (used for training focus + UI). */
export const ATTRIBUTE_GROUPS: Record<AttributeGroup, AttributeId[]> = {
  technical: [
    'finishing', 'dribbling', 'passing', 'firstTouch', 'technique', 'crossing',
    'longShots', 'tackling', 'marking', 'heading', 'positioning', 'vision',
    'creativity', 'flair', 'offTheBall', 'corners', 'freeKicks', 'penaltyTaking',
  ],
  mental: [
    'decisions', 'composure', 'concentration', 'anticipation', 'bravery',
    'determination', 'leadership', 'teamwork', 'workRate', 'aggression',
  ],
  physical: ['pace', 'stamina', 'strength', 'jumpingReach', 'balance', 'agility'],
  goalkeeping: [
    'gkReflexes', 'handling', 'aerialAbility', 'commandOfArea',
    'communication', 'oneOnOnes', 'gkPositioning',
  ],
};

export const ALL_ATTRIBUTES: AttributeId[] = [
  ...ATTRIBUTE_GROUPS.technical,
  ...ATTRIBUTE_GROUPS.mental,
  ...ATTRIBUTE_GROUPS.physical,
  ...ATTRIBUTE_GROUPS.goalkeeping,
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. POSITIONS & ROLES
// ─────────────────────────────────────────────────────────────────────────────

export type PositionId =
  | 'GK'
  | 'LB' | 'CB' | 'RB' | 'LWB' | 'RWB'
  | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM'
  | 'LW' | 'RW' | 'ST';

export type PositionLine = 'GK' | 'DEF' | 'MID' | 'FWD';

export const POSITION_LINE: Record<PositionId, PositionLine> = {
  GK: 'GK',
  LB: 'DEF', CB: 'DEF', RB: 'DEF', LWB: 'DEF', RWB: 'DEF',
  CDM: 'MID', CM: 'MID', CAM: 'MID', LM: 'MID', RM: 'MID',
  LW: 'FWD', RW: 'FWD', ST: 'FWD',
};

export const ALL_POSITIONS: PositionId[] = [
  'GK', 'LB', 'CB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST',
];

/** Tactical roles (a player can be retrained into a different role). */
export type RoleId =
  | 'GK'          // Goalkeeper
  | 'FB'          // Full-Back
  | 'CB'          // Centre-Back
  | 'BPD'         // Ball-Playing Defender
  | 'WB'          // Wing-Back
  | 'DM'          // Defensive Midfielder
  | 'B2B'         // Box-to-Box Midfielder
  | 'DLP'         // Deep-Lying Playmaker
  | 'AM'          // Attacking Midfielder
  | 'AP'          // Advanced Playmaker
  | 'WM'          // Wide Midfielder
  | 'WG'          // Winger
  | 'IF'          // Inside Forward
  | 'TM'          // Target Man
  | 'CF';         // Centre Forward

export type Duty = 'attack' | 'support' | 'defend';

/** How well a player knows a position, 0–100. 100 = natural position. */
export interface PositionFamiliarity {
  position: PositionId;
  familiarity: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. PERSONALITY
// ─────────────────────────────────────────────────────────────────────────────

export type PersonalityId =
  | 'Professional' | 'Fairly Professional' | 'Driven' | 'Laid-Back'
  | 'Moody' | 'Volatile' | 'Resilient' | 'Light-Hearted' | 'Spirited'
  | 'Ambitious' | 'Low Ambition' | 'Loyal' | 'Temperamental'
  | 'Model Citizen' | 'Real Leader' | 'Leader' | 'Low Determination'
  | 'Jovial' | 'Casual' | 'Slack' | 'Unprofessional' | 'Iron-Willed'
  | 'Resolute' | 'Perfectionist' | 'Versatile' | 'Reliable'
  | 'Unpredictable' | 'Sporting' | 'Brave' | 'Winners' | 'Competitive'
  | 'Pragmatic' | 'Confident' | 'Nervous';

// ─────────────────────────────────────────────────────────────────────────────
// 4. PLAYER
// ─────────────────────────────────────────────────────────────────────────────

export type SquadStatus =
  | 'star' | 'important' | 'rotation' | 'backup'
  | 'prospect' | 'transfer-listed' | 'loan-listed';

export type InjuryType =
  | 'knock' | 'muscle-strain' | 'hamstring' | 'ligament' | 'fracture'
  | 'concussion' | 'groin' | 'calf' | 'ankle' | 'knee' | 'back' | 'other';

export interface Injury {
  type: InjuryType;
  bodyPart: string;
  /** 1–100. Drives duration via INJURY.WEEKS_PER_SEVERITY_POINT. */
  severity: number;
  /** Estimated weeks out (recomputed as physio/doctor quality changes). */
  weeksOut: number;
  date: string; // ISO date it happened
}

export interface PlayerContract {
  startDate: string;
  endDate: string;
  /** Weekly wage, in thousands. */
  wage: number;
  releaseClause?: number; // thousands
  transferStatus: 'not-for-sale' | 'transfer-listed' | 'loan-listed' | 'transfer-request';
  /** Estimated market value, thousands. Recomputed from overall + age. */
  transferValue: number;
  listedPrice?: number; // thousands, when transfer-listed
  agentName?: string;
}

/** Hidden traits, 1–100. Never shown exactly — only hinted at via reports. */
export interface HiddenTraits {
  consistency: number;        // how stable performances are week to week
  injuryProneness: number;    // injury frequency multiplier
  bigMatchTemperament: number;// performance in big games
  professionalism: number;    // training effort, growth, recovery discipline
  ambition: number;           // wants bigger clubs / more money / more games
  loyalty: number;            // resistance to leaving, patience with the manager
}

export interface SeasonStats {
  appearances: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  averageRating: number; // 0–10
}

export interface Player {
  id: string;
  name: string;
  age: number;               // years, decimal (e.g. 24.6)
  dateOfBirth: string;       // ISO
  nationality: string;
  primaryPosition: PositionId;
  positions: PositionFamiliarity[]; // includes primary at ~100
  role: RoleId;
  attributes: Attributes;    // decimals 1–100
  hidden: HiddenTraits;
  /** Derived from attributes via simulation/overall. Stored for speed. */
  currentAbility: number;
  /** Hard cap on currentAbility. Also the player's "potential overall". */
  potentialAbility: number;
  condition: number;         // 0–100 match condition (fitness for next game)
  sharpness: number;         // 0–100 match sharpness (needs minutes to build)
  morale: number;            // 0–100
  form: number;              // rolling form, -10..+10
  happiness: number;         // 0–100 (playing time, contract, promises)
  injury: Injury | null;
  contract: PlayerContract;
  personality: PersonalityId;
  squadStatus: SquadStatus;
  stats: SeasonStats;
  trainingFocus?: IndividualFocus;
  mentorId?: string;         // player id of mentor (mentoring groups)
  clubId: string | null;     // null = free agent
  isCaptain?: boolean;
  isViceCaptain?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. THE MANAGER (the user)
// ─────────────────────────────────────────────────────────────────────────────

export type CoachingBadge =
  | 'none' | 'national-c' | 'national-b' | 'national-a'
  | 'continental-c' | 'continental-b' | 'continental-a' | 'continental-pro';

export type TacticalStyle = 'possession' | 'counter' | 'direct' | 'balanced';

export interface CareerEntry {
  clubId: string;
  role: string;              // 'manager' | 'assistant' | 'coach'
  startDate: string;
  endDate?: string;
  trophies: string[];
  reasonLeft?: string;
}

/** -100..+100. Drives board confidence, media tone, job security. */
export interface RelationshipMap {
  board: number;
  players: number;
  staff: number;
  media: number;
  fans: number;
}

export interface ManagerProfile {
  id: string;
  name: string;
  dateOfBirth: string;
  nationality: string;
  reputation: number;        // 0–100
  badges: CoachingBadge[];
  preferredStyle: TacticalStyle;
  careerHistory: CareerEntry[];
  relationships: RelationshipMap;
  currentClubId: string | null; // null = unemployed (job market active)
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. STAFF & HIRING
// ─────────────────────────────────────────────────────────────────────────────

export type StaffRole =
  | 'assistant-manager'
  | 'first-team-coach'
  | 'fitness-coach'
  | 'physio'
  | 'head-of-youth'
  | 'analyst'
  | 'chief-scout'
  | 'scout'
  | 'doctor'
  | 'youth-coach'
  | 'goalkeeping-coach'
  | 'director-of-football';

export type StaffSpecialty =
  | 'attacking' | 'defending' | 'technical' | 'fitness' | 'goalkeeping'
  | 'youth' | 'analysis' | 'scouting' | 'medical' | 'general';

/** All staff ratings, 1–100. Only the relevant ones matter per role. */
export interface StaffRatings {
  coachingAbility: number;
  motivation: number;        // how much they lift the players they work with
  tacticalKnowledge: number;
  judgingAbility: number;    // how accurate their assessments are
  manManagement: number;     // dressing-room influence
  attackingKnowledge: number;
  defendingKnowledge: number;
  technicalKnowledge: number;
  fitnessKnowledge: number;
  goalkeepingKnowledge: number;
  youthKnowledge: number;
  analysisKnowledge: number;
  scoutingKnowledge: number;
  physiotherapyKnowledge: number;
  medicalKnowledge: number;
  reputation: number;        // 0–100, how attractive they are to hire
}

export interface StaffContract {
  startDate: string;
  endDate: string;
  wage: number;              // weekly, thousands
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  specialty: StaffSpecialty;
  age: number;
  nationality: string;
  ratings: StaffRatings;
  personality: PersonalityId;
  contract: StaffContract;
  experience: number;        // years in the role
  formerPlayer: boolean;
  preferredRegion?: string;  // scouts / chief scouts
  clubId: string | null;     // null = free agent (in the staff market)
  /** Which club(s) have approached them — used for poaching events. */
  approachedBy?: string[];
}

/** A role a club is advertising. */
export interface StaffVacancy {
  id: string;
  clubId: string;
  role: StaffRole;
  specialty: StaffSpecialty;
  datePosted: string;
  applicants: StaffApplication[];
}

export type StaffApplicationStatus =
  | 'applied' | 'interviewed' | 'offered' | 'rejected' | 'hired' | 'declined';

export interface StaffApplication {
  staffId: string;
  date: string;
  status: StaffApplicationStatus;
  interviewScore?: number;   // 0–100, from the interview mini-event
}

/** A contract offer on the table (negotiation state machine). */
export interface StaffOffer {
  id: string;
  staffId: string;
  clubId: string;
  wage: number;              // weekly, thousands
  contractYears: number;
  status: 'pending' | 'accepted' | 'rejected' | 'countered' | 'expired';
  dateMade: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. SCOUTING
// ─────────────────────────────────────────────────────────────────────────────

export type ScoutAssignmentType =
  | 'region' | 'league' | 'position' | 'age-range' | 'player' | 'opposition';

export interface ScoutAssignment {
  id: string;
  scoutId: string;
  type: ScoutAssignmentType;
  region?: string;
  leagueId?: string;
  position?: PositionId;
  ageRange?: [number, number];
  budget?: number;           // thousands they may recommend spending
  playerId?: string;         // type 'player': follow this specific player
  clubId?: string;           // type 'opposition': prepare for this club
  startDate: string;
  weeksSpent: number;
}

/** What a scout currently "knows" about a player. Ranges, never exact. */
export interface PlayerKnowledge {
  playerId: string;
  scoutId: string;
  /** 0–100. Grows with weeks spent; drives range width (see SCOUTING). */
  knowledgeLevel: number;
  report: ScoutReport;
  lastUpdated: string;
}

export type ScoutRecommendation =
  | 'must-sign' | 'good-signing' | 'worth-a-look' | 'not-needed' | 'avoid';

export interface ScoutReport {
  /** Attribute ranges, e.g. finishing: [70, 80]. Narrow as knowledge grows. */
  attributeRanges: Partial<Record<AttributeId, [number, number]>>;
  overallRange: [number, number];
  potentialRange: [number, number];
  strengths: string[];
  weaknesses: string[];
  recommendation: ScoutRecommendation;
  /** 0–100. How much to trust this report (knowledge × judging ability). */
  confidence: number;
  /** Personality bias note, e.g. "Tends to overrate young players." */
  biasNote?: string;
}

export interface Shortlist {
  id: string;
  name: string;
  playerIds: string[];
  createdBy: string;         // staff id or 'manager'
  createdDate: string;
}

export type TransferTargetStatus =
  | 'watching' | 'scouting' | 'negotiating' | 'agreed' | 'rejected' | 'signed';

export interface TransferTarget {
  id: string;
  playerId: string;
  priority: number;          // 1 = top target
  status: TransferTargetStatus;
  reportId?: string;         // latest PlayerKnowledge id
  notes: string;
  maxBid?: number;           // thousands
}

export interface OppositionReport {
  id: string;
  clubId: string;            // the opposition
  fixtureId: string;
  preparedBy: string;        // analyst id
  date: string;
  likelyFormation: string;
  strengths: string[];
  weaknesses: string[];
  keyPlayers: string[];      // player ids
  /** Tactical suggestions the analyst makes to the manager. */
  tacticalSuggestions: string[];
  /** 0–100. Drives how much the suggestions can be trusted. */
  quality: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. TRAINING
// ─────────────────────────────────────────────────────────────────────────────

export type TrainingCategory =
  | 'tactical' | 'technical' | 'physical' | 'goalkeeping'
  | 'set-pieces' | 'match-prep' | 'recovery';

export type TrainingIntensity = 'low' | 'medium' | 'high' | 'very-high';

export interface DayPlan {
  day: number;               // 0 = Monday … 6 = Sunday
  category: TrainingCategory | 'rest';
  intensity: TrainingIntensity;
}

export interface TrainingSchedule {
  weeklyPlan: DayPlan[];     // 7 entries
  /** Default intensity when a category doesn't specify one. */
  intensity: TrainingIntensity;
}

export type IndividualFocusType = 'attribute' | 'position' | 'role';

export interface IndividualFocus {
  playerId: string;
  type: IndividualFocusType;
  attributeId?: AttributeId; // type 'attribute'
  position?: PositionId;     // type 'position' (retraining)
  role?: RoleId;             // type 'role' (retraining)
}

export interface MentoringGroup {
  id: string;
  mentorId: string;          // player id (usually a leader / veteran)
  menteeIds: string[];
  type: 'personality' | 'position' | 'role';
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. LIFE OF A MANAGER — inbox, board, media, talks, job market, finances
// ─────────────────────────────────────────────────────────────────────────────

export type InboxMessageType =
  | 'board' | 'agent' | 'staff-report' | 'injury-news' | 'media'
  | 'transfer' | 'player' | 'fan' | 'job-offer' | 'other';

export interface InboxMessage {
  id: string;
  date: string;
  from: string;              // display name ("The Board", agent name, ...)
  type: InboxMessageType;
  subject: string;
  body: string;
  read: boolean;
  /** Optional action buttons rendered by the UI. */
  actions?: MessageAction[];
}

export interface MessageAction {
  id: string;
  label: string;
  /** What the game loop does when clicked (resolved by the game layer). */
  effect: string;
}

export type BoardObjectiveType =
  | 'league-position' | 'cup' | 'financial' | 'youth' | 'squad';

export interface BoardObjective {
  id: string;
  description: string;
  type: BoardObjectiveType;
  target: number;            // e.g. league position 4, or cup round 5
  deadline: string;          // ISO date (usually end of season)
  status: 'active' | 'achieved' | 'failed';
}

export type JobSecurity = 'safe' | 'insecure' | 'very-insecure';

export interface BoardState {
  /** 0–100. Below BOARD.SACKING_THRESHOLD → sacking flow. */
  confidence: number;
  objectives: BoardObjective[];
  transferBudget: number;    // thousands available to spend
  wageBudget: number;        // thousands per week available
  patience: number;          // 0–100, how long they'll wait for results
  jobSecurity: JobSecurity;
  contractEndDate: string;
  renewalOffered?: boolean;
}

export type PressContext = 'pre-match' | 'post-match' | 'general';

export interface PressAnswerOption {
  id: string;
  label: string;
  /** Effects applied by the game loop when chosen. */
  effects: PressEffect[];
}

export interface PressEffect {
  target: 'player-morale' | 'board-confidence' | 'fan-mood' | 'media-relationship';
  amount: number;            // -20..+20
  playerId?: string;
}

export interface PressQuestion {
  id: string;
  question: string;
  options: PressAnswerOption[];
  chosenOptionId?: string;
}

export interface PressConference {
  id: string;
  date: string;
  context: PressContext;
  fixtureId?: string;
  questions: PressQuestion[];
}

export type PlayerTalkType =
  | 'praise' | 'criticism' | 'promise' | 'contract' | 'transfer-request' | 'warning';

export interface PlayerTalk {
  id: string;
  playerId: string;
  date: string;
  type: PlayerTalkType;
  outcome: string;           // human-readable result
  moraleDelta: number;
}

export type PromiseType = 'playing-time' | 'transfer' | 'contract' | 'role';

export interface PromiseRecord {
  id: string;
  playerId: string;
  type: PromiseType;
  description: string;
  deadline: string;
  status: 'active' | 'fulfilled' | 'broken';
}

export type JobOfferStatus = 'pending' | 'accepted' | 'rejected' | 'expired';

export interface JobOffer {
  id: string;
  clubId: string;
  date: string;
  status: JobOfferStatus;
  /** 0–100, how likely the club is to hire you after an interview. */
  interest: number;
}

export interface IncomeStream {
  name: string;              // 'Ticket sales', 'Sponsorship', 'TV rights', ...
  amount: number;            // thousands per season (or per month — see note)
  frequency: 'weekly' | 'monthly' | 'seasonal';
}

export interface Finances {
  balance: number;           // thousands
  transferBudget: number;    // thousands
  wageBudget: number;        // thousands per week
  income: IncomeStream[];
  sponsorshipValue: number;  // thousands per season
  ticketPrice: number;       // thousands per ticket (scaled)
  debt: number;              // thousands
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. CLUB, LEAGUE, SEASON, TACTICS
// ─────────────────────────────────────────────────────────────────────────────

export interface Stadium {
  name: string;
  capacity: number;
  condition: number;         // 0–100
}

export interface Facilities {
  training: number;          // 1–100 (drives training gains)
  youth: number;             // 1–100 (drives intake quality)
  youthRecruitment: number;  // 1–100
  medical: number;           // 1–100 (drives injury rate/duration)
  dataAnalysis: number;      // 1–100 (drives analyst quality)
  scouting: number;          // 1–100 (drives scout coverage)
}

export interface PlayerTacticRole {
  playerId: string;
  position: PositionId;
  role: RoleId;
  duty: Duty;
}

export interface SetPieceRoutines {
  attackingCorners: string;  // free-text routine name, e.g. 'Near-post flick'
  defendingCorners: string;
  attackingFreeKicks: string;
  defendingFreeKicks: string;
}

export type Mentality =
  | 'very-defensive' | 'defensive' | 'cautious' | 'balanced'
  | 'positive' | 'attacking' | 'very-attacking';

export interface Tactics {
  formation: string;         // e.g. '4-3-3', '3-5-2'
  mentality: Mentality;
  style: TacticalStyle;
  pressingIntensity: number; // 1–100
  defensiveLine: number;     // 1–100 (low = deep, high = high line)
  width: number;             // 1–100
  tempo: number;             // 1–100 (low = slow, high = fast)
  playerRoles: Record<string, PlayerTacticRole>; // keyed by player id
  setPieces: SetPieceRoutines;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  colors: { primary: string; secondary: string };
  squad: string[];           // player ids
  staff: string[];           // staff ids
  stadium: Stadium;
  facilities: Facilities;
  finances: Finances;
  reputation: number;        // 0–100
  fanBase: number;           // approximate supporters
  fanMood: number;           // 0–100
  board: BoardState;
  tactics: Tactics;
  captainId?: string;
  viceCaptainId?: string;
  isUserClub?: boolean;
  /** 0 = strongest … 3 = weakest. Drives world-gen distributions. */
  tier: number;
}

export interface League {
  id: string;
  name: string;
  country: string;
  clubs: string[];           // club ids, in table order
  level: number;             // 1 = top flight
  promotionSlots: number;
  relegationSlots: number;
}

export interface Fixture {
  id: string;
  homeClubId: string;
  awayClubId: string;
  date: string;
  competition: 'league' | 'cup';
  round: number;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
  matchId?: string;          // links to a MatchResult when played
}

export interface Season {
  id: string;
  year: string;              // e.g. '2026/27'
  leagueId: string;
  fixtures: Fixture[];
  currentRound: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// 11. MATCH ENGINE (positional, tick-based — built later, modelled now)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The match engine runs on short ticks with players at (x, y) positions and
 * a ball owner. It emits this event log; BOTH the text commentary and the
 * 2D pitch view can be rendered from it when the future engine emits snapshot
 * events frequently enough for playback. Key events alone are not sufficient.
 */
export type MatchEventType =
  | 'kickoff' | 'goal' | 'shot' | 'save' | 'chance' | 'tackle' | 'foul'
  | 'yellow-card' | 'red-card' | 'substitution' | 'injury' | 'offside'
  | 'corner' | 'free-kick' | 'throw-in' | 'goal-kick' | 'possession-change'
  | 'half-time' | 'full-time' | 'penalty' | 'missed-penalty' | 'var-check'
  | 'snapshot';

export interface MatchEvent {
  tick: number;              // engine tick index
  minute: number;            // match minute (decimal)
  type: MatchEventType;
  teamId?: string;           // club id
  playerId?: string;
  /** Pitch coordinates 0–100 (x: 0 own goal → 100 opp goal, y: 0–100). */
  x?: number;
  y?: number;
  description: string;       // human-readable, used by commentary
  /** Present on snapshot events: absolute pitch coordinates for 2D playback. */
  snapshot?: {
    players: { playerId: string; x: number; y: number }[];
    ball: { x: number; y: number; ownerId: string | null };
  };
}

export interface MatchResult {
  id: string;
  fixtureId: string;
  homeClubId: string;
  awayClubId: string;
  homeScore: number;
  awayScore: number;
  events: MatchEvent[];      // the full event log
  date: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. WORLD & GAME STATE (what gets saved to IndexedDB)
// ─────────────────────────────────────────────────────────────────────────────

export interface World {
  seed: number;
  generatedAt: string;
  league: League;
  season: Season;
  clubs: Record<string, Club>;
  players: Record<string, Player>;
  staff: Record<string, StaffMember>;
  /** Staff not attached to any club — the hiring market. */
  freeAgentStaff: string[];
  /** Open roles clubs are advertising. */
  vacancies: StaffVacancy[];
  /** Contract offers currently on the table. */
  staffOffers: StaffOffer[];
  /** Job offers made to the manager. */
  jobOffers: JobOffer[];
  /** The manager's scouting knowledge, keyed by player id. */
  knowledge: Record<string, PlayerKnowledge>;
  shortlists: Shortlist[];
  transferTargets: TransferTarget[];
  oppositionReports: OppositionReport[];
  scoutAssignments: ScoutAssignment[];
}

export interface GameState {
  version: number;           // save-format version (see BALANCE_VERSION)
  world: World;
  manager: ManagerProfile;
  currentDate: string;       // ISO date — the game clock
  inbox: InboxMessage[];
  pressConferences: PressConference[];
  playerTalks: PlayerTalk[];
  promises: PromiseRecord[];
  trainingSchedule: TrainingSchedule;
  mentoringGroups: MentoringGroup[];
  matchResults: Record<string, MatchResult>;
}

export interface SaveMetadata {
  id: string;                // IndexedDB key
  name: string;              // user-visible save name
  savedAt: string;           // ISO timestamp
  currentDate: string;
  managerName: string;
  clubName: string;
  version: number;
}
