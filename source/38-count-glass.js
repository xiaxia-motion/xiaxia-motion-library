// 夏夏的AI灵感 · 第 38 期 · 10 玻璃游标 · MIT
(()=>{
'use strict';
const spec={
  "id": 10,
  "key": "glass",
  "name": "玻璃游标",
  "hint": "拖动放大镜看刻度，松手选定数字，也能直接点刻度。",
  "min": 1,
  "max": 5,
  "initial": 2,
  "start": 1125,
  "end": 1238,
  "fps": 60,
  "lead": 0.628,
  "motionMs": 270,
  "draggable": true
};
const cfg={
  "colors": {
    "9": [
      "#19294a",
      "#0b0d18"
    ]
  },
  "halo": {
    "9": "#7299ff"
  },
  "names": {
    "9": "玻璃游标"
  },
  "values": {
    "9": [
      2,
      3,
      4,
      3
    ]
  },
  "dark": {
    "10": true
  },
  "sync": [
    [
      1125.0,
      1125
    ],
    [
      1153.125,
      1153
    ],
    [
      1181.25,
      1181
    ],
    [
      1209.375,
      1209
    ],
    [
      1237.5,
      1238
    ]
  ],
  "opener": "10 种计数 UI"
};
// 画布以 1440×1080 为单位。所有随机外观都来自整数下标，时间只来自帧号。
const W=1440,H=1080,X=720,Y=507,PI=Math.PI,TAU=2*PI,{sin,cos,min,max,abs,sqrt,exp,pow,round,floor,ceil}=Math;
const cn='"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',num='"Helvetica Neue","Arial",sans-serif';
const ink='#191b2a',cream='#fffaf3',white='#ffffff',red='#ff315d',gold='#ffbe22',dark=cfg.dark;
const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,intv=(a,b,t)=>sat((t-a)/(b-a)),sm=(a,b,t)=>{let u=intv(a,b,t);return u*u*(3-2*u)},ease=t=>sm(0,1,t);
const out=t=>1-(1-sat(t))**3,inside=t=>sat(t)**3,back=(t,j=1.5)=>{const u=sat(t)-1;return 1+u*u*((j+1)*u+j)};
const wave=(t,w=22,d=6)=>t<0?0:sin(w*t)*exp(-d*t),arrive=(t,w=21,d=8)=>t<0?0:1-exp(-d*t)*(cos(w*t)+d/w*sin(w*t));
const bump=(t,mid,lo,hi=lo)=>exp(-(((t-mid)/(t<mid?lo:hi))**2)),mod=(n,v)=>(n%v+v)%v;
function alpha(hex,a){return hex.slice(0,7)+round(255*sat(a)).toString(16).padStart(2,'0')}
function blend(h,k,u){let a=parseInt(h.slice(1,7),16),b=parseInt(k.slice(1,7),16);return '#'+[16,8,0].map(z=>round(mix((a>>z)&255,(b>>z)&255,sat(u))).toString(16).padStart(2,'0')).join('')}
function stops(g,cols){cols.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(cols.length-1),v));return g}
const lin=(c,x,y,a,b,...v)=>stops(c.createLinearGradient(x,y,a,b),v),vy=(c,y,Y,...v)=>lin(c,0,y,0,Y,...v),vx=(c,x,X,...v)=>lin(c,x,0,X,0,...v),rad=(c,x,y,r,...v)=>stops(c.createRadialGradient(x,y,0,x,y,max(.001,r)),v);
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
function glow(c,x,y,w,h,col,a=1,r=0){if(w<1||h<1||a<.002)return;place(c,x,y,w,r,h);c.fillStyle=rad(c,0,0,1,alpha(col,a),alpha(col,a*.53),alpha(col,a*.135),alpha(col,0));c.fillRect(-1,-1,2,2);c.restore()}
function clip(c,x,y,w,h,r,fn){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()}
function txt(c,text,x,y,sz,color,weight=640,font=cn,align='center',kern=0){c.save();c.font=weight+' '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;if(kern)c.letterSpacing=kern+'px';c.fillText(String(text),x,y);c.restore()}

