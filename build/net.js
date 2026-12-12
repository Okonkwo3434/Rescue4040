/* =====================================================================
   4. LIVE CONNECTION · Supabase
   Without settings, the site runs in training mode exactly as before:
   everything stays in this browser. With a Supabase address and public
   key (build/config.json, or the Staff sign-in page), it goes live:
     • approved staff share one dispatch board per centre, in real time
     • the caller link carries location and video between real phones
     • "Get help" reports reach the board, and the Track page shows a
       safe, limited status from the database
   The rules about who can see what live in supabase/schema.sql.
   ===================================================================== */
const R4_CFG_KEY="rescue4040-config";
const R4_OPS_ROUTES=["dispatch","responder","hospital-portal","relief-cases","wall"];
const r4cfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(R4_CFG_KEY)||"{}")}catch{}const b=window.R4_CONFIG||{};return{url:(c.url||b.supabaseUrl||"").trim(),key:(c.key||b.supabaseAnonKey||"").trim(),centre:c.centre||b.centre||"ng-lagos",ice:c.ice||b.ice||null,local:!!(c.url&&c.key)}};
const r4seen=new Set();
const r4aid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const r4clientId=Math.random().toString(36).slice(2)+Date.now().toString(36);
const R4NET={status:"off",sb:null,session:null,staff:null,request:null,centres:[],error:"",lastEventId:0,centre:"ng-lagos",opsOn:!1,rt:"",dirty:!1,subs:new Set(),chans:[]};
const r4emit=()=>{R4NET.subs.forEach(f=>{try{f()}catch{}})};
function r4useNet(){const[,f]=w.useState(0);w.useEffect(()=>{const s=()=>f(x=>x+1);R4NET.subs.add(s);return()=>{R4NET.subs.delete(s)}},[]);return R4NET}
const r4live=()=>!!R4NET.sb&&!r4demo();
const r4isStaff=()=>!!(R4NET.staff&&R4NET.staff.active);
const r4canOps=()=>!r4live()||r4isStaff();
const r4canDispatch=()=>r4isStaff()&&["admin","dispatcher"].includes(R4NET.staff.role);
const r4ice=()=>({iceServers:r4cfg().ice||[{urls:"stun:stun.l.google.com:19302"}]});
const r4token=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const r4waitStore=()=>new Promise(res=>{const t=()=>window.__r4recv&&window.__r4act?res():setTimeout(t,50);t()});

