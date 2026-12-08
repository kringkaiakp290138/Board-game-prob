/* เกาะเสี่ยงโชค: ฉาก 3 มิติของจอฉาย (ธีม กระดาน ตัวหมาก ลูกเต๋า สิ่งก่อสร้าง เอฟเฟกต์) */
(function(g){
'use strict';
var THREE=g.THREE;
function C(h){return new THREE.Color(h).convertSRGBToLinear();}
function now(){return performance.now();}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function loadScript(src){return new Promise(function(res,rej){if(document.querySelector('script[data-src="'+src+'"]'))return res();var s=document.createElement('script');s.src=src;s.setAttribute('data-src',src);s.onload=res;s.onerror=function(){rej(new Error('โหลด '+src+' ไม่สำเร็จ'));};document.head.appendChild(s);});}

/* ---------------- ธีม ---------------- */
var THEMES={
  island:{name:'เกาะสมบัติ',assets:['core','island'],sky:['#3BB6F2','#A5E4FA','#E9FAFF'],fog:'#BFEAFB',hemi:['#DFF4FF','#7FA06A',.85],sun:['#FFF1D0',1.05],
    ground:'sea',plate:['#F5E2A0','#EFD78C','#7ED35B','#6CC24C'],tileEdgeDark:false,title:['#FFFFFF','#12284A','#FFD23F']},
  city:{name:'เมืองและถนน',assets:['core','city'],sky:['#5DA9E9','#BFE3FF','#F2F8FF'],fog:'#D6E9F8',hemi:['#EAF4FF','#7A8899',.9],sun:['#FFF6E5',1.0],
    ground:'city',plate:['#9AA5B1','#C7CED6','#8BC34A','#7CB342'],title:['#FFFFFF','#263238','#FFC107']},
  candy:{name:'ดินแดนขนมหวาน',assets:['core','food'],sky:['#FF9AC8','#FFD1E6','#FFF2F8'],fog:'#FFD8EA',hemi:['#FFF0F7','#C98BB0',.95],sun:['#FFF5F0',.95],
    ground:'candy',plate:['#8B5A3C','#A86E4B','#FFF3C4','#FFE7A0'],title:['#FFFFFF','#8B2E5A','#FF6FB0']},
  market:{name:'ซูเปอร์มาร์เก็ต',assets:['core','food'],sky:['#F4EBDD','#FBF6EE','#FFFFFF'],fog:'#F6EFE4',hemi:['#FFFFFF','#B9A88F',1.0],sun:['#FFFFFF',.8],
    ground:'market',plate:['#D9CBB4','#E8DDCB','#CFE8D6','#BFDFC8'],title:['#FFFFFF','#1E5A3A','#F4A300']},
  space:{name:'อวกาศ',assets:['core'],sky:['#05030F','#120A33','#24124F'],fog:'#0B0620',hemi:['#8FA8FF','#2A1650',.55],sun:['#DDE6FF',1.1],
    ground:'space',plate:['#3A3F5C','#4B5275','#2B2F4A','#343A5E'],dark:true,title:['#FFFFFF','#2A1A66','#7CE7FF']},
  robot:{name:'โลกหุ่นยนต์และเทคโนโลยี',assets:['core'],sky:['#030B1A','#0A1E3A','#12305A'],fog:'#061428',hemi:['#9FE8FF','#14213D',.6],sun:['#E0F7FF',.95],
    ground:'robot',plate:['#1B2A44','#22365A','#0F1D33','#16284A'],dark:true,title:['#FFFFFF','#003B5C','#39F3FF']},
  park:{name:'สวนสนุก',assets:['core','food'],sky:['#4FC3F7','#B3E5FC','#FFF8E1'],fog:'#D7F0FF',hemi:['#FFF8E1','#8DBF6A',.95],sun:['#FFF4D6',1.0],
    ground:'park',plate:['#F2D7A6','#E8C48A','#9CDB6F','#8BCF5E'],title:['#FFFFFF','#6A1B9A','#FFD23F']},
  garden:{name:'สวนดอกไม้',assets:['core'],sky:['#8FD3FF','#D6F1FF','#FFF5FA'],fog:'#E3F4FF',hemi:['#F4FFF0','#6E9F55',.95],sun:['#FFF8E6',1.0],
    ground:'garden',plate:['#A1887F','#8D6E63','#8EDB6A','#7ACB57'],title:['#FFFFFF','#2E7D32','#FF80AB']}
};

function create(o){
  var S={},canvas=o.canvas,stage=o.stage,TH=THEMES[o.theme]||THEMES.island,board=o.board||{type:'loop',perSide:11};
  var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,400);
  var W=800,H=600,DIST=30,lite=false,anims=[],MODELS={},CLIPS={},TEX={},ready=false;
  var P=board.type==='loop'?board.perSide:(board.type==='grid'?board.n+2:9),SC=P/11,HALF=(P-1)/2,INNER=Math.max(1.6,HALF-1);
  var N=board.type==='loop'?4*(P-1):0,TOP=.46;
  S.theme=TH;S.N=N;

  /* ---------- ฟ้าและพื้น ---------- */
  (function(){
    var c=document.createElement('canvas');c.width=16;c.height=256;var x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);
    gr.addColorStop(0,TH.sky[0]);gr.addColorStop(.55,TH.sky[1]);gr.addColorStop(1,TH.sky[2]);x.fillStyle=gr;x.fillRect(0,0,16,256);
    var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;scene.background=t;scene.fog=new THREE.Fog(C(TH.fog),50*SC+10,130*SC+20);
    scene.add(new THREE.HemisphereLight(C(TH.hemi[0]),C(TH.hemi[1]),TH.hemi[2]));
  })();
  var sun=new THREE.DirectionalLight(C(TH.sun[0]),TH.sun[1]);sun.position.set(-9*SC,18*SC,7*SC);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  var sh=11*SC+2;sun.shadow.camera.left=-sh;sun.shadow.camera.right=sh;sun.shadow.camera.top=sh;sun.shadow.camera.bottom=-sh;sun.shadow.camera.near=1;sun.shadow.camera.far=60*SC+10;sun.shadow.bias=-.0006;scene.add(sun);

  function mat(col,o){o=o||{};return new THREE.MeshStandardMaterial({color:C(col),roughness:o.r==null?.75:o.r,metalness:o.m||0,flatShading:o.flat!==false,emissive:o.e?C(o.e):new THREE.Color(0,0,0),emissiveIntensity:o.ei||1,transparent:!!o.op,opacity:o.op||1});}
  function box(w,h,d,col,x,y,z,o){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(col,o));m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!(o&&o.noCast);(o&&o.parent||scene).add(m);return m;}
  function cyl(rt,rb,h,col,x,y,z,o){var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,o&&o.seg||16),mat(col,o));m.position.set(x,y,z);m.castShadow=!(o&&o.noCast);m.receiveShadow=true;(o&&o.parent||scene).add(m);return m;}
  function sph(r,col,x,y,z,o){var m=new THREE.Mesh(new THREE.SphereGeometry(r,o&&o.seg||16,o&&o.seg||12),mat(col,o));m.position.set(x,y,z);m.castShadow=!(o&&o.noCast);(o&&o.parent||scene).add(m);return m;}
  function canvasTex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
  S.helpers={box:box,cyl:cyl,sph:sph,mat:mat,C:C};

  var OUT=HALF+2.1;   // ขอบนอกของฐาน
  var seaGeo=null,seaBase=null,seaFrame=0;
  function buildGround(){
    var kind=TH.ground;
    if(kind==='sea'){
      seaGeo=new THREE.PlaneGeometry(160,160,56,56);seaGeo.rotateX(-Math.PI/2);seaBase=seaGeo.attributes.position.array.slice();
      var sea=new THREE.Mesh(seaGeo,new THREE.MeshPhongMaterial({color:C('#1FA3E6'),specular:C('#9FDFFF'),shininess:70,flatShading:true,transparent:true,opacity:.93}));sea.position.y=-.38;sea.receiveShadow=true;scene.add(sea);
      anims.push(function(t){seaFrame++;if(lite&&seaFrame%3)return;var p=seaGeo.attributes.position.array;for(var i=0;i<p.length;i+=3){var x=seaBase[i],z=seaBase[i+2];p[i+1]=Math.sin(x*.45+t*1.1)*.13+Math.cos(z*.38+t*.85)*.13+Math.sin((x+z)*.2+t*.6)*.1;}seaGeo.attributes.position.needsUpdate=true;seaGeo.computeVertexNormals();});
      return;
    }
    var tex=null,col='#888';
    if(kind==='city'){col='#5B6670';tex=canvasTex(512,512,function(x,w,h){x.fillStyle='#5B6670';x.fillRect(0,0,w,h);x.strokeStyle='#F5F5F5';x.lineWidth=6;x.setLineDash([28,22]);
      for(var i=0;i<4;i++){x.beginPath();x.moveTo(0,64+i*128);x.lineTo(w,64+i*128);x.stroke();x.beginPath();x.moveTo(64+i*128,0);x.lineTo(64+i*128,h);x.stroke();}
      x.setLineDash([]);x.fillStyle='#7C8A96';for(var a=0;a<4;a++)for(var b=0;b<4;b++)x.fillRect(a*128+82,b*128+82,92,92);});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(10,10);}
    else if(kind==='candy'){col='#FFC1DD';tex=canvasTex(256,256,function(x,w,h){x.fillStyle='#FFC1DD';x.fillRect(0,0,w,h);var cs=['#FF4F9A','#5FD3FF','#FFE45C','#8BE36B','#B27CFF','#FFFFFF'];
      for(var i=0;i<90;i++){x.save();x.translate(Math.random()*w,Math.random()*h);x.rotate(Math.random()*3);x.fillStyle=cs[i%cs.length];x.fillRect(-7,-2,14,4);x.restore();}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(18,18);}
    else if(kind==='market'){col='#EDE6DA';tex=canvasTex(128,128,function(x,w,h){x.fillStyle='#F2ECE2';x.fillRect(0,0,w,h);x.fillStyle='#D8CDBB';x.fillRect(0,0,64,64);x.fillRect(64,64,64,64);});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(40,40);}
    else if(kind==='space'){col='#0B0820';}
    else if(kind==='park'){col='#F5E6C8';tex=canvasTex(256,256,function(x,w,h){var cs=['#FFE0B2','#F8BBD0','#B3E5FC','#FFF9C4','#C8E6C9','#E1BEE7'];for(var a=0;a<8;a++)for(var b=0;b<8;b++){x.fillStyle=cs[(a*3+b*5)%cs.length];x.fillRect(a*32,b*32,32,32);}
      x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;for(var i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke();}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(26,26);}
    else if(kind==='garden'){col='#7CB342';tex=canvasTex(256,256,function(x,w,h){x.fillStyle='#7CB342';x.fillRect(0,0,w,h);for(var i=0;i<500;i++){x.fillStyle=['#8BC34A','#689F38','#9CCC65'][i%3];x.fillRect(Math.random()*w,Math.random()*h,3,7);}
      var cs=['#FF4081','#FFD600','#FFFFFF','#AB47BC','#FF9800'];for(var k=0;k<40;k++){x.fillStyle=cs[k%cs.length];x.beginPath();x.arc(Math.random()*w,Math.random()*h,3.5,0,6.3);x.fill();}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(22,22);}
    else if(kind==='robot'){col='#061428';tex=canvasTex(256,256,function(x,w,h){x.fillStyle='#061428';x.fillRect(0,0,w,h);x.strokeStyle='#1FB6FF';x.globalAlpha=.55;x.lineWidth=3;for(var i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke();}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(30,30);}
    if(kind!=='space'){
      var gg=new THREE.PlaneGeometry(220,220);gg.rotateX(-Math.PI/2);var gm=new THREE.MeshStandardMaterial({color:tex?0xffffff:C(col),map:tex,roughness:.95,emissive:kind==='robot'?C('#0A3A66'):new THREE.Color(0,0,0),emissiveIntensity:kind==='robot'?.35:1,emissiveMap:kind==='robot'?tex:null});
      if(tex)tex.anisotropy=renderer.capabilities.getMaxAnisotropy();var gnd=new THREE.Mesh(gg,gm);gnd.position.y=-1.05;gnd.receiveShadow=true;scene.add(gnd);
    }
    if(kind==='space'){
      var n=lite?600:1500,pos=new Float32Array(n*3);for(var i=0;i<n;i++){var r=60+Math.random()*90,a=Math.random()*6.283,b=Math.acos(Math.random()*2-1);pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=Math.abs(r*Math.cos(b))*.9-8;pos[i*3+2]=r*Math.sin(b)*Math.sin(a);}
      var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));var stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.5,sizeAttenuation:true,transparent:true,opacity:.9,fog:false}));scene.add(stars);
      anims.push(function(t){stars.rotation.y=t*.01;stars.material.opacity=.75+.2*Math.sin(t*2.3);});
    }
  }

  /* ---------- ฐานกระดานและป้ายชื่อ ---------- */
  /* ป้ายบนช่อง: ขึ้นบรรทัดใหม่ที่เครื่องหมาย | และย่อตัวอักษรให้พอดีช่อง */
  /* รูปสัญลักษณ์ของช่องพิเศษ วาดบนป้ายช่อง */
  function drawIcon(x,k,cx,cy){x.save();x.translate(cx,cy);x.lineJoin='round';x.lineCap='round';
    function circ(r,f,s,w){x.beginPath();x.arc(0,0,r,0,6.3);if(f){x.fillStyle=f;x.fill();}if(s){x.lineWidth=w||6;x.strokeStyle=s;x.stroke();}}
    function txt(s,size,col){x.fillStyle=col;x.font='700 '+size+'px Mitr, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,size*.06);}
    if(k==='chance'){circ(44,'#8E24AA','#FFFFFF',7);txt('?',66,'#FFFFFF');}
    else if(k==='tax'){circ(44,'#FFC107','#B26A00',7);txt('฿',58,'#7A4A00');}
    else if(k==='chest'){x.fillStyle='#8D5524';x.fillRect(-46,-10,92,46);x.beginPath();x.moveTo(-46,-10);x.quadraticCurveTo(0,-56,46,-10);x.closePath();x.fill();x.lineWidth=6;x.strokeStyle='#4E2A0C';x.strokeRect(-46,-10,92,46);x.stroke();
      x.fillStyle='#FFC107';x.fillRect(-46,-14,92,9);x.fillRect(-9,-8,18,22);}
    else if(k==='port'){x.strokeStyle='#00838F';x.lineWidth=12;[-18,14].forEach(function(dx){x.beginPath();x.moveTo(dx-16,-30);x.lineTo(dx+14,0);x.lineTo(dx-16,30);x.stroke();});}
    else if(k==='reroll'){x.fillStyle='#FFFFFF';x.strokeStyle='#12284A';x.lineWidth=7;x.beginPath();if(x.roundRect)x.roundRect(-40,-40,80,80,16);else x.rect(-40,-40,80,80);x.fill();x.stroke();x.fillStyle='#12284A';[[-20,-20],[20,-20],[0,0],[-20,20],[20,20]].forEach(function(d){x.beginPath();x.arc(d[0],d[1],8,0,6.3);x.fill();});}
    else if(k==='bonus'){x.fillStyle='#FFC107';x.strokeStyle='#B26A00';x.lineWidth=6;x.beginPath();for(var i=0;i<10;i++){var r=i%2?20:46,a=-Math.PI/2+i*Math.PI/5;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();x.stroke();}
    else if(k==='jail'||k==='gojail'){x.fillStyle=k==='gojail'?'#E53935':'#546E7A';x.beginPath();if(x.roundRect)x.roundRect(-42,-40,84,80,10);else x.rect(-42,-40,84,80);x.fill();x.strokeStyle='#ECEFF1';x.lineWidth=7;[-24,-8,8,24].forEach(function(dx){x.beginPath();x.moveTo(dx,-34);x.lineTo(dx,34);x.stroke();});}
    else if(k==='start'){x.fillStyle='#E53935';x.beginPath();x.moveTo(-44,-14);x.lineTo(6,-14);x.lineTo(6,-38);x.lineTo(46,0);x.lineTo(6,38);x.lineTo(6,14);x.lineTo(-44,14);x.closePath();x.fill();}
    x.restore();}
  /* ป้ายบนช่อง: ขึ้นบรรทัดใหม่ที่เครื่องหมาย | และย่อตัวอักษรให้พอดีช่อง ช่องพิเศษมีรูปสัญลักษณ์ด้านบน */
  function labelTex(txt,sub,dark,icon){return canvasTex(256,256,function(x){x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    var lines=String(txt).split('|'),n=lines.length,fs=icon?(n>1?44:52):(n>1?62:(txt.length>4?66:(txt.length>2?96:120)));
    if(icon){drawIcon(x,icon,128,n>1?78:86);}
    x.font='700 '+fs+'px Mitr, sans-serif';var w=Math.max.apply(null,lines.map(function(l){return x.measureText(l).width;}));if(w>238){fs=Math.max(26,Math.floor(fs*238/w));x.font='700 '+fs+'px Mitr, sans-serif';}
    var lh=fs*1.1,top=icon?(n>1?162:180):((sub?100:128)-(n-1)*lh/2);x.lineWidth=Math.max(8,fs*.24);x.strokeStyle=dark?'rgba(0,0,0,.55)':'rgba(255,255,255,.95)';x.fillStyle=dark?'#FFFFFF':'#12284A';
    lines.forEach(function(l,k){x.strokeText(l,128,top+k*lh);x.fillText(l,128,top+k*lh);});
    if(sub){x.font='600 54px Mitr, sans-serif';x.lineWidth=14;x.strokeText(sub,128,204);x.fillText(sub,128,204);}});}
  /* ป้ายช่องแบบเกมเศรษฐี (สี่เหลี่ยมผืนผ้าตามรูปช่อง): ชื่ออยู่ด้านบน (ฝั่งในกระดาน) ราคาที่ดินแยกอยู่ล่างสุด (ขอบนอก) */
  function tileTex(txt,sub,dark,icon){return canvasTex(256,320,function(x,w,h){x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    var lines=String(txt).split('|'),n=lines.length,area=sub?[8,224]:(icon?[150,312]:[8,312]);
    if(icon){x.save();x.translate(0,0);drawIcon(x,icon,128,82);x.restore();}
    var fs=n>1?58:(String(txt).length>6?56:68);x.font='700 '+fs+'px Mitr, sans-serif';var mw=Math.max.apply(null,lines.map(function(l){return x.measureText(l).width;}));
    if(mw>236){fs=Math.max(28,Math.floor(fs*236/mw));x.font='700 '+fs+'px Mitr, sans-serif';}
    var lh=fs*1.12,mid=(area[0]+area[1])/2,top=mid-(n-1)*lh/2;x.lineWidth=Math.max(7,fs*.2);x.strokeStyle=dark?'rgba(0,0,0,.55)':'rgba(255,255,255,.95)';x.fillStyle=dark?'#FFFFFF':'#12284A';
    lines.forEach(function(l,k){x.strokeText(l,128,top+k*lh);x.fillText(l,128,top+k*lh);});
    if(sub){x.font='700 50px Mitr, sans-serif';var sw=x.measureText(sub).width+34;x.fillStyle=dark?'rgba(0,0,0,.45)':'rgba(255,255,255,.92)';x.beginPath();if(x.roundRect)x.roundRect(128-sw/2,244,sw,64,30);else x.rect(128-sw/2,244,sw,64);x.fill();
      x.lineWidth=4;x.strokeStyle=dark?'rgba(255,255,255,.5)':'rgba(18,40,74,.35)';x.stroke();x.fillStyle=dark?'#FFFFFF':'#12284A';x.fillText(sub,128,278);}});}
  var tiles=[],glow=[],plateMid=null,faceCam=[];
  /* ---------- เส้นทางเดินรอบกระดาน: แบบสี่เหลี่ยม หรือแบบคลื่นน้ำรอบเกาะ (board.shape='wave') ---------- */
  var WAVE=board.type==='loop'&&board.shape==='wave',TDEP=board.type==='loop'?(board.tileDepth||.9):.9,TH2=TDEP/2,LAY=null,CRV=null;
  function cellOf(i){var s=P-1;i=((i%N)+N)%N;if(i<=s)return [s-i,s];if(i<=2*s)return [0,2*s-i];if(i<=3*s)return [i-2*s,0];return [s,i-3*s];}
  function sqNormal(i){var s=P-1,k=((i%N)+N)%N,side=Math.floor(k/s),corner=k%s===0,v=[[0,1],[-1,0],[0,-1],[1,0]][side%4];
    if(corner){var w=[[0,1],[-1,0],[0,-1],[1,0]][(side+3)%4];v=[(v[0]+w[0])*.7071,(v[1]+w[1])*.7071];}return v;}
  /* เส้นโค้ง: สี่เหลี่ยมมุมมน แล้วเพิ่มคลื่นด้านละ 1 ลูก (มุมทั้ง 4 อยู่ที่ช่อง 0 10 20 30) */
  function buildCurve(){
    var M=1600,n=5,A=.34*SC,spacing=1.02*SC;
    function make(R){var b=[],k,q=[];for(k=0;k<M;k++){var th=Math.PI/4+k/M*2*Math.PI,c=Math.cos(th),s=Math.sin(th);b.push([R*(c<0?-1:1)*Math.pow(Math.abs(c),2/n),R*(s<0?-1:1)*Math.pow(Math.abs(s),2/n)]);}
      for(k=0;k<M;k++){var a=b[(k+M-1)%M],e=b[(k+1)%M],tx=e[0]-a[0],tz=e[1]-a[1],l=Math.hypot(tx,tz)||1,u=(k%(M/4))/(M/4),w=A*Math.sin(2*Math.PI*u);q.push([b[k][0]+tz/l*w,b[k][1]-tx/l*w]);}
      var cum=[0];for(k=1;k<=M;k++){var p0=q[k-1],p1=q[k%M];cum.push(cum[k-1]+Math.hypot(p1[0]-p0[0],p1[1]-p0[1]));}return {q:q,cum:cum,L:cum[M],M:M};}
    var R=HALF,c=make(R);for(var it=0;it<4;it++){R*=N*spacing/c.L;c=make(R);}
    c.at=function(s){var L=c.L;s=((s%L)+L)%L;var lo=0,hi=c.M;while(hi-lo>1){var mid=(lo+hi)>>1;if(c.cum[mid]<=s)lo=mid;else hi=mid;}
      var f=(s-c.cum[lo])/((c.cum[lo+1]-c.cum[lo])||1),p0=c.q[lo],p1=c.q[(lo+1)%c.M],a=c.q[(lo+c.M-2)%c.M],e=c.q[(lo+3)%c.M],tx=e[0]-a[0],tz=e[1]-a[1],l=Math.hypot(tx,tz)||1;
      return {x:p0[0]+(p1[0]-p0[0])*f,z:p0[1]+(p1[1]-p0[1])*f,nx:tz/l,nz:-tx/l};};
    c.R=R;return c;}
  function buildLayout(){
    if(board.type!=='loop')return;LAY=[];
    if(!WAVE){for(var i=0;i<N;i++){var cc=cellOf(i),v=sqNormal(i);LAY.push({x:cc[0]-HALF,z:cc[1]-HALF,nx:v[0],nz:v[1]});}return;}
    CRV=buildCurve();var step=CRV.L/N;for(var j=0;j<N;j++){var p=CRV.at(j*step);p.s=j*step;LAY.push(p);}
  }
  function tileXZ(i){if(LAY){var p=LAY[((i%N)+N)%N];return [p.x,p.z];}var c=cellOf(i);return [c[0]-HALF,c[1]-HALF];}
  function tileN(i){var p=LAY[((i%N)+N)%N];return [p.nx,p.nz];}
  S.tileXZ=tileXZ;
  buildLayout();
  /* รูปทรงตามแนวเส้นทาง: ระยะ off0 ถึง off1 จากเส้นกลาง (บวกคือออกด้านนอก) ช่วงความยาว s0 ถึง s1 */
  function stripShape(s0,s1,off0,off1,steps){var pts=[],k,p;steps=steps||4;for(k=0;k<=steps;k++){p=CRV.at(s0+(s1-s0)*k/steps);pts.push(new THREE.Vector2(p.x+p.nx*off1,-(p.z+p.nz*off1)));}
    for(k=steps;k>=0;k--){p=CRV.at(s0+(s1-s0)*k/steps);pts.push(new THREE.Vector2(p.x+p.nx*off0,-(p.z+p.nz*off0)));}return new THREE.Shape(pts);}
  function loopShape(off,cnt){var pts=[];cnt=cnt||240;for(var k=0;k<cnt;k++){var p=CRV.at(CRV.L*k/cnt);pts.push(new THREE.Vector2(p.x+p.nx*off,-(p.z+p.nz*off)));}return new THREE.Shape(pts);}
  function extrude(shape,h,y,col,o){var g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:2});g.rotateX(-Math.PI/2);var m=new THREE.Mesh(g,mat(col,o));m.position.y=y;m.receiveShadow=true;m.castShadow=!(o&&o.noCast);scene.add(m);return m;}
  /* แนวขอบโค้งสำหรับธีมมืด */
  function loopTube(off,y,mt){var pts=[];for(var k=0;k<200;k++){var p=CRV.at(CRV.L*k/200);pts.push(new THREE.Vector3(p.x+p.nx*off,y,p.z+p.nz*off));}var tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),400,.045,6,true),mt);scene.add(tb);return tb;}
  function buildBase(){
    var pl=TH.plate,ext=board.type==='grid'?board.n:P;
    if(WAVE){
      extrude(loopShape(TH2+2.05),.5,-1.05,pl[0],{noCast:true});
      plateMid=extrude(loopShape(TH2+.38),1.1,-.95,pl[1]);
      if(TH.dark){var rmw=new THREE.MeshBasicMaterial({color:C(TH.title[2])});loopTube(TH2+.4,.17,rmw);anims.push(function(t){rmw.color.copy(C(TH.title[2])).multiplyScalar(.75+.25*Math.sin(t*2));});}
      extrude(loopShape(-TH2-.06),.45,.145,pl[2]);extrude(loopShape(-TH2-1.15),.08,.58,pl[3],{noCast:true});return;}
    box(ext+4.2,.5,ext+4.2,pl[0],0,-.8,0,{noCast:true});
    plateMid=box(ext+1.3,1.1,ext+1.3,pl[1],0,-.4,0);
    if(TH.dark){var rm=new THREE.MeshBasicMaterial({color:C(TH.title[2])}),L=ext+1.42,hh=L/2;[[0,hh,L,.08],[0,-hh,L,.08],[hh,0,.08,L],[-hh,0,.08,L]].forEach(function(d){var r=new THREE.Mesh(new THREE.BoxGeometry(d[2],.08,d[3]),rm);r.position.set(d[0],.15,d[1]);scene.add(r);});
      anims.push(function(t){rm.color.copy(C(TH.title[2])).multiplyScalar(.75+.25*Math.sin(t*2));});}
    if(board.type==='loop'){box(P-2.2,.45,P-2.2,pl[2],0,.37,0);box(P-4.4,.08,P-4.4,pl[3],0,.62,0,{noCast:true});}
  }
  function buildLoop(){
    var tg=new THREE.BoxGeometry(.9,.3,.9),eg=new THREE.BoxGeometry(.98,.14,.98),ls=WAVE?Math.min(1.12,TDEP*.8):.8,lg=new THREE.PlaneGeometry(ls,ls);lg.rotateX(-Math.PI/2);tiles=[];glow=[];
    var half=WAVE?CRV.L/N/2:0,rg=null;if(WAVE){var lw=CRV.L/N-.12,ld=TDEP-.36;rg=new THREE.PlaneGeometry(lw,ld);rg.rotateX(-Math.PI/2);}
    for(var i=0;i<N;i++){var d=board.tiles[i]||{},xz=tileXZ(i),e,m;
      if(WAVE){var s=LAY[i].s;e=extrude(stripShape(s-half+.01,s+half-.01,-TH2-.04,TH2+.04),.14,.13,d.edge||'#888',{r:.8});
        m=extrude(stripShape(s-half+.05,s+half-.05,-TH2,TH2),.3,.16,d.top||'#ccc',{r:.55,e:'#000000'});m.userData.y0=.16;}
      else{e=new THREE.Mesh(eg,mat(d.edge||'#888',{r:.8}));e.position.set(xz[0],.2,xz[1]);e.receiveShadow=true;scene.add(e);
        m=new THREE.Mesh(tg,mat(d.top||'#ccc',{r:.55,e:'#000000'}));m.position.set(xz[0],.31,xz[1]);m.receiveShadow=true;m.castShadow=true;scene.add(m);m.userData.y0=.31;}
      tiles.push(m);glow.push(0);
      if(d.label&&WAVE){var gl=new THREE.Group(),off=.11;gl.position.set(xz[0]+LAY[i].nx*off,TOP+.006,xz[1]+LAY[i].nz*off);gl.rotation.y=Math.atan2(LAY[i].nx,LAY[i].nz);
        gl.add(new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:tileTex(d.label,d.sub,d.darkText,d.kind&&d.kind!=='prop'?d.kind:null),transparent:true,depthWrite:false})));m.userData.label=gl;scene.add(gl);}
      else if(d.label){var gl2=new THREE.Group();gl2.position.set(xz[0],TOP+.006,xz[1]);gl2.rotation.y=Math.PI/4;gl2.add(new THREE.Mesh(lg,new THREE.MeshBasicMaterial({map:labelTex(d.label,d.sub,d.darkText,d.kind&&d.kind!=='prop'?d.kind:null),transparent:true,depthWrite:false})));m.userData.label=gl2;scene.add(gl2);}}
    if(board.title){var tt=canvasTex(1024,384,function(x){x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
        x.font='700 '+(board.title.length>12?120:170)+'px Mitr, sans-serif';x.lineWidth=26;x.strokeStyle=TH.title[1];x.strokeText(board.title,512,150);x.fillStyle=TH.title[0];x.fillText(board.title,512,150);
        if(board.subtitle){x.font='600 64px Mitr, sans-serif';x.lineWidth=14;x.strokeText(board.subtitle,512,310);x.fillStyle=TH.title[2];x.fillText(board.subtitle,512,310);}});
      tt.anisotropy=renderer.capabilities.getMaxAnisotropy();var w=5.6*INNER/4,pg=new THREE.PlaneGeometry(w,w*.375);pg.rotateX(-Math.PI/2);
      var grp=new THREE.Group();grp.add(new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false})));grp.rotation.y=Math.PI/4;grp.position.set(-.75*SC,.67,-.75*SC);scene.add(grp);faceCam.push(grp);}
    /* ป้ายชื่อโซน 4 ด้านของกระดาน */
    if(board.zones)board.zones.forEach(function(zn,k){var zt=canvasTex(1024,200,function(x){x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
        var fs=112;x.font='700 '+fs+'px Mitr, sans-serif';var tw=x.measureText(zn).width;if(tw>880){fs=Math.floor(fs*880/tw);x.font='700 '+fs+'px Mitr, sans-serif';tw=x.measureText(zn).width;}
        var pw=tw+90,px=512-pw/2;x.fillStyle=TH.title[1];x.globalAlpha=.82;x.beginPath();if(x.roundRect)x.roundRect(px,26,pw,148,60);else x.rect(px,26,pw,148);x.fill();x.globalAlpha=1;
        x.lineWidth=8;x.strokeStyle=TH.title[2];x.stroke();x.fillStyle='#FFFFFF';x.fillText(zn,512,104);});
      zt.anisotropy=renderer.capabilities.getMaxAnisotropy();var xz=tileXZ(5+k*10),w=4.2*SC,zg=new THREE.PlaneGeometry(w,w*.195);zg.rotateX(-Math.PI/2);
      var zm=new THREE.Mesh(zg,new THREE.MeshBasicMaterial({map:zt,transparent:true,depthWrite:false,depthTest:false}));zm.rotation.y=Math.PI/4;zm.position.set(xz[0]*.64,.7,xz[1]*.64);zm.renderOrder=2;scene.add(zm);faceCam.push(zm);});
  }
  var cells=[];
  function gridXZ(i){var n=board.n,c=i%n,r=Math.floor(i/n);return [(c-(n-1)/2)*1.02,(r-(n-1)/2)*1.02];}
  S.gridXZ=gridXZ;
  function buildGrid(){
    var n=board.n,tg=new THREE.BoxGeometry(.94,.3,.94),lg=new THREE.PlaneGeometry(.82,.82);lg.rotateX(-Math.PI/2);cells=[];
    for(var i=0;i<n*n;i++){var d=board.cells[i]||{},xz=gridXZ(i),m=new THREE.Mesh(tg,mat(d.top||'#ddd',{r:.55}));m.position.set(xz[0],.31,xz[1]);m.receiveShadow=true;m.castShadow=true;scene.add(m);
      var lab=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({map:labelTex(d.label||'',d.sub,d.darkText),transparent:true,depthWrite:false}));lab.position.set(xz[0],TOP+.006,xz[1]);lab.rotation.y=0;scene.add(lab);
      cells.push({tile:m,label:lab,owner:null,block:null,rise:0,t0:0,base:d.top||'#ddd'});glow.push(0);}
  }

  /* ---------- โมเดล ---------- */
  function b64buf(s){var bin=atob(s),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
  function loadTex(kit,A){return new Promise(function(res,rej){var img=new Image();img.onload=function(){var t=new THREE.Texture(img);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;TEX[kit]=t;res();};img.onerror=rej;img.src=A.tex[kit];});}
  var loader=new THREE.GLTFLoader();
  function loadModel(name,A){return new Promise(function(res,rej){var kit=A.models[name].kit;loader.parse(b64buf(A.models[name].b64),'',function(gl){gl.scene.traverse(function(o){if(o.isMesh){o.material.map=TEX[kit];o.material.roughness=.8;o.material.needsUpdate=true;o.castShadow=true;o.receiveShadow=true;}});MODELS[name]=gl.scene;CLIPS[name]=gl.animations||[];res();},rej);});}
  function has(n){return !!MODELS[n];}
  function inst(name,h,x,z,ry,y,tint,fitMax){var o=MODELS[name].clone(true),gp=new THREE.Group();gp.add(o);var b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),s=h/Math.max(.001,fitMax?Math.max(sz.x,sz.y,sz.z):sz.y);o.scale.setScalar(s);o.position.y=-b.min.y*s;
    if(tint)o.traverse(function(m){if(m.isMesh){m.material=m.material.clone();m.material.color=C(tint);}});
    gp.position.set(x||0,y===undefined?.6:y,z||0);gp.rotation.y=ry||0;scene.add(gp);gp.userData.model=o;return gp;}
  S.inst=inst;
  /* ตำแหน่งในพื้นที่ด้านในกระดาน (u,v อยู่ระหว่าง -1 ถึง 1) และรอบนอก (มุมองศา) */
  function inXZ(u,v){return [u*(INNER-.35),v*(INNER-.35)];}
  function outXZ(deg,off){var a=deg*Math.PI/180,R=HALF+1.35+(off||0);var x=Math.cos(a),z=Math.sin(a),m=Math.max(Math.abs(x),Math.abs(z));return [x/m*R,z/m*R];}
  var hasInner=board.type==='loop';

  /* ---------- ของตกแต่งตามธีม ---------- */
  var DECOR={
    island:function(){
      if(hasInner){[['tree-tall',3.1,-.85,-.85],['tree',2.3,-.55,-.92],['tree',2.2,-.92,-.5],['tree-tall',2.9,.31,-.93],['tree',2.2,-.86,.84],['tree',1.9,.02,-.93]].forEach(function(d,i){var p=inXZ(d[2],d[3]);inst(d[0],d[1]*SC,p[0],p[1],i);});
        var t=inXZ(.72,-.77);inst('tent-canvas',1.35*SC,t[0],t[1],-.5);var f=inXZ(.72,-.43);inst('campfire-pit',.34,f[0],f[1],0);
        [[.86,-.14],[.93,.01]].forEach(function(d,i){var p=inXZ(d[0],d[1]);inst('barrel',.62,p[0],p[1],i);});
        [['rock-sand-a',.6,-.81,.5],['rock-b',.8,-.29,-.93],['rock-b',.5,-.93,.07]].forEach(function(d,i){var p=inXZ(d[2],d[3]);inst(d[0],d[1],p[0],p[1],i);});
        [['pineapple',.5,.93,-.55],['coconut',.26,.55,-.36],['watermelon',.34,.9,-.33]].forEach(function(d){var p=inXZ(d[2],d[3]);inst(d[0],d[1],p[0],p[1],.4);});
        var fl=new THREE.PointLight(C('#FF9A3C'),1.2,5,2);fl.position.set(f[0],1.1,f[1]);scene.add(fl);
        anims.push(function(t){fl.intensity=1.1+Math.sin(t*13)*.25+Math.sin(t*7.3)*.2;if(Math.random()<(lite?.15:.4))emit(sparks,new THREE.Vector3(f[0]+(Math.random()-.5)*.25,.85,f[1]+(Math.random()-.5)*.25),(Math.random()-.5)*.3,1.2+Math.random(),(Math.random()-.5)*.3,Math.random()<.5?'#FF9A3C':'#FFD23F',.7,-.3);});}
      else{[0,90,180,270,45,135,225,315].forEach(function(a,i){var p=outXZ(a,.2);inst(i%2?'tree':'tree-tall',(i%2?2:2.6)*SC,p[0],p[1],i,-.55);});}
      var bs=inst('boat-sail-a',2.6,0,0,0,-.3),br=inst('boat-row-small',.55,-9.2*SC,7.4*SC,.8,-.3),bu=inst('buoy-flag',1.2,9.6*SC,-2.6*SC,0,-.35),sp=inst('ship-small',5.5,-18*SC,-7*SC,.5,-.3);
      anims.push(function(t){var R=OUT+3.5;bs.position.set(Math.cos(t*.12)*R,-.32+Math.sin(t*1.3)*.07,Math.sin(t*.12)*R);bs.rotation.y=-t*.12+Math.PI;bs.rotation.z=Math.sin(t*1.1)*.05;
        br.position.y=-.3+Math.sin(t*1.5+1)*.06;br.rotation.z=Math.sin(t*1.2)*.06;bu.position.y=-.35+Math.sin(t*1.7)*.08;bu.rotation.x=Math.sin(t*1.3)*.1;sp.position.x=-18*SC+Math.sin(t*.05)*2;sp.position.y=-.3+Math.sin(t*.8)*.05;});
    },
    city:function(){
      var cols=['#90A4AE','#B0BEC5','#78909C','#A1887F','#FFCC80','#80CBC4','#9FA8DA'];
      var win=canvasTex(64,128,function(x,w,h){x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#5C7A99';for(var r=0;r<8;r++)for(var c=0;c<3;c++)x.fillRect(6+c*20,6+r*15,12,9);});
      function tower(x,z,h,col){var m=new THREE.Mesh(new THREE.BoxGeometry(1.3,h,1.3),new THREE.MeshStandardMaterial({color:C(col),map:win,roughness:.7}));m.position.set(x,h/2-1,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
        box(1.4,.15,1.4,'#546E7A',x,h-1+.07,z);return m;}
      var R=OUT+2.2;for(var i=0;i<28;i++){var a=i/28*360,p=outXZ(a,2.2+(i%3)*1.4);tower(p[0],p[1],2+((i*37)%5)*.9,cols[i%cols.length]);}
      if(hasInner){[[-.85,-.85],[-.85,.85],[.85,-.85],[.3,-.9],[-.9,.25]].forEach(function(d,i){var p=inXZ(d[0],d[1]);inst(i%2?'tree':'tree-tall',2.1*SC,p[0],p[1],i);});
        var f=inXZ(.75,-.6);box(.9,.5,.9,'#B0BEC5',f[0],.85,f[1]);cyl(.12,.12,1.3,'#ECEFF1',f[0],1.5,f[1]);var fountain=sph(.28,'#4FC3F7',f[0],2.15,f[1],{r:.2,e:'#4FC3F7',ei:.3});
        anims.push(function(t){fountain.scale.y=.8+.3*Math.abs(Math.sin(t*3));});}
      var cars=['taxi','sedan','police','delivery','taxi','sedan'].map(function(n,i){return {g:inst(n,.55,0,0,0,-.55),off:i/6};}),road=OUT+.95;
      for(var k=0;k<8;k++){var q=outXZ(k*45+22,-.25);inst('cone',.3,q[0],q[1],0,-.55);}
      var rd=new THREE.Mesh(new THREE.RingGeometry(0,1,4,1),mat('#37474F'));rd.visible=false;scene.add(rd);
      anims.push(function(t){cars.forEach(function(c,i){var u=((t*.035+c.off)%1+1)%1,L=road,per=u*4,side=Math.floor(per),f=per-side,x,z,ry;
        if(side===0){x=-L+2*L*f;z=L;ry=Math.PI/2;}else if(side===1){x=L;z=L-2*L*f;ry=Math.PI;}else if(side===2){x=L-2*L*f;z=-L;ry=-Math.PI/2;}else{x=-L;z=-L+2*L*f;ry=0;}
        c.g.position.set(x,-.55,z);c.g.rotation.y=ry;});});
      box(2*road+.9,.02,2*road+.9,'#4E5A64',0,-1.03,0,{noCast:true});
    },
    candy:function(){
      var sw=['cupcake','donut-sprinkles','lollypop','ice-cream','cake-birthday','popsicle','cookie-chocolate','candy-bar'],items=[];
      if(hasInner){[['cake-birthday',1.4,-.8,-.8],['cupcake',.9,-.4,-.92],['ice-cream',1.2,-.92,-.35],['lollypop',1.5,.4,-.9],['donut-sprinkles',.9,.85,-.55],['cupcake',.8,-.85,.75],['popsicle',.9,.9,-.85],['cookie-chocolate',.6,.6,-.35]].forEach(function(d,i){
        var p=inXZ(d[2],d[3]);items.push(inst(d[0],d[1]*SC,p[0],p[1],i*.7,undefined,null,true));});}
      for(var i=0;i<16;i++){var a=i*22.5,p=outXZ(a,.4+(i%2)*1.3),n=sw[i%sw.length];var it=inst(n,(n==='lollypop'||n==='ice-cream'?2.4:1.3)*SC,p[0],p[1],i,-.55,null,true);it.userData.bob=i;items.push(it);}
      for(var j=0;j<10;j++){var q=outXZ(j*36+10,3.2);var dn=inst('donut-sprinkles',.9,q[0],q[1],0,2+j%3,null,true);dn.userData.fly=j;items.push(dn);}
      anims.push(function(t){items.forEach(function(it){if(it.userData.bob!=null){it.rotation.y+=.004;}if(it.userData.fly!=null){it.position.y=2.2+Math.sin(t*1.2+it.userData.fly)*.5;it.rotation.y=t*.6+it.userData.fly;it.rotation.x=.6;}});});
    },
    market:function(){
      var goods=['apple','banana','carton','soda-can','bread','cheese','orange','pineapple','watermelon','bag'];
      function shelf(x,z,ry){var g2=new THREE.Group();g2.position.set(x,-1,z);g2.rotation.y=ry;scene.add(g2);
        box(2.6,2.2,.7,'#ECEFF1',0,1.1,0,{parent:g2});[.45,1.15,1.85].forEach(function(y,k){box(2.5,.06,.75,'#90A4AE',0,y,.02,{parent:g2});
          for(var c=0;c<4;c++){var n=goods[(((k*4+c+Math.floor(x*3+z*5))%goods.length)+goods.length)%goods.length],it=MODELS[n].clone(true),bb=new THREE.Box3().setFromObject(it),bz=bb.getSize(new THREE.Vector3()),s=.42/Math.max(.001,bz.x,bz.y,bz.z);it.scale.setScalar(s);it.position.set(-.9+c*.6,y+.03-bb.min.y*s,.1);g2.add(it);}});
        box(2.6,.35,.08,['#E53935','#1E88E5','#43A047','#FB8C00'][Math.abs(Math.round(x+z))%4],0,2.35,.36,{parent:g2,e:'#222222',ei:.1});return g2;}
      var R=OUT+1.8;[[0,1],[1,0],[0,-1],[-1,0]].forEach(function(d,i){for(var k=-1;k<=1;k++){var x=d[0]?d[0]*R:k*3,z=d[1]?d[1]*R:k*3;shelf(x,z,d[0]?(d[0]>0?-Math.PI/2:Math.PI/2):(d[1]>0?Math.PI:0));}});
      if(hasInner){[['watermelon',.7,-.8,-.8],['pineapple',.9,-.4,-.9],['bag',.9,-.9,-.35],['apple',.4,.4,-.9],['orange',.4,.55,-.85],['carton',.6,.85,-.55],['soda-can',.5,-.85,.75],['bread',.4,.9,-.85],['cheese',.5,.6,-.35]].forEach(function(d,i){var p=inXZ(d[2],d[3]);inst(d[0],d[1]*SC,p[0],p[1],i*.6,undefined,null,true);});}
      var lamps=[];for(var i=0;i<6;i++){var p=outXZ(i*60,-1),l=box(1.6,.08,.3,'#FFFFFF',p[0]*.6,6,p[1]*.6,{e:'#FFFFEE',ei:.9,noCast:true});lamps.push(l);}
      var spin=hasInner?inst('soda-can',.9*SC,inXZ(.75,.1)[0],inXZ(.75,.1)[1],0):null;anims.push(function(t){if(spin)spin.rotation.y=t*1.2;});
    },
    space:function(){
      var pl=[['#FF7A59',3.2,-22,-30,8,true],['#7CE7FF',1.8,26,-18,10,false],['#B388FF',2.4,-28,14,6,true],['#FFD166',1.2,18,24,12,false],['#5CDB95',1.6,0,-40,14,true]].map(function(d){
        var gp=new THREE.Group();gp.position.set(d[2]*SC,d[4],d[3]*SC);scene.add(gp);var s=sph(d[1],d[0],0,0,0,{parent:gp,seg:24,e:d[0],ei:.25,noCast:true});
        if(d[5]){var r=new THREE.Mesh(new THREE.RingGeometry(d[1]*1.35,d[1]*1.9,40),new THREE.MeshBasicMaterial({color:C('#FFE8B0'),side:THREE.DoubleSide,transparent:true,opacity:.65,fog:false}));r.rotation.x=1.2;gp.add(r);}return gp;});
      var rocks=[];for(var i=0;i<14;i++){var p=outXZ(i*26,1.5+(i%3)*1.8),r=inst('rock-b',.5+(i%3)*.35,p[0],p[1],i,1+(i%4)*.8,'#8D8FA8');r.userData.ph=i;rocks.push(r);}
      function rocket(x,z,s){var gp=new THREE.Group();gp.position.set(x,.6,z);gp.scale.setScalar(s);scene.add(gp);cyl(.32,.32,1.6,'#ECEFF1',0,.8,0,{parent:gp,m:.3,r:.4});
        var nose=new THREE.Mesh(new THREE.ConeGeometry(.32,.6,16),mat('#E53935'));nose.position.y=1.9;gp.add(nose);sph(.13,'#4FC3F7',0,1.15,.29,{parent:gp,e:'#4FC3F7',ei:.6});
        for(var k=0;k<3;k++){var f=box(.05,.5,.4,'#E53935',Math.sin(k*2.094)*.32,.25,Math.cos(k*2.094)*.32,{parent:gp});f.rotation.y=k*2.094;}
        var fl=new THREE.Mesh(new THREE.ConeGeometry(.22,.6,12),new THREE.MeshBasicMaterial({color:C('#FFB74D'),transparent:true,opacity:.85}));fl.rotation.x=Math.PI;fl.position.y=-.3;gp.add(fl);gp.userData.fl=fl;return gp;}
      var rk=hasInner?[rocket(inXZ(-.8,-.8)[0],inXZ(-.8,-.8)[1],SC),rocket(inXZ(.75,-.7)[0],inXZ(.75,-.7)[1],.7*SC)]:[rocket(outXZ(45,.5)[0],outXZ(45,.5)[1],1),rocket(outXZ(225,.5)[0],outXZ(225,.5)[1],1)];
      if(hasInner){[[-.85,.8],[.3,-.9],[-.9,.2]].forEach(function(d){var p=inXZ(d[0],d[1]);cyl(.35,.45,.3,'#B0BEC5',p[0],.8,p[1],{m:.4});var dish=new THREE.Mesh(new THREE.SphereGeometry(.45,16,8,0,6.283,0,1.2),mat('#ECEFF1',{m:.3}));dish.position.set(p[0],1.25,p[1]);dish.rotation.x=-.6;scene.add(dish);});}
      anims.push(function(t){pl.forEach(function(p,i){p.rotation.y=t*(.05+i*.02);p.position.y+=Math.sin(t*.4+i)*.004;});rocks.forEach(function(r){r.position.y=1.2+Math.sin(t*.7+r.userData.ph)*.5;r.rotation.x=t*.3+r.userData.ph;r.rotation.z=t*.2;});
        rk.forEach(function(r,i){r.position.y=.6+Math.sin(t*1.5+i)*.08;r.userData.fl.scale.y=.8+Math.random()*.5;});});
    },
    park:function(){
      var G0=-1.05;
      /* ชิงช้าสวรรค์ */
      function ferris(x,z,R,s){var gp=new THREE.Group();gp.position.set(x,G0,z);gp.rotation.y=Math.atan2(-x,-z);gp.scale.setScalar(s||1);scene.add(gp);
        var hub=R+.9;[-1,1].forEach(function(sd){[-1,1].forEach(function(k){var l=cyl(.08,.1,Math.hypot(hub,R*.55),'#ECEFF1',k*R*.27,hub/2,sd*.45,{parent:gp,m:.4});l.rotation.z=k*Math.atan2(R*.55,hub);});});
        box(R*1.3,.15,1.2,'#B0BEC5',0,.07,0,{parent:gp});var wh=new THREE.Group();wh.position.y=hub;gp.add(wh);
        [-.32,.32].forEach(function(dz){var rg=new THREE.Mesh(new THREE.TorusGeometry(R,.06,8,48),mat('#E53935',{m:.3}));rg.position.z=dz;wh.add(rg);});
        var cols=['#FF5252','#FFD23F','#29B6F6','#66BB6A','#AB47BC','#FF9800','#EC407A','#26C6DA'],gond=[];
        for(var k=0;k<12;k++){var a=k/12*6.283,sp=box(.05,R,.05,'#FAFAFA',Math.cos(a)*R/2,Math.sin(a)*R/2,0,{parent:wh,noCast:true});sp.rotation.z=a-Math.PI/2;
          var gg=new THREE.Group();gg.position.set(Math.cos(a)*R,Math.sin(a)*R,0);wh.add(gg);box(.42,.36,.5,cols[k%cols.length],0,-.3,0,{parent:gg});box(.46,.06,.54,'#FFFFFF',0,-.1,0,{parent:gg});gond.push(gg);}
        sph(.22,'#FFD23F',0,0,.4,{parent:wh,e:'#FFB300',ei:.6});
        anims.push(function(t){wh.rotation.z=t*.18;gond.forEach(function(g){g.rotation.z=-wh.rotation.z;});});return gp;}
      /* ม้าหมุน */
      function carousel(x,z,s,y){var gp=new THREE.Group();gp.position.set(x,y===undefined?G0:y,z);gp.scale.setScalar(s);scene.add(gp);
        cyl(1.1,1.15,.25,'#FFE082',0,.12,0,{parent:gp,seg:24});cyl(.12,.12,1.7,'#FFD23F',0,1,0,{parent:gp,m:.5});
        var stripe=canvasTex(256,32,function(x2,w){for(var i=0;i<16;i++){x2.fillStyle=i%2?'#FFFFFF':'#E53935';x2.fillRect(i*16,0,16,32);}});
        var top=new THREE.Mesh(new THREE.ConeGeometry(1.25,.7,16,1,true),new THREE.MeshStandardMaterial({map:stripe,side:THREE.DoubleSide,roughness:.7}));top.position.y=2.15;top.castShadow=true;gp.add(top);sph(.12,'#FFD23F',0,2.55,0,{parent:gp});
        var rot=new THREE.Group();gp.add(rot);var hs=[],hc=['#FFFFFF','#F8BBD0','#B3E5FC','#FFF59D','#C5E1A5','#D1C4E9'];
        for(var k=0;k<6;k++){var a=k/6*6.283,hx=Math.cos(a)*.8,hz=Math.sin(a)*.8;cyl(.025,.025,1.55,'#ECEFF1',hx,1.05,hz,{parent:rot,m:.6,noCast:true});var h=new THREE.Group();h.position.set(hx,.7,hz);h.rotation.y=-a;rot.add(h);
          box(.18,.16,.4,hc[k],0,0,0,{parent:h});box(.1,.2,.1,hc[k],0,.12,.2,{parent:h});hs.push(h);}
        anims.push(function(t){rot.rotation.y=t*.5;hs.forEach(function(h,i){h.position.y=.7+Math.sin(t*2.2+i*1.3)*.12;});});return gp;}
      /* เต็นท์ละครสัตว์ */
      function tent(x,z,s,y){var gp=new THREE.Group();gp.position.set(x,y===undefined?G0:y,z);gp.scale.setScalar(s);scene.add(gp);
        var st=canvasTex(256,64,function(x2){for(var i=0;i<16;i++){x2.fillStyle=i%2?'#FFFFFF':'#7C4DFF';x2.fillRect(i*16,0,16,64);}});
        var wall=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.9,16,1,true),new THREE.MeshStandardMaterial({map:st,side:THREE.DoubleSide}));wall.position.y=.45;wall.castShadow=true;gp.add(wall);
        var roof=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.1,16),new THREE.MeshStandardMaterial({map:st}));roof.position.y=1.45;roof.castShadow=true;gp.add(roof);cyl(.02,.02,.5,'#ECEFF1',0,2.2,0,{parent:gp});var fl=box(.3,.18,.02,'#FFD23F',.15,2.35,0,{parent:gp});
        anims.push(function(t){fl.rotation.y=Math.sin(t*3+x)*.4;});return gp;}
      /* ลูกโป่งลอย */
      var bal=[],bc=['#FF5252','#FFD23F','#29B6F6','#66BB6A','#AB47BC','#FF4081','#FF9800'];
      function balloon(x,y,z,c,s){var gp=new THREE.Group();gp.position.set(x,y,z);gp.scale.setScalar(s||1);scene.add(gp);var b=sph(.28,c,0,0,0,{parent:gp,r:.25,e:c,ei:.15,seg:14});b.scale.y=1.15;cyl(.006,.006,.8,'#FFFFFF',0,-.7,0,{parent:gp,noCast:true});gp.userData={y:y,ph:Math.random()*6};bal.push(gp);return gp;}
      ferris.apply(null,(function(){var p=outXZ(205,6.5);return [p[0],p[1],2.6*SC,.9];})());
      var c1=outXZ(320,3.2);carousel(c1[0],c1[1],1.1*SC);
      var t1=outXZ(80,3.4);tent(t1[0],t1[1],1.3*SC);var t2=outXZ(140,5.2);tent(t2[0],t2[1],1*SC);
      /* รถไฟเหาะรอบสวน */
      var pts=[];for(var i=0;i<16;i++){var a=i/16*6.283,r=OUT+6.5+Math.sin(a*3)*.8;pts.push(new THREE.Vector3(Math.cos(a)*r,.9+Math.max(0,Math.sin(a*2+.6))*2.4+Math.sin(a*5)*.3,Math.sin(a)*r));}
      var cv=new THREE.CatmullRomCurve3(pts,true),trk=new THREE.Mesh(new THREE.TubeGeometry(cv,240,.09,6,true),mat('#E53935',{m:.3,r:.4}));trk.castShadow=true;scene.add(trk);
      for(var j=0;j<32;j++){var q=cv.getPointAt(j/32);cyl(.05,.05,q.y-G0,'#ECEFF1',q.x,(q.y+G0)/2,q.z,{m:.4,noCast:true});}
      var train=[];for(var c=0;c<3;c++){var cg=new THREE.Group();scene.add(cg);box(.5,.28,.36,['#FFD23F','#29B6F6','#66BB6A'][c],0,.14,0,{parent:cg});sph(.08,'#FFCC80',0,.34,0,{parent:cg});train.push(cg);}
      anims.push(function(t){train.forEach(function(cg,k){var u=((t*.045-k*.012)%1+1)%1,p=cv.getPointAt(u),p2=cv.getPointAt((u+.003)%1);cg.position.copy(p);cg.position.y+=.08;cg.lookAt(p2.x,p2.y+.08,p2.z);});});
      for(var m=0;m<14;m++){var bp=outXZ(m*25.7+8,1.6+(m%3)*1.6);balloon(bp[0],2+(m%4)*.7,bp[1],bc[m%bc.length],1);}
      if(hasInner){var ic=inXZ(-.78,-.78);carousel(ic[0],ic[1],.75*SC,.6);var it=inXZ(.72,-.72);tent(it[0],it[1],.75*SC,.6);
        [['ice-cream',1.1,-.3,-.92],['popsicle',.8,-.92,-.3],['lollypop',1.2,.25,-.93],['cupcake',.7,-.88,.72],['tree',2,-.93,.25],['tree-tall',2.4,.93,-.2]].forEach(function(d,i){var p=inXZ(d[2],d[3]);inst(d[0],d[1]*SC,p[0],p[1],i,undefined,null,d[0].indexOf('tree')<0);});
        [[.2,-.5],[-.5,.2],[-.4,-.45]].forEach(function(d,i){var p=inXZ(d[0],d[1]);for(var k=0;k<3;k++)balloon(p[0]+(k-1)*.25,1.9+k*.15,p[1]+(k%2)*.2,bc[(i*3+k)%bc.length],.8);});}
      anims.push(function(t){bal.forEach(function(b){var u=b.userData;b.position.y=u.y+Math.sin(t*1.1+u.ph)*.18;b.rotation.z=Math.sin(t*.9+u.ph)*.12;});});
    },
    garden:function(){
      var G0=-1.05,cols=['#FF4081','#FFD600','#E53935','#AB47BC','#FF9800','#FFFFFF','#F06292','#7E57C2'];
      /* ดอกไม้จำนวนมาก (InstancedMesh ประหยัดเครื่อง) */
      var spots=[];
      for(var i=0;i<(lite?140:300);i++){var a=Math.random()*6.283,r=OUT+.6+Math.random()*7,x=Math.cos(a)*r,z=Math.sin(a)*r,m2=Math.max(Math.abs(x),Math.abs(z));if(m2<OUT+.4)continue;spots.push([x,G0,z,cols[Math.floor(Math.random()*cols.length)],.8+Math.random()*.5]);}
      if(hasInner)for(var j=0;j<(lite?40:90);j++){var u=Math.random()*2-1,v=Math.random()*2-1;if(Math.abs(u)<.55&&Math.abs(v)<.55)continue;var p=inXZ(u,v);spots.push([p[0],.6,p[1],cols[j%cols.length],.6+Math.random()*.3]);}
      var hg=new THREE.SphereGeometry(.1,8,6),sg=new THREE.CylinderGeometry(.012,.012,.3,4),heads=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({roughness:.6}),spots.length),stems=new THREE.InstancedMesh(sg,mat('#43A047'),spots.length),dm=new THREE.Object3D();
      spots.forEach(function(s,k){dm.position.set(s[0],s[1]+.15*s[4],s[2]);dm.scale.setScalar(s[4]);dm.rotation.set(0,0,0);dm.updateMatrix();stems.setMatrixAt(k,dm.matrix);dm.position.y=s[1]+.32*s[4];dm.scale.set(s[4]*1.2,s[4]*.7,s[4]*1.2);dm.updateMatrix();heads.setMatrixAt(k,dm.matrix);heads.setColorAt(k,C(s[3]));});
      heads.castShadow=true;scene.add(heads);scene.add(stems);
      /* พุ่มไม้ และต้นไม้ */
      for(var h=0;h<20;h++){var hp=outXZ(h*18,.9+(h%2)*.3);var hb=box(1.1,.5,.5,'#558B2F',hp[0],G0+.25,hp[1],{r:.9});hb.rotation.y=Math.atan2(hp[0],hp[1]);}
      for(var t3=0;t3<12;t3++){var tp=outXZ(t3*30+15,3.2+(t3%3)*1.5);inst(t3%2?'tree':'tree-tall',(t3%2?2.2:2.8)*SC,tp[0],tp[1],t3,G0);}
      /* กังหันลม */
      var wm=outXZ(225,4.5),wg=new THREE.Group();wg.position.set(wm[0],G0,wm[1]);wg.rotation.y=Math.atan2(-wm[0],-wm[1]);scene.add(wg);
      cyl(.55,.85,3.2,'#FFF3E0',0,1.6,0,{parent:wg,seg:8});var cap=new THREE.Mesh(new THREE.ConeGeometry(.7,.8,8),mat('#8D6E63'));cap.position.y=3.6;cap.castShadow=true;wg.add(cap);
      var bl=new THREE.Group();bl.position.set(0,3.2,.7);wg.add(bl);for(var b=0;b<4;b++){var bb=box(.28,1.6,.04,'#FFFFFF',0,.8,0,{noCast:true});var arm=new THREE.Group();arm.rotation.z=b*Math.PI/2;arm.add(bb);bl.add(arm);}
      /* ผีเสื้อ */
      var bfs=[];for(var f=0;f<(lite?6:12);f++){var bg=new THREE.Group(),wc=cols[f%cols.length];[-1,1].forEach(function(sd){var w=new THREE.Mesh(new THREE.PlaneGeometry(.22,.16),new THREE.MeshStandardMaterial({color:C(wc),side:THREE.DoubleSide,emissive:C(wc),emissiveIntensity:.2}));w.position.x=sd*.11;var wp=new THREE.Group();wp.add(w);bg.add(wp);bg.userData['w'+sd]=wp;});
        bg.userData.ph=Math.random()*6;bg.userData.r=OUT*(.4+Math.random()*1.1);bg.userData.h=.9+Math.random()*1.6;scene.add(bg);bfs.push(bg);}
      /* ด้านในกระดาน: น้ำพุ ศาลา ม้านั่ง */
      var jet=null;if(hasInner){var fp=inXZ(-.75,-.75);cyl(.8,.9,.3,'#CFD8DC',fp[0],.75,fp[1],{seg:20});var wt=cyl(.72,.72,.06,'#4FC3F7',fp[0],.9,fp[1],{seg:20,e:'#4FC3F7',ei:.25,op:.85});cyl(.12,.16,.6,'#ECEFF1',fp[0],1.2,fp[1]);
        jet=sph(.18,'#B3E5FC',fp[0],1.6,fp[1],{e:'#81D4FA',ei:.4,op:.8});jet.userData.fp=fp;
        var gz=inXZ(.72,-.72),gzg=new THREE.Group();gzg.position.set(gz[0],.6,gz[1]);gzg.scale.setScalar(SC);scene.add(gzg);for(var k=0;k<6;k++){var a2=k/6*6.283;cyl(.04,.04,1,'#FFFFFF',Math.cos(a2)*.55,.5,Math.sin(a2)*.55,{parent:gzg});}
        cyl(.65,.65,.08,'#ECEFF1',0,.04,0,{parent:gzg,seg:6});var gr=new THREE.Mesh(new THREE.ConeGeometry(.8,.55,6),mat('#E57373'));gr.position.y=1.27;gr.castShadow=true;gzg.add(gr);
        [['tree',2,-.93,.3],['tree-tall',2.5,.3,-.93],['tree',1.8,.92,.1]].forEach(function(d,i){var p=inXZ(d[2],d[3]);inst(d[0],d[1]*SC,p[0],p[1],i);});}
      anims.push(function(t){bl.rotation.z=t*.6;bfs.forEach(function(bg,i){var u=bg.userData,a=t*.18+u.ph;bg.position.set(Math.cos(a)*u.r,u.h+Math.sin(t*1.7+u.ph)*.3,Math.sin(a*1.3)*u.r);bg.rotation.y=-a;var fl=Math.sin(t*14+u.ph)*.9;u['w-1'].rotation.y=fl;u['w1'].rotation.y=-fl;});
        if(jet){jet.scale.y=1+Math.abs(Math.sin(t*3))*.8;if(Math.random()<(lite?.2:.5)){var fp=jet.userData.fp;emit(sparks,new THREE.Vector3(fp[0],1.7,fp[1]),(Math.random()-.5)*.8,1.6+Math.random(),(Math.random()-.5)*.8,Math.random()<.5?'#B3E5FC':'#FFFFFF',.8,4);}}});
    },
    robot:function(){
      function bot(x,z,s,col){var gp=new THREE.Group();gp.position.set(x,.6,z);gp.scale.setScalar(s);scene.add(gp);
        box(.7,.8,.5,col,0,.75,0,{parent:gp,m:.4,r:.35});box(.18,.4,.18,'#455A64',-.2,.2,0,{parent:gp});box(.18,.4,.18,'#455A64',.2,.2,0,{parent:gp});
        var head=new THREE.Group();head.position.y=1.4;gp.add(head);box(.55,.42,.45,'#CFD8DC',0,0,0,{parent:head,m:.5,r:.3});
        var e1=sph(.07,'#39F3FF',-.13,.03,.23,{parent:head,e:'#39F3FF',ei:1.5,noCast:true}),e2=sph(.07,'#39F3FF',.13,.03,.23,{parent:head,e:'#39F3FF',ei:1.5,noCast:true});
        cyl(.02,.02,.3,'#90A4AE',0,.35,0,{parent:head});var tip=sph(.06,'#FF4081',0,.52,0,{parent:head,e:'#FF4081',ei:1.4,noCast:true});
        box(.12,.5,.12,col,-.45,.85,0,{parent:gp});box(.12,.5,.12,col,.45,.85,0,{parent:gp});gp.userData={head:head,eyes:[e1,e2],tip:tip};return gp;}
      var bots=[],cols=['#1E88E5','#00ACC1','#7E57C2','#43A047','#F4511E'];
      if(hasInner){[[-.8,-.8,1.1],[-.4,-.92,.8],[-.92,-.35,.9],[.4,-.9,.8],[-.85,.78,1],[.85,-.6,.9]].forEach(function(d,i){var p=inXZ(d[0],d[1]);bots.push(bot(p[0],p[1],d[2]*SC,cols[i%5]));});}
      for(var i=0;i<12;i++){var p=outXZ(i*30,.3);bots.push(bot(p[0],p[1],1.4*SC,cols[i%5]));bots[bots.length-1].position.y=-1;}
      var neon=[];for(var j=0;j<16;j++){var q=outXZ(j*22.5+11,2.6),h=2+(j%4)*1.2,n=box(.25,h,.25,'#0D47A1',q[0],h/2-1,q[1],{e:j%2?'#39F3FF':'#FF4081',ei:.9});neon.push(n);}
      anims.push(function(t){bots.forEach(function(b,i){b.userData.head.rotation.y=Math.sin(t*.8+i)*.6;var on=Math.sin(t*3+i*1.7)>-.85;b.userData.eyes.forEach(function(e){e.scale.y=on?1:.1;});b.userData.tip.material.emissiveIntensity=1+Math.sin(t*6+i);});
        neon.forEach(function(n,i){n.material.emissiveIntensity=.5+.5*Math.abs(Math.sin(t*1.5+i*.4));});});
    }
  };

  /* ---------- ตกแต่งช่องบนกระดาน และจุดเด่นของแต่ละโซน ---------- */
  var decoAnim=[];
  /* ทิศเข้าด้านในของช่อง i (ช่องมุมเข้าแนวทแยง) */
  function inward(i){var n=tileN(i);return [-n[0],-n[1]];}
  function decoSpot(i,d){var xz=tileXZ(i),v=inward(i),r=d||(TH2+.42);return [xz[0]+v[0]*r,xz[1]+v[1]*r];}
  var PLATE_Y=.6;
  function grp(x,z,y){var g2=new THREE.Group();g2.position.set(x,y===undefined?PLATE_Y:y,z);scene.add(g2);return g2;}
  function model(name,h,x,z,ry,y,tint){if(!has(name))return null;return inst(name,h,x,z,ry,y===undefined?PLATE_Y:y,tint,true);}
  var spriteTexCache={};
  function badge(txt,bg,fg){var k=txt+bg;if(!spriteTexCache[k])spriteTexCache[k]=canvasTex(128,128,function(x){x.fillStyle=bg;x.beginPath();x.arc(64,64,58,0,6.3);x.fill();x.lineWidth=8;x.strokeStyle='#FFFFFF';x.stroke();
      x.fillStyle=fg||'#FFFFFF';x.font='700 84px Mitr, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,70);});
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:spriteTexCache[k],transparent:true,depthWrite:false}));return sp;}
  /* ของประกอบเล็ก ๆ ทำจากรูปทรงพื้นฐาน */
  var MINI={
    coins:function(g2){for(var k=0;k<4;k++)cyl(.13,.13,.05,'#FFC107',(k===3?.12:0),.03+(k===3?0:k*.055),(k===3?.06:0),{parent:g2,m:.6,r:.3,e:'#7A5A00',ei:.25,seg:20});},
    dice:function(g2){var m=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),diceMats);m.position.y=.28;m.rotation.set(.5,.6,.2);m.castShadow=true;g2.add(m);decoAnim.push(function(t){m.rotation.y=t*.8;m.position.y=.28+Math.sin(t*2)*.04;});},
    cage:function(g2){box(.5,.05,.5,'#455A64',0,.025,0,{parent:g2,m:.4});box(.5,.05,.5,'#455A64',0,.5,0,{parent:g2,m:.4});
      for(var a=-2;a<=2;a++){[[a*.11,-.23],[a*.11,.23],[-.23,a*.11],[.23,a*.11]].forEach(function(p){cyl(.018,.018,.46,'#90A4AE',p[0],.27,p[1],{parent:g2,m:.7,r:.3,seg:6});});}
      sph(.07,'#FFC107',0,.6,0,{parent:g2,e:'#FFC107',ei:.4});},
    siren:function(g2){cyl(.03,.03,.5,'#ECEFF1',0,.25,0,{parent:g2});box(.3,.08,.12,'#263238',0,.52,0,{parent:g2});var r=sph(.06,'#F44336',-.09,.6,0,{parent:g2,e:'#F44336',ei:1.2,noCast:true}),b=sph(.06,'#2196F3',.09,.6,0,{parent:g2,e:'#2196F3',ei:1.2,noCast:true});
      decoAnim.push(function(t){var on=Math.sin(t*9)>0;r.material.emissiveIntensity=on?2:.1;b.material.emissiveIntensity=on?.1:2;});},
    train:function(g2,col){box(.5,.2,.22,col,0,.17,0,{parent:g2,m:.2,r:.4});box(.18,.14,.22,'#FFFFFF',.12,.33,0,{parent:g2});cyl(.04,.04,.12,'#37474F',-.17,.33,0,{parent:g2});[-.16,0,.16].forEach(function(x){cyl(.06,.06,.25,'#263238',x,.06,0,{parent:g2,seg:10}).rotation.x=Math.PI/2;});},
    stairs:function(g2){for(var k=0;k<4;k++)box(.4,.08,.12,'#B0BEC5',0,.05+k*.09,-.15+k*.1,{parent:g2,m:.5});box(.04,.45,.5,'#78909C',.22,.25,0,{parent:g2});box(.04,.45,.5,'#78909C',-.22,.25,0,{parent:g2});},
    portal:function(g2,col){var tr=new THREE.Mesh(new THREE.TorusGeometry(.24,.05,10,28),mat(col,{e:col,ei:1}));tr.position.y=.32;g2.add(tr);var core=new THREE.Mesh(new THREE.CircleGeometry(.2,24),new THREE.MeshBasicMaterial({color:C(col),transparent:true,opacity:.45,side:THREE.DoubleSide}));core.position.y=.32;g2.add(core);
      box(.36,.06,.14,'#37474F',0,.03,0,{parent:g2});decoAnim.push(function(t){core.material.opacity=.3+.2*Math.sin(t*3);tr.rotation.z=t*.5;});},
    dish:function(g2){cyl(.05,.08,.22,'#B0BEC5',0,.11,0,{parent:g2});var d=new THREE.Mesh(new THREE.SphereGeometry(.2,14,6,0,6.283,0,1.15),mat('#ECEFF1',{m:.3}));d.position.y=.3;d.rotation.x=-.7;g2.add(d);decoAnim.push(function(t){d.rotation.z=Math.sin(t*.6)*.4;});},
    planet:function(g2,col){var p=sph(.15,col,0,.42,0,{parent:g2,e:col,ei:.25,seg:18});var r=new THREE.Mesh(new THREE.RingGeometry(.2,.28,28),new THREE.MeshBasicMaterial({color:C('#FFE8B0'),side:THREE.DoubleSide,transparent:true,opacity:.8}));r.position.y=.42;r.rotation.x=1.2;g2.add(r);
      cyl(.02,.02,.27,'#90A4AE',0,.14,0,{parent:g2});decoAnim.push(function(t){p.rotation.y=t;r.rotation.z=t*.3;});},
    crystal:function(g2,col){[[0,.3,.2],[.1,.18,.13],[-.1,.16,.12]].forEach(function(c,k){var m=new THREE.Mesh(new THREE.OctahedronGeometry(c[2]),mat(col,{e:col,ei:.7,r:.2}));m.position.set(c[0],c[1],k?.05:0);m.scale.y=1.6;g2.add(m);});},
    gear:function(g2,col){var gr=new THREE.Group();gr.position.y=.3;gr.rotation.x=Math.PI/2;g2.add(gr);cyl(.17,.17,.07,col,0,0,0,{parent:gr,m:.6,r:.3,seg:18});for(var k=0;k<8;k++){var tth=box(.07,.07,.08,col,Math.cos(k*.785)*.2,0,Math.sin(k*.785)*.2,{parent:gr,m:.6});tth.rotation.y=-k*.785;}
      box(.08,.2,.08,'#455A64',0,.1,0,{parent:g2});decoAnim.push(function(t){gr.rotation.y=t*.8;});},
    rack:function(g2){box(.26,.5,.22,'#263238',0,.25,0,{parent:g2,m:.4});for(var k=0;k<4;k++){var l=box(.2,.03,.01,'#39F3FF',0,.1+k*.11,.115,{parent:g2,e:'#39F3FF',ei:1,noCast:true});l.userData.k=k;(function(l){decoAnim.push(function(t){l.material.emissiveIntensity=.3+Math.abs(Math.sin(t*3+l.userData.k));});})(l);}},
    lamp:function(g2,col){cyl(.025,.03,.5,'#455A64',0,.25,0,{parent:g2});sph(.08,col,0,.55,0,{parent:g2,e:col,ei:1.2,noCast:true});},
    solar:function(g2){box(.05,.22,.05,'#90A4AE',0,.11,0,{parent:g2});var pn=box(.4,.03,.28,'#1A237E',0,.25,0,{parent:g2,m:.6,r:.2,e:'#3949AB',ei:.3});pn.rotation.x=-.5;},
    tower:function(g2,col,h){h=h||.6;var m=new THREE.Mesh(new THREE.BoxGeometry(.22,h,.22),new THREE.MeshStandardMaterial({color:C(col),map:winTex(),roughness:.6}));m.position.y=h/2;m.castShadow=true;g2.add(m);box(.24,.04,.24,'#546E7A',0,h+.02,0,{parent:g2});},
    shop:function(g2,col){box(.36,.24,.26,'#FFFFFF',0,.12,0,{parent:g2});var aw=box(.4,.04,.14,col,0,.25,.12,{parent:g2});aw.rotation.x=.4;box(.36,.06,.27,col,0,.27,0,{parent:g2});},
    pond:function(g2){var w=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.03,20),mat('#4FC3F7',{e:'#4FC3F7',ei:.2,r:.1}));w.position.y=.02;g2.add(w);sph(.05,'#FFFFFF',.08,.06,.05,{parent:g2});},
    umbrella:function(g2,col){cyl(.015,.015,.5,'#ECEFF1',0,.25,0,{parent:g2});var c=new THREE.Mesh(new THREE.ConeGeometry(.28,.14,8),mat(col));c.position.y=.53;c.castShadow=true;g2.add(c);},
    palm:function(g2,s){s=s||1;var tr=new THREE.Group();tr.scale.setScalar(s);g2.add(tr);for(var k=0;k<5;k++){var seg=cyl(.045-k*.004,.05-k*.004,.13,'#8D6E63',k*.025,.065+k*.12,0,{parent:tr,seg:7});seg.rotation.z=-k*.06;}
      for(var k2=0;k2<6;k2++){var lf=box(.34,.02,.09,'#43A047',0,0,0,{parent:tr});var a=k2*1.047;lf.position.set(.13+Math.cos(a)*.15,.66,Math.sin(a)*.15);lf.rotation.set(0,-a,-.35);}sph(.04,'#6D4C41',.12,.6,.04,{parent:tr});sph(.04,'#6D4C41',.1,.6,-.05,{parent:tr});},
    chocotree:function(g2){cyl(.04,.05,.18,'#4E342E',0,.09,0,{parent:g2});[[.2,.26],[.16,.4],[.11,.52]].forEach(function(c){var cn=new THREE.Mesh(new THREE.ConeGeometry(c[0],.2,8),mat('#6D4C41'));cn.position.y=c[1];cn.castShadow=true;g2.add(cn);});sph(.04,'#FF4F9A',0,.64,0,{parent:g2});},
    cart:function(g2){box(.34,.16,.22,'#B0BEC5',0,.2,0,{parent:g2,m:.6,r:.3});cyl(.012,.012,.2,'#78909C',-.19,.3,0,{parent:g2}).rotation.z=.4;[[-.12,-.08],[.12,-.08],[-.12,.08],[.12,.08]].forEach(function(p){sph(.03,'#263238',p[0],.04,p[1],{parent:g2});});
      sph(.05,'#E53935',-.05,.3,0,{parent:g2});sph(.05,'#FFB300',.06,.3,.03,{parent:g2});}
  };
  /* ของประกอบเล็กสำหรับธีมสวนสนุกและสวนดอกไม้ */
  MINI.balloon=function(g2,col){var cs=[col,'#FFD23F','#29B6F6'];cs.forEach(function(c,k){var b=sph(.09,c,(k-1)*.1,.62+(k%2)*.07,(k%2)*.05,{parent:g2,r:.25,seg:10});b.scale.y=1.15;cyl(.004,.004,.45,'#FFFFFF',(k-1)*.05,.35,0,{parent:g2,noCast:true});});cyl(.05,.06,.06,'#8D6E63',0,.03,0,{parent:g2});
    decoAnim.push(function(t){g2.children.forEach(function(c,i){if(c.geometry&&c.geometry.type==='SphereGeometry')c.position.y=.62+(i%2)*.07+Math.sin(t*1.6+i)*.03;});});};
  MINI.tent=function(g2,col){cyl(.2,.2,.18,'#FFFFFF',0,.09,0,{parent:g2,seg:10});var r=new THREE.Mesh(new THREE.ConeGeometry(.24,.26,10),mat(col));r.position.y=.31;r.castShadow=true;g2.add(r);sph(.03,'#FFD23F',0,.46,0,{parent:g2});};
  MINI.minicarousel=function(g2,col){cyl(.22,.23,.05,'#FFE082',0,.03,0,{parent:g2,seg:16});cyl(.02,.02,.34,'#FFD23F',0,.22,0,{parent:g2});var r=new THREE.Mesh(new THREE.ConeGeometry(.26,.16,12),mat(col));r.position.y=.44;r.castShadow=true;g2.add(r);
    var rot=new THREE.Group();g2.add(rot);for(var k=0;k<4;k++){var a=k*1.571;box(.05,.05,.1,['#FFFFFF','#F8BBD0','#B3E5FC','#FFF59D'][k],Math.cos(a)*.16,.15,Math.sin(a)*.16,{parent:rot});}decoAnim.push(function(t){rot.rotation.y=t*.8;});};
  MINI.miniferris=function(g2,col){[-.12,.12].forEach(function(x){var l=cyl(.012,.012,.42,'#ECEFF1',x,.2,0,{parent:g2});l.rotation.z=x>0?.25:-.25;});var wh=new THREE.Group();wh.position.y=.42;g2.add(wh);
    var rg=new THREE.Mesh(new THREE.TorusGeometry(.2,.015,6,24),mat(col));wh.add(rg);for(var k=0;k<6;k++){var a=k*1.047;box(.05,.05,.05,['#FF5252','#FFD23F','#29B6F6'][k%3],Math.cos(a)*.2,Math.sin(a)*.2,0,{parent:wh});}decoAnim.push(function(t){wh.rotation.z=t*.4;});};
  MINI.flowers=function(g2,col){var cs=[col,'#FFD600','#FFFFFF','#FF4081'];for(var k=0;k<7;k++){var a=k*.9,r=.05+(k%3)*.07,x=Math.cos(a)*r,z=Math.sin(a)*r;cyl(.008,.008,.16,'#43A047',x,.08,z,{parent:g2,noCast:true,seg:4});var hd=sph(.045,cs[k%cs.length],x,.17,z,{parent:g2,seg:8});hd.scale.y=.6;}};
  MINI.sunflower=function(g2){[[0,0,1],[.12,.06,.8],[-.1,.08,.85]].forEach(function(p){var h=.5*p[2];cyl(.012,.014,h,'#558B2F',p[0],h/2,p[1],{parent:g2,seg:5});var f=new THREE.Group();f.position.set(p[0],h,p[1]);f.rotation.x=-.5;g2.add(f);
    for(var k=0;k<10;k++){var pe=box(.03,.07,.01,'#FFD600',Math.cos(k*.628)*.06,Math.sin(k*.628)*.06,0,{parent:f,noCast:true});pe.rotation.z=k*.628-Math.PI/2;}cyl(.045,.045,.02,'#5D4037',0,0,.005,{parent:f,seg:12}).rotation.x=Math.PI/2;});};
  MINI.bush=function(g2,col){[[0,0,.16],[.12,.04,.12],[-.11,.05,.13]].forEach(function(p){sph(p[2],'#558B2F',p[0],p[2],p[1],{parent:g2,seg:10});});[[.05,.27,.08],[-.08,.22,.1],[.13,.17,.06]].forEach(function(p){sph(.035,col,p[0],p[1],p[2],{parent:g2,seg:6});});};
  MINI.pot=function(g2,col){cyl(.12,.09,.16,'#D84315',0,.08,0,{parent:g2,seg:10});cyl(.03,.035,.3,'#2E7D32',0,.3,0,{parent:g2,seg:6});var a1=cyl(.022,.022,.12,'#2E7D32',.06,.32,0,{parent:g2,seg:6});a1.rotation.z=-.8;sph(.04,col,0,.47,0,{parent:g2,seg:8});};
  var _win=null;function winTex(){if(!_win)_win=canvasTex(64,128,function(x,w,h){x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#5C7A99';for(var r=0;r<8;r++)for(var c=0;c<3;c++)x.fillRect(6+c*20,6+r*15,12,9);});return _win;}
  var diceMats=null;
  /* ของบนช่องพิเศษ */
  var PORT={island:['model','boat-row-small',.4],city:['train','#E53935'],candy:['train','#FF6FB0'],market:['stairs'],space:['portal','#7CE7FF'],robot:['portal','#39F3FF'],park:['train','#7C4DFF'],garden:['train','#66BB6A']};
  /* ของบนช่องที่ดิน แยกตามโซน (ชื่อโมเดล หรือ mini:ชื่อ) */
  var PROPDECO={
    island:[['coconut','pineapple','watermelon','mini:umbrella'],['mini:palm','tree','mini:palm'],['rock-b','mini:crystal','rock-b'],['barrel','chest','barrel']],
    city:[['tree','mini:shop','mini:lamp'],['tree','mini:pond','tree-tall'],['mini:shop','mini:tower','mini:shop'],['mini:tower','mini:tower','mini:tower']],
    candy:[['lollypop','candy-bar','lollypop'],['mini:chocotree','cookie-chocolate','mini:chocotree'],['ice-cream','popsicle','ice-cream'],['cupcake','donut-sprinkles','cake-birthday']],
    market:[['apple','banana','orange','watermelon','pineapple'],['bread','cookie-chocolate','donut-sprinkles','cupcake'],['cheese','carton','ice-cream','soda-can'],['bag','mini:cart','soda-can','carton']],
    space:[['mini:dish','mini:lamp','mini:dish'],['rock-b','mini:crystal','rock-b'],['rock-b','mini:dish','rock-b'],['mini:planet','mini:crystal','mini:planet']],
    robot:[['mini:gear','mini:gear','mini:rack'],['mini:solar','mini:lamp','mini:solar'],['mini:crystal','mini:gear','mini:crystal'],['mini:rack','mini:rack','mini:dish']],
    park:[['mini:balloon','mini:minicarousel','mini:balloon'],['mini:miniferris','mini:tent','mini:miniferris'],['mini:pond','mini:umbrella','mini:pond'],['ice-cream','popsicle','lollypop','cupcake']],
    garden:[['mini:flowers','mini:bush','mini:flowers'],['mini:sunflower','mini:flowers','mini:sunflower'],['mini:bush','mini:pond','tree'],['mini:pot','mini:flowers','mini:pot']]
  };
  var ZONE_TINT={space:[null,'#9E9E9E','#C1440E',null],island:[null,null,'#5D4037',null]};
  var MINI_COL={island:['#FF7043','#43A047','#FF5722','#8D6E63'],city:['#FFB300','#4FC3F7','#EC407A','#90A4AE'],candy:['#FF4F9A','#6D4C41','#80DEEA','#FFD54F'],market:['#43A047','#FB8C00','#1E88E5','#E53935'],space:['#7CE7FF','#B388FF','#FF7A59','#FFD166'],robot:['#39F3FF','#FFD23F','#B388FF','#FF4081'],park:['#FF5252','#7C4DFF','#29B6F6','#FF9800'],garden:['#FF4081','#FFD600','#E53935','#AB47BC']};
  function buildTileDeco(){
    if(board.type!=='loop'||!board.tiles)return;var th=o.theme||'island';
    diceMats=[3,4,1,6,2,5].map(function(n){return new THREE.MeshStandardMaterial({map:pipTex(n),roughness:.35});});
    var count={};
    for(var i=0;i<N;i++){var d=board.tiles[i]||{},k=d.kind,sp=decoSpot(i),g2=grp(sp[0],sp[1]),z=Math.floor(i/(P-1));g2.rotation.y=Math.atan2(-inward(i)[0],-inward(i)[1]);
      /* แถบสีของกลุ่มที่ดินด้านในช่อง แบบเกมเศรษฐี */
      if(k==='prop'){var xz=tileXZ(i),v=inward(i);
        if(WAVE){var hs=CRV.L/N/2,ss=LAY[i].s;extrude(stripShape(ss-hs+.08,ss+hs-.08,-TH2+.03,-TH2+.24),.03,TOP,d.edge||'#888',{noCast:true});}
        else{var bd=box(Math.abs(v[0])>.5?.12:.86,.04,Math.abs(v[0])>.5?.86:.12,d.edge||'#888',xz[0]+v[0]*.37,TOP+.02,xz[1]+v[1]*.37,{noCast:true});}
        var list=PROPDECO[th]?PROPDECO[th][z%4]:['tree'],c=count[z]=(count[z]||0)+1,nm=list[(c-1)%list.length],col=(MINI_COL[th]||MINI_COL.island)[z%4];
        if(nm.indexOf('mini:')===0){var mk=nm.slice(5);MINI[mk](g2,col);if(mk==='tower')g2.scale.setScalar(1+(c%3)*.15);}
        else{var tint=(ZONE_TINT[th]||[])[z%4];var mdl=MODELS[nm]?inst(nm,(nm==='tree'||nm==='tree-tall'?.7:(nm==='cake-birthday'?.32:.36)),sp[0],sp[1],c,PLATE_Y,nm==='rock-b'?tint:null,!(nm==='tree'||nm==='tree-tall')):null;if(!mdl)MINI.crystal(g2,col);}
        continue;}
      if(k==='start'){if(has('banner'))model('banner',.75,sp[0],sp[1],g2.rotation.y);else MINI.lamp(g2,'#FFD23F');var ar=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,3),mat('#FFD23F',{e:'#FFB300',ei:.5}));ar.rotation.z=Math.PI/2;ar.position.y=.15;g2.add(ar);}
      else if(k==='chest'){if(has('chest'))model('chest',.38,sp[0],sp[1],g2.rotation.y);sph(.04,'#FFD23F',0,.45,0,{parent:g2,e:'#FFD23F',ei:1,noCast:true});}
      else if(k==='chance'){var s1=badge('?','#8E24AA');s1.scale.set(.42,.42,1);s1.position.y=.5;g2.add(s1);cyl(.1,.12,.06,'#6A1B9A',0,.03,0,{parent:g2});(function(s1,ph){decoAnim.push(function(t){s1.position.y=.5+Math.sin(t*2.2+ph)*.07;});})(s1,i);}
      else if(k==='tax')MINI.coins(g2);
      else if(k==='port'){var pd=PORT[th]||PORT.island;if(pd[0]==='model'&&has(pd[1]))model(pd[1],pd[2],sp[0],sp[1],g2.rotation.y);else if(MINI[pd[0]])MINI[pd[0]](g2,pd[1]);}
      else if(k==='reroll')MINI.dice(g2);
      else if(k==='bonus'){if(has('trophy'))model('trophy',.42,sp[0],sp[1],0);var s2=badge('★','#FFB300');s2.scale.set(.3,.3,1);s2.position.y=.7;g2.add(s2);}
      else if(k==='jail')MINI.cage(g2);
      else if(k==='gojail'){if(th==='city'&&has('police'))model('police',.3,sp[0],sp[1],g2.rotation.y);else MINI.siren(g2);}
    }
  }
  /* จุดเด่นประจำโซน วางใกล้ป้ายชื่อโซน */
  var LANDMARK={
    island:[function(g2){MINI.umbrella(g2,'#FF7043');var u2=new THREE.Group();u2.position.set(.45,0,.2);g2.add(u2);MINI.umbrella(u2,'#29B6F6');if(has('boat-row-small')){var b=MODELS['boat-row-small'].clone(true);b.scale.setScalar(.6);b.position.set(-.5,0,.3);g2.add(b);}},
      function(g2){[[0,0,1.6],[.45,.2,1.3],[-.4,.25,1.4],[.1,-.4,1.2]].forEach(function(p){var pg=new THREE.Group();pg.position.set(p[0],0,p[1]);g2.add(pg);MINI.palm(pg,p[2]);});},
      function(g2){var v=new THREE.Mesh(new THREE.CylinderGeometry(.18,.75,.9,10),mat('#5D4037'));v.position.y=.45;v.castShadow=true;g2.add(v);var lv=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.06,10),mat('#FF5722',{e:'#FF3D00',ei:1.2}));lv.position.y=.92;g2.add(lv);
        for(var k=0;k<3;k++){var st=box(.06,.5,.04,'#FF7043',Math.cos(k*2.1)*.32,.45,Math.sin(k*2.1)*.32,{parent:g2,e:'#FF3D00',ei:.9,noCast:true});st.rotation.z=.5*Math.cos(k*2.1);st.rotation.x=-.5*Math.sin(k*2.1);}
        decoAnim.push(function(t){lv.material.emissiveIntensity=1+Math.sin(t*4)*.4;if(Math.random()<(lite?.08:.25)){var wp=new THREE.Vector3();g2.getWorldPosition(wp);emit(sparks,new THREE.Vector3(wp.x+(Math.random()-.5)*.2,wp.y+1.0,wp.z+(Math.random()-.5)*.2),(Math.random()-.5)*.4,1+Math.random(),(Math.random()-.5)*.4,Math.random()<.5?'#FF7043':'#9E9E9E',1.1,-.2);}});},
      function(g2){if(has('ship-small')){var s=MODELS['ship-small'].clone(true),bb=new THREE.Box3().setFromObject(s),sz=bb.getSize(new THREE.Vector3()),sc=1.3/Math.max(sz.x,sz.z);s.scale.setScalar(sc);s.position.y=-bb.min.y*sc;s.rotation.y=.6;g2.add(s);decoAnim.push(function(t){s.rotation.z=Math.sin(t*1.2)*.04;});}if(has('chest')){var c=MODELS['chest'].clone(true);c.scale.setScalar(.25);c.position.set(.55,0,.35);g2.add(c);}}],
    city:[function(g2){box(.5,.5,.5,'#FFCC80',0,.25,0,{parent:g2});var rf=new THREE.Mesh(new THREE.ConeGeometry(.42,.3,4),mat('#C62828'));rf.position.y=.65;rf.rotation.y=.785;rf.castShadow=true;g2.add(rf);box(.12,.7,.12,'#8D6E63',.45,.35,.1,{parent:g2});var clk=sph(.08,'#FFFFFF',.45,.75,.1,{parent:g2,e:'#FFFFFF',ei:.3});},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.4);g2.add(p);MINI.pond(p);[[.5,.3],[-.5,.25],[.2,-.5]].forEach(function(q){if(has('tree'))inst('tree',.9,g2.position.x+q[0],g2.position.z+q[1],q[0]*3,PLATE_Y);});},
      function(g2){box(1,.5,.6,'#ECEFF1',0,.25,0,{parent:g2});box(1.04,.08,.64,'#EC407A',0,.52,0,{parent:g2,e:'#EC407A',ei:.3});box(.3,.3,.02,'#4FC3F7',0,.18,.31,{parent:g2,e:'#4FC3F7',ei:.3});},
      function(g2){[[0,0,1.6,'#90A4AE'],[.45,.15,1.1,'#78909C'],[-.4,.2,1.3,'#B0BEC5']].forEach(function(t){var tg=new THREE.Group();tg.position.set(t[0],0,t[1]);tg.scale.set(1.6,1,1.6);g2.add(tg);MINI.tower(tg,t[3],t[2]);});}],
    candy:[function(g2){[[0,0,1.2],[.45,.2,.9],[-.4,.25,1]].forEach(function(p){if(has('lollypop')){var l=MODELS.lollypop.clone(true),bb=new THREE.Box3().setFromObject(l),sz=bb.getSize(new THREE.Vector3()),sc=p[2]/sz.y;l.scale.setScalar(sc);l.position.set(p[0],-bb.min.y*sc,p[1]);g2.add(l);}});},
      function(g2){[[0,0,2],[.45,.25,1.5],[-.45,.2,1.7]].forEach(function(p){var tg=new THREE.Group();tg.position.set(p[0],0,p[1]);tg.scale.setScalar(p[2]);g2.add(tg);MINI.chocotree(tg);});},
      function(g2){var m=new THREE.Mesh(new THREE.ConeGeometry(.6,1,10),mat('#F8BBD0'));m.position.y=.5;m.castShadow=true;g2.add(m);var cap=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8,0,6.283,0,1.6),mat('#FFFFFF'));cap.position.y=.85;g2.add(cap);sph(.08,'#E53935',0,1.12,0,{parent:g2});},
      function(g2){if(has('cake-birthday')){var c=MODELS['cake-birthday'].clone(true),bb=new THREE.Box3().setFromObject(c),sz=bb.getSize(new THREE.Vector3()),sc=1/Math.max(sz.x,sz.z);c.scale.setScalar(sc);c.position.y=-bb.min.y*sc;g2.add(c);}}],
    market:[function(g2){box(.9,.06,.5,'#8D6E63',0,.4,0,{parent:g2});[[-.4,-.2],[.4,-.2],[-.4,.2],[.4,.2]].forEach(function(p){cyl(.03,.03,.4,'#6D4C41',p[0],.2,p[1],{parent:g2});});['apple','orange','banana','watermelon'].forEach(function(n,k){if(!has(n))return;var f=MODELS[n].clone(true),bb=new THREE.Box3().setFromObject(f),sz=bb.getSize(new THREE.Vector3()),sc=.22/Math.max(sz.x,sz.y,sz.z);f.scale.setScalar(sc);f.position.set(-.3+k*.2,.43-bb.min.y*sc,0);g2.add(f);});},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.2);g2.add(p);MINI.shop(p,'#FB8C00');},
      function(g2){box(.9,.45,.45,'#E3F2FD',0,.22,0,{parent:g2,m:.3,r:.3});box(.86,.03,.41,'#4FC3F7',0,.46,0,{parent:g2,e:'#4FC3F7',ei:.5,op:.7});},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.2);g2.add(p);MINI.cart(p);}],
    space:[function(g2){var p=new THREE.Group();p.scale.setScalar(2.4);g2.add(p);MINI.dish(p);},
      function(g2){var m=sph(.45,'#BDBDBD',0,1.4,0,{parent:g2,seg:20,e:'#BDBDBD',ei:.15});[[.2,.3,.35],[-.25,.1,.37],[.05,-.25,.38]].forEach(function(c){sph(.08,'#9E9E9E',c[0],1.4+c[1],c[2],{parent:g2});});decoAnim.push(function(t){g2.rotation.y=t*.2;g2.position.y=PLATE_Y+Math.sin(t*.8)*.08;});},
      function(g2){sph(.42,'#C1440E',0,1.4,0,{parent:g2,seg:20,e:'#C1440E',ei:.25});decoAnim.push(function(t){g2.rotation.y=-t*.15;g2.position.y=PLATE_Y+Math.sin(t*.7+1)*.08;});},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.6);p.position.y=.4;g2.add(p);MINI.planet(p,'#FFD166');}],
    robot:[function(g2){box(.4,.12,.4,'#455A64',0,.06,0,{parent:g2,m:.5});var arm=new THREE.Group();arm.position.y=.12;g2.add(arm);box(.12,.6,.12,'#FFB300',0,.3,0,{parent:arm,m:.3});var fore=new THREE.Group();fore.position.y=.6;arm.add(fore);box(.1,.45,.1,'#FFB300',0,.22,0,{parent:fore,m:.3});fore.rotation.z=.9;
        decoAnim.push(function(t){arm.rotation.y=Math.sin(t*.7)*1.2;fore.rotation.z=.7+Math.sin(t*1.3)*.4;});},
      function(g2){cyl(.06,.12,1.4,'#90A4AE',0,.7,0,{parent:g2,m:.5});var tp=sph(.1,'#39F3FF',0,1.45,0,{parent:g2,e:'#39F3FF',ei:1.5,noCast:true});decoAnim.push(function(t){tp.material.emissiveIntensity=1+Math.sin(t*5);});},
      function(g2){var tb=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.8,16),mat('#B388FF',{e:'#7C4DFF',ei:.6,op:.6}));tb.position.y=.45;g2.add(tb);box(.5,.06,.5,'#37474F',0,.03,0,{parent:g2});box(.5,.06,.5,'#37474F',0,.87,0,{parent:g2});decoAnim.push(function(t){tb.material.emissiveIntensity=.4+.3*Math.sin(t*2);});},
      function(g2){[-.3,0,.3].forEach(function(x){var r=new THREE.Group();r.position.x=x;r.scale.set(1,1.8,1);g2.add(r);MINI.rack(r);});}],
    park:[function(g2){var p=new THREE.Group();p.scale.setScalar(2.6);g2.add(p);MINI.minicarousel(p,'#E53935');},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.8);g2.add(p);MINI.miniferris(p,'#7C4DFF');},
      function(g2){var sp=new THREE.Group();g2.add(sp);var pts=[];for(var k=0;k<=24;k++){var a=k*.5;pts.push(new THREE.Vector3(Math.cos(a)*.3,1.3-k*.05,Math.sin(a)*.3));}
        var tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.06,6,false),mat('#29B6F6',{e:'#0288D1',ei:.2}));tb.castShadow=true;sp.add(tb);cyl(.04,.04,1.3,'#ECEFF1',0,.65,0,{parent:sp});
        var pl=cyl(.45,.45,.06,'#4FC3F7',.45,.04,.25,{parent:g2,e:'#4FC3F7',ei:.25,seg:20});box(.12,.06,.5,'#FFFFFF',.45,.05,.25,{parent:g2});},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.2);g2.add(p);MINI.shop(p,'#FF4081');var b=new THREE.Group();b.position.set(.5,0,.2);b.scale.setScalar(1.6);g2.add(b);MINI.balloon(b,'#FF5252');}],
    garden:[function(g2){var ar=new THREE.Mesh(new THREE.TorusGeometry(.45,.05,8,24,Math.PI),mat('#FFFFFF'));ar.position.y=.6;ar.castShadow=true;g2.add(ar);[-.45,.45].forEach(function(x){cyl(.05,.05,.6,'#FFFFFF',x,.3,0,{parent:g2});});
        for(var k=0;k<14;k++){var a=k/13*Math.PI;sph(.07,k%2?'#F06292':'#E91E63',Math.cos(a)*.45,.6+Math.sin(a)*.45,(k%3-1)*.05,{parent:g2,seg:8});}},
      function(g2){var p=new THREE.Group();p.scale.setScalar(2.4);g2.add(p);MINI.sunflower(p);var w=new THREE.Group();w.position.set(.55,0,.1);g2.add(w);cyl(.12,.18,.9,'#FFF3E0',0,.45,0,{parent:w,seg:8});var bl=new THREE.Group();bl.position.set(0,.85,.17);w.add(bl);
        for(var k=0;k<4;k++){var arm=new THREE.Group();arm.rotation.z=k*1.571;arm.add(box(.07,.42,.01,'#FFFFFF',0,.21,0,{noCast:true}));bl.add(arm);}decoAnim.push(function(t){bl.rotation.z=t*.8;});},
      function(g2){cyl(.55,.55,.04,'#4FC3F7',0,.02,0,{parent:g2,e:'#4FC3F7',ei:.25,seg:20});var br=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,16,Math.PI),mat('#D32F2F'));br.position.y=.05;g2.add(br);
        var fish=[sph(.05,'#FF9800',.2,.06,.1,{parent:g2}),sph(.05,'#FFFFFF',-.2,.06,-.1,{parent:g2})];decoAnim.push(function(t){fish.forEach(function(f,i){var a=t*.8+i*3;f.position.set(Math.cos(a)*.3,.06,Math.sin(a)*.3);});});},
      function(g2){var gh=box(.9,.6,.6,'#B3E5FC',0,.3,0,{parent:g2,op:.45,e:'#E1F5FE',ei:.2,noCast:true});var rf=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.92,4,1,false,0,Math.PI),mat('#B3E5FC',{op:.45}));rf.rotation.z=Math.PI/2;rf.position.y=.6;g2.add(rf);
        [[-.25,0],[0,.1],[.25,-.05]].forEach(function(p){var q=new THREE.Group();q.position.set(p[0],0,p[1]);g2.add(q);MINI.pot(q,['#E91E63','#FFD600','#AB47BC'][Math.abs(Math.round(p[0]*8))%3]);});}]
  };
  function buildLandmarks(){
    if(board.type!=='loop'||!board.zones)return;var th=o.theme||'island',L=LANDMARK[th];if(!L)return;
    for(var k=0;k<4;k++){var a=tileXZ(3+k*10),v=inward(3+k*10),x=a[0]*.62+v[0]*.2,z=a[1]*.62+v[1]*.2;var g2=grp(x,z);L[k](g2);}
  }
  anims.push(function(t){decoAnim.forEach(function(f){f(t);});});

  /* ---------- เอฟเฟกต์อนุภาค ---------- */
  function makePool(n,additive,size){
    var geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3);for(var i=0;i<n;i++)pos[i*3+1]=-999;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
    var t=canvasTex(64,64,function(x){if(additive){var gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);}else{x.fillStyle='#fff';x.fillRect(10,20,44,24);}});
    var pts=new THREE.Points(geo,new THREE.PointsMaterial({size:size,map:t,vertexColors:true,transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,alphaTest:additive?0:.4}));pts.frustumCulled=false;scene.add(pts);
    return {n:n,pos:pos,col:col,geo:geo,vel:new Float32Array(n*3),life:new Float32Array(n),max:new Float32Array(n),g:new Float32Array(n),base:new Float32Array(n*3),next:0,add:additive};
  }
  var sparks=makePool(800,true,.34),confetti=makePool(360,false,.2);
  function emit(pool,v,vx,vy,vz,hex,max,gr){var i=pool.next;pool.next=(pool.next+1)%pool.n;var c=C(hex);pool.pos[i*3]=v.x;pool.pos[i*3+1]=v.y;pool.pos[i*3+2]=v.z;pool.vel[i*3]=vx;pool.vel[i*3+1]=vy;pool.vel[i*3+2]=vz;pool.base[i*3]=c.r;pool.base[i*3+1]=c.g;pool.base[i*3+2]=c.b;pool.life[i]=0;pool.max[i]=max;pool.g[i]=gr;}
  function burst(v,n,type,colors){
    for(var i=0;i<n;i++){var a=Math.random()*6.283,b=(Math.random()-.5)*3.14,s=(type==='spark'?4.2:2.6)*(.4+Math.random());
      if(type==='confetti')emit(confetti,v,Math.cos(a)*s,2.5+Math.random()*4,Math.sin(a)*s,colors[i%colors.length],1.6+Math.random()*1.2,5);
      else if(type==='star')emit(sparks,v,Math.cos(a)*1.6,1.5+Math.random()*2.5,Math.sin(a)*1.6,colors[i%colors.length],.7+Math.random()*.5,4);
      else if(type==='dust')emit(sparks,v,Math.cos(a)*1.1,.5+Math.random(),Math.sin(a)*1.1,colors[0],.35,2);
      else emit(sparks,v,Math.cos(a)*Math.cos(b)*s,Math.sin(b)*s,Math.sin(a)*Math.cos(b)*s,colors[i%colors.length],.9+Math.random()*.7,1.6);}
  }
  function updatePool(pl,dt){for(var i=0;i<pl.n;i++){if(pl.max[i]<=0)continue;pl.life[i]+=dt;if(pl.life[i]>=pl.max[i]){pl.max[i]=0;pl.pos[i*3+1]=-999;continue;}var j=i*3;pl.vel[j+1]-=pl.g[i]*dt;pl.vel[j]*=.985;pl.vel[j+2]*=.985;pl.pos[j]+=pl.vel[j]*dt;pl.pos[j+1]+=pl.vel[j+1]*dt;pl.pos[j+2]+=pl.vel[j+2]*dt;
    var a=pl.add?1-pl.life[i]/pl.max[i]:1;pl.col[j]=pl.base[j]*a;pl.col[j+1]=pl.base[j+1]*a;pl.col[j+2]=pl.base[j+2]*a;}pl.geo.attributes.position.needsUpdate=true;pl.geo.attributes.color.needsUpdate=true;}
  S.burst=burst;
  S.fireworks=function(sfxNoise){var cols=['#FFD23F','#FF5D8F','#7FE9F5','#B6F26A','#FFFFFF','#FF9B6B'];for(var i=0;i<10;i++)(function(i){setTimeout(function(){burst(new THREE.Vector3((Math.random()-.5)*9*SC,3.5+Math.random()*3.5,(Math.random()-.5)*9*SC),70,'spark',[cols[i%cols.length],'#FFFFFF']);if(sfxNoise)sfxNoise();},i*280);})(i);};
  S.confetti=function(v){burst(v||new THREE.Vector3(0,2.2,0),120,'confetti',['#FFD23F','#FF5D8F','#7FE9F5','#B6F26A','#FFFFFF']);};
  var tmpV=new THREE.Vector3();
  S.floatText=function(v,dy,text,color,big){if(!v)return;tmpV.copy(v);tmpV.y+=dy;tmpV.project(camera);var d=document.createElement('div');d.className='float'+(big?' big':'');d.textContent=text;d.style.color=color;d.style.left=((tmpV.x*.5+.5)*W)+'px';d.style.top=((-tmpV.y*.5+.5)*H)+'px';stage.appendChild(d);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},1600);};
  S.V=function(x,y,z){return new THREE.Vector3(x,y,z);};

  /* ---------- ลูกเต๋า ---------- */
  var diceMeshes=[],dice=null,diceLight;
  function pipTex(n){return canvasTex(128,128,function(x){x.fillStyle='#12284A';x.fillRect(0,0,128,128);x.fillStyle='#FFFFFF';var r=22;x.beginPath();x.moveTo(r+5,5);x.arcTo(123,5,123,123,r);x.arcTo(123,123,5,123,r);x.arcTo(5,123,5,5,r);x.arcTo(5,5,123,5,r);x.closePath();x.fill();
    var PP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    x.fillStyle=n===1?'#E63946':'#12284A';PP[n].forEach(function(d){x.beginPath();x.arc(64+d[0]*32,64+d[1]*32,n===1?17:11.5,0,6.3);x.fill();});});}
  /* ลูกเต๋าอยู่ในฉากซ้อนด้านหน้าสุด ไม่ถูกอะไรบัง และหันแต้มเข้าหากล้องเสมอ */
  var diceScene=new THREE.Scene();diceScene.add(new THREE.HemisphereLight(0xffffff,0x8899aa,1));var dDir=new THREE.DirectionalLight(0xffffff,.7);diceScene.add(dDir);diceScene.add(dDir.target);
  var fwd=new THREE.Vector3(),rgt=new THREE.Vector3(),upv=new THREE.Vector3(),dctr=new THREE.Vector3(),Yax=new THREE.Vector3(0,1,0);
  (function(){var mats=[3,4,1,6,2,5].map(function(n){return new THREE.MeshStandardMaterial({map:pipTex(n),roughness:.35});});
    for(var i=0;i<3;i++){var m=new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.95),mats);m.visible=false;diceScene.add(m);diceMeshes.push(m);}
    diceLight=new THREE.PointLight(C('#FFF3B0'),0,7,2);diceLight.position.set(1,2.4,1);scene.add(diceLight);})();
  function faceQuat(v){var X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1),q=new THREE.Quaternion();
    if(v===6)q.setFromAxisAngle(X,Math.PI);else if(v===2)q.setFromAxisAngle(X,-Math.PI/2);else if(v===5)q.setFromAxisAngle(X,Math.PI/2);else if(v===3)q.setFromAxisAngle(Z,Math.PI/2);else if(v===4)q.setFromAxisAngle(Z,-Math.PI/2);
    return new THREE.Quaternion().setFromAxisAngle(Y,Math.PI/4+(Math.random()-.5)*.5).multiply(q);}
  S.rollDice=function(vals,hold){dice={vals:vals,n:vals.length,q:vals.map(faceQuat),axis:vals.map(function(){return new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();}),t0:now(),dur:1150,hold:hold||1500,done:false};};
  function updateDice(t){diceLight.intensity*=.93;if(!dice){diceMeshes.forEach(function(m){m.visible=false;});return;}var e=t-dice.t0,u=Math.min(1,e/dice.dur);if(e>dice.dur+dice.hold){dice=null;diceMeshes.forEach(function(m){m.visible=false;});S.focusHome();return;}
    camera.getWorldDirection(fwd);rgt.crossVectors(fwd,camera.up).normalize();upv.crossVectors(rgt,fwd).normalize();dctr.copy(camera.position).addScaledVector(fwd,9);
    dDir.position.copy(camera.position).addScaledVector(upv,4).addScaledVector(rgt,-2);dDir.target.position.copy(dctr);
    var qa=new THREE.Quaternion().setFromUnitVectors(Yax,fwd.clone().negate());
    if(u>=1&&!dice.done){dice.done=true;var tv=dctr.clone().addScaledVector(upv,1.15);S.floatText(tv,0,dice.vals.join(' + ')+(dice.n>1?' = '+dice.vals.reduce(function(a,b){return a+b;},0):''),'#FFD23F',true);}
    for(var i=0;i<3;i++){var m=diceMeshes[i];if(i>=dice.n){m.visible=false;continue;}m.visible=true;var off=(i-(dice.n-1)/2)*1.25,s=(1-u)*(i%2?1:-1)*3.2,bz=Math.abs(Math.cos(u*Math.PI*2.5))*(1-u)*2.2;
      m.position.copy(dctr).addScaledVector(rgt,off+s).addScaledVector(upv,bz-.1);m.quaternion.copy(qa).multiply(dice.q[i]).multiply(new THREE.Quaternion().setFromAxisAngle(dice.axis[i],(1-u)*(1-u)*15));}}
  S.diceBusy=function(){return !!dice;};

  /* ---------- ลุ้นโชค: หีบสมบัติ การ์ด เหรียญ ลูกเต๋า ลูกบอล (อยู่ในฉากซ้อนด้านหน้า ทุกคนเห็นกลางจอ) ---------- */
  var luck=null,luckG=new THREE.Group(),LK={};luckG.visible=false;diceScene.add(luckG);
  var lkLight=new THREE.PointLight(C('#FFE9A8'),0,12,2);lkLight.position.set(0,1.5,2.5);luckG.add(lkLight);
  function wrapLines(x,txt,maxW){var segs;try{segs=Array.from(new Intl.Segmenter('th',{granularity:'word'}).segment(txt)).map(function(s){return s.segment;});}catch(e){segs=txt.split('');}
    for(var j=segs.length-2;j>=0;j--){if(/^[(\[]+$/.test(segs[j])){segs[j]+=segs[j+1];segs.splice(j+1,1);}}
    var lines=[],cur='';segs.forEach(function(s){if(x.measureText(cur+s).width>maxW&&cur){lines.push(cur.trim());cur=s.trimStart?s.trimStart():s;}else cur+=s;});if(cur.trim())lines.push(cur.trim());return lines;}
  function cardFront(txt){return canvasTex(384,528,function(x,w,h){x.fillStyle='#FFFFFF';x.fillRect(0,0,w,h);x.strokeStyle='#7B1FA2';x.lineWidth=18;x.strokeRect(9,9,w-18,h-18);
    x.fillStyle='#7B1FA2';x.fillRect(9,9,w-18,92);x.fillStyle='#FFFFFF';x.font='700 44px Mitr, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('การ์ดเสี่ยงโชค',w/2,56);
    x.fillStyle='#4A148C';var fs=40,lines;do{x.font='600 '+fs+'px Mitr, sans-serif';lines=wrapLines(x,txt,w-60);fs-=3;}while(lines.length*fs*1.3>h-150&&fs>20);
    var lh=(fs+3)*1.3,y0=110+(h-110-lines.length*lh)/2+lh/2;lines.forEach(function(l,i){x.fillText(l,w/2,y0+i*lh);});});}
  function cardBack(){return canvasTex(384,528,function(x,w,h){var gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#9C27B0');gr.addColorStop(1,'#4A148C');x.fillStyle=gr;x.fillRect(0,0,w,h);
    x.strokeStyle='#FFD23F';x.lineWidth=12;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#FFD23F';x.font='700 220px Mitr, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',w/2,h/2+10);});}
  function coinFace(txt,dark){return canvasTex(256,256,function(x,w){var gr=x.createRadialGradient(100,90,10,128,128,128);gr.addColorStop(0,'#FFF3B0');gr.addColorStop(.6,dark?'#E0A800':'#FFC928');gr.addColorStop(1,'#B07800');x.fillStyle=gr;x.fillRect(0,0,w,w);
    x.strokeStyle='#8A5A00';x.lineWidth=10;x.beginPath();x.arc(128,128,104,0,6.3);x.stroke();x.fillStyle='#6B4300';x.font='700 '+(txt.length>3?74:92)+'px Mitr, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,134);});}
  function coinTex(txt,dark,rot){var t=coinFace(txt,dark);t.center.set(.5,.5);t.rotation=rot;return t;}
  function lkBuild(k){
    if(LK[k])return LK[k];var gp=new THREE.Group(),o={g:gp};
    var lm=function(col,e){return new THREE.MeshStandardMaterial({color:C(col),roughness:.35,metalness:e?.4:0,emissive:C(e||'#000000'),emissiveIntensity:e?.25:0});};
    if(k==='chest'){var m=MODELS['chest'].clone(true),b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),s=1.3/Math.max(sz.x,sz.y,sz.z);m.scale.setScalar(s);
      var c0=b.getCenter(new THREE.Vector3());m.position.set(-c0.x*s,-c0.y*s,-c0.z*s);var piv=new THREE.Group();piv.add(m);piv.rotation.set(.42,-.5,0);gp.add(piv);
      o.mixer=new THREE.AnimationMixer(m);var oc=THREE.AnimationClip.findByName(CLIPS['chest']||[],'open');if(oc){o.open=o.mixer.clipAction(oc);o.open.setLoop(THREE.LoopOnce);o.open.clampWhenFinished=true;}o.piv=piv;
      o.coins=[];var cg=new THREE.CylinderGeometry(.16,.16,.04,20);cg.rotateX(Math.PI/2);for(var i=0;i<14;i++){var cm=new THREE.Mesh(cg,lm('#FFC928','#FFB300'));cm.visible=false;gp.add(cm);o.coins.push({m:cm,v:new THREE.Vector3(),r:Math.random()*6});}}
    else if(k==='card'){o.back=cardBack();var bm=new THREE.MeshStandardMaterial({map:o.back,roughness:.5}),fm=new THREE.MeshStandardMaterial({map:o.back,roughness:.5}),em=lm('#4A148C');
      o.fm=fm;o.mesh=new THREE.Mesh(new THREE.BoxGeometry(1.75,2.4,.05),[em,em,em,em,fm,bm]);gp.add(o.mesh);}
    else if(k==='coin'){var g2=new THREE.CylinderGeometry(.85,.85,.13,48);g2.rotateX(Math.PI/2);var side=lm('#D9A400','#B07800');
      o.mesh=new THREE.Mesh(g2,[side,new THREE.MeshStandardMaterial({map:coinTex('หัว',false,Math.PI/2),roughness:.3,metalness:.3}),new THREE.MeshStandardMaterial({map:coinTex('ก้อย',true,-Math.PI/2),roughness:.3,metalness:.3})]);gp.add(o.mesh);}
    else if(k==='die'){var mats=[3,4,1,6,2,5].map(function(n){return new THREE.MeshStandardMaterial({map:pipTex(n),roughness:.35});});o.mesh=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),mats);gp.add(o.mesh);}
    else if(k==='ball'){var bag=new THREE.Group(),bm2=lm('#8D6E63');var body=new THREE.Mesh(new THREE.SphereGeometry(.75,24,18),bm2);body.scale.set(1,.9,1);bag.add(body);
      var neck=new THREE.Mesh(new THREE.CylinderGeometry(.26,.4,.3,20),bm2);neck.position.y=.72;bag.add(neck);var tie=new THREE.Mesh(new THREE.TorusGeometry(.27,.06,8,20),lm('#FFD23F'));tie.rotation.x=Math.PI/2;tie.position.y=.69;bag.add(tie);
      bag.position.y=-.7;gp.add(bag);o.bag=bag;o.ballM=lm('#9E9E9E');o.ball=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),o.ballM);o.ball.visible=false;gp.add(o.ball);}
    gp.visible=false;luckG.add(gp);LK[k]=o;return o;}
  S.luckGo=function(k){if(!ready)return;var o=lkBuild(k);Object.keys(LK).forEach(function(n){LK[n].g.visible=n===k;});luck={k:k,o:o,t0:now(),res:null};luckG.visible=true;
    o.g.scale.setScalar(.01);o.g.rotation.set(0,0,0);o.g.position.set(0,0,0);if(o.open)o.open.stop();if(o.coins)o.coins.forEach(function(c){c.m.visible=false;});
    if(k==='card'){o.fm.map=o.back;o.fm.needsUpdate=true;o.mesh.rotation.set(0,Math.PI,0);}if(k==='ball'){o.ball.visible=false;}};
  /* res: {card:text} | {lv} | {v: true/false/1-6} ; text = ข้อความผลลัพธ์ลอยขึ้น */
  S.luckRes=function(k,res,text,color){if(!ready)return;if(!luck||luck.k!==k)S.luckGo(k);var o=luck.o;luck.res=res||{};luck.t1=now();luck.text=text;luck.color=color||'#FFD23F';luck.shown=false;
    if(k==='card'){if(o.front)o.front.dispose();o.front=cardFront(String(res.card||''));o.fm.map=o.front;o.fm.needsUpdate=true;}
    if(k==='chest'&&o.open)o.open.reset().play();
    if(k==='chest')o.coins.forEach(function(c,i){c.m.visible=i<4+4*(res.lv||0);c.m.position.set(0,.2,0);var a=Math.random()*6.283;c.v.set(Math.cos(a)*1.6*Math.random(),3+Math.random()*2.5,.6+Math.random());});
    if(k==='ball'){o.ballM.color.copy(C(res.v?'#E53935':'#1E88E5'));o.ballM.emissive.copy(C(res.v?'#E53935':'#1E88E5'));o.ballM.emissiveIntensity=.25;o.ball.visible=true;o.ball.position.set(0,-.2,.2);}
    if(k==='die'){luck.q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2).multiply(faceQuat(res.v||1));}};
  S.luckBusy=function(){return !!luck;};
  function updateLuck(t,dt){if(!luck){luckG.visible=false;lkLight.intensity=0;return;}var o=luck.o,e=(t-luck.t0)/1000,r=luck.res?(t-luck.t1)/1000:-1;
    if((!luck.res&&e>9)||r>2.6){luck=null;luckG.visible=false;return;}
    camera.getWorldDirection(fwd);luckG.quaternion.copy(camera.quaternion);luckG.position.copy(camera.position).addScaledVector(fwd,9);
    var sIn=Math.min(1,e/.35),pop=sIn<1?(1-Math.pow(1-sIn,3))*(1+.25*Math.sin(sIn*Math.PI)):1,sOut=r>2.2?Math.max(.01,1-(r-2.2)/.4):1;o.g.scale.setScalar(Math.max(.01,pop*sOut));lkLight.intensity=r>=0?Math.max(0,2.2-r*.8):.6;
    var k=luck.k,go=r<0,sh=go?Math.min(1,e/.6):0;
    if(k==='chest'){o.mixer.update(dt);o.piv.position.x=go?Math.sin(e*38)*.06*sh:0;o.piv.rotation.z=go?Math.sin(e*31)*.07*sh:0;o.g.position.y=go?Math.abs(Math.sin(e*9))*.12*sh:0;
      if(r>=0)o.coins.forEach(function(c){if(!c.m.visible)return;var rr=Math.max(0,r-.25);if(rr<=0)return;c.m.position.set(c.v.x*rr,.2+c.v.y*rr-4.5*rr*rr,c.v.z*rr);c.m.rotation.y=c.r+rr*12;});}
    else if(k==='card'){if(go){o.mesh.rotation.y=Math.PI+Math.sin(e*7)*.12;o.g.position.y=Math.sin(e*5)*.08;}else{var f=Math.min(1,r/.55),ef=1-Math.pow(1-f,3);o.mesh.rotation.y=Math.PI*(1-ef);o.g.position.y=Math.sin(f*Math.PI)*.35;}}
    else if(k==='coin'){if(go){o.mesh.rotation.x=e*16;o.g.position.y=.3+Math.abs(Math.sin(e*4))*.5;}else{var f2=Math.min(1,r/.7),tgt=luck.res.v?0:Math.PI,base=Math.ceil(o.mesh.rotation.x/(2*Math.PI))*2*Math.PI;if(luck.fx0==null){luck.fx0=o.mesh.rotation.x;luck.fx1=base+2*Math.PI+tgt;}
      o.mesh.rotation.x=luck.fx0+(luck.fx1-luck.fx0)*(1-Math.pow(1-f2,3));o.g.position.y=f2<1?.3*(1-f2)+Math.abs(Math.sin(f2*Math.PI*2))*.25*(1-f2):0;}}
    else if(k==='die'){if(go){o.mesh.rotation.x=e*9;o.mesh.rotation.y=e*7;o.g.position.y=Math.abs(Math.sin(e*6))*.4;}else{var f3=Math.min(1,r/.5);if(!luck.q0)luck.q0=o.mesh.quaternion.clone();o.mesh.quaternion.copy(luck.q0).slerp(luck.q,1-Math.pow(1-f3,3));o.g.position.y=(1-f3)*.4;}}
    else if(k==='ball'){o.bag.rotation.z=go?Math.sin(e*20)*.12*sh:0;o.bag.position.x=go?Math.sin(e*26)*.05*sh:0;if(!go){var f4=Math.min(1,r/.6);o.ball.position.y=-.3+Math.sin(f4*Math.PI*.5)*1.25;o.ball.position.z=.2+f4*.8;}}
    if(!go&&!luck.shown&&r>.55){luck.shown=true;if(luck.text){var tv=luckG.position.clone().addScaledVector(camera.up,1.75);S.floatText(tv,0,luck.text,luck.color,true);}}
  }

  /* ---------- เหรียญบินระหว่างหมาก/ช่อง (จ่ายค่าผ่านทาง ซื้อที่ดิน) ---------- */
  var flyCoins=[],coinGeo=new THREE.CylinderGeometry(.14,.14,.035,18),coinMat=new THREE.MeshStandardMaterial({color:C('#FFC928'),emissive:C('#FFB300'),emissiveIntensity:.35,metalness:.4,roughness:.3});
  S.coinFlow=function(a,b,n,onHit){if(!ready||!a||!b)return 0;n=Math.max(3,Math.min(14,n||6));var d=a.distanceTo(b),dur=Math.min(1100,520+d*60),t0=now();
    for(var i=0;i<n;i++){var m=flyCoins.filter(function(c){return !c.on;})[0];if(!m){m={mesh:new THREE.Mesh(coinGeo,coinMat)};m.mesh.castShadow=true;scene.add(m.mesh);flyCoins.push(m);}
      m.on=true;m.mesh.visible=false;m.a=a.clone().add(new THREE.Vector3((Math.random()-.5)*.3,.6,(Math.random()-.5)*.3));m.b=b.clone().add(new THREE.Vector3((Math.random()-.5)*.25,.5,(Math.random()-.5)*.25));m.t0=t0+i*75;m.dur=dur;m.h=1+d*.18;m.hit=onHit;m.last=i===n-1;}
    return n*75+dur;};
  function updateCoins(t){flyCoins.forEach(function(c){if(!c.on)return;var u=(t-c.t0)/c.dur;if(u<0){c.mesh.visible=false;return;}if(u>=1){c.on=false;c.mesh.visible=false;burst(c.b,4,'star',['#FFD23F','#FFF3B0']);if(c.hit)c.hit(c.last);return;}
    c.mesh.visible=true;c.mesh.position.lerpVectors(c.a,c.b,u);c.mesh.position.y+=Math.sin(Math.PI*u)*c.h;c.mesh.rotation.x=u*14;c.mesh.rotation.z=u*6;});}


  /* ---------- ตัวหมาก ---------- */
  var toks={},ringGeo=new THREE.CylinderGeometry(.3,.3,.05,24),gemGeo=new THREE.OctahedronGeometry(.13),HATG={gem:gemGeo,ball:new THREE.SphereGeometry(.12,16,12),box:new THREE.BoxGeometry(.19,.19,.19),cone:new THREE.ConeGeometry(.13,.26,16),ring:new THREE.TorusGeometry(.11,.045,10,24)},tagK=1,activeId=null,beam;
  var OFF9=[[0,0],[-.26,-.26],[.26,.26],[.26,-.26],[-.26,.26],[0,.3],[0,-.3],[.3,0],[-.3,0]];
  beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.75,3.4,24,1,true),new THREE.MeshBasicMaterial({color:C('#FFF3B0'),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.visible=false;scene.add(beam);
  function tagTex(name,color){return canvasTex(256,84,function(x){x.fillStyle=color;x.strokeStyle='#12284A';x.lineWidth=7;var r=30;x.beginPath();x.moveTo(r+4,4);x.arcTo(252,4,252,80,r);x.arcTo(252,80,4,80,r);x.arcTo(4,80,4,4,r);x.arcTo(4,4,252,4,r);x.closePath();x.fill();x.stroke();
    var fs=44;x.font='600 '+fs+'px Mitr, sans-serif';while(x.measureText(name).width>226&&fs>20){fs-=3;x.font='600 '+fs+'px Mitr, sans-serif';}x.textAlign='center';x.textBaseline='middle';x.fillStyle='#FFFFFF';x.lineWidth=6;x.strokeText(name,128,45);x.fillText(name,128,45);});}
  function anim(t,name,once){var a=t.acts[name];if(!a||(!once&&t.cur===name))return;a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=false;a.fadeIn(.12).play();if(t.curAct&&t.curAct!==a)t.curAct.fadeOut(.12);t.curAct=a;t.cur=name;}
  function makeToken(pc){
    var gp=new THREE.Group(),t={id:pc.id,name:pc.name,color:pc.color,hat:pc.hat||'gem',disp:pc.pos,target:pc.pos,to:null,ht0:0,hdur:1,land:0,shake:0,hold:0,walking:false,idx:pc.idx||0,obj:gp,acts:{},cur:null,curAct:null,place:null};
    var ring=new THREE.Mesh(ringGeo,new THREE.MeshStandardMaterial({color:C(pc.color),roughness:.4,emissive:C(pc.color),emissiveIntensity:.35}));ring.position.y=.03;ring.receiveShadow=true;gp.add(ring);
    var o=MODELS['character-soldier'].clone(true),b=new THREE.Box3().setFromObject(o),s=.86/(b.max.y-b.min.y);o.scale.setScalar(s);o.position.y=-b.min.y*s+.05;gp.add(o);
    var gem=new THREE.Mesh(HATG[pc.hat]||gemGeo,new THREE.MeshStandardMaterial({color:C(pc.color),emissive:C(pc.color),emissiveIntensity:.6,roughness:.2,flatShading:true}));gem.position.y=1.18;gp.add(gem);
    var tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(pc.name,pc.color),depthTest:false,transparent:true}));tag.position.y=1.55;tag.renderOrder=10;gp.add(tag);
    t.mixer=new THREE.AnimationMixer(o);CLIPS['character-soldier'].forEach(function(c){t.acts[c.name]=t.mixer.clipAction(c);});t.mixer.addEventListener('finished',function(){anim(t,'idle');});
    t.body=o;t.gem=gem;t.tag=tag;t.ring=ring;scene.add(gp);anim(t,'idle');return t;
  }
  function tokPos(t){
    if(t.place)return t.place.clone();
    var a=tileXZ(t.disp),x=a[0],z=a[1],h=0;if(t.to!==null){var b=tileXZ(t.to),u=Math.min(1,(now()-t.ht0)/t.hdur);x=a[0]+(b[0]-a[0])*u;z=a[1]+(b[1]-a[1])*u;h=Math.sin(Math.PI*u)*.75;}
    var o=OFF9[t.idx%OFF9.length];return new THREE.Vector3(x+o[0],TOP+h,z+o[1]);}
  S.tokenPos=function(id){var t=toks[id];return t?tokPos(t):null;};
  S.tilePos=function(i){var a=tileXZ(i);return new THREE.Vector3(a[0],TOP,a[1]);};
  S.anim=function(id,name){var t=toks[id];if(t)anim(t,name,true);};
  S.shake=function(id){var t=toks[id];if(t){t.shake=now();anim(t,'emote-no',true);}};
  S.hold=function(id,ms){var t=toks[id];if(t)t.hold=now()+ms;};
  S.setActive=function(id){activeId=id;};
  var followId;S.setFollow=function(id){followId=id;};
  S.isWalking=function(){return Object.keys(toks).some(function(i){return toks[i].walking;});};
  async function walk(t,opts){
    t.walking=true;while(now()<t.hold)await sleep(100);var follow=followId===undefined?Object.keys(toks).length<=8:followId===t.id;
    while(t.disp!==t.target&&toks[t.id]===t){var nx=N&&opts.wrap?(t.disp+1)%N:t.disp+1;t.to=nx;t.ht0=now();t.hdur=240;anim(t,'jump',true);await sleep(245);t.disp=t.to;t.to=null;t.land=now();
      var gi=((t.disp%N)+N)%N;glow[gi]=1;if(opts.onStep)opts.onStep(t.disp);burst(tokPos(t),6,'dust',['#FFFFFF']);if(follow)S.focusTile(t.disp,.5);if(!opts.wrap&&t.disp>t.target)break;}
    t.walking=false;if(opts.onArrive)opts.onArrive(t);
    if(follow)setTimeout(function(){if(!dice&&!(followId===undefined&&S.isWalking()))S.focusHome();},900);
  }
  /* list: [{id,name,color,pos,idx}] ; opts: {wrap:bool, onStep, onArrive} */
  S.syncTokens=function(list,opts){
    if(!ready)return;opts=opts||{};var seen={};tagK=list.length>24?.6:(list.length>12?.78:1);
    list.forEach(function(pc){seen[pc.id]=1;var t=toks[pc.id];if(t&&!t.walking&&(t.color!==pc.color||t.hat!==(pc.hat||'gem')||t.name!==pc.name)){var dp=t.disp;scene.remove(t.obj);t=toks[pc.id]=makeToken({id:pc.id,name:pc.name,color:pc.color,hat:pc.hat,pos:dp,idx:pc.idx});}
      if(!t){t=toks[pc.id]=makeToken(pc);t.arrivedOnce=opts.goal&&pc.pos>=opts.goal;}
      t.idx=pc.idx||0;t.target=pc.pos;t.out=!!pc.out;t.obj.visible=!pc.out;
      if(pc.place){t.place=pc.place;return;}
      if(!opts.wrap&&pc.pos<t.disp&&!t.walking){t.disp=pc.pos;}
      if(t.disp!==pc.pos&&!t.walking){if(opts.wrap||pc.pos>t.disp)walk(t,opts);else t.disp=pc.pos;}});
    Object.keys(toks).forEach(function(id){if(!seen[id]){scene.remove(toks[id].obj);delete toks[id];}});
  };
  function updateTokens(t,dt){
    var ids=Object.keys(toks),many=ids.length>14;
    ids.forEach(function(id){var k=toks[id];k.obj.position.copy(tokPos(k));
      var shk=(t-k.shake<500)?Math.sin((t-k.shake)/28)*.07:0;k.body.position.x=shk;var ty=Math.PI/4;if(k.to!==null){var a=tileXZ(k.disp),b=tileXZ(k.to);ty=Math.atan2(b[0]-a[0],b[1]-a[1]);}
      var d=ty-k.body.rotation.y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;k.body.rotation.y+=d*.25;
      var ld=t-k.land,sq=(k.to===null&&ld<220)?1-.25*Math.sin(Math.PI*ld/220):1;k.body.scale.y=k.body.scale.x*sq;
      k.gem.rotation.y=t/400;k.gem.position.y=1.18+Math.sin(t/300+k.idx)*.05;var isA=activeId===id,s=(isA?1.35:1)*tagK;k.tag.scale.set(1.05*s,.345*s,1);k.tag.position.y=isA?1.68:1.5+(many?(k.idx%3)*.18:0);k.gem.scale.setScalar(isA?1.6:1);
      if(!(lite&&many&&k.to===null&&k.cur==='idle'))k.mixer.update(dt);});
    if(activeId&&toks[activeId]&&toks[activeId].obj.visible){beam.visible=true;beam.position.copy(toks[activeId].obj.position);beam.position.y+=1.7;beam.material.opacity=.2+.08*Math.sin(t/150);}else beam.visible=false;
  }

  /* ---------- สิ่งก่อสร้าง (เศรษฐี) ---------- */
  var builds={},propsInit=false;
  function house(col,s){var gp=new THREE.Group();box(.22*s,.2*s,.22*s,'#FFFFFF',0,.1*s,0,{parent:gp});var roof=new THREE.Mesh(new THREE.ConeGeometry(.19*s,.16*s,4),mat(col));roof.position.y=.28*s;roof.rotation.y=Math.PI/4;roof.castShadow=true;gp.add(roof);return gp;}
  function hotel(col){var gp=new THREE.Group();box(.5,.62,.34,'#FFFFFF',0,.31,0,{parent:gp});box(.54,.08,.38,col,0,.66,0,{parent:gp});box(.5,.06,.36,col,0,.2,0,{parent:gp});box(.5,.06,.36,col,0,.42,0,{parent:gp});
    var st=new THREE.Mesh(new THREE.OctahedronGeometry(.08),mat('#FFD23F',{e:'#FFD23F',ei:.6}));st.position.y=.82;gp.add(st);gp.userData.star=st;return gp;}
  S.setProps=function(map){
    Object.keys(builds).forEach(function(k){if(!map[k]){scene.remove(builds[k].g);delete builds[k];}});
    Object.keys(map).forEach(function(k){var d=map[k],key=d.color+'|'+d.lvl+'|'+(d.flag?1:0),b=builds[k];if(b&&b.key===key)return;if(b)scene.remove(b.g);
      var i=+k,xz=tileXZ(i),nn=tileN(i),gp=new THREE.Group();gp.position.set(xz[0],TOP,xz[1]);gp.rotation.y=Math.atan2(nn[0],nn[1]);var side=[0,1],oz=WAVE?TH2+.19:.42;
      var flag=box(.86,.06,WAVE?.3:.12,d.color,0,.02,oz,{parent:gp,e:d.color,ei:.4}),hz=WAVE?TH2+.19:0;
      if(d.flag){cyl(.035,.035,1,'#FFFFFF',0,.5,hz,{parent:gp});var fl=box(.42,.26,.04,d.color,.22,.84,hz,{parent:gp,e:d.color,ei:.35});fl.rotation.y=Math.PI/4;sph(.06,'#FFD23F',0,1.02,hz,{parent:gp});}
      else if(d.lvl>=4){var ht=hotel(d.color);ht.position.z=hz;if(WAVE)ht.scale.setScalar(.75);gp.add(ht);}else{for(var h=0;h<d.lvl;h++){var hs=house(d.color,WAVE?.85:1);hs.position.set(-.25+h*.25,WAVE?.05:0,hz);gp.add(hs);}}
      var drop=propsInit&&!b;gp.scale.setScalar(.01);scene.add(gp);builds[k]={g:gp,key:key,t0:now()+(drop?450:0),drop:drop,i:i,col:d.color};if(b)burst(new THREE.Vector3(xz[0],.9,xz[1]),26,'star',['#FFD23F','#FFFFFF',d.color]);});
    propsInit=true;
  };
  function updateBuilds(t){Object.keys(builds).forEach(function(k){var b=builds[k];
    /* ซื้อที่ดินใหม่: ธงและบ้านหล่นลงมาจากด้านบน แล้วช่องเรืองแสงสีของเจ้าของ */
    if(b.drop){var ud=(t-b.t0)/650;if(ud<0){b.g.scale.setScalar(.01);return;}ud=Math.min(1,ud);var bo=ud<.7?ud/.7:1-Math.sin((ud-.7)/.3*Math.PI)*.12;b.g.position.y=TOP+(1-Math.min(1,bo))*2.2;b.g.scale.setScalar(.7+.3*Math.min(1,ud*1.4));
      if(ud>=.7&&!b.landed){b.landed=true;var xz=tileXZ(b.i);burst(new THREE.Vector3(xz[0],TOP+.3,xz[1]),34,'star',[b.col,'#FFFFFF','#FFD23F']);burst(new THREE.Vector3(xz[0],TOP+.1,xz[1]),14,'dust',['#FFFFFF']);S.glowTile(b.i);}
      if(ud>=1)b.drop=false;return;}
    var u=Math.min(1,Math.max(0,(t-b.t0)/450)),s=u<1?(1-Math.pow(1-u,3))*(1+.25*Math.sin(u*Math.PI)):1;b.g.scale.setScalar(Math.max(.01,s));b.g.children.forEach(function(c){if(c.userData.star)c.userData.star.rotation.y=t/300;});});}

  /* ---------- ช่องยึดดินแดน ---------- */
  S.setCells=function(list){list.forEach(function(d,i){var c=cells[i];if(!c)return;var key=d?d.color:null;if(c.owner===key)return;var had=c.owner;c.owner=key;
    if(c.block){scene.remove(c.block);c.block=null;}
    if(key){var xz=gridXZ(i),gp=new THREE.Group();gp.position.set(xz[0],TOP,xz[1]);var bl=box(.82,.36,.82,key,0,.18,0,{parent:gp,e:key,ei:.18});
      var pole=cyl(.025,.025,.6,'#ECEFF1',.3,.6,.3,{parent:gp});var fl=box(.02,.18,.28,key,.3,.8,.16,{parent:gp,e:key,ei:.4});gp.userData.fl=fl;gp.scale.set(1,.01,1);scene.add(gp);c.block=gp;c.t0=now();
      burst(new THREE.Vector3(xz[0],.9,xz[1]),had?40:24,had?'spark':'star',[key,'#FFFFFF','#FFD23F']);}});};
  function updateCells(t){cells.forEach(function(c,i){if(!c.block)return;var u=Math.min(1,(t-c.t0)/420),s=u<1?(1-Math.pow(1-u,3))*(1+.3*Math.sin(u*Math.PI)):1;c.block.scale.set(1,Math.max(.01,s),1);c.block.userData.fl.rotation.y=Math.sin(t/400+i)*.3;});}
  S.cellPos=function(i){var xz=gridXZ(i);return new THREE.Vector3(xz[0],TOP+.4,xz[1]);};

  /* ---------- แท่นคะแนน (แข่งจับเวลา) ---------- */
  var pillars={};
  S.setPillars=function(list,max){
    var n=list.length,seen={};max=Math.max(1,max);
    list.forEach(function(p,i){seen[p.id]=1;var pl=pillars[p.id];var ang=(i-(n-1)/2)*.38,R=3.2,x=Math.sin(ang)*R-.6,z=Math.cos(ang)*R-.6;
      if(!pl){var col=box(.7,1,.7,p.color,x,0,z,{e:p.color,ei:.15});col.userData.h=.05;pl=pillars[p.id]={col:col,h:.05};}
      pl.target=.2+3.4*p.score/max;pl.x=x;pl.z=z;pl.rank=i;
      var tk=toks[p.id];if(tk){tk.place=new THREE.Vector3(x,TOP+pl.h,z);}});
    Object.keys(pillars).forEach(function(id){if(!seen[id]){scene.remove(pillars[id].col);delete pillars[id];}});
  };
  function updatePillars(){Object.keys(pillars).forEach(function(id){var p=pillars[id];p.h+=(p.target-p.h)*.08;p.col.scale.y=p.h;p.col.position.set(p.x,.46+p.h/2-.5+.5,p.z);p.col.position.y=.46+p.h/2;
    var tk=toks[id];if(tk){tk.place=new THREE.Vector3(p.x,.46+p.h,p.z);}});}

  /* ---------- หีบสมบัติ ถ้วยรางวัล ---------- */
  var chest=null,chestMixer=null,chestOpen=null,trophy=null;
  S.addChest=function(i){var xz=tileXZ(i);chest=inst('chest',.72,xz[0],xz[1],Math.PI/4,TOP);chestMixer=new THREE.AnimationMixer(chest.userData.model);var oc=THREE.AnimationClip.findByName(CLIPS['chest'],'open');if(oc){chestOpen=chestMixer.clipAction(oc);chestOpen.setLoop(THREE.LoopOnce);chestOpen.clampWhenFinished=true;}};
  S.celebrate=function(at,sfxNoise){var v=at||new THREE.Vector3(0,TOP,0);if(chestOpen)chestOpen.reset().play();if(!trophy){trophy=inst('trophy',.8,v.x,v.z,0,TOP+1.2);}trophy.position.x=v.x;trophy.position.z=v.z;trophy.visible=true;
    S.fireworks(sfxNoise);S.confetti(new THREE.Vector3(v.x,2.2,v.z));};
  S.resetCelebrate=function(){if(trophy)trophy.visible=false;if(chestOpen)chestOpen.stop();};

  /* ---------- กล้อง ---------- */
  var DIR=new THREE.Vector3(1,.92,1).normalize(),cam={t:new THREE.Vector3(),d:30,az:Math.PI/4},camT={t:new THREE.Vector3(),d:30,az:Math.PI/4},home=null,userAz=0;
  /* มุมกล้องรอบกระดาน: กล้องอยู่ด้านนอกของจุดที่ดู (อ่านชื่อช่องได้ตรง) บวกมุมที่ผู้ใช้ลากหมุนเอง */
  function nearAz(a){while(a-cam.az>Math.PI)a-=2*Math.PI;while(a-cam.az<-Math.PI)a+=2*Math.PI;return a;}
  function aimAz(x,z){if(Math.abs(x)+Math.abs(z)<1)return;camT.az=nearAz(Math.atan2(z,x)+userAz);}
  S.rotateBy=function(d){userAz+=d;cam.az+=d;camT.az+=d;};
  S.resetRotate=function(){camT.az=nearAz(camT.az-userAz);userAz=0;S.focusHome();};
  (function(){var dn=null,lastTap=0;
    canvas.addEventListener('pointerdown',function(e){dn={x:e.clientX,y:e.clientY,id:e.pointerId,mv:false};});
    canvas.addEventListener('pointermove',function(e){if(!dn||dn.id!==e.pointerId)return;var dx=e.clientX-dn.x;if(!dn.mv&&Math.abs(dx)<6)return;if(!dn.mv&&Math.abs(e.clientY-dn.y)>Math.abs(dx)*1.2){dn=null;return;}dn.mv=true;dn.x=e.clientX;S.rotateBy(-dx*Math.PI/Math.max(240,W*.9));});
    function up(e){if(dn&&!dn.mv&&e.type==='pointerup'){var tn=now();if(tn-lastTap<320)S.resetRotate();lastTap=tn;}dn=null;}
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',function(){dn=null;});})();
  function layout(){var r=stage.getBoundingClientRect();W=Math.max(200,r.width);H=Math.max(200,r.height);renderer.setPixelRatio(Math.min(lite?1:1.75,g.devicePixelRatio||1));renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix();
    fitDist(false);applyInset(true);if(!dice)S.focusHome();}
  /* เว้นพื้นที่ด้านซ้ายให้หน้าต่างโจทย์ของจอฉาย: เลื่อนภาพกระดานไปอยู่กลางพื้นที่ที่เหลือ และย่อให้พอดี ไม่ให้หน้าต่างบังกระดาน */
  var inset=0,insetT=0;
  function fitDist(keep){var effW=Math.max(200,W-insetT),vf=camera.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*effW/H),k=board.type==='grid'?(board.n+3)/11:SC,nd=Math.max(9.3*k/Math.tan(hf),6.6*k/Math.tan(vf))*1.04;
    if(keep&&DIST){var r=nd/DIST;camT.d*=r;}DIST=nd;}
  function applyInset(force){if(!force&&Math.abs(insetT-inset)<.5)return;inset+=(insetT-inset)*(force?1:.1);if(Math.abs(insetT-inset)<.5)inset=insetT;
    if(inset<.5)camera.clearViewOffset();else camera.setViewOffset(W,H,-inset/2,0,W,H);}
  S.setInset=function(px){px=Math.max(0,Math.round(px||0));if(px>W*.62)px=0;if(Math.abs(px-insetT)<4)return;insetT=px;fitDist(true);};
  S.focusCenter=function(k){camT.t.set(0,0,0);camT.d=DIST*(k||1);};
  S.focusTile=function(i,z){var a=board.type==='grid'?gridXZ(i):tileXZ(i);camT.t.set(a[0]*.9,.4,a[1]*.9);camT.d=DIST*(z+.12);aimAz(a[0],a[1]);};
  S.focusPoint=function(v,z){camT.t.set(v.x*.9,.4,v.z*.9);camT.d=DIST*(z||.6);aimAz(v.x,v.z);};
  S.setHome=function(fn){home=fn;};
  S.focusHome=function(){if(home&&home())return;S.focusCenter(1);};
  S.setLite=function(v){lite=v;sun.castShadow=!v;layout();};

  /* ---------- ของตกแต่งรอบนอกที่บังกระดาน: จางลงเมื่ออยู่ระหว่างกล้องกับจุดที่ดู (หมุนกล้องได้รอบทิศ) ---------- */
  var occ=[],occN=0,_b3=new THREE.Box3(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
  /* ตรวจเฉพาะของตกแต่งฉากรอบนอก (ที่ DECOR สร้าง) ไม่รวมช่องเดิน ป้าย และของบนช่อง */
  function collectOcc(n0,n1){scene.children.slice(n0,n1).forEach(function(o){if(o.isLight||o.isPoints||o.isSprite||o===beam)return;_b3.setFromObject(o);if(_b3.isEmpty())return;
    var c=_b3.getCenter(new THREE.Vector3()),r=_b3.getSize(_v1).length()/2;if(r>6||r<.2||_b3.max.y<.25||Math.hypot(c.x,c.z)<OUT-.2)return;
    var ms=[];o.traverse(function(m){if(m.isMesh&&m.material&&!Array.isArray(m.material)){m.material=m.material.clone();m.material.userData.op0=m.material.opacity;m.material.userData.tr0=m.material.transparent;ms.push(m.material);}});
    if(ms.length)occ.push({o:o,c:c,r:Math.max(.6,r),ms:ms,a:1});});}
  /* ดูบนพื้นราบ: ของที่อยู่ใกล้แนวจากกล้องไปยังจุดที่ดู และอยู่ก่อนถึงจุดนั้น ถือว่าบัง */
  function updateOcc(){if(!occ.length)return;var C2=camera.position,T=cam.t,dx=T.x-C2.x,dz=T.z-C2.z,L2=dx*dx+dz*dz,wide=2+cam.d*.06;
    occ.forEach(function(q){var px=q.c.x-C2.x,pz=q.c.z-C2.z,u=(px*dx+pz*dz)/L2,hit=false;if(u>-.05&&u<.93){var ex=px-dx*u,ez=pz-dz*u,rr=q.r+wide*Math.min(1,Math.max(.4,u*1.6));hit=ex*ex+ez*ez<rr*rr;}
      var ta=hit?.14:1;if(Math.abs(q.a-ta)<.01)return;q.a+=(ta-q.a)*.25;if(Math.abs(q.a-ta)<.02)q.a=ta;q.ms.forEach(function(m){var full=q.a>=.999;m.transparent=full?m.userData.tr0:true;m.opacity=full?m.userData.op0:m.userData.op0*q.a;m.depthWrite=full;});});}
  S.occCount=function(){return occ.length;};

  /* ---------- วนเฟรม ---------- */
  var last=now(),white=new THREE.Color(1,1,1),paused=false;
  S.pause=function(v){paused=v;};
  function frame(){
    var t=now(),dt=Math.min(.05,(t-last)/1000);last=t;var ts=t/1000;
    if(!paused){
      anims.forEach(function(f){f(ts);});
      for(var k=0;k<tiles.length;k++){var gl=glow[k],m=tiles[k];if(gl>.01||m.userData.lit){m.material.emissive.copy(white).multiplyScalar(gl*.55);m.position.y=(m.userData.y0||.31)-.07*gl;if(m.userData.label)m.userData.label.position.y=TOP+.006-.07*gl;glow[k]=gl*.94;m.userData.lit=gl>.01;}}
      if(ready){if(chestMixer)chestMixer.update(dt);if(trophy&&trophy.visible){trophy.rotation.y=ts*2;trophy.position.y=TOP+1.25+Math.sin(ts*3)*.1;if(Math.random()<.3)emit(sparks,new THREE.Vector3(trophy.position.x+(Math.random()-.5)*.6,TOP+1.6,trophy.position.z+(Math.random()-.5)*.6),0,.6,0,'#FFF3B0',.6,0);}
        updatePillars();updateTokens(t,dt);updateDice(t);updateLuck(t,dt);if((occN++)%2===0)updateOcc();updateCoins(t);updateBuilds(t);updateCells(t);updatePool(sparks,dt);updatePool(confetti,dt);}
      applyInset(false);cam.t.lerp(camT.t,.06);cam.d+=(camT.d-cam.d)*.06;cam.az+=(camT.az-cam.az)*.05;var az=cam.az+Math.sin(t/4200)*.05,hz2=.838;DIR.set(Math.cos(az)*hz2,.545,Math.sin(az)*hz2);var sw=0;faceCam.forEach(function(m){m.rotation.y=Math.PI/2-az;});camera.position.set(cam.t.x+(DIR.x+sw)*cam.d,cam.t.y+DIR.y*cam.d,cam.t.z+(DIR.z-sw)*cam.d);camera.lookAt(cam.t);
      renderer.render(scene,camera);
      if(dice||luck){renderer.autoClear=false;renderer.clearDepth();renderer.render(diceScene,camera);renderer.autoClear=true;}
    }
    requestAnimationFrame(frame);
  }
  S.glowTile=function(i){if(board.type==='loop'){var k=((i%N)+N)%N;glow[k]=1;}};

  /* ---------- เริ่ม ---------- */
  g.addEventListener('resize',layout);if(g.ResizeObserver)new ResizeObserver(layout).observe(stage);
  layout();cam.d=camT.d=DIST;requestAnimationFrame(frame);
  var base=o.assetBase||'';
  var fontReady=(document.fonts&&document.fonts.load)?Promise.race([Promise.all([document.fonts.load('700 64px Mitr','เกาะ 123'),document.fonts.load('600 44px Mitr','เกาะ 123')]),sleep(2500)]).catch(function(){}):Promise.resolve();
  S.ready=fontReady.then(function(){buildGround();buildBase();if(board.type==='loop')buildLoop();else if(board.type==='grid')buildGrid();
      return (o.decor===false?['core']:TH.assets).reduce(function(p,a){return p.then(function(){return loadScript(base+'assets-'+a+'.js');});},Promise.resolve());})
    .then(function(){var A=g.AKP_ASSETS;return Promise.all(Object.keys(A.tex).map(function(k){return loadTex(k,A);})).then(function(){return A;});})
    .then(function(A){var need={};['character-soldier','chest','trophy'].forEach(function(n){need[n]=1;});Object.keys(A.models).forEach(function(n){need[n]=1;});return Promise.all(Object.keys(need).filter(function(n){return A.models[n];}).map(function(n){return loadModel(n,A);}));})
    .then(function(){if(o.decor!==false){var n0=scene.children.length;(DECOR[o.theme]||DECOR.island)();var n1=scene.children.length;buildTileDeco();buildLandmarks();collectOcc(n0,n1);}ready=true;return S;});
  return S;
}
g.AKP3D={create:create,THEMES:THEMES};
})(window);
