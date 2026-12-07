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
 hero:{pal:{k:K,h:'#5a6b3a',g:'#ffd23f',s:'#d9a27a',e:'#1a1033',r:'#a3ff3c',c:'#3c5a8a',b:'#6b4a2a',p:'#4a4a5a',t:'#2a1a10'},rows:[
  '...kkkkk','..khhhhh','.kgggkhh','.khhhhhh','..kssess','..ksssss','..krrrrr','.kccrrcc','kcckcccc','kscccccc','ks.kbbbb','...kpppp','...kppk.','...kppk.','...kttk.','...kkkk.']},
 wraith:{pal:{k:K,w:'#e8e4d0',s:'#b9b4a0',e:'#35e0ff'},rows:['....kkkk','...kwwww','..kwwwww','..kwekww','..kwwwww','..kwwkkk','.kwwwwww','.kwswwww','kwwwwsww','kwswwwww','kwwwswww','.kwwwwws','.kwkwwkw','k.k.kwkw','....k.k.','........']},
 slime:{pal:{k:K,g:'#7ae05a',d:'#3f9e3a',h:'#d6ffc0',e:'#1a1033',c:'#ffd23f'},rows:['........','........','........','......kk','....kkgg','...kgggg','..kghggg','..kggggg','.kggekgg','.kggekgg','kggggggg','kggdgggg','kgggggcg','kdgggggg','kddddddd','.kkkkkkk']},
 drone:{pal:{k:K,m:'#8f9bb3',d:'#4d5670',e:'#ff4d6d',p:'#35e0ff'},rows:['........','........','pppp....','..k.....','..k..kkk','..kkkmmm','....kmmm','...kmmmm','...kmdee','...kmmmm','....kddd','....kd.k','...kd...','........','........','........']},
 counter:{pal:{k:K,b:'#a8743a',w:'#3a2a20',r:'#ff4d6d',y:'#ffd23f',m:'#8f9bb3',e:'#35e0ff'},rows:['..kkkkkk','..kmmmmm','..kmekmm','..kmmmmm','kkkkkkkk','kbbbbbbb','kbwrwywr','kbwywrwy','kbrwywrw','kbwrwywr','kbbbbbbb','kkkkkkkk','...kmk..','...kmk..','..kmmk..','..kkkk..']},
 colossus:{pal:{k:K,g:'#4a3d7a',d:'#2a2048',e:'#ff4d6d',c:'#ff9f1c'},rows:['..kk....','.kggk...','.kgggkkk','..kggggg','..kgeegg','..kggggg','.kkgcggg','kggkgggg','kgggkggc','kggggggg','kgdkgggg','kgdkgcgg','.kk.kggg','....kggd','...kgggd','...kkkkk']},
 imp:{pal:{k:K,r:'#ff4fd8',h:'#ffd23f',e:'#ffffff',w:'#35e0ff'},rows:['.h......','.hk.....','..hkkkkk','..krrrrr','w.krekrr','wwkrrrrr','wwwkrkkk','.wwkrrrr','..krrrrr','..kkrrrr','...krrrr','...krkrr','...krk..','...krk..','..krrk..','..kkkk..']},
 beetle:{pal:{k:K,s:'#2ee59d',d:'#127c7c',e:'#ffd23f'},rows:['...k....','....k...','.....kkk','....kddd','...kdede','...kdddd','k.kkkkkk','.kksssss','k.ksssds','.kksssss','k.ksdsss','.kksssss','..ksssss','...kssss','....kkkk','........']},
 serpent:{pal:{k:K,g:'#a98bff',d:'#6a4c9c',e:'#ffd23f',t:'#ff4d6d'},rows:['kkk.....','kggk....','kegk....','kggk....','.tkgk...','...kgk..','....kgk.','....kggk','...kgggg','..kgdgdg','.kgggggg','kgdgdgdg','kggggggg','.kdddddd','..kkkkkk','........']},
 brute:{pal:{k:K,s:'#7ae05a',p:'#5a1e2e',e:'#ff4d6d'},rows:['...kkkkk','...kssss','...ksess','...kskkk','.kkkssss','ksssssss','ksskssss','ksskssss','kssksssk','kss.kppp','kk..kppp','....kppp','....kpk.','...kppk.','...kssk.','...kkkk.']},
 shark:{pal:{k:K,g:'#8f9bb3',w:'#ffffff',e:'#1a1033',c:'#1d1747',t:'#ff4fd8'},rows:['.......k','......kg','.....kgg','...kkggg','..kggggg','.kgegggg','.kgggggg','kwkwkwkw','.kgggggg','..kccccc','.kccccct','kcccccct','kgcccccc','..kcck.k','..kcck..','..kkkk..']},
 panic:{pal:{k:K,w:'#f3f1ff',i:'#ff4d6d',p:'#1a1033',v:'#a98bff'},rows:['....kkkk','..kkwwww','.kwwvwww','.kwwwwii','kwwwwiii','kwvwiiip','kwwwiipp','kwwwiipp','kwwwwiii','.kwwvwii','.kwwwwww','..kkwwww','....kkkk','...k.k.k','..k..k..','.k...k..']},
 snail:{pal:{k:K,s:'#d9a65a',d:'#a8743a',b:'#7ae05a',e:'#1a1033'},rows:['........','.ek.....','..k.....','..k.kkkk','...ksddd','..ksdsss','..ksddds','.ksdssds','.ksdsdds','.ksddsss','..ksssss','.kbbbbbb','kbbbbbbb','kbbbbbbb','.kkkkkkk','........']},
 press:{pal:{k:K,m:'#4d5670',p:'#8f9bb3',b:'#35a85a',e:'#ffd23f'},rows:['..kkkkkk','..kmmmmm','..kmekmm','..kmmmmm','kkkkkkkk','kpppkppp','kpmpkpmp','kppppppp','kkkkkkkk','.kbbbbbb','..kbbbbb','.kbbbbbb','..kbbbbb','.kmk....','.kmk....','.kkk....']},
 dragon:{pal:{k:K,r:'#c4203f',d:'#7a1e2e',w:'#ffd23f',e:'#ffd23f'},rows:['w.....kk','ww...krr','wwk.krer','wwwkrrrr','wwwkrrkk','.wwkrrrr','..wkrrrr','...kdrdr','...krrrr','...krdrd','..krrrrr','..krdrdr','.krrrrrr','.krk..kr','.kk.....','........']},
 crab:{pal:{k:K,o:'#ff9f1c',d:'#c4692f',e:'#1a1033'},rows:['.kk.....','kook....','ko.k....','kook..k.','.kk..kek','..k...k.','...kkkkk','..kooooo','.koodooo','kooooooo','koodoooo','.kkooooo','k.kkkkkk','.k.k.k..','k.k.k...','........']},
 kraken:{pal:{k:K,t:'#127c7c',l:'#35e0ff',e:'#ffd23f'},rows:['....kkkk','...ktttt','..kttttt','..ktlttt','..kttttt','..kteett','..kttttt','..kttttt','.kktkttk','ktk.ktk.','ktk.ktk.','ktk.ktk.','.kt.kt.k','.kt.kt..','..k..k..','........']},
 bat:{pal:{k:K,b:'#4a3d7a',w:'#6a4c9c',e:'#ff4d6d'},rows:['........','........','........','k.......','wk....k.','wwk..kbb','wwwkkbbb','wwwwkbbe','wwwwwkbb','w.wwwkbb','..w.wkbk','.....kk.','........','........','........','........']},
 emperor:{pal:{k:K,s:'#8f8a7a',d:'#5a564a',r:'#c4203f',g:'#ffd23f',e:'#ffd23f'},rows:['kk.kk.kk','kskksksk','ksssssss','ksdsssds','ksseksss','ksssssss','ksdkkkkk','kssssssr','kgggggrr','krrrgrrr','krrrgrrr','krrrrrrr','kssssdss','kdssssss','ksssdsss','kkkkkkkk']},
 king:{pal:{k:K,g:'#ffd23f',j:'#35e0ff',f:'#c98c63',e:'#a3ff3c',r:'#7a1e4a',c:'#e8b830'},rows:[
  '..g..g..','..gg.gjg','..gggggg','..kfffff','..kfefff','..kfffff','...kffff','.krrrrrr','krrrgrrr','krrrrgrr','krrrrrrr','kffkrrrr','.kkrrrrr','.cccccrr','cccgcccc','cccccccc']}
};
function sprite(id,recolor){
  const base=SPRITES[id],s={rows:base.rows,pal:recolor?{...base.pal,...recolor}:base.pal};let r='';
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
,
 office:()=>sky(['#2a2238','#3a2f4a','#4a3d5a','#5a4a66'])+`<g fill="#ffd27a" opacity=".22"><path d="M30 0 L50 0 L70 60 L40 60Z"/><path d="M110 0 L126 0 L146 60 L118 60Z"/></g>
  <g fill="#6b5a8a"><rect x="28" y="4" width="24" height="18"/><rect x="108" y="4" width="20" height="18"/></g><g fill="#ffd27a" opacity=".55"><rect x="30" y="6" width="9" height="7"/><rect x="41" y="6" width="9" height="7"/><rect x="110" y="6" width="8" height="7"/><rect x="119" y="6" width="7" height="7"/></g>
  <g fill="#1f1830"><rect x="4" y="30" width="16" height="26"/><rect x="140" y="28" width="16" height="28"/><rect x="60" y="40" width="40" height="4"/><rect x="62" y="44" width="3" height="12"/><rect x="95" y="44" width="3" height="12"/></g>
  <g fill="#3a2f4a"><rect x="6" y="34" width="12" height="5"/><rect x="6" y="42" width="12" height="5"/><rect x="142" y="32" width="12" height="5"/><rect x="142" y="40" width="12" height="5"/></g><g fill="#e8e4d0" opacity=".7"><rect x="70" y="36" width="8" height="4"/><rect x="82" y="37" width="6" height="3"/><rect x="34" y="50" width="5" height="3"/><rect x="120" y="52" width="6" height="2"/></g>
  <rect x="0" y="54" width="160" height="6" fill="#140f20"/>`,
 vault:()=>sky(['#0c1a14','#102a1e','#143826','#18462e'])+`<circle cx="80" cy="26" r="22" fill="#2e4a3a"/><circle cx="80" cy="26" r="18" fill="#1e3428"/><circle cx="80" cy="26" r="4" fill="#ffd23f"/>
  <g stroke="#ffd23f" stroke-width="2"><line x1="80" y1="12" x2="80" y2="40"/><line x1="66" y1="26" x2="94" y2="26"/></g><g fill="#3a5a48">${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${78+Math.cos(i*.785)*20}" y="${24+Math.sin(i*.785)*20}" width="4" height="4"/>`).join('')}</g>
  <g fill="#ffd23f"><rect x="10" y="46" width="10" height="3"/><rect x="12" y="43" width="10" height="3"/><rect x="11" y="40" width="10" height="3"/><rect x="136" y="46" width="12" height="3"/><rect x="138" y="43" width="9" height="3"/></g>
  <rect x="0" y="52" width="160" height="8" fill="#08120d"/><rect x="0" y="52" width="160" height="1" fill="#2ee59d" opacity=".4"/>`,
 harbor:()=>sky(['#ff9f6b','#e8804a','#c45a52','#8a3b5e'])+`<circle cx="40" cy="34" r="10" fill="#ffd27a"/>
  <rect x="0" y="36" width="160" height="24" fill="#1d3a5a"/>${Array.from({length:10},(_,i)=>`<rect x="${i*17+4}" y="${40+(i%3)*5}" width="8" height="1" fill="#5a8ab3"/>`).join('')}
  <g fill="#2a1a24"><path d="M100 36 L128 36 L124 42 L104 42Z"/><rect x="112" y="18" width="2" height="18"/><path d="M114 20 L126 33 L114 33Z" fill="#e8e4d0"/><rect x="0" y="30" width="30" height="8"/><rect x="4" y="22" width="4" height="8"/><rect x="18" y="26" width="10" height="4"/></g>
  <rect x="0" y="54" width="160" height="6" fill="#4a2c1a"/><g fill="#2a1a10">${Array.from({length:12},(_,i)=>`<rect x="${i*14}" y="54" width="1" height="6"/>`).join('')}</g>`,
 council:()=>sky(['#1a1238','#22184a','#2a1e5a','#33246a'])+`<path d="M20 20 L80 4 L140 20Z" fill="#3a2f6a"/><rect x="20" y="20" width="120" height="4" fill="#4a3d7a"/>
  <g fill="#4a3d7a">${[0,1,2,3,4,5].map(i=>`<rect x="${26+i*21}" y="24" width="6" height="28"/>`).join('')}</g><g fill="#a98bff" opacity=".35">${[0,1,2,3,4,5].map(i=>`<rect x="${27+i*21}" y="24" width="1" height="28"/>`).join('')}</g>
  <g fill="#c4203f"><rect x="72" y="26" width="16" height="14"/></g><g fill="#ffd23f"><rect x="78" y="30" width="4" height="4"/></g>
  <rect x="0" y="52" width="160" height="8" fill="#0f0a24"/><rect x="10" y="50" width="140" height="2" fill="#2a1e5a"/>`
};
function background(kind){return`<svg class="bg" viewBox="0 0 160 60" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">${BG[kind]()}</svg>`}
window.QuestArt={sprite,background};
})();
