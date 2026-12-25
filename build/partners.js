/* =====================================================================
   7. TEAM INBOX, COVER MY PARENTS, TRUST & COMPLIANCE, PARTNER CENTRE
   December 2026.
   • Every form on the site, and every plan sign-up, lands in the Team
     inbox (#/inbox) through submit_message() in Supabase. If that fails,
     the old route (the visitor's email app, to support@rescue4040.com)
     takes over, so nothing is lost.
   • #/parents   Cover my parents: diaspora plan, paid in the child's currency
   • #/trust     Trust & compliance: for regulators, agencies and auditors
   • #/partners  Partner centre, with a partner walk-through that runs on
                 training data in the visitor's own browser
   ===================================================================== */
const R4_OFFICE={line:"Greenland Estate, Lekki, Lagos, Nigeria",short:"Greenland Estate, Lekki, Lagos",map:"https://www.google.com/maps?q=Greenland+Estate,+Lekki,+Lagos"};
const R4_EMAIL="support@rescue4040.com";

/* ---------- team inbox: sending ---------- */
function r4inboxSend(kind,subject,data,text,fallback,quiet){
  const d=data||{},pick=(...ks)=>{for(const k of ks){const v=d[k];if(typeof v==="string"&&v.trim())return v.trim()}return""};
  const p={kind,subject:String(subject||"Message").slice(0,200),name:pick("name","fullName","contactPerson","yourName","childName"),email:pick("email","yourEmail","workEmail"),phone:pick("phone","whatsapp","phoneNumber"),body:JSON.parse(JSON.stringify(d,(k,v)=>typeof File!=="undefined"&&v instanceof File?v.name:v)),text:String(text||"").slice(0,8000),page:(window.location.hash||"#/").slice(0,80)};
  if(!R4NET.sb){fallback&&fallback();return Promise.resolve(null)}
  return R4NET.sb.rpc("submit_message",{p}).then(({data:ref,error})=>{
    if(error||!ref){fallback&&fallback();return null}
    quiet||ms.success("Sent to the Rescue4040 team.","Your reference is "+ref+". We reply from "+R4_EMAIL+".");
    return ref},()=>{fallback&&fallback();return null})}
const r4mailto=(subject,text)=>{window.location.href=`mailto:${R4_EMAIL}?subject=${encodeURIComponent("Rescue4040: "+subject)}&body=${encodeURIComponent(text)}`};
const r4lines=d=>Object.entries(d||{}).filter(([,v])=>v!==""&&v!==null&&v!==void 0&&v!==!1).map(([k,v])=>`${k}: ${typeof v==="object"?JSON.stringify(v):v}`).join("\n");
/* plan sign-ups from the existing plan portal */
function r4inboxSub(rec){if(!rec)return;r4inboxSend("subscription",(rec.code||"")+" · "+rec.plan+" · "+rec.ref,{ref:rec.ref,segment:rec.seg,plan:rec.plan,price:rec.price,...rec.data},"New plan request from the website.",null,!0)}

/* ---------- partner walk-through (training data on this device) ---------- */
const R4_DEMO_KEY="r4-demo";
const r4demoFlag=()=>{try{return sessionStorage.getItem(R4_DEMO_KEY)==="1"}catch{return!1}};
const r4demo=()=>r4demoFlag()&&!(R4NET.staff&&R4NET.staff.active);
function r4startDemo(route){try{sessionStorage.setItem(R4_DEMO_KEY,"1")}catch{}window.location.hash="#/"+(route||"dispatch");window.location.reload()}
function r4endDemo(){try{sessionStorage.removeItem(R4_DEMO_KEY)}catch{}window.location.hash="#/partners";window.location.reload()}
function R4DemoBar(){r4useNet();if(!r4demo())return null;
  return r4h("div",{className:"r4-demobar"},
    r4h("span",null,r4h("b",null,"Partner walk-through"),"  Training data on this device only. Nothing here reaches the live dispatch board."),
    r4h("span",{className:"r4-demobar-links"},
      [["dispatch","Dispatch"],["responder","Responder"],["hospital-portal","Hospital"],["relief-cases","Relief"],["silent","Silent SOS"]].map(([r,l])=>r4h("a",{key:r,href:jt(r)},l)),
      r4h("button",{type:"button",onClick:r4endDemo},"End walk-through")))}

/* ---------- small building blocks ---------- */
const r4sec=(...ch)=>r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},...ch));
const r4h2=t=>r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},t);
const r4card=(t,b,extra,key)=>r4h("div",{key:key||t,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("h3",{className:"text-lg mb-2"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b),extra);

/* a simple form that goes to the Team inbox */
function R4InboxForm({kind,subject,fields,color,cta,note,done}){
  const[v,sv]=w.useState({}),[ok,sok]=w.useState(null),[busy,sb]=w.useState(!1);
  const set=(n,x)=>sv(o=>({...o,[n]:x}));
  const sub=async ev=>{ev.preventDefault();sb(!0);const subj=typeof subject==="function"?subject(v):subject;const text=r4lines(v);
    const ref=await r4inboxSend(kind,subj,v,text,()=>r4mailto(subj,text+"\n\nSent from rescue4040.com"),!0);sb(!1);sok(ref||"email")};
  if(ok)return r4h("div",{className:"r4-desk-card",style:{borderColor:color}},
    r4h("div",{className:"r4-tick",style:{background:color}},"✓"),
    r4h("h3",{className:"text-2xl mb-2"},"Thank you. We have it."),
    r4h("p",{className:"r4-muted"},ok==="email"?"Your email app opened with the details. Press Send to deliver them to "+R4_EMAIL+".":["Your reference is ",r4h("b",{className:"r4-ref"},ok),". "+(done||"We reply from "+R4_EMAIL+".")]),
    r4h("button",{type:"button",className:"r4-mini",onClick:()=>{sv({});sok(null)}},"Send another"));
  return r4h("form",{onSubmit:sub,className:"r4-form r4-desk-card",style:{borderColor:color}},
    fields.map(([n,l,t,req])=>t==="check"?r4h("label",{key:n,className:"r4-check r4-wide"},r4h("input",{type:"checkbox",required:!!req,checked:!!v[n],onChange:ev=>set(n,ev.target.checked)}),l):
      r4h("label",{key:n,className:"r4-label"+(t==="textarea"||t.startsWith("multi:")?" r4-wide":"")},l,
        t==="textarea"?r4h("textarea",{className:"r4-input",rows:4,required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}):
        t.startsWith("select:")?r4h("select",{className:"r4-input",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)},r4h("option",{value:""},"Choose…"),t.slice(7).split("|").map(o=>r4h("option",{key:o,value:o},o))):
        t.startsWith("multi:")?r4h("span",{className:"r4-multi"},t.slice(6).split("|").map(o=>{const L=v[n]||[],on=L.includes(o);return r4h("button",{key:o,type:"button",className:"r4-pill"+(on?" on":""),style:on?{background:color,borderColor:color}:null,onClick:()=>set(n,on?L.filter(x=>x!==o):[...L,o])},o)})):
        r4h("input",{className:"r4-input",type:t,required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}))),
    r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},note||"This goes straight to the Rescue4040 team. For emergencies, call or text 4040."),
      r4h("button",{type:"submit",className:"r4-btn",disabled:busy,style:{background:color}},busy?"Sending…":cta||"Send")))}

