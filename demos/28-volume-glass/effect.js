// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 06 玻璃声波杯音量（Glass Acoustic Vessel）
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

  // ================= 原片同源核心绘制逻辑（玻璃声波杯音量） =================
  function getVol06(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    let fill = 0.30, slosh = 0;
    if (p < 0.36) { fill = lerp(0.30, 0.78, easeInOutCubic(p / 0.36)); slosh = Math.sin((p / 0.36) * Math.PI) * 1.1; }
    else if (p < 0.64) { fill = lerp(0.78, 0.54, easeInOutCubic((p - 0.36) / 0.28)); slosh = -Math.sin(((p - 0.36) / 0.28) * Math.PI) * 0.9; }
    else { fill = lerp(0.54, 0.88, easeInOutCubic((p - 0.64) / 0.36)); slosh = Math.sin(((p - 0.64) / 0.36) * Math.PI) * 1.0; }
    return { fill, slosh };
  }

  function drawVL06_GlassVessel(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { fill, slosh } = getVol06(lt);
    const bk = beatKick(lt);

    c.save();

    // 1. 底部香槟古铜换能器底座＋柔和落地影
    c.save();
    c.beginPath(); c.ellipse(0, 106, 92, 18, 0, 0, TAU);
    c.fillStyle = 'rgba(34,28,20,0.16)'; c.filter = 'blur(12px)'; c.fill(); c.filter = 'none';
    c.restore();

    roundPath(c, -86, 76, 172, 26, 10);
    c.fillStyle = linearGrad(c, -86, 76, 86, 102, [[0, '#8A7045'], [0.24, '#EFE2C5'], [0.55, '#B89A68'], [0.85, '#6B5430'], [1, '#4A381E']]);
    c.fill();
    c.strokeStyle = 'rgba(255,250,238,0.52)'; c.lineWidth = 1.0; c.stroke();

    // 2. 手工硼硅无色透明玻璃圆柱杯体（裁剪内部流体与上升微气泡）
    const gx = -76, gy = -112, gw = 152, gh = 192;
    c.save();
    roundPath(c, gx, gy, gw, gh, 22);
    c.fillStyle = 'rgba(255,255,255,0.42)'; c.fill();
    c.clip();

    // 内部淡茶香槟声波液面（随 128 BPM 鼓点荡漾真实双谐波涟漪！）
    const surfY = lerp(gy + gh - 16, gy + 24, fill);
    const waveAmp = 5.5 + Math.abs(slosh) * 5.0 + bk * 3.8;
    c.beginPath();
    c.moveTo(gx - 4, gy + gh + 4);
    c.lineTo(gx - 4, surfY);
    for (let x = 0; x <= gw + 8; x += 6) {
      const u = x / gw;
      const w1 = Math.sin(u * TAU * 1.15 + lt * 7.8) * waveAmp;
      const w2 = Math.cos(u * TAU * 2.2 - lt * 11.2) * (waveAmp * 0.35);
      const tilt = (u - 0.5) * slosh * 14;
      c.lineTo(gx - 4 + x, surfY + w1 + w2 + tilt);
    }
    c.lineTo(gx + gw + 4, gy + gh + 4);
    c.closePath();

    const liqG = linearGrad(c, 0, surfY - 12, 0, gy + gh, [
      [0.00, 'rgba(232,196,136,0.72)'],
      [0.35, 'rgba(212,168,104,0.84)'],
      [1.00, 'rgba(164,122,68,0.92)'],
    ]);
    c.fillStyle = liqG; c.fill();

    // 液面顶部柔和半月板反光带
    c.beginPath();
    for (let x = 0; x <= gw + 8; x += 6) {
      const u = x / gw;
      const w1 = Math.sin(u * TAU * 1.15 + lt * 7.8) * waveAmp;
      const w2 = Math.cos(u * TAU * 2.2 - lt * 11.2) * (waveAmp * 0.35);
      const tilt = (u - 0.5) * slosh * 14;
      const py = surfY + w1 + w2 + tilt;
      if (x === 0) c.moveTo(gx - 4 + x, py); else c.lineTo(gx - 4 + x, py);
    }
    c.strokeStyle = 'rgba(255,250,238,0.85)'; c.lineWidth = 2.4; c.stroke();

    // 14 枚确定性晶莹上升声波微气泡
    if (!mini) {
      for (let i = 0; i < 14; i++) {
        const phase = mod(hash1(i * 13.7) + lt * (0.45 + hash1(i * 3.1) * 0.35), 1);
        const bx = gx + 18 + hash1(i * 7.3) * (gw - 36) + Math.sin(lt * 4 + i) * 3;
        const by = lerp(gy + gh - 12, surfY + 10, phase);
        if (by > surfY + 8) {
          c.beginPath(); c.arc(bx, by, 1.8 + hash1(i * 19.1) * 2.6, 0, TAU);
          c.fillStyle = `rgba(255,252,244,${0.55 * (1 - phase * 0.4)})`; c.fill();
        }
      }
    }

    // 棚拍无色硼硅玻璃竖向柔光箱高光带
    c.fillStyle = linearGrad(c, gx, 0, gx + 36, 0, [[0, 'rgba(255,255,255,0.68)'], [0.55, 'rgba(255,255,255,0.16)'], [1, 'rgba(255,255,255,0)']]);
    c.fillRect(gx + 8, gy + 8, 26, gh - 16);
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.fillRect(gx + gw - 16, gy + 14, 7, gh - 28);
    c.restore();

    // 3. 双壁玻璃外轮廓与右侧精密刻蚀刻度线
    roundPath(c, gx, gy, gw, gh, 22);
    c.strokeStyle = 'rgba(54,48,40,0.24)'; c.lineWidth = 2.0; c.stroke();
    roundPath(c, gx + 4, gy + 4, gw - 8, gh - 8, 18);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.1; c.stroke();

    for (let i = 1; i <= 5; i++) {
      const ty = lerp(gy + gh - 22, gy + 26, (i - 1) / 4);
      const isMajor = i % 2 === 1;
      c.strokeStyle = 'rgba(42,36,28,0.42)'; c.lineWidth = isMajor ? 1.4 : 0.9;
      c.beginPath(); c.moveTo(gx + gw - (isMajor ? 22 : 14), ty); c.lineTo(gx + gw - 6, ty); c.stroke();
    }

    if (!mini) {
      uiText(c, `${Math.round(fill * 100)}%`, 0, 124, 15, '#3A3530', 600, 'center', FONT_MONO);
    }
    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = false;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#F5F2EB');
    bg.addColorStop(1, '#E7E2D8');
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

    uiText(c, '06', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '玻璃声波杯', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const slosh = clamp(live.vel * 0.45, -1.3, 1.3); return { fill: clamp(live.vol), slosh };
  }

  const CONFIG = {"id": "28-volume-glass", "kind": "glass", "order": "06", "name": "玻璃声波杯音量", "shortTitle": "玻璃声波杯", "enName": "Glass Acoustic Vessel", "dark": false, "axis": "vertical", "duration": 1.95};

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
      drawVL06_GlassVessel(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL06_GlassVessel(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
