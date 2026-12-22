const $=id=>document.getElementById(id);
const usd=n=>"$"+Math.round(n).toLocaleString("en-US");

/* ---------- router ---------- */
const views=[...document.querySelectorAll("[data-view]")];
function show(name,scrollId){
  if(!views.some(v=>v.dataset.view===name)) name="home";
  views.forEach(v=>v.hidden=v.dataset.view!==name);
  document.querySelectorAll("#mainNav a").forEach(a=>a.dataset.go===name?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  $("mainNav").classList.remove("open");$("menuBtn").setAttribute("aria-expanded","false");
  if(scrollId) requestAnimationFrame(()=>$(scrollId).scrollIntoView({behavior:"smooth"}));
  else window.scrollTo(0,0);
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-go],[data-scroll]");if(!a)return;
  e.preventDefault();
  const go=a.dataset.go||"home";
  if(a.dataset.type)$("wType").value=a.dataset.type;
  try{history.replaceState(null,"","#"+(a.dataset.scroll||go))}catch(_){}
  show(go,a.dataset.scroll);
});
$("menuBtn").onclick=()=>{const o=$("mainNav").classList.toggle("open");$("menuBtn").setAttribute("aria-expanded",o)};
const h=location.hash.slice(1);
if(h==="privacy"||h==="terms") location.replace("/"+h); // old in-page links moved to their own pages
const hEl=h&&!views.some(v=>v.dataset.view===h)&&document.getElementById(h),hView=hEl&&hEl.closest("[data-view]");
hView?show(hView.dataset.view,h):show(h||"home"); // #firm-paid etc. open their page, then scroll

