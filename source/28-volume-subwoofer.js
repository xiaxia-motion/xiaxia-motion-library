// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 01 振膜低音炮音量（Subwoofer Cone）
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


  // 确定性精微碳纤维编织纹理（零外部图片依赖）
  const carbonPattern = (() => {
    const cv = document.createElement('canvas'); cv.width = 12; cv.height = 12;
    const g = cv.getContext('2d');
    g.fillStyle = '#141519'; g.fillRect(0, 0, 12, 12);
    g.fillStyle = '#202228'; g.fillRect(0, 0, 6, 6); g.fillRect(6, 6, 6, 6);
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, 6, 2); g.fillRect(6, 6, 6, 2);
    return g.createPattern(cv, 'repeat');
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

  // ================= 原片同源核心绘制逻辑（振膜低音炮音量） =================
  function getVol01(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    let vol = 0.40;
    if (p < 0.28) vol = lerp(0.40, 0.72, easeOutCubic(p / 0.28));
    else if (p < 0.64) vol = lerp(0.72, 1.00, easeOutCubic((p - 0.28) / 0.36));
    else vol = lerp(1.00, 0.82, easeInOutCubic((p - 0.64) / 0.36));
    const bk = beatKick(lt);
    const pump = bk * (0.35 + 0.65 * vol);
    return { vol, pump, bk };
  }

  function drawVL01_SubwooferCone(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { vol, pump } = getVol01(lt);

    c.save();
    haze(c, 0, 0, 210, 210, [218, 186, 132], 0.09 + 0.10 * pump);

    // 1. 外圈悬浮 360° 声压呼吸波环（随 128 BPM 重低音向外涌散！）
    for (let i = 0; i < 3; i++) {
      const ph = mod(lt / BEAT + i * 0.33, 1);
      const rr = 118 + easeOutCubic(ph) * (32 + 24 * vol);
      const al = (1 - ph) * (0.20 + 0.36 * vol) * (1 - i * 0.14);
      if (al > 0.01) {
        c.beginPath(); c.arc(0, 0, rr, 0, TAU);
        c.strokeStyle = `rgba(222,194,142,${al})`;
        c.lineWidth = (1 - ph) * 2.4 + 0.6; c.stroke();
      }
    }

    // 2. 重型拉丝暗钛音箱盆架外圈 + 6 枚内六角安装螺栓
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.86)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    c.beginPath(); c.arc(0, 0, 118, 0, TAU);
    const rimG = c.createConicGradient(-Math.PI * 0.72, 0, 0);
    rimG.addColorStop(0.00, '#5A5C63');
    rimG.addColorStop(0.22, '#1C1E23');
    rimG.addColorStop(0.48, '#46484E');
    rimG.addColorStop(0.74, '#131418');
    rimG.addColorStop(1.00, '#5A5C63');
    c.fillStyle = rimG; c.fill();
    c.restore();
    c.beginPath(); c.arc(0, 0, 117.5, 0, TAU);
    c.strokeStyle = 'rgba(240,238,232,0.24)'; c.lineWidth = 1.1; c.stroke();

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      drawHexBolt(c, Math.cos(a) * 109, Math.sin(a) * 109, 4.1);
    }

    // 外圈 18K 香槟金声压刻度弧（直观读出当前音量！）
    c.beginPath();
    c.arc(0, 0, 100, -Math.PI / 2 - Math.PI * 0.76, -Math.PI / 2 + Math.PI * 0.76);
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    c.beginPath();
    c.arc(0, 0, 100, -Math.PI / 2 - Math.PI * 0.76, -Math.PI / 2 + lerp(-Math.PI * 0.76, Math.PI * 0.76, vol));
    c.strokeStyle = '#DFC38E'; c.lineWidth = 3.0; c.lineCap = 'round'; c.stroke();

    // 3. 橡胶半圆悬边（随振膜泵动轻微膨胀反光！）
    c.beginPath(); c.arc(0, 0, 94, 0, TAU);
    const surG = c.createRadialGradient(-10, -10, 68, 0, 0, 95);
    surG.addColorStop(0.00, '#0D0E11');
    surG.addColorStop(0.50, '#2C2E34');
    surG.addColorStop(0.84, '#121317');
    surG.addColorStop(1.00, '#07080A');
    c.fillStyle = surG; c.fill();

    // 4. 碳纤维编织凹盆振膜（真实活塞式放大冲程！）
    const coneSc = 1.0 + pump * 0.068;
    c.save();
    c.scale(coneSc, coneSc);

    c.beginPath(); c.arc(0, 0, 77, 0, TAU);
    c.fillStyle = '#15171C'; c.fill();
    c.save();
    c.beginPath(); c.arc(0, 0, 77, 0, TAU); c.clip();
    c.fillStyle = carbonPattern; c.fillRect(-80, -80, 160, 160);
    // 凹盆立体受光渐变（左上背光深、右下迎光柔亮！）
    const coneLight = c.createRadialGradient(22, 24, 8, 0, 0, 84);
    coneLight.addColorStop(0.00, 'rgba(230,224,212,0.14)');
    coneLight.addColorStop(0.55, 'rgba(18,20,24,0.34)');
    coneLight.addColorStop(1.00, 'rgba(4,5,7,0.78)');
    c.fillStyle = coneLight; c.fillRect(-80, -80, 160, 160);
    // 精细同心声波筋肋
    if (!mini) {
      for (let rr = 34; rr <= 68; rr += 11) {
        c.beginPath(); c.arc(0, 0, rr, 0, TAU);
        c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 0.85; c.stroke();
      }
    }
    c.restore();
    c.beginPath(); c.arc(0, 0, 77, 0, TAU);
    c.strokeStyle = 'rgba(222,194,142,0.22)'; c.lineWidth = 1.1; c.stroke();

    // 5. 中央 18K 车削香槟金子弹头相位锥（冲程略大于盆体，立体层次爆棚！）
    c.save();
    c.scale(1 + pump * 0.05, 1 + pump * 0.05);
    c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
    c.beginPath(); c.arc(0, 0, 26, 0, TAU);
    const plugG = c.createConicGradient(-Math.PI * 0.72, 0, 0);
    plugG.addColorStop(0.00, '#F7ECD2');
    plugG.addColorStop(0.24, '#A68856');
    plugG.addColorStop(0.50, '#E3CA9D');
    plugG.addColorStop(0.76, '#644E2B');
    plugG.addColorStop(1.00, '#F7ECD2');
    c.fillStyle = plugG; c.fill();
    c.shadowBlur = 0;
    const spG = c.createRadialGradient(-7, -8, 0.5, -5, -6, 15);
    spG.addColorStop(0.0, 'rgba(255,253,248,0.62)');
    spG.addColorStop(0.45, 'rgba(255,250,238,0.18)');
    spG.addColorStop(1.0, 'rgba(255,250,238,0)');
    c.beginPath(); c.arc(0, 0, 26, 0, TAU);
    c.fillStyle = spG; c.fill();
    c.restore();

    c.restore();

    if (!mini) {
      uiText(c, `${Math.round(vol * 100)}%`, 0, 138, 15, 'rgba(232,226,214,0.72)', 600, 'center', FONT_MONO);
    }
    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = true;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#13151B');
    bg.addColorStop(1, '#07080B');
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

    uiText(c, '01', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '振膜低音炮', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const dtP = live.clock - live.pulseAt; const bk = live.muted ? 0 : Math.max(beatKick(live.clock) * 0.85, dtP >= 0 && dtP < 0.45 ? Math.exp(-dtP * 7) * live.pulseAmp : 0); const v = clamp(live.vol); return { vol: v, pump: bk * (0.28 + 0.72 * v), bk };
  }

  const CONFIG = {"id": "28-volume-subwoofer", "kind": "subwoofer", "order": "01", "name": "振膜低音炮音量", "shortTitle": "振膜低音炮", "enName": "Subwoofer Cone", "dark": true, "axis": "horizontal", "duration": 1.95};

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
      drawVL01_SubwooferCone(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL01_SubwooferCone(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