/* =====================================================================
   COVER MY PARENTS · #/parents
   ===================================================================== */
const R4_PCUR={USD:["$","US dollars"],GBP:["£","British pounds"],EUR:["€","Euros"],CAD:["C$","Canadian dollars"]};
/* placeholder prices, set per currency (not live exchange rates) */
const R4_PPLANS=[
  ["watch","Parent Watch","For one parent",{USD:29,GBP:23,EUR:27,CAD:39},["Full 4040 emergency cover for your parent","A weekly wellbeing call, in their language","My Circle tells you the moment they are identified at a hospital","Their medical profile ready at partner hospitals","Pay from abroad in your currency, through Linilis"]],
  ["care","Parent Care","For up to two parents at one home",{USD:59,GBP:47,EUR:55,CAD:79},["Everything in Parent Watch, for both parents","A daily check-in call at the time they choose","A fall-alert pendant for each parent: one press reaches 4040","If they don’t answer: a second call, then a visit from a 4040 Hero or responder","A short monthly wellbeing note to you"]],
  ["plus","Parent Care Plus","For parents who need more support",{USD:99,GBP:79,EUR:92,CAD:135},["Everything in Parent Care","Priority hospital placement and medical airlift for critical incidents","A named care coordinator you can WhatsApp","Escort to hospital appointments, up to two each quarter","A home safety visit every quarter: falls, gas, wiring and fire"]]];
const R4_ABROAD=["United Kingdom","United States","Canada","Ireland","Germany","Netherlands","Italy","France","Spain","United Arab Emirates","Saudi Arabia","Qatar","South Africa","Ghana","Australia","China","Other"];
const R4_CITIES=[["London","Europe/London"],["Manchester","Europe/London"],["Houston","America/Chicago"],["New York","America/New_York"],["Atlanta","America/New_York"],["Toronto","America/Toronto"],["Dublin","Europe/Dublin"],["Berlin","Europe/Berlin"],["Dubai","Asia/Dubai"],["Johannesburg","Africa/Johannesburg"],["Sydney","Australia/Sydney"]];
const R4_PLANGS=["English","Pidgin","Yoruba","Igbo","Hausa","Edo","Urhobo","Ijaw","Efik","Tiv","Other"];
const r4pfmt=(cur,n)=>R4_PCUR[cur][0]+n;

/* times on the timeline: Lagos time beside the child's city */
function r4lagosAt(hh,mm){const d=new Date(),y=d.getUTCFullYear(),m=d.getUTCMonth(),day=d.getUTCDate();return new Date(Date.UTC(y,m,day,hh-1,mm))}
const r4tz=(dt,tz)=>{try{return new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:tz}).format(dt)}catch{return""}};
const R4_PSCEN={
  well:{label:"All is well",color:R4C.lemon,steps:[[8,0,"Check-in call","Our care team calls Mama at the time she chose, in Yoruba. She answers: she slept well and has taken her morning medicine."],[8,4,"Noted","The call is logged. Nothing more is needed today."],[18,0,"Your note","Once a month you get a short note: how she has been, any concerns she raised, and anything she asked us to tell you."]]},
  noanswer:{label:"No answer",color:R4C.yellow,steps:[[8,0,"Check-in call","No answer."],[8,10,"Second call","No answer again. We try the local contact you named, a neighbour or relative nearby."],[8,15,"You are told","A WhatsApp message reaches you abroad: we can’t reach Mama yet, and someone is on the way. It arrives whatever the hour where you are."],[8,27,"A visit","The nearest 4040 Hero or responder knocks. Mama is well: her phone was charging in another room."],[8,30,"All clear","You get a second message: she is fine, and she says hello."]]},
  pendant:{label:"She presses the pendant",color:R4C.red,steps:[[14,6,"Pendant pressed","Mama slips in the bathroom and presses her pendant. The alert reaches the 4040 Dispatch Centre with the network’s position for the pendant."],[14,7,"Dispatch","A dispatcher speaks to her through the pendant and sends the drone to the scene with the nearest responders."],[14,13,"On scene","The drone report confirms the location. Responders reach her within the 12-minute promise."],[14,40,"At the hospital","She arrives at a partner hospital that is expecting her. Her medical profile is already open."],[14,41,"My Circle","You, abroad, and the family members you chose are told which hospital she is in."]]}};

