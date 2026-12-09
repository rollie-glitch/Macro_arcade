/* Duel Arena: student-vs-student duels played at the same time. Shared by the Macro and Civics arcades.
   A page sets window.DUEL={game:'M'|'C', title, salt} and loads the arcade engine, art.js, and every unit module.
   Flow: one player creates a ROOM code, the other enters it, both answer the SAME 10 questions at once,
   then they swap FINISH codes and each screen plays the battle. Both players get the same dice each turn,
   so only answers decide the duel. A late player can also fight an opponent's finish code live, turn by turn.
   Combat follows the Battle Mode enemy rules: right = advantage, wrong = disadvantage, armor 10, combos, crits. */
(function(){
const {esc,mulberry,store}=Arcade;
const {sprite,background}=QuestArt;
const CFG=window.DUEL,G=CFG.game;
const TURNS=10,HP=6,AC=10;
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
const RIVAL={h:'#7a1e4a',r:'#ff4fd8',c:'#4a3d7a',g:'#35e0ff'};
const DUMMY={m:'#c9a46a',d:'#8a6a3a',o:'#5a3a1a',e:'#3a2a1a'};
const units=()=>Object.keys(window.UNITS).map(Number).sort((a,b)=>a-b);

/* ---------- codes ---------- */
const B36=n=>n.toString(36).toUpperCase();
const hash=s=>{let h=5381;for(const ch of s)h=((h<<5)+h+ch.charCodeAt(0))>>>0;return h};
const chk=s=>B36(hash(s+'|'+CFG.salt)).slice(-3).padStart(3,'0');
const cleanName=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10)||'PLAYER';
const bitsTo=b=>B36(b.reduce((n,v,i)=>n|(v?1<<i:0),0)).padStart(2,'0');
const bitsFrom=s=>{const n=parseInt(s,36);return Array.from({length:TURNS},(_,i)=>!!(n>>i&1))};
const seal=body=>`${body}-${chk(body)}`;
const roomCode=(u,seed,host)=>seal(`${G}${B36(u)}-${B36(seed).padStart(5,'0')}-${cleanName(host)}`);
const finishCode=(u,seed,bits,name)=>seal(`${G}${B36(u)}-${B36(seed).padStart(5,'0')}-${bitsTo(bits)}-${cleanName(name)}`);
function parseCode(raw){
  const s=String(raw||'').toUpperCase().replace(/\s+/g,'').replace(/[–—]/g,'-');const p=s.split('-');
  if(p.length===7)return{err:'That\'s an older result code from before duels became live. Start a new duel together.'};
  if(p.length!==4&&p.length!==5)return{err:'That code doesn\'t look right. A room code has 4 parts and a finish code has 5, separated by dashes.'};
  if(p[0][0]!==G&&/^[MC]$/.test(p[0][0]))return{err:`That code is for the ${p[0][0]==='M'?'Macro':'Civics'} Arcade, not this one.`};
  const body=p.slice(0,-1).join('-');if(chk(body)!==p[p.length-1])return{err:'That code doesn\'t check out. Look for a typo (0 vs O, 1 vs I) and try again.'};
  const u=parseInt(p[0].slice(1),36);if(!window.UNITS[u])return{err:'That code is for a unit this arcade doesn\'t have.'};
  const seed=parseInt(p[1],36);
  return p.length===4?{kind:'room',u,seed,host:p[2],code:s}:{kind:'finish',u,seed,bits:bitsFrom(p[2]),name:p[3],code:s};
}
const roleOf=(me,them)=>me<them?'A':'B';
/* ---------- questions (identical for both players) ---------- */
function questions(u,seed){
  const U=window.UNITS[u],rounds=U.build(mulberry(seed)),out=[];
  rounds.forEach((r,ri)=>{if(out.length>=TURNS)return;const steps=U.steps(r,mulberry(seed+ri*31+7));steps.forEach((q,si)=>{if(out.length<TURNS)out.push({r,steps,si,ri})})});
  return out;
}

/* ---------- combat (deterministic) ---------- */
const dice=(seed,who,t)=>{const r=mulberry(seed*7+t*13+5);return[1+Math.floor(r()*20),1+Math.floor(r()*20)]}; /* same dice for both players */
const bonusOf=c=>Math.min(3,Math.floor(c/2)),critOf=c=>c>=6?18:c>=3?19:20;
function strike(seed,who,t,ok,combo){
  const d=dice(seed,who,t),keep=ok?Math.max(...d):Math.min(...d),bonus=bonusOf(combo);
  const hit=keep===20||(keep!==1&&keep+bonus>=AC),crit=hit&&keep>=critOf(combo);
  return{d,keep,bonus,hit,crit,ok};
}
/* plays out turns; b may be null (challenger vs. training dummy) */
function simulate(seed,ba,bb,upTo=TURNS){
  let hpA=HP,hpB=HP,cA=0,cB=0;const turns=[];
  for(let t=0;t<upTo;t++){
    cA=ba[t]?cA+1:0;const a=strike(seed,'A',t,ba[t],cA);
    let b=null;if(bb){cB=bb[t]?cB+1:0;b=strike(seed,'B',t,bb[t],cB)}
    if(bb){if(a.hit)hpB--;if(b.hit)hpA--;if(a.crit)hpA=Math.min(HP,hpA+1);if(b.crit)hpB=Math.min(HP,hpB+1)}
    turns.push({t,a,b,hpA,hpB,cA,cB});
    if(bb&&(hpA<=0||hpB<=0))break;
  }
  return turns;
}
function verdict(turns,ba,bb){
  const last=turns[turns.length-1],hA=Math.max(0,last.hpA),hB=Math.max(0,last.hpB);
  const sA=ba.slice(0,turns.length).filter(Boolean).length,sB=bb.slice(0,turns.length).filter(Boolean).length;
  const ko=last.hpA<=0||last.hpB<=0,dbl=last.hpA<=0&&last.hpB<=0;
  if(hA!==hB)return{w:hA>hB?'A':'B',why:ko?'by knockout':'on health remaining'};
  if(sA!==sB)return{w:sA>sB?'A':'B',why:dbl?'on correct answers after a double knockout':'on correct answers, since health was tied'};
  return{w:null,why:'as a draw: same health and the same number of correct answers'};
}

/* ---------- record ---------- */
const RKEY='duel-record-'+G;
const rec=()=>{try{return JSON.parse(store.get(RKEY)||'null')||{w:0,l:0,t:0,hist:[],seen:{}}}catch(e){return{w:0,l:0,t:0,hist:[],seen:{}}}};
function record(code,res,opp,u){const R=rec();if(R.seen[code])return false;R.seen[code]=1;R[res]++;R.hist.unshift({opp,u,res,d:new Date().toLocaleDateString()});R.hist=R.hist.slice(0,12);store.set(RKEY,JSON.stringify(R));return true}
const RUNS='duel-runs-'+G;
const runs=()=>{try{return JSON.parse(store.get(RUNS)||'{}')}catch(e){return{}}};
function saveRun(seed,run){const R=runs();R[seed]=run;const keys=Object.keys(R);if(keys.length>25)delete R[keys[0]];store.set(RUNS,JSON.stringify(R))}
const myName=()=>{try{const h=JSON.parse(store.get('long-rebuild-v3')||'null');if(h&&h.name)return h.name}catch(e){}return store.get('arcade-name')||''};

/* ---------- styles ---------- */
const CSS=`.duel .arena{height:clamp(240px,28vw,290px)}
.duel .plate{width:min(250px,38%)}.duel .plate.r{left:auto;right:12px;text-align:right}.duel .plate.r .hp{flex-direction:row-reverse}
.duel .hero.me{left:24%}.duel .hero.them{left:72%}
.duel .hero.them.atk svg{animation:atkL .45s}@keyframes atkL{45%{transform:translateX(-150%) translateY(-12px)}}
.duel .hero.me.ouch svg,.duel .hero.them.ouch svg{animation:ouch .5s}
.duel .dice{left:50%;right:auto;transform:translateX(-50%)}
.duel .pop.l{left:28%}.duel .pop.r{left:70%}
.duel .vs{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font-family:var(--px);font-size:22px;color:#fff;text-shadow:0 0 12px #ff4fd8,0 3px 0 #000;opacity:.85}
.duel .turnno{position:absolute;left:50%;top:12px;transform:translateX(-50%);font-family:var(--px);font-size:10px;padding:6px 10px;border-radius:8px;background:#05031acc;border:2px solid var(--line);white-space:nowrap}
.duelcode{display:inline-block;font-family:var(--px);font-size:clamp(15px,4vw,24px);letter-spacing:.06em;color:var(--gold);background:#05031a;border:3px dashed var(--gold);border-radius:14px;padding:14px 18px;margin:8px 0;word-break:break-all;line-height:1.5}
.duel textarea,.duel .codein{width:100%;font-family:var(--px);font-size:14px;letter-spacing:.05em;text-transform:uppercase;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--bg2);color:var(--ink)}
.unitgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:10px;margin-top:12px}
.unitgrid button{text-align:left;padding:12px;border-radius:12px;background:#05031a;border:2px solid var(--line);color:var(--ink);min-height:60px}
.unitgrid button:hover,.unitgrid button:focus-visible{border-color:var(--c)}
.unitgrid b{display:block;font-family:var(--px);font-size:9px;color:var(--c);margin-bottom:6px;line-height:1.5}
.dlog{width:100%;border-collapse:collapse;font-size:14px;margin-top:12px}.dlog th,.dlog td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:center}.dlog th{font-family:var(--px);font-size:8px;color:var(--soft)}
.dlog .y{color:var(--ok)}.dlog .n{color:var(--bad)}
.review{margin-top:14px;display:grid;gap:8px}.review div{background:#05031a;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px}
.review b{display:block;margin-bottom:4px}.review .a{color:var(--ok);font-weight:700}
.banner2{font-family:var(--px);font-size:clamp(18px,4vw,30px);line-height:1.4;text-align:center;margin:6px 0 4px}
.recline{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.recline span{font-family:var(--px);font-size:11px;padding:6px 10px;border-radius:8px;background:#05031a;border:1px solid var(--line)}
@media(max-width:600px){.duel .hero.me{left:22%}.duel .hero.them{left:76%}.duel .vs{font-size:16px}.duel .plate{width:36%;padding:6px 8px}.duel .plate.r{right:8px}.duel .plate b{font-size:8px}.duel .plate small{display:none}.duel .turnno{top:auto;bottom:62px;font-size:8px;padding:4px 7px}.duelcode{font-size:13px}}`;
if(!document.getElementById('duel-css')){const s=document.createElement('style');s.id='duel-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- screens ---------- */
let ROOT,D=null;
const view=h=>{ROOT.innerHTML=`<div class="bt duel lay-cockpit">${h}</div>`;window.scrollTo(0,0)};
const nameNow=()=>{const el=$('dn');return el?el.value.trim():(D&&D.me)||''};
function hub(){
  const R=rec();D=null;
  view(`<section class="story"><div class="banner">${background('arena')}<div class="lineup"><div>${sprite('hero')}</div><div style="width:40px"></div><div>${sprite('hero',RIVAL)}</div></div></div>
   <span class="kick">${esc(CFG.title.toUpperCase())} · DUEL ARENA</span><h2>DUEL A CLASSMATE</h2>
   <p>You and a classmate answer the <b>same 10 questions at the same time</b>, then watch your answers battle it out. Every attack follows the Battle Mode rules, and you both get the <b>same dice</b>, so only your answers decide who wins.</p>
   <ol class="rules"><li><b>One of you creates a duel</b> and gets a <b>room code</b> right away.</li><li><b>The other enters the room code.</b> Now you both answer the same 10 questions at once.</li><li><b>When you finish, you each get a finish code.</b> Swap them to watch the battle and see who won.</li></ol>
   <div class="recline"><span>WINS ${R.w}</span><span>LOSSES ${R.l}</span><span>TIES ${R.t}</span></div>
   <div class="grid2" style="margin-top:16px"><div><label for="dn">Your duel name</label><input id="dn" maxlength="10" autocomplete="off" value="${esc(cleanName(myName())==='PLAYER'?'':cleanName(myName()))}"></div></div>
   <div class="row"><button class="btn" id="dNew">Create a duel</button></div>
   <h3 style="margin-top:24px;font-family:var(--px);font-size:12px;color:var(--gold)">GOT A CODE?</h3>
   <p class="meta" style="margin:6px 0 8px">Enter a <b>room code</b> to join a duel, or your opponent's <b>finish code</b> to see the battle.</p>
   <input class="codein" id="dCode" autocomplete="off" spellcheck="false" placeholder="${G}3-4F9KQ-JESSE-X7K">
   <div class="row"><button class="btn alt" id="dEnter">Enter code</button></div><p class="err" id="dErr"></p>
   ${R.hist.length?`<details class="wall" open><summary>RECENT DUELS</summary><table class="dlog"><tr><th>OPPONENT</th><th>UNIT</th><th>RESULT</th><th>DATE</th></tr>${R.hist.map(h=>`<tr><td>${esc(h.opp)}</td><td>${h.u}</td><td class="${h.res==='w'?'y':h.res==='l'?'n':''}">${h.res==='w'?'Win':h.res==='l'?'Loss':'Tie'}</td><td>${esc(h.d)}</td></tr>`).join('')}</table></details>`:''}
   <p class="warn">Duels are for bragging rights only: they don't touch your quest health, scrap, or items. Your record saves on this device.</p></section>`);
}
function needName(){const nm=nameNow();if(!nm){$('dErr').textContent='Type your duel name first.';return null}store.set('arcade-name',nm);return cleanName(nm)}
function pickUnit(){
  const me=needName();if(!me)return;D={me};
  view(`<section class="story"><span class="kick">NEW DUEL · ${esc(me)}</span><h2>PICK A UNIT</h2><p>You and your opponent will both answer the same 10 questions from this unit.</p>
   <div class="unitgrid">${units().map(n=>{const U=window.UNITS[n];return`<button data-unit="${n}" style="--c:${U.neon||'#a3ff3c'}"><b>UNIT ${n}</b>${esc(U.title)}</button>`}).join('')}</div>
   <div class="row"><button class="btn ghost" id="dHub">Back</button></div></section>`);
}
function roomScreen(u,seed){
  D={me:D.me,u,seed};const code=roomCode(u,seed,D.me);
  view(`<section class="story"><span class="kick">NEW DUEL · UNIT ${u} · ${esc(window.UNITS[u].title.toUpperCase())}</span><h2>YOUR ROOM CODE</h2>
   <p>Give this code to your opponent <b>now</b>. As soon as they enter it in their Duel Arena, you both answer the same 10 questions at the same time.</p>
   <div class="duelcode">${code}</div>
   <div class="row"><button class="btn ghost" data-code="${code}">Copy room code</button></div><p class="meta" id="copied"></p>
   <div class="row"><button class="btn" id="dGo">Start answering ▶</button><button class="btn ghost" id="dHub">Cancel</button></div></section>`);
}
/* the duel screen. solo = answering at the same time as the opponent; ghost = fighting a finish code live */
function startPlay(u,seed,opp,ghost){
  D={me:D.me,u,seed,opp:opp||null,ghost:ghost||null,mode:ghost?'ghost':'solo',Q:questions(u,seed),t:0,ans:[],lock:false,hits:0};
  const U=window.UNITS[u],oppName=opp||'Your opponent';
  view(`<div class="board"><div class="stat"><small>DUEL · UNIT ${u}</small><b>${esc(U.title)}</b></div><div class="stat"><small>OPPONENT</small><b>${esc(oppName)}</b></div></div>
   <div class="field"><div class="aslot"><div class="arena" id="arena">${background('arena')}
     <div class="plate"><b>${esc(D.me)} (YOU)</b><div class="hp" id="hpMe"></div></div>
     <div class="plate r"><b>${esc(oppName)}</b>${ghost?'':'<small>Answering the same questions right now.</small>'}<div class="hp" id="hpThem"></div></div>
     <div class="turnno" id="turnno"></div><div class="vs">VS</div>
     <div class="hero me" id="fMe">${sprite('hero')}</div><div class="hero them" id="fThem" style="${ghost?'':'opacity:.55'}">${sprite('hero',RIVAL)}</div>
     <div class="pop l" id="popL"></div><div class="pop r" id="popR"></div><div class="dice" id="dice"></div></div></div>
   <div class="ticket" id="ticket"></div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div><div class="q" id="qbox"></div></div>`);
  bars();turn();
}
const row=n=>Array.from({length:HP},(_,i)=>`<i class="${i<n?'':'gone'}"></i>`).join('');
function liveSim(upTo){const r=roleOf(D.me,cleanName(D.opp));const bits=D.ans.concat(Array(TURNS).fill(false)).slice(0,TURNS);return{r,turns:r==='A'?simulate(D.seed,bits,D.ghost,upTo):simulate(D.seed,D.ghost,bits,upTo)}}
function bars(){
  if(D.mode==='ghost'&&D.ans.length){const {r,turns}=liveSim(D.ans.length),l=turns[turns.length-1];$('hpMe').innerHTML=row(Math.max(0,r==='A'?l.hpA:l.hpB));$('hpThem').innerHTML=row(Math.max(0,r==='A'?l.hpB:l.hpA));return}
  $('hpMe').innerHTML=row(HP);
  $('hpThem').innerHTML=D.mode==='ghost'?row(HP):`<span style="font-family:var(--px);font-size:9px;color:var(--soft)">YOUR HITS: ${D.hits}/${D.ans.length}</span>`;
}
function turn(){
  const q=D.Q[D.t],U=window.UNITS[D.u];D.lock=false;
  $('turnno').textContent=`TURN ${D.t+1}/${TURNS}`;
  $('ticket').innerHTML=`<span class="crisis">DUEL QUESTION ${D.t+1} OF ${TURNS}</span>`+U.ticket(q.r);
  D.st={i:q.si,marks:[],picks:[],done:false,anim:false};
  for(let k=0;k<q.si;k++){const prev=D.Q[D.t-(q.si-k)];if(prev&&prev.ri===q.ri){D.st.marks[k]=D.ans[D.t-(q.si-k)]?1:0}}
  paint();
  const s=q.steps[q.si];
  $('qbox').innerHTML=`<h3 class="rise">${esc(s.t)}</h3><div class="opts">${s.o.map((o,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join('')}</div><div id="fbx"></div>`;
}
function paint(anim){const q=D.Q[D.t];D.st.anim=!!anim;const v=window.UNITS[D.u].visual(q.r,D.st,q.steps);$('vis').innerHTML=v.html;$('cap').textContent=v.cap||''}
function anim(id,cls){const el=$(id);if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function pop(side,txt,color){const p=$(side==='me'?'popL':'popR');p.className='pop '+(side==='me'?'l':'r');void p.offsetWidth;p.style.color=color;p.textContent=txt;p.classList.add('go')}
async function showStrike(who,s,label){ /* who: 'me' attacks them, or 'them' attacks me */
  $('dice').innerHTML=`<small>${esc(label)} · ${s.ok?'ADVANTAGE':'DISADVANTAGE'}${s.bonus?` +${s.bonus}`:''}</small>${s.d.map((v,i)=>`<div class="die ${v===s.keep&&s.d.indexOf(s.keep)===i?'keep':'drop'}">${v}</div>`).join('')}`;
  anim(who==='me'?'fMe':'fThem','atk');await wait(260);
  const tgt=who==='me'?'them':'me';
  if(s.hit){anim(tgt==='me'?'fMe':'fThem','ouch');pop(tgt,s.crit?'CRIT! −1 (+1 ♥)':'HIT! −1',s.crit?'var(--gold)':'var(--ok)');if(s.crit)anim('arena','shake')}
  else pop(tgt,'MISS','var(--soft)');
  await wait(800);
}
async function answer(i){
  if(D.lock)return;D.lock=true;const q=D.Q[D.t],s=q.steps[q.si],ok=i===s.a;
  document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const k=+b.dataset.i;if(k===s.a)b.classList.add('ok');else if(k===i)b.classList.add('no')});
  D.ans[D.t]=ok;D.st.marks[q.si]=ok?1:0;D.st.picks[q.si]=i;if(q.si===q.steps.length-1)D.st.done=true;paint(true);
  $('fbx').innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'CORRECT':'NOT QUITE'}</b>${esc(s.x)}</div><p class="rollline" id="dl"></p>`;
  const t=D.t;
  if(D.mode==='solo'){let c=0;for(let k=t;k>=0&&D.ans[k];k--)c++;const st=strike(D.seed,'A',t,ok,c);if(st.hit)D.hits++;
    await showStrike('me',st,'YOU');bars();$('dl').innerHTML=`You rolled ${st.d.join(' and ')}, kept <b>${st.keep}</b>${st.bonus?` + ${st.bonus} combo`:''} vs. armor ${AC}: ${st.hit?'<b style="color:var(--ok)">hit</b>':'<b style="color:var(--bad)">miss</b>'}. Your opponent's attacks are revealed when you swap finish codes.`}
  else{const {r,turns}=liveSim(t+1),tr=turns[turns.length-1],mine=r==='A'?tr.a:tr.b,theirs=r==='A'?tr.b:tr.a,hpMe=Math.max(0,r==='A'?tr.hpA:tr.hpB),hpThem=Math.max(0,r==='A'?tr.hpB:tr.hpA);
    await showStrike('them',theirs,D.opp);await showStrike('me',mine,'YOU');bars();
    $('dl').innerHTML=`${esc(D.opp)} was <b style="color:${D.ghost[t]?'var(--ok)':'var(--bad)'}">${D.ghost[t]?'right':'wrong'}</b> and ${theirs.hit?'hit':'missed'}. You ${mine.hit?'hit':'missed'}. Health: you ${hpMe}, ${esc(D.opp)} ${hpThem}.`;
    if(tr.hpA<=0||tr.hpB<=0)D.over=true}
  const last=D.t===TURNS-1||D.over;
  $('fbx').insertAdjacentHTML('beforeend',`<div class="row"><button class="btn" id="${last?'dFinish':'dNext'}">${last?(D.mode==='solo'?'Get my finish code ▶':'See the result ▶'):'Next turn ▶'}</button></div>`);
  $(last?'dFinish':'dNext').focus({preventScroll:true});
}
function next(){D.t++;turn();window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})}

