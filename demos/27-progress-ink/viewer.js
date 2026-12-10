// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》双模式交互播放器
// 支持原片 60fps 128 BPM 物理充能演示 + 真实拖拽进度条/点击定位/滚轮调节/一键冲满 100% + 离线材质微拟音。
(() => {
  const get = (id) => document.getElementById(id);
  const cfg = window.EFFECT_SETTINGS || {};
  const FX = window.ProgressEffect;
  const spec = FX.config;

  const canvas = get("progressCanvas");
  const stageWrap = get("stageWrap");
  const progress = get("time");
  const playButton = get("play");
  const modeButton = get("mode");
  const soundButton = get("sound");
  const status = get("status");
  const readout = get("readout");

  const W = 1440;
  const H = 1080;
  const CX = 720;
  const DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  const ctx = canvas.getContext("2d", { alpha: false });

  const length = Number(spec.duration) || 2.3;
  const speed = Number(cfg.speed) || 1;
  const barW = Number(spec.barWidth) || 840;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = window.ProgressAudio ? window.ProgressAudio.create() : null;

  let mode = "demo"; // "demo" | "live"
  let running = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;
  let prevDemoDone = false;
  let prevDemoBucket = -1;

  // 真实互动模式状态
  let liveClock = 0;
  let lastLiveNow = 0;
  let targetP = 0.62;
  let curP = 0.62;
  let dtDone = 0;
  let dragging = false;
  let activePointerId = null;
  let autoCharging = false;
  let autoChargeVel = 0.72;
  let prevLiveBucket = 6;
  let doneSoundFired = false;

  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function updateReadout(t) {
    if (progress) progress.value = t.toFixed(3);
    if (readout) readout.textContent = `${t.toFixed(2)} / ${length.toFixed(2)} 秒`;
  }

  function renderDemoAt(t) {
    const pos = ((t % length) + length) % length;
    const f = Math.round(pos * 60);
    if (f === paintedFrame && mode === "demo") return;
    paintedFrame = f;

    const st = FX.evalDemo(pos);
    const bucket = Math.floor(st.p * 12);
    if (running && audio && audio.isEnabled()) {
      if (bucket > prevDemoBucket && st.p > 0.02 && st.p < 0.995) {
        audio.step(spec.kind, st.p);
      }
      if (st.dtDone > 0 && !prevDemoDone) {
        audio.complete(spec.kind);
      }
    }
    prevDemoBucket = pos < 0.08 ? -1 : bucket;
    prevDemoDone = st.dtDone > 0;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.render(ctx, st.p, pos, st.dtDone);
    updateReadout(pos);
  }

  function renderLiveFrame(now) {
    if (!lastLiveNow) lastLiveNow = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastLiveNow) / 1000));
    lastLiveNow = now;
    liveClock += dt;

    if (autoCharging) {
      targetP = clamp(targetP + autoChargeVel * dt, 0, 1);
      if (targetP >= 1) {
        autoCharging = false;
      }
    }

    const follow = dragging ? 18 : 11;
    const alpha = 1 - Math.exp(-follow * dt);
    curP += (targetP - curP) * alpha;
    if (Math.abs(targetP - curP) < 0.0015) curP = targetP;

    const bucket = Math.floor(curP * 14);
    if (bucket !== prevLiveBucket && curP > 0.01 && curP < 0.995) {
      if (audio && audio.isEnabled()) audio.step(spec.kind, curP);
      prevLiveBucket = bucket;
    }

    if (curP >= 0.996 && targetP >= 0.995) {
      curP = 1;
      dtDone += dt;
      if (!doneSoundFired) {
        doneSoundFired = true;
        if (audio && audio.isEnabled()) audio.complete(spec.kind);
        setStatus(`${spec.name} 已冲满 100%！继续向左拖动或点击「充能至 100%」可重演满格大招。`);
      }
    } else {
      dtDone = 0;
      doneSoundFired = false;
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.render(ctx, clamp(curP, 0, 1), liveClock, dtDone);
  }

  function loop(now) {
    if (mode === "demo") {
      if (!running) {
        raf = 0;
        return;
      }
      playTime = (((now - anchor) / 1000) * speed) % length;
      renderDemoAt(playTime);
      raf = requestAnimationFrame(loop);
    } else {
      renderLiveFrame(now);
      raf = requestAnimationFrame(loop);
    }
  }

  function startDemo() {
    running = true;
    playButton.textContent = "暂停";
    anchor = performance.now() - (playTime / speed) * 1000;
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function pauseDemo() {
    running = false;
    playButton.textContent = "播放";
    if (raf && mode === "demo") {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function setMode(nextMode, keepProgress) {
    if (nextMode === mode) return;
    mode = nextMode;
    const isLive = mode === "live";
    modeButton.setAttribute("aria-pressed", String(isLive));
    modeButton.textContent = isLive ? "回到定稿演示" : "自己操作";
    get("timeline").hidden = isLive;
    get("actions").hidden = !isLive;
    if (isLive) {
      running = false;
      if (!keepProgress) {
        const snap = FX.evalDemo(playTime);
        targetP = clamp(snap.p, 0.08, 0.85);
        curP = targetP;
        dtDone = 0;
        doneSoundFired = false;
      }
      autoCharging = false;
      lastLiveNow = performance.now();
      setStatus(cfg.hint || "左右拖动进度条、滚轮微调或点击「充能至 100%」触发满格大招！");
      if (!raf) raf = requestAnimationFrame(loop);
    } else {
      dragging = false;
      autoCharging = false;
      paintedFrame = -1;
      setStatus("定稿演示：循环播放原片 128 BPM 60 fps 物理充能节奏，直接拖动画面即可上手操作。");
      renderDemoAt(playTime);
      if (!reduce) startDemo();
    }
  }

  function clientToProgress(clientX) {
    const rect = canvas.getBoundingClientRect();
    const xLogical = ((clientX - rect.left) / Math.max(1, rect.width)) * W;
    const left = CX - barW / 2;
    return clamp((xLogical - left) / barW, 0, 1);
  }

  function triggerCharge() {
    if (mode !== "live") setMode("live", true);
    if (targetP >= 0.96) {
      targetP = 0;
      curP = 0;
      dtDone = 0;
      doneSoundFired = false;
    }
    autoCharging = true;
    autoChargeVel = 0.78;
    setStatus(`正在充能 ${spec.name} 至 100% 触发满格物理大招……`);
  }

  function triggerStep() {
    if (mode !== "live") setMode("live", true);
    autoCharging = false;
    if (targetP >= 0.995) {
      targetP = 0.2;
      curP = 0;
      dtDone = 0;
      doneSoundFired = false;
    } else {
      targetP = clamp(Math.round((targetP + 0.2) * 100) / 100, 0, 1);
    }
    setStatus(`当前进度：${Math.round(targetP * 100)}%（支持左右拖动、滚轮微调或按空格一键冲满）`);
  }

  function triggerReset() {
    if (mode !== "live") setMode("live", true);
    autoCharging = false;
    targetP = 0;
    dtDone = 0;
    doneSoundFired = false;
    setStatus("已归零至 0%，向右拖动或点击「充能至 100%」重新蓄能。");
  }

  // 舞台鼠标/触控直接拖拽与点击定位
  stageWrap.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (mode !== "live") setMode("live", true);
    dragging = true;
    autoCharging = false;
    activePointerId = e.pointerId;
    if (stageWrap.setPointerCapture) {
      try { stageWrap.setPointerCapture(e.pointerId); } catch {}
    }
    targetP = clientToProgress(e.clientX);
    setStatus(`拖拽中：${Math.round(targetP * 100)}%（拖到最右端 100% 触发满格大招）`);
  });

  stageWrap.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    targetP = clientToProgress(e.clientX);
    setStatus(`拖拽中：${Math.round(targetP * 100)}%（拖到最右端 100% 触发满格大招）`);
  });

  function endDrag(e) {
    if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    dragging = false;
    activePointerId = null;
  }
  stageWrap.addEventListener("pointerup", endDrag);
  stageWrap.addEventListener("pointercancel", endDrag);

  stageWrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (mode !== "live") setMode("live", true);
      autoCharging = false;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY;
      targetP = clamp(targetP + delta * 0.0008, 0, 1);
      setStatus(`滚轮调节：${Math.round(targetP * 100)}%`);
    },
    { passive: false }
  );

  // 键盘操作
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      triggerCharge();
    } else if (e.code === "ArrowRight") {
      e.preventDefault();
      if (mode !== "live") setMode("live", true);
      autoCharging = false;
      targetP = clamp(targetP + 0.06, 0, 1);
      setStatus(`当前进度：${Math.round(targetP * 100)}%`);
    } else if (e.code === "ArrowLeft") {
      e.preventDefault();
      if (mode !== "live") setMode("live", true);
      autoCharging = false;
      targetP = clamp(targetP - 0.06, 0, 1);
      setStatus(`当前进度：${Math.round(targetP * 100)}%`);
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      triggerReset();
    }
  });

  // 控制栏绑定
  progress.min = 0;
  progress.max = length;
  progress.step = 1 / 60;
  progress.oninput = () => {
    pauseDemo();
    playTime = Number(progress.value) || 0;
    paintedFrame = -1;
    renderDemoAt(playTime);
  };
  playButton.onclick = () => (running ? pauseDemo() : startDemo());
  get("restart").onclick = () => {
    playTime = 0;
    paintedFrame = -1;
    renderDemoAt(0);
    startDemo();
  };
  modeButton.onclick = () => setMode(mode === "demo" ? "live" : "demo");

  Array.from(get("actions").querySelectorAll("button[data-act]")).forEach((btn) => {
    btn.onclick = () => {
      const act = btn.getAttribute("data-act");
      if (act === "charge") triggerCharge();
      else if (act === "step") triggerStep();
      else if (act === "reset") triggerReset();
    };
  });

  if (soundButton && audio) {
    soundButton.onclick = async () => {
      try {
        const on = await audio.toggle();
        soundButton.setAttribute("aria-pressed", String(on));
        soundButton.textContent = on ? "关闭声音" : "开启声音";
        if (on) audio.step(spec.kind, mode === "live" ? curP : 0.6);
      } catch {
        setStatus("此浏览器无法启用声音，画面与交互仍可正常使用。");
      }
    };
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "demo") pauseDemo();
  });
  window.addEventListener("pagehide", () => {
    pauseDemo();
    audio && audio.dispose();
  });

  // 立即就绪
  get("panel").disabled = false;
  setStatus("定稿演示：循环播放原片 128 BPM 60 fps 物理充能节奏，直接拖动画面即可上手操作。");
  renderDemoAt(0);
  if (!reduce) startDemo();

  // 兼容全站自动化与展馆控制 API
  window.singleEffect = {
    seek(t) {
      if (mode !== "demo") setMode("demo");
      pauseDemo();
      playTime = clamp(Number(t) || 0, 0, length);
      paintedFrame = -1;
      renderDemoAt(playTime);
    },
    play() {
      if (mode !== "demo") setMode("demo");
      startDemo();
    },
    pause() {
      pauseDemo();
    },
    setMode(m) {
      setMode(m === "live" ? "live" : "demo");
    },
    setProgress(p) {
      if (mode !== "live") setMode("live", true);
      autoCharging = false;
      targetP = clamp(Number(p) || 0, 0, 1);
      curP = targetP;
      dtDone = curP >= 1 ? 0.12 : 0;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      FX.render(ctx, curP, liveClock, dtDone);
    },
    action(act) {
      if (act === "charge") triggerCharge();
      else if (act === "step") triggerStep();
      else if (act === "reset") triggerReset();
    },
    get duration() {
      return length;
    },
    get mode() {
      return mode;
    },
    get ready() {
      return true;
    },
  };
})();
