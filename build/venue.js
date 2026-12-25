/* =====================================================================
   PROTECTED VENUE · #/venue   (December 2026)
   A monthly subscription for places where crowds gather every week:
   churches, event centres, hotels, malls, estates, schools, stadiums.
   The venue picks a level, signs up here and pays monthly through Linilis.
   The page opens with a carousel: Protected venues, Protected events,
   Cover my parents and Out and About.

   PRICES · the defaults are in R4_VPRICE below. Administrators change
   them in the Admin Portal's price editor (#/prices, build/prices.js),
   which saves them to Supabase (table site_prices); every visitor then
   sees the new prices without a rebuild. In training mode the editor
   saves to this browser only.
   ===================================================================== */
const R4_VPRICE={
  venues:{community:49,standard:149,premier:399},      /* per month; yearly = 10 months */
  extraDay:{community:25,standard:60,premier:150},     /* one extra covered event day */
  events:{essential:750,standard:2000,major:5000},     /* per event day, one-off events */
  eventDiscount:20,                                    /* % off events for subscribing venues */
  outAbout:3,                                          /* per member per month */
  sponsored:{small:99,medium:249,large:499}};          /* per community or camp per month, paid by a sponsor */
const r4usd=n=>"$"+Number(n).toLocaleString("en-US");

const R4_VPLANS=[
  ["community","Community","Small churches, halls and schools","Up to 500 people",2,["Venue mapped into the Dispatch Centre","Priority response to any 4040 call from the venue","2 covered event days a month","4040 Protected Venue badge","Yearly safety training for ushers or stewards"]],
  ["standard","Standard","Large churches, event centres, hotels and malls","500 to 5,000 people",6,["Everything in Community","6 covered event days a month","Drone ready for the venue on covered days","Monthly safety summary","Listing on the Protected venues page"]],
  ["premier","Premier","Mega-churches, stadiums and large estates","Over 5,000 people",12,["Everything in Standard","12 covered event days a month","Responders pre-positioned near the venue on covered days","A named venue coordinator","Discount on one-off Protected events"]]];

const R4_VEVENTS=[
  ["essential","Essential","Up to 5,000 people","Safety walk, drone overhead, responders on standby, direct line to dispatch"],
  ["standard","Standard","5,000 to 30,000 people","Essential, plus pop-up safety cameras on the agreed blind spots"],
  ["major","Major","Over 30,000 people or several days","Standard, plus extra responder teams, a second drone and an on-site command post"]];

const R4_VTYPES=["Church or mosque","Event centre","Hotel","Mall or market","Estate","School or campus","Stadium or sports ground","Community or neighbourhood","IDP camp","Other"];

const R4_VSPONSORED=[
  ["small","Small community or camp","Up to 2,000 residents"],
  ["medium","Medium community or camp","2,000 to 10,000 residents"],
  ["large","Large community or camp","Over 10,000 residents"]];
const R4_SPONSORS=["Government agency or SEMA","NGO","Humanitarian agency","Company (CSR)","Church, mosque or faith group","Diaspora association","Other"];