/* ---------- endings ---------- */
function review(Q,ans,label){return`<details class="wall"><summary>QUESTION REVIEW</summary><div class="review">${Q.map((q,i)=>{const s=q.steps[q.si];return`<div><b>${i+1}. ${esc(s.review&&s.review!==s.t?s.review+' — '+s.t:s.t)}</b><span class="a">✓ ${esc(s.o[s.a])}</span>${ans?` · ${label}: ${ans[i]===undefined?'—':ans[i]?'right':'wrong'}`:''}<br><span class="meta">${esc(s.x)}</span></div>`}).join('')}</div></details>`}
function finishScreen(){
  const bits=D.ans.concat(Array(TURNS).fill(false)).slice(0,TURNS),code=finishCode(D.u,D.seed,bits,D.me),n=D.ans.filter(Boolean).length;
  saveRun(D.seed,{u:D.u,bits,name:D.me,code});
  view(`<section class="story"><span class="kick">DUEL · UNIT ${D.u} · ${esc(window.UNITS[D.u].title.toUpperCase())}</span><h2>YOU'RE DONE! SWAP CODES</h2>
   <p>You got <b>${n} of ${TURNS}</b> right and landed <b>${D.hits}</b> hits. Give your <b>finish code</b> to ${D.opp?esc(D.opp):'your opponent'}, and type theirs below to watch the battle.</p>
   <p class="meta" style="margin:0">Your finish code:</p><div class="duelcode">${code}</div>
   <div class="row"><button class="btn ghost" data-code="${code}">Copy my finish code</button></div><p class="meta" id="copied"></p>
   <label for="fCode" style="margin-top:16px">Your opponent's finish code</label><input class="codein" id="fCode" autocomplete="off" spellcheck="false" placeholder="${G}${B36(D.u)}-${B36(D.seed).padStart(5,'0')}-…">
   <div class="row"><button class="btn" id="dBattle">See the battle ▶</button><button class="btn ghost" id="dHub">Back to the Duel Arena</button></div><p class="err" id="dErr"></p>
   <p class="warn">Still waiting on your opponent? Your finish code is saved on this device. Come back to the Duel Arena and enter their finish code anytime.</p>${review(D.Q,D.ans,'You')}</section>`);
}
function resultScreen(u,seed,me,them,live){
  const r=roleOf(me.name,them.name),A=r==='A'?me:them,B=r==='A'?them:me;
  const Q=questions(u,seed),turns=simulate(seed,A.bits,B.bits),v=verdict(turns,A.bits,B.bits),last=turns[turns.length-1];
  const res=v.w===null?'t':v.w===r?'w':'l',hpMe=Math.max(0,r==='A'?last.hpA:last.hpB),hpThem=Math.max(0,r==='A'?last.hpB:last.hpA);
  const fresh=record(`${seed}|${[me.name,them.name].sort().join('|')}`,res,them.name,u);
  const title=res==='w'?'YOU WIN!':res==='l'?`${esc(them.name)} WINS`:'IT\'S A TIE';
  view(`<section class="story"><span class="kick">DUEL RESULT · UNIT ${u} · ${esc(window.UNITS[u].title.toUpperCase())}</span>
   <div class="banner">${background('arena')}<div class="lineup"><div style="${res==='l'?'opacity:.35':''}">${sprite('hero')}</div><div style="width:40px"></div><div style="${res==='w'?'opacity:.35':''}">${sprite('hero',RIVAL)}</div></div></div>
   <p class="banner2" style="color:${res==='w'?'var(--ok)':res==='l'?'var(--bad)':'var(--gold)'}">${title}</p>
   <p style="text-align:center;margin:0 auto">${esc(me.name)} ${hpMe} ♥ · ${esc(them.name)} ${hpThem} ♥</p><p style="text-align:center;margin:4px auto 0" class="meta">Decided ${esc(v.why)}${turns.length<TURNS?` on turn ${turns.length}`:' after all 10 turns'}.</p>
   ${live?`<p style="margin-top:18px"><b>Send your finish code to ${esc(them.name)}</b> so they can see the battle too:</p><div class="duelcode">${me.code}</div><div class="row"><button class="btn ghost" data-code="${me.code}">Copy my finish code</button></div><p class="meta" id="copied"></p>`:''}
   ${!fresh?'<p class="meta">This duel was already in your record, so it wasn\'t counted twice.</p>':''}
   <table class="dlog"><tr><th>TURN</th><th>${esc(me.name)}</th><th>ROLL</th><th>${esc(them.name)}</th><th>ROLL</th><th>HEALTH</th></tr>${turns.map(t=>{const m=r==='A'?t.a:t.b,o=r==='A'?t.b:t.a,hm=Math.max(0,r==='A'?t.hpA:t.hpB),ho=Math.max(0,r==='A'?t.hpB:t.hpA);return`<tr><td>${t.t+1}</td><td class="${m.ok?'y':'n'}">${m.ok?'✓':'✗'}</td><td>${m.keep}${m.bonus?'+'+m.bonus:''} ${m.hit?'hit':'miss'}</td><td class="${o.ok?'y':'n'}">${o.ok?'✓':'✗'}</td><td>${o.keep}${o.bonus?'+'+o.bonus:''} ${o.hit?'hit':'miss'}</td><td>${hm}–${ho}</td></tr>`}).join('')}</table>
   <div class="row"><button class="btn ghost" id="dHub">Back to the Duel Arena</button><button class="btn ghost" id="dNewSame" data-u="${u}">New duel on this unit</button></div>
   ${review(Q,me.bits,'You')}</section>`);
}
async function battle(me,them,u,seed){
  /* both players finished: watch the battle play out, then the result */
  const r=roleOf(me.name,them.name),A=r==='A'?me:them,B=r==='A'?them:me;
  D={mode:'replay',u,seed,me:me.name,skip:false};
  view(`<div class="board"><div class="stat"><small>BATTLE · UNIT ${u}</small><b>${esc(window.UNITS[u].title)}</b></div><div class="stat"><small>OPPONENT</small><b>${esc(them.name)}</b></div></div>
   <div class="arena" id="arena">${background('arena')}<div class="plate"><b>${esc(me.name)} (YOU)</b><div class="hp" id="hpMe"></div></div><div class="plate r"><b>${esc(them.name)}</b><div class="hp" id="hpThem"></div></div>
   <div class="turnno" id="turnno"></div><div class="vs">VS</div><div class="hero me" id="fMe">${sprite('hero')}</div><div class="hero them" id="fThem">${sprite('hero',RIVAL)}</div>
   <div class="pop l" id="popL"></div><div class="pop r" id="popR"></div><div class="dice" id="dice"></div></div>
   <div class="row" style="justify-content:center"><button class="btn ghost" id="dSkip">Skip to the result</button></div>`);
  const turns=simulate(seed,A.bits,B.bits);$('hpMe').innerHTML=row(HP);$('hpThem').innerHTML=row(HP);
  for(const t of turns){if(D.skip||D.mode!=='replay')break;$('turnno').textContent=`TURN ${t.t+1}/${TURNS}`;
    const m=r==='A'?t.a:t.b,o=r==='A'?t.b:t.a;
    await showStrike('me',m,'YOU');if(D.skip)break;await showStrike('them',o,them.name);
    $('hpMe').innerHTML=row(Math.max(0,r==='A'?t.hpA:t.hpB));$('hpThem').innerHTML=row(Math.max(0,r==='A'?t.hpB:t.hpA));await wait(300)}
  if(D.mode==='replay')resultScreen(u,seed,me,them,false);
}
function useCode(raw,errEl){
  const c=parseCode(raw);const err=m=>{$(errEl).textContent=m};if(c.err)return err(c.err);
  const me=D&&D.me&&!$('dn')?D.me:needName();if(!me)return;D={...(D||{}),me};
  const mine=runs()[c.seed];
  if(c.kind==='room'){
    if(cleanName(c.host)===me)return err('That\'s your own room code. Give it to your opponent so they can join.');
    if(mine&&mine.name===me)return err('You already finished this duel. Enter your opponent\'s finish code to see the battle.');
    return startPlay(c.u,c.seed,c.host,null);
  }
  if(cleanName(c.name)===me)return err(mine?'That\'s your own finish code. Enter your opponent\'s.':'That finish code has your name on it. You and your opponent need different duel names.');
  const them={name:c.name,bits:c.bits};
  if(mine&&mine.name===me)return battle({name:me,bits:mine.bits,code:mine.code},them,c.u,c.seed);
  startPlay(c.u,c.seed,c.name,c.bits); /* opponent already finished: fight their moves live */
}

