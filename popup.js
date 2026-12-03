'use strict';
const status=document.querySelector('#status'),automatic=document.querySelector('#automatic'),excluded=document.querySelector('#excluded'),activate=document.querySelector('#activate');
let tab,origin,settings;
const pattern=()=>{const u=new URL(origin);return `${u.protocol}//${u.hostname}/*`;};
const files=['engine.js','adapter.js','preferences.js','settings.js','service-client.js','content.js'];
function update(){excluded.checked=settings.excludedSites.includes(origin);automatic.checked=settings.autoSites.includes(origin);activate.disabled=!origin||excluded.checked;automatic.disabled=!origin||excluded.checked;excluded.disabled=!origin;}
async function inject(){await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{globalThis.__clearWriteAutomatic=false;}});await chrome.scripting.executeScript({target:{tabId:tab.id},files});}
activate.onclick=async()=>{try{await inject();status.textContent='Enabled. Focus a text field to review suggestions.';}catch{status.textContent='This page blocks extensions. Try a normal website or the practice editor.';}};
automatic.onchange=async()=>{const desired=automatic.checked;automatic.disabled=true;try{
 if(desired&&!await chrome.permissions.request({origins:[pattern()]})){status.textContent='Site access was not granted.';return;}
 settings=await ClearWriteSettings.load();settings=await ClearWriteSettings.patch({autoSites:desired?[...settings.autoSites,origin]:settings.autoSites.filter(x=>x!==origin)});
 status.textContent=desired?'Automatic checking enabled for future visits.':'Automatic checking turned off. You can still enable this page manually.';
 if(desired)await inject();
 }catch(e){status.textContent=e.message;}finally{update();}};
excluded.onchange=async()=>{const desired=excluded.checked;try{settings=await ClearWriteSettings.load();settings=await ClearWriteSettings.patch({excludedSites:desired?[...settings.excludedSites,origin]:settings.excludedSites.filter(x=>x!==origin),autoSites:desired?settings.autoSites.filter(x=>x!==origin):settings.autoSites});status.textContent=desired?'This site is excluded. Existing assistants have paused.':'Exclusion removed. Click Enable to start.';}catch(e){status.textContent=e.message;}finally{update();}};
document.querySelector('#practice').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('practice.html')});document.querySelector('#settings').onclick=()=>chrome.runtime.openOptionsPage();
(async()=>{try{[tab]=await chrome.tabs.query({active:true,currentWindow:true});const url=new URL(tab.url);origin=['https:','http:'].includes(url.protocol)?url.origin:null;document.querySelector('#site').textContent=origin||'Use the practice editor on restricted pages.';settings=await ClearWriteSettings.load();update();}catch{activate.disabled=true;status.textContent='Could not read this tab. Open the practice editor to begin.';}})();

document.querySelector('#qa').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('qa.html')});

document.querySelector('#rigorous').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('Full_Service_Test_Report.html')});
