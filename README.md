# Rescue4040

Crisis Response & Relief Network: rapid rescue, lasting relief. A SpacePlacers company, built for Africa and launching first in Nigeria.

Live site (once connected): **https://rescue4040.com**

## What is in this repository

| Path | What it is |
|---|---|
| `index.html` | The whole site in one file. This is what Vercel serves. **Don't edit it by hand**: it is rebuilt from `build/`. |
| `build/original.html` | The compiled app as it stood before the December 2026 changes. The build starts from it. |
| `build/features.js` | Source for the December 2026 features (see below), written in the app's own React style. |
| `build/features.css` | Styles for those features. |
| `build/net.js` | The live connection to Supabase: shared board, staff sign-in, caller link across phones, public reports, live Track page. |
| `build/config.json` | Site settings: Supabase address and public key, centre, video relay. Empty means training mode. |
| `build/vendor/` | The official Supabase library (v2.120.0), built into the site so it doesn't depend on an outside download. |
| `build/countries.js` | The Country Launch Kit: all 54 African countries, the Where we operate page, the per-country setup and checklist, and the country picker in the red bar. |
| `build/silent.js` | The Silent SOS page and its on-screen phone. |
| `build/partners.js` | Cover my parents, Trust & compliance, the Partner centre and walk-through, and the Team inbox. |
| `build/public.js` | The public-site restructure: home doors, the Who we serve page with every revenue line, the technical pack links, and photo slots. |
| `build/venue.js` | Protected Venue (`#/venue`): the carousel (Protected venues, Protected events, Cover my parents, Out and About), venue plans and sign-up, one-off event cover. All placeholder USD prices are in `R4_VPRICE` at the top. |
| `build/prices.js` | The Admin Portal price editor (`#/prices`) and the price store every page reads. |
| `build/cofund.js` | Government co-funded areas for the Relief Fund (Dec 2026). Admins list each co-funding state or LGA in the Price editor (saved with the prices, no new table). A new relief case is matched to an area from the incident address; the caseworker can change it. In a co-funded area the Fund pays 100% of the uncovered cost, capped only by the agreement's optional per-case limit; elsewhere the usual rates and category caps apply. The People who cannot pay page lists the areas active today. |
| `build/deploy.js` | Bring 4040 to your state (`#/deploy`), the video wall (`#/wall`), and the Deployment and Video wall tabs in the launch kit. |
| `build/wording.py` | Insurance-safe wording (Dec 2026): plans are a response service, not insurance, so "cover" becomes plan, protection or response; Cover my parents becomes Care for my parents; each plan page says what a plan pays for. Applied after the components are woven in. |
| `build/public_edits.py` | The text edits for the public-site restructure (menus, home page, caller-voice copy, removed claims). |
| `build/pack.py` | Builds the technical pack: `rescue4040-technical-pack.html` and `.pdf` at the top of the repo. |
| `images/` | Real photos for the site. See `images/README.md` for every slot and its file name. |
| `api/` | Silent SOS receivers for USSD (`/api/ussd`) and SMS (`/api/sms`), run by Vercel. `api/_menu.js` holds the \*4040# menu, shared with the website. |
| `docs/SILENT_SOS.md` | How Silent SOS works and how to connect a USSD/SMS gateway. |
| `supabase/schema.sql` | Tables, security rules and public functions. Run it once in Supabase. |
| `docs/BACKEND_SETUP.md` | Step-by-step guide to going live. |
| `build/build.py` | Applies the content clean-up, weaves the features into the app and writes `index.html`. |
| `docs/PARTNER_API.md` | Guide for partners putting "4040 inside your app". |
| `docs/LANGUAGE_PACKS.md` | Guide for country teams adding their languages to the Call Assistant. |

## Rebuild

```bash
python3 build/build.py     # the site (index.html)
python3 build/pack.py      # the technical pack (HTML and PDF), when its content changes
```