/* ---------- live phone scenarios (sample numbers) ---------- */
const pmt=(rate,n,pv)=>rate===0?pv/n:pv*rate/(1-Math.pow(1+rate,-n));
const S={
  car:{ws:"P",q:"Can I afford this car?",label:"Car price",min:10000,max:80000,step:1000,val:32000,fmt:usd,
    run(v){const gross=6000,down=v*.2,pay=pmt(.069/12,48,v-down),ins=150,share=(pay+ins)/gross;
      return{big:usd(pay),sub:"per month · 20% down, 4 years, 6.9% APR",
        verdict:share<=.10?["v-good","Fits the 20/4/10 rule"]:share<=.15?["v-warn","Stretch: over 10% of income"]:["v-bad","Over budget"],
        rows:[["Down payment",usd(down)],["Payment + insurance",usd(pay+ins)],["Share of $6,000 gross",(share*100).toFixed(1)+"%"]],
        coach:share<=.10?"Nice. Car costs stay under 10% of your gross income, so your savings goal is safe.":"Try a price near "+usd(v*.10/share)+" or a bigger down payment to get back under 10% of income.",
        formula:"payment = r·L ÷ (1 − (1+r)^−48), guardrail: (payment + insurance) ≤ 10% of gross income"}}},
  loan:{ws:"P",q:"When are my student loans gone?",label:"Monthly payment",min:350,max:1500,step:25,val:500,fmt:usd,
    run(v){const bal=32000,r=.055/12;let b=bal,m=0,int=0;while(b>0&&m<600){const i=b*r;int+=i;b=b+i-v;m++}
      const base=Math.log(1-bal*r/350)/-Math.log(1+r);const saved=Math.max(0,Math.round(base-m));
      const d=new Date(2026,10+m,1);
      return{big:d.toLocaleString("en-US",{month:"short",year:"numeric"}),sub:"debt-free date · $32,000 at 5.5%",
        verdict:m<=60?["v-good",m+" months to go"]:m<=120?["v-warn",m+" months to go"]:["v-bad",m+" months to go"],
        rows:[["Total interest",usd(int)],["Months saved vs $350/mo",String(saved)],["Payoff time",(m/12).toFixed(1)+" years"]],
        coach:"Every extra $100 a month moves your date up. At "+usd(v)+" you finish "+saved+" months sooner than the minimum.",
        formula:"month by month: balance = balance × (1 + 5.5%/12) − payment, until balance ≤ 0"}}},
  million:{ws:"B",q:"How can I make my first $1 million?",fmt:usd,
    models:[
      {name:"Consulting",label:"Price per client / year",min:2000,max:50000,step:500,val:12000,unit:"clients",cogs:0.45,cac:1500,fixed:120000,costNote:"consultant pay, tools, insurance",typical:"15–30%"},
      {name:"App or software",label:"Price per user / year",min:10,max:200,step:5,val:60,unit:"subscribers",cogs:0.3,cac:25,fixed:200000,costNote:"developers, hosting, app store fees",typical:"often negative early, 10–25% at scale"},
      {name:"Online store",label:"Price per order",min:10,max:300,step:5,val:45,unit:"orders",cogs:0.55,cac:12,fixed:80000,costNote:"product, shipping, payment fees",typical:"5–15%"},
      {name:"Real estate rentals",label:"Rent per door / year",min:6000,max:36000,step:500,val:18000,unit:"rental doors",cogs:0.8,cac:0,fixed:10000,costNote:"mortgage, taxes, insurance, repairs, vacancy",typical:"10–20% cash flow"},
      {name:"Restaurant",label:"Average check per guest",min:8,max:80,step:1,val:22,unit:"guests",cogs:0.62,cac:1,fixed:250000,costNote:"food, staff, rent",typical:"3–9%"},
      {name:"Food truck",label:"Average order",min:6,max:30,step:1,val:14,unit:"orders",cogs:0.7,cac:0.5,fixed:120000,costNote:"food, staff, fuel, permits",typical:"6–15%"},
      {name:"Retail shop",label:"Average sale",min:10,max:200,step:5,val:40,unit:"sales",cogs:0.6,cac:3,fixed:250000,costNote:"inventory, staff, rent",typical:"2–10%"},
      {name:"Marketing agency",label:"Retainer per client / year",min:6000,max:120000,step:1000,val:36000,unit:"clients",cogs:0.55,cac:2500,fixed:200000,costNote:"staff, software, office",typical:"10–20%"},
      {name:"Online course or coaching",label:"Price per student",min:50,max:3000,step:25,val:500,unit:"students",cogs:0.08,cac:200,fixed:100000,costNote:"platform, ads, content",typical:"30–50%"},
      {name:"Contractor or trades",label:"Average job",min:200,max:15000,step:100,val:3500,unit:"jobs",cogs:0.65,cac:150,fixed:150000,costNote:"materials, crew, trucks, licensing",typical:"10–20%"},
      {name:"Cleaning service",label:"Price per client / year",min:1000,max:10000,step:100,val:3600,unit:"clients",cogs:0.65,cac:200,fixed:120000,costNote:"cleaners, supplies, insurance, vans",typical:"10–20%"},
      {name:"Salon or barbershop",label:"Average visit",min:20,max:200,step:5,val:45,unit:"visits",cogs:0.55,cac:5,fixed:250000,costNote:"stylist commission, products, rent",typical:"8–15%"},
      {name:"Gym or fitness studio",label:"Membership per year",min:300,max:3000,step:60,val:720,unit:"members",cogs:0.35,cac:60,fixed:400000,costNote:"trainers, equipment, rent",typical:"10–20%"},
      {name:"Trucking",label:"Rate per load",min:800,max:6000,step:100,val:2500,unit:"loads",cogs:0.82,cac:50,fixed:100000,costNote:"fuel, drivers, maintenance, insurance, truck notes",typical:"2–6%"},
      {name:"Childcare",label:"Tuition per child / year",min:6000,max:25000,step:500,val:12000,unit:"children",cogs:0.65,cac:150,fixed:220000,costNote:"teachers, licensing, building",typical:"5–15%"},
      {name:"Photography or creative",label:"Price per project",min:200,max:8000,step:100,val:2000,unit:"projects",cogs:0.45,cac:200,fixed:120000,costNote:"second shooters, editing, gear, travel",typical:"20–35%"}],
    run(v,m){const units=Math.ceil(1e6/v),cogs=1e6*m.cogs,mkt=units*m.cac,exp=cogs+mkt+m.fixed,profit=1e6-exp,
      perSale=v*(1-m.cogs)-m.cac,needProfit=perSale>0?Math.ceil((1e6+m.fixed)/perSale):Infinity;
      return{big:units.toLocaleString("en-US")+" "+m.unit,sub:"to reach $1M in revenue in a year · "+Math.ceil(units/12).toLocaleString("en-US")+" a month",
        verdict:profit>=200000?["v-good",Math.round(profit/1e4)+"% margin: strong"]:profit>0?["v-warn",Math.round(profit/1e4)+"% margin: thin"]:["v-bad","Costs eat the $1M"],
        rows:[["Expenses to get there",usd(exp)],["Marketing to win them",m.cac?usd(mkt)+" ("+usd(m.cac)+" each)":"Financing, not ads"],["Profit you keep",usd(profit)]],
        coach:(m.name.startsWith("Real estate")?"You'd need "+units+" doors earning "+usd(v)+" each. Most investors get there over years, one property at a time. ":"At "+usd(v)+" you need about "+Math.ceil(units/12).toLocaleString("en-US")+" new "+m.unit+" a month. ")+(isFinite(needProfit)?"To keep $1M after "+m.costNote+", you'd need about "+needProfit.toLocaleString("en-US")+".":"Raise your price first: each sale costs more than it earns.")+" Typical margin for this type: "+m.typical+".",
        formula:m.unit+" needed = $1,000,000 ÷ price; expenses = "+(m.cogs*100)+"% cost of sales + "+usd(m.cac)+" to win each + "+usd(m.fixed)+" fixed (sample "+m.name.toLowerCase()+" model)"}}},
  runway:{ws:"B",q:"How long until my business runs out of cash?",label:"Income coming in each month",min:0,max:30000,step:500,val:0,fmt:usd,
    run(v){const cash=60000,exp=18000,burn=exp-v,m=burn>0?cash/burn:Infinity,d=new Date(2026,9+Math.floor(isFinite(m)?m:0),1);
      return{big:isFinite(m)?m.toFixed(1)+" months":"Cash is growing",sub:isFinite(m)?"of runway · cash lasts until about "+d.toLocaleString("en-US",{month:"short",year:"numeric"}):"income covers your $18,000 in monthly expenses",
        verdict:!isFinite(m)||m>=6?["v-good","You're going to be okay"]:m>=3?["v-warn","Plan your next 90 days"]:["v-bad","Act this month"],
        rows:[["Cash in the bank",usd(cash)],["Monthly expenses",usd(exp)],["Net burn per month",burn>0?usd(burn):"$0"]],
        coach:!isFinite(m)?"You're covering your costs. Anything above $18,000 a month adds to your cushion.":m>=6?"With "+usd(v)+" coming in you have "+m.toFixed(1)+" months of cash. That's a healthy cushion.":"With "+usd(v)+" coming in, cash runs out in "+m.toFixed(1)+" months. Cutting $3,000 in expenses or collecting overdue invoices buys about "+(cash/Math.max(burn-3000,1)-m).toFixed(1)+" more months.",
        formula:"runway (months) = cash ÷ (monthly expenses − monthly income); sample: $60,000 cash, $18,000 expenses"}}},
  scorp:{ws:"B",q:"Should I elect S-corp?",label:"Net profit",min:30000,max:250000,step:5000,val:90000,fmt:usd,
    run(v){const salary=v*.6,se=.153*.9235*v,fica=.153*salary,cost=2500,save=se-fica-cost;
      return{big:usd(Math.max(save,0)),sub:"estimated yearly tax savings",
        verdict:save>5000?["v-good","Worth a CPA review"]:save>0?["v-warn","Small savings"]:["v-bad","Probably not yet"],
        rows:[["Reasonable salary (60%)",usd(salary)],["Self-employment tax now",usd(se)],["Payroll + extra costs",usd(fica+cost)]],
        coach:save>5000?"At this profit an S-corp could save real money. Send this scenario to your CPA to confirm salary.":"Savings are thin at this profit level once payroll and filing costs are counted.",
        formula:"savings ≈ 15.3% × 92.35% × profit − 15.3% × salary − $2,500 costs (ignores wage cap, QBI, state tax)"}}},
  hire:{ws:"B",q:"Can I hire my first employee?",label:"Hourly wage",min:15,max:40,step:1,val:22,fmt:v=>"$"+v+"/hr",
    run(v){const monthly=v*2080*1.12/12,profit=11000,share=monthly/profit;
      return{big:usd(monthly),sub:"true monthly cost · 40 hrs/wk + ~12% employer taxes",
        verdict:share<=.4?["v-good","Profit covers it"]:share<=.6?["v-warn","Tight: plan for ramp-up"]:["v-bad","Not yet"],
        rows:[["Annual cost",usd(monthly*12)],["Share of $11,000 monthly profit",(share*100).toFixed(0)+"%"],["Profit left each month",usd(profit-monthly)]],
        coach:share<=.4?"You can carry this hire. Keep 3 months of their cost in reserve while they ramp up.":"Consider part-time to start, or raise prices first. Try a lower wage to compare.",
        formula:"monthly cost = wage × 2,080 hrs × 1.12 ÷ 12, compared to average monthly profit"}}},
  okay:{ws:"P",q:"Am I going to be okay?",label:"Emergency savings",min:0,max:12,step:.5,val:2.5,fmt:v=>v+" months",
    run(v){const dti=24,rate=8,sScore=Math.min(v/6,1)*40,dScore=dti<=20?30:dti<=36?22:dti<=43?12:4,rScore=Math.min(rate/15,1)*30,score=Math.round(sScore+dScore+rScore);
      return{big:score+"/100",sub:"BlackWise health score · sample profile",
        verdict:score>=75?["v-good","You're in good shape"]:score>=55?["v-warn","Okay, with one weak spot"]:["v-bad","Let's build a cushion"],
        rows:[["Emergency fund",v+" of 6 months"],["Debt-to-income",dti+"%"],["Saving rate",rate+"% of pay"]],
        coach:v>=6?"Yes. You could cover six months of bills, your debt is manageable, and you save every month.":"You're going to be okay. Your debt is manageable. The one gap is savings: growing it to 6 months would cover a job loss or big repair.",
        formula:"score = savings (months ÷ 6, max 40) + debt-to-income (max 30) + saving rate (÷ 15%, max 30)"}}},
  friends:{ws:"P",q:"Can I go hang out with my friends?",label:"What the plan costs",min:0,max:200,step:5,val:45,fmt:usd,
    run(v){const left=85,days=4,after=left-v;
      return{big:usd(Math.max(after,0)),sub:"left in your fun money until payday ("+days+" days)",
        verdict:after>=20?["v-good","Go have fun"]:after>=0?["v-warn","Yes, but that's the week"]:["v-bad","Over this week's budget"],
        rows:[["Fun money left this week",usd(left)],["This plan",usd(v)],["Bills due before payday","Covered"]],
        coach:after>=20?"Go. Your bills are covered and you'll still have "+usd(after)+" left for the week.":after>=0?"You can go. It uses most of this week's fun money, so keep the rest of the week low-key.":"This plan is "+usd(-after)+" over. Try a cheaper spot, or wait "+days+" days until payday.",
        formula:"safe to spend = fun budget left this week − plan cost (bills before payday already set aside)"}}},
  retire:{ws:"P",q:"How much should I save for retirement to lower my taxes?",label:"401(k) per year",min:0,max:24500,step:500,val:6000,fmt:usd,
    run(v){const inc=85000,rate=.22,saved=v*rate,match=inc*.05;
      return{big:usd(saved),sub:"less federal tax this year · $85k salary, 22% bracket",
        verdict:v>=match?["v-good","Getting the full 5% match"]:["v-warn","Leaving match money on the table"],
        rows:[["Taxable income",usd(inc-v)],["Real cost to your paycheck",usd(v-saved)],["Employer match (5%)",usd(Math.min(v,match))]],
        coach:v>=match?"Each extra $1,000 you defer saves about $220 in tax now. A Roth or HSA could also help. Ask your CPA which fits.":"Put in at least "+usd(match)+" a year to get your full employer match. That's free money before any tax savings.",
        formula:"tax saved ≈ pre-tax contribution × 22% marginal rate (federal only, 2026 limit $24,500)"}}},
  cut:{ws:"P",q:"What do I need to cut to reach my investing goal?",label:"Goal by age 60",min:100000,max:2000000,step:25000,val:750000,fmt:usd,
    run(v){const r=.07/12,n=30*12,need=v*r/(Math.pow(1+r,n)-1),now=300,gap=Math.max(0,need-now),flex=410+96+260;
      return{big:usd(gap),sub:"to cut each month · age 30 today, 7% average return",
        verdict:gap===0?["v-good","Already on track"]:gap<=flex?["v-warn","Doable with cuts"]:["v-bad","Needs more income too"],
        rows:[["Invest each month",usd(need)],["Investing now",usd(now)],["Flexible spending found",usd(flex)]],
        coach:gap===0?"You're on track. Keep investing $300 a month and let time do the work.":gap<=flex?"Start with dining out ($410/mo) and subscriptions ($96/mo). Cutting "+usd(gap)+" gets you to "+usd(v)+" by 60.":"Cuts alone won't close this gap. Pair them with a raise, side income, or a later target date.",
        formula:"monthly needed = goal × r ÷ ((1 + r)^360 − 1), r = 7%/12; cut = needed − current investing"}}},
  compare:{ws:"B",q:"How does my business compare to others in my area?",label:"Your net profit margin",min:0,max:30,step:1,val:11,fmt:v=>v+"%",
    run(v){const med=9,pct=Math.round(100/(1+Math.exp(-(v-med)/3.2)));
      return{big:pct+"th",sub:"percentile · sample peers: landscaping, Hampton Roads",
        verdict:pct>=75?["v-good","Top quarter"]:pct>=40?["v-warn","Middle of the pack"]:["v-bad","Below most peers"],
        rows:[["Your margin",v+"%"],["Area median (sample)",med+"%"],["Profit per $100k sales",usd(v*1000)]],
        coach:pct>=75?"You keep more of each dollar than most local peers. Protect it as you grow.":"Peers at the median keep "+med+"% of revenue. Labor and pricing are the usual gaps. Try the pricing question next.",
        formula:"percentile estimated from peer margin distribution (median "+med+"%); live version uses industry benchmarks for your zip"}}},
  price:{ws:"B",q:"How should I price my product or service?",label:"Price per unit",min:30,max:150,step:1,val:60,fmt:usd,
    run(v){const cost=28,fixed=6000,units=250,gm=(v-cost)/v,be=Math.ceil(fixed/(v-cost)),profit=(v-cost)*units-fixed,target=cost/(1-.5);
      return{big:(gm*100).toFixed(0)+"%",sub:"gross margin · $28 cost per unit",
        verdict:gm>=.5?["v-good","Healthy margin"]:gm>=.35?["v-warn","Thin margin"]:["v-bad","Too low to grow"],
        rows:[["Break-even",be+" units / mo"],["Profit at 250 units",usd(profit)],["Price for 50% margin",usd(target)]],
        coach:gm>=.5?"At "+usd(v)+" you cover $6,000 in fixed costs after "+be+" sales. Test a small raise with new customers.":"Pricing near "+usd(target)+" gives you a 50% margin, so there's room for marketing and slow months.",
        formula:"margin = (price − cost) ÷ price; break-even = fixed costs ÷ (price − cost)"}}}
};
let cur="car",ai=true,model=0;
const cfg=s=>s.models?{...s,...s.models[model]}:s;
function render(){
  const s=cfg(S[cur]),v=+$("pRange").value,o=s.run(v,s);
  $("pModels").hidden=!s.models;
  if(s.models&&$("pModels").dataset.for!==cur){$("pModels").innerHTML=s.models.map((m,i)=>`<option value="${i}">${m.name}</option>`).join("");$("pModels").dataset.for=cur}
  if(s.models)$("pModels").value=model;
  $("pQ").textContent=s.q;$("pBig").textContent=o.big;$("pSub").textContent=o.sub;
  $("pVerdict").className="verdict "+o.verdict[0];$("pVerdict").textContent=o.verdict[1];
  $("pRangeLabel").textContent=s.label;$("pRangeOut").textContent=s.fmt(v);
  $("pRows").innerHTML=o.rows.map(r=>`<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join("");
  $("pCoach").querySelector("small").textContent=ai?"BlackWise AI Agent":"How it's worked out";
  $("aiNote").textContent=ai?"AI Agent is on":"AI Agent is off. The math still works.";
  $("pCoachText").textContent=ai?o.coach:o.formula;
}
/* ---------- phone dashboard (sample numbers, laid out like the app's Dashboard tab) ---------- */
const chev='<i>›</i>';
const D={
  P:{title:"Good afternoon, Avery",sub:"Personal",ask:"Ask Avery's AI Agent",cards:`
    <div class="mcard today"><div class="meye">This afternoon · Friday</div><div class="mhead">You have $17 for lunch today</div><div class="mnote">$51 a day across your budget · what's left this month spread over 11 days</div></div>
    <button class="mcard" data-go="cash"><div class="meye">Bank accounts</div><div class="mtitle">Cash on hand ${chev}</div><div class="mval">$4,820</div>
      <div class="mline"><span>Checking ••2231</span><b>$3,140</b></div><div class="mline"><span>Savings ••8810</span><b>$1,680</b></div></button>
    <div class="mcard"><div class="meye">Average month</div><div class="mtitle">Cash flow</div><div class="mval">$1,425 left over</div>
      <div class="mline"><span>Money in</span><b>$4,200</b></div><div class="bar"><i style="width:100%"></i></div>
      <div class="mline"><span>Money out</span><b>$2,775</b></div><div class="bar"><i class="out" style="width:66%"></i></div></div>
    <div class="pair">
      <button class="mcard" data-go="okay"><div class="mtitle">Emergency fund ${chev}</div><div class="mval">3.4 mo</div><div class="mnote">Months your cash covers</div></button>
      <button class="mcard" data-go="loan"><div class="mtitle">Debt ${chev}</div><div class="mval">$22,136</div><div class="mnote">$310/mo minimums</div></button>
    </div>
    <div class="mcard"><div class="meye">Taxes · Sep–Dec 2026</div><div class="mtitle">Tax set-aside</div><div class="mval">$640</div><div class="mnote">Put $640 away by January 15, 2027 for your side income.</div></div>`},
  F:{title:"Good afternoon, Avery",sub:"Family",ask:"Ask Avery's AI Agent",cards:`
    <div class="mcard today"><div class="meye">This afternoon · Friday</div><div class="mhead">Your family has $46 for lunch today</div><div class="mnote">Counted only from accounts you both chose to share</div></div>
    <div class="mcard"><div class="meye">Family</div><div class="mtitle">Cash on hand</div><div class="mval">$5,850</div>
      <div class="mline"><span>Joint checking ••4417 · You</span><b>$3,250</b></div><div class="mline"><span>Bills ••0921 · Sam</span><b>$2,600</b></div></div>
    <button class="mcard" data-go="friends"><div class="meye">This week</div><div class="mtitle">Fun money ${chev}</div><div class="mval">$85 left</div><div class="mnote">Your personal budget stays separate.</div></button>`},
  B:{title:"Rivera Custom Cakes LLC",sub:"Business · Owner",ask:"Ask Rivera Custom Cakes LLC's AI Agent",cards:`
    <div class="mcard"><div class="meye">Last month · November 2026</div><div class="mtitle">Profit and loss</div><div class="mval">$1,840</div>
      <div class="mline"><span>Income</span><b>$2,910</b></div><div class="bar"><i style="width:100%"></i></div>
      <div class="mline"><span>Expenses</span><b>$1,070</b></div><div class="bar"><i class="out" style="width:37%"></i></div></div>
    <button class="mcard" data-go="runway"><div class="meye">Business accounts</div><div class="mtitle">Cash runway ${chev}</div><div class="mval">Not burning cash</div>
      <div class="mnote">$6,418 on hand, and money in covers money out in an average month.</div></button>
    <button class="mcard" data-go="million"><div class="meye">Next 13 weeks</div><div class="mtitle">Cash forecast ${chev}</div><div class="mval">$11,258</div><div class="mnote">3 known bills and deposits in the next 30 days.</div></button>
    <button class="mcard" data-go="scorp"><div class="meye">Taxes · Sep–Dec 2026</div><div class="mtitle">Set aside for taxes ${chev}</div><div class="mval">$1,502</div></button>`}
};
let ws="P",range="1M";
function head(w){const d=D[w];$("hTitle").textContent=d.title;$("hSub").textContent=d.sub;$("askPh").textContent=d.ask}
function pane(id){["dashPane","askPane","cashPane"].forEach(p=>$(p).hidden=p!==id);
  $("askBar").hidden=id==="cashPane";
  $("tabDash").classList.toggle("on",id!=="askPane");$("tabCoach").classList.toggle("on",id==="askPane");
  if(id!=="askPane")document.querySelectorAll(".ask").forEach(b=>b.setAttribute("aria-pressed","false"))}
function dash(w){
  if(w)ws=w;
  ["P","F","B"].forEach(k=>$("ws"+k).setAttribute("aria-pressed",k===ws));
  head(ws);$("dCards").innerHTML=D[ws].cards;$("dashPane").scrollTop=0;
}
/* Cash graph: a seeded walk that ends at today's $4,820, one line per range */
const RANGES={"1W":[8,"Past week",.012],"1M":[31,"Past month",.02],"3M":[46,"Past 3 months",.035],"1Y":[53,"Past year",.06],"ALL":[60,"All time",.07]};
function walk(n,vol,seed){let x=seed,out=[4820];const rnd=()=>(x=(x*16807)%2147483647)/2147483647;
  for(let i=1;i<n;i++)out.unshift(out[0]*(1+(rnd()-.56)*vol*2.2));return out}
function chart(){
  const [n,when,vol]=RANGES[range],pts=walk(n,vol,n*97+13),lo=Math.min(...pts),hi=Math.max(...pts),pad=(hi-lo||1)*.15,W=280,H=110;
  const X=i=>i/(n-1)*W,Y=v=>(hi+pad-v)/(hi-lo+pad*2)*H,first=pts[0],last=pts[n-1],up=last>=first,col=up?"#2FC39A":"#F06A4A";
  const line=pts.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join("");
  $("cChart").innerHTML=`<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".25"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${Y(first).toFixed(1)}" y2="${Y(first).toFixed(1)}" stroke="#8A94A6" stroke-opacity=".35" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>
    <path d="${line}L${W} ${H}L0 ${H}Z" fill="url(#cg)"/>
    <path d="${line}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  const dv=last-first;
  $("cBig").textContent="$4,820";
  $("cDelta").innerHTML=`<b style="color:${col}">${dv>=0?"+":"−"}${usd(Math.abs(dv))} (${(Math.abs(dv)/first*100).toFixed(1)}%)</b> <span>${when}</span>`;
  document.querySelectorAll("#cPills button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.r===range));
}
$("wsP").onclick=()=>dash("P");$("wsF").onclick=()=>dash("F");$("wsB").onclick=()=>dash("B");
$("dCards").onclick=e=>{const c=e.target.closest("[data-go]");if(!c)return;
  if(c.dataset.go==="cash"){chart();pane("cashPane")}else pick(c.dataset.go)};
$("cPills").onclick=e=>{const b=e.target.closest("button");if(b){range=b.dataset.r;chart()}};
const goDash=()=>{dash();pane("dashPane")};
document.querySelectorAll("[data-back]").forEach(b=>b.onclick=goDash);
$("tabDash").onclick=goDash;
$("tabCoach").onclick=()=>pick(S[cur].ws===(ws==="B"?"B":"P")?cur:(ws==="B"?"million":"okay"));
$("askBar").onclick=()=>$("tabCoach").click();
let toastT;
document.querySelectorAll("[data-later]").forEach(b=>b.onclick=()=>{const t=$("pToast");
  t.textContent=b.dataset.later+" is in the app. Try a full demo below.";t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)});

function pick(key){
  pane("askPane");
  if(key!==cur)model=0;cur=key;const s=cfg(S[key]),r=$("pRange");
  r.min=s.min;r.max=s.max;r.step=s.step;r.value=s.val;
  document.querySelectorAll(".ask").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===key));
  if(s.ws==="B"?ws!=="B":ws==="B")ws=s.ws;
  head(ws);$("askPane").scrollTop=0;
  render();
}
$("asks").onclick=e=>{const b=e.target.closest(".ask");if(b)pick(b.dataset.s)};
$("pRange").oninput=render;
$("pModels").onchange=e=>{model=+e.target.value;pick(cur)};
function setAI(on){ai=on;["aiSwitch","aiSwitch2"].forEach(id=>$(id).setAttribute("aria-checked",on));$("aiLabel2").textContent=on?"AI Agent is on":"AI Agent is off. Scenarios still work.";render()}
$("aiSwitch").onclick=()=>setAI(!ai);$("aiSwitch2").onclick=()=>setAI(!ai);
render();dash("P");pane("dashPane");

