/* =====================================================================
   STATE DEPLOYMENT AND VIDEO WALLS   (December 2026)
     • #/deploy   Bring Rescue4040 to your state: any state, province,
                  region or county in any African country picks the parts
                  it needs, sets the pace its budget allows (fast, steady,
                  gradual, or "fit to my yearly budget"), sees the timeline
                  and yearly spend, and signs up. The request reaches the
                  Team inbox.
     • #/wall     The video wall. Every entity has one:
                    - the Parent Dispatch Centre sees every country and state
                    - a country view sees all its states
                    - each state sees its own board
                  Pick a layout (2×2, 3×3, 4×4), pick the screens, go full
                  screen on the wall's controller PC.
     • Launch kit (#/countries): administrators add a state or province
       centre, then track its deployment and set its video wall.
   How it fits together: each state or province is a centre with its own
   dispatch board (as Lagos is). Countries and the Parent Dispatch Centre
   are views that roll their centres up. Administrators see every board;
   a state's staff see their own.
   Prices: placeholders in US dollars in R4_DEPLOY below, editable in the
   Admin Portal price editor (#/prices).
   ===================================================================== */

/* states, provinces, regions or counties we list; other countries type theirs */
const R4_SUBDIV={
  NG:["State",["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"]],
  GH:["Region",["Ahafo","Ashanti","Bono","Bono East","Central","Eastern","Greater Accra","North East","Northern","Oti","Savannah","Upper East","Upper West","Volta","Western","Western North"]],
  KE:["County",["Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River","Tharaka-Nithi","Trans-Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot"]],
  ZA:["Province",["Eastern Cape","Free State","Gauteng","KwaZulu-Natal","Limpopo","Mpumalanga","North West","Northern Cape","Western Cape"]],
  RW:["Province",["Kigali City","Eastern Province","Northern Province","Southern Province","Western Province"]],
  CM:["Region",["Adamawa","Centre","East","Far North","Littoral","North","Northwest","South","Southwest","West"]],
  SN:["Region",["Dakar","Diourbel","Fatick","Kaffrine","Kaolack","Kédougou","Kolda","Louga","Matam","Saint-Louis","Sédhiou","Tambacounda","Thiès","Ziguinchor"]]};
const r4subLabel=iso=>(R4_SUBDIV[iso]||["State, province or region"])[0];
const r4slug=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const r4stateId=(iso,sub)=>iso.toLowerCase()+"-"+r4slug(sub);
const r4centreSub=c=>c.config.sub||(c.id==="ng-lagos"?"Lagos":c.config.city);

/* a new centre for a state or province */
function r4presetState(iso,sub){const c=r4presetCentre(iso);if(!c)return null;if(!sub)return c;
  c.id=r4stateId(iso,sub);c.name=sub+" Dispatch Centre";c.config.sub=sub;c.config.level="state";c.config.deployment={phase:1,status:{},pace:"steady"};return c}

/* the parts of a deployment: [id, phase, name, what it is, setup $, monthly $, can have more than one, required, unit] */
const R4_DPHASES=[
  [1,"Connect","Live on 4040 within weeks. Calls from your state are answered at the Parent Dispatch Centre.",R4C.lemon],
  [2,"Respond","Drones, responders, hospitals and 4040 Heroes on the ground in your state.",R4C.yellow],
  [3,"Command","Your own State Dispatch Centre and video wall, linked to the parent.",R4C.orange],
  [4,"Extend","Every local area, waterway and highway inside the 12-minute promise.",R4C.red]];
const R4_DMODS=[
  ["shortcode",1,"4040 live in your state","Calls and texts to 4040 from your state reach the Parent Dispatch Centre and are answered in your languages.",5000,1500,0,1,""],
  ["liaison",1,"State liaison desk","A seat for your emergency agency at the Parent Dispatch Centre, with your state's board on a remote video wall view.",2000,800,0,0,""],
  ["drones",2,"Drone hub","A launch pad with two drones (surveillance and AED carrier), pilots and maintenance.",45000,3000,1,0,"hub"],
  ["responders",2,"Responder network","Ambulance, fire, tow and marine partners vetted, trained and linked to the Responder app.",8000,500,0,0,""],
  ["hospitals",2,"Hospital links","Partner hospitals on the Hospital portal, ready for pre-arrival alerts.",5000,300,0,0,""],
  ["heroes",2,"4040 Heroes","Community first responders trained and equipped, in groups of 100.",2500,200,1,0,"group of 100"],
  ["centre",3,"State Dispatch Centre","Dispatcher desks, phone and radio systems, backup power and connectivity, in a building you provide.",60000,2500,0,0,""],
  ["wall",3,"Video wall","A 3×3 video wall for drone feeds, the live map and the incident queue, linked to the Parent Dispatch Centre.",35000,400,0,0,""],
  ["team",3,"24/7 dispatch team","Dispatchers and supervisors on four shifts, trained and certified by Rescue4040.",0,12000,0,0,""],
  ["lga",4,"Local area drone hubs","More drone hubs, so every local government area is inside the 12-minute promise.",45000,3000,1,0,"hub"],
  ["airmarine",4,"Air and marine standby","Helicopter and boat partners on standby for waterways, highways and remote areas.",0,8000,0,0,""]];
