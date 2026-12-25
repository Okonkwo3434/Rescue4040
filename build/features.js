/* =====================================================================
   Rescue4040 · December 2026 features
   1. Caller Live link  (#/live?id=…  +  Dispatch Centre tab "Caller Live")
   2. Call Assistant    (Dispatch Centre tab "Call Assistant")
   3. 4040 inside your app / Partner API  (#/developers)

   This file is inserted into the app's main module by build/build.py, so
   it can use the app's own helpers:
     e   – React JSX runtime (e.jsx / e.jsxs)      w  – React
     Ls  – the operations store  {state, now, act}
     Zn  – page hero      jd – eyebrow label      mt – brand colours
     jt  – route → href   du – emergency classifier
     uu  – active incidents      ya – new id      As / yo – type & priority labels
   Keep every name here prefixed r4 / R4 so it never collides with the bundle.
   ===================================================================== */

const r4h=(t,p,...c)=>{c=c.flat(9).filter(x=>x!==null&&x!==void 0&&x!==!1&&x!=="");p=p||{};return c.length===0?e.jsx(t,p):c.length===1?e.jsx(t,{...p,children:c[0]}):e.jsxs(t,{...p,children:c})};
const R4C={red:"#F05D5E",orange:"#FF715B",lemon:"#BCED09",yellow:"#FFF44F",white:"#FFFFFF",grey:"#8A8A8A"};
const r4hashParam=k=>{const q=(window.location.hash.split("?")[1]||"");for(const part of q.split("&")){const[a,b]=part.split("=");if(a===k)return decodeURIComponent(b||"")}return""};
const r4time=t=>t?new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"";
const r4base=()=>window.location.href.split("#")[0];

/* ---------- Plus Codes (Open Location Code), so a spot can be read aloud ---------- */
function r4plus(lat,lng){const A="23456789CFGHJMPQRVWX";let a=Math.floor((Math.min(Math.max(lat,-90),89.9999999)+90)*8000),b=Math.floor((((lng+180)%360+360)%360)*8000);const la=[],lo=[];for(let i=0;i<5;i++){la.unshift(A[a%20]);lo.unshift(A[b%20]);a=Math.floor(a/20);b=Math.floor(b/20)}let c="";for(let i=0;i<5;i++){c+=la[i]+lo[i];if(i===3)c+="+"}return{full:c,short:c.slice(4)}}
const r4maps=(lat,lng)=>`https://www.google.com/maps?q=${lat},${lng}`;

/* ---------- Shared live channel (caller page ⇄ dispatch desk) ---------- */
const R4_ICE={iceServers:[{urls:"stun:stun.l.google.com:19302"}]};
function r4chan(){try{return new BroadcastChannel("r4-live")}catch{return null}}

/* =====================================================================
   1a. CALLER LIVE PAGE  ·  #/live?id=R-XXXX
   Opened from the link the dispatcher texts to the caller. No app needed.
   ===================================================================== */
function R4LivePage(){
  const{state:S,act}=Ls();
  const iid=r4hashParam("id"),tok=r4hashParam("t");
  const inc=S.incidents.find(x=>x.id===iid);
  const[loc,setLoc]=w.useState(null),[lmsg,setLmsg]=w.useState(""),[vid,setVid]=w.useState("off"),[facing,setFacing]=w.useState("environment");
  const vref=w.useRef(null),L=w.useRef({});
  const post=m=>{const bc=L.current.bc;bc&&bc.postMessage({...m,id:iid})};
  const offer=async()=>{const c=L.current;if(!c.stream||typeof RTCPeerConnection>"u")return;try{c.pc&&c.pc.close()}catch{}const pc=new RTCPeerConnection(r4ice());c.pc=pc;c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));pc.onicecandidate=ev=>{ev.candidate&&post({t:"ice",from:"caller",c:ev.candidate.toJSON()})};const o=await pc.createOffer();await pc.setLocalDescription(o);post({t:"offer",sdp:{type:o.type,sdp:o.sdp}})};
  w.useEffect(()=>{const bc=r4liveChan(tok||iid);L.current.bc=bc;if(bc)bc.onmessage=ev=>{const m=ev.data||{};if(m.id!==iid)return;const c=L.current;if(m.t==="want"&&c.stream)offer().catch(()=>{});if(m.t==="answer"&&c.pc&&c.pc.signalingState==="have-local-offer")c.pc.setRemoteDescription(m.sdp).catch(()=>{});if(m.t==="ice"&&m.from==="desk"&&c.pc&&m.c)c.pc.addIceCandidate(m.c).catch(()=>{})};
    return()=>{const c=L.current;clearInterval(c.timer);try{c.stream&&c.stream.getTracks().forEach(t=>t.stop())}catch{}try{c.pc&&c.pc.close()}catch{}try{bc&&(bc.postMessage({t:"stop",id:iid}),bc.close())}catch{}}},[iid,tok]);
  const sendFrame=()=>{const v=vref.current;if(!v||!v.videoWidth)return;const cv=L.current.cv||(L.current.cv=document.createElement("canvas"));const W=360,H=Math.round(v.videoHeight*W/v.videoWidth);cv.width=W;cv.height=H;cv.getContext("2d").drawImage(v,0,0,W,H);post({t:"frame",jpg:cv.toDataURL("image/jpeg",.62),at:Date.now()})};
  const findMe=()=>{if(!("geolocation"in navigator)){setLmsg("This phone cannot share its location. Tell the dispatcher the street and a landmark.");return}setLmsg("Finding your exact spot…");
    navigator.geolocation.getCurrentPosition(p=>{const lat=+p.coords.latitude.toFixed(6),lng=+p.coords.longitude.toFixed(6),acc=Math.max(1,Math.round(p.coords.accuracy||0)),pc=r4plus(lat,lng);setLoc({lat,lng,acc,pc});setLmsg("");
      r4live()&&tok?r4callerSend(tok,"location",{lat,lng,acc}):act({type:"R4_LOCATE",id:iid,lat,lng,acc,plus:pc.full,address:`${pc.short} · exact spot from caller's phone (±${acc} m)`})},
      err=>setLmsg(err&&err.code===1?"Location permission was refused. Tap the lock icon in your browser, allow location, then try again. Or tell the dispatcher the street and a landmark.":"We could not get a fix. Step into the open if it is safe, then try again."),{enableHighAccuracy:!0,timeout:15e3,maximumAge:0})};
  const startVideo=async fm=>{const md=navigator.mediaDevices;if(!md||!md.getUserMedia){setVid("unsupported");return}setVid("starting");
    try{const old=L.current.stream;old&&old.getTracks().forEach(t=>t.stop());const st=await md.getUserMedia({video:{facingMode:fm||facing,width:{ideal:1280}},audio:!1});L.current.stream=st;const v=vref.current;v.srcObject=st;v.muted=!0;await v.play().catch(()=>{});setVid("on");
      if(!old)r4live()&&tok?r4callerSend(tok,"video",{on:!0}):act({type:"R4_VIDEO",id:iid,on:!0});clearInterval(L.current.timer);L.current.timer=setInterval(sendFrame,1e3);offer().catch(()=>{})}catch(err){setVid("denied")}};
  const stopVideo=()=>{const c=L.current;clearInterval(c.timer);try{c.stream&&c.stream.getTracks().forEach(t=>t.stop())}catch{}try{c.pc&&c.pc.close()}catch{}c.stream=null;c.pc=null;post({t:"stop"});setVid("off");r4live()&&tok?r4callerSend(tok,"video",{on:!1}):act({type:"R4_VIDEO",id:iid,on:!1})};
  const flip=()=>{const f=facing==="environment"?"user":"environment";setFacing(f);startVideo(f)};

  if(!iid&&!tok)return r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 py-16"},
    r4h("p",{className:"r4-k",style:{color:R4C.red}},"Rescue4040 Live"),
    r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-4"},"This page opens from your dispatcher’s text."),
    r4h("p",{className:"text-[#B8B8B8] mb-6"},"When you call or text 4040, the dispatcher can text you a secure link. Tapping it brings you here, where one tap shares your exact spot and, if you choose, lets the dispatcher see the scene through your camera. Nothing to download."),
    r4h("a",{href:jt("help"),className:"r4-btn",style:{background:R4C.red}},"I need help now"));

  const fixed=!!loc;
  return r4h("div",{className:"r4-livepage"},
    r4h("section",{className:"mx-auto max-w-3xl px-4 sm:px-6 pt-10 pb-16"},
      r4h("div",{className:"flex flex-wrap items-center justify-between gap-3 mb-4"},
        r4h("span",{className:"r4-live",style:{color:R4C.red,borderColor:R4C.red+"55"}},r4h("i",{style:{background:R4C.red}}),"Rescue4040 Live"),
        r4h("span",{className:"r4-ref text-sm"},"Ref "+iid)),
      r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-3"},"Help is coming. ",r4h("span",{style:{color:R4C.red}},"Stay on the call.")),
      r4h("p",{className:"text-[#B8B8B8] mb-8"},"Your dispatcher sent you this link. Two taps help us reach you faster. You do not need to hang up."),
      /* step 1 location */
      r4h("div",{className:"r4-livestep",style:{borderColor:fixed?R4C.lemon:R4C.red}},
        r4h("div",{className:"r4-livestep-n",style:{background:fixed?R4C.lemon:R4C.red}},fixed?"✓":"1"),
        r4h("div",{style:{minWidth:0,flex:1}},
          r4h("h2",{className:"text-2xl mb-1"},fixed?"Your exact spot is with dispatch":"Share your exact spot"),
          fixed?r4h("div",{className:"grid gap-2 mt-3"},
              r4h("div",{className:"r4-plusbig"},loc.pc.short),
              r4h("p",{className:"r4-muted"},"If asked, read this code to the dispatcher. Full code ",r4h("span",{className:"r4-ref"},loc.pc.full)," · accurate to about ",loc.acc," m"),
              r4h("div",{className:"flex flex-wrap gap-2 mt-1"},r4h("button",{type:"button",className:"r4-mini",onClick:findMe},"Update my spot"),r4h("a",{className:"r4-mini",href:r4maps(loc.lat,loc.lng),target:"_blank",rel:"noopener"},"Open in Maps")))
            :r4h("div",{className:"mt-2"},r4h("p",{className:"text-[#B8B8B8] text-sm mb-4"},"Your phone’s GPS pins the spot to within a few metres, much closer than the network can. Only Rescue4040 dispatch sees it."),
              r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red},onClick:findMe},"Share my exact location"),
              lmsg?r4h("p",{className:"text-[#D8D8D8] text-sm mt-3 mb-0",role:"status"},lmsg):null))),
      /* step 2 video */
      r4h("div",{className:"r4-livestep",style:{borderColor:vid==="on"?R4C.lemon:"#2A2A2A"}},
        r4h("div",{className:"r4-livestep-n",style:{background:vid==="on"?R4C.lemon:"#2A2A2A",color:vid==="on"?"#000":"#fff"}},"2"),
        r4h("div",{style:{minWidth:0,flex:1}},
          r4h("h2",{className:"text-2xl mb-1"},vid==="on"?"The dispatcher can see the scene":"Show the dispatcher the scene"),
          r4h("p",{className:"text-[#B8B8B8] text-sm mb-4"},"Only if it is safe. Point your camera at the person or the scene, so responders know what they are coming to. No sound is sent: keep talking on the call."),
          r4h("div",{className:"r4-livecam",style:{display:vid==="on"||vid==="starting"?"block":"none"}},r4h("video",{ref:vref,playsInline:!0,muted:!0,autoPlay:!0}),vid==="on"?r4h("span",{className:"r4-livebadge"},"● LIVE TO DISPATCH"):null),
          vid==="on"?r4h("div",{className:"flex flex-wrap gap-2 mt-3"},r4h("button",{type:"button",className:"r4-mini",onClick:flip},"Switch camera"),r4h("button",{type:"button",className:"r4-mini",onClick:stopVideo},"Stop video"))
            :r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon},onClick:()=>startVideo()},vid==="starting"?"Starting camera…":"Start live video"),
          vid==="denied"?r4h("p",{className:"text-[#D8D8D8] text-sm mt-3 mb-0"},"Camera permission was refused. That is fine: just keep describing what you see."):null,
          vid==="unsupported"?r4h("p",{className:"text-[#D8D8D8] text-sm mt-3 mb-0"},"This browser cannot share video. Keep describing what you see."):null)),
      inc?r4h("p",{className:"r4-muted",style:{marginTop:18}},"Dispatch has your emergency: ",As[inc.type]||"Emergency"," · ",r4h("a",{href:`#/track?id=${iid}`,className:"text-white"},"see who is coming")):null,
      r4h("p",{className:"r4-muted",style:{marginTop:10,fontSize:12}},"Your location and video go only to Rescue4040 dispatch for this emergency, and stop when you close this page. Protected under the data protection law of your country.")));
}

