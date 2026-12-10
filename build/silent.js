/* =====================================================================
   6. SILENT SOS · #/silent
   *4040# for any phone, and coded SMS. The menu lives in api/_menu.js
   (copied into the app by build.py), shared with the gateway receivers.
   ===================================================================== */
const r4isSilent=inc=>!!inc&&/^\[SILENT/.test(inc.description||"");

function R4Phone(){
  const{act}=Ls(),c=r4selCentre(),code="*"+(c&&c.short_code||"4040")+"#";
  const[screen,setScreen]=w.useState(null),[keys,setKeys]=w.useState([]),[inp,setInp]=w.useState(""),[sent,setSent]=w.useState(null);
  const demoOnly=r4live();
  const show=step=>{const t=step.reply;setScreen({end:t.startsWith("END"),text:t.slice(4)})};
  const dial=()=>{setKeys([]);setSent(null);setInp("");show(r4UssdStep("",""))};
  const send=()=>{if(!screen||screen.end)return;const k=[...keys,inp.trim()];const ref="R-"+Math.random().toString(36).slice(2,8).toUpperCase();const step=r4UssdStep(k.join("*"),ref);
    setKeys(k);setInp("");show(step);
    if(step.report){setSent({ref,silent:step.report.silent});
      if(!demoOnly)act({type:"CREATE_INCIDENT",id:ref,source:"4040-ussd",phone:"+234 802 555 0177",address:step.report.address||"",description:(step.report.silent?"[SILENT · DO NOT CALL OR TEXT BACK] ":"")+step.report.description,priority:step.report.silent?1:void 0,training:!0})}};
  return r4h("div",{className:"r4-phone"},
    r4h("div",{className:"r4-phone-screen"},
      screen?r4h("pre",null,screen.text):r4h("pre",{className:"r4-phone-idle"},"Dial "+code+"\nfrom any phone"),
      screen&&!screen.end?r4h("input",{className:"r4-phone-in",value:inp,autoFocus:!0,onChange:ev=>setInp(ev.target.value),onKeyDown:ev=>{ev.key==="Enter"&&send()},"aria-label":"Reply","placeholder":"Reply"}):null),
    r4h("div",{className:"r4-phone-keys"},
      !screen||screen.end?r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon,width:"100%"},onClick:dial},"Dial "+code):
      r4h("div",{className:"flex gap-2",style:{width:"100%"}},r4h("button",{type:"button",className:"r4-mini",style:{flex:1,height:44},onClick:()=>{setScreen(null);setKeys([])}},"Cancel"),r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon,flex:1,height:44},onClick:send},"Send"))),
    sent?r4h("p",{className:"text-sm",style:{color:sent.silent?R4C.red:R4C.lemon,margin:"12px 0 0"}},demoOnly?"Demo only: nothing was sent. On a real phone, "+sent.ref+" lands on the dispatch board"+(sent.silent?", marked silent.":"."):sent.ref+" is on the training dispatch board"+(sent.silent?", marked silent.":"."),demoOnly?null:[" ",r4h("a",{key:"a",href:jt("dispatch"),className:"text-white"},"Open it")]):null);
}

function R4Silent(){
  r4useNet();const c=r4selCentre(),sc=c&&c.short_code||"4040",code="*"+sc+"#";
  const sec=(...ch)=>r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},...ch));
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Silent SOS",title:"Can’t speak?",accent:"Dial "+code+".",color:R4C.red,children:"When a call would put you in danger, during a robbery, a kidnapping or an attack at home, report silently from any phone, even a basic one with no data. Four quick choices and help is on its way. We never call or text you back on a silent alert."}),
    sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-start"},
      r4h("div",null,e.jsx(jd,{color:mt.red,children:"How it works"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},"Four taps. No sound."),
        r4h("ol",{className:"r4-steps",style:{fontSize:16,gap:14}},
          r4h("li",null,r4h("b",{className:"text-white"},"Dial "+code+"."),"  It works on every network and every phone, with or without data."),
          r4h("li",null,r4h("b",{className:"text-white"},"Pick what is happening."),"  Medical, accident, fire, attack or kidnap, flood or collapse, or other."),
          r4h("li",null,r4h("b",{className:"text-white"},"Type where you are."),"  A street, a landmark or an area. Press 0 to skip if you cannot."),
          r4h("li",null,r4h("b",{className:"text-white"},"Clear the screen."),"  You get a short reference. On an attack or kidnap alert the reply says only “Received”, and dispatch never calls or texts you.")),
        r4h("div",{className:"r4-desk-card",style:{marginTop:24}},r4h("p",{className:"r4-k"},"Even faster"),
          r4h("p",{className:"text-[#D8D8D8] text-sm m-0"},"Dial ",r4h("b",{className:"text-white"},"*"+sc+"*4#")," to go straight to “attack or kidnap”. Or text a code to ",r4h("b",{className:"text-white"},sc),":")),
        r4h("table",{className:"r4-codes"},r4h("tbody",null,[["HELP MED","Medical emergency"],["HELP ACC","Road accident"],["HELP FIRE","Fire"],["HELP SEC  or  SOS","Attack or kidnap: silent"],["HELP FLOOD","Flood or collapse"],["HELP TOW","Breakdown"]].map(([k,v])=>r4h("tr",{key:k},r4h("td",null,r4h("code",null,k+" [where]")),r4h("td",null,v)))))),
      r4h("div",null,r4h("p",{className:"r4-k",style:{textAlign:"center"}},"Try it"),e.jsx(R4Phone,{}),
        r4h("p",{className:"r4-muted",style:{textAlign:"center",fontSize:12,marginTop:12}},r4live()?"This phone shows the menu only. Nothing is sent from here.":"Training: alerts from this phone go to the training dispatch board.")))),
    sec(e.jsx(jd,{color:mt.lemon,children:"What dispatch sees"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},"Marked silent, handled quietly."),
      r4h("div",{className:"grid lg:grid-cols-3 gap-4"},[["On the board at once","The alert arrives with your number, what is happening and where, the same as a call."],["Never a call back","Silent alerts are flagged in red. Dispatchers do not call or text, and the caller link is switched off."],["Quiet response","Responders approach without sirens where it is safe, and police partners are told it is a silent alert."]].map(([t,b])=>r4h("div",{key:t,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("h3",{className:"text-lg mb-2"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b))))));
}