const R4_DEPLOY=Object.fromEntries(R4_DMODS.map(m=>[m[0],{setup:m[4],monthly:m[5]}]));
const R4_DPACE=[["fast","Fast","All phases within 12 months",12],["steady","Steady","Phases spread over 24 months",24],["gradual","Gradual","Phases spread over 36 months",36],["budget","Fit my budget","Start each phase when the yearly budget allows",0]];
const R4_DSTART={shortcode:1,liaison:1,drones:1,responders:1,hospitals:1,heroes:2,centre:1,wall:1,team:1,lga:2,airmarine:1};

/* the plan: when each phase starts, what it costs, spend per year */
function r4deployPlan(sel,price,pace,budget){
  const ph=R4_DPHASES.map(([n,name,,col])=>{const mods=R4_DMODS.filter(m=>m[1]===n&&(sel[m[0]]||0)>0);
    return{n,name,col,mods,setup:mods.reduce((a,m)=>a+price[m[0]].setup*sel[m[0]],0),monthly:mods.reduce((a,m)=>a+price[m[0]].monthly*sel[m[0]],0),start:null}}).filter(p=>p.mods.length);
  let warn="";
  if(pace==="budget"){
    /* a phase starts once the money saved covers its setup and the budget can keep paying its running costs */
    const A=(+budget||0)/12;let cash=0,run=0,blocked=null;
    for(let m=0;m<72&&!blocked;m++){cash+=A-run;const p=ph.find(x=>x.start===null);if(!p)break;
      if(run+p.monthly>A){blocked=p;break}
      if(cash>=p.setup){p.start=m;cash-=p.setup;run+=p.monthly}}
    if(!(+budget>0))warn="Enter your yearly budget to see when each phase can start.";
    else if(blocked)warn="At this budget, "+blocked.name+" and later phases can't start: their running costs would take you past "+r4usd(Math.round(A))+" a month. Raise the yearly budget or choose fewer parts.";
    else if(ph.some(x=>x.start===null))warn="At this budget, some phases start after year six. Raise the yearly budget or choose fewer parts."}
  else{const D=(R4_DPACE.find(x=>x[0]===pace)||R4_DPACE[1])[3];ph.forEach((p,i)=>{p.start=Math.round(i*D/ph.length)})}
  const started=ph.filter(p=>p.start!==null),last=started.length?Math.max(...started.map(p=>p.start)):0,yrs=Math.min(6,Math.max(2,Math.ceil((last+12)/12)));
  const years=[...Array(yrs)].map((_,y)=>started.reduce((a,p)=>{const s=p.start,from=Math.max(s,y*12),to=(y+1)*12;return a+(s>=y*12&&s<to?p.setup:0)+(to>from?(to-from)*p.monthly:0)},0));
  return{phases:ph,years,monthlyFull:ph.reduce((a,p)=>a+p.monthly,0),setupTotal:ph.reduce((a,p)=>a+p.setup,0),warn,horizon:Math.max(12,yrs*12),unreached:ph.filter(p=>p.start===null)}}
const r4when=m=>"Month "+(m+1)+" · Year "+(Math.floor(m/12)+1)+", Q"+(Math.floor((m%12)/3)+1);

