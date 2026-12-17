export interface DiagnosticError {step:string;message:string;stack:string;time:string;status:'error'|'recovered'}
let last:DiagnosticError|null=null, strategy='not yet selected',preferMain=false;
try{preferMain=localStorage.getItem('manager-main-thread')==='true';}catch{/* restricted storage */}
export function mainThreadPreferred(){return preferMain;}
export function setMainThreadPreferred(value:boolean){preferMain=value;strategy='not yet selected';try{localStorage.setItem('manager-main-thread',String(value));}catch{/* session only */}}
export function setStrategy(value:string){strategy=value;}
export function report(step:string,error:unknown,status:'error'|'recovered'='error'):DiagnosticError {const e=error instanceof Error?error:new Error(String(error));last={step,message:e.message,stack:e.stack||'(no stack provided)',time:new Date().toISOString(),status};globalThis.dispatchEvent(new CustomEvent('manager-diagnostic',{detail:last}));return last;}
export function diagnostics(){return {browser:navigator.userAgent,loading:location.protocol,origin:location.origin,workers:typeof Worker!=='undefined',blob:typeof Blob!=='undefined'&&typeof URL.createObjectURL==='function',strategy,mainThreadPreferred:preferMain,lastError:last};}
