/* เกาะเสี่ยงโชค: ระบบสุ่มสร้างโจทย์ความน่าจะเป็น 9 หมวด 3 ระดับ (ม.ต้น)
   ทุกโจทย์มีรายการผลลัพธ์ที่มีโอกาสเกิดเท่ากัน เฉลยคำนวณจากการนับผลลัพธ์จริง */
(function(g){
'use strict';
var AKP=g.AKP=g.AKP||{};
AKP.CATS=[
  {id:'coin',name:'เหรียญ'},{id:'dice',name:'ลูกเต๋า'},{id:'spinner',name:'วงล้อ'},
  {id:'ball',name:'ลูกบอลสี'},{id:'candy',name:'ลูกอมรสชาติ'},{id:'card',name:'ไพ่'},
  {id:'arrange',name:'เรียงตัวเลขและตัวอักษร'},{id:'group',name:'จัดกลุ่มคน'},{id:'combo',name:'เลือกเสื้อผ้าและอาหาร'}
];
AKP.CAT_NAME={};AKP.CATS.forEach(function(c){AKP.CAT_NAME[c.id]=c.name;});
AKP.LEVELS={1:'ง่าย',2:'กลาง',3:'ยาก'};
AKP.CAT_SHORT={coin:'เหรียญ',dice:'ลูกเต๋า',spinner:'วงล้อ',ball:'ลูกบอล',candy:'ลูกอม',card:'ไพ่',arrange:'เรียงเลข',group:'จัดกลุ่ม',combo:'จับคู่'};
/* โจทย์ที่ครูเพิ่มเองแบบเดิมใช้ฟิลด์ device แปลงเป็นหมวด */
AKP.DEVICE_CAT={coin:'coin',coin2:'coin',coindie:'coin',die:'dice',dice2:'dice',spinner:'spinner',bag:'ball',card:'card'};
AKP.catOf=function(q){return q.cat||AKP.DEVICE_CAT[q.device]||'dice';};

var R=Math.random;
function ri(a,b){return a+Math.floor(R()*(b-a+1));}
function pick(a){return a[Math.floor(R()*a.length)];}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function sample(a,k){return shuffle(a).slice(0,k);}
function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r;}
function isPrime(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i===0)return false;return true;}
function gcd(a,b){return b?gcd(b,a%b):a;}
function cnt(pairs){return pairs.map(function(p){return 'สี'+p[0]+' '+p[1]+' ลูก';}).join(' ');}
function expand(pairs,numbered){var r=[];pairs.forEach(function(p){for(var i=1;i<=p[1];i++)r.push(numbered?p[0]+i:p[0]);});return r;}
function pairsOf(items){var r=[];for(var i=0;i<items.length;i++)for(var j=i+1;j<items.length;j++)r.push([items[i],items[j]]);return r;}
function perms(a){if(a.length<=1)return [a];var r=[];a.forEach(function(x,i){perms(a.slice(0,i).concat(a.slice(i+1))).forEach(function(p){r.push([x].concat(p));});});return r;}

/* สร้างโจทย์จากรายการผลลัพธ์ (items) และรายการเหตุการณ์ [ข้อความ, เงื่อนไข] */
function build(cat,level,device,title,items,label,evs){
  var outcomes=items.map(label),events=[];
  evs.forEach(function(e){if(!e)return;var f=[];items.forEach(function(it,i){if(e[1](it,i))f.push(i);});if(f.length>0&&f.length<items.length)events.push({text:e[0],fav:f});});
  var seen={};events=events.filter(function(e){var k=e.fav.join(',');if(seen[k])return false;seen[k]=1;return true;});
  return {cat:cat,level:level,device:device,title:title,outcomes:outcomes,events:events};
}

