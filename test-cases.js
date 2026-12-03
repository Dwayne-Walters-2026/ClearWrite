(function(root){
'use strict';
const originalCases=[
 ['Spelling','Please accomodate the request.','Please accommodate the request.'],
 ['Subject–verb agreement','The employees is working.','The employees are working.'],
 ['Homophones','Their going to the meeting.',"They're going to the meeting."],
 ['Apostrophe','The companys policy is outdated.',"The company's policy is outdated."],
 ['Verb tense','Yesterday, I go to work.','Yesterday, I went to work.'],
 ['Double negative',"I don't have no information.","I don't have any information."],
 ['Redundancy','Please repeat that again.','Please repeat that.'],
 ['Article usage','He is an university student.','He is a university student.'],
 ['Capitalisation','The meeting is on monday.','The meeting is on Monday.'],
 ['Punctuation','However we cannot proceed.','However, we cannot proceed.'],
 ['Word choice','This will effect productivity.','This will affect productivity.'],
 ['Comparative','This solution is more better.','This solution is better.'],
 ['Pronoun agreement','They completed his assignments.','They completed their assignments.'],
 ['Preposition','We discussed about the issue.','We discussed the issue.'],
 ['Parallelism','She enjoys reading, writing and to swim.','She enjoys reading, writing and swimming.'],
 ['Word spacing','This is alot of work.','This is a lot of work.'],
 ['Modal verb','You should of called me.','You should have called me.'],
 ['Sentence fragment','Because the system was unavailable.','We stopped because the system was unavailable.'],
 ['Run-on sentence','The server failed we restarted it.','The server failed, so we restarted it.'],
 ['Misplaced modifier','Walking to work, the rain soaked my clothes.','While I was walking to work, the rain soaked my clothes.']
].map(([category,input,expected],i)=>({id:'U'+String(i+1).padStart(2,'0'),category,input,expected}));
const revisedPolicies={
 U06:{expectation:'manual',reason:'Negation intent must be confirmed; do not assume negative concord.'},
 U11:{expectation:'manual',reason:'Effect and affect can have different meanings.'},
 U13:{expectation:'unchanged',reason:'The assignments can legitimately belong to another person.'},
 U18:{expectation:'manual',reason:'Do not invent the missing actor or action.'},
 U19:{expectation:'replace',expected:'The server failed. We restarted it.',reason:'Separate clauses without adding a causal relationship.'},
 U20:{expectation:'manual',reason:'Do not assume who was walking.'}
};
const individual=originalCases.map(c=>{const policy=revisedPolicies[c.id];return {...c,originalExpected:c.expected,expected:policy?(policy.expected||c.input):c.expected,expectation:policy?.expectation||'replace',policyReason:policy?.reason||'Local correction or optional meaning-preserving advice.'};});
const comprehensive=`The Information Technology department have been experiencing alot of challenges over the past few months. Their are several issues that needs to be addressed inorder to improve the departments overall performance.

Last week, the management team meet to discuss the implementation of a new system. Each of the directors were asked to submit there recommendations by Friday, however none of them has submitted their reports.

The new system will allows employees to perform there duties more efficiently. Its important that all staff understands how the system works before it is implemented. We should of conducted a training session earlier, but due to unforeseen circumstances the training was postpone.

The project manager don't have sufficient resources to complete the project on time. Between you and I, the project could of been managed more better. The lack of communication between the teams have resulted in unnecessary delays.

In regards to the budget, we need to revert back to the original proposal. The reason why we are experiencing cost overruns is because of poor planning. At this point in time, we are currently reviewing all of the available options.

Please be advise that the meeting has been rescheduled to next week monday. Your required to bring all relevant documentations. If you have any questions please do not hesitate to contact myself.

We looks forward to recieve your feedback and working with you to ensure the successful implementation of this initiative.`;
const email=`Good afternoon Team,

I am writing to inform you guys that the reports was suppose to be submitted from last week. I haven't gotten nothing from some of you and this is totally unacceptable.

As per our discussion, everybody were expected to complete there assigned task. I need you all to get this done ASAP as I don't have the time to be chasing persons for these things.

Kindly ensure that all the outstanding informations are submitted no later than tomorrow, failure to do so will result in the matter being escalated.

Thanks in advanced for your usual co-operation.

Regards,
Senior Director, ICT`;
const clarity=`At this particular point in time, it is important to note that we are currently in the process of conducting an assessment for the purpose of determining whether or not the existing systems are capable of meeting the needs and requirements of the organisation.

Due to the fact that there are a number of various challenges, it is absolutely essential that we take the necessary steps in order to facilitate the successful implementation of the proposed solution.`;
const correct=`The organisation has prioritised the modernisation of its information technology infrastructure. The programme will strengthen data governance, improve service delivery and enhance operational efficiency.

The ICT Department is responsible for implementing cybersecurity controls, managing enterprise applications and maintaining the Ministry's network infrastructure.

The API facilitates data exchange between the ERP, ASYCUDA and other external platforms. The system uses SQL Server, OAuth 2.0, HTTPS and role-based access control.

Although the implementation presents several challenges, the project team remains committed to delivering the agreed outcomes within the approved budget.`;
const dialectPairs=[['Organisation','Organization'],['Colour','Color'],['Analyse','Analyze'],['Centre','Center'],['Programme','Program'],['Behaviour','Behavior'],['Travelling','Traveling'],['Labour','Labor'],['Defence','Defense'],['Prioritise','Prioritize']];
const samples={comprehensive,email,clarity,correct};
root.ClearWriteTestCases={individual,originalCases,samples,dialectPairs,source:'https://chatgpt.com/share/6b10a392-77a0-83ea-abf0-41d4be52e73e'};
if(typeof module!=='undefined')module.exports=root.ClearWriteTestCases;
})(globalThis);