function R4ParentPortal({plan,cur,bill,onClose}){
  const[p0,,who,prices]=plan,two=p0!=="watch";
  const[v,sv]=w.useState({currency:cur,billing:bill==="year"?"Yearly (two months free)":"Monthly"}),[ok,sok]=w.useState(null),[busy,sb]=w.useState(!1);
  const set=(n,x)=>sv(o=>({...o,[n]:x}));
  const inp=(n,l,t,req,wide)=>r4h("label",{key:n,className:"r4-label"+(wide?" r4-wide":"")},l,
    t&&t.startsWith("select:")?r4h("select",{className:"r4-input",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)},r4h("option",{value:""},"Choose…"),t.slice(7).split("|").map(o=>r4h("option",{key:o,value:o},o))):
    t==="textarea"?r4h("textarea",{className:"r4-input",rows:2,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}):
    r4h("input",{className:"r4-input",type:t||"text",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}));
  const price=r4pfmt(v.currency||cur,prices[v.currency||cur]);
  const sub=async ev=>{ev.preventDefault();sb(!0);
    const ref="RP-"+Date.now().toString(36).toUpperCase().slice(-6);
    const rec={ref,seg:"parents",code:"B2C",plan:plan[1],price:price+"/month",at:new Date().toISOString(),status:"Awaiting a call to your parents",data:v};
    try{localStorage.setItem(r4subsKey,JSON.stringify([rec,...r4subs()].slice(0,40)))}catch{}
    const text=r4lines({ref,plan:plan[1],price:price+" a month",...v});
    await r4inboxSend("parents","Cover my parents · "+plan[1]+" · "+ref,{ref,plan:plan[1],price:price+" a month",...v},text,()=>r4mailto("Cover my parents · "+plan[1]+" · "+ref,text+"\n\nSent from rescue4040.com"),!0);
    sb(!1);sok(rec)};
  return r4h("div",{className:"r4-modal",role:"dialog","aria-modal":"true","aria-label":"Cover my parents: "+plan[1],onClick:ev=>{ev.target===ev.currentTarget&&onClose()}},
    r4h("div",{className:"r4-sheet",style:{borderColor:R4C.orange}},
      r4h("div",{className:"r4-sheet-head"},r4h("div",null,r4h("span",{className:"r4-chip",style:{color:R4C.orange,background:R4C.orange+"22"}},"Cover my parents"),r4h("h2",{className:"r4-sheet-title"},plan[1]),r4h("p",{className:"r4-muted"},who," · ",price," a month")),
        r4h("button",{type:"button",className:"r4-x","aria-label":"Close",onClick:onClose},"×")),
      ok?r4h("div",{className:"r4-done"},r4h("div",{className:"r4-tick",style:{background:R4C.orange}},"✓"),r4h("h3",null,"Your parents are almost covered"),
          r4h("p",{className:"r4-muted"},"Your reference is ",r4h("b",{className:"r4-ref"},ok.ref),". Keep it for your records."),
          r4h("ol",{className:"r4-steps"},["Our care team calls your parents to introduce ourselves, in their language, and to confirm they are happy to be covered.","You get a secure Linilis payment link in "+R4_PCUR[v.currency||cur][1]+".","Cover starts the moment payment is confirmed. "+(two?"The pendants are delivered and set up at their home, and the daily calls begin.":"The weekly calls begin.")].map(x=>r4h("li",{key:x},x))),
          r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.orange},onClick:onClose},"Done")):
      r4h("form",{onSubmit:sub,className:"r4-form"},
        r4h("p",{className:"r4-k r4-wide",style:{color:R4C.orange,margin:0}},"About you"),
        inp("yourName","Your full name","text",1),inp("country","Country you live in","select:"+R4_ABROAD.join("|"),1),
        inp("email","Your email","email",1),inp("whatsapp","Your WhatsApp number (with country code)","tel",1),
        r4h("p",{className:"r4-k r4-wide",style:{color:R4C.orange,margin:"10px 0 0"}},two?"First parent":"Your parent"),
        inp("parent1","Name","text",1),inp("parent1Phone","Their phone number","tel",1),
        inp("parent1Language","Language for check-in calls","select:"+R4_PLANGS.join("|"),1),inp("parent1Age","Age","number"),
        two?[r4h("p",{key:"h2",className:"r4-k r4-wide",style:{color:R4C.orange,margin:"10px 0 0"}},"Second parent (optional)"),inp("parent2","Name"),inp("parent2Phone","Their phone number","tel"),inp("parent2Language","Language for check-in calls","select:"+R4_PLANGS.join("|")),inp("parent2Age","Age","number")]:null,
        r4h("p",{className:"r4-k r4-wide",style:{color:R4C.orange,margin:"10px 0 0"}},"Their home and care"),
        inp("town","Town or area in Nigeria","text",1),inp("landmark","A landmark near the home (no map pin needed)","text"),
        inp("localContact","A local contact we can call (name and phone)","text"),
        inp("callTime",two?"Best time for the daily call (Lagos time)":"Best day and time for the weekly call","select:"+(two?"7:00 am|8:00 am|10:00 am|12:00 noon|4:00 pm|6:00 pm":"Monday morning|Wednesday morning|Friday morning|Saturday morning|Sunday after church|Sunday afternoon"),1),
        inp("health","Health notes for the care team (optional)","textarea",0,1),
        inp("currency","Pay in","select:USD|GBP|EUR|CAD",1),inp("billing","Billing","select:Monthly|Yearly (two months free)",1),
        r4h("label",{className:"r4-check r4-wide"},r4h("input",{type:"checkbox",required:!0}),"My parents know about this cover and are happy to receive our calls. We will confirm this with them before cover starts."),
        r4h("label",{className:"r4-check r4-wide"},r4h("input",{type:"checkbox",required:!0}),"I agree that Rescue4040 may use these details to set up cover and to respond in an emergency, under the Nigeria Data Protection Act."),
        r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},price+" a month. No payment now: we speak to your parents first."),
          r4h("button",{type:"submit",className:"r4-btn",disabled:busy,style:{background:R4C.orange}},busy?"Sending…":"Cover my parents")))))}

