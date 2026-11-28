import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {lessons} from '../curriculum.js';
import {roadmap} from '../roadmap.js';
import {KEY,readProgress,recordPass,practiceUnlocked} from '../progress.js';
import {gradeSubmission,sandboxDocument} from '../runner.js';
import {referenceSolutions} from './reference-solutions.js';

test('mastery unlocks with either completion order',()=>{
 for(const order of [['quizPassed','labPassed'],['labPassed','quizPassed']]){
  const s={};assert.equal(recordPass(s,'ledger',order[0]),false);
  assert.equal(recordPass(s,'ledger',order[1]),true);
 }
});
test('progress recovers from malformed and unavailable storage',()=>{
 for(const raw of ['bad','null','[]','42'])assert.deepEqual(readProgress({getItem:()=>raw},['ledger']),{});
 assert.deepEqual(readProgress({getItem(){throw Error('denied')}},['ledger']),{});
});
test('existing drafts survive and unsupported mastery is not trusted',()=>{
 const s=readProgress({getItem:key=>{assert.equal(key,KEY);return JSON.stringify({ledger:{code:'draft',quizPassed:true,labPassed:true},atomicity:{mastered:true},unknown:{code:'x'}})}},lessons.map(l=>l.id));
 assert.equal(s.ledger.code,'draft');assert.equal(s.ledger.mastered,true);
 assert.equal(s.atomicity.mastered,false);assert.equal(s.unknown,undefined);
});
test('reference implementations satisfy every curriculum check',()=>{
 for(const l of lessons)assert.ok(gradeSubmission({code:referenceSolutions[l.id].toString(),fn:l.fn,tests:l.tests}).every(r=>r.pass),l.id);
});
test('starter code does not falsely pass; syntax and runtime errors are actionable',()=>{
 for(const l of lessons)assert.ok(gradeSubmission({code:l.starter,fn:l.fn,tests:l.tests}).some(r=>!r.pass));
 assert.throws(()=>gradeSubmission({code:'function {',fn:'x',tests:[]}),SyntaxError);
 assert.match(gradeSubmission({code:'function x(){throw Error("try again")}',fn:'x',tests:[{args:[],expected:0}]} )[0].error,/try again/);
});
test('sandbox serialises newlines and HTML safely and starts a worker',()=>{
 const payload={code:'function balance(){\nreturn "</script><img>";\n}',fn:'balance',tests:[],token:'test'};
 const doc=sandboxDocument(payload);
 assert.equal((doc.match(/<\/script>/g)||[]).length,1);
 let sent,workerSource;
 class Worker{constructor(blob){workerSource=blob.parts[0]}postMessage(data){sent=data}}
 class Blob{constructor(parts){this.parts=parts}}
 const script=doc.match(/<script>([\s\S]*)<\/script>/)[1];
 vm.runInNewContext(script,{Worker,Blob,URL:{createObjectURL:b=>b}});
 assert.equal(sent.code,payload.code);assert.match(workerSource,/onmessage/);
});
test('every linked topic resolves and all required offline assets exist',async()=>{
 const ids=new Set(lessons.map(l=>l.id));
 for(const m of roadmap)for(const t of m.topics)if(t.lessonId)assert.ok(ids.has(t.lessonId));
 const files=JSON.parse(await readFile(new URL('../asset-manifest.json',import.meta.url),'utf8'));
 for(const file of files)await readFile(new URL('..'+(file==='/'?'/index.html':file),import.meta.url));
 for(const l of lessons){assert.ok(files.includes(l.art),l.id+' artwork cached');if(l.artMobile)assert.ok(files.includes(l.artMobile),l.id+' mobile artwork cached');}
 assert.ok(files.every(file=>!file.startsWith('/tests/')),'reference solutions excluded from app cache');
 for(const file of files.filter(file=>file.endsWith('.js'))){
  const moduleUrl=new URL('..'+file,import.meta.url);
  const source=await readFile(moduleUrl,'utf8');
  for(const [,specifier] of source.matchAll(/^import\s+[^\n;]*?\sfrom\s+['"](\.[^'"]+)['"]/gm)){
   const dependency=new URL(specifier,moduleUrl);
   const relative='/'+dependency.pathname.slice(new URL('../',import.meta.url).pathname.length);
   assert.ok(files.includes(relative),file+' dependency cached: '+relative);
  }
 }
});

