/* =====================================================================
   5. COUNTRY LAUNCH KIT · #/countries
   Rescue4040 is pan-African. Each country (or city) runs its own centre:
   short code, currency, emergency agencies, partner hospitals, languages,
   local plan prices and a launch checklist. Admins launch a country from
   the catalogue of all 54 African countries, fill it in, and switch it live.
   The public picks their country in the red bar at the top of the site.
   ===================================================================== */

/* All 54 African countries: [iso, name, main city, lat, lng, currency, dial code, time zone, languages] */
const R4_AFRICA=[
["DZ","Algeria","Algiers",36.75,3.06,"DZD","+213","Africa/Algiers",["ar","fr","ber"]],
["AO","Angola","Luanda",-8.84,13.23,"AOA","+244","Africa/Luanda",["pt"]],
["BJ","Benin","Cotonou",6.37,2.39,"XOF","+229","Africa/Porto-Novo",["fr","fon","yo"]],
["BW","Botswana","Gaborone",-24.65,25.91,"BWP","+267","Africa/Gaborone",["en","tn"]],
["BF","Burkina Faso","Ouagadougou",12.37,-1.52,"XOF","+226","Africa/Ouagadougou",["fr","mos"]],
["BI","Burundi","Bujumbura",-3.38,29.36,"BIF","+257","Africa/Bujumbura",["rn","fr"]],
["CV","Cabo Verde","Praia",14.93,-23.51,"CVE","+238","Atlantic/Cape_Verde",["pt"]],
["CM","Cameroon","Douala",4.05,9.70,"XAF","+237","Africa/Douala",["fr","en","pcm"]],
["CF","Central African Republic","Bangui",4.39,18.56,"XAF","+236","Africa/Bangui",["fr","sg"]],
["TD","Chad","N'Djamena",12.13,15.06,"XAF","+235","Africa/Ndjamena",["fr","ar"]],
["KM","Comoros","Moroni",-11.70,43.26,"KMF","+269","Indian/Comoro",["ar","fr"]],
["CG","Congo","Brazzaville",-4.26,15.24,"XAF","+242","Africa/Brazzaville",["fr","ln"]],
["CD","DR Congo","Kinshasa",-4.32,15.31,"CDF","+243","Africa/Kinshasa",["fr","ln","sw"]],
["CI","Côte d’Ivoire","Abidjan",5.36,-4.01,"XOF","+225","Africa/Abidjan",["fr"]],
["DJ","Djibouti","Djibouti",11.59,43.15,"DJF","+253","Africa/Djibouti",["fr","ar","so"]],
["EG","Egypt","Cairo",30.04,31.24,"EGP","+20","Africa/Cairo",["ar"]],
["GQ","Equatorial Guinea","Malabo",3.75,8.78,"XAF","+240","Africa/Malabo",["es","fr"]],
["ER","Eritrea","Asmara",15.32,38.93,"ERN","+291","Africa/Asmara",["ti","ar"]],
["SZ","Eswatini","Mbabane",-26.32,31.14,"SZL","+268","Africa/Mbabane",["ss","en"]],
["ET","Ethiopia","Addis Ababa",9.03,38.74,"ETB","+251","Africa/Addis_Ababa",["am","om"]],
["GA","Gabon","Libreville",0.42,9.47,"XAF","+241","Africa/Libreville",["fr"]],
["GM","Gambia","Banjul",13.45,-16.58,"GMD","+220","Africa/Banjul",["en","wo"]],
["GH","Ghana","Accra",5.60,-0.19,"GHS","+233","Africa/Accra",["en","tw","pcm","ee","ha"]],
["GN","Guinea","Conakry",9.64,-13.58,"GNF","+224","Africa/Conakry",["fr","ff"]],
["GW","Guinea-Bissau","Bissau",11.86,-15.60,"XOF","+245","Africa/Bissau",["pt"]],
["KE","Kenya","Nairobi",-1.29,36.82,"KES","+254","Africa/Nairobi",["sw","en"]],
["LS","Lesotho","Maseru",-29.31,27.48,"LSL","+266","Africa/Maseru",["st","en"]],
["LR","Liberia","Monrovia",6.30,-10.80,"LRD","+231","Africa/Monrovia",["en"]],
["LY","Libya","Tripoli",32.89,13.19,"LYD","+218","Africa/Tripoli",["ar"]],
["MG","Madagascar","Antananarivo",-18.88,47.51,"MGA","+261","Indian/Antananarivo",["mg","fr"]],
["MW","Malawi","Lilongwe",-13.96,33.79,"MWK","+265","Africa/Blantyre",["ny","en"]],
["ML","Mali","Bamako",12.64,-8.00,"XOF","+223","Africa/Bamako",["bm","fr"]],
["MR","Mauritania","Nouakchott",18.09,-15.98,"MRU","+222","Africa/Nouakchott",["ar","fr"]],
["MU","Mauritius","Port Louis",-20.16,57.50,"MUR","+230","Indian/Mauritius",["en","fr","mfe"]],
["MA","Morocco","Casablanca",33.57,-7.59,"MAD","+212","Africa/Casablanca",["ar","ber","fr"]],
["MZ","Mozambique","Maputo",-25.97,32.57,"MZN","+258","Africa/Maputo",["pt"]],
["NA","Namibia","Windhoek",-22.56,17.08,"NAD","+264","Africa/Windhoek",["en","af"]],
["NE","Niger","Niamey",13.51,2.11,"XOF","+227","Africa/Niamey",["fr","ha"]],
["NG","Nigeria","Lagos",6.5244,3.3792,"NGN","+234","Africa/Lagos",["en","pcm","yo","ha","ig"]],
["RW","Rwanda","Kigali",-1.95,30.06,"RWF","+250","Africa/Kigali",["rw","en","fr","sw"]],
["ST","São Tomé and Príncipe","São Tomé",0.34,6.73,"STN","+239","Africa/Sao_Tome",["pt"]],
["SN","Senegal","Dakar",14.72,-17.47,"XOF","+221","Africa/Dakar",["fr","wo"]],
["SC","Seychelles","Victoria",-4.62,55.45,"SCR","+248","Indian/Mahe",["en","fr"]],
["SL","Sierra Leone","Freetown",8.48,-13.23,"SLE","+232","Africa/Freetown",["en","kri"]],
["SO","Somalia","Mogadishu",2.05,45.32,"SOS","+252","Africa/Mogadishu",["so","ar"]],
["ZA","South Africa","Johannesburg",-26.20,28.05,"ZAR","+27","Africa/Johannesburg",["en","zu","xh","af","st"]],
["SS","South Sudan","Juba",4.85,31.58,"SSP","+211","Africa/Juba",["en","ar"]],
["SD","Sudan","Khartoum",15.50,32.56,"SDG","+249","Africa/Khartoum",["ar"]],
["TZ","Tanzania","Dar es Salaam",-6.79,39.21,"TZS","+255","Africa/Dar_es_Salaam",["sw","en"]],
["TG","Togo","Lomé",6.13,1.22,"XOF","+228","Africa/Lome",["fr","ee"]],
["TN","Tunisia","Tunis",36.81,10.18,"TND","+216","Africa/Tunis",["ar","fr"]],
["UG","Uganda","Kampala",0.35,32.58,"UGX","+256","Africa/Kampala",["en","lg","sw"]],
["ZM","Zambia","Lusaka",-15.39,28.32,"ZMW","+260","Africa/Lusaka",["en","bem","ny"]],
["ZW","Zimbabwe","Harare",-17.83,31.05,"ZWG","+263","Africa/Harare",["en","sn","nd"]]];
const R4_LANG_NAMES={en:"English",pcm:"Pidgin",yo:"Yoruba",ha:"Hausa",ig:"Igbo",sw:"Swahili",fr:"French",ar:"Arabic",ber:"Tamazight",pt:"Portuguese",fon:"Fon",tn:"Setswana",mos:"Mooré",rn:"Kirundi",sg:"Sango",ln:"Lingala",so:"Somali",es:"Spanish",ti:"Tigrinya",ss:"siSwati",am:"Amharic",om:"Oromo",wo:"Wolof",tw:"Twi",ee:"Ewe",ff:"Fula",st:"Sesotho",mg:"Malagasy",ny:"Chichewa",bm:"Bambara",mfe:"Mauritian Creole",af:"Afrikaans",rw:"Kinyarwanda",kri:"Krio",zu:"isiZulu",xh:"isiXhosa",lg:"Luganda",bem:"Bemba",sn:"Shona",nd:"Ndebele"};
const R4_AGENCY_TYPES=[["disaster","Disaster management"],["fire","Fire service"],["police","Police"],["ambulance","Ambulance service"],["road","Road safety"],["other","Other"]];
/* Agency names we are confident of. Phone numbers are left for the country team to confirm,
   except Nigeria's, which already appear on the Get help page. */