// 四比三控件舞台。状态只依赖播放帧，供成片和独立展示共用。
const shots=[],pulseT=60/128,beat=pulseT;
const hue=(a,b,t)=>blend(a,b,sat(t)),sqr=n=>n*n;
function arc(c,x,y,r,a,b,k,w){if(r<=0||b<=a||w<=0)return;c.beginPath();c.arc(x,y,r,a,b);paint(c,null,k,w)}
function withclip(c,fn,draw){c.save();c.beginPath();fn();c.clip();draw();c.restore()}
function circleclip(c,x,y,r,fn){if(r<=0)return;withclip(c,()=>c.arc(x,y,r,0,TAU),fn)}
function dropShadow(c,x,y,rx,ry,a=.3,col='#160d32'){glow(c,x,y,rx,ry,col,a);glow(c,x,y-3,rx*.64,ry*.36,col,a*.61)}

// 聚光、折射、层级统一用 1440 的设计坐标，缩小成总览时仍按实际大小走样。
const black='#151619',graphite='#25262a',ice='#f6f6f7',serif='"Baskerville","Georgia","Times New Roman",serif';
function base(c,i,t){
 const [a,b]=cfg.colors[i-1],o=cfg.halo[i-1],k=sin(.91*t+1.82*i);
 rect(c,-2,-2,W+4,H+4,0,lin(c,140+50*k,54,1270,1170,a,b));
 glow(c,X+247*sin(t*1.8+i),414+74*cos(t+2*i),891,557,o,dark[i]?.12:.135,.24*k);
 glow(c,216+36*k,-184,804,707,white,dark[i]?.037:.17);
}
function titleType(c,t,fg){
 const b=t/pulseT,fade=sm(3.24,3.96,b),n=sm(.47,1,b)+sm(1.5,2,b)+sm(2.48,3,b);
 const hit=wave(b-1,17,7)*.027+wave(b-2,17,7)*.04+wave(b-3,17,7)*.047;
 op(c,1-fade,()=>group(c,X,130-48*fade,.95+.031*n+hit,0,()=>{
   txt(c,cfg.opener,0,0,93,fg,680,cn,'center',.3)
 }))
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
 if(i===1)titleType(c,t,fg)
}
function show(i,fn){
 shots[i]=(c,t,p={})=>{
  const b=t/pulseT,tiny=p.mini||p.live;
  const warm=i===1&&!tiny?(.81+.046*sm(.48,1,b)+.046*sm(1.5,2,b)+.049*sm(2.45,3,b)+.049*sm(3.57,4,b)+.059*wave(b-4,12,4.3)):1;
  const dolly=tiny?1:1+.014*sin(1.16*b-.33)*sin(sm(0,.96,b)*PI/2)+.008*sin(.77*b);
  group(c,X,Y+(tiny?0:2.6*sin(1.36*b)),warm*dolly,0,()=>fn(c,b,t,p))
 }
}
// 手势曲线以触底时刻作锚点。实时操作与分镜共用数值、速度、位移、触压和余振。
function state(i,b,p,lead=.48,delay=0){
 if(p.live)return p.live;
 const vals=cfg.values[i-1],n=vals.length-1;
 let k=min(n,max(1,floor(b+lead-delay))),f=k-1;
 const h=b-k-delay,t=intv(-lead,0,h),u=ease(t);
 const v=mix(vals[f],vals[k],u),step=vals[k]-vals[f],dir=Math.sign(step);
 const past=k>1&&h<-.37?h+1:h,hit=bump(past,0,.126,.096),ring=wave(past,13,5.6);
 return {v,delta:step,dir:past===h?dir:Math.sign(vals[f]-vals[f-1]),from:vals[f],to:vals[k],hit,ring,h:past,k,u,flow:sin(t*PI),speed:dir*sin(t*PI),tap:vals[past===h?k:k-1]}
}
function hot(z,n,eps=.84){return 1-sm(0,eps,abs(z-n))}
function focus(c,x,y,t,r,col,amp=1){
 if(t<-.19||t>.517)return;
 const fade=sm(-.19,-.02,t)*(1-sm(.02,.49,t))*amp,u=out(intv(-.032,.57,t));
 op(c,fade,()=>{dot(c,x,y,(.63+u*.81)*r,alpha(col,.078*(1-u)),alpha(col,.44*(1-u)),4.5-2*u)})
}
function wash(c,x,y,w,h,col,angle=.36){
 rect(c,x-w/2,y-h/2,w,h,0,lin(c,x-72,y-angle*72,x+72,y+angle*72,alpha(col,0),alpha(col,.15),alpha(col,.62),alpha(col,.11),alpha(col,0)))
}
function lens(c,x,y,r,t,fill='#ffffff1a',amount=.9){
 const twist=.55*sin(t*2)+.38,cs=cos(twist)*r,sn=sin(twist)*r;
 dot(c,x,y,r,fill,lin(c,x-cs,y-sn,x+cs,y+sn,'#ffffffec','#ffffff33','#10131f4d','#ffffffcf','#ffffff4a','#ffffffeb'),5.6);
 dot(c,x,y,r-5,rad(c,x,y,r,alpha(white,0),alpha(white,0),[.78,alpha(white,.009)],[.91,alpha(white,.06*amount)],alpha(white,.51*amount)));
 arc(c,x,y,r-8,3.58+twist,4.66+twist,alpha(white,.76*amount),4);arc(c,x,y,r-10,.4+twist,1.19+twist,alpha(white,.46*amount),3.5)
}
// 数字滚动与按键下沉各有自己的相位，接触的时刻共用。
function sign(c,x,y,r,dir,col,w=10,a=0){
 group(c,x,y,1,a,()=>{stroke(c,-r,0,r,0,col,w);if(dir>0)stroke(c,0,-r,0,r,col,w)})
}
function pressState(n,b,p,lead=.425){
 const s=state(n,b,p,lead);
 const press=bump(s.h,-.087,.194,.146),kick=wave(s.h+.05,13.43,5.82);
 const arm=(dir)=>dir===s.dir?max(0,press-.14*kick):0;
 return {...s,press,kick,arm}
}
// 近处的转面在中间放平，离开焦点后压缩并收起，避免只露一截数字。
function bendGlyph(c,x,y,v,size,fg,weight=550,span=.717){
 const lo=floor(v);
 for(let n=lo;n<=lo+1;n++){
  const gap=n-v,dist=abs(gap);
  if(dist>.999)continue;
  const depth=1-sm(.06,.98,dist);
  const z=.665+.335*depth;
  const gain=1-sm(.22,.83,dist);
  const ry=(.137+.863*depth)*z;
  const py=size*span*gap*(1-.268*dist);
  op(c,gain,()=>group(c,x,y+py,z,0,()=>txt(c,n,0,0,size,fg,weight,num,'center',-.037*size),ry))
 }
}


