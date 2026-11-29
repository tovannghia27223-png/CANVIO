'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('canvio-p259-font-library.js','utf8');
const metadata={},assets=[],loaded=[];
let seq=0;
const doc={readyState:'loading',fonts:{add(face){loaded.push(face);}},addEventListener(){}};
class MockFontFace{
 constructor(family,source,descriptors){this.family=family;this.source=source;this.descriptors=descriptors;}
 load(){return Promise.resolve(this);}
}
const localStorage={getItem(k){return k==='canvio145:meta'?JSON.stringify(metadata):null;}};
const w={localStorage,FontFace:MockFontFace,atob:s=>Buffer.from(s,'base64').toString('binary'),
 CV:{assets:{list(){return assets.slice();}}}};
const context={window:w,document:doc,Promise,Array,Object,String,Number,Math,RegExp,Error,JSON,Set,Uint8Array,Buffer,console};
vm.runInNewContext(source,context,{filename:'canvio-p259-font-library.js'});
const api=w.CVFontLibraryP259;
assert.ok(api,'P259 API is exposed');
const families=api.list();
for(const f of families)for(const weight of [400,700]){
 const id='font-'+(++seq),tags=['family:'+f.name,'family-id:'+f.id,'weight:'+weight,'style:normal','subset:vietnamese','category:'+f.category];
 assets.push({id,name:f.id+'-'+weight+'.woff2',type:'font/woff2',size:4,data:'data:font/woff2;base64,d09GMg=='});
 metadata[id]={packId:'canvio-font-vietnamese',packVersion:'1.0.0',kind:'font',license:'ofl',tags};
}
(async()=>{
 const contracts=api.tests();
 for(const [key,value] of Object.entries(contracts))assert.equal(value,true,'contract '+key);
 assert.equal(families.length,10);
 assert.equal(api.installed().length,20);
 assert.equal(api.search('BE VIETNAM PRO').length,1);
 assert.equal(api.search('viet').length,10);
 assert.equal(api.pairings().length,5);
 const face=await api.load('be-vietnam-pro',400);
 assert.equal(face.family,'Be Vietnam Pro');
 assert.equal(face.descriptors.weight,'400');
 assert.equal(loaded.length,1);
 await assert.rejects(api.load('unknown-family',400),/Không tìm thấy/);
 const css=api.exportCss();
 assert.equal((css.match(/@font-face/g)||[]).length,20);
 assert.ok(css.includes('data:font/woff2;base64,'));
 assert.ok(!/https?:\/\//i.test(css));
 assert.ok(!/<script|@import|javascript:/i.test(css));
 console.log(JSON.stringify({suite:'P259 Vietnamese Font Library',checks:16,failed:[],families:families.length,installedVariants:api.installed().length,cssFaces:(css.match(/@font-face/g)||[]).length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
