// A disposable worker keeps accidental infinite loops off the UI thread.
// The opaque-origin frame and CSP restrict app storage and network access.
// This is a learning runner, not a hostile-code hosting service.
export function gradeSubmission({code, fn:name, tests}) {
  const same=(a,b)=>{
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a),other=Object.keys(b);
    return keys.length===other.length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
  };
  const fn=new Function(`${code}\nreturn ${name};`)();
  if(typeof fn!=='function')throw Error(`Define a function called ${name}.`);
  return tests.map(t=>{
    try {
      const args=structuredClone(t.args),before=JSON.stringify(args);
      const actual=fn(...args),mutated=JSON.stringify(args)!==before;
      return {pass:!mutated&&same(actual,t.expected), actual:String(JSON.stringify(actual)??actual).slice(0,800), expected:JSON.stringify(t.expected), ...(mutated?{error:'The function changed its arguments. Keep the input unchanged.'}:{})};
    }catch(e){return {pass:false,error:String(e).slice(0,800)};}
  });
}
export function sandboxDocument(payload) {
  const worker=`const grade=${gradeSubmission.toString()}; onmessage=({data})=>{try{postMessage({results:grade(data)})}catch(e){postMessage({error:String(e).slice(0,800)})}};`;
  const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>
  const worker=new Worker(URL.createObjectURL(new Blob([${json(worker)}],{type:'text/javascript'})));
  worker.onmessage=e=>{parent.postMessage({token:${json(payload.token)},result:e.data},'*');worker.terminate()};
  worker.onerror=()=>parent.postMessage({token:${json(payload.token)},result:{error:'The exercise could not run. Check the JavaScript syntax.'}},'*');
  worker.postMessage(${json(payload)});
  </script>`;
}
export function runTests(code, lesson) {
  return new Promise(resolve=>{
    const frame=document.createElement('iframe'); frame.sandbox='allow-scripts'; frame.hidden=true;
    const token=crypto.randomUUID();
    const finish=result=>{clearTimeout(timer);window.removeEventListener('message',onMessage);frame.remove();resolve(result)};
    const onMessage=e=>{if(e.source===frame.contentWindow&&e.data?.token===token)finish(e.data.result)};
    const timer=setTimeout(()=>finish({error:'Execution stopped after 2 seconds. Check for an infinite loop.'}),2000);
    window.addEventListener('message',onMessage);
    frame.srcdoc=sandboxDocument({code,fn:lesson.fn,tests:lesson.tests,token}); document.body.append(frame);
  });
}
