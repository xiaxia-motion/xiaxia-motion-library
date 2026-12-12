// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 08 建筑百叶调音板音量（Acoustic Aluminum Louvers）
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

  // ================= 原片同源核心绘制逻辑（建筑百叶调音板音量） =================
  function getVol08(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    if (p < 0.36) return lerp(0.14, 0.92, easeInOutCubic(p / 0.36));
    if (p < 0.64) return lerp(0.92, 0.34, easeInOutCubic((p - 0.36) / 0.28));
    return lerp(0.34, 0.84, easeInOutCubic((p - 0.64) / 0.36));
  }

  function drawVL08_AcousticLouvers(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const vol = getVol08(lt);

    c.save();

    // 1. 雕塑级建筑石膏圆角立板＋双层柔投影
    c.save();
    roundPath(c, -96 + 10, -120 + 16, 192, 240, 20);
    c.fillStyle = 'rgba(34,30,24,0.14)'; c.filter = 'blur(18px)'; c.fill(); c.filter = 'none';
    c.restore();

    roundPath(c, -96, -120, 192, 240, 20);
    c.fillStyle = linearGrad(c, -96, -120, 96, 120, [[0, '#FFFFFF'], [0.55, '#F5F2EA'], [1, '#E2DDD2']]);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.90)'; c.lineWidth = 1.5; c.stroke();

    // 2. 内嵌深暖香槟金共鸣音腔（当百叶翻开时透出温润建筑金光！）
    const ix = -74, iy = -98, iw = 148, ih = 196;
    roundPath(c, ix, iy, iw, ih, 10);
    const chG = linearGrad(c, ix, iy, ix, iy + ih, [[0, '#2B2218'], [0.5, '#4A3824'], [1, '#8C6E42']]);
    c.fillStyle = chG; c.fill();

    c.save();
    roundPath(c, ix, iy, iw, ih, 10); c.clip();

    // 3. 11 片精车拉丝银铝/暖白可翻转声学百叶片（自下而上依次波浪翻开！）
    const N = 11;
    const slotH = ih / N;
    for (let i = 0; i < N; i++) {
      // idxFromBot: 0 (最底) .. 10 (最顶)
      const idxFromBot = N - 1 - i;
      const open = smoothstep(idxFromBot / N - 0.12, idxFromBot / N + 0.14, vol);
      const cy = iy + (i + 0.5) * slotH;

      // 翻开时下方共鸣金腔透光＋柔和投射暗影
      if (open > 0.02) {
        c.fillStyle = `rgba(232,198,140,${0.32 * open})`;
        c.fillRect(ix, cy - slotH * 0.44, iw, slotH * 0.88);
      }

      // 叶片透视翻折高度（关闭时铺满，翻开时斜折变窄并露金属厚边！）
      const bladeH = lerp(slotH * 0.84, slotH * 0.24, open);
      const bladeY = cy - bladeH / 2 - open * 2.5;
      // 投在下方音腔的锐利建筑阴影
      c.fillStyle = `rgba(18,14,10,${0.26 + 0.34 * open})`;
      c.fillRect(ix + 2, bladeY + bladeH, iw - 4, 2.5 + open * 4.0);

      // 叶片上表面（翻开迎顶光变亮）
      const topC = mixRGB([236, 233, 226], [252, 249, 242], open);
      const botC = mixRGB([206, 202, 194], [182, 174, 160], open);
      c.fillStyle = linearGrad(c, ix, bladeY, ix, bladeY + bladeH, [[0, `rgb(${topC})`], [1, `rgb(${botC})`]]);
      c.fillRect(ix + 1, bladeY, iw - 2, bladeH);

      // 翻开后前缘露出的 18K 香槟金精车金属倒角棱！
      c.fillStyle = open > 0.15 ? `rgba(208,176,118,${0.4 + 0.6 * open})` : 'rgba(42,38,32,0.14)';
      c.fillRect(ix + 1, bladeY + bladeH - 1.6, iw - 2, 1.6);
    }
    c.restore();

    roundPath(c, ix, iy, iw, ih, 10);
    c.strokeStyle = 'rgba(42,36,28,0.22)'; c.lineWidth = 1.4; c.stroke();

    if (!mini) {
      uiText(c, `${Math.round(vol * 100)}%`, 0, 138, 15, '#3A3632', 600, 'center', FONT_MONO);
    }
    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = false;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#EFEDE7');
    bg.addColorStop(1, '#DFDDD5');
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

    uiText(c, '08', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '建筑百叶调音板', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    return clamp(live.vol);
  }

  const CONFIG = {"id": "28-volume-louvers", "kind": "louvers", "order": "08", "name": "建筑百叶调音板音量", "shortTitle": "建筑百叶调音板", "enName": "Acoustic Aluminum Louvers", "dark": false, "axis": "vertical", "duration": 1.95};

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
      drawVL08_AcousticLouvers(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL08_AcousticLouvers(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