/* =====================================================================
   1b. DISPATCH DESK · "Caller Live" tab inside the Dispatch Centre
   ===================================================================== */
function R4LiveDesk(){
  const{state:S,act,now}=Ls();
  const list=uu(S);
  const[sel,setSel]=w.useState(null),[frame,setFrame]=w.useState(null),[rtc,setRtc]=w.useState(!1),[copied,setCopied]=w.useState(!1);
  const inc=list.find(x=>x.id===sel)||list[0];
  const vref=w.useRef(null),L=w.useRef({});
  const iid=inc?inc.id:"",itok=inc&&inc.r4live&&inc.r4live.token||"";
  w.useEffect(()=>{if(!iid||!r4live()||itok||!r4isStaff())return;const t=r4token();R4NET.sb.from("caller_links").insert({token:t,centre:R4NET.centre,incident_id:iid}).then(({error})=>{error?R4NET.error="Could not create the caller link: "+error.message:act({type:"R4_TOKEN",id:iid,token:t})})},[iid,itok]);
  w.useEffect(()=>{setFrame(null);setRtc(!1);if(!iid||r4live()&&!itok)return;const bc=r4liveChan(itok||iid);if(!bc)return;const c=L.current;const post=m=>bc.postMessage({...m,id:iid});
    bc.onmessage=async ev=>{const m=ev.data||{};if(m.id!==iid)return;
      if(m.t==="frame")setFrame({jpg:m.jpg,at:m.at});
      if(m.t==="stop"){setFrame(null);setRtc(!1);try{c.pc&&c.pc.close()}catch{}c.pc=null}
      if(m.t==="offer"&&typeof RTCPeerConnection<"u"){try{c.pc&&c.pc.close()}catch{}const pc=new RTCPeerConnection(r4ice());c.pc=pc;
        pc.ontrack=e2=>{const v=vref.current;if(v){v.srcObject=e2.streams[0];v.muted=!0;v.play().catch(()=>{})}};
        pc.onconnectionstatechange=()=>setRtc(pc.connectionState==="connected");
        pc.onicecandidate=e2=>{e2.candidate&&post({t:"ice",from:"desk",c:e2.candidate.toJSON()})};
        try{await pc.setRemoteDescription(m.sdp);const a=await pc.createAnswer();await pc.setLocalDescription(a);post({t:"answer",sdp:{type:a.type,sdp:a.sdp}})}catch{}}
      if(m.t==="ice"&&m.from==="caller"&&c.pc&&m.c)c.pc.addIceCandidate(m.c).catch(()=>{})};
    post({t:"want"});
    return()=>{try{c.pc&&c.pc.close()}catch{}c.pc=null;bc.close()}},[iid,itok]);

  const training=()=>{const id=ya("R");act({type:"CREATE_INCIDENT",id,source:"4040-voice",phone:"+234 803 555 0142",address:"Admiralty Way, Lekki",description:"Man collapsed in the office, not breathing",training:!0});setSel(id)};
  if(!inc)return r4h("div",{className:"r4-desk"},
    r4h("p",{className:"r4-k",style:{color:R4C.red}},"Caller Live"),
    r4h("h3",{className:"text-2xl text-white mb-2"},"No active emergencies"),
    r4h("p",{className:"r4-muted",style:{marginBottom:16}},"When a 4040 call comes in, text the caller a link. One tap pins their exact spot on this board and can open their camera, so you see the scene even where the drone cannot, such as inside a building."),
    r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red},onClick:training},"Start a training call"));

  const lv=inc.r4live||{},url=r4base()+"#/live?id="+inc.id+(lv.token?"&t="+lv.token:""),exact=!inc.location.approximate,pc=r4plus(inc.location.lat,inc.location.lng);
  const sms=`sms:${(inc.caller.phone||"").replace(/\s/g,"")}?&body=${encodeURIComponent("Rescue4040: help is on the way. Tap to show us exactly where you are: "+url)}`;
  const sent=()=>{lv.sentAt||act({type:"R4_LINK",id:inc.id,token:lv.token})};
  const videoOn=!!(rtc||frame&&now-frame.at<5e3);
  return r4h("div",{className:"r4-desk r4-desk-grid"},
    r4h("div",{className:"r4-desk-list"},
      r4h("p",{className:"r4-k"},"Active emergencies"),
      list.map(x=>{const xl=x.r4live||{};return r4h("button",{key:x.id,type:"button",className:"r4-desk-item"+(x.id===inc.id?" on":""),onClick:()=>setSel(x.id)},
        r4h("span",{className:"r4-desk-dot",style:{background:x.location.approximate?R4C.orange:R4C.lemon}}),
        r4h("span",{style:{minWidth:0}},r4h("b",null,x.id),r4h("small",null,(As[x.type]||"Emergency")+" · "+x.location.address),
          r4h("small",{style:{color:x.location.approximate?R4C.orange:R4C.lemon}},x.location.approximate?(xl.sentAt?"Link sent · waiting for caller":"Network estimate only"):"Exact spot fixed"+(xl.video?" · video":""))))}),
      r4h("button",{type:"button",className:"r4-mini",style:{marginTop:10},onClick:training},"+ Training call")),
    r4h("div",{style:{minWidth:0}},
      r4h("div",{className:"flex flex-wrap items-start justify-between gap-3"},
        r4h("div",null,r4h("p",{className:"r4-k",style:{color:R4C.red,marginBottom:4}},"Caller Live · "+inc.id),
          r4h("h3",{className:"text-2xl text-white m-0"},As[inc.type]||"Emergency"),
          r4h("p",{className:"r4-muted"},(yo[inc.priority]||"")+" · caller "+inc.caller.phone+" · "+inc.description)),
        r4h("span",{className:"r4-live",style:videoOn?{}:{color:"#8A8A8A",borderColor:"#2A2A2A"}},r4h("i",{style:videoOn?{}:{background:"#8A8A8A",animation:"none"}}),videoOn?"Video live":"No video yet")),
      r4h("div",{className:"r4-desk-cols"},
        r4isSilent(inc)?r4h("div",{className:"r4-desk-card",style:{borderColor:R4C.red,background:"#1A0B0B"}},
          r4h("p",{className:"r4-k",style:{color:R4C.red}},"Silent alert"),
          r4h("p",{className:"text-sm text-white m-0",style:{fontWeight:700}},"Do not call or text this caller."),
          r4h("p",{className:"text-sm text-[#D8D8D8]",style:{margin:"8px 0 0"}},"They reported silently because a call could put them in danger. The caller link is switched off. Send responders quietly and tell police partners it is a silent alert.")):
        r4h("div",{className:"r4-desk-card"},
          r4h("p",{className:"r4-k"},"1 · Send the link"),
          r4h("p",{className:"text-sm text-[#D8D8D8] mb-3"},"Text the caller while you stay on the line. It opens in any phone browser. No app."),
          r4h("div",{className:"flex flex-wrap gap-2"},
            r4h("a",{href:sms,className:"r4-btn",style:{background:R4C.red,height:42},onClick:sent},lv.sentAt?"Text link again":"Text link to caller"),
            r4h("button",{type:"button",className:"r4-mini",style:{height:42},onClick:()=>{try{navigator.clipboard.writeText(url)}catch{}setCopied(!0);setTimeout(()=>setCopied(!1),2e3);sent()}},copied?"Copied ✓":"Copy link"),
            r4h("button",{type:"button",className:"r4-mini",style:{height:42},onClick:()=>{sent();window.open(url,"_blank")}},"Open caller view")),
          r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:10}},lv.sentAt?"Link sent "+r4time(lv.sentAt):"Not sent yet")),
        r4h("div",{className:"r4-desk-card",style:{borderColor:exact?R4C.lemon:R4C.orange}},
          r4h("p",{className:"r4-k"},"2 · Location"),
          exact?r4h("div",null,r4h("div",{className:"r4-plusbig",style:{fontSize:30}},pc.short),
              r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},(lv.acc?"±"+lv.acc+" m from caller’s phone":"Fixed")+" · "+inc.location.lat.toFixed(5)+", "+inc.location.lng.toFixed(5)),
              r4h("a",{className:"r4-mini",style:{marginTop:10},href:r4maps(inc.location.lat,inc.location.lng),target:"_blank",rel:"noopener"},"Open in Maps"))
            :r4h("div",null,r4h("p",{className:"text-lg text-white mb-1"},inc.location.address),r4h("p",{className:"text-sm m-0",style:{color:R4C.orange}},"Network estimate. Send the link to pin the exact spot.")))),
      r4h("div",{className:"r4-desk-video"},
        r4h("video",{ref:vref,playsInline:!0,muted:!0,autoPlay:!0,style:{display:rtc?"block":"none"}}),
        !rtc&&frame?r4h("img",{src:frame.jpg,alt:"Latest frame from the caller’s camera"}):null,
        !rtc&&!frame?r4h("div",{className:"r4-desk-empty"},r4h("b",null,"3 · Scene video"),r4h("span",null,"Appears here when the caller taps “Start live video”.")):null,
        videoOn?r4h("span",{className:"r4-livebadge"},"● LIVE · CALLER’S CAMERA"):null),
      r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:10}},"Everything the caller shares is written to the incident log with a time stamp.")));
}

