#!/usr/bin/env python3
"""Build index.html for Rescue4040.

Starts from build/original.html (the compiled single-file app), applies the
text edits below, weaves in build/features.js and build/features.css, and
writes ../index.html. Every edit states how many times its text must appear,
so a mismatch stops the build instead of silently changing the wrong thing.

Run:  python3 build/build.py
"""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
src = (HERE / "original.html").read_text(encoding="utf-8")
features = "\n".join([(HERE / f).read_text(encoding="utf-8") for f in ("features.js", "net.js", "countries.js", "silent.js", "partners.js", "public.js", "venue.js", "prices.js", "cofund.js", "deploy.js")] + [(ROOT / "api" / "_menu.js").read_text(encoding="utf-8")])
vendor = (HERE / "vendor" / "supabase-2.120.0.min.js").read_text(encoding="utf-8")
import json
cfg_path = HERE / "config.json"
cfg = json.loads(cfg_path.read_text(encoding="utf-8")) if cfg_path.exists() else {}
css = (HERE / "features.css").read_text(encoding="utf-8")

if "</script" in features or "</script" in vendor:
    sys.exit("features.js must not contain a closing script tag")

EMAIL = "support@rescue4040.com"

EDITS = [
    # ---------- contact email ----------
    ('va="support@spaceplacers.com"', f'va="{EMAIL}"', 1),
    ('" support@spaceplacers.com"', f'" {EMAIL}"', 2),

    # ---------- new routes, pages, navigation ----------
    ('"heroes","my-circle"],Np=', '"heroes","my-circle","live","developers"],Np=', 1),
    ('case"help":return e.jsx(z1,{});',
     'case"live":return e.jsx(R4LivePage,{},window.location.hash);case"developers":return e.jsx(R4Dev,{});case"help":return e.jsx(z1,{});', 1),
    ('const R4MAP={"heroes":"heroes",', 'const R4MAP={"developers":"telco4040","heroes":"heroes",', 1),
    ('{r:"cover",label:"Get covered"},{r:"my-circle",label:"My Circle"}',
     '{r:"cover",label:"Get covered"},{r:"developers",label:"4040 in your app"},{r:"my-circle",label:"My Circle"}', 1),
    ('["cover","Get covered"],["my-circle","My Circle"]]',
     '["cover","Get covered"],["my-circle","My Circle"],["developers","4040 in your app"]]', 1),

    # ---------- Dispatch Centre: two new tabs ----------
    ('"Live Operations (",B.activeIncidents,")"]}),',
     '"Live Operations (",B.activeIncidents,")"]}),'
     'e.jsx(et,{value:"caller-live",className:"data-[state=active]:bg-[#F05D5E] data-[state=active]:text-black text-neutral-300 font-medium",children:"Caller Live"}),'
     'e.jsx(et,{value:"call-assist",className:"data-[state=active]:bg-[#F05D5E] data-[state=active]:text-black text-neutral-300 font-medium",children:"Call Assistant"}),', 1),
    ('e.jsx(tt,{value:"live",children:e.jsx($w,{})}),',
     'e.jsx(tt,{value:"live",children:e.jsx($w,{})}),e.jsx(tt,{value:"caller-live",children:e.jsx(R4LiveDesk,{})}),e.jsx(tt,{value:"call-assist",children:e.jsx(R4Assist,{})}),', 1),

    # ---------- store: new tabs must reload the saved state (seed said version 1, loader wants 2) ----------
    ('return{version:1,incidents:[],units:j1()', 'return{version:M1,incidents:[],units:j1()', 1),

    # ---------- store: actions for the caller link ----------
    ('case"NOTE":{const d=Vt(l,r.id);',
     'case"R4_TOKEN":{const d=Vt(l,r.id);return d?(d.r4live={...(d.r4live||{}),token:r.token},l):i}'
     'case"R4_LINK":{const d=Vt(l,r.id);return d?(d.r4live={...(d.r4live||{}),sentAt:r.at,token:r.token||(d.r4live||{}).token},Qe(d,r.at,"Live link texted to caller "+d.caller.phone,r.who??"Dispatcher"),l):i}'
     'case"R4_LOCATE":{const d=Vt(l,r.id);if(d&&r.ref&&d.r4live&&(d.r4live.lref||0)>=r.ref)return i;return d?(d.location={lat:r.lat,lng:r.lng,address:r.address,approximate:!1},d.r4live={...(d.r4live||{}),acc:r.acc,fixAt:r.at,plus:r.plus,lref:r.ref||(d.r4live||{}).lref},Qe(d,r.at,`Exact location from caller\'s phone: ${r.plus} (±${r.acc} m)`,"Caller link"),l):i}'
     'case"R4_VIDEO":{const d=Vt(l,r.id);if(d&&r.ref&&d.r4live&&(d.r4live.vref||0)>=r.ref)return i;return d?(d.r4live={...(d.r4live||{}),video:r.on,videoAt:r.at,vref:r.ref||(d.r4live||{}).vref},Qe(d,r.at,r.on?"Caller started live video":"Caller ended live video","Caller link"),l):i}'
     'case"NOTE":{const d=Vt(l,r.id);', 1),

    # ---------- store ⇄ live connection (build/net.js) ----------
    ('h=w.useCallback((v,g)=>{var y;const f=I1(d.current,v);f!==d.current&&(d.current=f,i(f),L1(f),g&&v.type!=="TICK"&&((y=m.current)==null||y.postMessage(v)))},[]);',
     'h=w.useCallback((v,g)=>{var y;if(v&&v._aid){if(r4seen.has(v._aid))return;r4seen.add(v._aid)}const f=I1(d.current,v);if(f!==d.current&&v&&v._aid)f.r4aids=[...(d.current.r4aids||[]).slice(-400),v._aid];f!==d.current&&(d.current=f,i(f),L1(f),g&&v.type!=="TICK"&&((y=m.current)==null||y.postMessage(v),window.__r4out&&window.__r4out(v)))},[]);', 1),
    ('m.current&&(m.current.onmessage=f=>h(f.data,!1));',
     'm.current&&(m.current.onmessage=f=>h(f.data,!1));window.__r4recv=f=>h(f,!1);window.__r4snap=()=>d.current;window.__r4load=f=>{d.current=f;i(f);L1(f)};', 1),
    ('const g={...v,at:v.at??Date.now()};h(g,!0)}', 'const g={...v,at:v.at??Date.now(),_aid:v._aid??r4aid()};h(g,!0)}', 1),
    ('return e.jsx(Gx.Provider,{value:{state:r,now:l,act:x}', 'window.__r4act=x;return e.jsx(Gx.Provider,{value:{state:r,now:l,act:x}', 1),

    # ---------- staff sign-in, gate, live track page, public reports ----------
    ('"live","developers"],Np=', '"live","developers","staff"],Np=', 1),
    ('function uN0({route:n}){const r=ss("home");switch(n){',
     'function uN0({route:n}){const r=ss("home");r4useNet();if(R4_OPS_ROUTES.includes(n)&&!r4canOps())return e.jsx(R4Gate,{route:n});switch(n){case"staff":return e.jsx(R4Staff,{});', 1),
    ('case"track":return e.jsx(Z1,{},window.location.hash);',
     'case"track":return r4live()&&!r4isStaff()?e.jsx(R4TrackLive,{},window.location.hash):e.jsx(Z1,{},window.location.hash);', 1),
    ('e.jsx(R4Banner,{route:p.route}),e.jsx(uN0,p)', 'e.jsx(R4Banner,{route:p.route}),e.jsx(uN0,p),e.jsx(R4NetPill,{})', 1),
    ('["relief-cases","Relief case desk"],["help","Get help now"]]', '["relief-cases","Relief case desk"],["help","Get help now"],["staff","Staff sign-in"]]', 1),
    ('n({type:"CREATE_INCIDENT",id:y,source:"web",', 'r4pub(n)({type:"CREATE_INCIDENT",id:y,source:"web",', 1),
    ('e.jsx(Ns,{className:"h-3 w-3 mr-1"}),"TRAINING MODE"]', 'e.jsx(Ns,{className:"h-3 w-3 mr-1"}),r4live()&&r4isStaff()?"LIVE":"TRAINING MODE"]', 1),

    # ---------- location: say what really happens ----------
    ("your phone's location arrives with the call, so you never have to explain where you are.",
     "your network's position for your phone comes with the call. The dispatcher can also text you a link: one tap pins your exact spot and, if you choose, shows them the scene on live video. No app needed.", 1),
    ('["Phone GPS","The caller’s phone sharpens it to the exact spot."]',
     '["One-tap link","Dispatch texts the caller a link. One tap pins the exact spot from the phone’s GPS and can open live video of the scene."]', 1),
    ('o({text:`${y}, ${N}`,', 'o({text:`${y}, ${N} · code ${r4plus(+y,+N).short}`,', 1),
    ('["Where you are","Read out your coordinates, the street and a landmark."]',
     '["Where you are","Read out your short location code, the street and a landmark."]', 1),

    ('["Network position","The caller’s phone location arrives with every 4040 call or text."]',
     '["Network position","The network’s position for the caller’s phone comes with every 4040 call or text."]', 1),
    # ---------- one response promise: 12 minutes ----------
    ('averageResponseTime:"< 15 min"', 'averageResponseTime:"12 min"', 1),
    ('targetResponseTime:"< 15 minutes"', 'targetResponseTime:"12 minutes"', 1),
    ('children:"< 15 min"}),e.jsx("p",{className:"text-sm text-white/80",children:"Avg Response"})',
     'children:"12 min"}),e.jsx("p",{className:"text-sm text-white/80",children:"Response promise"})', 1),
    ('"Average response time < 15 minutes in urban areas"', '"Drone on scene and responders moving within 12 minutes"', 1),
    ('children:"Ground response"}),e.jsx("p",{className:"text-3xl font-bold text-[#BCED09]",children:"<15 min"})',
     'children:"Ground response"}),e.jsx("p",{className:"text-3xl font-bold text-[#BCED09]",children:"12 min"})', 2),
    ("Average response time: 15 minutes.", "Moving within our 12-minute promise.", 1),
    ("Average response time: less than 15 minutes.", "Our promise: help moving within 12 minutes.", 1),

    # ---------- government page: no invented results or discounts ----------
    ('"25% discount for government contracts"', '"Volume pricing for state and national contracts"', 1),
    ('"100 incidents/month: $45,000 (vs $60,000 standard rate)"', '"Priced from population and incident volume, and set in your proposal."', 1),
    ('children:"Worked example: state emergency management agency"', 'children:"What a government contract includes"', 1),
    ('e.jsx("li",{children:"• Contract Value: ₦15M/quarter"}),e.jsx("li",{children:"• Incidents Handled: 1,234 in 2024"}),e.jsx("li",{children:"• Lives Saved: 156 (estimated)"}),e.jsx("li",{children:"• Cost Savings vs In-House: ₦4.2M annually (25% reduction)"}),e.jsx("li",{children:"• Public Satisfaction: 87% approval rating"})',
     'e.jsx("li",{children:"• 24/7 4040 dispatch for your state or country"}),e.jsx("li",{children:"• Drone-first scene reports on every serious call"}),e.jsx("li",{children:"• Relief Fund cover for residents who cannot pay"}),e.jsx("li",{children:"• Monthly response-time and outcome reports"}),e.jsx("li",{children:"• Your agencies, such as NEMA, linked to the dispatch board"})', 1),

    # ---------- impact page: mark sample figures ----------
    ('children:"+12% this month"', 'children:"Sample figures"', 1),

    # ---------- relief, donate, CSR: no tax claims ----------
    ('children:"Tax Deductible"', 'children:"Every payout published"', 1),
    ('children:"Tax Benefits"}),e.jsx("p",{className:"text-sm text-neutral-400",children:"All corporate donations are tax-deductible. Receive detailed reports for fiscal compliance."})',
     'children:"Full reporting"}),e.jsx("p",{className:"text-sm text-neutral-400",children:"Receive detailed reports on every naira you give, for your board and your auditors."})', 1),
    ('children:"Tax Receipt Provided"', 'children:"Receipt provided"', 1),

    # ---------- B2VI page: grant funding section for the Dispatch Centre ----------
    ('}),mine.length?e.jsx("section",{className:"border-b border-[#2A2A2A]",children:e.jsxs("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-12",children:[e.jsx(jd,{color:S.color,children:"Your requests on this device"})',
     '}),k==="vulnerable"?e.jsx(R4DispatchFund,{}):null,mine.length?e.jsx("section",{className:"border-b border-[#2A2A2A]",children:e.jsxs("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-12",children:[e.jsx(jd,{color:S.color,children:"Your requests on this device"})', 1),
    # ---------- plan names: B2C, B2B, B2G, B2VI ----------
    ('"B2B, B2G, and B2I emergency response plans with 4040 short code access"', '"B2C, B2B, B2G and B2VI emergency response plans with 4040 short code access"', 1),
    ('"Access to B2B, B2G, and B2I contract opportunities"', '"Access to B2C, B2B, B2G and B2VI contract opportunities"', 1),
    ('"Individual (B2I)"', '"Individual (B2C)"', 1),
    ('children:"Coverage:"}),e.jsx("span",{className:"font-bold",children:"Nationwide"})',
     'children:"Coverage:"}),e.jsx("span",{className:"font-bold",children:"Across Africa, country by country"})', 1),

    # ---------- pan-African, not Nigeria-only ----------
    ("last-mile emergency medical services across Nigeria.", "last-mile emergency medical services across Africa.", 1),
    ('"4040"})," from any network across Nigeria for immediate', '"4040"})," from any network for immediate', 1),
    ('"Immediate crisis response and relief across Nigeria"', '"Immediate crisis response and relief across Africa"', 2),
    ("Free emergency hotline available across Nigeria 24/7. Works on MTN, Airtel, Glo and 9mobile.", "Free emergency hotline, 24/7. In Nigeria it works on MTN, Airtel, Glo and 9mobile, with more countries joining.", 1),
    ("emergency service providers across Nigeria", "emergency service providers across Africa", 1),
    ("help save lives across Nigeria.", "help save lives across Africa.", 1),
    ('"Active contracts with national and state governments across Nigeria"', '"Contracts with national and state governments"', 1),
    ("building safer communities across Nigeria through", "building safer communities across Africa through", 1),
    ("vessel, or facility anywhere in Nigeria", "vessel, or facility anywhere we operate", 1),
    ('"Join Nigeria\'s emergency tow &"', '"Join Africa\'s emergency tow &"', 1),

    # ---------- country launch kit (build/countries.js) ----------
    ('e.jsxs("div",{className:"bg-[#F05D5E] text-black text-[13px] font-semibold text-center px-4 py-2",children:["Partner preview of rescue4040.io · In danger right now? Call or text"," ",e.jsx("a",{href:"tel:4040",className:"underline font-extrabold",children:"4040"})," on any network"]})',
     'e.jsx(R4TopBar,{})', 1),
    ('g=[["4040","Rescue4040 dispatch","tel:4040"],', 'g=r4numbers([["4040","Rescue4040 dispatch","tel:4040"],', 1),
    ('["0803 200 3557","Federal Fire Service","tel:08032003557"]];', '["0803 200 3557","Federal Fire Service","tel:08032003557"]]);', 1),
    ('e.jsx("path",{d:`M0 ${lt*.86} C', 'r4lagos()&&e.jsx("path",{d:`M0 ${lt*.86} C', 1),
    ('e.jsx("path",{d:`M${ft*.36} ${lt*.62} C', 'r4lagos()&&e.jsx("path",{d:`M${ft*.36} ${lt*.62} C', 1),
    ('q1.map(h=>{const x=Px.find(g=>g.name===h);', '(r4lagos()?q1:[]).map(h=>{const x=Px.find(g=>g.name===h);', 1),
    ('{pos:v1,name:"Lagos (location to be confirmed)",approximate:!0}', '{pos:{...v1},name:r4cityName()+" (location to be confirmed)",approximate:!0}', 1),
    ('"live","developers","staff"],Np=', '"live","developers","staff","countries"],Np=', 1),
    ('switch(n){case"staff":return e.jsx(R4Staff,{});', 'switch(n){case"staff":return e.jsx(R4Staff,{});case"countries":return e.jsx(R4Countries,{});', 1),
    ('const R4MAP={"developers":"telco4040",', 'const R4MAP={"countries":"about","developers":"telco4040",', 1),
    ('{r:"developers",label:"4040 in your app"},', '{r:"developers",label:"4040 in your app"},{r:"countries",label:"Where we operate"},', 1),
    ('["my-circle","My Circle"],["developers","4040 in your app"]]', '["my-circle","My Circle"],["developers","4040 in your app"],["countries","Where we operate"]]', 1),

    ('children:"Call or text 4040 on MTN, Airtel, Glo or 9mobile. A Rescue4040 dispatcher answers at once and sends the nearest responders. Free, from any phone, with no data or app needed."}',
     'children:r4reachLine("Call or text 4040 on MTN, Airtel, Glo or 9mobile. A Rescue4040 dispatcher answers at once and sends the nearest responders. Free, from any phone, with no data or app needed.")}', 1),
    ('accent:"Then share where you are.",children:"Call or text 4040 from any phone on any network. A dispatcher answers at once. While you talk, use this page to find your exact location and read it out."}),',
     'accent:"Then share where you are.",children:"Call or text 4040 from any phone on any network. A dispatcher answers at once. While you talk, use this page to find your exact location and read it out."}),e.jsx(R4HelpLocal,{}),', 1),

    # ---------- live board: real time, no training scenarios or board reset ----------
    ('e.jsxs("button",{className:Ue.lemon,onClick:()=>$1(r),children:[', 'r4training()&&e.jsxs("button",{className:Ue.lemon,onClick:()=>$1(r),children:[', 1),
    (']}),h?e.jsxs("span",{className:"inline-flex gap-2",children:[e.jsx("button",{className:Ue.red,onClick:()=>{r({type:"RESET"})',
     ']}),!r4training()?null:h?e.jsxs("span",{className:"inline-flex gap-2",children:[e.jsx("button",{className:Ue.red,onClick:()=>{r({type:"RESET"})', 1),
    ('children:[1,6,20,60].map(j=>e.jsx("option",{value:j,className:"bg-black"', 'children:(r4training()?[1,6,20,60]:[1]).map(j=>e.jsx("option",{value:j,className:"bg-black"', 1),
    ('children:"Command centre · simulated incidents for training and partner walk-throughs"', 'children:r4training()?"Command centre · simulated incidents for training and partner walk-throughs":"Live board · "+((r4boardCentre()||{}).name||"Dispatch Centre")', 1),

    # ---------- live site: no training labels or training tools for the public ----------
    ('e.jsxs("span",{className:"r4-live",children:[e.jsx("i",{}),"Training mode · from Dispatch Centre exercises"]})',
     'e.jsxs("span",{className:"r4-live",children:[e.jsx("i",{}),r4live()?"Measured from launch":"Training mode · from Dispatch Centre exercises"]})', 1),
    ('children:["Figures update live from the Dispatch Centre. Live 4040 figures replace training figures at launch. ",e.jsx("a",{href:jt("dispatch"),className:"text-white",children:"Run a training scenario"})]',
     'children:r4live()?["Real 4040 response times appear here once Rescue4040 opens to the public."]:["Figures update live from the Dispatch Centre. Live 4040 figures replace training figures at launch. ",e.jsx("a",{href:jt("dispatch"),className:"text-white",children:"Run a training scenario"})]', 1),
    ('!o&&e.jsx("button",{onClick:v,disabled:!m.location.trim(),', '!o&&r4training()&&e.jsx("button",{onClick:v,disabled:!m.location.trim(),', 1),

    # ---------- Silent SOS (build/silent.js, api/_menu.js) ----------
    ('"live","developers","staff","countries"],Np=', '"live","developers","staff","countries","silent"],Np=', 1),
    ('case"countries":return e.jsx(R4Countries,{});', 'case"countries":return e.jsx(R4Countries,{});case"silent":return e.jsx(R4Silent,{});', 1),
    ('const R4MAP={"countries":"about",', 'const R4MAP={"silent":"telco4040","countries":"about",', 1),
    ('{r:"countries",label:"Where we operate"},', '{r:"silent",label:"Silent SOS (*4040#)"},{r:"countries",label:"Where we operate"},', 1),
    ('["help","Get help now"],["staff","Staff sign-in"]]', '["help","Get help now"],["silent","Silent SOS (*4040#)"],["staff","Staff sign-in"]]', 1),
    ('"4040-sms":"4040 SMS",', '"4040-sms":"4040 SMS","4040-ussd":"4040 USSD (*4040#)",', 1),
    ('children:"Can\'t speak safely? Type the details here instead.', 'children:"Can\'t speak safely? Dial *4040# from any phone (see Silent SOS), or type the details here instead.', 1),

    # ---------- partner page: remove SpacePlacers listing language ----------
    ('"Asset owners listing properties, spaces, and physical facilities for sale, rent, or remodeling"',
     '"Hospitals, clinics, estates and venues that host responders, drone pads and AEDs"', 1),
    ('"Professionals offering services from real estate to construction, emergency response, and consulting"',
     '"Ambulance, fire, tow, marine and air operators who answer 4040 dispatches"', 1),
    ('children:"Nationwide reach"', 'children:"Pan-African reach"', 1),

    # ---------- December 2026 · Cover my parents, Trust & compliance, Partner centre, Team inbox (build/partners.js) ----------
    ('"live","developers","staff","countries","silent"],Np=', '"live","developers","staff","countries","silent","parents","trust","partners","inbox"],Np=', 1),
    ('case"silent":return e.jsx(R4Silent,{});', 'case"silent":return e.jsx(R4Silent,{});case"parents":return e.jsx(R4Parents,{});case"trust":return e.jsx(R4Trust,{});case"partners":return e.jsx(R4Partners,{});case"inbox":return e.jsx(R4Inbox,{});', 1),
    ('const R4MAP={"silent":"telco4040",', 'const R4MAP={"parents":"cover","trust":"government","partners":"hospitals","silent":"telco4040",', 1),
    ('{r:"relief-cases",label:"Relief Cases"},{r:"funding",label:"Funding"}]', '{r:"relief-cases",label:"Relief Cases"},{r:"funding",label:"Funding"},{r:"partners",label:"Partners"}]', 1),
    ('{r:"cover",label:"Get covered"},{r:"developers",label:"4040 in your app"},', '{r:"cover",label:"Get covered"},{r:"parents",label:"Cover my parents"},{r:"partners",label:"Partner centre"},{r:"trust",label:"Trust & compliance"},{r:"developers",label:"4040 in your app"},', 1),
    ('["silent","Silent SOS (*4040#)"],["staff","Staff sign-in"]]', '["silent","Silent SOS (*4040#)"],["staff","Staff sign-in"],["inbox","Team inbox"]]', 1),
    ('["cover","Get covered"],["my-circle","My Circle"],', '["cover","Get covered"],["parents","Cover my parents"],["partners","Partner centre"],["my-circle","My Circle"],', 1),
    ('["impact","Impact dashboard"],["blueprint","Response blueprint"]]', '["impact","Impact dashboard"],["blueprint","Response blueprint"],["trust","Trust & compliance"]]', 1),
    ('e.jsx(R4Banner,{route:p.route}),e.jsx(uN0,p)', 'e.jsx(R4DemoBar,{}),e.jsx(R4Banner,{route:p.route}),e.jsx(uN0,p)', 1),
    # every form also lands in the Team inbox; the email app is the fallback
    ('window.location.href=`mailto:${va}?subject=${encodeURIComponent("Rescue4040: "+n)}&body=${encodeURIComponent(o)}`,ms.success("Your email app is opening with these details. Press Send to deliver them to the Rescue4040 team.",`If nothing opens, email ${va} or call ${gi}.`)}',
     'r4inboxSend(/partner|hospital|operator|guardian|agenc|government|telco|api key/i.test(n)?"partner":"message",n,r,o,()=>{window.location.href=`mailto:${va}?subject=${encodeURIComponent("Rescue4040: "+n)}&body=${encodeURIComponent(o)}`,ms.success("Your email app is opening with these details. Press Send to deliver them to the Rescue4040 team.",`If nothing opens, email ${va} or call ${gi}.`)})}', 1),
    # plan sign-ups reach the team, not only this browser
    ('sok(rec);d&&d()', 'sok(rec);d&&d();r4inboxSub(rec)', 1),
    # office: Greenland Estate (interim)
    ('[Ye,"Emergency",e.jsx("span",{className:"text-[#F05D5E]",children:"4040"}),"tel:4040"]]', '[Ye,"Emergency",e.jsx("span",{className:"text-[#F05D5E]",children:"4040"}),"tel:4040"],[At,"Office",R4_OFFICE.short,R4_OFFICE.map]]', 1),
    ('children:["© ",new Date().getFullYear()," Rescue4040 · rescue4040.io · Payments by Linilis"]', 'children:["© ",new Date().getFullYear()," Rescue4040 · rescue4040.io · "+R4_OFFICE.short+" · Payments by Linilis"]', 1),
    ('e.jsx("a",{href:jt("contact"),className:"no-underline hover:text-white",children:"Contact"}),', 'e.jsx("a",{href:jt("contact"),className:"no-underline hover:text-white",children:"Contact"}),e.jsx("a",{href:jt("trust"),className:"no-underline hover:text-white",children:"Trust & compliance"}),e.jsx("a",{href:jt("partners"),className:"no-underline hover:text-white",children:"Partners"}),', 1),
    # Get covered: a door for families abroad
    ('e.jsx("section",{className:"border-b border-[#2A2A2A]",children:e.jsxs("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10 flex flex-wrap items-center justify-between gap-4",children:[e.jsx("p",{className:"text-[#B8B8B8] m-0",children:"Run an ambulance',
     'e.jsx(R4ParentsDoor,{}),e.jsx("section",{className:"border-b border-[#2A2A2A]",children:e.jsxs("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10 flex flex-wrap items-center justify-between gap-4",children:[e.jsx("p",{className:"text-[#B8B8B8] m-0",children:"Run an ambulance', 1),
    # ---------- December 2026 · Protected Venue (build/venue.js) ----------
    ('"parents","trust","partners","inbox"],Np=', '"parents","trust","partners","inbox","venue"],Np=', 1),
    ('case"parents":return e.jsx(R4Parents,{});', 'case"parents":return e.jsx(R4Parents,{});case"venue":return e.jsx(R4Venue,{});', 1),
    ('const R4MAP={"parents":"cover",', 'const R4MAP={"venue":"cover","parents":"cover",', 1),
    # ---------- December 2026 · Admin Portal price editor (build/prices.js) ----------
    ('"inbox","venue"],Np=', '"inbox","venue","prices"],Np=', 1),
    ('case"venue":return e.jsx(R4Venue,{});', 'case"venue":return e.jsx(R4Venue,{});case"prices":return e.jsx(R4Prices,{});', 1),
    # ---------- December 2026 · State deployment and video walls (build/deploy.js) ----------
    ('"venue","prices"],Np=', '"venue","prices","deploy","wall"],Np=', 1),
    ('case"prices":return e.jsx(R4Prices,{});', 'case"prices":return e.jsx(R4Prices,{});case"deploy":return e.jsx(R4Deploy,{});case"wall":return e.jsx(R4Wall,{});', 1),
    ('const R4MAP={"venue":"cover",', 'const R4MAP={"deploy":"government","venue":"cover",', 1),
    # ---------- December 2026 · banner photo for the Dispatch Centre ----------
    ('const R4MAP={"deploy":"government",', 'const R4MAP={"dispatch":"about","deploy":"government",', 1),

    # ---------- December 2026 · government co-funded areas in the Relief engine (build/cofund.js) ----------
    # a co-funded case gets 100% of the uncovered cost, capped only by its agreement
    ('function Jl(n,r){const i=[],l=Math.max(0,n.estimate-n.insurance),o=D1[n.tier],d=Vd[n.category];i.push(n.tier==="public"?"Member of the public: fund pays 60% of uncovered cost":n.tier==="spaceplacers"?"SpacePlacers client: fund pays 100% of uncovered cost":"Rescue4040 member: fund pays 90% of uncovered cost"),',
     'function Jl(n,r){const i=[],l=Math.max(0,n.estimate-n.insurance),cf=r4cofundRule(n),o=cf?cf.share:D1[n.tier],d=cf?cf.cap:Vd[n.category];i.push(cf?cf.why:n.tier==="public"?"Member of the public, not in a co-funded area: fund pays 60% of uncovered cost":n.tier==="spaceplacers"?"SpacePlacers client: fund pays 100% of uncovered cost":"Rescue4040 member: fund pays 90% of uncovered cost"),', 1),
    ('m>d&&(i.push(`Capped at ₦${d.toLocaleString()} for ${n.category}`),m=d)',
     'm>d&&(i.push(cf?`Capped at ₦${d.toLocaleString()} by the co-funding agreement`:`Capped at ₦${d.toLocaleString()} for ${n.category}`),m=d)', 1),
    # a new case is matched to an area from the incident address
    ('estimate:0,insurance:0,tier:m,status:"open"};',
     'estimate:0,insurance:0,tier:m,cofund:r4cofundMatch(r.location&&r.location.address),status:"open"};', 1),
    ('Qe(r,i,`Relief Fund case ${h} opened (${m})`,"System")',
     'Qe(r,i,`Relief Fund case ${h} opened (${m}${x.cofund?" · co-funded area: "+(r4cofundById(x.cofund)||{}).name:""})`,"System")', 1),
    # the caseworker sees and can change the area
    ('e.jsxs("label",{className:"grid gap-1 text-xs font-semibold",children:["Cover tier",e.jsx("input",{className:Bt,readOnly:!0,value:m.tier})]}),',
     'e.jsxs("label",{className:"grid gap-1 text-xs font-semibold",children:["Cover tier",e.jsx("input",{className:Bt,readOnly:!0,value:m.tier})]}),e.jsx(R4CofundPick,{c:m,cls:Bt,set:j=>r({type:"RELIEF_UPDATE",caseId:m.id,patch:{cofund:j}})}),', 1),
    ('children:[j.beneficiary," · ",j.category," · ",j.tier]',
     'children:[j.beneficiary," · ",j.category," · ",j.tier,j.cofund?" · co-funded":""]', 1),
]

