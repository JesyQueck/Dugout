import type { Club, Player, PositionId, RoleId, Duty, Tactics } from '../../data/types.js';
export type Side = 'home'|'away';
export type Point = {x:number;y:number};
export type MatchPhase = 'kick-off'|'open-play'|'set-piece'|'goal'|'stoppage'|'half-time'|'full-time';
export interface MatchTeamInput { club: Club; starters: Player[]; bench: Player[]; tactics?: Tactics }
export interface MatchInput { seed: number; home: MatchTeamInput; away: MatchTeamInput; refereeStrictness?: number; weather?: number; pitch?: number; recordSnapshots?: boolean; ai?: boolean; aiSides?: Side[] }
export interface MatchPlayer { player: Player; side: Side; position: Point; velocity: Point; stamina: number; morale: number; role: RoleId; duty: Duty; slot: PositionId; yellows: number; red: boolean; injured: boolean; active: boolean }
export interface EngineEvent { id:string; matchTime:number; type:string; teamId?:string; playerId?:string; targetPlayerId?:string; position?:Point; outcome?:string; key:boolean; data?:Record<string,number|string|boolean> }
export interface TeamStats { possession:number; goals:number; shots:number; shotsOnTarget:number; xG:number; goalProbability:number; passes:number; passesCompleted:number; passAccuracy:number; tackles:number; fouls:number; yellowCards:number; redCards:number; corners:number }
export interface PlayerStats { playerId:string; minutes:number; goals:number; assists:number; shots:number; shotsOnTarget:number; xG:number; goalProbability:number; passes:number; passesCompleted:number; keyPasses:number; tackles:number; interceptions:number; dribbles:number; dribblesCompleted:number; fouls:number; saves:number; distanceCovered:number; yellowCards:number; redCards:number; rating:number }
export interface EngineResult { mode:'full'|'fast'; homeId:string; awayId:string; homeScore:number; awayScore:number; events:EngineEvent[]; stats:Record<Side,TeamStats>; players:Record<string,PlayerStats>; snapshots?:{ interval:number; stride:number; frameCount:number; frames:Float32Array; identityHeaders:{startFrame:number;playerIds:string[]}[] }; durationSeconds:number }
export interface MatchState { time:number; half:1|2; phase:MatchPhase; homeScore:number; awayScore:number; players:MatchPlayer[]; ball:{position:Point;velocity:Point;ownerId:string|null}; tactics:Record<Side,Tactics>; subsRemaining:Record<Side,number> }
