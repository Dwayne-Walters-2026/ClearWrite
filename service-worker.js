'use strict';
importScripts('engine.js','provider-adapter.js');
const SERVICE_KEY='clearwriteService';const serviceRequests=new Map();
function serviceOrigin(value){try{const u=new URL(value);return u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)&&u.origin===value?u.origin:null;}catch{return null;}}
function publicService(c={}){return {enabled:!!c.enabled,origin:c.origin||'http://127.0.0.1:8765',paired:!!c.token,autoCheck:!!c.autoCheck};}
async function serviceConfig(){await ready;return (await chrome.storage.local.get(SERVICE_KEY))[SERVICE_KEY]||{};}
chrome.runtime.onMessage.addListener((msg,sender,send)=>{
 if(!msg||!['service:configure','service:status','service:forget','service:check','service:cancel'].includes(msg.type))return;
 (async()=>{
  if(sender.id!==chrome.runtime.id)throw Error('Unknown sender.');
  const key=sender.tab?.id??'extension-page';
  if(msg.type==='service:cancel'){serviceRequests.get(key)?.abort();return {ok:true};}
  if(msg.type==='service:status')return {ok:true,service:publicService(await serviceConfig())};
  if(msg.type==='service:forget'){if(!extensionPage(sender))throw Error('Use Settings to disconnect.');await chrome.storage.local.remove(SERVICE_KEY);for(const c of serviceRequests.values())c.abort();return {ok:true,service:publicService()};}
  if(msg.type==='service:configure'){
   if(!extensionPage(sender))throw Error('Use Settings to configure the service.');
   const old=await serviceConfig();if(msg.enabled===false){for(const c of serviceRequests.values())c.abort();const next={...old,enabled:false};await chrome.storage.local.set({[SERVICE_KEY]:next});return {ok:true,service:publicService(next)};}
   const origin=serviceOrigin(msg.origin);if(!origin)throw Error('Use a local HTTP service at 127.0.0.1 or localhost.');
   if(!await chrome.permissions.contains({origins:[origin.replace(/:\d+$/,'')+'/*']}))throw Error('Allow access to the local service first.');
   const token=msg.token||old.token;if(typeof token!=='string'||token.length<24||token.length>256)throw Error('Enter the service pairing token (at least 24 characters).');
   const response=await fetch(origin+'/health',{headers:{authorization:'Bearer '+token},signal:AbortSignal.timeout(15000),redirect:'error'});if(!response.ok)throw Error('Connection failed. Start the local service and check the pairing token.');const health=await response.json();if(health.ok!==true||health.engine!=='LanguageTool self-hosted')throw Error('Unexpected grammar service.');
   const next={origin,token,enabled:true,autoCheck:msg.autoCheck===true};await chrome.storage.local.set({[SERVICE_KEY]:next});return {ok:true,service:publicService(next)};
  }
  const config=await serviceConfig(),settings=await load();if(!config.enabled||!config.token)throw Error('Connect and enable the local grammar service in Settings.');
  if(!extensionPage(sender)){const origin=new URL(sender.url).origin;if(settings.excludedSites.includes(origin))throw Error('This site is excluded.');}
  if(typeof msg.text!=='string'||!msg.text.trim()||msg.text.length>20000)throw Error('Use 1–20,000 characters.');
  serviceRequests.get(key)?.abort();const controller=new AbortController();serviceRequests.set(key,controller);const timer=setTimeout(()=>controller.abort(),25000);
  try{const prepared=ClearWriteProvider.prepare(msg.text,settings);if(!prepared.text.trim())return {ok:true,issues:ClearWriteEngine.check(msg.text,settings),engine:'Protected text (no request)',version:'local',elapsedMs:0};const response=await fetch(config.origin+'/check',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+config.token},body:JSON.stringify({text:prepared.text,language:settings.dialect,level:'default'}),signal:controller.signal,redirect:'error'});if(!response.ok)throw Error(response.status===401?'Pairing token rejected; reconnect in Settings.':response.status===429?'Service busy; retry shortly.':'Grammar service unavailable.');const raw=await response.text();if(raw.length>2000000)throw Error('Grammar response is too large.');const data=JSON.parse(raw);if(data.truncated)throw Error('Too many findings. Check a shorter passage.');return {ok:true,issues:ClearWriteProvider.normalize(msg.text,data,settings),engine:data.software?.name||'LanguageTool',version:data.software?.version||'unknown',elapsedMs:data.elapsedMs};}
  finally{clearTimeout(timer);if(serviceRequests.get(key)===controller)serviceRequests.delete(key);}
 })().then(send,e=>send({ok:false,error:e.name==='AbortError'?'Grammar request cancelled or timed out.':e.message}));return true;
});
