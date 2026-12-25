# Rescue4040 Partner API: "4040 inside your app"

This guide is for partners: ride-hailing and logistics apps, banks and fintechs, estate and security apps, fleet and telematics providers, and insurers. It explains how a Rescue4040 SOS can sit inside your own product.

> Status: this is the specification shown on rescue4040.com/#/developers. The sandbox on that page sends training alerts to the in-browser dispatch board. The hosted endpoints below go live with the Rescue4040 backend.

## How it works

1. **Your app sends an alert**: an SOS, a detected crash, a silent alarm, a medical alert or a breakdown, with GPS from the phone or vehicle.
2. **It lands on the 4040 dispatch board**, where it is classified, prioritised and pinned to the exact spot. If your user is a Rescue4040 member, their member profile is attached.
3. **The network moves**: drone first, then the right responders, under the same 12-minute promise as a 4040 call.
4. **Your app hears every step** through signed webhooks.

## Authentication

```
Authorization: Bearer r4_test_…   (test keys reach the training board only)
Authorization: Bearer r4_live_…   (issued after an onboarding call and a test of your button)
```

## Send an alert

`POST https://api.rescue4040.com/v1/alerts`

```json
{
  "event": "crash",
  "partner_ref": "usr_8F2K91",
  "location": { "lat": 6.5004, "lng": 3.4006, "accuracy_m": 6 },
  "vehicle": { "speed_kmh": 64, "airbag": true, "occupants": 2 },
  "user": { "phone": "+2348035550142", "member_id": "R4-550142" },
  "note": "Crash detected by the vehicle sensor."
}
```

| Field | Required | Notes |
|---|---|---|
| `event` | yes | `sos`, `crash`, `silent`, `medical` or `breakdown` |
| `partner_ref` | yes | Your own ID for the user. It is returned in every webhook. |
| `location.lat`, `location.lng` | yes | WGS84 decimal degrees |
| `location.accuracy_m` | recommended | GPS accuracy in metres |
| `vehicle` | for `crash` | `speed_kmh`, `airbag`, `occupants` |
| `user.phone` | recommended | Lets dispatch call back, except for `silent`, where dispatch never calls back |
| `user.member_id` | optional | Rescue4040 member number, which links the My Circle profile |
| `note` | optional | Free text shown to the dispatcher |

### Response

```json
{
  "id": "R-99AGN7",
  "status": "received",
  "priority": "P2 Serious",
  "type": "Road crash",
  "tracking_url": "https://rescue4040.com/#/track?id=R-99AGN7"
}
```

## Webhooks

Rescue4040 sends a `POST` to your webhook URL at each step. Each request is signed in the `X-R4-Signature` header (HMAC-SHA256 of the body with your webhook secret), so you can check that it came from us.

| Type | When |
|---|---|
| `alert.received` | The alert is on the dispatch board |
| `responders.dispatched` | A drone or crew has been sent |
| `drone.on_scene` | The drone is at the location |
| `crew.on_scene` | The first ground or air crew has arrived |
| `patient.at_hospital` | The patient has been handed over at a partner hospital |
| `alert.closed` | The emergency is closed |

```json
{
  "type": "drone.on_scene",
  "alert_id": "R-7K2Q9X",
  "partner_ref": "usr_8F2K91",
  "at": "2026-12-10T09:14:05+01:00",
  "eta_crew_min": 6,
  "message": "Drone on scene. Ambulance 6 minutes away."
}
```

## How partners pay

* **Cover per user**: your users are covered under a B2B plan, billed monthly.
* **Per alert**: a fee for each alert handled, for apps with occasional use.
* **Enterprise**: a yearly contract with your own service levels and reports.

Prices are set in each partner's proposal, and payments run through Linilis.

## Data protection

Alerts and locations are used only to respond to the emergency, and are handled under the data protection law of each country Rescue4040 operates in.

## Get keys

Use the form at rescue4040.com/#/developers, or write to support@rescue4040.com.
