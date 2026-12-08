/* เกาะเสี่ยงโชค: ส่วนกลางที่ทุกหน้าใช้ร่วมกัน (ฐานข้อมูล กติกา โจทย์เริ่มต้น เสียง) */
(function(g){
'use strict';
var AKP=g.AKP={};

/* ---------- ค่าคงที่ของเกม ---------- */
AKP.ZONES=[
  {name:'โซน 1',label:'เหรียญและวงล้อ',top:'#6FE3F2',edge:'#1A9FB5'},
  {name:'โซน 2',label:'ลูกเต๋า 1 ลูก',top:'#CDA8FF',edge:'#7B4FD0'},
  {name:'โซน 3',label:'ถุงลูกบอลและบัตรตัวเลข',top:'#FFDD55',edge:'#C99400'},
  {name:'โซน 4',label:'การทดลอง 2 ขั้น',top:'#FF9466',edge:'#C24A18'}
];
AKP.COLORS=['#FF5D8F','#3D8BFF','#18B56B','#9B5DE5','#FF9F1C','#E63946','#00B4D8','#8AC926','#F15BB5','#6A4C93','#FB8500','#2A9D8F'];
AKP.TEAMS=[{name:'ทีมแดง',color:'#E63946'},{name:'ทีมน้ำเงิน',color:'#3D8BFF'},{name:'ทีมเขียว',color:'#18B56B'},{name:'ทีมส้ม',color:'#FF9F1C'},{name:'ทีมม่วง',color:'#9B5DE5'},{name:'ทีมชมพู',color:'#FF5D8F'}];
AKP.DEVICES={coin:'เหรียญ 1 เหรียญ',spinner:'วงล้อ',die:'ลูกเต๋า 1 ลูก',bag:'ถุงลูกบอล',card:'บัตรตัวเลข',coin2:'เหรียญ 2 เหรียญ',dice2:'ลูกเต๋า 2 ลูก',coindie:'เหรียญ 1 เหรียญและลูกเต๋า 1 ลูก'};
AKP.MODES={solo:'เดี่ยว',team:'ทีม'};
AKP.GOAL=40;
AKP.zoneOf=function(pos){return Math.min(3,Math.floor((Math.max(1,pos)-1)/10));};
AKP.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
AKP.code=function(){return String(1000+Math.floor(Math.random()*9000));};
AKP.list=function(o){return o?Object.keys(o).map(function(k){var v=o[k];if(v&&typeof v==='object'&&!v.id)v.id=k;return v;}):[];};
AKP.arr=function(a){if(!a)return [];if(Array.isArray(a))return a.filter(function(x){return x!==null&&x!==undefined;});return Object.keys(a).map(function(k){return a[k];});};
AKP.fav=function(opt){return AKP.arr(opt&&opt.fav);};
AKP.param=function(k){var m=new RegExp('[?&]'+k+'=([^&#]*)').exec(location.search);return m?decodeURIComponent(m[1]):'';};

/* ---------- ความน่าจะเป็น ---------- */
AKP.checkAnswer=function(num,den,q,opt){var n=AKP.arr(q.outcomes).length,k=AKP.fav(opt).length;return den>0&&num>=0&&num*n===k*den;};
AKP.prob=function(q,opt){return AKP.fav(opt).length+'/'+AKP.arr(q.outcomes).length;};
AKP.explain=function(q,opt){
  var out=AKP.arr(q.outcomes),f=AKP.fav(opt),n=out.length,k=f.length;
  var show=f.slice(0,12).map(function(i){return '('+out[i]+')';}).join(' ');
  if(k===0)return 'ไม่มีผลลัพธ์ใดทำให้เหตุการณ์นี้เกิดขึ้น จากผลลัพธ์ทั้งหมด '+n+' แบบ ความน่าจะเป็นจึงเท่ากับ 0/'+n;
  return 'ผลลัพธ์ที่ทำให้เกิดเหตุการณ์นี้มี '+k+' แบบ'+(k<=12?': '+show:' เช่น '+show+' ...')+' จากผลลัพธ์ทั้งหมด '+n+' แบบ ความน่าจะเป็นจึงเท่ากับ '+k+'/'+n;
};
AKP.praise=function(q){
  var n=AKP.arr(q.outcomes).length,a=AKP.fav(q.safe).length,b=AKP.fav(q.risk).length;
  return 'นับผลลัพธ์ทั้งหมดได้ครบ '+n+' แบบ และนับผลลัพธ์ของทั้งสองเหตุการณ์ได้ถูกต้อง ('+a+' แบบ และ '+b+' แบบ)';
};
AKP.pickQuestion=function(questions,zone,preferDevice,excludeId){
  var all=AKP.list(questions).filter(function(q){return q&&q.active!==false&&(+q.zone)===zone+1;});
  if(!all.length)all=AKP.list(questions).filter(function(q){return q&&q.active!==false;});
  if(!all.length)return null;
  var pool=all;
  if(preferDevice){var same=all.filter(function(q){return q.device===preferDevice;});if(same.length)pool=same;}
  if(excludeId&&pool.length>1)pool=pool.filter(function(q){return q.id!==excludeId;});
  return pool[Math.floor(Math.random()*pool.length)];
};

/* ---------- โจทย์เริ่มต้น 40 ข้อ (คำตอบคำนวณจากการนับผลลัพธ์จริง) ---------- */
function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(String(i));return r;}
function rep(pairs){var r=[];pairs.forEach(function(p){for(var i=0;i<p[1];i++)r.push(p[0]);});return r;}
function pairs(A,B){var r=[];A.forEach(function(a){B.forEach(function(b){r.push(a+','+b);});});return r;}
function bagTitle(p){return 'หยิบลูกบอล 1 ลูกจากถุงที่มี '+p.map(function(x){return 'สี'+x[0]+' '+x[1]+' ลูก';}).join(' ');}
function mk(zone,device,title,outcomes,sT,sP,sM,rT,rP,rM){
  function fav(pred){var f=[];outcomes.forEach(function(o,i){var parts=o.split(','),nums=parts.map(Number);if(pred(o,nums,parts))f.push(i);});return f;}
  return {zone:zone,device:device,title:title,outcomes:outcomes,active:true,safe:{text:sT,fav:fav(sP),move:sM},risk:{text:rT,fav:fav(rP),move:rM}};
}
AKP.starter=function(){
  var Q=[],coin=['หัว','ก้อย'],die=range(1,6),d2=pairs(die,die),c2=pairs(coin,coin),cd=pairs(coin,die);
  var sum=function(o,n){return n[0]+n[1];};
  function isPrime(x){return [2,3,5,7,11,13,17,19].indexOf(x)>=0;}
  // โซน 1
  Q.push(mk(1,'coin','โยนเหรียญ 1 เหรียญ 1 ครั้ง',coin,'ออกหัวหรือออกก้อย',function(){return true;},1,'ออกหัว',function(o){return o==='หัว';},2));
  Q.push(mk(1,'coin','โยนเหรียญ 1 เหรียญ 1 ครั้ง',coin,'ออกหัวหรือออกก้อย',function(){return true;},1,'ออกก้อย',function(o){return o==='ก้อย';},2));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 4 ช่องเท่ากัน: แดง น้ำเงิน เขียว เหลือง',['แดง','น้ำเงิน','เขียว','เหลือง'],'ไม่ใช่สีแดง',function(o){return o!=='แดง';},1,'สีแดง',function(o){return o==='แดง';},4));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 4 ช่องเท่ากัน: แดง 2 ช่อง น้ำเงิน 1 ช่อง เขียว 1 ช่อง',rep([['แดง',2],['น้ำเงิน',1],['เขียว',1]]),'สีแดง',function(o){return o==='แดง';},2,'สีเขียว',function(o){return o==='เขียว';},4));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 5 ช่องเท่ากัน มีเลข 1 ถึง 5',range(1,5),'ได้เลขน้อยกว่า 5',function(o,n){return n[0]<5;},1,'ได้เลข 5',function(o,n){return n[0]===5;},5));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 6 ช่องเท่ากัน: แดง 3 ช่อง น้ำเงิน 2 ช่อง เหลือง 1 ช่อง',rep([['แดง',3],['น้ำเงิน',2],['เหลือง',1]]),'สีแดงหรือสีน้ำเงิน',function(o){return o!=='เหลือง';},1,'สีเหลือง',function(o){return o==='เหลือง';},6));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 8 ช่องเท่ากัน มีเลข 1 ถึง 8',range(1,8),'ได้เลขมากกว่า 2',function(o,n){return n[0]>2;},1,'ได้เลข 8',function(o,n){return n[0]===8;},6));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 8 ช่องเท่ากัน มีเลข 1 ถึง 8',range(1,8),'ได้จำนวนคู่',function(o,n){return n[0]%2===0;},2,'ได้เลขมากกว่า 6',function(o,n){return n[0]>6;},4));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 5 ช่องเท่ากัน: แดง 2 ช่อง น้ำเงิน 2 ช่อง เขียว 1 ช่อง',rep([['แดง',2],['น้ำเงิน',2],['เขียว',1]]),'ไม่ใช่สีเขียว',function(o){return o!=='เขียว';},1,'สีเขียว',function(o){return o==='เขียว';},5));
  Q.push(mk(1,'spinner','หมุนวงล้อที่แบ่ง 10 ช่องเท่ากัน มีเลข 1 ถึง 10',range(1,10),'ได้เลขน้อยกว่า 9',function(o,n){return n[0]<9;},1,'ได้เลขที่หารด้วย 5 ลงตัว',function(o,n){return n[0]%5===0;},4));
  // โซน 2
  var D='ทอยลูกเต๋า 1 ลูก 1 ครั้ง';
  Q.push(mk(2,'die',D,die,'ได้แต้มมากกว่า 2',function(o,n){return n[0]>2;},2,'ได้แต้ม 6',function(o,n){return n[0]===6;},6));
  Q.push(mk(2,'die',D,die,'ได้แต้มที่ไม่ใช่ 1',function(o,n){return n[0]!==1;},1,'ได้แต้มเป็นจำนวนคู่',function(o,n){return n[0]%2===0;},3));
  Q.push(mk(2,'die',D,die,'ได้แต้มน้อยกว่า 5',function(o,n){return n[0]<5;},2,'ได้แต้ม 1 หรือ 6',function(o,n){return n[0]===1||n[0]===6;},4));
  Q.push(mk(2,'die',D,die,'ได้แต้มตั้งแต่ 2 ขึ้นไป',function(o,n){return n[0]>=2;},1,'ได้แต้ม 1',function(o,n){return n[0]===1;},6));
  Q.push(mk(2,'die',D,die,'ได้แต้มเป็นจำนวนคี่',function(o,n){return n[0]%2===1;},2,'ได้แต้มมากกว่า 4',function(o,n){return n[0]>4;},4));
  Q.push(mk(2,'die',D,die,'ได้แต้มไม่เกิน 4',function(o,n){return n[0]<=4;},2,'ได้แต้มที่เป็นทั้งจำนวนเฉพาะและจำนวนคู่',function(o,n){return n[0]===2;},6));
  Q.push(mk(2,'die',D,die,'ได้แต้มเป็นจำนวนเฉพาะ',function(o,n){return isPrime(n[0]);},2,'ได้แต้มที่หารด้วย 3 ลงตัว',function(o,n){return n[0]%3===0;},4));
  Q.push(mk(2,'die',D,die,'ได้แต้มน้อยกว่า 7',function(){return true;},1,'ได้แต้มมากกว่า 3',function(o,n){return n[0]>3;},3));
  Q.push(mk(2,'die',D,die,'ได้แต้มที่ไม่ใช่ 6',function(o,n){return n[0]!==6;},1,'ได้แต้ม 5 หรือ 6',function(o,n){return n[0]>=5;},4));
  Q.push(mk(2,'die',D,die,'ได้แต้มมากกว่า 1',function(o,n){return n[0]>1;},1,'ได้แต้มมากกว่า 6',function(){return false;},8));
  // โซน 3
  var b1=[['แดง',3],['น้ำเงิน',2]],b2=[['แดง',4],['เขียว',1]],b3=[['แดง',2],['น้ำเงิน',3],['เหลือง',1]],b4=[['ขาว',5],['ดำ',3]],b5=[['แดง',6],['น้ำเงิน',3],['เขียว',1]],b6=[['แดง',2],['น้ำเงิน',2],['เขียว',2],['เหลือง',2]];
  Q.push(mk(3,'bag',bagTitle(b1),rep(b1),'ได้สีแดง',function(o){return o==='แดง';},2,'ได้สีน้ำเงิน',function(o){return o==='น้ำเงิน';},3));
  Q.push(mk(3,'bag',bagTitle(b2),rep(b2),'ได้สีแดง',function(o){return o==='แดง';},1,'ได้สีเขียว',function(o){return o==='เขียว';},5));
  Q.push(mk(3,'bag',bagTitle(b3),rep(b3),'ได้สีที่ไม่ใช่สีเหลือง',function(o){return o!=='เหลือง';},1,'ได้สีแดง',function(o){return o==='แดง';},4));
  Q.push(mk(3,'bag',bagTitle(b4),rep(b4),'ได้สีขาว',function(o){return o==='ขาว';},2,'ได้สีดำ',function(o){return o==='ดำ';},3));
  Q.push(mk(3,'bag',bagTitle(b5),rep(b5),'ได้สีแดงหรือสีน้ำเงิน',function(o){return o!=='เขียว';},1,'ได้สีเขียว',function(o){return o==='เขียว';},8));
  Q.push(mk(3,'bag',bagTitle(b6),rep(b6),'ได้สีที่ไม่ใช่สีแดง',function(o){return o!=='แดง';},1,'ได้สีแดงหรือสีเขียว',function(o){return o==='แดง'||o==='เขียว';},2));
  Q.push(mk(3,'card','สุ่มหยิบบัตร 1 ใบจากบัตรตัวเลข 1 ถึง 10',range(1,10),'ได้เลขน้อยกว่า 8',function(o,n){return n[0]<8;},1,'ได้เลขมากกว่า 8',function(o,n){return n[0]>8;},5));
  Q.push(mk(3,'card','สุ่มหยิบบัตร 1 ใบจากบัตรตัวเลข 1 ถึง 10',range(1,10),'ได้จำนวนคู่',function(o,n){return n[0]%2===0;},2,'ได้จำนวนเฉพาะ',function(o,n){return isPrime(n[0]);},3));
  Q.push(mk(3,'card','สุ่มหยิบบัตร 1 ใบจากบัตรตัวเลข 1 ถึง 12',range(1,12),'ได้เลขที่ไม่ใช่ 12',function(o,n){return n[0]!==12;},1,'ได้เลขที่หารด้วย 4 ลงตัว',function(o,n){return n[0]%4===0;},4));
  Q.push(mk(3,'card','สุ่มหยิบบัตร 1 ใบจากบัตรตัวเลข 1 ถึง 20',range(1,20),'ได้เลขน้อยกว่า 16',function(o,n){return n[0]<16;},1,'ได้เลขที่หารด้วย 5 ลงตัว',function(o,n){return n[0]%5===0;},5));
  // โซน 4
  var D2='ทอยลูกเต๋า 2 ลูกพร้อมกัน 1 ครั้ง',C2='โยนเหรียญ 2 เหรียญพร้อมกัน 1 ครั้ง',CD='โยนเหรียญ 1 เหรียญและทอยลูกเต๋า 1 ลูก';
  Q.push(mk(4,'dice2',D2,d2,'ผลรวมแต้มมากกว่า 4',function(o,n){return sum(o,n)>4;},2,'ได้แต้มเหมือนกันทั้งสองลูก',function(o,n){return n[0]===n[1];},8));
  Q.push(mk(4,'dice2',D2,d2,'ผลรวมแต้มน้อยกว่า 10',function(o,n){return sum(o,n)<10;},2,'ผลรวมแต้มเท่ากับ 7',function(o,n){return sum(o,n)===7;},8));
  Q.push(mk(4,'coin2',C2,c2,'ออกหัวอย่างน้อย 1 เหรียญ',function(o){return o.indexOf('หัว')>=0;},2,'ออกหัวทั้งสองเหรียญ',function(o){return o==='หัว,หัว';},5));
  Q.push(mk(4,'coin2',C2,c2,'เหรียญออกหน้าต่างกัน',function(o,n,p){return p[0]!==p[1];},3,'ออกก้อยทั้งสองเหรียญ',function(o){return o==='ก้อย,ก้อย';},5));
  Q.push(mk(4,'dice2',D2,d2,'ผลรวมแต้มเป็นจำนวนคู่',function(o,n){return sum(o,n)%2===0;},3,'ผลรวมแต้มมากกว่า 10',function(o,n){return sum(o,n)>10;},8));
  Q.push(mk(4,'dice2',D2,d2,'ได้แต้มต่างกัน',function(o,n){return n[0]!==n[1];},2,'ผลรวมแต้มเท่ากับ 5',function(o,n){return sum(o,n)===5;},8));
  Q.push(mk(4,'coindie',CD,cd,'ออกหัว หรือได้แต้มมากกว่า 2',function(o,n,p){return p[0]==='หัว'||(+p[1])>2;},1,'ออกหัวและได้แต้ม 6',function(o,n,p){return p[0]==='หัว'&&p[1]==='6';},8));
  Q.push(mk(4,'coindie',CD,cd,'ออกก้อย',function(o,n,p){return p[0]==='ก้อย';},3,'ออกหัวและได้แต้มเป็นจำนวนคู่',function(o,n,p){return p[0]==='หัว'&&(+p[1])%2===0;},5));
  Q.push(mk(4,'dice2',D2,d2,'ผลคูณของแต้มเป็นจำนวนคู่',function(o,n){return (n[0]*n[1])%2===0;},2,'ผลคูณของแต้มเป็นจำนวนคี่',function(o,n){return (n[0]*n[1])%2===1;},5));
  Q.push(mk(4,'dice2',D2,d2,'ผลรวมแต้มมากกว่า 6',function(o,n){return sum(o,n)>6;},3,'ผลรวมแต้มน้อยกว่า 4',function(o,n){return sum(o,n)<4;},8));
  return Q;
};
AKP.presetOutcomes=function(device){
  var coin=['หัว','ก้อย'],die=range(1,6);
  if(device==='coin')return coin;if(device==='die')return die;if(device==='coin2')return pairs(coin,coin);if(device==='dice2')return pairs(die,die);if(device==='coindie')return pairs(coin,die);
  if(device==='card')return range(1,10);if(device==='bag')return rep([['แดง',3],['น้ำเงิน',2]]);return ['แดง','น้ำเงิน','เขียว','เหลือง'];
};

