// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 05 拨弦声波轨音量（Plucked Acoustic String）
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

  // ================= 原片同源核心绘制逻辑（拨弦声波轨音量） =================
  function getVol05State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    // 滑动弦码并三次物理拨弦（0.12 -> 80%，0.50 -> 46%，0.72 -> 92%）
    let pos = 0.30;
    if (p < 0.28) pos = lerp(0.30, 0.80, easeInOutCubic(p / 0.28));
    else if (p < 0.56) pos = lerp(0.80, 0.46, easeInOutCubic((p - 0.34) / 0.22));
    else pos = lerp(0.46, 0.92, easeInOutCubic(clamp((p - 0.62) / 0.28)));

    // 三个拨弦触发时刻产生真实阻尼高频正弦驻波
    const plucks = [
      { t0: 0.16, amp: 28 },
      { t0: 0.52, amp: 18 },
      { t0: 0.76, amp: 34 },
    ];
    let vibAmp = 0, vibPhase = 0;
    for (const pl of plucks) {
      if (p >= pl.t0) {
        const dt = (p - pl.t0) * BAR;
        const env = Math.exp(-dt * 4.2) * pl.amp;
        if (env > vibAmp) { vibAmp = env; vibPhase = dt; }
      }
    }
    return { pos: clamp(pos), vibAmp, vibPhase };
  }

  function drawVL05_PluckedString(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { pos, vibAmp, vibPhase } = getVol05State(lt);

    c.save();
    haze(c, 0, 0, 220, 150, [224, 194, 138], 0.08 + 0.004 * vibAmp);

    // 1. 暗钛拉丝共鸣琴桥底座
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.84)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    roundPath(c, -138, -76, 276, 152, 22);
    c.fillStyle = linearGrad(c, -138, -76, 138, 76, [[0, '#22242A'], [0.5, '#131519'], [1, '#0A0B0E']]);
    c.fill();
    c.restore();
    roundPath(c, -138, -76, 276, 152, 22);
    c.strokeStyle = 'rgba(222,194,142,0.22)'; c.lineWidth = 1.1; c.stroke();

    // 内部深音槽
    roundPath(c, -122, -56, 244, 112, 14);
    c.fillStyle = '#090A0D'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 1.0; c.stroke();

    // 刻度暗线（0 .. 100%）
    const xL = -104, xR = 104;
    const bridgeX = lerp(xL + 22, xR - 14, pos);
    for (let i = 0; i <= 10; i++) {
      const gx = lerp(xL, xR, i / 10);
      c.strokeStyle = gx <= bridgeX ? 'rgba(222,194,142,0.24)' : 'rgba(255,255,255,0.07)';
      c.lineWidth = i % 5 === 0 ? 1.2 : 0.7;
      c.beginPath(); c.moveTo(gx, -46); c.lineTo(gx, -36); c.moveTo(gx, 36); c.lineTo(gx, 46); c.stroke();
    }

    // 2. 右侧静止紧绷铂银弦（弦码以右）
    c.strokeStyle = 'rgba(220,218,212,0.32)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(bridgeX, 0); c.lineTo(xR, 0); c.stroke();

    // 3. 左侧发声区：真实 3 重驻波泛音丝弦残影＋主弦（叠加常驻呼吸驻波，确保每一帧都能直观看到琴弦振动幅度随音量缩放！）
    const span = bridgeX - xL;
    const baseHum = (4.5 + pos * 9.5) * (0.65 + 0.35 * beatKick(lt));
    const effAmp = Math.max(vibAmp, baseHum);
    const effPhase = vibAmp >= baseHum ? vibPhase : lt;
    const harmonics = [
      { n: 2, gain: 0.34, col: 'rgba(222,194,142,0.32)', lw: 1.5, w: 68 },
      { n: 1, gain: -0.62, col: 'rgba(222,194,142,0.48)', lw: 1.9, w: 42 },
      { n: 1, gain: 1.00, col: '#F7F2E6', lw: 2.8, w: 42 },
    ];
    for (const h of harmonics) {
      const aNow = effAmp * h.gain * Math.cos(effPhase * h.w);
      c.beginPath();
      const segs = 48;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const sx = xL + u * span;
        const sy = Math.sin(u * Math.PI * h.n) * aNow;
        if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.strokeStyle = h.col; c.lineWidth = h.lw; c.lineCap = 'round'; c.stroke();
    }

    // 4. 左右双 CNC 香槟金微调弦轴
    for (const px of [xL, xR]) {
      c.beginPath(); c.arc(px, 0, 11, 0, TAU);
      c.fillStyle = linearGrad(c, px - 11, -11, px + 11, 11, [[0, '#F5E9CE'], [0.5, '#BA9C68'], [1, '#584424']]);
      c.fill();
      c.beginPath(); c.arc(px, 0, 4.2, 0, TAU);
      c.fillStyle = '#18191D'; c.fill();
    }

    // 5. 居中滑动磁吸香槟金弦码
    c.save();
    c.translate(bridgeX, 0);
    c.shadowColor = 'rgba(222,194,142,0.45)'; c.shadowBlur = 12;
    roundPath(c, -8, -19, 16, 38, 8);
    c.fillStyle = linearGrad(c, -8, -19, 8, 19, [[0, '#FAF0D6'], [0.45, '#CBA96E'], [1, '#6C532A']]);
    c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(255,252,244,0.65)'; c.lineWidth = 1.0; c.stroke();
    c.fillStyle = '#141519';
    c.fillRect(-1.2, -9, 2.4, 18);
    c.restore();

    if (!mini) {
      uiText(c, `${Math.round(pos * 100)}%`, 0, 102, 15, 'rgba(232,226,214,0.72)', 600, 'center', FONT_MONO);
    }
    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = true;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#111317');
    bg.addColorStop(1, '#060709');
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

    uiText(c, '05', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '拨弦声波轨', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const dtA = live.clock - live.accentAt; const env = dtA >= 0 && dtA < 1.2 ? Math.exp(-dtA * 3.8) * (20 + live.accentAmp * 16) : Math.min(18, Math.abs(live.vel) * 14); return { pos: clamp(live.vol), vibAmp: live.muted ? 0 : env, vibPhase: Math.max(0, dtA) };
  }

  const CONFIG = {"id": "28-volume-string", "kind": "string", "order": "05", "name": "拨弦声波轨音量", "shortTitle": "拨弦声波轨", "enName": "Plucked Acoustic String", "dark": true, "axis": "horizontal", "duration": 1.95};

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
      drawVL05_PluckedString(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL05_PluckedString(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
