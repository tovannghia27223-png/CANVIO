'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const {Blob}=require('node:buffer');
const URLCtor=URL;
const source=fs.readFileSync('canvio-p257-pack-manager.js','utf8');
const base='https://app.example/CANVIO/';
const commit='a'.repeat(40);
const svg='<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h8v8z"/></svg>';
const brokenSvg='<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
async function sha(value){return Buffer.from(await webcrypto.subtle.digest('SHA-256',Buffer.from(value))).toString('hex');}
function makePack(id,version,files){
 return {format:'CANVIO_ASSET_PACK',schemaVersion:1,id,version,title:'Test '+id,license:'CC0-1.0',
  source:{name:'CANVIO test artwork',repository:'https://github.com/tovannghia27223-png/CANVIO',commit},
  files:files.map(f=>({path:f.path,name:f.name,kind:'svg',mime:'image/svg+xml',bytes:Buffer.byteLength(f.content),sha256:f.sha256,tags:['hr','test']}))};
}
function sandbox(routes){
 const assets=[];
 const meta={};
 let sequence=0, calls=[];
 const localStorage={getItem(k){return Object.prototype.hasOwnProperty.call(meta,k)?JSON.stringify(meta[k]):null;},
  setItem(k,v){meta[k]=JSON.parse(v);}};
 class TestFile extends Blob{constructor(parts,name,opts){super(parts,opts);this.name=name;this.lastModified=1;}}
 const navigator={storage:{estimate:async()=>({quota:512*1024*1024,usage:20*1024*1024})}};
 const location={href:base,origin:'https://app.example'};
 const document={readyState:'complete',querySelector(){return null;},addEventListener(){},documentElement:null};
 const w={location,crypto:webcrypto,navigator,localStorage,File:TestFile,confirm(){return true;},document,
  CV:{assets:{list(){return assets.slice();},async addBlob(file){const id='asset-'+(++sequence);assets.push({id,name:file.name,type:file.type,size:file.size});return{id};},
   remove(id){const n=assets.length;for(let i=assets.length-1;i>=0;i--)if(assets[i].id===id)assets.splice(i,1);return assets.length<n;}}},
  fetch:async (url,opts)=>{calls.push({url:String(url),opts});if(opts&&opts.redirect!=='error')throw new Error('redirect mode missing');
   const item=routes.get(String(url));if(!item)return{ok:false,status:404,json:async()=>({}),blob:async()=>new Blob()};
   return{ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(item.json)),blob:async()=>new Blob([item.content],{type:item.type||'image/svg+xml'})};}};
 const ctx={window:w,document,navigator,localStorage,File:TestFile,Blob,URL:URLCtor,TextEncoder,Date,Promise,Uint8Array,
  Array,Object,String,Number,Math,RegExp,Error,JSON,console,crypto:webcrypto};
 vm.runInNewContext(source,ctx,{filename:'canvio-p257-pack-manager.js'});
 return{api:w.CVPackManagerP257,assets,meta,calls,location};
}
(async()=>{
 const f1={path:'icons/a.svg',name:'A',content:svg,sha256:await sha(svg)};
 const f2={path:'icons/b.svg',name:'B',content:svg.replace('M0 0h8v8z','M1 1h6v6z'),sha256:await sha(svg.replace('M0 0h8v8z','M1 1h6v6z'))};
 const first=makePack('canvio-test-pack','1.0.0',[f1]);
 const routes=new Map();
 const cat={format:'CANVIO_PACK_CATALOG',schemaVersion:1,packs:[{id:first.id,title:first.title,version:first.version,license:first.license,manifest:'test-pack/manifest.json',totalBytes:f1.content.length,description:'test'}]};
 routes.set(base+'packs/catalog.json',{json:cat});
 routes.set(base+'packs/test-pack/manifest.json',{json:first});
 routes.set(base+'packs/test-pack/'+f1.path,{content:f1.content});
 const fullEnv=sandbox(routes);
 for(let i=0;i<200;i++)fullEnv.assets.push({id:'existing-'+i,name:'existing-'+i+'.svg',type:'image/svg+xml',size:1});
 await fullEnv.api.refreshCatalog();
 await assert.rejects(fullEnv.api.install(cat.packs[0]),/Không đủ chỗ trong Thư viện tài nguyên/);
 assert.equal(fullEnv.assets.length,200,'capacity rejection preserves all existing assets');
 assert.equal(fullEnv.calls.some(c=>c.url.includes('/icons/a.svg')),false,'capacity rejection occurs before any asset download');
 const env=sandbox(routes),api=env.api;
 const contract=api.tests();Object.keys(contract).forEach(k=>assert.equal(contract[k],true,'contract '+k));
 assert.equal(api._contracts.capacityCheck(199,1),true,'one free slot can be used');
 assert.equal(api._contracts.capacityCheck(199,2),false,'pack cannot exceed 200 asset records');
 assert.equal(api._contracts.capacityCheck(200,1),false,'full library rejects additional assets');
 await api.refreshCatalog();
 const result=await api.install(cat.packs[0]);
 assert.equal(result.installed,1);assert.equal(env.assets.length,1);
 assert.equal(env.meta['canvio145:meta'][env.assets[0].id].license,'cc0');
 assert.equal(api.installed()[0].id,first.id);

 const next=makePack(first.id,'1.1.0',[f2]);
 const nextEntry={id:next.id,title:next.title,version:next.version,license:next.license,manifest:'test-pack/next.json',totalBytes:f2.content.length};
 routes.set(base+'packs/test-pack/next.json',{json:next});
 routes.set(base+'packs/test-pack/'+f2.path,{content:f2.content});
 const upgraded=await api.install(nextEntry);
 assert.equal(upgraded.installed,1);assert.equal(upgraded.updated,true);
 assert.equal(api.installed().length,2,'older pack version remains for existing asset references');

 const bad1={path:'icons/first.svg',name:'First',content:svg,sha256:await sha(svg)};
 const bad2={path:'icons/second.svg',name:'Second',content:f2.content,sha256:'0'.repeat(64)};
 const bad=makePack('rollback-test','1.0.0',[bad1,bad2]);
 const badEntry={id:bad.id,title:bad.title,version:bad.version,license:bad.license,manifest:'rollback/manifest.json',totalBytes:bad1.content.length+bad2.content.length};
 routes.set(base+'packs/rollback/manifest.json',{json:bad});
 routes.set(base+'packs/rollback/'+bad1.path,{content:bad1.content});
 routes.set(base+'packs/rollback/'+bad2.path,{content:bad2.content});
 const before=env.assets.length;
 await assert.rejects(api.install(badEntry),/SHA-256 không khớp/);
 assert.equal(env.assets.length,before,'failed pack is rolled back');

 const removed=await api.uninstall(first.id,'1.0.0');
 assert.equal(removed.removed,1);
 assert.equal(api.installed().length,1,'only selected pack version is removed');
 assert.equal(env.calls.every(c=>new URL(c.url).origin===env.location.origin),true,'no cross-origin requests');
 assert.equal(env.calls.every(c=>c.opts.redirect==='error'),true,'redirects are rejected');
 const diskManifest=JSON.parse(fs.readFileSync('packs/canvio-hr-starter/manifest.json','utf8'));
 assert.equal(api.validateManifest(diskManifest).ok,true,'checked-in starter manifest validates');
 assert.equal(diskManifest.source.commit,'5938789c424e7e7f54f2ff1e949243e114ff949f','starter source points to the artwork commit');
 for(const entry of diskManifest.files){
  const bytes=fs.readFileSync('packs/canvio-hr-starter/'+entry.path);
  assert.equal(bytes.length,entry.bytes,'starter file byte count '+entry.path);
  assert.equal(await sha(bytes),entry.sha256,'starter file SHA-256 '+entry.path);
 }
 const diskCatalog=JSON.parse(fs.readFileSync('packs/catalog.json','utf8'));
 assert.equal(diskCatalog.format,'CANVIO_PACK_CATALOG');
 assert.equal(diskCatalog.packs.some(x=>x.id===diskManifest.id&&x.version===diskManifest.version),true,'catalog references the verified starter pack');
 console.log('P257 tests: schema/manifest/path/SPDX/SVG/quota bounds, same-origin fetch, SHA verification, install, immutable update, rollback, uninstall and checked-in pack integrity passed.');
 console.log('P257 checks: '+Object.keys(contract).length+' pure contracts + integration lifecycle assertions + '+diskManifest.files.length+' real pack file hashes.');
})().catch(e=>{console.error(e);process.exitCode=1;});