var G={};
/* 1 เหรียญ */
G.coin=function(L){
  var H='หัว',T='ก้อย',r=R();
  if(L===3&&r<.4){
    var vals=[1,5,10],items=[];[H,T].forEach(function(a){[H,T].forEach(function(b){[H,T].forEach(function(c){items.push([a,b,c]);});});});
    var sumH=function(o){var s=0;o.forEach(function(x,i){if(x===H)s+=vals[i];});return s;},t=pick([5,6,10,11,15]);
    return build('coin',L,'coin','โยนเหรียญ 1 บาท เหรียญ 5 บาท และเหรียญ 10 บาท พร้อมกัน 1 ครั้ง (บันทึกผลเรียงตามเหรียญ 1, 5, 10 บาท)',items,function(o){return o.join(',');},[
      ['มูลค่ารวมของเหรียญที่ออกหัวมากกว่า '+t+' บาท',function(o){return sumH(o)>t;}],
      ['มูลค่ารวมของเหรียญที่ออกหัวไม่เกิน '+t+' บาท',function(o){return sumH(o)<=t;}],
      ['เหรียญ 10 บาทออกหัว',function(o){return o[2]===H;}],
      ['มูลค่ารวมของเหรียญที่ออกหัวเท่ากับ 16 บาททั้งหมด',function(o){return sumH(o)===16;}],
      ['มีเหรียญออกหัวอย่างน้อย 1 เหรียญ',function(o){return sumH(o)>0;}],
      ['เหรียญ 1 บาทกับเหรียญ 5 บาทออกหน้าเดียวกัน',function(o){return o[0]===o[1];}],
      ['มูลค่ารวมของเหรียญที่ออกหัวเป็นจำนวนคู่',function(o){return sumH(o)%2===0;}],
      ['เหรียญ 5 บาทออกก้อย',function(o){return o[1]===T;}]]);
  }
  /* เหรียญ 1 เหรียญกับลูกเต๋า 1 ลูก */
  if(L>=2&&r<(L===2?.3:.65)){
    var it2=[];[H,T].forEach(function(c){range(1,6).forEach(function(d){it2.push([c,d]);});});var k=ri(2,5);
    var ev2=[['ออกหัวและได้แต้มคู่',function(o){return o[0]===H&&o[1]%2===0;}],['ออกก้อยและได้แต้มคี่',function(o){return o[0]===T&&o[1]%2===1;}],
      ['ออกหัวและได้แต้ม 6',function(o){return o[0]===H&&o[1]===6;}],['ได้แต้มมากกว่า '+k,function(o){return o[1]>k;}],
      ['ออกก้อยและได้แต้มมากกว่า '+k,function(o){return o[0]===T&&o[1]>k;}],['ออกหัว',function(o){return o[0]===H;}],
      ['ได้แต้มเป็นจำนวนเฉพาะ',function(o){return isPrime(o[1]);}]];
    if(L===3)ev2=ev2.concat([['ออกหัวหรือได้แต้ม 6',function(o){return o[0]===H||o[1]===6;}],['ออกก้อยหรือได้แต้มคู่',function(o){return o[0]===T||o[1]%2===0;}],
      ['ออกหัวและได้แต้มเป็นจำนวนเฉพาะ',function(o){return o[0]===H&&isPrime(o[1]);}],['ไม่ออกหัวและไม่ได้แต้ม 1',function(o){return o[0]===T&&o[1]!==1;}]]);
    return build('coin',L,'coindie','โยนเหรียญ 1 เหรียญ และทอยลูกเต๋า 1 ลูก พร้อมกัน 1 ครั้ง (บันทึกผลเป็น หน้าเหรียญ,แต้ม)',it2,function(o){return o.join(',');},shuffle(ev2).slice(0,8));
  }
  /* โยนเหรียญเดียวหลายครั้ง (สนใจลำดับ) */
  if(r>.6){
    var m=L===1?2:3,its=[[]];for(var i=0;i<m;i++){var nx=[];its.forEach(function(o){nx.push(o.concat([H]));nx.push(o.concat([T]));});its=nx;}
    var hh=function(o){return o.filter(function(x){return x===H;}).length;},run=function(o){for(var j=1;j<o.length;j++)if(o[j]===H&&o[j-1]===H)return true;return false;};
    return build('coin',L,'coin','โยนเหรียญ 1 เหรียญ '+m+' ครั้ง (บันทึกผลเรียงตามครั้งที่โยน)',its,function(o){return o.join(',');},[
      ['ครั้งแรกออกหัว',function(o){return o[0]===H;}],['ครั้งที่ 2 ออกก้อย',function(o){return o[1]===T;}],['ครั้งแรกและครั้งสุดท้ายออกหน้าเดียวกัน',function(o){return o[0]===o[m-1];}],
      ['ครั้งแรกออกหัวและครั้งที่ 2 ออกก้อย',function(o){return o[0]===H&&o[1]===T;}],['ไม่ออกหัวเลย',function(o){return hh(o)===0;}],['ออกหัวทุกครั้ง',function(o){return hh(o)===m;}],
      m===3?['ออกหัวติดกันอย่างน้อย 2 ครั้ง',run]:null,m===3?['ไม่มีการออกหัวติดกัน',function(o){return !run(o);}]:null,
      m===3?['ออกหัวพอดี 2 ครั้ง',function(o){return hh(o)===2;}]:['ออกหน้าต่างกันทั้ง 2 ครั้ง',function(o){return o[0]!==o[1];}]]);
  }
  var n=L===1?2:(L===2?pick([2,3]):pick([3,4])),items=[[]];
  for(var i2=0;i2<n;i2++){var nx2=[];items.forEach(function(o){nx2.push(o.concat([H]));nx2.push(o.concat([T]));});items=nx2;}
  var h=function(o){return o.filter(function(x){return x===H;}).length;},kk=ri(1,n-1);
  return build('coin',L,'coin','โยนเหรียญ '+n+' เหรียญพร้อมกัน 1 ครั้ง',items,function(o){return o.join(',');},[
    ['ออกหัวทุกเหรียญ',function(o){return h(o)===n;}],['ออกก้อยทุกเหรียญ',function(o){return h(o)===0;}],
    ['ออกหัวอย่างน้อย 1 เหรียญ',function(o){return h(o)>=1;}],['ออกก้อยอย่างน้อย 1 เหรียญ',function(o){return h(o)<n;}],
    ['ออกหัวพอดี '+kk+' เหรียญ',function(o){return h(o)===kk;}],['ทุกเหรียญออกหน้าเดียวกัน',function(o){return h(o)===0||h(o)===n;}],
    ['เหรียญออกหน้าไม่เหมือนกันทั้งหมด',function(o){return h(o)>0&&h(o)<n;}],
    n>=3?['ออกหัวมากกว่าก้อย',function(o){return h(o)>n-h(o);}]:null,
    n===3?['ออกหัวไม่เกิน 1 เหรียญ',function(o){return h(o)<=1;}]:null,
    n===4?['ออกหัวและก้อยจำนวนเท่ากัน',function(o){return h(o)===2;}]:null,
    n===4?['ออกหัวอย่างน้อย 3 เหรียญ',function(o){return h(o)>=3;}]:null,
    ['เหรียญแรกออกหัว',function(o){return o[0]===H;}]]);
};
/* 2 ลูกเต๋า */
G.dice=function(L){
  var r=R();
  if(L===1||(L===2&&r<.3)){
    /* ลูกเต๋าที่หน้าเป็นสี (6 หน้าโอกาสเท่ากัน) */
    if(r<.3&&L===1){var cols=sample(['แดง','น้ำเงิน','เขียว','เหลือง'],3),cnt=pick([[3,2,1],[2,2,2],[4,1,1],[3,1,2]]),faces=[];cols.forEach(function(c,i){for(var j=0;j<cnt[i];j++)faces.push(c);});
      return build('dice',L,'die','ทอยลูกเต๋าที่ทาสีแต่ละหน้า 1 ครั้ง ลูกเต๋ามีสี'+cols.map(function(c,i){return c+' '+cnt[i]+' หน้า';}).join(' สี'),faces,String,[
        ['ได้หน้าสี'+cols[0],function(x){return x===cols[0];}],['ได้หน้าสี'+cols[1],function(x){return x===cols[1];}],['ได้หน้าสี'+cols[2],function(x){return x===cols[2];}],
        ['ไม่ได้หน้าสี'+cols[0],function(x){return x!==cols[0];}],['ได้หน้าสี'+cols[1]+'หรือสี'+cols[2],function(x){return x===cols[1]||x===cols[2];}]]);}
    var k=ri(2,5),m=ri(2,5),d=pick([1,2,3,4,5,6]),a=ri(1,3),b=a+ri(1,3),q=ri(2,5);
    return build('dice',L,'dice','ทอยลูกเต๋า 1 ลูก 1 ครั้ง',range(1,6),String,shuffle([
      ['ได้แต้มเป็นจำนวนคู่',function(x){return x%2===0;}],['ได้แต้มเป็นจำนวนคี่',function(x){return x%2===1;}],
      ['ได้แต้มมากกว่า '+k,function(x){return x>k;}],['ได้แต้มน้อยกว่า '+m,function(x){return x<m;}],
      ['ได้แต้ม '+d,function(x){return x===d;}],['ได้แต้มที่ไม่ใช่ '+d,function(x){return x!==d;}],
      ['ได้แต้มเป็นจำนวนเฉพาะ',isPrime],['ได้แต้มที่หารด้วย 3 ลงตัว',function(x){return x%3===0;}],
      ['ได้แต้มตั้งแต่ 2 ขึ้นไป',function(x){return x>=2;}],['ได้แต้ม 1 หรือ 6',function(x){return x===1||x===6;}],
      ['ได้แต้มไม่เกิน '+q,function(x){return x<=q;}],['ได้แต้มตั้งแต่ '+a+' ถึง '+b,function(x){return x>=a&&x<=b;}],
      ['ได้แต้มที่เป็นตัวประกอบของ 6',function(x){return 6%x===0;}],['ได้แต้มที่ไม่ใช่จำนวนเฉพาะ',function(x){return !isPrime(x);}],
      ['ได้แต้มที่เป็นจำนวนคู่หรือหารด้วย 3 ลงตัว',function(x){return x%2===0||x%3===0;}]]).slice(0,10));
  }
  var items=[];range(1,6).forEach(function(a){range(1,6).forEach(function(b){items.push([a,b]);});});
  var S=function(o){return o[0]+o[1];},s1=ri(4,10),s2=ri(5,9),s3=ri(3,11),p=pick([10,12,15,20]),df=ri(1,4),lo=ri(4,7),hi=lo+ri(2,3),f=ri(2,5),pe=pick([6,12]);
  /* ทอยลูกเต๋าลูกเดียว 2 ครั้ง ใช้ชื่อเรียกครั้งที่ 1 และครั้งที่ 2 แทนสีลูกเต๋า */
  var two=R()<.4,A=two?'ครั้งที่ 1':'สีแดง',Bn=two?'ครั้งที่ 2':'สีน้ำเงิน',t=two?'ทอยลูกเต๋า 1 ลูก 2 ครั้ง (บันทึกผลเป็น แต้มครั้งที่ 1,แต้มครั้งที่ 2)':'ทอยลูกเต๋าสีแดง 1 ลูก และสีน้ำเงิน 1 ลูก พร้อมกัน 1 ครั้ง (บันทึกผลเป็น แต้มสีแดง,แต้มสีน้ำเงิน)',U=two?'ทั้งสองครั้ง':'ทั้งสองลูก',W=two?'ครั้ง':'ลูก';
  var ev=[['ผลรวมของแต้มเท่ากับ '+s3,function(o){return S(o)===s3;}],['ผลรวมของแต้มมากกว่า '+s1,function(o){return S(o)>s1;}],
    ['ผลรวมของแต้มน้อยกว่า '+s2,function(o){return S(o)<s2;}],['ได้แต้มเหมือนกัน'+U,function(o){return o[0]===o[1];}],
    ['ได้แต้มต่างกัน',function(o){return o[0]!==o[1];}],['มีแต้ม 6 อย่างน้อย 1 '+W,function(o){return o[0]===6||o[1]===6;}],
    ['ไม่มีแต้ม 1 เลย',function(o){return o[0]!==1&&o[1]!==1;}],['ผลรวมของแต้มตั้งแต่ '+lo+' ถึง '+hi,function(o){return S(o)>=lo&&S(o)<=hi;}],
    ['ได้แต้มคู่'+U,function(o){return o[0]%2===0&&o[1]%2===0;}],['มีแต้มคู่อย่างน้อย 1 '+W,function(o){return o[0]%2===0||o[1]%2===0;}],
    ['ผลรวมของแต้มเป็นจำนวนคู่',function(o){return S(o)%2===0;}],['แต้ม'+A+'เท่ากับ '+f,function(o){return o[0]===f;}],
    ['ได้แต้มมากกว่า 3 '+U,function(o){return o[0]>3&&o[1]>3;}],['ผลรวมของแต้มเท่ากับ 7 หรือ 11',function(o){return S(o)===7||S(o)===11;}]];
  if(L===3)ev=ev.concat([['ผลคูณของแต้มเป็นจำนวนคู่',function(o){return o[0]*o[1]%2===0;}],['ผลคูณของแต้มเป็นจำนวนคี่',function(o){return o[0]*o[1]%2===1;}],
    ['ผลต่างของแต้มเท่ากับ '+df,function(o){return Math.abs(o[0]-o[1])===df;}],['ผลรวมของแต้มเป็นจำนวนเฉพาะ',function(o){return isPrime(S(o));}],
    ['ผลรวมของแต้มหารด้วย 3 ลงตัว',function(o){return S(o)%3===0;}],['แต้ม'+A+'มากกว่าแต้ม'+Bn,function(o){return o[0]>o[1];}],
    ['ผลคูณของแต้มมากกว่า '+p,function(o){return o[0]*o[1]>p;}],['แต้ม'+A+'เป็นสองเท่าของแต้ม'+Bn,function(o){return o[0]===2*o[1];}],
    ['ผลคูณของแต้มเท่ากับ '+pe,function(o){return o[0]*o[1]===pe;}],['แต้ม'+A+'หารด้วยแต้ม'+Bn+'ลงตัว',function(o){return o[0]%o[1]===0;}],
    ['ผลต่างของแต้มไม่เกิน 1',function(o){return Math.abs(o[0]-o[1])<=1;}]]);
  return build('dice',L,'dice',t,items,function(o){return o.join(',');},shuffle(ev).slice(0,8));
};
/* 3 วงล้อ */
G.spinner=function(L){
  if(L===1){
    var cols=sample(['แดง','น้ำเงิน','เขียว','เหลือง','ม่วง'],ri(2,3)),n=ri(4,6),c={},items=[];
    cols.forEach(function(x){c[x]=1;});for(var i=cols.length;i<n;i++)c[pick(cols)]++;
    cols.forEach(function(x){for(var j=0;j<c[x];j++)items.push(x);});
    var a=cols[0],b=cols[1];
    return build('spinner',L,'spinner','หมุนวงล้อที่แบ่งเป็น '+n+' ช่องเท่ากัน มี'+cols.map(function(x){return 'สี'+x+' '+c[x]+' ช่อง';}).join(' '),items,String,[
      ['ได้สี'+a,function(x){return x===a;}],['ได้สี'+b,function(x){return x===b;}],['ไม่ได้สี'+a,function(x){return x!==a;}],['ไม่ได้สี'+b,function(x){return x!==b;}],
      cols[2]?['ได้สี'+cols[2],function(x){return x===cols[2];}]:null,cols[2]?['ได้สี'+a+'หรือสี'+b,function(x){return x===a||x===b;}]:null]);
  }
  var n=L===2?8:pick([10,12]),k=ri(3,n-3),m=ri(3,n-2),d=pick([3,4,5]);
  var ev=[['ได้จำนวนคู่',function(x){return x%2===0;}],['ได้จำนวนคี่',function(x){return x%2===1;}],['ได้จำนวนที่มากกว่า '+k,function(x){return x>k;}],
    ['ได้จำนวนที่ไม่เกิน '+m,function(x){return x<=m;}],['ได้จำนวนเฉพาะ',isPrime],['ได้จำนวนที่หารด้วย '+d+' ลงตัว',function(x){return x%d===0;}],
    ['ได้เลข '+n,function(x){return x===n;}]];
  if(L===3)ev=ev.concat([['ได้ตัวประกอบของ 12',function(x){return 12%x===0;}],['ได้จำนวนที่เป็นกำลังสองของจำนวนนับ',function(x){return [1,4,9].indexOf(x)>=0;}],
    ['ได้จำนวนที่ไม่ใช่จำนวนเฉพาะ',function(x){return !isPrime(x);}],['ได้จำนวนที่หารด้วย 2 หรือ 3 ลงตัว',function(x){return x%2===0||x%3===0;}]]);
  return build('spinner',L,'spinner','หมุนวงล้อที่แบ่งเป็น '+n+' ช่องเท่ากัน มีเลข 1 ถึง '+n,range(1,n),String,shuffle(ev).slice(0,8));
};
/* 4 ลูกบอลสี และ 5 ลูกอม ใช้กลไกเดียวกัน */
function bagMaker(cat,kinds,thing,unit,container,groupWord,groupSet){
  return function(L){
    if(L<3){
      var ks=sample(kinds,L===1?2:ri(3,4)),pairs=ks.map(function(k){return [k,ri(1,L===1?6:5)];}),tot=pairs.reduce(function(s,p){return s+p[1];},0);
      if(tot<4){pairs[0][1]+=4-tot;}
      var items=expand(pairs,false),a=ks[0],b=ks[1],c=ks[2];
      var ev=[[ 'ได้'+thing+a,function(x){return x===a;}],['ได้'+thing+b,function(x){return x===b;}],['ไม่ได้'+thing+a,function(x){return x!==a;}],
        c?['ได้'+thing+c,function(x){return x===c;}]:null,c?['ได้'+thing+a+'หรือ'+thing+b,function(x){return x===a||x===b;}]:null,c?['ไม่ได้'+thing+c,function(x){return x!==c;}]:null];
      if(groupSet)ev.push(['ได้'+groupWord,function(x){return groupSet.indexOf(x)>=0;}]);
      return build(cat,L,cat==='ball'?'ball':'candy','หยิบ'+unit+' 1 '+(cat==='ball'?'ลูก':'เม็ด')+'จาก'+container+'ที่มี'+pairs.map(function(p){return thing+p[0]+' '+p[1]+' '+(cat==='ball'?'ลูก':'เม็ด');}).join(' '),items,String,ev);
    }
    var ks2=sample(kinds,2),p2=[[ks2[0],ri(1,3)],[ks2[1],ri(1,2)]];while(p2[0][1]+p2[1][1]<3)p2[0][1]++;
    var names=expand(p2,true),A=ks2[0],B=ks2[1],w=cat==='ball'?'ลูก':'เม็ด',has=function(s,k){return s.indexOf(k)===0;};
    var desc=container+'ที่มี'+p2.map(function(p){return thing+p[0]+' '+p[1]+' '+w;}).join(' ')+' (ตั้งชื่อแต่ละ'+w+'เป็น '+names.join(' ')+')';
    if(cat==='ball'||R()<.5){
      var pr=pairsOf(names);
      return build(cat,L,cat==='ball'?'ball':'candy','หยิบ'+unit+'พร้อมกัน 2 '+w+'จาก'+desc,pr,function(o){return o.join(',');},[
        ['ได้'+thing+'เดียวกันทั้ง 2 '+w,function(o){return has(o[0],A)===has(o[1],A);}],['ได้'+thing+'ต่างกัน',function(o){return has(o[0],A)!==has(o[1],A);}],
        ['ได้'+thing+A+'อย่างน้อย 1 '+w,function(o){return has(o[0],A)||has(o[1],A);}],['ได้'+thing+A+'ทั้ง 2 '+w,function(o){return has(o[0],A)&&has(o[1],A);}],
        ['ไม่ได้'+thing+A+'เลย',function(o){return !has(o[0],A)&&!has(o[1],A);}],['ได้'+thing+B+'อย่างน้อย 1 '+w,function(o){return has(o[0],B)||has(o[1],B);}]]);
    }
    var op=[];names.forEach(function(a){names.forEach(function(b){op.push([a,b]);});});
    return build(cat,L,'candy','หยิบ'+unit+' 1 '+w+'จาก'+desc+' ดูแล้วใส่คืน แล้วหยิบอีก 1 '+w+' (บันทึกผลเป็น ครั้งที่ 1,ครั้งที่ 2)',op,function(o){return o.join(',');},[
      ['ได้'+thing+'เดียวกันทั้ง 2 ครั้ง',function(o){return has(o[0],A)===has(o[1],A);}],['ได้'+thing+A+'ทั้ง 2 ครั้ง',function(o){return has(o[0],A)&&has(o[1],A);}],
      ['ได้'+thing+A+'อย่างน้อย 1 ครั้ง',function(o){return has(o[0],A)||has(o[1],A);}],['ได้'+w+'เดิมทั้ง 2 ครั้ง',function(o){return o[0]===o[1];}],
      ['ครั้งแรกได้'+thing+B,function(o){return has(o[0],B);}],['ได้'+thing+B+'ทั้ง 2 ครั้ง',function(o){return has(o[0],B)&&has(o[1],B);}]]);
  };
}
G.ball=bagMaker('ball',['แดง','น้ำเงิน','เขียว','เหลือง','ขาว','ดำ'],'สี','ลูกบอล','ถุง');
G.candy=bagMaker('candy',['ส้ม','สตรอว์เบอร์รี','องุ่น','มะนาว','มิ้นต์','โคล่า'],'รส','ลูกอม','ขวดโหล','ลูกอมรสผลไม้',['ส้ม','สตรอว์เบอร์รี','องุ่น','มะนาว']);
/* 6 ไพ่ */
G.card=function(L){
  var ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SU=[['♠','โพดำ'],['♥','โพแดง'],['♦','ข้าวหลามตัด'],['♣','ดอกจิก']];
  var face=function(c){return ['J','Q','K'].indexOf(c.r)>=0;},num=function(c){var v=parseInt(c.r,10);return isNaN(v)?0:v;},red=function(c){return c.s==='♥'||c.s==='♦';};
  var lab=function(c){return c.s+c.r;},r=R(),sn=function(s){return SU.filter(function(x){return x[0]===s;})[0][1];};
  if(L===1&&r<.3){
    /* ไพ่หน้าคน 12 ใบ */
    var fc=[];SU.forEach(function(s){['J','Q','K'].forEach(function(x){fc.push({r:x,s:s[0]});});});var s0=pick(SU),rr=pick(['J','Q','K']);
    return build('card',L,'card','สุ่มหยิบไพ่ 1 ใบจากไพ่หน้าคน 12 ใบ (J, Q, K ของทั้ง 4 ชุด)',fc,lab,[
      ['ได้ไพ่ '+rr,function(c){return c.r===rr;}],['ได้ไพ่สีแดง',red],['ได้ไพ่'+s0[1],function(c){return c.s===s0[0];}],['ได้ไพ่ '+rr+' สีดำ',function(c){return c.r===rr&&!red(c);}],
      ['ไม่ได้ไพ่ '+rr,function(c){return c.r!==rr;}],['ได้ไพ่ Q หรือ K',function(c){return c.r==='Q'||c.r==='K';}]]);}
  if(L===1){var su=pick(SU),items=ranks.map(function(x){return {r:x,s:su[0]};}),k=ri(4,8),m=ri(3,7);
    return build('card',L,'card','สุ่มหยิบไพ่ 1 ใบจากไพ่'+su[1]+' 13 ใบ (A, 2 ถึง 10, J, Q, K)',items,lab,shuffle([
      ['ได้ไพ่หน้าคน (J, Q หรือ K)',face],['ได้ไพ่ที่ไม่ใช่หน้าคน',function(c){return !face(c);}],['ได้ไพ่ A',function(c){return c.r==='A';}],
      ['ได้ไพ่เลข 2 ถึง 10 ที่เป็นจำนวนคู่',function(c){return num(c)>0&&num(c)%2===0;}],['ได้ไพ่เลขที่มากกว่า '+k,function(c){return num(c)>k;}],
      ['ได้ไพ่ที่ไม่ใช่ A',function(c){return c.r!=='A';}],['ได้ไพ่เลข 2 ถึง 10 ที่เป็นจำนวนคี่',function(c){return num(c)>0&&num(c)%2===1;}],
      ['ได้ไพ่เลขที่น้อยกว่า '+m,function(c){return num(c)>0&&num(c)<m;}],['ได้ไพ่ J หรือ Q',function(c){return c.r==='J'||c.r==='Q';}],
      ['ได้ไพ่ A หรือ K',function(c){return c.r==='A'||c.r==='K';}]]).slice(0,7));}
  if(r<(L===2?.25:.4)){
    /* หยิบไพ่ 2 ใบจากไพ่ 4 ใบ */
    var four=sample([['A','♠'],['K','♥'],['Q','♦'],['J','♣'],['10','♥'],['2','♠']],4).map(function(x){return {r:x[0],s:x[1]};}),f0=four[0],f1=four[1],has=function(o,c){return o[0]===c||o[1]===c;};
    var desc='ไพ่ 4 ใบ คือ '+four.map(function(c){return lab(c)+' ('+c.r+' '+sn(c.s)+')';}).join(' ');
    if(L===2||R()<.5){var pr=pairsOf(four);
      return build('card',L,'card','สุ่มหยิบไพ่พร้อมกัน 2 ใบจาก'+desc,pr,function(o){return lab(o[0])+','+lab(o[1]);},[
        ['ได้ไพ่ '+lab(f0)+' อยู่ด้วย',function(o){return has(o,f0);}],['ได้ไพ่ '+lab(f0)+' และ '+lab(f1),function(o){return has(o,f0)&&has(o,f1);}],
        ['ไม่ได้ไพ่ '+lab(f0)+' เลย',function(o){return !has(o,f0);}],['ได้ไพ่สีแดงทั้ง 2 ใบ',function(o){return red(o[0])&&red(o[1]);}],
        ['ได้ไพ่สีแดงอย่างน้อย 1 ใบ',function(o){return red(o[0])||red(o[1]);}],['ได้ไพ่สีต่างกัน',function(o){return red(o[0])!==red(o[1]);}]]);}
    var op=[];four.forEach(function(a){four.forEach(function(b){op.push([a,b]);});});
    return build('card',L,'card','สุ่มหยิบไพ่ 1 ใบจาก'+desc+' ดูแล้วใส่คืน สับไพ่ แล้วหยิบอีก 1 ใบ (บันทึกผลเป็น ใบที่ 1,ใบที่ 2)',op,function(o){return lab(o[0])+','+lab(o[1]);},[
      ['ได้ไพ่ใบเดิมทั้ง 2 ครั้ง',function(o){return o[0]===o[1];}],['ได้ไพ่ '+lab(f0)+' อย่างน้อย 1 ครั้ง',function(o){return has(o,f0);}],
      ['ครั้งแรกได้ไพ่ '+lab(f0),function(o){return o[0]===f0;}],['ได้ไพ่สีแดงทั้ง 2 ครั้ง',function(o){return red(o[0])&&red(o[1]);}],
      ['ไม่ได้ไพ่ '+lab(f1)+' เลย',function(o){return !has(o,f1);}],['ได้ไพ่สีเดียวกันทั้ง 2 ครั้ง',function(o){return red(o[0])===red(o[1]);}]]);
  }
  var deck=[];SU.forEach(function(s){ranks.forEach(function(x){deck.push({r:x,s:s[0],sn:s[1]});});});
  var s=pick(SU),t=pick(SU.filter(function(x){return x!==s;})),rk=pick(['A','K','Q','J','7','10','5']),gk=ri(5,8);
  var ev=[['ได้ไพ่'+s[1],function(c){return c.s===s[0];}],['ได้ไพ่สีแดง',red],['ได้ไพ่ '+rk,function(c){return c.r===rk;}],['ได้ไพ่หน้าคน (J, Q หรือ K)',face],
    ['ได้ไพ่ที่ไม่ใช่หน้าคน',function(c){return !face(c);}],['ได้ไพ่'+s[1]+'หรือ'+t[1],function(c){return c.s===s[0]||c.s===t[0];}],['ได้ไพ่ที่ไม่ใช่'+s[1],function(c){return c.s!==s[0];}],
    ['ได้ไพ่สีดำ',function(c){return !red(c);}],['ได้ไพ่ '+rk+' สีแดง',function(c){return c.r===rk&&red(c);}],['ได้ไพ่'+s[1]+'ที่เป็นหน้าคน',function(c){return c.s===s[0]&&face(c);}],
    ['ได้ไพ่เลขที่มากกว่า '+gk,function(c){return num(c)>gk;}],['ได้ไพ่เลข 2 ถึง 10 ที่เป็นจำนวนคู่',function(c){return num(c)>0&&num(c)%2===0;}]];
  if(L===3)ev=ev.concat([['ได้ไพ่หน้าคนสีแดง',function(c){return face(c)&&red(c);}],['ได้ไพ่ A หรือไพ่'+s[1],function(c){return c.r==='A'||c.s===s[0];}],
    ['ได้ไพ่สีดำเลข 2 ถึง 5',function(c){return !red(c)&&num(c)>=2&&num(c)<=5;}],['ได้ไพ่ K หรือ Q',function(c){return c.r==='K'||c.r==='Q';}],
    ['ได้ไพ่ที่ไม่ใช่'+s[1]+'และไม่ใช่หน้าคน',function(c){return c.s!==s[0]&&!face(c);}],['ได้ไพ่หน้าคนหรือไพ่สีแดง',function(c){return face(c)||red(c);}],
    ['ได้ไพ่'+s[1]+'เลขคี่ (3, 5, 7, 9)',function(c){return c.s===s[0]&&num(c)%2===1&&num(c)>1;}]]);
  return build('card',L,'card','สุ่มหยิบไพ่ 1 ใบจากไพ่ 1 สำรับ 52 ใบ (โพดำ โพแดง ข้าวหลามตัด ดอกจิก ชุดละ 13 ใบ)',deck,lab,shuffle(ev).slice(0,8));
};
/* 7 เรียงตัวเลขและตัวอักษร */
G.arrange=function(L){
  var TH=['ก','ข','ค','ง','จ','ช','ด','ต','บ','ป','ม','ร','ส'];
  if(L===1||(L===3&&R()<.4)){
    var n=L===1?3:4,ls=sample(TH,n).sort(function(a,b){return TH.indexOf(a)-TH.indexOf(b);}),a=ls[0],b=ls[1],c=ls[n-1],items=perms(ls);
    var pos=function(o,x){return o.indexOf(x);};
    return build('arrange',L,'text','นำบัตรตัวอักษร '+ls.join(' ')+' มาเรียงเป็นแถว 1 แถวแบบสุ่ม',items,function(o){return o.join('');},[
      [a+' อยู่หน้าสุด',function(o){return o[0]===a;}],[c+' อยู่ท้ายสุด',function(o){return o[n-1]===c;}],[a+' อยู่ก่อน '+b,function(o){return pos(o,a)<pos(o,b);}],
      [a+' และ '+b+' อยู่ติดกัน',function(o){return Math.abs(pos(o,a)-pos(o,b))===1;}],[a+' และ '+b+' ไม่อยู่ติดกัน',function(o){return Math.abs(pos(o,a)-pos(o,b))!==1;}],
      [a+' ไม่ได้อยู่หน้าสุด',function(o){return o[0]!==a;}],['เรียงตามลำดับตัวอักษร '+ls.join(''),function(o){return o.join('')===ls.join('');}],
      n===4?[a+' อยู่หน้าสุดและ '+c+' อยู่ท้ายสุด',function(o){return o[0]===a&&o[n-1]===c;}]:null,
      n===3?[b+' อยู่ตรงกลาง',function(o){return o[1]===b;}]:null]);
  }
  if(L===2){
    var ds=sample(range(1,9),3).sort(),its=perms(ds),val=function(o){return o[0]*100+o[1]*10+o[2];},vs=its.map(val).sort(function(x,y){return x-y;}),X=vs[ri(1,4)];
    var ev=[['ได้จำนวนคู่',function(o){return val(o)%2===0;}],['ได้จำนวนคี่',function(o){return val(o)%2===1;}],['ได้จำนวนที่มากกว่า '+X,function(o){return val(o)>X;}],
      ['ได้จำนวนที่ไม่เกิน '+X,function(o){return val(o)<=X;}],['หลักร้อยเป็น '+ds[0],function(o){return o[0]===ds[0];}],['หลักหน่วยไม่ใช่ '+ds[2],function(o){return o[2]!==ds[2];}],
      ['ได้จำนวนที่หารด้วย 5 ลงตัว',function(o){return val(o)%5===0;}],['ได้จำนวนที่หารด้วย 4 ลงตัว',function(o){return val(o)%4===0;}]];
    return build('arrange',L,'text','นำบัตรตัวเลข '+ds.join(', ')+' มาเรียงเป็นจำนวนสามหลักแบบสุ่ม โดยใช้บัตรครบทุกใบ',its,function(o){return o.join('');},ev);
  }
  var d4=sample(range(1,9),4).sort(),tw=[];d4.forEach(function(a){d4.forEach(function(b){if(a!==b)tw.push([a,b]);});});
  var v2=function(o){return o[0]*10+o[1];},Y=pick([30,40,50,60]);
  return build('arrange',L,'text','สุ่มหยิบบัตร 2 ใบจากบัตรตัวเลข '+d4.join(', ')+' ทีละใบ มาเรียงเป็นจำนวนสองหลัก (ใบแรกเป็นหลักสิบ)',tw,function(o){return o.join('');},[
    ['ได้จำนวนคู่',function(o){return v2(o)%2===0;}],['ได้จำนวนที่มากกว่า '+Y,function(o){return v2(o)>Y;}],['ได้จำนวนที่หารด้วย 3 ลงตัว',function(o){return v2(o)%3===0;}],
    ['หลักสิบมากกว่าหลักหน่วย',function(o){return o[0]>o[1];}],['ได้จำนวนเฉพาะ',function(o){return isPrime(v2(o));}],['ได้จำนวนที่น้อยกว่า '+Y,function(o){return v2(o)<Y;}],
    ['มีเลข '+d4[0]+' อยู่ในจำนวนนั้น',function(o){return o[0]===d4[0]||o[1]===d4[0];}]]);
};
/* 8 จัดกลุ่มคน */
G.group=function(L){
  var boys=['ต้น','บอส','เจ','ภูมิ','นนท์','กาย'],girls=['ฝน','มิ้น','แก้ม','พลอย','ใบเตย','ขวัญ'];
  var nb=L===1?2:ri(2,3),ng=(L===1?4:5)-nb,ppl=sample(boys,nb).map(function(n){return {n:n,g:'ช'};}).concat(sample(girls,ng).map(function(n){return {n:n,g:'ญ'};}));
  var desc=ppl.map(function(p){return p.n;}).join(' '),X=pick(ppl),Y=pick(ppl.filter(function(p){return p!==X;}));
  var info=' (ชาย: '+ppl.filter(function(p){return p.g==='ช';}).map(function(p){return p.n;}).join(' ')+' หญิง: '+ppl.filter(function(p){return p.g==='ญ';}).map(function(p){return p.n;}).join(' ')+')';
  var gc=function(o,g){return o.filter(function(p){return p.g===g;}).length;},has=function(o,p){return o.indexOf(p)>=0;};
  if(L<3){
    var pr=pairsOf(ppl);
    return build('group',L,'text','สุ่มเลือกตัวแทน 2 คนจากนักเรียน '+ppl.length+' คน คือ '+desc+(L===2?info:''),pr,function(o){return o[0].n+','+o[1].n;},[
      ['มี'+X.n+'อยู่ด้วย',function(o){return has(o,X);}],['ไม่มี'+X.n,function(o){return !has(o,X);}],['ได้'+X.n+'และ'+Y.n,function(o){return has(o,X)&&has(o,Y);}],
      ['มี'+X.n+'หรือ'+Y.n+'อย่างน้อย 1 คน',function(o){return has(o,X)||has(o,Y);}],['ไม่มีทั้ง'+X.n+'และ'+Y.n,function(o){return !has(o,X)&&!has(o,Y);}],
      L===2?['ได้นักเรียนชาย 1 คนและนักเรียนหญิง 1 คน',function(o){return gc(o,'ช')===1;}]:null,L===2?['ได้นักเรียนเพศเดียวกัน',function(o){return gc(o,'ช')!==1;}]:null,
      L===2?['ได้นักเรียนหญิงทั้ง 2 คน',function(o){return gc(o,'ญ')===2;}]:null,L===2?['มีนักเรียนชายอย่างน้อย 1 คน',function(o){return gc(o,'ช')>=1;}]:null]);
  }
  var four=ppl.slice(0,4),ord=[];four.forEach(function(a){four.forEach(function(b){if(a!==b)ord.push([a,b]);});});X=pick(four);Y=pick(four.filter(function(p){return p!==X;}));
  return build('group',L,'text','สุ่มเลือกประธาน 1 คนและรองประธาน 1 คนจากนักเรียน 4 คน คือ '+four.map(function(p){return p.n+'('+p.g+')';}).join(' ')+' (ช = ชาย ญ = หญิง บันทึกผลเป็น ประธาน,รองประธาน)',ord,function(o){return o[0].n+','+o[1].n;},[
    [X.n+'เป็นประธาน',function(o){return o[0]===X;}],[X.n+'ได้ตำแหน่งใดตำแหน่งหนึ่ง',function(o){return has(o,X);}],[X.n+'ไม่ได้ตำแหน่งใดเลย',function(o){return !has(o,X);}],
    ['ประธานเป็นนักเรียนหญิง',function(o){return o[0].g==='ญ';}],['ทั้งสองตำแหน่งเป็นเพศเดียวกัน',function(o){return o[0].g===o[1].g;}],
    [X.n+'เป็นประธานและ'+Y.n+'เป็นรองประธาน',function(o){return o[0]===X&&o[1]===Y;}],['ประธานและรองประธานเป็นคนละเพศ',function(o){return o[0].g!==o[1].g;}]]);
};
/* 9 เลือกเสื้อผ้าและอาหาร */
G.combo=function(L){
  if(L===1){
    var C=['ขาว','ดำ','ฟ้า','แดง','เหลือง'],sh=sample(C,2),pt=[sh[0]].concat(sample(C.filter(function(c){return c!==sh[0];}),2)),items=[];
    sh.forEach(function(a){pt.forEach(function(b){items.push([a,b]);});});
    return build('combo',L,'text','สุ่มเลือกเสื้อ 1 ตัวจาก 2 ตัว (สี'+sh.join(' สี')+') และกางเกง 1 ตัวจาก 3 ตัว (สี'+pt.join(' สี')+') (บันทึกผลเป็น สีเสื้อ,สีกางเกง)',items,function(o){return o.join(',');},[
      ['ได้เสื้อและกางเกงสีเดียวกัน',function(o){return o[0]===o[1];}],['ได้เสื้อและกางเกงคนละสี',function(o){return o[0]!==o[1];}],['ได้เสื้อสี'+sh[0],function(o){return o[0]===sh[0];}],
      ['ได้กางเกงสี'+pt[1],function(o){return o[1]===pt[1];}],['ไม่ได้กางเกงสี'+pt[2],function(o){return o[1]!==pt[2];}],['ได้เสื้อสี'+sh[1]+'และกางเกงสี'+pt[1],function(o){return o[0]===sh[1]&&o[1]===pt[1];}]]);
  }
  var FOOD=[['ข้าวผัด',40],['ก๋วยเตี๋ยว',35],['ข้าวมันไก่',45],['ผัดกะเพรา',50],['ข้าวไข่เจียว',30]],DRINK=[['น้ำเปล่า',10],['ชาเย็น',20],['น้ำส้ม',25],['นมเย็น',15]],DES=[['กล้วยบวชชี',15],['ไอศกรีม',20],['ผลไม้รวม',25]];
  var f=sample(FOOD,L===2?3:2),d=sample(DRINK,L===2?3:2),items=[],price=function(o){return o.reduce(function(s,x){return s+x[1];},0);},lst=function(a){return a.map(function(x){return x[0]+' '+x[1]+' บาท';}).join(', ');};
  if(L===2){f.forEach(function(a){d.forEach(function(b){items.push([a,b]);});});}
  else{var e=sample(DES,3);f.forEach(function(a){d.forEach(function(b){e.forEach(function(c){items.push([a,b,c]);});});});}
  var ps=items.map(price).sort(function(a,b){return a-b;}),P=ps[ri(2,ps.length-3)],F0=f[0],D0=d[0];
  var t='ร้านอาหารให้ลูกค้าสุ่มเลือกอาหาร 1 อย่าง ('+lst(f)+') และเครื่องดื่ม 1 อย่าง ('+lst(d)+')'+(L===3?' และของหวาน 1 อย่าง ('+lst(items[0]&&e?e:[])+')':'');
  return build('combo',L,'text',t,items,function(o){return o.map(function(x){return x[0];}).join(',');},[
    ['ราคารวมไม่เกิน '+P+' บาท',function(o){return price(o)<=P;}],['ราคารวมมากกว่า '+P+' บาท',function(o){return price(o)>P;}],
    ['ได้'+F0[0],function(o){return o[0]===F0;}],['ได้'+D0[0],function(o){return o[1]===D0;}],['ไม่ได้'+D0[0],function(o){return o[1]!==D0;}],
    ['ได้'+F0[0]+'และ'+D0[0],function(o){return o[0]===F0&&o[1]===D0;}],['ราคารวมเป็นจำนวนที่หารด้วย 10 ลงตัว',function(o){return price(o)%10===0;}]]);
};

