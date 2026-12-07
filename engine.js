/* Macro Arcade engine: shared modes, timer, scoring, check codes, summary, and graph drawing.
   Each unit page defines a unit object and calls Arcade.boot(unit). */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const hash=s=>{let h=5381;for(const ch of s)h=((h<<5)+h+ch.charCodeAt(0))>>>0;return h};
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(arr,r)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(arr,n,r)=>shuffle(arr,r).slice(0,n);
const checkCode=(unit,name,set,score)=>hash(`${String(name).trim().toLowerCase()}|${String(set).trim().toUpperCase()}|${score}|macro-arcade-u${unit}`).toString(36).toUpperCase().slice(-5).padStart(5,'0');
/* options helper: shuffle answer choices but keep the correct index */
const mc=(t,correct,wrong,x,r,keepOrder)=>{wrong=[...new Set(wrong)].filter(w=>w!==correct);const o=keepOrder?[correct,...wrong]:shuffle([correct,...wrong],r);return{t,o,a:o.indexOf(correct),x}};
const fixed=(t,o,a,x)=>({t,o,a,x});

/* ---------- graph ---------- */
const X=q=>50+q*33,Y=p=>280-p*25;
const sub=['','₁','₂'];
function lineQ(type,s,P){return type==='down'?9-P+s:type==='up'?P-1+s:4+s}
function seg(type,s){
  if(type==='vert')return`M${X(4+s)} ${Y(9.1)}L${X(4+s)} ${Y(.2)}`;
  let a=null,b=null;for(let P=.3;P<=9.7;P+=.05){const Q=lineQ(type,s,P);if(Q>=.2&&Q<=9.8){if(!a)a=[X(Q),Y(P)];b=[X(Q),Y(P)]}}
  return a?`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`:''}
function labelAt(type,s){
  if(type==='vert')return[X(4+s),Y(9.1)-8,'middle'];
  if(type==='down'){const P=Math.max(.3,9+s-9.8);return[X(lineQ(type,s,P))+4,Y(P)-8,'start']}
  const P=Math.min(9.7,9.8+1-s);return[X(lineQ(type,s,P))+6,Y(P)+12,'start']}
function inter(a,b){
  const sd=x=>x.s||0;let D=[a,b].find(l=>l.type==='down'),U=[a,b].find(l=>l.type==='up'),V=[a,b].find(l=>l.type==='vert');
  if(D&&U)return{P:5+(sd(D)-sd(U))/2,Q:4+(sd(D)+sd(U))/2};
  if(D&&V)return{P:5+sd(D)-sd(V),Q:4+sd(V)};
  if(U&&V)return{P:5+sd(V)-sd(U),Q:4+sd(V)};return null}
function graph(o){
  const anim=o.anim,lines=o.lines,moved=lines.some(l=>l.s);
  const fg='#e7e4ff',dim='#8f89c4';
  let h=`<text x="215" y="16" text-anchor="middle" font-weight="700" font-size="14" fill="${fg}">${esc(o.title)}</text>
  <line x1="50" y1="26" x2="50" y2="280" stroke="${fg}" stroke-width="2"/><line x1="50" y1="280" x2="388" y2="280" stroke="${fg}" stroke-width="2"/>
  <text transform="translate(16 155) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="${dim}">${esc(o.yName)}</text>
  <text x="388" y="312" text-anchor="end" font-size="12" font-weight="700" fill="${dim}">${esc(o.xName)}</text>`;
  const pair=o.pair||[0,1];
  const base=inter({...lines[pair[0]],s:0},{...lines[pair[1]],s:0}),now=inter(lines[pair[0]],lines[pair[1]]);
  const changed=now&&(Math.abs(now.P-base.P)>.01||Math.abs(now.Q-base.Q)>.01);
  const guide=(e,k,c)=>`<path d="M50 ${Y(e.P)}H${X(e.Q)}V280" fill="none" stroke="${c}" stroke-dasharray="4 4" stroke-width="1.5"/>
    <text x="44" y="${Y(e.P)+4}" text-anchor="end" font-size="12" font-weight="700" fill="${c}">${esc(o.ys)}${sub[k]}</text>
    <text x="${X(e.Q)}" y="296" text-anchor="middle" font-size="12" font-weight="700" fill="${c}">${esc(o.xs)}${sub[k]}</text>`;
  if(o.guides!==false)h+=guide(base,changed?1:0,changed?dim:fg);
  lines.forEach(l=>{const s=l.s||0,[lx,ly,an]=labelAt(l.type,0);
    h+=`<path d="${seg(l.type,0)}" stroke="${l.color}" stroke-width="${s?2:4}" ${s?'stroke-dasharray="6 5" opacity=".5"':''} fill="none" stroke-linecap="round" ${s?'':`style="filter:drop-shadow(0 0 4px ${l.color})"`}/>
      <text x="${lx}" y="${ly}" text-anchor="${an}" font-size="13" font-weight="800" fill="${l.color}" ${s?'opacity=".6"':''}>${esc(l.name)}${s?'₁':''}</text>`;
    if(s){let [nx,ny,na]=labelAt(l.type,s);if(l.type==='vert'){ny=Y(8.3);nx=X(4+s)+(s>0?6:-6);na=s>0?'start':'end'}h+=`<g class="${anim&&l.fresh?'shift':''}" style="--from:${-s*33}px"><path d="${seg(l.type,s)}" stroke="${l.color}" stroke-width="4" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 5px ${l.color})"/>
      <text x="${Math.min(372,nx)}" y="${ny}" text-anchor="${na}" font-size="13" font-weight="800" fill="${l.color}">${esc(l.name)}₂</text></g>`}});
  if(changed&&o.guides!==false)h+=guide(now,2,'#ffd23f');
  if(base)h+=`<circle cx="${X(base.Q)}" cy="${Y(base.P)}" r="6" fill="${changed?dim:'#ffd23f'}"/>`;
  if(changed)h+=`<circle class="${anim?'dot':''}" cx="${X(now.Q)}" cy="${Y(now.P)}" r="7" fill="#ffd23f" stroke="#05031a" stroke-width="2" style="filter:drop-shadow(0 0 6px #ffd23f)"/>`;
  if(o.extra)h+=o.extra(X,Y,now,base);
  return`<svg viewBox="0 0 400 320" role="img" aria-label="${esc(o.title)} graph">${h}</svg>`;
}

