// 삼국 386 오프라인 실행용. 판 번호가 바뀌면 새 파일을 받아 두고 다음에 열 때 새 판이 뜬다
const V='s386-66d9945f76',M='sasin-0adea84f',CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==M).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// 사신수 영상·그림(sasin/): 처음 쓸 때 통째로 받아 저장. 영상은 조각(Range)으로 달라고 하므로 저장한 것에서 잘라 206으로 준다
async function media(r){const c=await caches.open(M),u=r.url.split(/[?#]/)[0],g=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range')||''),hit=await c.match(u);
  if(!hit){if(g&&+g[1]>0)return fetch(r);const res=await fetch(u);if(res.status===200)c.put(u,res.clone()).catch(()=>{});return res;}
  if(!g)return hit;const b=await hit.blob(),a=+g[1],z=Math.min(g[2]?+g[2]:b.size-1,b.size-1);if(a>=b.size)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+b.size}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Accept-Ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  if(/\/sasin\/[^\/]+$/.test(new URL(r.url).pathname)&&new URL(r.url).origin===self.location.origin){e.respondWith(media(r).catch(()=>new Response('',{status:504})));return;}
  e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await c.match('index.html'):null);
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res;});
    if(hit){net.catch(()=>{});return hit;}return net.catch(()=>new Response('',{status:504}));}));});
