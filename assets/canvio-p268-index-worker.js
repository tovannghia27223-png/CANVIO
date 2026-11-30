/* P268 local-only index worker. No network, storage, or file-system access. */
'use strict';
function normalize(value){
 return String(value==null?'':value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
}
function hex(buffer){
 return Array.from(new Uint8Array(buffer)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');
}
self.onmessage=async function(event){
 var m=event.data||{},id=m.id;
 try{
  if(m.type==='filter'){
   var q=normalize(m.query||''),kind=String(m.kind||'all'),rows=Array.isArray(m.items)?m.items:[];
   var ids=rows.filter(function(x){
    if(kind!=='all'&&String(x.kind)!==kind)return false;
    if(!q)return true;
    return normalize([x.name,x.path,x.kind,x.license].join(' ')).indexOf(q)>=0;
   }).map(function(x){return String(x.id);});
   self.postMessage({id:id,ok:true,result:ids});
  }else if(m.type==='hash'){
   if(!(m.buffer instanceof ArrayBuffer))throw new Error('Hash payload is not an ArrayBuffer.');
   var digest=await crypto.subtle.digest('SHA-256',m.buffer);
   self.postMessage({id:id,ok:true,result:hex(digest)});
  }else{
   throw new Error('Unknown P268 worker operation.');
  }
 }catch(error){
  self.postMessage({id:id,ok:false,error:String(error&&error.message||error).slice(0,180)});
 }
};
