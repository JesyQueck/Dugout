/** Headless transfer quote and validation; no UI, IO or mutation. */
import {BALANCE} from '../../config/balance.js';
import type {Club,Player,StaffMember} from '../../data/types.js';
export interface TransferQuote {askingFee:number;minimumWage:number;windowOpen:boolean}
export interface TransferOffer {fee:number;weeklyWage:number;years:number}
export type OfferDecision={accepted:true}|{accepted:false;reason:string};
export function transferWindowOpen(date:string):boolean {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid calendar date');const md=date.slice(5);return BALANCE.transferPrototype.windows.some(w=>w.start<=md&&md<=w.end);
}
export function transferQuote(player:Player,date:string):TransferQuote {const c=BALANCE.transferPrototype;return {askingFee:Math.ceil(player.contract.transferValue*c.feeMultiplier),minimumWage:Math.ceil(player.contract.wage*c.wageMultiplier*c.wagePrecision)/c.wagePrecision,windowOpen:transferWindowOpen(date)};}
export function evaluateOffer(player:Player,seller:Club,buyer:Club,sellerPlayers:readonly Player[],buyerPlayers:readonly Player[],date:string,offer:TransferOffer,buyerStaff:readonly StaffMember[]=[]):OfferDecision{
 const c=BALANCE.transferPrototype,quote=transferQuote(player,date);const no=(reason:string):OfferDecision=>({accepted:false,reason});
 if(player.clubId!==seller.id||seller.id===buyer.id||!seller.squad.includes(player.id))return no('This player is not available from that club.');
 if(!quote.windowOpen)return no('The transfer window is closed.');
 if(!Number.isFinite(offer.fee)||!Number.isFinite(offer.weeklyWage)||offer.fee<0||offer.weeklyWage<0||!Number.isInteger(offer.years)||offer.years<c.minContractYears||offer.years>c.maxContractYears)return no(`Enter a valid fee, wage and contract length (${c.minContractYears}–${c.maxContractYears} years).`);
 if(offer.fee<quote.askingFee)return no(`The club wants at least ${quote.askingFee}k.`);
 if(offer.weeklyWage<quote.minimumWage)return no(`The player wants at least ${quote.minimumWage}k per week.`);
 if(offer.fee>buyer.finances.transferBudget||offer.fee>buyer.finances.balance)return no('Insufficient transfer budget or cash.');
 if(buyerPlayers.reduce((n,p)=>n+p.contract.wage,0)+buyerStaff.reduce((n,m)=>n+m.contract.wage,0)+offer.weeklyWage>buyer.finances.wageBudget)return no('Insufficient wage budget.');
 const remaining=sellerPlayers.filter(p=>p.id!==player.id);
 if(remaining.length<c.sellerMinimumSquad||remaining.filter(p=>!p.injury).length<c.sellerMinimumFitPlayers||remaining.filter(p=>!p.injury&&p.primaryPosition==='GK').length<c.sellerMinimumFitGoalkeepers)return no('The selling club needs this player for squad cover.');
 return {accepted:true};
}
