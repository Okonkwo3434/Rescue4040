#!/usr/bin/env python3
"""Build the Rescue4040 technical pack.

Writes ../rescue4040-technical-pack.html (one self-contained page, fonts and
pictures inside) and, when Google Chrome is installed, prints it to
../rescue4040-technical-pack.pdf. The website links to both from the
Partner centre and from #/blueprint.

Run:  python3 build/pack.py
"""
import base64, html, json, pathlib, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
src = (HERE / "original.html").read_text(encoding="utf-8")
i = src.find("R4ART=")
ART, _ = json.JSONDecoder().raw_decode(src[src.find("{", i):])
FONT = base64.b64encode((HERE / "vendor" / "montserrat-latin.woff2").read_bytes()).decode()

RED, ORANGE, YELLOW, LEMON = "#F05D5E", "#FF715B", "#FFF44F", "#BCED09"
E = html.escape


def art(k, cls="art"):
    return f'<div class="{cls}" role="img" aria-label="{E(k)}">{ART[k]}</div>'


def table(head, rows, cls=""):
    th = "".join(f"<th>{E(h)}</th>" for h in head)
    tr = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f'<table class="{cls}"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'


def steps(items):
    return '<ol class="steps">' + "".join(f"<li><b>{E(t)}</b><span>{E(b)}</span></li>" for t, b in items) + "</ol>"


def section(n, title, lead, body, colour=RED, pic=None):
    p = art(pic, "art side") if pic else ""
    return (f'<section class="sec"><div class="sec-head"><span class="num" style="color:{colour}">{n}</span>'
            f'<div><h2>{E(title)}</h2><p class="lead">{E(lead)}</p></div></div>{p}{body}</section>')


# ---------- diagrams ----------
def flow_svg():
    phases = [("1", "Signal", "4040 call, text, app or agency alert"), ("2", "Drone", "Eyes on the scene first"),
              ("3", "Classify", "What happened, how serious"), ("4", "Deploy", "The right responders, ranked"),
              ("5", "Supplies", "Medicine and kit by cargo drone"), ("6", "Dashboard", "A person confirms every step")]
    w, bw, gap = 1000, 150, 20
    x0 = (w - (6 * bw + 5 * gap)) / 2
    out = [f'<svg viewBox="0 0 {w} 190" class="diagram" role="img" aria-label="Six phases from signal to dashboard">',
           '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#999"/></marker></defs>']
    for k, (n, t, s) in enumerate(phases):
        x = x0 + k * (bw + gap)
        hi = k == 1
        out.append(f'<rect x="{x}" y="30" width="{bw}" height="118" rx="12" fill="{"#FDECEC" if hi else "#fff"}" stroke="{RED if hi else "#CFCFCF"}" stroke-width="{2 if hi else 1.2}"/>')
        out.append(f'<text x="{x+16}" y="62" font-size="26" font-weight="300" fill="{RED}">{n}</text>')
        out.append(f'<text x="{x+16}" y="92" font-size="16" font-weight="600" fill="#111">{t}</text>')
        words, line, lines = s.split(), "", []
        for wd in words:
            if len(line + " " + wd) > 20:
                lines.append(line.strip()); line = wd
            else:
                line += " " + wd
        lines.append(line.strip())
        for j, l in enumerate(lines[:3]):
            out.append(f'<text x="{x+16}" y="{114+j*15}" font-size="11.5" fill="#555">{E(l)}</text>')
        if k < 5:
            out.append(f'<path d="M{x+bw+3} 89H{x+bw+gap-3}" stroke="#999" stroke-width="1.4" marker-end="url(#a)"/>')
    out.append(f'<text x="{x0}" y="178" font-size="12" fill="#555">Design target: drone sent within 90 seconds of the first signal; drone on scene and responders moving within 12 minutes.</text>')
    out.append("</svg>")
    return "".join(out)


