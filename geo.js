// Coordinate parser: decimal "lat, lon" or DMS 25°12'17"N 55°16'15"E
function parseCoords(s){
  s=(s||'').trim();
  let m=s.match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
  if(m){const a=+m[1],b=+m[2];return ok(a,b)}
  const re=/(\d+(?:\.\d+)?)\s*°\s*(?:(\d+(?:\.\d+)?)\s*['′]\s*)?(?:(\d+(?:\.\d+)?)\s*["″]\s*)?([NSEWnsew])?/g;
  const v=[];let x;
  while((x=re.exec(s))){let d=+x[1]+(+x[2]||0)/60+(+x[3]||0)/3600;const h=(x[4]||'').toUpperCase();if(h==='S'||h==='W')d=-d;v.push({d,h})}
  if(v.length!==2)return null;
  let [p,q]=v;if(p.h==='E'||p.h==='W'||q.h==='N'||q.h==='S')[p,q]=[q,p];
  return ok(p.d,q.d);
  function ok(a,b){return Math.abs(a)<=90&&Math.abs(b)<=180?{lat:a,lon:b}:null}
}
if(typeof module!=='undefined')module.exports={parseCoords};
