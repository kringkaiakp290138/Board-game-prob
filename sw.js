/* เกาะเสี่ยงโชค: ตัวช่วยให้ติดตั้งเป็นแอปได้
   ไฟล์ของเกมดึงจากเว็บก่อนเสมอ (ได้ไฟล์ใหม่ล่าสุดทุกครั้งที่ออนไลน์) ถ้าเน็ตหลุดจึงใช้ไฟล์ที่เก็บไว้
   ไลบรารีจาก CDN ที่ระบุเวอร์ชันแน่นอน ใช้ไฟล์ที่เก็บไว้ก่อนเพื่อให้เปิดเร็ว
   ข้อมูลเกมจาก Firebase ไม่ผ่านตัวนี้ */
var CACHE='akp-app-v1';
var SHELL=['./','index.html','admin.html','host.html','guide.html','style.css','core.js','gen.js','engine.js','stage.js','scene3d.js','pwa.js',
  'manifest.json','manifest-admin.json','icon-192.png','icon-512.png','icon-admin-192.png','icon-admin-512.png'];
var CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net','www.gstatic.com'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin===self.location.origin){
    e.respondWith(fetch(req).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}return res;})
      .catch(function(){return caches.match(req,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html');});}));
    return;}
  if(CDN.indexOf(url.hostname)>=0&&/\d+\.\d+/.test(url.pathname)){
    e.respondWith(caches.match(req).then(function(m){return m||fetch(req).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}return res;});}));
  }
});
