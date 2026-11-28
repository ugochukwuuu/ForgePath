import {roadmap} from './roadmap.js';
import {authoredLessons,readingSources} from './content/index.js';
import {withComplementaryExplanations} from './content/interpretations.js';
const originalLessons=[
 {id:'ledger',title:'Why ledgers exist',chapter:'01 · Financial foundations',description:'Learn why a payment record and a money record are not the same thing.',story:[
 'You run a small neighbourhood bank. Promise asks you to send ₦5,000 to Nelson. You write “successful” on a delivery slip and hand it back.',
 'The next morning, Nelson says his balance never changed. You look at the slip: SUCCESSFUL. But that slip only describes what the bank said happened. It does not prove where the money went.',
 'So you open a second book: the money book. In it, every movement has a trace. Promise lost ₦5,000; Nelson gained ₦5,000. The two entries point back to the same transfer.',
 'The delivery slip is the TRANSFER record. The money book is the LEDGER. One tracks an operation; the other records its financial effects. That distinction lets you investigate what actually happened.'
 ],why:'An operation can succeed, fail, or remain pending. A ledger captures financial effects independently of the operation’s status. A trustworthy system needs both.',map:['Transfer #101','Debit Promise ₦5,000','Credit Nelson ₦5,000'],syntax:'SELECT user_id, entry_type, amount_kobo\nFROM ledger_entries\nWHERE transfer_id = 101;',connections:[['SELECT','Ask the money book to show you entries.'],['FROM ledger_entries','Choose the money book, not the transfer-status book.'],['WHERE transfer_id = 101','Only inspect movements linked to this operation.']],question:'A transfer record says “successful”, but there are no ledger entries. What can you safely conclude?',options:['The money definitely moved','The status alone does not prove that money moved','The receiver must have withdrawn it'],answer:1,explanation:'Correct: an operation status is not evidence of balanced money movements. You need the ledger and relevant consistency checks.',starter:'function balance(entries) {\n  // Return credits minus debits.\n  // Each entry has { type, amount }.\n  return 0;\n}',fn:'balance',tests:[{args:[[{type:'credit',amount:10000},{type:'debit',amount:3500}]],expected:6500},{args:[[{type:'credit',amount:2500},{type:'credit',amount:500}]],expected:3000},{args:[[]],expected:0}]},
 {id:'atomicity',title:'Why transactions are atomic',chapter:'02 · Database reliability',description:'Make debit and credit succeed together—or neither.',story:[
 'The bank clerk records a ₦5,000 debit from Promise. Just before recording the credit to Nelson, the lights go out.',
 'When power returns, Promise is poorer, Nelson is no richer, and the money book tells a broken story.',
 'The bank changes its rule: the two entries must be approved as one package. If any part fails, the entire package is cancelled.',
 'PostgreSQL calls that package a TRANSACTION. BEGIN opens it, COMMIT makes its changes permanent, and ROLLBACK cancels the changes made in it.'
 ],why:'A financial operation often requires several related database writes. Atomicity means all of those writes commit together or none do.',map:['BEGIN','Debit + credit','COMMIT / ROLLBACK'],syntax:'BEGIN;\nINSERT INTO ledger_entries (transfer_id, user_id, entry_type, amount_kobo)\nVALUES (101, 1, \'debit\', 500000);\nINSERT INTO ledger_entries (transfer_id, user_id, entry_type, amount_kobo)\nVALUES (101, 2, \'credit\', 500000);\nCOMMIT;',connections:[['BEGIN','Open the sealed package of changes.'],['INSERT','Put each financial entry inside that package.'],['COMMIT','Seal and publish all changes together.'],['ROLLBACK','Discard changes if the operation cannot complete.']],question:'A database transaction fails after its first INSERT, before COMMIT. What should happen to that INSERT when the transaction is rolled back?',options:['It remains permanently recorded','It is undone along with other uncommitted changes','The recipient automatically gets twice the money'],answer:1,explanation:'ROLLBACK undoes changes made in that transaction. In real code, use the same database client for every statement in the transaction.',starter:'function isBalanced(entries) {\n  // Return true if total credits equal total debits.\n  // Entries: { type, amount }\n  return false;\n}',fn:'isBalanced',tests:[{args:[[{type:'debit',amount:5000},{type:'credit',amount:5000}]],expected:true},{args:[[{type:'debit',amount:5000}]],expected:false},{args:[[]],expected:true}]},
 {id:'idempotency',title:'Why retries need identity',chapter:'03 · Payment safety',description:'Recognize a repeated request without charging twice.',story:[
 'Promise taps Send. The bank processes the payment, but the confirmation message disappears when the network fails.',
 'Promise taps Send again. Is this a new payment, or the same payment asking for confirmation?',
 'The bank introduces a receipt number chosen before the first attempt. Every retry carries the same number. The bank looks up that number before doing anything again.',
 'That receipt number is the IDEMPOTENCY KEY. It identifies an intended operation, not a single network attempt.'
 ],why:'Network retries are normal. A stable request identity helps a server recognize an operation already processed and avoid duplicate side effects.',map:['Client key','Lookup existing operation','Return result or process once'],syntax:'SELECT id, status, amount_kobo\nFROM transfers\nWHERE sender_id = $1 AND idempotency_key = $2;',connections:[['sender_id = $1','Scope the receipt lookup to the sender.'],['idempotency_key = $2','Look for the same intended payment.'],['UNIQUE(sender_id, idempotency_key)','Enforce uniqueness in PostgreSQL, not only in application code.']],question:'The first request succeeded but its response was lost. What key should a retry use?',options:['A new random key','The original operation key','No key at all'],answer:1,explanation:'Reusing the original key lets the server recognize the same intended operation. You must also reject a reused key with different request details.',starter:'function isRetry(existingKeys, key) {\n  // Return true if this key already exists.\n  return false;\n}',fn:'isRetry',tests:[{args:[['a','b'],'a'],expected:true},{args:[['a','b'],'c'],expected:false},{args:[[],'x'],expected:false}]}
];

