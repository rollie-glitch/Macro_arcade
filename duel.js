/* Duel Arena: asynchronous student-vs-student duels with challenge codes. Shared by the Macro and Civics arcades.
   A page sets window.DUEL={game:'M'|'C', title, salt} and loads the arcade engine, art.js, and every unit module.
   Both players answer the SAME 10 questions; dice are fixed by the code, so only answers decide the duel.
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
function makeCode(u,seed,ba,na,bb,nb){
  const base=`${G}${B36(u)}-${B36(seed).padStart(5,'0')}-${bitsTo(ba)}`;
  const body=bb?`${base}-${bitsTo(bb)}-${cleanName(na)}-${cleanName(nb)}`:`${base}-${cleanName(na)}`;
  return`${body}-${chk(body)}`;
}
function parseCode(raw){
  const s=String(raw||'').toUpperCase().replace(/\s+/g,'').replace(/[–—]/g,'-');const p=s.split('-');
  if(p.length!==5&&p.length!==7)return{err:'That code doesn\'t look right. A challenge code has 5 parts and a result code has 7, separated by dashes.'};
  if(p[0][0]!==G&&/^[MC]$/.test(p[0][0]))return{err:`That code is for the ${p[0][0]==='M'?'Macro':'Civics'} Arcade, not this one.`};
  const body=p.slice(0,-1).join('-');if(chk(body)!==p[p.length-1])return{err:'That code doesn\'t check out. Look for a typo (0 vs O, 1 vs I) and try again.'};
  const u=parseInt(p[0].slice(1),36);if(!window.UNITS[u])return{err:'That code is for a unit this arcade doesn\'t have.'};
  const seed=parseInt(p[1],36),ba=bitsFrom(p[2]);
  return p.length===5?{kind:'challenge',u,seed,ba,na:p[3],code:s}:{kind:'result',u,seed,ba,bb:bitsFrom(p[3]),na:p[4],nb:p[5],code:s};
}

/* ---------- questions (identical for both players) ---------- */
function questions(u,seed){
  const U=window.UNITS[u],rounds=U.build(mulberry(seed)),out=[];
  rounds.forEach((r,ri)=>{if(out.length>=TURNS)return;const steps=U.steps(r,mulberry(seed+ri*31+7));steps.forEach((q,si)=>{if(out.length<TURNS)out.push({r,steps,si,ri})})});
  return out;
}

