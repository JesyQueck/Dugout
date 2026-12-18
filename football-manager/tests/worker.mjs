import assert from 'node:assert/strict';
import {fixture} from './match-fixture.mjs';
let sent,transfers;
globalThis.postMessage=(message, list=[])=>{transfers=list.length;sent=structuredClone(message,{transfer:list});};
await import('../dist/simulation/match/worker.js');
globalThis.onmessage({data:{type:'start',input:{...fixture(333),recordSnapshots:true}}});assert.ok(sent.ok);
globalThis.onmessage({data:{type:'finish'}});assert.ok(sent.ok);assert.equal(transfers,1);const track=sent.result.snapshots;
assert.ok(track.frames instanceof Float32Array);assert.equal(track.frames.length,track.frameCount*track.stride);assert.equal(track.frames.buffer.byteLength,track.frames.byteLength);
// A second retrieval must work despite the first transfer detaching its copy.
globalThis.onmessage({data:{type:'finish'}});assert.ok(sent.ok);assert.equal(sent.result.snapshots.frames.length,track.frames.length);
delete globalThis.postMessage;delete globalThis.onmessage;
console.log('Worker snapshot buffer transfer and repeat retrieval passed.');
