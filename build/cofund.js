/* =====================================================================
   GOVERNMENT CO-FUNDED AREAS (December 2026)
   The Relief Fund promise: for people who cannot pay, the rescue and the
   ride to hospital are always free. Where a state or local government
   co-funds the Fund, it also pays 100% of emergency treatment and family
   relief. Elsewhere it pays at the usual rates (SpacePlacers client 100%,
   member 90%, public 60%), within each category's cap.

   • Admin Portal › Price editor › "Government co-funded areas": add each
     state or LGA that has signed, with its funder, the words to look for
     in an incident address, the dates, and an optional per-case limit.
     Saved with the prices (site_prices, key "cofund"), so no new table.
   • Relief case desk: a new case is matched to an area from the incident
     address. The caseworker can confirm or change the area on the case.
   • A matched case gets 100% of the uncovered cost, capped only by the
     agreement's per-case limit (if any), not by the category caps.
   • The People who cannot pay page lists the areas live today.
   ===================================================================== */
/* the areas are saved with the prices; make sure they are loaded on every page,
   including the Dispatch Centre (where cases open) and the Relief case desk */
function r4cofundEnsure(){if(!R4PRICE.loaded&&!R4PRICE.loading&&R4NET.status!=="connecting")r4loadPrices()}
R4NET.subs.add(r4cofundEnsure);
setTimeout(r4cofundEnsure,0);
function r4cofundList(){
  r4cofundEnsure();
  const L=(R4PRICE.over&&R4PRICE.over.cofund)||[];
  return Array.isArray(L)?L.filter(a=>a&&a.id&&a.name):[]}
function r4cofundLive(a,at){
  if(!a||a.active===!1)return!1;
  const t=at||new Date().toISOString().slice(0,10);
  return(!a.from||a.from<=t)&&(!a.to||a.to>=t)}
function r4cofundById(id){return id?r4cofundList().find(a=>a.id===id)||null:null}
/* words to look for: the area's own list, or its name */
function r4cofundWords(a){return String(a.match||a.name).split(",").map(x=>x.trim().toLowerCase()).filter(x=>x.length>1)}
/* used when a case opens: the incident address picks the area */
function r4cofundMatch(address){
  const s=" "+String(address||"").toLowerCase()+" ";
  if(s.trim()==="")return"";
  const hit=r4cofundList().filter(a=>r4cofundLive(a)).find(a=>r4cofundWords(a).some(w=>s.includes(w)));
  return hit?hit.id:""}
/* the Fund's share for a case: { area, share, cap, why } or null */
function r4cofundRule(c){
  const a=r4cofundById(c&&c.cofund);
  if(!a||!r4cofundLive(a))return null;
  const lim=+a.limit>0?+a.limit:Infinity;
  return{area:a,share:1,cap:lim,why:"Government co-funded area: "+a.name+(a.funder?" ("+a.funder+")":"")+". Fund pays 100% of uncovered cost"+(lim<Infinity?", up to the agreed ₦"+lim.toLocaleString()+" per case":", with no category cap")}}

/* Relief case desk: the area on this case */
function R4CofundPick({c,set,cls}){
  r4usePrices();
  const L=r4cofundList(),a=r4cofundById(c.cofund),live=a&&r4cofundLive(a);
  return r4h("label",{className:"grid gap-1 text-xs font-semibold sm:col-span-2"},
    "Government co-funded area",
    r4h("select",{className:cls,value:c.cofund||"",onChange:ev=>set(ev.target.value)},
      r4h("option",{value:""},L.length?"Not in a co-funded area":"No co-funded areas yet (add them in the Price editor)"),
      L.map(x=>r4h("option",{key:x.id,value:x.id},x.name+(x.funder?" · "+x.funder:"")+(r4cofundLive(x)?"":" (not active today)")))),
    r4h("small",{className:"font-normal",style:{color:live?"#BCED09":"#8A8A8A"}},
      live?"Treatment and relief are paid in full here, under the co-funding agreement.":
      a?"This agreement is not active today, so the usual rates apply.":
      "Usual rates apply. Pick an area if the incident happened inside one."))}

