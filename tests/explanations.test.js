import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../curriculum.js';
import {authoredLessons} from '../content/index.js';
import {complementaryExplanations,withComplementaryExplanations} from '../content/interpretations.js';
import {explanationPair,conceptExplanation,quizFeedback,labFeedback,escapeText} from '../explanation-view.js';
import {gradeSubmission} from '../runner.js';
import {referenceSolutions} from './reference-solutions.js';

test('all 75 lessons have authored complementary explanations at every teaching boundary',()=>{
 assert.deepEqual(Object.keys(complementaryExplanations).sort(),lessons.map(l=>l.id).sort());
 const concepts=new Set(),transitions=new Set(),assessmentReasons=new Set();
 for(const l of lessons){
  for(const key of ['interpretation','storyInterpretation','feedbackInterpretation','labInterpretation']){
   assert.ok(typeof l[key]==='string'&&l[key].trim(),`${l.id}: ${key} must be written`);
   assert.notEqual(l[key],l.why,`${l.id}: ${key} supplements the technical definition`);
   assert.ok(!/\b(TODO|TBD|placeholder)\b/i.test(l[key]),`${l.id}: ${key} is not a draft slot`);
  }
  assert.ok(!concepts.has(l.interpretation),l.id+' has a topic-specific concept bridge');concepts.add(l.interpretation);
  assert.ok(!transitions.has(l.storyInterpretation),l.id+' has a specific story transition');transitions.add(l.storyInterpretation);
  assert.ok(!assessmentReasons.has(l.feedbackInterpretation),l.id+' has specific assessment reasoning');assessmentReasons.add(l.feedbackInterpretation);
  assert.equal(l.connectionInterpretations.length,l.connections.length,l.id+' every code annotation has a second layer');
  l.connections.forEach(([,technical],i)=>{assert.ok(l.connectionInterpretations[i]?.trim());assert.notEqual(l.connectionInterpretations[i],technical)});
  assert.equal(l.misconceptionInterpretations.length,2);
  assert.ok(l.misconceptionInterpretations.every(p=>typeof p==='string'&&p.trim()));
  assert.equal(l.optionInterpretations.length,l.options.length);
  assert.equal(new Set(l.optionInterpretations).size,3,l.id+' wrong answers have distinct explanations');
  assert.ok(l.terminology.length>0,l.id+' teaches professional terminology explicitly');
  for(const [term,technical,plain] of l.terminology){assert.ok(term.trim()&&technical.trim()&&plain.trim());assert.notEqual(technical,plain)}
 }
});

test('adding the accessible layer preserves existing authored technical content and practice contracts',()=>{
 for(const original of authoredLessons){
  const enriched=lessons.find(l=>l.id===original.id);
  for(const key of ['why','definition','syntax','connections','explanation','question','options','answer','story','tests','task','starter']){
   assert.deepEqual(enriched[key],original[key],original.id+' retains '+key);
  }
 }
 const original=lessons.find(l=>l.id==='ledger');
 const input={...original,why:'Preserve this technical statement.',interpretation:'A deliberately authored inline interpretation.'};
 const result=withComplementaryExplanations(input);
 assert.equal(result.why,input.why);assert.equal(result.interpretation,input.interpretation);
 assert.throws(()=>withComplementaryExplanations({...input,id:'unwritten'}),/Missing complementary/);
 assert.throws(()=>withComplementaryExplanations({...input,connections:[]}),/count does not match/);
});

test('each concept and all 225 answer outcomes render the correct two layers',()=>{
 for(const l of lessons){
  const concept=conceptExplanation(l);
  assert.ok(concept.indexOf(escapeText(l.why))<concept.indexOf(escapeText(l.interpretation)),l.id+' technical first');
  assert.ok(concept.includes('Keep the terminology'));
  for(let choice=0;choice<3;choice++){
   const html=quizFeedback(l,choice);
   assert.ok(html.includes(escapeText(l.explanation.replace(/^Correct:\s*/,''))),l.id+' original assessment reason');
   assert.ok(html.includes(escapeText(l.optionInterpretations[choice])),l.id+' explanation for selected option');
   assert.ok(html.includes(choice===l.answer?'Correct.':'Not quite.'));
  }
 }
});

test('all practice failures get a domain bridge and passes keep their limited meaning',()=>{
 for(const l of lessons){
  const failed=labFeedback(l,{results:l.tests.map(t=>({pass:false,expected:JSON.stringify(t.expected),actual:'unexpected'}))});
  assert.equal(failed.all,false);assert.ok(failed.html.includes(escapeText(l.labInterpretation)));
  const results=gradeSubmission({code:referenceSolutions[l.id].toString(),fn:l.fn,tests:l.tests});
  const passed=labFeedback(l,{results});assert.equal(passed.all,true);
  assert.ok(passed.html.includes('does not establish every real-world guarantee'));
 }
});

test('authored explanations and execution feedback cannot inject markup',()=>{
 const unsafe='</p><img src=x onerror=alert(1)><script>bad()</script>';
 const pair=explanationPair(unsafe,unsafe);
 assert.ok(!pair.includes('<img')&&!pair.includes('<script>'));
 const html=labFeedback(lessons[0],{error:'SyntaxError: '+unsafe}).html;
 assert.ok(html.includes('JavaScript could not read'));
 assert.ok(!html.includes('<img')&&!html.includes('<script>'));
 assert.ok(labFeedback(lessons[0],{error:'Execution stopped after 2 seconds.'}).html.includes('stopping condition'));
});
