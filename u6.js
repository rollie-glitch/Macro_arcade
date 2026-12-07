/* Unit 6 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
(function(){const s=document.createElement('style');s.textContent='\n.chain{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:6px 4px 2px}\n.chain span{font-size:13px;font-weight:700;padding:5px 9px;border-radius:8px;background:#1d1747;border:1px solid var(--line);color:var(--soft)}\n.chain span.on{background:#3a2410;border-color:var(--orange);color:#ffd9a8;animation:rise .35s both}\n.chain i{font-style:normal;color:var(--orange);font-weight:800}\n.bop{margin:8px;border-radius:12px;background:#1a0f05;border:2px solid #ff9f1c66;padding:14px;box-shadow:inset 0 0 24px #000}\n.bop h4{margin:0 0 10px;text-align:center;font-family:var(--px);font-size:11px;color:var(--orange);line-height:1.6}\n.bopg{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.bopg>div{background:#0b0603;border:1px solid #ff9f1c44;border-radius:10px;padding:10px;min-height:150px}\n.bopg b{display:block;font-family:var(--px);font-size:9px;color:#ffc477;margin-bottom:8px;line-height:1.6}\n.ent{font-size:14px;padding:6px 8px;border-radius:8px;background:#2a1808;margin-bottom:6px;animation:rise .35s both}\n.ent em{font-style:normal;font-weight:800}.ent .cr{color:var(--ok)}.ent .db{color:var(--bad)}\n.pend{font-size:15px;color:#ffd9a8;margin-top:10px;text-align:center}\n.fxboard{margin:8px;border-radius:12px;background:#1a0f05;border:2px solid #ff9f1c66;padding:18px;text-align:center}\n.fxboard .rate{font-family:var(--px);font-size:clamp(16px,2.6vw,22px);color:var(--gold);margin:8px 0 16px;line-height:1.6;text-shadow:0 0 10px #ffd23f88}\n.fxboard .tags{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.fxboard .tags div{background:#0b0603;border:1px solid #ff9f1c44;border-radius:10px;padding:10px}\n.fxboard small{display:block;font-family:var(--px);font-size:8px;color:#ffc477;margin-bottom:8px;line-height:1.5}\n.fxboard span{font-size:17px;font-weight:700}\n';document.head.appendChild(s)})();
{
const {esc,shuffle,pick,graph,mc}=Arcade;
const SH=[['D',1,'Demand for dollars shifts right →'],['D',-1,'Demand for dollars shifts left ←'],['S',1,'Supply of dollars shifts right →'],['S',-1,'Supply of dollars shifts left ←']];
const shName=(c,d)=>SH.find(s=>s[0]===c&&s[1]===d)[2].replace(/ [→←]/,'');
const EV=[
 {h:'US real interest rates rise relative to Japan\'s.',flow:1,sh:['D',1],alt:['S',-1],seq:['flow','shift','dollar','nx'],x:'Japanese savers want to buy higher-paying US assets, so they demand more dollars.',fx:'Higher US interest rates attract foreign savers: financial capital flows into the US.'},
 {h:'US real interest rates fall relative to Japan\'s.',flow:-1,sh:['S',1],alt:['D',-1],seq:['flow','shift','dollar','nx'],x:'US savers swap dollars for yen to buy higher-paying Japanese assets, so the supply of dollars rises.',fx:'Lower US interest rates send savers looking abroad: financial capital flows out of the US.'},
 {h:'Japanese consumers develop a taste for American-made pickup trucks.',sh:['D',1],alt:['S',-1],seq:['shift','dollar','yen'],x:'To buy US trucks, Japanese buyers need dollars, so demand for dollars rises.'},
 {h:'US inflation rises faster than Japan\'s.',sh:['S',1],alt:['D',-1],seq:['shift','dollar','yen'],x:'US goods get pricier relative to Japanese goods. Americans buy more Japanese goods and supply more dollars to get yen.'},
 {h:'US incomes rise, and Americans buy more Japanese electronics.',sh:['S',1],alt:['D',-1],seq:['shift','dollar','yen'],x:'To buy Japanese imports, Americans trade dollars for yen, so the supply of dollars rises.'},
 {h:'Japanese tourists flock to US national parks.',sh:['D',1],alt:['S',-1],seq:['shift','dollar','yen'],x:'Tourists need dollars to spend in the US, so demand for dollars rises.'},
 {h:'Japan falls into recession, and Japanese buyers cut back on US goods.',sh:['D',-1],alt:['S',1],seq:['shift','dollar','yen'],x:'Japanese buyers need fewer dollars for US goods, so demand for dollars falls.'}
].map(e=>({kind:'fx',...e}));
const BOSS=[
 {h:'The Fed buys bonds, lowering US interest rates.',flow:-1,sh:['S',1],alt:['D',-1],seq:['flow','shift','dollar','nx','ad'],x:'US savers move funds abroad for better returns, supplying more dollars in exchange for yen.',fx:'Lower US interest rates push financial capital out of the US.'},
 {h:'The Fed sells bonds, raising US interest rates.',flow:1,sh:['D',1],alt:['S',-1],seq:['flow','shift','dollar','nx','ad'],x:'Foreign savers want higher-paying US assets, so demand for dollars rises.',fx:'Higher US interest rates pull financial capital into the US.'},
 {h:'Congress runs large deficits, pushing up US real interest rates.',flow:1,sh:['D',1],alt:['S',-1],seq:['flow','shift','dollar','nx','ad'],x:'Higher US interest rates draw foreign savers, who demand dollars to buy US assets.',fx:'Higher US interest rates pull financial capital into the US.'}
].map(e=>({kind:'fx',boss:1,...e}));
const BOP=[['Iowa farmers sell soybeans to buyers in China.',0,1],['An American family buys a German-made car.',0,-1],['A US company builds a new factory in Mexico.',1,-1],['A Japanese investor buys US Treasury bonds.',1,1],
 ['Tourists from France spend money at Disney World.',0,1],['A US company pays dividends to its British shareholders.',0,-1],['An American buys shares of a Korean company.',1,-1],
 ['A Canadian company buys an office building in Chicago.',1,1],['Americans send money to relatives living abroad.',0,-1],['Boeing sells airplanes to a Brazilian airline.',0,1]].map(([q,acct,sign])=>({q,acct,sign}));
const RATES=[{r:150,yen:3000,usd:10,r2:160},{r:120,yen:2400,usd:20,r2:100},{r:140,yen:7000,usd:5,r2:150},{r:110,yen:5500,usd:30,r2:100}].map(o=>({kind:'rate',...o}));
const ACCT=['Current account','Financial (capital) account'];
const SIGN=['Credit (+): payment flows into the US','Debit (−): payment flows out of the US'];
const BOPX=(t)=>t.acct===0?(t.sign>0?'A sale of US goods, services, or income to foreigners brings payment in: a current account credit.':'Paying foreigners for goods, services, income, or transfers sends money out: a current account debit.')
  :(t.sign>0?'Foreigners buying US assets brings money in: a financial account credit (capital inflow).':'Americans buying foreign assets sends money out: a financial account debit (capital outflow).');
const yenF=v=>`¥${v.toLocaleString()}`;

UNITS[6]=({
 n:6,title:'Currency Trader',neon:'#ff9f1c',name:r=>r.kind==='bop'?'Balance of payments':r.kind==='rate'?'Exchange desk':r.h,
 lede:'You trade on the dollar-yen desk. News hits the wire: follow the chain from interest rates and spending to capital flows, the foreign exchange market, the value of the dollar, and US net exports. Then keep the nation\'s balance of payments in order.',
 how:['Chain rounds: follow each link of cause and effect, one step at a time. The chain builds as you go.','The graph is the foreign exchange market for US dollars, priced in yen per dollar.','Ledger rounds: put each transaction in the right balance-of-payments account as a credit or debit.','Rounds 5 and 10 are long-chain boss rounds that run from policy all the way to AD.'],
 limit:r=>r.boss?70:r.kind==='fx'?45:55,
 build(rand){const e=pick(EV.filter(x=>x.flow),2,rand),o=pick(EV.filter(x=>!x.flow),3,rand),f=shuffle([...e,...o],rand),b=pick(BOSS,2,rand),t=pick(BOP,4,rand);
   return[f[0],f[1],{kind:'bop',items:t.slice(0,2)},f[2],b[0],f[3],pick(RATES,1,rand)[0],{kind:'bop',items:t.slice(2,4)},f[4],b[1]]},
 ticket(r){
   if(r.kind==='bop')return`<h3>Balance of payments ledger</h3><p class="mk" style="border:0;padding:0;margin-top:4px">Two transactions just crossed your desk. File each one: which account, and is it a credit or a debit for the <b>United States</b>?</p>`;
   if(r.kind==='rate')return`<h3>Exchange desk</h3><p class="news"><span>RATE</span>Today, $1 = ${yenF(r.r)}.</p><p class="mk">Convert prices between the US and Japan. Scratch paper allowed.</p>`;
   return`<h3>${r.boss?'Long chain':'Wire report'}${r.boss?'<span class="boss">BOSS CHAIN</span>':''}</h3><p class="news"><span>NEWS</span>${esc(r.h)}</p><p class="mk">The graph shows the <b>foreign exchange market for US dollars</b>, priced in yen. Follow the chain one link at a time.</p>`;
 },
 steps(r,rand){
   if(r.kind==='bop')return r.items.flatMap((t,i)=>[{t:`Transaction ${i+1}: which account does it go in?`,o:ACCT,a:t.acct,x:BOPX(t),review:t.q},{t:`Transaction ${i+1}: is it a credit or a debit for the US?`,o:SIGN,a:t.sign>0?0:1,x:BOPX(t),review:t.q}]);
   if(r.kind==='rate'){const a=r.yen/r.r,p2=r.usd*r.r2,up=r.r2>r.r;
     return[mc(`A Japanese gadget costs ${yenF(r.yen)}. What does it cost in dollars?`,`$${a}`,[`$${(r.yen*r.r).toLocaleString()}`,`$${a*2}`,`$${Math.round(r.r/10)}`],`Divide yen by the exchange rate: ${yenF(r.yen)} ÷ ${r.r} yen per dollar = $${a}.`,rand),
       mc(`The rate moves to $1 = ${yenF(r.r2)}. Did the dollar appreciate or depreciate?`,up?'The dollar appreciated':'The dollar depreciated',[up?'The dollar depreciated':'The dollar appreciated'],up?'Each dollar now buys more yen, so the dollar appreciated.':'Each dollar now buys fewer yen, so the dollar depreciated.',rand),
       mc(`At the new rate, what does a $${r.usd} US-made item cost a buyer in Japan?`,yenF(p2),[yenF(r.usd*r.r),yenF(Math.round(r.usd*r.r2/10)),yenF(p2*2)],`Multiply dollars by the new rate: $${r.usd} × ${r.r2} = ${yenF(p2)}. US goods got ${up?'pricier':'cheaper'} for Japanese buyers.`,rand)]}
   const [c,d]=r.sh,app=(c==='D'?d:-d)>0;
   const opts=SH.filter(s=>!(s[0]===r.alt[0]&&s[1]===r.alt[1])).map(s=>s[2]);
   const T={
    flow:{t:'Which way does financial capital flow?',o:['Into the US','Out of the US'],a:r.flow>0?0:1,x:r.fx,ch:['Capital',r.flow>0?'flows IN':'flows OUT']},
    shift:{t:'In the foreign exchange market for dollars, which curve shifts?',o:opts,a:opts.indexOf(SH.find(s=>s[0]===c&&s[1]===d)[2]),x:`${shName(c,d)}. ${r.x}`,ch:[c==='D'?'Demand for $':'Supply of $',d>0?'↑':'↓']},
    dollar:{t:'What happens to the value of the US dollar?',o:['The dollar appreciates','The dollar depreciates'],a:app?0:1,x:app?'The price of a dollar in yen rises: the dollar appreciates.':'The price of a dollar in yen falls: the dollar depreciates.',ch:['Dollar',app?'appreciates':'depreciates']},
    yen:{t:'What happens to the Japanese yen relative to the dollar?',o:['The yen appreciates','The yen depreciates'],a:app?1:0,x:app?'If a dollar buys more yen, a yen buys fewer dollars: the yen depreciates.':'If a dollar buys fewer yen, a yen buys more dollars: the yen appreciates.',ch:['Yen',app?'depreciates':'appreciates']},
    nx:{t:'What happens to US net exports?',o:['Net exports rise','Net exports fall'],a:app?1:0,x:app?'A stronger dollar makes US goods pricier abroad and imports cheaper at home, so net exports fall.':'A weaker dollar makes US goods cheaper abroad and imports pricier at home, so net exports rise.',ch:['US NX',app?'fall':'rise']},
    ad:{t:'What happens to US aggregate demand through net exports?',o:['AD shifts right','AD shifts left'],a:app?1:0,x:app?'Falling net exports pull AD left. For a deficit, this offsets part of the spending boost; for tight money, it adds to the slowdown.':'Rising net exports push AD right, adding to the expansionary effect of lower interest rates.',ch:['US AD',app?'left':'right']}};
   return r.seq.map(k=>T[k]);
 },
 visual(r,st,steps){
   const ans=i=>st.done||st.marks[i]!=null;
   if(r.kind==='bop'){const placed=[[],[]];let pending='';
     r.items.forEach((t,i)=>{const a=ans(2*i),s=ans(2*i+1);if(a&&s)placed[t.acct].push(`<div class="ent">${esc(t.q)} <em class="${t.sign>0?'cr':'db'}">${t.sign>0?'CREDIT +':'DEBIT −'}</em></div>`);else if(!pending)pending=`Now filing: “${esc(t.q)}”${a?` → ${ACCT[t.acct]}`:''}`});
     return{html:`<div class="bop"><h4>US BALANCE OF PAYMENTS</h4><div class="bopg"><div><b>CURRENT ACCOUNT</b>${placed[0].join('')}</div><div><b>FINANCIAL ACCOUNT</b>${placed[1].join('')}</div></div>${pending?`<p class="pend">${pending}</p>`:''}</div>`,
       cap:'Current account: trade in goods and services, income, transfers. Financial account: buying and selling assets.'}}
   if(r.kind==='rate'){const s2=ans(1);
     return{html:`<div class="fxboard"><small>EXCHANGE RATE</small><div class="rate">$1 = ${yenF(s2?r.r2:r.r)}${s2?` <span style="font-size:.7em;color:${r.r2>r.r?'var(--ok)':'var(--bad)'}">${r.r2>r.r?'▲':'▼'}</span>`:''}</div>
       <div class="tags"><div><small>JAPANESE GADGET</small><span>${yenF(r.yen)} = ${ans(0)?'$'+r.yen/r.r:'?'}</span></div><div><small>US-MADE ITEM</small><span>$${r.usd} = ${ans(2)?yenF(r.usd*r.r2):'?'}</span></div></div></div>`,
       cap:'Yen → dollars: divide by the rate. Dollars → yen: multiply by the rate.'}}
   const si=r.seq.indexOf('shift'),shown=ans(si),[c,d]=r.sh,f=st.anim&&st.i===si;
   const chain=`<div class="chain"><span class="on">${esc(r.h.length>48?'News':r.h.replace(/\.$/,''))}</span>${steps.map((s,i)=>`<i>→</i><span class="${ans(i)?'on':''}">${ans(i)?esc(s.ch.join(' ')):'?'}</span>`).join('')}</div>`;
   return{html:graph({title:'Foreign exchange market for US dollars',yName:'Yen per dollar',xName:'Quantity of dollars',ys:'¥/$',xs:'Q',anim:st.anim,
     lines:[{type:'down',s:shown&&c==='D'?2*d:0,color:'#35e0ff',name:'D$',fresh:f},{type:'up',s:shown&&c==='S'?2*d:0,color:'#ff9f1c',name:'S$',fresh:f}]})+chain,
     cap:shown?'Higher on the graph means a stronger dollar: each dollar buys more yen.':'Demand for dollars comes from foreigners buying US goods and assets. Supply comes from Americans buying foreign goods and assets.'};
 }
});
}
