/* All input values are taken from finite select lists. No inputs leave the page. */
(function(){
'use strict';
const mod=(j,p)=>p===0?j:(j%p+p)%p;
const sign=v=> v===1?'+1':'−1', pm=v=>v===1?'+':'−';
const fmt=n=>String(n).replaceAll('-','−');
const sup=n=>'<sup>'+fmt(n)+'</sup>';
const sub=n=>'<sub>'+fmt(n)+'</sub>';
const field=(p,v)=>p===0?fmt(v):fmt(mod(v,p));
const math=s=>'<span class="bench-math">'+s+'</span>';
const pow=(x,n)=>n===0?'1':n===1?x:x+sup(n);
const chunk=(label,value,note,cls='')=>`<div class="measure ${cls}"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`;
const line=(...items)=>'<div class="measures">'+items.join('')+'</div>';
const out=(visual,body,note='')=>`${visual}<div class="interpret">${body}${note?'<p>'+note+'</p>':''}</div>`;
const val=(d,k)=>d[k];
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const parity=n=>n%2===0?1:-1;
const pair=n=>`(${n&1},${n>>1})`;
const psi=(g,h)=>parity((g>>1)*(h&1));
function weights(n,p){
 const factors=[],w=[n];let dim=1,m=n;
 do{
  const a=m%p,f=p**factors.length;
  factors.push(a);dim*=a+1;m=Math.floor(m/p);
  for(const x of [...w]) for(let j=1;j<=a;j++) w.push(x-2*j*f);
 }while(m);
 return {dim,factors,w:w.sort((x,y)=>y-x)};
}
function twist(m,n){
 const a=parity(m),b=parity(n);
 return {a,b,coeff:2-a,d:m+n,other:b*(2*a-1)};
}
function test3(g,h,k){
 return [psi(g,h),psi(g^h,k),psi(h,k),psi(g,h^k),psi(h,g)];
}
if(typeof module!=='undefined' && module.exports){module.exports={weights,twist,test3,psi,mod,parity};return;}
const render={
 frobenius({p,r,s}){
  const d=p**r,lim=p**s;
  const degrees=arr(6,i=>`<div class="power ${i===r?'live':''} ${i>=s?'beyond':''}"><small>p${sup(i)}</small><b>${p**i}</b><em>${i===r?'δ acts':'·'}</em></div>`).join('');
  return out(`<div class="bench-title">Positive degrees &nbsp;·&nbsp; powers of ${p}</div><div class="powerline">${degrees}</div><p class="legend">The dotted boxes start at degree ${lim}. These powers vanish on the chosen kernel.</p>`+
    line(chunk('Differential',d===1?'Nonzero':'Zero','Coefficient of t'),chunk('First detection',math('δ'+sub(d)),math('(x, y) ↦ (y, 0)'),'ok'),chunk('On kernel '+s,d<lim?'Nontrivial':'Trivial',d+(d<lim?' < ':' ≥ ')+lim)),
    `The term ${math(pow('t',d))} ${d<lim?'survives':'vanishes'} modulo ${math('t'+sup(lim))}. The first kernel that sees this action is number <b>${r+1}</b>.`,
    r===0?'This is the usual two-dimensional unipotent action.':'The action of the Lie algebra agrees with that of the trivial representation.');
 },
 steinberg({p,n}){
  const {dim,factors,w}=weights(n,p),missing=n+1-dim;
  const digits=factors.map((d,i)=>math(d+' · '+p+sup(i))).reverse().join(' + ');
  const cells=arr(n+1,j=>{const t=n-2*j,b=w.includes(t);return `<span class="wt ${b?'live':''}" title="j = ${j}" aria-label="Weight ${t}${b?' in the socle':' outside the socle'}">${fmt(t)}</span>`}).join('');
  return out(`<div class="bench-title">Base ${p}</div><div class="digits">${n} = ${digits}</div><div class="weights">${cells}</div><p class="legend"><span class="live swatch"></span> In the socle <span class="swatch"></span> Only in the induced module</p>`+
  line(chunk('Dimension of L('+n+')',dim,factors.map(d=>d+1).join(' × '),'ok'),chunk('Induced dimension',n+1,'n + 1'),chunk('Missing weights',missing,missing?'Proper socle':'Simple')),
  missing?`The simple socle accounts for ${dim} of the ${n+1} weights. Try a highest weight one less than a power of ${p}.`:'Every weight occurs in the socle. The entire induced module is simple.');
 },
 typicality({p,a,b}){
  const z=a+b,w=mod(z,p),ok=w!==0;
  return out(line(chunk('Weight',math('('+fmt(a)+', '+fmt(b)+')'),'On the even torus'),chunk('a + b in ℤ',fmt(z),'Before reduction'),chunk('a + b in k',fmt(w),p?'Modulo '+p:'Characteristic zero',ok?'ok':'accent'))+
   `<div class="verdict"><b>${ok?'Typical':'Atypical'}</b><span>→</span><b>${ok?'Simple':'Reducible'}</b></div>`,
   `The even test always passes for this torus. The odd test ${ok?'passes':'fails'} because ${fmt(z)} is ${ok?'nonzero':'zero'} in the field.`,
   z===0?'This weight is atypical in every characteristic considered here.':p&&w===0?'Keep the weight and switch to characteristic zero to see the change.':'A positive characteristic divides the sum precisely when it makes this weight atypical.');
 },
 'loop-bracket'({m,n}){
  const {a,b,coeff,d}=twist(m,n),mode=j=>j===0?'':pow('u',j),f=(x,q)=>'('+x+'₁ '+pm(q)+' '+x+'₂)';
  const term=f('h',a)+mode(m),y=f('e',b)+mode(n),fac=(coeff===1?'':'3')+f('e',a*b);
  const norm=Math.floor(d/2),r=d-2*norm;
  const t=(r?'u':'')+(norm?pow('t',norm):'');
  return out(line(chunk('First term',math(term),'σ eigenvalue '+sign(a)),chunk('Second term',math(y),'σ eigenvalue '+sign(b)),chunk('Degree '+fmt(d),a*b===1?'Fixed':'Anti-invariant','σ eigenvalue '+sign(a*b),'ok'))+
   `<div class="bracket">${math('['+term+', '+y+']')} <span>=</span> ${math(fac+mode(d))}${(t!==mode(d)?' <span>=</span> '+math(fac+t):'')}</div>`,
   `The degree is ${fmt(m)} + (${fmt(n)}) = ${fmt(d)}. The coefficient ${coeff} is 2 minus the eigenvalue of the first term.`,
   d===0?'The result is constant in u. We are computing the ordinary loop bracket without the central extension.':'To write the result over the base ring, use t = u².');
 },
 'tensor-products'({j,m}){
  let tables='';
  for(const cyclic of [true,false]){
   const label=x=>cyclic?x:pair(x),add=(x,y)=>cyclic?(x+y)%4:x^y, power=(x,m)=>cyclic?x*m%4:m%2?x:0;
   const order=[1,2,4].find(n=>power(j,n)===0);
   const titles=arr(4,i=>'<th scope="col">'+label(i)+'</th>').join('');
   const rows=arr(4,i=>`<tr class="${j===i?'rowon':''}"><th scope="row">${label(i)}</th>${arr(4,l=>`<td class="${j===i&&l===power(j,m-1)?'live':''}">${label(add(i,l))}</td>`).join('')}</tr>`).join('');
   tables+=`<div class="fusion"><table><caption>${cyclic?'C₄':'C₂ × C₂'}</caption><thead><tr><th>⊗</th>${titles}</tr></thead><tbody>${rows}</tbody></table><p>Order <b>${order}</b> · Power ${m} gives <b>${label(power(j,m))}</b></p></div>`;
  }
  return out('<div class="fusionpair">'+tables+'</div>','The marked cell multiplies the selected character by its preceding power. Label 0 or (0,0) denotes the tensor unit.',
   j%2===1?'The selected cyclic character has order four. No character on the right has that order.':'For a contrast, select label 1 or 3 on the left.');
 },
 associativity({g,h,k}){
  const [a,b,c,d,e]=test3(g,h,k),part=(v,w)=>`${sign(v)} × (${sign(w)})`;
  let rows=arr(4,i=>`<tr><th scope="row">${pair(i)}</th>${arr(4,j=>`<td class="${i===g&&j===h?'live':i===h&&j===g?'secondary':''}">${sign(psi(i,j))}</td>`).join('')}</tr>`).join('');
  const t=`<div class="fusion"><table><caption>ψ · row first</caption><thead><tr><th>ψ</th>${arr(4,j=>'<th scope="col">'+pair(j)+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  return out('<div class="fusionpair">'+t+`<div class="experiment-sums"><span>First route</span><b>${part(a,b)} = ${sign(a*b)}</b><span>Second route</span><b>${part(c,d)} = ${sign(c*d)}</b><span>ψ(g,h) / ψ(h,g)</span><b>${sign(a*e)}</b></div></div>`,
  `For this triple both routes give ${sign(a*b)}. ${a===e?'These two entries agree. Try distinct nonzero g and h.':'Reversing g and h changes the sign. No coboundary can remove that difference.'}`);
 },
 parameter({n,c}){
  const xi=c==='q'?1:c**n,first=c===1?'1':fmt(c);
  return out(line(chunk('Parameter after scaling',fmt(xi),math('c'+sup(n))+' in the field'),chunk('Coaction coefficient',first,'Must equal 1',c===1?'ok':'accent'),chunk('Same module category?',xi===1?'Yes':'No','By Theorem 5.29(1)'))+
    `<div class="bracket">${math('Y'+sup(n)+' = '+fmt(xi))} <span>·</span> ${math('δ(Y) = '+(c===1?'':first)+'Ẽ ⊗ 1 + K'+sup(-1)+' ⊗ Y')}</div>`,
    c==='q'?'Here q has order '+n+'. The parameter is unchanged even though this scaling fails to respect the coaction.':c===1?'The identity preserves both the relations and the coaction.':'The ordinary algebras are isomorphic. The module categories over the specified representation category are inequivalent.');
 },
 trace({p,j,c}){
  const u=c%p,v=j%p,t=v===0?u:0;
  const cells=arr(p,i=>arr(p,l=>`<div class="matrix-entry ${i===(l+v)%p&&u?'live':''} ${i===l?'diag':''}">${i===(l+v)%p?u:0}</div>`).join('')).join('');
  return out(`<div class="fusionpair"><div><div class="bench-title">Matrix in the group basis</div><div class="trace-matrix" style="--size:${p}" role="img" aria-label="Scalar ${u} times a shift by ${v} on ${p} basis vectors">${cells}</div></div><div class="experiment-sums"><span>Scalar in k</span><b>${u}</b><span>Shift modulo ${p}</span><b>${v}</b><span>Ordinary trace</span><b>0</b><span>Modified trace</span><b>${t}</b></div></div>`,
  !u?'The scalar vanishes in the field, so the operator is zero.':v?'No basis vector stays in its original position. Both traces vanish on this operator.':`There are ${p} diagonal entries equal to ${u}. Their sum vanishes in characteristic ${p}. The coefficient of the identity is ${u}.`);
 }
};
const lab=document.querySelector('[data-lab]');
if(!lab)return;
const selects=[...lab.querySelectorAll('select')],names=selects.map(s=>s.id),initial=selects.map(s=>s.value);
const current=()=>Object.fromEntries(selects.map(s=>[s.id,s.value==='q'?'q':Number(s.value)]));
const apply=vals=>{for(const s of selects)if([...s.options].some(e=>e.value===String(vals[s.id])))s.value=String(vals[s.id]);};
const fn=render[lab.dataset.lab];
let used=false;
function update(user){
 lab.querySelector('.result').innerHTML=fn(current());
 if(user&&!used){window.pagesMetrics?.count(document.body.dataset.activity.replace(/^L/,'E'));used=true;}
 if(user&&location.hash.includes('='))history.replaceState(null,'',location.pathname);
}
function readLink(){
 const pars=new URLSearchParams(location.hash.slice(1));
 if(pars.size===names.length&&names.every(k=>pars.getAll(k).length===1)&&selects.every(s=>[...s.options].some(o=>o.value===pars.get(s.id))))apply(Object.fromEntries(pars));
 else if(!location.hash||location.hash.includes('='))apply(Object.fromEntries(names.map((k,i)=>[k,initial[i]])));
 update(false);
}
addEventListener('hashchange',readLink);
readLink();
lab.querySelectorAll('[hidden]').forEach(el=>el.hidden=false);
lab.addEventListener('change',()=>update(true));
lab.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-values')){apply(JSON.parse(b.dataset.values));update(true);}
 if(b.classList.contains('reset-lab')){apply(Object.fromEntries(names.map((k,i)=>[k,initial[i]])));update(false);if(location.hash.includes('='))history.replaceState(null,'',location.pathname);}
 if(b.classList.contains('copy-lab'))window.pagesCopy(location.origin+location.pathname+'#'+new URLSearchParams(current()),b);
});
})();