/* ---------- เลือกเหตุการณ์ตามรูปแบบเกม ---------- */
function p(e,n){return e.fav.length/n;}
function moveSafe(pr){return pr>=0.8?1:2;}
function moveRisk(pr){return pr<=1/12?8:(pr<=1/6?6:(pr<=1/4?5:4));}
function scen(cats,level){var c=pick(cats&&cats.length?cats:AKP.CATS.map(function(x){return x.id;}));return G[c](level||2);}
AKP.genScenario=function(cat,level){return G[cat](level);};
/* เกาะเสี่ยงโชค: ทางปลอดภัย (โอกาสอย่างน้อยครึ่งหนึ่ง) และทางเสี่ยง (โอกาสไม่เกิน 1/3) */
AKP.genRace=function(cats,level){
  for(var t=0;t<60;t++){var s=scen(cats,level),n=s.outcomes.length;
    var safe=s.events.filter(function(e){var q=p(e,n);return q>=0.5;}),risk=s.events.filter(function(e){var q=p(e,n);return q<=1/3;});
    if(!safe.length||!risk.length)continue;var a=pick(safe),b=pick(risk);
    return {gen:true,cat:s.cat,level:s.level,device:s.device,title:s.title,outcomes:s.outcomes,safe:{text:a.text,fav:a.fav,move:moveSafe(p(a,n))},risk:{text:b.text,fav:b.fav,move:moveRisk(p(b,n))}};}
  return null;
};
/* โจทย์เหตุการณ์เดียว (เศรษฐี ยึดดินแดน) */
AKP.genSingle=function(cats,level){
  for(var t=0;t<30;t++){var s=scen(cats,level);if(!s.events.length)continue;var e=pick(s.events);
    return {gen:true,cat:s.cat,level:s.level,device:s.device,title:s.title,outcomes:s.outcomes,ev:{text:e.text,fav:e.fav}};}
  return null;
};
/* แบบเลือกตอบ 4 ข้อ (แข่งจับเวลา) ตัวเลือกหลอกมาจากข้อผิดพลาดที่พบบ่อย */
AKP.genChoice=function(cats,level){return AKP.toChoice(AKP.genSingle(cats,level));};
AKP.toChoice=function(q){
  if(!q)return null;q.outcomes=AKP.arr(q.outcomes);q.ev.fav=AKP.arr(q.ev.fav);
  var n=q.outcomes.length,k=q.ev.fav.length,distinct={};q.outcomes.forEach(function(o){distinct[o]=1;});var m=Object.keys(distinct).length;
  var cand=[[n-k,n],[k+1,n],[k-1,n],[k,n-k],[1,m],[k+2,n],[k-2,n],[n-k-1,n],[1,n]],used=[[k,n]],ch=[];
  function same(a,b){return a[0]*b[1]===b[0]*a[1];}
  shuffle(cand.slice(0,5)).concat(cand.slice(5)).forEach(function(c){if(ch.length>=3)return;if(c[0]<=0||c[1]<=0||c[0]>c[1])return;if(used.some(function(u){return same(u,c);}))return;used.push(c);ch.push(c);});
  for(var t=0;ch.length<3&&t<50;t++){var c=[ri(1,n),n];if(!used.some(function(u){return same(u,c);})){used.push(c);ch.push(c);}}
  var all=shuffle([[k,n]].concat(ch));q.choices=all.map(function(c){return c[0]+'/'+c[1];});q.answer=all.findIndex(function(c){return c[0]===k&&c[1]===n;});
  return q;
};
/* แปลงโจทย์ที่ครูเพิ่มเอง (มีทางปลอดภัยและทางเสี่ยง) เป็นเหตุการณ์เดียว */
AKP.customSingle=function(q){var o=R()<.5?q.safe:q.risk;return {cat:AKP.catOf(q),level:2,device:q.device,title:q.title,outcomes:AKP.arr(q.outcomes),ev:{text:o.text,fav:AKP.arr(o.fav)}};};
AKP.frac=function(k,n){return k+'/'+n;};
AKP.simplify=function(k,n){var d=gcd(k,n)||1;return (k/d)+'/'+(n/d);};
AKP._G=G;
})(window);
