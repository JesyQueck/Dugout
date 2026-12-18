import { BALANCE } from '../../config/balance.js';
import type { Point, Side } from './types.js';
export function attacksRight(side:Side,half:1|2):boolean{return (side==='home') === (half===1);}
export function toAttacking(p:Point,side:Side,half:1|2):Point {return attacksRight(side,half)?{...p}:{x:BALANCE.match.pitchLength-p.x,y:BALANCE.match.pitchWidth-p.y};}
export function fromAttacking(p:Point,side:Side,half:1|2):Point{return toAttacking(p,side,half);}
