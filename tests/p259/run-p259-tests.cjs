'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const path=require('node:path');
const source=fs.readFileSync('canvio-p259-font-library.js','utf8');
const packDir='packs/canvio-font-vietnamese';
const manifest=JSON.parse(fs.readFileSync(path.join(packDir,'manifest.json'),'utf8'));
const catalog=JSON.parse(fs.readFileSync('packs/catalog.json','utf8'));
let assertions=0;
function check(value,message){assertions++;assert.ok(value,message);}
const metadata={},assets=[],loaded=[];
let seq=0;
const doc={readyState:'loading',fonts:{add(face){loaded.push(face);}},addEventListener(){}};
class MockFontFace{
 constructor(family,source,descriptors){this.family=family;this.source=source;this.descriptors=descriptors;}
 load(){return Promise.resolve(this);}
}
const localStorage={getItem(k){return k==='canvio145:meta'?JSON.stringify(metadata):null;}};
const w={location:{href:'https://example.test/CANVIO/index.html',origin:'https://example.test'},localStorage,FontFace:MockFontFace,atob:s=>Buffer.from(s,'base64').toString('binary'),
 CV:{assets:{list(){return assets.slice();}}}};
const context={window:w,document:doc,URL,Promise,Array,Object,String,Number,Math,RegExp,Error,JSON,Set,Uint8Array,Buffer,console};
vm.runInNewContext(fs.readFileSync('canvio-p257-pack-manager.js','utf8'),context,{filename:'canvio-p257-pack-manager.js'});
vm.runInNewContext(source,context,{filename:'canvio-p259-font-library.js'});
const api=w.CVFontLibraryP259;
assert.ok(api,'P259 API is exposed');
const families=api.list();
const manifestCheck=w.CVPackManagerP257.validateManifest(manifest);
check(manifestCheck.ok,'P257 validates the P259 manifest: '+manifestCheck.errors.join('; '));
check(manifest.files.length===62,'manifest has 62 WOFF2 variants');
check(catalog.packs.some(x=>x.id==='canvio-font-vietnamese'&&x.version==='1.1.0'),'catalog exposes the pinned P259 pack');
check(manifest.source.commit==='5a72889057f592bb0659629e38337359f94d53b2','upstream font source is pinned to an exact commit');
check(manifest.files.every(f=>/^fonts\/google\/[a-z0-9-]+\/files\/[a-z0-9-]+-vietnamese-(400|700)-normal\.woff2$/.test(f.sourcePath||'')),'every font pins its exact upstream source path');
check(manifest.licenseNotices.length===31&&manifest.licenseNotices.every(x=>x.spdx==='OFL-1.1'),'manifest includes 31 OFL license notice paths');
for(const f of manifest.files){
 const bytes=fs.readFileSync(path.join(packDir,f.path));
 check(bytes.length===f.bytes,'byte size matches '+f.path);
 check(bytes.subarray(0,4).toString('ascii')==='wOF2','WOFF2 signature is valid: '+f.path);
 check(crypto.createHash('sha256').update(bytes).digest('hex')===f.sha256,'SHA-256 matches '+f.path);
}
for(const f of families){
 const license=fs.readFileSync(path.join(packDir,'licenses',f.id+'-OFL.txt'),'utf8');
 check(/SIL OPEN FONT LICENSE/i.test(license),'OFL notice preserved for '+f.id);
}
check(fs.readFileSync(path.join(packDir,'NOTICE.md'),'utf8').includes('OFL-1.1'),'pack NOTICE declares OFL-1.1');
for(const f of families)for(const weight of [400,700]){
 const id='font-'+(++seq),tags=['family:'+f.name,'family-id:'+f.id,'weight:'+weight,'style:normal','subset:vietnamese','category:'+f.category];
 assets.push({id,name:f.id+'-'+weight+'.woff2',type:'font/woff2',size:4,data:'data:font/woff2;base64,d09GMg=='});
 metadata[id]={packId:'canvio-font-vietnamese',packVersion:'1.1.0',kind:'font',license:'ofl',tags};
}
(async()=>{
 const contracts=api.tests();
 for(const [key,value] of Object.entries(contracts)){assert.equal(value,true,'contract '+key);assertions++;}
 check(families.length===31,'31 families are exposed');
 check(api.installed().length===62,'62 installed variants are recognized');
 check(api.search('BE VIETNAM PRO').length===1,'case-insensitive family search works');
 check(api.search('viet').length===31,'Vietnamese search token finds all families');
 check(api.pairings().length===9,'nine typography pairings are available');
 const face=await api.load('be-vietnam-pro',400);
 check(face.family==='Be Vietnam Pro','FontFace family is correct');
 check(face.descriptors.weight==='400','FontFace weight is correct');
 check(loaded.length===1,'FontFace was added to document.fonts');
 await assert.rejects(api.load('unknown-family',400),/Không tìm thấy/);
 const css=api.exportCss();
 check((css.match(/@font-face/g)||[]).length===62,'CSS includes 20 @font-face rules');
 check(css.includes('data:font/woff2;base64,'),'CSS embeds local WOFF2 data URLs');
 assert.ok(!/https?:\/\//i.test(css));
 check(!/<script|@import|javascript:/i.test(css),'CSS has no executable or imported content');
 console.log(JSON.stringify({suite:'P259 Vietnamese Font Library',checks:assertions,failed:[],families:families.length,installedVariants:api.installed().length,cssFaces:(css.match(/@font-face/g)||[]).length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