const R4_AGENCY_HINTS={
  NG:[["disaster","National Emergency Management Agency (NEMA)",""],["disaster","Lagos State Emergency Management Agency (LASEMA)","767"],["fire","Federal Fire Service","0803 200 3557"],["police","Nigeria Police Force","199"],["road","Federal Road Safety Corps (FRSC)","122"]],
  GH:[["disaster","National Disaster Management Organisation (NADMO)",""],["fire","Ghana National Fire Service",""],["police","Ghana Police Service",""],["ambulance","National Ambulance Service",""]],
  KE:[["disaster","National Disaster Operations Centre",""],["other","Kenya Red Cross",""],["police","National Police Service",""]],
  ZA:[["disaster","National Disaster Management Centre",""],["police","South African Police Service (SAPS)",""]]};
const R4_CAPS=["trauma","burns","cardiac","neuro","icu","maternity","paediatric","general"];
const R4_PLANS=[["basic","Individual Basic",49],["family","Family Plan",89],["elite","Elite Personal",149]];
const R4_CHECKS=[
  ["telco","Short code agreed with the mobile networks"],
  ["dpa","Registered with the data protection authority"],
  ["aviation","Drone flights approved by the civil aviation authority"],
  ["fleet","Responder and drone fleet registered"],
  ["insurance","Insurance and medical indemnity in place"],
  ["team","Dispatch team trained"],
  ["linili","Linilis payments enabled in the local currency"]];
