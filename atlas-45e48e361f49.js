(() => {
'use strict';
const one=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
if(one('.diagram')){
 const dim=()=>Number(location.hash.match(/^#dim-(10|[1-9])$/)?.[1]||8);
 let active=dim();
 const show=()=>{
  active=dim();
  all('.map-panel').forEach(p=>p.hidden=Number(p.dataset.dim)!==active);
  all('[data-pick]').forEach(a=>{if(+a.dataset.pick===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  const filter=Number(one('#difference').value);
  const include=one('#with-boson').checked;
  one('.diagram').classList.toggle('bosons',include);
  let count=0;
  all('.map-panel:not([hidden]) .orbit').forEach(orb=>{
   const self=orb.classList.contains('singleton');
   const has=i=>orb.dataset.flips.includes(String(i));
   const on=[true,self,!self,has(1),has(3),has(5)][filter];
   orb.hidden=!on;
   if(on)count+=self?1:2;
   orb.querySelectorAll('.map-boson').forEach(s=>s.hidden=!include);
  });
  all('.map-panel:not([hidden]) h3').forEach(h=>{
   const n=h.nextElementSibling.querySelectorAll('.orbit:not([hidden])').length;
   if(!h.dataset.original)h.dataset.original=h.innerHTML;
   h.hidden=n===0;
   if(!filter)h.innerHTML=h.dataset.original;
   else h.textContent=n+' '+(h.nextElementSibling.classList.contains('d-pairs')?'dual pair'+(n===1?'':'s'):'self-dual '+(n===1?'class':'classes'));
  });
  const state=one('.d-state');
  state.textContent=!filter?'':count?count+(count===1?' class':' classes')+' shown in dimension '+active+'.':'No matching class in dimension '+active+'. Try another dimension or remove the filter.';
 };
 one('.settings').hidden=false;
 one('.settings').addEventListener('change',show);
 all('[data-pick]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash!=='#preview')history.pushState(null,'',a.hash);
  else{history.replaceState(null,'',a.hash);}
  show();
 }));
 addEventListener('hashchange',show);
 show();
 if(location.hash.startsWith('#dim-'))requestAnimationFrame(()=>one('.d-controls').scrollIntoView());
}
if(one('.counter-form')){
 const nodes=all('[data-testid]'), map=Object.fromEntries(nodes.map(t=>[t.dataset.testid,t]));
 const inputs=all('.counter-form select');
 let expanded=false;
 const btn=one('#show-all'), list=one('.found');
 const go=(save=false)=>{
  const vals=inputs.map(s=>+s.value);
  if(save&&location.hash!=='#preview')history.replaceState(null,'','#test-'+vals.join('-'));
  const [a,dual,b,scope]=vals;
  const has=(el,k)=>el.dataset.facts[k]==='1';
  const eligible=nodes.filter(t=>has(t,a)&&(scope===0||has(t,7)===(scope===1)));
  const matches=eligible.filter(t=>!has(dual?map[t.dataset.dual]:t,b));
  const min=matches.length?Math.min(...matches.map(e=>+e.dataset.dim)):0;
  const small=matches.filter(e=>+e.dataset.dim===min);
  const displayed=expanded?matches:small;
  nodes.forEach(t=>{t.hidden=!displayed.includes(t);});
  list.hidden=!displayed.length;
  const msg=one('#verdict');
  const text=!eligible.length?'No class in this range meets the premise.':min?'Smallest dimension: '+min+'.':'No counterexample in dimensions 1–10.';
  const plural=n=>n===1?'class':'classes';
  const info=eligible.length+' '+plural(eligible.length)+' satisfy the premise. '+(min?matches.length+' fail the conclusion. '+small.length+' in the smallest dimension.':'');
  msg.innerHTML='<strong>'+text+'</strong><p>'+info+'</p>';
  btn.hidden=matches.length===small.length;
  btn.textContent=expanded?'Show the smallest dimension':'Show all '+matches.length+' counterexamples';
 };
 function read(values){
  if(values.length!==4||!inputs.every((s,i)=>[...s.options].some(o=>o.value===values[i])))return;
  inputs.forEach((s,i)=>s.value=values[i]);
 }
 one('.counter-form').hidden=false;
 one('.foundbuttons').hidden=false;
 one('.counter-form').addEventListener('change',()=>{expanded=false;go(true);});
 all('[data-test]').forEach(b=>b.addEventListener('click',()=>{read(b.dataset.test.split(','));expanded=false;go(true);}));
 btn.addEventListener('click',()=>{expanded=!expanded;go();});
 const fromLink=()=>{if(/^#test-[0-7]-[01]-[0-7]-[012]$/.test(location.hash))read(location.hash.slice(6).split('-'));expanded=false;go();};
 addEventListener('hashchange',fromLink);fromLink();
}
})();