/* ---------- เกมเดียว: เกาะเสี่ยงโชค เลือกธีมได้ และเปิดปิดกติกาได้ ---------- */
AKP.THEME_NAMES={island:'เกาะสมบัติ',city:'เมืองและถนน',candy:'ดินแดนขนมหวาน',market:'ซูเปอร์มาร์เก็ต',space:'อวกาศ',robot:'โลกหุ่นยนต์และเทคโนโลยี',park:'สวนสนุก',garden:'สวนดอกไม้'};
AKP.LAND={money:'ซื้อที่ดินและสร้างบ้านด้วยเงิน',flag:'ปักธงยึดดินแดน',none:'ไม่มีที่ดิน ตอบถูกได้ดาว'};
AKP.ASK={frac:'พิมพ์คำตอบเป็นเศษส่วน',choice:'เลือกคำตอบจาก 4 ตัวเลือก'};
/* ค่าเริ่มต้นของกติกา */
AKP.DEF={land:'money',ask:'frac',rounds:8,minutes:0,laps:0,startMoney:1500,loanCap:1000,loanRate:5,elimWrong:0,back:false,cards:true,steps:true,adapt:true,items:true,events:true,survey:true,turnSec:90,eventMin:3,teams:4,level:0,src:'gen'};
/* ชุดกติกาสำเร็จรูป ครูหรือนักเรียนเลือกแล้วปรับต่อได้ */
AKP.PRESETS={
  full:{name:'ครบเครื่อง (แนะนำ)',desc:'ซื้อที่ดิน การ์ดเสี่ยงโชค ไอเทม และเหตุการณ์พิเศษ เล่น 8 รอบ',c:{land:'money',ask:'frac',rounds:8,minutes:0,laps:0,elimWrong:0,back:false,cards:true,items:true,events:true}},
  mono:{name:'เศรษฐี',desc:'ซื้อที่ดิน สร้างบ้าน เก็บค่าผ่านทาง ตอบผิดติดกัน 3 ครั้งออกจากเกม เล่น 10 รอบ',c:{land:'money',ask:'frac',rounds:10,minutes:0,laps:0,elimWrong:3,back:false,cards:true,items:false,events:true}},
  land:{name:'ยึดดินแดน',desc:'ตอบถูกปักธงยึดช่อง แย่งช่องของคนอื่นได้ เล่น 15 นาที',c:{land:'flag',ask:'frac',rounds:0,minutes:15,laps:0,elimWrong:0,back:false,cards:true,items:true,events:true}},
  race:{name:'แข่งรอบเกาะ',desc:'ตอบถูกได้ดาว ตอบผิดถอยกลับ ใครเดินครบ 2 รอบเกาะก่อนได้โบนัสและจบเกม',c:{land:'none',ask:'frac',rounds:0,minutes:0,laps:2,elimWrong:0,back:true,cards:true,items:true,events:true}},
  quick:{name:'ตอบไว',desc:'เลือกตอบจาก 4 ตัวเลือก ตอบถูกได้ดาว เล่น 6 รอบ',c:{land:'none',ask:'choice',rounds:6,minutes:0,laps:0,elimWrong:0,back:false,cards:true,items:false,events:false}}
};
AKP.cfg=function(r){return (r&&r.cfg)||{};};
AKP.rule=function(r,k){var c=AKP.cfg(r),v=c[k];if(v==null)return AKP.DEF[k];if(typeof AKP.DEF[k]==='boolean')return v!==false;if(typeof AKP.DEF[k]==='number')return +v||0;return v;};
AKP.opt=AKP.rule;
AKP.cats=function(r){var c=AKP.arr(AKP.cfg(r).cats);return c.length?c:(AKP.CATS||[]).map(function(x){return x.id;});};
AKP.isTeamRoom=function(r){return !!r&&r.mode==='team';};
AKP.isTeamId=function(id){return /^t\d$/.test(String(id));};
AKP.epath=function(id){return AKP.isTeamId(id)?'teams/'+String(id).slice(1):'players/'+id;};
AKP.edata=function(room,id){return AKP.isTeamId(id)?((room.teams&&room.teams[String(id).slice(1)])||null):((room.players&&room.players[id])||null);};
AKP.ename=function(room,id){if(AKP.isTeamId(id))return AKP.TEAMS[+String(id).slice(1)].name;var p=room.players&&room.players[id];return p?p.name:'-';};
AKP.ecolor=function(room,id){if(AKP.isTeamId(id))return AKP.TEAMS[+String(id).slice(1)].color;var p=room.players&&room.players[id];return AKP.COLORS[((p&&p.color)||0)%AKP.COLORS.length];};
AKP.members=function(room,team){return AKP.list(room.players).filter(function(p){return p.team===team;}).sort(function(a,b){return (a.joinedAt||0)-(b.joinedAt||0)||(a.no||0)-(b.no||0);});};
/* ผู้เล่นหรือทีมทั้งหมดของห้อง เรียงตามลำดับการเล่น */
AKP.entities=function(room){
  if(!room)return [];
  if(AKP.isTeamRoom(room)){var T=AKP.rule(room,'teams'),r=[];for(var i=0;i<T;i++){if(!AKP.members(room,i).length)continue;r.push({id:'t'+i,idx:i,name:AKP.TEAMS[i].name,color:AKP.TEAMS[i].color,d:(room.teams&&room.teams[i])||{}});}return r;}
  return AKP.list(room.players).sort(function(a,b){return (a.joinedAt||0)-(b.joinedAt||0);}).map(function(p,i){return {id:p.id,idx:i,name:p.name,color:AKP.COLORS[(p.color||0)%AKP.COLORS.length],d:p,bot:!!p.bot};});
};
AKP.moverOf=function(room,sid){var p=room.players&&room.players[sid];if(!p)return sid;return AKP.isTeamRoom(room)?'t'+p.team:sid;};
/* สรุปกติกาของห้องเป็นข้อความสั้น ๆ */
AKP.rulesList=function(r){var a=[],land=AKP.rule(r,'land');
  a.push(land==='money'?'ซื้อที่ดิน สร้างบ้าน เก็บค่าผ่านทาง':(land==='flag'?'ตอบถูกปักธงยึดช่อง แย่งช่องของคนอื่นได้':'ตอบถูกได้ดาว'));
  a.push(AKP.rule(r,'ask')==='choice'?'เลือกคำตอบจาก 4 ตัวเลือก':'พิมพ์คำตอบเป็นเศษส่วน');
  var end=[];if(AKP.rule(r,'rounds'))end.push('ครบ '+AKP.rule(r,'rounds')+' รอบการเล่น');if(AKP.rule(r,'minutes'))end.push('ครบ '+AKP.rule(r,'minutes')+' นาที');if(AKP.rule(r,'laps'))end.push('มีคนเดินครบ '+AKP.rule(r,'laps')+' รอบเกาะ');
  a.push('จบเกมเมื่อ'+(end.length?end.join(' หรือ '):(r&&r.createdBy==='student'?'เหลือผู้เล่นคนเดียว (ไม่จำกัดรอบ)':'ครูกดจบ')));
  if(AKP.rule(r,'back'))a.push('ตอบผิดถอยกลับช่องเดิม');if(AKP.rule(r,'elimWrong'))a.push('ตอบผิดติดกัน '+AKP.rule(r,'elimWrong')+' ครั้งออกจากเกม');
  var ex=[];if(AKP.rule(r,'cards'))ex.push('การ์ดเสี่ยงโชค');if(AKP.rule(r,'items'))ex.push('ไอเทม');if(AKP.rule(r,'events'))ex.push('เหตุการณ์พิเศษ');if(ex.length)a.push('มี'+ex.join(' '));
  return a;};
