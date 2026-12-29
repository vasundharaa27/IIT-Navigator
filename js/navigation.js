// Distance in metres between two [lat,lng] points
const meters=(a,b)=>L.latLng(a).distanceTo(b);
const summary=m=>`${m<1000?Math.round(m)+" m":(m/1000).toFixed(2)+" km"}, about ${Math.max(1,Math.round(m/78))} min on foot`;

// Real pedestrian route on OpenStreetMap paths (public OSRM demo server)
async function footRoute(a,b){
  const r=await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`);
  const d=await r.json(); if(d.code!=="Ok") throw new Error("No walking route");
  return {line:d.routes[0].geometry.coordinates.map(c=>[c[1],c[0]]),distance:d.routes[0].distance};
}

// Dijkstra's shortest path over the walkway graph you draw on the blueprint
function shortestPath(nodes,edges,s,t){
  const d=nodes.map(()=>Infinity),prev=[],open=new Set(nodes.keys()); d[s]=0;
  while(open.size){
    let u; for(const i of open) if(u===undefined||d[i]<d[u]) u=i;
    if(u===t||d[u]===Infinity) break; open.delete(u);
    for(const [a,b] of edges){
      const v=a===u?b:b===u?a:null; if(v===null) continue;
      const n=d[u]+Math.hypot(nodes[u][0]-nodes[v][0],nodes[u][1]-nodes[v][1]);
      if(n<d[v]){d[v]=n;prev[v]=u;}
    }
  }
  if(d[t]===Infinity) return null;
  const path=[t]; while(path[0]!==s) path.unshift(prev[path[0]]);
  return {path:path.map(i=>nodes[i]),length:d[t]};
}
