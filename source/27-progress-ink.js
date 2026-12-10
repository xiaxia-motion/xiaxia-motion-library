// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 04 宣纸水墨进度条（Calligraphy Ink Scroll）
// 纯 HTML5 Canvas 2D 原片同源渲染器，零外部框架与图片依赖，MIT 开源。
(() => {
  'use strict';

  const W = 1440, H = 1080, CX = 720, CY = 532;
  const BPM = 128.0;
  const BEAT = 60.0 / BPM;
  const BAR = BEAT * 4.0;

  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", "PingFang SC", monospace';
  const FONT_SONG = '"Songti SC", "STSong", "PingFang SC", serif';

  // 严格确定性数学与缓动工具（零 Math.random）
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const u = clamp((x - a) / Math.max(1e-9, b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const smootherstep = (a, b, x) => {
    const u = clamp((x - a) / Math.max(1e-9, b - a), 0, 1);
    return u * u * u * (u * (u * 6 - 15) + 10);
  };
  const easeOutCubic = (x) => { const u = clamp(x); return 1 - (1 - u) ** 3; };
  const easeInCubic = (x) => { const u = clamp(x); return u * u * u; };
  const easeInOutCubic = (x) => {
    const u = clamp(x);
    return u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2;
  };
  const easeOutQuart = (x) => { const u = clamp(x); return 1 - (1 - u) ** 4; };
  const easeOutBack = (x, s = 1.25) => {
    const u = clamp(x) - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  };

  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function hash2(a, b) {
    const x = Math.sin(a * 127.1 + b * 269.5 + 17.3) * 43758.5453123;
    return x - Math.floor(x);
  }

  function springEval(dt, stiffness = 320, damping = 22, mass = 1.0) {
    if (dt <= 0) return 0;
    const w0 = Math.sqrt(stiffness / mass);
    const zeta = damping / (2 * Math.sqrt(stiffness * mass));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const env = Math.exp(-zeta * w0 * dt);
      return 1 - env * (Math.cos(wd * dt) + (zeta * w0 / wd) * Math.sin(wd * dt));
    }
    const env = Math.exp(-w0 * dt);
    return 1 - env * (1 + w0 * dt);
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function clearShadow(c) {
    c.shadowColor = 'rgba(0,0,0,0)';
    c.shadowBlur = 0;
    c.shadowOffsetX = 0;
    c.shadowOffsetY = 0;
  }

  function getBeatInfo(t) {
    const pos = Math.max(0, t);
    const phase = (pos % BEAT) / BEAT;
    const kick = Math.exp(-phase * 6.2);
    return { kick, phase, barIdx: Math.floor(pos / BAR) };
  }
  // 确定性程序纹理烘焙（零外部图片依赖）
  const TEX = (() => {
    let seed = 20261207;
    const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    const out = {};
    const paper = document.createElement('canvas');
    paper.width = 256; paper.height = 256;
    const pc = paper.getContext('2d');
    pc.fillStyle = '#F5F0E4'; pc.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 460; i++) {
      const x = rng() * 256, y = rng() * 256, len = 8 + rng() * 28, ang = (rng() - 0.5) * Math.PI;
      pc.strokeStyle = rng() > 0.5 ? 'rgba(176, 158, 128, 0.16)' : 'rgba(255, 252, 245, 0.38)';
      pc.lineWidth = 0.7 + rng() * 0.9;
      pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); pc.stroke();
    }
    for (let i = 0; i < 200; i++) {
      pc.fillStyle = `rgba(140, 124, 100, ${0.04 + rng() * 0.05})`;
      pc.fillRect(rng() * 256, rng() * 256, 1.5, 1.5);
    }
    out.paperPat = tctx.createPattern(paper, 'repeat');
    return out;
  })();


  function drawBg(c, t, p) {
    const beat = getBeatInfo(t);
      c.fillStyle = TEX.paperPat; c.fillRect(0, 0, W, H);
      const vg = c.createRadialGradient(CX, CY, 220, CX, CY, 980);
      vg.addColorStop(0, 'rgba(255, 253, 248, 0.30)');
      vg.addColorStop(1, 'rgba(190, 174, 144, 0.36)');
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
    
  }

  // ================= 原片同源核心进度条绘制（宣纸水墨进度条） =================
  function drawBar04_Ink(c, p, t, dtDone, opts = {}) {
    const bw = 840, bh = 122;
    const x0 = -bw / 2 + 24, x1 = bw / 2 - 24;
    const curX = lerp(x0, x1, p);

    c.save();
    // 手卷装裱：左右温润米金宋锦绫边＋紫檀木卷轴！
    const scrollW = bw + 86, scrollH = bh + 34;
    c.save();
    c.shadowColor = 'rgba(92, 74, 48, 0.22)'; c.shadowBlur = 32; c.shadowOffsetY = 14;
    roundRect(c, -scrollW / 2, -scrollH / 2, scrollW, scrollH, 8);
    const silkG = c.createLinearGradient(0, -scrollH / 2, 0, scrollH / 2);
    silkG.addColorStop(0, '#E3D4B6'); silkG.addColorStop(0.5, '#EDE0C6'); silkG.addColorStop(1, '#D8C7A4');
    c.fillStyle = silkG; c.fill();
    c.restore();

    // 内心宣纸画芯区
    c.fillStyle = '#F7F3E8';
    c.fillRect(-bw / 2, -bh / 2, bw, bh);

    // 左右圆润紫檀木卷轴棒＋象牙轴头
    for (const side of [-1, 1]) {
      const rx = side < 0 ? -scrollW / 2 - 14 : scrollW / 2 - 6;
      const wg = c.createLinearGradient(rx, 0, rx + 20, 0);
      wg.addColorStop(0, '#2C1810'); wg.addColorStop(0.35, '#683A26'); wg.addColorStop(0.75, '#3E2014'); wg.addColorStop(1, '#20100A');
      roundRect(c, rx, -scrollH / 2 - 10, 20, scrollH + 20, 6);
      c.fillStyle = wg; c.fill();
      // 上下象牙白轴头
      roundRect(c, rx + 3, -scrollH / 2 - 19, 14, 10, 3); c.fillStyle = '#F2EAD8'; c.fill();
      roundRect(c, rx + 3,  scrollH / 2 + 9,  14, 10, 3); c.fillStyle = '#F2EAD8'; c.fill();
    }

    // 朱砂双线传统界格
    c.strokeStyle = 'rgba(200, 58, 43, 0.84)'; c.lineWidth = 2.4;
    c.strokeRect(-bw / 2, -bh / 2, bw, bh);
    c.strokeStyle = 'rgba(200, 58, 43, 0.28)'; c.lineWidth = 1.2;
    c.strokeRect(-bw / 2 + 7, -bh / 2 + 7, bw - 14, bh - 14);

    c.strokeStyle = 'rgba(130, 118, 98, 0.16)'; c.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      const gx = lerp(x0, x1, i / 10);
      c.beginPath(); c.moveTo(gx, -bh / 2 + 10); c.lineTo(gx, bh / 2 - 10); c.stroke();
    }

    // 浓墨挥毫＋外层宣纸淡墨渗化晕边＋干湿飞白
    if (p > 0.008) {
      const segs = 46;
      const maxS = Math.max(1, Math.floor(p * segs));
      // 底层宣纸淡墨晕染
      c.save();
      c.beginPath();
      for (let s = 0; s <= maxS; s++) {
        const u = s / segs;
        const px = lerp(x0 + 10, x1 - 10, u);
        const py = Math.sin(u * 10) * 3;
        if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.strokeStyle = 'rgba(34, 36, 40, 0.13)'; c.lineWidth = 74; c.lineCap = 'round'; c.stroke();
      c.restore();

      const bristles = [
        { dy: -22, w: 16, a: 0.78, freq: 0.55, phase: 0.2 },
        { dy: -11, w: 22, a: 0.94, freq: 0.42, phase: 1.4 },
        { dy:   0, w: 28, a: 0.98, freq: 0.35, phase: 2.1 },
        { dy:  11, w: 23, a: 0.92, freq: 0.48, phase: 0.8 },
        { dy:  22, w: 15, a: 0.76, freq: 0.62, phase: 2.9 },
        { dy: -32, w:  4.5, a: 0.44, freq: 0.90, phase: 3.7 },
        { dy:  32, w:  4.5, a: 0.46, freq: 0.85, phase: 4.5 },
      ];
      c.lineCap = 'round';
      for (const br of bristles) {
        c.beginPath();
        for (let s = 0; s <= maxS; s++) {
          const u = s / segs;
          const px = lerp(x0 + 10, x1 - 10, u);
          const wobble = Math.sin(u * 16 * br.freq + br.phase) * 4.5 + (hash2(s, br.dy) - 0.5) * 3.5;
          if (s === 0) c.moveTo(px, br.dy + wobble); else c.lineTo(px, br.dy + wobble);
        }
        const ig = c.createLinearGradient(x0, 0, curX, 0);
        ig.addColorStop(0, `rgba(16, 18, 22, ${br.a})`);
        ig.addColorStop(0.75, `rgba(22, 25, 30, ${br.a * 0.96})`);
        ig.addColorStop(1, `rgba(36, 38, 44, ${br.a * 0.84})`);
        c.strokeStyle = ig; c.lineWidth = br.w; c.stroke();
      }

      // 18 粒飞墨细点
      for (let i = 0; i < 18; i++) {
        const uDot = 0.06 + hash1(i * 11 + 4) * 0.88;
        if (uDot > p) continue;
        const dx = lerp(x0 + 10, x1 - 10, uDot);
        const side = hash1(i * 7 + 1) > 0.5 ? 1 : -1;
        const dy = side * (36 + hash1(i * 5 + 9) * 26);
        const dr = 1.6 + hash1(i * 3 + 2) * 3.8;
        c.beginPath(); c.arc(dx, dy, dr, 0, Math.PI * 2);
        c.fillStyle = `rgba(22, 24, 28, ${0.46 + hash1(i) * 0.36})`; c.fill();
      }
    }

    // 活体悬浮狼毫毛笔（solo 挥毫时沿墨尖顺势疾走，100% 后轻盈提笔淡出！）
    if (!opts.mini && p > 0.01 && dtDone < 0.24) {
      const liftU = dtDone > 0 ? clamp(dtDone / 0.22) : 0;
      const bAlpha = (1 - liftU) * smoothstep(0.01, 0.06, p);
      c.save();
      c.globalAlpha = bAlpha;
      c.translate(curX + 6 + liftU * 34, -4 - liftU * 52);
      c.rotate(0.56 - liftU * 0.14);
      // 濡墨狼毫笔锋
      c.beginPath();
      c.moveTo(-14, 16);
      c.quadraticCurveTo(-22, -16, -9, -46);
      c.lineTo(13, -46);
      c.quadraticCurveTo(18, -14, -14, 16);
      c.closePath();
      const tipG = c.createLinearGradient(0, -46, 0, 16);
      tipG.addColorStop(0, '#D4C3A3'); tipG.addColorStop(0.32, '#4A433B'); tipG.addColorStop(0.75, '#15171A'); tipG.addColorStop(1, '#0C0D0F');
      c.fillStyle = tipG; c.fill();
      // 黑檀牛角笔斗＋湘妃竹笔杆
      roundRect(c, -11, -64, 26, 20, 4); c.fillStyle = '#2B221D'; c.fill();
      const shG = c.createLinearGradient(-10, 0, 14, 0);
      shG.addColorStop(0, '#9E7848'); shG.addColorStop(0.45, '#DFBC82'); shG.addColorStop(1, '#78562C');
      roundRect(c, -9, -230, 22, 168, 5); c.fillStyle = shG; c.fill();
      // 竹节纹
      c.strokeStyle = 'rgba(72, 46, 20, 0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-9, -138); c.lineTo(13, -138); c.stroke();
      c.restore();
    }

    // 100% 朱砂阴刻「满」字石印（带微残古印印韵！）
    if (dtDone > 0) {
      const stampSc = lerp(1.62, 1.0, springEval(dtDone, 500, 23));
      const stampA = smoothstep(0, 0.055, dtDone);
      c.save();
      c.translate(bw / 2 - 48, 0);
      c.rotate(-0.07);
      c.scale(stampSc, stampSc);
      c.globalAlpha = stampA;
      roundRect(c, -35, -35, 70, 70, 7);
      c.fillStyle = '#C83424'; c.fill();
      c.strokeStyle = '#F7F2E6'; c.lineWidth = 2.6;
      roundRect(c, -29, -29, 58, 58, 4); c.stroke();
      c.font = `700 39px ${FONT_SONG}`;
      c.fillStyle = '#F7F2E6';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('满', 0, 2);
      c.restore();
    }

    if (!opts.mini) {
      c.font = `700 72px ${FONT_SONG}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#B82E20' : '#1A1C20';
      c.fillText(`${Math.round(p * 100)}%`, 0, -182);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = false ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('04 · 宣纸水墨', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-ink", "kind": "ink", "order": "04", "name": "宣纸水墨进度条", "shortTitle": "04 · 宣纸水墨", "enName": "Calligraphy Ink Scroll", "dark": false, "barWidth": 840, "duration": 2.3, "fillS": 0.12, "fillE": 1.44};

  window.ProgressEffect = {
    config: CONFIG,
    evalDemo(pos) {
      const raw = clamp((pos - CONFIG.fillS) / Math.max(0.01, CONFIG.fillE - CONFIG.fillS), 0, 1);
      let p = raw;
      if (CONFIG.kind === 'liquid' || CONFIG.kind === 'magma') {
        p = smootherstep(0, 1, raw);
        p = clamp(p + Math.sin(raw * Math.PI * 3) * 0.022 * Math.sin(raw * Math.PI), 0, 1);
      } else if (CONFIG.kind === 'zipper' || CONFIG.kind === 'jelly') {
        p = easeInOutCubic(raw);
      } else if (CONFIG.kind === 'ink') {
        p = clamp(Math.pow(raw, 0.88) * (1 + 0.04 * Math.sin(raw * Math.PI)), 0, 1);
      }
      return { p, raw, dtDone: Math.max(0, pos - CONFIG.fillE) };
    },
    render(c, p, t, dtDone) {
      drawBg(c, t, p);
      c.save();
      c.translate(CX, CY);
      drawBar04_Ink(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
