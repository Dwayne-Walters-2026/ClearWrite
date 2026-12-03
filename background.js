'use strict';
importScripts('preferences.js');
const PREF_KEY='clearwritePreferences';
const ready=chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
let queue=Promise.resolve();
async function load(){await ready;const value=await chrome.storage.local.get(PREF_KEY);return ClearWritePreferences.clean(value[PREF_KEY]);}
const pattern=origin=>{const u=new URL(origin);return `${u.protocol}//${u.hostname}/*`;};
async function sync(settings){
 const wanted=[];
 for(const origin of settings.autoSites){if(settings.excludedSites.includes(origin))continue;if(await chrome.permissions.contains({origins:[pattern(origin)]}))wanted.push({id:'cw-'+encodeURIComponent(origin),matches:[pattern(origin)],js:['auto.js','engine.js','adapter.js','preferences.js','settings.js','service-client.js','content.js'],runAt:'document_idle',persistAcrossSessions:true});}
 const existing=await chrome.scripting.getRegisteredContentScripts();
 const desired=new Set(wanted.map(x=>x.id));
 const remove=existing.filter(x=>x.id.startsWith('cw-')&&!desired.has(x.id)).map(x=>x.id);
 if(remove.length)await chrome.scripting.unregisterContentScripts({ids:remove});
 const ids=new Set(existing.map(x=>x.id));const add=wanted.filter(x=>!ids.has(x.id));if(add.length)await chrome.scripting.registerContentScripts(add);
}
async function broadcast(settings){const tabs=await chrome.tabs.query({});await Promise.allSettled(tabs.map(tab=>chrome.tabs.sendMessage(tab.id,{type:'settings:changed',settings})));}
// Extension practice/settings pages may have sender.tab; origin is the actual security boundary.
function extensionPage(sender){return sender.id===chrome.runtime.id&&sender.url?.startsWith(chrome.runtime.getURL(''));}
chrome.runtime.onMessage.addListener((msg,sender,send)=>{
 if(!msg||!['settings:get','settings:patch','settings:word'].includes(msg.type))return;
 const operation=queue.then(async()=>{
  if(sender.id!==chrome.runtime.id)throw Error('Unknown sender.');
  let settings=await load();
  if(msg.type==='settings:word'){
   if(!ClearWritePreferences.word(msg.word))throw Error('Add one word, up to 64 letters.');
   settings=ClearWritePreferences.clean({...settings,dictionary:[...settings.dictionary,msg.word.toLocaleLowerCase('en-GB')]});
  }
  if(msg.type==='settings:patch'){
   if(!extensionPage(sender))throw Error('Use extension settings to change preferences.');
   const patch=msg.patch;if(!patch||typeof patch!=='object')throw Error('Invalid preferences.');
   settings=ClearWritePreferences.clean({...settings,...patch});
   for(const origin of settings.autoSites)if(!await chrome.permissions.contains({origins:[pattern(origin)]}))throw Error('Allow access to this site first.');
  }
  if(msg.type!=='settings:get'){await chrome.storage.local.set({[PREF_KEY]:settings});await sync(settings);await broadcast(settings);}
  return settings;
 });
 queue=operation.catch(()=>{});operation.then(settings=>send({ok:true,settings}),e=>send({ok:false,error:e.message}));return true;
});
function reconcile(){queue=queue.then(async()=>{const s=await load();const allowed=[];for(const origin of s.autoSites)if(await chrome.permissions.contains({origins:[pattern(origin)]}))allowed.push(origin);s.autoSites=allowed;await chrome.storage.local.set({[PREF_KEY]:s});await sync(s);await broadcast(s);}).catch(e=>console.warn('ClearWrite settings reconciliation failed:',e.message));}
chrome.runtime.onInstalled.addListener(reconcile);chrome.runtime.onStartup.addListener(reconcile);chrome.permissions.onRemoved.addListener(reconcile);

importScripts('service-worker.js');
