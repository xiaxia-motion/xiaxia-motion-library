// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》双模式交互控制器
// 支持原片 60fps 确定性演播 + 真实鼠标/滚轮/拖拽/点击自由操作 + 离线微拟音。
(() => {
  const get = (id) => document.getElementById(id);
  const cfg = window.EFFECT_SETTINGS || {};
  const FX = window.ToolEffect;
  const spec = FX.config;

  const canvas = get("toolCanvas");
  const stageWrap = get("stageWrap");
  const progress = get("time");
  const playButton = get("play");
  const modeButton = get("mode");
  const soundButton = get("sound");
  const status = get("status");
  const readout = get("readout");

  const LW = 1440;
  const LH = 1080;
  const DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  canvas.width = Math.round(LW * DPR);
  canvas.height = Math.round(LH * DPR);
  const ctx = canvas.getContext("2d", { alpha: false });

  const length = Number(spec.duration) || 6.0;
  const speed = Number(cfg.speed) || 1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = window.ToolAudio ? window.ToolAudio.create() : null;

  let mode = "demo";
  let running = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;
  let lastLiveNow = 0;
  let ready = false;
  const imgs = {};

  const liveState = FX.createLiveState ? FX.createLiveState() : {};

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * LW,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * LH,
    };
  }

  function position() {
    if (!running) return playTime;
    return (playTime + ((performance.now() - anchor) / 1000) * speed) % length;
  }

  function draw(now = performance.now()) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (mode === "demo") {
      const pos = position();
      const frame = Math.min(Math.round(length * 60) - 1, Math.floor(pos * 60 + 1e-7));
      if (frame !== paintedFrame) {
        FX.renderDemo(ctx, pos, imgs);
        paintedFrame = frame;
      }
      progress.value = pos;
      readout.value = pos.toFixed(2) + " / " + length.toFixed(2) + " 秒";
    } else {
      const dt = lastLiveNow ? Math.min(0.05, Math.max(0.001, (now - lastLiveNow) / 1000)) : 1 / 60;
      lastLiveNow = now;
      FX.renderLive(ctx, liveState, dt, imgs);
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
    running = true;
    playButton.textContent = "暂停";
    schedule();
  }

  function seek(s) {
    if (mode !== "demo") setMode("demo");
    const was = running;
    pause();
    playTime = Math.min(length, Math.max(0, Number(s) || 0));
    paintedFrame = -1;
    draw();
    if (was) play();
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
    status.textContent = isLive ? cfg.hint || "直接在画布上点击、拖拽或滚轮体验真实交互。" : "";
    if (isLive) {
      lastLiveNow = performance.now();
      stageWrap.focus({ preventScroll: true });
      schedule();
    } else {
      paintedFrame = -1;
      draw();
    }
  }

  function setMsg(msg) {
    if (msg) status.textContent = msg;
  }

  const pointerCtx = {
    audio,
    setStatus: setMsg,
    ensureLive() {
      if (mode !== "live") setMode("live");
    },
    wake: schedule,
  };

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    pointerCtx.ensureLive();
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    }
    const pt = toLogical(e);
    if (FX.onPointerDown) FX.onPointerDown(pt, liveState, pointerCtx);
    schedule();
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = toLogical(e);
    if (mode === "live" && FX.onPointerMove) {
      FX.onPointerMove(pt, liveState, pointerCtx);
      schedule();
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    const pt = toLogical(e);
    if (mode === "live" && FX.onPointerUp) {
      FX.onPointerUp(pt, liveState, pointerCtx);
      schedule();
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!FX.onWheel) return;
      e.preventDefault();
      pointerCtx.ensureLive();
      FX.onWheel(e.deltaY, toLogical(e), liveState, pointerCtx);
      schedule();
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    if (mode !== "live" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.tagName === "INPUT") return;
    if (FX.onKey && FX.onKey(e.key, liveState, pointerCtx)) {
      e.preventDefault();
      schedule();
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
      pointerCtx.ensureLive();
      const act = btn.getAttribute("data-act");
      if (FX.onAction) {
        const msg = FX.onAction(act, liveState, pointerCtx);
        setMsg(msg);
      }
      schedule();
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

  // 预加载当前组件需要的离线图片与字体（无图片时立即就绪）
  const imgSpecs = spec.images || [];
  const loadImgs = imgSpecs.map(
    ([key, src]) =>
      new Promise((res) => {
        const im = new Image();
        im.onload = () => {
          imgs[key] = im;
          res();
        };
        im.onerror = () => res();
        im.src = src;
      })
  );
  const loadFonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();

  Promise.all([loadFonts, ...loadImgs]).then(() => {
    ready = true;
    get("panel").disabled = false;
    paintedFrame = -1;
    draw();
    window.singleEffect = {
      seek,
      play,
      pause,
      setMode,
      action(act) {
        pointerCtx.ensureLive();
        const msg = FX.onAction ? FX.onAction(act, liveState, pointerCtx) : "";
        setMsg(msg);
        draw();
        return msg;
      },
      render: () => draw(),
      get frame() {
        return paintedFrame;
      },
      get duration() {
        return length;
      },
      get mode() {
        return mode;
      },
      get ready() {
        return ready;
      },
    };
    if (!reduce) play();
  });
})();
