/* Pixel art for The Long Rebuild: enemy sprites (16x16, drawn as a left half that is mirrored) and arena backgrounds.
   Each sprite row is 8 characters; '.' is transparent and every other letter maps to a colour in its palette. */
(function(){
const K='#140c24';
const SPRITES={
 raider:{pal:{k:K,b:'#8a5a3c',g:'#35e0ff',w:'#e6fbff',s:'#d9a27a',r:'#c4203f',c:'#6b6f4a',t:'#3a2a20'},rows:[
  '....kkkk','...kbbbb','..kbbbbb','.kbbbbbb','.kkgggkk','.ksgwgks','.kssssss','.krrrrrr','..krrrrr','.kccccrc','kcckcccc','kcckcccc','ksk.kccc','...kcck.','...kcck.','...kttk.']},
 rat:{pal:{k:K,f:'#7d6b8a',p:'#ff8fb1',e:'#a3ff3c',w:'#ffffff'},rows:[
  '........','.kk.....','kppk....','kppkkkkk','.kffffff','.kffffff','kfeekfff','kfeekfff','kfffffff','.kfffffp','.kffffkk','..kffkww','..kfffkw','.kfffffk','kff.kfff','kk..kkkk']},
 golem:{pal:{k:K,m:'#8f9bb3',d:'#4d5670',o:'#c4692f',e:'#ff4d6d'},rows:[
  '...kkkkk','...kmmmm','...kmeem','...kmmmm','.kkkdddd','kmmkmmom','kmokmmmm','kmmkmodm','kmmkmmmm','kddkdddd','.kk.kmmm','....kmok','...kmmk.','...kmok.','..kmmmk.','..kkkkk.']},
 vulture:{pal:{k:K,v:'#4a3d5c',n:'#e07a8f',y:'#ffd23f',e:'#ff4d6d',w:'#8a7fa6'},rows:[
  '........','.....kkk','....knnn','....kenn','....knny','k....kky','wk..kvvv','wvkkvvvv','wvvvvvvv','wwvvvvvv','.wwvvvvv','..wwkvvv','....kvvv','.....kvv','.....yk.','....yy..']},
 baron:{pal:{k:K,h:'#6d6d7a',s:'#c9ccd6',g:'#ffd23f',f:'#c98c63',e:'#ff4d6d',c:'#5a1e2e',m:'#3a2418'},rows:[
  '..s...s.','..ks.ksk','..khhhhh','.khhhhhh','.kgggggg','.kffffff','.kfeefff','.kffffff','.kfmmmmm','..kfffff','.kccccgc','kcccccgc','kccgcccc','kcck.kcc','kffk.kcc','.kk..kkk']},
 gouger:{pal:{k:K,t:'#1d1747',b:'#ff4fd8',f:'#c98c63',e:'#ffd23f',c:'#3c6e5a',g:'#ffd23f',w:'#ffffff'},rows:[
  '...kkkkk','...ktttt','...ktttt','...kbbbb','.kkkkkkk','...kffff','...kfeff','...kffff','...kfwww','..kccccc','.kcgcccc','kccccgcc','kcgccccc','.kccckcc','..kcck.k','..kkk...']},
 wurm:{pal:{k:K,s:'#d9a65a',d:'#a8743a',m:'#5a1e2e',w:'#ffffff',n:'#c4924a'},rows:[
  '...kkkkk','..kwkwkw','.kmmmmmm','.kmwmmmm','.kmmmmmm','..kwkwkw','...kssss','...kdddd','...kssss','...kssss','...kdddd','...kssss','..kssssd','nnnkssss','nnnnnnnn','nnnnnnnn']},
 hound:{pal:{k:K,r:'#c4692f',m:'#8f9bb3',e:'#ff4d6d'},rows:[
  'k.......','kmk.....','kmmk....','.kmmkkkk','..kmmmmm','.kmeemmm','.kmeemmm','..kmmmmr','...kmmkk','..kkrrrr','.krrmrrr','.krrrrmr','.krrrrrr','.kmk.kmk','.kmk.kmk','.kkk.kkk']},
 hoarder:{pal:{k:K,a:'#b08a5a',c:'#4a5a3a',e:'#ffd23f'},rows:[
  '..kk....','.kaak...','kaaaak..','kaaaakkk','kaaakccc','.kkkcccc','.kaakcce','kaaaakcc','kaaaakcc','kaaaakcc','.kkkkccc','...kcccc','...kcccc','...kcckc','...kcc.k','...kkk..']},
 king:{pal:{k:K,g:'#ffd23f',j:'#35e0ff',f:'#c98c63',e:'#a3ff3c',r:'#7a1e4a',c:'#e8b830'},rows:[
  '..g..g..','..gg.gjg','..gggggg','..kfffff','..kfefff','..kfffff','...kffff','.krrrrrr','krrrgrrr','krrrrgrr','krrrrrrr','kffkrrrr','.kkrrrrr','.cccccrr','cccgcccc','cccccccc']}
};
function sprite(id){
  const s=SPRITES[id];let r='';
  s.rows.forEach((half,y)=>{const full=half+[...half].reverse().join('');[...full].forEach((ch,x)=>{if(ch!=='.')r+=`<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${s.pal[ch]}"/>`})});
  return`<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
/* stepped (banded) pixel sky */
function sky(cols){const h=60/cols.length;return cols.map((c,i)=>`<rect x="0" y="${(i*h).toFixed(2)}" width="160" height="${(h+.3).toFixed(2)}" fill="${c}"/>`).join('')}
const stars=(n,seed)=>{let s=seed,o='';for(let i=0;i<n;i++){s=(s*9301+49297)%233280;const x=(s/233280)*160;s=(s*9301+49297)%233280;const y=(s/233280)*28;o+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width=".8" height=".8" fill="#fff" opacity="${.4+((i*37)%6)/10}"/>`}return o};
const BG={
 desert:()=>sky(['#5a2a5e','#8a3b5e','#c45a52','#e8804a','#ffb35c'])+`<circle cx="118" cy="30" r="12" fill="#ffd27a"/><rect x="106" y="30" width="24" height="2" fill="#ffb35c"/><rect x="106" y="34" width="24" height="1.5" fill="#ffb35c"/>
  <path d="M0 44 Q30 36 60 42 T120 40 T160 42 V60 H0Z" fill="#b8643a"/><path d="M0 50 Q40 44 80 49 T160 48 V60 H0Z" fill="#8a4630"/>
  <g fill="#4a2230"><rect x="14" y="30" width="4" height="16"/><rect x="10" y="34" width="4" height="2"/><rect x="18" y="32" width="3" height="2"/><rect x="138" y="28" width="5" height="18"/><rect x="143" y="33" width="4" height="2"/></g>
  <rect x="0" y="56" width="160" height="4" fill="#5c2c24"/>`,
 ruins:()=>sky(['#1d1238','#33204f','#5a2f62','#8a4466','#b3586a'])+stars(18,7)+`<g fill="#24152f"><path d="M6 60V22h14v6h4v32z"/><path d="M30 60V30l6-4 6 6v28z"/><rect x="52" y="16" width="16" height="44"/><path d="M68 60V26l8 3v31z"/><rect x="96" y="24" width="12" height="36"/><path d="M110 60V34l10-6 10 8v24z"/><rect x="138" y="20" width="16" height="40"/></g>
  <g fill="#ffd27a" opacity=".85"><rect x="10" y="28" width="2" height="2"/><rect x="56" y="22" width="2" height="2"/><rect x="62" y="34" width="2" height="2"/><rect x="100" y="30" width="2" height="2"/><rect x="144" y="28" width="2" height="2"/><rect x="148" y="40" width="2" height="2"/></g>
  <rect x="0" y="52" width="160" height="8" fill="#140c1f"/><rect x="0" y="52" width="160" height="1" fill="#3a2450"/>`,
 junkyard:()=>sky(['#070a1f','#0d1433','#152049','#1f2c5c'])+stars(30,3)+`<circle cx="130" cy="14" r="7" fill="#e7f0ff"/><circle cx="133" cy="12" r="6" fill="#152049"/>
  <g fill="#0b0f22"><path d="M0 60V40l14-8 10 6 12-10 14 12 8-4 12 8V60z"/><path d="M84 60V36l16-10 12 8 10-6 14 10 10-4 14 10V60z"/></g>
  <g fill="none" stroke="#2a3870" stroke-width="2"><circle cx="30" cy="48" r="5"/><circle cx="118" cy="46" r="5"/></g><g fill="#2a3870"><rect x="54" y="42" width="14" height="6"/><rect x="96" y="30" width="8" height="5"/></g>
  <rect x="0" y="54" width="160" height="6" fill="#06081a"/>`,
 market:()=>sky(['#120b2b','#1d1442','#2b1d5a','#3b2770'])+stars(14,11)+`<path d="M0 14 Q40 24 80 14 T160 14" fill="none" stroke="#3a2a60" stroke-width=".6"/>
  ${Array.from({length:16},(_,i)=>{const x=5+i*10,y=14+Math.sin(i/2.5)*4+4;return`<rect x="${x}" y="${y.toFixed(1)}" width="2" height="2" fill="${['#ffd23f','#ff4fd8','#35e0ff','#a3ff3c'][i%4]}"/>`}).join('')}
  <g><path d="M4 40 L20 30 L36 40Z" fill="#c4203f"/><rect x="6" y="40" width="28" height="14" fill="#3a1a2a"/><path d="M60 38 L78 28 L96 38Z" fill="#127c7c"/><rect x="62" y="38" width="32" height="16" fill="#1a2a2a"/><path d="M118 40 L136 30 L154 40Z" fill="#d0701f"/><rect x="120" y="40" width="32" height="14" fill="#2a1d14"/></g>
  <g fill="#ffd27a"><rect x="14" y="44" width="3" height="3"/><rect x="74" y="42" width="3" height="3"/><rect x="134" y="44" width="3" height="3"/></g><rect x="0" y="54" width="160" height="6" fill="#0d0820"/>`,
 arena:()=>sky(['#1a0610','#3a0c18','#5e1420','#8a2222','#b8401e'])+`<g fill="#ff9f1c" opacity=".9"><path d="M14 52 L18 40 L22 52Z"/><path d="M138 52 L142 38 L146 52Z"/></g><g fill="#ffd23f"><path d="M16 52 L18 45 L20 52Z"/><path d="M140 52 L142 44 L144 52Z"/></g>
  <g fill="#1a0a10"><rect x="0" y="30" width="160" height="2"/>${Array.from({length:21},(_,i)=>`<rect x="${i*8}" y="26" width="2" height="28"/>`).join('')}</g>
  <g fill="#5e1420"><path d="M40 8h12v16l-6-4-6 4z"/><path d="M108 8h12v16l-6-4-6 4z"/></g><g fill="#ffd23f"><rect x="44" y="11" width="4" height="4"/><rect x="112" y="11" width="4" height="4"/></g>
  <rect x="0" y="52" width="160" height="8" fill="#12050a"/><rect x="0" y="52" width="160" height="1" fill="#ff9f1c" opacity=".5"/>`
};
function background(kind){return`<svg class="bg" viewBox="0 0 160 60" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">${BG[kind]()}</svg>`}
window.QuestArt={sprite,background};
})();
