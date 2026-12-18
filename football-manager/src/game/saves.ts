import type { CareerState } from './career.js';
import { migrateCareer, ENGINE_VERSION } from './career.js';
export interface SaveSlot {id:string;name:string;savedAt:string;state:CareerState}
const DB='northland-manager',STORE='saves';
function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,2);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'});if(!r.result.objectStoreNames.contains('databases'))r.result.createObjectStore('databases',{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function action<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),request=fn(tx.objectStore(STORE));let value:T;request.onsuccess=()=>{value=request.result;};tx.oncomplete=()=>{db.close();resolve(value);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error||Error('Save transaction aborted'));};});}
export async function save(id:string,name:string,state:CareerState):Promise<void>{await action('readwrite',s=>s.put({id,name,savedAt:new Date().toISOString(),state}));}
export async function listSaves():Promise<SaveSlot[]>{return (await action<SaveSlot[]>('readonly',s=>s.getAll())).sort((a,b)=>b.savedAt.localeCompare(a.savedAt));}
export async function load(id:string):Promise<CareerState>{const slot=await action<SaveSlot|undefined>('readonly',s=>s.get(id));if(!slot)throw Error('Save not found');if(slot.state.engineVersion!==ENGINE_VERSION)throw Error('This save requires a different engine version');return migrateCareer(slot.state);}
export async function removeSave(id:string):Promise<void>{await action('readwrite',s=>s.delete(id));}

export async function putDatabase(data:unknown):Promise<void>{const db=await database();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('databases','readwrite');tx.objectStore('databases').put({id:'active',data});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();}
export async function getDatabase():Promise<unknown|null>{const db=await database();const data=await new Promise<any>((resolve,reject)=>{const tx=db.transaction('databases','readonly'),r=tx.objectStore('databases').get('active');r.onsuccess=()=>resolve(r.result?.data??null);r.onerror=()=>reject(r.error);});db.close();return data;}
export async function clearDatabase():Promise<void>{const db=await database();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('databases','readwrite');tx.objectStore('databases').delete('active');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();}
