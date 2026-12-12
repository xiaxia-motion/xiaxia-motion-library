/* 墨晶 · 横向抽拉卡片。元素自带样式与手势，不依赖工作台。 */
(() => {
  if(customElements.get('ink-deck'))return;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const style = `
    :host{display:block;min-width:0;height:310px;color:#f2f5f4;--accent:#09ec63}
    *{box-sizing:border-box}
    .deck{position:relative;height:100%;display:grid;grid-template-rows:minmax(0,1fr) 33px;isolation:isolate;outline:none}
    .deck:focus-visible{outline:1.5px solid #80fac0;outline-offset:3px;border-radius:12px}
    .stage{position:relative;overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline:none;-webkit-tap-highlight-color:transparent;
      mask-image:linear-gradient(90deg,transparent,#000 2%,#000 98%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 2%,#000 98%,transparent)}
    .stage:active{cursor:grabbing}
    .ground,.ground:after{position:absolute;left:0;bottom:1%;width:100%;height:30%;background:radial-gradient(ellipse at 50% 60%,#e3eaff13,transparent 68%);pointer-events:none}
    .ground:after{content:"";left:var(--spot,50%);bottom:5%;transform:translateX(-50%);width:48%;height:110%;background:radial-gradient(ellipse at 50% 65%,color-mix(in srgb,var(--accent) 18%,transparent),transparent 68%);filter:blur(8px)}
    .tile{position:absolute;left:0;top:0;transform-origin:center;will-change:transform;border-radius:.091em;pointer-events:auto;
      color:#14171b;font-family:"Helvetica Neue",Arial,"PingFang SC",sans-serif;font-size:130px;line-height:1;
      background:linear-gradient(103deg,#fff6,transparent 10%,transparent 92%,#fff8),
        linear-gradient(162deg,#121214e0,#282829d9 15%,#94969efa 32%,#e4e3e8fc 47%,#c3c3c9fc 64%,#868890fd 78%,#1e2127fa 95%);
      border:1px solid #ffffffde;box-shadow:inset 0 0 .025em #fffd,inset .02em .016em .018em #ffffff57,inset -.02em -.018em .04em #12121794,
      -.013em .006em .004em #62656acc,-.022em .01em .002em #f5f6ffa3,-.058em .035em .09em #0008,-.16em .07em .32em #0304134d}
    .tile *{pointer-events:none}
    .tile:before,.tile:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none}
    .tile:before{background:linear-gradient(173deg,#fff1,transparent 17%,#fff2 32%,transparent 44%,#0002),
      linear-gradient(130deg,transparent 28%,#ffffff2e 48%,transparent 67%);box-shadow:inset .035em 0 .015em #ffffff87,inset .049em 0 .006em #0003}
    .tile:after{opacity:var(--live);background:linear-gradient(109deg,#caffdf61 0%,transparent 8%,transparent 83%,#defbeb66 100%),
      radial-gradient(ellipse at 16% 44%,var(--accent),transparent 73%),
      linear-gradient(164deg,#021d13 3%,#048841 29%,#02c859 48%,#006f38 71%,#01341f 94%);
      box-shadow:inset .035em .013em .024em #adffcff2,inset -.02em -.03em .03em #00381988,inset 0 0 .1em var(--accent),
      -.012em 0 .006em #f5fff4,-.028em .004em .01em var(--accent),0 0 .21em #12fe7021}
    .tile[aria-selected=true]{color:white}
    .sheet{position:absolute;inset:0;border-radius:inherit;z-index:2;overflow:hidden}
    .sheen{position:absolute;inset:0;border-radius:inherit;z-index:3;
      background:linear-gradient(126deg,transparent 24%,#fff0 29%,#fff3 44%,#fff0 62%) var(--shine,0%) 0 / 230% 100% no-repeat,
        linear-gradient(90deg,#ffffff12 1%,#fff0 11%,transparent 93%,#ffffff2b);mix-blend-mode:screen}
    .file-lines{position:absolute;left:.103em;top:.23em;right:.1em;display:grid;gap:.046em;opacity:.84}
    .file-lines i{height:.052em;background:#fffffff0;border-radius:.012em}
    .file-lines i:first-child{width:70%;height:.077em}
    .file-lines i:nth-child(3){width:91%}.file-lines i:last-child{width:51%}
    [aria-selected=true] .file-lines i{background:#c1ffe974}
    .people,.percent,.name,.meta,.launch{position:absolute;left:.11em}
    .people{top:56%;display:flex;align-items:center;gap:.025em}
    .people span{font-size:.082em;font-weight:500}
    .people svg,.launch svg{display:block;width:.115em;height:.115em}
    .launch{right:.08em;top:.09em;left:auto;color:white}
    .name{bottom:.101em;font-weight:550;right:.04em}
    .name span,.meta span{font-size:.098em;line-height:1.35;display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .meta{top:.11em;max-width:70%;color:#fff}.meta span{font-size:.078em;letter-spacing:.015em;font-weight:500}
    .percent{top:54%;letter-spacing:-.012em;font-weight:400;text-shadow:0 1px 8px #043d2240}
    .percent b{font-size:.23em;font-weight:450;display:block;letter-spacing:-.04em}
    .percent small{font-size:.57em;letter-spacing:0;margin-left:.08em}
    .sheet .meter,.sheet .percent{opacity:calc(var(--live) - var(--fade))}
    .tile[aria-selected=true] .sheet .people{opacity:var(--fade)}
    .meter{height:.023em;position:absolute;left:.115em;right:.115em;bottom:23%;border-radius:10px;background:#001f1736}
    .meter i{display:block;height:100%;border-radius:inherit;background:#e7fff2;box-shadow:0 1px 4px #eefff959}
    .slip{position:absolute;inset:0 auto auto 0;border-radius:.103em;will-change:transform;isolation:isolate;
      font-family:"Helvetica Neue","PingFang SC",Arial,sans-serif;line-height:1.2;color:#fff;
      border:1px solid #ffffffbc;background:radial-gradient(ellipse 84% 76% at 115% 72%,#f7faff82,transparent 86%),
        linear-gradient(135deg,#ffffff24,#ffffff04 27%,#4544494d 64%,#ffffff30),#131317ad;
      -webkit-backdrop-filter:blur(13px) saturate(.7);backdrop-filter:blur(13px) saturate(.7);
      box-shadow:inset 1px 0 2px #ffffff60,inset 0 -1px 3px #ffffff36,-1px 2px 1px #ffffff80,0 .13em .27em #0009}
    .slip *{pointer-events:none}
    .slip:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(111deg,transparent 14%,#ffffff11 33%,transparent 63%),linear-gradient(147deg,transparent 55%,#fff1 75%,transparent)}
    .slip strong,.slip small,.slip b,.slip span{display:block;position:absolute;font-weight:450;left:10%;max-width:81%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 7px #0006}
    .slip strong{font-size:.115em;max-width:70%;top:13%;font-weight:550}
    .slip small{font-size:.08em;color:#dedfe5;top:31%}
    .slip svg{position:absolute;right:7%;top:14%;width:.107em;height:.107em}
    .slip b{font-size:.214em;bottom:18%;letter-spacing:-.05em}
    .slip span{font-size:.081em;bottom:8%}
    .slip b em{font-style:normal;font-size:.55em;margin-left:.13em}
    .deck.pointer:focus-visible{outline:none}
    .empty{position:absolute;inset:0;display:grid;place-items:center;color:#989da4;font-size:14px}
    footer{display:flex;justify-content:center;align-items:center;gap:14px;white-space:nowrap;color:#b5b9be;font:12px/1.2 "Helvetica Neue","PingFang SC",sans-serif}
    button{background:linear-gradient(135deg,#ffffff1b,#ffffff09);border:1px solid #ffffff26;color:#f4f7fc;border-radius:100%;height:27px;width:27px;padding:0;display:grid;place-items:center;cursor:pointer}
    button:hover{background-color:#ffffff22}button:focus-visible{outline:2px solid #93f9be}button:disabled{opacity:.3;cursor:default}
    footer svg{width:14px;height:14px}output{font-variant-numeric:tabular-nums;color:#eee;min-width:46px;text-align:center}
    .hint{border-left:1px solid #ffffff30;padding-left:14px;letter-spacing:.02em}
    @container (max-width:320px){footer{gap:8px;font-size:11px}.hint{padding-left:8px}}
  `;
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+path+'"/></svg>';
  const cardBody = '<div class="sheet"><div class="file-lines"><i></i><i></i><i></i><i></i></div><div class="meta"><span></span></div><div class="launch">'+icon('M6 18 18 6M6 6h12v12')+'</div><div class="people"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="7" r="4"/><path d="M1 21v-3a7 6 0 0 1 14 0v3zm14-17a4 4 0 0 1 0 8 6 6 0 0 0 0-8m1 9a6 6 0 0 1 7 6v1h-6a9 9 0 0 0-1-7"/></svg><span></span></div><div class="percent"><b></b></div><div class="meter"><i></i></div><div class="name"><span></span></div></div><div class="sheen"></div>';
  class InkDeck extends HTMLElement {
    constructor(){
      super();
      const root = this.attachShadow({mode:'open'});
      root.innerHTML = '<style>'+style+'</style><div class="deck" style="container-type:inline-size" tabindex="0" role="listbox" aria-label="任务卡片，左右键切换，向上抽出，向下收起" aria-orientation="horizontal"><div class="stage"><div class="ground"></div></div><footer role="presentation"><button type="button" aria-label="上一张">'+icon('M15 5 8 12l7 7')+'</button><output aria-live="polite"></output><button type="button" aria-label="下一张">'+icon('M9 5l7 7-7 7')+'</button><span class="hint"></span></footer></div>';
      this.box=root.querySelector('.deck');
      this.stage=root.querySelector('.stage');
      this.stage.insertAdjacentHTML('beforeend','<div class="slip" aria-hidden="true" hidden><strong></strong><small></small><b></b><span>完成度</span>'+icon('M6 18 18 6M6 6h12v12')+'</div>');
      this.slip=root.querySelector('.slip');
      this.out=root.querySelector('output');
      this.hint=root.querySelector('.hint');
      [this.prev,this.next]=root.querySelectorAll('button');
      this._items=[]; this.tiles=[]; this._index=0; this._open=false;
      this.pos=0; this.lift=0; this.hover=-1; this.offset=0; this.step=45;
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.observer=new ResizeObserver(()=>this.paint());
      this.prev.onclick=()=>this.select(this.index-1,false);
      this.next.onclick=()=>this.select(this.index+1,false);
      this.box.addEventListener('keydown',e=>{
        this.box.classList.remove("pointer");
        if(e.target!==this.box && (e.key==='Enter'||e.key===' '))return;
        switch(e.key){
          case 'ArrowRight':this.select(this.index+1,false);break;
          case 'ArrowLeft':this.select(this.index-1,false);break;
          case 'Home':this.select(0,false);break;
          case 'End':this.select(this.tiles.length-1,false);break;
          case 'Escape':case 'ArrowDown':this.close();break;
          case 'ArrowUp':this.open();break;
          case ' ':case 'Enter':this.select(this.index,!this.expanded);break;
          default:return;
        }
        e.preventDefault();
      });
      this.stage.onpointerdown=e=>this.start(e);
      this.stage.onpointermove=e=>this.move(e);
      this.stage.onpointerleave=()=>this.setHover(-1);
      this.box.onblur=()=>this.box.classList.remove('pointer');
      this.stage.onpointerup=e=>this.end(e,false);
      this.stage.onpointercancel=this.stage.onlostpointercapture=e=>this.end(e,true);
      this.stage.addEventListener('wheel',e=>{
        if(this.drag||this.tiles.length<2||e.ctrlKey)return;
        const dx=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
        if(!dx)return;
        const now=performance.now(), dir=Math.sign(dx);
        if((dir<0&&this.index===0)||(dir>0&&this.index===this.tiles.length-1)){
          if(now-this.lastWheel<190)e.preventDefault();
          return;
        }
        e.preventDefault();
        if(now-this.lastWheel<145)return;
        if(Math.sign(this.offset)!==dir)this.offset=0;
        this.offset+=dx*(e.deltaMode?30:1);
        if(Math.abs(this.offset)>=25){
          this.select(this.index+dir,false);
          this.offset=0;this.lastWheel=now;
        }
      },{passive:false});
    }
    connectedCallback(){this.observer.observe(this.stage);this.paint()}
    disconnectedCallback(){this.observer.disconnect();cancelAnimationFrame(this.raf);this.raf=0;this.drag=null}
    set items(arr){this.setItems(arr,this.index)}
    get items(){return this._items}
    get index(){return this._index}
    set index(v){this.select(v,false)}
    get expanded(){return this._open}
    open(){this.select(this.index,true)}
    close(){this.select(this.index,false)}
    setItems(arr=[],index=0,expanded=false){
      this.drag=null;this.hover=-1;
      this._items=arr.slice();
      this.stage.querySelectorAll('.tile,.empty').forEach(el=>el.remove());
      if(!arr.length)this.stage.insertAdjacentHTML('beforeend','<div class="empty">没有匹配的任务</div>');
      this.tiles=arr.map((data,i)=>{
        const el=document.createElement('div');
        el.className='tile';el.innerHTML=cardBody;el.id='card-'+i;el.dataset.index=i;el.setAttribute('role','option');
        const progress=clamp(Math.round(Number(data.progress)||0),0,100);
        el.querySelector('.name span').textContent=data.title;
        el.querySelector('.meta span').textContent=data.meta||'';
        el.querySelector('.people span').textContent=data.members||1;
        el.querySelector('.percent b').innerHTML=progress+'<small>%</small>';
        el.querySelector('.meter i').style.width=progress+'%';
        el.setAttribute('aria-label',data.title+'，进度 '+progress+'%');
        this.stage.append(el);
        return {el,peek:0,live:0};
      });
      this.pos=this._index=clamp(Math.round(+index)||0,0,Math.max(0,arr.length-1));
      this._open=!!expanded&&!!arr.length;this.lift=+this._open;
      if(arr.length)this.tiles[this.index].live=1;
      this.sync();this.paint();
    }
    sync(){
      const n=this.tiles.length;
      const item=this.items[this.index];
      if(!item)this.slip.hidden=true;
      if(item&&item!==this.lastItem){
        this.lastItem=item;
        this.slip.querySelector('strong').textContent=item.title;
        this.slip.querySelector('small').textContent=item.meta||item.subtitle||'';
        this.slip.querySelector('b').innerHTML=clamp(Math.round(+item.progress)||0,0,100)+'<em>%</em>';
      }
      this.tiles.forEach(({el},i)=>el.setAttribute('aria-selected',i===this.index?'true':'false'));
      this.box.setAttribute('aria-activedescendant',n?'card-'+this.index:'');
      this.out.textContent=String(n?this.index+1:0).padStart(2,'0')+' / '+String(n).padStart(2,'0');
      this.prev.disabled=this.index===0;this.next.disabled=this.index>=n-1;
      this.hint.textContent=!n?'请调整筛选条件':this.expanded?'左右滑动 · 下拉收起':'左右滑动 · 上拉抽出';
    }
    select(value,open=false){
      if(!this.tiles.length)return;
      this.drag=null;
      const index=clamp(Math.round(+value)||0,0,this.tiles.length-1);
      const changed=this.index!==index||this.expanded!==!!open;
      if(this.index!==index&&open&&this.expanded&&this.lift>.96)this.lift=0;
      this._index=index;this._open=!!open;this.hover=-1;
      this.sync();this.tick();
      if(changed)this.dispatchEvent(new CustomEvent('deck-change',{bubbles:true,composed:true,detail:{index,item:this.items[index],expanded:this.expanded}}));
    }
    setHover(i){if(i===this.hover)return;this.hover=i;this.tick()}
    target(e){if(e.target.closest('.slip'))return this.index;return +(e.target.closest('.tile')?.dataset.index??-1)}
    start(e){
      if(!e.isPrimary||e.button!==0||!this.tiles.length||this.drag)return;
      this.box.classList.add("pointer");
      this.box.focus({preventScroll:true});
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:this.pos,hit:this.target(e),initial:this.index,open:this.expanded};
      this.stage.setPointerCapture(e.pointerId);this.setHover(-1);
    }
    move(e){
      const d=this.drag;
      if(!d){if(e.pointerType==='mouse')this.setHover(this.target(e));return}
      if(d.id!==e.pointerId)return;
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.axis&&Math.hypot(dx,dy)<6)return;
      if(!d.axis)d.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
      if(d.axis==='x'){
        this.pos=clamp(d.p-dx/Math.max(45,this.step*1.45),0,this.tiles.length-1);
        this._index=Math.round(this.pos);this._open=false;
      }else{
        this._index=d.hit>=0?d.hit:d.initial;
        this.lift=clamp(+(d.open&&this.index===d.initial)-dy/(this.height*.32),0,1);
      }
      this.sync();this.tick();
    }
    end(e,cancel){
      const d=this.drag;
      if(!d||d.id!==e.pointerId)return;
      this.drag=null;
      let next=this.index,open=this.lift>.35;
      if(d.axis==='x'){
        open=false;
        if(next===d.initial&&Math.abs(e.clientX-d.x)>15)next+=Math.sign(d.x-e.clientX);
      }else if(!d.axis){
        next=d.hit<0?d.initial:d.hit;
        open=d.hit>=0&&!(d.open&&d.hit===d.initial);
      }
      this._index=d.initial;this._open=d.open;
      this.select(cancel?d.initial:next,cancel?d.open:open);
    }
    /* 用时间差做阻尼，拖动阶段位置直接跟指针，松手才吸附。 */
    tick(){
      if(this.raf||!this.isConnected)return;
      this.before=performance.now()-10;
      const animate=now=>{
        this.raf=0;
        const rate=this.motion.matches?1:1-Math.exp(-clamp(now-this.before,5,50)/79);
        this.before=now;
        let moving=false;
        const smooth=(a,b)=>{
          if(Math.abs(a-b)<.0015||rate===1)return b;
          moving=true;return a+(b-a)*rate;
        };
        if(this.drag?.axis!=='x')this.pos=smooth(this.pos,this.index);
        if(this.drag?.axis!=='y')this.lift=smooth(this.lift,+this.expanded);
        this.tiles.forEach((t,i)=>{
          t.live=smooth(t.live,+(i===this.index));
          t.peek=smooth(t.peek,+(i===this.hover && i!==this.index));
        });
        this.paint();
        if(moving)this.raf=requestAnimationFrame(animate);
      };
      this.raf=requestAnimationFrame(animate);
    }
    paint(){
      const w=this.stage.clientWidth,h=this.stage.clientHeight,n=this.tiles.length;
      if(!w||!h||!n)return;
      this.height=h;
      const cw=Math.min(w*.335,h*.535,192),ch=cw*1.255;
      const visible=Math.min(n,clamp(Math.floor(w/(cw*.345)),5,11));
      /* 正交投影保持每张卡的倾角相同，避免宽屏边缘卡片侧翻。 */
      const left=clamp(this.pos-Math.floor((visible-1)*.42),0,n-visible);
      const spread=cw*(.33+this.lift*.01);
      const step=this.step=Math.min(cw*.42,(w-cw*.65-spread*2)/Math.max(1,visible-1));
      const center=w/2+(this.pos-left-(visible-1)*.5)*step;
      this.stage.style.setProperty('--spot',center+'px');
      /* 留下绿色卡槽，玻璃内页沿斜线滑出。靠左时改向右侧，避免遮挡。 */
      this.slip.hidden=this.lift<.003;
      if(!this.slip.hidden){
        const targetLeft=clamp(this.index-Math.floor((visible-1)*.42),0,n-visible);
        const targetX=w/2+(this.index-targetLeft-(visible-1)*.5)*step;
        const side=targetX<cw*1.34?1:-1, f=this.lift;
        const sx=clamp(center+side*cw*1.04,cw*.59,w-cw*.59);
        const sy=Math.max(.612*cw,h*.35);
        const ss=this.slip.style;
        ss.fontSize=cw+'px';ss.width=cw*.98+'px';ss.height=cw*.975+'px';
        ss.opacity=clamp(f*1.45,0,1);
        ss.zIndex=String(3*n+30);
        ss.transform='translate3d('+(center+(sx-center)*f-cw*.49)+'px,'+(h*.525+(sy-h*.525)*f-cw*.488)+'px,0) rotateZ('+(-5+side*4*f)+'deg) rotateX('+(12-5*f)+'deg) rotateY('+(-44+(44+side*9)*f)+'deg) scale('+(0.76+.24*f)+')';
      }
      this.tiles.forEach(({el,peek,live},i)=>{
        const dist=i-this.pos,open=this.lift*live;
        const x=center+dist*step+clamp(dist,-1,1)*spread;
        const y=h*.565-live*h*.048-open*h*.014-h*.07*peek+Math.min(Math.abs(dist),5)*h*.002;
        const hidden=x < -cw*.45||x>w+cw*.45;
        el.hidden=hidden;
        if(hidden)return;
        const s=el.style;
        s.fontSize=cw+'px';s.width=cw+'px';s.height=ch+'px';
        s.zIndex=String(10+i+Math.round(live*(n+10)));
        s.opacity=String(clamp(1-Math.max(0,Math.abs(x-w/2)-w/2+cw*.14)/(cw*.36),0,1)*(1-this.lift*(1-live)*.04));
        s.pointerEvents=(x<0||x>w)?'none':'auto';
        s.setProperty('--live',live);
        s.setProperty('--fade',open);
        s.setProperty('--shine',clamp(63-dist*4+peek*25-live*14+open*24,2,98)+'%');
        s.transform='translate3d('+(x-cw/2)+'px,'+(y-ch/2)+'px,0) rotateZ('+(-3-live*3+open*1)+'deg) rotateX('+(16-live*4+open*2)+'deg) rotateY('+(-67+live*23-open*3+peek*6)+'deg) scale('+(1+.036*peek+live*.055+open*.013)+')';
      });
    }
  }
  customElements.define('ink-deck',InkDeck);
})();
