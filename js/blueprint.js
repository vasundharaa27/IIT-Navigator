const Plan={data:{places:{},nodes:[],edges:[],scale:null},last:null,ends:[],
 async init(){
  this.map=L.map("plan",{crs:L.CRS.Simple,minZoom:-4}); this.map.setView([0,0],0); this.layer=L.layerGroup().addTo(this.map);
  try{const r=await fetch("data/blueprint-data.json"); if(r.ok)this.data=await r.json();}catch{}
  this.data=store.get("plan",this.data); this.image("assets/campus-blueprint.webp");
  this.map.on("click",e=>this.click([e.latlng.lat,e.latlng.lng]));
 },
 // Uses the image's own pixel size, so proportions are never distorted
 image(src){
  const i=new Image();
  i.onload=()=>{this.overlay?.remove();this.bounds=[[0,0],[i.height,i.width]];this.overlay=L.imageOverlay(src,this.bounds).addTo(this.map);this.fit();this.draw();};
  i.src=src;
 },
 fit(){this.map.invalidateSize(); if(this.bounds)this.map.fitBounds(this.bounds);},
 save(){store.set("plan",this.data);this.draw();},
 click(pt){
  const mode=$("edit").value,D=this.data; if(!mode||!this.overlay) return;
  if(mode==="place"){const p=chosen(); if(!p)return say("Choose a destination first."); D.places[p.id]=pt;}
  if(mode==="path"){
   let n=D.nodes.findIndex(q=>this.map.latLngToContainerPoint(q).distanceTo(this.map.latLngToContainerPoint(pt))<12);
   if(n<0)n=D.nodes.push(pt)-1;
   if(this.last!==null&&this.last!==n)D.edges.push([this.last,n]); this.last=n;
  }
  if(mode==="scale"){
   this.ends.push(pt);
   if(this.ends.length===2){const m=Number(prompt("Real distance between these points, in metres (measured):"));
    const px=Math.hypot(this.ends[0][0]-this.ends[1][0],this.ends[0][1]-this.ends[1][1]); if(m>0&&px)D.scale=m/px; this.ends=[];}
  }
  this.save();
 },
 draw(){
  this.layer.clearLayers();
  if($("edit").value==="path")for(const [a,b] of this.data.edges)L.polyline([this.data.nodes[a],this.data.nodes[b]],{color:"#e0662b"}).addTo(this.layer);
  for(const id in this.data.places){const p=PLACES[id-1];
   L.marker(this.data.places[id],{title:p.name,icon:L.divIcon({className:"",html:`<button class="primary">${id}</button>`})}).addTo(this.layer).bindPopup(`<b>${p.name}</b><br>${p.cat}`).on("click",()=>pick(p.id));}
 },
 show(p){const c=this.data.places[p.id]; c?this.map.setView(c,Math.max(this.map.getZoom(),0)):say(`To mark ${p.name}, set Blueprint setup to "Place the destination" and click it.`);},
 navigate(from,to){
  const D=this.data,a=D.places[from],b=D.places[to];
  if(from==="gps")return say("The blueprint has no GPS alignment. Choose a starting place, or use Live map.");
  if(!a||!b||!D.nodes.length)return say("Mark both places and draw walkways first.");
  const near=p=>D.nodes.reduce((best,q,i)=>Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(D.nodes[best][0]-p[0],D.nodes[best][1]-p[1])?i:best,0);
  const r=shortestPath(D.nodes,D.edges,near(a),near(b)); if(!r)return say("These walkways aren't connected yet.");
  this.line?.remove(); this.line=L.polyline(r.path,{color:"#4b3fd1",weight:6}).addTo(this.map); this.map.fitBounds(this.line.getBounds());
  say(D.scale?summary(r.length*D.scale)+" along walkways":"Route shown. Set the scale to see distance and time.");
 },
 reset(){this.line?.remove();this.ends=[];this.last=null;}
};
