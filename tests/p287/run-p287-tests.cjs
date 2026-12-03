'use strict';
/* P287 binding test: interface CSS in the sources stays on the P281 type scale. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..','..');
const snap=require(path.join(root,'scripts','p287-type-snap.cjs'));
const P281=require(path.join(root,'canvio-p281-type-standard.js'));
let failed=0;
function ok(name,cond,info){console.log((cond?'PASS ':'FAIL ')+name+(cond||info===undefined?'':' '+JSON.stringify(info)));if(!cond)failed++;}

ok('scale equals the P281 scale',JSON.stringify(snap.SCALE)===JSON.stringify(P281.scale),[snap.SCALE,P281.scale]);
let same=true,bad=[];
for(let px=7;px<=28;px+=0.5){
  const a=snap.snapText(px),b=P281.sizeFor({tag:'',size:px,note:false,control:false});
  if(a!==b){same=false;bad.push([px,a,b]);}
  const c=snap.snapControl(px),d=P281.sizeFor({tag:'',size:px,note:false,control:true});
  if(c!==d){same=false;bad.push(['control',px,c,d]);}
}
ok('source snapping uses exactly the P281 run-time mapping',same,bad.slice(0,5));
ok('every snapped size is on the scale',[7,8.5,9.5,10.8,11.5,12.4,15,17,19,23,27].every(v=>snap.SCALE.includes(snap.snapText(v))&&snap.SCALE.includes(snap.snapControl(v))));

/* design and generic rules are never rewritten */
ok('a design preview rule is left alone',snap.decide('#cv259-preview .cv259-sample',10,false)===null);
ok('a bare tag rule is left alone',snap.decide('h1',22,false)===null);
ok('a shared class rule is rewritten only in the core stylesheet',snap.decide('.btn-soft',10,true)===13&&snap.decide('.btn-soft',10,false)===null);
ok('an icon tile rule is left alone',snap.decide('.stat .si',17,true)===null);
ok('an icon rule is left alone',snap.decide('.cv999-ic',17,false)===null);
ok('a module panel rule is rewritten',snap.decide('#cv135-panel p',11,false)===12);
ok('a module button rule uses the control step',snap.decide('#cv135-panel button',11,false)===13);

/* the sources hold no interface size off the scale */
const left=[];
for(const f of snap.files(root)){
  const r=snap.rewrite(fs.readFileSync(path.join(root,f),'utf8'),snap.CORE_MODULES.has(f));
  if(r.changed)left.push([f,r.changed]);
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ri=snap.rewriteIndex(html);
if(ri.changed)left.push(['index.html',ri.changed]);
ok('module sources hold no interface font-size off the scale',left.filter(x=>x[0]!=='index.html').length===0,left.slice(0,6));
ok('index.html core stylesheet holds no interface font-size off the scale',!left.some(x=>x[0]==='index.html'),left.filter(x=>x[0]==='index.html'));
console.log(failed?'P287 FAIL ('+failed+')':'P287 PASS');
process.exit(failed?1:0);
