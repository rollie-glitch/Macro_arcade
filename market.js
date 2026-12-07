/* Supply-and-demand round logic shared by Unit 1 (Market Stall) and Quest Chapter 1.
   A round is either single {m, c:'D'|'S', d:±1, det, x} or double {m, boss:1, hs:[h1,h2], sh:[[c,d],[c,d]]}. */
(function(){
const {shuffle,pick,graph}=Arcade;
const DET={D:['Tastes & preferences','Income (normal good)','Income (inferior good)','Price of substitutes','Price of complements','Expectations','Number of buyers'],
 S:['Input prices','Technology','Taxes & subsidies','Number of sellers','Expectations','Prices of other goods produced']};
const SHIFT=[['D',1,'Demand shifts right →'],['D',-1,'Demand shifts left ←'],['S',1,'Supply shifts right →'],['S',-1,'Supply shifts left ←']];
const effect=(c,d)=>c==='D'?{P:d,Q:d}:{P:-d,Q:d};
const word=v=>v>0?'up':'down';
const label=(c,d)=>`${c==='D'?'Demand':'Supply'} ${d>0?'increases (right)':'decreases (left)'}`;
const mk=r=>r.m.toLowerCase();

function steps(r,rand){
  const m=mk(r);
  const sh=(c,d,t,x)=>({t,o:SHIFT.map(o=>o[2]),a:SHIFT.findIndex(o=>o[0]===c&&o[1]===d),x});
  if(!r.boss){const e=effect(r.c,r.d),opts=shuffle([r.det,...pick(DET[r.c].filter(x=>x!==r.det),3,rand)],rand);
    return[sh(r.c,r.d,`In the market for ${m}, which curve shifts, and which way?`,`${label(r.c,r.d)}. ${r.x}`),
      {t:`What caused the shift in the market for ${m}? Name the determinant.`,o:opts,a:opts.indexOf(r.det),x:`The determinant is ${r.det.toLowerCase()}. ${r.x}`},
      {t:`Set your price for ${m} today.`,o:['Raise my price','Keep my price','Lower my price'],a:e.P>0?0:2,
       x:e.P>0?'The new equilibrium price is higher. Keep the old price and more people want to buy than you can supply: a shortage.':'The new equilibrium price is lower. Keep the old price and you end up with unsold goods: a surplus.'},
      {t:`At the new equilibrium, what happens to the quantity of ${m} sold?`,o:['More than before','Same as before','Fewer than before'],a:e.Q>0?0:2,
       x:r.c==='D'?(r.d>0?'Demand rose, so price and quantity both rise.':'Demand fell, so price and quantity both fall.'):(r.d>0?'Supply rose, so price falls and quantity rises.':'Supply fell, so price rises and quantity falls.')}]}
  const both=k=>{const a=r.sh.map(([c,d])=>effect(c,d)[k]),net=a[0]+a[1];
    const parts=r.sh.map(([c,d])=>`${label(c,d)} → ${k==='P'?'price':'quantity'} ${word(effect(c,d)[k])}`).join('; ');
    return{t:k==='P'?`Both shifts together: what happens to the equilibrium price of ${m}?`:`Both shifts together: what happens to the equilibrium quantity of ${m}?`,
      o:['It rises','It falls','Can\'t tell (indeterminate)'],a:net>0?0:net<0?1:2,
      x:`${parts}. ${net===0?'The shifts pull in opposite directions, so the answer depends on which shift is bigger: indeterminate.':'Both shifts push the same way, so the direction is certain.'}`}};
  return[0,1].map(i=>sh(r.sh[i][0],r.sh[i][1],`Headline ${i+1} only: "${r.hs[i]}" In the market for ${m}, which curve does this shift, and which way?`,`${label(...r.sh[i])}: "${r.hs[i]}"`)).concat([both('P'),both('Q')]);
}

function visual(r,st){
  const shown=r.boss?[0,1].filter(i=>st.done||st.marks[i]!=null):(st.done||st.marks[0]!=null?[0]:[]);
  const sh=r.boss?r.sh:[[r.c,r.d]];let sD=0,sS=0,fD=false,fS=false;
  shown.forEach(i=>{const [c,d]=sh[i],fresh=st.anim&&st.i===i;if(c==='D'){sD=2*d;fD=fresh}else{sS=2*d;fS=fresh}});
  const price=!r.boss&&st.picks[2]!=null?5+[1,0,-1][st.picks[2]]:null;
  let cap=shown.length?'The gold dot is the new equilibrium.':`Starting market for ${mk(r)}: equilibrium is where supply meets demand.`;
  let extra=null;
  if(price!=null){const Qd=9-price+sD,Qs=price-1+sS,gap=Qd-Qs;
    if(Math.abs(gap)>.01){const c=gap>0?'#ff4d6d':'#a98bff';
      extra=(X,Y)=>`<line x1="50" x2="388" y1="${Y(price)}" y2="${Y(price)}" stroke="${c}" stroke-width="2"/><rect x="${X(Math.min(Qd,Qs))}" y="${Y(price)-7}" width="${X(Math.max(Qd,Qs))-X(Math.min(Qd,Qs))}" height="14" rx="3" fill="${c}" opacity=".85"/>
       <text x="${(X(Qd)+X(Qs))/2}" y="${gap>0?Y(price)+24:Y(price)-12}" text-anchor="middle" font-size="14" font-weight="800" fill="${c}">${gap>0?'SHORTAGE':'SURPLUS'}</text>`;
      cap=gap>0?`At your price, buyers want ${Qd} units of ${mk(r)} but you supply only ${Qs}: a shortage of ${gap}. You could have charged more.`:`At your price, you supply ${Qs} units of ${mk(r)} but buyers want only ${Qd}: ${-gap} go unsold.`}
    else cap='Your price matches the new equilibrium: quantity demanded equals quantity supplied. No shortage, no surplus.'}
  else if(r.boss&&shown.length===2)cap='Drawn with equal-sized shifts. An indeterminate variable stays put here only because the two shifts happen to be the same size.';
  return{html:graph({title:`Market for ${mk(r)}`,yName:'Price',xName:'Quantity',ys:'P',xs:'Q',anim:st.anim,extra,
    lines:[{type:'down',s:sD,color:'#35e0ff',name:'D',fresh:fD},{type:'up',s:sS,color:'#ff9f1c',name:'S',fresh:fS}]}),cap};
}
window.Market={DET,steps,visual,mk};
})();