/* ---------- #/deploy ---------- */
function R4Deploy(){
  r4useNet();const prices=r4usePrices().deploy,L=r4centres();
  const[iso,setIso]=w.useState("NG"),[sub,setSub]=w.useState(""),[sel,setSel]=w.useState(R4_DSTART),[pace,setPace]=w.useState("steady"),[budget,setBudget]=w.useState(""),[sent,setSent]=w.useState(null),[v,sv]=w.useState({}),[busy,sb]=w.useState(!1);
  const country=R4_AFRICA.find(a=>a[0]===iso)||R4_AFRICA[0],list=(R4_SUBDIV[iso]||[0,null])[1];
  const here=sub?L.find(c=>c.id===r4stateId(iso,sub)||(c.config.iso===iso&&r4centreSub(c)===sub)):null;
  const plan=r4deployPlan(sel,prices,pace,budget);
  const setQ=(id,q)=>setSel(o=>({...o,[id]:Math.max(0,Math.min(50,q))}));
  const planRef=w.useRef(null),formRef=w.useRef(null);
  const set=(n,x)=>sv(o=>({...o,[n]:x}));
  const inp=(n,l,t,req,wide)=>r4h("label",{key:n,className:"r4-label"+(wide?" r4-wide":"")},l,
    t&&t.startsWith("select:")?r4h("select",{className:"r4-input",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)},r4h("option",{value:""},"Choose…"),t.slice(7).split("|").map(o=>r4h("option",{key:o,value:o},o))):
    t==="textarea"?r4h("textarea",{className:"r4-input",rows:3,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}):
    r4h("input",{className:"r4-input",type:t||"text",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}));
  const summary=()=>({country:country[1],[r4subLabel(iso).toLowerCase()]:sub,pace:(R4_DPACE.find(x=>x[0]===pace)||[])[1]+(pace==="budget"?" ($"+(+budget||0).toLocaleString()+" a year)":""),
    parts:R4_DMODS.filter(m=>sel[m[0]]>0).map(m=>m[2]+(m[6]?" × "+sel[m[0]]:"")).join("; "),
    timeline:plan.phases.map(p=>p.name+": "+(p.start===null?"not reached at this budget":r4when(p.start))).join("; "),
    yearly:plan.years.map((y,i)=>"Year "+(i+1)+" $"+Math.round(y).toLocaleString()).join("; "),setup:"$"+plan.setupTotal.toLocaleString(),running:"$"+plan.monthlyFull.toLocaleString()+" a month when complete"});
  const submit=async ev=>{ev.preventDefault();if(!sub){planRef.current&&planRef.current.scrollIntoView({behavior:"smooth",block:"start"});return}sb(!0);
    const data={...v,...summary()},subj="State deployment · "+sub+", "+country[1]+" · "+(v.organisation||"");
    const ref=await r4inboxSend("partner",subj,data,r4lines(data),()=>r4mailto(subj,r4lines(data)+"\n\nSent from rescue4040.com"),!0);
    sb(!1);setSent(ref||"sent")};
  const byCountry=Object.values(L.reduce((a,c)=>{const k=c.config.iso||c.country;(a[k]=a[k]||{iso:c.config.iso,country:c.country,list:[]}).list.push(c);return a},{}));
  const chip=c=>{const st=c.status==="live"?["LIVE",R4C.lemon]:["PHASE "+((c.config.deployment||{}).phase||1),R4C.orange];return r4h("span",{className:"r4-chip",style:{color:st[1],background:st[1]+"22"}},st[0])};

  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"For governments · Across Africa",title:"Bring 4040 to your state,",accent:"at the pace your budget allows.",color:R4C.orange,children:"Any state, province, region or county in any African country can join Rescue4040. Start small and go live on 4040 within weeks, answered from the Parent Dispatch Centre. Then add drones, responders, your own dispatch centre and video wall as your budget allows. Every step plugs into the same network."}),

    r4sec(e.jsx(jd,{color:R4C.orange,children:"How your state joins"}),r4h2("Four phases. Start with one."),
      r4h("div",{className:"grid sm:grid-cols-2 lg:grid-cols-4 gap-4"},R4_DPHASES.map(([n,name,b,col])=>r4h("div",{key:n,className:"p-6 rounded-2xl bg-[#111]",style:{border:"1.5px solid "+col+"66"}},
        r4h("span",{className:"r4-chip",style:{color:col,background:col+"22"}},"PHASE "+n),r4h("h3",{className:"text-2xl mt-3 mb-2"},name),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b),
        r4h("ul",{className:"r4-feat",style:{marginTop:12,marginBottom:0}},R4_DMODS.filter(m=>m[1]===n).map(m=>r4h("li",{key:m[0]},r4h("span",{style:{color:col}},"•"),m[2]))))))),

    r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-center"},
      r4h("div",null,e.jsx(jd,{color:R4C.lemon,children:"One network"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-4"},"Every state plugs into the Parent Dispatch Centre."),
        r4h("p",{className:"text-[#B8B8B8]"},"Each state gets its own dispatch board and its own video wall. Every board also rolls up to a national view for the country and to the Parent Dispatch Centre, which sees the whole network on its wall."),
        r4h("p",{className:"text-[#B8B8B8] m-0"},"Until your state has its own centre (Phase 3), the Parent Dispatch Centre answers your calls. Afterwards it backs you up: overflow on busy nights, cover during outages, and help in a disaster.")),
      r4h("div",{className:"r4-tree"},
        r4h("div",{className:"r4-node",style:{borderColor:R4C.red}},r4h("b",null,"Parent Dispatch Centre"),r4h("small",null,"Pan-African · sees every country and state · video wall")),
        r4h("div",{className:"r4-tree-row"},[["Nigeria","National view"],["Ghana","National view"],["Kenya","National view"]].map(([c,s])=>r4h("div",{key:c,className:"r4-node",style:{borderColor:R4C.yellow}},r4h("b",null,c),r4h("small",null,s)))),
        r4h("div",{className:"r4-tree-row"},["Lagos","Rivers","FCT Abuja","Greater Accra","Ashanti","Nairobi"].map(s=>r4h("div",{key:s,className:"r4-node r4-node-sm",style:{borderColor:R4C.lemon}},r4h("b",null,s),r4h("small",null,"State centre · wall"))))))),

    r4h("div",{ref:planRef,style:{scrollMarginTop:80}},
    r4sec(e.jsx(jd,{color:R4C.orange,children:"Plan your deployment"}),r4h2("Choose your state, the parts and the pace."),
      r4h("div",{className:"r4-form",style:{maxWidth:760}},
        r4h("label",{className:"r4-label"},"Country",r4h("select",{className:"r4-input",value:iso,onChange:ev=>{setIso(ev.target.value);setSub("")}},R4_AFRICA.map(a=>r4h("option",{key:a[0],value:a[0]},r4flag(a[0])+" "+a[1])))),
        r4h("label",{className:"r4-label"},r4subLabel(iso),list?r4h("select",{className:"r4-input",value:sub,onChange:ev=>setSub(ev.target.value)},r4h("option",{value:""},"Choose…"),list.map(s=>r4h("option",{key:s,value:s},s)))
          :r4h("input",{className:"r4-input",value:sub,placeholder:"Type your state, province or region",onChange:ev=>setSub(ev.target.value)}))),
      sub?r4h("p",{className:"text-sm",style:{marginTop:12,color:here?(here.status==="live"?R4C.lemon:R4C.orange):"#B8B8B8"}},here?(here.status==="live"?sub+" is already live on Rescue4040. You can still add more parts.":sub+" is already deploying (phase "+((here.config.deployment||{}).phase||1)+"). Add parts or change the pace below."):sub+", "+country[1]+" has not joined yet. Plan it below."):null,

      r4h("div",{className:"grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-start",style:{marginTop:28}},
        r4h("div",{className:"grid gap-3"},R4_DPHASES.map(([n,name,,col])=>r4h("div",{key:n,className:"r4-dphase",style:{borderColor:col+"55"}},
          r4h("p",{className:"r4-k",style:{color:col,margin:"0 0 6px"}},"Phase "+n+" · "+name),
          R4_DMODS.filter(m=>m[1]===n).map(m=>{const q=sel[m[0]]||0,on=q>0,p=prices[m[0]];return r4h("div",{key:m[0],className:"r4-dmod"+(on?" on":"")},
            r4h("label",{className:"r4-dmod-main"},r4h("input",{type:"checkbox",checked:on,disabled:!!m[7],onChange:ev=>setQ(m[0],ev.target.checked?1:0)}),
              r4h("span",null,r4h("b",null,m[2],m[7]?r4h("small",{className:"r4-muted",style:{fontWeight:400,marginLeft:6}},"needed to join"):null),r4h("span",{className:"r4-muted",style:{display:"block",fontSize:13}},m[3]))),
            r4h("span",{className:"r4-dmod-cost"},r4h("b",null,p.setup?r4usd(p.setup)+(m[6]?" each":""):"No setup fee"),r4h("small",null,r4usd(p.monthly)+" a month"+(m[6]?" each":""))),
            m[6]&&on?r4h("span",{className:"r4-qty"},r4h("button",{type:"button","aria-label":"Fewer",onClick:()=>setQ(m[0],q-1)},"−"),r4h("b",null,q+" "+(q>1?m[8].replace(/^(\w+)/,"$1s"):m[8])),r4h("button",{type:"button","aria-label":"More",onClick:()=>setQ(m[0],q+1)},"+")):null)})))),

        r4h("div",{className:"r4-dsum"},
          r4h("p",{className:"r4-k",style:{margin:"0 0 10px"}},"Your pace"),
          r4h("div",{className:"grid grid-cols-2 gap-2"},R4_DPACE.map(([k,l,d])=>r4h("button",{key:k,type:"button",className:"r4-pace"+(pace===k?" on":""),onClick:()=>setPace(k)},r4h("b",null,l),r4h("small",null,d)))),
          pace==="budget"?r4h("label",{className:"r4-label",style:{marginTop:12}},"Your yearly budget (US dollars)",r4h("span",{className:"r4-price-in"},r4h("i",null,"$"),r4h("input",{className:"r4-input",type:"number",min:0,value:budget,placeholder:"e.g. 250000",onChange:ev=>setBudget(ev.target.value)}))):null,
          r4h("div",{className:"r4-gantt",style:{marginTop:18}},
            plan.phases.map(p=>r4h("div",{key:p.n,className:"r4-gantt-row"},r4h("span",null,"Phase "+p.n+" · "+p.name),
              r4h("span",{className:"r4-gantt-track"},p.start===null?r4h("em",null,"Not reached at this budget"):r4h("i",{style:{left:(p.start/plan.horizon*100)+"%",background:p.col}})),
              r4h("small",null,p.start===null?"—":"Month "+(p.start+1)))),
            r4h("div",{className:"r4-gantt-axis"},[...Array(plan.horizon/12)].map((_,i)=>r4h("span",{key:i},"Year "+(i+1))))),
          plan.warn?r4h("p",{className:"text-sm",style:{color:R4C.orange,marginTop:12}},plan.warn):null,
          r4h("div",{className:"r4-lines",style:{marginTop:16}},
            r4h("div",{className:"r4-line r4-line-head",style:{gridTemplateColumns:"1fr 1fr"}},r4h("span",null,"Year"),r4h("span",null,"Spend")),
            plan.years.map((y,i)=>r4h("div",{key:i,className:"r4-line",style:{gridTemplateColumns:"1fr 1fr"}},r4h("span",null,"Year "+(i+1)),r4h("b",null,r4usd(Math.round(y)))))),
          r4h("ul",{className:"r4-feat",style:{marginTop:14}},
            r4h("li",null,r4h("b",{className:"text-white",style:{minWidth:140}},"Setup, all phases"),r4h("span",null,r4usd(plan.setupTotal))),
            r4h("li",null,r4h("b",{className:"text-white",style:{minWidth:140}},"Running, when complete"),r4h("span",null,r4usd(plan.monthlyFull)+" a month"))),
          r4h("p",{className:"r4-muted",style:{fontSize:12}},"Placeholder prices in US dollars, before local taxes, and confirmed in your agreement. Paid through Linilis in your currency. Running costs start when each phase starts."),
          r4h("button",{type:"button",className:"r4-btn r4-btn-block",style:{background:R4C.orange,marginTop:8},onClick:()=>formRef.current&&formRef.current.scrollIntoView({behavior:"smooth",block:"start"})},"Sign up "+(sub||"your state")))))),

    r4h("div",{ref:formRef,style:{scrollMarginTop:80}},
    r4sec(e.jsx(jd,{color:R4C.orange,children:"Sign up"}),r4h2(sub?"Sign up "+sub+".":"Sign up your state."),
      sent?r4h("div",{className:"r4-sheet",style:{borderColor:R4C.lemon,maxWidth:760}},r4h("div",{className:"r4-done"},r4h("div",{className:"r4-tick",style:{background:R4C.lemon}},"✓"),r4h("h3",null,"Thank you. Your plan has reached the Rescue4040 team."),
          sent!=="sent"?r4h("p",{className:"r4-muted"},"Your reference is ",r4h("b",{className:"r4-ref"},sent),"."):null,
          r4h("ol",{className:"r4-steps"},["We call within two working days to walk through your plan.","We visit your state and agree the parts, the pace and the price in a memorandum of understanding.","Phase 1 goes live: 4040 calls from your state reach the Parent Dispatch Centre.","Each later phase starts when you are ready and funded. Your board and video wall join the network as they are built."].map(x=>r4h("li",{key:x},x))),
          r4h("button",{type:"button",className:"r4-mini",onClick:()=>setSent(null)},"Plan another state"))):
      r4h("form",{onSubmit:submit,className:"r4-sheet r4-form",style:{borderColor:"#2A2A2A",maxWidth:"none"}},
        r4h("p",{className:"r4-wide text-sm text-[#D8D8D8] m-0"},sub?"Signing up "+sub+", "+country[1]+": "+plan.phases.length+" phase"+(plan.phases.length>1?"s":"")+", "+(R4_DPACE.find(x=>x[0]===pace)||[])[1].toLowerCase()+" pace, "+r4usd(plan.setupTotal)+" setup.":"Choose your "+r4subLabel(iso).toLowerCase()+" in the planner above first."),
        inp("organisation","Government or agency","text",1),inp("body","Type","select:State or provincial government|Emergency management agency|Ministry of Health|Local government|National government|Other",1),
        inp("name","Your name","text",1),inp("title","Your title","text",1),inp("email","Email","email",1),inp("phone","Phone or WhatsApp","tel",1),
        inp("start","Preferred start","select:As soon as possible|Next quarter|Next budget year|Not sure yet",1),inp("budgetNote","Budget status","select:Approved|In this year's budget|For next year's budget|Not yet",1),
        inp("message","Anything else we should know","textarea",0,1),
        r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},"No commitment. We reply within two working days."),
          r4h("button",{type:"submit",className:"r4-btn",disabled:busy,style:{background:R4C.orange}},busy?"Sending…":"Send our plan"))))),

    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Where we are"}),r4h2("States already on the network."),
      r4h("div",{className:"grid sm:grid-cols-2 lg:grid-cols-3 gap-4"},byCountry.map(g=>r4h("div",{key:g.country,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},
        r4h("h3",{className:"text-xl mb-3"},r4flag(g.iso)+" "+g.country),
        r4h("ul",{className:"r4-feat",style:{margin:0}},g.list.map(c=>r4h("li",{key:c.id,style:{justifyContent:"space-between"}},r4h("span",{className:"text-white"},r4centreSub(c)),chip(c))))))))
  )}

