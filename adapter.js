(()=>{
'use strict';
const LIMIT=20000;
const blockTags=new Set(['ADDRESS','ARTICLE','ASIDE','BLOCKQUOTE','DIV','DL','DT','DD','FIGCAPTION','FIGURE','FOOTER','H1','H2','H3','H4','H5','H6','HEADER','HR','LI','MAIN','NAV','OL','P','PRE','SECTION','TABLE','TR','TD','TH','UL']);
function field(node){let el=node instanceof Element?node:node?.parentElement;if(!el)return null;if(el.matches('textarea,input'))return el;
 let root=null;while(el&&el!==document.documentElement){if(el.getAttribute('contenteditable')==='false')return root;if(el.hasAttribute('contenteditable')&&el.isContentEditable)root=el;el=el.parentElement;}return root;
}
function eligible(el){
 if(!el?.isConnected||el.disabled||el.readOnly||el.getAttribute('aria-readonly')==='true'||el.getAttribute('aria-disabled')==='true'||el.closest('[data-clearwrite="off"], [inert], [hidden]'))return false;
 const autocomplete=(el.getAttribute('autocomplete')||'').toLowerCase().split(/\s+/);
 if(autocomplete.some(x=>/^(cc-|.*password$|one-time-code$)/.test(x)))return false;
 if(/password|passcode|secret|credit.?card|card.?number|\bcvv\b|\bcvc\b|one.?time|\botp\b|\bssn\b/i.test([el.id,el.getAttribute('name'),el.getAttribute('aria-label')].join(' ')))return false;
 if(el instanceof HTMLInputElement)return ['text','search'].includes(el.type);
 return el instanceof HTMLTextAreaElement||el.isContentEditable;
}
function model(el){
 if(!eligible(el))return {text:'',segments:[],tooLong:false};
 if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)return {text:el.value.slice(0,LIMIT+1),segments:[],tooLong:el.value.length>LIMIT};
 const segments=[];let text='',nodes=0,tooLong=false;
 const boundary=()=>{if(text&&!text.endsWith('\n'))text+='\n';};
 function walk(node){if(tooLong)return;if(++nodes>10000){tooLong=true;return;}
  if(node.nodeType===Node.TEXT_NODE){const start=text.length;const value=node.data.slice(0,LIMIT+1-text.length);text+=value;segments.push({node,start,end:text.length});if(text.length>LIMIT)tooLong=true;return;}
  if(!(node instanceof Element))return;
  if(node!==el&&(node.getAttribute('contenteditable')==='false'||node.matches('script,style,noscript,code,pre,kbd,samp,[data-clearwrite="off"],[hidden],[aria-hidden="true"]'))){boundary();return;}
  const style=getComputedStyle(node);if(style.display==='none'||style.visibility==='hidden'){boundary();return;}
  if(node.tagName==='BR'){text+='\n';return;}
  const block=node!==el&&blockTags.has(node.tagName);if(block)boundary();for(const child of node.childNodes)walk(child);if(block)boundary();
 }
 walk(el);return {text,segments,tooLong:tooLong||text.length>LIMIT};
}
function rangeFor(m,issue){if(issue.start===issue.end){const segment=m.segments.find(s=>issue.start>=s.start&&issue.start<=s.end);if(!segment)return null;const r=document.createRange();r.setStart(segment.node,issue.start-segment.start);r.collapse(true);return r;}const first=m.segments.find(s=>issue.start>=s.start&&issue.start<s.end);const last=m.segments.find(s=>issue.end>s.start&&issue.end<=s.end);if(!first||!last||m.text.slice(issue.start,issue.end).includes('\n'))return null;const range=document.createRange();range.setStart(first.node,issue.start-first.start);range.setEnd(last.node,issue.end-last.start);return range;}
function canReplace(el,m,issue){if(typeof issue.replacement!=='string'||issue.action==='manual')return false;if(!eligible(el)||m.tooLong)return false;if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)return true;const r=rangeFor(m,issue);return !!r&&r.startContainer===r.endContainer;}
function select(el,m,issue){el.focus({preventScroll:true});if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)el.setSelectionRange(issue.start,issue.end);else{const r=rangeFor(m,issue);if(!r)return false;const selection=getSelection();selection.removeAllRanges();selection.addRange(r);}return true;}
function signature(el){return el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement?el.value:el.innerHTML;}
function replace(el,expected,issue){
 if(typeof issue.replacement!=='string'||issue.action==='manual')throw Error('This finding needs manual review; no replacement is provided.');
 if(!eligible(el))throw Error('This field is no longer editable.');
 const m=model(el);if(m.tooLong||m.text!==expected||m.text.slice(issue.start,issue.end)!==issue.original)throw Error('The draft changed. Review the refreshed suggestion.');
 if(!canReplace(el,m,issue))throw Error('This suggestion spans formatting. Edit it manually to preserve formatting.');
 if((el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)&&el.maxLength>=0&&expected.length-issue.original.length+issue.replacement.length>el.maxLength)throw Error('This correction exceeds the field’s character limit.');
 select(el,m,issue);const before=signature(el);
 const preflight=new InputEvent('beforeinput',{bubbles:true,composed:true,cancelable:true,inputType:'insertReplacementText',data:issue.replacement});
 if(!el.dispatchEvent(preflight))throw Error('The website blocked this correction.');
 if(signature(el)!==before||!eligible(el))throw Error('The website changed the draft. Check again.');
 select(el,m,issue);let inputSeen=false;const beforeEvents=[];
 const track=e=>{if(e.target===el||el.contains(e.target))inputSeen=true;};
 const cancellation=e=>beforeEvents.push(e);
 el.addEventListener('input',track,true);el.addEventListener('beforeinput',cancellation,true);
 try{document.execCommand('insertText',false,issue.replacement);}finally{el.removeEventListener('input',track,true);el.removeEventListener('beforeinput',cancellation,true);}
 // Only plain fields have a safe fallback; rich text uses the native editor transaction.
 if(beforeEvents.some(e=>e.defaultPrevented)&&signature(el)===before)throw Error('The website blocked this correction.');
 let native=true;
 if(signature(el)===before){
  native=false;
  if(!(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement))throw Error('This editor did not accept the correction. Please edit it manually.');
  if(signature(el)!==before)throw Error('The website changed the draft. Check again.');
  const value=ClearWriteEngine.apply(expected,issue),proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.setSelectionRange(issue.start+issue.replacement.length,issue.start+issue.replacement.length);
 }
 if(!inputSeen)el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertReplacementText',data:issue.replacement}));
 const after=signature(el),afterText=model(el).text;
 if(afterText!==ClearWriteEngine.apply(expected,issue))throw Error('The website changed the result. Please review the draft.');
 return {element:el,before,after,beforeText:expected,afterText,native,start:issue.start,original:issue.original,replacement:issue.replacement};
}
function replaceMany(el,expected,requested){
 const m=model(el);if(m.tooLong||m.text!==expected||!eligible(el))throw Error('The draft changed. Check again.');
 const fixes=requested.filter(i=>i.kind==='error'&&!i.reviewOnly&&canReplace(el,m,i));
 if(!fixes.length)throw Error('No compatible safe fixes are available.');
 const before=signature(el),entries=[];let appliedCount=0,error=null;
 if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement){let text=expected;for(const issue of fixes.slice().sort((a,b)=>b.start-a.start))text=ClearWriteEngine.apply(text,issue);const entry=replace(el,expected,{start:0,end:expected.length,original:expected,replacement:text});entries.push(entry);appliedCount=fixes.length;}
 else{
  const groups=new Map();for(const issue of fixes){const node=rangeFor(m,issue).startContainer;if(!groups.has(node))groups.set(node,[]);groups.get(node).push(issue);}
  const patches=[...groups.values()].map(list=>{list.sort((a,b)=>a.start-b.start);const start=list[0].start,end=list.at(-1).end,original=expected.slice(start,end);let replacement=original;for(const issue of list.slice().reverse())replacement=ClearWriteEngine.apply(replacement,{...issue,start:issue.start-start,end:issue.end-start});return {start,end,original,replacement,count:list.length};}).sort((a,b)=>b.start-a.start);
  let current=expected;for(const patch of patches){try{const entry=replace(el,current,patch);entries.push(entry);appliedCount+=patch.count;current=model(el).text;}catch(e){if(!entries.length)throw e;error=e.message;break;}}
 }
 return {element:el,before,after:signature(el),entries,appliedCount,error};
}
function undo(record){
 const el=record?.element;if(!record||!eligible(el)||signature(el)!==record.after)throw Error('Undo is unavailable because the draft changed.');
 if(record.entries){for(const entry of record.entries.slice().reverse()){try{undo(entry);}catch(e){if(signature(el)===record.before)return;throw e;}}if(signature(el)!==record.before)throw Error('The editor could not fully undo the batch.');return;}
 el.focus({preventScroll:true});
 const event=new InputEvent('beforeinput',{bubbles:true,composed:true,cancelable:true,inputType:'historyUndo'});if(!el.dispatchEvent(event))throw Error('The website blocked undo.');
 if(signature(el)!==record.after)throw Error('The draft changed.');
 if(record.native){document.execCommand('undo');if(signature(el)===record.before){el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'historyUndo'}));return;}throw Error('The editor could not undo this correction. Please review the draft.');}
 const proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,record.before);el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'historyUndo'}));el.setSelectionRange(record.start,record.start+record.original.length);
}
globalThis.ClearWriteAdapter={LIMIT,field,eligible,model,rangeFor,canReplace,select,signature,replace,replaceMany,undo};
})();
