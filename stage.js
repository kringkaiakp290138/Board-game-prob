/* เกาะเสี่ยงโชค: หน้าจอเกมที่จอฉายและมือถือนักเรียนใช้ร่วมกัน (กระดาน 3 มิติ หรือ 2 มิติ ป้ายประกาศ อันดับ และสถานะตา) */
(function(g){
'use strict';
var AKP=g.AKP,E=AKP.esc,sfx=AKP.sfx;
var CSS='.stg{position:relative;overflow:hidden;background:#7fd3f7}'+
'.stg-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}'+
'.stg-2d{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#BDEBFF,#5CC8F0)}'+
'.stg-g2{position:relative;height:96%;aspect-ratio:1;max-width:96%}'+
'.stg-t2{position:absolute;width:8.6%;height:8.6%;border-radius:5px;border:2px solid;display:flex;align-items:center;justify-content:center;font-size:clamp(7px,1.6vh,11px);font-weight:600;line-height:1;text-align:center;overflow:hidden;color:#12284A}'+
'.stg-t2 u{position:absolute;left:0;right:0;bottom:0;height:28%;text-decoration:none}'+
'.stg-mid{position:absolute;left:12%;top:12%;right:12%;bottom:12%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--display);font-weight:700;color:#12284A;font-size:clamp(14px,3vh,24px);text-align:center}'+
'.stg-k2{position:absolute;width:4%;height:4%;margin:-2% 0 0 -2%;border-radius:50%;border:2px solid #12284A;transition:left .2s,top .2s;z-index:1}'+
'.stg-k2.act{width:5.6%;height:5.6%;margin:-2.8% 0 0 -2.8%;z-index:3;box-shadow:0 0 0 3px #fff}'+
'.stg-dice{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:12px;z-index:4}'+
'.stg-die{width:58px;height:58px;border-radius:13px;border:3px solid #12284A;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:7px;box-shadow:0 5px 0 #12284A}'+
'.stg-die i{width:10px;height:10px;border-radius:50%;background:#12284A;align-self:center;justify-self:center}'+
'.stg-die.roll{animation:stgroll .16s linear infinite}@keyframes stgroll{0%{transform:rotate(-14deg)}50%{transform:rotate(14deg) translateY(-12px)}100%{transform:rotate(-14deg)}}'+
'.stg-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.7);font-weight:600;z-index:4}'+
'.stg-say{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(18,40,74,.88);color:#fff;border-radius:12px;padding:6px 12px;font-size:15px;font-weight:500;text-align:center;min-height:34px;display:flex;align-items:center;justify-content:center;z-index:3}'+
'.stg-banner{position:absolute;left:50%;top:16%;transform:translate(-50%,-50%) scale(0);background:var(--sun);color:var(--ink);border:4px solid var(--ink);border-radius:18px;padding:8px 20px;font-family:var(--display);font-weight:700;font-size:clamp(18px,3.4vw,30px);white-space:nowrap;box-shadow:0 6px 0 var(--ink);pointer-events:none;text-align:center;z-index:5;max-width:92%}'+
'.stg-banner small{display:block;font-size:.55em;font-weight:500;white-space:normal}'+
'.stg-banner.show{animation:stgpop 2.2s cubic-bezier(.2,1.4,.4,1) forwards}@keyframes stgpop{0%{transform:translate(-50%,-50%) scale(0)}14%{transform:translate(-50%,-50%) scale(1.1)}22%,84%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-50%) scale(0)}}'+
'.float,.stg-float{position:absolute;transform:translate(-50%,-50%);font-family:var(--display);font-weight:700;font-size:20px;white-space:nowrap;pointer-events:none;text-shadow:-2px -2px 0 #12284A,2px -2px 0 #12284A,-2px 2px 0 #12284A,2px 2px 0 #12284A;animation:stgrise 1.6s ease-out forwards;z-index:2}'+
'.float.big{font-size:34px;animation-duration:1.3s}'+
'@keyframes stgrise{0%{opacity:0;margin-top:10px}12%{opacity:1}75%{opacity:1}100%{opacity:0;margin-top:-60px}}'+
'.rk{display:grid;grid-template-columns:22px 16px 1fr auto;gap:5px 8px;align-items:center;font-variant-numeric:tabular-nums}'+
'.rk .h{font-size:13px;color:var(--muted)}.rk .r{text-align:right;font-weight:600}.rk .dot{width:15px;height:15px;border-radius:50%;border:2px solid var(--ink)}'+
'.rk .out{color:var(--muted);text-decoration:line-through}.rk .act{font-weight:700}.rk .me{background:#FFF3C4;border-radius:6px}.rk .off{opacity:.55}'+
'.rk .sub{display:block;font-size:12px;color:var(--muted);font-weight:400}'+
'.tp-oc{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.tp-oc span{border:1.5px solid var(--line);border-radius:8px;padding:2px 7px;font-size:14px;background:#fff}.tp-oc span.f{background:#C8F7DC;border-color:var(--go-deep);font-weight:700}'+
'.tp-ch{display:grid;grid-template-columns:1fr 1fr;gap:6px}.tp-ch span{border:2px solid var(--line);border-radius:10px;padding:6px;text-align:center;font-weight:600;font-size:18px;background:#fff}.tp-ch span.right{background:var(--go);color:#fff;border-color:var(--go)}.tp-ch span.wrong{background:#FDE7E7;border-color:var(--bad)}'+
'@media (prefers-reduced-motion:reduce){.stg-die.roll{animation:none}}';
(function(){var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);})();
function rnd6(){return 1+Math.floor(Math.random()*6);}
function pip(n,rolling){var on={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n]||[],c='';for(var i=0;i<9;i++)c+=on.indexOf(i)>=0?'<i></i>':'<span></span>';return '<div class="stg-die'+(rolling?' roll':'')+'">'+c+'</div>';}
function cell2(i){var s=10;i=((i%40)+40)%40;var c=i<=s?[s-i,s]:(i<=2*s?[0,2*s-i]:(i<=3*s?[i-2*s,0]:[s,i-3*s]));return [c[0]*9.1+.3,c[1]*9.1+.3];}

/* ช่วงที่กล้องซูมเข้าใกล้ช่องที่หมากหยุด (ลุ้นโชค ซื้อที่ดิน) */
var CLOSE=['draw','luck','drawing','offer','buying'];
/* o: {el, decor, lite, auto2d, focus:function(){return eid}, onMode:function(mode)} */
AKP.Stage=function(o){
  var el=o.el;el.classList.add('stg');
  el.insertAdjacentHTML('afterbegin','<canvas class="stg-cv" role="img" aria-label="กระดานเกาะเสี่ยงโชค พร้อมหมากของผู้เล่นทุกคน"></canvas><div class="stg-2d" hidden></div><div class="stg-dice" hidden></div><div class="stg-load">กำลังโหลดกระดาน</div><div class="stg-banner" aria-live="polite"></div><div class="stg-say" aria-live="polite" hidden></div>');
  var q=function(c){return el.querySelector('.'+c);},cv=q('stg-cv'),b2=q('stg-2d'),dice=q('stg-dice'),load=q('stg-load'),bn=q('stg-banner'),sy=q('stg-say');
  var V={mode:null,S:null,ready:false,disp:{},stepT:null,room:null,act:null,phase:null,wide:0};
  function focusId(){return o.focus?o.focus():null;}
  function build(room){
    if(V.mode)return;V.room=room;
    var ok3d=!!(g.THREE&&g.THREE.GLTFLoader&&g.AKP3D);try{if(o.auto2d&&!o.only3d&&localStorage.getItem('akp_2d')==='1')ok3d=false;}catch(e){}
    if(!ok3d)return no3d();
    try{V.S=AKP3D.create({canvas:cv,stage:el,theme:room.theme||'island',board:{type:'loop',perSide:11,shape:'wave',tileDepth:1.4,tiles:AKP.boardTiles(room),zones:AKP.zoneNames(room),title:'เกาะเสี่ยงโชค',subtitle:AKP.THEME_NAMES[room.theme||'island']||''},decor:o.decor!==false});}catch(e){return no3d();}
    V.mode='3d';if(o.lite)V.S.setLite(true);
    V.S.setHome(function(){if(V.wide&&performance.now()<V.wide)return false;var id=focusId(),v=id&&V.S.tokenPos(id);if(v){V.S.focusPoint(v,(o.zoom||.55)*(CLOSE.indexOf(V.phase)>=0?.68:1));return true;}return false;});
    V.S.ready.then(function(){V.ready=true;load.hidden=true;if(o.onMode)o.onMode('3d');if(V.room)sync(V.room);if(o.auto2d||o.only3d)fps();}).catch(function(){no3d();});
  }
  /* เปิดภาพ 3 มิติไม่ได้: มือถือ (only3d) แจ้งข้อความ ไม่สลับเป็น 2 มิติ */
  function no3d(){if(!o.only3d)return to2d(false);V.mode=null;V.ready=false;load.hidden=false;load.style.padding='12px';load.style.textAlign='center';load.textContent='เครื่องนี้เปิดภาพ 3 มิติไม่ได้ ลองเปิดด้วย Chrome รุ่นล่าสุด ส่วนการเล่นด้านล่างใช้ได้ตามปกติ';}
  /* เครื่องช้า: ลดกราฟิกก่อน (ฉากยังครบ) ถ้ายังช้ามากเปลี่ยนเป็นกระดาน 2 มิติ ยกเว้นมือถือที่ตั้งให้ใช้ 3 มิติเท่านั้น */
  function fps(){if(AKP.param('b')==='3d')return;function measure(cb){var n=0,t0=performance.now();function f(){n++;if(performance.now()-t0<2500)requestAnimationFrame(f);else cb(n/2.5);}requestAnimationFrame(f);}
    measure(function(v){if(v>=22||V.mode!=='3d')return;V.S.setLite(true);measure(function(v2){if(v2<15&&V.mode==='3d'&&!o.only3d)to2d(false);});});}
  function to2d(remember){
    if(remember){try{localStorage.setItem('akp_2d','1');}catch(e){}}
    if(V.S)V.S.pause(true);V.mode='2d';V.ready=true;cv.hidden=true;load.hidden=true;b2.hidden=false;
    var room=V.room||{},h='<div class="stg-g2"><div class="stg-mid"><span>เกาะเสี่ยงโชค</span><span style="font-size:.6em">'+E(AKP.THEME_NAMES[room.theme||'island']||'')+'</span></div>',tl=AKP.boardTiles(room);
    for(var i=0;i<40;i++){var c=cell2(i),t=tl[i];h+='<div class="stg-t2" style="left:'+c[0]+'%;top:'+c[1]+'%;background:'+t.top+';border-color:'+t.edge+'">'+E(String(t.label||'').replace(/\|/g,' '))+'<u data-u="'+i+'"></u></div>';}
    b2.innerHTML=h+'</div>';V.disp={};if(o.onMode)o.onMode('2d');if(V.room)sync(V.room);
  }
  function to3d(){try{localStorage.removeItem('akp_2d');}catch(e){}location.reload();}
  function g2(){return b2.querySelector('.stg-g2');}
  function place2(k,pos,idx){var c=cell2(pos),off=[[0,0],[-1,-1],[1,1],[1,-1],[-1,1],[0,-1],[0,1],[-1,0],[1,0]][idx%9];k.style.left=(c[0]+4.3+off[0]*1.5)+'%';k.style.top=(c[1]+4.3+off[1]*1.5)+'%';}
  function walk2(k,t){if(k._w)return;k._w=setInterval(function(){var cur=V.disp[t.id];if(cur>=t.pos){clearInterval(k._w);k._w=null;return;}V.disp[t.id]=cur+1;place2(k,cur+1,t.idx);sfx.hop(cur+1);},230);}
  function sync(room){
    V.room=room;if(!V.ready)return;var toks=AKP.tokens(room),props=AKP.boardProps(room),act=room.status==='playing'&&room.turn?room.turn.eid:null,moved=act!==V.act;V.act=act;
    /* หมากเริ่มเดินหลังลูกเต๋าหยุดและแสดงแต้มแล้วเท่านั้น */
    var tt=room.turn,wait=tt&&tt.phase==='moving'&&tt.rollAt?tt.rollAt+AKP.DICE_MS+150-AKP.DB.now():0;
    var ph=tt&&room.status==='playing'?tt.phase:null,phCh=ph!==V.phase;V.phase=ph;
    if(V.mode==='3d'){var S=V.S;S.setActive(act);if(wait>0)S.hold(tt.eid,wait);
      /* เปลี่ยนตา: ถอยกล้องให้เห็นทั้งเกาะครู่หนึ่ง แล้วเลื่อนไปหาหมากของคนที่จะเล่น */
      if(moved&&act&&!S.isWalking()&&!S.diceBusy()){V.wide=performance.now()+1100;S.focusCenter(.95);setTimeout(function(){if(!S.isWalking()&&!S.diceBusy())S.focusHome();},1150);}
      else if(phCh&&!moved&&!S.isWalking()&&!S.diceBusy()&&ph!=='moving'&&ph!=='rolling')S.focusHome();S.syncTokens(toks,{wrap:false,onStep:function(k){if(toks.length<=8)sfx.hop(k);}});S.setProps(props);return;}
    var gb=g2();if(!gb)return;
    b2.querySelectorAll('[data-u]').forEach(function(u){var p=props[u.getAttribute('data-u')];u.style.background=p?p.color:'transparent';});
    toks.forEach(function(t){var k=gb.querySelector('[data-k="'+t.id+'"]');if(!k){k=document.createElement('div');k.setAttribute('data-k',t.id);k.className='stg-k2';k.style.background=t.color;k.title=t.name;gb.appendChild(k);}
      k.classList.toggle('act',t.id===act);k.hidden=!!t.out;var cur=V.disp[t.id];if(cur==null||t.pos<cur){V.disp[t.id]=t.pos;place2(k,t.pos,t.idx);}
      else if(t.pos>cur){if(wait>0&&tt.eid===t.id){clearTimeout(V.wt);V.wt=setTimeout(function(){if(V.room)sync(V.room);},wait+20);}else walk2(k,t);}});
  }
  function pos2(id){var gb=g2(),k=gb&&gb.querySelector('[data-k="'+id+'"]');if(!k)return null;var a=k.getBoundingClientRect(),b=el.getBoundingClientRect();return [a.left-b.left+a.width/2,a.top-b.top];}
  function float(id,text,color){
    if(V.mode==='3d'&&V.ready){var v=V.S.tokenPos(id);if(v)V.S.floatText(v,1.6,text,color||'#FFFFFF');return;}
    var p=pos2(id);if(!p)return;var f=document.createElement('div');f.className='stg-float';f.style.left=p[0]+'px';f.style.top=p[1]+'px';f.style.color=color||'#fff';f.textContent=text;el.appendChild(f);setTimeout(function(){f.remove();},1700);
  }
  function rollDice(id,vals){
    if(V.mode==='3d'&&V.ready){V.S.hold(id,AKP.DICE_MS+150);V.S.rollDice(vals,AKP.DICE_MS-1150);return;}
    dice.hidden=false;var k=0,iv=setInterval(function(){dice.innerHTML=vals.map(function(){return pip(rnd6(),true);}).join('');if(++k>8){clearInterval(iv);dice.innerHTML=vals.map(function(v){return pip(v,false);}).join('');setTimeout(function(){dice.hidden=true;},AKP.DICE_MS-1170);}},130);
  }
  function banner(t,s){bn.classList.remove('show');bn.innerHTML='';bn.appendChild(document.createTextNode(t));if(s){var sm=document.createElement('small');sm.textContent=s;bn.appendChild(sm);}void bn.offsetWidth;bn.classList.add('show');}
  function say(t){sy.hidden=!t;sy.textContent=t||'';}
  /* เหตุการณ์จากทุกเครื่อง: ทอยลูกเต๋า ตอบถูกผิด ข้อความลอย อีโมจิ */
  function feed(ev,room){
    room=room||V.room;if(!room)return;var nm=AKP.ename(room,ev.eid);
    if(ev.type==='roll'){rollDice(ev.eid,AKP.arr(ev.dice));sfx.dice();say(nm+' กำลังทอยลูกเต๋า');setTimeout(function(){say(nm+' ทอยได้ '+AKP.arr(ev.dice).join(' และ ')+' รวม '+AKP.dsum(ev.dice));},1200);return;}
    if(ev.type==='answer'){if(ev.ok){sfx.correct();if(V.mode==='3d'&&V.ready){V.S.anim(ev.eid,'emote-yes');var p=V.S.tokenPos(ev.eid);if(p)V.S.burst(V.S.V(p.x,p.y+1,p.z),22,'star',['#FFD23F','#FFF3B0']);}}
      else{sfx.wrong();if(V.mode==='3d'&&V.ready)V.S.shake(ev.eid);}say(nm+(ev.ok?' ตอบถูก':' ตอบยังไม่ถูก'));return;}
    if(ev.type==='luck'){if(ev.st==='go'){sfx.dice();say(nm+' '+({chest:'กำลังเปิดหีบ',card:'กำลังจั่วการ์ด',coin:'กำลังโยนเหรียญ',die:'กำลังทอยลูกเต๋า',ball:'กำลังหยิบลูกบอล'}[ev.k]||'กำลังลุ้น'));if(V.mode==='3d'&&V.ready)V.S.luckGo(ev.k);return;}
      var good=ev.tone==='good';setTimeout(function(){if(ev.k==='card')sfx.star();else if(good)sfx.success();else sfx.miss();},ev.k==='card'?250:500);
      if(V.mode==='3d'&&V.ready)V.S.luckRes(ev.k,{card:ev.card,lv:ev.lv,v:ev.v},ev.txt||'',good?'#B6F26A':'#FFFFFF');return;}
    if(ev.type==='coins'){if(!(V.mode==='3d'&&V.ready))return;var S=V.S,a=S.tokenPos(ev.from),b=ev.to?S.tokenPos(ev.to):(ev.tile!=null?S.tilePos(ev.tile):null);if(!a||!b)return;
      var n=Math.round((ev.amt||0)/30),k=0,ms=S.coinFlow(a,b,n,function(){sfx.tone(1700+(k++%4)*160,0,.05,'triangle',.08);});
      if(ev.to&&a.distanceTo(b)>3){var mid=a.clone().add(b).multiplyScalar(.5);V.wide=performance.now()+ms+300;S.focusPoint(mid,Math.min(1,.5+a.distanceTo(b)/26));setTimeout(function(){S.focusHome();},ms+350);}
      return;}
    if(ev.type==='emo'){float(ev.eid,ev.e,'#FFFFFF');sfx.tone(1200+Math.random()*400,0,.08,'sine',.12);return;}
    if(ev.type==='fx'){var col={good:'#B6F26A',bad:'#FF8A80',info:'#FFFFFF'}[ev.tone]||'#FFFFFF';
      if(!(V.mode==='3d'&&V.ready&&V.S.luckBusy()))float(ev.eid,ev.text.length>26?ev.text.slice(0,26)+'…':ev.text,col);
      if(ev.banner){banner(ev.text.split(' · ')[0],nm);sfx.star();}else if(ev.tone==='good')sfx.star();else if(ev.tone==='bad')sfx.miss();
      say(nm+': '+ev.text);return;}
  }
  var celebrated=false;
  function celebrate(room){if(celebrated)return;celebrated=true;sfx.win();var st=AKP.standing(room),w=st[0];banner('จบเกมแล้ว',w?w.name+' ได้คะแนนสูงสุด':'');
    if(V.mode==='3d'&&V.ready){var at=w&&V.S.tokenPos(w.id);if(at)V.S.focusPoint(at,.6);V.S.celebrate(at||null,function(){sfx.noise(0,.3,.14,700+Math.random()*900);});}}
  function uncelebrate(){if(!celebrated)return;celebrated=false;if(V.S&&V.S.resetCelebrate)V.S.resetCelebrate();}
  function focusHome(){if(V.mode==='3d'&&V.ready)V.S.focusHome();}
  return {build:build,sync:sync,feed:feed,banner:banner,say:say,float:float,celebrate:celebrate,uncelebrate:uncelebrate,to2d:to2d,to3d:to3d,focusHome:focusHome,
    mode:function(){return V.mode;},setLite:function(v){if(V.S)V.S.setLite(v);},scene:function(){return V.S;}};
};

/* ---------- ส่วนแสดงผลที่ใช้ร่วมกัน ---------- */
AKP.UI={};
function left(at){return Math.max(0,Math.ceil(((at||0)-AKP.DB.now())/1000));}
function mmss(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
AKP.UI.mmss=mmss;AKP.UI.left=left;
/* ป้ายสถานะ: รอบ เวลา เหตุการณ์ เวลาของตานี้ */
AKP.UI.chips=function(room){
  if(!room||room.status!=='playing')return '';var h='',rounds=AKP.rule(room,'rounds'),paused=room.pause&&room.pause.at;
  h+='<span class="chip">รอบ <b>'+Math.min(room.round||1,rounds||999)+(rounds?'/'+rounds:'')+'</b></span>';
  if(room.endsAt)h+='<span class="chip dark">เหลือ <b>'+mmss(left(room.endsAt))+'</b></span>';
  if(AKP.rule(room,'laps'))h+='<span class="chip">เส้นชัย <b>'+AKP.rule(room,'laps')+'</b> รอบเกาะ</span>';
  var ev=AKP.event(room);if(ev)h+='<span class="chip go">'+E(AKP.EVENTS[ev].name)+' · '+left(room.event.until)+' วิ</span>';
  var ts=AKP.rule(room,'turnSec'),t=room.turn;if(ts&&t&&t.at&&!paused&&!AKP.isOver(room))h+='<span class="chip dark">ตานี้ <b>'+Math.max(0,Math.ceil((t.at+ts*1000-AKP.DB.now())/1000))+'</b> วิ</span>';
  if(paused)h+='<span class="chip warn">หยุดชั่วคราว</span>';
  return h;
};
/* ตารางอันดับพร้อมคะแนนรวม  o: {me: eid, detail: bool} */
AKP.UI.rank=function(room,o){
  o=o||{};var st=AKP.standing(room),act=room.status==='playing'&&room.turn?room.turn.eid:null,h='<div class="rk"><span class="h">ที่</span><span></span><span class="h">ชื่อ</span><span class="h r">คะแนน</span>';
  st.forEach(function(p,i){var cls=(p.out?'out ':'')+(act===p.id?'act ':'')+(o.me===p.id?'me ':'')+(!p.out&&!AKP.entityOnline(room,p.id)?'off':'');
    var sub=o.detail?p.sc.parts.map(function(x){return x[0];}).join(' · '):'';
    h+='<span class="'+cls+'">'+(i+1)+'</span><span class="dot" style="background:'+p.color+'"></span><span class="'+cls+'">'+(act===p.id?'▶ ':'')+E(p.name)+(p.bot?' <span class="muted" style="font-size:12px">บอท</span>':'')+((AKP.edata(room,p.id)||{}).jail?' <span class="muted" style="font-size:12px">ติดคุก</span>':'')+(sub?'<span class="sub">'+E(sub)+'</span>':'')+'</span><span class="r '+cls+'">'+E(p.out?'ออก':p.score.toLocaleString())+'</span>';});
  if(!st.length)h+='<span></span><span></span><span class="muted">ยังไม่มีผู้เล่น</span><span></span>';
  return h+'</div>';
};
AKP.UI.diceLine=function(t){return t.dice?'<p class="muted">ทอยได้ '+AKP.arr(t.dice).join(' และ ')+' รวม '+AKP.dsum(t.dice)+'</p>':'';};
AKP.UI.kindNote=function(room,t){
  var tile=AKP.tile(t.tile||0),pr=(room.props||{})[t.tile],B=AKP.baht;
  if(t.kind==='buy')return 'ตอบถูกจึงซื้อที่ดินได้ ราคา '+B(tile.price);
  if(t.kind==='upgrade')return 'ตอบถูกจึงอัปเกรดได้ ค่าอัปเกรด '+B(AKP.upCost(tile.price));
  if(t.kind==='toll')return 'ที่ดินของ'+AKP.ename(room,pr?pr.o:'')+' ค่าผ่านทาง '+B(AKP.toll(tile.price,pr?pr.l:0))+' ตอบถูกจ่ายครึ่งเดียว';
  if(t.kind==='capture')return 'ตอบถูกปักธงยึดช่องนี้';
  if(t.kind==='steal')return 'ช่องของ'+AKP.ename(room,t.snap)+' ตอบถูกแย่งมาได้ (โจทย์ยากขึ้น)';
  return 'ตอบถูกได้ดาว'+(AKP.rule(room,'back')?' ตอบผิดถอยกลับช่องเดิม':'');
};
AKP.UI.solHtml=function(t){if(!t.sol||!t.q||!t.q.ev)return '';var q=t.q,oc=AKP.arr(q.outcomes),f=AKP.fav(q.ev);
  return '<details class="msg"'+(oc.length<=16?' open':'')+'><summary style="font-weight:600;cursor:pointer">ดูผลลัพธ์ทั้งหมด '+oc.length+' แบบ (สีเขียวคือผลลัพธ์ที่ทำให้เกิดเหตุการณ์)</summary><div class="tp-oc">'+
    oc.map(function(x,i){return '<span class="'+(f.indexOf(i)>=0?'f':'')+'">'+E(x)+'</span>';}).join('')+'</div><p style="margin:6px 0 0"><b>ความน่าจะเป็น = '+f.length+'/'+oc.length+'</b></p></details>';};

/* ---------- อ่านโจทย์ออกเสียง (อ่านเฉพาะเมื่อกดปุ่ม ใช้เสียงภาษาไทยของเครื่อง) ---------- */
AKP.tts=(function(){
  var SS=g.speechSynthesis,cur=null,q=[],th=null;
  function ok(){return !!(SS&&g.SpeechSynthesisUtterance);}
  function pick(){var vs=SS.getVoices()||[];th=vs.filter(function(v){return /^th([-_]|$)/i.test(v.lang);})[0]||null;return vs.length;}
  function voices(){return new Promise(function(res){if(pick())return res();var done=false,f=function(){if(done)return;done=true;pick();res();};try{SS.addEventListener('voiceschanged',f,{once:true});}catch(e){}setTimeout(f,1500);});}
  function sync(){document.querySelectorAll('.tts').forEach(function(b){var on=cur!==null&&b.getAttribute('data-say')===cur;b.textContent=on?'⏹ หยุดอ่าน':'🔊 ฟังโจทย์';b.setAttribute('aria-pressed',on?'true':'false');});}
  function stop(){q=[];cur=null;try{SS.cancel();}catch(e){}sync();}
  /* แบ่งเป็นประโยคสั้น ๆ เพราะ Chrome บางรุ่นหยุดอ่านเองเมื่อข้อความยาว */
  function next(){if(!q.length){cur=null;sync();return;}var u=new SpeechSynthesisUtterance(q.shift());u.lang='th-TH';if(th)u.voice=th;u.rate=.92;
    u.onend=function(){if(cur!==null)next();};u.onerror=function(){if(cur!==null)next();};SS.speak(u);}
  function say(text){if(!ok())return Promise.resolve(false);if(cur===text){stop();return Promise.resolve(true);}stop();cur=text;sync();
    return voices().then(function(){var all=SS.getVoices()||[];if(all.length&&!th){cur=null;sync();return false;}
      q=text.split(/\s*\n\s*/).filter(function(s){return s.trim();});next();return true;});}
  if(ok())try{pick();}catch(e){}
  return {ok:ok,say:say,stop:stop,speaking:function(t){return cur!==null&&(t===undefined||cur===t);}};
})();
/* แปลงโจทย์เป็นข้อความสำหรับอ่าน: เศษส่วนอ่านว่า "ส่วน" และสัญลักษณ์อ่านเป็นคำ */
function spoken(s){return String(s==null?'':s).replace(/(\d+)\s*\/\s*(\d+)/g,'$1 ส่วน $2').replace(/≥|>=/g,' มากกว่าหรือเท่ากับ ').replace(/≤|<=/g,' น้อยกว่าหรือเท่ากับ ').replace(/>/g,' มากกว่า ').replace(/</g,' น้อยกว่า ')
  .replace(/×/g,' คูณ ').replace(/÷/g,' หาร ').replace(/\+/g,' บวก ').replace(/=/g,' เท่ากับ ').replace(/%/g,' เปอร์เซ็นต์').replace(/[,،]/g,' ').replace(/[()]/g,' ').replace(/\s+/g,' ').trim();}
AKP.UI.qSpeech=function(q){if(!q)return '';var h=spoken(q.title)+'\nหาความน่าจะเป็นที่ '+spoken(q.ev&&q.ev.text);
  if(q.choices)h+='\nตัวเลือก\n'+q.choices.map(function(c,i){return 'ข้อ '+(i+1)+' '+spoken(c);}).join('\n');return h;};
AKP.UI.ttsBtn=function(q){if(!AKP.tts.ok()||!q)return '';var s=AKP.UI.qSpeech(q),on=AKP.tts.speaking(s);
  return '<button type="button" class="small tts" style="align-self:flex-start" data-say="'+E(s)+'" aria-pressed="'+on+'">'+(on?'⏹ หยุดอ่าน':'🔊 ฟังโจทย์')+'</button>';};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tts');if(!b)return;var s=b.getAttribute('data-say');
  AKP.tts.say(s).then(function(ok){if(ok)return;b.textContent='เครื่องนี้ไม่มีเสียงอ่านภาษาไทย';b.disabled=true;});});
