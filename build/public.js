/* =====================================================================
   PUBLIC SITE · December 2026 restructure
   The public site now speaks to the person using Rescue4040:
     • the home page leads with the person in danger (R4Doors)
     • "Who we serve" (#/cover) sets out each group we serve, what they
       get and how each one pays, with every revenue line (R4Cover,
       R4RevenueLines)
     • the technical blueprint is a downloadable pack for partners and
       investors (R4PackBar on #/blueprint, R4PackCard in the Partner centre)
   Staff tools (Dispatch Centre, Responder app, Hospital portal, Relief
   desk, Team inbox, launch kit) are reached from Staff sign-in, not
   from the public menus.
   ===================================================================== */
const R4_PACK={pdf:"/rescue4040-technical-pack.pdf",html:"/rescue4040-technical-pack.html"};

/* ---------- home: three quick doors under the hero ---------- */
function R4Doors(){
  const D=[
    ["#F05D5E","Calling for someone else?","You do not need to know them. Call or text 4040 and say where they are. We find them through your phone.","help","What to tell the dispatcher","door-stranger","road-guardian"],
    ["#FFF44F","Can't speak safely?","Dial *4040# from any phone, even with no data. Four quick choices and help is on its way. We never call you back.","silent","How Silent SOS works","door-silent","telco4040"],
    ["#BCED09","Want to share your exact spot?","While you talk to the dispatcher, one tap on our Get help page finds your location so you can read it out.","help","Find my location","door-location","drone"]];
  return r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-4 md:grid-cols-3"},
    D.map(([c,t,b,r,l,ph,art])=>r4h("a",{key:t,href:jt(r),className:"flex flex-col gap-2 p-6 rounded-2xl bg-[#111] no-underline text-white",style:{border:"1.5px solid "+c+"66"}},
      e.jsx(R4Photo,{name:ph,k:art,className:"r4-card-art",label:t}),
      r4h("h3",{className:"text-xl m-0 mt-2"},t),
      r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b),
      r4h("span",{className:"inline-flex items-center gap-1 mt-auto pt-2 text-sm font-bold",style:{color:c}},l," ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))))))}

/* ---------- Who we serve (#/cover) ---------- */
const R4_SERVE=[
  ["individuals","Families and individuals","Individual Basic, Family Plan and Elite Personal, with your medical profile ready at the hospital and My Circle to tell your family where you are.","You pay monthly, or yearly at a discount."],
  ["business","Businesses and organisations","Essential, Professional and Executive cover for your staff, sites, estates, fleets and events.","Priced per enrolled staff member, paid yearly or each quarter."],
  ["government","Government and agencies","Cover for road crash corridors, maternal emergencies, disasters and security incidents across an LGA or a state.","A yearly retainer, or a fee for each incident handled, with service levels in writing."],
  ["vulnerable","People who cannot pay","Rescue, treatment and support for the family afterwards, at no cost to them.","Paid in full by the Relief Fund, which every plan and contract helps to fill."]];

const R4_LINES=[
  ["Family and personal plans","Individuals and households","Monthly or yearly subscription","#FF715B"],
  ["Cover my parents","Families living abroad","Monthly subscription in pounds, dollars, euros or Canadian dollars","#FF715B"],
  ["Protected Venue","Churches, event centres, hotels, malls, estates and stadiums; sponsors of communities and IDP camps","Monthly or yearly subscription per venue or site, plus one-off event cover","#BCED09"],
  ["Business plans","Employers, estates, fleets and events","Per enrolled staff member, yearly or quarterly","#FFF44F"],
  ["Government contracts","Ministries, agencies and local governments","Yearly retainer per LGA or state, or a fee per incident","#BCED09"],
  ["4040 in your app","Banks, ride-hailing, insurers and trackers","Per covered user, per alert, or a yearly contract","#BCED09"],
  ["Network commission","Ambulance, tow, air and marine operators","A commission on every completed job","#FFFFFF"],
  ["Idle capacity","Aircraft and boat operators","A revenue share on standby and empty-leg time put to use","#FFFFFF"],
  ["Insights","Governments, insurers and planners","Anonymised maps of hotspots and response times. Never personal data","#FFFFFF"],
  ["Sponsorship","Companies and their foundations","Sponsor a drone pad, an ambulance, or cover for a community","#F05D5E"],
  ["SpacePlacers pledge","SpacePlacers","Pays its clients' cover and gives 1% of platform revenue to the Relief Fund","#F05D5E"],
  ["Gifts","Individuals, the diaspora, foundations","Donations to the Relief Fund. They extend the network; they do not run it","#F05D5E"]];

function R4RevenueLines(){
  return r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},
    e.jsx(jd,{color:mt.yellow,children:"How Rescue4040 is paid for"}),
    r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-3"},"Twelve ways money comes in."),
    r4h("p",{className:"text-[#B8B8B8] max-w-2xl mb-8"},"Most of the money comes from people and organisations paying for a service they value. A fixed share of every plan and contract goes to the Relief Fund, held in escrow, so people who cannot pay are rescued at no cost to them."),
    r4h("div",{className:"r4-lines"},
      r4h("div",{className:"r4-line r4-line-head"},r4h("span",null,"Revenue line"),r4h("span",null,"Who pays"),r4h("span",null,"How it is paid")),
      R4_LINES.map(([t,w,h,c],i)=>r4h("div",{key:t,className:"r4-line"},
        r4h("span",null,r4h("i",{style:{background:c}}),r4h("b",null,(i+1)+". "+t)),r4h("span",null,w),r4h("span",null,h)))),
    r4h("a",{href:jt("funding"),className:"inline-flex items-center gap-1 mt-6 text-sm font-bold no-underline",style:{color:mt.yellow}},"How we are funded, in full ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))))}

function R4Cover(){
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Who we serve",title:"Help is free for anyone in danger.",accent:"Cover is for everyone else.",children:"These are the people and organisations we serve, what each one gets, and how each one pays. Every plan also pays for someone who cannot."}),
    r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14 grid sm:grid-cols-2 gap-4"},
      R4_SERVE.map(([k,t,b,pay])=>{const S=R4SEG[k];return r4h("a",{key:k,href:jt(S.route),className:"group flex flex-col rounded-3xl bg-[#111] no-underline text-white overflow-hidden",style:{border:"1.5px solid "+S.color}},
        e.jsx(R4Photo,{name:"serve-"+k,k:S.art,className:"r4-door-art",label:t}),
        r4h("div",{className:"p-6 flex flex-col gap-2"},
          r4h("h3",{className:"text-2xl"},t),
          r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b),
          r4h("p",{className:"text-sm m-0 mt-1"},r4h("b",{style:{color:S.color}},"How it is paid: "),r4h("span",{className:"text-[#D8D8D8]"},pay)),
          r4h("span",{className:"inline-flex items-center gap-1 mt-2 text-sm font-bold",style:{color:S.color}},S.cta==="Subscribe"?"See plans and subscribe":S.cta," ",e.jsx(Fr,{className:"h-3.5 w-3.5"}))))}))),
    e.jsx(R4ParentsDoor,{}),
    e.jsx(R4Protect,{}),
    e.jsx(R4RevenueLines,{}),
    r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10 flex flex-wrap items-center justify-between gap-4"},
      r4h("p",{className:"text-[#B8B8B8] m-0"},"Run a hospital, an ambulance, a tow truck, an aircraft or a boat? Join the network and earn from every completed job."),
      r4h("a",{href:jt("partners"),className:"inline-flex items-center h-11 px-5 rounded-xl border border-[#2A2A2A] hover:border-[#BCED09] text-white font-bold no-underline"},"Partner centre"))))}

