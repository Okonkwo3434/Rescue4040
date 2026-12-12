# Photos for rescue4040.com

## Photos of people already in place (December 2026)

`people.json` puts free photos of people from Unsplash (Unsplash License: free for commercial use, no attribution needed) into the slots below. The site loads them from images.unsplash.com; if one fails to load, the illustration shows instead. A photo file of your own with the same slot name always takes priority, so swap in real Rescue4040 photos as you get them.

| Slots | What it shows | Photographer |
|---|---|---|
| `door-stranger` | A man laughing on a phone call | [Divaris Shirichena](https://unsplash.com/photos/Onv_ynV3DsI) |
| `door-location`, `slide-outabout` | Three girls looking at a smartphone, Abuja | [Muhammad-Taha Ibrahim](https://unsplash.com/photos/HfC8mUqulJ8) |
| `net-telco4040`, `serve-business`, `banner-cover-business` | A man on the phone in an office, team behind him | [Vitaly Gariev](https://unsplash.com/photos/rrE2NMMxJX0) |
| `net-hospitals`, `banner-hospitals` | A doctor showing a patient something on a tablet | [Nappy](https://unsplash.com/photos/J5UTvRgse7Q) |
| `net-relief`, `banner-relief`, `serve-vulnerable`, `banner-cover-vulnerable` | A community outreach in Lagos | [Joshua Onadipe](https://unsplash.com/photos/7AV70xrMLg4) |
| `banner-heroes` | A man speaking to a group, Lagos | [Ben Iwara](https://unsplash.com/photos/3F2XecWC65c) |
| `banner-cover`, `slide-venues` | A group of people in front of a building, Lagos | [Desola Lanre-Ologun](https://unsplash.com/photos/ZQO-AA7ceKE) |
| `serve-individuals`, `banner-my-circle`, `banner-cover-individuals` | A family: father, mother and child | [Trust Katsande](https://unsplash.com/photos/CSkyEOU8yw4) |
| `banner-parents`, `slide-parents` | An older woman, Abuja (black and white) | [Muhammad-Taha Ibrahim](https://unsplash.com/photos/2LQMr6gEhz8) |
| `banner-venue`, `slide-events` | A crowd walking around a stadium, Cape Town | [Delano Ramdas](https://unsplash.com/photos/bmqM0Iiv5Jc) |
| `slide-communities` | People working in a village, Senegal | [Wietse Jongsma](https://unsplash.com/photos/DJa0dqgMluM) |
| `banner-deploy`, `banner-countries`, `serve-government`, `banner-cover-government` | A busy street with people, Lagos | [Muhammad-Taha Ibrahim](https://unsplash.com/photos/K32RRhbupME) |

| `banner-dispatch` | A large, bright emergency operations centre: rows of operator consoles facing video-wall screens, shown slightly blurred (`"blur": 2` in people.json) so the centre can't be identified | [Sharon Pieczenik, FEMA, via DVIDS](https://www.dvidshub.net/image/5715956/national-response-coordination-center) (public domain; no endorsement implied) |

New slots added with these: `banner-dispatch` (the Dispatch Centre now has a banner), `banner-venue`, `banner-deploy`, and the Protected Venue carousel slides `slide-venues`, `slide-events`, `slide-communities`, `slide-parents`, `slide-outabout`.


Every picture on the site is an illustration until you add a real photo for its slot.
Put the photo in this folder, named after the slot, then run `python3 build/build.py`.
The photo replaces the illustration in that spot. Use `.jpg` or `.webp`, about
1600 px wide and under 400 KB. Only use photos you own or have a licence for, and
get written consent from anyone who can be recognised.

## Home page

| File name | Where it shows | What the photo should show |
|---|---|---|
| `door-stranger.jpg` | "Calling for someone else?" card | A passer-by on the phone at a roadside scene |
| `door-silent.jpg` | "Can't speak safely?" card | Hands on a basic mobile phone keypad |
| `door-location.jpg` | "Want to share your exact spot?" card | A phone showing a map pin |
| `net-telco4040.jpg` | "Call or text 4040" card | Someone calling on a mobile phone |
| `net-help.jpg` | "Your dispatcher" card | A dispatcher with a headset at the dispatch desk |
| `net-drone.jpg` | "The drone" card | The real Rescue4040 drone in flight |
| `net-air-ground.jpg` | "Ambulance, air and water rescue" card | A partner ambulance or helicopter |
| `net-hospitals.jpg` | "A hospital ready for you" card | A partner hospital's emergency team at the door |
| `net-government.jpg` | "Public services beside you" card | Fire service or NEMA team at work (with permission) |
| `net-relief.jpg` | "The Relief Fund" card | A family being supported (with consent) |
| `net-road-guardian.jpg` | "Road Guardians" card | A partner tow truck at a roadside |

## Who we serve page

| File name | Card |
|---|---|
| `serve-individuals.jpg` | Families and individuals |
| `serve-business.jpg` | Businesses and organisations |
| `serve-government.jpg` | Government and agencies |
| `serve-vulnerable.jpg` | People who cannot pay |

## Page banners

Name a photo `banner-` plus the page's address to put it across the top of that page:
`banner-cover`, `banner-telco4040`, `banner-drone`, `banner-air-ground`, `banner-hospitals`,
`banner-government`, `banner-road-guardian`, `banner-relief`, `banner-donate`, `banner-report`,
`banner-impact`, `banner-blueprint`, `banner-about`, `banner-contact`, `banner-funding`,
`banner-heroes`, `banner-my-circle`, `banner-cover-individuals`, `banner-cover-business`,
`banner-cover-government`, `banner-cover-vulnerable`, `banner-parents`, `banner-trust`,
`banner-partners`, `banner-silent`, `banner-developers`, `banner-countries`.
Banners are wide: use a landscape photo about 2400 × 600 px.
