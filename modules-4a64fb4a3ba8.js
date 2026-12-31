/* Theorem 5.29 in arXiv:2503.21265v2. Exponents of a fixed q, no floating-point roots.
   A zero scalar is represented by -1. In particular exponent 0 means the unit. */
(function(){
'use strict';
const orders=[3,5,7,9,15],sub='₀₁₂₃₄',D='/module-categories/',host='https://mathshibata.github.io';
const vars=[['r'],['r','xi'],['r','zeta'],['r','xi','zeta','eta'],['alpha','beta','xi']];
const letters={r:'r',xi:'ξ',zeta:'ζ',eta:'η',alpha:'α',beta:'β'};
const cols=['r','xi','zeta','eta','alpha','beta'];
const span=n=>Array.from({length:n},(_,i)=>i);
const scalars=n=>[-1,...span(n)];
const div=n=>span(n).map(i=>i+1).filter(d=>n%d===0);
const mod=(i,n)=>((i%n)+n)%n;
const phase=(v,d,n)=>v<0?-1:mod(v+d,n);
const lbl=t=>t===-1?'0':t===0?'1':t===1?'q':'q^'+t;
const math=t=>t>1?'q<sup>'+t+'</sup>':lbl(t);
const vtext=(k,t)=>k==='r'?String(t):lbl(t);
const vmark=(k,t)=>k==='r'?String(t):math(t);
const family=i=>'A'+sub[i];
const familyPage=i=>D+'a'+i+'/';
function validate(x,sample=false){
 const {n,i,v}=x;
 if(!Number.isInteger(n)||n<3||n>99||n%2===0||(sample&&!orders.includes(n)))return false;
 if(!Number.isInteger(i)||i<0||i>4||!Array.isArray(v)||vars[i].length!==v.length||!v.every(Number.isInteger))return false;
 if(i!==4&&(v[0]<1||n%v[0]!==0||((i===1||i===2)&&v[0]===1)))return false;
 if(i===3&&v[0]!==n&&v[3]!==-1)return false;
 if(i===4&&v[0]<0&&v[1]<0)return false;
 return v.slice(i===4?0:1).every(t=>t>=-1&&t<n);
}
function dimension({n,i,v}){return i===4?n:v[0]*[1,n,n,n*n][i];}
function code({n,i,v}){
 return 'n'+n+'-a'+i+'-'+v.map((t,j)=>vars[i][j]==='r'?'r'+t:lbl(t).replace('^','')).join('-');
}
function normalize(x){
 const v=x.v.slice();
 if(x.i===3&&v[3]>=0)v[3]=0;
 if(x.i===4){if(v[0]>=0)v[0]=0;if(v[1]>=0)v[1]=0;}
 return {i:x.i,n:x.n,v};
}
function parseCode(text,sample=false){
 if(typeof text!=='string'||text.length>30||!/^n\d+-a[0-4](-(?:r\d+|0|1|q\d*)){1,4}$/.test(text))throw Error('The code is not a presentation in this database.');
 const [a,b,...t]=text.split('-'),n=+a.slice(1),i=+b[1];
 const v=t.map(k=>k==='0'?-1:k==='1'?0:k==='q'?1:+k.slice(1));
 const obj={n,i,v};
 if(!validate(obj,sample)||code(obj)!==text||(sample&&code(normalize(obj))!==text))throw Error('Check the order, divisor and parameters. This link is outside the displayed sample or uses an invalid presentation.');
 return obj;
}
function rows(n){
 if(!orders.includes(n))throw Error('Choose one of the five sample orders.');
 const R=div(n),S=scalars(n),a=[];
 const add=(i,v)=>a.push({n,i,v});
 for(const r of R)add(0,[r]);
 for(const i of [1,2])for(const r of R.slice(1))for(const x of S)add(i,[r,x]);
 for(const r of R)for(const x of S)for(const z of S)for(const e of r===n?[-1,0]:[-1])add(3,[r,x,z,e]);
 for(const [u,v] of [[0,-1],[-1,0],[0,0]])for(const x of S)add(4,[u,v,x]);
 return a;
}
function exportRow(obj){
 const {n,i,v}=obj;
 const id=code(obj);
 const r={id,N:n,family:'A'+i};
 for(const k of cols){const j=vars[i].indexOf(k);r[k]=j<0?'':k==='r'?v[j]:lbl(v[j]);}
 return {...r,algebra_dimension:dimension(obj),link:host+D+'records/#id='+id,source:'https://arxiv.org/pdf/2503.21265v2#page=39'};
}
function equiv(A,B){
 if(!validate(A)||!validate(B)||A.n!==B.n)throw Error('Use admissible presentations at the same fixed order. In A₄, α and β cannot both be zero.');
 const n=A.n,i=A.i,x=A.v,y=B.v;
 if(i!==B.i)return {yes:false,reason:'Theorem 5.29 separates different families, even when the ordinary algebras are isomorphic.'};
 if(i!==4){
  for(let j=0;j<Math.min(x.length,3);j++)if(x[j]!==y[j])return {yes:false,reason:'The parameter '+letters[vars[i][j]]+' must agree. Its two values are '+vtext(vars[i][j],x[j])+' and '+vtext(vars[i][j],y[j])+'.'};
  if(i!==3)return {yes:true,reason:'This family requires equality of every parameter. The two presentations agree.'};
  for(let j=0;j<n;j++)if(phase(x[3],2*j,n)===y[3])return {yes:true,j,reason:'The first three parameters agree. Take j = '+j+' in η′ = q²ʲ η.'};
  return {yes:false,reason:'A nonzero multiple of η cannot change whether η is zero.'};
 }
 if((x[0]===-1)!==(y[0]===-1)||(x[1]===-1)!==(y[1]===-1))return {yes:false,reason:'The positions of the nonzero coefficients α and β must agree.'};
 for(let j=0;j<n;j++){
  const t=mod(x[0]>=0?y[0]-x[0]-2*j:y[1]-x[1]+2*j,n);
  if(phase(x[0],t+2*j,n)===y[0]&&phase(x[1],t-2*j,n)===y[1]&&phase(x[2],n*t,n)===y[2])
   return {yes:true,j,t,reason:'Take j = '+j+' and t = '+lbl(t)+'. Both root coefficients match after rescaling, and t raised to the order N is 1.'};
 }
 return {yes:false,reason:'Matching a nonzero coordinate forces t to be a power of q. Thus t raised to the order N is 1 and ξ must agree.'};
}
function demo(i,n){
 if(!Number.isInteger(i)||i<0||i>5)throw Error('Choose a family from A₀ to A₄.');
 const a=(i,v)=>({n,i,v});
 return [
 [a(0,[1]),a(0,[n])],[a(1,[n,0]),a(1,[n,1])],[a(2,[n,-1]),a(2,[n,0])],
 [a(3,[n,-1,-1,0]),a(3,[n,-1,-1,2])],
 [a(4,[0,0,0]),a(4,[2,n-2,0])],
 [a(1,[n,0]),a(2,[n,0])]
 ][i];
}
function linkFor(A,B){return D+'compare/#pair='+code(A)+'~'+code(B);}
const api={orders,div,validate,code,normalize,parseCode,dimension,rows,equiv,demo,phase,exportRow};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document==='undefined')return;
const one=(s,el=document)=>el.querySelector(s);
const show=(s,visible=true)=>{one(s).hidden=!visible;};
const copy=one('[data-x-copy]');
const canonical=one('link[rel=canonical]').href;
const preview=location.hash==='#preview';
function swapHash(h){if(!preview)history.replaceState(null,'',h||location.pathname);}
function options(list,v){
 return list.map(([key,t])=>'<option value="'+String(key)+'"'+(key===v?' selected':'')+'>'+t+'</option>').join('');
}
function labelRow(row){
 return family(row.i)+'('+vars[row.i].map((k,j)=>vmark(k,row.v[j])).join(', ')+')';
}
const keyValues=row=>vars[row.i].map((k,j)=>letters[k]+'='+vtext(k,row.v[j])).join('  ');
function alertBox(id,txt){
 const x=one(id);x.textContent=txt||'';x.hidden=!txt;
}
function saveCSV(data){
 if(!data.length)return;
 const items=data.map(exportRow),keys=Object.keys(items[0]);
 const delimited=[keys,...items.map(x=>keys.map(k=>x[k]))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',delimited],{type:'text/csv;charset=utf-8'}));a.download='module-categories-N'+data[0].n+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
if(one('#mc-order')){
 const order=one('#mc-order'),r=one('#mc-div'),kind=one('#mc-type'),entries=Array.from(document.querySelectorAll('.mc-family'));
 function resetR(){
  r.innerHTML=options([['','All divisors'],...div(+order.value).map(d=>[d,d])],'');
 }
 function refresh(){
  const n=+order.value,t=+r.value;
  let nshow=0;
  for(const item of entries){
   const i=+item.dataset.family,gens=['G','GX','GY','GXY','W'][i];
   const avail=div(n).filter(d=>i===4?false:i===1||i===2?d!==1:true);
   item.hidden=!!((t&&!avail.includes(t))||(kind.value&&!gens.includes(kind.value)));
   if(!item.hidden)nshow++;
   const dims=i===4?[n]:(t?[t]:avail).map(z=>dimension({i,n,v:[z]}));
   one('.mc-dim',item).innerHTML='<small>dim A</small>'+dims.join(', ');
  }
  one('#mc-count').textContent=nshow+' of 5 families · N = '+n+'. '+(nshow?'Each dimension is that of the representative algebra. '+(t?'A₄ has no divisor parameter.':'Choose a family to see the equivalence rule.'):'Clear the filters or choose a different divisor. A₄ has no divisor parameter.');
 }
 one('#mc-reset').onclick=()=>{order.value='9';kind.value='';resetR();refresh();};
 order.onchange=()=>{resetR();refresh();};r.onchange=kind.onchange=refresh;resetR();refresh();show('.mc-find');
}
if(one('#mr-ui')){
 const n=one('#mr-n'),f=one('#mr-f'),r=one('#mr-r'),d=one('#mr-d'),query=one('#mr-id'),out=one('#mr-results'),now=one('#mr-entry');
 const max=12;
 let page=0,visible=[],selection=null,hash='',data=[];
 const searchKey=x=>(code(x)+' '+Object.entries(exportRow(x)).filter(([k,v])=>cols.includes(k)&&v!=='').map(([k,v])=>k+'='+v).join(' ')).toLowerCase();
 const filterText=t=>t.trim().toLowerCase().replace(/[ξζηαβ]/g,v=>({ξ:'xi',ζ:'zeta',η:'eta',α:'alpha',β:'beta'})[v]).replace(/\s*=\s*/g,'=');
 function fillSelect(el,items,first){
  el.innerHTML=options([['',first],...items.map(v=>[String(v),String(v)])],'');
 }
 function fresh(order=3,selection=''){
  n.value=order;data=rows(+n.value).map(x=>({...x,search:searchKey(x)}));
  f.value=selection;fillSelect(r,div(+n.value),'Any');
  fillSelect(d,[...new Set(data.map(dimension))].sort((a,b)=>a-b),'Any');
  query.value='';page=0;
 }
 function selectedPanel(obj){
  const a=exportRow(obj);
  const attrs=vars[obj.i].map((k,j)=>'<span>'+letters[k]+' = <b>'+vmark(k,obj.v[j])+'</b></span>').join('');
  const alt=demo(obj.i,obj.n)[0];
  return '<section class="mr-card"><div class="x-actions"><small>'+a.id+'</small><button class="mr-close" type="button">Back to list</button></div><h2>'+labelRow(obj)+'</h2><div class="mr-values"><span>N = <b>'+obj.n+'</b></span>'+attrs+'<span>dim A = <b>'+dimension(obj)+'</b></span></div>'+
    '<div class="r-links"><a href="'+familyPage(obj.i)+'">Relations and coaction</a><a href="'+linkFor(obj,alt)+'">Use as A in a comparison</a><a href="'+a.source+'">Theorem 5.29 ↗</a></div></section>';
 }
 function describe(){
  const sf=selection?('#id='+code(selection)):'#N='+n.value+(f.value!==''?'&f='+f.value:'')+(r.value?'&r='+r.value:'')+(d.value?'&dim='+d.value:'')+(query.value?'&filter='+encodeURIComponent(query.value):'')+(page?'&page='+(page+1):'');
  return sf;
 }
 function row(obj){
  return '<div class="mr-row"><button type="button" data-open="'+code(obj)+'"><span>'+labelRow(obj)+'</span><small>'+code(obj)+'</small></button><span class="mr-params">'+keyValues(obj)+'</span><span class="mr-size"><small>dim A </small>'+dimension(obj)+'</span><a href="'+linkFor(obj,demo(obj.i,obj.n)[0])+'" aria-label="Compare '+code(obj)+'">Compare →</a></div>';
 }
 function draw(scroll=false,change=true){
  alertBox('#mr-error','');show('#mr-page');show('#mr-export',!selection);show('.mr-pagebar',!selection);
  const search=filterText(query.value).split(/\s+/).filter(Boolean);
  visible=data.filter(z=>(f.value===''||z.i===+f.value)&&(!r.value||(z.i!==4&&z.v[0]===+r.value))&&(!d.value||dimension(z)===+d.value)&&search.every(k=>z.search.split(' ').some(t=>k.includes('=')?k===t:t.includes(k))));
  const pages=Math.max(1,Math.ceil(visible.length/max));
  if(page>=pages&&!change)throw Error('The selected page is outside the filtered list. Reset the filters to browse.');
  if(page>=pages)page=0;
  const slice=visible.slice(page*max,(page+1)*max);
  now.innerHTML=selection?selectedPanel(selection):'';
  one('#mr-summary').textContent=selection?'Selected sample record · N = '+n.value:visible.length===0?'No records match. Clear a filter or choose a different order.':'Showing '+(page*max+1)+'–'+(page*max+slice.length)+' of '+visible.length+' · N = '+n.value;
  out.innerHTML=selection?'':slice.map(row).join('');
  one('#mr-where').textContent=(page+1)+' / '+pages;
  one('#mr-back').disabled=page===0;one('#mr-next').disabled=page+1>=pages;
  one('#mr-export').disabled=!visible.length;copy.hidden=false;copy.textContent=selection?'Copy record link':'Copy selection';
  hash=describe();if(change)swapHash(hash);
  if(scroll){
   const el=one('#mr-summary');el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
  }
 }
 function fromAddress(){
  const h=location.hash;if(h==='#maintext'&&data.length)return;selection=null;
  try{
   if(!h||h==='#preview'||h==='#maintext')fresh();
   else if(/^#family-[0-4]$/.test(h))fresh(3,h.slice(-1));
   else if(h.startsWith('#id=')){selection=parseCode(h.slice(4),true);fresh(selection.n,String(selection.i));}
   else if(h.length<800&&h.startsWith('#N=')){
    const val=new URLSearchParams(h.slice(1));
    if(!orders.includes(Number(val.get('N')))||[...val.keys()].some(k=>!['N','f','r','dim','filter','page'].includes(k)||val.getAll(k).length!==1))throw Error('Check the order and filters in the shared link.');
    fresh(+val.get('N'));
    for(const [name,el]of [['f',f],['r',r],['dim',d]])if(val.has(name)){
     const t=val.get(name);el.value=t;
     if(!t||el.value!==t)throw Error('A selected filter is unavailable for this order.');
    }
    query.value=val.get('filter')||'';if(query.value.length>64)throw Error('This filter is too long.');
    if(val.has('page')){
     if(!/^[1-9]\d{0,2}$/.test(val.get('page')))throw Error('Check the page number.');
     page=+val.get('page')-1;
    }
   }else throw Error('Check the record link or reset the filters to browse.');
   draw(false,false);
  }catch(e){fresh();show('#mr-page',false);copy.hidden=true;one('#mr-export').disabled=true;visible=[];alertBox('#mr-error',e.message);}
 }
 function resetFromInputs(){selection=null;page=0;draw();}
 n.onchange=()=>{fresh(+n.value,f.value);resetFromInputs();};
 f.onchange=r.onchange=d.onchange=query.oninput=resetFromInputs;
 out.onclick=e=>{const b=e.target.closest('[data-open]');if(!b)return;selection=parseCode(b.dataset.open,true);draw(true);};
 now.onclick=e=>{if(!e.target.closest('.mr-close'))return;selection=null;draw(true);};
 one('#mr-clear').onclick=()=>{fresh();resetFromInputs();};
 one('#mr-back').onclick=()=>{if(page>0){page--;draw(true);}};
 one('#mr-next').onclick=()=>{if((page+1)*max<visible.length){page++;draw(true);}};
 one('#mr-export').onclick=()=>saveCSV(visible);
 copy.onclick=()=>{if(hash&&!copy.hidden)window.pagesCopy(canonical+hash,copy);};
 window.addEventListener('hashchange',fromAddress);
 fromAddress();show('#mr-static',false);show('#mr-ui');
}
if(one('#mt-ui')){
 const order=one('#mt-n'),result=one('#mt-result');
 const boxes=['l','r'].map(t=>one('#mt-'+t+' div'));
 let pair,hash='';
 function panel(A,j){
  const {i,n,v}=A;
  function field(k,t,optionsList,sel,disabled=false){
   const id='mt-'+j+'-'+k;
   return '<label for="'+id+'">'+t+'<select id="'+id+'" data-key="'+k+'"'+(disabled?' disabled':'')+'>'+options(optionsList,sel)+'</select></label>';
  }
  let t=field('family','Family',span(5).map(i=>[i,family(i)]),i);
  vars[i].forEach((k,b)=>{
   if(k==='r')t+=field(k,k,div(n).filter(a=>a!==1||![1,2].includes(i)).map(a=>[a,a]),v[b]);
   else t+=field(k,letters[k],scalars(n).map(a=>[a,lbl(a)]),v[b],k==='eta'&&v[0]!==n);
  });
  boxes[j].innerHTML=t+'<a href="'+familyPage(i)+'">About '+family(i)+' ↗</a>';
 }
 function summarize(update=true){
  show('#mt-notice',false);
  result.innerHTML='';alertBox('#mt-error','');copy.hidden=true;
  try{
   const [A,B]=pair,R=equiv(A,B);
   const label=R.yes?'Equivalent':'Inequivalent';
   const rep=[A,B].map(t=>{const id=code(normalize(t));return '<div><b>'+labelRow(t)+'</b><span>dim A = '+dimension(t)+'</span>'+(orders.includes(t.n)?'<a href="'+D+'records/#id='+id+'">Representative '+id+'</a>':'')+'</div>';}).join('');
   result.innerHTML='<section class="mt-answer '+tones(R.yes)+'"><h2>'+label+'</h2><p>'+R.reason.replace(/q\^(\d+)/g,'q<sup>$1</sup>').replace('q²ʲ','q<sup>2j</sup>')+'</p><div class="mt-reps">'+rep+'</div></section>';
   hash=linkFor(A,B).split('/').pop();copy.hidden=false;
   if(update)swapHash(hash);
  }catch(e){alertBox('#mt-error',e.message);if(update)swapHash('');}
 }
 function tones(v){return v?'yes':'no';}
 function display(entries,update=true){
  pair=entries;order.value=pair[0].n;
  pair.forEach(panel);summarize(update);
 }
 function fromAddress(){
  const h=location.hash;if(h==='#maintext'&&pair)return;
  try{
   if(!h||h==='#maintext'||h==='#preview')display(demo(4,3),false);
   else if(h==='#same-algebra')display(demo(5,3),false);
   else if(/^#family-[0-4]$/.test(h))display(demo(+h.slice(-1),3),false);
   else if(/^#pair=[a-z0-9-]+~[a-z0-9-]+$/.test(h)&&h.length<70){
    const a=h.slice(6).split('~').map(k=>parseCode(k));
    if(a[0].n!==a[1].n)throw Error('Different orders cannot be compared.');
    display(a,false);
   }else throw Error('The link must give two valid presentations at the same order.');
   show('.mt-panels');show('#mt-clone');show('#mt-swap');
  }catch(e){
   pair=null;hash='';copy.hidden=true;result.innerHTML='';show('.mt-panels',false);show('#mt-clone',false);show('#mt-swap',false);alertBox('#mt-error',e.message+' Use one of the examples to start again.');
  }
 }
 boxes.forEach((el,b)=>el.addEventListener('change',e=>{
  if(!pair)return;
  const key=e.target.dataset.key,val=+e.target.value;
  if(key==='family')pair[b]=demo(val,+order.value)[0];
  else{
   const record=pair[b];
   record.v[vars[record.i].indexOf(key)]=val;
   if(record.i===3&&record.v[0]!==record.n)record.v[3]=-1;
  }
  if(key==='family'||key==='r'){
   panel(pair[b],b);
   one('[data-key="'+key+'"]',el).focus({preventScroll:true});
  }
  summarize();
 }));
 function loadDemo(i){
  show('.mt-panels');show('#mt-clone');show('#mt-swap');display(demo(i,+order.value));
 }
 one('#mt-tries').onclick=e=>{const b=e.target.closest('[data-try]');if(b)loadDemo(+b.dataset.try);};
 order.onchange=()=>{
  if(!pair){loadDemo(4);return;}
  const n=+order.value;
  const next=pair.map(A=>{
   const v=A.v.map((t,j)=>vars[A.i][j]==='r'?(t===A.n||n%t!==0?n:t):t<0?-1:mod(t,n));
   if(A.i===3&&v[0]!==n)v[3]=-1;
   return {n,i:A.i,v};
  });
  display(next);
  const note=one('#mt-notice');
  note.textContent='Now q has order '+n+'. Exponents are reduced modulo '+n+'. A full or incompatible divisor becomes '+n+'. The comparison uses the new order on both sides.';
  note.hidden=false;
 };
 one('#mt-clone').onclick=()=>{if(pair)display([pair[0],{...pair[0],v:pair[0].v.slice()}]);};
 one('#mt-swap').onclick=()=>{if(pair)display([pair[1],pair[0]]);};
 copy.onclick=()=>{if(hash&&!copy.hidden)window.pagesCopy(canonical+hash,copy);};
 window.addEventListener('hashchange',fromAddress);fromAddress();show('#mt-ui');show('#mt-static',false);
}
})();