def hub_svg():
    import math
    nodes = [("Caller", "any phone, any network", -90), ("Drone", "eyes first", -30), ("Ambulance", "ground", 30),
             ("Hospital", "ready ahead", 90), ("Relief Fund", "families", 150), ("Air & marine", "rescue", 210)]
    cx, cy, R = 300, 230, 140
    out = ['<svg viewBox="0 0 600 470" class="diagram hub" role="img" aria-label="4040 Dispatch at the centre of the network">']
    pts = [(t, s, a, cx + R * math.cos(math.radians(a)), cy + R * math.sin(math.radians(a))) for t, s, a in nodes]
    for t, s, a, x, y in pts:
        out.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.0f}" y2="{y:.0f}" stroke="#D0D0D0" stroke-width="1.6"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="64" fill="{RED}"/><text x="{cx}" y="{cy+8}" text-anchor="middle" font-size="32" font-weight="700" fill="#000">4040</text><text x="{cx}" y="{cy+30}" text-anchor="middle" font-size="12" font-weight="600" fill="#000" letter-spacing="2">DISPATCH</text>')
    for t, s, a, x, y in pts:
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="26" fill="#fff" stroke="#111" stroke-width="1.6"/>')
        if a == -90:
            tx, ty, anc = x, y - 52, "middle"
        elif a == 90:
            tx, ty, anc = x, y + 48, "middle"
        elif a in (-30, 30):
            tx, ty, anc = x + 36, y - 2, "start"
        else:
            tx, ty, anc = x - 36, y - 2, "end"
        out.append(f'<text x="{tx:.0f}" y="{ty:.0f}" text-anchor="{anc}" font-size="17" font-weight="600" fill="#111">{t}</text>')
        out.append(f'<text x="{tx:.0f}" y="{ty+19:.0f}" text-anchor="{anc}" font-size="13" fill="#666">{s}</text>')
    out.append("</svg>")
    return "".join(out)


# ---------- content ----------
overview = section("01", "What Rescue4040 is", "A drone-first crisis response and relief network. One call or text to 4040 moves a dispatcher, a drone, the right responders, a ready hospital and a relief fund.", f"""
<div class="two"><div>
<p>Too many lives are lost in the minutes between an emergency and the arrival of help: calls not answered quickly, responders who cannot find the place, ambulances sent from too far away, and hospitals that learn about a patient only at the door.</p>
<p>Rescue4040 closes that gap. Anyone can call or text <b>4040</b> on any network, free, from any phone. A dispatcher answers at once. A drone flies to the scene first and reports what it sees. The dispatcher then sends the responders the scene actually needs, alerts the hospital before the patient arrives, and opens a relief case for the family afterwards.</p>
<p><b>The promise:</b> drone on scene and the right responders moving within 12 minutes of the call. This is a design target. It will be measured in live drills during the Lagos pilot and published before it is advertised.</p>
<p><b>The principle:</b> automation proposes, a person confirms. No partner is sent, and no medicine is flown, without a dispatcher's decision.</p>
</div><div>{hub_svg()}</div></div>
<h3>The six phases at a glance</h3>{flow_svg()}
""", pic=None)

p1 = section("02", "Phase 1 · Signal receipt and location", "How the platform learns an emergency has happened, and where.", f"""
{table(["Signal", "What arrives"], [
    ["<b>4040 call or text</b>", "The mobile network passes the caller's position (latitude and longitude from the network) with every call or text. The dispatcher can then text a one-tap link that pins the exact spot from the phone's GPS and can open live video."],
    ["<b>Silent SOS (*4040#)</b>", "For callers who cannot speak safely. Four quick USSD choices from any phone, even with no data. Rescue4040 never calls or texts them back."],
    ["<b>4040 inside a partner app</b>", "A bank, ride-hailing, insurer or tracker app sends an SOS, crash, silent alarm or medical alert with GPS through the partner API."],
    ["<b>Agency alert</b>", "NEMA, FRSC, LASEMA, hospital systems or road sensors forward an incident to the platform by webhook."]])}
<h3>What the platform does next</h3>
{steps([("Check the location", "Verify the coordinates and flag any no-fly or restricted zone."),
        ("Find the nearest drone", "Look up the drone stations and pick the nearest available reconnaissance drone."),
        ("Alert the dispatcher", "Create the incident on the dispatch board with location, source and time."),
        ("Send the drone", "Send an encrypted launch order to the station, with an arrival time worked out from distance and wind.")])}
<p class="note">Design target: drone sent within 90 seconds of the first signal.</p>
""", ORANGE, "telco4040")