const R4_CENTRES_KEY="rescue4040-centres",R4_COUNTRY_KEY="rescue4040-country";

function r4presetCentre(iso){const a=R4_AFRICA.find(x=>x[0]===iso);if(!a)return null;const[code,country,city,lat,lng,cur,dial,tz,langs]=a;
  return{id:code.toLowerCase()+"-"+city.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z]+/g,"-").replace(/^-|-$/g,""),name:city+" Dispatch Centre",country,short_code:"4040",currency:cur,timezone:tz,status:"setting-up",active:!0,
    config:{iso:code,city,dial,map:{lat,lng},languages:langs,agencies:(R4_AGENCY_HINTS[code]||[["disaster","",""],["fire","",""],["police","",""],["ambulance","",""]]).map(([type,name,phone])=>({type,name,phone,partner:!1})),hospitals:[],prices:{},rate:"",checks:{}}}}
const R4_LAGOS=(()=>{const c=r4presetCentre("NG");c.id="ng-lagos";c.status="live";c.config.agencies[0].partner=!0;return c})();
function r4normCentre(c){const p=c.config&&c.config.iso?null:c.id==="ng-lagos"?R4_LAGOS:null;const cfg=Object.assign({},p?p.config:{},c.config||{});cfg.agencies=cfg.agencies||[];cfg.hospitals=cfg.hospitals||[];cfg.prices=cfg.prices||{};cfg.checks=cfg.checks||{};cfg.languages=cfg.languages||[];cfg.map=cfg.map||{lat:0,lng:0};return{...c,status:c.status||"setting-up",config:cfg}}
function r4centresLocal(){let L=null;try{L=JSON.parse(localStorage.getItem(R4_CENTRES_KEY)||"null")}catch{}return Array.isArray(L)&&L.length?L:[R4_LAGOS]}
function r4centres(){return(r4live()&&R4NET.centres.length?R4NET.centres:r4centresLocal()).map(r4normCentre)}
const r4canManage=()=>!r4live()||!!(R4NET.staff&&R4NET.staff.role==="admin"&&R4NET.staff.active);
async function r4refreshCentres(){if(!R4NET.sb)return;const{data}=await R4NET.sb.from("centres").select("*").order("created_at");R4NET.centres=data||[];r4emit()}
async function r4saveCentre(c,isNew){const row={id:c.id,name:c.name,country:c.country,short_code:c.short_code,currency:c.currency,timezone:c.timezone,status:c.status,active:c.active!==!1,config:c.config};
  if(r4live()){if(!r4canManage())return"Only an administrator can change countries.";const q=isNew?R4NET.sb.from("centres").insert(row):R4NET.sb.from("centres").update(row).eq("id",c.id);const{error}=await q;if(error)return error.message;await r4refreshCentres();return""}
  const L=r4centresLocal().filter(x=>x.id!==c.id);L.push(row);try{localStorage.setItem(R4_CENTRES_KEY,JSON.stringify(L))}catch{}r4emit();return""}
function r4selCentre(){const L=r4centres();let id="";try{id=localStorage.getItem(R4_COUNTRY_KEY)||""}catch{}return L.find(x=>x.id===id)||(r4isStaff()?L.find(x=>x.id===R4NET.centre):null)||L.find(x=>x.id===r4cfg().centre)||L.find(x=>x.status==="live")||L[0]}
const r4training=()=>!(r4live()&&r4isStaff());
const r4pickCentre=id=>{try{localStorage.setItem(R4_COUNTRY_KEY,id)}catch{}r4emit()};
const r4flag=iso=>iso&&iso.length===2?String.fromCodePoint(...[...iso.toUpperCase()].map(ch=>127397+ch.charCodeAt(0))):"";
const r4agencyNums=c=>(c&&c.config.agencies||[]).filter(a=>a.phone&&a.name);
/* the active centre for the dispatch map: staff's centre when live, else Lagos (training board) */
function r4boardCentre(){if(r4live()&&R4NET.staff)return r4centres().find(x=>x.id===R4NET.centre)||null;return null}
const r4lagos=()=>{const c=r4boardCentre();return!c||c.id==="ng-lagos"};
const r4cityName=()=>{const c=r4boardCentre();return c&&c.config.city||"Lagos"};
function r4applyGeo(){const c=r4boardCentre();if(!c||c.id==="ng-lagos"||!c.config.map||!c.config.map.lat&&!c.config.map.lng)return;const{lat,lng}=c.config.map;
  try{Ws.north=lat+.16;Ws.south=lat-.16;Ws.west=lng-.27;Ws.east=lng+.27;v1.lat=lat;v1.lng=lng}catch{}}
