/** Guard for remaining uncentralised tuning values; this intentionally fails
 * until the legacy engine literals are moved to named balance fields. */
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const path='src/simulation/match/engine.ts';
const source=readFileSync(path,'utf8');
const file=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
const found=[];
function visit(node){
  if(ts.isNumericLiteral(node)){
    // 0/1/2 are allowed only for common structural identities and indexing;
    // other numeric literals require an explicit named configuration value.
    if(!['0','1','2'].includes(node.text)){
      const loc=file.getLineAndCharacterOfPosition(node.getStart(file));
      found.push(`${loc.line+1}:${loc.character+1} ${node.text}`);
    }
  }
  ts.forEachChild(node,visit);
}
visit(file);
if(found.length){console.error(`${found.length} possible inline engine constants in ${path}:\n${found.join('\n')}`);process.exitCode=1;}
else console.log('No unapproved inline numeric literals in engine.ts');
