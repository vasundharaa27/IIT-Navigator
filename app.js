const $=id=>document.getElementById(id);
const say=t=>$("status").textContent=t;
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let mode=Live;
const chosen=()=>PLACES[$("to").value-1];

// Select a destination and remember it
function pick(id){
  $("to").value=id; store.set("recent",[id,...store.get("recent",[]).filter(x=>x!==id)].slice(0,3)); recent();
}
function button(p){const b=document.createElement("button");b.className="item";b.textContent=`${p.id}. ${p.name}`;b.onclick=()=>{pick(p.id);mode.show(p);};return b;}
function recent(){const r=store.get("recent",[]);$("recent").replaceChildren();if(r.length){$("recent").innerHTML="<h2>Recent</h2>";$("recent").append(...r.map(i=>button(PLACES[i-1])));}}
function list(){
  const q=$("search").value.toLowerCase(),box=$("list");box.replaceChildren();
  for(const cat of new Set(PLACES.map(p=>p.cat))){
    const m=PLACES.filter(p=>p.cat===cat&&p.name.toLowerCase().includes(q)); if(!m.length)continue;
    const h=document.createElement("h2");h.textContent=cat;box.append(h,...m.map(button));
  }
  if(!box.children.length)box.textContent="No places match. Try a shorter name.";
}
function setMode(plan){
  mode=plan?Plan:Live; $("plan").hidden=!plan;$("live").hidden=plan;$("planTools").hidden=!plan;
  $("mPlan").classList.toggle("on",plan);$("mLive").classList.toggle("on",!plan);
  if(plan){Plan.fit();if(!Plan.overlay)say("Blueprint image not found. Load it below.");}else Live.map.invalidateSize();
}
$("from").add(new Option("My live location","gps"));
for(const p of PLACES){$("from").add(new Option(p.name,p.id));$("to").add(new Option(p.name,p.id));}
$("mLive").onclick=()=>setMode(false);$("mPlan").onclick=()=>setMode(true);
$("go").onclick=()=>{const f=$("from").value;mode.navigate(f==="gps"?f:+f,+$("to").value);};
$("reset").onclick=()=>{Live.reset();Plan.reset();say("Navigation cleared.");};
$("locate").onclick=()=>{setMode(false);Live.watch();};
$("theme").onclick=()=>{const d=document.body.classList.toggle("dark");$("theme").textContent=d?"Light mode":"Dark mode";store.set("dark",d);};
if(store.get("dark",false))$("theme").click();
$("search").oninput=list;
$("edit").onchange=()=>{Plan.last=null;Plan.ends=[];Plan.draw();};
$("newPath").onclick=()=>{Plan.last=null;say("Click to start a new walkway.");};
$("img").onchange=e=>e.target.files[0]&&Plan.image(URL.createObjectURL(e.target.files[0]));
$("export").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(Plan.data)],{type:"application/json"}));a.download="blueprint-data.json";a.click();};
list();recent();Live.init();Plan.init();
