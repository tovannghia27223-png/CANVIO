'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto'),{File}=require('node:buffer');
const source=fs.readFileSync(path.join(__dirname,'../../canvio-p257-pack-manager.js'),'utf8');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M2 2h20v20H2z"/></svg>';
const bytes=Buffer.from(svg),sha=webcrypto.subtle.digest('SHA-256',bytes).then(b=>Buffer.from(b).toString('hex'));
(async()=>{
 const hash=await sha;
 const makeManifest=(version,content,license='CC0-1.0',pathName='one.svg')=>({
  format:'CANVIO_ASSET_PACK',schemaVersion:1,id:'test-pack',name:'Test Pack',version,source:'CANVIO test fixture',
  files:[{path:pathName,name:'one',mime:'image/svg+xml',bytes:Buffer.byteLength(content),sha256:hash,spdx:license,source:'CANVIO test fixture',author:'CANVIO',kind:'icon',tags:['test','svg']}]
 });
 let manifest=makeManifest('1.0.0',svg),payload=svg,requestCount=0,manifestDeclaredLength=0,redirectModes=[];
 const localStore=Object.create(null);
 const rows=[];let nextId=0;
 const assets={
  list:()=>rows.slice(),
  addBlob:async file=>{const data=Buffer.from(await file.arrayBuffer()).toString('base64');rows.unshift({id:'asset-'+(++nextId),name:file.name,mime:file.type,size:file.size,data:'data:'+file.type+';base64,'+data});},
  remove:id=>{const i=rows.findIndex(x=>String(x.id)===String(id));if(i>=0)rows.splice(i,1);},
  use:id=>Boolean(rows.find(x=>String(x.id)===String(id)))
 };
 const window={
  location:{origin:'https://canvio.test',href:'https://canvio.test/index.html'},
  navigator:{storage:{estimate:async()=>({quota:100*1024*1024,usage:0})}},
  crypto:webcrypto,CV:{assets},
  localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(localStore,k)?localStore[k]:null,setItem:(k,v)=>{localStore[k]=String(v);}},
  confirm:()=>true,
  fetch:async (url,opts={})=>{
   if(!String(url).startsWith('data:'))redirectModes.push(opts.redirect||'default');
   const value=String(url);requestCount++;
   if(value.startsWith('data:'))return fetch(value);
   if(value==='https://canvio.test/packs/test/manifest.json')return{ok:true,status:200,headers:{get:()=>String(manifestDeclaredLength||Buffer.byteLength(JSON.stringify(manifest)))},text:async()=>JSON.stringify(manifest),json:async()=>manifest};
   if(value==='https://canvio.test/packs/test/one.svg')return{ok:true,status:200,blob:async()=>new Blob([payload],{type:'image/svg+xml'})};
   return{ok:false,status:404};
  }
 };
 window.window=window;
 const document={readyState:'complete',querySelector:()=>null,getElementById:()=>null,addEventListener:()=>{}};
 const sandbox={window,document,URL,Blob,File,Promise,Set,Map,Object,Array,String,Number,Boolean,RegExp,Date,Error,TypeError,Math,JSON,Uint8Array,TextEncoder,crypto:webcrypto,console};
 vm.createContext(sandbox);vm.runInContext(source,sandbox,{filename:'canvio-p257-pack-manager.js',timeout:10000});
 const api=window.CVPackP257;if(!api)throw new Error('P257 API missing');
 const checks={};
 function pass(name,value){checks[name]=!!value;console.log((value?'PASS ':'FAIL ')+name);}
 const statics=api.tests();pass('static contracts',Object.values(statics).every(Boolean));
 pass('valid manifest accepted',api.validateManifest(manifest).ok);
 pass('GPL license rejected',!api.validateManifest(makeManifest('1.0.0',svg,'GPL-3.0')).ok);
 pass('path traversal rejected',!api.validateManifest(makeManifest('1.0.0',svg,'CC0-1.0','../secret.svg')).ok);
 pass('duplicate paths rejected',!api.validateManifest({...manifest,files:[manifest.files[0],manifest.files[0]]}).ok);
 pass('oversized package rejected',!api.validateManifest({...manifest,files:[{...manifest.files[0],bytes:33*1024*1024}]}).ok);
 const installed=await api.installFromUrl('packs/test/manifest.json');
 pass('same-origin package installed through Asset Library',installed.ok&&installed.files===1&&rows.length===2);
 const firstAsset=rows.find(x=>x.name.includes('CANVIO-PACK-FILE--test-pack--'));
 const firstMeta=JSON.parse(localStore['canvio145:meta']||'{}');
 pass('SPDX metadata is registered in the shared P145 license ledger',!!(firstAsset&&firstMeta[firstAsset.id]&&firstMeta[firstAsset.id].license==='cc0'&&firstMeta[firstAsset.id].source));
 pass('pack identity, kind and search tags survive install',!!(firstAsset&&firstMeta[firstAsset.id]&&firstMeta[firstAsset.id].packId==='test-pack'&&firstMeta[firstAsset.id].packVersion==='1.0.0'&&firstMeta[firstAsset.id].kind==='icon'&&firstMeta[firstAsset.id].tags.join(',')==='test,svg'));
 const verified=await api.verifyInstalled('test-pack');
 pass('installed SHA-256 and metadata verified',verified.ok&&verified.checked===1);
 const idempotent=await api.installFromUrl('packs/test/manifest.json');
 pass('same-version reinstall is idempotent',idempotent.alreadyInstalled&&rows.length===2);
 const beforeUpdate=rows.length;manifest=makeManifest('1.0.1',svg);
 const upgraded=await api.installFromUrl('packs/test/manifest.json');
 const active=await api.listInstalled();
 pass('version update replaces old installed pack',upgraded.ok&&active.length===1&&active[0].version==='1.0.1'&&rows.length===2&&rows.length<=beforeUpdate+2);
 const beforeBad=rows.length;manifest=makeManifest('1.0.2',svg);manifest.files[0].sha256='0'.repeat(64);
 let hashRejected=false;try{await api.installFromUrl('packs/test/manifest.json');}catch(e){hashRejected=/SHA-256/.test(e.message);}
 pass('corrupt package hash is rejected without partial writes',hashRejected&&rows.length===beforeBad);
 manifestDeclaredLength=2*1024*1024;let manifestLimitRejected=false;try{await api.installFromUrl('packs/test/manifest.json');}catch(e){manifestLimitRejected=/1 MiB/.test(e.message);}manifestDeclaredLength=0;
 pass('oversized manifest is rejected before JSON parsing',manifestLimitRejected);
 pass('manifest and file requests block redirects',redirectModes.length>0&&redirectModes.every(x=>x==='error'));
 let externalRejected=false;try{await api.installFromUrl('https://evil.test/manifest.json');}catch(e){externalRejected=/same origin|cùng origin/i.test(e.message);}
 pass('cross-origin package URL is rejected',externalRejected);
 manifest=makeManifest('1.0.2','<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
 payload='<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
 const dangerousBytes=Buffer.from(payload),digest=await webcrypto.subtle.digest('SHA-256',dangerousBytes);
 manifest.files[0].bytes=dangerousBytes.length;manifest.files[0].sha256=Buffer.from(digest).toString('hex');manifest.files[0].mime='IMAGE/SVG+XML';
 let svgRejected=false;try{await api.installFromUrl('packs/test/manifest.json');}catch(e){svgRejected=/SVG contains|SVG chứa/.test(e.message);}
 pass('script-bearing SVG is rejected',svgRejected&&rows.length===beforeBad);
 const removed=await api.uninstall('test-pack'),none=await api.listInstalled();
 pass('uninstall removes pack files and registry',removed.ok&&removed.removed===2&&none.length===0&&rows.length===0);
 pass('uninstall also clears P145 license metadata',Object.keys(JSON.parse(localStore['canvio145:meta']||'{}')).length===0);
 const failures=Object.entries(checks).filter(x=>!x[1]);
 console.log('P257 '+(failures.length?'FAIL '+failures.length+'/'+Object.keys(checks).length:'PASS '+Object.keys(checks).length+'/'+Object.keys(checks).length));
 if(failures.length)process.exit(1);
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
