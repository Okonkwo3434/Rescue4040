/* =====================================================================
   PRICE EDITOR · #/prices   (Admin Portal, December 2026)
   Administrators set the website's prices here without a rebuild:
     • Protected Venue: venue plans, extra covered days, one-off events,
       the subscriber discount, Out and About, and sponsored cover for
       communities and IDP camps
     • Cover my parents: every plan in USD, GBP, EUR and CAD
   Live mode saves to Supabase (table site_prices, one row "global"):
   anyone can read it, only an administrator can change it (see
   supabase/migrations-2026-12-12-site-prices.sql). Training mode saves
   to this browser only. Anything not set falls back to the defaults in
   build/venue.js (R4_VPRICE) and build/partners.js (R4_PPLANS).
   ===================================================================== */
const R4_PRICE_KEY="rescue4040-prices";
const R4PRICE={loaded:!1,loading:!1,over:{},at:null,by:null,subs:new Set()};
const r4priceEmit=()=>R4PRICE.subs.forEach(f=>{try{f()}catch{}});
const r4clone=o=>JSON.parse(JSON.stringify(o));
const r4num=x=>{const n=+x;return isFinite(n)&&n>=0?n:null};

/* defaults, then overrides: only numbers that make sense are taken */
function r4mergePrices(over){
  const o=over||{},v=r4clone(R4_VPRICE),ov=o.venue||{};
  ["venues","extraDay","events","sponsored"].forEach(g=>{Object.keys(v[g]).forEach(k=>{const n=r4num((ov[g]||{})[k]);n!==null&&(v[g][k]=n)})});
  ["eventDiscount","outAbout"].forEach(k=>{const n=r4num(ov[k]);n!==null&&(v[k]=n)});
  const par={};R4_PPLANS.forEach(p=>{par[p[0]]={...p[3]};const op=(o.parents||{})[p[0]]||{};Object.keys(R4_PCUR).forEach(c=>{const n=r4num(op[c]);n!==null&&(par[p[0]][c]=n)})});
  const dep={};Object.keys(R4_DEPLOY).forEach(k=>{const od=(o.deploy||{})[k]||{};dep[k]={setup:r4num(od.setup)??R4_DEPLOY[k].setup,monthly:r4num(od.monthly)??R4_DEPLOY[k].monthly}});
  return{venue:v,parents:par,deploy:dep,cofund:Array.isArray(o.cofund)?r4clone(o.cofund):[]}}

async function r4loadPrices(force){
  if(R4PRICE.loading||(R4PRICE.loaded&&!force))return;
  if(r4live()){
    R4PRICE.loading=!0;
    try{const{data,error}=await R4NET.sb.from("site_prices").select("prices,updated_at,updated_by_name").eq("id","global").maybeSingle();
      if(!error&&data){R4PRICE.over=data.prices||{};R4PRICE.at=data.updated_at;R4PRICE.by=data.updated_by_name}}catch{}
    R4PRICE.loading=!1;R4PRICE.loaded=!0}
  else{try{const x=JSON.parse(localStorage.getItem(R4_PRICE_KEY)||"null");if(x){R4PRICE.over=x.prices||{};R4PRICE.at=x.at||null;R4PRICE.by=x.by||null}}catch{}R4PRICE.loaded=!0}
  r4priceEmit()}

/* every page that shows a price uses this */
function r4usePrices(){
  const N=r4useNet(),[,f]=w.useState(0);
  w.useEffect(()=>{const s=()=>f(x=>x+1);R4PRICE.subs.add(s);return()=>{R4PRICE.subs.delete(s)}},[]);
  w.useEffect(()=>{if(N.status==="connecting")return;r4loadPrices()},[N.status,!!N.sb]);
  return r4mergePrices(R4PRICE.over)}

const r4canPrice=()=>!r4live()||!!(R4NET.staff&&R4NET.staff.active&&R4NET.staff.role==="admin");