Rescue4040 is a React app. The compiled app lives in `build/original.html`; the build weaves the newer React components (`build/*.js`) into it and writes one `index.html` that Vercel serves.

## Public site, December 2026

* **The person in danger comes first.** The home page opens with "Call or text 4040", a Call button, Silent SOS and Get help online, then three quick doors: calling for someone else, can't speak safely, and sharing your exact spot.
* **Who we serve (`#/cover`)** sets out each group (families, businesses, government, people who cannot pay, families abroad), what they get, how each one pays, and all twelve revenue lines.
* **Staff tools are off the public menus.** Dispatch Centre, Responder app, Hospital portal, Relief desk, Team inbox and the country launch kit are reached from **Staff sign-in** (footer). Partners still see them through the walk-through in the Partner centre.
* **Copy speaks to the caller.** Home cards, How 4040 works and the drone page describe what the person experiences. Unproven figures (2–4 minute arrival, 99.2% success, 25–30% savings, 3-day processing) are removed or marked as design targets.
* **Technical pack.** The six-phase blueprint is a downloadable pack for partners and investors (`/rescue4040-technical-pack.pdf`, also as a web page), linked from the Partner centre and the top of `#/blueprint`.
* **Photos.** Every illustration has a slot for a real photo. Drop a file named after the slot into `images/` and rebuild.

Every edit in `build.py` states how many times its text must appear in the app. If anything doesn't match, the build stops and changes nothing.

## Features added in December 2026

### 1. Caller Live: exact location and live video, no app

* **Dispatch Centre → Caller Live tab.** For any active emergency, the dispatcher texts the caller a secure link, copies it, or opens the caller's view.
* **Caller page `#/live?id=R-XXXX`.** One tap shares the phone's GPS position, shown as a short Plus Code the caller can read aloud (for example `CCJF+QJ`). A second tap streams the phone camera to the dispatcher, with the rear or front camera and no sound, so the drone's blind spot (indoors) is covered.
* The incident's location switches from "network estimate" to "exact spot", and every step is written to the incident log.

### 2. Call Assistant: every caller in their own language, across Africa

* **Dispatch Centre → Call Assistant tab.** Listen live (Chrome or Edge), type what the caller says, or play a sample call.
* It picks out the emergency phrases, gives the English meaning, classifies the call with the app's own engine (type, priority, casualties) and flags **possible cardiac arrest** with CPR coaching. CPR scripts ship in English, Pidgin and French.
* Starter language packs: **Pidgin, Yoruba, Hausa, Igbo, Swahili, French** (plus English).
* **Language packs tab:** any country team can add a language by uploading JSON or CSV, or by pasting phrases. A new pack works at once as a *draft* until a native speaker marks it *reviewed*. Packs can be downloaded and shared. Any script works (for example Amharic). See `docs/LANGUAGE_PACKS.md`.

### 3. 4040 inside your app: the Partner API (`#/developers`)

* A page for ride-hailing apps, banks, estates, fleets and insurers. It covers the events (SOS, crash, silent alarm, medical alert, breakdown), the request format, the webhooks and how partners pay.
* A **sandbox** sends a training alert straight to the dispatch board and shows the webhooks your app would receive as the response unfolds.
* An API-key request form, which emails the team.

### Clean-up in the same release

* Contact email is now **support@rescue4040.com** (set up this mailbox before launch).
* One response promise everywhere: **12 minutes**. The older "< 15 minutes" claims are gone.
* Invented results removed from the government page ("Lives Saved: 156", the 25% discount, the $45,000 example). The impact dashboard is marked "Sample figures".
* No tax-deductible claims.
* Plan names now use B2C, B2B, B2G and B2VI everywhere. The old "B2I" label is gone.
* SpacePlacers listing language removed from the partner page.
* Location wording now says what really happens: the network's position comes with the call, and the one-tap link pins the exact spot.
* Pan-African wording replaces "across Nigeria". Other African countries stay in the forms.
* Bug fix: new browser tabs now reload the saved dispatch state. Before this, the Track page and the caller link opened empty in a new tab.

