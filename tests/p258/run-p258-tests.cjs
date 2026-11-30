'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../../canvio-p258-business-hr-icons.js'),'utf8');
assert.match(source,/className='cv258-card-shell'/,'P258 uses a dedicated shell outside the global .card tilt selector');
assert.doesNotMatch(source,/className='card';card\.removeAttribute\('data-tilt'\)/,'P258 does not depend on a one-time data-tilt removal');
const document={readyState:'loading',addEventListener(){},getElementById(){return null;}};
const window={document,location:{href:'https://canvio.test/index.html',origin:'https://canvio.test'},addEventListener(){},MutationObserver:null,console};
vm.runInNewContext(source,{window,document,console,Set,Map,Array,Object,String,Number,RegExp,Math,JSON,Promise,Error,TypeError,Uint8Array,URL,Blob});
const api=window.CVBusinessHrIconsP258,tests=api.tests();
for(const [k,v] of Object.entries(tests))if(typeof v==='boolean')assert.equal(v,true,'P258 '+k);
assert.equal(tests.iconCount,16,'P258 reports its 16-icon catalogue size');
assert.equal(api.list().length,16);
assert.equal(api.search('so do','hr')[0].id,'org-chart');
assert.equal(api.search('ngan sach','finance')[0].id,'budget');
assert.throws(()=>api.svg('not-found'));
assert.equal(api.svg({id:'org-chart',label:'untrusted',d:'<script>alert(1)</script>'}).includes('<script'),false);
assert.throws(()=>api.svg({id:'not-in-library',d:'<script>'}));
assert.equal(api.license,'CC0-1.0');
console.log('P258 PASS: '+Object.keys(tests).length+' contracts, 16 original SVG icons, Vietnamese search and category filters.');

(async()=>{
 let addCalls=0;
 const fullWindow={document,location:{href:'https://canvio.test/index.html',origin:'https://canvio.test'},CV:{assets:{list(){return Array.from({length:200},(_,i)=>({id:'old-'+i}));},addBlob(){addCalls++;return Promise.resolve({id:'new-asset'});}}},localStorage:{getItem(){return '{}';},setItem(){}},File:function(){}};
 vm.runInNewContext(source,{window:fullWindow,document,console,Set,Map,Array,Object,String,Number,RegExp,Math,JSON,Promise,Error,TypeError,Uint8Array,URL,Blob});
 await assert.rejects(fullWindow.CVBusinessHrIconsP258.add('org-chart'),/giới hạn 200 mục/);
 assert.equal(addCalls,0,'capacity guard prevents CV.assets.addBlob call');
 console.log('P258 capacity guard PASS: full 200-item library rejects before mutation.');
 let finishAdd,concurrentCalls=0;
 const concurrentWindow={document,location:{href:'https://canvio.test/index.html',origin:'https://canvio.test'},CV:{assets:{list(){return Array.from({length:199},(_,i)=>({id:'keep-'+i}));},addBlob(){concurrentCalls++;return new Promise(resolve=>{finishAdd=()=>resolve({id:'one-new'});});}}},localStorage:{getItem(){return '{}';},setItem(){}},File:function(){}};
 vm.runInNewContext(source,{window:concurrentWindow,document,console,Set,Map,Array,Object,String,Number,RegExp,Math,JSON,Promise,Error,TypeError,Uint8Array,URL,Blob});
 const pending=concurrentWindow.CVBusinessHrIconsP258.add('org-chart');
 await assert.rejects(concurrentWindow.CVBusinessHrIconsP258.add('budget'),/giới hạn 200 mục/);
 assert.equal(concurrentCalls,1,'concurrent add is reserved before asynchronous write');
 finishAdd();await pending;
 console.log('P258 concurrency guard PASS: concurrent adds cannot overrun asset capacity.');
})().catch(e=>{console.error(e);process.exitCode=1;});

