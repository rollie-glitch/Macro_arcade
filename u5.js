/* Unit 5 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
(function(){const s=document.createElement('style');s.textContent='\n.meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:4px 6px 8px}\n.meters div{background:#05031a;border:1px solid var(--line);border-radius:10px;padding:8px;text-align:center}\n.meters small{display:block;font-family:var(--px);font-size:8px;color:var(--soft);margin-bottom:6px;line-height:1.5}\n.meters span{font-family:var(--px);font-size:15px}\n.board2{margin:8px;border-radius:12px;background:#0d0a2c;border:2px solid #a98bff66;padding:18px;box-shadow:inset 0 0 24px #000;text-align:center}\n.board2 h4{margin:0 0 12px;font-family:var(--px);font-size:11px;color:var(--violet);line-height:1.6}\n.eqn{font-family:var(--px);font-size:clamp(18px,3vw,26px);color:#fff;margin:10px 0 16px;text-shadow:0 0 10px #a98bffaa}\n.cells{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}\n.cells div{background:#05031a;border:1px solid var(--line);border-radius:10px;padding:10px}\n.cells small{display:block;font-family:var(--px);font-size:8px;color:var(--soft);margin-bottom:8px;line-height:1.5}\n.cells span{font-family:var(--px);font-size:14px;color:var(--gold)}\n.cells .q span{color:#5d5891}\n';document.head.appendChild(s)})();
{
const {esc,shuffle,pick,graph,X,Y}=Arcade;
const NAT=5;
const GAPO=['Recessionary gap','Inflationary gap','No gap: full employment'];
const FISC=['Expansionary: raise spending or cut taxes','Contractionary: cut spending or raise taxes','No change'];
const MON=['Buy bonds so interest rates fall','Sell bonds so interest rates rise','No change'];
const MOVE=['Up and left: inflation ↑, unemployment ↓','Down and right: inflation ↓, unemployment ↑','The SRPC shifts right','It stays at the same point'];
const STD=[
 ['A stock-market crash sends consumer spending tumbling.',8.5,1,0],
 ['Business investment collapses as firms grow pessimistic.',8,1.5,0],
 ['A recession in major trading partners slashes US exports.',7.5,1,0],
 ['Households cut spending sharply as layoffs spread.',9,.5,0],
 ['A consumer spending boom pushes the economy past capacity.',3,6,1],
 ['Huge tax rebates fuel a nationwide buying spree.',3.2,5.5,1],
 ['Foreign demand for US goods surges.',3.5,5,1],
 ['Businesses race to build factories and hire every worker they can find.',2.8,6.5,1],
 ['The economy is humming along steadily, with no major shocks.',5,2,2]
].map(([h,u,p,g])=>({kind:'std',h,u,p,g}));
const BOSS=[
 {kind:'stag',h:'An oil price shock hits. Inflation jumps to 7% while unemployment rises to 7%.',t:'Supply shock'},
 {kind:'crowd',h:'Congress runs a $500 billion deficit to pay for new programs and borrows the money.',t:'Crowding out'},
 {kind:'qtm',h:'The central bank grows the money supply 8% a year. Velocity and real output stay constant in the long run.',t:'Money machine'},
 {kind:'debt',h:'This year the government spends $4.5 trillion and collects $4 trillion in taxes. Last year the national debt was $30 trillion.',t:'Budget day'},
 {kind:'expect',h:'After years of high inflation, workers demand bigger raises because they expect prices to keep rising.',t:'Expectations'}
];
const srpc=(u0,p0)=>u=>p0+18*(1/u-1/u0); /* convex, always downward-sloping */
function curvePath(f){let d='';for(let u=.4;u<=9.8;u+=.1){const p=f(u);if(p<.1||p>9.8)continue;d+=(d?'L':'M')+X(u).toFixed(1)+' '+Y(p).toFixed(1)}return d}
function phillips({curves,dot,base,anim,showLR=true}){
  const fg='#e7e4ff',dim='#8f89c4';
  let h=`<text x="215" y="16" text-anchor="middle" font-weight="700" font-size="14" fill="${fg}">Phillips curve</text>
  <line x1="50" y1="26" x2="50" y2="280" stroke="${fg}" stroke-width="2"/><line x1="50" y1="280" x2="388" y2="280" stroke="${fg}" stroke-width="2"/>
  <text transform="translate(16 155) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="${dim}">Inflation rate (%)</text>
  <text x="388" y="312" text-anchor="end" font-size="12" font-weight="700" fill="${dim}">Unemployment rate (%)</text>`;
  for(let k=2;k<=8;k+=2)h+=`<text x="44" y="${Y(k)+4}" text-anchor="end" font-size="11" fill="${dim}">${k}</text><text x="${X(k)}" y="296" text-anchor="middle" font-size="11" fill="${dim}">${k}</text>`;
  if(showLR)h+=`<line x1="${X(NAT)}" y1="${Y(9.1)}" x2="${X(NAT)}" y2="280" stroke="#ff4fd8" stroke-width="4" style="filter:drop-shadow(0 0 4px #ff4fd8)"/><text x="${X(NAT)}" y="${Y(9.1)-8}" text-anchor="middle" font-size="13" font-weight="800" fill="#ff4fd8">LRPC</text>`;
  curves.forEach(c=>{const end=c.f(8.8);h+=`<path class="${anim&&c.fresh?'rise':''}" d="${curvePath(c.f)}" fill="none" stroke="#35e0ff" stroke-width="${c.old?2:4}" ${c.old?'stroke-dasharray="6 5" opacity=".5"':'style="filter:drop-shadow(0 0 4px #35e0ff)"'}/>
    <text x="${X(8.9)+4}" y="${Y(Math.max(.4,Math.min(9.5,end)))-6}" font-size="13" font-weight="800" fill="#35e0ff" ${c.old?'opacity=".6"':''}>${c.name}</text>`});
  if(base)h+=`<circle cx="${X(base[0])}" cy="${Y(base[1])}" r="6" fill="${dim}"/>`;
  if(dot)h+=`<circle cx="${X(dot[0])}" cy="${Y(dot[1])}" r="8" fill="#ffd23f" stroke="#05031a" stroke-width="2" style="filter:drop-shadow(0 0 6px #ffd23f);transition:cx .9s,cy .9s"/>`;
  return`<svg viewBox="0 0 400 320" role="img" aria-label="Phillips curve graph">${h}</svg>`;
}
const meters=(u,p,note)=>`<div class="meters"><div><small>UNEMPLOYMENT</small><span style="color:${Math.abs(u-NAT)<.3?'var(--ok)':'var(--bad)'}">${u.toFixed(1)}%</span></div><div><small>INFLATION</small><span style="color:${p>=1.5&&p<=3?'var(--ok)':'var(--bad)'}">${p.toFixed(1)}%</span></div><div><small>${note?'STATUS':'TARGETS'}</small><span style="color:var(--gold);font-size:10px;line-height:1.6">${note||'U 5% · π 2%'}</span></div></div>`;

