// 夏夏的AI灵感 · 第 24 期《纯代码像素打斗（月影霜镰 · 四象破阵）》交互播放器
// 支持 35.50 秒 2,130 帧纯代码实时像素渲染 + 原创同步原声开关 + 10 处章节快跳 + 自由出招试玩模式。
(() => {
  const get = (id) => document.getElementById(id);
  const UI = window.PixelDuelUI;
  const canvas = get("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  const loader = get("loader");
  const loaderText = get("loaderText");
  const loaderFill = get("loaderFill");
  const chaptersWrap = get("chapters");
  const progress = get("time");
  const playButton = get("play");
  const modeButton = get("mode");
  const soundButton = get("sound");
  const status = get("status");
  const readout = get("readout");
  const bgm = get("bgm");

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let core = null;
  let imgData = null;
  let duration = 35.5;
  let totalFrames = 2130;
  let fps = 60;

  let mode = "demo"; // "demo" | "live"
  let running = false;
  let soundOn = false;
  let playTime = 0;
  let anchor = 0;
  let raf = 0;
  let paintedFrame = -1;

  // 自由出招模式状态
  const stageOrder = ["A", "B", "C"];
  let stageIdx = 0;
  let sandboxT = 0;
  let lastNow = 0;
  let bursts = [];

  function drawRgba(rgba) {
    if (!imgData) {
      imgData = ctx.createImageData(core.VW, core.VH);
    }
    imgData.data.set(rgba);
    ctx.putImageData(imgData, 0, 0);
  }

  function syncAudioTime(t, shouldPlay) {
    if (!bgm || !soundOn || mode !== "demo") return;
    try {
      const target = Math.max(0, Math.min(duration - 0.05, t));
      if (Math.abs((bgm.currentTime || 0) - target) > 0.14) {
        bgm.currentTime = target;
      }
      if (shouldPlay && bgm.paused) {
        bgm.play().catch(() => {});
      } else if (!shouldPlay && !bgm.paused) {
        bgm.pause();
      }
    } catch {}
  }

  function currentPos() {
    if (!running) return playTime;
    if (soundOn && bgm && !bgm.paused && !bgm.ended && bgm.readyState >= 2) {
      const ct = bgm.currentTime;
      if (Number.isFinite(ct) && ct >= 0 && ct < duration) {
        return ct;
      }
    }
    return (playTime + (performance.now() - anchor) / 1000) % duration;
  }

  function updateChapterHighlight(pos) {
    const btns = chaptersWrap.querySelectorAll("button[data-sec]");
    let activeIdx = 0;
    for (let i = 0; i < UI.CHAPTERS.length; i++) {
      if (pos + 0.05 >= UI.CHAPTERS[i].sec) activeIdx = i;
    }
    btns.forEach((b, i) => b.classList.toggle("active", i === activeIdx));
  }

  function renderOnce(now) {
    if (!core) return;
    if (mode === "demo") {
      const pos = currentPos();
      const fi = Math.max(0, Math.min(totalFrames - 1, Math.floor(pos * fps + 1e-7)));
      if (fi !== paintedFrame) {
        drawRgba(core.renderFrame(fi));
        paintedFrame = fi;
      }
      progress.value = pos;
      readout.value = pos.toFixed(2) + " / " + duration.toFixed(2) + " 秒";
      updateChapterHighlight(pos);
    } else {
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 1 / 60;
      lastNow = now;
      sandboxT += dt;
      bursts = bursts.filter((b) => sandboxT - b.startT < b.dur);
      const rgba = core.renderSandbox(stageOrder[stageIdx], sandboxT, bursts);
      drawRgba(rgba);
    }
  }

  function schedule() {
    if (!raf) {
      raf = requestAnimationFrame((now) => {
        raf = 0;
        renderOnce(now);
        if (running || mode === "live") schedule();
      });
    }
  }

  function pause() {
    playTime = currentPos();
    running = false;
    playButton.textContent = "播放";
    if (bgm && !bgm.paused) {
      try {
        bgm.pause();
      } catch {}
    }
  }

  function play() {
    if (!core) return;
    if (mode !== "demo") setMode("demo");
    if (running) return;
    if (playTime >= duration - 0.02) playTime = 0;
    anchor = performance.now();
    running = true;
    playButton.textContent = "暂停";
    syncAudioTime(playTime, true);
    schedule();
  }

  function seek(sec) {
    if (!core) return;
    if (mode !== "demo") setMode("demo");
    const was = running;
    pause();
    playTime = Math.max(0, Math.min(duration - 1 / fps, Number(sec) || 0));
    paintedFrame = -1;
    renderOnce(performance.now());
    if (was) play();
    else syncAudioTime(playTime, false);
  }

  function spawnSkill(skillId, clickWorldX, clickWorldY) {
    if (!core) return;
    if (mode !== "live") setMode("live");
    const sk = UI.SKILLS.find((s) => s.id === skillId) || UI.SKILLS[0];
    const wx = clickWorldX !== undefined ? clickWorldX : 288;
    const wy = clickWorldY !== undefined ? clickWorldY : 388 + sk.yOff;
    for (const key of sk.keys) {
      bursts.push({
        key,
        x: wx,
        y: key === "stormCloud" ? wy - 140 : wy,
        startT: sandboxT,
        dur: 2.8,
        scale: key === "eclipse" ? 1.05 : 1.0,
        shake: sk.shake,
        flip: false,
      });
    }
    status.textContent = `${UI.STAGE_NAMES[stageOrder[stageIdx]]} · ${sk.msg}`;
    schedule();
  }

  function cycleStage() {
    if (mode !== "live") setMode("live");
    stageIdx = (stageIdx + 1) % stageOrder.length;
    const key = stageOrder[stageIdx];
    status.textContent = `已切换活景像素舞台：${UI.STAGE_NAMES[key]}（点击画面任意处或按钮施放 PixelFX 大招）`;
    schedule();
  }

  function setMode(next) {
    if (next === mode) return;
    pause();
    mode = next;
    const isLive = next === "live";
    get("timeline").hidden = isLive;
    chaptersWrap.hidden = isLive;
    get("actions").hidden = !isLive;
    modeButton.textContent = isLive ? "返回全片演播" : "自己操作";
    modeButton.setAttribute("aria-pressed", String(isLive));
    if (isLive) {
      lastNow = performance.now();
      status.textContent = `自由出招模式（${UI.STAGE_NAMES[stageOrder[stageIdx]]}）：点击画布或按数字键 1–7 释放像素大招！`;
      spawnSkill("frost", 288, 388);
      schedule();
    } else {
      paintedFrame = -1;
      status.textContent = "已返回 35.50 秒完整纯代码演播模式（可点击上方章节直达）。";
      renderOnce(performance.now());
    }
  }

  // 构建 10 处章节快跳胶囊
  UI.CHAPTERS.forEach((ch) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.sec = String(ch.sec);
    b.textContent = ch.label;
    b.onclick = () => {
      seek(ch.sec);
      play();
    };
    chaptersWrap.appendChild(b);
  });

  // 构建自由出招按钮
  const actionsWrap = get("actions");
  const stageBtn = document.createElement("button");
  stageBtn.type = "button";
  stageBtn.dataset.act = "stage";
  stageBtn.textContent = "切换三座舞台";
  stageBtn.onclick = cycleStage;
  actionsWrap.appendChild(stageBtn);

  UI.SKILLS.forEach((sk, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.act = sk.id;
    b.textContent = `${idx + 1} ${sk.name}`;
    b.onclick = () => spawnSkill(sk.id);
    actionsWrap.appendChild(b);
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!core) return;
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * core.VW;
    const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * core.VH;
    // 自由模式中舞台窗口居中于 576×432 的 [96..480, 118..406]
    const wx = Math.round(96 + vx);
    const wy = Math.round(118 + vy);
    if (mode === "live") {
      const pick = UI.SKILLS[Math.floor((vx / core.VW) * UI.SKILLS.length) % UI.SKILLS.length];
      spawnSkill(pick.id, wx, wy);
    } else {
      running ? pause() : play();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!core || e.metaKey || e.ctrlKey || e.altKey) return;
    if (mode === "live") {
      const n = Number(e.key);
      if (n >= 1 && n <= UI.SKILLS.length) {
        e.preventDefault();
        spawnSkill(UI.SKILLS[n - 1].id);
      } else if (e.key === "s" || e.key === "S" || e.key === "Tab") {
        e.preventDefault();
        cycleStage();
      }
    } else if (e.key === " ") {
      e.preventDefault();
      running ? pause() : play();
    }
  });

  playButton.onclick = () => (running ? pause() : play());
  get("restart").onclick = () => {
    pause();
    seek(0);
    play();
  };
  progress.oninput = () => {
    pause();
    seek(+progress.value);
  };
  modeButton.onclick = () => setMode(mode === "demo" ? "live" : "demo");

  if (soundButton && bgm) {
    bgm.loop = true;
    soundButton.onclick = async () => {
      if (!soundOn) {
        soundOn = true;
        soundButton.setAttribute("aria-pressed", "true");
        soundButton.textContent = "关闭声音";
        if (mode === "demo") {
          const pos = currentPos();
          bgm.currentTime = Math.max(0, Math.min(duration - 0.05, pos));
          try {
            await bgm.play();
            if (!running) play();
          } catch {
            status.textContent = "请点击播放按钮启动原声同步播放。";
          }
        }
      } else {
        soundOn = false;
        soundButton.setAttribute("aria-pressed", "false");
        soundButton.textContent = "开启声音";
        try {
          bgm.pause();
        } catch {}
      }
    };
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });

  UI.boot((ratio, text) => {
    if (loaderFill) loaderFill.style.width = `${Math.round(ratio * 100)}%`;
    if (loaderText) loaderText.textContent = text;
  })
    .then((loadedCore) => {
      core = loadedCore;
      duration = core.TOTAL_DUR;
      fps = core.FPS;
      totalFrames = Math.round(duration * fps);
      progress.min = 0;
      progress.max = duration;
      progress.step = 1 / fps;
      loader.hidden = true;
      get("panel").disabled = false;
      status.textContent = "纯代码像素渲染引擎已就绪（384×288 逐像素实时绘制，点击「开启声音」可同步原片配乐与三角色 AI 配音）。";
      renderOnce(performance.now());
      window.singleEffect = {
        seek,
        play,
        pause,
        setMode,
        spawnSkill,
        cycleStage,
        render: () => renderOnce(performance.now()),
        get frame() {
          return paintedFrame;
        },
        get duration() {
          return duration;
        },
        get mode() {
          return mode;
        },
        get ready() {
          return Boolean(core);
        },
      };
      if (!reduce) play();
    })
    .catch((err) => {
      if (loaderText) loaderText.textContent = "像素引擎初始化失败：" + String(err);
      status.textContent = String(err);
    });
})();
