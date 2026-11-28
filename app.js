import {lessons} from './curriculum.js';
import {roadmap} from './roadmap.js';
import {KEY,readProgress,recordPass,practiceUnlocked} from './progress.js';
import {runTests} from './runner.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storage;try{storage=localStorage}catch{}
const state=readProgress(storage,lessons.map(l=>l.id));
let current=null,tab='story',scene=0,selected=null,feedback='',focusMode=false;
let stage='01';
const mastered=l=>!!state[l.id]?.mastered;
const unlocked=i=>practiceUnlocked(lessons[i],state);
const nextLesson=()=>lessons.find((l,i)=>!mastered(l)&&unlocked(i))||lessons[0];
const entry=l=>state[l.id]??={};
const tabs=[['story','Read the story'],['concept','Make the connection'],['quiz','Reason it through'],['lab','Try it in code']];
function save(){try{storage.setItem(KEY,JSON.stringify(state))}catch{$('storage-status').textContent='Storage unavailable · keep this page open'}}
function status(l){return mastered(l)?'Passed':!practiceUnlocked(l,state)?'Read now · practice later':state[l.id]?.code||state[l.id]?.quizPassed||state[l.id]?.labPassed?'In progress':'Ready to practise'}
function shell(title,subtitle){
  $('title').textContent=title;$('subtitle').textContent=subtitle;
  $('progress').textContent=`${lessons.filter(mastered).length} of ${lessons.length} chapter checks passed`;
  $('focus-toggle').hidden=!current;
  $('focus-toggle').textContent=focusMode?'Exit reading focus':'Reading focus';
  const activeStage=lessons.find(l=>l.id===current)?.stageId||stage;
  const localLessons=lessons.filter(l=>l.stageId===activeStage);
  $('nav').innerHTML=`<button class="navitem ${!current?'active':''}" data-home>◎ <span>Your journey</span></button><p class="side-label">${esc(roadmap.find(m=>m.id===activeStage).title)}</p>`+localLessons.map(l=>`<button class="navitem ${current===l.id?'active':''}" data-lesson="${l.id}"><span class="nav-symbol">${mastered(l)?'✓':l.topicId.slice(-2)}</span><span>${esc(l.title)}<small>${status(l)}</small></span></button>`).join('');
}
function home(){
  window.scrollTo(0,0);
  current=null;document.body.classList.remove('reading-focus');
  shell('A little further, every day.','YOUR ENGINEERING FIELD GUIDE');
  const next=nextLesson(),total=roadmap.reduce((n,m)=>n+m.topics.length,0);
  $('view').innerHTML=`<section class="continue-card"><div><span class="eyebrow">${lessons.every(mastered)?'KEEP YOUR KNOWLEDGE FRESH':'PICK UP THE THREAD'}</span><h2>${esc(next.title)}</h2><p>${esc(next.description)}</p><button class="primary" data-lesson="${next.id}">${state[next.id]?.code||state[next.id]?.quizPassed?'Continue learning':'Open the story'}</button><span class="quiet">Story · Reasoning · Practice</span></div><img src="${esc(next.art)}" alt="${esc(next.artAlt||next.description)}"></section><section class="journey-section" aria-labelledby="journey-title"><div class="section-heading"><div><span class="eyebrow">THE BIG PICTURE</span><h2 id="journey-title">From first principles to resilient systems.</h2></div><span class="quiet">${roadmap.length} stages · ${total} topics</span></div><p class="section-intro">All 75 chapters are ready to read. Build your understanding through stories, worked examples and tested exercises. Reading is open; assessed practice follows prerequisites.</p><div class="journey-layout"><nav class="stage-path" aria-label="Roadmap stages">${roadmap.map(m=>`<button class="stage ${stage===m.id?'selected':''}" data-stage="${m.id}" aria-current="${stage===m.id?'step':'false'}"><span class="stage-marker">${m.id}</span><span>${esc(m.title)}<small>${`${m.topics.length} authored lessons`}</small></span></button>`).join('')}</nav><div id="stage-detail"></div></div></section>`;
  renderStage();
}
function renderStage(){
  const m=roadmap.find(m=>m.id===stage);
  $('stage-detail').innerHTML=`<div class="stage-detail"><span class="eyebrow">STAGE ${m.id}</span><h3>${esc(m.title)}</h3><p>${esc(m.goal)}.</p><div class="topic-list">${m.topics.map(t=>{const l=lessons.find(l=>l.id===t.lessonId);return `<button class="topic ${l?'interactive':''}" data-topic="${t.id}"><span class="topic-mark">${l?mastered(l)?'✓':'◇':'·'}</span><span>${esc(t.title)}</span><small>${l?status(l):'Outline'}</small></button>`}).join('')}</div><p class="footnote">Chapter checks confirm the supplied reasoning and code tasks. Practical projects require separate evidence.</p></div>`;
}
function previewTopic(id){
  const topic=roadmap.flatMap(m=>m.topics).find(t=>t.id===id);
  if(topic)openLesson(topic.lessonId);
}
function openLesson(id,resume=false){
  const l=lessons.find(l=>l.id===id);if(!l)return;
  current=id;stage=l.stageId;selected=null;feedback='';
  if(!resume){tab='story';scene=0;window.scrollTo(0,0)}
  renderLesson();
}
function renderLesson(){
  const l=lessons.find(l=>l.id===current),s=entry(l);
  document.body.classList.toggle('reading-focus',focusMode);
  shell(l.title,`${l.stageTitle.toUpperCase()} / CHAPTER ${l.topicId}`);
  $('view').innerHTML=`<nav class="lesson-tabs" aria-label="Lesson sections">${tabs.map(([key,label],i)=>`<button class="tab ${tab===key?'active':''}" data-tab="${key}" aria-current="${tab===key?'page':'false'}"><span>${String(i+1).padStart(2,'0')}</span>${label}${(key==='quiz'&&s.quizPassed)||(key==='lab'&&s.labPassed)?' ✓':''}</button>`).join('')}</nav><div id="content"></div>`;
  if((tab==='quiz'||tab==='lab')&&!practiceUnlocked(l,state)){
    const prerequisite=lessons.find(p=>p.id===l.prerequisite);
    $('content').innerHTML=`<section class="reading-panel assessment"><span class="eyebrow">BUILD ON THE PREVIOUS CHAPTER</span><h2>Reading is open. Practice has a prerequisite.</h2><p>Pass the reasoning check and code exercise for “${esc(prerequisite.title)}” before this chapter’s assessed practice.</p><button class="primary" data-lesson="${prerequisite.id}">Study the prerequisite</button><button class="text-button" data-tab="concept">Keep exploring this concept</button></section>`;
  }else ({story:renderStory,concept:renderConcept,quiz:renderQuiz,lab:renderLab})[tab](l);
  try{storage.setItem('forgepath-place',JSON.stringify({id:current,tab,scene}))}catch{}
}
function renderStory(l){
  const headings=l.sceneTitles||['The everyday problem','The missing piece','A better rule','The engineering connection'];
  $('content').innerHTML=`<article class="story-book"><div class="story-heading"><span class="eyebrow">A STORY ABOUT ${esc(l.storyTheme|| (l.id==='ledger'?'EVIDENCE':l.id==='atomicity'?'KEEPING PROMISES':'SECOND ATTEMPTS'))}</span><span class="quiet">${scene+1} / ${l.story.length}</span></div><h2>${headings[scene]}</h2><figure><picture>${l.artMobile?`<source media="(max-width: 720px)" srcset="${esc(l.artMobile)}">`:''}<img src="${esc(l.art)}" alt="${esc(l.artAlt||l.description)}"></picture><figcaption>${esc(l.artCaption||l.description)}</figcaption></figure><p class="story-text">${esc(l.story[scene])}</p>${scene===l.story.length-1?`<aside class="takeaway"><span class="eyebrow">THE IDEA TO KEEP</span><p>${esc(l.why)}</p></aside>`:''}<div class="story-controls"><button data-scene="${scene-1}" ${scene===0?'disabled':''}>Previous page</button><div class="page-dots" aria-label="Story pages">${l.story.map((_,i)=>`<button class="page-dot ${i===scene?'selected':''}" data-scene="${i}" aria-label="Page ${i+1}" aria-current="${i===scene?'page':'false'}"></button>`).join('')}</div>${scene<l.story.length-1?`<button class="primary" data-scene="${scene+1}">Next page</button>`:'<button class="primary" data-tab="concept">Explore the concept</button>'}</div></article>`;
}
function highlight(code){return code.split(/(\/\/[^\n]*|'[^']*'|"[^"]*"|\b(?:function|return|const|let|if|else|true|false|SELECT|FROM|WHERE|AND|BEGIN|INSERT|INTO|VALUES|COMMIT|ROLLBACK|UNIQUE)\b|\b\d+\b)/g).map(t=>{const k=t.startsWith('//')?'comment':/^['"]/.test(t)?'string':/^\d+$/.test(t)?'number':/^(function|return|const|let|if|else|true|false|SELECT|FROM|WHERE|AND|BEGIN|INSERT|INTO|VALUES|COMMIT|ROLLBACK|UNIQUE)$/.test(t)?'keyword':'';return k?`<span class="syntax-${k}">${esc(t)}</span>`:esc(t)}).join('')}
function renderConcept(l){$('content').innerHTML=`<div class="concept-layout"><section class="reading-panel"><span class="eyebrow">WHY IT EXISTS</span><h2>${esc(l.title)}</h2><p class="lead">${esc(l.why)}</p>${l.analogy?`<h3>A familiar model</h3><p>${esc(l.analogy)}</p><h3>A concrete example</h3><p>${esc(l.example)}</p>`:''}<div class="concept-map">${l.map.map((n,i)=>`${i?'<span class="map-line" aria-hidden="true"></span>':''}<span class="node">${esc(n)}</span>`).join('')}</div><p class="footnote">${esc(l.boundary||'The JavaScript lab practises the underlying rule. It does not execute the SQL shown here.')}</p></section><section class="syntax-panel"><span class="eyebrow">${esc(l.syntaxLabel||'THE STORY, EXPRESSED IN SQL')}</span><pre><code>${highlight(l.syntax)}</code></pre><dl>${l.connections.map(([code,reason])=>`<div><dt><code>${esc(code)}</code></dt><dd>${esc(reason)}</dd></div>`).join('')}</dl><button class="primary" data-tab="quiz">Check your understanding</button></section>${l.fieldWork?.length?`<section class="reading-panel"><span class="eyebrow">TAKE IT INTO A REAL PROJECT</span><h2>Practical assignment</h2><p>The browser check tests one small rule. This project work needs its own evidence and is not automatically graded.</p><ol>${l.fieldWork.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></section>`:''}<section class="reading-panel"><span class="eyebrow">FURTHER READING</span><p>These primary references open online. The chapter and exercises remain available offline.</p>${l.sources.map(([label,url])=>`<p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></p>`).join('')}</section></div>`}
function renderQuiz(l){const s=entry(l);$('content').innerHTML=`<section class="assessment reading-panel"><span class="eyebrow">PAUSE AND PREDICT</span><h2>Think it through.</h2><p class="question">${esc(l.question)}</p><div role="group" aria-label="Answer choices">${l.options.map((o,i)=>`<button class="option ${selected===i?'chosen':''}" data-choice="${i}" aria-pressed="${selected===i}"><span>${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div><div class="actions"><button class="primary" id="check" ${selected===null?'disabled':''}>Check reasoning</button><button class="text-button" data-tab="lab">Open the coding lab</button></div><div id="quizresult" role="status">${feedback||(s.quizPassed?'<p class="ok">Reasoning check passed.</p>':'')}</div><div id="mastery">${masteryMessage(l)}</div></section>`}
function masteryMessage(l){const s=entry(l),next=lessons[lessons.indexOf(l)+1];return s.mastered?`<div class="mastery"><span class="eyebrow">CHAPTER CHECKS PASSED</span><p>You have passed the reasoning check and coding lab.</p>${next?`<button class="primary" data-lesson="${next.id}">Begin “${esc(next.title)}”</button>`:'<button class="primary" data-home>Return to your journey</button>'}</div>`:`<p class="footnote">${s.quizPassed?'✓ Reasoning':'○ Reasoning check'} &nbsp; · &nbsp; ${s.labPassed?'✓ Code lab':'○ Code lab'}<br>Complete both to master this lesson.</p>`}
function renderLab(l){
  $('content').innerHTML=`<div class="lab-layout"><section class="lab-brief"><span class="eyebrow">A SMALL, REAL EXPERIMENT</span><h2>${esc(l.labTitle||l.fn)}</h2><p>${esc(l.task||l.description)}</p><p>Implement <code>${esc(l.fn)}()</code> in JavaScript. Your solution must pass ${l.tests.length} checks.</p><details><summary>Show an example</summary><pre><code>${esc(`${l.fn}(${l.tests[0].args.map(a=>JSON.stringify(a)).join(', ')})\n// returns ${JSON.stringify(l.tests[0].expected)}`)}</code></pre></details><p class="footnote">This browser exercise executes JavaScript locally. Worked examples may use other languages; no database, server, cloud or cryptography service is being run. Keep arguments unchanged.</p><div id="mastery">${masteryMessage(l)}</div></section><section class="editor-panel"><div class="editor-header"><span>exercise.js</span><span id="draft-status">Saved on this device</span></div><div class="editor-wrap"><pre id="code-colours" aria-hidden="true"><code></code></pre><textarea id="editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="JavaScript code editor"></textarea></div><div class="editor-toolbar"><button class="primary" id="run">Run tests</button><button class="text-button" id="reset">Reset starter</button><span class="quiet">Ctrl / ⌘ + Enter to run</span></div><div id="output" class="test-results" role="status" aria-live="polite">The first attempt is for finding out. Run your code when you’re ready.</div></section></div>`;
  $('editor').value=entry(l).code??l.starter;syncEditor();
}
function syncEditor(){const e=$('editor'),p=$('code-colours');if(!e)return;p.firstElementChild.innerHTML=highlight(e.value)+'\n';p.scrollTop=e.scrollTop;p.scrollLeft=e.scrollLeft}
async function runLab(){
  const l=lessons.find(l=>l.id===current),output=$('output'),button=$('run');if(!l||!button||button.disabled||!practiceUnlocked(l,state))return;
  entry(l).code=$('editor').value;save();button.disabled=true;button.textContent='Running…';output.textContent='Checking your solution…';
  const result=await runTests(entry(l).code,l);if(current!==l.id||$('output')!==output)return;
  button.disabled=false;button.textContent='Run tests';if(result.error){output.textContent=result.error;return}
  const passed=result.results.filter(r=>r.pass).length,all=passed===l.tests.length;
  output.innerHTML=`<p class="${all?'ok':'bad'}">${passed} of ${l.tests.length} checks passed${all?' — nicely reasoned.':'. Try another approach.'}</p>`+result.results.map((r,i)=>`<div class="test-row"><span class="${r.pass?'ok':'bad'}">${r.pass?'✓':'×'}</span><div><b>${esc(l.tests[i].label||`Check ${i+1}`)}</b>${r.pass?'':`<p>${esc(r.error||`Expected ${r.expected}; received ${r.actual}`)}</p>`}</div></div>`).join('');
  if(all){recordPass(state,l.id,'labPassed');save();shell(l.title,`${l.stageTitle.toUpperCase()} / CHAPTER ${l.topicId}`);document.querySelector('[data-tab="lab"]').innerHTML='<span>04</span>Try it in code ✓'}
  $('mastery').innerHTML=masteryMessage(l);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,l=lessons.find(l=>l.id===current);
  if('home'in d){home();return}if(d.lesson){openLesson(d.lesson);return}if(d.topic){previewTopic(d.topic);return}
  if(d.stage){stage=d.stage;document.querySelectorAll('[data-stage]').forEach(b=>{b.classList.toggle('selected',b.dataset.stage===stage);b.setAttribute('aria-current',b.dataset.stage===stage?'step':'false')});renderStage();shell($('title').textContent,$('subtitle').textContent);return}
  if(d.tab){tab=d.tab;renderLesson();return}if(d.scene!==undefined){scene=Math.max(0,Math.min(l.story.length-1,Number(d.scene)));renderLesson();return}
  if(d.choice!==undefined){selected=Number(d.choice);feedback='';renderQuiz(l);return}
  if(b.id==='focus-toggle'){focusMode=!focusMode;document.body.classList.toggle('reading-focus',focusMode);b.textContent=focusMode?'Exit reading focus':'Reading focus';return}
  if(b.id==='check'){if(!practiceUnlocked(l,state))return;const ok=selected===l.answer;feedback=`<p class="${ok?'ok':'bad'}">${ok?'Correct.':'Not quite.'} ${esc(l.explanation.replace(/^Correct:\s*/,''))}</p>`;if(ok){recordPass(state,l.id,'quizPassed');save()}renderLesson();return}
  if(b.id==='run'){runLab();return}if(b.id==='reset'){entry(l).code=l.starter;save();$('editor').value=l.starter;syncEditor();$('output').textContent='Starter restored. Your verified progress is kept.'}
});
$('view').addEventListener('input',e=>{if(e.target.id!=='editor')return;entry(lessons.find(l=>l.id===current)).code=e.target.value;save();syncEditor();$('draft-status').textContent='Draft saved'});
$('view').addEventListener('scroll',e=>{if(e.target.id==='editor')syncEditor()},true);
$('view').addEventListener('keydown',e=>{if(e.target.id!=='editor')return;if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runLab()}if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();e.target.setRangeText('  ',e.target.selectionStart,e.target.selectionEnd,'end');e.target.dispatchEvent(new Event('input',{bubbles:true}))}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline-status').textContent='Ready for offline reading'}).catch(()=>{$('offline-status').textContent='Offline cache unavailable'});
try{const p=JSON.parse(storage.getItem('forgepath-place'));if(p&&lessons.some(l=>l.id===p.id)&&tabs.some(([k])=>k===p.tab)){tab=p.tab;scene=Math.max(0,Math.min(lessons.find(l=>l.id===p.id).story.length-1,Number(p.scene)||0));openLesson(p.id,true)}}catch{}
if(!current)home();