/* ---------- combat (deterministic) ---------- */
const dice=(seed,who,t)=>{const r=mulberry(seed*7+(who==='A'?1000:2000)+t*13);return[1+Math.floor(r()*20),1+Math.floor(r()*20)]};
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
function hub(){
  const R=rec();D=null;
  view(`<section class="story"><div class="banner">${background('arena')}<div class="lineup"><div>${sprite('hero')}</div><div style="width:40px"></div><div>${sprite('hero',RIVAL)}</div></div></div>
   <span class="kick">${esc(CFG.title.toUpperCase())} · DUEL ARENA</span><h2>CHALLENGE A CLASSMATE</h2>
   <p>Pick a unit and answer 10 questions. You'll get a <b>challenge code</b> to send a classmate. They answer the exact same questions and fight your recorded moves, turn by turn. Every attack follows the Battle Mode rules: a right answer rolls with advantage, combos add power, and the dice are the same for both of you, so <b>only your answers decide the duel</b>.</p>
   <ol class="rules"><li><b>Create a challenge:</b> pick a unit and answer 10 questions. <b>Your challenge code appears after question 10.</b></li><li><b>Send the code</b> to a classmate (Google Chat, a Classroom comment, or on paper).</li><li><b>They enter it below,</b> answer the same 10 questions, and fight your moves. They'll send you a result code back to see who won.</li></ol>
   <div class="recline"><span>WINS ${R.w}</span><span>LOSSES ${R.l}</span><span>TIES ${R.t}</span></div>
   <div class="grid2" style="margin-top:16px"><div><label for="dn">Your duel name</label><input id="dn" maxlength="10" autocomplete="off" value="${esc(cleanName(myName())==='PLAYER'?'':cleanName(myName()))}"></div></div>
   <div class="row"><button class="btn" id="dNew">Create a challenge (your code comes at the end)</button></div>
   <h3 style="margin-top:24px;font-family:var(--px);font-size:12px;color:var(--gold)">GOT A CODE?</h3>
   <p class="meta" style="margin:6px 0 8px">Paste a <b>challenge code</b> to accept a duel, or a <b>result code</b> your opponent sent back to see who won.</p>
   <input class="codein" id="dCode" autocomplete="off" spellcheck="false" placeholder="${G}3-4F9KQ-RB-JESSE-X7K">
   <div class="row"><button class="btn alt" id="dEnter">Enter code</button></div><p class="err" id="dErr"></p>
   ${R.hist.length?`<details class="wall" open><summary>RECENT DUELS</summary><table class="dlog"><tr><th>OPPONENT</th><th>UNIT</th><th>RESULT</th><th>DATE</th></tr>${R.hist.map(h=>`<tr><td>${esc(h.opp)}</td><td>${h.u}</td><td class="${h.res==='w'?'y':h.res==='l'?'n':''}">${h.res==='w'?'Win':h.res==='l'?'Loss':'Tie'}</td><td>${esc(h.d)}</td></tr>`).join('')}</table></details>`:''}
   <p class="warn">Duels are for bragging rights only: they don't touch your quest health, scrap, or items. Your record saves on this device.</p></section>`);
}
function pickUnit(){
  const nm=cleanName($('dn').value);if(!$('dn').value.trim()){$('dErr').textContent='Type your duel name first.';return}
  store.set('arcade-name',$('dn').value.trim());
  view(`<section class="story"><span class="kick">NEW CHALLENGE · ${esc(nm)}</span><h2>PICK A UNIT</h2><p>Both of you will get the same 10 questions from this unit. Answer all 10 and your <b>challenge code</b> appears at the end.</p>
   <div class="unitgrid">${units().map(n=>{const U=window.UNITS[n];return`<button data-unit="${n}" style="--c:${U.neon||'#a3ff3c'}"><b>UNIT ${n}</b>${esc(U.title)}</button>`}).join('')}</div>
   <div class="row"><button class="btn ghost" id="dHub">Back</button></div></section>`);
  D={me:nm};
}