test('all 75 roadmap topics have distinct authored chapters and coherent assessments',()=>{
 assert.equal(lessons.length,75);
 assert.equal(new Set(lessons.map(l=>l.id)).size,75);
 const stories=new Set();
 for(const l of lessons){
  assert.equal(l.story.length,4,l.id+' four story pages');
  assert.ok(l.story.every(p=>p.length>70),l.id+' substantive story');
  assert.ok(!l.story.join(' ').includes('Imagine you are responsible'),l.id+' no generic seeds');
  assert.ok(!stories.has(l.story.join(' ')),l.id+' distinct narrative');stories.add(l.story.join(' '));
  assert.ok(l.why.length>60,l.id+' definition');
  assert.ok(l.boundary.length>50,l.id+' scope of practice');
  assert.ok(l.connections.length>=2,l.id+' syntax explanation');
  assert.equal(l.options.length,3);assert.equal(new Set(l.options).size,3);
  assert.ok(Number.isInteger(l.answer)&&l.answer>=0&&l.answer<3);
  assert.ok(l.tests.length>=3&&new Set(l.tests.map(t=>JSON.stringify(t.expected))).size>1,l.id+' discriminating tests');
  assert.ok(l.sources.every(([,url])=>url.startsWith('https://')),l.id+' reading sources');
  assert.ok(l.prerequisite===null||lessons.some(p=>p.id===l.prerequisite),l.id+' valid prerequisite');
 }
});
test('practice gates follow prerequisites without discarding existing payment progress',()=>{
 const first=lessons[0],second=lessons[1],ledger=lessons.find(l=>l.id==='ledger'),atomicity=lessons.find(l=>l.id==='atomicity');
 assert.ok(practiceUnlocked(first,{}));assert.ok(!practiceUnlocked(second,{}));
 assert.ok(practiceUnlocked(second,{[first.id]:{mastered:true}}));
 assert.ok(practiceUnlocked(ledger,{}));assert.ok(!practiceUnlocked(atomicity,{}));
 assert.ok(practiceUnlocked(atomicity,{ledger:{mastered:true}}));
 assert.ok(practiceUnlocked(atomicity,{atomicity:{mastered:true}}));
 for(const l of lessons){const seen=new Set();let p=l;while(p?.prerequisite){assert.ok(!seen.has(p.id),'no prerequisite cycle');seen.add(p.id);p=lessons.find(x=>x.id===p.prerequisite)}}
});
test('grading detects input mutation and accepts equivalent object key order',()=>{
 const mutated=gradeSubmission({code:'function x(a){a.push(2);return 2}',fn:'x',tests:[{args:[[1]],expected:2}]});
 assert.equal(mutated[0].pass,false);assert.match(mutated[0].error,/changed its arguments/);
 assert.equal(gradeSubmission({code:'function x(){return {b:2,a:1}}',fn:'x',tests:[{args:[],expected:{a:1,b:2}}]})[0].pass,true);
});
test('allocation conserves units and deduplication is stable across duplicate delivery',()=>{
 for(let total=0;total<25;total++)for(let recipients=1;recipients<8;recipients++){
  const result=referenceSolutions['04-05'](total,recipients);
  assert.equal(result.length,recipients);assert.equal(result.reduce((s,n)=>s+n,0),total);
  assert.ok(result.every(Number.isInteger));assert.ok(Math.max(...result)-Math.min(...result)<=1);
 }
 const events=[{id:'a',amount:2},{id:'b',amount:5}];
 assert.equal(referenceSolutions['04-08']([...events,...events]),7);
});
