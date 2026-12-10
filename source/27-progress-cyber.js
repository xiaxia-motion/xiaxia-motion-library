// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 10 全息霓虹过载进度条（Holographic Neon EQ）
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
      c.fillStyle = '#070614'; c.fillRect(0, 0, W, H);
      const cg1 = c.createRadialGradient(CX - 220, CY - 40, 20, CX - 220, CY, 640);
      cg1.addColorStop(0, `rgba(0, 245, 255, ${0.18 + 0.09 * beat.kick})`);
      cg1.addColorStop(1, 'rgba(0, 245, 255, 0)');
      c.fillStyle = cg1; c.fillRect(0, 0, W, H);
      const cg2 = c.createRadialGradient(CX + 260, CY + 40, 20, CX + 260, CY, 640);
      cg2.addColorStop(0, `rgba(255, 42, 133, ${0.18 + 0.10 * p})`);
      cg2.addColorStop(1, 'rgba(255, 42, 133, 0)');
      c.fillStyle = cg2; c.fillRect(0, 0, W, H);
      // 3D 赛博透视地平网格（底部半幅空间立体纵深！）
      c.save();
      const horY = CY + 118;
      c.strokeStyle = `rgba(0, 232, 255, ${0.14 + 0.06 * beat.kick})`; c.lineWidth = 1.2;
      for (let i = -8; i <= 8; i++) {
        c.beginPath();
        c.moveTo(CX + i * 72, horY);
        c.lineTo(CX + i * 240, H);
        c.stroke();
      }
      for (let r = 0; r < 7; r++) {
        const ry = horY + Math.pow(r / 6, 1.7) * (H - horY);
        c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke();
      }
      c.restore();
    
  }

  // ================= 原片同源核心进度条绘制（全息霓虹过载进度条） =================
  function drawBar10_Cyber(c, p, t, dtDone, opts = {}) {
    const bw = 868, bh = 140;
    const beat = getBeatInfo(t);
    const rgbSplit = dtDone > 0 && dtDone < 0.34 ? (1 - dtDone / 0.34) * 8.0 : 0;

    c.save();
    // 100% 双环全息爆发波
    if (dtDone > 0 && dtDone < 0.48) {
      const bu = dtDone / 0.48;
      roundRect(c, -bw / 2 - bu * 105, -bh / 2 - bu * 54, bw + bu * 210, bh + bu * 108, 22 + bu * 20);
      c.strokeStyle = `rgba(0, 245, 255, ${(1 - bu) * 0.80})`; c.lineWidth = (1 - bu) * 6 + 1; c.stroke();
      roundRect(c, -bw / 2 - bu * 60, -bh / 2 - bu * 30, bw + bu * 120, bh + bu * 60, 18 + bu * 12);
      c.strokeStyle = `rgba(255, 42, 133, ${(1 - bu) * 0.65})`; c.lineWidth = (1 - bu) * 4 + 1; c.stroke();
    }

    // 赛博四角脉冲定位瞄准框（solo 模式）
    if (!opts.mini) {
      const bo = 16 + beat.kick * 8;
      const bLen = 22;
      c.strokeStyle = `rgba(0, 245, 255, ${0.58 + 0.35 * beat.kick})`; c.lineWidth = 2.6;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const cx0 = sx * (bw / 2 + bo), cy0 = sy * (bh / 2 + bo);
          c.beginPath();
          c.moveTo(cx0 - sx * bLen, cy0); c.lineTo(cx0, cy0); c.lineTo(cx0, cy0 - sy * bLen);
          c.stroke();
        }
      }
    }

    // 机壳双层发光边框
    const drawShell = (ox, strokeCol, alpha = 1) => {
      c.save(); c.translate(ox, 0); c.globalAlpha = alpha;
      roundRect(c, -bw / 2, -bh / 2, bw, bh, 16);
      c.strokeStyle = strokeCol; c.lineWidth = 2.8; c.stroke();
      c.restore();
    };
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 16);
    c.fillStyle = 'rgba(10, 9, 26, 0.92)'; c.fill();
    if (rgbSplit > 0.2) {
      drawShell(-rgbSplit, 'rgba(0, 245, 255, 0.85)', 0.85);
      drawShell( rgbSplit, 'rgba(255, 42, 133, 0.85)', 0.85);
    }
    c.save();
    c.shadowColor = 'rgba(0, 245, 255, 0.52)'; c.shadowBlur = 24;
    drawShell(0, 'rgba(120, 242, 255, 0.88)', 1);
    c.restore();

    // 24 段发光 EQ 能量柱＋悬浮白光峰值灯帽＋微段 LED 横缝！
    const N = 24, pad = 18, gap = 7;
    const segW = (bw - pad * 2 - gap * (N - 1)) / N;
    const maxH = bh - pad * 2;
    const xStart = -bw / 2 + pad;
    const litCount = p * N;

    for (let i = 0; i < N; i++) {
      const x = xStart + i * (segW + gap);
      const frac = clamp(litCount - i, 0, 1);
      roundRect(c, x, -maxH / 2, segW, maxH, 5);
      c.fillStyle = 'rgba(255, 255, 255, 0.05)'; c.fill();
      if (frac <= 0.01) continue;

      const u = i / (N - 1);
      const wave = 0.62 + 0.34 * Math.abs(Math.sin(t * 14.5 + i * 0.50)) * (0.65 + 0.45 * beat.kick);
      const h = maxH * clamp(frac * (dtDone > 0 ? 0.92 : wave), 0.24, 0.96);
      const peakH = Math.min(maxH, h + (dtDone > 0 ? 5 : 10 + 8 * beat.kick));
      const col = u < 0.5
        ? `rgb(${Math.round(lerp(0, 157, u * 2))}, ${Math.round(lerp(245, 78, u * 2))}, ${Math.round(lerp(255, 221, u * 2))})`
        : `rgb(${Math.round(lerp(157, 255, (u - 0.5) * 2))}, ${Math.round(lerp(78, 42, (u - 0.5) * 2))}, ${Math.round(lerp(221, 133, (u - 0.5) * 2))})`;

      // 镜面地台倒影（solo 模式于机壳下方泛起真实柔和霓虹倒影！）
      if (!opts.mini) {
        c.save();
        c.globalAlpha = 0.16;
        roundRect(c, x, bh / 2 + 24, segW, h * 0.42, 4);
        c.fillStyle = col; c.fill();
        c.restore();
      }

      c.save();
      c.shadowColor = col; c.shadowBlur = opts.mini ? 6 : 16;
      roundRect(c, x, maxH / 2 - h, segW, h, 4);
      c.fillStyle = col; c.fill();
      // 内部水平 LED 微缝切线
      c.fillStyle = 'rgba(10, 9, 26, 0.34)';
      for (let sy = maxH / 2 - 12; sy > maxH / 2 - h; sy -= 12) {
        c.fillRect(x, sy, segW, 2.2);
      }
      // 悬浮炽白峰值灯帽 (Peak-Hold Cap)
      roundRect(c, x, maxH / 2 - peakH, segW, 5.5, 2.5);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.restore();
    }

    if (!opts.mini) {
      c.font = `800 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (rgbSplit > 0.2) {
        c.fillStyle = 'rgba(255, 42, 133, 0.78)';
        c.fillText(`${Math.round(p * 100)}%`, rgbSplit * 0.85, -156);
      }
      c.fillStyle = '#EAFCFF';
      c.fillText(`${Math.round(p * 100)}%`, 0, -156);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = true ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('10 · 全息霓虹过载', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-cyber", "kind": "cyber", "order": "10", "name": "全息霓虹过载进度条", "shortTitle": "10 · 全息霓虹过载", "enName": "Holographic Neon EQ", "dark": true, "barWidth": 868, "duration": 2.3, "fillS": 0.12, "fillE": 1.44};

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
      drawBar10_Cyber(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