// 10 游标下的数字二次取样放大，外部刻度不随透镜移动。
show(10,(c,b,t,p)=>{
 const s=pressState(10,b,p,.628),x=(s.v-3)*113+11*s.kick*s.dir;
 const vr=abs(s.speed||0);
 const w=1110;
 glow(c,-210+78*sin(1.52*t),-20,675,318,'#308cff',.314,-.36);
 glow(c,232,129,533,262,'#a187ff',.261,-.26);
 dropShadow(c,0,160,689,143,.67,'#0d1121');
 const hi=lin(c,-535,-131,535,133,'#f4f9ffbf','#9ca7cf5a','#ffffffec','#abbdff56','#d7e7ffe1');
 rect(c,-w/2,-139,w,282,141,vy(c,-144,134,'#ffffff38','#bacbff14','#e9edff30'),hi,3.5);
 rect(c,-w/2+7,-132,w-14,268,134,null,vy(c,-136,134,'#ffffff54','#ffffff00','#bbd3ff77'),3.4);
 for(let d of [-1,1]){
  const k=s.arm(d);
  group(c,d*420,0,1-.071*k,0,()=>{
    dot(c,0,0,102,alpha('#f3faff',.124+.38*k),'#e7f4ff5e',2);
    sign(c,0,0,39,d,white,12);
    arc(c,0,0,96,3.4,4.84,'#ffffff71',2.8)
  })
 }
 clip(c,-w/2+4,-135,w-8,274,137,()=>op(c,.14+.18*vr,()=>wash(c,x-82+63*sin(t*3),-11,256,312,'#c8e5ff',.4)));
 function rail(g){
   for(let j=1;j<=5;j++){
    const z=(j-3)*113;
    op(c,sm(78,110,abs(z-x)),()=>txt(c,j,z,0,67,'#dbe8ff',500,num));
    for(let a of [-1,1]){
     stroke(c,z,a*96,z,a*106,'#c9dafa',4);
     if(j<5)for(let k=1;k<4;k++)stroke(c,z+28.25*k,a*101,z+28.25*k,a*105,'#b9c6e28c',2.7)
    }
   }
 }
 clip(c,-303,-128,606,256,90,()=>rail(false));
 dot(c,x,6,86,'#07122630');
 dot(c,x,0,86,rad(c,x-44,-31,185,'#ffffff','#dbe8ff','#9bb8fa','#f3f6ff'));
 // 镜心只读一格。上一格从弧面边缘转走，经过中线才由下一格转正。
 circleclip(c,x,0,82,()=>{
  // 在镜心两边连续折射相邻读数，穿过半格时保持字形的位置连续。
  for(let n=1;n<=5;n++){
   const delta=n-s.v,mag=abs(delta);
   if(mag>.96)continue;
   const z=1-.565*sm(.02,.894,mag);
   const center=delta*86-6*sin(PI*delta)+4*s.kick*s.dir;
   op(c,1-sm(.29,.797,mag),()=>group(c,x+center,0,z*(1+.037*s.kick),0,()=>txt(c,n,0,1,102,'#132849',625,num),1-.374*mag*mag))
  }
  arc(c,x,1,79,3.03,4.63,'#ffffff64',3.3);
  glow(c,x-33,-61,42,11,white,.72,-.49)
 });
 lens(c,x,0,86,t,'#ffffff08');focus(c,x,0,s.h,95,'#b7d5ff',.83)
})


