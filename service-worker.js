'use strict';
importScripts('engine.js','provider-adapter.js','service-endpoint.js');
const SERVICE_KEY='clearwriteService';const serviceRequests=new Map();
let serviceEpoch=0,serviceWrites=Promise.resolve();
function writeService(value,epoch){const op=serviceWrites.catch(()=>{}).then(async()=>{if(epoch!==serviceEpoch)throw Error('Connection settings changed; retry.');if(value===null)await chrome.storage.local.remove(SERVICE_KEY);else await chrome.storage.local.set({[SERVICE_KEY]:value});});serviceWrites=op;return op;}
function publicService(c={}){const endpoint=ClearWriteEndpoint.parse(c.origin);return {enabled:!!c.enabled,origin:c.origin||'http://127.0.0.1:8765',paired:!!c.token,autoCheck:!!c.autoCheck,remote:!!endpoint?.remote,cloudConsent:!!endpoint?.remote&&c.cloudConsent===endpoint.origin};}
async function serviceConfig(){await ready;return (await chrome.storage.local.get(SERVICE_KEY))[SERVICE_KEY]||{};}
chrome.runtime.onMessage.addListener((msg,sender,send)=>{
 if(!msg||!['service:configure','service:status','service:forget','service:check','service:cancel'].includes(msg.type))return;
 (async()=>{
  if(sender.id!==chrome.runtime.id)throw Error('Unknown sender.');
  const key=sender.tab?.id??'extension-page';
  if(msg.type==='service:cancel'){serviceRequests.get(key)?.abort();return {ok:true};}
  if(msg.type==='service:status')return {ok:true,service:publicService(await serviceConfig())};
  if(msg.type==='service:forget'){if(!extensionPage(sender))throw Error('Use Settings to disconnect.');const epoch=++serviceEpoch;await writeService(null,epoch);for(const c of serviceRequests.values())c.abort();return {ok:true,service:publicService()};}
  if(msg.type==='service:configure'){
   if(!extensionPage(sender))throw Error('Use Settings to configure the service.');
   const epoch=++serviceEpoch,old=await serviceConfig();for(const c of serviceRequests.values())c.abort();
   if(msg.enabled===false){const next={...old,enabled:false};await writeService(next,epoch);return {ok:true,service:publicService(next)};}
   const endpoint=ClearWriteEndpoint.parse(msg.origin);if(!endpoint)throw Error('Use an HTTPS gateway, or HTTP at 127.0.0.1/localhost. Enter an address without a path.');
   const {origin,remote,permission}=endpoint;
   if(remote&&msg.cloudConsent!==true)throw Error('Confirm that eligible draft text may be sent to this hosted service.');
   if(!await chrome.permissions.contains({origins:[permission]}))throw Error('Allow access to the grammar service first.');
   const token=msg.token||(origin===old.origin?old.token:null);if(typeof token!=='string'||!/^[\x21-\x7e]{24,256}$/.test(token))throw Error('Enter a token for this service (24–256 visible characters). Changing the address requires a new token.');
   const response=await fetch(origin+'/health',{headers:{authorization:'Bearer '+token},signal:AbortSignal.timeout(15000),redirect:'error'});if(!response.ok)throw Error('Connection failed. Check the service address and pairing token; a sleeping host may need a retry.');const health=await response.json();if(health.ok!==true||health.engine!=='LanguageTool self-hosted')throw Error('Unexpected grammar service.');
   if(epoch!==serviceEpoch)throw Error('Connection settings changed; retry.');
   const next={origin,token,enabled:true,autoCheck:msg.autoCheck===true,cloudConsent:remote?origin:null};await writeService(next,epoch);return {ok:true,service:publicService(next)};
  }
  const epoch=serviceEpoch,config=await serviceConfig(),settings=await load(),endpoint=ClearWriteEndpoint.parse(config.origin);if(!config.enabled||!config.token||!endpoint)throw Error('Connect and enable the grammar service in Settings.');
  if(endpoint.remote&&config.cloudConsent!==endpoint.origin)throw Error('Confirm hosted-service text sharing in Settings.');
  if(!await chrome.permissions.contains({origins:[endpoint.permission]}))throw Error('Grammar service access was revoked; reconnect in Settings.');
  if(epoch!==serviceEpoch)throw Error('Connection settings changed; retry.');
  if(!extensionPage(sender)){const origin=new URL(sender.url).origin;if(settings.excludedSites.includes(origin))throw Error('This site is excluded.');}
  if(typeof msg.text!=='string'||!msg.text.trim()||msg.text.length>20000)throw Error('Use 1–20,000 characters.');
  serviceRequests.get(key)?.abort();const controller=new AbortController();serviceRequests.set(key,controller);const timer=setTimeout(()=>controller.abort(),25000);
  try{const prepared=ClearWriteProvider.prepare(msg.text,settings);if(!prepared.text.trim())return {ok:true,issues:ClearWriteEngine.check(msg.text,settings),engine:'Protected text (no request)',version:'local',elapsedMs:0};const response=await fetch(config.origin+'/check',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+config.token},body:JSON.stringify({text:prepared.text,language:settings.dialect,level:'default'}),signal:controller.signal,redirect:'error'});if(!response.ok)throw Error(response.status===401?'Pairing token rejected; reconnect in Settings.':response.status===429?'Service busy; retry shortly.':'Grammar service unavailable.');const raw=await response.text();if(raw.length>2000000)throw Error('Grammar response is too large.');const data=JSON.parse(raw);if(epoch!==serviceEpoch)throw Error('Connection settings changed; retry.');if(data.truncated)throw Error('Too many findings. Check a shorter passage.');return {ok:true,issues:ClearWriteProvider.normalize(msg.text,data,settings),engine:data.software?.name||'LanguageTool',version:data.software?.version||'unknown',elapsedMs:data.elapsedMs};}
  finally{clearTimeout(timer);if(serviceRequests.get(key)===controller)serviceRequests.delete(key);}
 })().then(send,e=>send({ok:false,error:e.name==='AbortError'?'Grammar request cancelled or timed out.':e.message}));return true;
});