/* rotating question under the home headline: one question every 3.5s, pauses on hover/focus, when the tab is hidden,
   and for people who ask for less motion; picking a question below shows it up top and stops the rotation */
(function(){
  const qs=[...document.querySelectorAll("#rot .rot-q")],box=$("rot").closest(".rot");let i=0,held=false,stopped=false;
  const show=n=>{qs.forEach((q,k)=>{const on=k===n;q.hidden=false;q.classList.toggle("on",on)});i=n};
  show(0);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  ["mouseenter","focusin"].forEach(e=>box.addEventListener(e,()=>held=true));
  ["mouseleave","focusout"].forEach(e=>box.addEventListener(e,()=>held=false));
  setInterval(()=>{if(!held&&!stopped&&!document.hidden)show((i+1)%qs.length)},3500);
  $("asks").addEventListener("click",e=>{const b=e.target.closest(".ask"),n=b&&qs.findIndex(q=>q.dataset.s===b.dataset.s);if(n>=0){stopped=true;show(n)}});
})();

/* ---------- pricing (from the app's plan catalog) ---------- */
// Fallback until the server answers (same as the catalog's list prices; Books on sale since Nov 30, 2026).
// The "coming soon" line under the Books plans starts hidden and comes back only if the server says Books is off.
let price={trial_days:14,free_ai_monthly:20,books_available:true,plans:{personal:{monthly:12.99,annual:99},side_hustle:{monthly:24.99,annual:219},
  business_connect:{monthly:49,annual:null,extra_entity:19},business_books:{monthly:99,annual:null,extra_entity:35},business_books_pro:{monthly:149,annual:null,extra_entity:45}}},year=false;
