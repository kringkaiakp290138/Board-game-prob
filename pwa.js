/* ติดตั้งเป็นแอปบนมือถือหรือคอมพิวเตอร์ ไม่ต้องผ่าน Play Store หรือ App Store
   Android และคอมพิวเตอร์ (Chrome, Edge): กดปุ่ม ติดตั้งแอป แล้วกดยืนยัน
   iPhone และ iPad (Safari): ไม่มีปุ่มติดตั้งอัตโนมัติ ปุ่มนี้จะบอกวิธีเพิ่มไปยังหน้าจอโฮม */
(function(){
  'use strict';
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(function(){});
  var btn=document.getElementById('pwaBtn');if(!btn)return;
  var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(standalone||location.protocol==='file:')return;
  var deferred=null,ua=navigator.userAgent||'',ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  btn.hidden=false;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;btn.hidden=false;});
  window.addEventListener('appinstalled',function(){btn.hidden=true;deferred=null;});
  btn.addEventListener('click',function(){
    if(deferred){var d=deferred;deferred=null;d.prompt();if(d.userChoice)d.userChoice.then(function(r){if(r&&r.outcome==='accepted')btn.hidden=true;});return;}
    help();});
  function help(){
    var old=document.getElementById('pwaHelp');if(old){old.remove();return;}
    var steps=ios?['เปิดหน้านี้ด้วย Safari (ถ้าเปิดจากไลน์ ให้กดเมนูแล้วเลือก เปิดใน Safari ก่อน)','กดปุ่มแชร์ (รูปสี่เหลี่ยมมีลูกศรชี้ขึ้น) ที่แถบด้านล่างหรือด้านบน','เลื่อนหาแล้วกด เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)','กด เพิ่ม ไอคอนจะอยู่บนหน้าจอเหมือนแอปทั่วไป']:
      ['เปิดหน้านี้ด้วย Chrome หรือ Edge (ถ้าเปิดจากไลน์ ให้กดเมนูแล้วเลือก เปิดในเบราว์เซอร์ก่อน)','กดเมนู ⋮ มุมขวาบน','เลือก ติดตั้งแอป หรือ เพิ่มไปยังหน้าจอหลัก','กด ติดตั้ง ไอคอนจะอยู่บนหน้าจอเหมือนแอปทั่วไป'];
    var d=document.createElement('div');d.id='pwaHelp';d.setAttribute('role','dialog');d.setAttribute('aria-label','วิธีติดตั้งแอป');
    d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
    var box=document.createElement('div');box.style.cssText='background:#fff;color:#3E2723;border-radius:18px;padding:18px 20px;max-width:420px;width:100%;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:17px;line-height:1.5';
    var h=document.createElement('h2');h.textContent='ติดตั้งเป็นแอป';h.style.cssText='margin:0 0 8px;font-size:22px';box.appendChild(h);
    var ol=document.createElement('ol');ol.style.cssText='margin:0 0 12px;padding-left:22px';steps.forEach(function(s){var li=document.createElement('li');li.textContent=s;li.style.margin='4px 0';ol.appendChild(li);});box.appendChild(ol);
    var p=document.createElement('p');p.textContent='ไม่ต้องผ่าน Play Store หรือ App Store ใช้พื้นที่น้อย เปิดแล้วได้เวอร์ชันล่าสุดเสมอ (ต้องต่ออินเทอร์เน็ตตอนเล่น)';p.style.cssText='margin:0 0 12px;font-size:15px;color:#6D4C41';box.appendChild(p);
    var c=document.createElement('button');c.type='button';c.textContent='เข้าใจแล้ว';c.className='main';c.onclick=function(){d.remove();};box.appendChild(c);
    d.appendChild(box);d.onclick=function(e){if(e.target===d)d.remove();};document.body.appendChild(d);}
})();
