// Authoring helpers normalise structure, never generate topic teaching text.
export function chapter(id, story, concept, syntax, connections, quiz, lab, map, fieldWork = []) {
  const [definition, analogy, example, boundary, interpretation] = concept;
  const [question, correct, wrongA, wrongB, explanation] = quiz;
  const answer = Number(id.slice(-2)) % 3;
  const options = [wrongA, wrongB]; options.splice(answer, 0, correct);
  const [fn, params, task, cases] = lab;
  return {
    id, story, why: definition, definition, interpretation: interpretation || '', analogy, example, boundary,
    syntax, syntaxLabel: 'WORKED TECHNICAL EXAMPLE', connections,
    question, options, answer, explanation, fn, task, labTitle: task.split('.')[0],
    starter: `function ${fn}(${params}) {\n  // ${task.split('.')[0]}.\n  throw new Error('Implement your solution');\n}`,
    tests: cases.map(([args, expected, label]) => ({args, expected, label})),
    map, fieldWork, storyTheme: 'FIRST PRINCIPLES',
    sceneTitles: ['The situation', 'Where it breaks', 'The useful rule', 'From story to engineering'],
    art: `/story-images/${id}.svg`,
    artMobile: `/story-images/${id}-mobile.svg`,
    artAlt: `Concept diagram: ${map.join('; ')}.`,
    artCaption: analogy,
  };
}
