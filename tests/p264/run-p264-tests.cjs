'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto,createHash}=require('node:crypto');
const root=path.join(__dirname,'../..'),lib=path.join(root,'packs/library');
const store=Object.create(null),records=[];let created=0,limit=0;
const assets={list:()=>records.slice(),addBlob:async f=>{const r={id:'a'+(++created),name:f.name,mime:f.type};records.unshift(r);return r;},remove:async()=>{},use(){}};
const doc={readyState:'loading',addEventListener(){},getElementById(){return null;},head:{appendChild(){}}};
const fetched=[];
const w={CV:{assets},document:null,crypto:webcrypto,File,Blob,URL,setTimeout,clearTimeout,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},
 fetch:async u=>{fetched.push(u);const file=path.resolve(root,u);assert.ok(file.startsWith(path.join(root,'packs')+path.sep),'fetch stays inside packs: '+u);const b=fs.readFileSync(file);return{ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),json:async()=>JSON.parse(b)};}};
for(const f of ['canvio-p264-asset-hub.js','canvio-p264-graphic-maker.js','canvio-p264-design-kit.js']){
 const src=fs.readFileSync(path.join(root,f),'utf8');
 assert.ok(!/\beval\s*\(|new Function|https?:\/\/(?!www\.w3\.org)/.test(src),f+': no eval or remote URL');
 vm.runInNewContext(src,{window:w,document:doc,TextDecoder},{filename:f});
}
const H=w.CVAssetHubP264,G=w.CVGraphicMakerP264;
const sha=b=>createHash('sha256').update(b).digest('hex');
(async()=>{
 assert.equal(fetched.length,0,'nothing is fetched on load');
 const ix=await H.load();
 assert.ok(ix.rows.length>=14000,'library size');
 const raw=JSON.parse(fs.readFileSync(path.join(lib,'index.json'),'utf8'));
 let bodies=0,images=0;
 for(const set of raw.sets){
  assert.ok(set.license&&set.author&&set.source&&set.label,'licence fields: '+set.id);
  assert.equal(raw.items[set.id].length,set.count,'count: '+set.id);
  if(set.paint!=='image'){
   const maps={};
   for(const [variant,list] of Object.entries(set.variants))maps[variant]=list.map(m=>{const b=fs.readFileSync(path.join(lib,m.file));assert.equal(sha(b),m.sha256,m.file);const j=JSON.parse(b);for(const v of Object.values(j)){H.safeBody(v);bodies++;}return j;});
   const first=Object.keys(maps)[0];
   for(const r of raw.items[set.id])assert.ok(typeof maps[first][r[2]][r[0]]==='string',set.id+'/'+r[0]);
  }
 }
 for(const r of ix.rows.filter(r=>r.set.paint==='image')){const file=path.resolve(lib,r.path||r.set.dir+r.key+r.set.ext);assert.equal(sha(fs.readFileSync(file)),r.sha,file);images++;}
 assert.ok(fs.readdirSync(path.join(lib,'licenses')).length>=5&&fs.existsSync(path.join(lib,'NOTICE.md')));
 for(const bad of ['<script>x</script>','<path d="M0 0" onload="x"/>','<image href="a"/>','<path fill="url(#a)" d="M0 0"/>','<style>*{}</style>'])assert.throws(()=>H.safeBody(bad));
 const topics=['nhân sự','tuyển dụng','giáo dục','du lịch','ẩm thực','công nghệ','văn hóa','truyền thông','y tế','thể thao','tài chính','nông nghiệp','pháp luật','âm nhạc','thiên nhiên','cà phê','nhan su','du lich','rocket','coffee'];
 for(const t of topics)assert.ok(H.search(ix.rows,t,'all','all').length>0,'topic: '+t);
 assert.ok(H.search(ix.rows,'cà phê','all','all').slice(0,60).some(r=>/coffee|cup|ca phe/.test(r.n)));
 assert.equal(H.search(ix.rows,'zzqxjkv','all','all').length,0);
 assert.ok(H.search(ix.rows,'','3d','all').length>0&&H.search(ix.rows,'','vn','all').every(r=>r.set.style==='vn'||r.set.id==='vietnam'));
 const own=ix.rows.filter(r=>r.set.id==='vietnam-line');assert.equal(own.length,496);assert.equal(ix.rows.filter(r=>r.set.id==='vietnam').length,72);
 assert.ok(H.search(ix.rows,'','line','all').some(r=>r.set.id==='vietnam-line'));
 assert.ok((await(await H.file(own[0],{color:'#123456'})).text()).includes('#123456'),'own icons recolour');
 assert.ok(!/vnlogos/i.test(fs.readFileSync(path.join(lib,'index.json'),'utf8')+fs.readFileSync(path.join(lib,'NOTICE.md'),'utf8')));
 const row=H.search(ix.rows,'briefcase','line','lucide')[0];
 const text=await(await H.file(row,{color:'#ff0000',stroke:1.5,background:'circle',bgColor:'#00ff00',shadow:true,size:256})).text();
 for(const part of ['#ff0000','#00ff00','stroke-width="1.5"','width="256"'])assert.ok(text.includes(part),part);
 assert.ok(!text.includes('currentColor'));
 assert.ok(!(await(await H.file(row,{color:'"><script>',bgColor:'x'})).text()).includes('<script'));
 await H.add(row,{});
 assert.equal(JSON.parse(store['canvio145:meta'])[records[0].id].packId,'canvio-library-lucide');
 assert.equal(JSON.parse(store['canvio145:meta'])[records[0].id].license,'mit','ISC source normalizes to the shared P145 code');
 const iconpark=ix.rows.filter(r=>r.set.id==='iconpark');
 assert.equal(iconpark.length,66,'curated IconPark icon count');
 const iconparkBodies=await Promise.all(iconpark.map(r=>H.body(r)));
 assert.equal(iconparkBodies.length,66,'all curated IconPark SVG bodies resolve from their indexed shard');
 assert.ok(iconparkBodies.every(x=>typeof x==='string'&&x.includes('currentColor')),'all 66 SVG bodies are recolourable');
 assert.ok(iconpark.every(r=>r.creator),'per-icon author preserved');
 assert.ok(!iconpark.some(r=>/brand|logo/i.test(r.key+' '+r.label)),'proprietary brand marks excluded');
 const bankIcon=H.search(ix.rows,'bank','all','iconpark')[0];
 assert.ok(bankIcon&&bankIcon.creator,'IconPark category search');
 const bankSvg=await H.body(bankIcon);
 assert.ok(bankSvg.includes('currentColor'),'IconPark SVG normalized for recolouring');
 await H.add(bankIcon,{});
 const iconparkMeta=JSON.parse(store['canvio145:meta'])[records[0].id];
 assert.equal(iconparkMeta.packId,'canvio-library-iconpark');
 assert.equal(iconparkMeta.license,'apache-2.0');
 assert.equal(iconparkMeta.author,bankIcon.creator);
 /* graphic maker */
 const list=G.templates();assert.ok(list.length>=55,'templates: '+list.length);
 for(const group of ['Nền','Hình & nhãn','Infographic','Nhân vật','Cảnh minh họa','Bố cục dự án'])assert.ok(list.some(t=>t.group===group),group);
 for(const t of list)for(const choice of t.choices)for(const value of choice.values){const out=G.render(t.id,{options:{[choice.key]:value},seed:3}).svg;assert.ok(!/NaN|undefined|Infinity/.test(out),t.id+' '+choice.key+'='+value);}
 for(const role of w.CVDesignKitP264.roles)for(const pose of w.CVDesignKitP264.poses)assert.ok(!/NaN|undefined/.test(G.render('ch-one',{options:{role,pose}}).svg));
 assert.equal(G.render('ch-one',{options:{role:'__proto__'}}).svg,G.render('ch-one',{}).svg);
 assert.throws(()=>G.register({id:'ch-one',draw(){}}));
 for(const t of list)for(const size of G.sizes)for(const palette of G.palettes()){
  const out=G.render(t.id,{size,palette,seed:5}).svg;
  assert.ok(!/NaN|undefined|Infinity/.test(out),t.id+' '+size);
 }
 const evil='<script>alert(1)</script> & "x"';
 for(const t of list){const out=G.render(t.id,{title:evil,rows:evil+'|'+evil}).svg;assert.ok(!out.includes('<script'),t.id);}
 assert.equal(G.render('bg-waves',{seed:9}).svg,G.render('bg-waves',{seed:9}).svg,'same seed, same art');
 assert.notEqual(G.render('bg-waves',{seed:9}).svg,G.render('bg-waves',{seed:10}).svg);
 assert.throws(()=>G.render('nope'));assert.throws(()=>G.render('bg-waves',{colors:['red','#000000','#000000','#000000']}));
 const local=H.locals();assert.ok(local.length>=50);assert.ok(H.search(local,'lịch','all','all').some(r=>r.key==='ly-calendar'));
 await G.add('ig-process',{});
 assert.equal(JSON.parse(store['canvio145:meta'])[records[0].id].license,'owned');
 while(records.length<200)records.push({id:'f'+records.length,name:'x'});
 await assert.rejects(async()=>G.add('ig-process',{}),/200/);await assert.rejects(async()=>H.add(row,{}),/200/);
 console.log(`P264 PASS: ${ix.rows.length} assets, ${bodies} vector bodies, ${images} images verified, ${list.length} generators`);
})().catch(e=>{console.error(e);process.exit(1);});