p2 = section("03", "Phase 2 · Drone reconnaissance", "The first-response drone reaches the scene and streams what it sees to the dispatcher.", f"""
{table(["Drone", "Role", "Key features"], [
    ["<b>First-response drone</b>", "Fast and light. Arrives first. Carries no cargo.", "HD and thermal cameras, audio sensor, air-quality sensor, on-board scene classification"],
    ["<b>Cargo drone</b>", "Sent once the scene confirms the need.", "Up to 5 kg of medicine, a defibrillator, oxygen or field supplies; precise landing; payload lock; loudspeaker to guide bystanders"],
    ["<b>Relay drone</b>", "Hovers high to carry signal in weak-coverage areas.", "Signal boost and encrypted relay back to dispatch"]])}
<h3>What the sensors tell dispatch</h3>
{table(["Sensor", "What it finds"], [
    ["HD camera", "Wreckage, collapse, body positions, crowd size, fire, flood level"],
    ["Thermal camera", "Survivors under rubble, at night or in smoke"],
    ["Audio sensor", "Cries or voices when thermal cannot confirm someone is there"],
    ["Air-quality sensor", "Gas leaks, chemicals and smoke density, before ground teams go in"]])}
<p>The drone sends live video, a data packet every 5 seconds (position, altitude, battery, sensor readings, wind) and its first reading of the scene, each with a confidence score. If signal drops, it stores everything and sends it the moment signal returns. Its loudspeaker tells people at the scene: <i>"Help is coming. Stay where you are."</i></p>
<p class="note">Drone specifications are to be confirmed with the drone partner before launch.</p>
""", LEMON, "drone")

matrix = [
    ("Road crash", "Wreckage, debris, body positions, skid marks, fuel spill", "FRSC, ambulance, fire service, tow", "Trauma bandages, tourniquet, neck collar, IV fluid, defibrillator, foil blanket"),
    ("Fire or explosion", "Flames, smoke density, structural damage, heat spots, debris", "Fire service, NEMA, gas company, ambulance", "Burns dressing, sterile saline, oxygen mask, pain-relief gel, eye wash"),
    ("Drowning or flood", "Unusual water level, vehicles under water, people in water, currents", "NEMA, Navy or Coast Guard, water rescue groups", "Life vest, rope, hypothermia blanket, oxygen"),
    ("Building collapse", "Rubble, dust cloud, leaning structure, people trapped or still", "NEMA, state emergency agency, heavy equipment firms, search and rescue", "Dust masks, water sachets, first aid, light sticks"),
    ("Mass casualty", "Six or more people hurt, crowd panic, many heat signatures", "All agencies, NCDC, hospital surge plan", "Several cargo drones in sequence"),
    ("Crime scene", "Weapons, crowd scattering, people down with no structural cause", "Police first, forensics, medical once police clear the scene", "None until police confirm the scene is safe"),
    ("Vehicle breakdown", "Stopped vehicle on the shoulder, hazard lights, no damage", "Road Guardian tow operator, roadside crew, fuel partner", "Jump-start kit, 5-litre fuel can, basic tool kit"),
]
p3 = section("04", "Phase 3 · Classification", "The drone feed becomes a short incident brief that drives every decision after it.", f"""
{table(["Level", "When", "Ground", "Air", "Government"], [
    [f'<b style="color:{LEMON.replace("BCED09","6E8A00")}">L1 · Simple</b>', "One person hurt, no fire or structural danger, easy access", "1 ambulance, 1 paramedic team", "The reconnaissance drone already there", "None needed"],
    [f'<b style="color:#C9A800">L2 · Several agencies</b>', "2 to 5 people hurt, or fire, partial collapse or water", "2 ambulances, fire service if needed", "Plus a cargo drone with a basic kit", "State emergency agency told"],
    [f'<b style="color:{RED}">L3 · Mass casualty</b>', "6 or more hurt, explosion, unknown chemical or a complex scene", "All agencies and heavy equipment", "Several cargo drones and a relay drone", "Federal alert and media protocol"]], "small")}
<h3>What each type of incident triggers</h3>
{table(["Incident", "What the drone sees", "Who is sent", "Cargo drone carries"], [[f"<b>{a}</b>", b, c, d] for a, b, c, d in matrix], "small")}
<p class="note">If the classification is less than 75% certain, the incident is marked "unclassified" and goes straight to a dispatcher before anyone is sent.</p>
""", YELLOW)