function R4Parents(){
  const[cur,setCur]=w.useState("GBP"),[bill,setBill]=w.useState("month"),[open,setOpen]=w.useState(null),[sc,setSc]=w.useState("noanswer"),[city,setCity]=w.useState(0);
  const S=R4_PSCEN[sc],[cn,tz]=R4_CITIES[city],mine=r4subs().filter(x=>x.seg==="parents"),PP=r4usePrices().parents,PLANS=R4_PPLANS.map(p=>[p[0],p[1],p[2],PP[p[0]]||p[3],p[4]]);
  const amount=p=>bill==="year"?p[3][cur]*10:p[3][cur];
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Cover my parents · For families abroad",title:"Far from home.",accent:"Never far from help.",color:R4C.orange,children:"You live in London, Houston or Toronto. Your parents live in Lagos, Enugu or Benin. Cover them from abroad, in your own currency. We check on them, we answer the moment they need help, and you are the first to know, whatever the time where you are."}),
    r4sec(e.jsx(jd,{color:R4C.orange,children:"Choose a plan"}),
      r4h("div",{className:"r4-pbar"},
        r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight m-0"},"Peace of mind, priced in your currency."),
        r4h("div",{className:"r4-pbar-ctrl"},
          r4h("div",{className:"r4-seg",role:"group","aria-label":"Currency"},Object.keys(R4_PCUR).map(c=>r4h("button",{key:c,type:"button",className:c===cur?"on":"",onClick:()=>setCur(c)},c))),
          r4h("div",{className:"r4-seg",role:"group","aria-label":"Billing"},[["month","Monthly"],["year","Yearly"]].map(([k,l])=>r4h("button",{key:k,type:"button",className:k===bill?"on":"",onClick:()=>setBill(k)},l))))),
      r4h("div",{className:"r4-plans",style:{"--n":3,marginTop:28}},PLANS.map((p,i)=>r4h("div",{key:p[0],className:"r4-plan"+(i===1?" r4-plan-hot":""),style:{borderColor:i===1?R4C.orange:"#2A2A2A"}},
        i===1?r4h("span",{className:"r4-pop",style:{background:R4C.orange}},"Most chosen"):null,
        r4h("h3",{className:"text-2xl mb-1"},p[1]),r4h("p",{className:"r4-muted mb-4"},p[2]),
        r4h("div",{className:"r4-price"},r4h("b",{style:{color:R4C.orange}},r4pfmt(cur,amount(p))),r4h("span",null,bill==="year"?"/year":"/month")),
        bill==="year"?r4h("p",{className:"r4-muted",style:{fontSize:12,margin:"-6px 0 10px"}},"Two months free"):null,
        r4h("ul",{className:"r4-feat"},p[4].map(x=>r4h("li",{key:x},r4h("span",{style:{color:R4C.orange}},"✓"),x))),
        r4h("button",{type:"button",className:"r4-btn r4-btn-block",style:{background:R4C.orange},onClick:()=>setOpen(p)},"Cover my parents")))),
      r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:14}},"Prices are set in each currency, so you know exactly what leaves your account. Placeholder prices, to be confirmed before launch. A fixed share of every plan goes to the Relief Fund.")),
    r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.orange,children:"See how it works"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-6"},"A day in the life of the plan."),
        r4h("p",{className:"text-[#B8B8B8] mb-6"},"Pick what happens. Times are shown in Lagos and where you live, so you can see when you would hear from us."),
        r4h("div",{className:"r4-multi",style:{marginBottom:14}},Object.entries(R4_PSCEN).map(([k,x])=>r4h("button",{key:k,type:"button",className:"r4-pill"+(k===sc?" on":""),style:k===sc?{background:x.color,borderColor:x.color}:null,onClick:()=>setSc(k)},x.label))),
        r4h("label",{className:"r4-label",style:{maxWidth:320}},"You live in",r4h("select",{className:"r4-input",value:city,onChange:ev=>setCity(+ev.target.value)},R4_CITIES.map(([n],i)=>r4h("option",{key:n,value:i},n))))),
      r4h("ol",{className:"r4-tl"},S.steps.map(([hh,mm,t,b])=>{const at=r4lagosAt(hh,mm);return r4h("li",{key:t+hh+mm},
        r4h("span",{className:"r4-tl-time"},r4h("b",null,r4tz(at,"Africa/Lagos")),r4h("small",null,"Lagos"),r4h("b",{style:{color:S.color}},r4tz(at,tz)),r4h("small",null,cn)),
        r4h("span",{className:"r4-tl-dot",style:{background:S.color}}),
        r4h("span",null,r4h("b",{className:"text-white"},t),r4h("span",{className:"r4-muted",style:{display:"block",fontSize:14}},b)))})))),
    r4sec(e.jsx(jd,{color:R4C.orange,children:"Why families abroad choose it"}),r4h2("Built for the distance between you."),
      r4h("div",{className:"grid lg:grid-cols-3 gap-4"},
        r4card("Pay where you live","Pay by card in pounds, dollars, euros or Canadian dollars, through Linilis. No naira account and no transfers home every month."),
        r4card("Their language, their time","The daily or weekly call comes in the language your parents are most at ease in, at the time they choose. Many parents tell us things they would not tell their children."),
        r4card("You hear first, at any hour","My Circle reaches you by WhatsApp, SMS and email, whatever the time difference: when a call goes unanswered, when help is on the way, and which hospital they are in."),
        r4card("One press for help","The fall-alert pendant reaches the 4040 Dispatch Centre with one press, even if your parent cannot reach the phone. It works on any network, with no app."),
        r4card("No map pin of their home","Parents worry about their address sitting in an app. A landmark is enough: the network places the call, and home details stay with the care team only."),
        r4card("Real people nearby","4040 Heroes and responders near your parents’ home can knock on the door within minutes when a check-in goes unanswered."))),
    r4sec(r4h("div",{className:"grid lg:grid-cols-2 gap-8 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.orange,children:"Associations, churches and employers abroad"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-4"},"Cover many families at once."),
        r4h("p",{className:"text-[#B8B8B8]"},"Nigerian associations, churches, mosques and employers abroad can enrol members’ parents as a group, with one invoice and one point of contact. Tell us how many families and where their parents live."),
        r4h("a",{href:jt("partners"),className:"inline-flex items-center gap-1 mt-4 text-sm font-bold no-underline",style:{color:R4C.orange}},"Visit the Partner centre ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))),
      e.jsx(R4InboxForm,{kind:"parents",subject:v=>"Group cover for parents · "+(v.organisation||"enquiry"),color:R4C.orange,cta:"Ask about group cover",fields:[["organisation","Organisation","text",1],["name","Your name","text",1],["email","Email","email",1],["country","Country","select:"+R4_ABROAD.join("|"),1],["families","Roughly how many families?","number"],["message","Anything else we should know","textarea"]]}))),
    mine.length?r4sec(e.jsx(jd,{color:R4C.orange,children:"Your requests on this device"}),r4h("div",{className:"grid gap-3 mt-5"},mine.map(x=>r4h("div",{key:x.ref,className:"r4-req"},r4h("b",{className:"r4-ref"},x.ref),r4h("span",null,x.plan),r4h("span",{className:"r4-muted"},new Date(x.at).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})),r4h("span",{className:"r4-chip",style:{color:R4C.orange,background:R4C.orange+"22"}},x.status))))):null,
    open?e.jsx(R4ParentPortal,{plan:open,cur,bill,onClose:()=>setOpen(null)}):null)}

