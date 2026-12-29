import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialDraft,initialJobs,addJob,validateDraft,validateReferenceFile} from '../src/prism/spatia/model.ts';
const tokens=JSON.parse(readFileSync(new URL('../src/prism/design/figma-tokens.json',import.meta.url),'utf8'));
const manifest=JSON.parse(readFileSync(new URL('../src/prism/design/figma-components.json',import.meta.url),'utf8'));
const css=readFileSync(new URL('../src/prism/prism/tokens.css',import.meta.url),'utf8');
test('native variable, style and alias inventory',()=>{assert.equal(tokens.variables.length,68);assert.equal(tokens.textStyles.length,10);assert.equal(tokens.effectStyles.length,2);const ids=new Set(tokens.variables.map(v=>v.id));for(const v of tokens.variables){assert.ok(css.includes(v.codeSyntax.WEB.slice(4,-1)+':'));for(const x of Object.values(v.values))if(x?.type==='VARIABLE_ALIAS')assert.ok(ids.has(x.id));}});
test('all 30 families and 124 variant IDs reference code',()=>{assert.equal(manifest.componentSets.length,30);assert.equal(manifest.componentSets.reduce((n,c)=>n+c.variants.length,0),124);for(const c of manifest.componentSets){assert.ok(c.id);assert.ok(readFileSync(new URL('../'+c.module,import.meta.url),'utf8').includes('function '+c.export));}});
test('submission creates a new queued job without mutating existing state',()=>{const jobs=addJob(initialJobs,{...initialDraft,name:' Test ',quality:'Balanced',intensity:75,email:false},'test');assert.equal(initialJobs.length,3);assert.equal(jobs.length,4);assert.deepEqual([jobs[3].name,jobs[3].stage,jobs[3].quality,jobs[3].lighting,jobs[3].email],['Test','Queued','Balanced','75%',false]);});
test('invalid configuration is rejected',()=>{assert.ok(validateDraft({...initialDraft,name:' '}).name);assert.ok(validateDraft({...initialDraft,prompt:' '}).prompt);assert.throws(()=>addJob(initialJobs,{...initialDraft,name:''},'invalid'));});

test('reference file checks reject size and type, accept valid formats',()=>{assert.equal(validateReferenceFile({name:'plan.pdf',type:'application/pdf',size:100}), '');assert.equal(validateReferenceFile({name:'plan.JPG',type:'image/jpeg',size:20*1024*1024}), '');assert.match(validateReferenceFile({name:'plan.exe',type:'application/octet-stream',size:10}), /Unsupported/);assert.match(validateReferenceFile({name:'plan.png',type:'image/png',size:20*1024*1024+1}), /exceeds/);assert.match(validateReferenceFile({name:'plan.pdf',type:'application/x-msdownload',size:10}), /Unsupported/);});
