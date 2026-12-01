'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('canvio-p286-skill-workflow-hub.js','utf8');
const win={};
const document={readyState:'loading',addEventListener(){},getElementById(){return null;},documentElement:null};
vm.runInNewContext(source,{window:win,document,console,Promise,Array,Object,String,Number,Math,RegExp,Error,Set,Map,JSON,Date});
const api=win.CVWorkflowHubP286;
assert.ok(api,'P286 API exists');
const report=api.tests();
for(const [key,value] of Object.entries(report))assert.equal(value,true,'P286 '+key);
assert.equal(api.list().length,9);
assert.ok(api.search('figma','design').length>=1);
assert.ok(api.search('nhan su','business').some(x=>x.id==='hr-business-campaign'));
assert.equal(api.get('shopify-commerce-launch').provider,'Shopify');
const prompt=api.build('video-motion-storyboard','Video tuyển dụng 30 giây','9:16, tiếng Việt, có phụ đề');
assert.ok(prompt.includes('Video tuyển dụng 30 giây'));
assert.ok(prompt.includes('9:16, tiếng Việt, có phụ đề'));
assert.ok(prompt.includes('Không giả lập kết nối Remotion'));
assert.ok(prompt.includes('Không nói đã kết nối, chạy hoặc kiểm thử'));
assert.throws(()=>api.build('missing','x','y'),/Không tìm thấy workflow/);
assert.equal(api.mount(),false,'No page => no UI injection');
assert.ok(!/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|api[_-]?key|new Function|\beval\s*\(/i.test(source),'No network, credential, storage or dynamic-code execution');
assert.ok(source.includes('function setStatus(message)'),'Status updates use a distinct setter');
assert.ok(!source.includes("function status(message)"),'No status DOM/function name collision');
assert.ok(source.includes('var(--cv-accent'),'Theme-aware active accent styling');
assert.ok(source.includes('prefers-reduced-motion'),'Reduced-motion support');

class MockNode{
 constructor(tag){this.tagName=String(tag).toUpperCase();this.children=[];this.listeners={};this.attributes={};this.style={};this.parentNode=null;this.textContent='';this.value='';this.id='';this.className='';this.hidden=false;this.disabled=false;this.readOnly=false;this.type='';this.href='';this.target='';this.rel='';}
 appendChild(node){node.parentNode=this;this.children.push(node);if(this.tagName==='SELECT'&&this.value===''&&node.tagName==='OPTION')this.value=node.value;return node;}
 removeChild(node){this.children=this.children.filter(x=>x!==node);node.parentNode=null;return node;}
 replaceChildren(...nodes){this.children=[];nodes.forEach(n=>this.appendChild(n));}
 setAttribute(k,v){this.attributes[k]=String(v);}
 addEventListener(k,fn){(this.listeners[k]||(this.listeners[k]=[])).push(fn);}
 trigger(k){(this.listeners[k]||[]).forEach(fn=>fn({target:this}));}
 select(){}
}
const root=new MockNode('html'),head=new MockNode('head'),body=new MockNode('body'),page=new MockNode('section');page.id='page-promptForge';
root.appendChild(head);root.appendChild(body);root.appendChild(page);
const doc={
 readyState:'complete',head,body,documentElement:root,
 createElement(tag){return new MockNode(tag);},
 getElementById(id){let found=null;function visit(node){if(found)return;if(node.id===id){found=node;return;}for(const child of node.children||[])visit(child);}visit(root);return found;},
 execCommand(){return true;}
};
const app={navigator:{},CV:{go(route){app.lastRoute=route;}}};
vm.runInNewContext(source,{window:app,document:doc,console,Promise,Array,Object,String,Number,Math,RegExp,Error,Set,Map,JSON,Date});
const ui=app.CVWorkflowHubP286;
assert.ok(ui,'P286 UI API registered');
assert.ok(doc.getElementById('cv286-card'),'Hub mounted on existing Prompt Forge route');
assert.equal(doc.getElementById('cv286-grid').children.length,9,'All workflow cards rendered');
const search=doc.getElementById('cv286-search');
search.value='nhan su';search.trigger('input');
assert.equal(doc.getElementById('cv286-grid').children.length,1,'Vietnamese-normalized UI search returns HR workflow');
doc.getElementById('cv286-grid').children[0].trigger('click');
assert.equal(doc.getElementById('cv286-selected-title').textContent,'Chiến dịch Business & HR');
assert.equal(doc.getElementById('cv286-source').href,'https://github.com/tovannghia27223-png/CANVIO');
doc.getElementById('cv286-brief').value='Landing page tuyển dụng nhân sự';
doc.getElementById('cv286-context').value='Tiếng Việt, responsive, theo Spatial theme';
doc.getElementById('cv286-build').trigger('click');
const output=doc.getElementById('cv286-output');
assert.ok(output.value.includes('Landing page tuyển dụng nhân sự'),'UI prompt includes user brief');
assert.ok(output.value.includes('theo Spatial theme'),'UI prompt includes user context');
assert.equal(output.readOnly,true,'Generated prompt output is read-only');
assert.equal(doc.getElementById('cv286-copy').disabled,false,'Copy enabled after prompt generation');
doc.getElementById('cv286-copy').trigger('click');
assert.equal(doc.getElementById('cv286-status').textContent,'Đã sao chép prompt.','Copy fallback reports success');
doc.getElementById('cv286-open').trigger('click');
assert.equal(app.lastRoute,'poster','Opens selected workflow destination');
assert.equal(ui.mount(),false,'Mount remains idempotent');
assert.equal(page.children.filter(x=>x.id==='cv286-card').length,1,'No duplicate UI card');
console.log('P286 PASS: '+Object.keys(report).length+'/ '+Object.keys(report).length+' source/API checks + 13 mocked UI interaction assertions; 9 workflows, Vietnamese search, prompt/copy/handoff, theme/reduced-motion contract, no remote runtime or credential path.');