/* =====================================================================
   TRUST & COMPLIANCE · #/trust
   ===================================================================== */
const R4_REGS=[
  ["Telecoms","Nigerian Communications Commission (NCC)","The 4040 short code, *4040# and coded SMS run through licensed mobile networks and an approved aggregator. We seek toll-free emergency status, so no caller is ever charged.","telco4040"],
  ["Aviation","Nigerian Civil Aviation Authority (NCAA)","Drones fly under the NCAA’s rules for remotely piloted aircraft, with certified pilots, site approvals, airspace checks near airports and a log of every flight.","drone"],
  ["Data protection","Nigeria Data Protection Commission (NDPC)","We process personal data under the Nigeria Data Protection Act 2023, with a Data Protection Officer, records of processing, and breach reporting to the Commission within 72 hours.",null],
  ["Health","State ministries of health and the national emergency medical framework","Partner hospitals and ambulance operators must hold their own licences and accreditation. We check them before a partner joins and every year after.","hospitals"],
  ["Emergency management","NEMA and State Emergency Management Agencies","Agencies are linked to the dispatch board as responder partners. In a disaster, they lead and we support with dispatch, drones and relief logistics.","government"],
  ["Insurance","National Insurance Commission (NAICOM)","Rescue4040 is not an insurer, and its plans are not insurance. A plan pays for an emergency response service: dispatch, drones, transport and a ready hospital. It never pays medical or hospital bills, and never pays out money for a loss. Treatment costs stay with the patient’s health insurer or HMO, and insurers and HMOs can partner with us so their policyholders get 4040 as part of their cover.","partners"],
  ["Payments","Central Bank of Nigeria, through Linilis","Plan payments, partner payouts and Relief Fund disbursements run through Linilis and its licensed banking partners. We never hold card details.",null],
  ["Other countries","Each country’s regulators","Every new country goes through its own checklist before it goes live: short code, aviation, data, health and insurance rules, and local partners.","countries"]];