const money=n=>"$"+(Number.isInteger(n)?n:n.toFixed(2));
function bill(y){
  year=y;$("bMonth").setAttribute("aria-pressed",!y);$("bYear").setAttribute("aria-pressed",y);
  document.querySelectorAll("[data-mo-note]").forEach(el=>el.hidden=!y);
  if(!price)return;
  document.querySelectorAll("[data-p]").forEach(el=>{const p=price.plans[el.dataset.p];if(!p)return;
    const u=el.parentNode.querySelector("[data-u]");if(u)u.hidden=p.monthly==null;
    if(p.monthly==null){el.textContent="Coming soon";return}
    const yr=y&&p.annual!=null&&!("mo" in el.dataset);el.textContent=money(yr?p.annual:p.monthly);if(u)u.textContent=yr?"/ yr":"/ mo"});
  // Annual view: what the yearly price works out to a month, so the two views compare at a glance
  document.querySelectorAll("[data-yr]").forEach(el=>{const p=price.plans[el.dataset.yr],on=y&&p&&p.annual!=null;
    el.hidden=!on;if(on)el.textContent=money(p.annual/12)+" a month, paid yearly"});
  document.querySelectorAll("[data-x]").forEach(el=>{const p=price.plans[el.dataset.x];if(p&&p.extra_entity!=null)el.textContent=money(p.extra_entity)});
  document.querySelectorAll("[data-xl]").forEach(el=>{const p=price.plans[el.dataset.xl];el.hidden=!p||p.extra_entity==null});
  const shop=(price.addons||{}).addon_shop;if(shop)document.querySelectorAll("[data-shop]").forEach(el=>{const v=shop[el.dataset.shop];
    if(v!=null)el.textContent=["monthly","extra_calendar"].includes(el.dataset.shop)?money(v):v});
  document.querySelectorAll("[data-trial]").forEach(el=>el.textContent=price.trial_days);
  document.querySelectorAll("[data-ai]").forEach(el=>el.textContent=price.free_ai_monthly);
  document.querySelectorAll("[data-books-wait]").forEach(el=>el.hidden=!!price.books_available);
}
$("bMonth").onclick=()=>bill(false);$("bYear").onclick=()=>bill(true);
fetch("https://api.blackwiseai.com/pricing").then(r=>r.ok?r.json():null).then(p=>{if(p&&p.plans){price=p;bill(year)}}).catch(()=>{});