/* ---------- technical pack ---------- */
function R4PackBar(){
  return r4h("section",{className:"border-b border-[#2A2A2A] bg-[#0d0d0d]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4"},
    r4h("div",null,r4h("p",{className:"r4-k",style:{color:mt.lemon,marginBottom:4}},"For partners and investors"),
      r4h("p",{className:"m-0 text-[#D8D8D8]"},"The full technical pack: how a 4040 alert becomes a rescue, phase by phase. Targets are design goals, to be proven in the pilot.")),
    r4h("div",{className:"flex flex-wrap gap-2"},
      r4h("a",{href:R4_PACK.pdf,download:"",className:"r4-btn",style:{background:mt.lemon}},"Download the pack (PDF)"),
      r4h("a",{href:R4_PACK.html,target:"_blank",rel:"noopener",className:"r4-mini",style:{height:48,display:"inline-flex",alignItems:"center"}},"Open as a web page"))))}

function R4PackCard(){
  return r4sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-center"},
    r4h("div",null,e.jsx(jd,{color:R4C.lemon,children:"Technical pack"}),r4h("h2",{className:"text-3xl sm:text-4xl tracking-tight mt-3 mb-4"},"How the network works, in detail."),
      r4h("p",{className:"text-[#B8B8B8] m-0"},"Six phases from the first 4040 signal to the hospital and the Relief Fund: signals, drone reconnaissance, classification, deployment, medicine delivery and the dispatch dashboard. For hospitals, operators, agencies, mobile networks and investors.")),
    r4h("div",{className:"flex flex-wrap gap-2 lg:justify-end"},
      r4h("a",{href:R4_PACK.pdf,download:"",className:"r4-btn",style:{background:R4C.lemon}},"Download the pack (PDF)"),
      r4h("a",{href:jt("blueprint"),className:"r4-mini",style:{height:48,display:"inline-flex",alignItems:"center"}},"Interactive version"))))}

