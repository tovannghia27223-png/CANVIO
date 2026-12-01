'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),source=fs.readFileSync(path.join(root,'canvio-p285-glb-scroll.js'),'utf8');
const document={readyState:'loading',addEventListener(){},getElementById(){return null;}};
const context={console,Math,Number,String,Array,Object,JSON,Blob,document,MutationObserver:undefined};context.window=context;context.document=document;vm.createContext(context);
vm.runInContext(source,context,{filename:'canvio-p285-glb-scroll.js'});
const api=context.CVScrollGLBP285;if(!api)throw Error('P285.2 API missing');
let count=0;function ck(name,v){if(!v)throw Error('FAIL '+name);count++;console.log('PASS '+name);}
Object.entries(api.tests()).forEach(([k,v])=>ck(k,v===true));
const sample='<!doctype html><html><head></head><body><section data-canvio-scroll-glb="1" data-canvio-scroll-glb-data="data:model/gltf-binary;base64,AAAA"></section></body></html>';
const out=api.inject(sample);
ck('GLB export adds scoped stage styles',out.includes('id="canvio-p285-glb-style"')&&out.includes('.canvio-p285-glb-stage'));
ck('GLB export adds a module runtime',out.includes('type="module" id="canvio-p285-glb-runtime"')&&out.includes('GLTFLoader'));
ck('GLB export uses only same-origin Three runtime',out.includes("assets/three/build/three.module.js")&&!out.includes('https://')&&!out.includes('<script src='));
ck('GLB export supports reduced motion',out.includes('prefers-reduced-motion'));
ck('GLB export injects before body close',out.indexOf('canvio-p285-glb-runtime')<out.indexOf('</body>'));
ck('GLB export is idempotent',api.inject(out)===out);
ck('non-GLB page stays unchanged',api.inject('<html><body><p>plain</p></body></html>')==='<html><body><p>plain</p></body></html>');
console.log('P285.2 PASS: '+count+' assertions');
