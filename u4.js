/* Unit 4 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
(function(){const s=document.createElement('style');s.textContent='\n.ledger{margin:8px;border-radius:12px;background:#08201a;border:2px solid #2ee59d66;padding:14px;color:#dfffee;box-shadow:inset 0 0 24px #000}\n.ledger h4{margin:0 0 10px;text-align:center;font-family:var(--px);font-size:11px;color:var(--ok);line-height:1.6}\n.ta{display:grid;grid-template-columns:1fr 1fr;border-top:2px solid #2ee59d}\n.ta>div{padding:8px 10px}.ta>div:first-child{border-right:2px solid #2ee59d}\n.ta b{display:block;font-family:var(--px);font-size:10px;color:#9be8c6;margin-bottom:8px}\n.ta p{margin:0 0 8px;display:flex;justify-content:space-between;gap:8px;font-size:16px}\n.ta p span:last-child{font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap}\n.ta p.new{color:var(--gold);animation:rise .4s both}\n.ta p.q span:last-child{color:#5f8f7a}\n.bigrr{display:flex;justify-content:center;gap:18px;margin-top:12px;flex-wrap:wrap}\n.bigrr div{text-align:center;background:#05150f;border:1px solid #2ee59d55;border-radius:10px;padding:8px 14px}\n.bigrr small{display:block;font-family:var(--px);font-size:9px;color:#9be8c6;margin-bottom:6px}.bigrr span{font-family:var(--px);font-size:16px;color:var(--gold)}\n';document.head.appendChild(s)})();
{
const {esc,shuffle,pick,graph,mc}=Arcade;
const $f=v=>`${v<0?'−':''}$${Math.abs(v).toLocaleString()}`;
const pct=v=>`${Math.round(v*100)}%`;
const DEP=[[1000,.10],[5000,.20],[2000,.25],[10000,.10],[4000,.05],[800,.20],[3000,.10]].map(([amt,rr])=>({kind:'dep',amt,rr}));
const OMO=[[5000,.20,1],[2000,.10,1],[4000,.25,-1],[1000,.10,-1],[6000,.20,1],[3000,.05,-1]].map(([amt,rr,d])=>({kind:'omo',amt,rr,d,boss:1}));
const MP=[['The Fed buys bonds on the open market.',1],['The Fed sells bonds on the open market.',-1],['The Fed lowers the discount rate.',1],['The Fed raises the discount rate.',-1],
 ['The Fed lowers the reserve requirement.',1],['The Fed raises the reserve requirement.',-1]].map(([h,d])=>({kind:'mp',h,d}));
const MD=[['The price level rises, so people need more money for everyday purchases.',1,'A higher price level raises the transactions demand for money.'],
 ['Real GDP grows, so households and firms make more transactions.',1,'More transactions means more money demanded at every interest rate.'],
 ['Mobile payment apps let people hold much less cash.',-1,'People want to hold less money at every interest rate, so MD shifts left.'],
 ['Real GDP falls in a recession, so people make fewer transactions.',-1,'Fewer transactions means less money demanded at every interest rate.']].map(([h,d,x])=>({kind:'md',h,d,x}));
const LF=[['The government runs a bigger budget deficit and borrows to cover it.','D',1,'Government borrowing adds to the demand for loanable funds.'],
 ['Households decide to save more for retirement.','S',1,'More saving means more funds available to lend: supply rises.'],
 ['Businesses expect higher profits and want to borrow to build new factories.','D',1,'More borrowing for investment raises the demand for loanable funds.'],
 ['Foreign savers pour money into US banks.','S',1,'A capital inflow adds to the funds available to lend: supply rises.'],
 ['The government runs a budget surplus.','S',1,'Public saving rises, adding to the supply of loanable funds.'],
 ['Households cut back on saving to spend more.','S',-1,'Less saving means fewer funds available to lend: supply falls.'],
 ['Businesses grow pessimistic and cancel planned borrowing.','D',-1,'Less borrowing for investment lowers the demand for loanable funds.']].map(([h,c,d,x])=>({kind:'lf',h,c,d,x}));
const RATE=[{n:7,i:3,u:5},{n:9,i:4,u:6},{n:5,i:2,u:4},{n:6,i:1,u:3}].map(o=>({kind:'rate',...o}));
const TITLE={dep:'New deposit',omo:'The Fed comes calling',mp:'Fed policy move',md:'Money demand shift',lf:'Loanable funds market',rate:'Loan desk'};

UNITS[4]=({
 n:4,title:'Bank Boss',neon:'#2ee59d',name:r=>TITLE[r.kind],
 lede:'You run First Arcade Bank. Customers make deposits, the Fed sets the rules, and every dollar you lend creates new money. Keep your reserves straight, then follow the Fed\'s moves into the money market and the loanable funds market.',
 how:['Deposit rounds: find required reserves, excess reserves, the money multiplier, and how much money the banking system can create.','Policy rounds: shift the right curve in the money market or the loanable funds market and call the interest rate.','Rounds 5 and 10 are Fed rounds: an open market operation from your bank\'s balance sheet all the way to interest rates.'],
 limit:r=>r.boss?70:50,
 build(rand){const d=pick(DEP,2,rand),m=pick(MP,2,rand),l=pick(LF,2,rand),buy=pick(OMO.filter(o=>o.d>0),1,rand)[0],sell=pick(OMO.filter(o=>o.d<0),1,rand)[0],b=rand()<.5?[buy,sell]:[sell,buy];
   return[d[0],m[0],pick(MD,1,rand)[0],l[0],b[0],d[1],m[1],pick(RATE,1,rand)[0],l[1],b[1]]},
 ticket(r){
   if(r.kind==='dep')return`<h3>${TITLE.dep}</h3><p class="news"><span>DEPOSIT</span>A customer deposits ${$f(r.amt)} in cash into a checking account.</p><p class="mk">The reserve requirement is <b>${pct(r.rr)}</b>. Assume the bank held no excess reserves before this deposit.</p>`;
   if(r.kind==='omo')return`<h3>${TITLE.omo}<span class="boss">FED ROUND</span></h3><p class="news"><span>FED</span>The Fed ${r.d>0?'buys':'sells'} ${$f(r.amt)} of government bonds ${r.d>0?'from':'to'} your bank.</p><p class="mk">The reserve requirement is <b>${pct(r.rr)}</b>. Assume banks lend out all excess reserves.</p>`;
   if(r.kind==='rate')return`<h3>${TITLE.rate}</h3><p class="news"><span>LOAN</span>Your bank makes a one-year loan at a ${r.n}% nominal interest rate. Everyone expects ${r.i}% inflation.</p><p class="mk">Real interest rate = nominal interest rate − inflation.</p>`;
   const where=r.kind==='lf'?'the <b>loanable funds market</b>':'the <b>money market</b>';
   return`<h3>${TITLE[r.kind]}</h3><p class="news"><span>NEWS</span>${esc(r.h)}</p><p class="mk">The graph shows ${where}.</p>`;
 },
 steps(r,rand){
   if(r.kind==='dep'){const req=r.amt*r.rr,ex=r.amt-req,m=1/r.rr,ms=ex*m;
     return[mc('How much must your bank keep as required reserves?',$f(req),[$f(ex),$f(r.amt),$f(req*2)].filter(v=>v!==$f(req)),`Required reserves = deposit × reserve requirement = ${$f(r.amt)} × ${pct(r.rr)} = ${$f(req)}.`,rand),
       mc('How much are your excess reserves (the most your bank can lend)?',$f(ex),[$f(req),$f(r.amt),$f(ms)],`Excess reserves = deposit − required reserves = ${$f(r.amt)} − ${$f(req)} = ${$f(ex)}.`,rand),
       mc('What is the money multiplier?',String(m),[String(r.rr),String(m*2),String(+(1/(1-r.rr)).toFixed(2))],`Money multiplier = 1 ÷ reserve requirement = 1 ÷ ${r.rr} = ${m}.`,rand),
       mc('What is the maximum amount the banking system can increase the money supply?',$f(ms),[$f(r.amt*m),$f(ex),$f(r.amt*r.rr)],`Max new money = excess reserves × multiplier = ${$f(ex)} × ${m} = ${$f(ms)}. The ${$f(r.amt)} deposit itself just moved cash into checking, so it doesn't change the money supply.`,rand)]}
   if(r.kind==='omo'){const m=1/r.rr,ch=r.amt*m*r.d,b=r.d>0;
     return[mc('How do your bank\'s excess reserves change?',`${b?'+':'−'}${$f(r.amt)}`,[`${b?'−':'+'}${$f(r.amt)}`,`${b?'+':'−'}${$f(r.amt*(1-r.rr))}`,'No change'],
         b?`The Fed pays for the bonds with ${$f(r.amt)} in new reserves. Deposits didn't change, so it's all excess reserves.`:`Your bank pays the Fed ${$f(r.amt)} from its reserves. Deposits didn't change, so excess reserves fall by the full amount.`,rand),
       mc('What is the money multiplier?',String(m),[String(r.rr),String(m*2),String(+(1/(1-r.rr)).toFixed(2))],`Money multiplier = 1 ÷ ${r.rr} = ${m}.`,rand),
       mc(`What is the maximum ${b?'increase':'decrease'} in the money supply?`,$f(Math.abs(ch)),[$f(r.amt),$f(Math.abs(ch)*(1-r.rr)),$f(r.amt*r.rr)],`Change in excess reserves × multiplier = ${$f(r.amt)} × ${m} = ${$f(Math.abs(ch))}.`,rand),
       {t:'In the money market, what happens to the nominal interest rate?',o:['It rises','It falls','No change'],a:b?1:0,x:b?'More money supply (MS shifts right) lowers the nominal interest rate. That encourages investment and shifts AD right.':'Less money supply (MS shifts left) raises the nominal interest rate. That discourages investment and shifts AD left.'}]}
   if(r.kind==='mp'){const b=r.d>0;
     return[{t:'In the money market, which curve shifts, and which way?',o:['Money supply shifts right →','Money supply shifts left ←','Money demand shifts right →','Money demand shifts left ←'],a:b?0:1,x:b?'This tool gives banks more to lend, so the money supply increases.':'This tool gives banks less to lend, so the money supply decreases.'},
       {t:'What happens to the nominal interest rate?',o:['It rises','It falls','No change'],a:b?1:0,x:b?'A bigger money supply lowers the interest rate.':'A smaller money supply raises the interest rate.'},
       {t:'What happens to business investment spending?',o:['It rises','It falls','No change'],a:b?0:1,x:b?'Lower interest rates make borrowing cheaper, so investment rises.':'Higher interest rates make borrowing pricier, so investment falls.'},
       {t:'What kind of policy is this, and what happens to AD?',o:['Expansionary: AD shifts right','Contractionary: AD shifts left','Expansionary: AD shifts left','Contractionary: AD shifts right'],a:b?0:1,x:b?'Expansionary monetary policy: more money → lower i → more investment → AD right.':'Contractionary monetary policy: less money → higher i → less investment → AD left.'}]}
   if(r.kind==='md'){const up=r.d>0;
     return[{t:'In the money market, which curve shifts, and which way?',o:['Money supply shifts right →','Money supply shifts left ←','Money demand shifts right →','Money demand shifts left ←'],a:up?2:3,x:r.x},
       {t:'What happens to the nominal interest rate?',o:['It rises','It falls','No change'],a:up?0:1,x:up?'More money demanded with a fixed supply pushes the interest rate up.':'Less money demanded with a fixed supply lets the interest rate fall.'},
       {t:'What happens to the price of existing bonds?',o:['Bond prices rise','Bond prices fall','No change'],a:up?1:0,x:'Bond prices and interest rates move in opposite directions. '+(up?'Higher rates make old, lower-paying bonds worth less.':'Lower rates make old, higher-paying bonds worth more.')}]}
   if(r.kind==='lf'){const s=r.c==='S',up=r.d>0,rUp=s?!up:up,qUp=up;
     return[{t:'In the loanable funds market, which curve shifts, and which way?',o:['Demand for loanable funds shifts right →','Demand for loanable funds shifts left ←','Supply of loanable funds shifts right →','Supply of loanable funds shifts left ←'],a:(s?2:0)+(up?0:1),x:r.x},
       {t:'What happens to the real interest rate?',o:['It rises','It falls','No change'],a:rUp?0:1,x:rUp?'Funds are scarcer relative to borrowing, so the real interest rate rises.':'Funds are more plentiful relative to borrowing, so the real interest rate falls.'},
       {t:'What happens to the quantity of loanable funds borrowed and lent?',o:['It rises','It falls','No change'],a:qUp?0:1,x:s?(up?'More supply means more lending at the new equilibrium.':'Less supply means less lending at the new equilibrium.'):(up?'More demand means more borrowing at the new equilibrium.':'Less demand means less borrowing at the new equilibrium.')}]}
   const real=r.n-r.i;
   return[mc('What is the expected real interest rate on this loan?',`${real}%`,[`${r.n+r.i}%`,`${r.i}%`,`${r.n}%`],`Real interest rate = ${r.n}% − ${r.i}% = ${real}%.`,rand),
     mc(`Inflation turns out to be ${r.u}% instead of ${r.i}%. What real interest rate did your bank actually earn?`,`${r.n-r.u}%`,[`${real}%`,`${r.n+r.u}%`,`${r.u-r.i}%`],`Actual real rate = ${r.n}% − ${r.u}% = ${r.n-r.u}%.`,rand),
     mc('Who benefits from the unexpectedly high inflation?','The borrower',['The lender (your bank)','Neither one'],'The borrower repays with dollars that buy less than expected, so unexpected inflation helps borrowers and hurts lenders.',rand)];
 },
 visual(r,st){
   const answered=i=>st.done||st.marks[i]!=null,fresh=i=>st.anim&&st.i===i;
   if(r.kind==='dep'||(r.kind==='omo'&&st.i<3&&!st.done)){
     let A='',L='';const row=(k,v,show,isNew)=>`<p class="${show?(isNew?'new':''):'q'}"><span>${k}</span><span>${show?v:'?'}</span></p>`;
     if(r.kind==='dep'){const req=r.amt*r.rr;A=row('Required reserves',$f(req),answered(0),fresh(0))+row('Excess reserves',$f(r.amt-req),answered(1),fresh(1));L=row('Checkable deposits',`+${$f(r.amt)}`,true)}
     else{A=row('Reserves',`${r.d>0?'+':'−'}${$f(r.amt)}`,answered(0),fresh(0))+row('Government bonds',`${r.d>0?'−':'+'}${$f(r.amt)}`,true);L=row('Checkable deposits','no change',true)}
     const m=1/r.rr,ex=r.kind==='dep'?r.amt*(1-r.rr):r.amt;
     const k=r.kind==='dep'?[2,3]:[1,2];
     return{html:`<div class="ledger"><h4>FIRST ARCADE BANK · CHANGES TO BALANCE SHEET</h4><div class="ta"><div><b>ASSETS</b>${A}</div><div><b>LIABILITIES</b>${L}</div></div>
       <div class="bigrr"><div><small>RESERVE REQ.</small><span>${pct(r.rr)}</span></div><div><small>MULTIPLIER</small><span>${answered(k[0])?m:'?'}</span></div><div><small>MAX NEW MONEY</small><span>${answered(k[1])?$f(ex*m):'?'}</span></div></div></div>`,
       cap:r.kind==='dep'?'A T-account: assets on the left, liabilities on the right. Changes only.':'The Fed swapped your bonds for reserves (or the reverse). Deposits didn\'t move.'};
   }
   if(r.kind==='rate'){const show=i=>answered(i);
     return{html:`<div class="ledger"><h4>LOAN CONTRACT</h4><div class="ta"><div><b>TERMS</b><p><span>Nominal rate</span><span>${r.n}%</span></p><p><span>Expected inflation</span><span>${r.i}%</span></p><p class="${show(0)?'':'q'}"><span>Expected real rate</span><span>${show(0)?r.n-r.i+'%':'?'}</span></p></div>
       <div><b>ONE YEAR LATER</b><p class="${show(1)?'':'q'}"><span>Actual inflation</span><span>${show(1)?r.u+'%':'?'}</span></p><p class="${show(1)?'':'q'}"><span>Actual real rate</span><span>${show(1)?r.n-r.u+'%':'?'}</span></p><p class="${show(2)?'':'q'}"><span>Winner</span><span>${show(2)?'Borrower':'?'}</span></p></div></div></div>`,
       cap:'Real interest rate = nominal rate − inflation.'};
   }
   if(r.kind==='lf'){const s=answered(0)?2*r.d:0,f=fresh(0);
     return{html:graph({title:'Loanable funds market',yName:'Real interest rate',xName:'Quantity of loanable funds',ys:'r',xs:'Q',anim:st.anim,
       lines:[{type:'down',s:r.c==='D'?s:0,color:'#35e0ff',name:'D',fresh:f},{type:'up',s:r.c==='S'?s:0,color:'#ff9f1c',name:'S',fresh:f}]}),cap:'Demand = borrowers (firms investing, government deficits). Supply = savers.'};
   }
   /* money market: mp, md, omo (last step) */
   let sMS=0,sMD=0,f=false;
   if(r.kind==='mp'&&answered(0)){sMS=r.d;f=fresh(0)}
   if(r.kind==='md'&&answered(0)){sMD=2*r.d;f=fresh(0)}
   if(r.kind==='omo'&&answered(3)){sMS=r.d;f=fresh(3)}
   return{html:graph({title:'Money market',yName:'Nominal interest rate',xName:'Quantity of money',ys:'i',xs:'M',anim:st.anim,
     lines:[{type:'down',s:sMD,color:'#35e0ff',name:'MD',fresh:f},{type:'vert',s:sMS,color:'#2ee59d',name:'MS',fresh:f}]}),
     cap:r.kind==='omo'?'Now follow the new reserves into the money market.':'MS is vertical: the Fed sets the money supply. MD slopes down: higher rates make holding money costlier.'};
 }
});
}