/* เลือกโจทย์ตามการตั้งค่าห้อง kind: single (พิมพ์เศษส่วน) choice (เลือกตอบ) */
/* รหัสโจทย์ (การทดลอง + เหตุการณ์) ใช้กันโจทย์ซ้ำในห้องเดียวกัน */
AKP.qKey=function(q){if(!q)return '';var s=(q.title||'')+'|'+((q.ev&&q.ev.text)||''),h=5381;for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return 'q'+h.toString(36)+s.length.toString(36);};
/* o.seen: รหัสโจทย์ที่ออกไปแล้วในเกมนี้ สุ่มใหม่จนได้ข้อที่ยังไม่เคยออก (ถ้าใช้ครบทุกแบบแล้วจึงยอมให้ซ้ำ) */
AKP.makeQuestion=function(room,bank,kind,o){
  o=o||{};var seen=o.seen||{},q=null;
  for(var t=0;t<40;t++){q=AKP.makeQuestion1(room,bank,kind,o);if(!q||!seen[AKP.qKey(q)])return q;}
  return q;
};
AKP.makeQuestion1=function(room,bank,kind,o){
  o=o||{};var c=AKP.cfg(room),src=c.src||'gen',cats=o.cat?[o.cat]:AKP.cats(room),lv=+(c.level||0);
  if(!lv)lv=o.autoLv||2;
  lv=Math.max(1,Math.min(3,lv+(o.bump||0)));
  if((src==='bank'||(src==='mix'&&Math.random()<.35))&&bank){
    var pool=AKP.list(bank).filter(function(q){return q&&q.active!==false&&(q.ev||(q.safe&&q.risk))&&cats.indexOf(AKP.catOf(q))>=0;});
    if(!pool.length&&src==='bank')pool=AKP.list(bank).filter(function(q){return q&&q.active!==false&&(q.ev||(q.safe&&q.risk));});
    if(o.excludeId&&pool.length>1)pool=pool.filter(function(q){return q.id!==o.excludeId;});
    if(pool.length){var b=pool[Math.floor(Math.random()*pool.length)];
      var s=b.ev?{cat:AKP.catOf(b),level:2,device:b.device,title:b.title,outcomes:AKP.arr(b.outcomes),ev:{text:b.ev.text,fav:AKP.arr(b.ev.fav)}}:AKP.customSingle(b);s.id=b.id;return kind==='choice'?AKP.toChoice(s):s;}
  }
  return kind==='choice'?AKP.genChoice(cats,lv):AKP.genSingle(cats,lv);
};
AKP.checkSingle=function(num,den,q){var n=AKP.arr(q.outcomes).length,k=AKP.fav(q.ev).length;return den>0&&num>=0&&num*n===k*den;};

/* ---------- กระดานเกาะเสี่ยงโชค 40 ช่อง ---------- */
AKP.N=40;
var SPECIAL={0:['start','จุดเริ่ม','เริ่ม'],2:['chest','หีบสมบัติ','หีบ'],4:['tax','ด่านภาษี','ภาษี'],5:['port','ท่าเรือ','ท่าเรือ'],7:['chance','เสี่ยงโชค','โชค'],10:['jail','คุก','คุก'],
  12:['reroll','ทอยอีกครั้ง','ทอยซ้ำ'],15:['port','ท่าเรือ','ท่าเรือ'],17:['chance','เสี่ยงโชค','โชค'],20:['bonus','ศาลาโบนัส','โบนัส'],22:['chance','เสี่ยงโชค','โชค'],25:['port','ท่าเรือ','ท่าเรือ'],
  28:['chest','หีบสมบัติ','หีบ'],30:['gojail','ไปคุก','ไปคุก'],33:['chest','หีบสมบัติ','หีบ'],35:['port','ท่าเรือ','ท่าเรือ'],36:['chance','เสี่ยงโชค','โชค'],38:['tax','ด่านภาษี','ภาษี']};
var GROUPS=[[1,3],[6,8,9],[11,13,14],[16,18,19],[21,23,24],[26,27,29],[31,32,34],[37,39]],PROP={},PROP_ORDER=[];
GROUPS.forEach(function(g,gi){g.forEach(function(i,k){PROP[i]={group:gi,k:k};PROP_ORDER.push(i);});});
AKP.SPECIAL_COLORS={start:['#FFD23F','#B77B00'],chest:['#FFE0A3','#B26A00'],tax:['#FFAB91','#BF360C'],port:['#B2EBF2','#00838F'],chance:['#E1BEE7','#7B1FA2'],jail:['#CFD8DC','#37474F'],reroll:['#FFF59D','#F57F17'],bonus:['#C5E1A5','#558B2F'],gojail:['#B0BEC5','#263238']};
AKP.GROUP_PRICE=[100,120,140,160,180,200,240,280];
AKP.GROUP_COLORS=[['#BCAAA4','#6D4C41'],['#81D4FA','#0277BD'],['#F48FB1','#AD1457'],['#FFCC80','#E65100'],['#EF9A9A','#C62828'],['#FFF59D','#F9A825'],['#A5D6A7','#2E7D32'],['#9FA8DA','#283593']];
AKP.tile=function(i){i=((i%40)+40)%40;var s=SPECIAL[i];if(s)return {i:i,type:s[0],name:s[1],short:s[2]};var p=PROP[i];return {i:i,type:'prop',group:p.group,k:p.k,price:AKP.GROUP_PRICE[p.group]+p.k*10};};
AKP.TILE_HELP={start:'ผ่านจุดเริ่มได้รางวัล',chest:'เปิดสุ่มรางวัล',tax:'จ่ายภาษี',port:'ไปช่องเดินทางถัดไป',chance:'จั่วการ์ดเสี่ยงโชค ได้หรือเสียแต้ม',jail:'แวะเยี่ยมคุก ไม่มีอะไรเกิดขึ้น',reroll:'ได้ทอยลูกเต๋าอีกครั้ง',bonus:'รับรางวัลใหญ่',gojail:'ถูกจับเข้าคุก'};
/* ค่าประกันตัวออกจากคุก ติดคุกได้ไม่เกิน 3 ตา */
AKP.BAIL={money:50,stars:1};AKP.JAIL_TRIES=3;
/* ---------- ชื่อโซนและชื่อช่องตามธีม (เครื่องหมาย | คือจุดขึ้นบรรทัดใหม่บนกระดาน) ---------- */
AKP.BOARD_SP={start:'จุด|เริ่มต้น',chance:'เสี่ยง|โชค',jail:'คุก',gojail:'ไป|คุก'};
AKP.THEME_BOARD={
  island:{zones:['หาดทรายทอง','ป่ามะพร้าว','ภูเขาไฟ','อ่าวโจรสลัด'],
    props:['ท่าเทียบ|เรือ','ร้าน|มะพร้าว','กระท่อม|ชาวประมง','หาด|เปลือกหอย','ประภาคาร','สวน|มะพร้าว','น้ำตกใส','บ้าน|ต้นไม้','สะพาน|เชือก','ลำธาร|ปลา','ถ้ำ|ค้างคาว','ทุ่ง|หินร้อน','บ่อน้ำ|พุร้อน','หน้าผา|ลาวา','วิหาร|โบราณ','เหมือง|อัญมณี','ยอด|ภูเขาไฟ','เรือ|โจรสลัด','ป้อม|ปืนใหญ่','ถ้ำ|สมบัติ','ท่าเรือลับ','เกาะ|หัวกะโหลก'],
    sp:{chest:'หีบ|สมบัติ',tax:'ด่าน|ภาษี',port:'เรือ|ข้ามฟาก',reroll:'ลมส่ง|เรือ',bonus:'ศาลา|โบนัส'}},
  city:{zones:['ย่านเมืองเก่า','ย่านสวนสาธารณะ','ย่านศูนย์การค้า','ย่านธุรกิจ'],
    props:['ตลาดเช้า','ร้าน|กาแฟ','ห้องสมุด','ร้าน|หนังสือ','ศาลเจ้า','สนาม|เด็กเล่น','สวน|ดอกไม้','สระน้ำ','ลานสเกต','สนาม|กีฬา','สวนสัตว์','โรง|ภาพยนตร์','ห้าง|สรรพสินค้า','ร้านเกม','ศูนย์|อาหาร','โบว์ลิ่ง','สวนสนุก','ธนาคาร','ตึก|สำนักงาน','โรงแรม|หรู','หอคอย|เมือง','ตึกระฟ้า'],
    sp:{chest:'กล่อง|ของขวัญ',tax:'ด่าน|เก็บเงิน',port:'สถานี|รถไฟ',reroll:'ไฟเขียว',bonus:'ลาน|น้ำพุ'}},
  candy:{zones:['ทุ่งลูกกวาด','ป่าช็อกโกแลต','ภูเขาไอศกรีม','เมืองเค้ก'],
    props:['ไร่|อมยิ้ม','บ้าน|มาร์ชเมลโล','สวน|เยลลี่','ลำธาร|น้ำหวาน','สะพาน|คุกกี้','ต้น|ช็อกโกแลต','น้ำตก|โกโก้','บ้าน|บราวนี่','เนิน|เวเฟอร์','ถ้ำ|ทอฟฟี่','โรงงาน|ช็อกโกแลต','เนิน|วานิลลา','ถ้ำ|สตรอเบอร์รี','ลาน|เกล็ดหิมะ','ทะเลสาบ|มิลค์เชค','ยอด|ซันเดย์','ปราสาท|น้ำแข็งใส','ร้าน|โดนัท','บ้าน|ขนมปังขิง','หอคอย|เค้ก','วัง|มาการง','ปราสาท|เค้กวันเกิด'],
    sp:{chest:'โถ|ลูกอม',tax:'ด่าน|น้ำตาล',port:'รถราง|ขนม',reroll:'พลัง|น้ำตาล',bonus:'งาน|ปาร์ตี้'}},
  market:{zones:['โซนผักผลไม้','โซนเบเกอรี่','โซนอาหารสด','โซนของใช้'],
    props:['แผง|ผักสด','แผง|ผลไม้','มุม|สลัด','ผลไม้|นำเข้า','กระเช้า|ผลไม้','ขนมปัง|อบใหม่','มุม|คุกกี้','ร้าน|เค้ก','ครัวซองต์','มุม|โดนัท','พาย|ร้อน','ตู้ปลา|สด','เคาน์เตอร์|เนื้อ','มุมไข่','ตู้นม','ตู้|ไอศกรีม','อาหาร|แช่แข็ง','ของใช้|ในบ้าน','เครื่อง|เขียน','ของเล่น','เครื่องใช้|ไฟฟ้า','มุม|ของขวัญ'],
    sp:{chest:'ตะกร้า|ของแถม',tax:'ช่อง|จ่ายเงิน',port:'บันได|เลื่อน',reroll:'คูปอง|พิเศษ',bonus:'ลาน|โปรโมชัน'}},
  space:{zones:['ฐานบนโลก','วงโคจรดวงจันทร์','ดาวอังคาร','ดาวเคราะห์ยักษ์'],
    props:['ลานปล่อย|จรวด','หอ|ควบคุม','หอดูดาว','ศูนย์ฝึก|นักบิน','สถานี|เรดาร์','สถานี|อวกาศ','หลุม|อุกกาบาต','ฐานบน|ดวงจันทร์','ทะเลแห่ง|ความสงบ','เหมือง|ฮีเลียม','ด้านมืด|ดวงจันทร์','หุบเขา|มาริเนอร์','ภูเขา|โอลิมปัส','โดม|เพาะปลูก','ทะเลทราย|แดง','ขั้ว|น้ำแข็ง','เมือง|ดาวอังคาร','วงแหวน|ดาวเสาร์','จุดแดง|ใหญ่','ดาว|ยูโรปา','ดาว|ไททัน','ขอบระบบ|สุริยะ'],
    sp:{chest:'กล่อง|เสบียง',tax:'ค่า|เชื้อเพลิง',port:'ประตู|วาร์ป',reroll:'เร่ง|เครื่อง',bonus:'จุดพัก|นักบิน'}},
  robot:{zones:['โรงงานหุ่นยนต์','เมืองอัจฉริยะ','ห้องแล็บวิจัย','ศูนย์ข้อมูล'],
    props:['สายพาน|ประกอบ','ห้อง|เชื่อมเหล็ก','คลัง|ชิ้นส่วน','ห้อง|ทดสอบ','แขนกล|ยักษ์','บ้าน|อัจฉริยะ','ถนนรถ|ไร้คนขับ','สถานี|ชาร์จ','สวน|โซลาร์เซลล์','ลาน|โดรน','หอคอย|สื่อสาร','แล็บ|เคมี','แล็บ|ปัญญาประดิษฐ์','แล็บ|เลเซอร์','แล็บ|หุ่นยนต์จิ๋ว','แล็บ|พิมพ์สามมิติ','แล็บ|ควอนตัม','ห้อง|เซิร์ฟเวอร์','คลาวด์|ข้อมูล','ศูนย์|ความปลอดภัย','หอคอย|ดาวเทียม','ซูเปอร์|คอมพิวเตอร์'],
    sp:{chest:'กล่อง|อะไหล่',tax:'ค่า|ซ่อมบำรุง',port:'ประตู|เทเลพอร์ต',reroll:'โหมด|เทอร์โบ',bonus:'ชาร์จ|ด่วน'}},
  park:{zones:['ลานม้าหมุน','โซนผจญภัย','สวนน้ำ','ถนนขนมและเกม'],
    props:['ประตู|ทางเข้า','ม้าหมุน','รถไฟ|เด็กเล่น','ถ้วยกาแฟ|หมุน','บ้าน|ลูกโป่ง','รถไฟ|เหาะ','บ้านผี','ปราสาท|ผจญภัย','เรือ|ไวกิ้ง','หอ|ดิ่งพสุธา','ชิงช้า|สวรรค์','สระ|คลื่น','สไลเดอร์|ยักษ์','แม่น้ำ|ล่องแพ','เรือ|บั๊มเปอร์','น้ำพุ|เต้นระบำ','เกาะ|สวนน้ำ','ร้าน|สายไหม','ร้าน|ป๊อปคอร์น','ซุ้ม|ปาเป้า','ร้าน|ตุ๊กตา','เวที|การแสดง'],
    sp:{chest:'กล่อง|รางวัล',tax:'ค่า|ตั๋วเข้า',port:'รถไฟ|รอบสวน',reroll:'ตั๋ว|ด่วน',bonus:'ลาน|พาเหรด'}},
  garden:{zones:['สวนกุหลาบ','ทุ่งทานตะวัน','สวนญี่ปุ่น','เรือนกระจก'],
    props:['ซุ้ม|กุหลาบ','ม้านั่ง|ใต้ซุ้ม','แปลง|กุหลาบแดง','เขาวงกต|พุ่มไม้','น้ำพุ|ผีเสื้อ','ทุ่ง|ทานตะวัน','กังหันลม','ฟาร์ม|ผึ้ง','บ้าน|ไร่','ทุ่ง|ลาเวนเดอร์','ทุ่ง|ทิวลิป','สะพาน|ไม้แดง','บ่อปลา|คาร์ป','สวนหิน','ศาลา|ชมจันทร์','อุโมงค์|ซากุระ','สวน|บอนไซ','เรือน|กล้วยไม้','สวน|กระบองเพชร','บ้าน|ผีเสื้อ','สวน|บัวยักษ์','เรือนกระจก|ใหญ่'],
    sp:{chest:'ตะกร้า|เมล็ดพันธุ์',tax:'ค่า|บำรุงสวน',port:'รถราง|ชมสวน',reroll:'สายลม|พัดพา',bonus:'งาน|ดอกไม้บาน'}}
};
function tb(room){return AKP.THEME_BOARD[(room&&room.theme)||'island']||AKP.THEME_BOARD.island;}
/* ป้ายบนกระดาน (มีเครื่องหมาย | ขึ้นบรรทัดใหม่) */
AKP.tileLabel=function(room,i){var t=AKP.tile(i),T=tb(room);if(t.type==='prop')return T.props[PROP_ORDER.indexOf(t.i)];return T.sp[t.type]||AKP.BOARD_SP[t.type]||t.short;};
AKP.tileName=function(room,i){return String(AKP.tileLabel(room,i)||'').replace(/\|/g,'');};
AKP.boardZone=function(i){return Math.floor((((i%40)+40)%40)/10);};
AKP.zoneNames=function(room){return tb(room).zones;};
AKP.zoneName=function(room,i){return tb(room).zones[AKP.boardZone(i)];};
AKP.groupCat=function(room,grp){var cs=AKP.cats(room);return cs[grp%cs.length];};
AKP.propName=AKP.tileName;
/* หน้าตาช่องสำหรับฉาก 3 มิติและกระดาน 2 มิติ */
AKP.boardTiles=function(room){var money=AKP.rule(room,'land')==='money',r=[];for(var i=0;i<40;i++){var t=AKP.tile(i);
  if(t.type==='prop'){var gc=AKP.GROUP_COLORS[t.group];r.push({kind:'prop',top:gc[0],edge:gc[1],label:AKP.tileLabel(room,i),sub:money?'฿'+t.price:''});}
  else{var sc=AKP.SPECIAL_COLORS[t.type];r.push({kind:t.type,top:sc[0],edge:sc[1],label:AKP.tileLabel(room,i)});}}return r;};
