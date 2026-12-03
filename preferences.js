(function(root){
'use strict';
const categories=['Spelling','Grammar','Repetition','Capitalisation','Clarity','Spacing'];
const defaults=()=>({dictionary:[],excludedSites:[],autoSites:[],categories:[...categories],highlights:true,dialect:'en-GB',dialectSuggestions:true});
const word=x=>typeof x==='string'&&/^[a-zA-Z][a-zA-Z'’-]{0,63}$/.test(x);
function site(x){try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)&&u.origin===x?u.origin:null;}catch{return null;}}
function clean(value={}){const unique=(xs,valid)=>[...new Set((Array.isArray(xs)?xs:[]).filter(valid))].slice(0,1000);return {dictionary:unique((Array.isArray(value.dictionary)?value.dictionary:[]).filter(word).map(x=>x.toLocaleLowerCase('en-GB')),word),excludedSites:unique(value.excludedSites,x=>!!site(x)),autoSites:unique(value.autoSites,x=>!!site(x)),categories:Array.isArray(value.categories)?unique(value.categories,x=>categories.includes(x)):[...categories],highlights:value.highlights!==false,dialect:value.dialect==='en-US'?'en-US':'en-GB',dialectSuggestions:value.dialectSuggestions!==false};}
root.ClearWritePreferences={defaults,clean,word,site,categories};if(typeof module!=='undefined')module.exports=root.ClearWritePreferences;
})(globalThis);