### 4. Country Launch Kit (`#/countries`)

* **Where we operate:** every country, shown as live or coming soon.
* **Launch kit for administrators:** pick any of Africa's 54 countries. City, currency, time zone, dialling code, map centre and languages fill in. Then set the short code, emergency agencies (and which are partners), partner hospitals, language packs and local plan prices. A launch checklist gives a readiness score, with **Go live** and **Pause**.
* **Country picker in the red bar.** A live country shows its short code. A coming-soon country shows its local emergency numbers, and the Get help page follows suit.
* **Separate boards:** each live country's dispatch board is its own. It opens on its own city with its own hospitals, and runs in real time without the Lagos training scenarios or board reset.

### 5. Silent SOS (`#/silent`, `/api/ussd`, `/api/sms`)

* **\*4040# from any phone.** Pick what is happening, type where you are, and get a reference. **\*4040\*4#** goes straight to attack or kidnap.
* **Coded SMS:** for example `HELP SEC Allen Avenue` or `SOS Third Mainland Bridge`.
* **Silent alerts** (attack or kidnap) arrive as P1 Critical, marked "do not call or text back". The Caller Live desk shows a red warning, and the caller link is switched off.
* Alerts go to the live board of the caller's country, worked out from their dialling code. A country that isn't live yet tells callers to use the national emergency number.
* A USSD/SMS gateway connects to the two receivers. See `docs/SILENT_SOS.md`.

### 6. Cover my parents, Trust & compliance, Partner centre, Team inbox

* **Cover my parents (`#/parents`).** A plan for Africans abroad to cover their parents at home. It has three plans (Parent Watch, Parent Care and Parent Care Plus), priced separately in USD, GBP, EUR and CAD (placeholder prices) and paid through Linilis. Members get daily or weekly check-in calls in the parent's language, a fall-alert pendant, and visits from a Hero or responder when a call goes unanswered. My Circle reaches the children abroad. A "day in the life" timeline shows Lagos time beside the child's city. Associations abroad can enquire about group cover.
* **Trust & compliance (`#/trust`).** Company facts, the office (Greenland Estate, Lekki, Lagos, used for now), a regulatory map (NCC, NCAA, NDPC, health, NEMA and SEMAs, CBN through Linilis, other countries), data protection, safety and quality, and Relief Fund governance. Also includes a compliance-pack request form and a "Raise a concern" form, which can be sent anonymously.
* **Partner centre (`#/partners`).** Ten partner types, how onboarding works, service standards and an enquiry form. The **partner walk-through** opens the Dispatch Centre, Responder app, Hospital portal and Relief desk with training data in the visitor's own browser, so partners can click through the live site without a staff account. A green bar marks it, and nothing reaches the live board.
* **Team inbox (`#/inbox`, staff only).** Every form on the site, every plan sign-up and every Cover my parents request is saved through `submit_message()`. Staff read messages, reply by email and mark them done. If the database can't be reached, the visitor's email app opens to support@rescue4040.com instead. To set it up, run `supabase/migrations-2026-12-10-team-inbox.sql` once in Supabase. It is already included in `schema.sql`.

### 7. Protected Venue (`#/venue`)

* **In the menu bar**, in place of Cover my parents (which stays in the footer, on Who we serve and in the carousel).
* **A carousel** at the top with five ways to be covered: Protected venues (monthly), Protected events (one-off), Communities and IDP camps (sponsored), Cover my parents and Out and About (a member add-on).
* **Venue plans:** Community, Standard and Premier, monthly or yearly (ten months). Venue types include communities and IDP camps. Sign-ups go to the Team inbox; no payment until after the mapping visit.
* **Protected events:** three levels per event day, with a discount for subscribing venues. Requests go to the Team inbox.
* **Communities and IDP camps:** sponsored cover by site size, paid by a government agency, NGO, humanitarian agency, company or faith group, so residents pay nothing. Sponsor enquiries go to the Team inbox.
* **Out and About:** a monthly add-on for members.

