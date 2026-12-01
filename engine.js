/* เกาะเสี่ยงโชค: กลไกเกม ใช้ร่วมกันทุกหน้า
   - เครื่องของผู้เล่นเรียกใช้เมื่อถึงตาของตัวเอง
   - เครื่องที่ดูแลเกม (จอฉายของครู หรือเครื่องนักเรียนคนแรกที่ออนไลน์) เรียก duty() เป็นระยะ เพื่อข้ามตาเมื่อหมดเวลา สุ่มเหตุการณ์ จบเกม และเล่นแทนบอท */
(function(g){
'use strict';
var AKP=g.AKP;
function rnd6(){return 1+Math.floor(Math.random()*6);}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function baht(n){return '฿'+Math.round(n||0).toLocaleString();}
function dsum(d){return AKP.arr(d).reduce(function(a,b){return a+b;},0);}
AKP.baht=baht;AKP.dsum=dsum;
AKP.BOT_LV={'1':['ง่าย',.5],'2':['กลาง',.7],'3':['เก่ง',.9]};
AKP.BOT_NAMES=['บอทกุ้ง','บอทปู','บอทหมึก','บอทปลาดาว','บอทเต่า'];
AKP.MID_PHASES=['rolling','land','judging','buying','drawing'];
/* ช่องหีบสมบัติและการ์ดเสี่ยงโชค: ผู้เล่นกดเปิดเอง ลุ้นนาน OPEN_MS ถ้าไม่กดภายใน OPEN_AUTO ระบบกดให้ */
AKP.OPEN_MS=1600;AKP.OPEN_AUTO=20000;
/* เวลาที่ลูกเต๋ากลิ้งจนหยุดและแสดงแต้ม ก่อนหมากเริ่มเดิน (มิลลิวินาที) */
AKP.DICE_MS=2300;

AKP.engine=function(env){
  var DB=env.DB,R='rooms/'+env.code,locks={},pend={},skipped=null,endSent=null,botKey='',botAt=0,lastEvTry=0;
  function room(){return env.room()||{};}
  function bank(){return env.bank?env.bank():null;}
  function T(){return room().turn||{};}
  function ep(id){return R+'/'+AKP.epath(id);}
  function ed(id){return AKP.edata(room(),id)||{};}
  function pl(sid){return (room().players||{})[sid]||{};}
  function fx(eid,text,tone,banner){DB.push(R+'/feed',{type:'fx',eid:eid,text:text,tone:tone||'info',banner:!!banner,ts:DB.now()});}
  /* เหตุการณ์ภาพเคลื่อนไหวบนกระดาน: ลุ้นโชค (luck) และเหรียญบิน (coins) */
  function fe(o){o.ts=DB.now();DB.push(R+'/feed',o);}
  function addMoney(id,d){return DB.tx(ep(id)+'/money',function(v){return (v||0)+d;});}
  function addField(id,f,d){return DB.tx(ep(id)+'/'+f,function(v){return Math.max(0,(v||0)+d);});}
  function addStat(sid,f,d){if(!(room().players||{})[sid])return Promise.resolve();return DB.tx(R+'/players/'+sid+'/'+f,function(v){return (v||0)+d;});}
  function lock(k){if(locks[k])return false;locks[k]=1;return true;}
  function unlock(k){delete locks[k];}
  function unit(){return AKP.unit(room());}
  function canAct(sid){var r=room();if(!r||r.status!=='playing'||AKP.isOver(r)||(r.pause&&r.pause.at))return false;var t=r.turn||{};return !!t.sid&&t.sid===sid&&t.eid===AKP.moverOf(r,sid);}
  /* เปลี่ยนสถานะตา เฉพาะเมื่อยังเป็นตาเดิม */
  function setT(n,o){if(T().n!==n)return Promise.resolve(false);var u={};Object.keys(o).forEach(function(k){u['turn/'+k]=o[k]===undefined?null:o[k];});if(o.phase)u['turn/pt']=DB.now();return DB.update(R,u).then(function(){return true;});}
  /* เปลี่ยนขั้นของตาแบบกันกดซ้ำ (สำเร็จได้ครั้งเดียว) */
  function claim(n,from,to){var won=false;return DB.tx(R+'/turn',function(t){if(!t||t.n!==n||t.phase!==from){won=false;return;}won=true;t.phase=to;t.pt=DB.now();return t;}).then(function(){return won;});}

  /* ---------- เงิน ---------- */
  function payday(eid){var c=AKP.mcfg(room());return addMoney(eid,c.salary).then(function(){fx(eid,'ผ่านจุดเริ่ม +'+baht(c.salary),'good');return DB.get(ep(eid));}).then(function(e){
    if(e&&e.loan&&e.loan.debt>0){var inst=Math.min(e.loan.debt,e.loan.part);return pay(eid,inst,null).then(function(r){if(!r.bankrupt){fx(eid,'ผ่อนหนี้ '+baht(inst),'bad');return DB.update(ep(eid),{'loan/debt':Math.max(0,e.loan.debt-inst)});}});}});}
  function lapReward(eid,k){var p=Promise.resolve();for(var i=0;i<k;i++){p=p.then(function(){if(unit()==='money')return payday(eid);return addField(eid,'stars',1).then(function(){fx(eid,'ผ่านจุดเริ่ม +1 ดาว','good');});});}return p;}
  /* จ่ายเงิน ถ้าไม่พอจะขายที่ดินและกู้เงินอัตโนมัติ ถ้ายังไม่พอถือว่าล้มละลาย */
  function pay(eid,amount,toEid){
    return DB.get(ep(eid)).then(function(e){e=e||{};var money=e.money||0,steps=Promise.resolve(),c=AKP.mcfg(room()),note=[];
      function doPay(x){return addMoney(eid,-x).then(function(){if(toEid)return addMoney(toEid,x);}).then(function(){return {ok:true};});}
      if(money>=amount)return doPay(amount);
      var mine=AKP.ownedBy(room(),eid).sort(function(a,b){return AKP.propValue(a.price,a.l)-AKP.propValue(b.price,b.l);}),need=amount-money,sold=[];
      mine.forEach(function(p){if(need<=0)return;var v=Math.floor(AKP.propValue(p.price,p.l)/2);need-=v;money+=v;sold.push(p);});
      sold.forEach(function(p){steps=steps.then(function(){return sellProp(eid,p.i,true);});});
      if(sold.length)note.push('ขายที่ดิน '+sold.length+' แปลงอัตโนมัติ');
      if(money<amount&&!e.loanUsed&&c.loanCap>0){var amt=Math.min(c.loanCap,Math.ceil((amount-money)/50)*50);steps=steps.then(function(){return borrowE(eid,amt,true);});money+=amt;note.push('กู้เงิน '+baht(amt)+' อัตโนมัติ');}
      return steps.then(function(){if(money>=amount)return doPay(amount).then(function(r){r.note=note.join(' และ ');return r;});
        return DB.get(ep(eid)+'/money').then(function(m){m=Math.max(0,m||0);return DB.set(ep(eid)+'/money',0).then(function(){if(toEid&&m>0)return addMoney(toEid,m);}).then(function(){return eliminate(eid,'ล้มละลาย เงินไม่พอจ่ายหลังจากขายที่ดินและใช้สิทธิ์กู้เงินแล้ว');}).then(function(){return {ok:false,bankrupt:true};});});});
    });
  }
  function sellProp(eid,i,auto){var p=(room().props||{})[i];if(!p)return Promise.resolve();var v=Math.floor(AKP.propValue(AKP.tile(i).price,p.l)/2);
    return DB.remove(R+'/props/'+i).then(function(){return addMoney(eid,v);}).then(function(){fx(eid,'ขาย'+AKP.propName(room(),i)+(auto?' อัตโนมัติ':'')+' +'+baht(v),'info');});}
  function borrowE(eid,amt,auto){var c=AKP.mcfg(room()),debt=Math.round(amt*(1+c.loanRate/100)),part=Math.ceil(debt/c.loanParts);
    return DB.update(ep(eid),{loanUsed:true,'loan/amt':amt,'loan/debt':debt,'loan/part':part}).then(function(){return addMoney(eid,amt);}).then(function(){fx(eid,'กู้เงิน +'+baht(amt)+(auto?' อัตโนมัติ':''),'info');});}
  function eliminate(eid,why){var u={};u[AKP.epath(eid)+'/out']=true;u[AKP.epath(eid)+'/outAt']=DB.now();u[AKP.epath(eid)+'/outReason']=why;
    AKP.ownedBy(room(),eid).forEach(function(p){u['props/'+p.i]=null;});fx(eid,AKP.ename(room(),eid)+' ออกจากเกม: '+why,'bad',true);return DB.update(R,u);}
  function unitGive(eid,v){if(unit()==='money')return v>=0?addMoney(eid,v):pay(eid,-v,null);return addField(eid,'stars',v);}
  function useShield(eid){var it=ed(eid).items||{},n=it.shield||0;if(!AKP.rule(room(),'items')||n<1)return Promise.resolve(false);return DB.update(ep(eid)+'/items',{shield:n-1}).then(function(){fx(eid,'ใช้โล่','info');return true;});}
  function costOf(t){var tile=AKP.tile(t.tile),c=t.kind==='buy'?tile.price:AKP.upCost(tile.price);return AKP.event(room())==='sale'?Math.round(c*.8/10)*10:c;}
  function expAdd(k,v){DB.tx(R+'/exp/'+k+'/'+v,function(x){return (x||0)+1;});}

  /* ---------- ทอยลูกเต๋าและเดิน ---------- */
  function bailText(){return unit()==='money'?baht(AKP.BAIL.money):AKP.BAIL.stars+' ดาว';}
  function canBail(eid){return unit()==='money'||(ed(eid).stars||0)>=AKP.BAIL.stars;}
  function payBailE(eid){fx(eid,'จ่ายค่าประกัน '+bailText(),'bad');if(unit()==='money')return pay(eid,AKP.BAIL.money,null);return addField(eid,'stars',-AKP.BAIL.stars).then(function(){return {ok:true};});}
  function roll(sid){
    var r=room(),t=r.turn||{};if(!canAct(sid)||t.phase!=='roll')return Promise.resolve();
    var n=t.n,eid=t.eid;if(!lock('roll'+n))return Promise.resolve();
    var e=ed(eid),jailed=!!e.jail,three=!jailed&&AKP.rule(r,'items')&&!!(e.items&&e.items.dice3),dv=three?[rnd6(),rnd6(),rnd6()]:[rnd6(),rnd6()],from=e.prog||0,to=from+dsum(dv),rollAt=DB.now();
    return claim(n,'roll','rolling').then(function(ok){if(!ok)return;
      var u={},note=null;
      if(jailed){var dbl=dv[0]===dv[1],tries=(e.jailTries||0)+1;
        DB.push(R+'/feed',{type:'roll',eid:eid,dice:dv,from:from,to:from,ts:DB.now()});addStat(sid,'turns',1);
        if(!dbl&&tries<AKP.JAIL_TRIES){u[AKP.epath(eid)+'/jailTries']=tries;
          var tj={phase:'act',pt:rollAt,dice:dv,from:from,to:from,rollAt:rollAt,tile:from%40,msg:'ทอยได้ '+dv[0]+' และ '+dv[1]+' ยังไม่ได้แต้มเหมือนกัน ติดคุกต่อ (ครั้งที่ '+tries+' จาก '+AKP.JAIL_TRIES+')',tone:'bad',card:null,q:null,kind:null,again:null,picked:null,sol:null,anote:null,snap:null,ans:null,note:null,draw:null};
          Object.keys(tj).forEach(function(k){u['turn/'+k]=tj[k];});fx(eid,'ยังติดคุก','bad');return DB.update(R,u);}
        note=dbl?'ทอยได้แต้มเหมือนกัน ออกจากคุก':'ติดคุกครบ '+AKP.JAIL_TRIES+' ตา จ่ายค่าประกัน '+bailText()+' แล้วออกจากคุก';fx(eid,dbl?'ออกจากคุก':'จ่ายค่าประกันออกจากคุก','good',true);
        return (dbl?Promise.resolve({}):payBailE(eid)).then(function(res){if(res&&res.bankrupt)return nextTurn(n);u[AKP.epath(eid)+'/jail']=null;u[AKP.epath(eid)+'/jailTries']=null;return go(false);});}
      DB.push(R+'/feed',{type:'roll',eid:eid,dice:dv,from:from,to:to,ts:DB.now()});addStat(sid,'turns',1);
      return go(true);
      function go(){
        u[AKP.epath(eid)+'/prog']=to;if(three)u[AKP.epath(eid)+'/items/dice3']=null;
        var tt={phase:'moving',pt:rollAt,dice:dv,from:from,to:to,rollAt:rollAt,tile:to%40,msg:null,tone:null,card:null,q:null,kind:null,again:null,picked:null,sol:null,anote:null,snap:null,ans:null,note:note,draw:null};
        Object.keys(tt).forEach(function(k){u['turn/'+k]=tt[k];});
        return DB.update(R,u).then(function(){var laps=Math.floor(to/40)-Math.floor(from/40);if(laps>0)return lapReward(eid,laps);})
          .then(function(){schedule(sid,{n:n,from:from,to:to,rollAt:rollAt});});}
    }).then(function(){unlock('roll'+n);},function(){unlock('roll'+n);});
  }
  /* จ่ายค่าประกันก่อนทอย แล้วทอยได้ตามปกติ */
  function payBail(sid){var t=T(),n=t.n,eid=t.eid;if(!canAct(sid)||t.phase!=='roll'||!ed(eid).jail||!canBail(eid))return Promise.resolve(false);if(!lock('bail'+n))return Promise.resolve(false);
    return payBailE(eid).then(function(res){if(res&&res.bankrupt)return nextTurn(n).then(function(){return false;});var u={};u[AKP.epath(eid)+'/jail']=null;u[AKP.epath(eid)+'/jailTries']=null;
      return DB.update(R,u).then(function(){return setT(n,{msg:'จ่ายค่าประกัน '+bailText()+' ออกจากคุกแล้ว ทอยลูกเต๋าได้เลย',tone:'info'});}).then(function(){return true;});})
      .then(function(v){unlock('bail'+n);return v;},function(){unlock('bail'+n);return false;});}
  function schedule(sid,t){if(pend[t.n])return;pend[t.n]=1;var steps=Math.max(0,t.to-t.from),w=Math.max(300,(t.rollAt||0)+AKP.DICE_MS+250+steps*250+350-DB.now());
    setTimeout(function(){delete pend[t.n];arrive(sid,t.n,t.rollAt);},w);}
  /* เปิดหน้าใหม่ระหว่างหมากกำลังเดิน: ตั้งเวลาไปถึงช่องใหม่ */
  function resume(sid){var t=T();if(t.phase==='moving'&&t.sid===sid&&!pend[t.n])schedule(sid,t);}
  function arrive(sid,n,rollAt){var t=T();if(t.n!==n||t.phase!=='moving'||t.rollAt!==rollAt)return Promise.resolve();
    var c={sid:sid,n:n,eid:t.eid,from:t.from};
    return claim(n,'moving','land').then(function(ok){if(!ok)return;var r=room(),goal=AKP.goal(r);
      if(goal&&t.to>=goal&&!AKP.entities(r).some(function(x){return x.d&&x.d.fin;}))return finish(c);
      return resolve(c,t.to,0,t.note||null);});}
  function finish(c){var r=room(),u={};u[AKP.epath(c.eid)+'/fin']=true;u[AKP.epath(c.eid)+'/bonus']=AKP.SCORE.finish;
    fx(c.eid,AKP.ename(r,c.eid)+' เดินครบ '+AKP.rule(r,'laps')+' รอบเกาะเป็นคนแรก','good',true);
    return DB.update(R,u).then(function(){return after(c,'เดินครบ '+AKP.rule(r,'laps')+' รอบเกาะเป็นคนแรก ได้โบนัส '+AKP.SCORE.finish+' คะแนน เกมจะจบหลังตานี้','good');});}
  /* จบเหตุการณ์ของช่อง ไปขั้นเลือกทำต่อหรือจบตา */
  function after(c,msg,tone,extra){var o={phase:'act',msg:msg,tone:tone||'info'};if(extra)Object.keys(extra).forEach(function(k){o[k]=extra[k];});return setT(c.n,o);}
  function jump(c,np,msg,tone,extra){
    var from=ed(c.eid).prog||0,u={};np=Math.max(0,np);u[AKP.epath(c.eid)+'/prog']=np;
    return DB.update(R,u).then(function(){var laps=Math.floor(np/40)-Math.floor(from/40);if(laps>0)return lapReward(c.eid,laps);})
      .then(function(){return wait(np>from?(np-from)*250+500:400);})
      .then(function(){var goal=AKP.goal(room());if(goal&&np>=goal&&!AKP.entities(room()).some(function(x){return x.d&&x.d.fin;}))return finish(c);
        return extra&&extra.resolve?resolve(c,np,1,msg):after(c,msg,tone,extra&&extra.keep);});
  }
  function resolve(c,prog,depth,pre){
    var r=room(),tile=AKP.tile(prog),U=unit(),R3=AKP.REWARD[U],pfx=pre?pre+' · ':'',ev=AKP.event(r);
    if(tile.type==='prop')return propLand(c,prog,tile,pre);
    if(tile.type==='chance'){if(AKP.rule(r,'cards'))return setT(c.n,{phase:'draw',draw:{k:'card',d:depth,pre:pre||null}});return after(c,pfx+'ช่องเสี่ยงโชค (ห้องนี้ไม่ใช้การ์ด)');}
    var nm=AKP.tileName(r,prog);
    if(tile.type==='chest')return setT(c.n,{phase:'draw',draw:{k:'chest',pre:pre||null}});
    if(tile.type==='tax'){var fee=U==='money'?Math.max(50,Math.round((ed(c.eid).money||0)*.1/10)*10):AKP.FEE[U];
      return useShield(c.eid).then(function(sh){if(sh)return after(c,pfx+nm+' ใช้โล่กันไว้ได้','good');return unitGive(c.eid,-fee).then(function(){fx(c.eid,nm+' -'+AKP.amountText(r,fee),'bad');return after(c,pfx+nm+' จ่าย '+AKP.amountText(r,fee),'bad');});});}
    if(tile.type==='bonus')return unitGive(c.eid,R3[2]).then(function(){fx(c.eid,nm+' +'+AKP.amountText(r,R3[2]),'good');return after(c,pfx+nm+' รับ '+AKP.amountText(r,R3[2]),'good');});
    if(tile.type==='gojail'){if(ev==='calm')return after(c,pfx+'วันอภัยโทษ ไม่ต้องเข้าคุก','good');
      return useShield(c.eid).then(function(sh){if(sh)return after(c,pfx+'เกือบถูกจับเข้าคุก แต่ใช้โล่กันไว้ได้','good');fx(c.eid,AKP.ename(r,c.eid)+' ถูกจับเข้าคุก','bad',true);
        var u={};u[AKP.epath(c.eid)+'/jail']=true;u[AKP.epath(c.eid)+'/jailTries']=0;
        return DB.update(R,u).then(function(){return jump(c,prog-20,pfx+'ถูกจับเข้าคุก ตาหน้าต้องทอยให้ได้แต้มเหมือนกัน หรือจ่ายค่าประกัน '+bailText()+' จึงออกได้','bad');});});}
    if(tile.type==='jail')return after(c,pfx+'แวะเยี่ยมคุก ไม่มีอะไรเกิดขึ้น');
    if(tile.type==='port'){if(ev==='tide')return after(c,pfx+'น้ำขึ้น '+nm+'ปิด ไปต่อไม่ได้');fx(c.eid,nm,'info');return jump(c,AKP.nextPort(prog),pfx+'ไป'+nm+'ถัดไป','info');}
    if(tile.type==='reroll'){fx(c.eid,nm+' ได้ทอยอีกครั้ง','good');return setT(c.n,{phase:'roll',again:true,at:DB.now(),msg:pfx+nm+' ได้ทอยลูกเต๋าอีกครั้ง',tone:'good'});}
    return after(c,pfx+'หยุดที่จุดเริ่มต้น');
  }
  /* เปิดหีบสมบัติ (หลังผู้เล่นกด) */
  function openChest(c,prog,pre){
    var r=room(),U=unit(),R3=AKP.REWARD[U],pfx=pre?pre+' · ':'',ev=AKP.event(r),nm=AKP.tileName(r,prog);
    var x=Math.random(),lv=x<.5?0:(x<5/6?1:2),amt=R3[lv]*(ev==='festival'?2:1);expAdd('chest',['s','m','l'][lv]);
    fe({type:'luck',st:'res',eid:c.eid,k:'chest',lv:lv,txt:['รางวัลเล็ก','รางวัลกลาง','รางวัลใหญ่'][lv]+' +'+AKP.amountText(r,amt),tone:'good'});
    return unitGive(c.eid,amt).then(function(){fx(c.eid,nm+' +'+AKP.amountText(r,amt),'good');return after(c,pfx+'เปิด'+nm+' ได้'+['รางวัลเล็ก','รางวัลกลาง','รางวัลใหญ่'][lv]+' '+AKP.amountText(r,amt)+(ev==='festival'?' (เทศกาลสมบัติ สองเท่า)':'')+' · โอกาสได้รางวัลใหญ่ 1/6','good');});
  }
  /* ผู้เล่นกดเปิดหีบ จั่วการ์ด หรือกดลุ้นตามการ์ด (auto = ระบบกดให้เมื่อรอนานเกิน) */
  function open(sid,auto){
    var t=T(),n=t.n,ph=t.phase;if(!canAct(sid)||(ph!=='draw'&&ph!=='luck'))return Promise.resolve();if(!lock('open'+n+ph))return Promise.resolve();
    var c={sid:sid,n:n,eid:t.eid,from:t.from},dr=t.draw||{},prog=ed(t.eid).prog||0;
    return claim(n,ph,'drawing').then(function(ok){if(!ok)return;if(auto)fx(c.eid,'รอนานเกินไป ระบบกดให้','info');fe({type:'luck',st:'go',eid:c.eid,k:ph==='luck'?dr.k:(dr.k==='chest'?'chest':'card')});
      return wait(AKP.OPEN_MS).then(function(){if(ph==='luck')return luck(c,dr);if(dr.k==='chest')return openChest(c,prog,dr.pre);return drawCard(c,prog,dr.d||0,dr.pre);});})
      .then(function(){unlock('open'+n+ph);},function(){unlock('open'+n+ph);});
  }
  /* การ์ดที่ต้องลุ้นต่อ: โยนเหรียญ ทอยลูกเต๋า หยิบลูกบอล */
  function luck(c,dr){
    var r=room(),big=AKP.REWARD[unit()][2],res,tone,done=Promise.resolve(),keep={card:T().card||null};
    if(dr.k==='coin'){var hd=Math.random()<.5;expAdd('coin',hd?'h':'t');res=hd?'ออกหัว รับ '+AKP.amountText(r,big):'ออกก้อย ไม่ได้รางวัล';tone=hd?'good':'info';if(hd)done=unitGive(c.eid,big);}
    else if(dr.k==='die'){var d=rnd6();expAdd('die',d);res='ทอยได้ '+d+(d>=5?' รับ '+AKP.amountText(r,big):' ไม่ได้รางวัล');tone=d>=5?'good':'info';if(d>=5)done=unitGive(c.eid,big);}
    else{var red=Math.random()<.25;expAdd('ball',red?'r':'b');res=red?'ได้สีแดง รับ '+AKP.amountText(r,big):'ได้สีฟ้า ไม่ได้รางวัล';tone=red?'good':'info';if(red)done=unitGive(c.eid,big);}
    fe({type:'luck',st:'res',eid:c.eid,k:dr.k,v:dr.k==='coin'?hd:(dr.k==='die'?d:red),txt:res,tone:tone});
    return done.then(function(){fx(c.eid,'การ์ด: '+keep.card+' · '+res,tone);return after(c,(dr.pre?dr.pre+' · ':'')+res,tone,keep);});
  }
  function drawCard(c,prog,depth,pre){
    var r=room(),cs=AKP.cards(r),cd=cs[Math.floor(Math.random()*cs.length)],U=unit(),big=AKP.REWARD[U][2],done=Promise.resolve(),res='',tone='info',keep={card:cd.t};
    fe({type:'luck',st:'res',eid:c.eid,k:'card',card:cd.t});
    if(cd.k==='move'){fx(c.eid,'การ์ด: '+cd.t,'info');return setT(c.n,{card:cd.t}).then(function(){return wait(1200);}).then(function(){return jump(c,prog+cd.v,'การ์ดเสี่ยงโชค: '+cd.t,'info',{keep:keep,resolve:depth<1});});}
    if(cd.k==='port'){fx(c.eid,'การ์ด: '+cd.t,'info');return setT(c.n,{card:cd.t}).then(function(){return jump(c,AKP.nextPort(prog),'การ์ดเสี่ยงโชค: '+cd.t,'info',{keep:keep});});}
    if(cd.k==='start'){fx(c.eid,'การ์ด: '+cd.t,'info');return setT(c.n,{card:cd.t}).then(function(){return jump(c,Math.ceil((prog+1)/40)*40,'การ์ดเสี่ยงโชค: '+cd.t,'info',{keep:keep});});}
    if(cd.k==='coin'||cd.k==='die'||cd.k==='ball'){fx(c.eid,'การ์ด: '+cd.t,'info');return setT(c.n,{phase:'luck',card:cd.t,draw:{k:cd.k,pre:pre||null}});}
    if(cd.k==='reward'){var v=AKP.REWARD[U][1];res='รับ '+AKP.amountText(r,v);tone='good';done=unitGive(c.eid,v);}
    else if(cd.k==='fee'){var f=AKP.FEE[U];done=useShield(c.eid).then(function(sh){if(sh){res='ใช้โล่กันไว้ได้';tone='good';return;}res='จ่าย '+AKP.amountText(r,f);tone='bad';return unitGive(c.eid,-f);});}
    else if(cd.k==='repair'){var nh=0;AKP.ownedBy(r,c.eid).forEach(function(p){nh+=p.l>=4?4:p.l;});res='มีบ้านรวม '+nh+' หลัง จ่าย '+baht(nh*25);tone=nh?'bad':'info';if(nh)done=pay(c.eid,nh*25,null);}
    else if(cd.k==='gift'){var cnt=0;AKP.entities(r).forEach(function(x){if(x.id!==c.eid&&!(x.d&&x.d.out)){cnt++;done=done.then(function(){return pay(x.id,20,c.eid);});}});res='ได้รับรวม '+baht(cnt*20);tone='good';}
    return done.then(function(){fx(c.eid,'การ์ด: '+cd.t+' · '+res,tone);return after(c,(pre?pre+' · ':'')+res,tone,keep);});
  }
  /* ---------- ช่องที่ดิน: ตั้งโจทย์ ---------- */
  function adaptCat(c,cat){
    var r=room(),p=pl(c.sid),note='',bump=0,it=ed(c.eid).items||{};
    if(AKP.rule(r,'items')&&it.pickCat){cat=it.pickCat;note='โจทย์หมวดที่เลือกไว้';DB.update(ep(c.eid)+'/items',{pickCat:null});}
    else if(AKP.rule(r,'adapt')){var cs=p.cs||{},weak=null,wr=1;Object.keys(cs).forEach(function(k){var x=cs[k]||{};if((x.t||0)>=2){var q=(x.o||0)/x.t;if(q<.6&&q<wr){wr=q;weak=k;}}});
      if(weak&&weak!==cat&&AKP.cats(r).indexOf(weak)>=0&&Math.random()<.35){cat=weak;note='โจทย์ฝึกหมวด'+AKP.CAT_NAME[weak]+'ที่ยังพลาดบ่อย';}
      if((p.rs||0)>=3)bump=1;else if((p.ws||0)>=2)bump=-1;}
    if(AKP.event(r)==='hard')bump+=1;
    return {cat:cat,bump:bump,note:note};
  }
  function propLand(c,prog,tile,pre){
    var r=room(),i=tile.i,land=AKP.rule(r,'land'),pr=(r.props||{})[i],kind,base={phase:'q',tile:i,msg:pre||null,tone:null,snap:null};
    if(land==='money'){kind=!pr?'buy':(pr.o===c.eid?(pr.l<4?'upgrade':null):'toll');if(!kind)return after(c,(pre?pre+' · ':'')+'มาถึงโรงแรมของเราแล้ว');}
    else if(land==='flag'){var own=pr&&pr.o;if(own===c.eid)return after(c,(pre?pre+' · ':'')+'ช่องนี้เป็นของเราแล้ว');
      if(own&&DB.now()<(pr.t||0)+15000)return after(c,(pre?pre+' · ':'')+'ช่องนี้เพิ่งถูกยึด ยังแย่งไม่ได้');kind=own?'steal':'capture';base.snap=own||null;}
    else kind='star';
    var ad=adaptCat(c,AKP.groupCat(r,tile.group));base.kind=kind;base.anote=ad.note||null;
    var seen=(r.exp&&r.exp.qs)||{};
    base.q=JSON.parse(JSON.stringify(AKP.makeQuestion(r,bank(),AKP.rule(r,'ask')==='choice'?'choice':'single',{cat:ad.cat,bump:ad.bump+(kind==='steal'?1:0),seen:seen})));
    DB.set(R+'/exp/qs/'+AKP.qKey(base.q),1);
    return setT(c.n,base);
  }
  function learnStat(sid,q,ok){if(!(room().players||{})[sid])return;var p=pl(sid);DB.tx(R+'/players/'+sid+'/cs/'+AKP.catOf(q),function(x){x=x||{};x.t=(x.t||0)+1;x.o=(x.o||0)+(ok?1:0);return x;});
    DB.update(R+'/players/'+sid,{rs:ok?(p.rs||0)+1:0,ws:ok?0:(p.ws||0)+1});}
  function logRes(sid,q,ans,ok,extra){var p=pl(sid);if(p.bot||!p.name)return;
    var o={sid:sid,name:p.name,team:AKP.isTeamRoom(room())?p.team:null,ts:DB.now(),qid:q.id||'',title:q.title,cat:AKP.catOf(q),level:q.level||0,sText:q.ev.text,sKey:AKP.prob(q,q.ev),aS:ans,okS:ok,rText:'',rKey:'',aR:'',okR:true,oc:AKP.arr(q.outcomes),fv:AKP.fav(q.ev)};
    Object.keys(extra||{}).forEach(function(k){o[k]=extra[k];});DB.push('results/'+env.code,o);}
  /* ---------- ส่งคำตอบ a = {num,den,sN,kN} หรือ {pick} ---------- */
  function submit(sid,a){
    var t=T(),n=t.n;if(!canAct(sid)||t.phase!=='q'||!t.q)return Promise.resolve();
    if(!lock('q'+n))return Promise.resolve();
    return claim(n,'q','judging').then(function(won){if(!won)return;
      var r=room(),q=t.q,c={sid:sid,n:n,eid:t.eid,from:t.from},choice=a.pick!=null,ok,partial=false,ans,note='',N=AKP.arr(q.outcomes).length,K=AKP.fav(q.ev).length,st=!choice&&AKP.rule(r,'steps')&&a.sN!=null,okN=true,okK=true;
      if(choice){ok=a.pick===q.answer;ans=q.choices[a.pick];}
      else{ok=AKP.checkSingle(a.num,a.den,q);ans=a.num+'/'+a.den;
        if(st){okN=a.sN===N;okK=a.kN===K;partial=!ok&&okN;note=ok?'':(!okN?'ยังนับผลลัพธ์ทั้งหมดไม่ครบ (มี '+N+' แบบ)':(!okK?'นับผลลัพธ์ทั้งหมดถูก แต่ผลลัพธ์ของเหตุการณ์มี '+K+' แบบ':'นับถูกทั้งสองขั้น แต่เขียนความน่าจะเป็นยังไม่ถูก'));}}
      var why=' · '+(note?note+' · ':'')+'คำตอบคือ '+(choice?q.choices[q.answer]:AKP.prob(q,q.ev)),ansText=ok?'ตอบ '+ans+' ถูกต้อง':'ตอบ '+ans+' ยังไม่ถูก';
      logRes(sid,q,ans,ok,{kind:t.kind,tile:t.tile,steps:!!st,stepN:okN,stepK:okK,mc:choice||null});
      addStat(sid,'tries',1);if(ok)addStat(sid,'ok',1);learnStat(sid,q,ok);
      DB.push(R+'/feed',{type:'answer',eid:t.eid,sid:t.sid,ok:ok,ts:DB.now()});
      var ev=AKP.event(r),stars=ok?1+(ev==='double'?1:0)+(ev==='hard'?1:0):0,e=ed(t.eid),streak=(ok||partial)?0:(e.wrongStreak||0)+1,elim=AKP.rule(r,'elimWrong');
      var u={};u[AKP.epath(t.eid)+'/wrongStreak']=streak;u['turn/ans']={a:ans,ok:ok,partial:partial};if(choice)u['turn/picked']=a.pick;
      var sx={sol:!ok},starTxt=stars?' ได้ดาว +'+stars:'';
      return DB.update(R,u).then(function(){if(stars){fx(t.eid,'ตอบถูก +'+stars+' ดาว','good');return addField(t.eid,'stars',stars);}})
        .then(function(){return wait(choice?(ok?900:1800):300);})
        .then(function(){
          if(!ok&&elim>0&&streak>=elim)return eliminate(t.eid,'ตอบผิดติดต่อกัน '+streak+' ครั้ง').then(function(){return nextTurn(n);});
          var back=!ok&&!partial&&AKP.rule(r,'back')&&t.kind!=='toll';
          function wrong(txt){if(back)return jump(c,t.from,txt+' ถอยกลับไปช่องเดิม'+why,'bad',{keep:sx});return after(c,(partial?'ถูกบางส่วน ':'')+txt+why,partial?'info':'bad',sx);}
          if(t.kind==='buy'||t.kind==='upgrade'){
            if(!ok)return wrong(ansText+' จึง'+(t.kind==='buy'?'ซื้อ':'อัปเกรด')+'ไม่ได้');
            var cost=costOf(t);if((ed(t.eid).money||0)<cost)return after(c,ansText+starTxt+' แต่เงินไม่พอ'+(t.kind==='buy'?'ซื้อ':'อัปเกรด'),'info');
            return setT(n,{phase:'offer',msg:ansText+starTxt,tone:'good'});}
          if(t.kind==='toll'){var pr=(room().props||{})[t.tile],tile=AKP.tile(t.tile);if(!pr)return after(c,ansText+' · ที่ดินนี้ไม่มีเจ้าของแล้ว','info',sx);
            var full=AKP.toll(tile.price,pr.l||0),amt=ok?Math.round(full/2/5)*5:full;
            return pay(t.eid,amt,pr.o).then(function(res){fe({type:'coins',from:t.eid,to:pr.o,amt:amt});fx(pr.o,'+'+baht(amt)+' ค่าผ่านทาง','good');fx(t.eid,'จ่ายค่าผ่านทาง '+baht(amt),'bad');
              if(res.bankrupt)return nextTurn(n);return after(c,(ok?ansText+starTxt:ansText+why)+' · จ่ายค่าผ่านทางให้'+AKP.ename(room(),pr.o)+' '+baht(amt)+(ok?' (ลดครึ่ง)':'')+(res.note?' ('+res.note+')':''),ok?'good':'bad',sx);});}
          if(t.kind==='capture'||t.kind==='steal'){
            if(!ok)return wrong(ansText+' ยึดช่องนี้ไม่ได้');
            var got=false,snap=t.snap||null;
            return DB.tx(R+'/props/'+t.tile,function(cur){var o=(cur&&cur.o)||null;if(o!==snap){got=false;return;}got=true;return {o:t.eid,t:DB.now()};}).then(function(){
              if(!got)return after(c,ansText+starTxt+' แต่ช่องนี้เปลี่ยนเจ้าของไปก่อน','info');if(snap)addStat(sid,'steals',1);
              fx(t.eid,snap?'แย่งช่องได้':'ปักธงยึดช่อง','good');return after(c,ansText+starTxt+' '+(snap?'แย่งช่องนี้มาได้แล้ว':'ปักธงยึดช่องนี้แล้ว'),'good');});}
          if(!ok)return wrong(ansText);
          return after(c,ansText+starTxt,'good');
        });
    }).then(function(){unlock('q'+n);},function(e){unlock('q'+n);throw e;});
  }
  /* ---------- ซื้อที่ดิน ---------- */
  function offerYes(sid){var t=T(),n=t.n;if(!canAct(sid)||t.phase!=='offer')return Promise.resolve();var c={sid:sid,n:n,eid:t.eid};
    return claim(n,'offer','buying').then(function(ok){if(!ok)return;var cost=costOf(t),pr=(room().props||{})[t.tile];
      return pay(t.eid,cost,null).then(function(res){if(res.bankrupt)return nextTurn(n);var lvl=t.kind==='buy'?0:(pr?pr.l:0)+1;fe({type:'coins',from:t.eid,tile:t.tile,amt:cost});
        return DB.set(R+'/props/'+t.tile,{o:t.eid,l:lvl}).then(function(){fx(t.eid,(t.kind==='buy'?'ซื้อที่ดิน ':'สร้าง'+AKP.LEVEL_NAME[lvl]+' ')+'-'+baht(cost),'good');
          return after(c,(t.kind==='buy'?'ซื้อ':'อัปเกรด')+AKP.propName(room(),t.tile)+' เป็น'+AKP.LEVEL_NAME[lvl]+' แล้ว','good');});});});}
  function offerNo(sid){var t=T();if(!canAct(sid)||t.phase!=='offer')return Promise.resolve();return setT(t.n,{phase:'act',msg:'ไม่'+(t.kind==='buy'?'ซื้อ':'อัปเกรด'),tone:'info'});}
  /* ---------- ยอมแพ้ (ห้องที่นักเรียนสร้าง): ออกจากเกม ที่ดินคืนธนาคาร ถ้าเป็นตาของตัวเองให้ข้ามไปคนถัดไป
     ถ้าไม่เหลือผู้เล่นที่เป็นคน (เหลือแต่บอท) หรือเหลือผู้เล่นคนเดียว เกมจบทันที ---------- */
  function surrender(sid){var r=room();if(!r||r.status!=='playing'||AKP.isOver(r)||!r.owner)return Promise.resolve(false);var eid=AKP.moverOf(r,sid);if(!eid||AKP.isTeamId(eid)||ed(eid).out)return Promise.resolve(false);
    if(!lock('giveup'+eid))return Promise.resolve(false);
    return eliminate(eid,'ยอมแพ้').then(function(){return DB.get(R);}).then(function(x){if(!x)return;
      var alive=AKP.entities(x).filter(function(e){return !(e.d&&e.d.out);}),humans=alive.filter(function(e){return !e.bot;});
      if(alive.length<=1||!humans.length)return DB.update(R,{over:true,turn:null});
      if(x.turn&&x.turn.eid===eid)return nextTurn(x.turn.n);}).then(function(){return true;},function(){unlock('giveup'+eid);return false;});}
  /* ---------- จบตา ---------- */
  function nextTurn(n){return DB.get(R).then(function(r){if(!r||!r.turn||r.turn.n!==n)return;return DB.update(R,AKP.turnNext(r));});}
  function endTurn(sid){var t=T();if(!canAct(sid)||t.phase!=='act')return Promise.resolve();if(!lock('end'+t.n))return Promise.resolve();var n=t.n;return nextTurn(n).then(function(){unlock('end'+n);},function(){unlock('end'+n);});}
  /* ---------- ระหว่างตาของเรา: ขายที่ กู้เงิน ขอซื้อที่ ไอเทม ---------- */
  function sell(sid,i){var t=T();if(!canAct(sid)||t.phase!=='act')return Promise.resolve();var p=(room().props||{})[i];if(!p||p.o!==t.eid)return Promise.resolve();return sellProp(t.eid,i,false);}
  function borrow(sid,amt){var t=T();if(!canAct(sid)||t.phase!=='act'||ed(t.eid).loanUsed)return Promise.resolve();return borrowE(t.eid,amt,false);}
  function proposeTrade(sid,tile,price){var t=T();if(!canAct(sid)||t.phase!=='act')return Promise.resolve();var p=(room().props||{})[tile];if(!p||p.o===t.eid)return Promise.resolve();
    DB.push(R+'/trades',{from:t.eid,to:p.o,tile:tile,price:price,status:'wait',ts:DB.now()});return Promise.resolve();}
  function respondTrade(id,yes){var tr=(room().trades||{})[id];if(!tr||tr.status!=='wait')return Promise.resolve();
    if(!yes)return DB.update(R+'/trades/'+id,{status:'no'});var ok=false;
    return DB.tx(R+'/trades/'+id+'/status',function(s){if(s!=='wait'){ok=false;return;}ok=true;return 'doing';}).then(function(){if(!ok)return;
      return DB.get(R+'/props/'+tr.tile).then(function(pp){if(!pp||pp.o!==tr.to)return 'fail';var paid=false;
        return DB.tx(ep(tr.from)+'/money',function(v){if((v||0)<tr.price){paid=false;return;}paid=true;return v-tr.price;}).then(function(){if(!paid)return 'fail';
          return addMoney(tr.to,tr.price).then(function(){return DB.update(R+'/props/'+tr.tile,{o:tr.from});}).then(function(){fx(tr.from,AKP.ename(room(),tr.from)+' ซื้อ'+AKP.propName(room(),tr.tile)+' จาก'+AKP.ename(room(),tr.to)+' '+baht(tr.price),'good',true);return 'ok';});});})
      .then(function(st){return DB.update(R+'/trades/'+id,{status:st});});});}
  function buyItem(sid,k,cat){var t=T(),d=AKP.ITEMS[k];if(!d||!canAct(sid)||t.phase!=='roll'||!AKP.rule(room(),'items'))return Promise.resolve(false);var eid=t.eid,ok=false;
    if(!lock('item'))return Promise.resolve(false);
    return DB.tx(ep(eid)+'/stars',function(v){if((v||0)<d.cost){ok=false;return;}ok=true;return v-d.cost;}).then(function(){
      if(!ok)return false;var it=ed(eid).items||{},u={};if(k==='shield')u.shield=(it.shield||0)+1;if(k==='dice3')u.dice3=true;if(k==='pick')u.pickCat=cat;
      fx(eid,'ซื้อ'+d.name,'info');return DB.update(ep(eid)+'/items',u).then(function(){return true;});}).then(function(v){unlock('item');return v;},function(){unlock('item');return false;});}

  /* ---------- หน้าที่ของเครื่องที่ดูแลเกม ---------- */
  function newEvent(){var r=room(),ks=AKP.eventsFor(r),cur=r.event&&r.event.k,pool=ks.filter(function(k){return k!==cur;}),k=pool[Math.floor(Math.random()*pool.length)];
    if(!k)return Promise.resolve();lastEvTry=DB.now();return DB.update(R,{event:{k:k,at:DB.now(),until:DB.now()+90000}});}
  function skipTurn(why){var r=room(),t=r.turn||{},n=t.n,nm=t.eid?AKP.ename(r,t.eid):'';return nextTurn(n).then(function(){if(why&&t.eid)fx(t.eid,why+(nm?' ข้ามตาของ'+nm:''),'bad',true);});}
  function duty(o){
    o=o||{};var r=room();if(!r||r.status!=='playing')return;
    var now=DB.now(),t=r.turn||{};
    if(AKP.isOver(r)){if((o.host||r.owner)&&r.status!=='ended'&&endSent!==r.startedAt){endSent=r.startedAt;DB.update(R,{status:'ended',endedAt:now});}return;}
    if(r.pause&&r.pause.at)return;
    var ts=AKP.rule(r,'turnSec');
    if(r.endsAt&&now>=r.endsAt&&(!t.eid||t.phase==='roll'||now>r.endsAt+((ts||90)+10)*1000)){DB.update(R,{over:true,turn:null});return;}
    if(!t.eid){if(now-(r.startedAt||0)>3000)DB.get(R).then(function(x){if(x&&x.status==='playing'&&!x.turn&&!x.over)DB.update(R,AKP.turnNext(x));});return;}
    if(t.phase==='moving'&&now>(t.rollAt||0)+15000&&!pend[t.n]){arrive(t.sid,t.n,t.rollAt);return;}
    if((t.phase==='draw'||t.phase==='luck')&&now>(t.pt||t.at||0)+AKP.OPEN_AUTO){open(t.sid,true);return;}
    if(AKP.MID_PHASES.indexOf(t.phase)>=0&&now>(t.pt||t.at||0)+25000){setT(t.n,{phase:'act',msg:'ระบบดำเนินการต่อให้',tone:'info'});return;}
    if(ts&&t.at&&t.phase!=='moving'&&skipped!==t.n&&now>t.at+ts*1000){skipped=t.n;skipTurn('หมดเวลา');return;}
    if(AKP.rule(r,'events')){var em=AKP.rule(r,'eventMin')*60000,base=(r.event&&r.event.at)||r.startedAt||now;if(em>0&&now-base>em&&now-lastEvTry>5000)newEvent();}
    botTick(r);
  }
  /* ---------- บอท (เล่นบนเครื่องที่ดูแลเกม) ---------- */
  function isBotE(r,eid){var p=!AKP.isTeamId(eid)&&r.players&&r.players[eid];return !!(p&&p.bot);}
  function botTick(r){
    AKP.list(r.trades||{}).forEach(function(tr){if(tr.status!=='wait'||!isBotE(r,tr.to))return;var pp=(r.props||{})[tr.tile],val=pp?AKP.propValue(AKP.tile(tr.tile).price,pp.l||0):0;respondTrade(tr.id,tr.price>=val*1.3);});
    var t=r.turn||{},p=t.sid&&r.players&&r.players[t.sid];if(!p||!p.bot)return;
    var key=t.n+':'+t.phase;if(key!==botKey){botKey=key;botAt=DB.now();return;}
    var dl={roll:1200,q:2800,offer:1300,act:1700,draw:1500,luck:1500}[t.phase];if(!dl||DB.now()-botAt<dl)return;botAt=DB.now()+6000;
    var acc=(AKP.BOT_LV[p.bot]||AKP.BOT_LV['2'])[1],sid=t.sid;
    if(t.phase==='roll')roll(sid);
    else if(t.phase==='q'&&t.q){var q=t.q,ok=Math.random()<acc;
      if(q.choices){var w=[0,1,2,3].filter(function(i){return i!==q.answer&&i<q.choices.length;});submit(sid,{pick:ok?q.answer:w[Math.floor(Math.random()*w.length)]});}
      else{var N=AKP.arr(q.outcomes).length,K=AKP.fav(q.ev).length,kk=ok?K:(K+1<=N?K+1:Math.max(0,K-1));submit(sid,{num:kk,den:N,sN:N,kN:kk});}}
    else if(t.phase==='offer'){var e=ed(t.eid);((e.money||0)-costOf(t)>=150?offerYes:offerNo)(sid);}
    else if(t.phase==='draw'||t.phase==='luck')open(sid);
    else if(t.phase==='act')endTurn(sid);
  }
  return {roll:roll,payBail:payBail,canBail:canBail,bailText:bailText,resume:resume,submit:submit,open:open,surrender:surrender,offerYes:offerYes,offerNo:offerNo,endTurn:endTurn,sell:sell,borrow:borrow,proposeTrade:proposeTrade,respondTrade:respondTrade,buyItem:buyItem,
    duty:duty,newEvent:newEvent,skipTurn:skipTurn,costOf:costOf,canAct:canAct};
};
})(window);
