/* Rescue4040 Silent SOS · USSD receiver
   Give your USSD gateway this callback URL:  https://www.rescue4040.com/api/ussd
   It follows the common format (used by Africa's Talking and others): the gateway
   POSTs sessionId, serviceCode, phoneNumber and text; we answer in plain text,
   starting "CON " to show another screen or "END " to finish. */
var R = require("./_report.js");

module.exports = async function (req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") { res.status(200).send("Rescue4040 USSD receiver is running."); return; }
  if (!R.allowed(req)) { res.status(403).send("END Not allowed."); return; }

  var phone = R.field(req, ["phoneNumber", "msisdn", "MSISDN", "phone"]);
  var text = R.field(req, ["text", "input", "ussdString"]);
  var ref = R.newRef();
  var step = R.M.r4UssdStep(text, ref);

  if (step.report) {
    var out = await R.submit(ref, phone, step.report, "ussd");
    if (!out.ok) {
      var notLive = /not live/i.test(out.detail);
      res.status(200).send(notLive ? "END Rescue4040 is not live in your country yet. Call your national emergency number." : "END Sorry, we could not send that. Call 4040 now.");
      return;
    }
  }
  res.status(200).send(step.reply);
};
