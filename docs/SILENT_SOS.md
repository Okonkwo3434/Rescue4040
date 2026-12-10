# Silent SOS: \*4040# and coded SMS

Silent SOS lets anyone report an emergency without speaking, from any phone, including basic phones with no data. It's built for robberies, kidnappings and attacks at home, where a voice call could put the caller in danger.

## What callers do

**USSD:** dial \*4040# (the short code of the caller's country).

```
Rescue4040 SOS
1 Medical
2 Accident
3 Fire
4 Attack/kidnap
5 Flood/collapse
6 Other
```

Then: "Where are you? Street, landmark or area. 0 Skip". Then a reference number.

- An **Attack/kidnap** report is a *silent* alert. The last screen says only "Received. Ref R-XXXXXX", and dispatch never calls or texts back.
- **\*4040\*4#** goes straight to Attack/kidnap. The caller then only types a location.

**Coded SMS to 4040:**

| Text | Means |
|---|---|
| `HELP MED [where]` | Medical emergency |
| `HELP ACC [where]` | Road accident |
| `HELP FIRE [where]` | Fire |
| `HELP SEC [where]` or `SOS [where]` | Attack or kidnap: silent |
| `HELP FLOOD [where]` | Flood or collapse |
| `HELP TOW [where]` | Breakdown |

No reply is ever texted back, so a silent alert can never make the phone buzz.

## What dispatch sees

The alert lands on the live board of the caller's country, worked out from their dialling code (+234 Nigeria, +233 Ghana, and so on). It shows the caller's number, what is happening and where. It is labelled "4040 USSD (\*4040#)" or "4040 SMS".

Silent alerts:
- arrive as **P1 Critical**, starting **[SILENT · DO NOT CALL OR TEXT BACK]**;
- show a red warning on the Caller Live desk;
- have the caller link switched off.

If the caller's country has a centre that isn't live yet, the caller is told to use their national emergency number. The alert isn't sent to another country's board.

## How it is built

| File | What it does |
|---|---|
| `api/_menu.js` | The menu and the SMS code reader. The single source of truth, also used by the phone on the Silent SOS page. |
| `api/ussd.js` | Receives USSD sessions: `https://www.rescue4040.com/api/ussd` |
| `api/sms.js` | Receives text messages: `https://www.rescue4040.com/api/sms` |
| `api/_report.js` | Picks the country and sends the report through the public `submit_report()` door, the same one the "Get help" form uses. |

Vercel runs the `api/` files automatically, so there is no extra server to manage.

## Connecting a gateway (the telco side)

A short code like \*4040# belongs to the mobile networks and the telecoms regulator (the NCC in Nigeria). It's usually obtained through a USSD and SMS **aggregator**, which also forwards each session to our receiver. **Africa's Talking** covers many African countries. Hubtel (Ghana), Infobip and others also work.

1. **Start in the aggregator's sandbox.** It lends you a shared code (for example \*384\*1234#) so you can test straight away, before \*4040# is approved.
2. **Set the callback URLs:**
   - USSD: `https://www.rescue4040.com/api/ussd`
   - Incoming SMS: `https://www.rescue4040.com/api/sms`
3. **Apply for \*4040#** (and the SMS short code 4040) in each country, through the aggregator or the networks directly. Ask for emergency, zero-rated status so dialling is free.
4. **Optional extra lock:** in Vercel (Settings, then Environment Variables), add `R4_WEBHOOK_KEY` with a long random value, then add `?key=<that value>` to both callback URLs. Calls without the key are then refused.

The receivers accept the common field names: `phoneNumber` and `text` for USSD; `from` and `text` for SMS. Africa's Talking uses exactly these. For another aggregator, check its field names against `api/_report.js`.

## Testing without a phone

On the **Silent SOS** page (`#/silent`), the on-screen phone walks through the same menu. In training mode it sends to the training board; on the live site it shows the menu only.

From a terminal:

```bash
# menu
curl -X POST https://www.rescue4040.com/api/ussd -d "phoneNumber=+2348030000000" -d "text="
# a silent alert (creates a real alert on the live board)
curl -X POST https://www.rescue4040.com/api/ussd -d "phoneNumber=+2348030000000" -d "text=4*Allen Avenue Ikeja"
```

## Database change

Silent SOS needs one small change to the database, already applied to the Rescue4040 project. For a new project, `supabase/schema.sql` includes it. For an older one, run `supabase/migrations-2026-12-10-silent-sos.sql` once in the SQL Editor.