function R4Trust(){
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Trust & compliance",title:"Built to be",accent:"checked.",color:R4C.yellow,children:"For regulators, government agencies, hospitals, insurers and auditors. How Rescue4040 is organised, which rules we work under, how we protect people’s data, and how to hold us to account."}),
    r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.yellow,children:"At a glance"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-6"},"Who we are."),
        r4h("p",{className:"text-[#B8B8B8]"},"Rescue4040 is the Crisis Response & Relief Network founded by the SpacePlacers team. It runs the 4040 Dispatch Centre and coordinates a network of partner responders, hospitals and agencies. It does not replace public emergency services: it works alongside them and brings them in.")),
      r4h("table",{className:"r4-facts"},r4h("tbody",null,[
        ["Operator","Rescue4040, a SpacePlacers company"],
        ["Office",r4h("a",{href:R4_OFFICE.map,target:"_blank",rel:"noopener",className:"text-white"},R4_OFFICE.line)],
        ["Email",r4h("a",{href:"mailto:"+R4_EMAIL,className:"text-white"},R4_EMAIL)],
        ["Phone",r4h("a",{href:"tel:+2348062796511",className:"text-white"},"+234 806 279 6511")],
        ["Emergency line",r4h("span",{style:{color:R4C.red,fontWeight:800}},"Call or text 4040 · *4040#")],
        ["Response promise","Drone on scene and responders moving within 12 minutes"],
        ["Payments","Linilis, with licensed banking partners"],
        ["Where we operate",r4h("a",{href:jt("countries"),className:"text-white"},"See live and coming-soon countries")]].map(([k,v])=>r4h("tr",{key:k},r4h("th",null,k),r4h("td",null,v))))))),
    r4sec(e.jsx(jd,{color:R4C.yellow,children:"Regulatory map"}),r4h2("The rules we work under."),
      r4h("div",{className:"grid lg:grid-cols-2 gap-4"},R4_REGS.map(([a,reg,b,link])=>r4h("div",{key:a,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},
        r4h("span",{className:"r4-chip",style:{color:R4C.yellow,background:R4C.yellow+"22"}},a),r4h("h3",{className:"text-lg mt-3 mb-2"},reg),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b),
        link?r4h("a",{href:jt(link),className:"inline-flex items-center gap-1 mt-3 text-sm font-bold no-underline",style:{color:R4C.yellow}},"Related page ",e.jsx(Fr,{className:"h-3.5 w-3.5"})):null))),
      r4h("p",{className:"r4-muted",style:{fontSize:13,marginTop:16}},"Licence, permit and registration numbers are published on this page as each one is issued. Ask for the current status with the form below.")),
    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Data protection"}),r4h2("What we collect, and what we don’t."),
      r4h("div",{className:"grid lg:grid-cols-3 gap-4"},
        r4card("Location, only when it matters","The network’s position for the phone comes with each 4040 call or text. A caller’s exact spot is shared only when they tap the link we send. Members are never asked for a map pin of their home."),
        r4card("Live video is not stored","When a caller chooses to show the scene, the video streams to the dispatcher only. The website does not record it."),
        r4card("Silent alerts stay silent","A silent alert is never called or texted back, so an attacker never learns that help was asked for."),
        r4card("Only the people who need it","Staff are approved one by one by an administrator, with a role and a centre. A dispatcher sees their own country’s board. The public Track page shows a limited status, never personal details."),
        r4card("Every action leaves a trace","Each step on an emergency is time-stamped in its incident log: who did what, and when. Logs are kept for quality review and for regulators on request."),
        r4card("Your rights","You can ask to see, correct or delete your data. Email "+R4_EMAIL+" with the subject “Data request”, and we answer within the time the law sets."))),
    r4sec(r4h("div",{className:"grid lg:grid-cols-2 gap-8 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.red,children:"Safety and quality"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-6"},"One promise, measured on every call."),
        r4h("ul",{className:"r4-feat"},["The Response Clock runs on every emergency, from the first ring to the responder’s arrival.","Dispatchers follow written protocols, with telephone CPR coaching in the caller’s language.","Every critical (P1) call is reviewed afterwards, and what we learn goes back into training.","Partners are measured against their service agreement, and results are shared with them monthly.","Drones fly only to the scene, with the camera pointed at the scene, and land at approved pads."].map(x=>r4h("li",{key:x},r4h("span",{style:{color:R4C.red}},"●"),x)))),
      r4h("div",null,e.jsx(jd,{color:R4C.lemon,children:"Money and the Relief Fund"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-6"},"Every naira accounted for."),
        r4h("ul",{className:"r4-feat"},["A fixed share of every plan and contract goes to the Relief Fund.","No one is asked for money in an emergency. The Fund pays for people who cannot pay.","Every payout is published, and the Fund’s accounts are audited each year.","Donors get a report on where their gift went."].map(x=>r4h("li",{key:x},r4h("span",{style:{color:R4C.lemon}},"●"),x))),
        r4h("a",{href:jt("funding"),className:"inline-flex items-center gap-1 mt-4 text-sm font-bold no-underline",style:{color:R4C.lemon}},"How we are funded ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))))),
    r4sec(r4h("div",{className:"grid lg:grid-cols-2 gap-8 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.yellow,children:"For regulators and partners"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-4"},"Ask for our compliance pack."),
        r4h("p",{className:"text-[#B8B8B8] mb-4"},"Tell us who you are and what you need. We send the documents directly to your official email."),
        e.jsx(R4InboxForm,{kind:"compliance",subject:v=>"Compliance pack request · "+(v.organisation||""),color:R4C.yellow,cta:"Request the pack",fields:[["organisation","Organisation","text",1],["name","Your name","text",1],["role","Your role","text",1],["email","Official email","email",1],["type","You are","select:Regulator|Government agency|Hospital|Insurer or HMO|Bank or investor|Auditor|Other partner",1],["needs","What you need","multi:Company documents|Data protection policy|Drone safety case|Dispatch protocols|Service agreement template|Relief Fund rules|Insurance cover"],["message","Anything else","textarea"]]})),
      r4h("div",null,e.jsx(jd,{color:R4C.red,children:"Raise a concern"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-4"},"Something not right? Tell us."),
        r4h("p",{className:"text-[#B8B8B8] mb-4"},"Complaints about a response, a partner, a staff member or the use of data. You can stay anonymous. We acknowledge every concern within two working days."),
        e.jsx(R4InboxForm,{kind:"concern",subject:v=>"Concern · "+(v.about||"general"),color:R4C.red,cta:"Send my concern",note:"Leave your name and email blank to stay anonymous. In an emergency, call or text 4040.",fields:[["about","It is about","select:An emergency response|A partner or responder|A staff member|My personal data|The Relief Fund|Something else",1],["ref","Reference, if you have one (for example R-AB12CD)","text"],["message","What happened","textarea",1],["name","Your name (optional)","text"],["email","Email for our reply (optional)","email"]]})))))}

/* =====================================================================
   PARTNER CENTRE · #/partners
   ===================================================================== */
const R4_PTYPES=[["Hospitals and clinics","Receive patients who are already identified and stabilised, with their profile open before arrival.","hospitals",R4C.lemon],["Ambulance, tow, air and marine operators","Answer 4040 dispatches near you and earn from every completed job.","road-guardian",R4C.yellow],["Drone operators","Fly first-response missions from approved pads under our dispatch.","drone",R4C.lemon],["Government and agencies","Cover citizens through retainers, and link NEMA and state agencies to the board.","government",R4C.yellow],["Mobile networks","Carry 4040, *4040# and coded SMS on your network.","telco4040",R4C.red],["Apps, banks, insurers and fleets","Put 4040 inside your app: SOS and crash alerts straight to dispatch.","developers",R4C.lemon],["Employers and estates","Your duty of care for staff, residents and sites, handled 24/7.","cover-business",R4C.lemon],["Diaspora associations","Cover members’ parents at home as a group.","parents",R4C.orange],["Communities","Train neighbours as 4040 Heroes, first at the scene.","heroes",R4C.lemon],["Donors and sponsors","Fund rescue for people who cannot pay.","donate",R4C.red]];
const R4_TOUR=[["help","Someone calls or texts 4040","The caller may be a passer-by. See what the public sees on the Get help page.",!1],["dispatch","The Dispatch Centre takes the call","Run a training scenario, watch the drone launch and dispatch responders. Try the Caller Live and Call Assistant tabs.",!0],["responder","Responders get the job","The partner responder’s phone: accept, navigate, arrive, hand over.",!0],["hospital-portal","The hospital gets ready","Incoming patients, beds and the patient’s profile once identified.",!0],["relief-cases","Relief follows","The case desk for bills, funerals and dependants, paid from the Relief Fund.",!0],["silent","Silent SOS","Report silently from any phone with *4040#.",!0],["developers","4040 inside your app","Send a test alert from the partner sandbox and watch the webhooks.",!0]];
function R4Partners(){r4useNet();const demo=r4demo();
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Partner centre",title:"Partner with",accent:"Rescue4040.",color:R4C.lemon,children:"One place for hospitals, operators, agencies, mobile networks and companies. See the network working, find where you fit, and start the conversation."}),
    r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.lemon,children:"See it working"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-6"},"Walk through a rescue, end to end."),
        r4h("p",{className:"text-[#B8B8B8] mb-6"},"The walk-through opens the Dispatch Centre, Responder app, Hospital portal and Relief desk with training data. It runs only in your browser: nothing you do reaches the live board or a real responder."),
        demo?r4h("div",{className:"flex gap-3 flex-wrap"},r4h("a",{href:jt("dispatch"),className:"r4-btn",style:{background:R4C.lemon}},"Continue the walk-through"),r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:r4endDemo},"End walk-through")):
          r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon},onClick:()=>r4startDemo("dispatch")},"Start the walk-through"),
        r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:12}},"Tip: open the Dispatch Centre in one tab and the Responder app or Hospital portal in another, and watch them update together.")),
      r4h("ol",{className:"r4-tour"},R4_TOUR.map(([r,t,b,inDemo],i)=>r4h("li",{key:r},r4h("span",{className:"r4-tour-n"},i+1),r4h("span",null,r4h("b",null,t),r4h("small",null,b)),
        r4h("button",{type:"button",className:"r4-mini",onClick:()=>{inDemo&&!demo&&r4live()?r4startDemo(r):(window.location.hash="#/"+r)}},"Open")))))),
    e.jsx(R4PackCard,{}),
    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Where you fit"}),r4h2("Ten ways to join the network."),
      r4h("div",{className:"r4-ptypes"},R4_PTYPES.map(([t,b,r,c])=>r4h("a",{key:t,href:jt(r),className:"r4-ptype",style:{"--c":c}},r4h("b",null,t),r4h("span",null,b),r4h("i",null,"Learn more →"))))),
    r4sec(r4h("div",{className:"grid lg:grid-cols-2 gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.yellow,children:"How onboarding works"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-6"},"From first call to first dispatch."),
        r4h("ol",{className:"r4-steps",style:{fontSize:16,gap:14}},[["Talk to us.","Tell us who you are and where you operate."],["Checks.","We verify your licences, insurance, vehicles or facilities, and your people."],["Service agreement.","We agree response standards, data sharing and how you are paid."],["Training and connection.","Your team learns the protocols and is connected to the dispatch board."],["Go live.","You start receiving dispatches. We review results with you every month."]].map(([a,b])=>r4h("li",{key:a},r4h("b",{className:"text-white"},a),"  ",b)))),
      r4h("div",null,e.jsx(jd,{color:R4C.yellow,children:"What we measure, and share with you"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-6"},"Clear standards on both sides."),
        r4h("table",{className:"r4-facts"},r4h("tbody",null,[["Answering 4040","At once, 24 hours a day"],["Drone and responders","Moving within 12 minutes"],["Accepting a dispatch","Measured from the alert to your acceptance"],["Hospital readiness","Bed and team confirmed before the patient arrives"],["Payment to partners","Per completed job, through Linilis"],["Reporting","Monthly results for every partner"]].map(([k,v])=>r4h("tr",{key:k},r4h("th",null,k),r4h("td",null,v))))),
        r4h("a",{href:jt("trust"),className:"inline-flex items-center gap-1 mt-4 text-sm font-bold no-underline",style:{color:R4C.yellow}},"Trust & compliance ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))))),
    r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.lemon,children:"Start the conversation"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-6"},"Become a partner."),
        r4h("p",{className:"text-[#B8B8B8]"},"We reply within two working days from ",r4h("a",{href:"mailto:"+R4_EMAIL,className:"text-white"},R4_EMAIL),"."),
        r4h("p",{className:"text-[#B8B8B8]"},"Office: ",r4h("a",{href:R4_OFFICE.map,target:"_blank",rel:"noopener",className:"text-white"},R4_OFFICE.short),".")),
      e.jsx(R4InboxForm,{kind:"partner",subject:v=>"Partner enquiry · "+(v.type||"")+" · "+(v.organisation||""),color:R4C.lemon,cta:"Send enquiry",fields:[["organisation","Organisation","text",1],["type","Type of partner","select:"+R4_PTYPES.map(x=>x[0]).join("|"),1],["name","Your name","text",1],["role","Your role","text"],["email","Email","email",1],["phone","Phone","tel"],["where","Where you operate (country, state or city)","text",1],["message","What would you like to do together?","textarea",1]]}))))}