function r4kitHospitals(c){const m=c.config.map;return(c.config.hospitals||[]).filter(h=>h.name).map((h,i)=>({id:"H-"+c.config.iso+(i+1),name:h.name,area:h.area||c.config.city,pos:{lat:+h.lat||m.lat+((i%3)-1)*.035,lng:+h.lng||m.lng+(Math.floor(i/3)%3-1)*.05},level:+h.level||2,capabilities:h.caps&&h.caps.length?h.caps:["general"],beds:{er:+h.er||2,icu:+h.icu||0},accepting:!0}))}
/* Get help page numbers for the chosen country */
function r4numbers(def){const c=r4selCentre();if(!c||c.id==="ng-lagos")return def;const L=c.status==="live"?[[c.short_code,"Rescue4040 dispatch","tel:"+c.short_code]]:[];
  r4agencyNums(c).forEach(a=>L.push([a.phone,a.name,"tel:"+a.phone.replace(/[^\d+]/g,"")]));return L.length?L:[["—","Emergency numbers for "+c.country+" are being added","#/countries"]]}
function r4readiness(c,packs,hospOnBoard){const g=c.config,langs=g.languages||[];
  const auto=[["agency","Disaster agency signed as responder partner",(g.agencies||[]).some(a=>a.partner&&a.name)],
    ["hospitals","At least 3 partner hospitals",(g.hospitals||[]).filter(h=>h.name).length+(hospOnBoard||0)>=3],
    ["languages","Language packs for the main languages",langs.length>0&&langs.every(l=>packs[l])],
    ["prices","Plan prices set in "+c.currency,R4_PLANS.every(([k])=>+g.prices[k]>0)],
    ["numbers","Local emergency numbers entered",r4agencyNums(c).length>=2]];
  const man=R4_CHECKS.map(([k,l])=>[k,l,!!g.checks[k]]);const all=[...auto.map(x=>[...x,!0]),...man.map(x=>[...x,!1])];
  return{items:all,done:all.filter(x=>x[2]).length,total:all.length,pct:Math.round(all.filter(x=>x[2]).length/all.length*100)}}

/* ---------- red bar at the top: country picker and the right number ---------- */
function R4TopBar(){r4useNet();const L=r4centres(),c=r4selCentre(),live=c&&c.status==="live",nums=r4agencyNums(c).slice(0,2);
  const sel=r4h("select",{className:"r4-countrypick","aria-label":"Your country",value:c?c.id:"",onChange:ev=>r4pickCentre(ev.target.value)},
    r4h("optgroup",{label:"Live"},L.filter(x=>x.status==="live").map(x=>r4h("option",{key:x.id,value:x.id},r4flag(x.config.iso)+" "+x.country+(L.filter(y=>y.country===x.country).length>1?" · "+r4centreSub(x):"")))),
    L.some(x=>x.status!=="live")?r4h("optgroup",{label:"Coming soon"},L.filter(x=>x.status!=="live").map(x=>r4h("option",{key:x.id,value:x.id},r4flag(x.config.iso)+" "+x.country+(x.config.sub?" · "+x.config.sub:"")+" · coming soon"))):null);
  return r4h("div",{className:"bg-[#F05D5E] text-black text-[13px] font-semibold text-center px-4 py-2 r4-topbar"},
    live?r4h("span",null,"In danger right now? Call or text ",r4h("a",{href:"tel:"+c.short_code,className:"underline font-extrabold"},c.short_code)," on any network")
      :r4h("span",null,"Rescue4040 is coming to "+(c?c.country:"your country")+". In danger now? ",nums.length?nums.map((a,i)=>r4h("span",{key:i},i?" · ":"","Call ",r4h("a",{href:"tel:"+a.phone.replace(/[^\d+]/g,""),className:"underline font-extrabold"},a.phone)," ("+a.name.replace(/\s*\(.*\)$/,"")+")")):"Call your national emergency number."),
    sel)}