async function r4netInit(){
  const c=r4cfg();R4NET.centre=c.centre;
  if(!c.url||!c.key){R4NET.status="off";r4emit();return}
  if(!globalThis.R4Supa){R4NET.status="error";R4NET.error="The Supabase library did not load.";r4emit();return}
  try{R4NET.sb=globalThis.R4Supa.createClient(c.url,c.key,{auth:{persistSession:!0,autoRefreshToken:!0,storageKey:"rescue4040-auth"}})}catch(x){R4NET.status="error";R4NET.error="Bad Supabase address or key.";r4emit();return}
  R4NET.status="connecting";r4emit();
  const sb=R4NET.sb;
  await r4refreshCentres();
  const{data}=await sb.auth.getSession();R4NET.session=data?data.session:null;
  sb.auth.onAuthStateChange((ev,s)=>{const was=R4NET.session&&R4NET.session.user.id,now=s&&s.user.id;R4NET.session=s;if(was!==now)r4loadStaff()});
  await r4loadStaff();
}
async function r4loadStaff(){
  const sb=R4NET.sb;R4NET.staff=null;R4NET.request=null;
  if(!R4NET.session){await r4stopOps(!0);R4NET.status="public";r4emit();return}
  const uid=R4NET.session.user.id;
  const{data:st,error}=await sb.from("staff").select("*").eq("user_id",uid).maybeSingle();
  if(error){R4NET.status="error";R4NET.error=error.message;r4emit();return}
  R4NET.staff=st||null;
  if(!st){const{data:rq}=await sb.from("staff_requests").select("*").eq("user_id",uid).maybeSingle();R4NET.request=rq||null;R4NET.status="pending";r4emit();return}
  R4NET.centre=st.centre;r4applyGeo();R4NET.status="staff";r4emit();
  if(st.active)r4startOps();
}
async function r4startOps(){
  if(R4NET.opsOn)return;R4NET.opsOn=!0;await r4waitStore();
  const sb=R4NET.sb,c=R4NET.centre;
  try{
    const{data:snap}=await sb.from("ops_snapshots").select("state,last_event_id").eq("centre",c).maybeSingle();
    if(snap&&snap.state&&Array.isArray(snap.state.incidents)){(snap.state.r4aids||[]).forEach(a=>r4seen.add(a));window.__r4load(snap.state);R4NET.lastEventId=snap.last_event_id||0}
    else{const s=JSON.parse(JSON.stringify(window.__r4snap()));s.incidents=[];s.cases=[];s.r4aids=[];(s.units||[]).forEach(u=>{u.incidentId=void 0;u.leg=void 0;u.status="available"});const cen=r4boardCentre();s.simSpeed=1;if(cen&&cen.id!=="ng-lagos"){s.units=[];s.members=[];s.ledger=[];s.hospitals=r4kitHospitals(cen)}window.__r4load(s);R4NET.lastEventId=0;await r4saveSnap(!0)}
    let from=R4NET.lastEventId;
    for(;;){const{data:ev}=await sb.from("ops_events").select("id,action").eq("centre",c).gt("id",from).order("id").limit(500);if(!ev||!ev.length)break;for(const e1 of ev){window.__r4recv(e1.action);from=e1.id}R4NET.lastEventId=from;if(ev.length<500)break}
    const ch=sb.channel("ops:"+c)
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"ops_events",filter:"centre=eq."+c},p=>{const r=p.new;if(r.id>R4NET.lastEventId)R4NET.lastEventId=r.id;window.__r4recv(r.action);R4NET.dirty=!0})
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"caller_updates",filter:"centre=eq."+c},p=>r4callerToBoard(p.new))
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"public_reports",filter:"centre=eq."+c},p=>r4reportToBoard(p.new))
      .subscribe(s=>{R4NET.rt=s;r4emit()});
    R4NET.chans.push(ch);
    const since=new Date(Date.now()-864e5).toISOString();
    const{data:reps}=await sb.from("public_reports").select("*").eq("centre",c).gte("created_at",since);(reps||[]).forEach(r4reportToBoard);
    const{data:cus}=await sb.from("caller_updates").select("*").eq("centre",c).gte("created_at",since).order("id");(cus||[]).forEach(r4callerToBoard);
    R4NET.snapTimer=setInterval(()=>r4saveSnap(!1),15e3);
    R4NET.status="live";R4NET.error="";
  }catch(x){R4NET.status="error";R4NET.error="Could not load the dispatch board: "+(x&&x.message||x)}
  r4emit();
}
async function r4stopOps(wipe){
  const sb=R4NET.sb;clearInterval(R4NET.snapTimer);R4NET.chans.forEach(ch=>{try{sb.removeChannel(ch)}catch{}});R4NET.chans=[];
  const was=R4NET.opsOn;R4NET.opsOn=!1;
  if(was&&wipe&&window.__r4recv)window.__r4recv({type:"RESET",at:Date.now()});   // leave no live data on a shared computer
}
async function r4saveSnap(force){
  if(!R4NET.opsOn||!R4NET.sb)return;if(!force&&!R4NET.dirty)return;if(!force&&!r4canDispatch())return;R4NET.dirty=!1;
  const{error}=await R4NET.sb.from("ops_snapshots").upsert({centre:R4NET.centre,state:window.__r4snap(),last_event_id:R4NET.lastEventId,updated_at:new Date().toISOString()});
  if(error){R4NET.error="Saving the board failed: "+error.message;r4emit()}
}
/* every local board action is saved as an event (called by the store) */
window.__r4out=a=>{if(!R4NET.opsOn||!R4NET.sb)return;R4NET.dirty=!0;
  R4NET.sb.from("ops_events").insert({centre:R4NET.centre,action:a,client_id:r4clientId}).then(({error})=>{if(error){R4NET.error="Not saved: "+error.message;r4emit()}})};
function r4callerToBoard(u){if(!r4canDispatch()||!u||!window.__r4act)return;const p=u.payload||{};
  if(u.kind==="location"&&typeof p.lat=="number"){const pc=r4plus(p.lat,p.lng);window.__r4act({type:"R4_LOCATE",id:u.incident_id,lat:p.lat,lng:p.lng,acc:p.acc||0,plus:pc.full,address:`${pc.short} · exact spot from caller's phone (±${p.acc||"?"} m)`,ref:u.id})}
  if(u.kind==="video")window.__r4act({type:"R4_VIDEO",id:u.incident_id,on:!!p.on,ref:u.id})}
