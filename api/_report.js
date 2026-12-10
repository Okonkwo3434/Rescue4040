/* Shared by api/ussd.js and api/sms.js: send a Silent SOS report to Rescue4040.
   It uses only the public key and the public submit_report() function, the same
   door the website's "Get help" form uses, so nothing secret lives here. */
var M = require("./_menu.js");

var SUPABASE_URL = process.env.SUPABASE_URL || "https://cimwqryenwpsuzoiqtau.supabase.co";
var SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_9iVnRbfF0KFdQ4tVwYvgBw_kIB0wqcb";
var DEFAULT_CENTRE = process.env.R4_DEFAULT_CENTRE || "ng-lagos";

function newRef() {
  var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
  for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
  return "R-" + s;
}

/* Optional shared secret: set R4_WEBHOOK_KEY in Vercel and add ?key=… to the
   callback URL you give the gateway. Without it set, every caller is accepted. */
function allowed(req) {
  var k = process.env.R4_WEBHOOK_KEY;
  if (!k) return true;
  var q = (req.query && req.query.key) || "";
  return q === k;
}

async function centres() {
  try {
    var r = await fetch(SUPABASE_URL + "/rest/v1/centres?select=id,status,config", { headers: { apikey: SUPABASE_KEY } });
    return r.ok ? await r.json() : [];
  } catch (e) { return []; }
}

async function submit(ref, phone, report, source) {
  var list = await centres();
  var centre = M.r4CentreForPhone(phone, list, DEFAULT_CENTRE);
  if (!centre) return { ok: false, centre: "", detail: "not live" };
  var body = { p: { id: ref, centre: centre, phone: phone, description: report.description, address: report.address, source: source, silent: report.silent } };
  var r = await fetch(SUPABASE_URL + "/rest/v1/rpc/submit_report", {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  var text = await r.text();
  return { ok: r.ok, centre: centre, detail: text };
}

/* Read form or JSON bodies, whichever the gateway sends */
function field(req, names) {
  var b = req.body || {};
  if (typeof b === "string") { try { b = Object.fromEntries(new URLSearchParams(b)); } catch (e) { b = {}; } }
  for (var i = 0; i < names.length; i++) if (b[names[i]] != null) return String(b[names[i]]);
  for (var j = 0; j < names.length; j++) if (req.query && req.query[names[j]] != null) return String(req.query[names[j]]);
  return "";
}

module.exports = { newRef: newRef, allowed: allowed, submit: submit, field: field, M: M };
