# Rescue4040

Crisis Response & Relief Network: rapid rescue, lasting relief. A SpacePlacers company, built for Africa and launching first in Nigeria.

Live site (once connected): **https://rescue4040.io**

## What is in this repository

| Path | What it is |
|---|---|
| `index.html` | The whole site in one file. This is what Vercel serves. **Don't edit it by hand**: it is rebuilt from `build/`. |
| `build/original.html` | The compiled app as it stood before the December 2026 changes. The build starts from it. |
| `build/features.js` | Source for the December 2026 features (see below), written in the app's own React style. |
| `build/features.css` | Styles for those features. |
| `build/build.py` | Applies the content clean-up, weaves the features into the app and writes `index.html`. |
| `docs/PARTNER_API.md` | Guide for partners putting "4040 inside your app". |
| `docs/LANGUAGE_PACKS.md` | Guide for country teams adding their languages to the Call Assistant. |

## Rebuild

```bash
python3 build/build.py
```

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

* Contact email is now **support@rescue4040.io** (set up this mailbox before launch).
* One response promise everywhere: **12 minutes**. The older "< 15 minutes" claims are gone.
* Invented results removed from the government page ("Lives Saved: 156", the 25% discount, the $45,000 example). The impact dashboard is marked "Sample figures".
* No tax-deductible claims.
* Plan names now use B2C, B2B, B2G and B2VI everywhere. The old "B2I" label is gone.
* SpacePlacers listing language removed from the partner page.
* Location wording now says what really happens: the network's position comes with the call, and the one-tap link pins the exact spot.
* Pan-African wording replaces "across Nigeria". Other African countries stay in the forms.
* Bug fix: new browser tabs now reload the saved dispatch state. Before this, the Track page and the caller link opened empty in a new tab.

## What the demo does today, and what it needs next

The site runs entirely in the browser, with data saved in the browser. That makes it a complete walk-through for partners on one computer: open the Dispatch Centre in one tab and the caller link in another, and location and video flow between them.

To run across real phones, three services need connecting:

1. **A realtime backend** (Supabase Realtime, already used for SpacePlacers) to carry dispatch data, the caller's location and the video signal between devices, and a TURN server so video gets through mobile networks.
2. **An SMS sender** (a telco or an SMS gateway) so the "Text link to caller" button sends the link itself, not through the dispatcher's phone.
3. **A speech service** for live transcription in languages browsers don't yet support (Yoruba, Hausa, Igbo, Twi, Amharic and others). The language packs then work on its transcripts unchanged.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import `Okonkwo3434/Rescue4040`.
2. Framework preset: **Other**. No build command. Output directory: `.` (the repository root).
3. Add the domain `rescue4040.io` under **Settings → Domains**.

Camera and location sharing need HTTPS, which Vercel provides.
