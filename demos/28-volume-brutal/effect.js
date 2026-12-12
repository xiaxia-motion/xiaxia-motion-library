// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 04 粗野爆音筒音量（Neo-Brutalist Horn）
// 纯 HTML5 Canvas 2D 原片同源渲染器，零外部框架与图片依赖，MIT 开源。
(() => {
  'use strict';

  const W = 1440, H = 1080, CX = W / 2, CY = H / 2;
  const BPM = 128.0;
  const BEAT = 60.0 / BPM;
  const BAR = BEAT * 4.0;
  const TAU = Math.PI * 2;

  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_NUM = '"SF Pro Display", "Helvetica Neue", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", monospace';

  // 严格确定性数学工具（零 Math.random）
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, m) => ((a % m) + m) % m;
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = (t) => Math.pow(clamp(t), 3);
  const easeInOutCubic = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOutBack = (t, s = 1.45) => { const x = clamp(t) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
  const springHit = (dt, freq = 18, damp = 6.2) => (dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0);
  const beatKick = (lt) => Math.exp(-mod(Math.max(0, lt) / BEAT, 1) * 7.8);
  const hash1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
  const mixRGB = (a, b, t) => [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;

  function roundPath(c, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    if (c.roundRect) {
      c.roundRect(x, y, w, h, rr);
    } else {
      c.moveTo(x + rr, y);
      c.arcTo(x + w, y, x + w, y + h, rr);
      c.arcTo(x + w, y + h, x, y + h, rr);
      c.arcTo(x, y + h, x, y, rr);
      c.arcTo(x, y, x + w, y, rr);
      c.closePath();
    }
  }

  function linearGrad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }

  function haze(c, x, y, rx, ry, col, a) {
    if (a <= 0.002 || rx <= 0 || ry <= 0) return;
    c.save(); c.translate(x, y); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgb(col, a));
    g.addColorStop(0.28, rgb(col, a * 0.56));
    g.addColorStop(0.64, rgb(col, a * 0.16));
    g.addColorStop(1, rgb(col, 0));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function uiText(c, str, x, y, size, color, weight = 500, align = 'center', fam = FONT_CN) {
    c.save();
    c.font = `${weight} ${size}px ${fam}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
    c.restore();
  }

  // 确定性微纸纹平铺纹理
  const grainPattern = (() => {
    const g = document.createElement('canvas'); g.width = 160; g.height = 160;
    const gc = g.getContext('2d'); const img = gc.createImageData(160, 160);
    let seed = 519283;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const bv = (seed >>> 24) & 255, d = bv > 128 ? 255 : 0;
      img.data[i] = d; img.data[i + 1] = d; img.data[i + 2] = d;
      img.data[i + 3] = Math.round(((seed >>> 16) & 15) * 0.52);
    }
    gc.putImageData(img, 0, 0);
    return gc.createPattern(g, 'repeat');
  })();


  let liveOverride = null;

  // ================= 原片同源核心绘制逻辑（粗野爆音筒音量） =================
  function getVol04State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    const beats = [0.04, 0.27, 0.50, 0.77];
    const lvls = [1, 2, 3, 2];
    let lvl = 0, kick = 0, loudPop = 0;
    for (let i = 0; i < beats.length; i++) {
      if (p >= beats[i]) {
        const dt = (p - beats[i]) * BAR;
        const u = easeOutBack(clamp(dt / 0.14), 1.55);
        lvl = lerp(i === 0 ? 0.4 : lvls[i - 1], lvls[i], u);
        kick += springHit(dt, 34, 11) * (i === 2 ? 1.55 : 0.90);
      }
    }
    if (p >= 0.50 && p < 0.80) {
      loudPop = easeOutBack(clamp((p - 0.50) / 0.11), 1.55) * (1 - smoothstep(0.70, 0.80, p));
    }
    return { lvl, kick, loudPop };
  }

  function drawVL04_BrutalHorn(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { lvl, kick, loudPop } = getVol04State(lt);

    c.save();
    c.translate(-Math.abs(kick) * 2.5, kick * 1.4);
    c.rotate(-kick * 0.025);

    // 1. 鼠尾草绿粗野卡片底＋9px 炭黑硬投影
    const bx = -126, by = -104, bw = 252, bh = 208;
    roundPath(c, bx + 9, by + 9, bw, bh, 20);
    c.fillStyle = '#18181A'; c.fill();
    roundPath(c, bx, by, bw, bh, 20);
    c.fillStyle = '#C3CFC0'; c.fill();
    c.strokeStyle = '#18181A'; c.lineWidth = 4.2; c.stroke();

    // 2. 左侧包豪斯芥末黄几何大喇叭（随节拍弹性膨胀！）
    c.save();
    c.translate(-52, -14);
    const flare = 1 + Math.max(0, kick) * 0.12 + (lvl / 3) * 0.08;
    c.scale(flare, 2 - flare * 0.92);

    // 硬阴影
    c.save(); c.translate(6, 6);
    c.beginPath();
    c.moveTo(-42, -20); c.lineTo(-10, -20); c.lineTo(36, -50); c.lineTo(36, 50); c.lineTo(-10, 20); c.lineTo(-42, 20); c.closePath();
    c.fillStyle = '#18181A'; c.fill();
    c.restore();

    // 喇叭筒本体
    c.beginPath();
    c.moveTo(-42, -20); c.lineTo(-10, -20); c.lineTo(36, -50); c.lineTo(36, 50); c.lineTo(-10, 20); c.lineTo(-42, 20); c.closePath();
    c.fillStyle = '#E2B95A'; c.fill();
    c.strokeStyle = '#18181A'; c.lineWidth = 4.0; c.lineJoin = 'round'; c.stroke();

    // 暖白装饰中条
    c.fillStyle = '#F6F2E9';
    c.fillRect(-34, -18, 12, 36);
    c.strokeRect(-34, -18, 12, 36);
    c.restore();

    // 3. 右侧 3 道粗野几何声波弧（逐拍炸亮！）
    const nWaves = Math.round(clamp(lvl, 0, 3));
    for (let i = 0; i < 3; i++) {
      const lit = i < nWaves;
      const rr = 34 + i * 24 + (lit ? Math.max(0, kick) * 5 : 0);
      c.save();
      c.beginPath(); c.arc(-2, -14, rr, -0.68, 0.68);
      c.strokeStyle = '#18181A'; c.lineWidth = lit ? 13 : 6; c.lineCap = 'round'; c.stroke();
      if (lit) {
        c.strokeStyle = i === 2 ? '#D85132' : '#F6F2E9';
        c.lineWidth = 6.5; c.stroke();
      }
      c.restore();
    }

    // 4. 底部 6 格粗野锯齿音量块
    const bars = 6;
    const filled = Math.round((lvl / 3) * bars);
    for (let i = 0; i < bars; i++) {
      const x = -98 + i * 34;
      const lit = i < filled;
      roundPath(c, x + 3, 60 + 3, 26, 22, 5);
      c.fillStyle = '#18181A'; c.fill();
      roundPath(c, x, 60, 26, 22, 5);
      c.fillStyle = lit ? (i >= 4 ? '#D85132' : '#E2B95A') : '#F6F2E9'; c.fill();
      c.strokeStyle = '#18181A'; c.lineWidth = 3.0; c.stroke();
    }

    // 5. 第 3 拍满格弹出「LOUD!」粗野印章贴纸
    if (loudPop > 0.02 && !mini) {
      c.save();
      c.translate(88, -94);
      c.rotate(0.14);
      c.scale(loudPop, loudPop);
      roundPath(c, -40 + 4, -18 + 4, 80, 36, 8);
      c.fillStyle = '#18181A'; c.fill();
      roundPath(c, -40, -18, 80, 36, 8);
      c.fillStyle = '#D85132'; c.fill();
      c.strokeStyle = '#18181A'; c.lineWidth = 3.2; c.stroke();
      uiText(c, 'LOUD!', 0, 1, 15.5, '#FAF6EE', 800, 'center', FONT_MONO);
      c.restore();
    }

    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = false;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#F4F0E7');
    bg.addColorStop(1, '#E6E0D3');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    c.save();
    c.translate(dx * 0.28, dy * 0.28);
    c.strokeStyle = isDark ? 'rgba(255,255,255,0.032)' : 'rgba(24,25,28,0.036)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(CX, 200); c.lineTo(CX, H - 90); c.stroke();
    c.beginPath(); c.moveTo(190, CY + 24); c.lineTo(W - 190, CY + 24); c.stroke();
    c.restore();

    c.save();
    c.globalAlpha = isDark ? 0.22 : 0.24;
    c.fillStyle = grainPattern;
    c.fillRect(0, 0, W, H);
    c.restore();

    uiText(c, '04', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '粗野爆音筒', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const dtA = live.clock - live.accentAt; const kick = dtA >= 0 && dtA < 0.55 ? springHit(dtA, 34, 11) * (0.9 + live.accentAmp * 0.65) : 0; const v = clamp(live.vol); const lvl = live.muted ? 0 : v * 3.0; const loudPop = !live.muted && v >= 0.88 ? smoothstep(0.88, 0.98, v) : 0; return { lvl, kick, loudPop };
  }

  const CONFIG = {"id": "28-volume-brutal", "kind": "brutal", "order": "04", "name": "粗野爆音筒音量", "shortTitle": "粗野爆音筒", "enName": "Neo-Brutalist Horn", "dark": false, "axis": "horizontal", "duration": 1.95};

  window.VolumeEffect = {
    config: CONFIG,
    renderDemo(c, pos) {
      liveOverride = null;
      const lt = CONFIG.kind === 'fork' ? clamp(pos, 0, BAR + 0.30) : clamp(pos, 0, BAR);
      const p = clamp(lt / BAR);
      const dx = Math.sin(p * Math.PI) * 8;
      const sc = lerp(0.985, 1.035, p);
      drawStageBgAndHeader(c, dx, 0);
      c.save();
      c.translate(CX + dx, CY + 24);
      c.scale(sc * 2.12, sc * 2.12);
      drawVL04_BrutalHorn(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL04_BrutalHorn(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
