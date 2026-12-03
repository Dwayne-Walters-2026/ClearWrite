(function(root){
'use strict';
const rules=[];
function rule(id,re,replacement,type,category='Grammar',extra={}){rules.push({id,re,replacement,type,category,kind:'error',group:0,...extra});}
const words={teh:'the',recieve:'receive',recieved:'received',seperate:'separate',definately:'definitely',occured:'occurred',accomodate:'accommodate',untill:'until',wierd:'weird',sucessful:'successful',neccessary:'necessary',inorder:'in order'};
for(const [from,to] of Object.entries(words))rule('spell-'+from,new RegExp('\\b'+from+'\\b','gdi'),to,'Spelling','Spelling',{message:'Common spelling mistake.'});
rule('alot',/\balot\b/gdi,'a lot','Word spacing','Spacing',{message:'Write “a lot” as two words.'});
rule('modal-have',/\b(should|could|would) of\b/gdi,m=>m[1]+' have','Modal verb','Grammar',{message:'Use “have”, rather than “of”, after this modal verb.'});
rule('repeat-word',/\b(the|a|an|is|are|to|of|and|for|in)[ \t]+\1\b/gdi,m=>m[1],'Repeated word','Repetition',{message:'Remove the repeated word.'});
rule('pronoun-i',/\bi\b/gd,'I','Capitalisation','Capitalisation',{message:'Capitalise the pronoun “I”.'});
rule('weekday',/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gd,m=>m[0][0].toUpperCase()+m[0].slice(1),'Capitalisation','Capitalisation',{message:'Capitalise names of days of the week.'});
rule('spacing',/(?<=\S)[ \t]{2,}(?=\S)/gd,' ','Word spacing','Spacing',{message:'Use a single space between words.'});
const pluralFix={is:'are',was:'were',has:'have',needs:'need',understands:'understand',looks:'look',works:'work'};
rule('plural-agreement',/\b(employees|directors|reports|systems|teams|recommendations|issues|documents|options)[ \t]+(is|was|has|needs|understands|looks|works)\b/gdi,m=>pluralFix[m[2].toLowerCase()],'Subject–verb agreement','Grammar',{group:2,message:'Use a plural verb with this plural subject.'});
rule('relative-plural-agreement',/\b(issues|systems|reports|challenges|options)[ \t]+(?:that|which)[ \t]+(needs|is|was|has|works)\b/gdi,m=>pluralFix[m[2].toLowerCase()],'Subject–verb agreement','Grammar',{group:2,message:'This relative clause refers to a plural noun.'});
rule('each-everybody',/\b(?:Each of the[ \t]+(?:directors|employees|managers|staff|teams)|everybody|everyone|each person)[ \t]+(were|are|have)\b/gdi,m=>({were:'was',are:'is',have:'has'})[m[1].toLowerCase()],'Subject–verb agreement','Grammar',{group:1,message:'“Each”, “everybody” and “everyone” normally take a singular verb.'});
rule('all-staff',/\ball staff[ \t]+(understands|needs|has|is)\b/gdi,m=>pluralFix[m[1].toLowerCase()],'Subject–verb agreement','Grammar',{group:1,message:'Here, “all staff” refers to the staff members.'});
rule('lack-head',/\bThe lack of[ \t]+(?:[a-z]+[ \t]+){1,7}(have)\b/gdi,'has','Subject–verb agreement','Grammar',{group:1,message:'The subject is singular “lack”, rather than the intervening plural noun.'});
rule('collective-us',/\b(?:department|management team|project team)[ \t]+(have)\b/gdi,'has','Subject–verb agreement','Grammar',{group:1,dialect:'en-US',message:'American English usually treats this collective subject as singular. British collective agreement can differ.'});
rule('we-they-verb',/\b(we|they|you)[ \t]+(looks|needs|works|understands)\b/gdi,m=>pluralFix[m[2].toLowerCase()],'Subject–verb agreement','Grammar',{group:2,message:'Use the base verb with this subject.'});
rule('singular-dont',/\b(?:the[ \t]+(?:project manager|manager|director|employee)|he|she|it)[ \t]+(don't|don’t)\b/gdi,m=>m[1].includes('’')?'doesn’t':"doesn't",'Subject–verb agreement','Grammar',{group:1,message:'Use “doesn’t” with this singular subject.'});
rule('their-going',/\b(their)(?=[ \t]+going[ \t]+to[ \t]+(?:(?:the|a|our)[ \t]+)?(?:[a-z]+[ \t]+){0,3}(?:meeting|work|school|office|conference|training|class|event)[.!?](?:[ \t]|$))/gdi,"they're",'Homophones','Grammar',{group:1,message:'“They’re” means “they are”; “their” indicates possession.'});
rule('their-existential',/\b(their)(?=[ \t]+(?:are|is|were)[ \t]+(?:several|many|some|a|an|no|two|three)\b)/gdi,'there','Homophones','Grammar',{group:1,message:'Use “there” to introduce the existence of something.'});
rule('there-possessive',/\b(there)(?=[ \t]+(?:assigned[ \t]+)?(?:duties|recommendations|reports|tasks?|assignments|responsibilities|documents)\b)/gdi,'their','Homophones','Grammar',{group:1,message:'Use possessive “their” before the thing belonging to them.'});
rule('your-youre',/\b(your)(?=[ \t]+(?:required|expected|invited|welcome|supposed)[ \t]+to\b)/gdi,"you're",'Homophones','Grammar',{group:1,message:'“You’re” means “you are”.'});
rule('its-it-is',/\b(its)(?=[ \t]+(?:important|essential|necessary|clear)[ \t]+(?:that|to)\b)/gdi,"it's",'Apostrophe','Grammar',{group:1,message:'Use “it’s” for “it is”. Possessive “its” has no apostrophe.'});
rule('company-possessive',/\b(companys)(?=[ \t]+(?:overall[ \t]+)?(?:policy|performance|budget|strategy|mission|vision)\b)/gdi,"company's",'Apostrophe','Grammar',{message:'Use the possessive “company’s” before the thing belonging to it.'});
rule('department-possessive',/\bdepartments(?=[ \t]+overall[ \t]+performance\b)/gdi,"department's",'Apostrophe','Grammar',{kind:'review',reviewOnly:true,message:'If this refers to one department, use “department’s”. For multiple departments use “departments’”. Confirm the intended number.'});
rule('between-pronoun',/\bBetween[ \t]+(?:you|him|her|them|us)[ \t]+and[ \t]+(I)\b/gdi,'me','Pronoun usage','Grammar',{group:1,message:'Use the object pronoun “me” after “between”.',preserveCase:false});
// A plural department noun can be legitimate; never bulk-change it to a singular possessor.
const past={go:'went',meet:'met',come:'came',see:'saw',write:'wrote',send:'sent',submit:'submitted',work:'worked'};
rule('past-time',/\b(?:Yesterday|Last week|Last month),[ \t]+(?:I|we|they|he|she|the management team|the project team|the team)[ \t]+(go|meet|come|see|write|send|submit|work)\b/gdi,m=>past[m[1].toLowerCase()],'Verb tense','Grammar',{group:1,message:'This completed event is introduced by a past-time expression.'});
rule('negative-have-no',/\b(?:I|we|they|you)[ \t]+(?:don't|don’t|doesn't|doesn’t)[ \t]+have[ \t]+(no)\b/gdi,'any','Double negative','Grammar',{group:1,message:'For formal written English, use a single negative here.'});
rule('negative-anything',/\b(?:haven't|haven’t|hasn't|hasn’t)[ \t]+(?:gotten|received|seen)[ \t]+(nothing)\b/gdi,'anything','Double negative','Grammar',{group:1,message:'For formal written English, use “anything” after this negative verb.'});
rule('article-yoo',/\b(an)(?=[ \t]+(?:university|uniform|unicorn|unique|useful|European|one-time)\b)/gdi,'a','Article usage','Grammar',{group:1,message:'This word starts with a consonant sound, so use “a”.'});
rule('article-silent-h',/\b(a)(?=[ \t]+(?:hour|honour|honor|honest|heir)\b)/gdi,'an','Article usage','Grammar',{group:1,message:'The initial h is silent here; use “an”.'});
rule('however-comma',/(?:^|[.!?\n][ \t]*)(However)(?=[ \t]+(?:we|they|I|you|he|she|it)[ \t]+(?:cannot|can't|can’t|can|will|must|should|have|has|do|does|are|is)\b)/gdi,'However,','Punctuation','Grammar',{group:1,message:'Add a comma after the introductory “However”.'});
rule('however-splice',/,[ \t]+however(?=[ \t]+(?:none|we|they|I|you|he|she|it)\b)/gdi,'; however,','Punctuation','Grammar',{message:'Use a semicolon between these clauses and a comma after “however”.'});
rule('failure-splice',/,[ \t]+failure to do so\b/gdi,'. Failure to do so','Punctuation','Grammar',{message:'Separate this new independent clause with a full stop.'});
rule('question-intro',/(\bIf you have any questions)(?=[ \t]+please\b)/gdi,m=>m[1]+',','Punctuation','Grammar',{group:1,message:'Separate this introductory conditional clause with a comma.'});
rule('effect-influence',/\b(effect)(?=[ \t]+(?:productivity|efficiency|performance|morale)\b)/gdi,'affect','Word choice','Grammar',{group:1,kind:'review',reviewOnly:true,message:'If you mean “influence”, use “affect”. “Effect” can mean “bring about”; confirm your intended meaning.'});
rule('comparative',/\bmore[ \t]+(better|worse)\b/gdi,m=>m[1],'Comparative','Grammar',{message:'“Better” and “worse” are already comparative; omit “more”.'});
rule('pronoun-referent',/\bThey[ \t]+(?:completed|submitted|finished)[ \t]+(his|her)(?=[ \t]+(?:assignments|reports|tasks|work)\b)/gdi,'their','Pronoun agreement','Clarity',{group:1,kind:'review',reviewOnly:true,message:'This sentence may already be correct. Use “their” only if the work belongs to the people referred to as “they”; this changes the referent.'});
rule('discuss-about',/\b(discuss(?:ed|ing)?)[ \t]+about\b/gdi,m=>m[1],'Preposition','Grammar',{message:'“Discuss” takes a direct object; omit “about”.'});
const gerund={swim:'swimming',run:'running',write:'writing',read:'reading',work:'working',dance:'dancing',sing:'singing',walk:'walking',travel:'travelling'};
rule('parallel-gerunds',/\b(?:enjoys?|likes?)[ \t]+[a-z]+ing,[ \t]+[a-z]+ing[ \t]+and[ \t]+(to (swim|run|write|read|work|dance|sing|walk|travel))\b/gdi,(m,o)=>m[2].toLowerCase()==='travel'&&o.dialect==='en-US'?'traveling':gerund[m[2].toLowerCase()],'Parallelism','Grammar',{group:1,message:'Keep the coordinated activities in the same grammatical form.'});
rule('fragment-because',/(?:^|[.!?\n][ \t]*)(Because[ \t]+[^.!?\n,;:]{1,140}[.!?])(?=[ \t]*(?:$|\n|[A-Z]))/gd,m=>'We stopped '+m[1][0].toLowerCase()+m[1].slice(1),'Sentence fragment','Grammar',{group:1,kind:'review',reviewOnly:true,message:'This “because” clause needs a main clause in formal prose. This example adds “We stopped”; use it only if that action is accurate, or write your own main clause.'});
rule('runon-restart',/\b((?:The|A)[ \t]+(?:server|system|application|service)[ \t]+(?:failed|crashed|stopped))[ \t]+((?:we|they|I)[ \t]+(?:restarted|rebooted|restored)[ \t]+it)\b/gdi,m=>m[1]+', so '+m[2],'Run-on sentence','Grammar',{kind:'review',reviewOnly:true,message:'These independent clauses need separation. This proposed “so” implies consequence; confirm that relationship, or separate them with a full stop.'});
rule('dangling-walking',/(?:^|[.!?\n][ \t]*)(Walking to (?:work|school|the office))(?=,[ \t]+the[ \t]+(?:rain|wind|storm)[^.!?\n]{0,100}\bmy\b)/gd,m=>'While I was '+m[1][0].toLowerCase()+m[1].slice(1),'Misplaced modifier','Grammar',{group:1,kind:'review',reviewOnly:true,message:'The opening currently makes the weather the walker. This rewrite assumes you were walking; confirm that meaning before accepting.'});
const base={allows:'allow',enables:'enable',works:'work',performs:'perform',provides:'provide',supports:'support'};
rule('modal-base',/\b(?:will|can|could|should|must|may)[ \t]+(allows|enables|works|performs|provides|supports)\b/gdi,m=>base[m[1].toLowerCase()],'Modal verb','Grammar',{group:1,message:'Use the base verb after a modal verb.'});
rule('passive-participle',/\b(?:was|were|is|are|been|be)[ \t]+(postpone|advise)(?=[ \t,.!?;:]|$)/gdi,m=>({postpone:'postponed',advise:'advised'})[m[1].toLowerCase()],'Verb tense','Grammar',{group:1,message:'Use the past participle in this passive construction.'});
rule('supposed',/\b(?:was|were|is|are)[ \t]+(suppose)(?=[ \t]+to\b)/gdi,'supposed','Verb tense','Grammar',{group:1,message:'Use “supposed to” in this construction.'});
rule('forward-gerund',/\blook(?:s|ing)?[ \t]+forward[ \t]+to[ \t]+(recieve|receive)\b/gdi,'receiving','Parallelism','Grammar',{group:1,message:'Here “to” is a preposition; follow it with “receiving”.'});
rule('information-count',/\b(informations|documentations)\b/gdi,m=>m[1].slice(0,-1),'Word choice','Grammar',{message:'“Information” and “documentation” are normally uncountable in this context.'});
rule('information-verb',/\b(?:information|documentation)[ \t]+(are|were|have)\b/gdi,m=>({are:'is',were:'was',have:'has'})[m[1].toLowerCase()],'Subject–verb agreement','Grammar',{group:1,message:'Use a singular verb with this uncountable noun.'});
rule('contact-reflexive',/\bcontact[ \t]+(myself)\b/gdi,'me','Pronoun usage','Grammar',{group:1,message:'Use “me” as the object of “contact” here.'});
rule('advance',/\bin[ \t]+(advanced)(?=[ \t]+for\b)/gdi,'advance','Word choice','Grammar',{group:1,message:'The expression is “in advance”.'});
const improve=(id,re,replacement,type,message,extra={})=>rule(id,re,replacement,type,'Clarity',{kind:'improvement',message,...extra});
improve('repeat-again',/\brepeat[ \t]+(that|it)[ \t]+again\b/gdi,m=>'repeat '+m[1],'Redundancy','“Repeat” already conveys doing or saying something again.');
improve('in-order',/\bin order to\b/gdi,'to','Conciseness','A shorter alternative, if it fits your meaning.');
improve('due-fact',/\bdue to the fact that\b/gdi,'because','Conciseness','A shorter alternative, if it fits your meaning.');
improve('revert-back',/\brevert[ \t]+back\b/gdi,'revert','Redundancy','“Revert” already means to return to an earlier state.');
improve('in-regards',/\bin regards to\b/gdi,'regarding','Word choice','A concise formal alternative.');
improve('point-time',/\bat this (?:particular )?point in time\b/gdi,'now','Conciseness','Consider a shorter expression of time.');
improve('important-note',/\bit is important to note that[ \t]+/gdi,'','Conciseness','Consider removing this introductory filler.');
improve('process',/\bin the process of[ \t]+/gdi,'','Conciseness','Consider omitting this phrase if the ongoing aspect is already clear.');
improve('purpose',/\bfor the purpose of\b/gdi,'for','Conciseness','Consider the shorter “for”.');
improve('whether-or-not',/\bwhether or not\b/gdi,'whether','Conciseness','“Or not” is often unnecessary here.');
improve('number-various',/\ba number of various\b/gdi,'several','Conciseness','Avoid overlapping descriptions of quantity and variety.');
improve('absolutely-essential',/\babsolutely essential\b/gdi,'essential','Conciseness','“Essential” already conveys necessity.');
improve('currently-reviewing',/\bcurrently reviewing\b/gdi,'reviewing','Conciseness','The present progressive already conveys current activity.');
improve('all-of',/\ball of the\b/gdi,'all the','Conciseness','Consider this shorter equivalent.');
improve('reason-because',/\bThe reason why (we are [^.!?;\n]{1,80}) is because of ([^.!?;\n]{1,80})/gd,m=>m[1]+' because of '+m[2],'Redundancy','Optional: state the situation and cause directly, if this preserves your intended emphasis.');
improve('tone-guys',/\byou guys\b/gdi,'you','Professional tone','Optional: use a neutral address for a professional audience.');
improve('tone-asap',/\bASAP\b/gd,'as soon as possible','Professional tone','Optional: spell out the phrase, or use a specific deadline.',{preserveCase:false});
improve('tone-unacceptable',/\btotally unacceptable\b/gdi,'a serious concern','Professional tone','Optional: this softens the tone. Accept only if that is your intent.',{reviewOnly:true});
const pairs=[['organisation','organization'],['colour','color'],['analyse','analyze'],['centre','center'],['behaviour','behavior'],['travelling','traveling'],['labour','labor'],['defence','defense'],['prioritise','prioritize']];
function casing(original,replacement){if(!replacement)return replacement;if(/^[A-Z][A-Z\s'’-]*$/.test(original)&&original.length>1)return replacement.toUpperCase();return /^[A-Z]/.test(original)?replacement[0].toUpperCase()+replacement.slice(1):replacement;}
function check(text,options={}){
 if(typeof text!=='string')throw Error('Expected text.');
 const dictionary=new Set((options.dictionary||[]).map(x=>x.toLocaleLowerCase('en-GB'))),categories=options.categories;
 const out=[];
 function append(r,m,replacement){const indices=m.indices[r.group];if(!indices)return;const original=text.slice(...indices);if((r.category==='Spelling'||r.type==='Dialect')&&dictionary.has(original.toLocaleLowerCase('en-GB')))return;replacement=r.preserveCase===false?replacement:casing(original,replacement);if(original===replacement)return;out.push({start:indices[0],end:indices[1],original,replacement,category:r.category,type:r.type,kind:r.kind,reviewOnly:!!r.reviewOnly,ruleId:r.id,message:r.message||'Review this construction.'});}
 for(const r of rules){if(categories&&!categories.includes(r.category)||r.dialect&&options.dialect!==r.dialect)continue;for(const m of text.matchAll(r.re)){
  if(r.id==='plural-agreement'){const prefix=text.slice(Math.max(0,m.index-180),m.index);if(/(?:each|every one|none) of the[ \t]+$/i.test(prefix)||/\b(?:lack|list|collection|set|group|series|range|level|quality) of[ \t]+[^.!?\n]{0,150}$/i.test(prefix))continue;}
  const replacement=typeof r.replacement==='function'?r.replacement(m,options):r.replacement;append(r,m,replacement);}}
 if(options.dialectSuggestions!==false&&(!categories||categories.includes('Clarity'))){
  const dialect=options.dialect==='en-US'?'en-US':'en-GB';
  for(const [gb,us] of pairs){const from=dialect==='en-US'?gb:us,to=dialect==='en-US'?us:gb;const r={id:'dialect-'+gb,re:new RegExp('\\b'+from+'\\b','gdi'),group:0,category:'Clarity',type:'Dialect',kind:'improvement',message:'Optional '+(dialect==='en-US'?'American':'British')+' English consistency. Both spellings are valid; preserve proper names and quotations.'};for(const m of text.matchAll(r.re))append(r,m,to);}
  // “Program” is also correct British English for software; only suggest this pair with a non-software modifier.
  const from=dialect==='en-US'?'programme':'program',to=dialect==='en-US'?'program':'programme';
  const r={id:'dialect-programme',re:new RegExp('\\b(?:training|community|education|tourism)[ \\t]+('+from+')\\b','gdi'),group:1,category:'Clarity',type:'Dialect',kind:'improvement',message:'Optional dialect consistency for this non-software programme.'};for(const m of text.matchAll(r.re))append(r,m,to);
 }
 const priority=i=>i.kind==='error'?0:i.kind==='improvement'?1:2;
 out.sort((a,b)=>priority(a)-priority(b)||a.start-b.start||b.end-a.end);const occupied=new Uint8Array(text.length),result=[];
 for(const issue of out){let overlap=false;for(let i=issue.start;i<issue.end;i++)if(occupied[i]){overlap=true;break;}if(!overlap){result.push(issue);occupied.fill(1,issue.start,issue.end);}}
 return result.sort((a,b)=>a.start-b.start);
}
function apply(text,issue){if(!Number.isInteger(issue.start)||!Number.isInteger(issue.end)||issue.start<0||issue.end<issue.start||text.slice(issue.start,issue.end)!==issue.original)throw Error('Text changed; check again.');return text.slice(0,issue.start)+issue.replacement+text.slice(issue.end);}
function applyAllCompatible(text,options={}){const applied=[];for(let pass=0;pass<10;pass++){const fixes=check(text,options).filter(i=>i.kind==='error'&&!i.reviewOnly);if(!fixes.length)break;for(const issue of fixes.slice().reverse())text=apply(text,issue);applied.push(...fixes);}return {text,applied,remaining:check(text,options)};}
root.ClearWriteEngine={check,apply,applyAllCompatible};if(typeof module!=='undefined')module.exports=root.ClearWriteEngine;
})(globalThis);