AKP.nextPort=function(prog){var p=((prog%40)+40)%40;for(var s=1;s<=40;s++){if(AKP.tile(p+s).type==='port')return prog+s;}return prog;};
AKP.goal=function(room){var l=AKP.rule(room,'laps');return l?40*l:0;};
/* หมากบนกระดาน: แบบทีมใช้หมากทีม แบบเดี่ยวใช้หมากรายคน */
AKP.tokens=function(room){if(!room)return [];return AKP.entities(room).map(function(e,i){var hat=(e.d&&e.d.hat)||(AKP.isTeamId(e.id)?['gem','ball','box','cone','ring','gem'][e.idx%6]:'gem');return {id:e.id,name:e.name,color:e.color,hat:hat,pos:(e.d&&e.d.prog)||0,idx:i,out:!!(e.d&&e.d.out)};});};
/* สีบนช่องที่มีเจ้าของ: ที่ดินมีบ้าน ยึดดินแดนเป็นธง */
AKP.boardProps=function(room){var m={},flag=AKP.rule(room,'land')==='flag',src=room.props||{};
  Object.keys(src).forEach(function(k){var p=src[k];if(p&&p.o)m[k]={color:AKP.ecolor(room,p.o),lvl:flag?0:(p.l||0),flag:flag};});return m;};

/* ---------- เงินและที่ดิน ---------- */
AKP.MONO={salary:200,loanParts:3};
AKP.mcfg=function(room){return {start:AKP.rule(room,'startMoney'),salary:AKP.MONO.salary,loanCap:AKP.rule(room,'loanCap'),loanRate:AKP.rule(room,'loanRate'),loanParts:AKP.MONO.loanParts,elimWrong:AKP.rule(room,'elimWrong'),rounds:AKP.rule(room,'rounds')};};
AKP.toll=function(price,lvl){return Math.round(price*[.15,.4,.8,1.2,1.8][lvl||0]/5)*5;};
AKP.upCost=function(price){return Math.round(price*.5/10)*10;};
AKP.propValue=function(price,lvl){return price+(lvl||0)*AKP.upCost(price);};
AKP.LEVEL_NAME=['ที่ดินเปล่า','บ้าน 1 หลัง','บ้าน 2 หลัง','บ้าน 3 หลัง','โรงแรม'];
AKP.ownedBy=function(room,eid){var props=room.props||{},r=[];Object.keys(props).forEach(function(k){var p=props[k];if(p&&p.o===eid)r.push({i:+k,l:p.l||0,price:AKP.tile(+k).price});});return r.sort(function(a,b){return a.i-b.i;});};
AKP.netWorth=function(room,eid){var e=AKP.edata(room,eid)||{},v=e.money||0;AKP.ownedBy(room,eid).forEach(function(p){v+=AKP.propValue(p.price,p.l);});return v-((e.loan&&e.loan.debt)||0);};

/* ---------- รางวัล ค่าปรับ และการ์ดเสี่ยงโชค (หน่วยเป็นเงินเมื่อเปิดระบบซื้อที่ดิน ไม่เช่นนั้นเป็นดาว) ---------- */
AKP.unit=function(room){return AKP.rule(room,'land')==='money'?'money':'stars';};
AKP.REWARD={money:[100,200,300],stars:[1,1,2]};
AKP.FEE={money:100,stars:1};
AKP.amountText=function(room,v){var a=Math.abs(v);return AKP.unit(room)==='money'?'฿'+a.toLocaleString():a+' ดาว';};
AKP.CARDS=[
  {t:'เดินหน้า 3 ช่อง',k:'move',v:3},
  {t:'ถอยหลัง 2 ช่อง',k:'move',v:-2},
  {t:'ขึ้นเรือไปท่าเรือถัดไป',k:'port'},
  {t:'โยนเหรียญ 1 เหรียญ ออกหัวรับรางวัลใหญ่ (โอกาส 1/2)',k:'coin'},
  {t:'ทอยลูกเต๋า 1 ลูก ได้ 5 หรือ 6 รับรางวัลใหญ่ (โอกาส 2/6)',k:'die'},
  {t:'หยิบลูกบอลจากถุงที่มีสีแดง 1 ลูก สีฟ้า 3 ลูก ได้สีแดงรับรางวัลใหญ่ (โอกาส 1/4)',k:'ball'},
  {t:'ได้รางวัลนักเรียนตั้งใจเรียน',k:'reward',v:1},
  {t:'ลืมทำการบ้าน เสียค่าปรับ',k:'fee'},
  {t:'ไปที่จุดเริ่ม',k:'start'},
  {t:'จ่ายค่าซ่อมบ้าน หลังละ 25',k:'repair',money:true},
  {t:'ทุกคนให้ของขวัญคุณคนละ 20',k:'gift',money:true}
];
AKP.cards=function(room){var m=AKP.unit(room)==='money';return AKP.CARDS.filter(function(c){return !c.money||m;});};
/* ---------- หน้าตาหมาก ---------- */
AKP.HATS={gem:'เพชร',ball:'ลูกบอล',box:'กล่อง',cone:'กรวย',ring:'ห่วง'};
/* ---------- เหตุการณ์พิเศษประจำช่วงเวลา ---------- */
AKP.EVENTS={
  tide:{name:'น้ำขึ้น ช่องเดินทางปิด',desc:'ช่องเดินทางไม่พาไปไหน'},
  festival:{name:'เทศกาลสมบัติ',desc:'หีบสมบัติให้รางวัลสองเท่า'},
  calm:{name:'วันอภัยโทษ',desc:'ตกช่องไปคุกไม่ต้องเข้าคุก'},
  double:{name:'ตอบถูกได้สองเท่า',desc:'ตอบถูกได้ดาวเพิ่มอีก 1 ดวง'},
  hard:{name:'ด่านท้าทาย',desc:'โจทย์ยากขึ้น ตอบถูกได้ดาวเพิ่ม 1 ดวง'},
  sale:{name:'ที่ดินลดราคา',desc:'ซื้อที่ดินและอัปเกรดลดราคาร้อยละ 20',money:true}
};
AKP.eventsFor=function(room){var m=AKP.unit(room)==='money';return Object.keys(AKP.EVENTS).filter(function(k){return !AKP.EVENTS[k].money||m;});};
AKP.event=function(room){var e=room&&room.event,now=AKP.DB?AKP.DB.now():Date.now();return e&&e.k&&(e.until||0)>now&&!(room.pause&&room.pause.at)?e.k:null;};
/* ---------- ไอเทมแลกด้วยดาว ---------- */
AKP.ITEMS={
  shield:{name:'โล่',cost:2,desc:'กันการถูกจับเข้าคุก ภาษี และค่าปรับได้ 1 ครั้ง (ใช้ให้อัตโนมัติ)'},
  dice3:{name:'ลูกเต๋าลูกที่ 3',cost:2,desc:'ตาถัดไปทอย 3 ลูก เดินไกลขึ้น'},
  pick:{name:'เลือกหมวดโจทย์',cost:1,desc:'โจทย์ข้อถัดไปเป็นหมวดที่เราเลือก'}
};

/* ---------- คะแนนรวม: เงินและที่ดิน ธง ดาว รวมเป็นคะแนนเดียว ---------- */
AKP.SCORE={baht:10,flag:20,star:10,finish:50};
AKP.scoreTextFor=function(room){var S=AKP.SCORE,land=AKP.rule(room,'land'),a=[];if(land==='money')a.push('ทรัพย์สิน ฿'+S.baht+' = 1 คะแนน');if(land==='flag')a.push('ธง 1 ผืน = '+S.flag+' คะแนน');a.push('ดาว 1 ดวง = '+S.star+' คะแนน');if(AKP.rule(room,'laps'))a.push('เข้าเส้นชัยก่อน +'+S.finish+' คะแนน');return a.join(' · ');};
AKP.flagCount=function(room){var c={},ps=room.props||{};if(AKP.rule(room,'land')!=='flag')return c;Object.keys(ps).forEach(function(k){var o=ps[k]&&ps[k].o;if(o)c[o]=(c[o]||0)+1;});return c;};
AKP.scoreOf=function(room,eid,fc){
  var d=AKP.edata(room,eid)||{},land=AKP.rule(room,'land'),S=AKP.SCORE,o={money:0,worth:0,flags:0,stars:d.stars||0,bonus:d.bonus||0,parts:[]};
  if(land==='money'){o.money=d.money||0;o.worth=AKP.netWorth(room,eid);var mp=Math.max(0,Math.floor(o.worth/S.baht));o.parts.push(['ทรัพย์สิน ฿'+o.worth.toLocaleString(),mp]);}
  if(land==='flag'){o.flags=(fc||AKP.flagCount(room))[eid]||0;o.parts.push(['ธง '+o.flags+' ผืน',o.flags*S.flag]);}
  o.parts.push(['ดาว '+o.stars+' ดวง',o.stars*S.star]);if(o.bonus)o.parts.push(['เข้าเส้นชัยก่อน',o.bonus]);
  o.total=o.parts.reduce(function(a,p){return a+p[1];},0);return o;};
