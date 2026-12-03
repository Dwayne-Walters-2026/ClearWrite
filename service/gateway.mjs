import http from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export function createGateway({token,upstream='http://127.0.0.1:8081/v2/check',fetchImpl=fetch,timeoutMs=20000,maxConcurrent=2,rateLimit=90}={}){
 if(typeof token!=='string'||token.length<24)throw Error('Set a service pairing token of at least 24 characters.');
 const target=new URL(upstream);if(target.username||target.password||target.search||!['http:','https:'].includes(target.protocol))throw Error('Invalid upstream configuration.');
 const rates=new Map();let active=0;
 function reply(res,status,value){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(value));}
 return http.createServer(async(req,res)=>{
  const host=req.headers.host||'';if(!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host))return reply(res,403,{error:'Host not allowed.'});
  const supplied=Buffer.from(req.headers.authorization?.replace(/^Bearer /,'')||''),known=Buffer.from(token);if(supplied.length!==known.length||!timingSafeEqual(supplied,known))return reply(res,401,{error:'Pairing token required.'});
  // No CORS grant: arbitrary websites must not read this local service. The extension worker makes requests.
  const now=Date.now(),key=req.socket.remoteAddress||'local',window=rates.get(key);if(!window||now-window.start>60000)rates.set(key,{start:now,n:1});else if(++window.n>rateLimit)return reply(res,429,{error:'Rate limit reached; retry later.'});
  if(req.url==='/health'&&req.method==='GET'){try{const r=await fetchImpl(new URL('languages',target),{signal:AbortSignal.timeout(timeoutMs),redirect:'error'});if(!r.ok)throw Error();const langs=await r.json();if(!Array.isArray(langs)||!langs.some(l=>l.code==='en'))throw Error();return reply(res,200,{ok:true,engine:'LanguageTool self-hosted',languages:['en-GB','en-US'],maxCharacters:20000});}catch{return reply(res,503,{error:'LanguageTool is not ready.'});}}
  if(req.url!=='/check'||req.method!=='POST')return reply(res,404,{error:'Unknown route.'});
  if(!(req.headers['content-type']||'').startsWith('application/json'))return reply(res,415,{error:'Send application/json.'});
  if(active>=maxConcurrent)return reply(res,429,{error:'Service busy; retry shortly.'});
  let chunks=[],size=0;try{for await(const chunk of req){size+=chunk.length;if(size>100000){reply(res,413,{error:'Request too large.'});req.resume();return;}chunks.push(chunk);}}catch{return;}
  let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return reply(res,400,{error:'Invalid JSON.'});}
  if(typeof body.text!=='string'||!body.text.trim()||body.text.length>20000||!['en-GB','en-US'].includes(body.language))return reply(res,400,{error:'Use 1–20,000 characters and en-GB/en-US.'});
  if(active>=maxConcurrent)return reply(res,429,{error:'Service busy; retry shortly.'});
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);res.on('close',()=>{if(!res.writableEnded)controller.abort();});active++;const start=Date.now();
  try{
   const form=new URLSearchParams({text:body.text,language:body.language,level:body.level==='picky'?'picky':'default'});
   const response=await fetchImpl(target,{method:'POST',body:form,headers:{'content-type':'application/x-www-form-urlencoded'},signal:controller.signal,redirect:'error'});
   if(!response.ok)return reply(res,502,{error:'LanguageTool rejected the request.'});
   const length=Number(response.headers.get('content-length')||0);if(length>2000000)throw Error();
   const raw=await response.text();if(raw.length>2000000)throw Error();const result=JSON.parse(raw);
   if(!Array.isArray(result.matches)||result.warnings?.incompleteResults)return reply(res,502,{error:'LanguageTool returned incomplete results.'});
   return reply(res,200,{software:result.software,language:result.language,matches:result.matches.slice(0,200),truncated:result.matches.length>200,elapsedMs:Date.now()-start});
  }catch{return reply(res,controller.signal.aborted?504:502,{error:controller.signal.aborted?'Grammar request timed out.':'Grammar service unavailable.'});}
  finally{active--;clearTimeout(timer);}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const server=createGateway({token:process.env.CLEARWRITE_SERVICE_TOKEN,upstream:process.env.LANGUAGETOOL_URL});server.listen(Number(process.env.CLEARWRITE_PORT||8765),'127.0.0.1',()=>console.log('ClearWrite gateway listening on 127.0.0.1:'+server.address().port));}