/* ---------- the carousel ---------- */
function R4Carousel({slides,label}){
  const[i,setI]=w.useState(0),[hold,setHold]=w.useState(!1),touch=w.useRef(null),n=slides.length;
  const go=k=>setI(((k%n)+n)%n);
  w.useEffect(()=>{
    let reduce=!1;try{reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{}
    if(hold||reduce||n<2)return;
    const t=setTimeout(()=>setI(x=>(x+1)%n),8000);return()=>clearTimeout(t)},[i,hold,n]);
  const key=ev=>{ev.key==="ArrowRight"&&go(i+1);ev.key==="ArrowLeft"&&go(i-1)};
  return r4h("div",{className:"r4-car",role:"region","aria-roledescription":"carousel","aria-label":label,tabIndex:0,onKeyDown:key,
      onMouseEnter:()=>setHold(!0),onMouseLeave:()=>setHold(!1),onFocus:()=>setHold(!0),onBlur:()=>setHold(!1),
      onTouchStart:ev=>{touch.current=ev.touches[0].clientX},
      onTouchEnd:ev=>{const s=touch.current;touch.current=null;if(s===null)return;const d=ev.changedTouches[0].clientX-s;Math.abs(d)>40&&go(d<0?i+1:i-1)}},
    r4h("div",{className:"r4-car-view"},
      r4h("div",{className:"r4-car-track",style:{transform:"translateX(-"+i*100+"%)"}},
        slides.map((s,k)=>r4h("div",{key:s.key,className:"r4-car-slide",role:"group","aria-roledescription":"slide","aria-label":(k+1)+" of "+n+": "+s.title,"aria-hidden":k!==i},
          r4h("div",{className:"r4-car-card",style:{borderColor:s.color}},
            e.jsx(R4Photo,{name:"slide-"+s.key,k:s.art,className:"r4-car-art",label:s.title}),
            r4h("div",{className:"r4-car-body"},
              r4h("span",{className:"r4-chip",style:{color:s.color,background:s.color+"22",alignSelf:"flex-start"}},s.chip),
              r4h("h3",{className:"text-3xl sm:text-4xl tracking-tight m-0"},s.title),
              r4h("p",{className:"text-[#B8B8B8] m-0"},s.body),
              r4h("ul",{className:"r4-feat",style:{margin:0}},s.points.map(x=>r4h("li",{key:x},r4h("span",{style:{color:s.color}},"✓"),x))),
              r4h("div",{className:"r4-car-foot"},
                r4h("span",{className:"r4-car-price"},r4h("b",{style:{color:s.color}},s.price),r4h("small",null,s.per)),
                s.href?r4h("a",{href:s.href,tabIndex:k===i?0:-1,className:"r4-btn",style:{background:s.color,textDecoration:"none"}},s.cta):
                  r4h("button",{type:"button",tabIndex:k===i?0:-1,className:"r4-btn",style:{background:s.color},onClick:s.onClick},s.cta)))))))),
    r4h("div",{className:"r4-car-ctrl"},
      r4h("button",{type:"button",className:"r4-car-arrow","aria-label":"Previous",onClick:()=>go(i-1)},"‹"),
      r4h("div",{className:"r4-car-dots"},slides.map((s,k)=>r4h("button",{key:s.key,type:"button",className:k===i?"on":"","aria-label":"Show "+s.title,"aria-current":k===i,style:k===i?{background:s.color}:null,onClick:()=>go(k)}))),
      r4h("button",{type:"button",className:"r4-car-arrow","aria-label":"Next",onClick:()=>go(i+1)},"›")))}

/* ---------- venue sign-up ---------- */
function R4VenueSignup({plan,bill,onClose}){
  const VP=r4usePrices().venue,[k,name,,crowd,days]=plan,month=VP.venues[k],price=bill==="year"?r4usd(month*10)+" a year":r4usd(month)+" a month";
  const[v,sv]=w.useState({billing:bill==="year"?"Yearly (two months free)":"Monthly"}),[ok,sok]=w.useState(null),[busy,sb]=w.useState(!1);
  const set=(n,x)=>sv(o=>({...o,[n]:x}));
  const inp=(n,l,t,req,wide)=>r4h("label",{key:n,className:"r4-label"+(wide?" r4-wide":"")},l,
    t&&t.startsWith("select:")?r4h("select",{className:"r4-input",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)},r4h("option",{value:""},"Choose…"),t.slice(7).split("|").map(o=>r4h("option",{key:o,value:o},o))):
    t==="textarea"?r4h("textarea",{className:"r4-input",rows:2,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}):
    r4h("input",{className:"r4-input",type:t||"text",required:!!req,value:v[n]||"",onChange:ev=>set(n,ev.target.value)}));
  const sub=async ev=>{ev.preventDefault();sb(!0);
    const ref="PV-"+Date.now().toString(36).toUpperCase().slice(-6),plan2="Protected Venue · "+name;
    const rec={ref,seg:"venue",code:"B2B",plan:plan2,price,at:new Date().toISOString(),status:"Awaiting a mapping visit",data:v};
    try{localStorage.setItem(r4subsKey,JSON.stringify([rec,...r4subs()].slice(0,40)))}catch{}
    const text=r4lines({ref,plan:plan2,price,...v});
    await r4inboxSend("subscription",plan2+" · "+ref,{ref,plan:plan2,price,...v},text,()=>r4mailto(plan2+" · "+ref,text+"\n\nSent from rescue4040.com"),!0);
    sb(!1);sok(rec)};
  return r4h("div",{className:"r4-modal",role:"dialog","aria-modal":"true","aria-label":"Protected Venue: "+name,onClick:ev=>{ev.target===ev.currentTarget&&onClose()}},
    r4h("div",{className:"r4-sheet",style:{borderColor:R4C.lemon}},
      r4h("div",{className:"r4-sheet-head"},r4h("div",null,r4h("span",{className:"r4-chip",style:{color:R4C.lemon,background:R4C.lemon+"22"}},"Protected Venue"),r4h("h2",{className:"r4-sheet-title"},name),r4h("p",{className:"r4-muted"},crowd," · ",days," covered days a month · ",price)),
        r4h("button",{type:"button",className:"r4-x","aria-label":"Close",onClick:onClose},"×")),
      ok?r4h("div",{className:"r4-done"},r4h("div",{className:"r4-tick",style:{background:R4C.lemon}},"✓"),r4h("h3",null,"Your venue is almost protected"),
          r4h("p",{className:"r4-muted"},"Your reference is ",r4h("b",{className:"r4-ref"},ok.ref),". Keep it for your records."),
          r4h("ol",{className:"r4-steps"},["We call you within two working days to agree a date for the mapping visit.","Our team visits once to map your entrances, car park, assembly point and nearest partner hospital into the Dispatch Centre.","You get a secure Linilis payment link. Cover starts the moment payment is confirmed, and your badge is handed over.","Each month, mark your big days in the portal so responders are pre-alerted."].map(x=>r4h("li",{key:x},x))),
          r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon},onClick:onClose},"Done")):
      r4h("form",{onSubmit:sub,className:"r4-form"},
        r4h("p",{className:"r4-k r4-wide",style:{color:R4C.lemon,margin:0}},"Your venue"),
        inp("venue","Venue name","text",1),inp("type","Type of venue","select:"+R4_VTYPES.join("|"),1),
        inp("city","City or town","text",1),inp("address","Street and a landmark","text",1),
        inp("crowd","Usual crowd on your busiest day","number",1),inp("days","Busiest days (for example Sundays, Friday vigils, weekend weddings)","text"),
        r4h("p",{className:"r4-k r4-wide",style:{color:R4C.lemon,margin:"10px 0 0"}},"Who we speak to"),
        inp("name","Your full name","text",1),inp("role","Your role at the venue","text"),
        inp("email","Email","email",1),inp("phone","Phone or WhatsApp","tel",1),
        inp("billing","Billing","select:Monthly|Yearly (two months free)",1),
        inp("notes","Anything we should know (optional)","textarea",0,1),
        r4h("label",{className:"r4-check r4-wide"},r4h("input",{type:"checkbox",required:!0}),"I can sign up this venue, or I have permission from the person who can."),
        r4h("label",{className:"r4-check r4-wide"},r4h("input",{type:"checkbox",required:!0}),"I agree that Rescue4040 may use these details to set up cover and to respond in an emergency, under the Nigeria Data Protection Act."),
        r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},price+". No payment now: we visit your venue first."),
          r4h("button",{type:"submit",className:"r4-btn",disabled:busy,style:{background:R4C.lemon}},busy?"Sending…":"Protect my venue")))))}