p4 = section("05", "Phase 4 · Deploying responders", "How the platform picks the right partners and assets, and how a person approves the choice.", f"""
<div class="two"><div>
{steps([("Filter", "Keep only partners who cover this type of incident."),
        ("Rank by distance", "Sort them by distance to the scene and drop anyone outside their coverage area."),
        ("Check availability", "Remove anyone busy or offline, and check they have enough assets for the severity level."),
        ("Score", "Score = 0.5 × (1 / distance) + 0.3 × (1 / response time) + 0.2 × availability. The top partners are proposed."),
        ("A person confirms", "The dispatcher sees the ranked list and approves or overrides before any partner is called.")])}
</div><div>
<h3 style="margin-top:0">What we hold on every partner</h3>
{table(["Field", "Used for"], [["Incident types covered", "Which calls activate them"], ["Coverage radius", "How far they can respond"], ["Assets", "Ambulances, boats, cranes, people"], ["Average response time", "Scoring"], ["Live status", "Available, busy or offline"], ["Severity clearance", "Which levels they are certified for"]], "small")}
{art("air-ground", "art inline")}
</div></div>
""", RED)

p5 = section("06", "Phase 5 · Medicine and supply delivery", "When ground teams are delayed, or someone needs medicine before paramedics arrive.", f"""
<h3>When a cargo drone is sent</h3>
{table(["Trigger", "What it means"], [
    ["Critical time gap", "Ground arrival is more than 10 minutes away and the person shows critical need: heavy bleeding, cardiac arrest, burns or drowning."],
    ["A specific request", "A paramedic on the phone identifies a need, for example adrenaline for a severe allergy."],
    ["Dispatcher decision", "The dispatcher sees a need on the drone feed and orders the right kit."],
    ["Level 2 or above", "A standard kit is sent automatically for every L2 or L3 incident."]])}
<h3>How it is delivered</h3>
{steps([("Choose the kit", "The incident type sets a standard kit; the dispatcher can add or remove items."),
        ("Find the nearest depot", "A registered medical depot within 15 km that stocks the kit, with cold-chain checks."),
        ("Load and launch", "Depot staff get the order on a tablet, lock the payload in and launch."),
        ("Deliver", "The drone hovers 1.5 m above the drop point, or lands where it is safe."),
        ("Guide the bystander", "The loudspeaker talks the bystander through using the kit until paramedics arrive.")])}
<p class="note">Prescription and controlled medicines are released only on a dispatcher's approval and a paramedic's authority.</p>
""", ORANGE, "hospitals")

p6 = section("07", "Phase 6 · The dispatcher's dashboard", "The human layer that watches, confirms and overrides every automatic step.", f"""
{table(["Panel", "What it shows"], [
    ["Live map", "The incident, the drone in real time, nearby partners and arrival rings"],
    ["Drone feed", "Live video the dispatcher can mark up to correct the classification"],
    ["Incident brief", "Location, type, severity, number of people hurt, suggested partners and kit"],
    ["Partner dispatch", "The ranked list with one-tap confirm or override, and each partner's response"],
    ["Cargo drone control", "Kit, depot, controlled-medicine approval, live tracking and delivery log"]])}
<h3>Safety rules built into the system</h3>
{table(["Rule", "What it does"], [
    ["No-fly zones", "No launch inside 5 km of an airport, or in restricted or military areas"],
    ["Night operations", "Thermal camera required after sunset; relay drone sent for low light"],
    ["Weak signal", "The drone stores data and sends it when signal returns"],
    ["False alarms", "Under 75% certainty goes to a dispatcher before anyone is sent"],
    ["Crime scenes", "No cargo drone until police confirm the scene is safe"],
    ["Controlled medicines", "A dispatcher must approve before the drone is loaded"]], "small")}
<h3>What every incident teaches us</h3>
<p>Each closed incident adds to an intelligence layer: incidents by area, road and time of day; drone and ground arrival times by zone; partner accept rates and actual arrival times; medicine used and wasted; cost per incident type for donor reports; and the accuracy of the classifier, used to retrain it.</p>
""", LEMON)