/* ---------- Where we operate + launch kit ---------- */
function R4Countries(){
  const N=r4useNet(),{state:S}=Ls(),L=r4centres(),packs=r4packs(r4loadPacks()),manage=r4canManage();
  const[edit,setEdit]=w.useState(null),[isNew,setIsNew]=w.useState(!1),[add,setAdd]=w.useState(""),[addSub,setAddSub]=w.useState("");
  const live=L.filter(x=>x.status==="live"),soon=L.filter(x=>x.status!=="live"),have=new Set(L.map(x=>x.config.iso));
  const start=()=>{const c=r4presetState(add,addSub.trim());if(!c)return;if(L.some(x=>x.id===c.id))c.id=c.id+"-2";setIsNew(!0);setEdit(c)};
  const card=c=>{const rd=r4readiness(c,packs,c.id==="ng-lagos"?S.hospitals.length:0);const col=c.status==="live"?R4C.lemon:c.status==="ready"?R4C.yellow:R4C.orange;
    return r4h("div",{key:c.id,className:"r4-ccard",style:{borderColor:col+"66"}},
      r4h("div",{className:"flex items-start justify-between gap-3"},r4h("div",null,r4h("div",{className:"r4-cflag"},r4flag(c.config.iso)),r4h("h3",{className:"text-xl m-0"},r4centreSub(c)),r4h("p",{className:"r4-muted"},c.country+(c.status!=="live"&&c.config.deployment?" · phase "+(c.config.deployment.phase||1):""))),
        r4h("span",{className:"r4-chip",style:{color:col,background:col+"22"}},c.status==="live"?"LIVE":c.status==="ready"?"READY":"COMING SOON")),
      r4h("ul",{className:"r4-feat",style:{margin:"14px 0"}},[["Call or text",c.status==="live"?c.short_code:"Not yet"],["Currency",c.currency+(+c.config.prices.basic>0?" · from "+(+c.config.prices.basic).toLocaleString()+"/month":"")],["Languages",(c.config.languages||[]).map(l=>R4_LANG_NAMES[l]||l).join(", ")]].map(([k,v])=>r4h("li",{key:k},r4h("b",{className:"text-white",style:{minWidth:92}},k),r4h("span",null,v)))),
      manage?r4h("div",null,r4h("div",{className:"r4-bar"},r4h("i",{style:{width:rd.pct+"%",background:col}})),r4h("div",{className:"flex items-center justify-between mt-2"},r4h("span",{className:"r4-muted",style:{fontSize:12}},"Launch readiness "+rd.pct+"% · "+rd.done+" of "+rd.total),r4h("button",{type:"button",className:"r4-mini",onClick:()=>{setIsNew(!1);setEdit(JSON.parse(JSON.stringify(c)))}},"Manage")))
        :c.status==="live"?r4h("button",{type:"button",className:"r4-mini",onClick:()=>r4pickCentre(c.id)},"Use this country"):null)};
  return r4h("div",null,
    e.jsx(Zn,{eyebrow:"Across Africa",title:"One network.",accent:"Country by country.",color:R4C.lemon,children:"Rescue4040 launches country by country and state by state, each with its own dispatch board and video wall, partner agencies, hospitals and languages, all linked to the Parent Dispatch Centre on the same drone-first, 12-minute model."}),r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-8"},r4h("a",{href:jt("deploy"),className:"r4-door-wide",style:{borderColor:R4C.orange}},r4h("span",null,r4h("span",{className:"r4-chip",style:{color:R4C.orange,background:R4C.orange+"22"}},"For governments"),r4h("b",null,"Bring 4040 to your state, at your budget’s pace."),r4h("span",{className:"r4-muted"},"Plan the parts and the pace, see the yearly spend, and sign up.")),r4h("i",null,"Plan your deployment →")))),
    r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},
      e.jsx(jd,{color:mt.lemon,children:"Live now"}),r4h("div",{className:"r4-cgrid mt-6"},live.map(card)),
      soon.length?r4h("div",{style:{marginTop:40}},e.jsx(jd,{color:mt.orange,children:"Coming soon"}),r4h("div",{className:"r4-cgrid mt-6"},soon.map(card))):null)),
    manage?r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},
      e.jsx(jd,{color:mt.orange,children:"Country launch kit"}),r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-3"},"Launch a country or a state."),
      r4h("p",{className:"text-[#B8B8B8] mb-6"},r4live()?"Pick a country. Its currency, time zone, main city and languages fill in for you. Fill in the rest, work through the checklist, then switch it live.":"Training mode: countries you add here are saved in this browser only. Once the site is connected, administrators manage countries for everyone."),
      r4h("div",{className:"flex flex-wrap gap-3"},r4h("select",{className:"r4-input",style:{maxWidth:360},value:add,onChange:ev=>setAdd(ev.target.value),"aria-label":"Country to launch"},r4h("option",{value:""},"Choose a country…"),R4_AFRICA.map(a=>r4h("option",{key:a[0],value:a[0]},r4flag(a[0])+" "+a[1]+(have.has(a[0])?" (added)":"")))),
        add?(R4_SUBDIV[add]?r4h("select",{className:"r4-input",style:{maxWidth:280},value:addSub,onChange:ev=>setAddSub(ev.target.value),"aria-label":r4subLabel(add)},r4h("option",{value:""},"Whole country (main city)"),R4_SUBDIV[add][1].map(s=>r4h("option",{key:s,value:s,disabled:L.some(x=>x.id===r4stateId(add,s))},s+(L.some(x=>x.id===r4stateId(add,s))?" (added)":""))))
          :r4h("input",{className:"r4-input",style:{maxWidth:280},value:addSub,placeholder:r4subLabel(add)+" (optional)",onChange:ev=>setAddSub(ev.target.value)})):null,
        r4h("button",{type:"button",className:"r4-btn",style:{background:R4C.orange,opacity:add?1:.5},disabled:!add,onClick:start},"Start launch kit")))):null,
    edit?e.jsx(R4CentreEditor,{c:edit,isNew,onClose:()=>setEdit(null),hospOnBoard:edit.id==="ng-lagos"?S.hospitals.length:0,packs}):null);
}

