/* Unit 3 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
{
const {esc,shuffle,pick,graph}=Arcade;
const SHIFT=[['AD',1,'AD shifts right →'],['AD',-1,'AD shifts left ←'],['SRAS',1,'SRAS shifts right →'],['SRAS',-1,'SRAS shifts left ←'],['LR',1,'LRAS & SRAS shift right →'],['LR',-1,'LRAS & SRAS shift left ←']];
const COMP=['Consumption (C)','Investment (I)','Government spending (G)','Net exports (NX)'];
const COMBO=['PL ↑ and real GDP ↑','PL ↑ and real GDP ↓','PL ↓ and real GDP ↑','PL ↓ and real GDP ↓'];
const GAP=['Recessionary gap','Inflationary gap','No gap (full employment)'];
const AD=[
 ['Consumer confidence hits a 20-year high.',1,0,'Optimistic households spend more, so consumption rises.'],
 ['A stock-market boom makes households feel wealthier.',1,0,'More wealth leads households to spend more (the wealth effect): consumption rises.'],
 ['Congress cuts personal income taxes.',1,0,'Lower taxes raise disposable income, so households consume more.'],
 ['Businesses expect strong future sales and order new equipment.',1,1,'Optimistic firms buy more capital goods: investment rises.'],
 ['Interest rates fall, making business loans cheaper.',1,1,'Cheaper borrowing makes more projects worth doing: investment rises.'],
 ['Congress approves $200 billion in new highway spending.',1,2,'Government purchases rise directly.'],
 ['Incomes rise in Europe, so Europeans buy more American goods.',1,3,'US exports rise, so net exports rise.'],
 ['The dollar depreciates, making US goods cheaper abroad.',1,3,'Cheaper US goods boost exports and cut imports: net exports rise.'],
 ['Households fear a recession and start saving more.',-1,0,'Households spend less, so consumption falls.'],
 ['A stock-market crash wipes out household wealth.',-1,0,'Less wealth means less spending: consumption falls (the wealth effect).'],
 ['Interest rates rise sharply, so businesses delay building factories.',-1,1,'Pricier borrowing cancels projects: investment falls.'],
 ['Business owners grow pessimistic about future profits.',-1,1,'Pessimistic firms cut spending on capital: investment falls.'],
 ['Congress cuts defense spending.',-1,2,'Government purchases fall directly.'],
 ['A recession in Canada and Mexico cuts their purchases of US goods.',-1,3,'US exports fall, so net exports fall.'],
 ['Congress raises personal income taxes.',-1,0,'Higher taxes cut disposable income, so consumption falls.']
].map(r=>({h:r[0],sh:'AD',d:r[1],comp:r[2],x:r[3]}));
const SR=[
 ['Oil prices spike after a major supply disruption.',-1,'Oil is a key input. Higher input prices raise production costs, so SRAS shifts left.'],
 ['Nominal wages rise across the economy.',-1,'Higher wages raise firms\' costs, so SRAS shifts left.'],
 ['New regulations raise production costs for firms.',-1,'Costlier regulations raise per-unit costs, so SRAS shifts left.'],
 ['A hurricane temporarily shuts down Gulf Coast refineries.',-1,'A temporary supply shock cuts output at every price level: SRAS shifts left.'],
 ['The government adds a per-unit tax on producers.',-1,'Business taxes raise per-unit costs, so SRAS shifts left.'],
 ['Oil prices fall sharply.',1,'Cheaper inputs lower production costs, so SRAS shifts right.'],
 ['Nominal wages fall across the economy.',1,'Lower wages cut firms\' costs, so SRAS shifts right.'],
 ['The government gives producers a per-unit subsidy.',1,'A subsidy lowers per-unit costs, so SRAS shifts right.'],
 ['Prices of raw materials drop.',1,'Cheaper raw materials lower production costs, so SRAS shifts right.']
].map(r=>({h:r[0],sh:'SRAS',d:r[1],x:r[2]}));
const LR=[
 ['New technology boosts worker productivity across industries.',1,'Higher productivity raises potential output, so LRAS (and SRAS) shift right.'],
 ['Immigration grows the labor force.',1,'More workers raise the economy\'s capacity: LRAS shifts right.'],
 ['Years of investment in education raise workers\' skills.',1,'More human capital raises potential output: LRAS shifts right.'],
 ['Firms build up the nation\'s capital stock of machines and factories.',1,'More physical capital raises productive capacity: LRAS shifts right.'],
 ['A massive earthquake destroys a large share of the nation\'s factories.',-1,'Lost capital lowers productive capacity: LRAS shifts left.'],
 ['Large-scale emigration shrinks the labor force.',-1,'Fewer workers lower potential output: LRAS shifts left.']
].map(r=>({h:r[0],sh:'LR',d:r[1],x:r[2]}));
const DBL=[
 [['Consumer confidence soars.','Oil prices fall sharply.'],[['AD',1],['SRAS',1]]],
 [['Congress raises government spending.','Nominal wages rise.'],[['AD',1],['SRAS',-1]]],
 [['Households cut spending as they fear layoffs.','Raw material prices drop.'],[['AD',-1],['SRAS',1]]],
 [['Exports collapse as trading partners enter recession.','Oil prices spike.'],[['AD',-1],['SRAS',-1]]],
 [['Businesses invest heavily in new equipment.','A per-unit tax on producers takes effect.'],[['AD',1],['SRAS',-1]]],
 [['Interest rates rise, cutting business investment.','Nominal wages fall.'],[['AD',-1],['SRAS',1]]]
].map(r=>({hs:r[0],pair:r[1],boss:'dbl'}));
const MULT=[['G',20,.75],['T',-10,.8],['G',-15,.8],['T',30,.75],['G',10,.9],['T',-20,.5]].map(([k,amt,m])=>({boss:'mult',k,amt,m,
 d:k==='G'?Math.sign(amt):-Math.sign(amt),
 h:k==='G'?`The government ${amt>0?'increases':'cuts'} spending by $${Math.abs(amt)} billion. The MPC is ${m}.`:`The government ${amt<0?'cuts':'raises'} taxes by $${Math.abs(amt)} billion. The MPC is ${m}.`}));
const eff=(sh,d)=>sh==='AD'?[d,d]:[-d,d]; /* [PL, real GDP] */
const comboIdx=([p,y])=>p>0?(y>0?0:1):(y>0?2:3);
const shLabel=(sh,d)=>SHIFT.find(s=>s[0]===sh&&s[1]===d)[2].replace(/ [→←]/,'');
const gapOf=(sh,d)=>sh==='LR'?2:(eff(sh,d)[1]>0?1:0);
const fmtB=v=>`${v<0?'−':''}$${Math.abs(Math.round(v))} billion`;
const shiftStep=(sh,d,t,x)=>({t,o:SHIFT.map(s=>s[2]),a:SHIFT.findIndex(s=>s[0]===sh&&s[1]===d),x});