function r4reportToBoard(r){if(!r4canDispatch()||!r||!window.__r4act)return;
  window.__r4act({type:"CREATE_INCIDENT",id:r.id,source:r.source==="ussd"?"4040-ussd":r.source==="sms"?"4040-sms":"web",phone:r.phone||"Unknown",name:r.name||void 0,description:(r.silent?"[SILENT · DO NOT CALL OR TEXT BACK] ":"")+r.description,priority:r.silent?1:void 0,address:r.address||"",pos:typeof r.lat=="number"&&typeof r.lng=="number"?{lat:r.lat,lng:r.lng}:void 0});
  if(!r.picked_up_at)R4NET.sb.from("public_reports").update({picked_up_at:new Date().toISOString(),picked_up_by:R4NET.session&&R4NET.session.user.id}).eq("id",r.id).then(()=>{})}
/* public side */
async function r4callerSend(token,kind,payload){if(!R4NET.sb||!token)return!1;const{data,error}=await R4NET.sb.rpc("caller_update",{p_token:token,p_kind:kind,p_payload:payload});return!error&&data===!0}
const r4pub=n=>a=>{if(r4live()&&!r4isStaff()){try{sessionStorage.removeItem("r4-report-error")}catch{}const sc=r4selCentre();R4NET.sb.rpc("submit_report",{p:{id:a.id,centre:sc?sc.id:r4cfg().centre,phone:a.phone,name:a.name,description:a.description,address:a.address,lat:a.pos?a.pos.lat:null,lng:a.pos?a.pos.lng:null}}).then(({error})=>{if(error){try{sessionStorage.setItem("r4-report-error",error.message)}catch{}}})}else n(a)};
/* live video/text channel: Supabase Realtime when live, BroadcastChannel in training mode */
function r4liveChan(key){
  if(!R4NET.sb)return r4chan();
  const sb=R4NET.sb,o={onmessage:null};let ready=!1,q=[];
  const ch=sb.channel("live:"+key,{config:{broadcast:{self:!1,ack:!1}}});
  ch.on("broadcast",{event:"m"},p=>{o.onmessage&&o.onmessage({data:p.payload})});
  ch.subscribe(s=>{if(s==="SUBSCRIBED"){ready=!0;q.forEach(m=>ch.send({type:"broadcast",event:"m",payload:m}));q=[]}});
  o.postMessage=m=>{if(ready)ch.send({type:"broadcast",event:"m",payload:m});else if(m.t!=="frame")q.push(m)};
  o.close=()=>{try{sb.removeChannel(ch)}catch{}};return o}
setTimeout(()=>{r4netInit().catch(x=>{R4NET.status="error";R4NET.error=String(x&&x.message||x);r4emit()})},0);

/* ---------- Track page when live: safe status from the database ---------- */
function R4TrackLive(){
  const id=r4hashParam("id"),[t,setT]=w.useState(null),[miss,setMiss]=w.useState(0);
  w.useEffect(()=>{let on=!0;const go=async()=>{if(!R4NET.sb)return;const{data}=await R4NET.sb.rpc("public_track",{p_id:id});if(!on)return;if(data)setT(data);else setMiss(m=>m+1)};go();const iv=setInterval(go,5e3);return()=>{on=!1;clearInterval(iv)}},[id]);
  const T=t&&t.timings||{},steps=[["Your emergency reached dispatch",t?t.createdAt||1:null],["Help was sent",T.dispatchedAt],["Drone on scene",T.droneOnSceneAt],["Responders on scene",T.firstOnSceneAt],["At the hospital",T.atHospitalAt]];
  const UL={drone:"Drone",ambulance:"Ambulance","air-ambulance":"Air ambulance",fire:"Fire unit",marine:"Marine rescue",tow:"Tow",police:"Police",cfr:"4040 Hero",nema:"Search and rescue"};
  return r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 py-14"},
    r4h("p",{className:"r4-k",style:{color:R4C.red}},"Track help · "+id),
    r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-3"},t?"Help is on the way.":"Connecting to dispatch…"),
    r4h("p",{className:"text-[#B8B8B8] mb-8"},!t&&(()=>{try{return sessionStorage.getItem("r4-report-error")}catch{return""}})()?sessionStorage.getItem("r4-report-error"):t?"This page updates by itself. Keep your phone on, and call 4040 if anything changes.":miss>2?"We have not found this emergency yet. If you are in danger, call 4040 now.":"One moment while we find your emergency."),
    t?r4h("ol",{className:"r4-hooks",style:{marginBottom:20}},steps.map(([l,at],i)=>r4h("li",{key:i,className:at?"on":""},r4h("span",null,l),r4h("span",null,at&&at>1e6?r4time(at):at?"✓":"waiting")))):null,
    t&&t.units&&t.units.length?r4h("div",{className:"r4-desk-card",style:{marginBottom:20}},r4h("p",{className:"r4-k"},"Who is coming"),r4h("ul",{className:"r4-feat",style:{margin:0}},t.units.map((u,i)=>r4h("li",{key:i},r4h("span",{style:{color:R4C.lemon}},"●"),r4h("span",null,r4h("b",{className:"text-white"},UL[u.kind]||u.kind),u.status?" · "+String(u.status).replace(/-/g," "):""))))):null,
    r4h("a",{href:"tel:4040",className:"r4-btn",style:{background:R4C.red}},"Call 4040"));
}

