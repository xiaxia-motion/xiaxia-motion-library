// 鼠标、触摸和键盘共用同一条时间轴，走到落点才播放对应音效。
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const cfg = window.CLOCK_DEMO, sound = window.clockSound;
  const wrap = $("stageWrap"), canvas = $("stage");
  canvas.getContext("2d", {alpha:false});
  const duration = cfg.end - cfg.start, speed = Math.max(.01, Number(cfg.speed) || 1);
  const clamp = x => Math.max(0, Math.min(1, x));
  const hint = "聚焦画面后按空格或回车也能操作。";
  let manual = false, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pos = 0, target = 0, soundOn = false, pointer = null;
  let last = performance.now(), pending = 0;
  function paint() {
    window.drawClock(canvas, pos);
    $("time").value = pos * duration;
    $("readout").value = (pos * duration).toFixed(2) + " / " + duration.toFixed(2) + "s";
    if (manual) {
      const msg = pos >= 1 ? "已完成，再试一次。" : hint;
      if ($("status").textContent !== msg) $("status").textContent = msg;
    }
  }
  function renderTo(next, audible = true) {
    const prev = pos;
    pos = clamp(next);
    if (audible && soundOn) {
      const i = cfg.cues.findLastIndex ? cfg.cues.findLastIndex(c => prev < c && pos >= c)
        : cfg.cues.reduce((k,c,j) => prev < c && pos >= c ? j : k, -1);
      if (i >= 0) sound.hit(cfg.id, i);
    }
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
    renderTo(0, false);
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
    const dt = Math.max(0, Math.min(.12,(t-last)/1000)) * speed;
    last = t;
    if (manual) {
      if (pointer && cfg.gesture === "hold") target = clamp(target + dt * .61);
      if (target >= (cfg.gesture === "hold" ? .749 : .989)) target = 1;
      if (target !== pos) {
        const rate = cfg.gesture === "tap" || (cfg.gesture === "hold" && target === 1) ? 1 / duration : 2.4;
        const delta = target - pos;
        renderTo(Math.abs(delta) <= dt * rate ? target : pos + Math.sign(delta) * dt * rate);
      }
      if (target !== pos || (pointer && cfg.gesture === "hold" && target < 1)) queue();
    } else if (playing) {
      const next = pos + dt / duration;
      if (next >= 1) pos = 0;
      renderTo(next % 1); queue();
    }
  }
  function start() {
    if (!manual) mode(true);
    if (pos >= 1) reset();
    if (!pending) last = performance.now();
  }
  function step() {
    start();
    target = cfg.stops.find(s => s > target + 1e-6) || 1;
    queue();
  }
  function angle(x,y,b) {
    return Math.atan2(y-b.y-b.height*500/1080, x-b.x-b.width/2);
  }
  wrap.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary || pointer) return;
    e.preventDefault();
    wrap.focus({preventScroll:true});
    if (cfg.gesture === "tap") { step(); return; }
    start();
    const box=canvas.getBoundingClientRect();
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,box,at:target,angle:angle(e.clientX,e.clientY,box)};
    wrap.setPointerCapture(e.pointerId);
    queue();
  });
  wrap.addEventListener("pointermove", e => {
    if (!pointer || e.pointerId !== pointer.id || target === 1) return;
    const {box,y,at}=pointer;
    if (cfg.gesture === "turn") {
      const a=angle(e.clientX,e.clientY,box);
      let delta=a-pointer.angle;
      if (delta > Math.PI) delta-=2*Math.PI;
      if (delta < -Math.PI) delta+=2*Math.PI;
      pointer.angle=a;
      target=clamp(target+delta/(2*Math.PI));
    } else if (cfg.gesture === "up") {
      target=clamp(at+(y-e.clientY)/(box.height*.58));
    }
    queue();
  });
  function release(e) {
    if (!e || e.pointerId === pointer?.id) pointer = null;
  }
  for (const event of ["pointerup","pointercancel","lostpointercapture"]) wrap.addEventListener(event,release);
  window.addEventListener("blur",()=>release());
  wrap.addEventListener("keydown", e => {
    if (!["Space","Enter"].includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) step();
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
    play(false); renderTo((Number(seconds)||0)/duration,false);
  }
  $("time").oninput=()=>seek($("time").value);
  window.singleEffect={seek,pause:()=>play(false),play:()=>{if(manual)mode(false);play(true)}};
  document.addEventListener("visibilitychange",()=>{
    last=performance.now();
    if (document.hidden) release(); else queue();
  });
  play(playing); paint();
})();
