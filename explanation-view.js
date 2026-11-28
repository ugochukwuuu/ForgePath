// Pure rendering helpers keep both explanation layers consistent across views.
// All authored content and all execution output are treated as text, never HTML.
export const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function explanationPair(technical,plain,{lead=false}={}) {
 return `<div class="explanation-pair"><p class="technical-explanation${lead?' lead':''}">${escapeText(technical)}</p><p class="plain-explanation"><span class="plain-label">In simpler terms</span>${escapeText(plain)}</p></div>`;
}

export function conceptExplanation(lesson) {
 const familiar=lesson.analogy?`<h3>A familiar model</h3><p>${escapeText(lesson.analogy)}</p><h3>A concrete example</h3><p>${escapeText(lesson.example)}</p>`:'';
 const terms=`<section class="terminology" aria-label="Technical vocabulary"><h3>Keep the terminology</h3><dl>${lesson.terminology.map(([term,technical,plain])=>`<div><dt>${escapeText(term)}</dt><dd>${explanationPair(technical,plain)}</dd></div>`).join('')}</dl></section>`;
 return explanationPair(lesson.why,lesson.interpretation,{lead:true})+familiar+terms;
}

export function quizFeedback(lesson,choice) {
 if(!Number.isInteger(choice)||choice<0||choice>=lesson.options.length)return '';
 const correct=choice===lesson.answer;
 return `<div class="quiz-feedback"><p class="${correct?'ok':'bad'}">${correct?'Correct.':'Not quite.'}</p>${explanationPair(lesson.explanation.replace(/^Correct:\s*/,''),lesson.optionInterpretations[choice])}</div>`;
}

export function executionInterpretation(error) {
 const text=String(error);
 if(/timed out|Execution stopped after/i.test(text))return 'The code did not finish within the allowed time. Check whether a loop can reach its stopping condition. The page can still be used after this stopped attempt.';
 if(/changed its arguments/i.test(text))return 'The function altered data it was given. Read the original values and create a separate working copy where needed, so another caller would still see the original input.';
 if(/SyntaxError/i.test(text))return 'JavaScript could not read the submitted code as a valid program. Check its structure, such as brackets, quotes and where statements begin or end, before reasoning about the returned result.';
 if(/ReferenceError/i.test(text))return 'The code tried to use a name that was not available there. Check the spelling and the scope where that value is defined.';
 if(/TypeError/i.test(text))return 'An operation was used with a value that does not support it. Inspect the actual value and its type at the failing step.';
 return 'The exercise could not complete this attempt. Inspect the reported error and the last operation reached before comparing the intended result with a returned value.';
}

export function executionFeedback(error) {
 return `<div class="execution-feedback">${explanationPair(String(error),executionInterpretation(error))}</div>`;
}

export function labFeedback(lesson,result) {
 if(result.error)return {all:false,html:executionFeedback(result.error)};
 const passed=result.results.filter(r=>r.pass).length,all=passed===lesson.tests.length;
 const summary=`${passed} of ${lesson.tests.length} checks passed.`;
 const meaning=all?'Your function matched the required outcomes for the supplied cases without changing its input. This verifies this exercise’s checks; it does not establish every real-world guarantee discussed in the chapter.':'At least one supplied case did not meet the exercise contract. Inspect its input, required result and observed result before deciding which step needs to change.';
 const rows=result.results.map((r,i)=>{
   const detail=r.pass?'':r.error?executionFeedback(r.error):explanationPair(`Expected ${r.expected}; received ${r.actual}.`,'The function ran, but it produced a different result for this case. Trace this input through the function and compare the intermediate values with the stated rule.');
   return `<div class="test-row"><span class="${r.pass?'ok':'bad'}">${r.pass?'✓':'×'}</span><div><b>${escapeText(lesson.tests[i].label||`Check ${i+1}`)}</b>${detail}</div></div>`;
 }).join('');
 const review=all?'':`<div class="lab-review"><h3>Review the rule</h3>${explanationPair(lesson.why,lesson.labInterpretation)}</div>`;
 return {all,html:`<div class="lab-summary ${all?'ok':'bad'}">${explanationPair(summary,meaning)}</div>${rows}${review}`};
}