/* ---------- game ---------- */
let U,G=null,tick=null;
const label=()=>U.money?'Profit':'Score';
const fmt=n=>(U.money?'$':'')+n.toLocaleString();

function shell(){
  document.body.style.setProperty('--neon',U.neon);
  document.title=`Unit ${U.n}: ${U.title} | Macro Arcade`;
  document.body.innerHTML=`<header class="marquee"><div class="wrap"><div><div class="logo">MACRO <span>ARCADE</span></div><p>Unit ${U.n} · ${esc(U.title)}</p></div><a class="home-btn" href="index.html">← All machines</a></div></header>
  <main class="wrap">
   <section class="setup" id="setup"><h2>UNIT ${U.n}: ${esc(U.title.toUpperCase())}</h2><p class="lede">${U.lede}</p>
    <div class="modes">
     ${window.Battle?`<div class="mode" style="border-color:#a3ff3c;box-shadow:0 0 18px #a3ff3c44"><h3 style="color:#a3ff3c">BATTLE MODE</h3><p>Chapter ${U.n} of The Long Rebuild. Fight 10 wasteland enemies with your answers: combos, items, random events, and badges. Your survivor carries across every machine.</p><button class="btn" id="goB" style="background:#a3ff3c;box-shadow:0 5px 0 #5f9a1f">Enter battle</button></div>`:''}
     <div class="mode"><h3>PRACTICE</h3><p>10 rounds, no clock. An explanation after every answer. Beat your personal best.</p><button class="btn" id="goP">Press start</button><small class="meta" id="best"></small></div>
     <div class="mode"><h3>CLASS CHALLENGE</h3><p>Everyone with the same set code gets the same 10 rounds on a timer. Finish to get a check code to turn in with your score.</p>
      <div class="grid2"><div><label for="cName">Your name</label><input id="cName" autocomplete="off" maxlength="40"></div><div><label for="cSet">Set code from your teacher</label><input id="cSet" autocomplete="off" maxlength="12" placeholder="e.g. DEC7"></div></div>
      <button class="btn alt" id="goC">Insert coin</button><span class="err" id="cErr"></span></div>
    </div>
    <ol class="how">${U.how.map(x=>`<li>${x}</li>`).join('')}</ol>
   </section>
   <section class="hide" id="arena">
    <div class="board"><div class="stat"><small>ROUND</small><b id="sRound">1/10</b></div><div class="stat"><small>${label().toUpperCase()}</small><b class="gold" id="sScore">0</b></div><div class="stat"><small>STREAK</small><b id="sStreak">0</b></div>
     <div class="timer" id="timer"><i id="tBar"></i></div><div class="stat" id="tWrap"><small>TIME</small><b id="sTime">45</b></div></div>
    <div class="play"><div><div class="ticket" id="ticket"></div><div class="crt"><div id="vis"></div><div class="cap" id="cap"></div></div></div><div class="q" id="qbox"></div></div>
   </section>
   <section class="sum hide" id="summary"></section>
  </main>`;
  const nm=store.get('arcade-name');if(nm)$('cName').value=nm;
  showBest();
}
function showBest(){const b=store.get(`u${U.n}-best`);$('best').textContent=b?`Personal best: ${fmt(+b)}`:''}

