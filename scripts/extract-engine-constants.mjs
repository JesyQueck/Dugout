// One-time migration of legacy engine literals. Each occurrence stays a separate
// knob so unrelated formulas that happen to share a number are not coupled.
import ts from 'typescript';import {readFileSync,writeFileSync} from 'node:fs';
const path='src/simulation/match/engine.ts',source=readFileSync(path,'utf8');
const file=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true), groups=new Map(), edits=[];
function group(n){for(let p=n.parent;p;p=p.parent){if(ts.isConstructorDeclaration(p))return 'setup';if(ts.isMethodDeclaration(p)&&p.name)return p.name.getText(file); }return 'other';}
function visit(n){if(ts.isNumericLiteral(n)&&!['0','1','2'].includes(n.text)){const g=group(n);let items=groups.get(g);if(!items)groups.set(g,items=[]);const name=`value${String(items.length+1).padStart(2,'0')}`;let parent=n.parent;while(parent.parent&&parent.getText(file).length<18&&!ts.isStatement(parent))parent=parent.parent;let context=parent.getText(file).replace(/\s+/g,' ').slice(0,100).replace(/\*\//g,'* /');items.push({name,value:n.text,context});edits.push({start:n.getStart(file),end:n.end,text:`B.legacyLiterals.${g}.${name}`});}ts.forEachChild(n,visit)}visit(file);
let output=source;for(const e of edits.sort((a,b)=>b.start-a.start))output=output.slice(0,e.start)+e.text+output.slice(e.end);
writeFileSync(path,output);
let block='    /** Previously inline coefficients grouped by engine method. Each occurrence is independent.\n     * The adjacent source-expression comment identifies its purpose; rename on future refactors. */\n    legacyLiterals: {\n';for(const [g,items] of groups){block+=`      ${g}: {\n`;for(const i of items)block+=`        ${i.name}: ${i.value}, // ${i.context}\n`;block+='      },\n';}block+='    },\n';
const config='src/config/balance.ts',src=readFileSync(config,'utf8');writeFileSync(config,src.replace('    /** Formation slots in metres',block+'    /** Formation slots in metres'));
console.log(`Migrated ${edits.length} independent literal occurrences.`);