/* ---------- real photos, with the illustration as fallback ----------
   Put a photo in /images named after its slot (for example
   images/net-drone.jpg) and rebuild: it replaces the illustration there.
   build.py lists the photos it finds in window.R4_PHOTOS, so the site never
   asks for a photo that is not there. See images/README.md for every slot. */
function R4Photo({name,k,className:c,style:st,label:lb}){
  const L=window.R4_PHOTOS||{},f=L[name],[bad,setBad]=w.useState(!1);
  if(!f||bad)return e.jsx(R4Pic,{k,className:c,style:st,label:lb});
  const fx=(window.R4_PHOTO_FX||{})[name];
  return r4h("img",{src:/^https?:/.test(f)?f:"/images/"+f,alt:lb||"",loading:"lazy",className:(c||"")+" r4-photo",style:fx?{...(st||{}),filter:fx,transform:"scale(1.05)"}:st,onError:()=>setBad(!0)})}

/* ---------- B2VI page: grant funding for the Dispatch Centre ---------- */
function R4DispatchFund(){
  const C="#F05D5E";
  const builds=[
    ["The Dispatch Centre","Call-taking stations and the dispatch dashboard, staffed around the clock by trained dispatchers who answer every 4040 call and text."],
    ["The video wall","Live drone feeds and scene reports on one wall, so dispatchers see what is happening before they send anyone."],
    ["Drone first response","Drones that reach the scene first and tell dispatch what is needed: an ambulance, a fire crew, a boat or an airlift."],
    ["People and partners","Dispatcher training, 4040 Heroes in the community, and live links to partner hospitals and agencies such as NEMA."]];
  const account=[
    ["Kept separate","Grant money is held apart from operating income and spent only on what we agree with you."],
    ["Reported against milestones","You get regular reports on build progress, calls answered, response times and outcomes."],
    ["Open to inspection","Every Relief Fund payout appears on the impact dashboard. Funders can visit the Dispatch Centre."]];
  return r4h("section",{className:"border-b border-[#2A2A2A] bg-[#0d0d0d]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},
    e.jsx(jd,{color:C,children:"For funders and foundations"}),
    r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-4"},"Fund the room where every rescue begins."),
    r4h("p",{className:"text-[#B8B8B8] max-w-3xl mb-8"},"The Relief Fund pays for each rescue. The Dispatch Centre is what makes rescue possible at all. It answers the call, sends the drone and activates the right responders, with help activated within 12 minutes as our design target. We are raising grant funding to build it, starting with Lagos. Every person this page protects reaches help through it."),
    r4h("div",{className:"grid sm:grid-cols-2 gap-4 mb-10"},builds.map(([t,b],i)=>r4h("div",{key:t,className:"p-5 rounded-2xl bg-[#111] border border-[#2A2A2A]"},
      r4h("p",{className:"r4-k",style:{color:C,marginBottom:6}},"0"+(i+1)),
      r4h("h3",{className:"text-lg mb-1"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b)))),
    r4h("h3",{className:"text-2xl mb-4"},"How we account for your grant"),
    r4h("div",{className:"grid gap-3 mb-8"},account.map(([t,b])=>r4h("div",{key:t,className:"p-5 rounded-2xl bg-[#111] border border-[#2A2A2A]"},
      r4h("h3",{className:"text-lg mb-1"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b)))),
    r4h("div",{className:"flex flex-wrap gap-2"},
      r4h("a",{href:R4_PACK.pdf,download:"",className:"r4-btn",style:{background:C}},"Download the technical pack"),
      r4h("a",{href:jt("partners"),className:"inline-flex items-center h-11 px-5 rounded-xl border border-[#2A2A2A] hover:border-[#BCED09] text-white font-bold no-underline"},"Talk to us about a grant"))))}
