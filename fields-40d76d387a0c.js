/* Exact integer calculations for the published type A, type C and SL2 examples.
   No requests, local storage or identifiers. A calculation can be shared as a fragment. */
(function(){
'use strict';
const mod=(n,p)=>p?((n%p)+p)%p:n;
const fmt=n=>String(n).replace(/^-/,'−');
const num=a=>a.map(fmt).join(', ');
function prime(p){
 if(!Number.isInteger(p)||p<2||p>997)return false;
 for(let i=2;i*i<=p;i++)if(p%i===0)return false;
 return true;
}
function vector(text,count,low,high,title){
 const parts=String(text).replace(/[−－]/g,'-').replace(/，/g,',').split(',').map(w=>w.trim());
 if(parts.length>count||parts.some(w=>!/^[-+]?\d{1,4}$/.test(w)||+w<low||+w>high))
  throw Error(title+' needs '+(count===1?'one integer':'one to '+count+' integers, separated by commas')+' between '+fmt(low)+' and '+high+'.');
 const a=parts.map(Number);
 if(a.some((u,i)=>i>0&&a[i-1]<u))throw Error(title+' must be weakly decreasing. Equal entries are allowed.');
 return a;
}
function parse(mode,x,y,p){
 const c=String(p).trim();
 if(!['gl','spo','sl2'].includes(mode))throw Error('Choose one of the three groups.');
 if(!/^(0|[1-9]\d{0,2})$/.test(c)||(+c!==0&&!prime(+c)))throw Error('Use 0 or a prime number up to 997 for the characteristic.');
 if(mode!=='sl2'&&+c===2)throw Error('The supergroup criterion used here excludes characteristic 2. Use 0 or an odd prime.');
 const isS=mode==='sl2';
 const a=vector(x,isS?1:4,mode==='gl'?-50:0,isS?100:50,isS?'The highest weight':mode==='gl'?'The first block':'The symplectic weight');
 const b=isS?[]:vector(y,mode==='gl'?4:1,-50,50,mode==='gl'?'The second block':'The SO₂ weight');
 return {mode,x:a,y:b,p:+c};
}
function encode(s){
 return '#w='+s.x.join(',')+(s.mode==='sl2'?'':'~'+s.y.join(','))+'&p='+s.p;
}
function decode(mode,hash){
 const match=hash.match(/^#w=([0-9,-]{1,25})(?:~([0-9,-]{1,25}))?&p=(\d{1,3})$/);
 if(!match||(mode==='sl2')!==!match[2])throw Error('This link has no valid weight for the selected group. Choose an example below.');
 return parse(mode,match[1],match[2],match[3]);
}
function digits(n,p){
 const out=[];
 if(!p)return [n];
 do{out.push(n%p);n=Math.floor(n/p);}while(n);
 return out;
}
function rank(n,p){
 const ds=digits(n,p),size=ds.reduce((v,d)=>v*(1+d),1);
 let weights=[0],step=1;
 for(const d of ds){
  weights=weights.flatMap(w=>Array.from({length:d+1},(_,j)=>w+(d-2*j)*step));
  step*=p||1;
 }
 weights.sort((a,b)=>b-a);
 return {ds,size,weights,n,pass:size===n+1};
}
function evenBlock(x,p,kind){
 const sp=kind==='Sp';
 const name=sp?'Sp'+(2*x.length):'GL'+x.length;
 if(!sp&&x.length===1)return {name,pass:true,why:'A torus character gives a one-dimensional module.'};
 if((sp&&x.length===1)||(!sp&&x.length===2)){
  const n=sp?x[0]:x[0]-x[1],r=rank(n,p);
  return {name,pass:r.pass,rank:r,why:'Degree '+n+'. The simple socle has dimension '+r.size+' in an induced module of dimension '+(n+1)+'.'};
 }
 if(!p)return {name,pass:true,why:'In characteristic zero the even induced module is simple.'};
 const b=x.map(t=>t-(sp?0:x[x.length-1]));
 if(b.every(t=>t===0))return {name,pass:true,why:sp?'The trivial module.':'A power of the determinant.'};
 if(b.every((t,i)=>t===(i===0?1:0)))return {name,pass:true,why:sp?'The natural symplectic module.':'The natural module up to a determinant twist.'};
 return {name,pass:null,why:'The calculator has no simplicity test for this block. The odd factors are still exact.'};
}
function factors(s){
 const {mode,x,y}=s;
 if(mode==='gl')return x.map((v,i)=>y.map((w,j)=>v+w+x.length-1-i-j));
 if(mode==='spo')return x.map((v,i)=>[y[0]+v-i,y[0]-v-2*x.length+i]);
 return [];
}
function classify(s,p=s.p){
 if(s.mode==='sl2')return rank(s.x[0],p);
 const matrix=factors(s),f=matrix.flat();
 const blocks=s.mode==='spo'?[evenBlock(s.x,p,'Sp'),{name:'SO2',pass:true,why:'A character of the torus.'}]:[evenBlock(s.x,p,'GL'),evenBlock(s.y,p,'GL')];
 const bad=f.filter(n=>mod(n,p)===0).length;
 const even=blocks.some(b=>b.pass===false)?false:blocks.some(b=>b.pass===null)?null:true;
 const product=f.reduce((a,b)=>a*BigInt(b),1n);
 return {matrix,blocks,bad,even,pass:bad?false:even,product:String(product),scalar:p?String(mod(Number(product%BigInt(p)),p)):String(product)};
}
function forbidden(s,p){
 const roots=factors(s).flat().map(n=>mod(s.y[0]-n,p));
 return [...new Set(roots)].sort((a,b)=>a-b);
}
function special(matrix){
 const f=matrix.flat();
 if(f.includes(0))return null;
 return Array.from({length:54},(_,i)=>3+2*i).filter(p=>prime(p)&&f.some(w=>w%p===0));
}
const api={mod,prime,parse,encode,decode,digits,rank,evenBlock,factors,classify,forbidden,special};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document==='undefined')return;
const one=s=>document.querySelector(s),base=one('.cx');
if(!base)return;
const mode=base.dataset.mode,single=mode==='sl2',x=one('#cx-x'),y=one('#cx-y'),p=one('#cx-p'),form=one('#cx-input'),error=one('#cx-error');
const live=one('#cx-live'),copy=one('[data-x-copy]'),presets=Array.from(document.querySelectorAll('#cx-presets button'));
const canonical=one('link[rel=canonical]').href;
const custom=one('#cx-custom'),compact=window.matchMedia('(max-width:690px)');
function closeEditor(reveal=false){
 if(!compact.matches)return;
 custom.open=false;
 if(reveal){
  const summary=custom.querySelector('summary');
  summary.focus({preventScroll:true});
  if(summary.getBoundingClientRect().top<0)summary.scrollIntoView({block:'start'});
 }
}
const tones=t=>t===null?'maybe':t?'yes':'no',word=t=>t===null?'Undecided':t?'Simple':'Reducible';
const tag=(t,caption=word(t))=>'<span class="x-state '+tones(t)+'">'+caption+'</span>';
const pill=(n,t)=>'<div><span>'+n+'</span>'+t+'</div>';
const pretty=s=>s.mode==='sl2'?'SL₂ · n = '+s.x[0]:(s.mode==='gl'?'GL('+s.x.length+'|'+s.y.length+')':'SpO('+(2*s.x.length)+'|2)')+' · ('+num(s.x)+' | '+num(s.y)+')';
const step=(n,ds,p)=>p?n+' = '+ds.map((d,i)=>d?(i===0?String(d):(d===1?'':d+' × ')+p+(i===1?'':'<sup>'+i+'</sup>')):'').filter(Boolean).reverse().join(' + ').replace(/^$/,'0'):String(n);
function primeSet(s){
 let list=single?[0,2,3,5,7,11,13]:[0,3,5,7,11,13];
 if(!single)list.push(...(special(factors(s))||[]));
 list.push(s.p);
 return Array.from(new Set(list)).sort((a,b)=>a-b);
}
function primeStrip(s,opts){
 return opts.map(k=>{
  const r=classify(s,k);
  const lab=single?'dim '+r.size:r.pass===null?'Undecided':r.pass?'Simple':'Reducible';
  const reason=single?(r.pass?'All weights':(r.n+1-r.size)+' missing'):r.bad?(r.even===false?'Both tests fail':'Odd test fails'):r.even===null?'Not tested':r.even?'Both pass':'Even test fails';
  return '<button type="button" class="cx-prime '+tones(r.pass)+'" data-prime="'+k+'" aria-pressed="'+(s.p===k)+'"><span>p = '+k+'</span><b>'+lab+'</b><small>'+reason+'</small></button>';
 }).join('');
}
function primeExplanation(s,r){
 const list=special(r.matrix);
 return '<p class="cx-except"><strong>Where does the odd test fail?</strong> '+(list===null?'An integer factor is zero. This weight is atypical in every allowed characteristic.':list.length?'The odd test fails precisely for p = '+list.join(', ')+'. These primes divide at least one factor.':'No odd prime divides a factor. The weight is typical in every allowed characteristic.')+'</p>';
}
function factorTable(s,r){
 const gl=mode==='gl',c=r.matrix[0].length;
 let txt='<table class="cx-factors"><caption>Integer factors'+(s.p?' and residues modulo '+s.p:'')+'</caption><thead><tr><th scope="col">i</th>';
 for(let j=0;j<c;j++)txt+='<th scope="col">'+(gl?'j = '+(j+1):j?'vᵢ':'uᵢ')+'</th>';
 txt+='</tr></thead><tbody>';
 r.matrix.forEach((row,i)=>{
  txt+='<tr><th scope="row">'+(i+1)+'</th>';
  for(const val of row){
   const residue=mod(val,s.p);
   txt+='<td class="'+(residue===0?'zero':'')+'"><b>'+fmt(val)+'</b>'+(s.p?'<small>≡ '+residue+'</small>':'')+'</td>';
  }
  txt+='</tr>';
 });
 return txt+'</tbody></table>';
}
function shifts(s){
 const denied=forbidden(s,s.p);
 let h='<section class="cx-shifts"><h3>Keep b fixed and vary a</h3>';
 if(!s.p)return h+'<p>All integer shifts work for the odd test except '+num(denied)+'.</p></section>';
 const ok=s.p-denied.length;
 const shown=Math.min(19,s.p);
 h+='<p>'+ok+' of '+s.p+' residue classes give a typical weight. '+(ok?'Choose a residue to try it.':'Every shift makes at least one factor vanish.')+'</p>';
 h+='<div class="cx-residues" role="group" aria-label="SO₂ residues mod '+s.p+'">';
 for(let k=0;k<shown;k++){
  h+='<button type="button" data-residue="'+k+'" class="'+(denied.includes(k)?'no':'yes')+'" aria-pressed="'+(mod(s.y[0],s.p)===k)+'"><b>'+k+'</b><span>'+(denied.includes(k)?'zero':'pass')+'</span></button>';
 }
 h+='</div>';
 if(shown<s.p)h+='<p class="x-fine">First '+shown+' residues shown. All forbidden residues modulo '+s.p+' are '+num(denied)+'.</p>';
 return h+'</section>';
}
function superOutput(s,r){
 const fail=r.bad&&r.even===false?'Both tests fail.':r.bad?'An odd factor vanishes.':r.even===null?'The even part needs a separate check.':r.even?'Both tests pass.':'The even test fails.';
 const mark=tag(r.pass,r.pass===null?'Simplicity undecided':word(r.pass));
 const summary='<div class="cx-verdict">'+pill('Odd factors',tag(r.bad===0,r.bad?'Atypical':'Typical'))+pill('Even induction',tag(r.even))+pill('Induced supermodule',mark)+'</div>';
 let left='<section><h3>1 &nbsp; Odd roots</h3>'+factorTable(s,r);
 left+='<p class="cx-product">D = '+fmt(r.product)+(s.p?' ≡ <b>'+r.scalar+'</b> (mod '+s.p+')':'')+'</p>';
 left+=primeExplanation(s,r)+'</section>';
 let right='<section><h3>2 &nbsp; Even subgroup</h3>';
 r.blocks.forEach((b,i)=>{
  right+='<div class="cx-block"><div><strong>'+b.name.replace(/(\d+)$/,'<sub>$1</sub>')+' · '+(i?'second':'first')+' factor</strong>'+tag(b.pass)+'</div><p>'+b.why+'</p>';
  if(b.rank&&s.p){
   const e=b.rank;
   right+='<p class="cx-formula">'+step(e.n,e.ds,s.p)+'<br>dim L = '+e.ds.slice().reverse().map(v=>v+1).join(' × ')+(e.ds.length>1?' = '+e.size:'')+'</p>';
   right+='<a href="/characteristic/sl2/#w='+e.n+'&amp;p='+s.p+'">See the SL₂ weights →</a>';
  }
  right+='</div>';
 });
 right+='</section>';
 return [summary+'<p class="cx-key"><b>p = '+s.p+'</b> &nbsp; '+fail+' '+(r.bad?'There '+(r.bad===1?'is one zero':'are '+r.bad+' zeros')+' among the factors.':'')+'</p>','<div class="cx-two">'+left+right+'</div>'+(mode==='spo'?shifts(s):'')];
}
function weightsOutput(s,r){
 const n=r.n;
 const summary='<div class="cx-verdict">'+pill('Simple socle','<b>dim L = '+r.size+'</b>')+pill('Induced module','<b>dim H⁰ = '+(n+1)+'</b>')+pill('Is H⁰ simple?',tag(r.pass,r.pass?'Yes':'No'))+'</div>';
 let h='<section class="cx-weights"><h3>Weight strings</h3><p class="x-fine">Each row runs from '+n+' to '+fmt(-n)+' in steps of two. Filled dots occur in the simple socle. The induced module contains all positions.</p>';
 const cells=Array.from({length:n+1},(_,i)=>n-2*i);
 const primes=Array.from(new Set([s.p,2,3,5,0]));
 h+='<div class="cx-lines" style="--cells:'+(n+1)+'">';
 primes.forEach(q=>{
  const t=rank(n,q);
  h+='<div class="cx-line'+(q===s.p?' chosen':'')+'"><span>p = '+q+'</span><div class="cx-dots" aria-hidden="true">'+cells.map(w=>'<i class="'+(t.weights.includes(w)?'hit':'miss')+'" title="Weight '+fmt(w)+(t.weights.includes(w)?' present':' absent')+'"></i>').join('')+'</div><b>'+t.size+'<span class="x-sr"> weights, '+num(t.weights)+'</span></b></div>';
 });
 h+='</div><p class="x-fine">The number on the right is the dimension of the simple socle.</p><p class="cx-weightlist"><strong>Weights at p = '+s.p+'</strong> &nbsp; '+num(r.weights)+'</p>';
 if(s.p)h+='<p class="cx-formula">'+step(n,r.ds,s.p)+' &nbsp; · &nbsp; dim L = '+r.ds.slice().reverse().map(d=>d+1).join(' × ')+(r.ds.length>1?' = '+r.size:'')+'</p>';
 else h+='<p>In characteristic zero every weight occurs in the simple module.</p>';
 return [summary,h+'</section>'];
}
let active=null,dirty=false;
function render(s,move=false){
 const r=classify(s),opts=primeSet(s);
 const [why,more]=single?weightsOutput(s,r):superOutput(s,r);
 x.value=s.x.join(',');if(y)y.value=s.y.join(',');p.value=s.p;
 one('#cx-name').textContent=pretty(s);
 one('#cx-primes').innerHTML=primeStrip(s,opts);
 one('#cx-reason').innerHTML=why;
 one('#cx-detail').innerHTML=more;
 active=s;dirty=false;error.hidden=true;live.hidden=false;copy.hidden=false;
 one('#cx-progress').textContent=pretty(s)+', characteristic '+s.p+'. '+(single?'Simple module dimension '+r.size:word(r.pass));
 for(const b of presets)b.setAttribute('aria-pressed',String(b.dataset.x===x.value&&(!y||b.dataset.y===y.value)&&b.dataset.p===p.value));
 if(move&&location.hash!=='#preview')history.replaceState(null,'',encode(s));
}
function warn(message){
 custom.open=true;live.hidden=true;error.textContent=message;error.hidden=false;active=null;dirty=false;
}
function read(pn,focusId){
 try{
  render(parse(mode,x.value,y?.value??'',pn),true);
  if(focusId)one(focusId)?.focus({preventScroll:true});else closeEditor(true);
 }catch(e){warn(e.message);}
}
function fromHash(){
 const h=location.hash;
 if(h==='#maintext'&&(active||dirty))return;
 closeEditor();
 if(!h||h==='#preview'||h==='#maintext'){
  const d=presets[0].dataset;
  render(parse(mode,d.x,d.y,d.p));return;
 }
 try{render(decode(mode,h));}catch(e){warn(e.message);}
}
form.addEventListener('submit',e=>{e.preventDefault();read(p.value);});
form.addEventListener('input',()=>{
 dirty=true;live.hidden=true;error.hidden=true;
 for(const b of presets)b.removeAttribute('aria-pressed');
 if(location.hash!=='#preview')history.replaceState(null,'',location.pathname);
});
presets.forEach(b=>b.addEventListener('click',()=>{const d=b.dataset;render(parse(mode,d.x,d.y,d.p),true);closeEditor(true);}));
custom.addEventListener('toggle',()=>{
 if(!custom.open&&dirty)read(p.value);
});
live.addEventListener('click',e=>{
 if(dirty||!active)return;
 const z=e.target.closest('button');if(!z)return;
 if(z.dataset.prime)read(z.dataset.prime,'[data-prime="'+z.dataset.prime+'"]');
 if(z.dataset.residue){y.value=z.dataset.residue;read(p.value,'[data-residue="'+z.dataset.residue+'"]');}
});
copy.addEventListener('click',()=>{if(active&&!dirty)window.pagesCopy(canonical+encode(active),copy);});
one('#cx-save').addEventListener('click',()=>{
 if(!active||dirty)return;
 const s=active;
 const rows=single?[['n','p','simple_dimension','induced_dimension','simple_weights','source']]:
 [['group','block_1','block_2','p','integer_factors','scalar_in_field','zero_count','typical','even_induction','super_induction','source']];
 for(const q of primeSet(s)){
  const r=classify(s,q);
  rows.push(single?[s.x[0],q,r.size,s.x[0]+1,r.weights.join(' '),'math/0205186v1']:
   [pretty(s).split(' · ')[0],'('+s.x.join(',')+')','('+s.y.join(',')+')',q,'('+r.matrix.flat().join(',')+')',r.scalar,r.bad,r.bad===0,word(r.even),word(r.pass),'2610.23055v1']);
 }
 const data=rows.map(line=>line.map(z=>'"'+String(z).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));link.download='characteristic-'+mode+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
});
addEventListener('hashchange',fromHash);
fromHash();
one('#cx-work').hidden=false;one('#cx-default').hidden=true;
})();
