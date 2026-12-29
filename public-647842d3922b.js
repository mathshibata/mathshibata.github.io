/* Shared navigation, reading routes and coarse event counts for the personal research site. */
(() => {
 'use strict';
 const all=s=>Array.from(document.querySelectorAll(s)),one=s=>document.querySelector(s);
 const key="mathshibata.analytics.v1";
 const preview=location.hash==='#preview';
 const here=location.origin==='https://mathshibata.github.io';
 const local=!here||window.top!==window.self||preview;
 const privateBrowser=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
 const excluded=local||privateBrowser;
 let preference='';
 try{preference=localStorage.getItem(key)||'';}catch{}
 if(!['on','off','basic'].includes(preference))preference='';
 const code=document.body.dataset.activity;
 const post='https://script.google.com/macros/s/AKfycbxb_g4SR26-C7jJAkZ7lZd6W6cNJ1yHALghdNnGLiOeODYiSI0fUoB9p_rpO5mBFLpVGQ/exec';
 const mid='G-8JY0LW6X82';
 const allowed=k=>/^(?:B00|W00|P08|[DF](?:0[1-9]|10)|[QJLEX]0[1-8]|R0[1-6])$/.test(k)||
  (/^C[0-9]{4}$/.test(k)&&+k.slice(1,3)<=+k.slice(3)&&+k.slice(3)<92);
 function count(k){
  if(excluded||preference==='off'||document.visibilityState==='hidden'||!allowed(k))return;
  try{void fetch(post,{method:'POST',body:'g2:'+k,mode:'no-cors',credentials:'omit',
     referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});}catch{}
 }
 function referrer(){
  try{
   const x=new URL(document.referrer);
   if(!['http:','https:'].includes(x.protocol)||!/^([a-z0-9-]+\.)+[a-z]{2,24}$/i.test(x.hostname)||x.hostname.length>130)return '';
   return x.protocol+'//'+x.hostname+'/';
  }catch{return '';}
 }
 function tag(){window.dataLayer.push(arguments);}
 let previous='',ready=false;
 function pageview(){
  if(excluded||preference!=='on'||document.visibilityState==='hidden')return;
  const c=one('link[rel=canonical]');
  if(!c||!/^https:\/\/mathshibata\.github\.io\/(?:[a-z0-9-]+\/)*$/.test(c.href)||previous===c.href)return;
  const props={page_location:c.href,page_referrer:previous||referrer(),page_title:document.title};
  if(!ready){
   ready=true;
   window['ga-disable-'+mid]=false;
   window.dataLayer=window.dataLayer||[];
   tag('consent','default',{ad_user_data:'denied',ad_storage:'denied',ad_personalization:'denied',analytics_storage:'granted'});
   tag('js',new Date());
   tag('config',mid,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_domain:location.hostname,cookie_expires:2592000,cookie_update:false,...props});
   const el=document.createElement('script');el.async=true;el.referrerPolicy='no-referrer';
   el.src='https://www.googletagmanager.com/gtag/js?id='+mid;document.head.appendChild(el);
  }
  tag('event','page_view',{...props,send_to:mid});
  previous=c.href;
 }
 window.pagesMetrics=Object.freeze({count,pageview});
 function optPanel(){
  const panel=one('#site-privacy');
  if(!panel)return;
  const info=one('#consent-info');
  function update(){
   if(info)info.textContent=privateBrowser?'Your browser asks us not to measure activity.':preference==='on'?'Optional Analytics and anonymous counts are enabled.':preference==='off'?'Optional Analytics and anonymous counts are off.':'Only anonymous daily counts are enabled.';
  }
  const set=value=>{
   preference=value;
   try{localStorage.setItem(key,preference);}catch{}
   panel.hidden=true;
   if(value==='on')pageview();
   else{
    window['ga-disable-'+mid]=true;
    for(const item of document.cookie.split(';')){
     const name=item.trim().split('=')[0];
     if(name==='_ga'||name==='_ga_'+mid.slice(2))for(const suffix of ['','; Domain='+location.hostname]){
      document.cookie=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax'+suffix;
     }
    }
   }
   update();
   if(ready&&value!=='on')location.reload();
  };
  const restore=()=>{
   panel.hidden=false;
   panel.querySelector('[data-choice="off"]')?.focus({preventScroll:true});
  };
  if(!excluded){
   panel.hidden=!!preference;
   all('[data-openprefs]').forEach(x=>{x.hidden=false;x.addEventListener('click',restore);});
   panel.querySelectorAll('[data-choice]').forEach(x=>x.addEventListener('click',()=>set(x.dataset.choice)));
  }
  update();
 }
 optPanel();
 one('[data-sheet="8"]')?.addEventListener('click',()=>count('X07'));
 if(preview){
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(!a||a.origin!==location.origin||a.hasAttribute('download')||a.hash||a.hasAttribute('data-go'))return;
   if(a.pathname!==location.pathname&&!a.hasAttribute('data-step'))a.hash='preview';
  },true);
 }
 if(document.body.dataset.dynamic!=='db'){
  const run=()=>{count(code);pageview();};
  if(document.hidden)document.addEventListener('visibilitychange',run,{once:true});else run();
 }
 const info=s=>{
  const t=one('#pages-status');
  t.textContent=s;t.hidden=false;clearTimeout(info.timer);info.timer=setTimeout(()=>{t.hidden=true;},2200);
 };
 window.pagesCopy=async(url,b)=>{
  try{await navigator.clipboard.writeText(url);info(document.documentElement.lang==='ja'?'リンクをコピーしました．':'Link copied');}
  catch{
   const input=document.createElement('input');
   input.readOnly=true;input.value=url;input.setAttribute('aria-label','Copy this address');input.className='manual-link';
   b.insertAdjacentElement('afterend',input);input.select();input.addEventListener('blur',()=>input.remove(),{once:true});
  }
 };
 all('[data-copyurl]').forEach(b=>b.addEventListener('click',()=>{
  const u=one('link[rel=canonical]').href;
  window.pagesCopy(u+(/^#test-[0-7]-[01]-[0-7]-[012]$/.test(location.hash)?location.hash:''),b);
 }));
 all('[data-scroll-top]').forEach(b=>b.addEventListener('click',()=>{one('main').focus({preventScroll:true});window.scrollTo(0,0);}));
 const map=one('.study');
 if(map){
  const panels=all('.route-panel');
  const choose=(scroll=false)=>{
   const p=panels.find(x=>x.id===location.hash.slice(1))||one('#hopf-algebras');
   panels.forEach(x=>x.hidden=x!==p);
   all('[data-step]').forEach(x=>x.dataset.step===p.id?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
   if(scroll){p.focus({preventScroll:true});if(innerWidth<800||map.getBoundingClientRect().top<0||map.getBoundingClientRect().top>innerHeight/2)p.scrollIntoView({block:'start'});}
  };
  map.classList.add('active');
  all('a[href^="#"]').filter(el=>panels.some(x=>x.id===el.hash.slice(1))).forEach(a=>a.addEventListener('click',e=>{
   if(e.shiftKey||e.metaKey||e.altKey||e.ctrlKey)return;
   e.preventDefault();if(a.hash!==location.hash)history.pushState(null,'',a.hash);
   choose(true);
  }));
  addEventListener('hashchange',()=>choose(true));choose(!!location.hash&&!preview);
 }
 const qinput=one('#search-entry');
 if(qinput){
  const rows=all('[data-item]'),s=one('#search-scope'),status=one('#search-status');
  const norm=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]/g,'');
  const table=rows.map(a=>[a,norm(a.dataset.item+' '+a.textContent)]);
  function search(){
   const terms=qinput.value.trim().split(/\s+/).map(norm).filter(Boolean);
   let n=0;
   for(const [a,text] of table){const keep=(!s.value||s.value===a.dataset.kind)&&terms.every(t=>text.includes(t));a.hidden=!keep;if(keep)n++;}
   for(const g of all('.search-section'))g.hidden=!g.querySelector('a:not([hidden])');
   status.textContent=n===0?'No matches. Try a shorter phrase or search in all sections.':n+' result'+(n===1?'':'s');
  }
  qinput.addEventListener('input',search);s.addEventListener('change',search);
  one('#clear-search').addEventListener('click',()=>{qinput.value='';s.value='';search();qinput.focus();});
  one('.sitefind').hidden=false;search();
 }
})();
