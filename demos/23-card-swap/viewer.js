// 夏夏的AI灵感 · 第 23 期卡片组件预览与交互控制器（定稿演示 / 自己操作双模式 + 1600×1200 等比自适应）
(() => {
  const get = (id) => document.getElementById(id);
  const cfg = window.EFFECT_SETTINGS || {};
  const UI = window.CardUI;
  const spec = UI.config;
  const stage = get("stage");
  const canvasHost = get("stageCanvas");
  const progress = get("time");
  const playButton = get("play");
  const modeButton = get("mode");
  const soundButton = get("sound");
  const status = get("status");
  const readout = get("readout");

  const first = spec.start;
  const last = spec.end;
  const length = (last - first) / 60;
  const speed = Number(cfg.speed) || 1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = window.CardAudio ? window.CardAudio.create() : null;

  let mode = "demo";
  let running = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;
  let liveFrame = 0;
  let stageScale = 1;

  function fitStage() {
    const rect = stage.getBoundingClientRect();
    stageScale = Math.max(0.1, rect.width / 1600);
    canvasHost.style.transform = `scale(${stageScale.toFixed(6)})`;
  }

  if (window.ResizeObserver) {
    new ResizeObserver(fitStage).observe(stage);
  }
  window.addEventListener("resize", fitStage, { passive: true });
  fitStage();

  const live = UI.createLive(audio, (msg) => {
    if (msg) status.textContent = msg;
  });

  UI.mount(canvasHost, {
    toStagePoint(e) {
      const rect = stage.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 1600,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 1200,
      };
    },
    ensureLive() {
      if (mode !== "live") setMode("live");
    },
    getMode() {
      return mode;
    },
    getLive() {
      return live;
    },
    setStatus(msg) {
      if (msg) status.textContent = msg;
    },
    wake() {
      schedule();
    },
  });

  function position() {
    if (!running) return playTime;
    return (playTime + ((performance.now() - anchor) / 1000) * speed) % length;
  }

  function draw() {
    if (mode === "demo") {
      const pos = position();
      const frame = Math.min(last - 1, first + Math.floor(pos * 60 + 1e-7));
      if (frame !== paintedFrame) {
        UI.renderDemo(frame);
        paintedFrame = frame;
      }
      progress.value = pos;
      readout.value = pos.toFixed(2) + " / " + length.toFixed(2) + " 秒";
    } else {
      liveFrame += 1;
      UI.renderLive(live.sample(liveFrame), liveFrame);
    }
  }

  function schedule() {
    if (!raf) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        draw();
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
    status.textContent = isLive ? (cfg.hint || "直接点击、悬停或拖动卡片体验真实交互。") : "";
    if (isLive) {
      stage.focus({ preventScroll: true });
      schedule();
    } else {
      paintedFrame = -1;
      draw();
    }
  }

  window.addEventListener("keydown", (e) => {
    if (mode !== "live") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.tagName === "INPUT") return;
    if (live.onKey && live.onKey(e.key)) {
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
      if (mode !== "live") setMode("live");
      const act = btn.getAttribute("data-act");
      const msg = live.action ? live.action(act) : "";
      if (msg) status.textContent = msg;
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

  get("panel").disabled = false;
  fitStage();
  draw();

  window.singleEffect = {
    seek,
    play,
    pause,
    setMode,
    action: (act) => {
      if (mode !== "live") setMode("live");
      const msg = live.action ? live.action(act) : "";
      draw();
      return msg;
    },
    render: () => draw(),
    get frame() {
      return paintedFrame;
    },
    get liveState() {
      return live.sample(liveFrame);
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