const details = {
 ledger: {
  artAlt: 'Two bookkeepers match outgoing and incoming coins in an open ledger. A separate receipt carries a delivery tick.',
  artCaption: 'The receipt reports an operation. The ledger records its financial effects.',
  labTitle: 'Read the money book',
  task: 'Calculate a balance by adding credits and subtracting debits. Amounts are non-negative integers in the same smallest currency unit. The input contains only credit and debit entries.',
  boundary: 'This simplified balance exercise is not a complete double-entry ledger. Production ledgers also track accounts, currency and balanced postings.',
  extra: [{label:'A debit can leave a negative balance',args:[[{type:'debit',amount:1250}]],expected:-1250},{label:'Order does not change the net balance',args:[[{type:'debit',amount:200},{type:'credit',amount:800},{type:'debit',amount:100}]],expected:500}]
 },
 atomicity: {
  artAlt: 'Two bookkeepers carry the same tray of coins over a broken bridge, held safely as one package by a giant hand.',
  artCaption: 'One package crosses together. Neither side of the movement is left behind.',
  labTitle: 'Check both sides',
  task: 'Return true when total credits equal total debits, otherwise false. Entries contain non-negative integer amounts and either credit or debit as their type. An empty set is balanced.',
  boundary: 'Balanced entries do not prove atomic execution. This JavaScript exercise checks a financial invariant; PostgreSQL transactions provide the all-or-nothing write guarantee.',
  extra: [{label:'A lone credit is not balanced',args:[[{type:'credit',amount:100}]],expected:false},{label:'Several entries can balance',args:[[{type:'debit',amount:300},{type:'credit',amount:100},{type:'credit',amount:200}]],expected:true},{label:'Equal entry counts can still be unbalanced',args:[[{type:'debit',amount:300},{type:'credit',amount:200}]],expected:false}]
 },
 idempotency: {
  artAlt: 'Several paper requests share the same peach emblem. A bookkeeper matches their receipt while releasing only one coin.',
  artCaption: 'Several attempts, one identity, one intended payment.',
  labTitle: 'Recognise the same request',
  task: 'Return true if the supplied key already appears in existingKeys. Keys are case-sensitive strings; a different key identifies a different intended operation.',
  boundary: 'A JavaScript lookup alone cannot prevent concurrent duplicate payments. Real services enforce uniqueness atomically and reject reuse with different request details.',
  extra: [{label:'Keys are case-sensitive',args:[['payment-A'],'payment-a'],expected:false},{label:'Do not confuse a prefix with a full key',args:[['payment-10'],'payment-1'],expected:false}]
 }
};
for (const lesson of originalLessons) {
 const {extra,...content}=details[lesson.id];
 Object.assign(lesson,content);
 lesson.tests.push(...extra);
}

const byId=new Map([...originalLessons,...authoredLessons].map(l=>[l.id,l]));
export const lessons=roadmap.flatMap(stage=>stage.topics.map(topic=>{
 const lesson=byId.get(topic.lessonId);
 if(!lesson)throw Error(`Missing authored lesson: ${topic.id}`);
 return withComplementaryExplanations({...lesson,title:topic.title,topicId:topic.id,stageId:stage.id,
   chapter:`${stage.id} · ${stage.title}`,stageTitle:stage.title,
   description:lesson.description||lesson.why,
   sources:readingSources[stage.id]||[],
   art:lesson.art||`/story-images/${lesson.id}-v2.png`,
 });
}));
// Preserve the existing payment entry point and original assessment chain.
// New chapters follow roadmap order; reading is open, practice is prerequisite-gated.
for(let i=0;i<lessons.length;i++){
 const l=lessons[i];
 l.prerequisite=l.id==='ledger'?null:l.id==='atomicity'?'ledger':l.id==='idempotency'?'atomicity':i?lessons[i-1].id:null;
}