function R4CentreEditor({c:c0,isNew,onClose,hospOnBoard,packs}){
  const[c,setC]=w.useState(c0),[tab,setTab]=w.useState("basics"),[msg,setMsg]=w.useState(null),[busy,setBusy]=w.useState(!1);
  const g=c.config,set=(k,v)=>setC({...c,[k]:v}),setG=(k,v)=>setC({...c,config:{...g,[k]:v}});
  const rd=r4readiness(c,packs,hospOnBoard);
  const save=async st=>{setBusy(!0);const n={...c,status:st||c.status};const err=await r4saveCentre(n,isNew);setBusy(!1);if(err){setMsg({ok:!1,t:err});return}setC(n);setMsg({ok:!0,t:st==="live"?c.country+" is live. The red bar now shows "+c.short_code+" there.":"Saved."});if(isNew)onClose()};
  const T=[["basics","Basics"],["deploy","Deployment"],["wall","Video wall"],["agencies","Agencies"],["hospitals","Hospitals"],["languages","Languages"],["prices","Plans & prices"],["checklist","Checklist · "+rd.pct+"%"]];
  const inp=(l,v,f,o={})=>r4h("label",{className:"r4-label"+(o.wide?" r4-wide":"")},l,r4h("input",{className:"r4-input",value:v??"",onChange:ev=>f(ev.target.value),type:o.type||"text",placeholder:o.ph||""}));
  const agencies=g.agencies,hosp=g.hospitals;
  const body=tab==="basics"?r4h("div",{className:"r4-form"},
      inp("Centre name",c.name,v=>set("name",v)),inp("Main city",g.city,v=>setG("city",v)),
      inp("Emergency short code",c.short_code,v=>set("short_code",v.replace(/[^\d*#]/g,"")),{ph:"e.g. 4040"}),inp("Currency",c.currency,v=>set("currency",v.toUpperCase().slice(0,3))),
      inp("Time zone",c.timezone,v=>set("timezone",v)),inp("Dialling code",g.dial,v=>setG("dial",v)),
      inp("Map centre · latitude",g.map.lat,v=>setG("map",{...g.map,lat:+v}),{type:"number"}),inp("Map centre · longitude",g.map.lng,v=>setG("map",{...g.map,lng:+v}),{type:"number"}),
      r4h("p",{className:"r4-muted r4-wide",style:{fontSize:12}},"Centre code: ",r4h("span",{className:"r4-ref"},c.id),". The dispatch board for this centre opens on its map centre."))
    :tab==="deploy"?e.jsx(R4DeployTab,{c,setG})
    :tab==="wall"?e.jsx(R4WallTab,{c,setG})
    :tab==="agencies"?r4h("div",{className:"grid gap-3"},
      r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"The national and city services Rescue4040 works with. Numbers with a name show on the Get help page and in the red bar until Rescue4040 is live. Tick “Partner” once an agreement is signed."),
      agencies.map((a,i)=>r4h("div",{key:i,className:"r4-agrow"},
        r4h("select",{className:"r4-input",value:a.type,onChange:ev=>setG("agencies",agencies.map((x,j)=>j===i?{...x,type:ev.target.value}:x)),"aria-label":"Type"},R4_AGENCY_TYPES.map(([k,l])=>r4h("option",{key:k,value:k},l))),
        r4h("input",{className:"r4-input",placeholder:"Agency name",value:a.name,onChange:ev=>setG("agencies",agencies.map((x,j)=>j===i?{...x,name:ev.target.value}:x)),"aria-label":"Agency name"}),
        r4h("input",{className:"r4-input",placeholder:"Phone (confirm before publishing)",value:a.phone,onChange:ev=>setG("agencies",agencies.map((x,j)=>j===i?{...x,phone:ev.target.value}:x)),"aria-label":"Phone"}),
        r4h("label",{className:"r4-check",style:{alignItems:"center"}},r4h("input",{type:"checkbox",checked:!!a.partner,onChange:ev=>setG("agencies",agencies.map((x,j)=>j===i?{...x,partner:ev.target.checked}:x))}),"Partner"),
        r4h("button",{type:"button",className:"r4-x","aria-label":"Remove",onClick:()=>setG("agencies",agencies.filter((x,j)=>j!==i))},"×"))),
      r4h("button",{type:"button",className:"r4-mini",style:{justifySelf:"start"},onClick:()=>setG("agencies",[...agencies,{type:"other",name:"",phone:"",partner:!1}])},"+ Add an agency"))
    :tab==="hospitals"?r4h("div",{className:"grid gap-3"},
      r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},(c.id==="ng-lagos"?"Lagos already has "+hospOnBoard+" partner hospitals on its board. ":"")+"Partner hospitals that receive pre-alerted patients. When this centre goes live, its dispatch board starts with them. Location is optional: hospitals without one are placed near the city centre until set."),
      hosp.map((h,i)=>{const up=(k,v)=>setG("hospitals",hosp.map((x,j)=>j===i?{...x,[k]:v}:x));return r4h("div",{key:i,className:"r4-pack",style:{gridTemplateColumns:"1fr"}},
        r4h("div",{className:"r4-form"},inp("Hospital",h.name,v=>up("name",v)),inp("Area",h.area,v=>up("area",v)),
          r4h("label",{className:"r4-label"},"Level",r4h("select",{className:"r4-input",value:h.level||2,onChange:ev=>up("level",+ev.target.value)},[[1,"Level 1 · major trauma"],[2,"Level 2 · specialist"],[3,"Level 3 · general"]].map(([v,l])=>r4h("option",{key:v,value:v},l)))),
          inp("Emergency beds",h.er,v=>up("er",v),{type:"number"}),inp("ICU beds",h.icu,v=>up("icu",v),{type:"number"}),inp("Latitude, longitude",h.lat?h.lat+", "+h.lng:"",v=>{const m=v.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/);m?setG("hospitals",hosp.map((x,j)=>j===i?{...x,lat:+m[1],lng:+m[2]}:x)):up("lat","")},{ph:"optional"})),
        r4h("div",{className:"flex flex-wrap gap-2"},R4_CAPS.map(k=>{const on=(h.caps||[]).includes(k);return r4h("button",{key:k,type:"button",className:"r4-tab"+(on?" r4-tab-on":""),style:{padding:"6px 10px",fontSize:12},onClick:()=>up("caps",on?(h.caps||[]).filter(x=>x!==k):[...(h.caps||[]),k])},k)}),
          r4h("button",{type:"button",className:"r4-mini ml-auto",onClick:()=>setG("hospitals",hosp.filter((x,j)=>j!==i))},"Remove")))}),
      r4h("button",{type:"button",className:"r4-mini",style:{justifySelf:"start"},onClick:()=>setG("hospitals",[...hosp,{name:"",area:"",level:2,er:"",icu:"",caps:["general"]}])},"+ Add a hospital"))
    :tab==="languages"?r4h("div",{className:"grid gap-3"},
      r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"The languages callers in "+c.country+" speak. The Call Assistant needs a language pack for each. Add missing packs in Dispatch Centre → Call Assistant → Language packs."),
      r4h("div",{className:"r4-packs"},(g.languages||[]).map(l=>{const p=packs[l];return r4h("div",{key:l,className:"r4-pack"},r4h("b",null,R4_LANG_NAMES[l]||l,r4h("span",{className:"r4-ref",style:{fontSize:11,color:"#8A8A8A",marginLeft:6}},l)),
        r4h("span",{className:"r4-chip",style:{color:p?R4C.lemon:R4C.orange,background:(p?R4C.lemon:R4C.orange)+"22",justifySelf:"start"}},p?(p.status==="reviewed"||l==="en"?"PACK READY":"STARTER PACK"):"NEEDS A PACK"),
        r4h("button",{type:"button",className:"r4-mini",style:{justifySelf:"start",height:28},onClick:()=>setG("languages",g.languages.filter(x=>x!==l))},"Remove"))})),
      r4h("div",{className:"flex gap-2"},r4h("select",{className:"r4-input",style:{maxWidth:280},value:"",onChange:ev=>ev.target.value&&setG("languages",[...g.languages,ev.target.value]),"aria-label":"Add a language"},r4h("option",{value:""},"+ Add a language…"),Object.entries(R4_LANG_NAMES).filter(([k])=>!g.languages.includes(k)).map(([k,n])=>r4h("option",{key:k,value:k},n)))))
    :tab==="prices"?r4h("div",{className:"grid gap-3"},
      r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"Monthly prices in "+c.currency+", paid through Linilis. Type today’s exchange rate to get a starting point from the US dollar placeholders, then round them to what works locally."),
      r4h("div",{className:"r4-form"},inp("1 US dollar = how many "+c.currency+"?",g.rate,v=>setG("rate",v),{type:"number",ph:"today’s rate"}),
        r4h("div",{className:"r4-label",style:{alignSelf:"end"}},r4h("button",{type:"button",className:"r4-mini",style:{height:46},disabled:!(+g.rate>0),onClick:()=>setG("prices",Object.fromEntries(R4_PLANS.map(([k,,usd])=>[k,Math.round(usd*+g.rate/10)*10])))},"Suggest prices from the rate")),
        R4_PLANS.map(([k,l,usd])=>inp(l+" · "+c.currency+" per month (placeholder $"+usd+")",g.prices[k],v=>setG("prices",{...g.prices,[k]:v}),{type:"number"}))))
    :r4h("div",{className:"grid gap-2"},
      r4h("p",{className:"text-sm text-[#D8D8D8] m-0"},"The first five are checked from what you have entered. Tick the rest as each is done."),
      rd.items.map(([k,l,done,auto])=>r4h("label",{key:k,className:"r4-checkrow"+(done?" on":"")},
        auto?r4h("span",{className:"r4-checkdot"},done?"✓":""):r4h("input",{type:"checkbox",checked:done,onChange:ev=>setG("checks",{...g.checks,[k]:ev.target.checked})}),
        r4h("span",null,l),auto?r4h("small",null,"automatic"):null)));
  return r4h("div",{className:"r4-modal",role:"dialog","aria-modal":"true","aria-label":"Launch kit for "+c.country},
    r4h("div",{className:"r4-sheet",style:{borderColor:R4C.orange,maxWidth:900}},
      r4h("div",{className:"r4-sheet-head"},r4h("div",null,r4h("span",{className:"r4-chip",style:{color:R4C.orange,background:R4C.orange+"22"}},"LAUNCH KIT · "+(c.status==="live"?"LIVE":c.status==="ready"?"READY":"SETTING UP")),
          r4h("h2",{className:"r4-sheet-title"},r4flag(g.iso)+" "+(g.sub?g.sub+", ":"")+c.country),r4h("p",{className:"r4-muted"},c.name+" · readiness "+rd.pct+"%")),
        r4h("button",{type:"button",className:"r4-x","aria-label":"Close",onClick:onClose},"×")),
      r4h("div",{className:"r4-bar",style:{marginBottom:16}},r4h("i",{style:{width:rd.pct+"%",background:rd.pct===100?R4C.lemon:R4C.orange}})),
      r4h("div",{className:"r4-tabs"},T.map(([k,l])=>r4h("button",{key:k,type:"button",className:"r4-tab"+(tab===k?" r4-tab-on":""),onClick:()=>setTab(k)},l))),
      body,
      r4h("div",{className:"r4-form-foot",style:{marginTop:20,borderTop:"1px solid #2A2A2A",paddingTop:16}},
        msg?r4h("span",{className:"text-sm",style:{color:msg.ok?R4C.lemon:R4C.orange},role:"status"},msg.t):r4h("span",{className:"r4-muted"},isNew?"Not saved yet.":""),
        r4h("div",{className:"flex flex-wrap gap-2"},
          r4h("button",{type:"button",className:"r4-btn",disabled:busy,style:{background:"#fff"},onClick:()=>save()},isNew?"Add "+c.country:"Save"),
          !isNew&&c.status!=="live"?r4h("button",{type:"button",className:"r4-btn",disabled:busy,style:{background:rd.pct===100?R4C.lemon:"#3a3a3a",color:rd.pct===100?"#000":"#B8B8B8"},onClick:()=>{if(rd.pct<100&&!confirm(c.country+" is "+rd.pct+"% ready. Go live anyway? Callers will see "+c.short_code+" as the number to call."))return;save("live")}},"Go live"):null,
          !isNew&&c.status==="live"&&c.id!=="ng-lagos"?r4h("button",{type:"button",className:"r4-mini",style:{height:48},disabled:busy,onClick:()=>{if(confirm("Take "+c.country+" off live? Callers will see the local emergency numbers instead."))save("setting-up")}},"Pause"):null))));
}