UNITS[3]=({
 n:3,title:'Shift Happens',neon:'#ff4fd8',name:r=>r.boss==='dbl'?'Double shift':r.boss==='mult'?'Multiplier':r.h,
 lede:'The economy starts in long-run equilibrium at full employment. A headline hits. Shift the right curve in the AD-AS model, call what happens to the price level and real GDP, and name the output gap before the clock runs out.',
 how:['Pick the shift: AD, SRAS, or LRAS, and which direction.','For AD shifts, name the component of spending (C, I, G, or NX).','Call the price level (PL) and real GDP, then identify the output gap.','Round 5 is a double shift. Round 10 is a multiplier round, so keep scratch paper handy.'],
 limit:r=>r.boss?60:45,
 build(rand){
   const s=shuffle([...pick(AD,4,rand),...pick(SR,3,rand),...pick(LR,1,rand)],rand);
   return[s[0],s[1],s[2],s[3],pick(DBL,1,rand)[0],s[4],s[5],s[6],s[7],pick(MULT,1,rand)[0]];
 },
 ticket:r=>r.boss==='dbl'?`<h3>Double trouble<span class="boss">DOUBLE SHIFT</span></h3>${r.hs.map((h,i)=>`<p class="news"><span>HEADLINE ${i+1}</span>${esc(h)}</p>`).join('')}<p class="mk">The graph shows the <b>whole economy</b> (AD-AS model). Two shocks hit at once.</p>`
   :r.boss==='mult'?`<h3>Multiplier madness<span class="boss">MULTIPLIER</span></h3><p class="news"><span>NEWS</span>${esc(r.h)}</p><p class="mk">The graph shows the <b>whole economy</b> (AD-AS model). Assume no crowding out and constant prices for the multiplier math.</p>`
   :`<h3>Breaking economic news</h3><p class="news"><span>NEWS</span>${esc(r.h)}</p><p class="mk">The graph shows the <b>whole economy</b> (AD-AS model), starting in long-run equilibrium at full employment.</p>`,
 steps(r,rand){
   if(r.boss==='dbl'){const both=k=>{const a=r.pair.map(([s,d])=>eff(s,d)[k]),net=a[0]+a[1],nm=k?'real GDP':'the price level';
       return{t:`Both shifts together: what happens to ${nm}?`,o:['It rises','It falls','Can\'t tell (indeterminate)'],a:net>0?0:net<0?1:2,
         x:`${r.pair.map(([s,d])=>`${shLabel(s,d)} → ${nm} ${eff(s,d)[k]>0?'up':'down'}`).join('; ')}. ${net===0?'The shifts pull opposite ways, so it depends on which shift is larger: indeterminate.':'Both push the same way, so the direction is certain.'}`}};
     return[0,1].map(i=>shiftStep(...r.pair[i],`Headline ${i+1} only: "${r.hs[i]}" Which curve does this shift, and which way?`,`${shLabel(...r.pair[i])}: "${r.hs[i]}"`)).concat([both(0),both(1)])}
   if(r.boss==='mult'){
     const sm=1/(1-r.m),tm=r.m/(1-r.m),mult=r.k==='G'?sm:tm,chg=Math.abs(r.amt)*mult*r.d;
     const nice=v=>String(+v.toFixed(2));
     const wrongM=[...new Set([r.k==='G'?tm:sm,1/r.m,r.m,mult+1].map(nice))].filter(v=>v!==nice(mult)).slice(0,3);
     const wrongC=[...new Set([Math.abs(r.amt)*(r.k==='G'?tm:sm)*r.d,Math.abs(r.amt)*r.d,Math.abs(r.amt)*r.m*r.d,-chg].map(fmtB))].filter(v=>v!==fmtB(chg)).slice(0,3);
     return[shiftStep('AD',r.d,'Which curve shifts, and which way?',`${r.k==='G'?'Government spending':'Taxes'} ${r.k==='G'?(r.amt>0?'rose':'fell'):(r.amt<0?'fell, raising disposable income and consumption':'rose, cutting disposable income and consumption')}, so AD shifts ${r.d>0?'right':'left'}.`),
       Arcade.mc(`What is the ${r.k==='G'?'spending':'tax'} multiplier?`,nice(mult),wrongM,r.k==='G'?`Spending multiplier = 1 ÷ (1 − MPC) = 1 ÷ ${nice(1-r.m)} = ${nice(mult)}.`:`Tax multiplier = MPC ÷ (1 − MPC) = ${r.m} ÷ ${nice(1-r.m)} = ${nice(mult)}. It's smaller than the spending multiplier because households save part of a tax change.`,rand),
       Arcade.mc('What is the maximum change in real GDP (aggregate demand)?',fmtB(chg),wrongC,`Change = ${r.k==='G'?'spending change':'tax change'} × multiplier = $${Math.abs(r.amt)} billion × ${nice(mult)} = ${fmtB(chg)}.`,rand),
       {t:'In the short run, what happens to the price level and real GDP?',o:COMBO,a:comboIdx(eff('AD',r.d)),x:r.d>0?'AD shifts right along SRAS: both PL and real GDP rise.':'AD shifts left along SRAS: both PL and real GDP fall.'}]}
   const st=[shiftStep(r.sh,r.d,'Which curve shifts, and which way?',`${shLabel(r.sh,r.d)}. ${r.x}`)];
   if(r.sh==='AD')st.push({t:'Which component of aggregate demand changed?',o:COMP,a:r.comp,x:r.x});
   const e=eff(r.sh,r.d);
   st.push({t:r.sh==='LR'?'At the new long-run equilibrium, what happens to the price level and real GDP?':'In the short run, what happens to the price level and real GDP?',o:COMBO,a:comboIdx(e),
     x:r.sh==='AD'?`AD moves along SRAS, so PL and real GDP move the same direction: both ${r.d>0?'rise':'fall'}.`:r.sh==='SRAS'?`An SRAS shift moves PL and real GDP in opposite directions: PL ${e[0]>0?'rises':'falls'}, real GDP ${e[1]>0?'rises':'falls'}.${r.d<0?' Rising prices with falling output is stagflation.':''}`:`Potential output ${r.d>0?'grows':'shrinks'}, so real GDP ${r.d>0?'rises':'falls'} and PL ${r.d>0?'falls':'rises'} (with AD unchanged).`});
   const g=gapOf(r.sh,r.d);
   st.push({t:'What output gap does the economy have now?',o:GAP,a:g,x:g===2?'The economy is producing at its new full-employment output on LRAS, so there\'s no gap. Unemployment stays at the natural rate.':g===1?'Real GDP is above full-employment output (right of LRAS): an inflationary gap. Unemployment falls below the natural rate.':'Real GDP is below full-employment output (left of LRAS): a recessionary gap. Unemployment rises above the natural rate.'});
   return st;
 },
 visual(r,st){
   let sAD=0,sSR=0,sLR=0,fr={};
   const reveal=(sh,d,fresh)=>{if(sh==='AD'){sAD=2*d;fr.AD=fresh}else if(sh==='SRAS'){sSR=2*d;fr.SR=fresh}else{sSR=2*d;sLR=d;fr.SR=fr.LR=fresh}};
   if(r.boss==='dbl')[0,1].forEach(i=>{if(st.done||st.marks[i]!=null)reveal(...r.pair[i],st.anim&&st.i===i)});
   else if(st.done||st.marks[0]!=null)reveal(r.boss==='mult'?'AD':r.sh,r.d,st.anim&&st.i===0);
   let cap='Long-run equilibrium: AD meets SRAS right on LRAS (full employment).';
   if(sAD||sSR){const Q=4+(sAD+sSR)/2,Yf=4+sLR;cap=Math.abs(Q-Yf)<.01?'The new equilibrium sits on LRAS: full employment, no output gap.':Q>Yf?'The new equilibrium is right of LRAS: an inflationary gap (output above full employment).':'The new equilibrium is left of LRAS: a recessionary gap (output below full employment).';
     if(r.boss==='dbl'&&sAD&&sSR)cap+=' Shifts drawn the same size, so an indeterminate variable may look unchanged.'}
   return{html:graph({title:'AD-AS model',yName:'Price level',xName:'Real GDP',ys:'PL',xs:'Y',anim:st.anim,
     lines:[{type:'down',s:sAD,color:'#35e0ff',name:'AD',fresh:fr.AD},{type:'up',s:sSR,color:'#ff9f1c',name:'SRAS',fresh:fr.SR},{type:'vert',s:sLR,color:'#ff4fd8',name:'LRAS',fresh:fr.LR}]}),cap};
 }
});
}