/* ---------- Supabase (same project as the app) ---------- */
const SB_URL="https://mblqcxpecqcevkpgvmde.supabase.co";
const SB_KEY="sb_publishable_OeMhgBWDWAjZrbvIeoy34A_F2x6d-vh";
let sb=null;try{sb=window.supabase.createClient(SB_URL,SB_KEY)}catch(_){}
const say=(el,t,ok)=>{el.textContent=t;el.className="msg "+(ok?"ok":"err")};

let mode="in";
function setMode(m){mode=m;$("tIn").setAttribute("aria-pressed",m==="in");$("tUp").setAttribute("aria-pressed",m==="up");
  $("aSubmit").textContent=m==="in"?"Log in":"Create account";$("aPass").autocomplete=m==="in"?"current-password":"new-password";$("aMsg").textContent=""}
// New accounts start in the app, which asks the 18+ question and Personal or Business before anything else.
$("tIn").onclick=()=>setMode("in");$("tUp").onclick=()=>{location.href="https://app.blackwiseai.com/sign-in?mode=signup"};
function signedIn(user){$("authForm").hidden=!!user;$("signedIn").hidden=!user;if(user)$("who").textContent=user.email}
$("authForm").addEventListener("submit",async e=>{
  e.preventDefault();const m=$("aMsg");
  if(!sb)return say(m,"Login isn't available in this preview. It works once the site is live on blackwiseai.com.");
  const email=$("aEmail").value.trim(),password=$("aPass").value;
  try{
    const r=mode==="in"?await sb.auth.signInWithPassword({email,password})
      :await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+"/#login"}});
    if(r.error)return say(m,r.error.message);
    if(mode==="up"&&!r.data.session)return say(m,"Check your email to confirm your account.",true);
    signedIn(r.data.user);
  }catch(_){say(m,"Couldn't reach the login server. Check your connection and try again.")}
});
$("aReset").onclick=async()=>{const m=$("aMsg"),email=$("aEmail").value.trim();
  if(!email)return say(m,"Enter your email first, then tap Forgot password.");
  if(!sb)return say(m,"Password reset works once the site is live.");
  try{const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+"/#login"});
    r.error?say(m,r.error.message):say(m,"Reset link sent. Check your email.",true)}catch(_){say(m,"Couldn't reach the login server.")}};
$("aOut").onclick=async()=>{try{await sb.auth.signOut()}catch(_){}signedIn(null)};
if(sb)sb.auth.getSession().then(({data})=>signedIn(data.session?.user)).catch(()=>{});

$("waitForm").addEventListener("submit",async e=>{
  e.preventDefault();const m=$("wMsg");
  try{
    if(!sb)throw 0;
    const {error}=await sb.from("waitlist").insert({email:$("wEmail").value.trim(),interest:$("wType").value});
    if(error&&error.code!=="23505")throw error;
    say(m,"You're on the list. We'll email you when it's ready.",true);e.target.reset();
  }catch(_){say(m,"We couldn't save your spot just now. Please try again in a minute.")}
});
