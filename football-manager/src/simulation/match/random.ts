/** Stable 32-bit seeded generator; no dependency on Math.random. */
export class Random {
  private state:number;
  constructor(seed:number){
    // Avalanche seed bits so adjacent fixture seeds do not share a biased first draw.
    let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);this.state=(x^(x>>>16))>>>0;
  }
  next():number {this.state=(Math.imul(this.state,1664525)+1013904223)>>>0;return this.state/4294967296;}
  int(n:number):number{return Math.floor(this.next()*n);}
  chance(p:number):boolean{return this.next()<Math.max(0,Math.min(1,p));}
  poisson(mean:number):number { let k=0,p=1;const limit=Math.exp(-Math.max(0,mean));do{k++;p*=this.next();}while(p>limit);return k-1; }
}