built = section("08", "What is already built", "The web app at rescue4040.com already runs these parts. They go live with the Lagos pilot.", f"""
{table(["Part", "What it does"], [
    ["Dispatch Centre", "Live board for every incident, with Caller Live (one-tap location and video link) and the Call Assistant"],
    ["Call Assistant", "Listens or takes typed notes, classifies the call and coaches CPR in the caller's language. Country teams upload their own language packs."],
    ["Responder app", "Crews accept jobs, navigate and update dispatch at every step"],
    ["Hospital portal", "Pre-arrival alerts, accept or divert in one tap, live bed availability, patient look-up and My Circle messages"],
    ["Relief case desk", "Cases open automatically after incidents with casualties; every payout is logged and published"],
    ["Silent SOS", "*4040# USSD and SMS reporting for callers who cannot speak"],
    ["My Circle", "Up to five people told which hospital a member is in, once they are identified there"],
    ["4040 Heroes", "Trained community first responders alerted to nearby, safe scenes and paid per verified assist through Linilis"],
    ["4040 in your app", "Partner API with test sandbox and webhooks for banks, ride-hailing, insurers and trackers"],
    ["Plans and payments", "Subscription portals for families, businesses and government, with Linilis payments"],
    ["Country launch kit", "All 54 African countries, with a per-country checklist before a centre goes live"],
    ["Staff access", "Approved staff only, by role and dispatch centre, on a secure database"]], "small")}
""", YELLOW, "about")

proof = section("09", "How we will prove it", "Nothing in this pack is advertised to the public until the pilot has measured it.", f"""
{table(["Gate", "Pass mark"], [
    ["Gate 1 · Foundations", "A full test call travels from 4040 through dispatch, drone and responder to a hospital handover, with every step logged."],
    ["Gate 2 · Before public launch", "At least 30 live drills with a median response under 12 minutes and none over 20; founding partners signed; short code live on all four networks; licences confirmed."],
    ["Gate 3 · Before scaling", "Median under 12 minutes with real public volume for eight straight weeks; revenue on plan; no serious unresolved incident."]])}
<p>Approvals still to secure include the 4040 short code with the mobile networks, drone operating approval, and data-protection registration. Counsel will confirm the full list.</p>
<div class="contact"><div><b>Talk to us</b><br>support@rescue4040.com · rescue4040.com/#/partners</div><div>A SpacePlacers company · Greenland Estate, Lekki, Lagos</div></div>
""", RED, "relief")

CSS = f"""
@font-face{{font-family:'Montserrat';src:url(data:font/woff2;base64,{FONT}) format('woff2');font-weight:100 900}}
@page{{size:A4;margin:16mm 15mm 16mm}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:'Montserrat',system-ui,sans-serif;color:#1a1a1a;font-size:10.5pt;line-height:1.55;background:#fff}}
.wrap{{max-width:900px;margin:0 auto;padding:0 24px}}
.cover{{background:#000;color:#fff;min-height:100vh;padding:56px 56px 48px;display:flex;flex-direction:column;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
@media print{{.cover{{min-height:265mm;margin:-16mm -15mm 0;padding:20mm}}}}
.logo{{display:flex;align-items:center;gap:12px;font-weight:800;font-size:22px}}
.logo i{{font-style:normal;background:{RED};color:#000;border-radius:10px;padding:8px 9px;font-size:13px}}
.logo span b{{color:{RED}}}
.cover .art{{margin:40px -56px 0;height:300px;overflow:hidden}}
.cover .art svg{{width:100%;height:100%}}
.cover h1{{font-weight:300;font-size:46px;line-height:1.08;letter-spacing:-.01em;margin:40px 0 12px}}
.cover h1 em{{font-style:normal;color:{RED}}}
.cover p{{color:#bbb;font-size:13pt;max-width:560px;margin:0}}
.cover .meta{{margin-top:auto;display:flex;justify-content:space-between;gap:20px;border-top:1px solid #333;padding-top:18px;font-size:10pt;color:#999}}
.status{{display:inline-block;margin-top:22px;border:1px solid {YELLOW};color:{YELLOW};border-radius:99px;padding:5px 14px;font-size:9.5pt;font-weight:600}}
.toc{{page-break-after:always;padding-top:10px}}
.toc h2{{font-weight:300;font-size:30px;margin:20px 0 20px}}
.toc ol{{list-style:none;padding:0;margin:0;columns:1}}
.toc li{{display:flex;gap:18px;padding:11px 0;border-bottom:1px solid #e6e6e6;font-size:12pt}}
.toc li b{{color:{RED};font-weight:300;width:34px}}
.sec{{page-break-before:always;padding-top:6px}}
.sec:first-of-type{{page-break-before:auto}}
.sec-head{{display:flex;gap:18px;align-items:flex-start;margin-bottom:14px}}
.num{{font-size:42px;font-weight:200;line-height:1}}
h2{{font-weight:400;font-size:24px;margin:2px 0 6px;letter-spacing:-.005em}}
h3{{font-size:12pt;font-weight:600;margin:20px 0 8px}}
.lead{{margin:0;color:#555;font-size:11pt}}
table{{width:100%;border-collapse:collapse;margin:8px 0 10px;font-size:9.5pt;page-break-inside:auto}}
th{{text-align:left;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#777;font-weight:600;border-bottom:1.5px solid #111;padding:6px 8px}}
td{{border-bottom:1px solid #e4e4e4;padding:7px 8px;vertical-align:top}}
tr{{page-break-inside:avoid}}
table.small{{font-size:8.8pt}}
.steps{{counter-reset:s;list-style:none;padding:0;margin:8px 0}}
.steps li{{counter-increment:s;display:grid;grid-template-columns:30px 1fr;column-gap:10px;padding:7px 0;border-bottom:1px solid #eee;page-break-inside:avoid}}
.steps li::before{{content:counter(s);grid-row:span 2;width:24px;height:24px;border-radius:99px;background:#111;color:#fff;font-size:9pt;display:grid;place-items:center;font-weight:600}}
.steps b{{font-weight:600}}
.steps span{{color:#555}}
.note{{border-left:3px solid {RED};background:#FDF3F3;padding:8px 12px;font-size:9.5pt;color:#444;margin:12px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.two{{display:grid;grid-template-columns:1.1fr 1fr;gap:26px;align-items:start}}
.diagram{{width:100%;height:auto;display:block;font-family:'Montserrat',sans-serif}}
.hub{{max-width:380px;margin:0 auto}}
.art.side{{height:150px;border-radius:14px;overflow:hidden;margin:4px 0 14px;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.art.side svg,.art.inline svg{{width:100%;height:100%;display:block}}
.art.inline{{height:140px;border-radius:12px;overflow:hidden;margin-top:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.contact{{display:flex;justify-content:space-between;gap:20px;margin-top:26px;padding:16px 18px;border-radius:12px;background:#000;color:#ddd;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.contact b{{color:{RED}}}
@media screen{{body{{background:#f2f2f2}} .page{{background:#fff;max-width:900px;margin:0 auto;padding:30px 44px 60px;box-shadow:0 0 0 1px #e5e5e5}} .cover{{min-height:auto;max-width:900px;margin:0 auto}} .sec{{border-top:1px solid #e5e5e5;margin-top:36px;padding-top:30px}}}}
@media (max-width:700px){{.two{{grid-template-columns:1fr}} .page{{padding:20px}} .cover{{padding:32px 24px}} .cover h1{{font-size:34px}}}}
"""

