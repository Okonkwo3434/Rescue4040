/* Rescue4040 Silent SOS · inbound SMS receiver
   Give your SMS gateway this callback URL:  https://www.rescue4040.com/api/sms
   It reads the sender (from) and the message (text). Coded messages like
   "HELP MED Lekki Phase 1", "HELP SEC Allen Avenue" or "SOS Third Mainland Bridge"
   become reports on the dispatch board. Nothing is texted back: a silent alert
   must never make the phone buzz or show a reply. */
var R = require("./_report.js");

module.exports = async function (req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") { res.status(200).send(JSON.stringify({ ok: true, service: "Rescue4040 SMS receiver" })); return; }
  if (!R.allowed(req)) { res.status(403).send(JSON.stringify({ ok: false })); return; }

  var phone = R.field(req, ["from", "msisdn", "MSISDN", "sender", "phoneNumber"]);
  var body = R.field(req, ["text", "message", "body", "Body"]);
  var report = R.M.r4SmsRead(body);
  if (!report) { res.status(200).send(JSON.stringify({ ok: true, report: false })); return; }

  var ref = R.newRef();
  var out = await R.submit(ref, phone, report, "sms");
  res.status(200).send(JSON.stringify({ ok: out.ok, report: out.ok ? ref : false, centre: out.centre }));
};
