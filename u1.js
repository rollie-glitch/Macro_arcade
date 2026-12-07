/* Unit 1 content: rounds, questions, and visuals, shared by the arcade machine and Battle Mode. */
window.UNITS=window.UNITS||{};
{
const {esc,shuffle,pick}=Arcade;
const BANK=[
 ['Used cars','A chip shortage halts new-car production, and new-car prices jump.','D',1,'Price of substitutes','New cars are a substitute for used cars. When the substitute gets pricier, buyers switch to used cars, so demand rises.'],
 ['Large SUVs','Gas prices hit a record high.','D',-1,'Price of complements','Gas and SUVs are used together. When a complement gets more expensive, demand for the other good falls.'],
 ['Lemonade','A heat wave settles over town for the week.','D',1,'Tastes & preferences','Hot weather makes people want cold drinks more. Buyers\' preferences shift, so demand rises.'],
 ['Café lattes','The price of coffee beans climbs 30%.','S',-1,'Input prices','Beans are an input. Higher input costs make each latte more expensive to produce, so supply falls.'],
 ['Phone cases','A new 3D printer lets the factory make cases in half the time.','S',1,'Technology','Better technology lowers the cost of producing each case, so supply rises.'],
 ['Bottled soda','The city adds a 25¢ tax on every bottle that sellers produce.','S',-1,'Taxes & subsidies','A tax on producers raises their cost per unit, so supply falls.'],
 ['Solar panels','The government starts paying manufacturers $50 for every panel they make.','S',1,'Taxes & subsidies','A subsidy to producers lowers their cost per unit, so supply rises.'],
 ['Pizza in town','Four new pizza shops open downtown.','S',1,'Number of sellers','More sellers in the market means more pizza offered at every price, so supply rises.'],
 ['Instant ramen','A booming economy raises paychecks across the country.','D',-1,'Income (inferior good)','Ramen is an inferior good. As incomes rise, people buy less of it and trade up, so demand falls.'],
 ['Steak dinners','Workers at the town\'s biggest employer get 10% raises.','D',1,'Income (normal good)','Steak is a normal good. Higher incomes raise demand for it.'],
 ['Hot dog buns','Hot dogs go on sale at half price.','D',1,'Price of complements','Buns and hot dogs are complements. Cheaper hot dogs mean more cookouts, so demand for buns rises.'],
 ['Butter','The price of margarine doubles.','D',1,'Price of substitutes','Margarine is a substitute for butter. When it gets pricier, buyers switch to butter, so demand rises.'],
 ['Sneakers','A famous athlete is spotted wearing your brand in a viral video.','D',1,'Tastes & preferences','The shoe just got more popular. A change in tastes raises demand.'],
 ['Game consoles','The maker announces prices will rise $100 next month.','D',1,'Expectations','Buyers expect a higher price later, so they rush to buy now. Demand today rises.'],
 ['Houses','A new factory brings 3,000 families to town.','D',1,'Number of buyers','More people in the market means more buyers at every price, so demand rises.'],
 ['Crude oil','Oil producers expect prices to be much higher next month.','S',-1,'Expectations','Sellers hold oil back to sell later at the higher price, so supply today falls.'],
 ['Soybeans','Corn prices soar, so farmers switch their fields from soybeans to corn.','S',-1,'Prices of other goods produced','The same land can grow either crop. When corn pays more, farmers produce fewer soybeans, so supply falls.'],
 ['Strawberries','Farmworker wages rise sharply.','S',-1,'Input prices','Labor is an input. Higher wages raise the cost of picking each berry, so supply falls.'],
 ['Movie tickets','A popular streaming service cuts its price in half.','D',-1,'Price of substitutes','Streaming is a substitute for the theater. When it gets cheaper, people stay home, so demand for tickets falls.'],
 ['Printer ink','Printer prices drop sharply after a holiday sale.','D',1,'Price of complements','Printers and ink are complements. More people buying printers means more demand for ink.'],
 ['Bicycles','Two of the country\'s largest bike makers go out of business.','S',-1,'Number of sellers','Fewer sellers means fewer bikes offered at every price, so supply falls.'],
 ['Textbooks','School enrollment falls by 20%.','D',-1,'Number of buyers','Fewer students means fewer buyers at every price, so demand falls.'],
 ['Bagged spinach','A news report links bagged spinach to a food-poisoning outbreak.','D',-1,'Tastes & preferences','People don\'t want to risk getting sick. Preferences turn against spinach, so demand falls.'],
 ['Laptops','The price of computer chips falls.','S',1,'Input prices','Chips are an input. Cheaper inputs lower the cost of each laptop, so supply rises.'],
 ['Restaurant dinners','Layoffs cut household incomes across the region.','D',-1,'Income (normal good)','Eating out is a normal good. Lower incomes reduce demand for it.'],
 ['Bus rides','A recession shrinks paychecks across the city.','D',1,'Income (inferior good)','Bus rides are an inferior good. With less income, people drive less and ride the bus more, so demand rises.']
].map(r=>({m:r[0],h:r[1],c:r[2],d:r[3],det:r[4],x:r[5]}));
const BOSS=[
 ['Coffee',['A health study says coffee improves memory.','Coffee bean prices jump after a poor harvest.'],[['D',1],['S',-1]]],
 ['Smartphones',['A new chip design makes phones cheaper to build.','Paychecks rise across the country.'],[['S',1],['D',1]]],
 ['Instant ramen',['Paychecks rise across the country.','The ramen factory installs faster machines.'],[['D',-1],['S',1]]],
 ['Pizza in town',['Three new pizza shops open.','The local college closes, and 2,000 students move away.'],[['S',1],['D',-1]]],
 ['Sneakers',['A viral video makes the brand the hottest shoe of the year.','Factory wages rise sharply.'],[['D',1],['S',-1]]],
 ['Hot dog buns',['Hot dogs go on sale at half price.','The price of flour falls.'],[['D',1],['S',1]]],
 ['Gasoline',['Electric cars become much cheaper.','Crude oil prices rise.'],[['D',-1],['S',-1]]],
 ['Butter',['Margarine prices fall by half.','The government gives dairy farmers a new subsidy.'],[['D',-1],['S',1]]]
].map(r=>({m:r[0],hs:r[1],sh:r[2],boss:1}));

const mk=Market.mk;

UNITS[1]=({
 n:1,title:'Market Stall',neon:'#ffd23f',money:true,name:r=>r.m,
 lede:'Every round you run a different stand on market day. Read the headline, figure out which curve moves in <b>your market</b>, name the reason, then price your goods. Price it wrong and the graph shows the shortage or surplus that follows.',
 how:['Pick the shift: which curve moves in your stand\'s market, and which way.','Name the determinant that caused it.','Set your price, then predict what happens to quantity sold.','Rounds 5 and 10 are double-shift rounds: two headlines hit at once.'],
 build(rand){const s=pick(BANK,8,rand),b=shuffle(BOSS,rand).filter(x=>!s.some(y=>y.m===x.m)).slice(0,2);return[s[0],s[1],s[2],s[3],b[0],s[4],s[5],s[6],s[7],b[1]]},
 ticket:r=>`<h3>${esc(r.m)}${r.boss?'<span class="boss">DOUBLE SHIFT</span>':''}</h3>`+
   (r.boss?r.hs.map((h,i)=>`<p class="news"><span>HEADLINE ${i+1}</span>${esc(h)}</p>`).join(''):`<p class="news"><span>NEWS</span>${esc(r.h)}</p>`)+
   `<p class="mk">Your stand sells ${esc(mk(r))}. The graph shows the <b>market for ${esc(mk(r))}</b>. How does ${r.boss?'this news':'this headline'} change it?</p>`,
 steps:Market.steps,
 visual:Market.visual
});
}