/* Price editor: the list of areas */
function R4CofundEditor({list,onChange}){
  const L=Array.isArray(list)?list:[];
  const upd=(i,k,v)=>onChange(L.map((x,j)=>j===i?{...x,[k]:v}:x));
  const add=()=>onChange([...L,{id:"cf-"+Date.now().toString(36),name:"",kind:"State",funder:"",match:"",from:new Date().toISOString().slice(0,10),to:"",limit:"",active:!0}]);
  const del=i=>onChange(L.filter((_,j)=>j!==i));
  const inp=(i,k,ph,type)=>r4h("input",{className:"r4-input",type:type||"text",placeholder:ph,value:L[i][k]??"",onChange:ev=>upd(i,k,type==="number"?(ev.target.value===""?"":+ev.target.value):ev.target.value)});
  return r4h("div",{className:"r4-sheet",style:{borderColor:"#F05D5E",maxWidth:"none",marginTop:16}},
    r4h("h2",{className:"text-xl mb-1"},"Government co-funded areas"),
    r4h("p",{className:"r4-muted",style:{fontSize:13,marginTop:0}},"States and LGAs that co-fund the Relief Fund. People who cannot pay in these areas get 100% of their emergency treatment and family relief paid, not only the rescue. The Relief case desk matches each new case to an area from the incident address, and the public page lists the areas that are active today."),
    L.length?null:r4h("p",{className:"m-0 text-[#D8D8D8]",style:{fontSize:14}},"No area has co-funded yet. Add the first one when an agreement is signed."),
    ...L.map((a,i)=>r4h("div",{key:a.id,className:"p-4 rounded-2xl border border-[#2A2A2A]",style:{marginTop:12}},
      r4h("div",{className:"r4-form r4-form-3"},
        r4h("label",{className:"r4-label"},"State or LGA",inp(i,"name","e.g. Lagos State")),
        r4h("label",{className:"r4-label"},"Level",r4h("select",{className:"r4-input",value:a.kind||"State",onChange:ev=>upd(i,"kind",ev.target.value)},["State","LGA","Federal programme","Other"].map(x=>r4h("option",{key:x},x)))),
        r4h("label",{className:"r4-label"},"Funder",inp(i,"funder","e.g. Lagos State Ministry of Health")),
        r4h("label",{className:"r4-label"},"Words to find in an address",inp(i,"match","e.g. Lagos, Ikeja, Lekki"),r4h("small",{className:"r4-muted",style:{fontSize:11}},"Separate with commas. Leave empty to use the name.")),
        r4h("label",{className:"r4-label"},"From",inp(i,"from","","date")),
        r4h("label",{className:"r4-label"},"Until (optional)",inp(i,"to","","date")),
        r4h("label",{className:"r4-label"},"Limit per case (₦, optional)",inp(i,"limit","No limit","number")),
        r4h("label",{className:"r4-label",style:{flexDirection:"row",alignItems:"center",gap:8}},r4h("input",{type:"checkbox",checked:a.active!==!1,onChange:ev=>upd(i,"active",ev.target.checked)}),"Active"),
        r4h("div",{className:"r4-label",style:{justifyContent:"flex-end"}},r4h("button",{type:"button",className:"r4-mini",style:{height:44},onClick:()=>del(i)},"Remove this area"))))),
    r4h("div",{style:{marginTop:12}},r4h("button",{type:"button",className:"r4-mini",style:{height:44},onClick:add},"+ Add a co-funded area")))}

/* People who cannot pay page: where treatment is paid in full today */
function R4CofundPublic(){
  r4usePrices();
  const L=r4cofundList().filter(a=>r4cofundLive(a)),C="#F05D5E";
  return r4h("section",{className:"border-b border-[#2A2A2A]"},r4h("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 py-14"},
    e.jsx(jd,{color:C,children:"Government co-funding"}),
    r4h("h2",{className:"text-3xl sm:text-5xl tracking-tight mt-3 mb-4"},"Where treatment is paid in full."),
    r4h("p",{className:"text-[#B8B8B8] mb-6",style:{maxWidth:760}},"Everywhere we operate, the rescue and the ride to hospital are free for anyone who cannot pay. In the areas below, a state or local government co-funds the Relief Fund, so emergency hospital treatment and relief support for the family are paid in full too. Elsewhere, the Fund pays them at agreed partner rates, as far as it allows."),
    L.length?r4h("div",{className:"grid sm:grid-cols-3 gap-4 mb-6"},L.map(a=>r4h("div",{key:a.id,className:"p-5 rounded-2xl bg-[#111] border",style:{borderColor:C}},
      r4h("p",{className:"r4-k",style:{color:C,marginBottom:4}},a.kind||"Area"),r4h("h3",{className:"text-lg mb-1"},a.name),
      a.funder?r4h("p",{className:"text-[#B8B8B8] text-sm m-0"},"Co-funded by "+a.funder):null))):
      r4h("div",{className:"p-5 rounded-2xl bg-[#111] border border-[#2A2A2A] mb-6"},r4h("p",{className:"m-0 text-[#D8D8D8]"},"No state or local government has co-funded the Fund yet. We are inviting them now, and each one will be listed here the day its agreement starts.")),
    r4h("a",{href:jt("cover-government"),className:"inline-flex items-center h-11 px-5 rounded-xl border border-[#2A2A2A] hover:border-[#F05D5E] text-white font-bold no-underline"},"For governments: co-fund the Relief Fund")))}
