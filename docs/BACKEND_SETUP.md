# Going live: connecting Rescue4040 to Supabase

Until it is connected, Rescue4040 runs in **training mode**: everything stays inside one browser, which is ideal for partner walk-throughs. Connecting it to a Supabase database makes it **live**:

* Approved staff share one dispatch board per centre, in real time, on any device.
* The caller link carries the caller's exact location and live video from their own phone to the dispatcher.
* "Get help" reports from the public land on the board, and the Track page shows the reporter a safe, limited status.
* The Dispatch Centre, Responder app, Hospital portal and Relief case desk need a staff sign-in.

It takes about 20 minutes, and nothing needs installing.

## 1. Create the project (5 minutes)

1. Go to **supabase.com**, sign in, and choose **New project**.
2. Name it **rescue4040**. Keep it separate from SpacePlacers, since Rescue4040 is its own company and holds sensitive data.
3. Choose a strong database password and store it safely. You won't need it day to day.
4. For the region, choose the one closest to your callers. Europe (London or Frankfurt) is usually the fastest from Lagos today. You can add regions as other countries join.

## 2. Create the tables and security rules (2 minutes)

1. In the project, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this repository, copy all of it, paste it in, and press **Run**.
3. You should see "Success. No rows returned". Running it again later is safe.

This creates the Lagos Dispatch Centre, already marked live. You add other countries later from the site itself: see "Launching another country" below.

## 3. Sign-in settings (3 minutes)

Open **Authentication → Sign In / Providers → Email**:

* Keep **Email** sign-in on.
* Turn **Confirm email** off. An administrator approves every staff member anyway, and this avoids the verification-link trouble we had with Safari on SpacePlacers. If you prefer to keep it on, staff confirm their email first, then sign in.

Open **Authentication → URL Configuration** and set **Site URL** to `https://rescue4040.com`.

## 4. Turn on Realtime (1 minute)

The schema already adds the right tables to Realtime. To check, open **Database → Publications → supabase_realtime**. It should list `ops_events`, `caller_updates` and `public_reports`.

## 5. Connect the site (2 minutes)

In **Project Settings → API**, copy:

* **Project URL** (it looks like `https://abcdefgh.supabase.co`)
* **anon public** key (a long string starting `eyJ…`)

The anon key is designed to be public: the security rules from step 2 decide what it can do. **Never** use the `service_role` key on the website.

Choose one way to connect:

* **For everyone (recommended):** put both values into `build/config.json`, run `python3 build/build.py`, and push. Every visitor's browser then connects automatically.
* **For a quick test on one computer:** open `rescue4040.com/#/staff`, paste both values and press **Connect**. Only that browser goes live, and the same page has a button to go back to training mode.

## 6. Make yourself the administrator (2 minutes)

1. Open **#/staff**, choose **Request staff access**, and sign up with your email and a password of at least 8 characters.
2. Press **Set up as first administrator**. This works only once, for the very first person.
3. Open the **Dispatch Centre**: the badge now says **LIVE**, and the pill at the bottom left shows "Live · Lagos Dispatch Centre".

The first time an administrator connects, the board starts clean, with no training emergencies. It keeps the sample responder units, hospitals and members until you replace them with real ones.

## 7. Add your team

Each dispatcher, responder, hospital team member or relief officer signs up at **#/staff** with **Request staff access**. You approve them on the same page, setting their role and centre. They then refresh, and they're in.

| Role | Sees |
|---|---|
| admin | Everything, in every centre; approves staff |
| dispatcher | The board for their centre; turns caller links and public reports into board updates |
| responder, hospital, relief | The board for their centre, through their own app or portal |

## Launching another country

Administrators launch countries from the **Where we operate** page (`#/countries`):

1. Under **Launch a new country**, choose the country and press **Start launch kit**. Its main city, currency, time zone, dialling code, map centre and main languages fill in for you, for all 54 African countries.
2. **Agencies:** check the names and enter the emergency numbers. Confirm every number locally, because callers will see them. Tick **Partner** once an agreement is signed.
3. **Hospitals:** add partner hospitals, with beds and specialties. Location is optional.
4. **Languages:** a language without a pack shows "Needs a pack". Add it in Dispatch Centre, then Call Assistant, then Language packs.
5. **Plans & prices:** type today's exchange rate to get suggested local prices, then round them.
6. **Checklist:** five items tick themselves. Tick the rest as each is done.
7. Press **Go live** at 100% readiness (or earlier, after a warning). **Pause** takes a country off live.

The public chooses their country in the red bar. A **coming soon** country shows its local emergency numbers, and reports to it are refused. A **live** country shows its short code, and reports go to its own board only. To staff a new country, approve its team with that country's centre. Their board opens on their own city, with the hospitals from the kit, in real time, without the Lagos training scenarios.

## 8. Video on mobile networks (recommended before launch)

The caller's video goes straight from their phone to the dispatcher's screen. On many mobile networks this needs a **TURN relay** to get through. Use a TURN service (for example Metered, Twilio or Cloudflare Calls) and add its details to `build/config.json`:

```json
"ice": [
  { "urls": "stun:stun.l.google.com:19302" },
  { "urls": "turn:YOUR-TURN-HOST:443?transport=tcp", "username": "…", "credential": "…" }
]
```

Without TURN, the dispatcher still gets a fresh picture from the caller's camera every second.

## What is protected, and how

Tested on a local copy of the database (46 checks, all passing):

* The public can **only** report an emergency, send location and video status through a valid caller link, and see a limited status of their own emergency. That status has no names, phone numbers, addresses or notes.
* Signing up gives no access at all until an administrator approves you.
* Staff only see the board for their own centre, apart from admins. Only admins can add a country or switch it live.
* Caller links use a long random secret and expire after 6 hours.
* One phone number can send at most 5 reports in 10 minutes.
* Signing out clears the board from that browser, which matters on shared computers.

## Still to connect later

* **SMS sending:** today, "Text link to caller" opens the dispatcher's own messaging app. An SMS gateway or telco partner can send it automatically.
* **Speech service:** this adds live transcription for African languages that browsers don't support yet.
* **Partner API endpoints:** the `api.rescue4040.com` routes in `docs/PARTNER_API.md` will be built on this same database.
