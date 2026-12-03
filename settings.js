(()=>{
if(globalThis.ClearWriteSettings)return;
let memory=ClearWritePreferences.defaults();
const listeners=new Set();
const available=()=>typeof chrome!=='undefined'&&!!chrome.runtime?.id;
async function request(message){if(available()){const result=await chrome.runtime.sendMessage(message);if(!result?.ok)throw Error(result?.error||'Settings could not be loaded.');return ClearWritePreferences.clean(result.settings);}if(message.type==='settings:patch')memory=ClearWritePreferences.clean({...memory,...message.patch});if(message.type==='settings:word')memory=ClearWritePreferences.clean({...memory,dictionary:[...memory.dictionary,message.word]});for(const listener of listeners)listener(memory);return memory;}
globalThis.ClearWriteSettings={load:()=>request({type:'settings:get'}),patch:patch=>request({type:'settings:patch',patch}),addWord:word=>request({type:'settings:word',word}),subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn);}};
if(available())chrome.runtime.onMessage.addListener(message=>{if(message?.type==='settings:changed')for(const listener of listeners)listener(ClearWritePreferences.clean(message.settings));});
})();
