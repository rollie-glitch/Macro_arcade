/* Battle Mode engine: The Long Rebuild chapters, playable from any arcade machine or the quest page.
   One shared hero save (health, scrap, settlers, items, badges) across all six chapters. */
(function(){
const {esc,shuffle,mulberry,store}=Arcade;
const {sprite,background}=QuestArt;
const $=id=>document.getElementById(id);
const KEY='long-rebuild-v3';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const d20=()=>1+Math.floor(Math.random()*20);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
if(!document.querySelector('link[href="battle.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='battle.css';document.head.appendChild(l)}

/* ---------- tuning: change difficulty here ---------- */
const ECON={startScrap:8,healCost:4,jobPay:2,enemyLoot:[2,4],bossLoot:10,dropChance:.35,eventChance:.45};
const ITEMS={
 ledger:{name:'Ledger',k:'L',c:'#ffd23f',price:6,desc:'Crosses out one wrong answer on the current question.'},
 guide:{name:'Field Guide',k:'G',c:'#35e0ff',price:3,desc:'Shows a hint for the current question.'},
 dice:{name:'Lucky Dice',k:'D',c:'#a3ff3c',price:6,desc:'After a missed attack, reroll it.'},
 shield:{name:'Scrap Shield',k:'S',c:'#ff9f1c',price:5,desc:'Automatically blocks the next hit you take.'}};
const AB={
 toll:['Toll','Every miss also costs you 1 scrap.'],rabid:['Rabid','Its first hit each fight deals 1 extra damage.'],
 armor:['Armor plating','Armor +2 until you land a hit. Then the plating falls off (armor −1).'],swoop:['Swoop','When it hits you, your combo breaks.'],
 guards:['Phase two','At half health: armor +1 and it hits 1 harder.'],surge:['Price surge','Every miss raises its armor by 1 (up to +3).'],
 burrow:['Burrow','The graph is buried in sand. Answer from the headline; the graph appears after you answer.'],lockon:['Lock-on','After it hits you, its next hit deals 1 extra damage.'],
 hoard:['Hoard','Every miss lets it steal 2 scrap. Beat it to get the scrap back, doubled.'],corner:['Corner the market','At half health: armor +1, hits 1 harder, and Ledgers stop working.'],
 regen:['Regenerate','Every third question, it heals 1 bar unless your combo is 3 or more.'],thief:['Sticky fingers','When it hits you, it steals an item (or 1 scrap).']};
const BADGES=[
 ['first','First Blood','Defeat your first enemy.'],['flawless','Flawless Victory','Defeat an enemy without taking damage.'],
 ['combo5','On Fire','Reach a 5× combo.'],['combo10','Unstoppable','Reach a 10× combo.'],['nat20','Natural 20','Roll a natural 20.'],
 ['comeback','Comeback Kid','Win a fight with 2 or fewer hearts left.'],['indet','Indeterminate Master','Answer 3 "can\'t tell" questions correctly.'],
 ['det','Determinant Detective','Name 10 determinants correctly.'],['boss1','Boss Slayer','Defeat a boss.'],['boss5','Legend of the Wastes','Defeat 5 bosses.'],
 ['chapter','Chapter Clear','Clear any chapter.'],['allch','The Long Rebuild','Clear all six chapters.'],['worker','Honest Work','Earn 20 scrap from market jobs.'],
 ['gear','Well Equipped','Use 5 items.'],['back','Back on Your Feet','Head back out after being knocked out.'],['lucky','Fortune Favors','Open a mystery crate.'],
 ['kind','Good Neighbor','Share scrap with refugees.'],['scholar','Schoolhouse Scholar','Answer the schoolhouse question correctly.']];
const HINTS=[
 [/multiplier\?|spending multiplier|tax multiplier/i,'Spending multiplier = 1 ÷ (1 − MPC). Tax multiplier = MPC ÷ (1 − MPC). Multiply by the change to find the total effect.'],
 [/reserve|money multiplier|money supply|excess/i,'Required reserves = deposits × reserve requirement. Money multiplier = 1 ÷ reserve requirement. Max new money = excess reserves × multiplier.'],
 [/both shifts/i,'Work out each shift\'s effect on its own first. If the two push in opposite directions, the answer can\'t be determined.'],
 [/determinant/i,'First decide: does this affect buyers or sellers? Then match the cause: income, tastes, related goods, expectations, number of buyers or sellers, input costs, technology, or taxes.'],
 [/which curve (does this )?shift|which curve shifts/i,'Ask who the news affects first. Buyers\' willingness → demand. Sellers\' costs or ability to produce → supply. Then: more or less at every price?'],
 [/set your price/i,'Find where the shifted curve crosses the other curve. Is that point higher or lower than before?'],
 [/quantity/i,'Follow the new equilibrium straight down to the quantity axis. Is it left or right of where it started?'],
 [/real interest rate|nominal/i,'Real interest rate = nominal interest rate − inflation. Unexpected inflation helps borrowers and hurts lenders.'],
 [/gdp/i,'Count only new, final goods and services produced this year. Used goods, stocks, transfers, and intermediate goods don\'t count.'],
 [/classified|unemploy/i,'Frictional = searching between jobs. Structural = skills don\'t match. Cyclical = caused by a recession. Not looking = not in the labor force.'],
 [/business cycle/i,'Rising output = expansion, top = peak, falling = contraction, bottom = trough.'],
 [/cpi|inflation rate|deflator/i,'CPI = (current basket cost ÷ base-year cost) × 100. Inflation rate = (new − old) ÷ old × 100.'],
 [/phillips|srpc|lrpc/i,'Moving along the SRPC trades inflation for unemployment. Expectations and supply shocks shift the whole SRPC. The LRPC sits at the natural rate.'],
 [/gap/i,'Compare real GDP to full employment (LRAS): left of it = recessionary gap, right of it = inflationary gap.'],
 [/fiscal|congress/i,'Recession: raise spending or cut taxes. Inflation: cut spending or raise taxes.'],
 [/monetary|bonds|fed/i,'Buying bonds adds money and lowers interest rates. Selling bonds removes money and raises them.'],
 [/capital flow/i,'Financial capital flows toward higher real interest rates.'],
 [/account|credit|debit/i,'Goods, services, income, and transfers go in the current account; buying or selling assets goes in the financial account. Money flowing into the US is a credit.'],
 [/dollar|yen|apprecia|deprecia/i,'More demand for a currency (or less supply) makes it appreciate. A stronger dollar buys more yen.'],
 [/net exports/i,'A stronger dollar makes US goods pricier abroad and imports cheaper at home, so net exports fall.'],
 [/deficit|debt/i,'Deficit = one year\'s spending minus revenue. Debt = the running total of all past deficits.'],
 [/price level|real gdp|pl /i,'AD shifts move PL and real GDP the same way. SRAS shifts move them in opposite directions.'],
 [/interest rate/i,'In the money market, more money supply or less money demand lowers the interest rate.']];
const hintFor=t=>(HINTS.find(([re])=>re.test(t))||[0,'Reread the headline and ask what changed first. Then follow the chain one step at a time.'])[1];

/* ---------- save ---------- */
let H=null,C=null,CH=null,F=null,OPTS={},ROOT=null;
const blankCh=()=>({enc:0,phase:'intro',ri:0,bi:0,done:false,mod:null,ev:null});
function load(){
  try{const v=JSON.parse(store.get(KEY)||'null');if(v&&v.v===3)return v}catch(e){}
  try{const o=JSON.parse(store.get('long-rebuild-v2')||'null');if(o&&o.v===2){const c1=blankCh();Object.assign(c1,{enc:Math.min(o.enc,10),ri:o.pi||0,bi:o.bi||0,done:o.phase==='end'||o.enc>=10,phase:o.phase==='end'?'end':o.phase==='town'?'town':'intro'});
    return{v:3,name:o.name,hp:o.hp,scrap:o.scrap,settlers:o.settlers,inv:{},ach:{},cnt:{},combo:0,seed:o.seed,ch:{1:c1}}}}catch(e){}
  return null}
const save=()=>store.set(KEY,JSON.stringify(H));
const newHero=name=>({v:3,name,hp:10,scrap:ECON.startScrap,settlers:5,inv:{ledger:1,guide:1,dice:0,shield:0},ach:{},cnt:{},combo:0,seed:Math.floor(Math.random()*1e9),ch:{}});
const cnt=(k,n=1)=>(H.cnt[k]=(H.cnt[k]||0)+n);

/* ---------- small UI pieces ---------- */
const hearts=hp=>`<span class="hearts" aria-label="${hp} of 10 health">${'♥'.repeat(Math.max(0,hp))}<span class="e">${'♥'.repeat(Math.max(0,10-hp))}</span></span>`;
const hud=()=>`<div class="board" id="hud"><div class="stat"><small>${esc(H.name.toUpperCase().slice(0,14))}</small>${hearts(H.hp)}</div><div class="stat"><small>SCRAP</small><b class="gold">${H.scrap}</b></div><div class="stat"><small>SETTLERS</small><b>${H.settlers}</b></div><div class="stat"><small>CH ${CH.n} ENEMY</small><b>${Math.min(C.enc+1,10)}/10</b></div><div class="stat"><small>BADGES</small><b>${Object.keys(H.ach).length}/${BADGES.length}</b></div></div>`;
const refreshHud=()=>{const h=$('hud');if(h)h.outerHTML=hud()};
const banner=(bg,list)=>`<div class="banner">${background(bg)}<div class="lineup">${list.map(e=>`<div>${sprite(e.sp,e.rc)}</div>`).join('')}</div></div>`;
const heroCard={sp:'hero'};
function toast(id){const b=BADGES.find(x=>x[0]===id);const t=document.createElement('div');t.className='toast';t.innerHTML=`<small>BADGE UNLOCKED</small><b>${esc(b[1])}</b>`;document.body.appendChild(t);setTimeout(()=>t.remove(),3300)}
function award(id){if(H.ach[id])return;H.ach[id]=1;save();toast(id);refreshHud()}
const wall=()=>`<details class="wall"><summary>BADGE WALL · ${Object.keys(H.ach).length}/${BADGES.length}</summary><div class="badges">${BADGES.map(([id,n,d])=>`<div class="badge ${H.ach[id]?'got':''}"><b>${esc(n)}</b>${esc(d)}</div>`).join('')}</div></details>`;
const itemTile=k=>`<i style="--c:${ITEMS[k].c}">${ITEMS[k].k}</i>`;
const LAYOUTS=[['classic','Classic'],['sticky','Sticky'],['cockpit','Cockpit'],['float','Floating']];
/* Cockpit is the chosen layout. To bring back the picker, return the saved choice here and add layPicker() to fight(). */
const layout=()=>'cockpit';
let OBS=null;
const view=html=>{if(OBS){OBS.disconnect();OBS=null}ROOT.innerHTML=`<div class="bt lay-${layout()}">${html}</div>`;window.scrollTo(0,0)};
const layPicker=()=>`<div class="laypick"><span>LAYOUT</span>${LAYOUTS.map(([k,n])=>`<button data-lay="${k}" class="${layout()===k?'on':''}">${n}</button>`).join('')}</div>`;
function setLayout(k){store.set('bt-layout',k);const bt=ROOT.querySelector('.bt');if(bt)bt.className=`bt lay-${k}`;ROOT.querySelectorAll('.laypick button').forEach(b=>b.classList.toggle('on',b.dataset.lay===k));watchArena()}
function watchArena(){if(OBS){OBS.disconnect();OBS=null}const slot=$('aslot'),ar=$('arena');if(!slot||!ar)return;ar.classList.remove('pip');
  if(layout()!=='float'||!('IntersectionObserver' in window))return;
  OBS=new IntersectionObserver(([en])=>ar.classList.toggle('pip',en.intersectionRatio<.45),{threshold:[0,.45,1]});OBS.observe(slot)}

/* ---------- entry ---------- */
function mount(root,n,opts={}){
  ROOT=root;OPTS=opts;window.BATTLE_ACTIVE=true;CH=window.CHAPTERS[n-1];
  if(!root.dataset.bt){root.dataset.bt=1;root.addEventListener('click',onClick);document.addEventListener('keydown',onKey)}
  H=load();
  if(!H){heroScreen(()=>enter(n));return}
  enter(n);
}
function enter(n){CH=window.CHAPTERS[n-1];H.ch[n]=H.ch[n]||blankCh();C=H.ch[n];save();
  if(C.phase==='end'||C.enc>=10)chapterEnd();else if(C.phase==='town')town();else if(C.phase==='event'&&C.ev)event(C.ev);else if(C.phase==='fight')fight();else intro()}
let afterHero=null;
function heroScreen(then){afterHero=then;
  view(`<section class="story">${banner('desert',[{sp:'raider'},heroCard,{sp:'king'}])}<span class="kick">THE LONG REBUILD · BATTLE MODE</span><h2>CREATE YOUR SURVIVOR</h2>
   <p>Your survivor, scrap, settlers, items, and badges carry across every chapter, on every machine in the arcade.</p>
   <div class="grid2"><div><label for="nm">Survivor name</label><input id="nm" maxlength="24" autocomplete="off" value="${esc(store.get('arcade-name')||'')}"></div></div>
   <div class="row"><button class="btn" id="mkHero">Begin</button></div><p class="err" id="err"></p>
   <p class="warn">Progress saves on this device and browser only. Use the same Chromebook (and don't clear browsing data) to keep your survivor.</p></section>`)}
function intro(){
  C.phase='intro';save();
  view(hud()+`<section class="story">${banner(CH.banner,CH.enemies.filter((_,i)=>i%2===0))}<span class="kick">CHAPTER ${CH.n} · ${esc(CH.unit.toUpperCase())}</span><h2>${esc(CH.title.toUpperCase())}</h2>${CH.intro.map(p=>`<p>${p}</p>`).join('')}
   <ol class="rules"><li><b>Every question is an attack.</b> Right answer: roll two d20, keep the higher. Wrong answer: keep the lower. Beat the enemy's armor to knock off a bar.</li>
   <li><b>Build a combo.</b> Every 2 right answers in a row add +1 to your attack (up to +3), and long combos widen your critical-hit range. A wrong answer breaks it.</li>
   <li><b>Use items.</b> Ledgers cross out a wrong answer, Field Guides give a hint, Lucky Dice reroll a miss, Scrap Shields block a hit.</li>
   <li><b>Watch each enemy's ability</b>, listed under its name. Bosses have 8 bars and change tactics at half health.</li>
   <li><b>Health never comes back on its own.</b> Hit zero and you retreat to Rustwater, losing two enemies of progress. Heal and shop there with scrap, or work market jobs to earn it.</li></ol>
   <div class="row"><button class="btn" id="go">${C.enc?`Continue: enemy ${C.enc+1}`:'Begin the chapter'}</button>${OPTS.exitLabel?`<button class="btn ghost" id="exit">${esc(OPTS.exitLabel)}</button>`:''}</div>${wall()}</section>`);
}

/* ---------- question supply ---------- */
let POOL=null,POOLKEY='';
function pool(){const k=CH.n+'|'+H.seed;if(POOLKEY!==k){const s=H.seed+CH.n*7919,r=CH.rounds(s);POOL={reg:shuffle(r.reg,mulberry(s+1)),boss:shuffle(r.boss,mulberry(s+2))};POOLKEY=k}return POOL}
function nextRound(boss){const P=pool();if(boss&&P.boss.length){const r=P.boss[C.bi%P.boss.length];C.bi++;return r}const r=P.reg[C.ri%P.reg.length];C.ri++;return r}
const stepsFor=r=>CH.steps(r,mulberry(H.seed+C.ri*31+C.bi*17+CH.n));

/* ---------- battle ---------- */
function fight(){
  C.phase='fight';save();
  const en=CH.enemies[C.enc],risky=C.mod&&C.mod.risky;
  F={mode:'fight',en,hp:en.hp,crisis:0,lock:false,taken:0,acMod:(en.ab==='armor'?2:0)+(risky?1:0),dmgMod:0,p2:false,qn:0,stolen:0,risky,rabid:false,lockNext:false};
  C.mod=null;save();
  const ab=AB[en.ab];
  view(hud()+`<div class="field"><div class="aslot" id="aslot"><div class="arena" id="arena">${background(en.bg)}<div class="plate"><b>${esc(en.name.toUpperCase())}${en.boss?' <span class="boss">BOSS</span>':''}</b><small>${esc(en.lore)}</small><div class="ab"><em>${esc(ab[0].toUpperCase())}</em>${esc(ab[1])}</div><div class="hp" id="ehp"></div></div>
    <div class="taunt" id="taunt">${esc(en.taunt)}</div><div class="combo" id="combo"></div><div class="hero" id="hero">${sprite('hero')}</div><div class="foe ${en.boss?'boss':''}" id="foe">${sprite(en.sp,en.rc)}</div>
    <svg class="slash" id="slash" viewBox="0 0 100 100"><path d="M10 80 Q50 50 90 15" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M14 90 Q55 62 92 30" fill="none" stroke="#a3ff3c" stroke-width="4" stroke-linecap="round"/></svg>
    <div class="pop" id="pop"></div><div class="ac" id="acTag"></div><div class="dice" id="dice"></div></div>
    </div><div class="ticket" id="ticket"></div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div><div class="q" id="qbox"></div></div>`);
  watchArena();
  ehp();comboUI();crisis(en.boss);
  if(risky)pop('RISKY PATH: ARMOR +1','var(--orange)');
}
const curAC=()=>F.en.ac+F.acMod;
const ehp=()=>{$('ehp').innerHTML=Array.from({length:F.en.hp},(_,i)=>`<i class="${i<F.hp?'':'gone'}"></i>`).join('');$('acTag').textContent=`ARMOR ${curAC()}`};
const bonus=()=>Math.min(3,Math.floor(H.combo/2));
const critMin=()=>H.combo>=6?18:H.combo>=3?19:20;
function comboUI(){const el=$('combo');if(!el)return;const c=H.combo;el.className='combo'+(c>=6?' blaze':c>=3?' hot':'');
  el.textContent=c?`COMBO ×${c}${bonus()?` · +${bonus()} ATK`:''}${critMin()<20?` · CRIT ${critMin()}+`:''}`:'NO COMBO'}
function pop(txt,color){const p=$('pop');if(!p)return;p.className='pop';void p.offsetWidth;p.style.color=color;p.textContent=txt;p.classList.add('go')}
function anim(id,cls){const el=$(id);if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function crisis(boss){
  F.R=nextRound(boss);F.crisis++;save();F.steps=stepsFor(F.R);F.st={i:0,marks:[],picks:[],done:false,anim:false};
  $('ticket').innerHTML=`<span class="crisis">${F.crisis>1?`THE ${esc(F.en.name.toUpperCase())} IS STILL STANDING · NEW CRISIS`:'CRISIS'}</span>`+CH.ticket(F.R);
  paint();ask();
}
function paint(anim){F.st.anim=!!anim;
  if(F.mode==='fight'&&F.en.ab==='burrow'&&F.st.marks[F.st.i]==null){$('vis').innerHTML=`<div class="buried">THE GRAPH IS BURIED IN SAND!<br>ANSWER FROM THE HEADLINE.</div>`;$('cap').textContent='The Sand Wurm\'s ability: the graph appears after you answer.';return}
  const v=CH.visual(F.R,F.st,F.steps);$('vis').innerHTML=v.html;$('cap').textContent=v.cap||''}
function ask(){const q=F.steps[F.st.i];F.used={};
  const usable=F.mode!=='shop';
  const bar=usable?`<div class="itembar">${['ledger','guide'].map(k=>`<button class="item" data-item="${k}" style="--c:${ITEMS[k].c}" ${!(H.inv[k]>0)||(k==='ledger'&&F.noLedger)?'disabled':''} title="${esc(ITEMS[k].desc)}">${itemTile(k)}${ITEMS[k].name} <b>×${H.inv[k]||0}</b></button>`).join('')}${F.mode==='fight'?`<span class="item" style="--c:${ITEMS.dice.c}" title="${esc(ITEMS.dice.desc)}">${itemTile('dice')}<b>×${H.inv.dice||0}</b></span><span class="item" style="--c:${ITEMS.shield.c}" title="${esc(ITEMS.shield.desc)}">${itemTile('shield')}<b>×${H.inv.shield||0}</b></span>`:''}</div>`:'';
  $('qbox').innerHTML=`<div class="steps">${F.steps.map((_,i)=>`<i class="${F.st.marks[i]===1?'ok':F.st.marks[i]===0?'no':i===F.st.i?'on':''}"></i>`).join('')}</div>${bar}<div id="hintBox"></div><h3 class="rise">${esc(q.t)}</h3>
   <div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join('')}</div><div id="fbx"></div>`}
function useItem(k){
  if(F.lock||!(H.inv[k]>0)||F.used[k])return;const q=F.steps[F.st.i];
  if(k==='ledger'){if(F.noLedger)return;const wrong=[...document.querySelectorAll('.opt')].filter(b=>+b.dataset.i!==q.a&&!b.disabled);if(!wrong.length)return;const b=pickOne(wrong);b.disabled=true;b.classList.add('struck')}
  if(k==='guide')$('hintBox').innerHTML=`<p class="hint"><b>Field Guide:</b> ${esc(hintFor(q.t))}</p>`;
  H.inv[k]--;F.used[k]=1;cnt('items');if(H.cnt.items>=5)award('gear');save();
  const btn=document.querySelector(`.item[data-item="${k}"]`);if(btn){btn.disabled=true;btn.querySelector('b').textContent='×'+H.inv[k]}
}
function answer(i){
  if(F.lock)return;F.lock=true;const q=F.steps[F.st.i],ok=i===q.a;
  document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const k=+b.dataset.i;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('no')});
  document.querySelectorAll('.item').forEach(b=>b.disabled=true);
  F.st.marks[F.st.i]=ok?1:0;F.st.picks[F.st.i]=i;
  if(ok){if(/can't tell/i.test(q.o[q.a])&&cnt('indet')>=3)award('indet');if(/determinant/i.test(q.t)&&cnt('det')>=10)award('det')}
  if(F.st.i===F.steps.length-1)F.st.done=true;paint(true);
  const tag=F.mode==='fight'?(ok?'CORRECT: ATTACK WITH ADVANTAGE':'NOT QUITE: ATTACK WITH DISADVANTAGE'):(ok?'CORRECT':'NOT QUITE');
  $('fbx').innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${tag}</b>${esc(q.x)}</div><div id="rl"></div>`;
  if(F.mode==='job'){if(ok){H.scrap+=ECON.jobPay;if(cnt('jobScrap',ECON.jobPay)>=20)award('worker')}save();refreshHud();const last=F.st.i===F.steps.length-1;
    $('rl').innerHTML=`<p class="rollline">${ok?`<b style="color:var(--ok)">+${ECON.jobPay} scrap</b> from the stall owner.`:'No pay for that one.'} You have ${H.scrap} scrap.</p><div class="row"><button class="btn" id="${last?'jobDone':'jobNext'}">${last?'Back to town':'Next question'}</button></div>`;return}
  if(F.mode==='school'){let got='';if(ok){const k=pickOne(Object.keys(ITEMS));H.inv[k]=(H.inv[k]||0)+1;got=ITEMS[k].name;award('scholar')}C.phase='fight';C.ev=null;save();refreshHud();
    $('rl').innerHTML=`<p class="rollline">${ok?`The old teacher's ghost nods approvingly and leaves you a gift: <b style="color:var(--ok)">${esc(got)}</b>.`:'The chalkboard fades. Nothing here for you this time.'}</p><div class="row"><button class="btn" id="go">Onward to the next enemy →</button></div>`;return}
  if(ok){H.combo++;if(H.combo>=5)award('combo5');if(H.combo>=10)award('combo10')}else H.combo=0;
  comboUI();const t=$('taunt');if(t)t.classList.add('hide');F.qn++;F.rerolled=false;
  attack(ok);
}
function attack(ok){
  const d=[d20(),d20()],keep=ok?Math.max(...d):Math.min(...d),ki=d.indexOf(keep);
  $('dice').innerHTML=`<small>${ok?'ADVANTAGE':'DISADVANTAGE'}${bonus()?` +${bonus()}`:''}</small>${d.map((_,i)=>`<div class="die roll" id="dd${i}">?</div>`).join('')}`;
  const done=()=>{
    d.forEach((v,i)=>{const el=$('dd'+i);el.classList.remove('roll');el.textContent=v;el.classList.add(i===ki?'keep':'drop')});
    if(keep===20)award('nat20');
    const hit=keep===20||(keep!==1&&keep+bonus()>=curAC());
    if(!hit&&(H.inv.dice||0)>0&&!F.rerolled){
      $('rl').innerHTML=`<p class="rollline">Rolled ${d[0]} and ${d[1]}, kept <b>${keep}</b>${bonus()?` + ${bonus()} combo = <b>${keep+bonus()}</b>`:''} vs. armor ${curAC()}: <b style="color:var(--bad)">miss</b>.</p><div class="row"><button class="btn alt" id="reroll" data-ok="${ok?1:0}">Use Lucky Dice: reroll (×${H.inv.dice})</button><button class="btn ghost" id="takeIt" data-d="${d.join(',')}" data-k="${keep}">Take the hit</button></div>`;return}
    resolve(d,keep,hit);
  };
  if(reduce)done();else{let t=0;const iv=setInterval(()=>{d.forEach((_,i)=>{const el=$('dd'+i);if(el)el.textContent=d20()});if(++t>9){clearInterval(iv);done()}},70)}
}
function reroll(ok){H.inv.dice--;cnt('items');if(H.cnt.items>=5)award('gear');F.rerolled=true;save();pop('REROLL!','var(--lime)');attack(ok)}
function resolve(d,keep,hit){
  const en=F.en,crit=hit&&keep>=critMin(),fumble=keep===1;let msg='',extra=[];
  if(hit){F.hp=Math.max(0,F.hp-1);anim('hero','atk');setTimeout(()=>{anim('foe','hurt');anim('slash','go')},150);
    if(crit){if(H.hp<10)H.hp++;anim('arena','shake');pop('CRITICAL! +1 ♥','var(--gold)')}else pop('HIT! −1','var(--ok)');
    if(en.ab==='armor'&&!F.armorOff){F.armorOff=true;F.acMod-=3;extra.push('Its armor plating cracks off!')}
    if((en.ab==='guards'||en.ab==='corner')&&!F.p2&&F.hp<=en.hp/2&&F.hp>0){F.p2=true;F.acMod+=1;F.dmgMod+=1;if(en.ab==='corner')F.noLedger=true;extra.push(en.ab==='corner'?'PHASE TWO! It corners the market: armor +1, hits harder, and your Ledgers stop working.':'PHASE TWO! Reinforcements arrive: armor +1 and it hits harder.');setTimeout(()=>pop('PHASE TWO!','var(--bad)'),700)}
    msg=`<b style="color:var(--ok)">hit</b>${crit?', a critical that restores 1 health':''}`}
  else{let dmg=en.dmg+F.dmgMod+(fumble?1:0);
    if(en.ab==='rabid'&&!F.rabid){dmg++;F.rabid=true;extra.push('Rabid bite: +1 damage!')}
    if(F.lockNext){dmg++;F.lockNext=false;extra.push('Locked on: +1 damage!')}
    if(H.inv.shield>0){H.inv.shield--;cnt('items');if(H.cnt.items>=5)award('gear');extra.push('Your Scrap Shield blocks the hit!');dmg=0;pop('BLOCKED!','var(--orange)')}
    if(dmg>0){H.hp-=dmg;F.taken+=dmg;anim('foe','lunge');anim('hero','ouch');anim('arena','flash');pop(`MISS! −${dmg} ♥`,'var(--bad)');
      if(en.ab==='swoop'&&H.combo){H.combo=0;extra.push('Swoop: your combo breaks!')}
      if(en.ab==='lockon')F.lockNext=true;
      if(en.ab==='thief'){const have=Object.keys(ITEMS).filter(k=>H.inv[k]>0);if(have.length){const k=pickOne(have);H.inv[k]--;extra.push(`It steals your ${ITEMS[k].name}!`)}else if(H.scrap>0){H.scrap--;extra.push('It steals 1 scrap!')}}}
    if(en.ab==='toll'&&H.scrap>0){H.scrap--;extra.push('Toll: −1 scrap.')}
    if(en.ab==='hoard'){const s=Math.min(2,H.scrap);H.scrap-=s;F.stolen+=s;if(s)extra.push(`Hoard: it grabs ${s} scrap.`)}
    if(en.ab==='surge'&&F.acMod<3+(F.risky?1:0)){F.acMod++;extra.push('Price surge: its armor goes up by 1.')}
    msg=`<b style="color:var(--bad)">miss</b>${dmg?`, and the ${esc(en.name)} hits you for ${dmg}`:''}`}
  if(en.ab==='regen'&&F.qn%3===0&&F.hp>0&&F.hp<en.hp&&H.combo<3){F.hp++;extra.push('It regenerates 1 bar! (A 3× combo stops this.)')}
  comboUI();ehp();
  let collapsed=false;if(H.hp<=0){collapsed=true;H.hp=0;C.enc=Math.max(0,C.enc-2);C.phase='town';C.knocked=true;H.combo=0}
  save();refreshHud();
  const dead=F.hp<=0&&!collapsed;
  const result=`Rolled ${d[0]} and ${d[1]}, kept <b>${keep}</b>${bonus()?` + ${bonus()} combo = <b>${keep+bonus()}</b>`:''} vs. armor ${curAC()}${keep===20?' (natural 20 always hits)':keep===1?' (natural 1 always misses)':''}: ${msg}. ${extra.map(esc).join(' ')}${collapsed?` <b style="color:var(--bad)">You're out of health!</b> You retreat to Rustwater, and the wasteland reclaims some ground: you'll restart from enemy ${C.enc+1}.`:''}`;
  const next=collapsed?['toTown','RETREAT TO TOWN']:dead?['victory','CLAIM VICTORY']:['nextQ','CONTINUE'];
  const q=F.steps[F.st.i],pick=F.st.picks[F.st.i],won=F;
  setTimeout(()=>{if(F===won)answerPopup(q,pick,next,result)},reduce?0:750);
}
/* Answer popup (fight mode): verdict, the question, the student's pick, then the correct answer as the only way to continue.
   onClick removes the popup before running the button's action, so no path can leave it open or be clicked twice. */
const POPUP_CSS=`.anspop-wrap{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:12px;background:#05031acc;backdrop-filter:blur(2px);animation:apfade .2s both}
@keyframes apfade{from{opacity:0}to{opacity:1}}
.anspop{width:min(540px,100%);max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow-y:auto;overflow-x:hidden;background:var(--panel);border:3px solid var(--line);border-radius:18px;padding:18px clamp(14px,4vw,24px) 16px;box-shadow:0 18px 50px #000;animation:rise .3s both}
.anspop.ok{border-color:var(--ok);box-shadow:0 0 30px #2ee59d55,0 18px 50px #000}
.anspop.no{border-color:var(--bad);box-shadow:0 0 30px #ff4d6d55,0 18px 50px #000}
.anspop p{margin:0}
.ap-v{font-family:var(--px);font-size:16px;line-height:1.5}
.anspop.ok .ap-v{color:var(--ok)}.anspop.no .ap-v{color:var(--bad)}
.ap-q{margin-top:10px!important;font-weight:700;font-size:17px}
.ap-card{margin-top:8px!important;padding:10px 12px;border-radius:10px;background:#f6f1df;color:#1d1640;font-weight:600;font-size:16px}
.ap-pick{margin-top:10px!important;color:var(--soft);font-size:15px}.ap-pick s{color:var(--bad);text-decoration-thickness:2px}
.ap-lbl{margin-top:14px!important;font-family:var(--px);font-size:9px;line-height:1.6;color:var(--gold)}
.ap-ans{margin-top:14px!important;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:#0f3d2c;border:2px solid #2ee59d88;color:#fff;font-weight:800;font-size:17px;line-height:1.3}
.ap-ans>span:first-child{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--ok);color:#06231a;font-size:16px}
.ap-ans small{display:block;font-family:var(--px);font-size:8px;font-weight:400;color:#9be8c6;margin-bottom:4px}
.ap-btn{margin-top:8px;width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:12px 14px;min-height:52px;border-radius:12px;background:var(--bg2);border:3px solid var(--gold);color:var(--ink);font-weight:500;font-size:16px;line-height:1.5;animation:appulse 1.6s ease-in-out infinite}
.ap-btn em{flex:none;margin-left:auto;font-style:normal;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--gold);color:#1a1033;font-size:13px}
.ap-btn:hover,.ap-btn:focus-visible{background:#2a2160}
@keyframes appulse{0%,100%{box-shadow:0 0 6px #ffd23f55}50%{box-shadow:0 0 22px #ffd23fcc}}
.ap-res{margin-top:12px!important;padding-top:10px;border-top:1px dashed var(--line);font-size:13px;color:var(--soft);line-height:1.5}
@media (prefers-reduced-motion:reduce){.ap-btn{animation:none;box-shadow:0 0 14px #ffd23f99}}`;
function popupStyles(){if(document.getElementById('anspop-css'))return;const s=document.createElement('style');s.id='anspop-css';s.textContent=POPUP_CSS;document.head.appendChild(s)}
function answerPopup(q,pick,[id,what],result){
  popupStyles();
  const old=$('ansPop');if(old)old.remove();
  const ok=pick===q.a,host=ROOT.querySelector('.bt')||ROOT;
  const el=document.createElement('div');el.className='anspop-wrap';el.id='ansPop';
  el.innerHTML=`<div class="anspop ${ok?'ok':'no'}" role="dialog" aria-modal="true" aria-labelledby="apV">
    <p class="ap-v" id="apV">${ok?'Correct!':'Not quite'}</p>
    <p class="ap-q">${esc(q.t)}</p>${q.review&&q.review!==q.t?`<p class="ap-card">${esc(q.review)}</p>`:''}
    ${ok?'':`<p class="ap-pick">You picked: <s>${esc(q.o[pick])}</s></p>`}
    <p class="ap-ans"><span aria-hidden="true">✓</span><span><small>CORRECT ANSWER</small>${esc(q.o[q.a])}</span></p>
    <p class="ap-lbl">WHY · CLICK THE EXPLANATION TO ${what}</p>
    <button class="ap-btn" id="${id}">${esc(q.x)}<em aria-hidden="true">▶</em></button>
    <p class="ap-res">${result}</p></div>`;
  host.appendChild(el);const btn=el.querySelector('.ap-btn');if(btn)btn.focus({preventScroll:true});
}
function nextQ(){F.lock=false;$('dice').innerHTML='';if(F.st.i<F.steps.length-1){F.st.i++;paint(false);ask()}else crisis(false)}
function victory(){
  const en=F.en,boss=en.boss,mult=F.risky?2:1;
  const firstTime=C.enc>=(C.best||0);
  const loot={scrap:(boss?ECON.bossLoot:ri(...ECON.enemyLoot))*mult+F.stolen*2,settlers:firstTime?(boss?Math.max(4,14-2*F.taken):Math.max(1,6-F.taken))+(F.risky?2:0):0};
  const drop=boss||Math.random()<ECON.dropChance?pickOne(Object.keys(ITEMS)):null;
  H.scrap+=loot.scrap;H.settlers+=loot.settlers;if(drop)H.inv[drop]=(H.inv[drop]||0)+1;C.enc++;C.best=Math.max(C.best||0,C.enc);
  award('first');if(!F.taken)award('flawless');if(H.hp<=2)award('comeback');if(boss){if(cnt('bosses')>=1)award('boss1');if(H.cnt.bosses>=5)award('boss5')}
  const last=C.enc>=10;if(last){C.done=true;award('chapter');if(window.CHAPTERS.every(c=>H.ch[c.n]&&H.ch[c.n].done))award('allch')}
  save();anim('foe','dead');$('dice').innerHTML='';refreshHud();
  $('qbox').innerHTML=`<div class="win"><b>${esc(en.name.toUpperCase())} DEFEATED!</b>${esc(en.fall)}
    <div class="loot"><span>+${loot.scrap} scrap${F.stolen?' (stolen scrap returned, doubled)':''}${F.risky?' (risky path: doubled)':''}</span><span>${firstTime?`+${loot.settlers} settlers${F.taken?` (fewer: you took ${F.taken} damage)`:' (flawless!)'}`:'No new settlers: you already freed this ground once'}</span>${drop?`<span>Found: ${ITEMS[drop].name}</span>`:''}</div>
    <p class="rollline">Health doesn't come back on its own out here. You have ${H.hp}/10.</p></div>
    <div class="row"><button class="btn" id="afterWin">${last?'Finish the chapter':'Onward →'}</button></div>`;
  $('afterWin').focus({preventScroll:true});
}
function afterWin(){if(C.enc>=10){chapterEnd();return}if(Math.random()<ECON.eventChance)event();else fight()}

/* ---------- random events ---------- */
function event(ev){
  if(!ev){const types=['merchant','crate','fork','school'];if(H.scrap>=3)types.push('refugees');const type=pickOne(types);ev={type};if(type==='merchant'){ev.item=pickOne(Object.keys(ITEMS));ev.price=Math.max(1,ITEMS[ev.item].price-2)}}
  C.phase='event';C.ev=ev;save();
  const E={
   merchant:['A WANDERING MERCHANT',`A merchant with a squeaky cart waves you down. "Psst. Got a ${ITEMS[ev.item]?.name}. For you? Only ${ev.price} scrap." That's below the town price.`,`<button class="btn" id="evBuy" ${H.scrap<ev.price?'disabled':''}>Buy for ${ev.price} scrap</button><button class="btn ghost" id="evSkip">No thanks</button>`],
   crate:['A MYSTERY CRATE','Half-buried in the dust is a sealed supply crate. It might hold treasure. It might be a trap.','<button class="btn" id="evCrate">Pry it open (roll a d20)</button><button class="btn ghost" id="evSkip">Leave it</button>'],
   fork:['A FORK IN THE ROAD','The road splits. The safe path is long and quiet. The risky path cuts through raider country: the next enemy will be tougher (armor +1), but its loot is doubled.','<button class="btn" id="evRisky">Take the risky path</button><button class="btn ghost" id="evSafe">Take the safe path</button>'],
   refugees:['A FAMILY ON THE ROAD','A tired family asks for help reaching Rustwater. Sharing 3 scrap would get them there, and they\'d stay.','<button class="btn" id="evShare">Share 3 scrap (+4 settlers)</button><button class="btn ghost" id="evSkip">You can\'t spare it</button>'],
   school:['AN ABANDONED SCHOOLHOUSE','Chalk still covers the board in an old schoolhouse. A question is written there. Answer it right and you might find something useful.','<button class="btn" id="evSchool">Answer the question</button><button class="btn ghost" id="evSkip">Keep moving</button>']}[ev.type];
  view(hud()+`<section class="story">${banner(CH.banner,[heroCard])}<span class="kick">ON THE ROAD · CHAPTER ${CH.n}</span><h2>${E[0]}</h2><p>${E[1]}</p><div class="row">${E[2]}</div><p id="evOut" class="rollline"></p></section>`);
}
function evDone(txt){C.phase='fight';C.ev=null;save();refreshHud();document.querySelectorAll('.story .row .btn').forEach(b=>b.disabled=true);
  $('evOut').innerHTML=(txt?esc(txt)+' ':'')+'<span class="row" style="display:flex"><button class="btn" id="go">Onward to the next enemy →</button></span>'}
function crate(){award('lucky');const r=d20();let t;
  if(r<=5){H.hp=Math.max(1,H.hp-1);t=`You rolled ${r}. A spring-loaded trap! −1 health.`}
  else if(r<=13){H.scrap+=3;t=`You rolled ${r}. A few useful bits: +3 scrap.`}
  else{const k=pickOne(Object.keys(ITEMS));H.inv[k]=(H.inv[k]||0)+1;t=`You rolled ${r}. Inside: a ${ITEMS[k].name}!`;if(r===20){H.scrap+=5;t+=' And 5 scrap underneath it!'}}
  evDone(t)}
function school(){
  F={mode:'school',lock:false};const R=nextRound(false);save();F.R=R;F.steps=stepsFor(R).slice(0,1);F.st={i:0,marks:[],picks:[],done:false,anim:false};
  view(hud()+`<div class="play"><div><div class="ticket"><span class="crisis">THE SCHOOLHOUSE CHALKBOARD</span>${CH.ticket(R)}</div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div></div><div class="q" id="qbox"></div></div>`);
  paint();ask();
}

/* ---------- town ---------- */
function town(){
  C.phase='town';save();const hc=ECON.healCost,full=10-H.hp,cost=full*hc;
  view(hud()+`<section class="story">${banner('market',[heroCard])}<span class="kick">RUSTWATER · SAFE IN TOWN</span><h2>PATCH UP AND GEAR UP</h2>
   <p>The healer charges <b>${hc} scrap per heart</b>. The stall owners pay <b>${ECON.jobPay} scrap for every question you answer right</b> about their markets. Scrap is scarce, so choose: heal now, or buy gear for later?</p>
   ${H.hp===0&&H.scrap<hc?'<p class="meta">You can\'t afford the healer yet. Work a market job to earn scrap.</p>':''}
   <div class="stats"><div><small>HEALTH</small><span>${H.hp}/10</span></div><div><small>SCRAP</small><span>${H.scrap}</span></div><div><small>NEXT ENEMY</small><span>${C.enc+1}/10</span></div></div>
   <div class="row"><button class="btn alt" id="job">Work a market job (+${ECON.jobPay} scrap per right answer)</button></div>
   <div class="row"><button class="btn ghost" id="buy1" ${H.hp>=10||H.scrap<hc?'disabled':''}>+1 health (${hc} scrap)</button><button class="btn ghost" id="buyAll" ${H.hp>=10||H.scrap<cost?'disabled':''}>Full heal (${cost} scrap)</button></div>
   <h3 style="margin-top:22px;font-family:var(--px);font-size:12px;color:var(--gold)">GENERAL STORE</h3>
   <div class="shop">${Object.entries(ITEMS).map(([k,it])=>`<div><span class="nm" style="--c:${it.c}">${itemTile(k)}${esc(it.name)} <span class="meta">(have ${H.inv[k]||0})</span></span><p>${esc(it.desc)}</p><button class="btn ghost" data-buy="${k}" ${H.scrap<it.price?'disabled':''}>Buy for ${it.price} scrap</button></div>`).join('')}</div>
   <div class="row"><button class="btn" id="leaveTown" ${H.hp<1?'disabled':''}>Head back out →</button>${OPTS.exitLabel?`<button class="btn ghost" id="exit">${esc(OPTS.exitLabel)}</button>`:''}</div>
   <p class="warn">Next up: ${esc(CH.enemies[C.enc].name)}${CH.enemies[C.enc].boss?' (boss)':''}.</p>${wall()}</section>`);
}
function buyHeal(n){n=Math.min(n,10-H.hp,Math.floor(H.scrap/ECON.healCost));if(n<1)return;H.hp+=n;H.scrap-=n*ECON.healCost;save();town()}
function buyItem(k){const it=ITEMS[k];if(H.scrap<it.price)return;H.scrap-=it.price;H.inv[k]=(H.inv[k]||0)+1;save();town()}
function job(){
  F={mode:'job',lock:false};const R=nextRound(false);save();F.R=R;F.steps=stepsFor(R);F.st={i:0,marks:[],picks:[],done:false,anim:false};
  view(hud()+`<div class="play"><div><div class="ticket"><span class="crisis">MARKET JOB · ${ECON.jobPay} SCRAP PER RIGHT ANSWER · NO FIGHTING</span>${CH.ticket(R)}</div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div></div><div class="q" id="qbox"></div></div>`);
  paint();ask();
}

/* ---------- chapter end ---------- */
function chapterEnd(){
  C.phase='end';C.done=true;save();
  const tier=H.settlers<30?'a scrappy camp':H.settlers<55?'a busy outpost':H.settlers<90?'a thriving town':'a bustling city';
  const nextCh=window.CHAPTERS.find(c=>!(H.ch[c.n]&&H.ch[c.n].done));
  view(hud()+`<section class="story">${banner(CH.banner,CH.enemies.filter(e=>e.boss))}<span class="kick">CHAPTER ${CH.n} COMPLETE · ALL 10 ENEMIES DEFEATED</span><h2>${esc(CH.title.toUpperCase())}: CLEARED</h2>
   <p>${esc(CH.outro)} <b>${H.settlers} settlers</b> now call Rustwater home, and it has grown into ${tier}.</p>
   <div class="stats"><div><small>SETTLERS</small><span>${H.settlers}</span></div><div><small>SCRAP</small><span>${H.scrap}</span></div><div><small>HEALTH</small><span>${H.hp}/10</span></div><div><small>BADGES</small><span>${Object.keys(H.ach).length}/${BADGES.length}</span></div></div>
   <p>${esc(CH.next)}</p>
   <div class="row"><button class="btn ghost" id="replay">Replay this chapter</button>${OPTS.exitLabel?`<button class="btn" id="exit">${esc(OPTS.exitLabel)}</button>`:''}</div>
   ${nextCh?`<p class="warn">Next uncleared: Chapter ${nextCh.n}, ${esc(nextCh.title)} (${esc(nextCh.unit)}).</p>`:'<p class="warn">You\'ve cleared every chapter of the Long Rebuild.</p>'}${wall()}</section>`);
}
function replay(){C.enc=0;C.phase='intro';save();intro()}

/* ---------- input ---------- */
function onClick(e){const t=e.target.closest('button');if(!t)return;const id=t.id;
  const ap=t.closest('#ansPop');if(ap){if(ap.dataset.used)return;ap.dataset.used=1;ap.remove();window.__apGuard=Date.now()+400}
  if(t.classList.contains('opt')&&Date.now()<(window.__apGuard||0))return; /* a double-click on the popup must not answer the next question */
  if(t.classList.contains('opt'))return answer(+t.dataset.i);
  if(t.dataset.item)return useItem(t.dataset.item);
  if(t.dataset.buy)return buyItem(t.dataset.buy);
  if(t.dataset.lay)return setLayout(t.dataset.lay);
  const A={mkHero(){const nm=($('nm').value||'').trim();if(!nm){$('err').textContent='Give your survivor a name first.';return}store.set('arcade-name',nm);H=newHero(nm);save();afterHero&&afterHero()},
   go:fight,nextQ,victory,afterWin,toTown:town,jobDone:town,job,
   jobNext(){F.lock=false;F.st.i++;paint(false);ask()},buy1:()=>buyHeal(1),buyAll:()=>buyHeal(10-H.hp),
   leaveTown(){if(C.knocked){C.knocked=false;award('back')}fight()},
   reroll(){reroll(t.dataset.ok==='1')},takeIt(){resolve(t.dataset.d.split(',').map(Number),+t.dataset.k,false)},
   evBuy(){const ev=C.ev;if(H.scrap<ev.price)return;H.scrap-=ev.price;H.inv[ev.item]=(H.inv[ev.item]||0)+1;evDone(`You buy the ${ITEMS[ev.item].name}.`)},
   evSkip(){evDone('')},evCrate:crate,evRisky(){C.mod={risky:1};evDone('You take the risky path. Stay sharp.')},evSafe(){evDone('You take the long way around.')},
   evShare(){if(H.scrap<3)return;H.scrap-=3;H.settlers+=4;award('kind');evDone('The family thanks you and heads for Rustwater. +4 settlers.')},evSchool:school,
   replay,exit(){window.BATTLE_ACTIVE=false;OPTS.onExit&&OPTS.onExit()}};
  if(A[id])A[id]();
}
function onKey(e){if(!window.BATTLE_ACTIVE||Date.now()<(window.__apGuard||0))return;const n=+e.key;if(n>=1&&n<=9){const b=document.querySelector(`.bt .opt[data-i="${n-1}"]`);if(b&&!b.disabled)answer(n-1)}}

window.Battle={mount,load,BADGES,chapters:()=>window.CHAPTERS};
})();