/* the duel screen, used live (challenger vs dummy, responder vs ghost) */
function startDuel(mode,u,seed,opp){
  D={...D,mode,u,seed,opp,Q:questions(u,seed),t:0,ans:[],lock:false};
  D.me=D.me||cleanName(myName());
  const U=window.UNITS[u],vsDummy=mode==='challenge';
  view(`<div class="board"><div class="stat"><small>DUEL · UNIT ${u}</small><b>${esc(U.title)}</b></div><div class="stat"><small>${vsDummy?'YOUR CODE':'OPPONENT'}</small><b id="codeHint">${vsDummy?'Unlocks after question 10':esc(opp)}</b></div></div>
   <div class="field"><div class="aslot"><div class="arena" id="arena">${background('arena')}
     <div class="plate"><b>${esc(D.me)} (YOU)</b><div class="hp" id="hpMe"></div></div>
     <div class="plate r"><b>${vsDummy?'TRAINING DUMMY':esc(opp)}</b>${vsDummy?'<small>Recording your moves. Finish all 10 questions to get your challenge code.</small>':''}<div class="hp" id="hpThem"></div></div>
     <div class="turnno" id="turnno"></div><div class="vs">VS</div>
     <div class="hero me" id="fMe">${sprite('hero')}</div><div class="hero them" id="fThem">${vsDummy?sprite('golem',DUMMY):sprite('hero',RIVAL)}</div>
     <div class="pop l" id="popL"></div><div class="pop r" id="popR"></div><div class="dice" id="dice"></div></div></div>
   <div class="ticket" id="ticket"></div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div><div class="q" id="qbox"></div></div>`);
  bars();turn();
}
function bars(){
  const vsDummy=D.mode==='challenge';let me=HP,them=HP;
  if(!vsDummy&&D.ans.length>0){const s=simulate(D.seed,D.ghost,D.ans,D.ans.length),l=s[s.length-1];me=l.hpB;them=l.hpA}
  if(vsDummy){them=HP;me=HP}
  const row=n=>Array.from({length:HP},(_,i)=>`<i class="${i<n?'':'gone'}"></i>`).join('');
  $('hpMe').innerHTML=row(me);$('hpThem').innerHTML=vsDummy?`<span style="font-family:var(--px);font-size:9px;color:var(--soft)">HITS LANDED: ${D.hits||0}</span>`:row(them);
}
function turn(){
  const q=D.Q[D.t],U=window.UNITS[D.u];D.lock=false;
  $('turnno').textContent=`TURN ${D.t+1}/${TURNS}`;
  if(D.mode==='challenge'){const left=TURNS-D.t;$('codeHint').textContent=left===1?'Unlocks after this question!':`Unlocks in ${left} questions`}
  $('ticket').innerHTML=`<span class="crisis">DUEL QUESTION ${D.t+1}</span>`+U.ticket(q.r);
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
  if(D.mode==='challenge'){let c=0;for(let k=t;k>=0&&D.ans[k];k--)c++;const st=strike(D.seed,'A',t,ok,c);if(st.hit)D.hits=(D.hits||0)+1;
    await showStrike('me',st,'YOU');bars();$('dl').innerHTML=`You rolled ${st.d.join(' and ')}, kept <b>${st.keep}</b>${st.bonus?` + ${st.bonus} combo`:''} vs. armor ${AC}: ${st.hit?'<b style="color:var(--ok)">hit</b>':'<b style="color:var(--bad)">miss</b>'}.`}
  else{const sim=simulate(D.seed,D.ghost,D.ans,t+1),tr=sim[sim.length-1];
    await showStrike('them',tr.a,D.opp);await showStrike('me',tr.b,'YOU');bars();
    $('dl').innerHTML=`${esc(D.opp)} was <b class="${D.ghost[t]?'':''}" style="color:${D.ghost[t]?'var(--ok)':'var(--bad)'}">${D.ghost[t]?'right':'wrong'}</b> and ${tr.a.hit?'hit':'missed'}. You ${tr.b.hit?'hit':'missed'}. Health: you ${Math.max(0,tr.hpB)}, ${esc(D.opp)} ${Math.max(0,tr.hpA)}.`;
    if(tr.hpA<=0||tr.hpB<=0){D.over=true}}
  const last=D.t===TURNS-1||D.over;
  $('fbx').insertAdjacentHTML('beforeend',`<div class="row"><button class="btn" id="${last?'dFinish':'dNext'}">${last?(D.mode==='challenge'?'Get my challenge code ▶':'See the result ▶'):'Next turn ▶'}</button></div>`);
  $(last?'dFinish':'dNext').focus({preventScroll:true});
}
function next(){D.t++;turn();window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})}