AKP.standing=function(room){
  var fc=AKP.flagCount(room);
  return AKP.entities(room).map(function(e){var d=e.d||{},s=AKP.scoreOf(room,e.id,fc);
    return {id:e.id,name:e.name,color:e.color,bot:!!e.bot,score:s.total,sc:s,out:!!d.out,outAt:d.outAt||0,stars:s.stars,money:s.money,flags:s.flags,prog:d.prog||0,label:d.out?'ออกจากเกม':s.total.toLocaleString()+' คะแนน'};})
    .sort(function(a,b){if(a.out!==b.out)return a.out?1:-1;if(a.out&&b.out)return b.outAt-a.outAt;return b.score-a.score||b.stars-a.stars;});
};
AKP.awards=function(room){
  var ps=AKP.list(room.players).filter(function(p){return !p.bot;}),rows=[],s=AKP.standing(room),w=s[0],land=AKP.rule(room,'land');if(!s.length)return rows;
  rows.push(['คะแนนรวมสูงสุด',w?w.name+' ('+w.score.toLocaleString()+' คะแนน)':'-']);
  var by=function(f){return ps.slice().sort(function(a,b){return f(b)-f(a);})[0];};
  if(ps.length){var ac=by(function(x){return x.tries?(x.ok||0)/x.tries+(x.tries/10000):0;});rows.push(['ตอบแม่นที่สุด',ac.tries?ac.name+' ('+(ac.ok||0)+' จาก '+ac.tries+')':'ยังไม่มีผู้ตอบ']);}
  var st=s.slice().sort(function(a,b){return b.stars-a.stars;})[0];rows.push(['ดาวมากที่สุด',st&&st.stars?st.name+' ('+st.stars+' ดวง)':'-']);
  if(land==='money'){var most=s.map(function(e){return {n:e.name,c:AKP.ownedBy(room,e.id).length};}).sort(function(a,b){return b.c-a.c;})[0];rows.push(['มีที่ดินมากที่สุด',most&&most.c?most.n+' ('+most.c+' แปลง)':'ยังไม่มีผู้ซื้อที่ดิน']);}
  if(land==='flag'){var fl=s.slice().sort(function(a,b){return b.flags-a.flags;})[0];rows.push(['ยึดช่องได้มากที่สุด',fl&&fl.flags?fl.name+' ('+fl.flags+' ช่อง)':'-']);}
  var far=s.slice().sort(function(a,b){return b.prog-a.prog;})[0];rows.push(['เดินได้ไกลที่สุด',far&&far.prog?far.name+' ('+far.prog+' ช่อง)':'-']);
  return rows;
};

/* ---------- ใครออนไลน์อยู่ และเครื่องไหนทำหน้าที่ดูแลเกม ---------- */
AKP.SEEN_MS=30000;
AKP.isOnline=function(room,p){if(!p)return false;if(p.bot)return true;if(p.seen==null)return true;return (AKP.DB?AKP.DB.now():Date.now())-p.seen<AKP.SEEN_MS;};
AKP.entityOnline=function(room,id){if(AKP.isTeamId(id))return AKP.members(room,+String(id).slice(1)).some(function(p){return AKP.isOnline(room,p);});return AKP.isOnline(room,room.players&&room.players[id]);};
/* จอฉายของครูดูแลเกมเมื่อเปิดอยู่ ไม่เช่นนั้นเครื่องนักเรียนคนแรกที่ยังออนไลน์ดูแลแทน */
AKP.leader=function(room){var now=AKP.DB?AKP.DB.now():Date.now();if(!room)return null;if(room.hostSeen&&now-room.hostSeen<15000)return 'host';
  var ps=AKP.list(room.players).filter(function(p){return !p.bot&&p.seen&&now-p.seen<25000;}).sort(function(a,b){return (a.joinedAt||0)-(b.joinedAt||0);});
  if(room.ownerSid&&ps.some(function(p){return p.id===room.ownerSid;}))return room.ownerSid;return ps.length?ps[0].id:null;};
AKP.isOver=function(room){return !!room&&(room.status==='ended'||!!room.over);};

/* ---------- ตาถัดไป (ผลัดกันทอยเสมอ) ---------- */
AKP.turnNext=function(r){
  var now=AKP.DB?AKP.DB.now():Date.now(),all=AKP.entities(r),t=r.turn||{},ci=-1,u={},goal=AKP.goal(r),rounds=AKP.rule(r,'rounds');
  all.forEach(function(x,i){if(x.id===t.eid)ci=i;});
  var alive=all.filter(function(x){return !(x.d&&x.d.out);}),order=[];
  for(var s=1;s<=all.length;s++){var k=((ci+s)%all.length+all.length)%all.length,x=all[k];if(!(x.d&&x.d.out))order.push({x:x,wrap:ci>=0&&k<=ci});}
  var pick=order.filter(function(o){return AKP.entityOnline(r,o.x.id);})[0]||order[0];
  var round=(r.round||1)+(pick&&pick.wrap?1:0);
  var done=goal&&all.some(function(x){return (x.d&&x.d.prog||0)>=goal;});
  if(!pick||(all.length>1&&alive.length<=1)||(rounds&&round>rounds)||(r.endsAt&&now>=r.endsAt)||done){u.over=true;u.turn=null;return u;}
  u.round=round;var nxt=pick.x,sid=nxt.id;
  if(AKP.isTeamId(nxt.id)){var tm=+String(nxt.id).slice(1),mem=AKP.members(r,tm),ptr=(nxt.d&&nxt.d.ptr)||0,ch=ptr%Math.max(1,mem.length);
    for(var j=0;j<mem.length;j++){var c=(ptr+j)%mem.length;if(AKP.isOnline(r,mem[c])){ch=c;break;}}
    sid=mem.length?mem[ch].id:null;u['teams/'+tm+'/ptr']=ch+1;}
  u.turn={eid:nxt.id,sid:sid,n:(t.n||0)+1,phase:'roll',at:now};return u;
};
/* ค่าเริ่มต้นของผู้เล่นหรือทีมเมื่อเริ่มเกม */
AKP.startState=function(room){
  var u={status:'playing',startedAt:AKP.DB.now(),event:null,pause:null,exp:null,props:null,trades:null,over:null,round:1,feed:null,flags:null,turn:null,endedAt:null};
  var m=AKP.rule(room,'minutes');u.endsAt=m?AKP.DB.now()+m*60000:null;
  var money=AKP.unit(room)==='money',init={prog:0,stars:0,bonus:0,out:false,outAt:null,outReason:null,wrongStreak:0,items:null,money:money?AKP.rule(room,'startMoney'):null,loan:null,loanUsed:false,jail:null,jailTries:null,fin:null};
  var team=AKP.isTeamRoom(room),T=AKP.rule(room,'teams');
  AKP.list(room.players).forEach(function(p){var b='players/'+p.id+'/';if(!team)Object.keys(init).forEach(function(k){u[b+k]=init[k];});else{u[b+'prog']=0;u[b+'stars']=0;}});
  if(team)for(var i=0;i<T;i++)u['teams/'+i]=JSON.parse(JSON.stringify(init));
  var r3=JSON.parse(JSON.stringify(room));Object.keys(u).forEach(function(k){var ps=k.split('/'),o=r3;for(var j=0;j<ps.length-1;j++){if(!o[ps[j]]||typeof o[ps[j]]!=='object')o[ps[j]]={};o=o[ps[j]];}o[ps[ps.length-1]]=u[k];});
  var nu=AKP.turnNext(r3);if(!nu.turn)return null;Object.keys(nu).forEach(function(k){if(k!=='round')u[k]=nu[k];});return u;
};

/* ---------- ทัวร์นาเมนต์: สะสมแต้มตามอันดับจากหลายรอบ (รายคน) ---------- */
AKP.TOUR_POINTS=[10,8,6,5,4,3];AKP.TOUR_JOIN=2;
AKP.tourPoints=function(tour){var p=AKP.arr(tour&&tour.points).map(Number).filter(function(x){return x>=0;});return {list:p.length?p:AKP.TOUR_POINTS,join:tour&&tour.join!=null?+tour.join:AKP.TOUR_JOIN};};
/* อันดับรายคนของห้องที่จบแล้ว คะแนนเท่ากันได้อันดับเดียวกัน */
AKP.placements=function(room){var st=AKP.standing(room),out={},prev=null,place=0;
  st.forEach(function(x,i){var key=x.out?'out'+x.outAt:'s'+x.score+'|'+x.stars;if(key!==prev){place=i+1;prev=key;}out[x.id]={place:place,label:x.label};});return out;};
AKP.tourTable=function(tour,rooms,students){
  var pts=AKP.tourPoints(tour),rs=AKP.list(rooms).filter(function(r){return r.tourId===tour.id;}).sort(function(a,b){return (a.createdAt||0)-(b.createdAt||0);});
  var rows={};AKP.list(students).forEach(function(s){rows[s.id]={sid:s.id,name:s.name,no:s.no||0,pts:[],total:0,firsts:0,played:0};});
  rs.forEach(function(r,ri){var pl=r.status==='ended'?AKP.placements(r):null;
    Object.keys(rows).forEach(function(sid){var v=null;if(pl&&pl[sid]){var pc=pl[sid].place;v=(pts.list[pc-1]!=null?pts.list[pc-1]:pts.join);rows[sid].total+=v;rows[sid].played++;if(pc===1)rows[sid].firsts++;}rows[sid].pts[ri]=v;});});
  var list=Object.keys(rows).map(function(k){return rows[k];}).sort(function(a,b){return b.total-a.total||b.firsts-a.firsts||(a.no-b.no);});
  var prev=null,rank=0;list.forEach(function(x,i){var key=x.total+'|'+x.firsts;if(key!==prev){rank=i+1;prev=key;}x.rank=rank;});
  return {rounds:rs.map(function(r,i){return {n:i+1,id:r.id,status:r.status,createdAt:r.createdAt};}),rows:list};
};

/* ---------- ทัวร์นาเมนต์แข่งตัวต่อตัว (1 ต่อ 1): แพ้คัดออก และลีกพบกันหมด ---------- */
AKP.TOUR_FORMATS={points:'สะสมแต้มตามอันดับ (หลายคนต่อห้อง)',knockout:'แพ้คัดออก แบ่งสายจนถึงรอบชิงชนะเลิศ',league:'ลีกพบกันหมด สะสมคะแนนแบบฟุตบอล'};
AKP.LEAGUE_PTS={win:3,draw:1,loss:0};
AKP.tourFormat=function(t){return (t&&t.format)||'points';};
AKP.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
/* สายแพ้คัดออก: รอบแรกทุกคนได้แข่ง จับคู่ตามลำดับที่สุ่มไว้ ใช้ได้กับผู้เล่นทุกจำนวน ไม่ต้องเป็น 4, 8, 16, 32
   รอบไหนจำนวนคนเป็นคี่ จะมี 1 คนได้บาย (ผ่านเข้ารอบถัดไปโดยไม่ต้องแข่ง) และสลับตำแหน่งที่ได้บายแต่ละรอบ คนเดิมจะได้ไม่ได้บายซ้ำ */
AKP.koMake=function(sids){var r1=[];for(var i=0;i<sids.length;i+=2)r1.push(i+1<sids.length?{a:sids[i],b:sids[i+1]}:{a:sids[i],b:''});return r1;};
AKP.koRoundName=function(k,total,players){var left=total-k;if(left===0)return 'รอบชิงชนะเลิศ';if(left===1)return 'รอบรองชนะเลิศ';if(players===8)return 'รอบ 8 คนสุดท้าย';if(players===16)return 'รอบ 16 คนสุดท้าย';return k===1?'รอบแรก':'รอบที่ '+k;};
/* ลีกพบกันหมด 1 ครั้ง (วิธีหมุนวงกลม) จำนวนคี่มีคนพักนัดละ 1 คน */
AKP.leagueMake=function(sids){var a=sids.slice();if(a.length%2)a.push('');var n=a.length,days=[];
  for(var d=0;d<n-1;d++){var ms=[];for(var i=0;i<n/2;i++){var x=a[i],y=a[n-1-i];if(x&&y)ms.push(d%2&&i===0?{a:y,b:x}:{a:x,b:y});}days.push(ms);
    a.splice(1,0,a.pop());}
  return days;};
