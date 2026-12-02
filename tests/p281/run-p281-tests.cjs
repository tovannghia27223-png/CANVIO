'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),T=require(path.join(root,'canvio-p281-type-standard.js'));
assert.deepEqual(T.scale,[12,13,14,16,20,24,32]);assert.deepEqual(T.weights,[400,600,700]);
for(let s=6;s<=60;s+=0.25)for(const tag of ['','H1','H2','H3'])for(const note of [0,1])for(const control of [0,1])
  assert.ok(T.scale.includes(T.sizeFor({size:s,tag,note:!!note,control:!!control})),'off-scale result for '+s);
assert.equal(T.sizeFor({size:9,control:true}),13);assert.equal(T.sizeFor({size:8}),12);
assert.equal(T.sizeFor({size:13,tag:'H2'}),16);assert.equal(T.sizeFor({size:27,tag:'H1'}),24);assert.equal(T.sizeFor({size:11,note:true}),12);
assert.equal(T.weightFor(750),700);assert.equal(T.weightFor(650),700);assert.equal(T.weightFor(500),600);assert.equal(T.weightFor(300),400);
assert.ok(T.isIcon('✦')&&T.isIcon('🎬')&&!T.isIcon('Lưu')&&!T.isIcon('12'));
/* Binding rule: every module added after the standard may only declare sizes from the scale, and may not pick its own UI font. */
const legacy=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'legacy-modules.json'),'utf8')));
const files=[...fs.readdirSync(root),...fs.readdirSync(path.join(root,'assets')).map(f=>'assets/'+f)].filter(f=>/(^|\/)canvio-[^/]*\.js$/.test(f)&&!legacy.has(f)&&f!=='canvio-p281-type-standard.js');
const bad=[];
for(const f of files){const s=fs.readFileSync(path.join(root,f),'utf8');
  for(const m of s.matchAll(/font-size\s*:\s*([0-9.]+)(px|pt|rem|em)/g))if(m[2]!=='px'||!T.scale.includes(Number(m[1])))bad.push(f+': '+m[0]);
  for(const m of s.matchAll(/font-family\s*:\s*([^;}'"]+)/g))if(!/^(inherit|var\(--cv-ui-font|ui-monospace|monospace)/.test(m[1].trim()))bad.push(f+': '+m[0]);}
assert.deepEqual(bad,[],'New modules must follow the P281 type standard:\n'+bad.join('\n'));
console.log('P281 PASS');
