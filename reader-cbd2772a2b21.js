/* Topic filters, heading permalinks and deep links. No user text is sent anywhere. */
(()=>{
'use strict';
const one=(s,el=document)=>el.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const canonical=one('link[rel=canonical]').href;
for(const b of all('[data-x-copy]')){
 b.hidden=false;
 b.addEventListener('click',()=>{const id=b.dataset.xCopy;if(document.getElementById(id))window.pagesCopy(canonical+'#'+id,b);});
}
const items=all('.eb-card');
if(items.length){
 const query=one('#eb-words'),section=one('#eb-group'),toggle=one('#eb-open'),status=one('#eb-status');
 const key=v=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]/g,'');
 const titles=items.map(x=>[x,key(x.textContent+' '+x.dataset.words)]);
 function update(){
  const list=items.filter(t=>!t.hidden);
  toggle.disabled=!list.length;
  toggle.textContent=list.length&&list.every(x=>x.open)?'Collapse all':'Expand all';
 }
 function choose(){
  const words=query.value.trim().split(/\s+/).map(key).filter(Boolean);
  for(const [entry,t]of titles)entry.hidden=!((!section.value||entry.dataset.topic===section.value)&&words.every(w=>t.includes(w)));
  for(const s of all('.eb-group'))s.hidden=!one('.eb-card:not([hidden])',s);
  const n=items.filter(x=>!x.hidden).length;
  status.textContent=n?n+' of '+items.length+(n===1?' entry':' entries'):'No match. Try a shorter term or clear the filters.';
  update();
 }
 function resetHash(){
  if(location.hash&&location.hash!=='#preview')history.replaceState(null,'',location.pathname);
 }
 function jump(){
  const el=items.find(t=>'#'+t.id===location.hash);
  if(el){
   section.value=query.value='';choose();el.open=true;
   requestAnimationFrame(()=>{el.scrollIntoView({block:'start'});one('summary',el).focus({preventScroll:true});});
  }
 }
 items.forEach(x=>x.addEventListener('toggle',()=>{if(!x.open&&location.hash==='#'+x.id)resetHash();update();}));
 toggle.onclick=()=>{const list=items.filter(t=>!t.hidden),open=list.some(t=>!t.open);for(const t of list)t.open=open;update();};
 query.oninput=section.onchange=()=>{resetHash();choose();};
 one('#eb-clear').onclick=()=>{section.value=query.value='';resetHash();choose();query.focus();};
 one('.eb-tools').hidden=false;choose();jump();window.addEventListener('hashchange',jump);
 let state=[];
 addEventListener('beforeprint',()=>{state=items.map(x=>x.open);items.forEach(x=>{if(!x.hidden)x.open=true;});});
 addEventListener('afterprint',()=>{items.forEach((x,i)=>x.open=state[i]);});
}
const links=all('.rq-nav a');
if(links.length){
 const articles=all('.rq-story');
 let scheduled=false;
 function highlight(){
  scheduled=false;
  const current=articles.filter(x=>x.getBoundingClientRect().top<Math.min(300,innerHeight*0.39)).pop()||articles[0];
  for(const el of links){
   if(el.hash==='#'+current.id)el.setAttribute('aria-current','location');
   else el.removeAttribute('aria-current');
  }
 }
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(highlight);}},{passive:true});
 addEventListener('resize',highlight);highlight();
}
})();