/* =====================================================================
   2. CALL ASSISTANT · language packs for every African country
   The assistant picks out the emergency phrases in what the caller says,
   gives the English meaning, classifies the call and flags possible
   cardiac arrest. Languages come as "language packs". Rescue4040 ships
   starter packs, and any country team can upload its own from the
   Dispatch Centre (JSON or CSV), with no code change.
   Every pack is a starter set until a native-speaker dispatcher reviews it.
   ===================================================================== */
const R4_PACK_KEY="rescue4040-langpacks-v1";
/* English meanings the classifier understands. Uploaders map phrases to these. */
const R4_VOCAB=["not breathing","can't breathe","unresponsive","unconscious","fainted","collapsed","heavy bleeding","bleeding","injured","trapped","fire","explosion","road crash","accident","collision","vehicle","motorcycle","building collapse","flood","drowning","swept away","robbery","armed robbery","gun","shooting","gunshot","stabbed","kidnap","pregnant","labour","child","many people","chest pain","heart","seizure","stroke","poison","burn","help","please","urgent"];
const R4_BUILTIN=[
  {code:"en",name:"English",country:"All countries",speech:"en-NG",status:"reviewed",phrases:[],cpr:["Is the person breathing normally? If not, we are going to start CPR now.","Lay them flat on their back on a firm floor.","Put the heel of your hand in the centre of the chest, and your other hand on top.","Push down hard and fast, about two pushes every second. Count out loud with me.","Do not stop until our responder takes over. Help is on the way."]},
  {code:"pcm",name:"Pidgin",country:"Nigeria, Ghana, Cameroon",speech:"en-NG",status:"starter",markers:["dey","don","una","abeg","wey","pikin","wahala","belle","comot","im","oya","sef","wetin","dem"],
    phrases:[["e no dey breathe","not breathing"],["im no dey breathe","not breathing"],["no dey breathe","not breathing"],["no fit breathe","can't breathe"],["e don faint","fainted, unconscious"],["don faint","fainted, unconscious"],["e no dey talk","unresponsive"],["no dey answer","unresponsive"],["e fall down","collapsed"],["don fall","collapsed"],["fall down","collapsed"],["blood dey comot","heavy bleeding"],["blood plenty","heavy bleeding"],["dey bleed","bleeding"],["fire dey burn","fire"],["fire don catch","fire"],["house don collapse","building collapse"],["building don fall","building collapse"],["water don carry","flood, swept away"],["dem dey shoot","gunshot, shooting"],["armed robber","armed robbery"],["thief","robbery"],["accident","road crash"],["motor jam","road crash"],["don jam","collision"],["okada","okada"],["keke","keke"],["danfo","danfo"],["trailer","trailer"],["tanker","tanker"],["get belle","pregnant"],["belle","pregnant"],["pikin","child"],["plenty people","many people"],["many people","many people"],["chest dey pain","chest pain"],["e dey shake","seizure"],["dey jerk","seizure"],["abeg","please"],["quick quick","urgent"],["office","office"]],
    cpr:["The person dey breathe well? If e no dey breathe, we go start CPR now now.","Make am lie down flat for ground, face up.","Put the bottom of your hand for middle of im chest, put the other hand on top.","Press am hard and fast, like two times every second. Count with me.","No stop until our people reach. Help dey come."]},
  {code:"yo",name:"Yoruba",country:"Nigeria, Benin, Togo",speech:"yo-NG",status:"starter",
    phrases:[["ko mi mo","not breathing"],["ko le mi","can't breathe"],["ko mi","not breathing"],["ko dahun","unresponsive"],["o daku","fainted, unconscious"],["o subu","collapsed"],["subu","collapsed"],["eje po","heavy bleeding"],["eje","bleeding"],["ina n jo","fire"],["ina","fire"],["ijamba oko","road crash"],["ijamba","accident"],["oko","vehicle"],["ile wo","building collapse"],["agbara","flood"],["omiyale","flood"],["yinbon","gunshot, shooting"],["ibon","gun"],["ole","robbery"],["aboyun","pregnant"],["omo","child"],["okunrin","a man"],["obinrin","a woman"],["opolopo eniyan","many people"],["aya","chest"],["okan","heart"],["o n gbon","seizure"],["e jowo","please"],["e gba wa","help us"],["kiakia","urgent"],["ofiisi","office"]]},
  {code:"ha",name:"Hausa",country:"Nigeria, Niger, Ghana",speech:"ha-NG",status:"starter",
    phrases:[["baya numfashi","not breathing"],["ba ya numfashi","not breathing"],["ya suma","fainted, unconscious"],["ta suma","fainted, unconscious"],["ya fadi","collapsed"],["ta fadi","collapsed"],["jini da yawa","heavy bleeding"],["jini","bleeding"],["gobara","fire"],["wuta","fire"],["hatsari","road crash"],["mota","vehicle"],["babur","motorcycle"],["gida ya rushe","building collapse"],["gini ya rushe","building collapse"],["ambaliya","flood"],["'yan fashi","armed robbery"],["yan fashi","armed robbery"],["bindiga","gun"],["harbi","shooting"],["ji rauni","injured"],["mai ciki","pregnant"],["yaro","child"],["wani mutum","a man"],["mace","a woman"],["mutane da yawa","many people"],["kirji","chest"],["zuciya","heart"],["don allah","please"],["a taimaka","help"],["taimako","help"],["da sauri","urgent"]]},
  {code:"ig",name:"Igbo",country:"Nigeria",speech:"ig-NG",status:"starter",
    phrases:[["o naghi eku ume","not breathing"],["anaghi eku ume","not breathing"],["o dighi eku ume","not breathing"],["dara mba","fainted, unconscious"],["o dara n'ala","collapsed"],["obara na agba","heavy bleeding"],["obara","bleeding"],["oku","fire"],["ihe mberede","emergency, accident"],["ugbo ala","vehicle"],["ulo dara","building collapse"],["iju mmiri","flood"],["ndi ohi","robbery"],["egbe","gun"],["di ime","pregnant"],["nwata","child"],["nwoke","a man"],["nwanyi","a woman"],["otutu mmadu","many people"],["n'ime ya","inside"],["obi","chest"],["biko","please"],["nyere anyi aka","help us"],["ngwa ngwa","urgent"]]},
  {code:"sw",name:"Swahili",country:"Kenya, Tanzania, Uganda, DR Congo",speech:"sw-KE",status:"starter",
    phrases:[["hapumui","not breathing"],["hapumui tena","not breathing"],["hapumui vizuri","can't breathe"],["amezimia","fainted, unconscious"],["hajitambui","unconscious"],["ameanguka","collapsed"],["damu nyingi","heavy bleeding"],["anavuja damu","bleeding"],["damu","bleeding"],["moto","fire"],["ajali","road crash"],["gari","vehicle"],["pikipiki","motorcycle"],["boda boda","motorcycle"],["nyumba imeanguka","building collapse"],["jengo limeanguka","building collapse"],["mafuriko","flood"],["majambazi","armed robbery"],["bunduki","gun"],["risasi","shooting"],["amejeruhiwa","injured"],["mjamzito","pregnant"],["mtoto","child"],["watu wengi","many people"],["maumivu ya kifua","chest pain"],["moyo","heart"],["tafadhali","please"],["msaada","help"],["haraka","urgent"]]},
  {code:"fr",name:"French",country:"Côte d’Ivoire, Senegal, Cameroon, DR Congo and more",speech:"fr-FR",status:"starter",markers:["il","elle","est","le","la","les","un","une","des","pas","vite","s'il","au","du"],
    phrases:[["il ne respire pas","not breathing"],["elle ne respire pas","not breathing"],["ne respire plus","not breathing"],["ne respire pas","not breathing"],["respire mal","can't breathe"],["inconsciente","unconscious"],["inconscient","unconscious"],["ne repond pas","unresponsive"],["s'est evanoui","fainted"],["s'est evanouie","fainted"],["il est tombe","collapsed"],["elle est tombee","collapsed"],["saigne beaucoup","heavy bleeding"],["beaucoup de sang","heavy bleeding"],["saigne","bleeding"],["incendie","fire"],["feu","fire"],["accident","road crash"],["voiture","vehicle"],["moto","motorcycle"],["immeuble effondre","building collapse"],["batiment effondre","building collapse"],["s'est effondre","collapse"],["inondation","flood"],["braqueurs","armed robbery"],["voleurs","robbery"],["coups de feu","shooting"],["arme","gun"],["blesse","injured"],["blesses","injured"],["enceinte","pregnant"],["enfant","child"],["beaucoup de gens","many people"],["douleur a la poitrine","chest pain"],["au secours","help"],["s'il vous plait","please"],["vite","urgent"]],
    cpr:["Est-ce que la personne respire normalement ? Si non, nous commençons le massage cardiaque maintenant.","Allongez-la sur le dos, sur un sol dur.","Placez le talon de votre main au centre de la poitrine, l’autre main par-dessus.","Appuyez fort et vite, environ deux fois par seconde. Comptez à voix haute avec moi.","Ne vous arrêtez pas avant l’arrivée de nos secours. L’aide arrive."]}];
