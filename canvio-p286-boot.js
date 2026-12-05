(function(){var h=document.documentElement;try{h.setAttribute('data-nav',localStorage.getItem('canvio15.nav-mode')==='v16'?'v16':'shell')}catch(e){h.setAttribute('data-nav','shell')}
h.classList.add('cv-boot');var done=false;function go(){if(done)return;done=true;requestAnimationFrame(function(){requestAnimationFrame(function(){h.classList.remove('cv-boot')})})}
window.addEventListener('load',go);setTimeout(go,6000)})();