UNITS[5]=({
 n:5,title:'Fed Chair',neon:'#a98bff',name:r=>r.kind==='std'?'Policy round':r.t,
 lede:'You run economic policy for the nation. Each round a shock hits. Read the dashboard, diagnose the gap, pick fiscal and monetary policy, and steer unemployment back to its natural rate of 5% with steady, low inflation.',
 how:['Diagnose the gap from the unemployment and inflation readings.','Pick the fiscal policy (Congress) and the monetary policy (the Fed) that close the gap.','Predict how the economy moves on the Phillips curve. Correct policies move the dot toward the LRPC.','Rounds 5 and 10 are boss rounds: supply shocks, crowding out, deficits and debt, expectations, and the quantity theory of money.'],
 limit:r=>r.kind==='std'?50:65,
 build(rand){const s=pick(STD,8,rand),b=pick(BOSS,2,rand).map(x=>({...x,boss:1}));return[s[0],s[1],s[2],s[3],b[0],s[4],s[5],s[6],s[7],b[1]]},
 ticket(r){
   if(r.kind==='std')return`<h3>Policy briefing</h3><p class="news"><span>SHOCK</span>${esc(r.h)}</p><p class="mk">Unemployment is <b>${r.u}%</b> and inflation is <b>${r.p}%</b>. The natural rate of unemployment is <b>${NAT}%</b>.</p>`;
   return`<h3>${esc(r.t)}<span class="boss">BOSS ROUND</span></h3><p class="news"><span>NEWS</span>${esc(r.h)}</p>`;
 },
 steps(r,rand){const S=rawSteps(r);return r.kind==='std'?S:S.map(s=>Arcade.mc(s.t,s.o[s.a],s.o.filter((_,i)=>i!==s.a),s.x,rand))},
 visual(r,st,steps){return vis(r,st,steps)}
});
function rawSteps(r){
   if(r.kind==='std'){const g=r.g,rec=g===0,fe=g===2;
     return[{t:'Diagnose the economy: what gap does it have?',o:GAPO,a:g,x:fe?`Unemployment equals the natural rate (${NAT}%), so the economy is at full employment.`:rec?`Unemployment (${r.u}%) is above the natural rate (${NAT}%), and inflation is low: a recessionary gap.`:`Unemployment (${r.u}%) is below the natural rate (${NAT}%), and inflation is high: an inflationary gap.`},
       {t:'Congress calls. What fiscal policy should it use?',o:FISC,a:g,x:fe?'With no gap, there\'s nothing to fix. Changing policy would push the economy away from full employment.':rec?'Expansionary fiscal policy raises AD to close a recessionary gap.':'Contractionary fiscal policy lowers AD to close an inflationary gap.'},
       {t:'Your turn at the Fed. What monetary policy should you use?',o:MON,a:g,x:fe?'No gap means no change.':rec?'Buying bonds increases the money supply and lowers interest rates, which boosts investment and AD.':'Selling bonds shrinks the money supply and raises interest rates, which cools investment and AD.'},
       {t:'As these policies take effect, how does the economy move on the short-run Phillips curve?',o:MOVE,a:fe?3:rec?0:1,x:fe?'With no policy change and no shock, the economy stays at the same point on the LRPC.':rec?'Rising AD moves the economy up and left along the SRPC: unemployment falls toward 5%, and inflation picks up.':'Falling AD moves the economy down and right along the SRPC: inflation cools, and unemployment rises toward 5%.'}]}
   if(r.kind==='stag')return[
     {t:'What happens to the short-run Phillips curve?',o:['It shifts right (up)','It shifts left (down)','The economy moves along it','No change'],a:0,x:'A negative supply shock (SRAS shifts left) raises inflation and unemployment together, which shifts the SRPC right.'},
     {t:'What happens to the long-run Phillips curve?',o:['It stays put','It shifts right','It shifts left'],a:0,x:'A temporary supply shock doesn\'t change the natural rate of unemployment, so the LRPC stays at 5%.'},
     {t:'If you fight inflation by selling bonds, what happens to unemployment in the short run?',o:['It rises further','It falls','No change'],a:0,x:'Contractionary policy lowers AD, which cuts inflation but pushes unemployment even higher. That\'s the policy dilemma of a supply shock.'},
     {t:'What is the name for high inflation plus high unemployment?',o:['Stagflation','Deflation','Disinflation','Hyperinflation'],a:0,x:'Stagnant output plus inflation is stagflation.'}];
   if(r.kind==='crowd')return[
     {t:'In the loanable funds market, which curve shifts, and which way?',o:['Demand for loanable funds shifts right →','Demand for loanable funds shifts left ←','Supply of loanable funds shifts right →','Supply of loanable funds shifts left ←'],a:0,x:'Government borrowing to cover a deficit adds to the demand for loanable funds.'},
     {t:'What happens to the real interest rate?',o:['It rises','It falls','No change'],a:0,x:'More demand for loanable funds pushes the real interest rate up.'},
     {t:'What happens to private investment spending?',o:['It falls: crowding out','It rises: crowding in','No change'],a:0,x:'Higher real interest rates make firms borrow less. Government borrowing crowds out private investment.'},
     {t:'Less private investment means a slower-growing capital stock. What happens to long-run growth?',o:['Slower: LRAS grows less','Faster: LRAS grows more','No effect'],a:0,x:'Less capital accumulation slows growth in productive capacity, so LRAS grows more slowly.'}];
   if(r.kind==='qtm')return[
     {t:'Using MV = PY, what is the long-run inflation rate?',o:['8%','0%','4%','16%'],a:0,x:'With V and Y constant, P grows at the same rate as M: 8% inflation.'},
     {t:'In the long run, what happens to real GDP?',o:['No change: money is neutral','It rises 8%','It falls 8%'],a:0,x:'In the long run, money is neutral. More money raises prices, not real output.'},
     {t:'As people come to expect this inflation, what happens to the SRPC?',o:['It shifts right (up)','It shifts left (down)','It stays put'],a:0,x:'Higher expected inflation shifts the SRPC up and to the right.'},
     {t:'In the long run, where does unemployment end up?',o:['At the natural rate','At zero','Permanently above the natural rate'],a:0,x:'The LRPC is vertical: in the long run, unemployment returns to the natural rate no matter the inflation rate.'}];
   if(r.kind==='debt')return[
     {t:'What is this year\'s budget balance?',o:['$0.5 trillion deficit','$0.5 trillion surplus','$8.5 trillion deficit','$30.5 trillion deficit'],a:0,x:'Spending ($4.5T) − tax revenue ($4T) = $0.5 trillion more spent than collected: a deficit.'},
     {t:'What is the national debt now?',o:['$30.5 trillion','$29.5 trillion','$34.5 trillion','$30 trillion'],a:0,x:'The debt is the running total of past deficits: $30T + $0.5T = $30.5 trillion.'},
     {t:'Which policy would shrink the budget deficit?',o:['Raise taxes or cut spending','Cut taxes','Increase transfer payments','Lower the reserve requirement'],a:0,x:'Collecting more or spending less narrows the gap between spending and revenue.'},
     {t:'In a recession, what do automatic stabilizers do to the deficit?',o:['Grow it: tax revenue falls and transfers rise','Shrink it: tax revenue rises','No effect'],a:0,x:'Without any new law, falling incomes cut tax revenue and raise unemployment benefits, so the deficit grows.'}];
   return[
     {t:'What happens to the short-run Phillips curve?',o:['It shifts right (up)','It shifts left (down)','The economy moves along it','No change'],a:0,x:'Higher expected inflation raises inflation at every unemployment rate, shifting the SRPC up and right.'},
     {t:'What happens to the long-run Phillips curve?',o:['It stays put','It shifts right','It shifts left'],a:0,x:'Expectations don\'t change the natural rate of unemployment, so the LRPC stays put.'},
     {t:'Higher wage demands raise firms\' costs. What happens to SRAS?',o:['It shifts left','It shifts right','No change'],a:0,x:'Higher nominal wages raise production costs, shifting SRAS left.'},
     {t:'Compared with before, inflation at the natural rate of unemployment is now…',o:['Higher','Lower','The same'],a:0,x:'With higher expected inflation, the economy settles at the natural rate with higher inflation.'}];
}
function vis(r,st,steps){
   const ans=i=>st.done||st.marks[i]!=null;
   if(r.kind==='std'){
     const f=srpc(r.u,r.p);let frac=0;
     [1,2].forEach(i=>{if(ans(i)){const pk=st.picks[i];frac+=pk==null||pk===steps[i].a?.5:-.25}});
     if(r.g===2)frac=0;
     frac=Math.max(-.6,Math.min(1,frac));
     const u=r.u+(NAT-r.u)*frac,p=f(u);
     const note=r.g===2?'ON TARGET':Math.abs(u-NAT)<.05?'GAP CLOSED':frac<0?'WRONG WAY!':frac>0?'IMPROVING':'';
     return{html:meters(u,p,note)+phillips({curves:[{f,name:'SRPC'}],dot:[u,p],base:frac?[r.u,r.p]:null,anim:st.anim}),
       cap:frac>=1?'Both policies pushed the right way: the economy is back on the LRPC at the natural rate.':frac>0?'One policy is working. The dot moves along the SRPC toward the LRPC.':frac<0?'Wrong-way policy pushed the economy further from the natural rate.':'The gold dot is today\'s economy. The LRPC sits at the natural rate of unemployment.'}}
   if(r.kind==='stag'||r.kind==='expect'){
     const f0=srpc(NAT,2),shifted=ans(0),f1=r.kind==='stag'?srpc(7,7):srpc(NAT,5),dot=shifted?(r.kind==='stag'?[7,7]:[NAT,5]):[NAT,2];
     return{html:meters(dot[0],dot[1],shifted?(r.kind==='stag'?'STAGFLATION':'π EXPECTED ↑'):'')+phillips({curves:shifted?[{f:f0,name:'SRPC₁',old:1},{f:f1,name:'SRPC₂',fresh:st.anim&&st.i===0}]:[{f:f0,name:'SRPC'}],dot,base:shifted?[NAT,2]:null,anim:st.anim}),
       cap:shifted?'The whole SRPC shifted up and right. The LRPC didn\'t move.':'Before the shock: the economy sits on the LRPC with 2% inflation.'}}
   if(r.kind==='crowd'){const s=ans(0)?2:0;
     return{html:graph({title:'Loanable funds market',yName:'Real interest rate',xName:'Quantity of loanable funds',ys:'r',xs:'Q',anim:st.anim,
       lines:[{type:'down',s,color:'#35e0ff',name:'D',fresh:st.anim&&st.i===0},{type:'up',s:0,color:'#ff9f1c',name:'S'}]}),cap:'Government borrowing competes with businesses for the same pool of savings.'}}
   const cell=(k,v,show)=>`<div class="${show?'':'q'}"><small>${k}</small><span>${show?v:'?'}</span></div>`;
   if(r.kind==='qtm')return{html:`<div class="board2"><h4>QUANTITY THEORY OF MONEY</h4><div class="eqn">M × V = P × Y</div><div class="cells">${cell('MONEY (M)','+8%',true)+cell('VELOCITY (V)','0%',true)+cell('PRICES (P)','+8%',ans(0))+cell('REAL GDP (Y)','0%',true)}</div></div>`,cap:'Percent changes add up across each side: %ΔM + %ΔV = %ΔP + %ΔY.'};
   return{html:`<div class="board2"><h4>FEDERAL BUDGET</h4><div class="cells">${cell('SPENDING','$4.5T',true)+cell('TAX REVENUE','$4.0T',true)+cell('DEFICIT','$0.5T',ans(0))+cell('NATIONAL DEBT','$30.5T',ans(1))}</div></div>`,cap:'Deficit = one year\'s shortfall. Debt = the total of all past deficits.'};
}
}
