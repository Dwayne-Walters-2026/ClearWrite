const {test}=require('node:test');const assert=require('node:assert/strict');const {check,apply}=require('../engine.js');
test('detect and accept independent issues with recalculated offsets',()=>{let t='i should of recieved teh the the report.';for(let n=0;n<10&&check(t).length;n++)t=apply(t,check(t)[0]);assert.equal(t,'I should have received the report.');});
test('preserves line breaks and British English vocabulary',()=>{assert.deepEqual(check('The colour is correct.\n\nPlease organise it.'),[]);});
test('rejects stale matches',()=>assert.throws(()=>apply('new text',check('teh')[0])));
test('replacement cannot interpret HTML',()=>assert.equal(apply('<b>teh</b>',check('<b>teh</b>')[0]),'<b>the</b>'));
test('overlapping repeated word and spelling are non-overlapping',()=>{const a=check('the the teh');for(let i=1;i<a.length;i++)assert.ok(a[i].start>=a[i-1].end);});

test('personal dictionary only suppresses spelling',()=>{assert.deepEqual(check('Teh',{dictionary:['teh']}),[]);assert.equal(check('i',{dictionary:['i']})[0].replacement,'I');});
test('category filters allow all checks to be disabled',()=>assert.deepEqual(check('teh i should of',{categories:[]}),[]));
test('keeps indentation and paragraph breaks',()=>assert.deepEqual(check('  The plan.\n\nThe next plan.\n  Indented.'),[]));
test('preserves all-caps replacements',()=>assert.equal(check('TEH')[0].replacement,'THE'));
test('retains literal characters and rejects invalid offsets',()=>assert.throws(()=>apply('teh',{start:-1,end:2,original:'',replacement:'x'})));
