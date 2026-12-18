/** Experimental headless training model; not yet connected to career progression. */
import {BALANCE} from '../../config/balance.js';
import {ATTRIBUTE_GROUPS} from '../../data/types.js';
import type {AttributeGroup, Player, StaffMember} from '../../data/types.js';
import {calculateOverall} from '../overall.js';
import {Random} from '../match/random.js';

export type Intensity='light'|'normal'|'heavy';
export interface WeeklyPlan {category:AttributeGroup;intensity:Intensity;facilities:number;date:string;seed:number}
export interface WeeklyReport {player:Player;attributeGain:number;overallGain:number;injured:boolean;coachRating:number;summary:string}
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
function staffRating(staff:readonly StaffMember[],roles:readonly StaffMember['role'][],rating:keyof StaffMember['ratings'],fallback:number):number{
 const ratings=staff.filter(s=>roles.includes(s.role)).map(s=>s.ratings[rating]);return ratings.length?Math.max(...ratings):fallback;
}
/** Return a trained copy. The same seed and ID produce the same injury draw. */
export function trainWeek(player:Player,staff:readonly StaffMember[],plan:WeeklyPlan):WeeklyReport{
 const c=BALANCE.trainingPrototype;
 if(!ATTRIBUTE_GROUPS[plan.category]||!(plan.intensity in c.intensity)||!Number.isFinite(plan.facilities)||plan.facilities<BALANCE.attributes.min||plan.facilities>BALANCE.attributes.max||!/^\d{4}-\d{2}-\d{2}$/.test(plan.date))throw Error('Invalid training plan');
 const p=structuredClone(player),intensity=c.intensity[plan.intensity];
 const role=plan.category==='physical'?['fitness-coach'] as const:plan.category==='goalkeeping'?['goalkeeping-coach'] as const:['first-team-coach'] as const;
 const coach=staffRating(staff,role,'coachingAbility',c.missingCoachRating),fitness=staffRating(staff,['fitness-coach'],'fitnessKnowledge',c.missingCoachRating),medical=staffRating(staff,['physio','doctor'],'physiotherapyKnowledge',c.missingCoachRating);
 if(p.injury)return {player:p,attributeGain:0,overallGain:0,injured:false,coachRating:coach,summary:'Already injured; no training applied.'};
 const oldOverall=calculateOverall(p.attributes,p.primaryPosition),potentialFactor=clamp((p.potentialAbility-oldOverall)/c.potentialScale,c.potentialFloor,1);
 const gain=c.baseAttributeGain*intensity*(c.coachFloor+c.coachWeight*coach/c.normalizer)*(plan.facilities/c.normalizer)*(p.hidden.professionalism/c.normalizer)*potentialFactor;
 const keys=ATTRIBUTE_GROUPS[plan.category],before={...p.attributes};
 const apply=(factor:number)=>{for(const key of keys)p.attributes[key]=clamp(before[key]+gain*factor,BALANCE.attributes.min,BALANCE.attributes.max);return calculateOverall(p.attributes,p.primaryPosition);};
 let full=apply(1);if(full>p.potentialAbility&&oldOverall<p.potentialAbility){let lo=0,hi=1;for(let n=0;n<c.growthSearchIterations;n++){const mid=(lo+hi)/2;if(apply(mid)<=p.potentialAbility)lo=mid;else hi=mid;}full=apply(lo);}else if(oldOverall>=p.potentialAbility){full=apply(0);}
 p.currentAbility=full;p.condition=clamp(p.condition+c.recoveryBase+c.recoveryFitnessWeight*fitness/c.normalizer-c.workloadCost*intensity,c.minCondition,c.maxCondition);
 let seed=plan.seed>>>0;for(const ch of p.id)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const risk=c.injuryBaseProbability*intensity*p.hidden.injuryProneness/c.normalizer*Math.max(0,1-medical/c.medicalDivisor);
 const injured=new Random(seed).chance(risk);if(injured)p.injury={type:'muscle-strain',bodyPart:'unspecified',severity:c.injurySeverity,weeksOut:c.injuryWeeks,date:plan.date};
 const attributeGain=keys.reduce((sum,key)=>sum+(p.attributes[key]-before[key]),0);
 return {player:p,attributeGain,overallGain:p.currentAbility-oldOverall,injured,coachRating:coach,summary:injured?'Training completed; player sustained an injury.':`Training completed with ${plan.intensity} ${plan.category} work.`};
}