/* =====================================================================
   TEAM INBOX · #/inbox   (approved staff only)
   ===================================================================== */
const R4_KINDS={message:["Message",R4C.white],subscription:["Plan sign-up",R4C.orange],parents:["Cover my parents",R4C.orange],partner:["Partner",R4C.lemon],compliance:["Compliance",R4C.yellow],concern:["Concern",R4C.red]};
function R4Inbox(){const N=r4useNet();
  const[rows,setRows]=w.useState(null),[err,setErr]=w.useState(""),[f,setF]=w.useState("open"),[sel,setSel]=w.useState(null),[note,setNote]=w.useState("");
  const can=!!(R4NET.sb&&r4isStaff());
  const load=w.useCallback(async()=>{if(!can)return;const{data,error}=await R4NET.sb.from("team_inbox").select("*").order("created_at",{ascending:!1}).limit(300);if(error){setErr(error.message);setRows([])}else{setErr("");setRows(data||[])}},[can]);
  w.useEffect(()=>{load();if(!can)return;const ch=R4NET.sb.channel("r4-inbox").on("postgres_changes",{event:"*",schema:"public",table:"team_inbox"},()=>load()).subscribe();return()=>{try{R4NET.sb.removeChannel(ch)}catch{}}},[can,load]);
  if(!can)return r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 py-14"},r4h("p",{className:"r4-k",style:{color:R4C.red}},"Staff only"),r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-4"},"Team inbox"),
    r4h("p",{className:"text-[#B8B8B8] mb-6"},R4NET.sb?"Messages, plan sign-ups and partner enquiries from the website arrive here. Sign in with an approved staff account to read them.":"The Team inbox works once the site is connected to its database. Until then, forms open the visitor’s email app, addressed to "+R4_EMAIL+"."),
    R4NET.sb?r4h("a",{href:jt("staff"),className:"r4-btn",style:{background:R4C.red}},"Staff sign-in"):null);
  const setStatus=async(r,status)=>{const{error}=await R4NET.sb.from("team_inbox").update({status,note:note||r.note,updated_at:new Date().toISOString(),handled_by:R4NET.session&&R4NET.session.user.id}).eq("id",r.id);error?setErr(error.message):load()};
  const L=(rows||[]).filter(r=>f==="all"?!0:f==="open"?r.status!=="done":r.kind===f||(f==="subscription"&&r.kind==="parents"));
  const cur=(rows||[]).find(r=>r.id===sel)||L[0]||null;
  const counts=(rows||[]).reduce((a,r)=>{r.status==="new"&&(a.n=(a.n||0)+1);return a},{});
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Team inbox · "+R4_EMAIL,title:"Every message,",accent:"in one place.",color:R4C.lemon,children:"Contact forms, plan sign-ups, Cover my parents requests, partner enquiries, compliance requests and concerns from the website. New messages appear here as they arrive."}),
    r4h("section",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10"},
      r4h("div",{className:"r4-multi",style:{marginBottom:16}},[["open","Open"+(counts.n?" · "+counts.n+" new":"")],["subscription","Sign-ups"],["partner","Partners"],["compliance","Compliance"],["concern","Concerns"],["message","Messages"],["all","All"]].map(([k,l])=>r4h("button",{key:k,type:"button",className:"r4-pill"+(f===k?" on":""),style:f===k?{background:R4C.lemon,borderColor:R4C.lemon}:null,onClick:()=>{setF(k);setSel(null)}},l)),
        r4h("button",{type:"button",className:"r4-pill",onClick:load},"Refresh")),
      err?r4h("p",{style:{color:R4C.red}},err.includes("team_inbox")?"The inbox table is not set up yet. Run supabase/migrations-2026-12-10-team-inbox.sql in Supabase.":err):null,
      rows===null?r4h("p",{className:"r4-muted"},"Loading…"):!L.length?r4h("div",{className:"r4-desk"},r4h("div",{className:"r4-desk-empty"},r4h("b",null,"Nothing here"),"New messages from the website will appear here.")):
      r4h("div",{className:"r4-desk"},r4h("div",{className:"r4-desk-grid"},
        r4h("div",{className:"r4-desk-list"},L.map(r=>{const[kl,kc]=R4_KINDS[r.kind]||R4_KINDS.message;return r4h("button",{key:r.id,type:"button",className:"r4-desk-item"+(cur&&cur.id===r.id?" on":""),onClick:()=>{setSel(r.id);setNote(r.note||"")}},
          r4h("span",{className:"r4-desk-dot",style:{background:r.status==="new"?kc:r.status==="done"?"#444":R4C.yellow}}),
          r4h("span",{style:{minWidth:0}},r4h("b",null,r.ref+" · "+kl),r4h("small",null,r.subject),r4h("small",null,(r.name||r.email||"Anonymous")+" · "+new Date(r.created_at).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))))})),
        cur?r4h("div",{style:{minWidth:0}},
          r4h("div",{className:"flex flex-wrap gap-2 items-center"},r4h("span",{className:"r4-chip",style:{color:(R4_KINDS[cur.kind]||R4_KINDS.message)[1],background:(R4_KINDS[cur.kind]||R4_KINDS.message)[1]+"22"}},(R4_KINDS[cur.kind]||R4_KINDS.message)[0]),r4h("span",{className:"r4-chip",style:{color:"#fff",background:"#222"}},{new:"New","in-progress":"In progress",done:"Done"}[cur.status]||cur.status),r4h("span",{className:"r4-muted",style:{fontSize:13}},cur.ref+" · from "+(cur.page||"the website"))),
          r4h("h2",{className:"text-2xl mt-3 mb-4"},cur.subject),
          r4h("table",{className:"r4-facts"},r4h("tbody",null,[["Name",cur.name],["Email",cur.email&&r4h("a",{href:"mailto:"+cur.email,className:"text-white"},cur.email)],["Phone",cur.phone&&r4h("a",{href:"tel:"+cur.phone,className:"text-white"},cur.phone)],["Received",new Date(cur.created_at).toLocaleString("en-GB")],...Object.entries(cur.body||{}).filter(([k,v])=>v!==""&&v!==null&&!["name","email","phone"].includes(k)).map(([k,v])=>[k.replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/^./,c=>c.toUpperCase()),Array.isArray(v)?v.join(", "):typeof v==="object"?JSON.stringify(v):typeof v==="boolean"?(v?"Yes":"No"):String(v)])].filter(x=>x[1]).map(([k,v])=>r4h("tr",{key:k},r4h("th",null,k),r4h("td",{style:{whiteSpace:"pre-wrap"}},v))))),
          r4h("label",{className:"r4-label",style:{marginTop:16}},"Team note",r4h("textarea",{className:"r4-input",rows:2,value:note,onChange:ev=>setNote(ev.target.value)})),
          r4h("div",{className:"flex flex-wrap gap-2",style:{marginTop:12}},
            cur.email?r4h("a",{className:"r4-btn",style:{background:R4C.lemon},href:`mailto:${cur.email}?subject=${encodeURIComponent("Re: "+cur.subject+" ["+cur.ref+"]")}&body=${encodeURIComponent("Dear "+(cur.name||"")+",\n\n\n\nRescue4040 team\n"+R4_EMAIL)}`},"Reply by email"):null,
            cur.status!=="in-progress"&&cur.status!=="done"?r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:()=>setStatus(cur,"in-progress")},"Mark in progress"):null,
            cur.status!=="done"?r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:()=>setStatus(cur,"done")},"Mark done"):r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:()=>setStatus(cur,"new")},"Reopen"))):null))))}

/* a door to Cover my parents on the Get covered page */
function R4ParentsDoor(){return r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10"},
  r4h("a",{href:jt("parents"),className:"r4-door-wide"},
    r4h("span",null,r4h("span",{className:"r4-chip",style:{color:R4C.orange,background:R4C.orange+"22"}},"B2C · Families abroad"),
      r4h("b",null,"Living abroad? Cover your parents at home."),
      r4h("span",{className:"r4-muted"},"Daily check-in calls, a fall-alert pendant and full 4040 cover. Pay in pounds, dollars, euros or Canadian dollars.")),
    r4h("i",null,"Cover my parents →"))))}