/* สถานะตาของผู้เล่นที่กำลังเล่น สำหรับผู้ชม (จอฉายและเพื่อนในห้อง) */
AKP.UI.turnHtml=function(room){
  var t=room.turn||{};if(room.status!=='playing'||!t.eid)return '';
  var ans=room.players&&room.players[t.sid],nm=AKP.ename(room,t.eid),h='<div class="row"><span class="chip" style="background:'+AKP.ecolor(room,t.eid)+';color:#fff;border-color:var(--ink)">ตาของ'+E(nm)+'</span>'+(AKP.isTeamId(t.eid)?'<span class="muted">ผู้ทอยและตอบ: '+E(ans?ans.name:'-')+'</span>':'')+'</div>';
  var card=t.card?'<div class="msg" style="background:#F3E5F5"><b>การ์ดเสี่ยงโชค</b> '+E(t.card)+'</div>':'';
  var jd=(AKP.edata(room,t.eid)||{}).jail;
  if(t.phase==='roll'||t.phase==='rolling')return h+(t.msg&&(t.again||jd)?'<div class="msg">'+E(t.msg)+'</div>':'')+(jd?'<div class="msg bad">อยู่ในคุก ต้องทอยให้ได้แต้มเหมือนกัน หรือจ่ายค่าประกันจึงออกได้</div>':'')+'<p>'+(t.again?'ได้ทอยอีกครั้ง ':'')+'กำลังรอทอยลูกเต๋า</p>';
  if(t.phase==='moving'||t.phase==='land')return h+AKP.UI.diceLine(t)+card+'<p class="muted">'+(t.card?'':'เดินไปที่'+E(AKP.propName(room,t.tile||0))+' ('+E(AKP.zoneName(room,t.tile||0))+')')+'</p>';
  if((t.phase==='q'||t.phase==='judging')&&t.q){var q=t.q;
    h+='<p class="muted">'+E(AKP.zoneName(room,t.tile))+' · '+E(AKP.propName(room,t.tile))+' · หมวด'+E(AKP.CAT_NAME[AKP.catOf(q)]||'')+'</p>'+AKP.UI.ttsBtn(q)+'<div style="font-size:17px;font-weight:600">'+E(q.title)+'</div><div class="msg"><b>หาความน่าจะเป็นที่</b> '+E(q.ev.text)+'</div><p class="muted">'+E(AKP.UI.kindNote(room,t))+'</p>';
    if(q.choices)h+='<div class="tp-ch">'+q.choices.map(function(c,i){var cls=t.picked==null?'':(i===q.answer?'right':(i===t.picked?'wrong':''));return '<span class="'+cls+'">'+E(c)+'</span>';}).join('')+'</div>';
    if(t.ans)h+='<div class="msg '+(t.ans.ok?'good':'bad')+'">ตอบ '+E(t.ans.a)+(t.ans.ok?' ถูกต้อง':' ยังไม่ถูก')+'</div>';
    else h+='<p class="muted">กำลังคิดคำตอบ ลองคิดตามไปด้วยกัน</p>';
    return h;}
  if(t.phase==='draw'||t.phase==='luck'||t.phase==='drawing'){var dk=t.draw&&t.draw.k;
    return h+card+'<p>'+(t.phase==='drawing'?'กำลังลุ้นผล':(t.phase==='luck'?'กำลังจะ'+({coin:'โยนเหรียญ',die:'ทอยลูกเต๋า',ball:'หยิบลูกบอล'}[dk]||'ลุ้นตามการ์ด'):(dk==='chest'?'กำลังจะเปิด'+E(AKP.tileName(room,((AKP.edata(room,t.eid)||{}).prog||0)%40)):'กำลังจะจั่วการ์ดเสี่ยงโชค')))+'</p>';}
  if(t.phase==='offer')return h+'<div class="msg good">'+E(t.msg||'')+'</div><p>กำลังตัดสินใจ'+(t.kind==='buy'?'ซื้อที่ดิน':'อัปเกรด')+'</p>';
  if(t.phase==='buying')return h+'<p>กำลังซื้อ</p>';
  return h+card+(t.msg?'<div class="msg '+(t.tone==='good'?'good':(t.tone==='bad'?'bad':''))+'">'+E(t.msg)+'</div>':'')+AKP.UI.solHtml(t)+(AKP.unit(room)==='money'?'<p class="muted">อาจขายที่ กู้เงิน หรือขอซื้อที่จากเพื่อนก่อนจบตา</p>':'');
};
})(window);
