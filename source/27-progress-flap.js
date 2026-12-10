// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 07 多米诺翻牌进度条（Braun Split-Flap）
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


  function drawBg(c, t, p) {
    const beat = getBeatInfo(t);
      const g = c.createRadialGradient(CX, CY - 80, 100, CX, CY, 960);
      g.addColorStop(0, '#F4F2ED'); g.addColorStop(0.7, '#E7E4DC'); g.addColorStop(1, '#D7D3C7');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (p > 0.05) {
        const og = c.createRadialGradient(CX, CY + 150, 20, CX, CY + 150, 580);
        og.addColorStop(0, `rgba(255, 90, 31, ${0.16 * p})`);
        og.addColorStop(1, 'rgba(255, 90, 31, 0)');
        c.fillStyle = og; c.fillRect(0, 0, W, H);
      }
    
  }

  // ================= 原片同源核心进度条绘制（多米诺翻牌进度条） =================
  function drawBar07_Flap(c, p, t, dtDone, opts = {}) {
    const bw = 876, bh = 148;
    c.save();

    // 右侧外露精车金属棘轮（每翻一格同步旋转一齿！）
    const gearX = bw / 2 - 4;
    const gearAng = p * Math.PI * 2.0;
    c.save();
    c.translate(gearX, 0);
    c.rotate(gearAng);
    c.fillStyle = '#8C94A2';
    for (let g = 0; g < 16; g++) {
      const a = (g / 16) * Math.PI * 2;
      c.save(); c.rotate(a);
      roundRect(c, 22, -4, 12, 8, 2); c.fill();
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, 25, 0, Math.PI * 2);
    c.fillStyle = '#4A505C'; c.fill();
    c.restore();

    // 博朗阳极氧化黑铝外机壳＋柔和桌面投影
    c.save();
    c.shadowColor = 'rgba(20, 22, 28, 0.28)'; c.shadowBlur = 44; c.shadowOffsetY = 22;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 20);
    const bodyG = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
    bodyG.addColorStop(0, '#272A32'); bodyG.addColorStop(0.5, '#181A20'); bodyG.addColorStop(1, '#121419');
    c.fillStyle = bodyG; c.fill();
    c.restore();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, 20);
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2; c.stroke();

    // 左端极简微状态灯（博朗标志性小圆点）
    c.beginPath(); c.arc(-bw / 2 + 16, -bh / 2 + 22, 4.5, 0, Math.PI * 2);
    c.fillStyle = dtDone > 0 ? '#24E686' : '#FF5A1F'; c.fill();

    const N = 10, padL = 32, padR = 20, padY = 17, gap = 7;
    const tileW = (bw - padL - padR - gap * (N - 1)) / N;
    const tileH = bh - padY * 2;
    const xStart = -bw / 2 + padL;

    for (let i = 0; i < N; i++) {
      const u = clamp((p - i / N) * (N * 1.25), 0, 1);
      const tx = xStart + i * (tileW + gap);
      const halfH = tileH / 2;
      const numLabel = String((i + 1) * 10);

      const drawHalf = (isTop, active, shade = 1) => {
        c.save();
        c.beginPath();
        if (isTop) c.rect(tx, -halfH, tileW, halfH - 1.5);
        else       c.rect(tx, 1.5,    tileW, halfH - 1.5);
        c.clip();
        roundRect(c, tx, -halfH, tileW, tileH, 9);
        if (active) {
          const g = c.createLinearGradient(0, -halfH, 0, halfH);
          g.addColorStop(0, '#FF7A42'); g.addColorStop(0.5, '#FF5A1F'); g.addColorStop(1, '#DE3E08');
          c.fillStyle = g;
        } else {
          const g = c.createLinearGradient(0, -halfH, 0, halfH);
          g.addColorStop(0, '#333742'); g.addColorStop(1, '#23262F');
          c.fillStyle = g;
        }
        c.fill();

        // 牌面精准跨缝丝印数字：未翻暗灰 00，翻开亮白 10 / 20 … 100！
        c.font = `800 ${i === 9 ? 26 : 31}px ${FONT_MONO}`;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.16)';
        c.fillText(active ? numLabel : '00', tx + tileW / 2, 2);

        if (shade < 1) {
          c.fillStyle = `rgba(0, 0, 0, ${(1 - shade) * 0.58})`;
          c.fillRect(tx, -halfH, tileW, tileH);
        }
        c.restore();
      };

      drawHalf(true, u > 0.01, 1);
      drawHalf(false, u >= 0.99, u < 0.5 ? 1 - u * 0.5 : 1);

      if (u > 0.01 && u < 0.99) {
        const theta = easeInOutCubic(u) * Math.PI;
        const cosT = Math.cos(theta);
        c.save();
        c.scale(1, Math.max(0.02, Math.abs(cosT)));
        if (cosT > 0) drawHalf(true, false, 0.55 + 0.45 * cosT);
        else          drawHalf(false, true, 0.60 + 0.40 * (-cosT));
        c.restore();
      }

      // 中缝暗槽＋左右镀铬金属轴销
      c.fillStyle = '#0A0B0F'; c.fillRect(tx, -1.6, tileW, 3.2);
      c.fillStyle = '#828A9A';
      c.fillRect(tx - 1, -5.5, 4.5, 11);
      c.fillRect(tx + tileW - 3.5, -5.5, 4.5, 11);
    }

    if (!opts.mini) {
      c.font = `700 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#E84A12' : '#1E2026';
      c.fillText(`${Math.round(p * 100)}%`, 0, -158);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = false ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('07 · 多米诺翻牌', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-flap", "kind": "flap", "order": "07", "name": "多米诺翻牌进度条", "shortTitle": "07 · 多米诺翻牌", "enName": "Braun Split-Flap", "dark": false, "barWidth": 876, "duration": 2.3, "fillS": 0.12, "fillE": 1.46};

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
      drawBar07_Flap(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
