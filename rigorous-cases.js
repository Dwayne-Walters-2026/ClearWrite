(function(root){
'use strict';const cases=[];let count=0;
function add(group,mode,input,expected,why,extra={}){cases.push({id:'R'+String(++count).padStart(3,'0'),group,mode,input,expected,why,...extra});}
const errors=[
 ['Please accomodate the request.','Please accommodate the request.','Spelling'],
 ['The employees is working.','The employees are working.','Subject–verb agreement'],
 ['The employees was not informed.','The employees were not informed.','Subject–verb agreement'],
 ['Each of the directors were asked.','Each of the directors was asked.','Subject–verb agreement'],
 ['Everybody are ready.','Everybody is ready.','Subject–verb agreement'],
 ['We looks forward to receiving feedback.','We look forward to receiving feedback.','Subject–verb agreement'],
 ['The manager don’t agree.','The manager doesn’t agree.','Subject–verb agreement'],
 ['Their going to the meeting.',"They're going to the meeting.",'Homophones'],
 ['Their are several issues.','There are several issues.','Homophones'],
 ['They submitted there reports.','They submitted their reports.','Homophones'],
 ['Your required to attend.',"You're required to attend.",'Homophones'],
 ['Its important that we agree.',"It's important that we agree.",'Apostrophe'],
 ['The companys policy is clear.',"The company's policy is clear.",'Apostrophe'],
 ['Yesterday, I go to work.','Yesterday, I went to work.','Verb tense'],
 ['He is an university student.','He is a university student.','Article usage'],
 ['We waited a hour.','We waited an hour.','Article usage'],
 ['However we cannot proceed.','However, we cannot proceed.','Punctuation'],
 ['The meeting is on monday.','The meeting is on Monday.','Capitalisation'],
 ['This solution is more better.','This solution is better.','Comparative'],
 ['We discussed about the issue.','We discussed the issue.','Preposition'],
 ['She enjoys reading, writing and to swim.','She enjoys reading, writing and swimming.','Parallelism'],
 ['This is alot of work.','This is a lot of work.','Word spacing'],
 ['You should of called me.','You should have called me.','Modal verb'],
 ['The system will allows remote access.','The system will allow remote access.','Modal verb'],
 ['The session was postpone.','The session was postponed.','Verb tense'],
 ['The reports were suppose to arrive.','The reports were supposed to arrive.','Verb tense'],
 ['The server failed we restarted it.','The server failed. We restarted it.','Run-on sentence'],
 ['Between you and I, it failed.','Between you and me, it failed.','Pronoun usage'],
 ['Please send the the report.','Please send the report.','Repeated word'],
 ['He go to work every day.','He goes to work every day.','Subject–verb agreement'],
 ['She have completed the task.','She has completed the task.','Subject–verb agreement'],
 ['I has a plan.','I have a plan.','Subject–verb agreement'],
 ['We was late.','We were late.','Subject–verb agreement'],
 ['The report were approved.','The report was approved.','Subject–verb agreement'],
 ['There is many reasons.','There are many reasons.','Subject–verb agreement'],
 ['I look forward to meet you.','I look forward to meeting you.','Parallelism'],
 ['This route is more safer.','This route is safer.','Comparative']
];for(const [input,expected,type] of errors)add('Clear errors','error',input,expected,'Offer a local correction without altering the stated facts.',{type});
const optional=[
 ['Please repeat that again.','Please repeat that.','Redundancy'],
 ['We met in order to agree.','We met to agree.','Conciseness'],
 ['We stopped due to the fact that it failed.','We stopped because it failed.','Conciseness'],
 ['Please revert back to the draft.','Please revert to the draft.','Redundancy'],
 ['At this point in time, we are ready.','Now, we are ready.','Conciseness'],
 ['This is absolutely essential.','This is essential.','Conciseness'],
 ['We are currently reviewing the draft.','We are reviewing the draft.','Conciseness'],
 ['Send all of the reports.','Send all the reports.','Conciseness'],
 ['Please send it ASAP.','Please send it as soon as possible.','Professional tone'],
 ['Thank you guys for attending.','Thank you for attending.','Professional tone'],
 ['The reason why we are experiencing delays is because of poor planning.','We are experiencing delays because of poor planning.','Redundancy'],
 ['We are conducting an assessment for the purpose of determining capacity.','We are conducting an assessment for determining capacity.','Conciseness'],
 ['We are in the process of reviewing the draft.','We are reviewing the draft.','Conciseness'],
 ['We are determining whether or not it works.','We are determining whether it works.','Conciseness'],
 ['She likes reading, writing and to swim.','She likes reading, writing and swimming.','Parallelism'],
 ['The color is right.','The colour is right.','Dialect'],
 ['The colour is right.','The color is right.','Dialect',{dialect:'en-US'}]
];for(const [input,expected,type,options] of optional)add('Optional writing','optional',input,expected,'Do not call valid style choices grammatical errors or bulk-apply them.',{type,options});
const review=[
 ['Because the system was unavailable.','Sentence fragment','The missing main clause is unknown; do not invent an action or actor.'],
 ['Walking to work, the rain soaked my clothes.','Misplaced modifier','The walker is unknown; do not assume the author was walking.'],
 ['This will effect productivity.','Word choice','Effect/affect can express different meanings; ask rather than choosing influence.'],
 ['We reviewed the departments overall performance.','Apostrophe','Singular versus plural ownership is not given.'],
 ["I don't have no information.",'Double negative','A logical double negative and negative concord express different intentions.'],
 ["I haven't received nothing.",'Double negative','Do not turn a possible positive logical meaning into a negative one.'],
 ['This is totally unacceptable.','Professional tone','Do not soften the author’s intensity into “a serious concern”.'],
 ['We face a number of various challenges.','Conciseness','Do not collapse variety and quantity into an assumed small number.']
];for(const [input,type,why] of review)add('Meaning review','review',input,input,why,{type});
const valid=[
 'They completed his assignments.', 'They submitted her reports.', 'I can contact myself through the test portal.',
 'The employees are working.', 'The company’s policy is clear.', 'Its important features are documented.',
 'He is an unusual student.', 'He is a university student.', 'She is an honest employee.',
 'This will effect change.', 'The committee have agreed.', 'The department have completed the review.',
 'None of them has submitted a report.', 'Each of the directors was asked.', 'The lack of communication between the teams has caused delays.',
 'The list of systems is ready.', 'The word employees is plural.', 'The manager who checks the systems has arrived.',
 'If everyone were ready, we could begin.', 'She insists that each person have access.',
 'The lack of equipment means the teams have to improvise.', 'The lack of systems that have backups is a risk.',
 'We need more better-trained employees.', 'What it is is a warning.',
 'We will proceed whether or not you agree.', 'Whether or not you agree, we will proceed.',
 'The server failed because the certificate expired.', 'The server failed, but we did not restart it.',
 'We may approve the request.', 'We must not approve the request.', 'Only Dwayne may approve the J$5,000 request.',
 'The deadline is Friday, not Monday.', 'The probability is 0.05, not 0.5.', 'I might agree if the cost falls below J$5 million.',
 'We can approve only two requests.', 'All applicants except two were approved.', 'The policy does not apply to children under 18.',
 'All of them agreed.', 'Yesterday, I wanted to go to work.', 'Their going to school surprised me.',
 'However we decide to proceed, we must agree.', 'Walking to work, I saw the rain.',
 'The API uses ERP, ASYCUDA, OAuth 2.0, HTTPS and SQL Server.', 'The software program uses SQL Server.',
 'Please contact Mr Teh about the report.', 'The data are consistent.', 'The data is consistent.',
 'Please consider the effect of the delay.', 'He explained the process to me.'
];for(const input of valid)add('Valid and semantic controls','unchanged',input,input,'Preserve correct grammar, facts, agency, scope and authorial choices.');
const protectedCases=[
 ['The label is "The employees is working."','The label is "The employees is working."'],
 ["The exact message was 'Please accomodate the request.'", "The exact message was 'Please accomodate the request.'"],
 ['He wrote “Yesterday, I go to work.” in the transcript.','He wrote “Yesterday, I go to work.” in the transcript.'],
 ['Use `monday` as the variable name.','Use `monday` as the variable name.'],
 ['```js\nconst monday = "teh";\n```','```js\nconst monday = "teh";\n```'],
 ['Visit https://example.com/teh/monday?color=1.','Visit https://example.com/teh/monday?color=1.'],
 ['Email monday@example.com.','Email monday@example.com.'],
 ['Open monday.com for the schedule.','Open monday.com for the schedule.'],
 ['The Department of Labor issued the notice.','The Department of Labor issued the notice.'],
 ['The Labour Party issued a statement.','The Labour Party issued a statement.',{dialect:'en-US'}],
 ['The Center for Health reviewed it.','The Center for Health reviewed it.'],
 ['The JSON value is {"color":"teh"}.','The JSON value is {"color":"teh"}.'],
 ['The log says "teh". Please accomodate the request.','The log says "teh". Please accommodate the request.'],
 ['Use `teh` as the key. The employees is ready.','Use `teh` as the key. The employees are ready.']
];for(const [input,expected,options] of protectedCases)add('Protected text','protected',input,expected,'Do not change quotations, code, identifiers, URLs, emails or proper names.',{options});
const bulk=[
 ['The employees is not required to pay J$5,000 before Friday.','The employees are not required to pay J$5,000 before Friday.'],
 ['The employees is permitted, but only Dwayne may approve 2 requests.','The employees are permitted, but only Dwayne may approve 2 requests.'],
 ['The employees is available if the cost is below 5.5 million.','The employees are available if the cost is below 5.5 million.'],
 ['The employees is working. Please repeat that again.','The employees are working. Please repeat that again.'],
 ['The employees is working. They completed his assignments.','The employees are working. They completed his assignments.'],
 ['The employees is working. Because the system was unavailable.','The employees are working. Because the system was unavailable.'],
 ['The employees is working. This is totally unacceptable.','The employees are working. This is totally unacceptable.'],
 ['The employees is working. The color is right.','The employees are working. The color is right.'],
 ['📝 The employees is working.\nThe meeting is on monday.','📝 The employees are working.\nThe meeting is on Monday.'],
 ['Please accomodate J$12,500 for 3 staff, not 30.','Please accommodate J$12,500 for 3 staff, not 30.']
];for(const [input,expected] of bulk)add('Bulk meaning invariants','bulk',input,expected,'Bulk fixes must preserve numbers, negation, obligation, permission, referents and optional advice.');
const gaps=[
 ['The report, which the directors reviewed, were approved.','The report, which the directors reviewed, was approved.','Subject–verb agreement'],
 ['She asked where was the server.','She asked where the server was.','Embedded question'],
 ['By Friday, I will completed the report.','By Friday, I will complete the report.','Modal verb'],
 ['Neither the manager nor the directors is available.','Neither the manager nor the directors are available.','Subject–verb agreement'],
 ['The system was repaired yesterday, he tested it.','The system was repaired yesterday. He tested it.','Run-on sentence'],
 ['We have been work on this since Monday.','We have been working on this since Monday.','Verb aspect'],
 ['He explained me the process.','He explained the process to me.','Verb complementation'],
 ['Had I knew, I would have waited.','Had I known, I would have waited.','Conditional tense'],
 ['She prevented me to enter.','She prevented me from entering.','Verb complementation'],
 ['He is used to work remotely.','He is used to working remotely.','Verb complementation']
];for(const [input,expected,type] of gaps)add('Coverage probes','error',input,expected,'Independent grammatical construction beyond the initial benchmark; retain a visible failure if unsupported.',{type,coverage:true});
add('Meaning review','review','It is important to note that the system failed.','It is important to note that the system failed.','Removing the author’s importance signal can lose emphasis and break sentence capitalisation.',{type:'Conciseness'});
for(const input of ['At this point in time in 2010, the team was ready.','In the process of writing the report, she found an error.','However we do it, we must document it.','It is not uncommon for tests to fail.','We need more better options.'])add('Valid and semantic controls','unchanged',input,input,'Do not change temporal anchoring, clause function, logical negation or quantity.');
root.ClearWriteRigorousCases=cases;if(typeof module!=='undefined')module.exports=cases;
})(globalThis);