### 8. Price editor in the Admin Portal (`#/prices`)

* Administrators open it from **Staff sign-in → Price editor**. It sets every Protected Venue price and every Cover my parents price in USD, GBP, EUR and CAD.
* **Live mode:** prices save to Supabase (table `site_prices`) and show for every visitor at once, with no rebuild. Anyone can read them; only an administrator can change them. Run `supabase/migrations-2026-12-12-site-prices.sql` once in Supabase (it is also in `schema.sql`).
* **Training mode:** prices save to the browser only.
* Defaults live in `R4_VPRICE` (`build/venue.js`) and `R4_PPLANS` (`build/partners.js`). Reset to defaults is one button.

### 9. States and provinces join at their own pace (`#/deploy`, `#/wall`)

* **Bring 4040 to your state (`#/deploy`, in More and the footer).** Any state, province, region or county in any of Africa's 54 countries can plan and sign up. States are listed for Nigeria (36 and the FCT), Ghana, Kenya, South Africa, Rwanda, Cameroon and Senegal; elsewhere they type their own.
* **Four phases, chosen part by part:** Connect (4040 live, answered at the Parent Dispatch Centre; liaison desk), Respond (drone hubs, responders, hospitals, 4040 Heroes), Command (own State Dispatch Centre, video wall, 24/7 team), Extend (more drone hubs, air and marine standby).
* **Pace:** fast (12 months), steady (24), gradual (36), or **fit my budget**: type a yearly budget and each phase starts only when the savings cover its setup and the budget can keep paying its running costs. The page shows a timeline, spend per year, total setup and monthly running cost. Sign-ups go to the Team inbox.
* **One network.** Each state is a centre with its own dispatch board and video wall. Countries and the **Parent Dispatch Centre** are views that roll the centres up. Until a state has its own centre, its calls are answered at the parent.
* **Video wall (`#/wall`, staff).** Administrators see the Parent Dispatch Centre wall (a tile per state, with active and critical emergencies and free units), national views per country, and every state's wall. A state's staff see their own. Each centre's wall is 2×2, 3×3 or 4×4, with screens chosen from: live map, incident queue, today at a glance, units, hospitals, drone feeds, caller video and the parent link. **Full screen** for the wall's controller PC. In live mode other boards refresh every 15 seconds.
* **Launch kit (`#/countries`).** Administrators add a state or province centre (not just a country), and track it in two new tabs: **Deployment** (current phase, pace, budget, date signed, status of each part) and **Video wall** (layout and screens).
* **Prices:** placeholders in US dollars in `R4_DEPLOY` (`build/deploy.js`), editable for every part in the Admin Portal price editor.

## Training mode and live mode

**Training mode** (when `build/config.json` has no Supabase details) keeps everything inside one browser. It's a complete walk-through for partners: open the Dispatch Centre in one tab and the caller link in another.

**Live mode** connects the site to Supabase. Follow `docs/BACKEND_SETUP.md`. Then:

* Staff sign in at `#/staff`. The first person becomes administrator and approves everyone else, with a role and a centre.
* The Dispatch Centre, Responder app, Hospital portal and Relief case desk need a staff sign-in, and every board change reaches every staff screen in real time.
* The caller link works from the caller's own phone: their exact location and live video reach the dispatcher.
* "Get help" reports from the public land on the board, and the Track page shows the reporter a limited, safe status.
* Each country or city gets its own centre and its own board.

Security rules are in `supabase/schema.sql`. They were tested on a local database: 46 checks, all passing.

Still to connect later: an SMS gateway (so "Text link to caller" sends by itself), a TURN relay for video on difficult mobile networks, and a speech service for African languages browsers don't yet support.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import `Okonkwo3434/Rescue4040`.
2. Framework preset: **Other**. No build command. Output directory: `.` (the repository root).
3. Add the domain `rescue4040.com` under **Settings → Domains**.

Camera and location sharing need HTTPS, which Vercel provides.
