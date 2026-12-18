// 单件试玩页。所有视觉和真实行为由 effect.js 内的 Web Component 提供。
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const mount = $('surface'), wrap = $('stage'), ui = mount.firstElementChild;
  const {palettes,colorMap} = window.Afterglow;
  const slug = document.body.dataset.item;
  const memo = $('message'), original = ui.value;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const options = [...document.querySelectorAll('button[data-tone]')];
  let demo=false, tick=0, when=0, last=-1, alarm=0;
  const zones = ['Europe/Warsaw','Pacific/Auckland','America/Toronto','Asia/Shanghai','Europe/Lisbon','Australia/Sydney'];
  const path = ['flower','orbit','water','butterfly'];
  function tone(name) {
    mount.palette=name;
    document.documentElement.style.setProperty('--accent',colorMap[name].accent);
    for(const n of options)n.setAttribute('aria-pressed',String(n.dataset.tone===name));
  }
  tone(mount.getAttribute('palette'));
  options.forEach(n => n.onclick=()=>tone(n.dataset.tone));
  const status = s => { memo.textContent=s; };
  function audio(on) {
    mount.audio=on;
    $('sound').setAttribute('aria-pressed',String(on));
    $('sound').textContent=on?'关闭触音':'开启触音';
    if(slug==='switches' && ui.value[1]!==on)ui.value=[ui.value[0],on];
  }
  function sync() {
    if(slug==='brightness')mount.brightness=ui.value;
    if(slug==='switches'){ mount.motion=ui.value[0];audio(ui.value[1]); }
    if(slug==='progress')ui.setAttribute('aria-valuenow',String(ui.value));
    if(slug==='clock')ui.setAttribute('aria-label','切换城市，当前为 '+ui.shadowRoot.querySelector('.city').textContent);
  }
  ui.addEventListener('input',sync);
  ui.addEventListener('change',sync);
  ui.addEventListener('submit',()=>{status('已添加　'+ui.value);ui.value='';});
  ui.addEventListener('export',()=>status('已生成 2880 × 2160 的 PNG 图像'));
  ui.addEventListener('finish',()=>status('时间到了'));
  // 给原本由待办进度和地区选择驱动的两个展示组件配上独立操作。
  if(slug==='progress'){
    ui.tabIndex=0;
    ui.setAttribute('role','slider');
    ui.setAttribute('aria-label','调整完成进度');
    ui.setAttribute('aria-valuemin','0');ui.setAttribute('aria-valuemax','100');
    ui.style.touchAction='none';ui.style.cursor='ew-resize';
    const set=n=>{const last=ui.value;ui.value=n;sync();if(Math.floor(last/10)!==Math.floor(ui.value/10))ui.chime(1);};
    function move(ev) {
      const r=ui.shadowRoot.querySelector('.rail').getBoundingClientRect();
      set(100*(ev.clientX-r.left)/r.width);
    }
    ui.addEventListener('pointerdown',e=>{if(e.button!==0)return;ui.setPointerCapture(e.pointerId);move(e)});
    ui.addEventListener('pointermove',e=>{if(ui.hasPointerCapture(e.pointerId))move(e)});
    ui.addEventListener('keydown',e=>{
      const step=e.shiftKey?10:1;
      const v={Home:0,End:100,ArrowDown:ui.value-step,ArrowLeft:ui.value-step,ArrowUp:ui.value+step,ArrowRight:ui.value+step}[e.key];
      if(v!==undefined){e.preventDefault();e.stopPropagation();set(v)}
    });
  }
  if(slug==='clock'){
    ui.setAttribute('role','button');ui.tabIndex=0;ui.style.cursor='pointer';
    const next=dir=>{ui.value=zones[(zones.indexOf(ui.value)+zones.length+dir)%zones.length];ui.chime(2);sync()};
    ui.addEventListener('click',()=>next(1));
    ui.addEventListener('keydown',e=>{
      if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();next(e.key==='ArrowLeft'?-1:1)}
    });
  }
  if(slug==='switches' && still.matches)ui.value=[false,false];
  sync();
  $('sound').onclick=()=>{audio(!mount.audio);ui.chime(3)};
  // 单件可在暗室中独立调整，不触发真实下载、播放或提交。
  function draw(ms) {
    if(!demo)return;
    const t=(ms-when)/1000;
    const n=Math.floor(t/1.65), ratio=(1-Math.cos(t*1.18))*.5;
    if(!still.matches){
      if(slug==='brightness'||slug==='progress')ui.value=Math.round(16+ratio*82);
      if(slug==='player')ui.currentTime=ratio*(ui.duration-.1);
      if(n!==last){
        last=n;
        if(['picker','ratio','select','motifs'].includes(slug))ui.value=ui.items[(n+1)%ui.items.length];
        if(slug==='clock')ui.value=zones[n%zones.length];
        if(slug==='player')ui.value=path[Math.floor(n/2)%4];
        if(slug==='checklist')ui.value=ui.items.map((_,i)=>i<n%(ui.items.length+1));
        if(slug==='switches')ui.value=[!!(n%2),mount.audio];
        if(slug==='calendar')ui.value='2026-12-'+String(16+n%7);
        if(slug==='timer')ui.value=[1500,1800,2100,2520,2400][n%5];
        if(slug==='stepper')ui.value=[25,30,35,40,42,41][n%6];
        if(slug==='heart')ui.value=Boolean(n%2);
        if(slug==='input')ui.value=['给','给短片','给短片配乐',''][n%4];
        if(slug==='wallpaper')tone(palettes[n%4]);
      }
      sync();
    }
    tick=requestAnimationFrame(draw);
  }
  function setMode(play){
    demo=play;
    cancelAnimationFrame(tick);
    $('mode').setAttribute('aria-pressed',String(!demo));
    $('mode').textContent=demo?'自己操作':'循环演示';
    if(demo){
      ui.pause?.();if(slug==='select')ui.open(false);
      when=performance.now();last=-1;tick=requestAnimationFrame(draw);
    }
  }
  $('mode').onclick=()=>setMode(!demo);
  for(const type of ['pointerdown','keydown','wheel','focusin'])mount.addEventListener(type,()=>{if(demo)setMode(false)},{capture:true,passive:true});
  $('restart').onclick=()=>{
    setMode(false);ui.pause?.();
    if(slug==='select')ui.open(false);
    if(slug==='player')ui.currentTime=0;
    if(slug!=='wallpaper')ui.value=Array.isArray(original)?[...original]:original;
    if(slug==='switches')ui.value=[!still.matches,false];
    if(slug==='timer')ui.reset();
    tone(document.body.dataset.tone);
    status('');sync();
  };
  const resize=()=>{
    const w=wrap.clientWidth,h=wrap.clientHeight;
    const max=Number(document.body.dataset.width);
    const compact=['player','calendar','clock','timer','picker','checklist'].includes(slug);
    const ratio={player:.78,calendar:.93,clock:1,timer:1,picker:1.31,checklist:1.15}[slug]||1.89;
    const actual=Math.max(96,Math.min(w*(compact?.877:.853),Math.max(136,h-38)*ratio,max));
    mount.style.width=actual+'px';
    mount.refresh();
  }
  const ro=new ResizeObserver(resize);ro.observe(wrap);resize();
  if(still.matches)$('mode').hidden=true;
  document.addEventListener('visibilitychange',()=>{if(document.hidden && slug==='player')ui.pause()});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(tick);ui.pause?.()});
})();
