'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
let browser;
before(async()=>{browser=await chromium.launch({headless:true,...(process.env.CLEARWRITE_CHROMIUM?{executablePath:process.env.CLEARWRITE_CHROMIUM}:{}),args:process.env.CLEARWRITE_BROWSER_ARGS?JSON.parse(process.env.CLEARWRITE_BROWSER_ARGS):['--no-sandbox']});});
after(async()=>{await browser?.close();});
async function fixture(){
  const page=await browser.newPage();
  await page.addInitScript(()=>{
    globalThis.testService={messages:[],permissions:[],allow:true,status:{enabled:false,paired:false,origin:'http://127.0.0.1:8765',autoCheck:false,remote:false,cloudConsent:false}};
    globalThis.chrome={runtime:{id:'test',onMessage:{addListener(){}},sendMessage:async msg=>{
      const t=globalThis.testService;t.messages.push(msg);
      if(msg.type==='settings:get')return {ok:true,settings:{}};
      if(msg.type==='service:configure')t.status={...t.status,enabled:msg.enabled,paired:true,origin:msg.origin,remote:msg.origin.startsWith('https:'),cloudConsent:msg.cloudConsent,autoCheck:msg.autoCheck};
      if(msg.type==='service:forget')t.status={...t.status,enabled:false,paired:false,cloudConsent:false};
      return {ok:true,service:t.status};
    }},permissions:{request:async p=>{globalThis.testService.permissions.push(p);return globalThis.testService.allow;}}};
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,'../options.html')).href);
  await page.waitForFunction(()=>document.querySelector('#service-message').textContent==='Not connected.');
  return page;
}
async function fill(page,origin='https://grammar.example.test'){
  await page.locator('#service-origin').fill(origin);
  await page.locator('#service-token').fill('synthetic-cloud-ui-token-1234567890');
  await page.locator('#service-enabled').check();
}
test('settings blocks hosted pairing until the author opts in to sending text',async()=>{
  const page=await fixture();try{await fill(page);await page.getByRole('button',{name:'Connect / save',exact:true}).click();
    assert.match(await page.locator('#service-message').textContent(),/Confirm hosted-service/);
    assert.equal(await page.evaluate(()=>testService.permissions.length),0);
    assert.equal(await page.evaluate(()=>testService.messages.filter(m=>m.type==='service:configure').length),0);
  }finally{await page.close();}
});
test('cloud settings request only the selected host and pass explicit consent to the worker',async()=>{
  const page=await fixture();try{await fill(page,'https://grammar.example.test:9443');await page.locator('#service-cloud-consent').check();await page.getByRole('button',{name:'Connect / save',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#service-message').textContent.includes('LanguageTool connected'));
    const t=await page.evaluate(()=>testService);assert.deepEqual(t.permissions,[{origins:['https://grammar.example.test/*']}]);
    const msg=t.messages.find(m=>m.type==='service:configure');assert.equal(msg.cloudConsent,true);assert.equal(msg.origin,'https://grammar.example.test:9443');assert.equal(msg.autoCheck,false);
    assert.equal(await page.locator('#service-token').inputValue(),'');
    assert.ok(!(await page.locator('body').innerText()).includes(msg.token));
  }finally{await page.close();}
});
test('editing the gateway clears both draft consent and entered token',async()=>{
  const page=await fixture();try{await fill(page);await page.locator('#service-cloud-consent').check();await page.locator('#service-origin').fill('https://other.example.test');
    assert.equal(await page.locator('#service-cloud-consent').isChecked(),false);assert.equal(await page.locator('#service-token').inputValue(),'');
  }finally{await page.close();}
});
test('HTTP remote endpoint is refused before host permission is requested',async()=>{
  const page=await fixture();try{await fill(page,'http://grammar.example.test');await page.locator('#service-cloud-consent').check();await page.getByRole('button',{name:'Connect / save',exact:true}).click();
    assert.match(await page.locator('#service-message').textContent(),/HTTPS/);assert.equal(await page.evaluate(()=>testService.permissions.length),0);
  }finally{await page.close();}
});
test('declining browser host access leaves the service unpaired',async()=>{
  const page=await fixture();try{await fill(page);await page.locator('#service-cloud-consent').check();await page.evaluate(()=>testService.allow=false);await page.getByRole('button',{name:'Connect / save',exact:true}).click();
    assert.match(await page.locator('#service-message').textContent(),/not granted/);assert.equal(await page.evaluate(()=>testService.messages.filter(m=>m.type==='service:configure').length),0);
  }finally{await page.close();}
});
test('local pairing stays available without cloud consent',async()=>{
  const page=await fixture();try{await fill(page,'http://127.0.0.1:8765');await page.getByRole('button',{name:'Connect / save',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#service-message').textContent.includes('LanguageTool connected'));
    const t=await page.evaluate(()=>testService);assert.deepEqual(t.permissions,[{origins:['http://127.0.0.1/*']}]);assert.equal(t.messages.find(m=>m.type==='service:configure').cloudConsent,false);
  }finally{await page.close();}
});
