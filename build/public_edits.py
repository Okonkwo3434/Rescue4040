"""December 2026 public-site restructure (see build/public.js).

Applied after the edits in build.py, so they match the app as those edits
leave it. Each edit states how many times its text must appear.
"""

NEW_D1 = (
    'd1=['
    '{n:"01",r:"telco4040",icon:Ye,title:"Call or text 4040",tagline:"One number. Every network.",color:mt.yellow,'
    'description:"Free from any phone on MTN, Airtel, Glo and 9mobile. No data, no app, no account. A real person answers at once.",'
    'items:["Call, or text if that is safer","Works on any phone, no internet","Your network shares where you are","A dispatcher stays on the line"],cta:"How 4040 works"},'
    '{n:"02",r:"help",icon:Cs,title:"Your dispatcher",tagline:"A real person, day and night.",color:mt.orange,'
    'description:"The person who answers finds where you are, sends help and talks you through what to do until it arrives.",'
    'items:["Answers at once, 24 hours a day","Texts you a link to pin your exact spot","Talks you through first aid and CPR","Tells you who is coming and when"],cta:"Get help now"},'
    '{n:"03",r:"drone",icon:vo,title:"The drone",tagline:"Eyes on the scene first.",color:mt.lemon,'
    'description:"A drone flies to you and shows the dispatcher what is happening, so the right help is sent the first time. It can carry a defibrillator and a first-aid kit.",'
    'items:["Sees how many people are hurt","Spots fire, water and blocked roads","Can carry a defibrillator and first aid","Can fly medicines where roads are slow"],cta:"How the drone helps"},'
    '{n:"04",r:"air-ground",icon:Ky,title:"Ambulance, air and water rescue",tagline:"Whatever the scene needs.",color:mt.red,'
    'description:"Ambulances, helicopters, rescue boats and tow trucks from vetted partners, sent by your dispatcher to match what the drone sees.",'
    'items:["Road ambulance and paramedics","Helicopter and air ambulance","Marine and water rescue","Tow and road clearing"],cta:"See air & ground rescue"},'
    '{n:"05",r:"hospitals",icon:rs,title:"A hospital ready for you",tagline:"No waiting in the corridor.",color:mt.white,'
    'description:"The hospital knows you are coming, what happened and when you will arrive, so the team is ready at the door.",'
    'items:["Team alerted before you arrive","Sent where there is a bed for you","Your profile opened once you are identified","Your family told which hospital (My Circle)"],cta:"For hospitals"},'
    '{n:"06",r:"government",icon:Ut,title:"Public services beside you",tagline:"Public and private, one response.",color:mt.yellow,'
    'description:"We are bringing NEMA, fire, police, FRSC and state agencies onto the same call, so nobody waits for one service to hand over to another.",'
    'items:["Fire service and police","FRSC on the roads","NEMA and state emergency agencies","One shared picture of the scene"],cta:"For government agencies"},'
    '{n:"07",r:"relief",icon:xo,title:"The Relief Fund",tagline:"No one is asked for money in danger.",color:mt.red,'
    'description:"If you cannot pay, the Fund pays for your rescue and treatment, and supports your family with bills, transport and care afterwards.",'
    'items:["Rescue and treatment paid in full","Help with medical bills","Support for your family","Every payout published"],cta:"Give or apply"},'
    '{n:"08",r:"road-guardian",icon:Yt,title:"Road Guardians",tagline:"Help when you are stuck on the road.",color:mt.lemon,'
    'description:"Vetted tow operators, mechanics and roadside first-aiders near you, sent by your dispatcher when your car breaks down or crashes.",'
    'items:["Tow and recovery","Roadside first aid","Breakdown help, day and night","Vetted and tracked"],cta:"Join as a Road Guardian"}],u1=['
)

BTN = "inline-flex items-center gap-2 h-12 px-6 rounded-xl"