/* ---------- Get help page: the chosen country ---------- */
function r4reachLine(def){const c=r4selCentre();if(!c||c.id==="ng-lagos")return def;return c.status==="live"?"Call or text "+c.short_code+" on any mobile network in "+c.country+". A Rescue4040 dispatcher answers at once and sends the nearest responders. Free, from any phone, with no data or app needed.":"Rescue4040 is not live in "+c.country+" yet. Use the numbers below."}
function R4HelpLocal(){r4useNet();const c=r4selCentre();if(!c||c.id==="ng-lagos")return null;const live=c.status==="live",nums=r4agencyNums(c);
  return r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-10"},
    r4h("div",{className:"rounded-2xl border-[1.5px] bg-[#111] p-6",style:{borderColor:live?R4C.lemon:R4C.orange}},
      r4h("p",{className:"r4-k",style:{color:live?R4C.lemon:R4C.orange}},r4flag(c.config.iso)+" "+c.country+(live?" · Rescue4040 is live":" · Rescue4040 is coming soon")),
      r4h("div",{className:"flex flex-wrap gap-3"},
        live?r4h("a",{href:"tel:"+c.short_code,className:"r4-btn",style:{background:R4C.red}},"Call "+c.short_code):null,
        nums.map((a,i)=>r4h("a",{key:i,href:"tel:"+a.phone.replace(/[^\d+]/g,""),className:"r4-mini",style:{height:48}},a.name+" · "+a.phone))),
      !live&&!nums.length?r4h("p",{className:"text-[#D8D8D8] m-0"},"Call your national emergency number."):null,
      r4h("p",{className:"r4-muted",style:{marginTop:12,fontSize:12}},"Wrong country? Change it in the red bar at the top of the page."))))}
