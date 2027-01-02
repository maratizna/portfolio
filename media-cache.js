// Generated from the local portfolio media. Leave HTML, scripts and data on the network.
const files={
  "assets/print/fast/vesna-star.webp": "3752a03c3518f99f",
  "assets/print/fast/ice-fire.webp": "76f616a884d0e654",
  "assets/print/fast/debuts-show.webp": "4b47419f4fc26f80",
  "assets/cases/gala25.jpg": "19f7949da7f899eb",
  "assets/cases/lavash.jpeg": "22feabbd181d24a3",
  "assets/cases/concert24.jpg": "078953cb5d7ac02a",
  "assets/print/fast/debut-socfac24.webp": "f5cd5a48583f53e7",
  "assets/cases/report25.jpg": "fa7f954bc94a0e38",
  "assets/cases/parody25.jpg": "a6d0d9ccadbec37e",
  "assets/print/fast/animation-gold.webp": "a223c09ec5f89ce2",
  "assets/print/fast/debut-animation.webp": "11b1401db1a06589",
  "assets/cases/site-socgumsu.jpg": "22f4f4088930f43c",
  "assets/cases/site-vesna24.jpg": "fa64a3c74f74ee25",
  "assets/cases/site-vesna25.jpg": "91880ca7f8e65fb3",
  "assets/cases/site-gala25.jpg": "31110351418264a1",
  "assets/cases/site-festival24.jpg": "0cee1ff9a578c59e",
  "assets/cases/site-soblazn25.jpg": "610a551ca13d1a49",
  "assets/cases/site-hotels25.jpg": "59664a7ca3fad45e",
  "assets/cases/site-catalog26.jpg": "23c0a5b0b00564ec",
  "assets/print/fast/image16.webp": "a6b21cd4388e4176",
  "assets/print/fast/image14.webp": "44128df166f59bf9",
  "assets/print/fast/image13.webp": "39c4fa64da044118",
  "assets/print/fast/image9.webp": "a32b45de174f2117",
  "assets/print/fast/image10.webp": "9bb910494c616dc8",
  "assets/print/fast/image7.webp": "2c94443b597a00b2",
  "assets/print/fast/image19.webp": "aa3da08d169f9146",
  "assets/print/fast/image22.webp": "83e6f95d75d8c676",
  "assets/print/fast/image20.webp": "b816602083b1f9ef",
  "assets/print/fast/image24.webp": "0557d12fe3ff4f7d",
  "assets/print/fast/image23.webp": "59170c3c2edc5958",
  "assets/print/fast/image17.webp": "9401205f1bd3c703",
  "assets/print/fast/image29.webp": "a223c09ec5f89ce2",
  "assets/print/fast/image30.webp": "08baed0422cf0320",
  "assets/print/fast/image32.webp": "5dff5fada54c9dc1",
  "assets/print/fast/image33.webp": "87ca484b82f3a5fd",
  "assets/print/screens/catalog26.jpg": "2a01f2ac582c269b",
  "assets/print/screens/festival24.jpg": "19978ba5990545d8",
  "assets/print/screens/hotels25.jpg": "95a100c45ee1c7e2",
  "assets/print/screens/site-gala25.jpg": "08f97da9100f46d7",
  "assets/print/screens/site-vesna25.jpg": "f36f16da91003da0",
  "assets/print/screens/soblazn25.jpg": "c42233c3505894c2",
  "assets/print/screens/socgumsu.jpg": "c46e5fefabfd0cca",
  "assets/print/screens/vesna24.jpg": "d658d6e35fc6883d",
  "assets/print/folder-128.png": "6cd04038e94330c1",
  "assets/print/windows-256.png": "1d27bd90af848edb",
  "assets/print/cursor-128.png": "d756159e1b24603f",
  "assets/print/cursor-32.png": "4f1e5951eb16be18",
  "assets/print/cursor-16.png": "fcda81c7d36864b1",
  "assets/print/clay.webp": "9c46efd997d4778a",
  "assets/print/lift.webp": "f2110a3c36e4ff9c",
  "assets/print/GolosText-VariableFont_wght.ttf": "e16aabbad7f1b1aa",
  "assets/print/DelaGothicOne-web.woff2": "cd605f8dc0fdd24a"
};
const store='marat-portfolio-media-v1';
const keys=new Map(Object.entries(files).map(([path,hash])=>{
  const url=new URL(path,self.registration.scope).href;
  return [url,url+'?content='+hash];
}));
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  const cache=await caches.open(store);
  const keep=new Set(keys.values());
  for(const request of await cache.keys())if(!keep.has(request.url))await cache.delete(request);
})()));
async function media(request){
  const key=keys.get(request.url);
  const cache=await caches.open(store).catch(()=>null);
  const hit=await cache?.match(key).catch(()=>null);
  if(hit)return hit;
  const fresh=await fetch(request);
  if(cache&&fresh.status===200&&/^(image|font|application\/font)/.test(fresh.headers.get('content-type')||'')){
    await cache.put(key,fresh.clone()).catch(()=>{});
  }
  return fresh;
}
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method==='GET'&&keys.has(r.url)&&!r.headers.has('range'))event.respondWith(media(r));
});
