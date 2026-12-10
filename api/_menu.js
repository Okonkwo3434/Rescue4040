/* Rescue4040 Silent SOS: the *4040# menu and the coded-SMS reader.
   One source of truth, used by the gateway receivers (api/ussd.js, api/sms.js)
   and by the phone on the website's Silent SOS page (build.py copies it in).
   A USSD screen holds about 160 characters, so every screen stays short. */

var R4_SOS_TYPES = [
  ["1", "Medical", "Medical emergency: sick or injured person", "medical", false],
  ["2", "Accident", "Road accident", "road-crash", false],
  ["3", "Fire", "Fire", "fire", false],
  ["4", "Attack/kidnap", "Attack or kidnapping in progress", "security", true],
  ["5", "Flood/collapse", "Flood or building collapse", "flood", false],
  ["6", "Other", "Emergency", "other", false]
];

/* text = everything the caller has keyed after the code, joined by "*",
   e.g. "" (just dialled), "4", "4*Allen Avenue Ikeja". A quick code like
   *4040*4# arrives as "4". Returns {reply: "CON ..."|"END ...", report?} */
function r4UssdStep(text, ref) {
  var parts = String(text || "").split("*").map(function (s) { return s.trim(); });
  if (parts.length === 1 && parts[0] === "") {
    return { reply: "CON Rescue4040 SOS\n" + R4_SOS_TYPES.map(function (t) { return t[0] + " " + t[1]; }).join("\n") };
  }
  var t = R4_SOS_TYPES.filter(function (x) { return x[0] === parts[0]; })[0];
  if (!t) return { reply: "END Not recognised. Dial again, or call 4040." };
  if (parts.length === 1) {
    return { reply: "CON Where are you? Street, landmark or area.\n0 Skip" };
  }
  var where = parts.slice(1).join(" ").trim();
  if (where === "0") where = "";
  where = where.slice(0, 160);
  var report = {
    kind: t[3],
    silent: t[4],
    description: t[2] + (where ? ". Location given: " + where : ". No location given") + ".",
    address: where
  };
  var reply = t[4]
    ? "END Received. Ref " + ref + "."
    : "END Help is on the way. Ref " + ref + ". Keep your phone on.";
  return { reply: reply, report: report };
}

/* Coded SMS, e.g. "HELP MED Lekki Phase 1", "SOS Allen Avenue", "HELP SEC ..." */
var R4_SMS_CODES = { MED: 0, ACC: 1, FIRE: 2, SEC: 3, FLOOD: 4, TOW: 5 };
function r4SmsRead(body) {
  var s = String(body || "").trim();
  var m = s.match(/^(?:HELP|SOS)\s*(MED|ACC|FIRE|SEC|FLOOD|TOW)?\b[\s,.:-]*(.*)$/i);
  if (!m) return null;
  var code = (m[1] || (/^SOS/i.test(s) ? "SEC" : "")).toUpperCase();
  var where = (m[2] || "").trim().slice(0, 160);
  var t = code === "TOW" ? ["", "", "Vehicle breakdown, tow needed", "breakdown", false]
        : R4_SOS_TYPES[code in R4_SMS_CODES ? R4_SMS_CODES[code] : 5];
  return {
    kind: t[3],
    silent: t[4],
    description: t[2] + (where ? ". Location given: " + where : ". No location given") + ".",
    address: where
  };
}

/* Pick the centre for a phone number by its dialling code (+233 → Ghana).
   Returns the live centre's id; "" when that country has a centre that is not
   live yet (the caller is told to use their national number); the fallback
   when no centre matches the number at all. */
function r4CentreForPhone(phone, centres, fallback) {
  var p = String(phone || "").replace(/[^\d+]/g, "");
  if (p.indexOf("+") !== 0 && p.indexOf("00") === 0) p = "+" + p.slice(2);
  var best = null;
  (centres || []).forEach(function (c) {
    var d = c && c.config && c.config.dial;
    if (d && p.indexOf(d) === 0 && (!best || d.length > best.config.dial.length || (d.length === best.config.dial.length && c.status === "live"))) best = c;
  });
  if (!best) return fallback;
  return best.status === "live" ? best.id : "";
}

if (typeof module !== "undefined") module.exports = { R4_SOS_TYPES: R4_SOS_TYPES, r4UssdStep: r4UssdStep, r4SmsRead: r4SmsRead, r4CentreForPhone: r4CentreForPhone };
