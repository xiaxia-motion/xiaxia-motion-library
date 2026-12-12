// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 07 复古分贝针表音量（Analog dB SPL Meter）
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


  function drawHexBolt(c, x, y, r) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, 0, TAU);
    c.fillStyle = linearGrad(c, -r, -r, r, r, [[0, '#6A6C72'], [0.5, '#2C2E33'], [1, '#101114']]);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      const px = Math.cos(a) * r * 0.52, py = Math.sin(a) * r * 0.52;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = '#090A0C'; c.fill();
    c.restore();
  }

  let liveOverride = null;

  // ================= 原片同源核心绘制逻辑（复古分贝针表音量） =================
  function getVol07State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    const keys = [
      { t0: 0.00, t1: 0.25, v0: 0.25, v1: 0.62 },
      { t0: 0.25, t1: 0.54, v0: 0.62, v1: 0.98 }, // 冲进 +5dB 红区点亮 PEAK！
      { t0: 0.54, t1: 0.78, v0: 0.98, v1: 0.50 },
      { t0: 0.78, t1: 0.95, v0: 0.50, v1: 0.74 },
    ];
    let val = 0.25, bounce = 0;
    for (const k of keys) {
      if (p >= k.t0) {
        const dt = (p - k.t0) * BAR;
        const u = clamp((p - k.t0) / (k.t1 - k.t0));
        val = lerp(k.v0, k.v1, easeOutCubic(u));
        bounce += springHit(dt, 22, 6.8) * (k.v1 > k.v0 ? 0.14 : -0.10);
      }
    }
    const meter = clamp(val + bounce + Math.sin(lt * 20) * 0.015, 0.05, 1.04);
    const peakLit = smoothstep(0.82, 0.92, meter);
    return { val: clamp(val), meter, peakLit };
  }

  function drawVL07_AnalogDBMeter(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { val, meter, peakLit } = getVol07State(lt);

    c.save();
    haze(c, 0, -24, 210, 140, [238, 174, 88], 0.13 + 0.08 * meter);

    // 1. 烟熏胡桃木机箱＋黑钛拉丝面板
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    roundPath(c, -134, -112, 268, 224, 16);
    c.fillStyle = linearGrad(c, -134, 0, 134, 0, [[0, '#3C271A'], [0.06, '#5A3B27'], [0.10, '#22150E'], [0.90, '#22150E'], [0.94, '#5A3B27'], [1, '#362116']]);
    c.fill();
    c.restore();

    roundPath(c, -120, -104, 240, 208, 10);
    c.fillStyle = linearGrad(c, -120, -104, 120, 104, [[0, '#242529'], [0.5, '#141518'], [1, '#0C0C0E']]);
    c.fill();
    c.strokeStyle = 'rgba(222,194,142,0.22)'; c.lineWidth = 1.1; c.stroke();

    // 2. 宽幅暖象牙背光模拟 dB SPL 针表窗
    const vx = -104, vy = -88, vw = 208, vh = 122;
    roundPath(c, vx, vy, vw, vh, 8);
    const bg = c.createRadialGradient(0, vy + vh * 0.92, 12, 0, vy + vh * 0.5, 132);
    bg.addColorStop(0.00, '#FAF0D6');
    bg.addColorStop(0.55, '#E4C488');
    bg.addColorStop(1.00, '#AE854A');
    c.fillStyle = bg; c.fill();

    c.save();
    roundPath(c, vx, vy, vw, vh, 8); c.clip();

    const pivX = 0, pivY = vy + vh + 34, arcR = 116;
    c.strokeStyle = '#2A2118'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(pivX, pivY, arcR, -Math.PI / 2 - 0.64, -Math.PI / 2 + 0.30); c.stroke();
    c.strokeStyle = '#B52B24'; c.lineWidth = 3.8;
    c.beginPath(); c.arc(pivX, pivY, arcR, -Math.PI / 2 + 0.30, -Math.PI / 2 + 0.64); c.stroke();

    const labels = ['-40', '-20', '-10', '0', '+6'];
    const pos = [0.0, 0.28, 0.54, 0.74, 1.0];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const a = -Math.PI / 2 + lerp(-0.64, 0.64, u);
      const isRed = u >= 0.74;
      c.strokeStyle = isRed ? '#B52B24' : '#2A2118';
      c.lineWidth = i % 4 === 0 ? 1.6 : 0.9;
      c.beginPath();
      c.moveTo(pivX + Math.cos(a) * (arcR - 9), pivY + Math.sin(a) * (arcR - 9));
      c.lineTo(pivX + Math.cos(a) * (arcR + 1), pivY + Math.sin(a) * (arcR + 1));
      c.stroke();
    }
    if (!mini) {
      for (let i = 0; i < labels.length; i++) {
        const a = -Math.PI / 2 + lerp(-0.64, 0.64, pos[i]);
        uiText(c, labels[i], pivX + Math.cos(a) * (arcR - 21), pivY + Math.sin(a) * (arcR - 21), 9.2, pos[i] >= 0.74 ? '#A82620' : '#2A2118', 700, 'center', FONT_MONO);
      }
      uiText(c, 'dB SPL', 0, vy + 94, 11.5, 'rgba(42,33,24,0.56)', 700, 'center', FONT_MONO);
    }

    // 右上角暗绯红 PEAK 过载珠宝灯
    if (peakLit > 0.05) haze(c, vx + vw - 22, vy + 18, 22, 22, [215, 52, 42], 0.55 * peakLit);
    c.beginPath(); c.arc(vx + vw - 22, vy + 18, 5.2, 0, TAU);
    c.fillStyle = peakLit > 0.2 ? '#D9342B' : '#4A2B26'; c.fill();
    c.strokeStyle = 'rgba(42,33,24,0.45)'; c.lineWidth = 1.0; c.stroke();
    if (!mini) uiText(c, 'PEAK', vx + vw - 22, vy + 30, 7.2, peakLit > 0.2 ? '#A82620' : 'rgba(42,33,24,0.45)', 700, 'center', FONT_MONO);

    // 真实电流计黑针＋柔影
    const nAng = -Math.PI / 2 + lerp(-0.62, 0.64, meter);
    c.strokeStyle = 'rgba(30,22,12,0.22)'; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(pivX + 2.5, pivY + 2.5); c.lineTo(pivX + 2.5 + Math.cos(nAng) * (arcR + 5), pivY + 2.5 + Math.sin(nAng) * (arcR + 5)); c.stroke();
    c.strokeStyle = '#181614'; c.lineWidth = 2.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(pivX, pivY); c.lineTo(pivX + Math.cos(nAng) * (arcR + 5), pivY + Math.sin(nAng) * (arcR + 5)); c.stroke();

    // 玻璃微光斜反光
    c.fillStyle = linearGrad(c, vx, vy, vx + 80, vy + 110, [[0, 'rgba(255,255,255,0.22)'], [0.45, 'rgba(255,255,255,0.03)'], [1, 'rgba(255,255,255,0)']]);
    c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx + 128, vy); c.lineTo(vx + 56, vy + vh); c.lineTo(vx, vy + vh); c.closePath(); c.fill();
    c.restore();

    roundPath(c, vx, vy, vw, vh, 8);
    c.strokeStyle = '#09090B'; c.lineWidth = 2.8; c.stroke();

    // 3. 底部香槟金精密增益滑槽
    roundPath(c, -94, 60, 188, 10, 5);
    c.fillStyle = '#090A0D'; c.fill();
    roundPath(c, -94, 60, 188 * val, 10, 5);
    c.fillStyle = linearGrad(c, -94, 60, 94, 60, [[0, '#B6945A'], [0.75, '#E4C88E'], [1, '#C93B32']]);
    c.fill();
    const kx = lerp(-94, 94, val);
    roundPath(c, kx - 7, 53, 14, 24, 4);
    c.fillStyle = linearGrad(c, kx - 7, 53, kx + 7, 77, [[0, '#F5E9CE'], [0.5, '#C0A06A'], [1, '#68512B']]);
    c.fill();

    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = true;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#15110E');
    bg.addColorStop(1, '#080605');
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

    uiText(c, '07', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '复古分贝针表', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const v = clamp(live.vol); const meter = live.muted ? 0.05 : clamp(v + live.vel * 0.08 + Math.sin(live.clock * 18) * 0.012 * v, 0.05, 1.04); const peakLit = smoothstep(0.82, 0.92, meter); return { val: v, meter, peakLit };
  }

  const CONFIG = {"id": "28-volume-dbmeter", "kind": "dbmeter", "order": "07", "name": "复古分贝针表音量", "shortTitle": "复古分贝针表", "enName": "Analog dB SPL Meter", "dark": true, "axis": "horizontal", "duration": 1.95};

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
      drawVL07_AnalogDBMeter(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL07_AnalogDBMeter(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
