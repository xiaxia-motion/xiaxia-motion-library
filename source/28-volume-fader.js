// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 09 电动控台推子音量（Motorized Console Fader）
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

  // ================= 原片同源核心绘制逻辑（电动控台推子音量） =================
  function getVol09State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    // 0.00-0.28 顺推至 +6dB (0.88) -> 0.30-0.56 电动高速回滑 -30dB (0.14) -> 0.60-0.84 电动伺服瞬间锁死 0.0dB (0.68)!
    let fader = 0.38, locked = 0;
    if (p < 0.28) fader = lerp(0.38, 0.88, easeOutCubic(p / 0.28));
    else if (p < 0.56) fader = lerp(0.88, 0.14, easeInOutCubic(clamp((p - 0.30) / 0.24)));
    else {
      const u = clamp((p - 0.60) / 0.22);
      fader = lerp(0.14, 0.68, easeOutBack(u, 0.95));
      locked = smoothstep(0.76, 0.84, p);
    }
    return { fader: clamp(fader), locked };
  }

  function drawVL09_MotorizedFader(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { fader, locked } = getVol09State(lt);
    const bk = beatKick(lt);

    c.save();
    haze(c, 0, 0, 190, 210, [218, 192, 144], 0.08 + 0.06 * locked);

    // 1. SSL/Neve 暗钛拉丝录音室单通道模块＋4 螺栓
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.88)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    roundPath(c, -108, -128, 216, 256, 16);
    c.fillStyle = linearGrad(c, -108, -128, 108, 128, [[0, '#282A30'], [0.5, '#15161B'], [1, '#0A0B0E']]);
    c.fill();
    c.restore();
    roundPath(c, -108, -128, 216, 256, 16);
    c.strokeStyle = 'rgba(232,226,214,0.22)'; c.lineWidth = 1.2; c.stroke();
    for (const sx of [-94, 94]) for (const sy of [-114, 114]) drawHexBolt(c, sx, sy, 3.6);

    // 顶部 0.0dB 伺服锁定微光灯
    const dbVal = lerp(-40, 10, fader);
    c.beginPath(); c.arc(0, -106, 3.6, 0, TAU);
    c.fillStyle = locked > 0.4 ? '#DFC48C' : '#2C2F36'; c.fill();
    if (!mini) {
      const dbStr = locked > 0.4 ? '0.0 dB' : `${dbVal >= 0 ? '+' : ''}${dbVal.toFixed(1)} dB`;
      uiText(c, dbStr, 0, -90, 11.5, locked > 0.4 ? '#EFE0BC' : 'rgba(232,226,214,0.68)', 600, 'center', FONT_MONO);
    }

    // 2. 左右两侧超精细 16 段立体声电平条（实时联动推子高度！）
    const meterTop = -70, meterBot = 100;
    for (const side of [-1, 1]) {
      const mx = side * 74;
      const lvl = clamp(fader * (0.82 + 0.18 * Math.sin(lt * (15 + side * 2.5)) + 0.14 * bk));
      const litN = Math.round(lvl * 16);
      for (let i = 0; i < 16; i++) {
        const y = lerp(meterBot, meterTop, i / 15) - 3;
        const lit = i < litN;
        roundPath(c, mx - 6, y, 12, 6, 1.5);
        c.fillStyle = lit ? (i >= 13 ? '#C93B32' : (i >= 9 ? '#DFBF80' : '#E8E3D5')) : 'rgba(255,255,255,0.06)';
        c.fill();
      }
    }

    // 3. 中央精密推子刻度标尺与深凹滑槽
    const ticks = [
      { u: 1.00, txt: '+10' }, { u: 0.84, txt: '+5' }, { u: 0.68, txt: '0', gold: true },
      { u: 0.50, txt: '-10' }, { u: 0.30, txt: '-20' }, { u: 0.08, txt: '-∞' },
    ];
    for (const tk of ticks) {
      const ty = lerp(meterBot, meterTop, tk.u);
      c.strokeStyle = tk.gold ? '#DFC48C' : 'rgba(240,236,228,0.34)';
      c.lineWidth = tk.gold ? 2.0 : 1.0;
      c.beginPath();
      c.moveTo(-42, ty); c.lineTo(-14, ty);
      c.moveTo(14, ty);  c.lineTo(42, ty);
      c.stroke();
      if (!mini) {
        uiText(c, tk.txt, -50, ty, 8.2, tk.gold ? '#EBD09B' : 'rgba(232,226,214,0.52)', 600, 'right', FONT_MONO);
      }
    }

    roundPath(c, -6, meterTop - 6, 12, meterBot - meterTop + 12, 6);
    c.fillStyle = '#060709'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 0.9; c.stroke();

    // 4. CNC 精车凹面拉丝铂银电动推子帽（逼真马鞍凹槽金属明暗！）
    const fy = lerp(meterBot, meterTop, fader);
    c.save();
    c.translate(0, fy);
    c.shadowColor = 'rgba(0,0,0,0.88)'; c.shadowBlur = 14; c.shadowOffsetY = 8;
    roundPath(c, -28, -18, 56, 36, 5);
    const capG = linearGrad(c, 0, -18, 0, 18, [
      [0.00, '#F4F3EE'],
      [0.18, '#B8B8B2'],
      [0.48, '#6B6C6E'], // 中央手指凹鞍阴影
      [0.52, '#5E5F61'],
      [0.82, '#D8D7D1'],
      [1.00, '#8A8B87'],
    ]);
    c.fillStyle = capG; c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(255,255,255,0.48)'; c.lineWidth = 1.0; c.stroke();

    // 中央精准黑色水平对准标线
    c.fillStyle = locked > 0.4 ? '#DFC48C' : '#141518';
    c.fillRect(-26, -1.6, 52, 3.2);
    c.restore();

    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = true;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#111216');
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

    uiText(c, '09', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '电动控台推子', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const fader = clamp(live.vol); const locked = live.servoLocked && Math.abs(fader - 0.68) < 0.03 ? 1 : 0; return { fader, locked };
  }

  const CONFIG = {"id": "28-volume-fader", "kind": "fader", "order": "09", "name": "电动控台推子音量", "shortTitle": "电动控台推子", "enName": "Motorized Console Fader", "dark": true, "axis": "vertical", "duration": 1.95};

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
      drawVL09_MotorizedFader(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL09_MotorizedFader(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