/* ---------- the video wall · #/wall ---------- */
const R4_SCREENS=[["map","Live map"],["queue","Incident queue"],["kpi","Today at a glance"],["units","Units"],["hospitals","Hospitals"],["drone1","Drone feed 1"],["drone2","Drone feed 2"],["drone3","Drone feed 3"],["drone4","Drone feed 4"],["caller","Caller live video"],["parent","Link to parent centre"]];
const R4_WALLDEF={"2x2":["map","queue","drone1","kpi"],"3x3":["map","queue","kpi","drone1","drone2","units","drone3","hospitals","parent"],"4x4":["map","queue","kpi","units","drone1","drone2","drone3","drone4","hospitals","caller","parent","map","queue","kpi","drone1","drone2"]};
const R4_WALL_KEY="rescue4040-walls";
function r4wallCfg(c){let loc={};try{loc=JSON.parse(localStorage.getItem(R4_WALL_KEY)||"{}")}catch{}const g=(c&&c.config.wall)||loc[c?c.id:"_"]||{};const grid=g.grid||"3x3";const n=+grid[0]*+grid[0];const s=(g.screens||R4_WALLDEF[grid]).slice(0,n);while(s.length<n)s.push(R4_WALLDEF[grid][s.length]||"kpi");return{grid,screens:s}}

