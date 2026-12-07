/* The Long Rebuild: one chapter per unit. Each chapter lists its 10 enemies (sprite, optional recolor, ability)
   and where its questions come from. Used by Battle Mode on every machine and by the quest page. */
(function(){
const e=(sp,name,bg,ab,taunt,lore,fall,o={})=>({sp,name,bg,ab,taunt,lore,fall,hp:o.boss?8:4,ac:o.ac||(o.boss?12:10),dmg:o.boss?2:1,boss:!!o.boss,rc:o.rc});

/* Chapter 1 uses wasteland versions of the Unit 1 market rounds */
const C1=[
 ['Clean water','A brutal heat wave scorches the wasteland for a week.','D',1,'Tastes & preferences','Scorching weather makes everyone want more water. Preferences shift, so demand rises.'],
 ['Batteries','Scavengers rebuild an old solar charger that recharges batteries fast and cheap.','S',1,'Technology','Better technology lowers the cost of producing charged batteries, so supply rises.'],
 ['Canned beans','Raiders scare off half the traders who used to haul canned beans into town.','S',-1,'Number of sellers','Fewer sellers bring beans to market, so supply falls.'],
 ['Oil lanterns','Lamp oil triples in price after the refinery town goes dark.','D',-1,'Price of complements','Lanterns and lamp oil are used together. When oil gets pricier, demand for lanterns falls.'],
 ['Bicycles','Horse rentals double in price.','D',1,'Price of substitutes','Horses and bikes are substitutes for getting around. Pricier horses push riders toward bikes, so demand rises.'],
 ['Bandages','Fifty refugees arrive in Rustwater looking for a new home.','D',1,'Number of buyers','More people in town means more buyers at every price, so demand rises.'],
 ['Rope','A blight ruins the hemp crop, and hemp now costs twice as much.','S',-1,'Input prices','Hemp is the input for rope. Pricier inputs raise production costs, so supply falls.'],
 ['Rat-on-a-stick','Rustwater\'s first big harvest comes in, and everyone has more to trade.','D',-1,'Income (inferior good)','Rat skewers are an inferior good. When people have more income, they trade up, so demand falls.'],
 ['Fresh eggs','The new mill starts paying its workers steady wages.','D',1,'Income (normal good)','Eggs are a normal good. Higher incomes raise demand.'],
 ['Seed packets','Rumor says next month\'s seed caravan will charge double.','D',1,'Expectations','Buyers expect higher prices later, so they buy now. Demand today rises.'],
 ['Scrap iron','Copper wire starts fetching a fortune, so scavengers strip copper instead of hauling iron.','S',-1,'Prices of other goods produced','Scavengers can gather copper or iron. When copper pays more, they supply less iron.'],
 ['Jugged water','The Water Council taxes sellers 2 scrap on every jug they sell.','S',-1,'Taxes & subsidies','A tax on sellers raises their cost per unit, so supply falls.'],
 ['Solar panels','The town council pays tinkerers 5 scrap for every solar panel they rebuild.','S',1,'Taxes & subsidies','A subsidy to producers lowers their cost per unit, so supply rises.'],
 ['Dust goggles','A traveling storyteller makes dust goggles the hottest look in town.','D',1,'Tastes & preferences','Goggles just got popular. A change in tastes raises demand.'],
 ['Bread','Three new bakeries open in the old fire station.','S',1,'Number of sellers','More sellers means more bread offered at every price, so supply rises.'],
 ['Leather boots','Bootmakers expect leather to be scarce next month, so they hold boots back to sell later.','S',-1,'Expectations','Sellers expect higher prices later, so they sell less today. Supply falls.'],
 ['Battery radios','A battery glut makes batteries dirt cheap.','D',1,'Price of complements','Radios and batteries go together. Cheaper batteries raise demand for radios.'],
 ['Candles','Rustwater gets its power grid running again, and electric light is cheap.','D',-1,'Price of substitutes','Electric light is a substitute for candles. When it gets cheaper, demand for candles falls.']
].map(r=>({m:r[0],h:r[1],c:r[2],d:r[3],det:r[4],x:r[5]}));
const C1B=[
 {m:'Canned food',hs:['The Scrap Baron blocks the eastern road, so fewer traders bring canned food.','Winter is coming, and settlers want to stockpile food.'],sh:[['S',-1],['D',1]]},
 {m:'Tents',hs:['A caravan of 200 settlers arrives needing shelter.','Tinkerers rebuild an old tent-sewing machine.'],sh:[['D',1],['S',1]]},
 {m:'Water filters',hs:['A new filter design makes filters cheaper to build.','The rains return, so people need fewer filters.'],sh:[['S',1],['D',-1]]},
 {m:'Fuel',hs:['Raiders seize the refinery.','Settlers switch to bicycles to get around.'],sh:[['S',-1],['D',-1]]}
].map(b=>({...b,boss:1}));
const esc=s=>Arcade.esc(s);
const ch1Ticket=R=>`<h3>${esc(R.m)}</h3>`+(R.boss?R.hs.map((h,i)=>`<p class="news"><span>HEADLINE ${i+1}</span>${esc(h)}</p>`).join(''):`<p class="news"><span>NEWS</span>${esc(R.h)}</p>`)+
  `<p class="mk">The graph shows the <b>market for ${esc(Market.mk(R))}</b> in Rustwater.</p>`;

const CHAPTERS=[
 {n:1,title:'The Rustwater Market',unit:'Unit 1: Basic economic concepts',banner:'ruins',
  intro:['Twenty years after the Collapse, the town of Rustwater is little more than dust and rumors. You roll in with a handcart of goods and one idea: if the market works again, people will come back.',
   'Ten threats stand between Rustwater and a working market, from road raiders to the Hoard King himself. You fight them the only way a trader can: by understanding the market better than they do.'],
  outro:'The Rustwater market is open for business.',
  next:'Trade alone won\'t rebuild a town. To plan what comes next, Rustwater needs to know how big its economy is, who has work, and what things cost. Someone has to reopen the Census Office.',
  rounds:()=>({reg:C1,boss:C1B}),steps:(r,rand)=>Market.steps(r,rand),visual:(r,st)=>Market.visual(r,st),ticket:ch1Ticket,graphOnly:true,
  enemies:[
   e('raider','Dust Raider','desert','toll','Toll road, stranger. Pay up or turn around.','A goggled bandit blocks the only road into Rustwater.','The raider drops his toll box and runs for the dunes.'),
   e('rat','Rad Rat','ruins','rabid','Skreeeee! (It is eating your grain.)','Something the size of a dog is chewing through the market\'s grain sacks.','The rat scurries back into the sewers, glowing faintly.'),
   e('golem','Scrap Golem','junkyard','armor','SCRAP. IS. MINE.','The junkyard has woken up and decided it doesn\'t like scavengers.','The golem rattles apart into a very useful pile of parts.',{ac:11}),
   e('vulture','Mutant Vulture','desert','swoop','Kraaa! (It wants your supply wagon.)','A two-headed vulture circles the supply wagons.','The vulture flaps off toward the horizon, squawking at both of its heads.',{ac:11}),
   e('baron','The Scrap Baron','arena','guards','No goods enter Rustwater without MY say-so.','The warlord who controls the eastern road has blockaded the town.','The Scrap Baron\'s blockade crumbles, and so does his reputation.',{boss:1}),
   e('gouger','The Price Gouger','market','surge','Water? Sure. That\'ll be your boots, your cart, and your dignity.','A slick trader is charging desperate settlers ten times the going rate.','With fair prices back, the Gouger\'s customers vanish, and so does he.',{ac:11}),
   e('wurm','Sand Wurm','desert','burrow','(The ground rumbles hungrily.)','A caravan route vanishes into a churning hole in the sand.','The wurm sinks back beneath the dunes. The caravan route is open.',{ac:11}),
   e('hound','Rust Hound','junkyard','lockon','GRRR-ZZT. INTRUDER. INTRUDER.','An old security robot still guards the warehouse full of supplies.','The hound powers down with a sad little beep. The warehouse is yours.',{ac:11}),
   e('hoarder','The Hoarder','ruins','hoard','Mine. All of it. Mine. Prices will only go up, you know.','Someone has been buying up every sack of salt in town and sitting on it.','The Hoarder\'s stash spills back onto the market. Salt is affordable again.',{ac:12}),
   e('king','The Hoard King','arena','corner','Control the supply, control the town. Bow, little trader.','The ruler of every hoarder in the wastes has come to corner Rustwater\'s market.','The Hoard King\'s throne of coins collapses. Rustwater\'s market is free.',{boss:1,ac:13})]},
 {n:2,title:'The Census Office',unit:'Unit 2: Economic indicators',banner:'office',
  intro:['The old Census Office sits at the edge of Rustwater, buried in paper. To plan the town\'s future, someone has to count what it produces, who has work, and what things cost.',
   'But the office is haunted by bad data: miscounts, missing workers, and numbers that lie. Sort the truth from the noise to clear it out.'],
  outro:'The Census Office is open, and Rustwater finally knows its own numbers.',
  next:'Now the town knows where it stands. Next it has to survive the ups and downs of the whole economy: booms, busts, and shocks from beyond the wastes.',
  unitN:2,
  enemies:[
   e('wraith','Paper Wraith','office','swoop','Fill out form 27-B in triplicate... FOREVER.','The ghost of a thousand unfiled forms drifts between the desks.','The wraith scatters into a harmless pile of scrap paper.'),
   e('rat','Ledger Rat','office','rabid','*Nibbles on the employment records.*','Something is eating the payroll books.','The ledger rat flees with nothing but a paper cut.',{rc:{f:'#5a6b8a',p:'#c9ccd6',e:'#ffd23f'}}),
   e('drone','Static Drone','office','surge','BZZT. DATA. CORRUPTED.','A buzzing drone scrambles every number it flies over.','The drone sputters out. The numbers stop jumping around.',{ac:11}),
   e('slime','Inflation Slime','ruins','regen','*Gets bigger. Prices go up. Gets bigger.*','A blob that grows every time prices rise is oozing through the storeroom.','The slime shrinks to a harmless puddle. Prices stay put.',{ac:11}),
   e('counter','The Miscounter','office','guards','Two plus two is whatever I SAY it is!','A giant abacus robot has been counting everything twice: used goods, transfers, stocks.','The Miscounter\'s beads scatter. GDP is measured right at last.',{boss:1}),
   e('raider','Off-the-Books Raider','ruins','toll','Paid in cash. No records. Good luck counting ME.','A shadowy trader works the underground economy, invisible to the census.','The raider slips away, but now you know what GDP misses.',{ac:11,rc:{b:'#2a2a3a',c:'#3a3a4a',r:'#4a3d7a',g:'#a98bff'}}),
   e('wraith','The Discourager','ruins','armor','Why look for work? Nobody\'s hiring. Just give up.','A gloomy specter talks job seekers into leaving the labor force.','The Discourager fades. Hope, and the labor force, return.',{ac:11,rc:{w:'#8a86a8',s:'#5a5680',e:'#ff4d6d'}}),
   e('golem','Bit Golem','junkyard','lockon','RECALCULATING. RECALCULATING.','A golem built from broken computers guards the old database.','The golem crashes for good. The database is yours.',{ac:11,rc:{m:'#35e0ff',d:'#127c7c',o:'#a3ff3c',e:'#ff4fd8'}}),
   e('hoarder','The Data Hoarder','office','hoard','These statistics are MINE. You can\'t have the CPI.','Someone has locked away the price records for the whole region.','The Data Hoarder drops the price records. Now you can measure inflation.',{ac:12,rc:{a:'#5a6b8a',c:'#2a3a5a'}}),
   e('colossus','The Recession','ruins','corner','Output falls. Jobs vanish. I am the trough.','A shadow the size of a building is sweeping across Rustwater, and real GDP shrinks wherever it walks.','The Recession breaks apart. Recovery begins.',{boss:1,ac:13})]},
 {n:3,title:'Boom and Bust',unit:'Unit 3: National income and price determination',banner:'arena',
  intro:['Rustwater is growing, and growth brings shocks. Demand surges, oil runs dry, wages spiral. The whole economy lurches between booms and busts.',
   'Each enemy here is a shock to aggregate demand or aggregate supply. Read the AD-AS model right and you can see every hit coming.'],
  outro:'Rustwater weathered the boom and the bust, and its economy is steadier for it.',
  next:'A steady economy needs money it can trust. Next stop: the First Bank of Rustwater.',
  unitN:3,
  enemies:[
   e('imp','Demand Imp','ruins','swoop','Spend! Spend! Then STOP spending!','A giggling imp makes the whole town splurge, then panic.','The imp pops like a balloon. Spending steadies.'),
   e('beetle','Supply-Shock Beetle','desert','armor','*Chitters while chewing through the fuel lines.*','A beetle the size of a cart is eating the town\'s oil supply.','The beetle crawls off. Fuel flows again.'),
   e('slime','Oil Slick','junkyard','regen','*Spreads across the road. Everything costs more.*','A sludge of spilled oil is raising every producer\'s costs.','The slick dries up. Production costs come back down.',{ac:11,rc:{g:'#3a3a4a',d:'#1a1a24',h:'#6a6a8a',c:'#ff9f1c'}}),
   e('wurm','Wage-Spiral Wurm','desert','burrow','Higher wages! Higher prices! Higher wages! Higher...','A wurm that circles endlessly, chasing its own tail through the labor market.','The wurm finally catches its tail and burrows away.',{ac:11,rc:{s:'#ff9f1c',d:'#c4692f'}}),
   e('serpent','The Stagflation Serpent','arena','guards','One head raises prices. The other takes your job.','A two-headed serpent strikes with inflation and unemployment at the same time.','Both heads go down at once. Prices and jobs stabilize.',{boss:1}),
   e('brute','Bubble Brute','market','rabid','Prices only go UP! Buy everything NOW!','A mutant pumped up on a speculative boom, smashing through the market.','The brute deflates. The bubble is over.',{ac:11}),
   e('drone','Multiplier Swarm','junkyard','surge','One of us becomes five. Five become twenty-five.','A swarm of drones multiplies with every coin spent.','The swarm scatters. You understand the multiplier now.',{ac:11,rc:{m:'#ff4fd8',d:'#a02a8a',e:'#ffd23f'}}),
   e('imp','Overheat Imp','arena','lockon','Faster! Hotter! Past full employment!','An imp running the economy past its limit, sparks flying.','The imp cools off. Output drifts back to its potential.',{ac:11,rc:{r:'#ff4d6d',h:'#ff9f1c',w:'#ffd23f'}}),
   e('rat','Gap Gremlin','ruins','thief','The economy\'s output is short. And so is your pack!','A gremlin that lives in the gap between real output and full employment.','The gremlin\'s gap closes, and it has nowhere left to hide.',{ac:12,rc:{f:'#4a8a5a',p:'#a3ff3c',e:'#ff4fd8'}}),
   e('colossus','The Business Cycle','arena','corner','Expansion. Peak. Contraction. Trough. Forever.','A titan that drags the economy up and down, boom after bust.','The Business Cycle slows to a gentle wave. Rustwater can plan ahead.',{boss:1,ac:13,rc:{g:'#c4203f',d:'#7a1e2e',c:'#ffd23f'}})]},
 {n:4,title:'The First Bank of Rustwater',unit:'Unit 4: The financial sector',banner:'vault',
  intro:['Rustwater has outgrown trading scrap. It needs money, a bank to hold it, and someone to keep the whole system honest.',
   'You\'ve opened the First Bank of Rustwater. Now counterfeiters, loan sharks, and panicking crowds are lining up at the vault door.'],
  outro:'The First Bank of Rustwater stands strong, and the town trusts its money.',
  next:'With money flowing, the town council faces harder choices: deficits, inflation, and the long run.',
  unitN:4,
  enemies:[
   e('wraith','Counterfeit Wraith','vault','thief','Is this note real? Is ANY of them?','A ghost printing fake money that looks almost real.','The wraith dissolves. Only real money remains.',{rc:{w:'#9be8c6',s:'#2ee59d',e:'#ff4fd8'}}),
   e('raider','Bank-Run Mob','market','swoop','WE WANT OUR MONEY! ALL OF IT! NOW!','A panicked crowd demanding every deposit at once.','The mob calms down when they see their money is safe.',{rc:{b:'#2a4a3a',c:'#3a5a4a',r:'#2ee59d'}}),
   e('golem','Vault Golem','vault','armor','NO WITHDRAWALS. NO DEPOSITS. NO.','The bank\'s own security golem has gone rogue.','The golem clanks to a stop. The vault opens.',{ac:11,rc:{m:'#ffd23f',d:'#b8901a',o:'#c4692f'}}),
   e('shark','The Loan Shark','market','toll','I\'ll lend you 10 scrap. You\'ll pay back 50.','A shark in a suit, offering loans at unreal interest rates.','The Loan Shark swims away. Fair loans are back in business.',{ac:11}),
   e('panic','The Panic','vault','guards','I SEE YOUR RESERVES. THEY ARE NOT ENOUGH.','A giant eye of fear stares at the bank, and depositors run.','The Panic blinks out. Confidence returns to the banking system.',{boss:1}),
   e('imp','Bond Goblin','vault','surge','Rates up, bond prices down! Rates down, bond prices up! Hee hee!','A goblin swapping bonds faster than anyone can follow.','The goblin trips over its own bonds and scampers off.',{ac:11,rc:{r:'#2ee59d',h:'#ffd23f',w:'#127c7c'}}),
   e('slime','Interest Leech','ruins','regen','*Slurps a little more from every loan.*','A leech that drains real value from every loan.','The leech shrivels. Real returns are safe again.',{ac:11,rc:{g:'#c4203f',d:'#7a1e2e',h:'#ff8fb1'}}),
   e('drone','Collections Drone','junkyard','lockon','PAYMENT. OVERDUE. PAYMENT. OVERDUE.','A drone hunting down every borrower in town.','The drone powers off mid-sentence. Debts are back on a fair schedule.',{ac:11,rc:{m:'#2ee59d',d:'#127c7c'}}),
   e('rat','Reserve Rat','vault','hoard','Reserves? I\'ll take those.','A rat sneaking into the vault to nibble on required reserves.','The rat drops your reserves and scurries away.',{ac:12,rc:{f:'#3c6e5a',p:'#9be8c6'}}),
   e('serpent','The Liquidity Trap','vault','corner','Lower the rates all you like. Nobody will borrow.','A serpent that swallows every new dollar the bank creates.','The trap springs open. Money flows into the economy again.',{boss:1,ac:13,rc:{g:'#2ee59d',d:'#127c7c'}})]},
 {n:5,title:'The Council\'s Dilemma',unit:'Unit 5: Long-run consequences of policy',banner:'council',
  intro:['Rustwater has a council now, and every choice it makes echoes for years: deficits, debt, inflation, growth.',
   'Bad policy has a way of coming back as monsters. Steer the town through the long run, and face down the Debt Dragon itself.'],
  outro:'The council\'s policies held up. Rustwater is growing for the long run.',
  next:'Rustwater can stand on its own. Now it\'s time to trade with the world beyond the wastes.',
  unitN:5,
  enemies:[
   e('brute','Deficit Brute','council','rabid','Spend more! Tax less! What could go wrong?','A brute that spends far more than it takes in.','The brute runs out of borrowed money and slinks away.',{rc:{s:'#c4692f'}}),
   e('snail','The Lag Snail','council','regen','Your policy... will work... eventually...','Every policy the council passes arrives months too late.','The snail finally gets out of the way. Policy takes effect.'),
   e('wraith','Expectation Phantom','council','surge','Everyone KNOWS prices will rise. So they do.','A phantom that whispers inflation into everyone\'s ear.','The phantom fades. Expectations settle down.',{ac:11,rc:{w:'#a98bff',s:'#6a4c9c',e:'#ffd23f'}}),
   e('golem','Crowd-Out Golem','vault','armor','The government borrowed all the money. None for you.','A golem squatting on the town\'s pool of savings.','The golem moves aside. Businesses can borrow and invest again.',{ac:11,rc:{m:'#a98bff',d:'#4a3d7a'}}),
   e('beetle','The Stagflator','arena','guards','High inflation AND high unemployment. Choose your pain.','A shelled monster born from a supply shock, immune to easy fixes.','The Stagflator cracks open. The economy recovers its footing.',{boss:1,rc:{s:'#ff9f1c',d:'#c4203f'}}),
   e('press','The Printing Press','vault','lockon','MORE MONEY! MORE! MORE!','A runaway press printing money faster than the town can produce goods.','The press jams for good. Money growth slows, and so does inflation.',{ac:11}),
   e('slime','Hyperinflation Slime','ruins','thief','Your scrap is worth less every second!','A slime that grows so fast that prices double by lunchtime.','The slime shrinks back down. A loaf of bread costs one loaf of bread again.',{ac:11,rc:{g:'#ff4fd8',d:'#a02a8a',h:'#ffc0f0'}}),
   e('imp','Phillips Imp','council','swoop','Trade-off! Trade-off! Pick inflation or jobs!','An imp bouncing along the short-run Phillips curve.','The imp lands on the long-run curve and stays put.',{ac:11,rc:{r:'#a98bff',h:'#ffd23f',w:'#ff4fd8'}}),
   e('shark','Debt Shark','council','toll','Interest on the national debt is due. Pay up.','A shark circling the town treasury, collecting interest.','The shark swims off. The budget has room to breathe.',{ac:12,rc:{c:'#5a1e2e',t:'#ffd23f'}}),
   e('dragon','The Debt Dragon','arena','corner','Every deficit feeds me. And I am VERY well fed.','A dragon built from decades of deficits, guarding a mountain of debt.','The Debt Dragon falls. Rustwater\'s finances are finally sustainable.',{boss:1,ac:13})]},
 {n:6,title:'Trade Beyond the Wastes',unit:'Unit 6: The open economy',banner:'harbor',
  intro:['Rustwater\'s first ship is ready to sail. Beyond the wastes lie other towns, other currencies, and other markets.',
   'Trade means exchange rates, capital flows, and the balance of payments. It also means pirates, smugglers, and the Protectionist, who wants to wall everyone in.'],
  outro:'Rustwater trades with the world. Its currency, its ships, and its people travel freely.',
  next:'The long rebuild is complete. From a dusty ruin, you\'ve built a market, a census, a bank, a council, and a trading port.',
  unitN:6,
  enemies:[
   e('raider','Sea Raider','harbor','toll','Every ship pays a toll on MY waters.','A pirate taxes every ship that leaves the harbor.','The raider sails off. The trade routes are open.',{rc:{b:'#1d3a5a',c:'#2a4a6a',r:'#35e0ff'}}),
   e('crab','Currency Crab','harbor','armor','Dollars? Yen? I pinch them ALL.','A crab hoarding foreign currency in its shell.','The crab drops its coins and scuttles into the sea.'),
   e('bat','Capital-Flight Bat','harbor','swoop','Interest rates fell! Fly away! Fly AWAY!','A bat that carries money out of town the moment rates drop.','The bat roosts. Capital stays put.',{ac:11}),
   e('brute','Tariff Troll','harbor','surge','Nothing crosses my bridge without a tariff.','A troll charging a fee on every imported good.','The troll\'s bridge is free. Goods flow both ways.',{ac:11,rc:{s:'#8f8a7a',p:'#c4203f'}}),
   e('kraken','The Exchange Kraken','harbor','guards','Appreciate! Depreciate! I control your currency!','A sea monster yanking exchange rates up and down with every tentacle.','The Kraken sinks beneath the waves. Exchange rates settle.',{boss:1}),
   e('shark','Smuggler Shark','harbor','thief','No customs, no records, no problem.','A shark sneaking goods past the harbor\'s records.','The smuggler is caught. Every transaction is on the books.',{ac:11,rc:{g:'#5a8ab3'}}),
   e('golem','Customs Golem','harbor','lockon','DECLARE. YOUR. GOODS.','A malfunctioning customs golem stopping every ship.','The golem steps aside and waves the ships through.',{ac:11,rc:{m:'#8f8a7a',d:'#5a564a'}}),
   e('drone','Dumping Drone','harbor','regen','Cheap goods! Below cost! Flood the market!','A drone dumping underpriced imports onto the docks.','The drone runs out of stock and flies home.',{ac:11,rc:{m:'#ff9f1c',d:'#c4692f'}}),
   e('crab','Deficit Crab','harbor','hoard','Imports in, money out. Imports in, money out.','A crab dragging the current account deeper into deficit.','The crab lets go. The balance of payments balances.',{ac:12,rc:{o:'#c4203f',d:'#7a1e2e'}}),
   e('emperor','The Protectionist','arena','corner','Build the walls higher! No trade! No foreigners!','A fortress-king who wants to cut Rustwater off from the world.','The Protectionist\'s walls come down. Rustwater trades freely.',{boss:1,ac:13})]}
];
/* questions for chapters 2-6 come from that unit's round builder */
CHAPTERS.forEach(ch=>{if(!ch.unitN)return;const U=()=>UNITS[ch.unitN];
  ch.rounds=seed=>{const reg=[],boss=[];for(let j=0;j<6;j++)U().build(Arcade.mulberry(seed+j*977)).forEach(r=>(r.boss?boss:reg).push(r));return{reg,boss}};
  ch.steps=(r,rand)=>U().steps(r,rand);ch.visual=(r,st,steps)=>U().visual(r,st,steps);ch.ticket=r=>U().ticket(r)});
window.CHAPTERS=CHAPTERS;
})();