function actionTime(t){
 const f=t*60;
 for(let j=1;j<cfg.sync.length;j++){
  const [a,b]=cfg.sync[j-1],[d,e]=cfg.sync[j];
  if(f<=e)return (a+(f-b)*(d-a)/(e-b))/60
 }
 return t
}


// 同一页可以同时使用多个独立的计数器。重复挂载到同一画布时先释放旧的监听器。
const registry=window.XiaxiaCount||(window.XiaxiaCount=Object.create(null));
const marker=Symbol.for('xiaxia.motion.counter.mount');
const id=spec.id, duration=(spec.end-spec.start)/60, origin=cfg.sync[0][0]/60;
const lastDemo=new WeakMap();
function viewport(canvas,options){
 const height=options.compact?680:H,scale=min(canvas.width/W,canvas.height/height);
 return {scale,left:(canvas.width-scale*W)/2,top:(canvas.height-scale*height)/2-(options.compact?Y-340:0)*scale};
}
function paintFrame(canvas,options,t,live){
 const c=canvas.getContext('2d'),{scale,left,top}=viewport(canvas,options);
 if(!scale)return;
 c.save();
 try{
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(scale,0,0,scale,left,top);
  c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high';
  const labels=options.labels&&!options.compact;
  if(!options.transparent)base(c,id,t);
  if(!live && id===1 && !options.compact && overture(c,t,t/pulseT,labels))return;
  shots[id](c,t,live?{live}:{});
  if(labels)label(c,id,t);
 }finally{c.restore()}
}
// 演示只读本款分镜。保留当前可见值，第一次接手从这个数继续。
function demo(canvas,progress=0,options={}){
 const f=spec.start+sat(Number(progress)||0)*(spec.end-spec.start);
 const t=actionTime(f/60)-origin,b=t/pulseT;
 let v=state(id,b,{},id===2&&b<1?.674:spec.lead).v;
 if(id===5){v=9;for(const k of [1,1.5,2,2.25,2.5,2.75,3])v-=sm(k-(k<=2?.244:.145),k,b)}
 if(id===1&&!options.compact&&b<3.98){
  v=1;for(let j=1;j<=4;j++)v+=sm(-.89+.065*j,-.031,b-j);
 }
 if(id===2){
  const a=b<1?.674:.802,s=state(id,b,{},a);
  v=mix(s.from,s.to,sm(.562,.982,intv(-a,0,b-s.k)));
 }
 lastDemo.set(canvas,{v,t});
 paintFrame(canvas,options,t,null);
 if(canvas[marker]&&!canvas[marker].active){
  canvas.dataset.mode='demo';
  const num=String(round(v));
  if(canvas.getAttribute('aria-valuenow')!==num)canvas.setAttribute('aria-valuenow',num);
 }
}
// 命中区域按设计稿反算。图标周围稍放宽，留白处允许滚动浏览。
function hit(x,y,value){
 const ax=abs(x),ay=abs(y);
 if(id===6)return x>=23&&x<=375&&ay<=263?(y<0?1:-1):null;
 if(id===9&&value===0)return ax<=173&&ay<=177?1:null;
 if(id===4&&ax<=205&&ay<185)return 'pull';
 if(id===10&&ax<300&&ay<174)return 'rail';
 const edge=[0,338,420,402,453,378,191,438,371,309,420][id];
 const pad=[0,164,156,159,175,182,0,149,153,162,141][id];
 if(abs(ax-edge)>pad||ay>max(167,pad))return null;
 return x>0?1:-1;
}
function mount(canvas,options={}){
 if(!canvas||typeof canvas.getContext!=='function')throw new TypeError('需要一个 canvas 元素');
 const low=options.min??spec.min,high=options.max??spec.max;
 if(!Number.isInteger(low)||!Number.isInteger(high)||low<spec.min||high>spec.max||low>high)throw new RangeError('请在本款支持的整数范围内设置上下限');
 const clamp=n=>max(low,min(high,round(n)));
 const initial=clamp(Number.isFinite(options.initial)?options.initial:spec.initial);
 canvas[marker]?.destroy();lastDemo.delete(canvas);
 const saved=new Map(['tabindex','role','aria-label','aria-valuemin','aria-valuemax','aria-valuenow','aria-keyshortcuts','data-mode','data-target','data-value','data-effect','data-status','data-draggable'].map(k=>[k,canvas.getAttribute(k)]));
 const originalTouch=canvas.style.touchAction;
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>options.reducedMotion??mq.matches;
 let value=initial,from=value,shown=value,at=-5,time=0,tickId=0,previous=null,counter=1,gesture=null,release=null;
 let active=false,disposed=false,soundAt=null;
 const listeners=[];
 function listen(target,type,fn){target.addEventListener(type,fn);listeners.push(()=>target.removeEventListener(type,fn))}
 function update(){
  canvas.dataset.mode=active?'live':'demo';
  canvas.dataset.target=String(value);
  canvas.setAttribute('aria-valuenow',String(value));
  options.onState?.({active,value,min:low,max:high});
 }
 function sound(kind){options.onSound?.(kind,value)}
 function draw(){
  const calm=reduced(),held=gesture?time-gesture.time:0;
  const elapsed=time-at,d=spec.motionMs/1000;
  const u=calm?1:sat(elapsed/d),h=calm?3:(elapsed-d)/pulseT,delta=value-from;
  const dir=Math.sign(delta),flow=u===1?0:sin(PI*u);
  shown=mix(from,value,ease(u));
  const extra={active:id===5&&gesture?gesture.kind:0,pull:null};
  let down=!!gesture;
  if(id===4){
   if(gesture?.kind==='pull')extra.pull=gesture.offset;
   else if(release&&time-release.t<.35&&!calm){
    const a=time-release.t;
    extra.pull=release.x*(1-sm(0,.192,a))-.072*wave(a-.128,30,14)*Math.sign(release.x)*(abs(release.x)>.43?1:0);
    down=true;
   }
  }
  if(gesture?.kind==='rail')shown=gesture.preview;
  const live={v:shown,h,u,hit:calm?0:bump(h,0,.119,.127),ring:calm?0:wave(h,13,5.6),
   speed:dir*flow,flow,tap:value,dir,from,to:value,delta,k:counter,extra,down,hold:held,elapsed};
  paintFrame(canvas,options,calm?2:time,live);
  const stamp=String(round(shown*1000)/1000);
  if(canvas.dataset.value!==stamp)canvas.dataset.value=stamp;
  if(soundAt!==null&&time>=soundAt){soundAt=null;sound('land')}
 }
 function queue(){
  if(!tickId&&active&&!disposed&&!document.hidden)tickId=requestAnimationFrame(frame);
 }
 function frame(ms){
  tickId=0;
  if(!active||disposed||document.hidden)return;
  const dt=previous===null?0:min(.075,max(0,(ms-previous)/1000));
  previous=ms;time+=dt;
  if(id===5&&gesture&&time>=gesture.repeat){
   const held=time-gesture.time;
   gesture.repeat=time+max(.112,.26-.162*held);
   change(value+gesture.kind,'hold');
  }
  if(!active||disposed)return;
  draw();
  // 空闲时停止逐帧重画。再次按下、切换可见性或修改数值时唤醒。
  if(gesture||time-at<1.15||release&&time-release.t<.38||soundAt!==null)queue();
  else previous=null;
 }
 function stop(){cancelAnimationFrame(tickId);tickId=0;previous=null;soundAt=null}
 function change(n,source,instant=false){
  if(!Number.isFinite(n)||disposed)return false;
  const next=clamp(n),old=value;
  if(next===old&&!instant)return false;
  value=next;from=instant?next:shown;at=instant?time-5:time;counter++;
  if(active){
   if(next!==old&&!instant){sound('press');soundAt=time+(reduced()?0:spec.motionMs/1000)}
   update();draw();queue();
  }else{shown=value;update()}
  if(next!==old)options.onChange?.(value,{previous:old,source,key:spec.key});
  return next!==old;
 }
 function activate(resume=false){
  if(disposed||active)return;
  const pos=resume?lastDemo.get(canvas):null;
  if(pos){value=clamp(pos.v);time=pos.t}
  active=true;from=shown=value;at=time-5;release=null;previous=null;
  options.onActivate?.();update();draw();
 }
 function endDrag(cancelled=false){
  if(!gesture)return;
  const old=gesture;gesture=null;canvas.dataset.status='idle';
  if(canvas.hasPointerCapture?.(old.pid))canvas.releasePointerCapture(old.pid);
  if(old.kind==='pull'){
   release={t:time,x:old.offset};
   if(!cancelled&&abs(old.offset)>.43)change(value+Math.sign(old.offset),'drag');
  }else if(old.kind==='rail'){
   const n=cancelled?value:clamp(old.preview);
   if(n===value){from=shown;at=time}
   else change(n,old.moved?'drag':'rail');
  }
  if(active&&!disposed){draw();queue()}
 }
 function deactivate(){
  if(!active)return;
  endDrag(true);active=false;stop();from=shown=value;release=null;update();
 }
 function point(e){
  const r=canvas.getBoundingClientRect(),v=viewport(canvas,options);
  if(!r.width||!r.height||!v.scale)return {x:Infinity,y:Infinity};
  return {x:((e.clientX-r.left)*canvas.width/r.width-v.left)/v.scale-X,
          y:((e.clientY-r.top)*canvas.height/r.height-v.top)/v.scale-Y};
 }
 function track(p){
  if(gesture.kind==='pull')gesture.offset=min(1.07,max(-1.07,(p.x-gesture.x)/250));
  if(gesture.kind==='rail'){
   const before=gesture.preview;
   gesture.preview=max(low,min(high,p.x/113+3));
   if(gesture.moved&&round(before)!==round(gesture.preview))sound('slide');
  }
  draw();queue();
 }
 function start(e){
  if(e.isPrimary===false||e.button>0||gesture||disposed)return;
  const p=point(e),target=active?value:clamp(lastDemo.get(canvas)?.v??initial);
  const kind=hit(p.x,p.y,target);
  if(kind===null)return;
  activate(true);
  canvas.focus({preventScroll:true});
  release=null;
  gesture={pid:e.pointerId,kind,x:p.x,y:p.y,offset:0,preview:value,time,repeat:time+.386,moved:false};
  if(canvas.setPointerCapture&&e.pointerId!==undefined)try{canvas.setPointerCapture(e.pointerId)}catch{}
  canvas.dataset.status=typeof kind==='string'?'drag':'press';
  if(typeof kind==='number')change(value+kind,'pointer');
  if(gesture)track(p);
 }
 function move(e){
  if(!gesture||e.pointerId!==gesture.pid)return;
  const p=point(e);
  if(Math.hypot(p.x-gesture.x,p.y-gesture.y)>8)gesture.moved=true;
  if(id===5&&hit(p.x,p.y,value)!==gesture.kind){endDrag(true);return}
  if(typeof gesture.kind==='string')track(p);
 }
 function up(e){
  if(!gesture||e.pointerId!==gesture.pid)return;
  const p=point(e);
  if(typeof gesture.kind==='string')track(p);
  endDrag(abs(p.y)>302||abs(p.x)>790);
 }
 function cancel(e){if(gesture&&(!e||e.pointerId===undefined||e.pointerId===gesture.pid))endDrag(true)}
 function byKey(e){
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'){cancel();return}
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','+','-','=',' ','Enter','Home','End','R','r'].includes(e.key))return;
  e.preventDefault();cancel();activate(true);
  if(e.key.toLowerCase()==='r'){reset();return}
  const n=e.key==='Home'?low:e.key==='End'?high:value+(['ArrowLeft','ArrowDown','-'].includes(e.key)?-1:1);
  change(n,'keyboard');
 }
 function reset(){
  if(disposed)return;
  cancel();release=null;soundAt=null;counter=0;activate();
  change(initial,'reset',true);
 }
 function setValue(n,source='api'){
  if(disposed||!Number.isFinite(n))return false;
  cancel();activate();return change(n,source);
 }
 function destroy(){
  if(disposed)return;
  disposed=true;active=false;stop();cancel();listeners.forEach(f=>f());
  saved.forEach((v,k)=>{if(v===null)canvas.removeAttribute(k);else canvas.setAttribute(k,v)});
  canvas.style.touchAction=originalTouch;lastDemo.delete(canvas);delete canvas[marker];
 }
 canvas.style.touchAction=spec.draggable?'pan-y':'manipulation';
 canvas.dataset.effect=spec.key;canvas.dataset.draggable=String(spec.draggable);
 canvas.tabIndex=0;canvas.setAttribute('role','spinbutton');
 canvas.setAttribute('aria-label',spec.name+'，计数');canvas.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight Home End R');
 canvas.setAttribute('aria-valuemin',String(low));canvas.setAttribute('aria-valuemax',String(high));
 listen(canvas,'pointerdown',start);listen(canvas,'pointermove',move);listen(canvas,'pointerup',up);
 listen(canvas,'pointercancel',cancel);listen(canvas,'lostpointercapture',cancel);
 listen(canvas,'keydown',byKey);listen(canvas,'blur',cancel);listen(window,'blur',cancel);
 listen(document,'visibilitychange',()=>{if(document.hidden){cancel();stop()}else if(active){draw();queue()}});
 listen(mq,'change',()=>{if(active){draw();queue()}});
 const api=Object.freeze({get value(){return value},get active(){return active},setValue,
  increment:()=>setValue(value+1),decrement:()=>setValue(value-1),reset,activate,deactivate,destroy});
 canvas[marker]=api;
 if(options.active===false)update();else activate();
 return api;
}
registry[spec.key]=Object.freeze({mount,demo,draw:demo,duration,spec:Object.freeze(spec)});

})();