function r4stats(S){if(!S)return null;const inc=(S.incidents||[]).filter(i=>i.status!=="closed"),u=S.units||[];
  return{active:inc.length,critical:inc.filter(i=>/1|critical/i.test(String(i.priority))).length,today:(S.incidents||[]).filter(i=>Date.now()-(+new Date(i.createdAt)||0)<864e5).length,units:u.length,free:u.filter(x=>x.status==="available").length,hospitals:(S.hospitals||[]).length,inc,unitsList:u,hospList:S.hospitals||[]}}

function R4Wall(){
  const N=r4useNet(),{state:S}=Ls(),L=r4centres(),admin=r4canManage();
  const own=r4live()&&R4NET.staff?R4NET.centre:"ng-lagos";
  const[scope,setScope]=w.useState(admin?"network":"c:"+own),[snaps,setSnaps]=w.useState({}),[editing,setEditing]=w.useState(!1),[cfgV,setCfgV]=w.useState(0),[clock,setClock]=w.useState(Date.now());
  const boxRef=w.useRef(null);
  w.useEffect(()=>{const t=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(t)},[]);
  /* live: read every board this user may see, every 15 seconds */
  w.useEffect(()=>{if(!r4live()||!R4NET.sb||!r4isStaff())return;let stop=!1;
    const load=async()=>{const{data}=await R4NET.sb.from("ops_snapshots").select("centre,state,updated_at");if(!stop&&data)setSnaps(Object.fromEntries(data.map(r=>[r.centre,r])))};
    load();const t=setInterval(load,15000);return()=>{stop=!0;clearInterval(t)}},[N.status]);
  const stateOf=id=>id===own||(!r4live()&&id==="ng-lagos")?S:(snaps[id]||{}).state;
  const centre=scope.startsWith("c:")?L.find(c=>c.id===scope.slice(2)):null;
  const countryIso=scope.startsWith("n:")?scope.slice(2):null;
  const kids=scope==="network"?L:countryIso?L.filter(c=>c.config.iso===countryIso):[];
  const countries=[...new Set(L.map(c=>c.config.iso))];
  const title=centre?r4centreSub(centre)+" · "+centre.country:countryIso?(R4_AFRICA.find(a=>a[0]===countryIso)||[0,countryIso])[1]+" · National view":"Rescue4040 Parent Dispatch Centre";
  const cfg=centre?r4wallCfg(centre):null;
  const saveWall=async g=>{if(!centre)return;if(r4live()&&admin){await r4saveCentre({...centre,config:{...centre.config,wall:g}},!1)}else{let loc={};try{loc=JSON.parse(localStorage.getItem(R4_WALL_KEY)||"{}")}catch{}loc[centre.id]=g;try{localStorage.setItem(R4_WALL_KEY,JSON.stringify(loc))}catch{}}setCfgV(x=>x+1)};
  const full=()=>{const el=boxRef.current;if(!el)return;document.fullscreenElement?document.exitFullscreen():el.requestFullscreen&&el.requestFullscreen().catch(()=>{})};

  const centreTile=c=>{const st=r4stats(stateOf(c.id)),dep=c.config.deployment||{},live=c.status==="live",col=live?(st&&st.free===0&&st.active?R4C.red:R4C.lemon):R4C.orange;
    return r4h("button",{key:c.id,type:"button",className:"r4-tile r4-tile-centre",style:{borderColor:col},onClick:()=>setScope("c:"+c.id)},
      r4h("div",{className:"r4-tile-head"},r4h("b",null,r4flag(c.config.iso)+" "+r4centreSub(c)),r4h("span",{className:"r4-chip",style:{color:col,background:col+"22"}},live?"LIVE":"PHASE "+(dep.phase||1))),
      st?r4h("div",{className:"r4-tile-nums"},[["Active",st.active],["Critical",st.critical],["Units free",st.free+"/"+st.units],["Today",st.today]].map(([k,n])=>r4h("span",{key:k},r4h("b",null,n),r4h("small",null,k))))
        :r4h("p",{className:"r4-muted",style:{fontSize:13,margin:"auto 0"}},live?"Waiting for this board's data…":"Deploying. Calls are answered at the Parent Dispatch Centre."),
      r4h("small",{className:"r4-muted"},"Open this wall →"))};

  const screen=(k,i)=>{const st=r4stats(stateOf(centre.id))||r4stats({}),lab=(R4_SCREENS.find(x=>x[0]===k)||[k,k])[1],m=centre.config.map||{lat:0,lng:0};
    const body=k==="map"?r4h("svg",{viewBox:"0 0 160 90",className:"r4-wall-map"},r4h("rect",{width:160,height:90,fill:"#0B0B0E"}),[...Array(8)].map((_,j)=>r4h("line",{key:j,x1:j*20,y1:0,x2:j*20,y2:90,stroke:"#1a1a1a"})),
        st.inc.map(x=>{const lat=(x.location||{}).lat,lng=(x.location||{}).lng;if(lat==null)return null;const X=80+(lng-m.lng)/.3*80,Y=45-(lat-m.lat)/.18*45;return r4h("circle",{key:x.id,cx:Math.max(3,Math.min(157,X)),cy:Math.max(3,Math.min(87,Y)),r:2.6,fill:/1|critical/i.test(String(x.priority))?R4C.red:R4C.yellow})}),
        r4h("circle",{cx:80,cy:45,r:1.6,fill:"#fff"}))
      :k==="queue"?r4h("ul",{className:"r4-wall-list"},st.inc.slice(0,6).map(x=>r4h("li",{key:x.id},r4h("b",null,x.id),r4h("span",null,(x.type||"")+" · "+String((x.location||{}).address||"").slice(0,28)),r4h("i",null,x.status))),st.inc.length?null:r4h("li",{style:{display:"block"}},r4h("span",{className:"r4-muted"},"No active emergencies")))
      :k==="kpi"?r4h("div",{className:"r4-tile-nums"},[["Active",st.active],["Critical",st.critical],["Today",st.today],["Units free",st.free+"/"+st.units]].map(([a,n])=>r4h("span",{key:a},r4h("b",null,n),r4h("small",null,a))))
      :k==="units"?r4h("ul",{className:"r4-wall-list"},st.unitsList.slice(0,6).map(u=>r4h("li",{key:u.id},r4h("b",null,u.id),r4h("span",null,String(u.name||"").slice(0,26)),r4h("i",{style:{color:u.status==="available"?R4C.lemon:R4C.orange}},u.status))))
      :k==="hospitals"?r4h("ul",{className:"r4-wall-list r4-wall-list-h"},st.hospList.slice(0,6).map(h=>r4h("li",{key:h.id||h.name},r4h("b",null,String(h.name||"").slice(0,24)),r4h("span",null,"ER "+((h.beds||{}).er??"—")+" · ICU "+((h.beds||{}).icu??"—")),r4h("i",{style:{color:h.accepting===!1?R4C.red:R4C.lemon}},h.accepting===!1?"full":"open"))))
      :k.startsWith("drone")||k==="caller"?r4h("div",{className:"r4-wall-feed"},r4h("span",{className:"r4-wall-rec"},"● "+(k==="caller"?"CALLER":"DRN-0"+k.slice(-1))),r4h("p",null,k==="caller"?"Caller live video appears here when a caller shares their camera.":"Feed connects when the drone is in the air."))
      :r4h("div",{className:"r4-wall-feed"},r4h("p",null,"Linked to the Rescue4040 Parent Dispatch Centre"),r4h("small",{className:"r4-muted"},"Overflow, night cover and disaster support"));
    return r4h("div",{key:i,className:"r4-tile"},r4h("div",{className:"r4-tile-head"},r4h("b",null,lab),editing?r4h("select",{className:"r4-input",style:{height:28,padding:"0 6px",fontSize:12,maxWidth:150},value:k,onChange:ev=>{const s=[...cfg.screens];s[i]=ev.target.value;saveWall({grid:cfg.grid,screens:s})}},R4_SCREENS.map(([v,l])=>r4h("option",{key:v,value:v},l))):null),body)};

  const sum=kids.map(c=>r4stats(stateOf(c.id))).filter(Boolean);
  return r4h("section",{className:"mx-auto max-w-[1600px] px-4 sm:px-6 py-8"},
    r4h("div",{className:"r4-wall-bar"},
      r4h("div",null,r4h("p",{className:"r4-k",style:{color:R4C.red,margin:0}},"Video wall"),r4h("h1",{className:"text-2xl sm:text-3xl tracking-tight m-0"},title)),
      r4h("div",{className:"flex flex-wrap gap-2 items-center"},
        r4h("select",{className:"r4-input",style:{maxWidth:300},value:scope,onChange:ev=>{setScope(ev.target.value);setEditing(!1)},"aria-label":"Which wall"},
          admin?r4h("option",{value:"network"},"Parent Dispatch Centre · whole network"):null,
          admin?r4h("optgroup",{label:"National views"},countries.map(i=>r4h("option",{key:i,value:"n:"+i},r4flag(i)+" "+((R4_AFRICA.find(a=>a[0]===i)||[0,i])[1])))):null,
          r4h("optgroup",{label:"State and city centres"},L.filter(c=>admin||c.id===own).map(c=>r4h("option",{key:c.id,value:"c:"+c.id},r4flag(c.config.iso)+" "+r4centreSub(c))))),
        centre?r4h("select",{className:"r4-input",style:{maxWidth:110},value:cfg.grid,onChange:ev=>saveWall({grid:ev.target.value,screens:R4_WALLDEF[ev.target.value]}),"aria-label":"Layout"},["2x2","3x3","4x4"].map(g=>r4h("option",{key:g,value:g},g.replace("x","×")))):null,
        centre?r4h("button",{type:"button",className:"r4-mini",style:{height:44},onClick:()=>setEditing(!editing)},editing?"Done":"Choose screens"):null,
        r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red,height:44},onClick:full},"Full screen"))),
    r4h("div",{ref:boxRef,className:"r4-wall"},
      r4h("div",{className:"r4-wall-top"},r4h("b",null,title),r4h("span",null,new Date(clock).toLocaleTimeString("en-GB")),
        !centre?r4h("span",null,kids.length+" centres · "+sum.reduce((a,s)=>a+s.active,0)+" active · "+sum.reduce((a,s)=>a+s.critical,0)+" critical"):null,
        r4training()?r4h("span",{style:{color:R4C.orange}},"Training data"):null),
      centre?r4h("div",{className:"r4-wall-grid",style:{"--g":+cfg.grid[0]}},cfg.screens.map(screen))
        :r4h("div",{className:"r4-wall-grid",style:{"--g":Math.min(4,Math.max(2,Math.ceil(Math.sqrt(kids.length||1))))}},
          kids.length?kids.map(centreTile):r4h("p",{className:"r4-muted"},"No centres yet."))),
    r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:12}},"Run this page full screen on the video wall's controller PC. "+(admin?"The Parent Dispatch Centre sees every board; tap a tile to open that state's wall.":"You see your own centre's wall.")+(r4live()?" Other boards refresh every 15 seconds.":" In training mode only the Lagos board has live data; other centres show their deployment status.")))}