sys.path.insert(0, str(HERE))
from public_edits import PUBLIC_EDITS, NEW_D1
EDITS += PUBLIC_EDITS

out = src
for old, new, n in EDITS:
    c = out.count(old)
    if c != n:
        sys.exit(f"Edit expected {n} match(es) but found {c}:\n  {old[:120]}")
    out = out.replace(old, new)

# home "who comes for you" cards, in the caller's words (December 2026)
a, b = out.find("d1=[{n:\"01\""), out.find(",u1=[")
if a < 0 or b < a or out.count("d1=[{n:\"01\"") != 1:
    sys.exit("home network cards (d1) not found once")
out = out[:a] + NEW_D1 + out[b + len(",u1=["):]

# real photos: every file in /images becomes available to its slot
IMG = ROOT / "images"
photos = {f.stem: f.name for f in sorted(IMG.glob("*")) if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")} if IMG.exists() else {}
# photos of people from Unsplash (images/people.json); a local file for the same slot always wins
people = json.loads((IMG / "people.json").read_text(encoding="utf-8")) if (IMG / "people.json").exists() else {}
photo_fx = {}
for pid, meta in people.get("photos", {}).items():
    for slot in meta.get("slots", []):
        w = 2000 if slot.startswith("banner-") else 1000
        if slot in photos:
            continue
        photos[slot] = meta.get("url") or f"https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&w={w}&q=70"
        if meta.get("blur"):
            photo_fx[slot] = f"blur({float(meta['blur'])}px)"

# the site's domain is rescue4040.com (the compiled app still says rescue4040.io in a few places)
n_io = out.count("rescue4040.io")
out = out.replace("rescue4040.io", "rescue4040.com")

# weave the new components into the app's module, just before the page switch
anchor = "function uN(p){"
if out.count(anchor) != 1:
    sys.exit("page-switch anchor not found")
out = out.replace(anchor, features + "\n" + anchor)

# insurance-safe wording for plans (build/wording.py), across the app and the woven components
from wording import WORDING
for old, new, n in WORDING:
    c = out.count(old)
    if c != n:
        sys.exit(f"Wording edit expected {n} match(es) but found {c}:\n  {old[:120]}")
    out = out.replace(old, new)

# Supabase library and site settings, loaded before the app
head_scripts = (
    "<script>window.R4_PHOTOS=" + json.dumps(photos) + ";window.R4_PHOTO_FX=" + json.dumps(photo_fx) + ";</script>\n"
    "<script>window.R4_CONFIG=" + json.dumps({k: cfg.get(k, "") for k in ("supabaseUrl", "supabaseAnonKey", "centre")} | ({"ice": cfg["ice"]} if cfg.get("ice") else {})) + ";</script>\n"
    "<script>" + vendor + "</script>\n"
)
anchor2 = '<script type="module" crossorigin>'
if out.count(anchor2) != 1:
    sys.exit("module script anchor not found once")
out = out.replace(anchor2, head_scripts + anchor2)

# styles
if out.count("</head>") != 1:
    sys.exit("</head> not found once")
out = out.replace("</head>", f'<style id="r4-dec26">\n{css}\n</style></head>')

(ROOT / "index.html").write_text(out, encoding="utf-8")
print(f"index.html written · {len(out):,} characters · {len(EDITS)} edits applied · {len(WORDING)} wording edits · {n_io} domain references updated · {len(photos)} photo slots filled")