const R4SAMPLES={
  pcm:{addr:"Admiralty Way, Lekki",phone:"+234 803 555 0142",lines:["Abeg una come quick quick","One man fall down for office for Lekki","E no dey breathe, e no dey answer","Na Admiralty Way, near the bank"]},
  yo:{addr:"Allen Avenue, Ikeja",phone:"+234 806 555 0187",lines:["E jowo, e gba wa","Okunrin kan subu ni ofiisi","Ko mi mo, ko dahun","A wa ni Allen Avenue, Ikeja"]},
  ha:{addr:"Third Mainland Bridge",phone:"+234 809 555 0119",lines:["Don Allah a taimaka mana","Hatsari ya faru, mota da babur","Jini da yawa, mutane da yawa sun ji rauni","Muna kan Third Mainland Bridge"]},
  ig:{addr:"Ajegunle",phone:"+234 805 555 0163",lines:["Biko nyere anyi aka ngwa ngwa","Ulo dara na Ajegunle","Otutu mmadu no n'ime ya","Obara na agba"]},
  sw:{addr:"Admiralty Way, Lekki",phone:"+254 712 555 014",lines:["Tafadhali tusaidie haraka","Mtu ameanguka ofisini","Hapumui, hajitambui"]},
  fr:{addr:"Victoria Island",phone:"+225 07 55 50 14",lines:["Au secours, vite s'il vous plaît","Il y a eu un accident, une voiture et une moto","Il saigne beaucoup, il y a des blessés"]}};
