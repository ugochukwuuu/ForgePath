export const KEY = 'forgepath-progress-v1';
export function readProgress(storage, ids) {
  try {
    const raw = JSON.parse(storage.getItem(KEY));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(ids.filter(id => raw[id] && typeof raw[id] === 'object').map(id => {
      const s=raw[id];
      return [id, {code:typeof s.code==='string'?s.code:undefined, quizPassed:s.quizPassed===true, labPassed:s.labPassed===true, mastered:s.quizPassed===true&&s.labPassed===true}];
    }));
  } catch { return {}; }
}
export function recordPass(state, id, kind) {
  const s=state[id]??={}; s[kind]=true;
  return s.mastered=!!(s.quizPassed&&s.labPassed);
}

export function practiceUnlocked(lesson,state) {
  return !!state[lesson.id]?.mastered || !lesson.prerequisite || !!state[lesson.prerequisite]?.mastered;
}
