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
features = (HERE / "features.js").read_text(encoding="utf-8")
css = (HERE / "features.css").read_text(encoding="utf-8")

if "</script" in features:
    sys.exit("features.js must not contain a closing script tag")

EMAIL = "support@rescue4040.io"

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
     'case"R4_LINK":{const d=Vt(l,r.id);return d?(d.r4live={...(d.r4live||{}),sentAt:r.at},Qe(d,r.at,"Live link texted to caller "+d.caller.phone,r.who??"Dispatcher"),l):i}'
     'case"R4_LOCATE":{const d=Vt(l,r.id);return d?(d.location={lat:r.lat,lng:r.lng,address:r.address,approximate:!1},d.r4live={...(d.r4live||{}),acc:r.acc,fixAt:r.at,plus:r.plus},Qe(d,r.at,`Exact location from caller\'s phone: ${r.plus} (±${r.acc} m)`,"Caller link"),l):i}'
     'case"R4_VIDEO":{const d=Vt(l,r.id);return d?(d.r4live={...(d.r4live||{}),video:r.on,videoAt:r.at},Qe(d,r.at,r.on?"Caller started live video":"Caller ended live video","Caller link"),l):i}'
     'case"NOTE":{const d=Vt(l,r.id);', 1),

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

    # ---------- partner page: remove SpacePlacers listing language ----------
    ('"Asset owners listing properties, spaces, and physical facilities for sale, rent, or remodeling"',
     '"Hospitals, clinics, estates and venues that host responders, drone pads and AEDs"', 1),
    ('"Professionals offering services from real estate to construction, emergency response, and consulting"',
     '"Ambulance, fire, tow, marine and air operators who answer 4040 dispatches"', 1),
    ('children:"Nationwide reach"', 'children:"Pan-African reach"', 1),
]

out = src
for old, new, n in EDITS:
    c = out.count(old)
    if c != n:
        sys.exit(f"Edit expected {n} match(es) but found {c}:\n  {old[:120]}")
    out = out.replace(old, new)

# weave the new components into the app's module, just before the page switch
anchor = "function uN(p){"
if out.count(anchor) != 1:
    sys.exit("page-switch anchor not found")
out = out.replace(anchor, features + "\n" + anchor)

# styles
if out.count("</head>") != 1:
    sys.exit("</head> not found once")
out = out.replace("</head>", f'<style id="r4-dec26">\n{css}\n</style></head>')

(ROOT / "index.html").write_text(out, encoding="utf-8")
print(f"index.html written · {len(out):,} characters · {len(EDITS)} edits applied")