/* ---------- the page ---------- */
function R4Venue(){
  const[bill,setBill]=w.useState("month"),[open,setOpen]=w.useState(null);
  const plansRef=w.useRef(null),eventsRef=w.useRef(null);
  const to=r=>()=>{r.current&&r.current.scrollIntoView({behavior:"smooth",block:"start"})};
  const PP=r4usePrices().parents;
  const pFrom=(()=>{try{return Math.min(...R4_PPLANS.map(p=>(PP[p[0]]||p[3]).USD))}catch{return 29}})();
  const V=r4usePrices().venue;
  const sponRef=w.useRef(null);
  const slides=[
    {key:"venues",color:R4C.lemon,art:"cover",chip:"Protected venues · Monthly",title:"Every Sunday, every wedding, every match.",
     body:"Churches, event centres, hotels, malls, estates and stadiums fill up every week. Subscribe once and your venue is always on our map, with help that knows the way in.",
     points:["Your venue mapped into the Dispatch Centre","Priority response to any 4040 call from your venue","Covered event days each month, with responders pre-alerted","The 4040 Protected Venue badge for your door"],
     price:"From "+r4usd(V.venues.community),per:"a month",cta:"See venue plans",onClick:to(plansRef)},
    {key:"events",color:R4C.yellow,art:"drone",chip:"Protected events · One-off",title:"Big day? We cover it end to end.",
     body:"A cup final, a crusade, a concert or a festival. We walk the venue with you, map the blind spots, put a drone overhead and keep responders on standby from gates open to the last car out.",
     points:["Pre-event safety walk and blind-spot map","Drone overhead for the whole event","Responders on standby on site","After-event report on what happened and how fast help came"],
     price:"From "+r4usd(V.events.essential),per:"per event day",cta:"Book event cover",onClick:to(eventsRef)},
    {key:"communities",color:R4C.white,art:"relief",chip:"Communities and IDP camps · Sponsored",title:"A whole community, covered as one.",
     body:"A village, a neighbourhood or a camp for displaced families. A sponsor pays a monthly fee, so the people who live there pay nothing. We map the site, train residents as 4040 Heroes and answer every call.",
     points:["Paths, clinics, water points and gathering spots mapped into dispatch","Residents trained as 4040 Heroes, first at the scene","Silent SOS (*4040#) from any phone, with no data or app","A monthly safety summary for the sponsor"],
     price:"From "+r4usd(V.sponsored.small),per:"a month, paid by a sponsor",cta:"Sponsor a community",onClick:to(sponRef)},
    {key:"parents",color:R4C.orange,art:"hospitals",chip:"Cover my parents · Families abroad",title:"Far from home. Never far from help.",
     body:"You live in London, Houston or Toronto. Your parents live in Lagos, Enugu or Benin. Cover them from abroad, in your own currency. We check on them, answer the moment they need help, and tell you first.",
     points:["Daily or weekly check-in calls in their language","A fall-alert pendant: one press reaches 4040","A Hero or responder at the door if a call goes unanswered","Pay in dollars, pounds, euros or Canadian dollars"],
     price:"From "+r4usd(pFrom),per:"a month",cta:"Cover my parents",href:jt("parents")},
    {key:"outabout",color:R4C.red,art:"relief",chip:"Out and About · For members",title:"Covered wherever the crowd is.",
     body:"Add Out and About to any Rescue4040 plan and you are covered at matches, concerts, owambes, crusades and markets, whether or not the venue subscribes. Add it or remove it with one tap.",
     points:["Dispatch knows who you are the moment you call","Your medical profile reaches responders straight away","My Circle tells your family which hospital you are in","On top of your Individual, Family or Elite plan"],
     price:r4usd(V.outAbout),per:"a month, per member",cta:"See member plans",href:jt("cover-individuals")}];
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Protected Venue · Places where crowds gather",title:"Where people gather,",accent:"help already knows the way.",color:R4C.lemon,children:"Cover for the places your people fill every week, for the big days that come once a year, for whole communities and camps for displaced families, and for the people you love wherever they are. Choose what fits, sign up here, and pay monthly through Linilis."}),
    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Ways to be covered"}),r4h2("Pick the cover that fits."),
      e.jsx(R4Carousel,{slides,label:"Ways to be covered"})),

    r4h("div",{ref:plansRef,style:{scrollMarginTop:80}},
    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Protected venue plans"}),
      r4h("div",{className:"r4-pbar"},
        r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight m-0"},"One monthly fee. Covered every week."),
        r4h("div",{className:"r4-pbar-ctrl"},
          r4h("div",{className:"r4-seg r4-seg-lemon",role:"group","aria-label":"Billing"},[["month","Monthly"],["year","Yearly"]].map(([k,l])=>r4h("button",{key:k,type:"button",className:k===bill?"on":"",onClick:()=>setBill(k)},l))))),
      r4h("div",{className:"r4-plans",style:{"--n":3,marginTop:28}},R4_VPLANS.map((p,i)=>{const m=V.venues[p[0]];return r4h("div",{key:p[0],className:"r4-plan"+(i===1?" r4-plan-hot":""),style:{borderColor:i===1?R4C.lemon:"#2A2A2A"}},
        i===1?r4h("span",{className:"r4-pop",style:{background:R4C.lemon}},"Most chosen"):null,
        r4h("h3",{className:"text-2xl mb-1"},p[1]),r4h("p",{className:"r4-muted mb-1"},p[2]),r4h("p",{className:"r4-muted mb-4",style:{fontSize:13}},p[3]),
        r4h("div",{className:"r4-price"},r4h("b",{style:{color:R4C.lemon}},r4usd(bill==="year"?m*10:m)),r4h("span",null,bill==="year"?"/year":"/month")),
        bill==="year"?r4h("p",{className:"r4-muted",style:{fontSize:12,margin:"-6px 0 10px"}},"Two months free"):null,
        r4h("ul",{className:"r4-feat"},p[5].map(x=>r4h("li",{key:x},r4h("span",{style:{color:R4C.lemon}},"✓"),x))),
        r4h("p",{className:"r4-muted",style:{fontSize:12,margin:"0 0 12px"}},"Extra covered day: "+r4usd(V.extraDay[p[0]])),
        r4h("button",{type:"button",className:"r4-btn r4-btn-block",style:{background:R4C.lemon},onClick:()=>setOpen(p)},"Protect my venue"))})),
      r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:14}},"Prices in US dollars, paid through Linilis. Local-currency prices are set for each country. Placeholder prices, to be confirmed before launch. A fixed share of every plan goes to the Relief Fund."))),

    r4sec(e.jsx(jd,{color:R4C.lemon,children:"How it works"}),r4h2("From sign-up to covered, in two weeks."),
      r4h("div",{className:"grid sm:grid-cols-2 lg:grid-cols-4 gap-4"},
        r4card("1. Choose and sign up","Pick a level above and tell us about your venue. No payment yet."),
        r4card("2. One mapping visit","Our team maps your entrances, car park, assembly point and nearest partner hospital into the Dispatch Centre, and hands over your badge."),
        r4card("3. Pay and you're covered","A Linilis link lets you pay monthly or yearly. Cover starts the moment payment is confirmed."),
        r4card("4. Mark your big days","Each month, mark your covered days in the portal. Move up a level, down a level or cancel at any time."))),

    r4h("div",{ref:eventsRef,style:{scrollMarginTop:80}},
    r4sec(r4h("div",{className:"grid lg:grid-cols-2 gap-8 items-start"},
      r4h("div",null,e.jsx(jd,{color:R4C.yellow,children:"Protected events · One-off"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-4"},"Cover for your biggest day."),
        r4h("p",{className:"text-[#B8B8B8]"},"For events too big for a monthly plan: a pre-event safety walk, a drone overhead, pop-up safety cameras on the blind spots you agree, and responders on standby. Cameras come down after the event."),
        r4h("div",{className:"r4-lines",style:{marginTop:18}},
          r4h("div",{className:"r4-line r4-line-head"},r4h("span",null,"Level"),r4h("span",null,"Crowd"),r4h("span",null,"Per event day")),
          R4_VEVENTS.map(([k,l,c,d])=>r4h("div",{key:k,className:"r4-line"},
            r4h("span",null,r4h("i",{style:{background:R4C.yellow}}),r4h("b",null,l),r4h("small",{className:"r4-muted",style:{display:"block",fontSize:12,marginTop:4}},d)),
            r4h("span",null,c),r4h("span",null,(k==="major"?"From ":"")+r4usd(V.events[k]))))),
        r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:12}},"Subscribing venues get "+V.eventDiscount+"% off. Placeholder prices, confirmed in your quote.")),
      e.jsx(R4InboxForm,{kind:"subscription",subject:v=>"Protected event · "+(v.event||"enquiry")+(v.date?" · "+v.date:""),color:R4C.yellow,cta:"Request event cover",
        note:"We reply within two working days with a quote. For emergencies, call or text 4040.",
        fields:[["event","Event name","text",1],["venue","Venue and city","text",1],["date","Date","date",1],["crowd","Expected crowd","number",1],["level","Level","select:Essential|Standard|Major|Not sure",1],["name","Your name","text",1],["email","Email","email",1],["phone","Phone or WhatsApp","tel",1],["message","Anything else we should know","textarea"]]})))),

    r4h("div",{ref:sponRef,style:{scrollMarginTop:80}},
    r4sec(e.jsx(jd,{color:R4C.white,children:"Communities and IDP camps · Sponsored cover"}),r4h2("Residents pay nothing. A sponsor covers everyone."),
      r4h("p",{className:"text-[#B8B8B8] max-w-3xl",style:{marginTop:-16,marginBottom:28}},"For villages, neighbourhoods and camps for internally displaced people, where crowds live together every day and few can pay. A government agency, an NGO, a humanitarian agency, a company or a faith group pays one monthly fee for the whole site. Where no sponsor is found, the Relief Fund still pays for anyone rescued."),
      r4h("div",{className:"grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-start"},
        r4h("div",null,
          r4h("div",{className:"r4-lines"},
            r4h("div",{className:"r4-line r4-line-head"},r4h("span",null,"Size"),r4h("span",null,"Residents"),r4h("span",null,"Per month")),
            R4_VSPONSORED.map(([k,l,c])=>r4h("div",{key:k,className:"r4-line"},r4h("span",null,r4h("i",{style:{background:R4C.white}}),r4h("b",null,l)),r4h("span",null,c),r4h("span",null,r4h("b",null,r4usd(V.sponsored[k])))))),
          r4h("div",{className:"grid sm:grid-cols-2 gap-4",style:{marginTop:20}},
            r4card("The site, mapped","Entrances, paths, clinics, water points, schools and gathering spots go into the Dispatch Centre, so responders find people fast, even where there are no street names."),
            r4card("Heroes who live there","We train residents as 4040 Heroes: first aid, fire safety and how to guide responders in. They are first at the scene, day and night."),
            r4card("Help with no data","Anyone can reach us by calling or texting 4040, or with Silent SOS (*4040#) from the most basic phone. No app, no data, no airtime worries."),
            r4card("Built for camps","Fires, floods, outbreaks and births at night. We link with camp management, the SEMA and NEMA, and the sponsor gets a monthly safety summary.")),
          r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:14}},"Placeholder prices in US dollars, confirmed in each sponsor agreement. We never share residents’ personal details with sponsors: the summary is counts and response times only.")),
        e.jsx(R4InboxForm,{kind:"partner",subject:v=>"Sponsor cover · "+(v.site||"community or camp")+(v.organisation?" · "+v.organisation:""),color:R4C.white,cta:"Sponsor a community or camp",
          note:"We reply within two working days. For emergencies, call or text 4040.",
          fields:[["organisation","Organisation","text",1],["sponsor","Type of sponsor","select:"+R4_SPONSORS.join("|"),1],["site","Community or camp name","text",1],["siteType","It is a","select:Community or neighbourhood|IDP camp|Not sure",1],["where","State and LGA","text",1],["residents","Roughly how many residents?","number",1],["name","Your name","text",1],["email","Email","email",1],["phone","Phone or WhatsApp","tel"],["message","Anything else we should know","textarea"]]})))),

    r4sec(e.jsx(jd,{color:R4C.lemon,children:"Safety, not surveillance"}),r4h2("We watch for people who need help. Not for who they are."),
      r4h("div",{className:"grid lg:grid-cols-3 gap-4"},
        r4card("No tracking of your people","No permanent cameras, no facial recognition, no number-plate reading, no tracking of attendees."),
        r4card("Your layout only","The venue map holds entrances, routes and assembly points. It holds no personal data about the people who come."),
        r4card("Police matters go to the police","Crime and security threats go to the police and your own security team. We don't gather intelligence. Your data is handled under the Nigeria Data Protection Act."))),

    open?e.jsx(R4VenueSignup,{plan:open,bill,onClose:()=>setOpen(null)}):null)}