/* ผลของนัดแข่ง จากห้องเกมล่าสุดของนัดนั้น หรือผลที่ครูตัดสินเอง */
AKP.matchResult=function(tour,mid,a,b,rooms){
  var o={mid:mid,a:a,b:b,room:null,status:'none',sa:null,sb:null,w:null,set:false};
  if(!a||!b){o.status=a||b?'bye':'wait';o.w=a&&!b?a:(b&&!a?b:null);if(!a&&!b)o.status='wait';return o;}
  var rs=AKP.list(rooms).filter(function(r){return r.tourId===tour.id&&r.tourMatch===mid;}).sort(function(x,y){return (y.createdAt||0)-(x.createdAt||0);});
  var r=rs[0];if(r){o.room=r.id;o.status=AKP.isOver(r)&&r.status!=='lobby'?'done':r.status;
    o.inA=!!(r.players&&r.players[a]);o.inB=!!(r.players&&r.players[b]);
    if(r.status!=='lobby'){var st=AKP.standing(r),pa=null,pb=null;st.forEach(function(x,i){if(x.id===a)pa={i:i,x:x};if(x.id===b)pb={i:i,x:x};});
      o.sa=pa?pa.x.score:0;o.sb=pb?pb.x.score:0;
      if(o.status==='done'){var oa=pa&&pa.x.out,ob=pb&&pb.x.out;
        if(!pa&&pb)o.w=b;else if(pa&&!pb)o.w=a;else if(oa&&!ob)o.w=b;else if(ob&&!oa)o.w=a;else if(o.sa>o.sb)o.w=a;else if(o.sb>o.sa)o.w=b;else o.w='draw';}}}
  var ov=tour.res&&tour.res[mid];if(ov&&ov.w){o.w=ov.w;o.set=true;o.status='done';}
  return o;};
AKP.koState=function(tour,rooms){
  var r1=AKP.arr(tour.ko);if(!r1.length)return {rounds:[],total:0,champ:null};
  var total=1,c=r1.length;while(c>1){c=Math.ceil(c/2);total++;}
  var players1=0;r1.forEach(function(m){players1+=(m.a?1:0)+(m.b?1:0);});
  var rounds=[],prev=null;
  for(var k=1;k<=total;k++){var ms=[],plan=[];
    /* fl = ช่องนี้อาจเป็นคนที่เคยได้บายมาแล้ว เลือกให้บายเฉพาะช่องที่ไม่มีคนเคยได้บาย คนเดิมจะไม่ได้บายซ้ำ */
    if(k===1)r1.forEach(function(m){plan.push([m.a||'',m.b||'',!m.b]);});
    else{var slots=prev.map(function(p){return p.w&&p.w!=='draw'?p.w:null;}),fl=prev.map(function(p){return !!p.fl;}),L=slots.length,bye=-1;
      if(L%2){var cand=[];fl.forEach(function(f,i){if(!f)cand.push(i);});bye=cand.length?(k%2===0?cand[0]:cand[cand.length-1]):(k%2===0?0:L-1);}
      var rest=[];slots.forEach(function(x,i){if(i!==bye)rest.push(i);});
      for(var j=0;j<rest.length;j+=2)plan.push([slots[rest[j]],slots[rest[j+1]],fl[rest[j]]||fl[rest[j+1]]]);
      if(bye>=0)plan.push([slots[bye],'',true]);}
    plan.forEach(function(pr,i){var a=pr[0],b=pr[1],mid='k'+k+'_'+i,res;
      if(k>1&&(a===null||b===null))res={mid:mid,a:a,b:b,status:'wait',w:null};else res=AKP.matchResult(tour,mid,a,b,rooms);
      res.n=i+1;res.fl=pr[2];ms.push(res);});
    var pl=k===1?players1:prev.length;
    rounds.push({k:k,name:AKP.koRoundName(k,total,pl),players:pl,matches:ms});prev=ms;}
  var fin=prev&&prev[0],champ=fin&&fin.w&&fin.w!=='draw'?fin.w:null;
  return {rounds:rounds,total:total,champ:champ};};
AKP.leagueState=function(tour,rooms,students){
  var days=AKP.arr(tour.days).map(function(d){return AKP.arr(d);}),P=AKP.LEAGUE_PTS,rows={};
  AKP.arr(tour.players).forEach(function(sid){var s=students&&students[sid];rows[sid]={sid:sid,name:s?s.name:sid,no:s&&s.no||0,P:0,W:0,D:0,L:0,F:0,A:0,pts:0,form:[]};});
  var out=days.map(function(ms,di){return {k:di+1,name:'นัดที่ '+(di+1),matches:ms.map(function(m,i){var res=AKP.matchResult(tour,'d'+(di+1)+'_'+i,m.a,m.b,rooms);res.n=i+1;
    if(res.status==='done'&&rows[m.a]&&rows[m.b]){var A=rows[m.a],B=rows[m.b];A.P++;B.P++;A.F+=res.sa||0;A.A+=res.sb||0;B.F+=res.sb||0;B.A+=res.sa||0;
      if(res.w===m.a){A.W++;B.L++;A.pts+=P.win;B.pts+=P.loss;A.form.push('W');B.form.push('L');}else if(res.w===m.b){B.W++;A.L++;B.pts+=P.win;A.pts+=P.loss;B.form.push('W');A.form.push('L');}
      else{A.D++;B.D++;A.pts+=P.draw;B.pts+=P.draw;A.form.push('D');B.form.push('D');}}
    return res;})};});
  var list=Object.keys(rows).map(function(k){var x=rows[k];x.diff=x.F-x.A;return x;}).sort(function(a,b){return b.pts-a.pts||b.diff-a.diff||b.F-a.F||b.W-a.W||(a.no-b.no);});
  var prev=null,rank=0;list.forEach(function(x,i){var key=x.pts+'|'+x.diff+'|'+x.F;if(key!==prev){rank=i+1;prev=key;}x.rank=rank;});
  var played=0,all=0;out.forEach(function(d){d.matches.forEach(function(m){all++;if(m.status==='done')played++;});});
  return {days:out,rows:list,played:played,all:all};};
/* แผนแข่งแบบไม่ต้องรอกัน: ทุกคู่ที่รู้ตัวผู้เล่นครบและทั้งสองคนว่าง (ไม่ได้อยู่ในนัดอื่นที่ยังไม่จบ) แข่งได้ทันที ไม่ต้องรอคู่อื่นในรอบเดียวกันแข่งเสร็จ */
AKP.tourPlan=function(tour,rooms,students){
  var f=AKP.tourFormat(tour),R=f==='knockout'?AKP.koState(tour,rooms).rounds:(f==='league'?AKP.leagueState(tour,rooms,students).days:[]),all=[],busy={};
  R.forEach(function(D){D.matches.forEach(function(m){m.rname=D.name;m.label=D.name+' คู่ที่ '+m.n;all.push(m);if(m.status==='lobby'||m.status==='playing'){busy[m.a]=1;busy[m.b]=1;}});});
  /* แพ้คัดออกที่คะแนนเท่ากันรอครูตัดสิน ถือว่าสองคนนั้นยังไม่ว่าง */
  all.forEach(function(m){if(f==='knockout'&&m.status==='done'&&m.w==='draw'&&!m.set){busy[m.a]=1;busy[m.b]=1;}});
  var canMake=[],b2={};Object.keys(busy).forEach(function(k){b2[k]=1;});
  all.forEach(function(m){if(m.a&&m.b&&m.status==='none'&&!b2[m.a]&&!b2[m.b]){canMake.push(m);b2[m.a]=1;b2[m.b]=1;}});
  return {rounds:R,all:all,busy:busy,canMake:canMake,
    canStart:all.filter(function(m){return m.status==='lobby'&&m.inA&&m.inB;}),
    live:all.filter(function(m){return m.status==='lobby'||m.status==='playing'||(f==='knockout'&&m.status==='done'&&m.w==='draw'&&!m.set);})};};
/* นัดของนักเรียนคนหนึ่งที่ยังไม่จบ (นัดแรกที่ถึงคิว) */
AKP.myNextMatch=function(tour,rooms,students,sid){
  var f=AKP.tourFormat(tour),R=f==='knockout'?AKP.koState(tour,rooms).rounds:(f==='league'?AKP.leagueState(tour,rooms,students).days:[]);
  var i,j,m;for(i=0;i<R.length;i++)for(j=0;j<R[i].matches.length;j++){m=R[i].matches[j];if((m.a===sid||m.b===sid)&&m.a&&m.b&&(m.status==='lobby'||m.status==='playing'))return {round:R[i],m:m,opp:m.a===sid?m.b:m.a};}
  for(i=0;i<R.length;i++)for(j=0;j<R[i].matches.length;j++){m=R[i].matches[j];if((m.a===sid||m.b===sid)&&m.a&&m.b&&m.status!=='done')return {round:R[i],m:m,opp:m.a===sid?m.b:m.a};}
  return null;};
/* หน้าตาสายการแข่งและตารางคะแนน ใช้ร่วมกันทั้งหลังบ้าน จอฉาย และหน้านักเรียน */
AKP.tourCss='.tko{display:flex;gap:14px;overflow-x:auto;padding-bottom:6px;align-items:stretch}.tko .col{display:flex;flex-direction:column;gap:8px;min-width:190px}.tko .ms{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:10px}.tko h4{margin:0;text-align:center;font-size:15px;color:#6D4C41}'+
  '.tmt{background:#fff;border:2px solid #E0D6C8;border-radius:12px;padding:6px 8px;display:flex;flex-direction:column;gap:2px;font-size:15px}.tmt .pl{display:flex;justify-content:space-between;gap:6px}.tmt .pl.win{font-weight:700;color:#2E7D32}.tmt .pl.lose{color:#9E9E9E;text-decoration:line-through}.tmt .st{font-size:12px;color:#8D6E63}'+
  '.tmt.live{border-color:#FB8C00;box-shadow:0 0 0 3px rgba(251,140,0,.2)}.tchamp{font-size:22px;font-weight:700;text-align:center;padding:8px;border-radius:12px;background:#FFF3C4}'+
  '.tlg{width:100%;border-collapse:collapse;font-size:15px}.tlg th,.tlg td{padding:6px 5px;white-space:nowrap;border-bottom:1px solid #EFE6DA;text-align:center}.tlg td.nm,.tlg th.nm{text-align:left}.tlg tr.me td{background:#FFF8E1;font-weight:700}.tlg .f{display:inline-block;width:18px;height:18px;border-radius:50%;color:#fff;font-size:11px;line-height:18px;margin:0 1px}.tlg .fW{background:#43A047}.tlg .fD{background:#9E9E9E}.tlg .fL{background:#E53935}';
AKP.tourCssOnce=function(){if(typeof document==='undefined'||document.getElementById('tourCss'))return;var st=document.createElement('style');st.id='tourCss';st.textContent=AKP.tourCss;document.head.appendChild(st);};
AKP.matchStatusText=function(m){return {none:'ยังไม่สร้างห้อง',lobby:'รอผู้เล่นเข้าห้อง',playing:'กำลังแข่ง',done:m.set?'ครูตัดสินผล':'จบแล้ว',bye:'ผ่านเข้ารอบ (บาย)',wait:'รอผลรอบก่อน'}[m.status]||m.status;};
AKP.tourHtml=function(tour,rooms,students,o){o=o||{};AKP.tourCssOnce();var E=AKP.esc,f=AKP.tourFormat(tour),nm=function(sid){if(!sid)return sid===''?'บาย':'รอผล';var s=students&&students[sid];return s?s.name:'?';};
  if(f==='knockout'){var K=AKP.koState(tour,rooms),h='';if(K.champ)h+='<div class="tchamp">🏆 แชมป์: '+E(nm(K.champ))+'</div>';
    h+='<div class="tko">'+K.rounds.map(function(R){return '<div class="col"><h4>'+E(R.name)+'</h4><div class="ms">'+R.matches.map(function(m){
      var cls=function(sid){return m.w&&m.w!=='draw'&&sid?(m.w===sid?' win':' lose'):'';},sc=function(v){return v==null||m.status==='bye'?'':Number(v).toLocaleString();};
      return '<div class="tmt'+(m.status==='playing'?' live':'')+'"><div class="pl'+cls(m.a)+(o.me&&m.a===o.me?' me':'')+'"><span>'+E(nm(m.a))+'</span><span>'+sc(m.sa)+'</span></div><div class="pl'+cls(m.b)+'"><span>'+E(nm(m.b))+'</span><span>'+sc(m.sb)+'</span></div><div class="st">'+E(AKP.matchStatusText(m))+(m.w==='draw'&&!m.set?' · คะแนนเท่ากัน รอครูตัดสิน':'')+'</div></div>';}).join('')+'</div></div>';}).join('')+'</div>';
    return h;}
  if(f==='league'){var L=AKP.leagueState(tour,rooms,students),rows=o.limit?L.rows.slice(0,o.limit):L.rows;
    var h2='<div style="overflow-x:auto"><table class="tlg"><thead><tr><th>อันดับ</th><th class="nm">ชื่อ</th><th title="แข่ง">แข่ง</th><th>ชนะ</th><th>เสมอ</th><th>แพ้</th><th title="คะแนนในเกมได้-เสีย">ได้-เสีย</th><th>แต้ม</th>'+(o.form?'<th>ผล 5 นัดล่าสุด</th>':'')+'</tr></thead><tbody>'+
      rows.map(function(x){return '<tr'+(o.me&&x.sid===o.me?' class="me"':'')+'><td>'+x.rank+'</td><td class="nm">'+E(x.name)+'</td><td>'+x.P+'</td><td>'+x.W+'</td><td>'+x.D+'</td><td>'+x.L+'</td><td>'+(x.diff>0?'+':'')+x.diff.toLocaleString()+'</td><td><b>'+x.pts+'</b></td>'+
        (o.form?'<td>'+x.form.slice(-5).map(function(c){return '<span class="f f'+c+'">'+({W:'ช',D:'ส',L:'พ'}[c])+'</span>';}).join('')+'</td>':'')+'</tr>';}).join('')+'</tbody></table></div>';
    return h2;}
  return '';};

