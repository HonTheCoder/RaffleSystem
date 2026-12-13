import { readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const root=join(process.cwd(),'dist');
const files=[];
function walk(path){for(const item of readdirSync(path,{withFileTypes:true})){const full=join(path,item.name);if(item.isDirectory())walk(full);else if(item.isFile()&&item.name!=='sw.js')files.push('/'+relative(root,full).split('\\').join('/'));}}
walk(root);
const core=files.filter(f=>f==='/index.html'||f==='/manifest.webmanifest'||f==='/favicon.svg'||f.startsWith('/assets/')||f.startsWith('/icons/'));
const requiredMedia=['/models/PULLTHELEVER-Host-3-Dances.glb','/models/FAIRDRAW-Host-Free-Rigged.glb','/audio/drum-to-suspense-15s.mp3','/audio/drum-final-cymbal.mp3','/audio/tada-fanfare.mp3','/audio/winner-upbeat.mp3','/audio/ui-click.mp3'];
for(const asset of requiredMedia){if(!files.includes(asset))throw new Error('Required offline asset missing: '+asset)}
const media=requiredMedia;
const source=`/* Auto-generated from the actual production assets by scripts/generate-offline.mjs. */
const CACHE='pullthelever-offline-v27';
const CORE=${JSON.stringify(core)};
const MEDIA=${JSON.stringify(media)};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Require every bundled audio and 3D asset needed by the live draw.
 // If any is unavailable, installation must fail rather than falsely claim
 // full offline readiness. A future online visit can retry the install.
 await cache.addAll(CORE);
 await Promise.all(MEDIA.map(asset=>cache.add(asset)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('pullthelever-offline-')&&k!==CACHE).map(k=>caches.delete(k)));
 const cache=await caches.open(CACHE);const keep=new Set([...CORE,...MEDIA]);for(const request of await cache.keys())if(!keep.has(new URL(request.url).pathname))await cache.delete(request);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='CHECK_OFFLINE'||!event.ports?.[0])return;
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);const results=await Promise.all([...CORE,...MEDIA].map(path=>cache.match(path)));event.ports[0].postMessage({ready:results.every(Boolean)});})());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||url.pathname==='/sw.js')return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cacheKey=req.mode==='navigate'?'/index.html':url.pathname;
  const cached=await cache.match(cacheKey);
  const range=req.headers.get('range');
  if(cached&&range&&/\\.(mp3|m4a|wav|ogg|aac|flac|glb)$/i.test(url.pathname)){
   const bytes=await cached.arrayBuffer();const match=/^bytes=(\\d+)-(\\d*)$/.exec(range);
   if(match){const start=Number(match[1]);const end=match[2]?Math.min(Number(match[2]),bytes.byteLength-1):bytes.byteLength-1;
    if(start<bytes.byteLength&&end>=start){const headers=new Headers(cached.headers);headers.set('Content-Range',\`bytes \${start}-\${end}/\${bytes.byteLength}\`);headers.set('Content-Length',String(end-start+1));headers.set('Accept-Ranges','bytes');return new Response(bytes.slice(start,end+1),{status:206,statusText:'Partial Content',headers});}
   }
  }
  if(cached)return cached;
  try{const fresh=await fetch(req);if(fresh.ok&&fresh.type==='basic'&&!range&&url.pathname!=='/sw.js')await cache.put(cacheKey,fresh.clone());return fresh;}
  catch{return req.mode==='navigate'?(await cache.match('/index.html')||Response.error()):Response.error()}
 })());
});`;
writeFileSync(join(root,'sw.js'),source);
console.log(`Offline service worker generated: ${core.length} core files, ${media.length} bundled media files.`);
