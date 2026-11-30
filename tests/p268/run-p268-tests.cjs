'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'../../canvio-p268-local-library.js'),'utf8');
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function u16(v){return [v&255,(v>>>8)&255];}
function u32(v){return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];}
function storedZip(entries,opts={}){
 const local=[],central=[];let offset=0;
 for(const entry of entries){
  const name=Buffer.from(entry.name,'utf8'),data=Buffer.from(entry.data||''),crc=crc32(data),method=opts.method||0,flags=opts.flags||0;
  const localHeader=Buffer.from([0x50,0x4b,0x03,0x04,...u16(20),...u16(flags),...u16(method),0,0,0,0,...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0]);
  local.push(localHeader,name,data);
  const cd=Buffer.from([0x50,0x4b,0x01,0x02,...u16(20),...u16(20),...u16(flags),...u16(method),0,0,0,0,...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(offset)]);
  central.push(cd,name);offset+=localHeader.length+name.length+data.length;
 }
 const centralBytes=Buffer.concat(central),localBytes=Buffer.concat(local);
 const eocd=Buffer.from([0x50,0x4b,0x05,0x06,0,0,0,0,...u16(entries.length),...u16(entries.length),...u32(centralBytes.length),...u32(localBytes.length),0,0]);
 return Buffer.concat([localBytes,centralBytes,eocd]);
}
const records=[];
const localStore=Object.create(null);
let created=0;
const assets={
 list:()=>records.slice(),
 addBlob:async file=>{const rec={id:'asset-'+(++created),name:file.name,mime:file.type,size:file.size};records.unshift(rec);return rec;},
 render:()=>{}
};
const fakeDoc={readyState:'loading',addEventListener(){},querySelector(){return null;},getElementById(){return null;},createElement(){return{};},head:{appendChild(){}}};
const w={CV:{assets},CANVIOSecurity:{sanitizeSvg:raw=>({svg:String(raw)})},localStorage:{getItem:k=>localStore[k]??null,setItem:(k,v)=>{localStore[k]=String(v);}},Worker:null,showDirectoryPicker:null,crypto:webcrypto,TextEncoder,TextDecoder,Blob,File,URL,console,setTimeout,clearTimeout,MutationObserver:null};
w.window=w;
const sb={window:w,document:fakeDoc,navigator:{},console,Promise,Math,Number,String,Object,Array,Set,Map,WeakMap,JSON,RegExp,Date,Error,Blob,File,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,DataView,URL,crypto:webcrypto,setTimeout,clearTimeout,parseInt,isFinite};
vm.createContext(sb);vm.runInContext(source,sb,{filename:'canvio-p268-local-library.js'});
const api=w.CVLocalLibraryP268;if(!api)throw new Error('P268 API missing');
const results={};function check(k,v){assert.equal(!!v,true,k);results[k]=true;}
(async()=>{
 const tests=api.tests();Object.entries(tests).forEach(([k,v])=>check('unit '+k,v));
 const side=JSON.stringify({spdx:'CC0-1.0',source:'CANVIO local fixture',author:'CANVIO'});
 const good=storedZip([{name:'HR/briefcase.svg',data:'<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>'},{name:'HR/briefcase.svg.license.json',data:side}]);
 const parsed=await api.readStoredZip(new Blob([good],{type:'application/zip'}));
 check('stored ZIP parses supported asset and sidecar',parsed.files.length===1&&parsed.sidecars['HR/briefcase.svg'].spdx==='CC0-1.0');
 await api.scanZip(new Blob([good],{type:'application/zip'}));
 check('ZIP path is preserved as a unique item id',api.items().length===1&&api.items()[0].path==='HR/briefcase.svg'&&api.items()[0].license==='cc0');
 async function rejected(buffer,pattern){let ok=false;try{await api.readStoredZip(new Blob([buffer]));}catch(e){ok=pattern.test(e.message);}check('ZIP rejection '+pattern,ok);}
 await rejected(storedZip([{name:'../escape.svg',data:'x'}]),/Central Directory|đường dẫn/);
 await rejected(storedZip([{name:'HR/a.svg',data:'x'}],{method:8}),/STORE/);
 const bad=Buffer.from(good);bad[bad.indexOf(Buffer.from('<svg'))+3]^=1;await rejected(bad,/CRC32/);
 const traversal=storedZip([{name:'HR/a.svg',data:'x'}]);const decoded=Buffer.from(traversal);const fileName=Buffer.from('HR/a.svg');const central=decoded.indexOf(Buffer.from([0x50,0x4b,0x01,0x02]));decoded[central+46+3]=0x2e;await rejected(decoded,/Local Header có tên khác/);
 const original={kind:'directory',name:'HR',async *entries(){yield ['briefcase.svg',{kind:'file',name:'briefcase.svg',getFile:async()=>new File(['<svg/>'],'briefcase.svg',{type:'image/svg+xml'})}];yield ['briefcase.svg.license.json',{kind:'file',name:'briefcase.svg.license.json',getFile:async()=>new File([side],'briefcase.svg.license.json',{type:'application/json'})}];yield ['unknown.png',{kind:'file',name:'unknown.png',getFile:async()=>new File(['x'],'unknown.png',{type:'image/png'})}];},async getFileHandle(name){let saved='';return{name,async createWritable(){return{write:async value=>{saved=String(value);},close:async()=>{original.saved=saved;}};}};}};
 const scanned=await api.scanDirectory(original);
 check('directory scan indexes assets without copying them',scanned.count===2&&api.items().length===2&&records.length===0);
 const known=api.items().find(x=>x.name==='briefcase.svg'),unknown=api.items().find(x=>x.name==='unknown.png');
 check('sidecar maps SPDX license and unknown stays unknown',known.license==='cc0'&&unknown.license==='unknown');
 const filter=await api.filter('briefcase','all');
 check('worker-unavailable fallback search works',filter.length===1&&filter[0]===known.id);
 const hash=await api.hash(known.id);
 check('on-demand SHA-256 has 64 hexadecimal characters',/^[a-f0-9]{64}$/.test(hash));
 const inserted=await api.insert(known.id);
 check('insert writes only selected file into canonical Asset Library',inserted.id&&records.length===1&&records[0].name==='briefcase.svg');
 check('insert registers license in shared P145 metadata',JSON.parse(localStore['canvio145:meta'])[inserted.id].license==='cc0');
 const saved=await api.saveIndex();
 check('index persists into selected user folder only',saved.ok&&saved.count===2&&original.saved.includes('CANVIO_LOCAL_LIBRARY_INDEX'));
 check('no second application database declared',tests.noSecondDatabase===true);
 console.log(JSON.stringify({suite:'CANVIO P268 local folder library',passed:Object.keys(results).length,failed:0,checks:results},null,2));
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
