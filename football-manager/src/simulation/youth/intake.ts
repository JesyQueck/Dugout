/** Deterministic academy generation, independent of UI and persistence. */
import {BALANCE} from '../../config/balance.js';
import {generateWorld} from '../../data/worldGenerator.js';
import {ALL_ATTRIBUTES} from '../../data/types.js';
import type {World,Club,Player} from '../../data/types.js';
import {calculateOverall} from '../overall.js';
import {Random} from '../match/random.js';
function hash(text:string):number{let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
/** Generate a batch without mutating the supplied world. */
export function createYouthBatch(world:World,club:Club,seasonNumber:number,seed:number):Player[]{
 const c=BALANCE.youthPrototype,year=Number(world.season.year.slice(0,4));if(!Number.isInteger(year)||!Number.isInteger(seasonNumber)||seasonNumber<1)throw Error('Invalid youth season');
 const localSeed=hash(`${seed}:${club.id}:academy:${seasonNumber}`),generated=generateWorld(localSeed),rng=new Random(localSeed);
 const head=club.staff.map(id=>world.staff[id]).filter(m=>m?.role==='head-of-youth').reduce<number>((best,m)=>Math.max(best,m.ratings.youthKnowledge),c.missingHeadRating);
 const quality=club.facilities.youth*c.facilityWeight+head*c.headWeight,target=c.baseAbility+quality*c.qualityAbilityWeight;
 return c.positions.map((position,index)=>{
  const source=Object.values(generated.players).find(p=>p.primaryPosition===position);if(!source)throw Error('Missing generated youth template');const p=structuredClone(source);
  p.id=`academy:${club.id}:${seasonNumber}:${index+1}`;p.clubId=club.id;p.age=c.minAge+rng.int(c.maxAge-c.minAge+1);p.dateOfBirth=`${year-p.age}-08-01`;p.nationality=world.league.country;
  for(const key of ALL_ATTRIBUTES){const deviation=clamp(source.attributes[key]-source.currentAbility,-c.maxAttributeDeviation,c.maxAttributeDeviation);p.attributes[key]=clamp(target+deviation,BALANCE.attributes.min,BALANCE.attributes.max);}
  p.currentAbility=calculateOverall(p.attributes,p.primaryPosition);p.potentialAbility=clamp(p.currentAbility+c.potentialBase+quality*c.potentialQualityWeight,p.currentAbility,BALANCE.attributes.max);
  p.contract={...p.contract,startDate:`${year}-08-01`,endDate:`${year+c.contractYears}-08-01`,wage:p.currentAbility/BALANCE.world.salaryDivisor,transferValue:p.currentAbility*BALANCE.world.valueMultiplier,transferStatus:'not-for-sale'};p.squadStatus='prospect';
  return p;
 });
}
