(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.ClearWriteEngine;
const escape=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function prepare(text,settings={}){const spans=E.protectedRanges(text);for(const re of [/\b[A-Z][A-Z0-9]{1,}\b/gd,/\bSELECT\s+[\s\S]*?;/gdi,/\bdbo\.[A-Za-z0-9_]+\b/gd])for(const m of text.matchAll(re))spans.push([m.index,m.index+m[0].length]);for(const word of settings.dictionary||[])for(const m of text.matchAll(new RegExp('\\b'+escape(word)+'\\b','gdi')))spans.push([m.index,m.index+m[0].length]);const characters=text.split('');for(const [start,end] of spans)for(let n=start;n<end;n++)if(!/[\r\n]/.test(characters[n]))characters[n]=' ';return {text:characters.join(''),spans};}
function signature(text){text=text.toLowerCase().replace(/can['’]t/g,'cannot').replace(/won['’]t/g,'will not').replace(/don['’]t/g,'do not').replace(/doesn['’]t/g,'does not').replace(/didn['’]t/g,'did not').replace(/isn['’]t/g,'is not');return (text.match(/\b(?:not|no|never|cannot|may|might|must|should|will|would|can|could|only|except|unless|if|above|below|before|after|because|so|his|her|their|my|our|your|its|i|me|we|us|he|him|she|they|them)\b|\d[\d,.%]*/g)||[]).join('|');}
function normalize(text,result,settings={}){
 if(!result||!Array.isArray(result.matches))throw Error('Malformed grammar response.');
 const prepared=prepare(text,settings),local=E.check(text,settings),findings=[];
 for(const m of text.matchAll(/\b(employees|users|directors|officers|customers)(?=[ \t]+(?:credentials|passwords?|accounts?)\b)/gdi))local.push({start:m.index,end:m.index+m[0].length,original:m[0],replacement:null,category:'Grammar',type:'Apostrophe',kind:'review',reviewOnly:true,action:'manual',ruleId:'ownership-review',message:'Confirm singular or plural ownership and add the appropriate apostrophe manually.'});
 for(const m of result.matches.slice(0,200)){
  const start=m.offset,end=start+m.length;if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>text.length||prepared.spans.some(([a,b])=>start<b&&end>a))continue;
  if(local.some(i=>i.action==='manual'&&start<i.end&&end>i.start))continue;
  const original=text.slice(start,end),id=String(m.rule?.id||'UNKNOWN'),categoryId=String(m.rule?.category?.id||''),issueType=String(m.rule?.issueType||'');
  if(id==='AFFECT_EFFECT'||id==='WHETHER')continue;
  if(id==='ENGLISH_WORD_REPEAT_RULE'&&/^(?:is is|are are)$/i.test(original))continue;
  if(/CONJUNCTIVE_LINKING_ADVERB_COMMA/.test(id)&&/^However$/i.test(original)&&/^[^.!?\n]*,/.test(text.slice(end)))continue;
  if(/\b(?:Mr|Mrs|Ms|Dr|Professor|Sir|Dame)\.?[ \t]+$/i.test(text.slice(0,start)))continue;
  let kind=/style|register|locale-violation|typographical/.test(issueType)||/STYLE|REDUNDANCY|TYPOGRAPHY|WHITESPACE/.test(categoryId+' '+id)?'improvement':'error';
  let category=/TYPOS/.test(categoryId)||issueType==='misspelling'?'Spelling':/CASING/.test(categoryId)?'Capitalisation':kind==='improvement'?'Clarity':'Grammar';
  let type=category==='Spelling'?'Spelling':/PUNCTUATION/.test(categoryId)?'Punctuation':category==='Capitalisation'?'Capitalisation':kind==='improvement'?'Writing improvement':'Grammar';
  const alternatives=(m.replacements||[]).filter(x=>typeof x?.value==='string'&&x.value.length<=20000).map(x=>x.value);let replacement=alternatives[0]??null,manual=replacement===null;
  if(/^(?:colo[u]?r|organi[sz]ation|prioriti[sz](?:e|es)|licen[cs]e|labo[u]?r|analy[sz]e|cent(?:er|re)|behavio[u]?r|travel(?:l)?ing|defen[cs]e|authori[sz]ed)$/i.test(original)&&category==='Spelling'){kind='improvement';category='Clarity';type='Dialect';if(settings.dialectSuggestions===false)continue;}
  if(/\bneither of\b/i.test(text)&&/\b(?:are|is)\b/i.test(original)){kind='improvement';category='Clarity';type='Formal usage';}
  if(/WHITESPACE|DOUBLE_SPACE/.test(id)){kind='improvement';category='Clarity';type='Spacing';}
  if(replacement!==null&&signature(text)!==signature(text.slice(0,start)+replacement+text.slice(end)))manual=true;
  if(/POSSESSIVE|APOSTROPHE|DANGLING|FRAGMENT/.test(id))manual=true;
  if(category==='Spelling'&&/^[A-Z][a-z]/.test(original)&&start>0&&/[A-Za-z][ \t]+$/.test(text.slice(0,start)))manual=true;
  if(type==='Dialect'&&/^[A-Z]/.test(original)&&(start>0&&!/[.!?\n][ \t]*$/.test(text.slice(0,start))||/^[ \t]+[A-Z][a-z]+\b/.test(text.slice(end))))continue;
  if(id==='IT_IS'&&/^it['’]s$/i.test(original)&&replacement==='its'&&/^[ \t]+(?:capacity|policy|name|password|credentials|performance|status|purpose)\b/i.test(text.slice(end))){manual=false;category='Grammar';type='Apostrophe';}
  if(settings.categories&&!settings.categories.includes(category))continue;
  findings.push({start,end,original,replacement:manual?null:replacement,category,type,kind:manual?'review':kind,reviewOnly:manual,action:manual?'manual':'replace',ruleId:'LT:'+id,source:'LanguageTool',message:manual?'Review manually: '+String(m.message||'Check this passage.')+' No replacement is applied because meaning or interpretation may change.':String(m.message||'Review this construction.')});
 }
 // The tested offline guards take priority; the service supplies broader, non-overlapping findings.
 const merged=[...local.map(i=>({...i,source:'ClearWrite offline'})),...findings];const selected=[];for(const i of merged)if(!selected.some(j=>i.start<j.end&&i.end>j.start))selected.push(i);return selected.sort((a,b)=>a.start-b.start);
}
root.ClearWriteProvider={prepare,normalize,signature};if(typeof module!=='undefined')module.exports=root.ClearWriteProvider;
})(globalThis);
