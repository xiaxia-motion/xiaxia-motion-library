// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》双模式交互播放器
// 支持原片 60fps 128 BPM 演示 + 真实横向/竖向拖拽、点击拨弦/敲击音叉、实体静音反差与 10 种声学材质离线微拟音。
(() => {
  const get = (id) => document.getElementById(id);
  const cfg = window.EFFECT_SETTINGS || {};
  const FX = window.VolumeEffect;
  const spec = FX.config;

  const canvas = get("volumeCanvas");
  const stageWrap = get("stageWrap");
  const progress = get("time");
  const playButton = get("play");
  const modeButton = get("mode");
  const soundButton = get("sound");
  const status = get("status");
  const readout = get("readout");

  const W = 1440;
  const H = 1080;
  const DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  const ctx = canvas.getContext("2d", { alpha: false });

  const length = Number(spec.duration) || 2.0;
  const speed = Number(cfg.speed) || 1;
  const axis = spec.axis || "horizontal";
  if (stageWrap) stageWrap.setAttribute("data-axis", axis);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = window.VolumeAudio ? window.VolumeAudio.create() : null;

  let mode = "demo"; // "demo" | "live"
  let running = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;
  let prevDemoStep = -1;

  // 真实互动模式通用物理状态（所有 10 款音量 UI 共用并映射至各自专属物理态）
  const live = {
    clock: 0,
    lastNow: 0,
    targetVol: 0.72,
    vol: 0.72,
    vel: 0,
    muted: false,
    mutePress: 0,
    pulseAt: -9,
    pulseAmp: 0,
    accentAt: -9,
    accentAmp: 0,
    servoLocked: 0,
    dragging: false,
    pointerId: null,
    prevBucket: 7,
  };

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

    // 演示态按 128 BPM 拍点触发轻量材质音（用户开启声音时有效）
    const beatStep = Math.floor(pos / (60 / 128));
    if (running && audio && audio.isEnabled() && beatStep !== prevDemoStep) {
      if (spec.kind === "braun" && pos > 0.68 && pos < 1.18) {
        audio.cue("braun", 0, "mute");
      } else if (spec.kind === "fork" && pos >= 1.84) {
        audio.cue("fork", 1.0, "accent");
      } else {
        audio.cue(spec.kind, 0.55 + (beatStep % 3) * 0.18, "step");
      }
    }
    prevDemoStep = beatStep;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.renderDemo(ctx, pos);
    updateReadout(pos);
  }

  function renderLiveFrame(now) {
    if (!live.lastNow) live.lastNow = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - live.lastNow) / 1000));
    live.lastNow = now;
    live.clock += dt;

    const goal = live.muted ? 0 : live.targetVol;
    const stiffness = live.dragging ? 260 : 170;
    const damping = live.dragging ? 24 : 18;
    const acc = (goal - live.vol) * stiffness - live.vel * damping;
    live.vel += acc * dt;
    live.vol = clamp(live.vol + live.vel * dt, 0, 1.04);

    const targetMutePress = live.muted ? 1 : 0;
    live.mutePress += (targetMutePress - live.mutePress) * Math.min(1, dt * 16);

    const bucket = Math.floor(clamp(live.vol) * 11);
    if (!live.muted && bucket !== live.prevBucket) {
      if (audio && audio.isEnabled()) audio.cue(spec.kind, clamp(live.vol), "step");
      live.prevBucket = bucket;
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.renderLive(ctx, live);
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

  function setMode(nextMode) {
    if (nextMode === mode) return;
    mode = nextMode;
    const isLive = mode === "live";
    modeButton.setAttribute("aria-pressed", String(isLive));
    modeButton.textContent = isLive ? "回到定稿演示" : "自己操作";
    get("timeline").hidden = isLive;
    get("actions").hidden = !isLive;
    if (isLive) {
      running = false;
      live.lastNow = performance.now();
      setStatus(cfg.hint || "拖动或点击画面实时调节音量，点击下方按钮体验静音或满格冲击！");
      if (!raf) raf = requestAnimationFrame(loop);
    } else {
      live.dragging = false;
      paintedFrame = -1;
      setStatus("定稿演示：循环播放原片 128 BPM 60 fps 声学动效，直接拖动或点击画面即可上手操作。");
      renderDemoAt(playTime);
      if (!reduce) startDemo();
    }
  }

  function pointerToVol(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const nx = clamp((clientX - rect.left) / Math.max(1, rect.width));
    const ny = clamp((clientY - rect.top) / Math.max(1, rect.height));
    if (axis === "vertical") {
      // 上拖加大、下拖减小（映射到画布中心主控件区间 0.22..0.78）
      return clamp((0.78 - ny) / 0.56, 0, 1);
    }
    // 左右拖拽（映射到中心主控件区间 0.22..0.78）
    return clamp((nx - 0.22) / 0.56, 0, 1);
  }

  function triggerPulse(amp = 1.0) {
    live.pulseAt = live.clock;
    live.pulseAmp = amp;
  }

  function triggerAccent(label) {
    if (mode !== "live") setMode("live");
    live.muted = false;
    if (spec.kind === "fader") {
      live.targetVol = 0.68;
      live.servoLocked = 1;
      triggerPulse(0.85);
      if (audio && audio.isEnabled()) audio.cue(spec.kind, 0.68, "accent");
      setStatus("电动推子已伺服精准锁死于黄金基准刻度 0.0 dB！");
    } else if (spec.kind === "fork") {
      live.targetVol = 1.0;
      live.accentAt = live.clock;
      live.accentAmp = 1.15;
      triggerPulse(1.15);
      if (audio && audio.isEnabled()) audio.cue("fork", 1.0, "accent");
      setStatus("已敲响 18K 香槟金音叉「叮嗡——」，双环声波涟漪共鸣绽放！");
    } else if (spec.kind === "string") {
      live.accentAt = live.clock;
      live.accentAmp = 1.0;
      triggerPulse(1.0);
      if (audio && audio.isEnabled()) audio.cue("string", live.targetVol, "accent");
      setStatus(`已在 ${Math.round(live.targetVol * 100)}% 音高位置拨响拉丝铂银琴弦！`);
    } else {
      live.targetVol = 1.0;
      live.accentAt = live.clock;
      live.accentAmp = 1.0;
      triggerPulse(1.0);
      if (audio && audio.isEnabled()) audio.cue(spec.kind, 1.0, "accent");
      setStatus(label || `${spec.name} 已推至 100% 满格峰值！`);
    }
  }

  function toggleMute() {
    if (mode !== "live") setMode("live");
    live.muted = !live.muted;
    live.servoLocked = 0;
    if (audio && audio.isEnabled()) {
      audio.cue(spec.kind, live.muted ? 0 : live.targetVol, live.muted ? "mute" : "step");
    }
    setStatus(live.muted ? "已切换静音（MUTE），再次点击或拖动即可瞬间回涌！" : `已恢复输出：${Math.round(live.targetVol * 100)}%`);
  }

  // 画布鼠标 / 触控直接交互
  stageWrap.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (mode !== "live") setMode("live");
    live.dragging = true;
    live.pointerId = e.pointerId;
    live.servoLocked = 0;
    if (stageWrap.setPointerCapture) {
      try { stageWrap.setPointerCapture(e.pointerId); } catch {}
    }

    if (spec.kind === "fork") {
      const next = live.targetVol < 0.45 ? 0.65 : live.targetVol < 0.85 ? 1.0 : 0.40;
      live.targetVol = next;
      live.muted = false;
      live.accentAt = live.clock;
      live.accentAmp = 0.45 + next * 0.72;
      triggerPulse(live.accentAmp);
      if (audio && audio.isEnabled()) audio.cue("fork", next, next >= 0.95 ? "accent" : "step");
      setStatus(`敲击音叉共鸣：${Math.round(next * 100)}%（再点可连续敲响强弱渐进共鸣）`);
      return;
    }

    const v = pointerToVol(e.clientX, e.clientY);
    live.muted = false;
    live.targetVol = v;
    triggerPulse(0.7 + v * 0.4);
    if (spec.kind === "string" || spec.kind === "brutal" || spec.kind === "subwoofer") {
      live.accentAt = live.clock;
      live.accentAmp = 0.6 + v * 0.55;
      if (audio && audio.isEnabled()) audio.cue(spec.kind, v, v > 0.88 ? "accent" : "step");
    }
    setStatus(`音量调节：${Math.round(v * 100)}%`);
  });

  stageWrap.addEventListener("pointermove", (e) => {
    if (!live.dragging || e.pointerId !== live.pointerId || spec.kind === "fork") return;
    const v = pointerToVol(e.clientX, e.clientY);
    live.muted = false;
    live.targetVol = v;
    live.servoLocked = 0;
    setStatus(`音量调节：${Math.round(v * 100)}%`);
  });

  function endDrag(e) {
    if (!live.dragging || (live.pointerId !== null && e.pointerId !== live.pointerId)) return;
    live.dragging = false;
    live.pointerId = null;
    if (spec.kind === "string") {
      live.accentAt = live.clock;
      live.accentAmp = 0.85 + live.targetVol * 0.35;
      if (audio && audio.isEnabled()) audio.cue("string", live.targetVol, "accent");
      setStatus(`松手拨弦：${Math.round(live.targetVol * 100)}% 泛音余振中……`);
    }
  }
  stageWrap.addEventListener("pointerup", endDrag);
  stageWrap.addEventListener("pointercancel", endDrag);

  stageWrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (mode !== "live") setMode("live");
      live.muted = false;
      live.servoLocked = 0;
      const delta = -e.deltaY;
      live.targetVol = clamp(live.targetVol + delta * 0.0009, 0, 1);
      triggerPulse(0.45);
      setStatus(`滚轮调节音量：${Math.round(live.targetVol * 100)}%`);
    },
    { passive: false }
  );

  // 键盘操作
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.code === "ArrowUp" || e.code === "ArrowRight") {
      e.preventDefault();
      if (mode !== "live") setMode("live");
      live.muted = false;
      live.targetVol = clamp(live.targetVol + 0.08, 0, 1);
      triggerPulse(0.6);
      setStatus(`当前音量：${Math.round(live.targetVol * 100)}%`);
    } else if (e.code === "ArrowDown" || e.code === "ArrowLeft") {
      e.preventDefault();
      if (mode !== "live") setMode("live");
      live.muted = false;
      live.targetVol = clamp(live.targetVol - 0.08, 0, 1);
      triggerPulse(0.4);
      setStatus(`当前音量：${Math.round(live.targetVol * 100)}%`);
    } else if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      triggerAccent();
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      toggleMute();
    }
  });

  // 面板按钮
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
      if (act === "accent") triggerAccent();
      else if (act === "mute") toggleMute();
      else if (act === "mid") {
        if (mode !== "live") setMode("live");
        live.muted = false;
        live.targetVol = 0.65;
        live.servoLocked = 0;
        triggerPulse(0.55);
        if (audio && audio.isEnabled()) audio.cue(spec.kind, 0.65, "step");
        setStatus("已回落至舒适听感 65%");
      }
    };
  });

  if (soundButton && audio) {
    soundButton.onclick = async () => {
      try {
        const on = await audio.toggle();
        soundButton.setAttribute("aria-pressed", String(on));
        soundButton.textContent = on ? "关闭声音" : "开启声音";
        if (on) audio.cue(spec.kind, mode === "live" ? live.targetVol : 0.75, "step");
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

  get("panel").disabled = false;
  setStatus("定稿演示：循环播放原片 128 BPM 60 fps 声学动效，直接拖动或点击画面即可上手操作。");
  renderDemoAt(0);
  if (!reduce) startDemo();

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
    setVolume(v) {
      if (mode !== "live") setMode("live");
      live.muted = false;
      live.targetVol = clamp(Number(v) || 0, 0, 1);
      live.vol = live.targetVol;
      live.accentAt = live.clock;
      live.accentAmp = 0.9;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      FX.renderLive(ctx, live);
    },
    action(act) {
      if (act === "accent") triggerAccent();
      else if (act === "mute") toggleMute();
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
