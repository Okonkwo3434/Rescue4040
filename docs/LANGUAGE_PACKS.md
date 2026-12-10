# Call Assistant language packs

Rescue4040 serves callers across Africa, so the Call Assistant is built on **language packs**. Each country team can add the languages its callers speak, from inside the Dispatch Centre, without any change to the code.

## What a pack does

When a caller speaks, the assistant looks for the pack's phrases in what they said and shows the dispatcher the English meaning. It then classifies the call (type, priority, casualties) and flags possible cardiac arrest. If the pack includes a CPR script, the dispatcher sees the CPR instructions in the caller's language.

## Packs that ship with Rescue4040

| Language | Countries | CPR script |
|---|---|---|
| English | All | yes |
| Pidgin | Nigeria, Ghana, Cameroon | yes |
| Yoruba | Nigeria, Benin, Togo | – |
| Hausa | Nigeria, Niger, Ghana | – |
| Igbo | Nigeria | – |
| Swahili | Kenya, Tanzania, Uganda, DR Congo | – |
| French | Côte d'Ivoire, Senegal, Cameroon, DR Congo and more | yes |

These are **starter sets**. Before go-live in each country, a native-speaker dispatcher should review and extend them, especially for local variants and slang.

## Add a language

Go to **Dispatch Centre → Call Assistant → Language packs**. You can add a language in three ways:

1. **Paste phrases**, one per line: `phrase = english meaning`. Fill in the language name, a short code, the country, and the speech code used for live listening.
2. **Upload a CSV** with two columns, `phrase,english`. Commas, tabs, semicolons or `=` all work as separators.
3. **Upload a JSON pack**. Use **Download template** to get one:

```json
{
  "code": "tw",
  "name": "Twi",
  "country": "Ghana",
  "speech": "ak-GH",
  "markers": [],
  "phrases": [
    ["phrase in your language", "not breathing"],
    ["another phrase", "heavy bleeding"]
  ],
  "cpr": [
    "Is the person breathing normally? …",
    "Lay them flat on their back …",
    "Put the heel of your hand in the centre of the chest …",
    "Push hard and fast, about two pushes every second …",
    "Do not stop until our responder takes over …"
  ]
}
```

A JSON file can also hold a list of several packs.

* `markers` (optional) lists common words that show a sentence really is in this language. Use it when the language shares many words with English or French, as Pidgin does, so English sentences aren't mistaken for it.
* Any script works: Latin, Ge'ez (Amharic, Tigrinya), Arabic and others. Accents and tone marks are ignored when matching, so callers' spelling doesn't need to be exact.

## Map phrases to these English meanings

The classifier understands these meanings. Use them so the call is classified and prioritised correctly:

> not breathing · can't breathe · unresponsive · unconscious · fainted · collapsed · heavy bleeding · bleeding · injured · trapped · fire · explosion · road crash · accident · collision · vehicle · motorcycle · building collapse · flood · drowning · swept away · robbery · armed robbery · gun · shooting · gunshot · stabbed · kidnap · pregnant · labour · child · many people · chest pain · heart · seizure · stroke · poison · burn · help · please · urgent

Other meanings (for example "office" or "a woman") still appear in the English line for the dispatcher. The assistant tells you how many of a pack's meanings fall outside this list.

## Review status

* **Starter set**: shipped by Rescue4040, waiting for review in each country.
* **Draft · uploaded**: added by a country team. It works at once.
* **Reviewed**: approved by a native-speaker dispatcher using **Mark reviewed**.

## Live listening

Live listening uses the browser's speech recognition in Chrome or Edge. Browsers cover English and French well, and Swahili partly. Other African languages need the speech service connected at launch. Until then, dispatchers type what they hear, and the pack does the rest.

## Storage today

In this release, packs added by a team are saved in the dispatch computer's browser. Use **Download** to share a pack with other dispatch centres. Once the backend is connected, packs will be stored centrally and shared across every Rescue4040 dispatch centre.