/* ---------- gate for operational pages ---------- */
function R4Gate({route}){const N=r4useNet();
  return r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 py-20"},
    r4h("p",{className:"r4-k",style:{color:R4C.red}},"Staff only"),
    r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-4"},"Please sign in to continue."),
    r4h("p",{className:"text-[#B8B8B8] mb-6"},N.status==="pending"?"Your account is waiting for an administrator to approve it. You will get access as soon as they do.":N.status==="connecting"?"Connecting to the dispatch centre…":"The "+({dispatch:"Dispatch Centre",responder:"Responder app","hospital-portal":"Hospital portal","relief-cases":"Relief case desk"}[route]||"page")+" holds live emergencies, so only approved Rescue4040 staff can open it."),
    r4h("div",{className:"flex flex-wrap gap-3"},r4h("a",{href:jt("staff"),className:"r4-btn",style:{background:R4C.red}},"Staff sign-in")),
    r4h("p",{className:"r4-muted",style:{fontSize:13,marginTop:14}},"Not staff? In an emergency, call or text 4040. Partners can see a training copy from the ",r4h("a",{href:jt("partners"),className:"text-white"},"Partner centre"),"."))}

/* ---------- small status pill for staff ---------- */
function R4NetPill(){const N=r4useNet();if(!r4live()||N.status==="public"||N.status==="off"||!N.session)return null;
  const c=N.status==="live"&&N.rt==="SUBSCRIBED"?R4C.lemon:N.status==="error"?R4C.red:R4C.orange;
  const cn=(N.centres.find(x=>x.id===N.centre)||{}).name||N.centre;
  const label=N.status==="live"?(N.rt==="SUBSCRIBED"?"Live · "+cn:"Reconnecting…"):N.status==="pending"?"Waiting for approval":N.status==="error"?"Connection problem":"Connecting…";
  return r4h("a",{href:jt("staff"),className:"r4-netpill",style:{borderColor:c+"88",color:c},title:N.error||""},r4h("i",{style:{background:c}}),label)}