/* ---------- launch kit tabs: deployment and video wall ---------- */
function R4DeployTab({c,setG}){
  const d=c.config.deployment||{phase:1,status:{},pace:"steady"},up=(k,v)=>setG("deployment",{...d,[k]:v}),stv=d.status||{};
  return r4h("div",{className:"grid gap-3"},
    r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"Track this state's deployment. The current phase shows on its card, on the Bring 4040 to your state page and on the Parent Dispatch Centre's wall."),
    r4h("div",{className:"r4-form"},
      r4h("label",{className:"r4-label"},"Current phase",r4h("select",{className:"r4-input",value:d.phase||1,onChange:ev=>up("phase",+ev.target.value)},R4_DPHASES.map(([n,name])=>r4h("option",{key:n,value:n},n+" · "+name)))),
      r4h("label",{className:"r4-label"},"Agreed pace",r4h("select",{className:"r4-input",value:d.pace||"steady",onChange:ev=>up("pace",ev.target.value)},R4_DPACE.map(([k,l,dd])=>r4h("option",{key:k,value:k},l+" · "+dd)))),
      r4h("label",{className:"r4-label"},"Yearly budget (US dollars)",r4h("input",{className:"r4-input",type:"number",value:d.budget||"",onChange:ev=>up("budget",ev.target.value)})),
      r4h("label",{className:"r4-label"},"Agreement signed on",r4h("input",{className:"r4-input",type:"date",value:d.signed||"",onChange:ev=>up("signed",ev.target.value)}))),
    R4_DMODS.map(m=>r4h("div",{key:m[0],className:"r4-checkrow"+(stv[m[0]]==="done"?" on":"")},
      r4h("span",{className:"r4-chip",style:{color:R4_DPHASES[m[1]-1][3],background:R4_DPHASES[m[1]-1][3]+"22"}},"P"+m[1]),r4h("span",null,m[2]),
      r4h("select",{className:"r4-input",style:{marginLeft:"auto",maxWidth:160,height:34,padding:"0 8px"},value:stv[m[0]]||"",onChange:ev=>up("status",{...stv,[m[0]]:ev.target.value})},
        [["","Not in plan"],["planned","Planned"],["doing","In progress"],["done","Done"]].map(([k,l])=>r4h("option",{key:k,value:k},l))))))}

