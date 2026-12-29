const Live={found:{},me:null,acc:999,line:null,target:null,last:0,
 init(){
  this.map=L.map("live").setView([22.319,87.3095],15);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(this.map);
  this.layer=L.layerGroup().addTo(this.map); this.load();
 },
 // Match each campus place to a named OpenStreetMap feature
 async load(){
  try{
   const q='[out:json][timeout:25];nwr["name"](around:2200,22.319,87.3095);out center;';
   const d=await (await fetch("https://overpass-api.de/api/interpreter?data="+encodeURIComponent(q))).json();
   for(const p of PLACES){
    const e=d.elements.find(e=>p.re.test(e.tags.name));
    if(e) this.add(p,[e.lat??e.center.lat,e.lon??e.center.lon],"OpenStreetMap: "+e.tags.name);
   }
   say(`Found ${Object.keys(this.found).length} of ${PLACES.length} places. Check pins on site.`);
  }catch{say("Couldn't load campus places. Reload to retry, or pick a destination and click the map to pin it.");}
  const saved=store.get("pins",{}); for(const id in saved) this.add(PLACES[id-1],saved[id],"Pinned by you");
  this.map.on("click",e=>{
   const p=chosen(); if(!p||this.found[p.id]) return;
   const s=store.get("pins",{}); s[p.id]=[e.latlng.lat,e.latlng.lng]; store.set("pins",s); this.add(p,s[p.id],"Pinned by you");
  });
 },
 add(p,pos,source){
  this.found[p.id]=pos;
  L.marker(pos,{title:p.name}).addTo(this.layer).bindPopup(`<b>${p.id}. ${p.name}</b><br>${p.cat}<br><small></small>`)
   .on("popupopen",e=>e.popup.getElement().querySelector("small").textContent=source).on("click",()=>pick(p.id));
 },
 show(p){const c=this.found[p.id]; c?this.map.setView(c,17):say(`${p.name} isn't mapped yet. Click its spot on the map to pin it.`);},
 // Live GPS: keeps watching and updates the route while you walk
 watch(){
  if(this.id!==undefined){if(this.me)this.map.setView(this.me,18);return;}
  if(!navigator.geolocation) return say("This browser has no GPS support.");
  this.id=navigator.geolocation.watchPosition(g=>{
   const first=!this.me; this.me=[g.coords.latitude,g.coords.longitude]; this.acc=g.coords.accuracy;
   this.dot??=L.circleMarker(this.me,{radius:8,color:"#fff",fillColor:"#1677ff",fillOpacity:1}).addTo(this.map);
   this.ring??=L.circle(this.me,{radius:this.acc,weight:1}).addTo(this.map);
   this.dot.setLatLng(this.me); this.ring.setLatLng(this.me).setRadius(this.acc);
   if(first)this.map.setView(this.me,17); this.progress();
  },e=>{navigator.geolocation.clearWatch(this.id);this.id=undefined;say(e.code===1?"Location is blocked. Allow it in browser settings or choose a starting place.":"No GPS signal. Move outdoors and try again.");},{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
 },
 async navigate(from,to){
  const end=this.found[to]; if(!end) return this.show(PLACES[to-1]);
  if(from==="gps"){this.target=to; if(!this.me){this.watch();return say("Waiting for your GPS position…");}}
  else this.target=null;
  const start=from==="gps"?this.me:this.found[from];
  if(!start) return say("The starting place isn't pinned yet.");
  const request=this.request=(this.request||0)+1;
  try{
   const r=await footRoute(start,end); if(request!==this.request) return;
   this.line?.remove(); this.route=r; this.line=L.polyline(r.line,{color:"#4b3fd1",weight:6}).addTo(this.map);
   if(!this.following)this.map.fitBounds(this.line.getBounds(),{padding:[40,40]});
   this.following=from==="gps"; say(summary(r.distance));
  }catch{say("Couldn't get a walking route. Check your connection and try again.");}
 },
 // Remaining distance, arrival, and rerouting when you leave the path
 progress(){
  if(!this.target) return;
  if(!this.line) {if(Date.now()-this.last>10000){this.last=Date.now();this.navigate("gps",this.target);}return;}
  if(meters(this.me,this.found[this.target])<20&&this.acc<30){say("You have arrived.");this.target=null;this.following=false;return;}
  const pts=this.route.line,d=pts.map(p=>meters(this.me,p)),i=d.indexOf(Math.min(...d));
  // distance to the nearest route vertex; long straight segments may trigger an extra reroute
  if(d[i]>40&&this.acc<40&&Date.now()-this.last>10000){this.last=Date.now();return this.navigate("gps",this.target);}
  let left=d[i]; for(let k=i+1;k<pts.length;k++)left+=meters(pts[k-1],pts[k]);
  this.map.panTo(this.me); say(summary(left)+" remaining");
 },
 reset(){this.line?.remove();this.line=this.target=null;this.following=false;this.request=(this.request||0)+1;}
};