function R4Prices(){
  const N=r4useNet(),cur=r4usePrices();
  const[d,setD]=w.useState(null),[msg,setMsg]=w.useState(null),[busy,setBusy]=w.useState(!1);
  w.useEffect(()=>{R4PRICE.loaded&&d===null&&setD(r4clone(cur))},[R4PRICE.loaded,R4PRICE.at]);
  const wrap=(...ch)=>r4h("section",{className:"mx-auto max-w-5xl px-4 sm:px-6 py-14"},
    r4h("div",{className:"mb-8"},r4h("p",{className:"r4-k",style:{color:R4C.lemon}},"Admin Portal"),r4h("h1",{className:"text-4xl sm:text-5xl tracking-tight mb-3"},"Price editor"),
      r4h("p",{className:"text-[#B8B8B8] m-0"},"Set the prices visitors see on Protected Venue, Cover my parents and Bring 4040 to your state, and the government co-funded areas for the Relief Fund. Changes show on the website as soon as you save. No rebuild needed.")),...ch);
  if(!r4canPrice())return wrap(r4h("div",{className:"r4-sheet",style:{borderColor:"#2A2A2A",maxWidth:"none"}},
    r4h("p",{className:"m-0 text-[#D8D8D8]"},N.session?"Only an administrator can change prices. Ask your administrator for access.":"Sign in as an administrator to change prices."),
    r4h("a",{href:jt("staff"),className:"r4-btn",style:{background:R4C.lemon,marginTop:14,display:"inline-flex",alignItems:"center",textDecoration:"none"}},"Staff sign-in")));
  if(!d)return wrap(r4h("p",{className:"r4-muted"},"Loading prices…"));

  const V=d.venue,def=r4mergePrices({});
  const setV=(path,val)=>setD(o=>{const n=r4clone(o);let t=n.venue;for(let i=0;i<path.length-1;i++)t=t[path[i]];t[path[path.length-1]]=val;return n});
  const setP=(plan,c,val)=>setD(o=>{const n=r4clone(o);n.parents[plan][c]=val;return n});
  const field=(label,val,on,dval,prefix,suffix)=>r4h("label",{key:label,className:"r4-label"},label,
    r4h("span",{className:"r4-price-in"},prefix?r4h("i",null,prefix):null,r4h("input",{className:"r4-input",type:"number",min:0,step:"any",inputMode:"decimal",value:val,onChange:ev=>on(ev.target.value===""?"":+ev.target.value)}),suffix?r4h("i",null,suffix):null),
    +val!==+dval?r4h("small",{className:"r4-muted",style:{fontSize:11}},"Default "+(prefix||"")+dval+(suffix||"")):null);
  const group=(title,note,...ch)=>r4h("div",{className:"r4-sheet",style:{borderColor:"#2A2A2A",maxWidth:"none",marginTop:16}},
    r4h("h2",{className:"text-xl mb-1"},title),note?r4h("p",{className:"r4-muted",style:{fontSize:13,marginTop:0}},note):null,r4h("div",{className:"r4-form r4-form-3"},...ch));
  const bad=(()=>{const L=[];const walk=(o,p)=>Object.entries(o).forEach(([k,v])=>typeof v==="object"?walk(v,p+k+" "):r4num(v)===null||v===""?L.push(p+k):null);const{cofund:_cf,...nums}=d;walk(nums,"");return L})();
  const save=async()=>{
    if(bad.length){setMsg({ok:!1,t:"Every price must be a number of 0 or more."});return}
    if(d.venue.eventDiscount>90){setMsg({ok:!1,t:"The event discount looks too high. Use a number from 0 to 90."});return}
    if((d.cofund||[]).some(a=>!String(a.name||"").trim())){setMsg({ok:!1,t:"Give every co-funded area a name, or remove it."});return}
    if((d.cofund||[]).some(a=>a.limit!==""&&a.limit!=null&&r4num(a.limit)===null)){setMsg({ok:!1,t:"A co-funded area's limit per case must be a number of 0 or more, or empty."});return}
    setBusy(!0);setMsg(null);
    const by=(N.staff&&(N.staff.full_name||N.staff.email))||(N.session&&N.session.user.email)||"This browser",at=new Date().toISOString();
    try{
      if(r4live()){const{error}=await R4NET.sb.from("site_prices").upsert({id:"global",prices:d,updated_at:at,updated_by:N.session.user.id,updated_by_name:by});if(error)throw error}
      else localStorage.setItem(R4_PRICE_KEY,JSON.stringify({prices:d,at,by}));
      R4PRICE.over=r4clone(d);R4PRICE.at=at;R4PRICE.by=by;r4priceEmit();
      setMsg({ok:!0,t:r4live()?"Saved. The new prices are live on the website.":"Saved in this browser (training mode). Connect the database to publish prices to everyone."})}
    catch(x){setMsg({ok:!1,t:"Could not save: "+(x&&x.message||x)+(String(x&&x.message||"").includes("site_prices")?". Run supabase/migrations-2026-12-12-site-prices.sql once in Supabase.":"")})}
    setBusy(!1)};

  return wrap(
    r4h("div",{className:"r4-sheet",style:{borderColor:R4C.lemon,maxWidth:"none"}},
      r4h("div",{className:"flex flex-wrap items-center justify-between gap-3"},
        r4h("div",null,r4h("p",{className:"r4-k",style:{marginBottom:4,color:r4live()?R4C.lemon:R4C.orange}},r4live()?"Live prices":"Training mode · this browser only"),
          r4h("p",{className:"m-0 text-[#D8D8D8]",style:{fontSize:14}},R4PRICE.at?"Last saved "+new Date(R4PRICE.at).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+(R4PRICE.by?" by "+R4PRICE.by:""):"Showing the default prices. Nothing has been saved yet.")),
        r4h("div",{className:"flex flex-wrap gap-2"},
          r4h("button",{type:"button",className:"r4-mini",style:{height:48},onClick:()=>{setD(r4clone(def));setMsg({ok:!0,t:"Defaults loaded. Press Save to publish them."})}},"Reset to defaults"),
          r4h("button",{type:"button",className:"r4-btn",disabled:busy,style:{background:R4C.lemon},onClick:save},busy?"Saving…":"Save prices"))),
      msg?r4h("p",{className:"text-sm mt-3 mb-0",style:{color:msg.ok?R4C.lemon:R4C.orange},role:"status"},msg.t):null),

    group("Protected venue plans","US dollars a month. Yearly is charged at ten months.",
      ...R4_VPLANS.map(p=>field(p[1],V.venues[p[0]],x=>setV(["venues",p[0]],x),def.venue.venues[p[0]],"$"))),
    group("Extra covered event day","US dollars for one day above the plan's covered days.",
      ...R4_VPLANS.map(p=>field(p[1],V.extraDay[p[0]],x=>setV(["extraDay",p[0]],x),def.venue.extraDay[p[0]],"$"))),
    group("Protected events (one-off)","US dollars per event day. Major is shown as “From”.",
      ...R4_VEVENTS.map(p=>field(p[1],V.events[p[0]],x=>setV(["events",p[0]],x),def.venue.events[p[0]],"$")),
      field("Discount for subscribing venues",V.eventDiscount,x=>setV(["eventDiscount"],x),def.venue.eventDiscount,"","%")),
    group("Communities and IDP camps","US dollars a month, per community or camp, paid by a sponsor.",
      ...R4_VSPONSORED.map(p=>field(p[1]+" · "+p[2],V.sponsored[p[0]],x=>setV(["sponsored",p[0]],x),def.venue.sponsored[p[0]],"$"))),
    group("Out and About","US dollars a month, per member.",
      field("Out and About add-on",V.outAbout,x=>setV(["outAbout"],x),def.venue.outAbout,"$")),
    ...R4_PPLANS.map(p=>group("Cover my parents · "+p[1],p[2]+". A month, in each currency.",
      ...Object.keys(R4_PCUR).map(c=>field(c,d.parents[p[0]][c],x=>setP(p[0],c,x),def.parents[p[0]][c],R4_PCUR[c][0])))),
    ...R4_DPHASES.map(([n,name])=>group("State deployment · Phase "+n+" · "+name,"US dollars. Setup is paid once; running costs are monthly.",
      ...R4_DMODS.filter(m=>m[1]===n).flatMap(m=>[field(m[2]+" · setup"+(m[6]?" (each)":""),d.deploy[m[0]].setup,x=>setD(o=>{const q=r4clone(o);q.deploy[m[0]].setup=x;return q}),def.deploy[m[0]].setup,"$"),
        field(m[2]+" · monthly"+(m[6]?" (each)":""),d.deploy[m[0]].monthly,x=>setD(o=>{const q=r4clone(o);q.deploy[m[0]].monthly=x;return q}),def.deploy[m[0]].monthly,"$")]))),
    e.jsx(R4CofundEditor,{list:d.cofund,onChange:L=>setD(o=>({...r4clone(o),cofund:L}))}),
    r4h("div",{className:"flex flex-wrap justify-end gap-2",style:{marginTop:16}},
      r4h("button",{type:"button",className:"r4-btn",disabled:busy,style:{background:R4C.lemon},onClick:save},busy?"Saving…":"Save prices")))}
