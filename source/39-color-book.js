// 夏夏的AI灵感 · 10种选色UI · 10 折页色本 · MIT
(()=>{
'use strict';
const spec={
  "key": "book",
  "id": 10,
  "name": "折页色本",
  "start": 1125,
  "end": 1238,
  "lead": 0.956,
  "initial": 3,
  "hint": "点书页左右两侧来回翻色，也可以点下方页签直接跳到喜欢的颜色。",
  "draggable": false
};
const cfg={"colors":[["#fefefd","#eff0f2"],["#22252b","#101218"],["#fffdfa","#ecebe7"],["#23252b","#0e1015"],["#fbfcfe","#e7eaf0"],["#20242e","#0d111b"],["#fafbfe","#e9ecf4"],["#fefdfa","#eeece8"],["#21252d","#111319"],["#fdfbf7","#ede9e3"]],"halo":["#e2dbd6","#6279c2","#e9dfd7","#8581cf","#b6bece","#63739b","#c4c3df","#dfc7a5","#a7b5cc","#dec39f"],"dark":[false,false,true,false,true,false,true,false,false,true,false],"artFrames":[0.0,168.75,281.25,393.75,506.25,618.75,787.5,900.0,1012.5,1125.0,1237.5,1378.125,1465.5],"sync":[[0.0,0],[28.125,28],[56.25,56],[84.375,84],[112.5,113],[126.5625,127],[140.625,141],[168.75,169],[196.875,197],[225.0,225],[253.125,253],[281.25,281],[309.375,309],[337.5,338],[365.625,366],[393.75,394],[421.875,422],[450.0,450],[478.125,478],[506.25,506],[534.375,534],[562.5,563],[590.625,591],[618.75,619],[646.875,647],[675.0,675],[703.125,703],[731.25,731],[759.375,759],[787.5,788],[815.625,816],[843.75,844],[871.875,872],[900.0,900],[928.125,928],[956.25,956],[984.375,984],[1012.5,1013],[1040.625,1041],[1068.75,1069],[1096.875,1097],[1125.0,1125],[1153.125,1153],[1181.25,1181],[1209.375,1209],[1237.5,1238],[1259.5982142857142,1260],[1378.125,1328],[1465.5,1416]],"names":["浮起色珠","光谱滴管","纸扇色卡","色相圆环","方格浮选","壁纸取色","明暗方盘","色条开合","三色推子","折页色本"],"opener":"10 种选色 UI","values":[[0,1,2,3,4,5],[0.647,0.102,0.38,0.79],[6,1,4,0],[0.978,0.49,0.185,0.737],[28,4,21,37],[0,1,2,4,5],[0,1,2,3],[4,1,0,3],[0,1,2,3],[1,3,0,4]],"pulses":[[1,2,3,4,4.5,5],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,4,5],[1,2,3],[1,2,3],[1,2,3],[1,2,3]]};
// 画布以 1440×1080 为单位。所有随机外观都来自整数下标，时间只来自帧号。
const W=1440,H=1080,X=720,Y=507,PI=Math.PI,TAU=2*PI,{sin,cos,min,max,abs,sqrt,exp,pow,round,floor,ceil}=Math;
let DPR=1;
const cn='"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',num='"Helvetica Neue","Arial",sans-serif';
const ink='#191b2a',cream='#fffaf3',white='#ffffff',red='#ff315d',gold='#ffbe22',dark=cfg.dark;
const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,intv=(a,b,t)=>sat((t-a)/(b-a)),sm=(a,b,t)=>{let u=intv(a,b,t);return u*u*(3-2*u)},ease=t=>sm(0,1,t);
const out=t=>1-(1-sat(t))**3,inside=t=>sat(t)**3,back=(t,j=1.5)=>{const u=sat(t)-1;return 1+u*u*((j+1)*u+j)};
const wave=(t,w=22,d=6)=>t<0?0:sin(w*t)*exp(-d*t),arrive=(t,w=21,d=8)=>t<0?0:1-exp(-d*t)*(cos(w*t)+d/w*sin(w*t));
const bump=(t,mid,lo,hi=lo)=>exp(-(((t-mid)/(t<mid?lo:hi))**2)),mod=(n,v)=>(n%v+v)%v;
function rand(n){let z=Math.imul((n|0)^0x4318ace1,0x45d9f3b);z=Math.imul(z^(z>>>16),0x27d4eb2d);return ((z^(z>>>15))>>>0)/4294967296}
function alpha(hex,a){return hex.slice(0,7)+round(255*sat(a)).toString(16).padStart(2,'0')}
function blend(h,k,u){let a=parseInt(h.slice(1,7),16),b=parseInt(k.slice(1,7),16);return '#'+[16,8,0].map(z=>round(mix((a>>z)&255,(b>>z)&255,sat(u))).toString(16).padStart(2,'0')).join('')}
function stops(g,cols){cols.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(cols.length-1),v));return g}
const lin=(c,x,y,a,b,...v)=>stops(c.createLinearGradient(x,y,a,b),v),vy=(c,y,Y,...v)=>lin(c,0,y,0,Y,...v),vx=(c,x,X,...v)=>lin(c,x,0,X,0,...v),rad=(c,x,y,r,...v)=>stops(c.createRadialGradient(x,y,0,x,y,max(.001,r)),v);
function surface(w=W,h=H,d=DPR){const el=document.createElement('canvas');el.width=round(w*d);el.height=round(h*d);const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);return c}
function place(c,x,y,s=1,r=0,sy=s){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy)}
function group(c,x,y,s,r,fn,sy=s){if(abs(s)<.0001||abs(sy)<.0001)return;place(c,x,y,s,r,sy);fn();c.restore()}
function op(c,a,fn){if(a<=.001)return;c.save();c.globalAlpha*=sat(a);fn();c.restore()}
// 以分层笔触近似环境光的软边。轮廓和柔化半径固定，不受浏览器模糊缓存的读回次序影响。
let softLayer=null;
function shade(c,x,y,blur,col,fn){
 const a=col.length===9?parseInt(col.slice(-2),16)/255:1;
 c.save();c.translate(x,y);softLayer={b:blur,a:a,col:col.slice(0,7)};fn();softLayer=null;c.restore();fn()
}
function paint(c,f,k,w=1){
 if(softLayer){
   const {b,a,col}=softLayer;
   c.save();let orig=c.globalAlpha;
   c.fillStyle=col;c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';
   if(f){c.globalAlpha=orig*a*.68;c.fill()}
   const steps=f?20:18;
   for(let j=0;j<steps;j++){
     const u=(j+.5)/steps,edge=2.6*u,weight=exp(-edge*edge*.5);
     c.lineWidth=max(.3,(k?w:0)+b*edge);
     c.globalAlpha=orig*min(1,a*(f?1.27:1.5)*weight/steps);
     c.stroke()
   }
   c.restore();return
 }
 if(f){c.fillStyle=f;c.fill()}if(k&&w>0){c.lineWidth=w;c.strokeStyle=k;c.stroke()}
}
function rect(c,x,y,w,h,r,f,k,l=1){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,k,l)}
function ellipse(c,x,y,rx,ry,f,k,w=1,a=0){if(rx<=0||ry<=0)return;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);paint(c,f,k,w)}
function dot(c,x,y,r,f,k,w=1){ellipse(c,x,y,r,r,f,k,w)}
function stroke(c,x,y,x1,y1,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);paint(c,null,col,w)}
function poly(c,ps,f,k,w=1){c.beginPath();c.moveTo(...ps[0]);for(let j=1;j<ps.length;j++)c.lineTo(...ps[j]);c.closePath();paint(c,f,k,w)}
function glow(c,x,y,w,h,col,a=1,r=0){if(w<1||h<1||a<.002)return;place(c,x,y,w,r,h);c.fillStyle=rad(c,0,0,1,alpha(col,a),alpha(col,a*.53),alpha(col,a*.135),alpha(col,0));c.fillRect(-1,-1,2,2);c.restore()}
function clip(c,x,y,w,h,r,fn){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()}
function txt(c,text,x,y,sz,color,weight=640,font=cn,align='center',kern=0){c.save();c.font=weight+' '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;if(kern)c.letterSpacing=kern+'px';c.fillText(String(text),x,y);c.restore()}

