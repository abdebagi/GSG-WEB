const $=s=>document.querySelector(s);
const map=L.map('m').setView([25,45],5);
const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'© Esri'});
L.control.layers({'خريطة':osm,'أقمار صناعية':sat}).addTo(map);
let mk=null,fp=L.layerGroup().addTo(map);
const f6=n=>n.toFixed(6);
function put(lat,lon){if(mk)mk.remove();mk=L.marker([lat,lon]).addTo(map);$('#info').textContent=f6(lat)+', '+f6(lon)}
map.on('click',e=>put(e.latlng.lat,e.latlng.lng));
$('#go').onclick=()=>{const c=parseCoords($('#q').value);if(!c)return alert('صيغة الإحداثيات غير صحيحة');put(c.lat,c.lon);map.setView([c.lat,c.lon],14)};
// tabs
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.t).classList.add('on')});
// saved points
let pts=[];try{pts=JSON.parse(localStorage.getItem('pts')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('pts',JSON.stringify(pts))}catch(e){}};
function drawPts(){const ul=$('#plist');ul.innerHTML='';pts.forEach((p,i)=>{const li=document.createElement('li');li.innerHTML='<span></span><button>حذف</button>';li.firstChild.textContent=p.name+' — '+f6(p.lat)+', '+f6(p.lon);li.firstChild.onclick=()=>{put(p.lat,p.lon);map.setView([p.lat,p.lon],14)};li.lastChild.onclick=()=>{pts.splice(i,1);save();drawPts()};ul.appendChild(li)})}
$('#sv').onclick=()=>{if(!mk)return alert('اختر نقطة على الخريطة أولاً');const n=prompt('اسم النقطة؟');if(!n)return;const l=mk.getLatLng();pts.push({name:n,lat:l.lat,lon:l.lng});save();drawPts()};
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
$('#xg').onclick=()=>dl('points.geojson',JSON.stringify({type:'FeatureCollection',features:pts.map(p=>({type:'Feature',properties:{name:p.name},geometry:{type:'Point',coordinates:[p.lon,p.lat]}}))}),'application/geo+json');
$('#xc').onclick=()=>dl('points.csv','\ufeffname,lat,lon\n'+pts.map(p=>`"${p.name.replace(/"/g,'""')}",${p.lat},${p.lon}`).join('\n'),'text/csv');
drawPts();
// Sentinel-2 search (Earth Search STAC)
const d=new Date();$('#d2').value=d.toISOString().slice(0,10);d.setDate(d.getDate()-60);$('#d1').value=d.toISOString().slice(0,10);
$('#sb').onclick=async()=>{
  const b=map.getBounds(),r=$('#res');r.textContent='جارٍ البحث…';fp.clearLayers();
  try{
    const res=await fetch('https://earth-search.aws.element84.com/v1/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({collections:['sentinel-2-l2a'],bbox:[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()],datetime:$('#d1').value+'T00:00:00Z/'+$('#d2').value+'T23:59:59Z',limit:30,query:{'eo:cloud_cover':{lt:+$('#cc').value}},sortby:[{field:'properties.datetime',direction:'desc'}]})});
    if(!res.ok)throw new Error(res.status);const j=await res.json();r.innerHTML='';
    if(!j.features.length)r.textContent='لا توجد نتائج. وسّع التاريخ أو نسبة الغيوم.';
    j.features.forEach(f=>{const li=document.createElement('li');const t=f.assets.thumbnail;
      li.innerHTML=(t?`<img src="${t.href}" width="64" height="64" loading="lazy">`:'')+'<span></span>';
      li.lastChild.textContent=f.properties.datetime.slice(0,10)+' | غيوم '+Math.round(f.properties['eo:cloud_cover'])+'% | '+(f.properties['s2:mgrs_tile']||f.id);
      li.onclick=()=>{fp.clearLayers();const g=L.geoJSON(f.geometry,{style:{color:'#ffb300',weight:2}}).addTo(fp);map.fitBounds(g.getBounds())};r.appendChild(li)});
  }catch(e){r.textContent='تعذّر الاتصال: '+e.message}
};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