/* ---------- Staff sign-in and team approvals · #/staff ---------- */
function R4Staff(){
  const N=r4useNet(),c=r4cfg();
  const[f,setF]=w.useState({email:"",password:"",name:"",role:"dispatcher",centre:c.centre,url:c.url,key:c.key}),[mode,setMode]=w.useState("in"),[msg,setMsg]=w.useState(null),[busy,setBusy]=w.useState(!1),[team,setTeam]=w.useState({staff:[],reqs:[]}),[pick,setPick]=w.useState({});
  const sf=k=>ev=>setF({...f,[k]:ev.target.value});
  const run=async fn=>{setBusy(!0);setMsg(null);try{await fn()}catch(x){setMsg({ok:!1,t:x&&x.message||String(x)})}setBusy(!1)};
  const loadTeam=async()=>{if(!N.sb||!N.staff||N.staff.role!=="admin")return;const[a,b]=await Promise.all([N.sb.from("staff").select("*").order("created_at"),N.sb.from("staff_requests").select("*").order("created_at")]);setTeam({staff:a.data||[],reqs:b.data||[]})};
  w.useEffect(()=>{loadTeam()},[N.status,N.staff&&N.staff.role]);
  const card=(...ch)=>r4h("div",{className:"r4-sheet",style:{borderColor:"#2A2A2A",maxWidth:"none"}},...ch);
  const head=r4h("div",{className:"mb-8"},r4h("p",{className:"r4-k",style:{color:R4C.red}},"Rescue4040 staff"),r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-3"},"Staff sign-in"),
    r4h("p",{className:"text-[#B8B8B8] m-0"},"Dispatchers, responders, hospital teams and relief officers sign in here to reach the live dispatch board for their centre."));
  const note=msg?r4h("p",{className:"text-sm mt-3 mb-0",style:{color:msg.ok?R4C.lemon:R4C.orange},role:"status"},msg.t):null;
  const wrap=(...ch)=>r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 py-14"},head,...ch,r4live()&&c.local?r4h("button",{type:"button",className:"r4-mini",style:{marginTop:16},onClick:()=>{try{localStorage.removeItem(R4_CFG_KEY)}catch{}location.reload()}},"Disconnect this browser (back to training mode)"):null);

  if(!r4live())return wrap(card(
    r4h("p",{className:"r4-k",style:{color:R4C.orange}},"Training mode"),r4h("p",{className:"text-sm text-[#D8D8D8]",style:{marginTop:0}},"Admin tools: ",r4h("a",{href:jt("prices"),className:"text-white"},"Price editor")," · ",r4h("a",{href:jt("wall"),className:"text-white"},"Video wall")," · ",r4h("a",{href:jt("inbox"),className:"text-white"},"Team inbox")," · ",r4h("a",{href:jt("countries"),className:"text-white"},"Country launch kit")),r4h("h2",{className:"text-2xl mb-2"},"Connect this site to its database"),
    r4h("p",{className:"text-sm text-[#D8D8D8] mb-4"},"Right now everything runs in this browser for training and partner walk-throughs. To go live, paste the Project URL and the public (anon) key from Supabase → Project Settings → API. The setup guide in the repository explains each step."),
    r4h("div",{className:"r4-form"},r4h("label",{className:"r4-label r4-wide"},"Project URL",r4h("input",{className:"r4-input",placeholder:"https://xxxx.supabase.co",value:f.url,onChange:sf("url")})),
      r4h("label",{className:"r4-label r4-wide"},"Public (anon) key",r4h("input",{className:"r4-input",value:f.key,onChange:sf("key")})),
      r4h("label",{className:"r4-label"},"Centre",r4h("input",{className:"r4-input",value:f.centre,onChange:sf("centre")})),
      r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},"Saved in this browser only."),r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red},onClick:()=>{if(!/^https:\/\/.+/.test(f.url)||f.key.length<20){setMsg({ok:!1,t:"Check the URL and key."});return}try{localStorage.setItem(R4_CFG_KEY,JSON.stringify({url:f.url,key:f.key,centre:f.centre||"ng-lagos"}))}catch{}location.reload()}},"Connect"))),note));

  if(N.status==="connecting")return wrap(card(r4h("p",{className:"r4-muted"},"Connecting…")));
  if(!N.session){
    const signin=()=>run(async()=>{const{error}=await N.sb.auth.signInWithPassword({email:f.email.trim(),password:f.password});if(error)throw error});
    const signup=()=>run(async()=>{const{data,error}=await N.sb.auth.signUp({email:f.email.trim(),password:f.password,options:{data:{full_name:f.name}}});if(error)throw error;
      if(data.session){await N.sb.from("staff_requests").insert({user_id:data.user.id,email:f.email.trim(),full_name:f.name,wanted_role:f.role,centre:f.centre});await r4loadStaff()}else setMsg({ok:!0,t:"Check your email to confirm your account, then sign in here to send your access request."})});
    return wrap(card(
      r4h("div",{className:"r4-langs",style:{marginBottom:16}},r4h("button",{type:"button",className:"r4-tab"+(mode==="in"?" r4-tab-on":""),onClick:()=>setMode("in")},"Sign in"),r4h("button",{type:"button",className:"r4-tab"+(mode==="up"?" r4-tab-on":""),onClick:()=>setMode("up")},"Request staff access")),
      r4h("form",{className:"r4-form",onSubmit:ev=>{ev.preventDefault();mode==="in"?signin():signup()}},
        mode==="up"?r4h("label",{className:"r4-label r4-wide"},"Full name",r4h("input",{className:"r4-input",required:!0,value:f.name,onChange:sf("name")})):null,
        r4h("label",{className:"r4-label"},"Email",r4h("input",{className:"r4-input",type:"email",required:!0,autoComplete:"username",value:f.email,onChange:sf("email")})),
        r4h("label",{className:"r4-label"},"Password",r4h("input",{className:"r4-input",type:"password",required:!0,minLength:8,autoComplete:mode==="in"?"current-password":"new-password",value:f.password,onChange:sf("password")})),
        mode==="up"?r4h("label",{className:"r4-label"},"Role",r4h("select",{className:"r4-input",value:f.role,onChange:sf("role")},[["dispatcher","Dispatcher"],["responder","Responder"],["hospital","Hospital team"],["relief","Relief officer"]].map(([v,l])=>r4h("option",{key:v,value:v},l)))):null,
        mode==="up"?r4h("label",{className:"r4-label"},"Centre",r4h("select",{className:"r4-input",value:f.centre,onChange:sf("centre")},(N.centres.length?N.centres:[{id:"ng-lagos",name:"Lagos Dispatch Centre"}]).map(x=>r4h("option",{key:x.id,value:x.id},x.name)))):null,
        r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},mode==="in"?"Approved staff only.":"An administrator approves every request."),r4h("button",{type:"submit",disabled:busy,className:"r4-btn",style:{background:R4C.red}},busy?"Please wait…":mode==="in"?"Sign in":"Send request"))),note));
  }
  const out=r4h("button",{type:"button",className:"r4-mini",onClick:()=>run(async()=>{await r4stopOps(!0);await N.sb.auth.signOut()})},"Sign out");
  if(!N.staff){
    const ask=()=>run(async()=>{const{error}=await N.sb.from("staff_requests").insert({user_id:N.session.user.id,email:N.session.user.email,full_name:f.name||(N.session.user.user_metadata||{}).full_name||"",wanted_role:f.role,centre:f.centre});if(error)throw error;await r4loadStaff()});
    const first=()=>run(async()=>{const{data,error}=await N.sb.rpc("claim_first_admin",{p_name:f.name||(N.session.user.user_metadata||{}).full_name||(N.request||{}).full_name||null});if(error)throw error;if(data){await r4loadStaff();setMsg({ok:!0,t:"You are now the administrator. Approve your team below."})}else setMsg({ok:!1,t:"An administrator already exists. Ask them to approve you."})});
    return wrap(card(r4h("div",{className:"flex flex-wrap items-center justify-between gap-3 mb-3"},r4h("p",{className:"m-0 text-[#D8D8D8]"},"Signed in as ",r4h("b",{className:"text-white"},N.session.user.email)),out),
      N.request?r4h("div",null,r4h("p",{className:"text-[#D8D8D8]"},"Your request to join as ",r4h("b",{className:"text-white"},N.request.wanted_role)," is waiting for an administrator. You will get access as soon as it is approved."),r4h("p",{className:"r4-muted",style:{fontSize:13}},"Setting up Rescue4040 for the first time? The first person can make themselves the administrator."),r4h("button",{type:"button",className:"r4-mini",style:{marginTop:8},onClick:first},"Set up as first administrator"))
        :r4h("div",{className:"r4-form"},r4h("label",{className:"r4-label r4-wide"},"Full name",r4h("input",{className:"r4-input",value:f.name,onChange:sf("name")})),
          r4h("label",{className:"r4-label"},"Role",r4h("select",{className:"r4-input",value:f.role,onChange:sf("role")},[["dispatcher","Dispatcher"],["responder","Responder"],["hospital","Hospital team"],["relief","Relief officer"]].map(([v,l])=>r4h("option",{key:v,value:v},l)))),
          r4h("label",{className:"r4-label"},"Centre",r4h("select",{className:"r4-input",value:f.centre,onChange:sf("centre")},(N.centres.length?N.centres:[{id:"ng-lagos",name:"Lagos Dispatch Centre"}]).map(x=>r4h("option",{key:x.id,value:x.id},x.name)))),
          r4h("div",{className:"r4-wide flex flex-wrap gap-2"},r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red},onClick:ask},"Request access"),r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:first},"Set up as first administrator"))),note));
  }
  const cn=(N.centres.find(x=>x.id===N.centre)||{}).name||N.centre;
  const approve=(u)=>run(async()=>{const p=pick[u.user_id]||{role:u.wanted_role||"dispatcher",centre:u.centre||N.centre};const{error}=await N.sb.rpc("approve_staff",{p_user:u.user_id,p_role:p.role,p_centre:p.centre});if(error)throw error;await loadTeam();setMsg({ok:!0,t:"Approved "+(u.full_name||u.email)+"."})});
  const setPk=(id,k,v,u)=>setPick({...pick,[id]:{role:u.wanted_role||"dispatcher",centre:u.centre||N.centre,...(pick[id]||{}),[k]:v}});
  return wrap(card(
      r4h("div",{className:"flex flex-wrap items-center justify-between gap-3"},r4h("div",null,r4h("p",{className:"r4-k",style:{marginBottom:4}},"Signed in"),r4h("h2",{className:"text-2xl m-0"},N.staff.full_name||N.session.user.email),
        r4h("p",{className:"r4-muted"},N.staff.role+" · "+cn)),out),
      r4h("div",{className:"flex flex-wrap gap-2 mt-4"},r4h("span",{className:"r4-live",style:N.status==="live"&&N.rt==="SUBSCRIBED"?{}:{color:R4C.orange,borderColor:R4C.orange+"55"}},r4h("i",{style:N.status==="live"&&N.rt==="SUBSCRIBED"?{}:{background:R4C.orange}}),N.status==="live"?(N.rt==="SUBSCRIBED"?"Live board connected":"Reconnecting…"):N.status),
        [...R4_OPS_ROUTES,"inbox","countries",...(N.staff.role==="admin"?["prices"]:[])].map(r=>r4h("a",{key:r,href:jt(r),className:"r4-mini"},{dispatch:"Dispatch Centre",responder:"Responder app","hospital-portal":"Hospital portal","relief-cases":"Relief case desk",inbox:"Team inbox",countries:"Country launch kit",prices:"Price editor",wall:"Video wall"}[r]))),
      N.error?r4h("p",{className:"text-sm mt-3 mb-0",style:{color:R4C.orange}},N.error):null,note),
    N.staff.role==="admin"?r4h("div",{className:"r4-sheet",style:{borderColor:"#2A2A2A",maxWidth:"none",marginTop:16}},
      r4h("p",{className:"r4-k"},"Waiting for approval · "+team.reqs.length),
      team.reqs.length?r4h("div",{className:"grid gap-3"},team.reqs.map(u=>{const p=pick[u.user_id]||{role:u.wanted_role||"dispatcher",centre:u.centre||N.centre};return r4h("div",{key:u.user_id,className:"r4-pack",style:{gridTemplateColumns:"1fr"}},
          r4h("b",null,u.full_name||u.email),r4h("small",null,u.email+" · asked for "+(u.wanted_role||"—")),
          r4h("div",{className:"flex flex-wrap gap-2"},r4h("select",{className:"r4-input",style:{maxWidth:180},value:p.role,onChange:ev=>setPk(u.user_id,"role",ev.target.value,u)},["dispatcher","responder","hospital","relief","admin"].map(x=>r4h("option",{key:x},x))),
            r4h("select",{className:"r4-input",style:{maxWidth:240},value:p.centre,onChange:ev=>setPk(u.user_id,"centre",ev.target.value,u)},N.centres.map(x=>r4h("option",{key:x.id,value:x.id},x.name))),
            r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon,height:46},onClick:()=>approve(u)},"Approve")))})):r4h("p",{className:"r4-muted"},"No one is waiting."),
      r4h("p",{className:"r4-k",style:{marginTop:20}},"Team · "+team.staff.length),
      r4h("ul",{className:"r4-feat",style:{margin:0}},team.staff.map(s=>r4h("li",{key:s.user_id},r4h("span",{style:{color:s.active?R4C.lemon:R4C.grey}},"●"),r4h("span",null,r4h("b",{className:"text-white"},s.full_name||s.email)," · "+s.role+" · "+((N.centres.find(x=>x.id===s.centre)||{}).name||s.centre)))))):null);
}