/* ---------- input ---------- */
function onClick(e){const t=e.target.closest('button');if(!t)return;
  if(t.classList.contains('opt')&&D&&D.Q&&D.mode!=='replay')return answer(+t.dataset.i);
  if(t.dataset.unit){roomScreen(+t.dataset.unit,Math.floor(Math.random()*60466175));return}
  if(t.dataset.code){const done=()=>$('copied').textContent='Copied! Paste it in Google Chat, a Classroom comment, or just read it out.';
    try{navigator.clipboard.writeText(t.dataset.code).then(done).catch(()=>$('copied').textContent='Copy it by hand: '+t.dataset.code)}catch(err){$('copied').textContent='Copy it by hand: '+t.dataset.code}return}
  const A={dNew:pickUnit,dHub:hub,dNext:next,dSkip(){D.skip=true},
    dEnter(){useCode($('dCode').value,'dErr')},dBattle(){useCode($('fCode').value,'dErr')},
    dGo(){startPlay(D.u,D.seed,null,null)},
    dFinish(){if(D.mode==='solo')return finishScreen();
      const bits=D.ans.concat(Array(TURNS).fill(false)).slice(0,TURNS),code=finishCode(D.u,D.seed,bits,D.me);saveRun(D.seed,{u:D.u,bits,name:D.me,code});
      resultScreen(D.u,D.seed,{name:D.me,bits,code},{name:cleanName(D.opp),bits:D.ghost},true)},
    dNewSame(){D={me:cleanName(myName())};roomScreen(+t.dataset.u,Math.floor(Math.random()*60466175))}};
  if(A[t.id])A[t.id]();
}
function onKey(e){if(!D||!D.Q||D.lock||D.mode==='replay')return;const n=+e.key;if(n>=1&&n<=9){const b=document.querySelector(`.duel .opt[data-i="${n-1}"]`);if(b&&!b.disabled)answer(n-1)}}
function mount(root){ROOT=root;root.addEventListener('click',onClick);document.addEventListener('keydown',onKey);hub()}
window.Duel={mount};
})();