function start(mode){
  const set=$('cSet').value.trim().toUpperCase(),name=$('cName').value.trim();
  if(mode==='c'&&(!name||!set)){$('cErr').textContent='Enter your name and the set code first.';return}
  $('cErr').textContent='';if(name)store.set('arcade-name',name);
  const rand=mode==='c'?mulberry(hash(`U${U.n}|${set}`)):Math.random;
  G={mode,name,set,rand,rounds:U.build(rand),ri:0,score:0,streak:0,right:0,total:0,missed:[]};
  $('setup').classList.add('hide');$('summary').classList.add('hide');$('arena').classList.remove('hide');
  $('timer').classList.toggle('hide',mode!=='c');$('tWrap').classList.toggle('hide',mode!=='c');
  hud();round();window.scrollTo(0,0);
}
function round(){
  const r=G.rounds[G.ri];G.r=r;G.st={i:0,marks:[],picks:[],done:false,anim:false};G.lock=false;
  G.steps=U.steps(r,G.rand);
  $('ticket').innerHTML=`<small>ROUND ${G.ri+1} OF 10</small>`+U.ticket(r);
  $('sRound').textContent=`${G.ri+1}/10`;
  paint();ask();
  if(G.mode==='c'){G.limit=(U.limit&&U.limit(r))||(r.boss?60:45);G.left=G.limit;clearInterval(tick);
    tick=setInterval(()=>{G.left-=.25;timerUI();if(G.left<=0){clearInterval(tick);timeUp()}},250);timerUI()}
}
function timerUI(){const p=Math.max(0,G.left/G.limit);$('tBar').style.width=p*100+'%';$('timer').classList.toggle('low',p<.25);$('sTime').textContent=Math.ceil(Math.max(0,G.left))}
function paint(anim){G.st.anim=!!anim;const v=U.visual(G.r,G.st,G.steps);$('vis').innerHTML=v.html;$('cap').textContent=v.cap||''}
function ask(){
  const q=G.steps[G.st.i];
  $('qbox').innerHTML=`<div class="steps">${G.steps.map((_,i)=>`<i class="${G.st.marks[i]===1?'ok':G.st.marks[i]===0?'no':i===G.st.i?'on':''}"></i>`).join('')}</div><h3 class="rise">${esc(q.t)}</h3>
   <div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join('')}</div><div id="fbx"></div>`;
}
function answer(i){
  if(G.lock)return;G.lock=true;
  const q=G.steps[G.st.i],ok=i===q.a;
  document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const k=+b.dataset.i;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('no')});
  G.st.marks[G.st.i]=ok?1:0;G.st.picks[G.st.i]=i;G.total++;
  if(ok){G.right++;G.streak++;G.score+=100+(G.streak>=3?50:0)}else{G.streak=0;G.missed.push({m:U.name(G.r),t:q.review||q.t,a:q.o[q.a]})}
  const last=G.st.i===G.steps.length-1;if(last)G.st.done=true;
  paint(true);hud();
  const fb=`<div class="fb ${ok?'ok':'no'}"><b>${ok?(G.streak>=3?'CORRECT! STREAK BONUS +50':'CORRECT! +100'):'NOT QUITE'}</b>${esc(q.x)}</div>`;
  if(G.mode==='p'||last){$('fbx').innerHTML=fb+`<div class="row"><button class="btn" id="nextBtn">${last?(G.ri===9?'See results':'Next round →'):'Continue'}</button></div>`;
    if(last&&G.mode==='c'){clearInterval(tick);const bonus=Math.max(0,Math.ceil(G.left))*5;G.score+=bonus;hud();$('fbx').insertAdjacentHTML('afterbegin',`<div class="fb bonus"><b>TIME BONUS +${bonus}</b></div>`)}
    $('nextBtn').focus({preventScroll:true})}
  else{$('fbx').innerHTML=fb;setTimeout(next,1200)}
}
function next(){G.lock=false;if(G.st.i<G.steps.length-1){G.st.i++;paint(false);ask();return}G.ri++;if(G.ri<10)round();else finish()}
function timeUp(){
  for(let k=0;k<G.steps.length;k++)if(G.st.marks[k]==null){G.st.marks[k]=0;G.total++;G.missed.push({m:U.name(G.r),t:'Ran out of time: '+(G.steps[k].review||G.steps[k].t),a:G.steps[k].o[G.steps[k].a]})}
  G.streak=0;G.st.done=true;G.st.i=G.steps.length-1;G.lock=true;paint(true);hud();
  document.querySelectorAll('.opt').forEach(b=>b.disabled=true);
  const x=U.wrapUp?U.wrapUp(G.r,G.steps):G.steps.map(s=>s.x).join(' ');
  $('fbx').innerHTML=`<div class="fb no"><b>TIME'S UP!</b>${esc(x)}</div><div class="row"><button class="btn" id="nextBtn">${G.ri===9?'See results':'Next round →'}</button></div>`;
}
function hud(){$('sScore').textContent=fmt(G.score);$('sStreak').textContent=G.streak}
function finish(){
  clearInterval(tick);$('arena').classList.add('hide');const S=$('summary');S.classList.remove('hide');
  const acc=Math.round(G.right/Math.max(1,G.total)*100);
  let body=`<h2>${G.mode==='c'?'CHALLENGE COMPLETE':'GAME OVER'}</h2><div class="big">${fmt(G.score)}</div><p class="meta">${G.right} of ${G.total} answers correct (${acc}%)</p>`;
  if(G.mode==='p'){const k=`u${U.n}-best`,b=+(store.get(k)||0);if(G.score>b){store.set(k,G.score);body+=`<p class="px" style="color:var(--gold);font-size:13px">NEW HIGH SCORE!</p>`}else body+=`<p class="meta">Personal best: ${fmt(b)}</p>`}
  else{const code=checkCode(U.n,G.name,G.set,G.score);G.result=`Macro Arcade Unit ${U.n} (${U.title}) | Name: ${G.name} | Set: ${G.set} | Score: ${G.score} | Correct: ${G.right}/${G.total} | Check code: ${code}`;
    body+=`<div class="codebox"><small class="meta">CHECK CODE</small><div class="code">${code}</div></div><p class="meta">${esc(G.name)} · Set ${esc(G.set)}</p><p>Turn in your score <b>and</b> check code the way your teacher asked.</p>`}
  if(G.missed.length)body+=`<div class="missed"><h3>REVIEW WHAT YOU MISSED</h3><ul>${G.missed.map(m=>`<li><b>${esc(m.m)}:</b> ${esc(m.t)} <span class="meta">Answer: ${esc(m.a)}</span></li>`).join('')}</ul></div>`;
  body+=`<div class="row">${G.mode==='c'?'<button class="btn" id="copyRes">Copy my result</button>':''}<button class="btn ${G.mode==='c'?'ghost':''}" id="again">Play again</button><button class="btn ghost" id="toMenu">Unit menu</button></div><p class="meta" id="copied"></p>`;
  S.innerHTML=body;showBest();window.scrollTo(0,0);
}
function menu(){clearInterval(tick);$('setup').classList.remove('hide');$('arena').classList.add('hide');$('summary').classList.add('hide');showBest()}

