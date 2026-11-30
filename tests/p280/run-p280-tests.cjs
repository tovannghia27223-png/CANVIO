'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {URL}=require('node:url');
const source=fs.readFileSync(path.join(__dirname,'../../canvio-p280-photo-library.js'),'utf8');
let calls=[],failOpenverse=false;
const fakeDoc={readyState:'loading',addEventListener(){},getElementById(){return null;}};
const w={
 URL,File:global.File,Blob:global.Blob,
 fetch:async url=>{
  calls.push(String(url));
  if(String(url).includes('commons.wikimedia.org')){
   return {
    ok:true,status:200,
    json:async()=>({
     query:{pages:[{
      pageid:456,
      title:'File:OpenOffice.jpg',
      imageinfo:[{
       url:'https://upload.wikimedia.org/office.jpg',
       thumburl:'https://upload.wikimedia.org/thumb/office.jpg',
       descriptionurl:'https://commons.wikimedia.org/wiki/File:OpenOffice.jpg',
       mime:'image/jpeg',width:1200,height:800,
       extmetadata:{
        LicenseShortName:{value:'CC BY-SA 4.0'},
        LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/4.0/'},
        Artist:{value:'<a href="https://commons.wikimedia.org/wiki/User:PhotoMaker">Photo Maker</a>'},
        Credit:{value:'Wikimedia Commons credit'},
        ObjectName:{value:'Open Office'}
       }
      }]
     }]},
     continue:{gsroffset:20}
    })
   };
  }
  if(failOpenverse)return {ok:false,status:503,json:async()=>({})};
  return {
   ok:true,status:200,
   json:async()=>({
    page:1,page_count:2,result_count:1,
    results:[{
     id:'photo-1',title:'Office Team',creator:'CANVIO Test',
     url:'https://cdn.example/photo.jpg',thumbnail:'https://cdn.example/thumb.jpg',
     foreign_landing_url:'https://source.example/photo',license:'cc0',
     license_url:'https://creativecommons.org/publicdomain/zero/1.0/',
     provider:'fixture',source:'fixture',width:1600,height:900,filetype:'jpg',category:'photograph'
    }]
   })
  };
 }
};
const sandbox={window:w,document:fakeDoc,URL,Promise,Set,Map,Array,Object,String,Number,Math,Error,RegExp,JSON};
vm.runInNewContext(source,sandbox,{filename:'canvio-p280-photo-library.js'});
const P=w.CVPhotoLibraryP280;
assert.ok(P,'P280 API is exposed');
assert.equal(calls.length,0,'no API calls at boot');
assert.deepEqual(Object.keys(P.tests()).filter(k=>P.tests()[k]===false),[]);
assert.ok(P.buildSearchUrl('teamwork office',1,'commercial').includes('license=cc0%2Cpdm%2Cby%2Cby-sa'));
assert.ok(P.buildSearchUrl('people',2,'cc0').includes('license=cc0'));
assert.ok(P.buildSearchUrl('photo',1,'commercial').includes('category=photograph'));
assert.ok(P.buildSearchUrl('photo',1,'commercial').includes('extension=jpg%2Cjpeg%2Cpng%2Cwebp'));
assert.throws(()=>P.buildSearchUrl(' ',1,'commercial'),/ít nhất 2 ký tự/);
assert.equal(P.licenseKey('cc0'),'cc0');
assert.equal(P.licenseKey('by'),'cc-by');
assert.equal(P.licenseKey('by-sa'),'cc-by-sa');
assert.equal(P.licenseKey('pdm'),'pdm');
assert.equal(P.licenseKey('by-nc'),'');
assert.equal(P.commonsLicense('CC BY 4.0'),'by');
assert.equal(P.commonsLicense('CC BY-SA 4.0'),'by-sa');
assert.equal(P.commonsLicense('Public domain'),'pdm');
assert.equal(P.commonsLicense('CC BY 4.0'),'by');
assert.equal(P.commonsLicense('CC BY-SA 4.0'),'by-sa');
assert.equal(P.commonsLicense('CC BY-NC 4.0'),'','non-commercial licences are excluded');
assert.equal(P.commonsLicense('CC BY-ND 4.0'),'','no-derivatives licences are excluded');
assert.equal(P.commonsLicense('CC BY-NC-SA 4.0'),'','combined non-commercial licences are excluded');
const commonsMeta=P.provenance({provider:'Wikimedia Commons',source:'Wikimedia Commons',creator:'Photo Maker',title:'Open Office',license:'cc-by-sa',landing:'https://commons.wikimedia.org/wiki/File:OpenOffice.jpg',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'});
assert.equal(commonsMeta.source,'Wikimedia Commons','P145 provenance keeps the real provider');
assert.equal(commonsMeta.provider,'Wikimedia Commons');
assert.ok(commonsMeta.tags.includes('wikimedia-commons'));
assert.equal(P.tests().commonsRejectsNC,true);
assert.equal(P.tests().commonsRejectsND,true);
assert.equal(P.tests().metadataUsesActualProvider,true);
assert.equal(P.tests().byRequiresCreator,true,'CC BY without creator is excluded');
assert.equal(P.tests().commonsByRequiresCredit,true,'Commons CC BY-SA without author/credit is excluded');
assert.equal(P.normalize({license:'by-nc',url:'https://a.test/a',foreign_landing_url:'https://b.test/b',license_url:'https://c.test/c'}),null,'non-commercial images are excluded');
assert.equal(P.normalize({license:'by-sa',url:'https://a.test/a',foreign_landing_url:'https://b.test/b',license_url:'https://c.test/c',creator:''}),null,'CC BY-SA without creator is excluded');
assert.equal(P.normalize({license:'cc0',url:'javascript:alert(1)',foreign_landing_url:'https://b.test/b',license_url:'https://c.test/c'}),null,'unsafe file URL is rejected');
const result=P.normalize({id:'x',title:'  Teamwork ',creator:'Photographer',url:'https://cdn.test/a.jpg',thumbnail:'https://cdn.test/t.jpg',foreign_landing_url:'https://source.test/a',license:'by-sa',license_url:'https://creativecommons.org/licenses/by-sa/4.0/',width:100,height:80});
assert.ok(result&&result.license==='cc-by-sa'&&result.title==='Teamwork');
assert.ok(P.attribution(result).includes('Photographer'));
assert.ok(P.attribution(result).includes('https://source.test/a'));
const commons=P.normalizeCommons({pageid:456,title:'File:OpenOffice.jpg',imageinfo:[{url:'https://upload.wikimedia.org/office.jpg',thumburl:'https://upload.wikimedia.org/thumb/office.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:OpenOffice.jpg',mime:'image/jpeg',width:1200,height:800,extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/4.0/'},Artist:{value:'<a href="https://commons.wikimedia.org/wiki/User:PhotoMaker">Photo Maker</a>'},Credit:{value:'Wikimedia credit'},ObjectName:{value:'Open Office'}}}]});
assert.ok(commons&&commons.provider==='Wikimedia Commons'&&commons.license==='cc-by-sa'&&commons.creator==='Photo Maker');
assert.equal(P.normalizeCommons({pageid:10,imageinfo:[{url:'https://upload.wikimedia.org/a.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:A.jpg',mime:'image/jpeg',extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/4.0/'}}}]}),null,'CC BY-SA without provider author or credit is excluded');
assert.equal(P.normalizeCommons({pageid:7,imageinfo:[{mime:'image/svg+xml',extmetadata:{LicenseShortName:{value:'CC0'}}}]}),null,'unsupported MIME is excluded');
assert.equal(P.normalizeCommons({pageid:8,imageinfo:[{url:'https://upload.wikimedia.org/photo.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:photo.jpg',mime:'image/jpeg',extmetadata:{LicenseShortName:{value:'CC BY 4.0'}}}]}),null,'Commons result without provider-supplied licence URL is excluded');
assert.equal(P.normalizeCommons({pageid:9,imageinfo:[{url:'https://upload.wikimedia.org/photo.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:photo.jpg',mime:'image/jpeg',extmetadata:{LicenseShortName:{value:'CC BY 4.0'},LicenseUrl:{value:'javascript:alert(1)'}}}]}),null,'unsafe Commons licence URL is excluded');
const bits=P.hashBits(Array.from({length:72},(_,i)=>i%9));
assert.equal(bits.length,64);
assert.equal(P.hamming(bits,bits),0);
assert.equal(P.hamming('0'.repeat(64),'1'.repeat(64)),64);
(async()=>{
 const found=await P.search('office teamwork',1,'commercial');
 assert.equal(calls.length,1,'search calls API only after explicit request');
 assert.equal(found.results.length,1);
 assert.equal(found.results[0].license,'cc0');
 assert.equal(found.results[0].creator,'CANVIO Test');
 failOpenverse=true;
 const fallback=await P.search('community office',1,'commercial');
 assert.equal(calls.length,3,'Openverse failure triggers one Commons fallback request');
 assert.equal(fallback.results[0].provider,'Wikimedia Commons');
 assert.equal(fallback.results[0].license,'cc-by-sa');
 assert.equal(fallback.results[0].creator,'Photo Maker');
 console.log('P280 PASS: Openverse + Commons fallback, license allowlist, safe URLs, attribution, dHash, explicit-only fetch.');
})().catch(e=>{console.error(e);process.exit(1);});