PUBLIC_EDITS = [
    # ---------- new Who we serve page replaces the old Get covered page ----------
    ('function R4Cover(){', 'function R4CoverOld(){', 1),

    # ---------- home hero: the person in danger comes first ----------
    ('" Crisis Response & Relief Network"]}),e.jsxs("h1",{className:"text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.02] mt-5 mb-6",children:["Rapid rescue. ",e.jsx("span",{className:"text-[#F05D5E]",children:"Lasting relief."})]}),',
     '" In danger right now?"]}),e.jsxs("h1",{className:"text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.02] mt-5 mb-6",children:["Call or text 4040. ",e.jsx("span",{className:"text-[#F05D5E]",children:"Help is coming."})]}),', 1),
    ('children:"Dial 4040 and one network moves for you: a dispatcher who knows where you are, a drone that sees the scene first, the right responders on land, at sea or in the air, a hospital ready at the door, and a fund that stands by your family afterwards."',
     'children:"A real person answers at once, finds where you are and stays with you while help comes: a drone first, then the right responders, and a hospital that is ready for you. Free on every network. No data, no app, no account."', 1),
    ('e.jsxs("a",{href:jt("dispatch"),className:"' + BTN + ' bg-[#F05D5E] text-black font-bold no-underline hover:brightness-110",children:["Enter the Dispatch Centre ",e.jsx(Fr,{className:"h-4 w-4"})]}),e.jsx("a",{href:jt("cover"),className:"' + BTN + ' border border-[#2A2A2A] hover:border-[#F05D5E] text-white font-bold no-underline",children:"Get covered"})',
     'e.jsxs("a",{href:"tel:4040",className:"' + BTN + ' bg-[#F05D5E] text-black font-bold no-underline hover:brightness-110",children:[e.jsx(Ye,{className:"h-4 w-4"})," Call 4040 now"]}),e.jsx("a",{href:jt("silent"),className:"' + BTN + ' border border-[#2A2A2A] hover:border-[#F05D5E] text-white font-bold no-underline",children:"Can\'t speak? Silent SOS"}),e.jsx("a",{href:jt("help"),className:"' + BTN + ' border border-[#2A2A2A] hover:border-[#F05D5E] text-white font-bold no-underline",children:"Get help online"})', 1),
    ('e.jsx(c1,{})]})}),', 'e.jsx(c1,{})]})}),e.jsx(R4Doors,{}),', 1),
    ('children:"Behind the scenes"', 'children:"What we are doing for you"', 1),

    # ---------- home network: who comes for you ----------
    ('children:"The network"}),e.jsx("h2",{className:"text-3xl sm:text-5xl font-extrabold tracking-tight mt-3 mb-3",children:"Eight parts working as one"}),e.jsx("p",{className:"text-[#B8B8B8] max-w-2xl mb-10",children:"The services behind every moment above. Each one has its own page for partners, members and agencies."})',
     'children:"Who comes for you"}),e.jsx("h2",{className:"text-3xl sm:text-5xl font-extrabold tracking-tight mt-3 mb-3",children:"One call brings all of them."}),e.jsx("p",{className:"text-[#B8B8B8] max-w-2xl mb-10",children:"Everyone below moves on the same call. Tap any one to learn more."})', 1),
    ('e.jsx(R4Pic,{k:{telco4040:"telco4040",dispatch:"about",',
     'e.jsx(R4Photo,{name:"net-"+i.r,k:{telco4040:"telco4040",help:"about",', 1),
    ('children:"Who we protect, and how it is paid for"', 'children:"Who we serve, and how it is paid for"', 1),

    # ---------- every page banner can carry a real photo ----------
    ('e.jsx(R4Pic,{k,className:"r4-banner-art"})', 'e.jsx(R4Photo,{name:"banner-"+n,k,className:"r4-banner-art"})', 1),

    # ---------- header: public menu only; staff tools live behind Staff sign-in ----------
    ('const Sp=[{r:"dispatch",label:"Dispatch Centre"},{r:"responder",label:"Responder App"},{r:"hospital-portal",label:"Hospital Portal"},{r:"relief-cases",label:"Relief Cases"},{r:"funding",label:"Funding"},{r:"partners",label:"Partners"}]',
     'const Sp=[{r:"dispatch",label:"Dispatch Centre"},{r:"venue",label:"Protected Venue"},{r:"my-circle",label:"My Circle"},{r:"heroes",label:"4040 Heroes"},{r:"relief",label:"Relief Fund"},{r:"partners",label:"Partners"}]', 1),
    ('yd=[{r:"telco4040",label:"Telco 4040"},{r:"drone",label:"Drone first response"},{r:"air-ground",label:"Air & ground rescue"},{r:"hospitals",label:"Join as a hospital"},{r:"road-guardian",label:"Join as a Road Guardian"},{r:"government",label:"Government agencies"},{r:"relief",label:"Relief Fund"},{r:"funding",label:"How we are funded"},{r:"cover",label:"Get covered"},{r:"parents",label:"Cover my parents"},{r:"partners",label:"Partner centre"},{r:"trust",label:"Trust & compliance"},{r:"developers",label:"4040 in your app"},{r:"silent",label:"Silent SOS (*4040#)"},{r:"countries",label:"Where we operate"},{r:"my-circle",label:"My Circle"},{r:"heroes",label:"4040 Heroes"},{r:"about",label:"About"},{r:"contact",label:"Contact"}]',
     'yd=[{r:"silent",label:"Silent SOS (*4040#)"},{r:"telco4040",label:"How 4040 works"},{r:"drone",label:"How the drone helps"},{r:"air-ground",label:"Air & ground rescue"},{r:"funding",label:"How we are funded"},{r:"donate",label:"Donate"},{r:"impact",label:"Impact dashboard"},{r:"countries",label:"Where we operate"},{r:"deploy",label:"Bring 4040 to your state"},{r:"trust",label:"Trust & compliance"},{r:"about",label:"About"},{r:"contact",label:"Contact"}]', 1),
    ('children:"Network ▾"', 'children:"More ▾"', 1),

    # ---------- footer: get help, who we serve, partners, relief; staff sign-in at the bottom ----------
    ('e.jsx(bd,{title:"Operate",links:[["dispatch","Dispatch Centre"],["responder","Responder app"],["hospital-portal","Hospital portal"],["relief-cases","Relief case desk"],["help","Get help now"],["silent","Silent SOS (*4040#)"],["staff","Staff sign-in"],["inbox","Team inbox"]]}),e.jsx(bd,{title:"Network",links:[["telco4040","Telco 4040"],["drone","Drone first response"],["air-ground","Air & ground rescue"],["hospitals","Hospital partners"],["road-guardian","Road Guardians"],["government","Government agencies"],["heroes","4040 Heroes"],["cover","Get covered"],["parents","Cover my parents"],["partners","Partner centre"],["my-circle","My Circle"],["developers","4040 in your app"],["countries","Where we operate"]]}),e.jsx(bd,{title:"Relief",links:[["relief","Relief Fund"],["funding","How we are funded"],["donate","Donate"],["report","Report an incident"],["impact","Impact dashboard"],["blueprint","Response blueprint"],["trust","Trust & compliance"]]})',
     'e.jsx(bd,{title:"Get help",links:[["help","Get help now"],["silent","Silent SOS (*4040#)"],["report","Report an incident"],["telco4040","How 4040 works"],["drone","How the drone helps"]]}),e.jsx(bd,{title:"Who we serve",links:[["cover","Who we serve"],["cover-individuals","Families"],["cover-business","Businesses"],["cover-government","Government"],["cover-vulnerable","People who cannot pay"],["venue","Protected Venue"],["parents","Cover my parents"],["my-circle","My Circle"],["heroes","4040 Heroes"]]}),e.jsx(bd,{title:"Partners",links:[["partners","Partner centre"],["hospitals","Hospitals"],["road-guardian","Road Guardians"],["government","Government agencies"],["developers","4040 in your app"],["countries","Where we operate"],["deploy","Bring 4040 to your state"],["blueprint","Technical pack"]]}),e.jsx(bd,{title:"Relief",links:[["relief","Relief Fund"],["funding","How we are funded"],["donate","Donate"],["impact","Impact dashboard"],["trust","Trust & compliance"]]})', 1),
    ('className:"mx-auto max-w-7xl px-4 sm:px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5",children:[e.jsxs("div",{className:"lg:col-span-2",children:[e.jsx(Rx,{}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-4 max-w-sm",children:"Crisis Response',
     'className:"mx-auto max-w-7xl px-4 sm:px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-6",children:[e.jsxs("div",{className:"lg:col-span-2",children:[e.jsx(Rx,{}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-4 max-w-sm",children:"Crisis Response', 1),
    ('e.jsx("a",{href:jt("partners"),className:"no-underline hover:text-white",children:"Partners"}),',
     'e.jsx("a",{href:jt("partners"),className:"no-underline hover:text-white",children:"Partners"}),e.jsx("a",{href:jt("staff"),className:"no-underline hover:text-white",children:"Staff sign-in"}),', 1),

    # ---------- info pages: "watch it live" becomes the partner walk-through ----------
    ('onNavigateDispatchCentre:ss("dispatch")', 'onNavigateDispatchCentre:ss("partners")', 4),
    ('children:"See incoming 4040 calls live"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"Visit the Dispatch Centre dashboard"})',
     'children:"Partners: see it working"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"Take the partner walk-through of the Dispatch Centre"})', 1),
    ('children:"Watch drone dispatch live"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"Monitor active drone missions from the Dispatch Centre"})',
     'children:"Partners: see it working"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"Watch a drone mission in the partner walk-through"})', 1),
    ('children:"Monitor live rescue dispatches"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"All air/ground units visible in the Dispatch Centre"})',
     'children:"Partners: see it working"}),e.jsx("p",{className:"text-[#8A8A8A] text-sm mt-0.5",children:"See air and ground units in the partner walk-through"})', 1),
    ('children:["Open Dispatch Centre",', 'children:["Partner walk-through",', 3),
    ('children:"View Dispatch Centre →"', 'children:"Get help now →"', 2),
    ('default:return e.jsx(lN,{onBack:r,onNavigateDispatchCentre:ss("partners")', 'default:return e.jsx(lN,{onBack:r,onNavigateDispatchCentre:ss("help")', 1),
    # training tools are for staff and partners, not the public
    ('!o&&r4training()&&e.jsx("button",{onClick:v,disabled:!m.location.trim(),', '!o&&r4training()&&r4canOps()&&e.jsx("button",{onClick:v,disabled:!m.location.trim(),', 1),

    # ---------- How 4040 works, in the caller's words ----------
    ('Within seconds, the 4040 engine analyses your message or voice report and classifies the incident type — medical, fire, accident, security, or breakdown.',
     'A dispatcher reads your text or hears your call at once and works out what help you need: medical, fire, crash, security or breakdown.', 1),

    # ---------- blueprint: a downloadable pack for partners and investors ----------
    ('default:return e.jsx(lN,{', 'case"blueprint":return e.jsxs(e.Fragment,{children:[e.jsx(R4PackBar,{}),e.jsx(lN,{onBack:r,onNavigateDispatchCentre:ss("partners"),onNavigateSubscriptionManagement:ss("cover"),onNavigatePremiumPartnerRegistration:ss("hospitals"),onNavigateRoadGuardianRegistration:ss("road-guardian"),initialSection:dN[n]??"overview"},n)]});default:return e.jsx(lN,{', 1),

    # ---------- nothing promised that the pilot has not proven ----------
    ('reaching the scene in 2–4 minutes,', 'designed to reach the scene within minutes,', 1),
    ('arrives at any scene in ",e.jsx("strong",{children:"2–4 minutes"})," — before',
     'is designed to reach the scene in ",e.jsx("strong",{children:"minutes"}),", before', 1),
    ('Average processing: 3 days.', 'We aim to decide in days, not weeks.', 1),
    ('children:"25-30%"}),e.jsx("p",{className:"text-sm text-white/80",children:"Cost Savings"})',
     'children:"Monthly"}),e.jsx("p",{className:"text-sm text-white/80",children:"Response reports"})', 1),
    ('Subsidized ambulance/helicopter services with 25-30% discount. Pay per incident or flat monthly rate.',
     'Ambulance and helicopter services at agreed contract rates. Pay per incident or a flat monthly rate.', 1),
    ('Approved partners are live on the network immediately.', 'Approved partners join the network once training and connection are done.', 1),
    ('Approved operators are onboarded immediately and begin receiving dispatches.', 'Approved operators are trained and connected, then begin receiving dispatches.', 1),
    ('the nearest unit is airborne within 90 seconds.', 'the nearest unit is launched straight away.', 1),
    ('title:"Drone airborne in 90 seconds"', 'title:"The drone takes off"', 1),
    # drone page: design targets, not results; no invented success rate
    ('ux=[{value:"90s",label:"Airborne from alert"},{value:"<12min",label:"Avg. scene arrival"},{value:"35km/h",label:"Cruise speed"},{value:"8km",label:"Operational radius"},{value:"99.2%",label:"Mission success rate"},{value:"24/7",label:"Operational hours"}]',
     'ux=[{value:"90s",label:"Target: in the air"},{value:"12min",label:"Target: help moving"},{value:"HD",label:"And thermal camera"},{value:"AED",label:"Can carry a defibrillator"},{value:"Logged",label:"Every mission recorded"},{value:"24/7",label:"Day and night"}]', 1),
    ('The 4040 Emergency Network deploys AI-classified drone units as first responders. When a 4040 call is received, incident AI classifies the emergency in seconds and the nearest pre-positioned drone unit is airborne before a human team can reach their vehicle.',
     'When you call or text 4040, the nearest drone flies straight to you, over traffic, water and rough ground. It shows the dispatcher what is happening, so the right help is sent the first time, and it can carry a defibrillator and first aid.', 1),
]