function boot(unit){
  U=unit;shell();
  document.addEventListener('click',e=>{if(window.BATTLE_ACTIVE)return;const t=e.target.closest('button');if(!t)return;
    if(t.id==='goB'){clearInterval(tick);Battle.mount(document.querySelector('main'),U.n,{exitLabel:'Back to the machine menu',onExit:()=>location.reload()});return}
    if(t.id==='goP')start('p');else if(t.id==='goC')start('c');else if(t.classList.contains('opt'))answer(+t.dataset.i);
    else if(t.id==='nextBtn')next();else if(t.id==='again')start(G.mode);else if(t.id==='toMenu')menu();
    else if(t.id==='copyRes'){const done=()=>$('copied').textContent='Copied. Paste it where your teacher asked.';
      try{navigator.clipboard.writeText(G.result).then(done).catch(()=>$('copied').textContent=G.result)}catch(err){$('copied').textContent=G.result}}});
  document.addEventListener('keydown',e=>{if(window.BATTLE_ACTIVE||!G||$('arena').classList.contains('hide'))return;
    const n=+e.key;if(n>=1&&n<=9){const b=document.querySelector(`.opt[data-i="${n-1}"]`);if(b&&!b.disabled)answer(n-1)}
    else if(e.key==='Enter'){const nb=$('nextBtn');if(nb&&document.activeElement!==nb){e.preventDefault();nb.click()}}});
}
window.Arcade={boot,graph,esc,store,hash,mulberry,shuffle,pick,checkCode,mc,fixed,X,Y};
})();
