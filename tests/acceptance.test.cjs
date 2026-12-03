'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const E=require('../engine.js'),C=require('../test-cases.js');
for(const c of C.individual){test(c.id+' '+c.category+': current meaning-first policy (legacy target retained)',()=>{const issues=E.check(c.input,{dialect:'en-GB'});if(c.expectation==='manual'){const i=issues.find(i=>i.type===c.category&&i.action==='manual');assert.ok(i);assert.equal(i.replacement,null);assert.throws(()=>E.apply(c.input,i));assert.equal(E.applyAllCompatible(c.input).text,c.input);return;}if(c.expectation==='unchanged'){assert.deepEqual(issues,[]);return;}const matching=issues.find(i=>typeof i.replacement==='string'&&E.apply(c.input,i)===c.expected);assert.ok(matching,'Expected local correction not offered: '+JSON.stringify(issues));assert.equal(matching.type,c.category);assert.ok(matching.message.length>15);assert.equal(E.check(c.expected).filter(i=>i.kind==='error').length,0);assert.equal(c.input.slice(matching.start,matching.end),matching.original);});}
const variants=[
 ['Those employees was waiting.','Those employees were waiting.'],
 ['Their going to work.',"They're going to work."],
 ['Our companys strategy is clear.',"Our company's strategy is clear."],
 ['Yesterday, they meet the supplier.','Yesterday, they met the supplier.'],
 ["We don't have no details.","We don't have any details."],
 ['Could you repeat it again?','Could you repeat it?'],
 ['She is an useful guide.','She is a useful guide.'],
 ['We meet on thursday.','We meet on Thursday.'],
 ['However they must wait.','However, they must wait.'],
 ['This may effect morale.','This may affect morale.'],
 ['The outcome is more worse.','The outcome is worse.'],
 ['They submitted her reports.','They submitted their reports.'],
 ['I discussed about the budget.','I discussed the budget.'],
 ['He enjoys singing, dancing and to run.','He enjoys singing, dancing and running.'],
 ['They have alot to do.','They have a lot to do.'],
 ['We could of asked.','We could have asked.'],
 ['Because the service failed.','We stopped because the service failed.'],
 ['The system crashed they rebooted it.','The system crashed, so they rebooted it.'],
 ['Walking to school, the wind damaged my notes.','While I was walking to school, the wind damaged my notes.']
];
const manualVariants=new Set(["We don't have no details.",'This may effect morale.','Because the service failed.','Walking to school, the wind damaged my notes.']);
for(const [input,legacyExpected] of variants)test('Generalisation under meaning-first policy: '+input,()=>{const issues=E.check(input);if(manualVariants.has(input)){assert.ok(issues.some(i=>i.action==='manual'&&i.replacement===null));assert.equal(E.applyAllCompatible(input).text,input);return;}if(input==='They submitted her reports.'){assert.deepEqual(issues,[]);return;}const expected=input==='The system crashed they rebooted it.'?'The system crashed. They rebooted it.':legacyExpected;assert.ok(issues.some(i=>typeof i.replacement==='string'&&E.apply(input,i)===expected),JSON.stringify(issues));});
test('shared false-positive passage has zero suggestions',()=>assert.deepEqual(E.check(C.samples.correct,{dialect:'en-GB'}),[]));
test('shared verbose passage is advice, never a grammatical/spelling error',()=>{const issues=E.check(C.samples.clarity);assert.ok(issues.length>=5);assert.ok(issues.every(i=>i.kind!=='error'&&i.category==='Clarity'));});
test('shared email has separate grammar and professional-tone advice',()=>{const issues=E.check(C.samples.email);assert.ok(issues.some(i=>i.kind==='error'&&i.type==='Subject–verb agreement'));assert.ok(issues.some(i=>i.type==='Professional tone'&&i.kind==='improvement'));const fixed=E.applyAllCompatible(C.samples.email).text;assert.ok(fixed.includes('reports were supposed'));assert.ok(fixed.includes("haven't gotten nothing"));assert.ok(fixed.includes('information is submitted'));assert.ok(fixed.includes('in advance'));assert.ok(fixed.includes('you guys'));});
test('shared comprehensive passage covers independent error families and multiple passes',()=>{const result=E.applyAllCompatible(C.samples.comprehensive,{dialect:'en-GB'});for(const phrase of ['Their are','issues that needs','inorder','team meet','directors were','there recommendations','will allows','there duties','Its important','all staff understands','should of','was postpone',"manager don't",'Between you and I','could of','more better','teams have','be advise','week monday','Your required','documentations','contact myself','We looks','to recieve'])assert.ok(!new RegExp('\\b'+phrase+'\\b').test(result.text),'Unfixed: '+phrase);assert.ok(result.text.includes('department have'));assert.ok(result.remaining.some(i=>i.ruleId==='department-possessive'&&i.reviewOnly));});
test('meaning-dependent legacy targets are retired, not silently applied',()=>{for(const id of ['U06','U11','U18','U20']){const c=C.individual.find(x=>x.id===id),issues=E.check(c.input);assert.ok(issues.some(i=>i.action==='manual'&&i.replacement===null));assert.equal(E.applyAllCompatible(c.input).text,c.input);assert.ok(!issues.some(i=>typeof i.replacement==='string'&&E.apply(c.input,i)===c.originalExpected));}assert.deepEqual(E.check(C.individual.find(c=>c.id==='U13').input),[]);const runon=C.individual.find(c=>c.id==='U19');assert.equal(E.applyAllCompatible(runon.input).text,runon.expected);assert.notEqual(runon.expected,runon.originalExpected);});
test('bulk correction leaves optional clarity and changes of meaning untouched',()=>{const input="The employees is working. They completed his assignments. Please repeat that again. Because the system was unavailable.";const result=E.applyAllCompatible(input);assert.equal(result.text,"The employees are working. They completed his assignments. Please repeat that again. Because the system was unavailable.");});
test('both selected dialects accept their own words, with optional alternatives only',()=>{for(const [gb,us] of C.dialectPairs){assert.equal(E.check(gb,{dialect:'en-GB'}).filter(i=>i.kind==='error').length,0);assert.equal(E.check(us,{dialect:'en-US'}).filter(i=>i.kind==='error').length,0);}assert.equal(E.check('The color is right.',{dialect:'en-GB'})[0].replacement,'colour');assert.equal(E.check('The colour is right.',{dialect:'en-US'})[0].replacement,'color');assert.deepEqual(E.check('The color is right.',{dialect:'en-GB',dialectSuggestions:false}),[]);assert.deepEqual(E.check('The color is right.',{dialect:'en-GB',dictionary:['color']}),[]);assert.equal(E.check('The training program starts.',{dialect:'en-GB'})[0].replacement,'programme');assert.deepEqual(E.check('The program uses SQL Server.',{dialect:'en-GB'}),[]);});
const correct=[
 'The employees are working.', 'Their recommendations are useful.',"The company's policy is outdated.",
 'Yesterday, I wanted to go to work.', 'They are going to the meeting.', 'Their going to school surprised me.',
 'Their going to the meeting was unexpected.', 'This will effect change.', 'This may affect productivity.',
 'He is an unusual student.', 'He is a university student.', 'However we decide to proceed, we must agree.',
 'Its important features are documented.', "It's important that we agree.", 'The departments are working.',
 'Walking to work, I saw the rain.', 'The software program uses SQL Server and OAuth 2.0.',
 'The training programme starts tomorrow.', 'The reason is clear.', 'The API connects ERP, ASYCUDA and HTTPS services.'
];
for(const input of correct)test('Preserve valid text: '+input,()=>assert.deepEqual(E.check(input,{dialect:'en-GB'}),[]));
test('valid different-owner pronoun receives no unnecessary advice',()=>assert.deepEqual(E.check('They completed his assignments.'),[]));
test('UTF-16 offsets, multiline input and non-overlapping issues are exact',()=>{const text='📝 The employees is working.\nHowever we cannot proceed.\nThis is alot of work.';const issues=E.check(text);assert.equal(issues.length,3);for(const i of issues)assert.equal(text.slice(i.start,i.end),i.original);for(let n=1;n<issues.length;n++)assert.ok(issues[n-1].end<=issues[n].start);assert.equal(E.applyAllCompatible(text).text,'📝 The employees are working.\nHowever, we cannot proceed.\nThis is a lot of work.');});

test('singular subject heads are not reversed by nearby plural nouns',()=>{for(const text of ['Each of the directors was asked.', 'The lack of communication between the teams has caused delays.', 'The list of systems is ready.'])assert.deepEqual(E.check(text),[]);const fixed=E.applyAllCompatible('Each of the directors were asked. The lack of communication between the teams have caused delays.');assert.equal(fixed.text,'Each of the directors was asked. The lack of communication between the teams has caused delays.');assert.equal(E.applyAllCompatible(fixed.text).applied.length,0);});

test('tone advice spells out ASAP without shouting and stays out of bulk fixes',()=>{const text='Please send it ASAP.',issue=E.check(text).find(i=>i.type==='Professional tone');assert.equal(E.apply(text,issue),'Please send it as soon as possible.');assert.equal(E.applyAllCompatible(text).text,text);});
test('reason/causal redundancy rewrite preserves the stated cause as optional advice',()=>{const text='The reason why we are experiencing delays is because of poor planning.',i=E.check(text).find(i=>i.ruleId==='reason-because');assert.equal(E.apply(text,i),'We are experiencing delays because of poor planning.');assert.equal(i.kind,'improvement');});
