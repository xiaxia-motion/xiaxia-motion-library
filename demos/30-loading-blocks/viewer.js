// 一次演示为四拍。前三拍可用手势推进，末拍把完成动作演完。
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const cfg = window.LOADING, sound = window.loadingSound;
  const wrap = $("stageWrap"), canvas = $("stage");
  // 演示使用与原片一致的不透明画布。单独引用绘图函数时仍可使用透明画布。
  canvas.getContext("2d",{alpha:false});
  const duration = cfg.end - cfg.start, speed = Math.max(0.01, Number(cfg.speed) || 1);
  const bound = x => Math.max(0, Math.min(4, x));
  const hint = "聚焦画面后可按空格或回车，逐拍推进。";
  let manual = false, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let beat = 0, target = 0, soundOn = false, pointer = null, last = performance.now();
  let pending = 0;
  function paint() {
    window.drawLoading(canvas, beat / 4);
    $("time").value = beat * duration / 4;
    $("readout").value = (beat * duration / 4).toFixed(2) + " / " + duration.toFixed(2) + "s";
    if (manual) $("status").textContent = beat >= 4 ? "已完成，再试一次。":hint;
  }
  function renderTo(n, audible = true) {
    const old = beat;
    beat = bound(n);
    if (audible) for (let k=1; k<=3; k++) if (old < k && beat >= k) sound.hit(cfg.id, k);
    paint();
  }
  function play(on) {
    playing = on;
    $("play").textContent = on ? "暂停" : "播放";
    last = performance.now();
    if (on) queue();
  }
  function reset() {
    pointer = null;
    target = 0;
    renderTo(0,false);
    last = performance.now();
  }
  function mode(on) {
    manual = on;
    $("mode").setAttribute("aria-pressed", String(on));
    $("mode").textContent = on ? "切回演示" : "自己操作";
    $("timeline").hidden = on;
    $("actions").hidden = !on;
    $("restart").textContent = on ? "重置" : "重播";
    $("status").textContent = on ? hint : cfg.help;
    reset(); play(!on);
  }
  function queue() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(frame);
  }
  function frame(t) {
    pending = 0;
    const dt = Math.max(0, Math.min(0.1,(t-last)/1000)) * speed;
    last = t;
    if (manual) {
      if (pointer && cfg.gesture==="hold" && target<3) target+=dt*2.05;
      if (target>=2.998) target=4;
      if (Math.abs(beat-target)>0.00001) {
        const rate = beat>=3 ? 4/duration : cfg.gesture==="tap" ? 3.7 : 7;
        renderTo(beat + Math.sign(target-beat)*Math.min(Math.abs(target-beat),dt*rate));
      }
      if (Math.abs(beat-target)>0.00001 || (pointer && cfg.gesture==="hold" && target<3)) queue();
    } else if (playing) {
      const next = beat + dt * 4 / duration;
      renderTo(next % 4); queue();
    }
  }
  function start() {
    if (!manual) mode(true);
    if (beat>=3.999) reset();
    last = performance.now();
  }
  function step() {
    start();
    if (target<3) {
      const n = Math.floor(target) + 1;
      target = n===3 ? 4 : n+0.14;
    }
    queue();
  }
  function angle(x,y,b) {
    return Math.atan2(y-b.y-b.height*516/1080, x-b.x-b.width/2);
  }
  wrap.addEventListener("pointerdown",e=>{
    if (e.button!==0 || !e.isPrimary || pointer) return;
    e.preventDefault();
    wrap.focus({preventScroll:true});
    if (cfg.gesture==="tap") { step(); return; }
    start();
    const box=canvas.getBoundingClientRect();
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,box,at:target,angle:angle(e.clientX,e.clientY,box)};
    wrap.setPointerCapture(e.pointerId);
    queue();
  });
  wrap.addEventListener("pointermove",e=>{
    if (!pointer || e.pointerId!==pointer.id || target>=3) return;
    const {box,x,y,at}=pointer;
    if (cfg.gesture==="turn") {
      const a=angle(e.clientX,e.clientY,box);
      let d=a-pointer.angle;
      if (d>Math.PI) d-=2*Math.PI;
      if (d<-Math.PI) d+=2*Math.PI;
      pointer.angle=a;
      target=bound(target+3*d/(2*Math.PI));
    } else if (cfg.gesture==="right") {
      target=bound(at+3*(e.clientX-x)/(box.width*0.59));
    } else if (cfg.gesture==="up") {
      target=bound(at+3*(y-e.clientY)/(box.height*0.58));
    }
    queue();
  });
  function release(e) {
    if (!e || e.pointerId===pointer?.id) pointer=null;
  }
  for (const event of ["pointerup","pointercancel","lostpointercapture"]) wrap.addEventListener(event,release);
  window.addEventListener("blur",()=>release());
  wrap.addEventListener("keydown",e=>{
    if (!["Space","Enter"].includes(e.code)) return;
    e.preventDefault(); if (!e.repeat) step();
  });
  wrap.addEventListener("click",e=>{if(e.detail===0)step()});
  $("mode").onclick=()=>mode(!manual);
  $("restart").onclick=()=>{reset();if(!manual)play(true)};
  $("sound").onclick=()=>{
    soundOn=sound.enable(!soundOn);
    $("sound").setAttribute("aria-pressed",String(soundOn));
    $("sound").textContent=soundOn?"关闭声音":"开启声音";
  };
  $("play").onclick=()=>play(!playing);
  $("time").max=duration;
  function seek(seconds) {
    if (manual) mode(false);
    play(false);
    renderTo(Number(seconds)/duration*4,false);
  }
  $("time").oninput=()=>seek($("time").value);
  window.singleEffect={seek,pause:()=>play(false),play:()=>{if(manual)mode(false);play(true)}};
  document.addEventListener("visibilitychange",()=>{
    last=performance.now();
    if (document.hidden) release(); else queue();
  });
  play(playing); paint();
})();