/* ---------- endings ---------- */
function review(Q,ans,label){return`<details class="wall"><summary>QUESTION REVIEW</summary><div class="review">${Q.map((q,i)=>{const s=q.steps[q.si];return`<div><b>${i+1}. ${esc(s.review&&s.review!==s.t?s.review+' — '+s.t:s.t)}</b><span class="a">✓ ${esc(s.o[s.a])}</span>${ans?` · ${label}: ${ans[i]===undefined?'—':ans[i]?'right':'wrong'}`:''}<br><span class="meta">${esc(s.x)}</span></div>`}).join('')}</div></details>`}
function finishChallenge(){
  const code=makeCode(D.u,D.seed,D.ans,D.me),n=D.ans.filter(Boolean).length;
  view(`<section class="story"><span class="kick">CHALLENGE RECORDED · UNIT ${D.u}</span><h2>SEND THIS CODE</h2>
   <p>You got <b>${n} of ${TURNS}</b> right and landed <b>${D.hits||0}</b> hits on the dummy. Send this code to a classmate. They'll face your recorded moves on the same questions.</p>
   <div class="duelcode" id="theCode">${code}</div>
   <div class="row"><button class="btn" id="dCopy" data-code="${code}">Copy code</button><button class="btn ghost" id="dHub">Back to the Duel Arena</button></div><p class="meta" id="copied"></p>
   <p class="warn">When they finish, they'll get a <b>result code</b> to send back. Paste it into the Duel Arena to watch the replay and record the result.</p>${review(D.Q,D.ans,'You')}</section>`);
}
function resultScreen(code,u,seed,ba,bb,na,nb,meIs,live){
  const Q=questions(u,seed),turns=simulate(seed,ba,bb),v=verdict(turns,ba,bb),last=turns[turns.length-1];
  const meName=meIs==='A'?na:nb,them=meIs==='A'?nb:na,res=v.w===null?'t':v.w===meIs?'w':'l';
  const fresh=record(code,res,them,u);
  const reply=live?makeCode(u,seed,ba,na,bb,nb):null;
  const title=res==='w'?'YOU WIN!':res==='l'?`${esc(them)} WINS`:'IT\'S A TIE';
  view(`<section class="story"><span class="kick">DUEL RESULT · UNIT ${u} · ${esc(window.UNITS[u].title.toUpperCase())}</span>
   <div class="banner">${background('arena')}<div class="lineup"><div style="${res==='l'?'opacity:.35':''}">${sprite('hero')}</div><div style="width:40px"></div><div style="${res==='w'?'opacity:.35':''}">${sprite('hero',RIVAL)}</div></div></div>
   <p class="banner2" style="color:${res==='w'?'var(--ok)':res==='l'?'var(--bad)':'var(--gold)'}">${title}</p>
   <p style="text-align:center;margin:0 auto">${esc(meName)} ${Math.max(0,meIs==='A'?last.hpA:last.hpB)} ♥ · ${esc(them)} ${Math.max(0,meIs==='A'?last.hpB:last.hpA)} ♥ </p><p style="text-align:center;margin:4px auto 0" class="meta">Decided ${esc(v.why)}${turns.length<TURNS?` on turn ${turns.length}`:' after all 10 turns'}.</p>
   ${reply?`<p style="margin-top:18px"><b>Send this result code back to ${esc(them)}</b> so they can see the duel too:</p><div class="duelcode">${reply}</div><div class="row"><button class="btn" id="dCopy" data-code="${reply}">Copy result code</button></div><p class="meta" id="copied"></p>`:''}
   ${!fresh?'<p class="meta">This duel was already in your record, so it wasn\'t counted twice.</p>':''}
   <table class="dlog"><tr><th>TURN</th><th>${esc(na)}</th><th>ROLL</th><th>${esc(nb)}</th><th>ROLL</th><th>HEALTH</th></tr>${turns.map(t=>`<tr><td>${t.t+1}</td><td class="${t.a.ok?'y':'n'}">${t.a.ok?'✓':'✗'}</td><td>${t.a.keep}${t.a.bonus?'+'+t.a.bonus:''} ${t.a.hit?'hit':'miss'}</td><td class="${t.b.ok?'y':'n'}">${t.b.ok?'✓':'✗'}</td><td>${t.b.keep}${t.b.bonus?'+'+t.b.bonus:''} ${t.b.hit?'hit':'miss'}</td><td>${Math.max(0,t.hpA)}–${Math.max(0,t.hpB)}</td></tr>`).join('')}</table>
   <div class="row"><button class="btn ghost" id="dHub">Back to the Duel Arena</button>${meIs==='A'?'':'<button class="btn ghost" id="dNewSame" data-u="'+u+'">Challenge someone on this unit</button>'}</div>
   ${review(Q,meIs==='A'?ba:bb,'You')}</section>`);
}
async function replay(c){
  /* challenger watches the finished duel play out, then sees the result */
  D={mode:'replay',u:c.u,seed:c.seed,Q:questions(c.u,c.seed),me:c.na,opp:c.nb};
  view(`<div class="board"><div class="stat"><small>REPLAY · UNIT ${c.u}</small><b>${esc(window.UNITS[c.u].title)}</b></div><div class="stat"><small>OPPONENT</small><b>${esc(c.nb)}</b></div></div>
   <div class="arena" id="arena">${background('arena')}<div class="plate"><b>${esc(c.na)} (YOU)</b><div class="hp" id="hpMe"></div></div><div class="plate r"><b>${esc(c.nb)}</b><div class="hp" id="hpThem"></div></div>
   <div class="turnno" id="turnno"></div><div class="vs">VS</div><div class="hero me" id="fMe">${sprite('hero')}</div><div class="hero them" id="fThem">${sprite('hero',RIVAL)}</div>
   <div class="pop l" id="popL"></div><div class="pop r" id="popR"></div><div class="dice" id="dice"></div></div>
   <div class="row" style="justify-content:center"><button class="btn ghost" id="dSkip">Skip to the result</button></div>`);
  const turns=simulate(c.seed,c.ba,c.bb),row=n=>Array.from({length:HP},(_,i)=>`<i class="${i<n?'':'gone'}"></i>`).join('');
  $('hpMe').innerHTML=row(HP);$('hpThem').innerHTML=row(HP);D.skip=false;
  for(const t of turns){if(D.skip||D.mode!=='replay')break;$('turnno').textContent=`TURN ${t.t+1}/${TURNS}`;
    await showStrike('me',t.a,'YOU');if(D.skip)break;await showStrike('them',t.b,c.nb);
    $('hpMe').innerHTML=row(Math.max(0,t.hpA));$('hpThem').innerHTML=row(Math.max(0,t.hpB));await wait(300)}
  if(D.mode==='replay')resultScreen(c.code,c.u,c.seed,c.ba,c.bb,c.na,c.nb,'A',false);
}
function enterCode(){
  const c=parseCode($('dCode').value);if(c.err){$('dErr').textContent=c.err;return}
  if(c.kind==='challenge'){const nm=$('dn').value.trim();if(!nm){$('dErr').textContent='Type your duel name first, so your opponent knows who beat them.';return}
    store.set('arcade-name',nm);D={me:cleanName(nm),ghost:c.ba,challengeCode:c.code,na:c.na};startDuel('respond',c.u,c.seed,c.na);return}
  if(rec().seen[c.code]){resultScreen(c.code,c.u,c.seed,c.ba,c.bb,c.na,c.nb,'A',false);return}
  replay(c);
}