function r4norm(s){return" "+String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[’`]/g,"'").replace(/-/g," ").replace(/[^\p{L}\p{N}' ]+/gu," ").replace(/\s+/g," ").trim()+" "}
function r4loadPacks(){let c=[];try{c=JSON.parse(localStorage.getItem(R4_PACK_KEY)||"[]")}catch{}return Array.isArray(c)?c:[]}
function r4savePacks(c){try{localStorage.setItem(R4_PACK_KEY,JSON.stringify(c))}catch{}}
function r4packs(custom){const m={};for(const p of[...R4_BUILTIN,...custom]){const q={...p,phrases:(p.phrases||[]).map(([a,b])=>[r4norm(a).trim(),String(b).trim()]).filter(x=>x[0]&&x[1]).sort((a,b)=>b[0].length-a[0].length)};m[q.code]=q}return m}
function r4translate(text,lang,P){const n=r4norm(text),hits={};let best=null;const cand=lang&&lang!=="auto"?[lang]:Object.keys(P);
  for(const k of cand){if(k==="en"||!P[k])continue;let t=n;const f=[];for(const[ph,en]of P[k].phrases){const q=" "+ph+" ";if(t.includes(q)){f.push(en);t=t.split(q).join(" | ")}}hits[k]=f;if(!best||f.length>hits[best].length)best=k}
  const mk=best&&P[best].markers;
  if(lang==="en"||!best||!hits[best].length||(lang==="auto"||!lang)&&mk&&mk.length&&!mk.some(x=>n.includes(" "+r4norm(x).trim()+" ")))return{lang:"en",en:String(text).trim(),found:[]};
  return{lang:best,en:hits[best].filter((x,i,a)=>a.indexOf(x)===i).join(" · "),found:hits[best]}}
/* Read an uploaded pack: JSON (a pack or a list of packs), or CSV "phrase,english" rows */
function r4parsePack(text,meta){const t=String(text).trim();if(!t)throw new Error("The file is empty.");
  if(t[0]==="{"||t[0]==="["){const j=JSON.parse(t);const arr=Array.isArray(j)?j:[j];return arr.map(p=>{const ph=Array.isArray(p.phrases)?p.phrases.map(x=>Array.isArray(x)?x:[x.phrase,x.english]):Object.entries(p.phrases||{});return{code:String(p.code||meta.code||"").trim().toLowerCase(),name:String(p.name||meta.name||"").trim(),country:String(p.country||meta.country||"").trim(),speech:String(p.speech||meta.speech||"").trim(),markers:Array.isArray(p.markers)?p.markers:void 0,phrases:ph,cpr:Array.isArray(p.cpr)?p.cpr:void 0}})}
  const rows=t.split(/\r?\n/).map(l=>l.split(/\t|,|=|;/).map(x=>x.trim().replace(/^"|"$/g,""))).filter(r=>r.length>=2&&r[0]&&r[1]&&!/^phrase$/i.test(r[0]));
  return[{code:meta.code,name:meta.name,country:meta.country,speech:meta.speech,phrases:rows.map(r=>[r[0],r[1]])}]}
const R4_TEMPLATE=JSON.stringify({code:"tw",name:"Twi",country:"Ghana",speech:"ak-GH",markers:[],phrases:[["phrase in your language","not breathing"],["another phrase","heavy bleeding"]],cpr:["Optional: the five CPR instructions in your language."]},null,2);

function R4LangPacks({custom,setCustom,P}){
  const[meta,setMeta]=w.useState({code:"",name:"",country:"",speech:""}),[paste,setPaste]=w.useState(""),[msg,setMsg]=w.useState(null),[test,setTest]=w.useState(""),[testLang,setTestLang]=w.useState("auto");
  const sm=k=>ev=>setMeta({...meta,[k]:ev.target.value});
  const install=text=>{try{const packs=r4parsePack(text,meta);const bad=packs.find(p=>!p.code||!p.name||!(p.phrases||[]).length);if(bad)throw new Error("Each pack needs a short code, a language name and at least one phrase.");
      if(packs.some(p=>R4_BUILTIN.some(b=>b.code===p.code)&&p.code==="en"))throw new Error("English is built in.");
      const next=[...custom.filter(c=>!packs.some(p=>p.code===c.code)),...packs.map(p=>({...p,status:"draft",addedAt:Date.now()}))];setCustom(next);r4savePacks(next);
      const unknown=[...new Set(packs.flatMap(p=>p.phrases.map(x=>String(x[1]).toLowerCase())).filter(en=>!R4_VOCAB.some(v=>en.includes(v))))];
      setMsg({ok:!0,t:`Installed ${packs.map(p=>p.name+" ("+p.phrases.length+" phrases)").join(", ")}. It is live now as a draft until a native speaker reviews it.`+(unknown.length?` ${unknown.length} meaning${unknown.length>1?"s are":" is"} outside the emergency word list and will show as text only: ${unknown.slice(0,6).join(", ")}${unknown.length>6?"…":""}.`:"")});setPaste("")}
    catch(x){setMsg({ok:!1,t:"Could not read that pack. "+(x&&x.message?x.message:"")})}};
  const onFile=ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>install(String(r.result));r.readAsText(f);ev.target.value=""};
  const dl=(name,text,type)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};
  const setStatus=(code,status)=>{const next=custom.map(c=>c.code===code?{...c,status}:c);setCustom(next);r4savePacks(next)};
  const remove=code=>{const next=custom.filter(c=>c.code!==code);setCustom(next);r4savePacks(next)};
  const all=Object.values(P).filter(p=>p.code!=="en");
  const tr=test.trim()?r4translate(test,testLang,P):null;
  return r4h("div",{className:"grid gap-4"},
    r4h("div",{className:"r4-desk-card"},
      r4h("p",{className:"r4-k"},"Installed languages · "+(all.length+1)),
      r4h("div",{className:"r4-packs"},
        r4h("div",{className:"r4-pack"},r4h("b",null,"English"),r4h("small",null,"All countries · built in"),r4h("span",{className:"r4-chip",style:{color:R4C.lemon,background:R4C.lemon+"22"}},"REVIEWED")),
        all.map(p=>{const own=custom.some(c=>c.code===p.code),st=p.status||"starter",col=st==="reviewed"?R4C.lemon:st==="draft"?R4C.orange:R4C.yellow;
          return r4h("div",{key:p.code,className:"r4-pack"},r4h("b",null,p.name,r4h("span",{className:"r4-ref",style:{fontSize:11,color:"#8A8A8A",marginLeft:6}},p.code)),r4h("small",null,(p.country||"")+" · "+p.phrases.length+" phrases"+(p.cpr?" · CPR script":"")),
            r4h("div",{className:"flex flex-wrap gap-2 items-center"},r4h("span",{className:"r4-chip",style:{color:col,background:col+"22"}},st==="reviewed"?"REVIEWED":st==="draft"?"DRAFT · UPLOADED":"STARTER SET"),
              own?r4h("button",{type:"button",className:"r4-mini",style:{height:28},onClick:()=>setStatus(p.code,st==="reviewed"?"draft":"reviewed")},st==="reviewed"?"Back to draft":"Mark reviewed"):null,
              own?r4h("button",{type:"button",className:"r4-mini",style:{height:28},onClick:()=>remove(p.code)},"Remove"):null,
              r4h("button",{type:"button",className:"r4-mini",style:{height:28},onClick:()=>dl(`rescue4040-${p.code}.json`,JSON.stringify({code:p.code,name:p.name,country:p.country,speech:p.speech,markers:p.markers,phrases:p.phrases,cpr:p.cpr},null,2),"application/json")},"Download")))}))),
    r4h("div",{className:"r4-desk-cols",style:{gridTemplateColumns:"minmax(0,7fr) minmax(0,5fr)"}},
      r4h("div",{className:"r4-desk-card"},
        r4h("p",{className:"r4-k",style:{color:R4C.lemon}},"Add your country’s language"),
        r4h("p",{className:"text-sm text-[#D8D8D8] mb-3"},"Upload a JSON pack, or a CSV with two columns: the phrase as callers say it, and its English meaning. Or paste phrases below, one per line, like ",r4h("span",{className:"r4-ref"},"hapumui = not breathing"),"."),
        r4h("div",{className:"r4-form"},
          r4h("label",{className:"r4-label"},"Language name",r4h("input",{className:"r4-input",placeholder:"e.g. Twi",value:meta.name,onChange:sm("name")})),
          r4h("label",{className:"r4-label"},"Short code",r4h("input",{className:"r4-input",placeholder:"e.g. tw",value:meta.code,onChange:sm("code")})),
          r4h("label",{className:"r4-label"},"Country or region",r4h("input",{className:"r4-input",placeholder:"e.g. Ghana",value:meta.country,onChange:sm("country")})),
          r4h("label",{className:"r4-label"},"Speech code (for live listening)",r4h("input",{className:"r4-input",placeholder:"e.g. ak-GH",value:meta.speech,onChange:sm("speech")})),
          r4h("label",{className:"r4-label r4-wide"},"Phrases",r4h("textarea",{className:"r4-input",rows:5,placeholder:"phrase = english meaning",value:paste,onChange:ev=>setPaste(ev.target.value)})),
          r4h("div",{className:"r4-wide flex flex-wrap gap-2"},
            r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.lemon,height:44},onClick:()=>install(paste)},"Install pasted phrases"),
            r4h("label",{className:"r4-mini",style:{height:44,cursor:"pointer"}},"Upload JSON or CSV",r4h("input",{type:"file",accept:".json,.csv,.txt,application/json,text/csv",onChange:onFile,style:{display:"none"}})),
            r4h("button",{type:"button",className:"r4-mini",style:{height:44},onClick:()=>dl("rescue4040-language-pack-template.json",R4_TEMPLATE,"application/json")},"Download template"))),
        msg?r4h("p",{className:"text-sm mt-3 mb-0",style:{color:msg.ok?R4C.lemon:R4C.orange},role:"status"},msg.t):null),
      r4h("div",{className:"grid gap-4",style:{alignContent:"start"}},
        r4h("div",{className:"r4-desk-card"},r4h("p",{className:"r4-k"},"Test a phrase"),
          r4h("div",{className:"grid gap-2"},r4h("select",{className:"r4-input",value:testLang,onChange:ev=>setTestLang(ev.target.value),"aria-label":"Language to test"},r4h("option",{value:"auto"},"Auto-detect"),all.map(p=>r4h("option",{key:p.code,value:p.code},p.name))),
            r4h("input",{className:"r4-input",placeholder:"Type what a caller might say",value:test,onChange:ev=>setTest(ev.target.value)}),
            tr?r4h("p",{className:"text-sm m-0 text-[#D8D8D8]"},r4h("b",{className:"text-white"},(P[tr.lang]||P.en).name),"  → ",tr.en):null)),
        r4h("div",{className:"r4-desk-card"},r4h("p",{className:"r4-k"},"English meanings the classifier knows"),r4h("p",{className:"text-xs text-[#B8B8B8] m-0",style:{lineHeight:1.7}},R4_VOCAB.join(" · ")),
          r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:10}},"Map each phrase to one of these so the call is classified and prioritised. Add a cpr list to your pack to coach CPR in your language.")))));
}

function R4Assist(){
  const{state:S,act}=Ls();
  const[custom,setCustom]=w.useState(r4loadPacks);
  const P=w.useMemo(()=>r4packs(custom),[custom]);
  const[view,setView]=w.useState("call"),[lang,setLang]=w.useState("auto"),[lines,setLines]=w.useState([]),[txt,setTxt]=w.useState(""),[listening,setListening]=w.useState(!1),[err,setErr]=w.useState(""),[phone,setPhone]=w.useState(""),[addr,setAddr]=w.useState(""),[made,setMade]=w.useState(null),[attach,setAttach]=w.useState("");
  const rec=w.useRef(null),timers=w.useRef([]);
  w.useEffect(()=>()=>{timers.current.forEach(clearTimeout);try{rec.current&&rec.current.stop()}catch{}},[]);
  const add=s=>{if(!s||!s.trim())return;const r=r4translate(s,lang,P);setLines(a=>[...a,{src:s.trim(),...r,at:Date.now()}])};
  const reset=()=>{timers.current.forEach(clearTimeout);timers.current=[];setLines([]);setMade(null);setErr("")};
  const sample=k=>{reset();const s=R4SAMPLES[k];setLang(k);setPhone(s.phone);setAddr(s.addr);s.lines.forEach((l,i)=>timers.current.push(setTimeout(()=>setLines(a=>[...a,{src:l,...r4translate(l,k,P),at:Date.now()}]),700+i*1500)))};
  const listen=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setErr("Live listening needs Chrome or Edge. You can type what the caller says instead.");return}
    if(listening){try{rec.current&&rec.current.stop()}catch{}setListening(!1);return}
    const pk=P[lang]||P.pcm||P.en,r=new SR();r.lang=pk.speech||"en-NG";r.continuous=!0;r.interimResults=!1;
    r.onresult=ev=>{for(let i=ev.resultIndex;i<ev.results.length;i++)ev.results[i].isFinal&&add(ev.results[i][0].transcript)};
    r.onerror=ev=>{setErr(ev.error==="language-not-supported"?"This browser does not offer live listening in "+pk.name+" yet. Type what you hear; the speech service adds it at launch.":ev.error==="not-allowed"?"Microphone permission was refused.":"Listening stopped: "+ev.error);setListening(!1)};
    r.onend=()=>setListening(!1);rec.current=r;setErr("");try{r.start();setListening(!0)}catch(x){setErr("Could not start the microphone.")}};
  const enAll=lines.map(l=>l.lang==="pcm"||l.lang==="en"?l.en+" "+l.src:l.en).join(". ");
  const a=lines.length?du(enAll):null;
  const heard=lines.find(l=>l.lang!=="en")?.lang||(lines.length?"en":null);
  const lo=enAll.toLowerCase(),cardiac=/not breathing|can't breathe|no pulse/.test(lo)||/unresponsive|unconscious/.test(lo)&&/collapsed|fainted/.test(lo);
  const hp=P[heard]||P.en,cpr=hp.cpr&&hp.cpr.length?hp.cpr:P.en.cpr;
  const note=()=>"Call assistant ("+hp.name+" → English): "+lines.map(l=>l.lang==="en"?l.src:`“${l.src}” = ${l.en}`).join(" | ");
  const create=()=>{if(!lines.length)return;const id=ya("R");act({type:"CREATE_INCIDENT",id,source:"4040-voice",phone:phone||"+234 000 000 0000",address:addr,description:lines.map(l=>l.lang==="en"?l.src:l.en).join(". "),training:!0});act({type:"NOTE",id,text:note(),who:"Call assistant"});cardiac&&act({type:"NOTE",id,text:"Possible cardiac arrest flagged. CPR instructions given.",who:"Call assistant"});setMade(id)};
  const addTo=()=>{if(!attach||!lines.length)return;act({type:"NOTE",id:attach,text:note(),who:"Call assistant"});setMade(attach)};
  const active=uu(S),langs=Object.values(P);
  return r4h("div",{className:"r4-desk"},
    r4h("div",{className:"flex flex-wrap items-end justify-between gap-3 mb-4"},
      r4h("div",null,r4h("p",{className:"r4-k",style:{color:R4C.lemon,marginBottom:4}},"Call Assistant"),r4h("h3",{className:"text-2xl text-white m-0"},"Every caller, in their own language."),
        r4h("p",{className:"r4-muted"},langs.length+" languages installed for callers across Africa. The assistant picks out the emergency words, gives you the English, classifies the call and flags cardiac arrest. Each country can add its own languages.")),
      r4h("div",{className:"r4-langs"},r4h("button",{type:"button",className:"r4-tab"+(view==="call"?" r4-tab-on":""),onClick:()=>setView("call")},"Live call"),r4h("button",{type:"button",className:"r4-tab"+(view==="packs"?" r4-tab-on":""),onClick:()=>setView("packs")},"Language packs ("+langs.length+")"))),
    view==="packs"?e.jsx(R4LangPacks,{custom,setCustom,P}):
    r4h("div",null,
      r4h("div",{className:"r4-langs",style:{marginBottom:14}},[["auto","Auto-detect"],...langs.map(p=>[p.code,p.name])].map(([k,n])=>r4h("button",{key:k,type:"button",className:"r4-tab"+(lang===k?" r4-tab-on":""),onClick:()=>setLang(k)},n))),
      r4h("div",{className:"r4-desk-cols",style:{gridTemplateColumns:"minmax(0,7fr) minmax(0,5fr)"}},
        r4h("div",{className:"r4-desk-card"},
          r4h("div",{className:"flex flex-wrap items-center justify-between gap-2 mb-3"},r4h("p",{className:"r4-k",style:{margin:0}},"Live transcript"),
            r4h("div",{className:"flex flex-wrap gap-2"},r4h("span",{className:"r4-muted",style:{fontSize:12,alignSelf:"center"}},"Sample call:"),Object.keys(R4SAMPLES).filter(k=>P[k]).map(k=>r4h("button",{key:k,type:"button",className:"r4-mini",onClick:()=>sample(k)},P[k].name)))),
          r4h("div",{className:"r4-transcript",role:"log","aria-live":"polite"},
            lines.length?lines.map((l,i)=>r4h("div",{key:i,className:"r4-tline"},r4h("span",{className:"r4-tlang"},(P[l.lang]||P.en).name),r4h("div",null,r4h("p",{className:"r4-tsrc"},l.src),l.lang!=="en"?r4h("p",{className:"r4-ten"},"→ ",l.en):null)))
              :r4h("p",{className:"r4-muted",style:{padding:"24px 4px"}},"Press Listen during a call, type what the caller says, or play a sample call.")),
          r4h("form",{className:"flex flex-wrap gap-2 mt-3",onSubmit:ev=>{ev.preventDefault();add(txt);setTxt("")}},
            r4h("button",{type:"button",className:"r4-btn",style:{background:listening?R4C.red:R4C.lemon,height:44},onClick:listen},listening?"■ Stop":"● Listen"),
            r4h("input",{className:"r4-input",style:{flex:1,minWidth:180},placeholder:"Type what the caller says…",value:txt,onChange:ev=>setTxt(ev.target.value),"aria-label":"Caller words"}),
            r4h("button",{type:"submit",className:"r4-mini",style:{height:44}},"Add"),
            lines.length?r4h("button",{type:"button",className:"r4-mini",style:{height:44},onClick:reset},"Clear"):null),
          err?r4h("p",{className:"text-sm mt-2 mb-0",style:{color:R4C.orange}},err):null),
        r4h("div",{className:"grid gap-3",style:{alignContent:"start"}},
          cardiac?r4h("div",{className:"r4-alert"},r4h("p",{className:"r4-k",style:{color:"#000",marginBottom:6}},"Possible cardiac arrest"),r4h("p",{style:{margin:"0 0 8px",fontWeight:700}},"Start CPR instructions now. Send the nearest AED drone and 4040 Hero."),
            r4h("ol",{className:"r4-cpr"},cpr.map((c,i)=>r4h("li",{key:i},c))),heard&&heard!=="en"&&!(hp.cpr&&hp.cpr.length)?r4h("p",{style:{margin:"8px 0 0",fontSize:12}},"Say these in ",hp.name," if you speak it, or hand over to a ",hp.name," speaker. Add a CPR script to the ",hp.name," pack to show it here."):null):null,
          r4h("div",{className:"r4-desk-card"},r4h("p",{className:"r4-k"},"What the assistant hears"),
            a?r4h("ul",{className:"r4-feat",style:{margin:0}},[["Language",hp.name],["Emergency",As[a.type]],["Priority",yo[a.priority]],["Casualties",String(a.casualties)]].map(([k,v])=>r4h("li",{key:k},r4h("b",{className:"text-white",style:{minWidth:96}},k),r4h("span",{style:k==="Priority"?{color:a.priority<=1?R4C.red:a.priority===2?R4C.orange:R4C.yellow,fontWeight:700}:{}},v))))
              :r4h("p",{className:"r4-muted"},"Waiting for the caller.")),
          r4h("div",{className:"r4-desk-card"},r4h("p",{className:"r4-k"},"Put it on the board"),
            r4h("div",{className:"grid gap-2"},r4h("input",{className:"r4-input",placeholder:"Caller’s number",value:phone,onChange:ev=>setPhone(ev.target.value),"aria-label":"Caller number"}),r4h("input",{className:"r4-input",placeholder:"Street and landmark (the network position fills this on a live call)",value:addr,onChange:ev=>setAddr(ev.target.value),"aria-label":"Location"}),
              r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.red,opacity:lines.length?1:.5},disabled:!lines.length,onClick:create},"Create emergency with transcript"),
              active.length?r4h("div",{className:"flex gap-2"},r4h("select",{className:"r4-input",value:attach,onChange:ev=>setAttach(ev.target.value),"aria-label":"Add to emergency"},r4h("option",{value:""},"…or add to an open emergency"),active.map(x=>r4h("option",{key:x.id,value:x.id},x.id+" · "+(As[x.type]||"")))),r4h("button",{type:"button",className:"r4-mini",style:{height:46},onClick:addTo},"Add")):null,
              made?r4h("p",{className:"text-sm m-0",style:{color:R4C.lemon}},"Saved to "+made+". See it in Live Operations."):null))))));
}

/* =====================================================================
   3. 4040 INSIDE YOUR APP · Partner API  ·  #/developers
   ===================================================================== */
const R4EVENTS=[["sos","SOS button pressed","security","SOS pressed in the partner app. User did not answer the call-back."],["crash","Crash detected","road-crash","Crash detected by the vehicle sensor: sudden stop at {speed} km/h, airbag deployed, {n} people on board who may be injured."],["medical","Medical alert","medical","Medical alert from a wearable: the user collapsed and is unresponsive."],["silent","Silent alarm","security","Silent alarm raised in the partner app. Possible armed attack. Do not call the user back."],["breakdown","Breakdown","breakdown","Vehicle breakdown reported in the partner app. Stuck on the road at night."]];
const R4SPOTS=[["Lekki Phase 1",6.4474,3.4723],["Third Mainland Bridge",6.5004,3.4006],["Allen Avenue, Ikeja",6.6018,3.3515],["Apapa Wharf Road",6.4485,3.3593],["Berger, Lagos–Ibadan Expressway",6.6431,3.3664]];
function R4Code({children:c}){const[k,sk]=w.useState(!1);return r4h("div",{className:"r4-code"},r4h("button",{type:"button",className:"r4-code-copy",onClick:()=>{try{navigator.clipboard.writeText(c)}catch{}sk(!0);setTimeout(()=>sk(!1),1500)}},k?"Copied":"Copy"),r4h("pre",null,c))}
function R4Dev(){
  const{state:S,act}=Ls();
  const[ev,setEv]=w.useState("crash"),[partner,setPartner]=w.useState("Demo ride-hailing app"),[spot,setSpot]=w.useState(1),[speed,setSpeed]=w.useState(64),[pax,setPax]=w.useState(2),[sent,setSent]=w.useState(null);
  const[f,setF]=w.useState({name:"",company:"",email:"",kind:"Ride-hailing or logistics",users:"",note:""}),[asked,setAsked]=w.useState(!1);
  const E=R4EVENTS.find(x=>x[0]===ev),P=R4SPOTS[spot];
  const desc=E[3].replace("{speed}",speed).replace("{n}",pax);
  const body={event:ev,partner_ref:"usr_8F2K91",location:{lat:P[1],lng:P[2],accuracy_m:6},...ev==="crash"?{vehicle:{speed_kmh:+speed,airbag:!0,occupants:+pax}}:{},user:{phone:"+2348035550142",member_id:"R4-550142"},note:desc};
  const send=()=>{const id=ya("R");act({type:"CREATE_INCIDENT",id,source:"partner-api",phone:"+234 803 555 0142",name:partner,address:P[0],pos:{lat:P[1],lng:P[2]},description:desc,incidentType:E[2],casualties:ev==="crash"?+pax:void 0,training:!0});setSent(id)};
  const inc=sent?S.incidents.find(x=>x.id===sent):null;
  const hooks=inc?[["alert.received",inc.createdAt],["responders.dispatched",inc.timings.dispatchedAt],["drone.on_scene",inc.timings.droneOnSceneAt],["crew.on_scene",inc.timings.firstOnSceneAt],["patient.at_hospital",inc.timings.atHospitalAt],["alert.closed",inc.timings.closedAt]]:[];
  const ask=ev2=>{ev2.preventDefault();const b=Object.entries({Name:f.name,Company:f.company,Email:f.email,"App type":f.kind,"Users":f.users,"Message":f.note}).map(([k,v])=>k+": "+(v||"")).join("\n");window.location.href=`mailto:${va}?subject=${encodeURIComponent("Partner API access: "+(f.company||f.name))}&body=${encodeURIComponent(b)}`;setAsked(!0)};
  const sf=k=>ev2=>setF({...f,[k]:ev2.target.value});
  const sec=(...c)=>r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},...c));
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Partner API",title:"4040 inside your app.",accent:"One button. Our whole network.",color:R4C.orange,children:"Ride-hailing apps, banks, estate security apps, fleet trackers and insurers can put a Rescue4040 SOS inside their own product. When a user presses it, or a crash is detected, the alert lands on our dispatch board with the exact location, and the same drone-first, 12-minute response moves for them."}),
    sec(e.jsx(jd,{color:mt.lemon,children:"Who it is for"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},"Your users are already on their phones."),
      r4h("div",{className:"grid sm:grid-cols-2 lg:grid-cols-5 gap-4"},[["Ride-hailing & logistics","An SOS button for riders and drivers, and automatic crash alerts from the trip."],["Banks & fintech","A safety button inside the banking app your customers open every day."],["Estates & security","Panic buttons for residents and guards, straight to 4040 dispatch."],["Fleets & telematics","Crash and breakdown alerts from your trackers, with speed and location."],["Insurers","Faster rescue for policyholders, and a scene report for every claim."]].map(([t,b])=>r4h("div",{key:t,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("h3",{className:"text-lg mb-2"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b))))),
    sec(e.jsx(jd,{color:mt.orange,children:"How it works"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},"Four steps, all automatic."),
      r4h("div",{className:"grid lg:grid-cols-4 gap-4"},[["01","Your app sends an alert","An SOS, a crash, a silent alarm or a medical alert, with GPS from the user’s phone or vehicle."],["02","It lands on the 4040 board","Classified, prioritised and pinned to the exact spot, with your user’s member profile if they have one."],["03","The network moves","Drone first, then the right responders, under the same 12-minute promise as a 4040 call."],["04","You hear every step","Webhooks tell your app when help is dispatched, on scene and at the hospital, so you can update the user and their family."]].map(([n,t,b])=>r4h("div",{key:n,className:"p-7 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("span",{className:"font-mono text-sm font-bold",style:{color:R4C.orange}},n),r4h("h3",{className:"text-xl mt-2 mb-2"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b))))),
    sec(e.jsx(jd,{color:mt.red,children:"Try it"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-3"},"Send a test alert to the dispatch board."),
      r4h("p",{className:"text-[#B8B8B8] mb-8"},...(r4live()&&!r4isStaff()?["This sandbox runs in your browser only. It shows the request your app sends and the webhooks it gets back as a response unfolds. Alerts reach the live dispatch board once your test keys are issued."]:["This sandbox sends a training alert to the Dispatch Centre in this browser. Open the ",r4h("a",{href:jt("dispatch"),target:"_blank",className:"text-white"},"Dispatch Centre")," in another tab to watch it arrive."])),
      r4h("div",{className:"grid lg:grid-cols-2 gap-6 items-start"},
        r4h("div",{className:"r4-sheet",style:{borderColor:R4C.orange,maxWidth:"none"}},
          r4h("div",{className:"r4-form"},
            r4h("label",{className:"r4-label"},"Event",r4h("select",{className:"r4-input",value:ev,onChange:x=>setEv(x.target.value)},R4EVENTS.map(x=>r4h("option",{key:x[0],value:x[0]},x[1])))),
            r4h("label",{className:"r4-label"},"Partner app",r4h("input",{className:"r4-input",value:partner,onChange:x=>setPartner(x.target.value)})),
            r4h("label",{className:"r4-label r4-wide"},"Where",r4h("select",{className:"r4-input",value:spot,onChange:x=>setSpot(+x.target.value)},R4SPOTS.map((x,i)=>r4h("option",{key:i,value:i},x[0])))),
            ev==="crash"?r4h("label",{className:"r4-label"},"Speed at impact (km/h)",r4h("input",{className:"r4-input",type:"number",min:0,value:speed,onChange:x=>setSpeed(x.target.value)})):null,
            ev==="crash"?r4h("label",{className:"r4-label"},"People on board",r4h("input",{className:"r4-input",type:"number",min:1,value:pax,onChange:x=>setPax(x.target.value)})):null,
            r4h("div",{className:"r4-wide"},r4h("p",{className:"r4-k",style:{marginTop:4}},"Request your app sends"),e.jsx(R4Code,{children:"POST https://api.rescue4040.com/v1/alerts\nAuthorization: Bearer r4_test_••••••••\n\n"+JSON.stringify(body,null,2)})),
            r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},"Sandbox. No real responders are sent."),r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.orange},onClick:send},"Send test alert")))),
        r4h("div",{className:"grid gap-4"},
          r4h("div",{className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("p",{className:"r4-k"},"Response"),
            inc?e.jsx(R4Code,{children:JSON.stringify({id:inc.id,status:"received",priority:yo[inc.priority],type:As[inc.type],tracking_url:"https://rescue4040.com/#/track?id="+inc.id},null,2)}):r4h("p",{className:"r4-muted"},"Send a test alert to see the response.")),
          r4h("div",{className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("p",{className:"r4-k"},"Webhooks your app receives"),
            inc?r4h("ol",{className:"r4-hooks"},hooks.map(([k,t])=>r4h("li",{key:k,className:t?"on":""},r4h("code",null,k),r4h("span",null,t?r4time(t):"waiting")))):r4h("p",{className:"r4-muted"},"Each step of the response is sent to your webhook URL as it happens."),
            inc&&!inc.timings.dispatchedAt?r4h("p",{className:"r4-muted",style:{fontSize:12,marginTop:10}},"The dispatcher decides who to send. Dispatch responders in the Dispatch Centre to see the next webhooks arrive."):null,inc&&!(r4live()&&!r4isStaff())?r4h("div",{className:"flex flex-wrap gap-2 mt-4"},r4h("a",{className:"r4-mini",href:jt("dispatch"),target:"_blank"},"Open Dispatch Centre"),r4h("a",{className:"r4-mini",href:`#/track?id=${inc.id}`},"Track this alert")):null)))),
    sec(e.jsx(jd,{color:mt.lemon,children:"For your developers"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-8"},"Small API. Big network."),
      r4h("div",{className:"grid lg:grid-cols-3 gap-4"},[["Events","sos · crash · silent · medical · breakdown. Each carries location, the partner’s user reference and an optional note."],["Webhooks","alert.received, responders.dispatched, drone.on_scene, crew.on_scene, patient.at_hospital and alert.closed, each signed so you can verify it came from us."],["Safety","Test keys reach a training board only. Live keys are issued after a call with our team and a test of your button. All data is handled under the data protection law of each country we operate in."]].map(([t,b])=>r4h("div",{key:t,className:"p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]"},r4h("h3",{className:"text-lg mb-2"},t),r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},b)))),
      r4h("div",{className:"grid lg:grid-cols-2 gap-4 mt-6"},
        r4h("div",null,r4h("p",{className:"r4-k"},"A webhook we send you"),e.jsx(R4Code,{children:JSON.stringify({type:"drone.on_scene",alert_id:"R-7K2Q9X",partner_ref:"usr_8F2K91",at:"2026-12-10T09:14:05+01:00",eta_crew_min:6,message:"Drone on scene. Ambulance 6 minutes away."},null,2)})),
        r4h("div",null,r4h("p",{className:"r4-k"},"How partners pay"),r4h("ul",{className:"r4-feat"},[["Cover per user","Your users covered under a B2B plan, billed monthly."],["Per alert","A fee for each alert we handle, for apps with occasional use."],["Enterprise","A yearly contract with your own service levels and reports."]].map(([t,b])=>r4h("li",{key:t},r4h("span",{style:{color:R4C.orange}},"●"),r4h("span",null,r4h("b",{className:"text-white"},t),": ",b)))),r4h("p",{className:"r4-muted"},"Prices are set in your proposal. Payments run through Linilis.")))),
    sec(r4h("div",{className:"grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start"},
      r4h("div",null,e.jsx(jd,{color:mt.orange,children:"Get API keys"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-4"},"Put 4040 in your app."),r4h("p",{className:"text-[#B8B8B8]"},"Tell us about your app. We send test keys and the full API guide, and set up a call to plan your launch.")),
      asked?r4h("div",{className:"r4-sheet",style:{borderColor:R4C.lemon,maxWidth:"none"}},r4h("div",{className:"r4-done"},r4h("div",{className:"r4-tick",style:{background:R4C.lemon}},"✓"),r4h("h3",null,"Your email is ready to send."),r4h("p",{className:"r4-muted"},"Your mail app opened with your request to "+va+". Press send there, and we reply within one working day.")))
      :r4h("form",{onSubmit:ask,className:"r4-sheet",style:{borderColor:R4C.orange,maxWidth:"none"}},r4h("div",{className:"r4-form"},
        r4h("label",{className:"r4-label"},"Your name",r4h("input",{className:"r4-input",required:!0,value:f.name,onChange:sf("name")})),
        r4h("label",{className:"r4-label"},"Company",r4h("input",{className:"r4-input",required:!0,value:f.company,onChange:sf("company")})),
        r4h("label",{className:"r4-label"},"Work email",r4h("input",{className:"r4-input",type:"email",required:!0,value:f.email,onChange:sf("email")})),
        r4h("label",{className:"r4-label"},"Your app",r4h("select",{className:"r4-input",value:f.kind,onChange:sf("kind")},["Ride-hailing or logistics","Bank or fintech","Estate or security","Fleet or telematics","Insurance","Other"].map(x=>r4h("option",{key:x},x)))),
        r4h("label",{className:"r4-label r4-wide"},"How many users?",r4h("input",{className:"r4-input",value:f.users,onChange:sf("users"),placeholder:"e.g. 50,000 monthly active users"})),
        r4h("label",{className:"r4-label r4-wide"},"Anything else",r4h("textarea",{className:"r4-input",rows:3,value:f.note,onChange:sf("note")})),
        r4h("div",{className:"r4-wide r4-form-foot"},r4h("span",{className:"r4-muted"},"Goes to "+va),r4h("button",{type:"submit",className:"r4-btn",style:{background:R4C.orange}},"Request API keys")))))));
}
