// 夏夏的AI灵感 · 第 38 期 · 07 层叠计数 · MIT
(()=>{
'use strict';
const spec={
  "id": 7,
  "key": "stack",
  "name": "层叠计数",
  "hint": "点加号摞一张卡片，点减号抽走顶层。",
  "min": 1,
  "max": 5,
  "initial": 3,
  "start": 731,
  "end": 844,
  "fps": 60,
  "lead": 0.607,
  "motionMs": 279,
  "draggable": false
};
const cfg={
  "colors": {
    "6": [
      "#edf1fa",
      "#ccd5e8"
    ]
  },
  "halo": {
    "6": "#728ddc"
  },
  "names": {
    "6": "层叠计数"
  },
  "values": {
    "6": [
      3,
      4,
      3,
      4
    ]
  },
  "dark": {
    "7": false
  },
  "sync": [
    [
      731.25,
      731
    ],
    [
      759.375,
      759
    ],
    [
      787.5,
      788
    ],
    [
      815.625,
      816
    ],
    [
      843.75,
      844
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
function diskKey(c,x,y,r,dir,s,col,icon,edge,base=0){
 const a=s.arm(dir),k=dir===s.dir?s.kick:0,w=r*(1-.052*a+.034*k);
 group(c,x,y+8*a-3*k,w/r,0,()=>{
   const b=base||11*(1-.78*a);
   shade(c,0,10-5*a,16,'#090e1823',()=>dot(c,0,b,r,edge));
   dot(c,0,b,r,edge);
   dot(c,0,0,r,lin(c,-r*.5,-r,r*.42,r,hue(col,white,col===white?.7:.14),col,hue(col,edge,.22)),vy(c,-r,r,'#ffffffa3','#ffffff38','#0000001c'),2);
   arc(c,0,0,r-4,3.45,5.14,'#ffffff5a',2);
   sign(c,0,1,.352*r,dir,icon,.113*r,.035*k*dir)
 });
 if(s.dir===dir)focus(c,x,y,s.h,r*.937,edge,.53)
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


// 07 每一层都有独立的纸边、背面和投影，落下后才把余振传给底层。
show(7,(c,b,t,p)=>{
 const s=pressState(7,b,p,.607),a=floor(s.v+.00001),q=s.v-a;
 const step=41,lift=step*max(0,(s.v-1)/2);
 for(let d of [-1,1])diskKey(c,438*d,1,92,d,s,white,'#27365e','#b2bcd4');
 dropShadow(c,0,157+lift,342,94,.33,'#1d355f');
 for(let j=0;j<ceil(s.v-.00001);j++){
   const recent=j===a,prog=recent?sat((q-.015)*1.04):1;
   const aim=Math.sign(s.delta)||1,entry=(1-prog);
   const stamp=wave(s.h-.038*(a-j-1),16.6,7);
   const dx=aim*306*entry*(1+.115*sin(PI*prog)),dy=lift-j*step-134*sin(PI*entry)+4*s.hit-17*stamp*(j+1)/max(1,a);
   if(prog<1)op(c,sm(.05,.84,prog),()=>dropShadow(c,dx*.54,lift-j*step+107,272,68,.39,'#15255e'));
   op(c,sm(.04,.29,prog),()=>group(c,dx,dy,1-.43*entry,aim*(entry*-.165),()=>{
     const tint=sm(-1,0,j-s.v+1);
     rect(c,-190,-121,380,264,52,vy(c,-121,149,'#273660','#0b1847','#1f3664'));
     rect(c,-190,-123,380,253,51,vy(c,-126,148,hue('#7b9bd7','#6086fb',tint),hue('#415c9c','#1b40ab',tint)),'#bbcfff',2.4);
     rect(c,-181,-115,362,235,42,null,vy(c,-115,121,'#ffffff6a','#ffffff28','#c0d8ff6a'),2);
     op(c,1-tint,()=>stroke(c,-141,125,141,125,'#8dbbff',3.2));
     clip(c,-187,-121,374,249,50,()=>op(c,tint*.21,()=>wash(c,-126+216*prog+52*sin(1.9*t),0,262,310,'#effaff',.52)));
     op(c,1-sm(.37,.94,s.v-j-1),()=>txt(c,j+1,0,1,168,white,540,num));
     glow(c,-38,-119,164,9,white,.37)
   }))
 }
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