function R4WallTab({c,setG}){
  const g=r4wallCfg(c),set=x=>setG("wall",x);
  return r4h("div",{className:"grid gap-3"},
    r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"The layout of this centre's video wall. Staff open it at Video wall; the Parent Dispatch Centre sees this centre as one tile on its wall."),
    r4h("div",{className:"flex flex-wrap gap-2"},["2x2","3x3","4x4"].map(k=>r4h("button",{key:k,type:"button",className:"r4-tab"+(g.grid===k?" r4-tab-on":""),onClick:()=>set({grid:k,screens:R4_WALLDEF[k]})},k.replace("x","×")+" · "+(+k[0])**2+" screens"))),
    r4h("div",{className:"r4-wall-grid r4-wall-mini",style:{"--g":+g.grid[0]}},g.screens.map((s,i)=>r4h("select",{key:i,className:"r4-input",value:s,onChange:ev=>{const n=[...g.screens];n[i]=ev.target.value;set({grid:g.grid,screens:n})},"aria-label":"Screen "+(i+1)},R4_SCREENS.map(([v,l])=>r4h("option",{key:v,value:v},l))))),
    r4h("a",{href:jt("wall"),className:"r4-mini",style:{justifySelf:"start",display:"inline-flex",alignItems:"center"}},"Open the video wall"))}
