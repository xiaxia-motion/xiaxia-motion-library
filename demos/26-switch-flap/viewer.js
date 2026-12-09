// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》双模式交互播放器
// 支持定稿 60fps 128 BPM 三连卡点演示 + 真实按压/拖拽/点击/键盘自由拨动 + 离线材质拟音。
(() => {
  const get = (id) => document.getElementById(id);
  const cfg = window.EFFECT_SETTINGS || {};
  const FX = window.SwitchEffect;
  const spec = FX.config;

  const canvas = get("switchCanvas");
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

  const length = Number(spec.duration) || 2.15;
  const speed = Number(cfg.speed) || 1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = window.SwitchAudio ? window.SwitchAudio.create() : null;

  let mode = "demo"; // "demo" | "live"
  let running = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;
  let prevDemoPos = -1;

  // 真实互动模式状态（与原片同源线性叠加弹簧事件流）
  let liveT = 0;
  let lastLiveNow = 0;
  let liveEvents = []; // [{ press, snap, to, played }]
  let pendingEvent = null; // 按住蓄力中未松手的预览事件
  let liveCurOn = 0;
  let pointerId = null;
  let pointerStartY = 0;
  let dragPullP = 0;

  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

  function updateToggleLabel() {
    const btn = get("actions").querySelector('button[data-act="toggle"]');
    if (btn) btn.textContent = liveCurOn ? "拨回关态（OFF）" : "拨至开态（ON）";
  }

  function pruneOldLiveEvents() {
    // 成对清理已完全收敛的旧 (to:1, to:0) 事件，保持 O(1) 渲染开销且弹簧/翻牌角度零跳变
    while (
      liveEvents.length >= 4 &&
      liveEvents[0].to === 1 &&
      liveEvents[1].to === 0 &&
      liveT - liveEvents[1].snap > 3.2
    ) {
      liveEvents.splice(0, 2);
    }
  }

  function buildState(t, events, segDur) {
    let lastEventIdx = -1;
    let lastSnapDt = 0;
    let lastTo = 0;
    let curOn = 0;
    let pressP = 0;
    let pressDir = 1;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (t >= ev.snap) {
        lastEventIdx = i;
        lastSnapDt = t - ev.snap;
        lastTo = ev.to;
        curOn = ev.to;
      } else if (t >= ev.press && t < ev.snap) {
        pressP = clamp((t - ev.press) / Math.max(0.03, ev.snap - ev.press), 0, 1);
        pressDir = ev.to === 1 ? 1 : -1;
      }
    }
    if (pendingEvent && spec.kind === "lamp" && dragPullP > pressP) {
      pressP = dragPullP;
    }
    return {
      t,
      segT: t,
      events,
      pressP,
      pressDir,
      snapDt: lastEventIdx >= 0 ? lastSnapDt : 0,
      lastSnapDt,
      lastTo,
      lastEventIdx,
      curOn,
      mini: false,
      segDur,
    };
  }

  function computeCameraRig(t, events, segDur, isDemo) {
    const segU = isDemo ? clamp(t / Math.max(0.1, segDur), 0, 1) : 0.5;
    let zoom = isDemo ? 0.992 + (1.032 - 0.992) * (-(Math.cos(Math.PI * segU) - 1) / 2) : 1.0;
    let shakeX = 0;
    let shakeY = 0;
    let rot = 0;
    const breathAmp = spec.kind === "cyber" || spec.kind === "brutal" ? 0.03 : 0.02;

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (t >= ev.press && t < ev.snap) {
        const p = clamp((t - ev.press) / Math.max(0.03, ev.snap - ev.press), 0, 1);
        zoom += (-(Math.cos(Math.PI * p) - 1) / 2) * breathAmp;
      } else if (t >= ev.snap) {
        const d = t - ev.snap;
        if (d < 0.36) {
          const u = clamp((d - 0.24) / 0.12, 0, 1);
          const win = 1 - u * u * (3 - 2 * u);
          zoom += breathAmp * Math.exp(-d * 10.5) * Math.cos(d * 16.0) * win;
          if (spec.kind === "metal") {
            shakeX += Math.exp(-d * 28) * Math.sin(d * 140) * 5.0 * win * (ev.to === 1 ? 1 : -1);
            shakeY += Math.exp(-d * 30) * Math.cos(d * 112) * 2.2 * win;
          } else if (spec.kind === "brutal") {
            shakeY += Math.exp(-d * 24) * Math.sin(d * 98) * 8.5 * win;
            shakeX += Math.exp(-d * 26) * Math.sin(d * 124) * 3.4 * win * (ev.to === 1 ? 1 : -1);
            rot += Math.exp(-d * 26) * Math.sin(d * 76) * 0.007 * win;
          } else if (spec.kind === "pixel") {
            if (d < 0.1) {
              const stepSign = Math.floor(d * 60) % 2 === 0 ? 1 : -1;
              const decay = 1 - d / 0.1;
              shakeX += stepSign * 4.5 * decay;
              shakeY += -stepSign * 2.2 * decay;
            }
          } else if (spec.kind === "flap") {
            shakeY += Math.exp(-d * 26) * Math.sin(d * 92) * 4.8 * win;
          } else if (spec.kind === "cyber" && ev.to === 1) {
            zoom += Math.exp(-d * 14.5) * Math.sin(d * 24.0) * 0.046 * win;
            shakeX += Math.exp(-d * 22) * Math.sin(d * 155) * 6.8 * win;
            shakeY += Math.exp(-d * 22) * Math.cos(d * 132) * 4.8 * win;
          }
        }
      }
    }
    return { zoom, shakeX, shakeY, rot };
  }

  function position() {
    if (!running) return playTime;
    return (playTime + ((performance.now() - anchor) / 1000) * speed) % length;
  }

  function renderDemoAt(pos) {
    const events = spec.demoEvents;
    if (running && audio && audio.enabled && prevDemoPos >= 0) {
      for (const ev of events) {
        const crossed =
          prevDemoPos <= pos
            ? prevDemoPos < ev.snap && pos >= ev.snap
            : pos >= ev.snap;
        if (crossed) audio.play(spec.kind, ev.to === 1);
      }
    }
    prevDemoPos = pos;
    const st = buildState(pos, events, length);
    const rig = computeCameraRig(pos, events, length, true);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.render(ctx, st, rig);
  }

  function renderLiveNow(now) {
    const dt = lastLiveNow ? Math.min(0.05, Math.max(0, (now - lastLiveNow) / 1000)) : 1 / 60;
    lastLiveNow = now;
    liveT += dt;

    if (pendingEvent) {
      pendingEvent.snap = Math.max(pendingEvent.press + 0.11, liveT + 0.0005);
    }

    // 帧精准同步触发排队事件（含 128 BPM 三连击与单次点按）的材质拟音
    for (const ev of liveEvents) {
      if (!ev.played && liveT >= ev.snap) {
        ev.played = true;
        if (audio) audio.play(spec.kind, ev.to === 1);
      }
    }

    pruneOldLiveEvents();
    const allEvs = pendingEvent ? liveEvents.concat([pendingEvent]) : liveEvents;
    const st = buildState(liveT, allEvs, 2.0);
    const rig = computeCameraRig(liveT, allEvs, 2.0, false);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    FX.render(ctx, st, rig);
  }

  function draw(now = performance.now()) {
    if (mode === "demo") {
      const pos = position();
      const frame = Math.min(Math.round(length * 60) - 1, Math.floor(pos * 60 + 1e-7));
      if (frame !== paintedFrame) {
        renderDemoAt(pos);
        paintedFrame = frame;
      }
      progress.value = pos;
      readout.value = pos.toFixed(2) + " / " + length.toFixed(2) + " 秒";
    } else {
      renderLiveNow(now);
    }
  }

  function schedule() {
    if (!raf) {
      raf = requestAnimationFrame((now) => {
        raf = 0;
        draw(now);
        if (running || mode === "live") schedule();
      });
    }
  }

  function pause() {
    playTime = position();
    running = false;
    playButton.textContent = "播放";
  }

  function play() {
    if (mode !== "demo") setMode("demo");
    if (running) return;
    if (playTime >= length) playTime = 0;
    anchor = performance.now();
    prevDemoPos = playTime;
    running = true;
    playButton.textContent = "暂停";
    schedule();
  }

  function seek(s) {
    if (mode !== "demo") setMode("demo");
    const was = running;
    pause();
    playTime = Math.min(length, Math.max(0, Number(s) || 0));
    prevDemoPos = playTime;
    paintedFrame = -1;
    draw();
    if (was) play();
  }

  function queueFlip(delaySec = 0) {
    if (mode !== "live") setMode("live");
    pendingEvent = null;
    const press = liveT + delaySec;
    const snap = press + 0.085;
    liveCurOn = liveCurOn ? 0 : 1;
    liveEvents.push({ press, snap, to: liveCurOn, played: false });
    updateToggleLabel();
    status.textContent = `${spec.name}：已切换至 ${liveCurOn ? "开态（ON）" : "关态（OFF）"}（支持连续快点或按住蓄力松手）`;
    schedule();
  }

  function tripleFlip() {
    if (mode !== "live") setMode("live");
    pendingEvent = null;
    const beat = 0.46875; // 原片 128.00 BPM 标准整拍
    for (let k = 0; k < 3; k++) {
      const press = liveT + k * beat;
      const snap = press + 0.09;
      liveCurOn = liveCurOn ? 0 : 1;
      liveEvents.push({ press, snap, to: liveCurOn, played: false });
    }
    updateToggleLabel();
    status.textContent = `${spec.name}：正在按原片 128 BPM 节拍执行三连往返拨动！`;
    schedule();
  }

  function resetLive() {
    if (mode !== "live") setMode("live");
    liveEvents = [];
    pendingEvent = null;
    liveCurOn = 0;
    dragPullP = 0;
    updateToggleLabel();
    status.textContent = `${spec.name}：已复位关态，点击画面或按空格键随时拨动。`;
    draw();
  }

  function setMode(next) {
    if (next === mode) return;
    pause();
    mode = next;
    const isLive = next === "live";
    get("timeline").hidden = isLive;
    get("actions").hidden = !isLive;
    modeButton.textContent = isLive ? "返回定稿演示" : "自己操作";
    modeButton.setAttribute("aria-pressed", String(isLive));
    if (isLive) {
      lastLiveNow = performance.now();
      liveT = 0.2;
      liveEvents = [];
      pendingEvent = null;
      liveCurOn = 0;
      dragPullP = 0;
      updateToggleLabel();
      status.textContent = cfg.hint || "直接点击、按住蓄力或按空格键拨动开关体验真实物理手感。";
      stageWrap.focus({ preventScroll: true });
      schedule();
    } else {
      paintedFrame = -1;
      status.textContent = "";
      draw();
    }
  }

  // 画布真实触控与鼠标交互（按住蓄力 → 松手触发弹簧切换；演示态直接点击也会自动切入互动态并拨动！）
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (mode !== "live") setMode("live");
    pointerId = e.pointerId;
    pointerStartY = e.clientY;
    dragPullP = 0;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    }
    pendingEvent = {
      press: liveT,
      snap: liveT + 0.11,
      to: liveCurOn ? 0 : 1,
      played: false,
    };
    schedule();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (pointerId === null || e.pointerId !== pointerId || !pendingEvent) return;
    if (spec.kind === "lamp") {
      const dy = Math.max(0, e.clientY - pointerStartY);
      dragPullP = clamp(dy / 110, 0, 1);
    }
  });

  function commitHold(e) {
    if (pointerId === null || (e && e.pointerId !== undefined && e.pointerId !== pointerId)) return;
    pointerId = null;
    dragPullP = 0;
    if (!pendingEvent) return;
    const ev = pendingEvent;
    pendingEvent = null;
    ev.snap = liveT;
    ev.played = true;
    liveCurOn = ev.to;
    liveEvents.push(ev);
    if (audio) audio.play(spec.kind, liveCurOn === 1);
    updateToggleLabel();
    status.textContent = `${spec.name}：已拨至 ${liveCurOn ? "开态（ON）" : "关态（OFF）"}`;
    schedule();
  }

  canvas.addEventListener("pointerup", commitHold);
  canvas.addEventListener("pointercancel", () => {
    pointerId = null;
    pendingEvent = null;
    dragPullP = 0;
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.tagName === "INPUT") return;
    if (e.key === " " || e.key === "Enter") {
      if (mode === "live") {
        e.preventDefault();
        queueFlip(0);
      }
    } else if ((e.key === "r" || e.key === "R") && mode === "live") {
      e.preventDefault();
      tripleFlip();
    }
  });

  playButton.onclick = () => (running ? pause() : play());
  get("restart").onclick = () => {
    pause();
    seek(0);
    play();
  };
  progress.min = 0;
  progress.max = length;
  progress.step = 1 / 60;
  progress.oninput = () => {
    pause();
    seek(+progress.value);
  };
  modeButton.onclick = () => setMode(mode === "demo" ? "live" : "demo");

  Array.from(get("actions").querySelectorAll("button[data-act]")).forEach((btn) => {
    btn.onclick = () => {
      const act = btn.getAttribute("data-act");
      if (act === "toggle") queueFlip(0);
      else if (act === "triple") tripleFlip();
      else if (act === "reset") resetLive();
    };
  });

  if (soundButton && audio) {
    soundButton.onclick = async () => {
      try {
        const on = await audio.toggle();
        soundButton.setAttribute("aria-pressed", String(on));
        soundButton.textContent = on ? "关闭声音" : "开启声音";
      } catch {
        status.textContent = "此浏览器无法启用声音，画面与交互仍可正常使用。";
      }
    };
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  window.addEventListener("pagehide", () => {
    pause();
    audio && audio.dispose();
  });

  get("panel").disabled = false;
  draw();

  window.singleEffect = {
    seek,
    play,
    pause,
    setMode,
    action(act) {
      if (act === "toggle") queueFlip(0);
      else if (act === "triple") tripleFlip();
      else if (act === "reset") resetLive();
      draw();
      return status.textContent;
    },
    render: () => draw(),
    get frame() {
      return paintedFrame;
    },
    get curOn() {
      return liveCurOn;
    },
    get duration() {
      return length;
    },
    get mode() {
      return mode;
    },
  };

  if (!reduce) play();
})();