TOC = [("01", "What Rescue4040 is"), ("02", "Phase 1 · Signal receipt and location"), ("03", "Phase 2 · Drone reconnaissance"),
       ("04", "Phase 3 · Classification"), ("05", "Phase 4 · Deploying responders"), ("06", "Phase 5 · Medicine and supply delivery"),
       ("07", "Phase 6 · The dispatcher's dashboard"), ("08", "What is already built"), ("09", "How we will prove it")]

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rescue4040 Technical Pack</title><style>{CSS}</style></head><body>
<div class="cover">
  <div class="logo"><i>4040</i><span>Rescue<b>4040</b></span></div>
  {art("drone")}
  <h1>Technical pack.<br><em>From a 4040 call to a rescue.</em></h1>
  <p>How the drone-first crisis response network works, phase by phase, for hospitals, operators, agencies, mobile networks and investors.</p>
  <span class="status">Pre-launch · times are design targets, to be proven in the Lagos pilot</span>
  <div class="meta"><span>December 2026</span><span>rescue4040.com · support@rescue4040.com</span><span>A SpacePlacers company</span></div>
</div>
<div class="page">
<div class="toc"><h2>Contents</h2><ol>{"".join(f"<li><b>{n}</b>{E(t)}</li>" for n, t in TOC)}</ol></div>
{overview}{p1}{p2}{p3}{p4}{p5}{p6}{built}{proof}
</div></body></html>"""

out_html = ROOT / "rescue4040-technical-pack.html"
out_html.write_text(page, encoding="utf-8")
print("written", out_html.name, f"{len(page):,} characters")

chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
if chrome:
    out_pdf = ROOT / "rescue4040-technical-pack.pdf"
    subprocess.run([chrome, "--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={out_pdf}", out_html.as_uri()], check=True, capture_output=True)
    print("written", out_pdf.name, f"{out_pdf.stat().st_size:,} bytes")
else:
    print("Chrome not found: open the HTML in a browser and print it to PDF.")
