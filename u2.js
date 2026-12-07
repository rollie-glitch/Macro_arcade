/* Unit 2 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
(function(){const s=document.createElement('style');s.textContent='\n.card{position:relative;margin:8px;min-height:250px;border-radius:14px;background:#f6f1df;color:#1d1640;padding:20px 22px 24px;box-shadow:0 8px 0 #c9bf9a,0 0 30px #35e0ff33;display:flex;flex-direction:column;gap:10px;overflow:hidden}\n.card .tag{font-family:var(--px);font-size:10px;color:#6a6390;line-height:1.6}\n.card .txt{font-size:clamp(19px,2.4vw,23px);font-weight:600;line-height:1.35}\n.card table{border-collapse:collapse;font-size:16px;margin-top:4px}.card td,.card th{border:1px solid #c9bf9a;padding:4px 10px;text-align:right}.card th{background:#ebe3c6;text-align:left}\n.stamp{position:absolute;right:14px;bottom:14px;font-family:var(--px);font-size:13px;line-height:1.5;padding:8px 10px;border:3px solid;border-radius:8px;transform:rotate(-8deg);max-width:75%;text-align:center;animation:stamp .4s both;background:#f6f1dfe6}\n@keyframes stamp{from{opacity:0;transform:rotate(-8deg) scale(2.2)}to{opacity:1;transform:rotate(-8deg) scale(1)}}\n.stamp.ok{color:#118a55;border-color:#118a55}.stamp.no{color:#c4203f;border-color:#c4203f}\n.chips{display:flex;gap:8px;justify-content:center;margin:12px 0 2px}\n.chips i{width:30px;height:30px;border-radius:6px;display:grid;place-items:center;font-style:normal;font-family:var(--px);font-size:10px;background:#1d1747;color:var(--soft);border:2px solid var(--line)}\n.chips i.on{border-color:var(--cyan);color:var(--cyan);box-shadow:0 0 10px #35e0ff88}.chips i.ok{background:#0f3d2c;border-color:var(--ok);color:var(--ok)}.chips i.no{background:#46142a;border-color:var(--bad);color:var(--bad)}\n';document.head.appendChild(s)})();
{
const {esc,shuffle,pick}=Arcade;
const GDPO=['Consumption (C)','Investment (I)','Government (G)','Net exports (NX)','Not counted in GDP'];
const UNO=['Frictional unemployment','Structural unemployment','Cyclical unemployment','Not in the labor force'];
const CYO=['Expansion','Peak','Contraction (recession)','Trough'];
const GDP=[
 ['A family buys a brand-new SUV built in Ohio.',0,'A household buying a new final good is consumption.'],
 ['A delivery company buys 20 new trucks.',1,'Businesses buying new capital goods is investment.'],
 ['The city pays its public school teachers\' salaries.',2,'Government purchases include paying for workers\' services.'],
 ['Boeing sells new jets to an airline in France.',3,'Goods made here and sold abroad are exports, which add to net exports.'],
 ['You buy a used car from your neighbor.',4,'Used goods were counted when first produced. Reselling them adds nothing new.'],
 ['A family buys a newly built house.',1,'New home construction counts as investment (residential investment), not consumption.'],
 ['An investor buys $5,000 of Apple stock.',4,'Buying stock is a financial transaction, not new production.'],
 ['A retiree receives a Social Security check.',4,'Social Security is a transfer payment: no good or service is produced in return.'],
 ['A tire company sells tires to Ford for new cars.',4,'Tires sold to Ford are intermediate goods. They\'re counted inside the price of the finished car.'],
 ['A car dealer ends the year with 50 unsold new cars in inventory.',1,'Unsold goods added to inventory count as investment in the year they\'re made.'],
 ['The federal government buys new fighter jets.',2,'A government purchase of a new good is government spending.'],
 ['You mow your own lawn.',4,'Nonmarket work at home isn\'t sold, so it isn\'t counted.'],
 ['You pay $25 for a haircut at a barbershop.',0,'Household spending on services is consumption.'],
 ['A babysitter is paid in cash and never reports it.',4,'Unreported (underground) transactions are missed by GDP.'],
 ['A restaurant buys a new pizza oven.',1,'Equipment bought by a business is investment.'],
 ['Iowa farmers sell soybeans to buyers in China.',3,'Selling US-made goods abroad counts as exports in net exports.'],
 ['The state builds a new highway.',2,'Government spending on infrastructure is government purchases.'],
 ['A family pays for a streaming subscription.',0,'Household spending on a service is consumption.'],
 ['A laid-off worker receives unemployment benefits.',4,'Unemployment benefits are transfer payments, not payment for production.'],
 ['Grandma gives you $50 for your birthday.',4,'A gift is a transfer between people. Nothing new is produced.']
].map(r=>({q:r[0],o:GDPO,a:r[1],x:r[2],tag:'GDP SORT'}));
const UN=[
 ['A college graduate is searching for her first job.',0,'Moving into the job market and searching takes time: frictional.'],
 ['A coal miner loses his job as power plants switch to natural gas.',1,'His skills no longer match what the economy needs: structural.'],
 ['An autoworker is laid off during a recession.',2,'Job loss caused by a downturn in the business cycle is cyclical.'],
 ['A nurse quits to look for a better-paying hospital job.',0,'Between jobs while searching for a better match: frictional.'],
 ['A travel agent is replaced by booking websites.',1,'Technology changed the job market, so his skills are mismatched: structural.'],
 ['A construction worker is laid off when spending collapses in a recession.',2,'Unemployment from the downturn itself is cyclical.'],
 ['A retiree stops working and isn\'t looking for a job.',3,'Not working and not looking means not in the labor force.'],
 ['A full-time college student isn\'t looking for work.',3,'Students not seeking work are not in the labor force.'],
 ['A worker gave up looking for a job after a year of searching.',3,'Discouraged workers stop looking, so they\'re not counted in the labor force.'],
 ['A cashier is replaced by self-checkout machines.',1,'Automation eliminated the job type: structural.'],
 ['A worker moves to a new city and is applying for jobs.',0,'Searching after a move is frictional.'],
 ['A retail worker is laid off as shoppers cut spending during a downturn.',2,'Job loss from falling spending in a recession is cyclical.']
].map(r=>({q:r[0],o:UNO,a:r[1],x:r[2],tag:'UNEMPLOYMENT TYPE'}));
const CY=[
 ['Real GDP is rising and unemployment is falling.',0,'Growing output and falling unemployment: expansion.'],
 ['Real GDP hits its highest point before it starts to fall.',1,'The turning point at the top of the cycle is the peak.'],
 ['Real GDP falls for two straight quarters and layoffs rise.',2,'Falling output and rising unemployment: contraction (recession).'],
 ['Real GDP hits its lowest point before recovery begins.',3,'The turning point at the bottom of the cycle is the trough.']
].map(r=>({q:r[0],o:CYO,a:r[1],x:r[2],tag:'BUSINESS CYCLE'}));
const tb=rows=>`<table>${rows.map((r,i)=>`<tr>${r.map(c=>i===0?`<th>${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const CALC=[
 {q:'A market basket costs $200 in the base year and $230 this year. What is this year\'s CPI?',c:'115',w:['87','130','30'],x:'CPI = (current cost ÷ base-year cost) × 100 = (230 ÷ 200) × 100 = 115.'},
 {q:'The CPI rises from 120 to 126. What is the inflation rate?',c:'5%',w:['6%','4.8%','126%'],x:'Inflation = (126 − 120) ÷ 120 × 100 = 5%.'},
 {q:'Nominal GDP is $500 billion and the GDP deflator is 125. What is real GDP?',c:'$400 billion',w:['$625 billion','$375 billion','$500 billion'],x:'Real GDP = (nominal GDP ÷ deflator) × 100 = (500 ÷ 125) × 100 = $400 billion.'},
 {q:'8 million people are unemployed and 92 million are employed. What is the unemployment rate?',c:'8%',w:['8.7%','9.2%','92%'],x:'Labor force = 8 + 92 = 100 million. Unemployment rate = 8 ÷ 100 × 100 = 8%.'},
 {q:'The labor force is 160 million and the adult population is 250 million. What is the labor force participation rate?',c:'64%',w:['36%','156%','62.5%'],x:'Participation rate = labor force ÷ adult population × 100 = 160 ÷ 250 × 100 = 64%.'},
 {q:'Nominal GDP is $600 billion and real GDP is $500 billion. What is the GDP deflator?',c:'120',w:['83','100','20'],x:'GDP deflator = (nominal ÷ real) × 100 = (600 ÷ 500) × 100 = 120.'},
 {q:'6 million people are unemployed in a labor force of 150 million. What is the unemployment rate?',c:'4%',w:['4.2%','25%','6%'],x:'Unemployment rate = 6 ÷ 150 × 100 = 4%.'},
 {q:'The CPI rises from 150 to 165. What is the inflation rate?',c:'10%',w:['15%','9.1%','165%'],x:'Inflation = (165 − 150) ÷ 150 × 100 = 10%.'},
 {q:'Use the table to find real GDP in Year 2, using Year 1 prices.',h:tb([['Year','Pizzas','Price'],['1','100','$10'],['2','120','$12']]),c:'$1,200',w:['$1,440','$1,000','$1,320'],x:'Real GDP uses base-year prices: 120 pizzas × $10 = $1,200. Nominal GDP in Year 2 would be 120 × $12 = $1,440.'},
 {q:'Use the table: by what percent did the price of the basket rise from 2025 to 2026?',h:tb([['Item','2025','2026'],['Books','$40','$44'],['Gas','$60','$66']]),c:'10%',w:['11%','20%','$10'],x:'The basket cost $100 in 2025 and $110 in 2026. (110 − 100) ÷ 100 × 100 = 10%.'}
].map(c=>({q:c.q,h:c.h,c:c.c,w:c.w,x:c.x,tag:'CALCULATION'}));
const KIND={gdp:'GDP desk',un:'Unemployment desk',cycle:'Business cycle desk',calc:'Number crunch',mix:'Mixed bag'};
const INTRO={gdp:'Sort each transaction: which part of GDP does it count in, or is it left out?',un:'Classify each person: what kind of unemployment, or not in the labor force at all?',
 cycle:'Match each description to its phase of the business cycle.',calc:'Run the numbers. Scratch paper allowed.',mix:'Cards from every bin. Read each one carefully.'};

UNITS[2]=({
 n:2,title:'Data Desk',neon:'#35e0ff',name:r=>KIND[r.kind],
 lede:'You run the data desk at the Bureau of Macro Statistics. Cards land on your desk: transactions, workers, economic snapshots, and number crunches. Sort each one into the right bin before the clock runs out.',
 how:['Each round is a stack of 3–4 cards from one bin: GDP, unemployment, the business cycle, or calculations.','Pick the bin for each card. Press 1–5 on your keyboard to sort fast.','Rounds 7 and 10 are calculation rounds with extra time. Keep scratch paper handy.'],
 limit:r=>r.kind==='calc'?75:45,
 build(rand){
   const g=pick(GDP,18,rand),u=pick(UN,10,rand),c=pick(CALC,7,rand),cy=shuffle(CY,rand);
   return[{kind:'gdp',cards:g.slice(0,4)},{kind:'gdp',cards:g.slice(4,8)},{kind:'un',cards:u.slice(0,4)},{kind:'gdp',cards:g.slice(8,12)},
     {kind:'cycle',cards:cy},{kind:'un',cards:u.slice(4,8)},{kind:'calc',cards:c.slice(0,3),boss:1},{kind:'gdp',cards:g.slice(12,16)},
     {kind:'mix',cards:shuffle([...u.slice(8,10),...g.slice(16,18)],rand)},{kind:'calc',cards:c.slice(3,7),boss:1}];
 },
 ticket:r=>`<h3>${KIND[r.kind]}${r.boss?'<span class="boss">CALC ROUND</span>':''}</h3><p class="mk" style="border:0;padding:0;margin-top:4px">${INTRO[r.kind]} <b>${r.cards.length} cards</b> in this stack.</p>`,
 steps(r,rand){return r.cards.map(c=>c.c?{...Arcade.mc(c.q,c.c,c.w,c.x,rand),review:c.q}:
   {t:c.tag==='GDP SORT'?'Where does this card go in GDP?':c.tag==='UNEMPLOYMENT TYPE'?'How is this person classified?':'Which phase of the business cycle is this?',o:c.o,a:c.a,x:c.x,review:c.q})},
 visual(r,st,steps){
   const k=st.i,c=r.cards[k],m=st.marks[k];
   const stamp=m==null?'':`<div class="stamp ${m?'ok':'no'}">${m?'✓ ':''}${esc(steps[k].o[steps[k].a])}</div>`;
   const chips=`<div class="chips">${r.cards.map((_,i)=>`<i class="${st.marks[i]===1?'ok':st.marks[i]===0?'no':i===k?'on':''}">${st.marks[i]===1?'✓':st.marks[i]===0?'✗':i+1}</i>`).join('')}</div>`;
   return{html:`<div class="card"><span class="tag">${esc(c.tag)} · CARD ${k+1} OF ${r.cards.length}</span><div class="txt">${esc(c.q)}</div>${c.h||''}${stamp}</div>${chips}`,
     cap:m==null?'Read the card, then sort it.':'Stamped. '+(k<r.cards.length-1?'Next card coming up.':'Stack cleared.')};
 }
});
}