/* ---------- เสียง ---------- */
(function(){
  var AC=null,G=null,on=true;
  function init(){if(AC)return;try{var K=g.AudioContext||g.webkitAudioContext;if(!K)return;AC=new K();G=AC.createGain();G.gain.value=.9;G.connect(AC.destination);}catch(e){AC=null;}}
  function tone(f,at,d,type,vol,to){if(!AC||!on)return;try{var t=AC.currentTime+(at||0),o=AC.createOscillator(),gn=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol||.2,t+.012);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn);gn.connect(G);o.start(t);o.stop(t+d+.05);}catch(e){}}
  function noise(at,d,vol,freq){if(!AC||!on)return;try{var t=AC.currentTime+(at||0),n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
    var s=AC.createBufferSource();s.buffer=b;var f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||2000;var gn=AC.createGain();gn.gain.value=vol||.2;s.connect(f);f.connect(gn);gn.connect(G);s.start(t);}catch(e){}}
  AKP.sfx={
    unlock:function(){init();if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}},
    ctx:function(){return AC;},out:function(){return G;},tone:tone,noise:noise,
    setOn:function(v){on=v;},isOn:function(){return on;},
    click:function(){tone(700,0,.06,'triangle',.15);},tick:function(){tone(990,0,.05,'square',.05);},
    dice:function(){for(var i=0;i<7;i++)noise(i*.1,.06,.35,1500+Math.random()*1800);},
    hop:function(k){var f=380+((k||0)%10)*34;tone(f,0,.11,'triangle',.22,f*1.6);},
    correct:function(){tone(784,0,.12,'triangle',.22);tone(1047,.1,.2,'triangle',.22);},
    wrong:function(){tone(230,0,.3,'sawtooth',.09,150);},
    star:function(){[1319,1568,2093].forEach(function(f,i){tone(f,i*.07,.14,'sine',.16);});},
    success:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*.08,.16,'triangle',.2);});},
    miss:function(){tone(330,0,.26,'sine',.16,235);},
    compass:function(){tone(988,0,.1,'sine',.18);tone(1319,.09,.1,'sine',.18);tone(1976,.18,.22,'sine',.18);},
    win:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){tone(f,i*.13,.22,'triangle',.24);});[523,659,784,1047].forEach(function(f){tone(f,.95,1.2,'sine',.14);});for(var i=0;i<6;i++)noise(.3+i*.28,.25,.12,900+i*500);}
  };
})();

/* ---------- ฐานข้อมูล: Firebase เมื่อใส่ค่าเชื่อมต่อแล้ว มิฉะนั้นใช้โหมดทดลองในเครื่อง ---------- */
var cfg=g.AKP_FIREBASE_CONFIG||{};
var useFb=!!(cfg.apiKey&&cfg.databaseURL&&g.firebase&&g.firebase.database&&g.firebase.auth);
AKP.local=!useFb;
AKP.configProblem=(cfg.apiKey&&!cfg.databaseURL)?'ค่าเชื่อมต่อ Firebase ไม่มี databaseURL ให้สร้าง Realtime Database ก่อน แล้วคัดลอกค่าเชื่อมต่อใหม่':((cfg.apiKey&&!useFb)?'โหลดตัวเชื่อม Firebase ไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ต':'');
function parts(p){return String(p||'').split('/').filter(function(x){return x!=='';});}

/* บัญชีสมาชิก (สมัครด้วยชื่อผู้ใช้ ไม่ใช้อีเมลจริง) ใช้อีเมลจำลองในโดเมนนี้ จึงแยกออกจากบัญชีครูได้ */
AKP.MEMBER_DOMAIN='members.akp.example.com';
function isMemberEmail(e){return String(e||'').toLowerCase().slice(-AKP.MEMBER_DOMAIN.length-1)==='@'+AKP.MEMBER_DOMAIN;}
function fbDB(){
  var app=firebase.initializeApp(cfg),db=firebase.database(),auth=firebase.auth(),offset=0,authCbs=[],memCbs=[];
  db.ref('.info/serverTimeOffset').on('value',function(s){offset=s.val()||0;});
  function teacherU(u){return !!(u&&!u.isAnonymous&&!isMemberEmail(u.email));}
  function memberU(u){return u&&!u.isAnonymous&&isMemberEmail(u.email)?u.uid:null;}
  auth.onAuthStateChanged(function(u){authCbs.forEach(function(cb){cb(teacherU(u));});memCbs.forEach(function(cb){cb(memberU(u));});});
  return {
    ready:function(){return new Promise(function(res,rej){var done=false,un=auth.onAuthStateChanged(function(u){if(u){if(!done){done=true;un();res();}}else{auth.signInAnonymously().catch(function(e){if(!done){done=true;un();rej(e);}});}});});},
    isTeacher:function(){return teacherU(auth.currentUser);},
    memberUid:function(){return memberU(auth.currentUser);},
    onMember:function(cb){memCbs.push(cb);},
    memberSignUp:function(email,pw){return auth.createUserWithEmailAndPassword(email,pw).then(function(c){return c.user.uid;});},
    memberSignIn:function(email,pw){return auth.signInWithEmailAndPassword(email,pw).then(function(c){return c.user.uid;});},
    memberDrop:function(){var u=auth.currentUser;return u&&!u.isAnonymous?u.delete().catch(function(){}).then(function(){return auth.signInAnonymously();}):Promise.resolve();},
    memberSignOut:function(){return auth.signOut().then(function(){return auth.signInAnonymously();});},
    top:function(path,child,n){return db.ref(path).orderByChild(child).limitToLast(n).once('value').then(function(s){var r=[];s.forEach(function(c){var v=c.val();if(v&&typeof v==='object'){v.id=c.key;r.push(v);}});return r;});},
    countAbove:function(path,child,v){return db.ref(path).orderByChild(child).startAt(v+0.5).limitToFirst(2000).once('value').then(function(s){return s.numChildren();});},
    uid:function(){var u=auth.currentUser;return u?u.uid:null;},
    onAuth:function(cb){authCbs.push(cb);},
    login:function(email,pw){return auth.signInWithEmailAndPassword(email,pw);},
    logout:function(){return auth.signOut().then(function(){return auth.signInAnonymously();});},
    on:function(path,cb){var r=db.ref(path),f=function(s){cb(s.val());};r.on('value',f,function(e){if(g.console)console.error(e);});return function(){r.off('value',f);};},
    onAdded:function(path,cb){var start=Date.now()+offset-1500,r=db.ref(path).limitToLast(30),f=function(s){var v=s.val();if(v&&(v.ts||0)>=start)cb(v,s.key);};r.on('child_added',f);return function(){r.off('child_added',f);};},
    get:function(path){return db.ref(path).once('value').then(function(s){return s.val();});},
    set:function(path,v){return db.ref(path).set(v);},
    update:function(path,o){return db.ref(path).update(o);},
    push:function(path,v){var r=db.ref(path).push();r.set(v);return r.key;},
    remove:function(path){return db.ref(path).remove();},
    tx:function(path,fn){return db.ref(path).transaction(fn);},
    now:function(){return Date.now()+offset;},
    onConn:function(cb){db.ref('.info/connected').on('value',function(s){cb(!!s.val());});}
  };
}
function localDB(){
  var KEY='akp_local_db',TK='akp_local_teacher',tree=load(),subs=[],added=[],authCbs=[],memCbs=[],ch=null;
  function accts(){try{return JSON.parse(localStorage.getItem('akp_local_accts'))||{};}catch(e){return {};}}
  function saveAccts(a){try{localStorage.setItem('akp_local_accts',JSON.stringify(a));}catch(e){}}
  function hashPw(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36);}
  function memUid(){try{return sessionStorage.getItem('akp_local_member')||null;}catch(e){return null;}}
  function setMem(uid){try{if(uid)sessionStorage.setItem('akp_local_member',uid);else sessionStorage.removeItem('akp_local_member');}catch(e){}memCbs.forEach(function(cb){cb(uid);});}
  try{if('BroadcastChannel' in g){ch=new BroadcastChannel('akp_local_db');ch.onmessage=function(){tree=load();fire();};}}catch(e){}
  g.addEventListener('storage',function(e){if(e.key===KEY){tree=load();fire();}});
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}}
  function getAt(p){var o=tree;parts(p).forEach(function(k){o=(o&&typeof o==='object')?o[k]:undefined;});return o===undefined?null:o;}
  function setAt(p,v){var ps=parts(p);if(!ps.length){tree=v||{};return;}var o=tree;for(var i=0;i<ps.length-1;i++){if(typeof o[ps[i]]!=='object'||o[ps[i]]===null)o[ps[i]]={};o=o[ps[i]];}
    if(v===null||v===undefined)delete o[ps[ps.length-1]];else o[ps[ps.length-1]]=JSON.parse(JSON.stringify(v));}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(tree));}catch(e){}if(ch){try{ch.postMessage(1);}catch(e){}}fire();}
  function fire(){setTimeout(function(){
    subs.slice().forEach(function(s){var j=JSON.stringify(getAt(s.path));if(j!==s.last){s.last=j;s.cb(JSON.parse(j));}});
    added.slice().forEach(function(s){var o=getAt(s.path)||{};Object.keys(o).forEach(function(k){if(!s.seen[k]){s.seen[k]=1;s.cb(o[k],k);}});});
  },0);}
  function teacher(){try{return localStorage.getItem(TK)==='1';}catch(e){return false;}}
  return {
    ready:function(){return Promise.resolve();},
    isTeacher:teacher,onAuth:function(cb){authCbs.push(cb);},
    uid:function(){var m=memUid();if(m)return m;var k='akp_local_uid',v=null;try{v=sessionStorage.getItem(k);if(!v){v='u'+Math.random().toString(36).slice(2,10);sessionStorage.setItem(k,v);}}catch(e){v='u0';}return v;},
    memberUid:memUid,onMember:function(cb){memCbs.push(cb);},
    memberSignUp:function(email,pw){var a=accts();if(a[email])return Promise.reject({code:'auth/email-already-in-use'});var uid='m'+Math.random().toString(36).slice(2,12);a[email]={uid:uid,pw:hashPw(pw)};saveAccts(a);setMem(uid);return Promise.resolve(uid);},
    memberSignIn:function(email,pw){var a=accts()[email];if(!a||a.pw!==hashPw(pw))return Promise.reject({code:'auth/wrong-password'});setMem(a.uid);return Promise.resolve(a.uid);},
    memberDrop:function(){setMem(null);return Promise.resolve();},
    memberSignOut:function(){setMem(null);return Promise.resolve();},
    top:function(path,child,n){tree=load();var o=getAt(path)||{};return Promise.resolve(Object.keys(o).map(function(k){var v=JSON.parse(JSON.stringify(o[k]));v.id=k;return v;}).sort(function(a,b){return (a[child]||0)-(b[child]||0);}).slice(-n));},
    countAbove:function(path,child,v){tree=load();var o=getAt(path)||{};return Promise.resolve(Object.keys(o).filter(function(k){return (o[k][child]||0)>v;}).length);},
    login:function(){try{localStorage.setItem(TK,'1');}catch(e){}authCbs.forEach(function(cb){cb(true);});return Promise.resolve();},
    logout:function(){try{localStorage.removeItem(TK);}catch(e){}authCbs.forEach(function(cb){cb(false);});return Promise.resolve();},
    on:function(path,cb){var s={path:path,cb:cb,last:undefined};subs.push(s);fire();return function(){var i=subs.indexOf(s);if(i>=0)subs.splice(i,1);};},
    onAdded:function(path,cb){var s={path:path,cb:cb,seen:{}};var o=getAt(path)||{};Object.keys(o).forEach(function(k){s.seen[k]=1;});added.push(s);return function(){var i=added.indexOf(s);if(i>=0)added.splice(i,1);};},
    get:function(path){tree=load();return Promise.resolve(JSON.parse(JSON.stringify(getAt(path))));},
    set:function(path,v){tree=load();setAt(path,v);save();return Promise.resolve();},
    update:function(path,o){tree=load();Object.keys(o).forEach(function(k){setAt(path+'/'+k,o[k]);});save();return Promise.resolve();},
    push:function(path,v){var k='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);tree=load();setAt(path+'/'+k,v);save();return k;},
    remove:function(path){tree=load();setAt(path,null);save();return Promise.resolve();},
    tx:function(path,fn){tree=load();var v=fn(JSON.parse(JSON.stringify(getAt(path))));if(v!==undefined){setAt(path,v);save();}return Promise.resolve();},
    now:function(){return Date.now();},
    onConn:function(cb){cb(true);g.addEventListener('online',function(){cb(true);});g.addEventListener('offline',function(){cb(false);});}
  };
}
/* ฐานข้อมูลในหน่วยความจำ ใช้กับการเล่นกับบอท (หน้าหลักและบอทใน iframe ใช้ที่เก็บเดียวกัน) */
function memDB(st){
  st.tree=st.tree||{};st.subs=st.subs||[];st.added=st.added||[];
  function getAt(p){var o=st.tree;parts(p).forEach(function(k){o=(o&&typeof o==='object')?o[k]:undefined;});return o===undefined?null:o;}
  function setAt(p,v){var ps=parts(p);if(!ps.length){st.tree=v?JSON.parse(JSON.stringify(v)):{};return;}var o=st.tree;for(var i=0;i<ps.length-1;i++){if(typeof o[ps[i]]!=='object'||o[ps[i]]===null)o[ps[i]]={};o=o[ps[i]];}
    if(v===null||v===undefined)delete o[ps[ps.length-1]];else o[ps[ps.length-1]]=JSON.parse(JSON.stringify(v));}
  function fire(){setTimeout(function(){
    st.subs.slice().forEach(function(s){try{var j=JSON.stringify(getAt(s.path));if(j!==s.last){s.last=j;s.cb(JSON.parse(j));}}catch(e){st.subs.splice(st.subs.indexOf(s),1);}});
    st.added.slice().forEach(function(s){try{var o=getAt(s.path)||{};Object.keys(o).forEach(function(k){if(!s.seen[k]){s.seen[k]=1;s.cb(JSON.parse(JSON.stringify(o[k])),k);}});}catch(e){st.added.splice(st.added.indexOf(s),1);}});
  },0);}
  var n=0;
  return {
    mem:true,ready:function(){return Promise.resolve();},isTeacher:function(){return false;},uid:function(){return 'mem';},onAuth:function(){},onConn:function(cb){cb(true);},
    login:function(){return Promise.resolve();},logout:function(){return Promise.resolve();},
    on:function(path,cb){var s={path:path,cb:cb,last:null};st.subs.push(s);fire();return function(){var i=st.subs.indexOf(s);if(i>=0)st.subs.splice(i,1);};},
    onAdded:function(path,cb){var o=getAt(path)||{},s={path:path,cb:cb,seen:{}};Object.keys(o).forEach(function(k){s.seen[k]=1;});st.added.push(s);return function(){var i=st.added.indexOf(s);if(i>=0)st.added.splice(i,1);};},
    get:function(path){return Promise.resolve(JSON.parse(JSON.stringify(getAt(path))));},
    set:function(path,v){setAt(path,v);fire();return Promise.resolve();},
    update:function(path,o){Object.keys(o).forEach(function(k){setAt(path+'/'+k,o[k]);});fire();return Promise.resolve();},
    push:function(path,v){var k='m'+Date.now().toString(36)+(n++).toString(36)+Math.floor(Math.random()*1e4);setAt(path+'/'+k,v);fire();return k;},
    remove:function(path){setAt(path,null);fire();return Promise.resolve();},
    tx:function(path,fn){var v=fn(JSON.parse(JSON.stringify(getAt(path))));if(v!==undefined){setAt(path,v);fire();}return Promise.resolve();},
    now:function(){return Date.now();}
  };
}
AKP.memDB=memDB;
var memStore=null;try{if(AKP.param('mem')==='1'&&g.parent&&g.parent!==g&&g.parent.__akpMem)memStore=g.parent.__akpMem;}catch(e){}
if(memStore){AKP.DB=memDB(memStore);AKP.inBot=true;}else
try{AKP.DB=useFb?fbDB():localDB();}catch(e){AKP.local=true;AKP.configProblem='เชื่อม Firebase ไม่สำเร็จ: '+(e&&e.message?e.message:e);AKP.DB=localDB();}
AKP.modeBadge=function(){return AKP.local?'โหมดทดลองในเครื่อง (ยังไม่เชื่อม Firebase)':'เชื่อม Firebase แล้ว';};