// 四比三控件舞台。状态只依赖播放帧，供成片和独立展示共用。
const shots=[],pulseT=60/128,beat=pulseT;
const hue=(a,b,t)=>blend(a,b,sat(t)),sqr=n=>n*n;
function arc(c,x,y,r,a,b,k,w){if(r<=0||b<=a||w<=0)return;c.beginPath();c.arc(x,y,r,a,b);paint(c,null,k,w)}
function curve(c,x,y,u,v,z,w,h,l,k,n){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(u,v,z,w,h,l);paint(c,null,k,n)}
function path(c,d,f,k,w=1){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(p)}}
function withclip(c,fn,draw){c.save();c.beginPath();fn();c.clip();draw();c.restore()}
function circleclip(c,x,y,r,fn){if(r<=0)return;withclip(c,()=>c.arc(x,y,r,0,TAU),fn)}
function dropShadow(c,x,y,rx,ry,a=.3,col='#160d32'){glow(c,x,y,rx,ry,col,a);glow(c,x,y-3,rx*.64,ry*.36,col,a*.61)}

// 聚光、折射、层级统一用 1440 的设计坐标，缩小成总览时仍按实际大小走样。
const black='#151619',graphite='#25262a',ice='#f6f6f7',serif='"Baskerville","Georgia","Times New Roman",serif';
function base(c,i,t){
 const [a,b]=cfg.colors[i-1],o=cfg.halo[i-1],k=sin(.91*t+1.82*i);
 rect(c,-2,-2,W+4,H+4,0,lin(c,140+50*k,54,1270,1170,a,b));
 glow(c,X+247*sin(t*1.8+i),414+74*cos(t+2*i),891,557,o,dark[i]?.093:.084,.24*k);
 glow(c,216+36*k,-184,804,707,white,dark[i]?.037:.17);

}
function label(c,i,t){
 const fg=dark[i]?white:'#191a1e',k=cfg.names[i-1],d=cfg.dark[i]?'#ffffff72':'#17191f5a';
 const b=t/pulseT,settle=sm(.03,.45,b);
 const w=70*k.length+133;
 group(c,X,936+10*(1-settle),1,0,()=>{
  txt(c,String(i).padStart(2,'0'),-w/2+37,0,65,fg,520,num,'center',-.6);
  stroke(c,-w/2+100,-27,-w/2+100,27,d,3.6);
  txt(c,k,-w/2+132,-1,69,fg,605,cn,'left',1.35)
 });
 
}
function show(i,fn){
 shots[i]=(c,t,p={})=>{
  const b=t/pulseT,tiny=p.mini||p.live||p.handoff;
  const dolly=tiny?1:1+.005*sin(.98*b)*sin(sm(0,.9,b)*PI/2);
  group(c,X,Y+(tiny?0:1.35*sin(1.36*b)),dolly,0,()=>fn(c,b,t,p))
 }
}
// 手势曲线以触底时刻作锚点。实时操作与分镜共用数值、速度、位移、触压和余振。
// 惯性取决于经过的拍数。新一拍起步时，上一拍的回弹仍有余速。
// 首次改选留出入口衔接的时间，交接前后不抢下一次操作。
function state(i,b,p,lead=.78,delay=0){
 if(p.live)return p.live;
 const list=cfg.values[i-1],n=list.length-1;
 let pre=i===1?.704:(b<1?.591:lead);
 let k=min(n,max(1,floor(b+pre-delay))),h=b-k-delay,gap=1;
 if(i===6){
  // 留出完整的亮黄驻留。下一段从停稳处起步，用一整段弧线回到粉色。
  const ends=cfg.pulses[5],approach=[.591,.978,1.266,.906];
  k=1;
  while(k<n&&b>=ends[k]-approach[k])k++;
  pre=approach[k-1];h=b-ends[k-1];
  gap=k>1?ends[k-1]-ends[k-2]:1
 }
 const u0=intv(-pre,0,h);
 const u=u0*u0*(3-2*u0);
 const from=list[k-1],to=list[k];
 let delta=to-from;
 if(i===4)delta-=round(delta);
 const v=from+delta*u,dir=Math.sign(delta);
 const flow=16*sqr(u0*(1-u0));
 const past=k>1&&h<-.48?h+gap:h;
 const impact=h=>bump(h,0,.114,.111);
 const carry=k>1?wave(h+gap,14,6.2)*(1-sm(-.62,-.32,h)):0;
 const ring=wave(h,14,6.2)+carry;
 let oldDelta=from-(list[k-2]??from);
 if(i===4)oldDelta-=round(oldDelta);
 const sway=wave(h,14,6.2)*dir+carry*Math.sign(oldDelta);
 const hit=impact(h)+((k>1)?impact(h+gap):0);
 return {v,from,to,delta,dir,hit,ring,sway,h:past,k,u,flow,speed:dir*flow,tap:list[h<-.48?k-1:k]}
}
function hot(z,n,eps=.84){return 1-sm(0,eps,abs(z-n))}
function power(z,n){return sat(z-n)}
function focus(c,x,y,t,r,col,amp=1){
 if(t<-.19||t>.517)return;
 const fade=sm(-.19,-.02,t)*(1-sm(.02,.49,t))*amp,u=out(intv(-.032,.57,t));
 op(c,fade,()=>{dot(c,x,y,(.63+u*.81)*r,alpha(col,.078*(1-u)),alpha(col,.44*(1-u)),4.5-2*u)})
}
function wash(c,x,y,w,h,col,angle=.36){
 rect(c,x-w/2,y-h/2,w,h,0,lin(c,x-72,y-angle*72,x+72,y+angle*72,alpha(col,0),alpha(col,.15),alpha(col,.62),alpha(col,.11),alpha(col,0)))
}
function satin(c,x,y,w,h,r,tint='#f3f4f6',edge='#8b8e94',depth=11){
 let l=x-w/2,top=y-h/2;
 let bb=hue(tint,'#434754',.15),a=hue(tint,white,.85);
 dropShadow(c,x,y+h*.49+depth+13,w*.68,h*.45+15,.16,'#282e38');
 shade(c,0,depth+5,21,'#131b2a23',()=>rect(c,l,top,w,h,r,edge));
 rect(c,l,top+depth,w,h,r,vx(c,l,l+w,edge,bb,edge,bb,edge));
 rect(c,l,top,w,h,r,lin(c,l,top,l+.22*w,top+h,a,tint,hue(tint,bb,.31)),vy(c,top,top+h,white,alpha(edge,.28)),2.5);
 rect(c,l+3,top+3,w-6,h-6,max(1,r-3),null,vy(c,top,top+h,white,'#ffffff00','#ffffffa0'),2)
}
function brushed(c,x,y,w,h,r,time=0,dir=1){
 const l=x-w/2,top=y-h/2,k=sin(time*2)*.12;
 rect(c,l,top,w,h,r,lin(c,l+dir*k*w,top,l+w+k*w,top+h,'#a6a9ae','#f9f9f8','#c7cbd2','#ededed','#b9bec6','#fffefa','#a4a8ad'),vy(c,top,top+h,white,'#878b94',white),2);
 clip(c,l,top,w,h,r,()=>{for(let j=0;j<h;j+=1.9)stroke(c,l,top+j,l+w,top+j,alpha(rand(j*224)<.5?white:'#45484e',.06*rand(j*17)),1.2)})
}
function lens(c,x,y,r,t,fill='#ffffff1a',amount=.9){
 const twist=.55*sin(t*2)+.38,cs=cos(twist)*r,sn=sin(twist)*r;
 dot(c,x,y,r,fill,lin(c,x-cs,y-sn,x+cs,y+sn,'#ffffffec','#ffffff33','#10131f4d','#ffffffcf','#ffffff4a','#ffffffeb'),5.6);
 dot(c,x,y,r-5,rad(c,x,y,r,alpha(white,0),alpha(white,0),[.78,alpha(white,.009)],[.91,alpha(white,.06*amount)],alpha(white,.51*amount)));
 arc(c,x,y,r-8,3.58+twist,4.66+twist,alpha(white,.76*amount),4);arc(c,x,y,r-10,.4+twist,1.19+twist,alpha(white,.46*amount),3.5)
}
function ringEdge(c,x,y,r,t,tint=white){
 const a=.5*sin(2.5*t);
 dot(c,x,y,r,null,lin(c,x-r,y-r*a,x+r,y+r*a,tint,alpha(tint,.26),alpha(tint,.78),alpha(tint,.18),tint),4)
}
function check(c,x,y,s,k=1,col=white,w=6){
 const a=intv(0,.39,k),b=intv(.39,1,k);
 if(a>0)stroke(c,x-s,y-.02*s,x-s+.69*s*a,y-.02*s+.707*s*a,col,w);
 if(b>0)stroke(c,x-.31*s,y+.687*s,x-.31*s+b*s*1.31,y+.687*s-1.393*s*b,col,w)
}
const palette=['#f2354e','#ff8836','#f7c344','#13ad80','#168ec8','#354cf2','#c135f2'];
const digits='"SF Mono","Menlo","Consolas",monospace';
const hex3=(r,g,b)=>'#'+[r,g,b].map(v=>max(0,min(255,round(v))).toString(16).padStart(2,'0')).join('');
function hsv(h,s=.78,v=.952){
 let go=n=>{let f=mod(n+h*6,6);return v*(1-s*max(0,min(f,4-f,1)))};
 return hex3(255*go(5),255*go(3),255*go(1))
}
function luminance(col){
 const values=[1,3,5].map(k=>parseInt(col.slice(k,k+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return values[0]*.2126+values[1]*.7152+values[2]*.0722
}
function onColor(col){return luminance(col)>.192?'#11161d':white}
function rainbow(c,x,y,w,h=0,sat=.78,light=.95){
 return lin(c,x,y,x+w,y+h,...Array.from({length:7},(_,j)=>hsv(j/6,sat,light)))
}
function hexText(c,col,x,y,sz=51,color=null){
 txt(c,col.toUpperCase(),x,y,sz,color||onColor(col),550,digits,'center',-.046*sz)
}
function pickRing(c,x,y,r,col,t,k=0){
 group(c,x,y,1-.086*k,0,()=>{
  dropShadow(c,0,r*.74,r*1.62,r*.95,.29,'#181923');
  dot(c,0,4,r+3,'#12224250');
  dot(c,0,0,r,col,white,max(5,r*.145));
  dot(c,0,0,r*.89,null,'#12192c38',1.8);
  arc(c,0,0,r*.8,3.65,4.92,alpha(white,.42),max(2.7,r*.063));
  dot(c,0,0,r+max(3,r*.086),null,'#1017271d',1.6)
 })
}
// 全程保持同样的深色对勾。浅色和深色上都有清楚的边缘。
function chosen(c,x,y,r,col){
 group(c,x,y,r/53,0,()=>{
  dot(c,0,4,54,'#0e152727');
  dot(c,0,0,53,vy(c,-53,53,white,'#f8f9fc'),white,2.6);
  dot(c,0,0,47,null,alpha(col,.29),2);
  check(c,0,0,21,1,'#151821',8.8)
 })
}
function paletteMix(v,seq=palette){
 const lo=min(seq.length-1,max(0,floor(v))),hi=min(seq.length-1,lo+1);
 return hue(seq[lo],seq[hi],v-lo)
}
function sampleAt(table,s){
 return table[0].map((_,k)=>mix(table[round(s.from)][k],table[round(s.to)][k],s.u))
}
function selectState(n,b,p,lead=.6){
 const s=state(n,b,p,lead);
 const first=round(s.from),last=round(s.to);
 function active(k){if(s.weights)return s.weights[k]||0;return (first===k?1-s.u:0)+(last===k?s.u:0)}
 return {...s,active,first,last,spot:k=>k===s.tap?s.ring:0}
}

const rgbStops=[[22,126,137],[237,126,137],[237,174,137],[237,174,46]];

// 10 书脊两侧保留纸张厚度，翻页在中间经过侧面，正反面显示同一颜色的深浅色阶。
const bookSwatches=['#b44840',hex3(...rgbStops[3]),'#78ac7a','#267e9a','#5553b7'];
function leaf(c,j,side,tone=0){
 const col=bookSwatches[j],x=side>0?0:-423;
 group(c,x,0,1,0,()=>{
  rect(c,0,-234,423,443,side>0?[6,29,29,6]:[29,6,6,29],vy(c,-234,209,'#fffef8','#f6f4ed'));
  if(side>0){
   rect(c,19,-214,384,402,17,col);
   hexText(c,col,211,117,59);
   group(c,211,-59,1,0,()=>{
    dot(c,0,0,56,alpha(onColor(col),.154),alpha(onColor(col),.93),3);
    check(c,0,0,25,1,onColor(col),9.5)
   })
  }else{
   clip(c,19,-214,384,402,18,()=>{
    for(let k=0;k<5;k++)
     rect(c,19,-214+80.4*k,384,81,0,k<3?hue(col,white,.755-.211*k):hue(col,black,(k-3)*.317))
   })
  }
  rect(c,side<0?337:0,-233,86,440,0,side>0?vx(c,0,86,'#251a1239','#2d211000'):vx(c,337,423,'#24170b00','#35291d36'));
  if(tone)rect(c,0,-234,423,443,15,vx(c,x===0?0:423,x===0?423:0,alpha('#130e0c',tone*1.19),alpha('#ffeeda',tone*.67),alpha('#562510',tone),alpha('#000000',tone*.47)))
 })
}
// 每一页都保留纸面正反和书脊坐标。将真实色阶纸沿弧面分段投影，翻到侧面仍可见纸边厚度。
const pageSkins=new Map();
function paperTexture(n,side){
 const id=n*2+(side>0?1:0);
 if(!pageSkins.has(id)){
  const m=surface(426,448,min(3,max(1,DPR*1.16)));
  m.lineCap='round';m.lineJoin='round';
  m.translate(side>0?1:424,236);
  leaf(m,n,side);
  pageSkins.set(id,m.canvas)
 }
 return pageSkins.get(id)
}
function turnLeaf(c,first,last,dir,p){
 const a0=PI*p,jump=sin(a0);
 const side=(p<.5?1:-1)*dir;
 const film=paperTexture(p<.5?first:last,side);
 const steps=56;
 const closed=abs(cos(a0)),sgn=side;
 // 根部先起，外沿稍滞。侧面逐渐变薄，翻过中点后纸边阻尼回落。
 const edge=k=>{const u=k/steps,g=sin(PI*u),z=jump*(.61*u+.39*g);
    return [sgn*(423*u*closed+18*jump*g*closed),-53*z-9*jump*u*u,1+.125*z]};
 const maxw=423*closed;
 if(maxw>2){
  group(c,0,0,sgn,0,()=>{
    const r=maxw+92*jump;
    rect(c,0,-228,r,435,18,vx(c,0,r,'#160e0400',alpha('#36250d',.35*jump),'#160e0400'))
  },1);
  const dx=film.width/426,dy=film.height/448;
  for(let j=0;j<steps;j++){
   const a=edge(j),b=edge(j+1);
   const x=min(a[0],b[0]),w=abs(b[0]-a[0]),sx=side>0?1+423*j/steps:424-423*(j+1)/steps;
   if(w<.01)continue;
   c.save();
   c.transform(1,(b[1]-a[1])/(b[0]-a[0]),0,(a[2]+b[2])/2,x,side>0?a[1]:b[1]);
   c.drawImage(film,sx*dx,0,423*dx/steps,448*dy,0,-236,w+.86,448);
   c.restore()
  }
  group(c,0,0,sgn,0,()=>{
    const tint=vx(c,0,maxw,alpha('#31271c',.24*jump),alpha('#ffffff',.2*jump),alpha('#190c00',.23*jump),alpha('#ffffff',.09*jump));
    rect(c,.5,-230-31*jump,maxw,437+19*jump,16,tint)
  },1)
 }
 const [x,y,h]=edge(steps);
 if(jump>.04)stroke(c,x,y-210*h,x,y+188*h,alpha('#fff7ec',.91*jump),2+5*jump)
}
show(10,(c,b,t,p)=>{
 const s=selectState(10,b,p,.956),first=s.first,last=s.last,dir=Math.sign(last-first)||1;
 const phase=s.u,jump=sin(PI*phase);
 dropShadow(c,0,172,589,122,.316,'#443628');
 group(c,0,-51-4*s.ring,1,0,()=>{
  for(let d of [-1,1]){
    const l=d<0?-427:0;
    rect(c,l,-215,427,455,27,'#bcb4a9');
    for(let k=5;k>=0;k--)rect(c,l,-233+k*4,426,447,27,k%2?'#dad6ca':'#fffefa','#cec9bd',1)
  }
  if(first!==last&&phase>.0004&&phase<.9996){
   leaf(c,first,-dir);leaf(c,last,dir);turnLeaf(c,first,last,dir,phase)
  }else{
   const n=phase>.5?last:first;leaf(c,n,-1);leaf(c,n,1)
  }
  stroke(c,0,-226,0,211,'#433b3055',3)
 });
 // 翻过书脊时选圈已经落定，不提亮中途掠过的其他页签。
 const progress=s.marker??sin(PI*.5*sat(phase/.5)),flight=sin(PI*progress);
 const mark=(mix(first,last,progress)-2)*116;
 for(let j=0;j<5;j++){
  let x=(j-2)*116,y=272,k=(j===first?1-progress:0)+(j===last?progress:0);
  dot(c,x,y-7*k,32+7*k,bookSwatches[j],white,4)
 }
 const col=hue(bookSwatches[first],bookSwatches[last],progress);
 ellipse(c,mark,265-35*flight,47+flight*7,47-flight*4,null,col,5)
})

const opening=()=>false;
function actionTime(t){
 const f=t*60;
 for(let j=1;j<cfg.sync.length;j++){
  const [a,b]=cfg.sync[j-1],[d,e]=cfg.sync[j];
  if(f<=e)return (a+(f-b)*(d-a)/(e-b))/60
 }
 return t
}


const scene=spec.id,clipNum=(v,a,b)=>max(a,min(b,v));
function normalize(v){
 if(!Number.isFinite(v))throw new TypeError('需要有限数值');
 return clipNum(round(v),0,4)
}
function targetColor(m){const v=m.goal;return bookSwatches[v]}
function updateExtra(m){}
function coordinates(m){const v=m.goal;return [m.to]}
function demoValue(s){return s.u<.5?s.from:s.to}
function atPoint(m,x,y,kind){
 if(kind!=='press')return;
 return y>185?round(x/116)+2:mod(m.to+Math.sign(x),5)
}
function byKey(m,key,d,fast){
 const v=m.goal,vertical=key==='ArrowUp'||key==='ArrowDown';
 const edge=key==='Home'||key==='End',end=Number(key==='End');
 return edge?end*4:mod(v+d,5)
}

function advanceBook(m,s,dt){
 const a=m.leaves;
 a.queued=m.to;
 const speed=a.queued===a.b?.414:.286;
 if(a.elapsed>=1&&a.queued!==a.b){a.a=a.b;a.b=a.queued;a.elapsed=0;a.reversed=false}
 // 反向点回上一页时，沿正在翻动的那一页返回，避免硬换纸面。
 if(a.elapsed<1&&a.queued===a.a&&a.a!==a.b){
   const old=a.b;a.b=a.a;a.a=old;a.elapsed=1-a.elapsed;a.reversed=!a.reversed
 }
 a.elapsed=min(1.4,a.elapsed+dt/speed);
 const v=ease(a.elapsed),h=(a.elapsed-1)*.78;
 s.from=a.a;s.to=a.b;s.u=v;s.v=mix(a.a,a.b,v);
 s.h=h;s.ring=wave(h,15,6.67);s.hit=bump(h,0,.08,.1);
 s.flow=sin(PI*v);s.dir=Math.sign(a.b-a.a);s.speed=s.flow*s.dir;
 s.marker=a.reversed?1-sin(PI*.5*sat((1-v)/.5)):sin(PI*.5*sat(v/.5));
 m.visible=hue(bookSwatches[a.a],bookSwatches[a.b],s.marker)
}

const modifyLive=advanceBook;


// 画布不共享事件、触点或选中的颜色。输入坐标统一还原到原画的设计尺寸。
const savedFrames=new WeakMap(), mounts=new WeakMap();
const copy=v=>Array.isArray(v)?v.slice():v;
const eq=(a,b)=>Array.isArray(a)?Array.isArray(b)&&a.every((x,i)=>x===b[i]):a===b;
function frame(canvas,transparent){
 const c=canvas.getContext('2d');
 DPR=canvas.width/W;
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.clearRect(0,0,W,H);
 c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high';
 return c
}
function demo(canvas,progress=0,options={}){
 const c=frame(canvas,options.transparent), f=mix(spec.start,spec.end,sat(Number(progress)||0));
 const dt=max(0,actionTime(min(spec.end-.001,f)/60)-cfg.artFrames[scene-1]/60);
 const b=dt/pulseT;
 if(!options.transparent)base(c,scene,dt);
 const s=state(scene,b,{},spec.lead);
 savedFrames.set(canvas,copy(demoValue(s)));
 if(!opening(c,dt,b,!!options.labels)){
  shots[scene](c,dt);
  if(options.labels)label(c,scene,dt)
 }
 canvas.dataset.effect=spec.key;
 canvas.dataset.mode='demo';
 canvas.setAttribute('aria-label',spec.name+'，演示。'+spec.hint)
}
function makeModel(value){
 const v=normalize(value),idx=Array.isArray(v)?0:v;
 const m={n:scene,k:1,from:idx,to:idx,v:idx,t:0,elapsed:4,hold:0,isDown:false,extra:{},goal:v};
 updateExtra(m);
 const x=coordinates(m);
 m.track={x:[...x],v:x.map(()=>0),t:[...x],clock:1,lastGoal:m.to,dir:1,maxTravel:1,phase:1};
 m.leaves={a:m.to,b:m.to,queued:m.to,elapsed:1};
 return m
}
function mount(canvas,options={}){
 if(!canvas||typeof canvas.getContext!=='function')throw new TypeError('请传入 canvas 元素');
 const initial=normalize(options.initial??spec.initial);
 mounts.get(canvas)?.destroy();
 const oldStyle=canvas.style.touchAction;
 const attrs=['role','tabindex','aria-label','aria-keyshortcuts','data-effect','data-mode','data-color','data-target','data-status','data-channel'];
 const saved=attrs.map(k=>[k,canvas.getAttribute(k)]);
 const reduce=options.reducedMotion??window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 let model=makeModel(initial),active=false,dead=false,raf=0,last=0,pointer=null,before=null,lastTone=-Infinity;
 const listen=[];
 const on=(el,type,fn)=>{el.addEventListener(type,fn);listen.push(()=>el.removeEventListener(type,fn))};
 const meta=(source,previous=model.goal)=>({key:spec.key,source,value:copy(model.goal),previous:copy(previous),channel:model.extra.row??0});
 const getHex=()=>targetColor(model).toUpperCase();
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
 function schedule(){
  if(raf||!active||dead||reduce||document.hidden)return;
  if(!model.isDown&&model.elapsed>1.21)return;
  raf=requestAnimationFrame(ms=>{
   raf=0;
   const dt=last?min(.05,(ms-last)/1000):1/60;
   last=ms;paintLive(dt);schedule()
  })
 }
 function paintLive(dt=0){
  if(dead||!active)return;
  const r=model;
  r.t+=dt;r.elapsed+=dt;if(r.isDown)r.hold+=dt;
  const drive=r.to-r.from,dir=Math.sign(drive);
  const u=reduce?1:sat(r.elapsed/(scene===10?.408:.307));
  const live={v:mix(r.from,r.to,ease(u)),h:3,u,hit:0,ring:0,speed:0,flow:0,tap:r.to,dir,
    from:r.from,to:r.to,delta:drive,k:r.k,extra:r.extra,down:r.isDown,hold:r.hold,elapsed:r.elapsed};
  if(!reduce)modifyLive(r,live,dt);
  r.v=live.v;
  const col=reduce?getHex():(r.visible||getHex()).toUpperCase();
  const ctx=frame(canvas);
  if(!options.transparent)base(ctx,scene,r.t);
  shots[scene](ctx,reduce?2:r.t,{live});
  if(options.labels)label(ctx,scene,1);
  const newColor=canvas.dataset.color!==col;
  canvas.dataset.mode='live';canvas.dataset.color=col;canvas.dataset.target=getHex();
  canvas.dataset.status=pointer!==null?'drag':'idle';
  if(scene===9)canvas.dataset.channel='RGB'[r.extra.row??0];
  const aria=spec.name+' '+getHex()+'。'+spec.hint+(scene===9?' 当前通道 '+canvas.dataset.channel:'');
  if(canvas.getAttribute('aria-label')!==aria)canvas.setAttribute('aria-label',aria);
  if(newColor)options.onPreview?.(col,meta('motion'));
 }
 function release(){
  const id=pointer;pointer=null;model.isDown=false;
  if(id!==null&&canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id)
 }
 function activate(resume=false){
  if(dead||active)return;
  if(resume&&savedFrames.has(canvas))model=makeModel(savedFrames.get(canvas));
  active=true;canvas.dataset.effect=spec.key;
  options.onActivate?.();paintLive();options.onPreview?.(getHex(),meta('activate'));
 }
 function deactivate(){if(dead)return;release();stop();active=false}
 function change(value,source='api',immediate=false){
  if(dead)return;
  const goal=normalize(value);
  if(!active)activate();
  const r=model,prev=r.goal,changed=!eq(goal,prev);
  if(reduce||immediate){
   const row=r.extra.row,axis=r.extra.hue,hold=r.hold;
   model=makeModel(goal);model.isDown=pointer!==null;model.hold=hold;
   if(!immediate){model.extra.row=row;model.extra.hue=axis}
   stop()
  }else if(changed||source==='press'){
   r.k++;r.from=r.v;r.goal=goal;
   r.to=Array.isArray(goal)?(r.k%2):goal;
   if(scene===4)r.to+=round(r.from-r.to);
   r.elapsed=0;updateExtra(r);
  }
  paintLive();schedule();
  if(changed)options.onChange?.(getHex(),meta(source,prev));
  const ms=performance.now();
  if((source==='press'||(changed&&ms-lastTone>58))&&source!=='api'){
   lastTone=ms;options.onSound?.(source==='drag'?'slide':'land',model.k)
  }
 }
 function reset(){if(!dead){release();change(initial,'reset',true)}}
 function restore(){
  if(pointer===null)return;
  release();model.extra.row=before.row;change(before.value,'cancel',true);
  if(scene===9){model.extra.row=before.row;paintLive()}
 }
 function point(e){
  const pos=canvas.getBoundingClientRect();
  return [(e.clientX-pos.left)*W/pos.width-X,(e.clientY-pos.top)*H/pos.height-Y]
 }
 function apply(e,kind){
  const [x,y]=point(e);const g=atPoint(model,x,y,kind);
  if(g!=null)change(g,kind);
 }
 canvas.style.touchAction='none';canvas.tabIndex=0;
 canvas.setAttribute('role','group');canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home End R Escape');
 on(canvas,'pointerdown',e=>{
  if(pointer!==null||!e.isPrimary||e.button!==0)return;
  e.preventDefault();activate(true);
  canvas.focus({preventScroll:true});pointer=e.pointerId;
  before={value:copy(model.goal),row:model.extra.row??0};
  model.isDown=true;model.hold=0;
  try{canvas.setPointerCapture(pointer)}catch{}
  apply(e,'press')
 });
 on(canvas,'pointermove',e=>{if(pointer===e.pointerId)apply(e,'drag')});
 on(canvas,'pointerup',e=>{if(pointer===e.pointerId){
  if(spec.draggable)apply(e,'drag');release();model.elapsed=min(model.elapsed,.2);paintLive();schedule()
 }});
 for(const ev of ['lostpointercapture','pointercancel'])on(canvas,ev,e=>{if(pointer===e.pointerId)restore()});
 on(window,'blur',restore);
 on(document,'visibilitychange',()=>{if(document.hidden){restore();stop()}else schedule()});
 on(canvas,'keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'&&pointer!==null){e.preventDefault();e.stopPropagation();restore();return}
  if(pointer!==null)return;
  if(e.key.toLowerCase()==='r'){e.preventDefault();reset();return}
  if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
  e.preventDefault();e.stopPropagation();activate(true);
  const dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
  const v=byKey(model,e.key,dir,e.shiftKey);
  if(v!=null)change(v,'keyboard');
  else {paintLive();options.onPreview?.(getHex(),meta('channel'))}
 });
 function destroy(){
  if(dead)return;deactivate();dead=true;
  listen.forEach(f=>f());canvas.style.touchAction=oldStyle;
  for(const [k,v]of saved)if(v==null)canvas.removeAttribute(k);else canvas.setAttribute(k,v);
  mounts.delete(canvas);savedFrames.delete(canvas)
 }
 const api={get active(){return active},get color(){return getHex()},get value(){return copy(model.goal)},
   setValue(v){change(v)},reset,activate,deactivate,destroy};
 mounts.set(canvas,api);if(options.active!==false)activate();
 return api
}
window.XiaxiaColor=window.XiaxiaColor||{};
window.XiaxiaColor[spec.key]=Object.freeze({spec,mount,demo});

})();