/* ---------- input ---------- */
function onClick(e){const t=e.target.closest('button');if(!t)return;
  if(t.classList.contains('opt')&&D&&D.Q)return answer(+t.dataset.i);
  if(t.dataset.unit){const u=+t.dataset.unit,seed=Math.floor(Math.random()*60466175);startDuel('challenge',u,seed,null);return}
  if(t.dataset.code){const done=()=>$('copied').textContent='Copied! Paste it in Google Chat, a Classroom comment, or anywhere your classmate will see it.';
    try{navigator.clipboard.writeText(t.dataset.code).then(done).catch(()=>$('copied').textContent='Copy it by hand: '+t.dataset.code)}catch(err){$('copied').textContent='Copy it by hand: '+t.dataset.code}return}
  const A={dNew:pickUnit,dHub:hub,dEnter:enterCode,dNext:next,dSkip(){D.skip=true},
    dFinish(){if(D.mode==='challenge')finishChallenge();else resultScreen(D.challengeCode,D.u,D.seed,D.ghost,D.ans.concat(Array(TURNS).fill(false)).slice(0,TURNS),D.na,D.me,'B',true)},
    dNewSame(){D={me:cleanName(myName())};startDuel('challenge',+t.dataset.u,Math.floor(Math.random()*60466175),null)}};
  if(A[t.id])A[t.id]();
}
function onKey(e){if(!D||!D.Q||D.lock)return;const n=+e.key;if(n>=1&&n<=9){const b=document.querySelector(`.duel .opt[data-i="${n-1}"]`);if(b&&!b.disabled)answer(n-1)}}
function mount(root){ROOT=root;root.addEventListener('click',onClick);document.addEventListener('keydown',onKey);hub()}
window.Duel={mount};
})();