/* ---------- ระบบสมาชิก: สมัครด้วยชื่อผู้ใช้และรหัสผ่าน ระดับ 1–99 จากการเล่น อันดับ และโปรไฟล์ ---------- */
AKP.ROLES={teacher:'ครู',student:'นักเรียน/นักศึกษา',general:'บุคคลทั่วไป'};
AKP.MSTATUS={single:'โสด',married:'แต่งงานแล้ว',na:'ไม่ระบุ'};
AKP.AVATARS=[['🐶','#FFE0B2'],['🐱','#FFCDD2'],['🦊','#FFE0B2'],['🐼','#E0E0E0'],['🐨','#CFD8DC'],['🐯','#FFF3C4'],['🦁','#FFE082'],['🐸','#C8E6C9'],['🐵','#D7CCC8'],['🐧','#B3E5FC'],
  ['🐙','#F8BBD0'],['🦄','#E1BEE7'],['🐲','#C5E1A5'],['🤖','#B2EBF2'],['👾','#D1C4E9'],['🧑‍🚀','#BBDEFB'],['🦉','#D7CCC8'],['🐬','#B3E5FC'],['🐝','#FFF59D'],['🌻','#FFF9C4']];
/* เกณฑ์ระดับ: ระดับ L ต้องมีค่าประสบการณ์สะสม 25 × (L−1)² (ระดับ 2 = 25, 5 = 400, 10 = 2,025, 99 = 240,100) */
AKP.XP={correct:10,wrong:3,game:20,win:30};
AKP.xpFor=function(L){return 25*(L-1)*(L-1);};
AKP.levelOf=function(xp){return Math.max(1,Math.min(99,Math.floor(Math.sqrt((xp||0)/25))+1));};
AKP.avatarHtml=function(u,size){size=size||40;u=u||{};var st='width:'+size+'px;height:'+size+'px;border-radius:50%;flex:none;border:2px solid var(--ink);';
  if(u.photo&&/^data:image\/(jpeg|png|webp);base64,/.test(u.photo))return '<img src="'+u.photo+'" alt="" style="'+st+'object-fit:cover;background:#fff">';
  var a=AKP.AVATARS[(+u.avatar||0)%AKP.AVATARS.length];return '<span aria-hidden="true" style="'+st+'display:inline-flex;align-items:center;justify-content:center;background:'+a[1]+';font-size:'+Math.round(size*.58)+'px;line-height:1">'+a[0]+'</span>';};
AKP.Member=(function(){
  var DB=AKP.DB,cur=null,prof=null,off=null,cbs=[];
  function key(n){return String(n||'').trim().toLowerCase().replace(/\s+/g,' ').replace(/[.#$\[\]\/]/g,'_');}
  function valid(n){n=String(n||'').trim();if(n.length<2||n.length>16)return 'ชื่อผู้ใช้ต้องยาว 2 ถึง 16 ตัวอักษร';if(!/^[\u0E00-\u0E7Fa-zA-Z0-9_ ]+$/.test(n))return 'ชื่อผู้ใช้ใช้ได้เฉพาะอักษรไทย อังกฤษ ตัวเลข ขีดล่าง และเว้นวรรค';return '';}
  function emit(){cbs.forEach(function(cb){cb(prof,cur);});}
  function watch(uid){if(off){off();off=null;}cur=uid||null;prof=null;if(!cur){emit();return;}off=DB.on('users/'+cur,function(v){prof=v;emit();});}
  if(DB.onMember)DB.onMember(function(uid){if(uid!==cur)watch(uid);});
  function err(e){var c=e&&e.code||'';if(c.indexOf('wrong-password')>=0||c.indexOf('invalid-credential')>=0||c.indexOf('invalid-login')>=0||c.indexOf('user-not-found')>=0)return 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
    if(c.indexOf('too-many')>=0)return 'ลองผิดหลายครั้งเกินไป รอสักครู่แล้วลองใหม่';if(c.indexOf('network')>=0)return 'เชื่อมต่ออินเทอร์เน็ตไม่ได้';if(c.indexOf('operation-not-allowed')>=0)return 'ครูยังไม่ได้เปิดการเข้าสู่ระบบแบบ Email/Password ใน Firebase';
    if(c.indexOf('weak-password')>=0)return 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร';return (e&&e.message)||'ทำรายการไม่สำเร็จ';}
  var M={
    ready:function(){if(DB.memberUid)watch(DB.memberUid());return Promise.resolve();},
    on:function(cb){cbs.push(cb);cb(prof,cur);},
    uid:function(){return cur;},profile:function(){return prof;},valid:valid,key:key,errText:err,
    signUp:function(name,pw,info){name=String(name||'').trim().replace(/\s+/g,' ');var v=valid(name);if(v)return Promise.reject(new Error(v));if(String(pw||'').length<6)return Promise.reject(new Error('รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร'));
      var k=key(name),email='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'@'+AKP.MEMBER_DOMAIN,uid=null;
      return DB.get('usernames/'+k).then(function(x){if(x)throw new Error('ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น');return DB.memberSignUp(email,pw);})
        .then(function(u){uid=u;var ok=false;return DB.tx('usernames/'+k,function(c){if(c){ok=false;return;}ok=true;return {uid:uid,email:email};}).then(function(){if(!ok)return DB.memberDrop().then(function(){throw new Error('ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น');});});})
        .then(function(){info=info||{};return DB.set('users/'+uid,{name:name,key:k,role:AKP.ROLES[info.role]?info.role:'student',mstatus:AKP.MSTATUS[info.mstatus]?info.mstatus:'na',avatar:+info.avatar||0,photo:'',xp:0,games:0,wins:0,correct:0,answered:0,createdAt:DB.now()});})
        .then(function(){watch(uid);return uid;},function(e){throw new Error(e&&e.code?err(e):(e&&e.message||'สมัครไม่สำเร็จ'));});},
    signIn:function(name,pw){var k=key(name);return DB.get('usernames/'+k).then(function(x){if(!x||!x.email)throw {code:'auth/user-not-found'};return DB.memberSignIn(x.email,pw);}).then(function(uid){watch(uid);return uid;},function(e){throw new Error(err(e));});},
    signOut:function(){return DB.memberSignOut().then(function(){watch(null);});},
    /* แก้ไขโปรไฟล์: เปลี่ยนชื่อผู้ใช้ต้องจองชื่อใหม่ก่อน แล้วปล่อยชื่อเดิม (ใช้ชื่อใหม่เข้าระบบได้ทันที) */
    save:function(o){if(!cur||!prof)return Promise.reject(new Error('ยังไม่ได้เข้าสู่ระบบ'));var u={},chain=Promise.resolve(),nm=String(o.name||'').trim().replace(/\s+/g,' ');
      if(nm&&nm!==prof.name){var v=valid(nm);if(v)return Promise.reject(new Error(v));var nk=key(nm),ok=false;
        chain=nk===prof.key?Promise.resolve():DB.get('usernames/'+prof.key).then(function(old){return DB.tx('usernames/'+nk,function(c){if(c){ok=false;return;}ok=true;return {uid:cur,email:old&&old.email};});})
          .then(function(){if(nk!==prof.key){if(!ok)throw new Error('ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น');return DB.remove('usernames/'+prof.key);}});u.name=nm;u.key=nk;}
      if(AKP.ROLES[o.role])u.role=o.role;if(AKP.MSTATUS[o.mstatus])u.mstatus=o.mstatus;if(o.avatar!=null)u.avatar=+o.avatar||0;if(o.photo!=null)u.photo=o.photo;u.updatedAt=DB.now();
      return chain.then(function(){return DB.update('users/'+cur,u);});},
    /* เพิ่มค่าประสบการณ์และสถิติ คืนค่า [ระดับเดิม, ระดับใหม่] */
    award:function(xp,st){if(!cur)return Promise.resolve(null);var before=0,after=0;xp=Math.max(0,Math.min(200,Math.round(xp||0)));
      return DB.tx('users/'+cur+'/xp',function(v){before=v||0;after=before+xp;return after;}).then(function(){
        Object.keys(st||{}).forEach(function(k){if(st[k])DB.tx('users/'+cur+'/'+k,function(v){return (v||0)+st[k];});});return [AKP.levelOf(before),AKP.levelOf(after)];});},
    top:function(n){return DB.top('users','xp',n||100);},
    rankOf:function(xp){return DB.countAbove('users','xp',xp||0).then(function(c){return c+1;});}
  };
  return M;
})();
})(window);
