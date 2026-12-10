// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 05 乐高像素积木进度条（Pop Brick Blocks）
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


  const LEGO_COLS = [
    { main: '#FF3B30', hi: '#FF7A73', sh: '#B81C14' },
    { main: '#007AFF', hi: '#5CA9FF', sh: '#004CA6' },
    { main: '#24C759', hi: '#6CEB93', sh: '#108036' },
    { main: '#FF9500', hi: '#FFC45C', sh: '#B86200' },
  ];
  const LEGO_GOLD = { main: '#FFB800', hi: '#FFF2A6', sh: '#B87200' };

  function drawBg(c, t, p) {
    const beat = getBeatInfo(t);
      c.fillStyle = '#FFE24D'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(20, 18, 12, 0.065)';
      for (let gx = 40; gx < W; gx += 48) {
        for (let gy = 40; gy < H; gy += 48) {
          c.beginPath(); c.arc(gx, gy, 3.2, 0, Math.PI * 2); c.fill();
        }
      }
      const glow = c.createRadialGradient(CX, CY, 80, CX, CY, 860);
      glow.addColorStop(0, 'rgba(255, 252, 224, 0.36)');
      glow.addColorStop(1, 'rgba(240, 180, 10, 0.16)');
      c.fillStyle = glow; c.fillRect(0, 0, W, H);
    
  }

  // ================= 原片同源核心进度条绘制（乐高像素积木进度条） =================
  function drawBar05_Lego(c, p, t, dtDone, opts = {}) {
    const bw = 852, bh = 132;
    const hop = dtDone > 0 ? -18 * Math.sin(Math.min(1, dtDone / 0.28) * Math.PI) * Math.exp(-dtDone * 5) : 0;
    c.save();
    c.translate(0, hop);

    // 新粗野硬阴影玩具底板框
    roundRect(c, -bw / 2 + 13, -bh / 2 + 13, bw, bh, 20);
    c.fillStyle = '#111111'; c.fill();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, 20);
    c.fillStyle = '#FFFDF2'; c.fill();
    c.strokeStyle = '#111111'; c.lineWidth = 6; c.stroke();

    const N = 12, pad = 17, gap = 6;
    const cellW = (bw - pad * 2 - gap * (N - 1)) / N;
    const cellH = bh - pad * 2;
    const xStart = -bw / 2 + pad;

    // 底层预留积木卡槽凹孔（等待每块积木咔哒落位！）
    for (let i = 0; i < N; i++) {
      const sx = xStart + i * (cellW + gap);
      roundRect(c, sx + 4, -cellH / 2 + 14, cellW - 8, cellH - 22, 6);
      c.fillStyle = 'rgba(20, 18, 12, 0.055)'; c.fill();
      c.beginPath(); c.arc(sx + cellW / 2, 4, 9, 0, Math.PI * 2);
      c.fillStyle = 'rgba(20, 18, 12, 0.075)'; c.fill();
    }

    // 12 块 2.5D 高光立体凸点积木逐块砸入（第 12 块为闪金终极砖！）
    for (let i = 0; i < N; i++) {
      const startP = i / N;
      const u = clamp((p - startP) * (N * 1.15), 0, 1);
      if (u <= 0.001) continue;
      const col = (i === N - 1) ? LEGO_GOLD : LEGO_COLS[i % LEGO_COLS.length];
      const dropU = easeInCubic(Math.min(1, u / 0.62));
      const landU = clamp((u - 0.62) / 0.38, 0, 1);
      const dy = (1 - dropU) * (opts.mini ? -105 : -190);
      const squash = landU > 0 ? Math.sin(landU * Math.PI) * 0.17 * (1 - landU * 0.5) : 0;
      const bx = xStart + i * (cellW + gap) + cellW / 2;

      // 落地瞬间漫画冲击小白烟气浪！
      if (landU > 0.02 && landU < 0.72 && !opts.mini) {
        const pu = landU / 0.72;
        c.save();
        c.fillStyle = `rgba(255, 255, 255, ${(1 - pu) * 0.85})`;
        c.strokeStyle = `rgba(17, 17, 17, ${(1 - pu) * 0.65})`; c.lineWidth = 2;
        for (const side of [-1, 1]) {
          c.beginPath(); c.arc(bx + side * (16 + pu * 24), cellH / 2 - 4 - pu * 8, (1 - pu) * 9 + 2, 0, Math.PI * 2);
          c.fill(); c.stroke();
        }
        c.restore();
      }

      c.save();
      c.translate(bx, cellH / 2 + dy);
      c.scale(1 + squash, 1 - squash);
      c.translate(-cellW / 2, -cellH);

      // 2.5D 立体侧面受光渐变＋高光斜角
      roundRect(c, 0, 9, cellW, cellH - 9, 7);
      const bg = c.createLinearGradient(0, 9, cellW, cellH);
      bg.addColorStop(0, col.hi); bg.addColorStop(0.26, col.main); bg.addColorStop(0.84, col.main); bg.addColorStop(1, col.sh);
      c.fillStyle = bg; c.fill();
      // 塑料斜切高光条
      c.fillStyle = 'rgba(255,255,255,0.42)';
      roundRect(c, 5, 14, 7, cellH - 28, 3.5); c.fill();
      // 底部厚重折边阴影
      c.fillStyle = col.sh;
      c.fillRect(3, cellH - 12, cellW - 6, 9);
      roundRect(c, 0, 9, cellW, cellH - 9, 7);
      c.strokeStyle = '#111111'; c.lineWidth = 3.5; c.stroke();

      // 2 颗带顶面立体光泽的经典圆柱凸点 (studs)
      for (const sx of [cellW * 0.28, cellW * 0.72]) {
        roundRect(c, sx - 9.5, 0, 19, 12, 3.5);
        c.fillStyle = col.main; c.fill();
        c.fillStyle = col.hi; c.fillRect(sx - 7.5, 2, 15, 3.5);
        roundRect(c, sx - 9.5, 0, 19, 12, 3.5);
        c.strokeStyle = '#111111'; c.lineWidth = 3; c.stroke();
      }
      c.restore();
    }

    // 100% 满格彩虹墙扫光＋18 颗 8-bit 彩星迸射！
    if (dtDone > 0 && dtDone < 0.48) {
      const bu = dtDone / 0.48;
      for (let i = 0; i < 18; i++) {
        const ang = -Math.PI + (i / 17) * Math.PI;
        const dist = lerp(24, 175, easeOutQuart(bu)) * (0.7 + hash1(i * 5) * 0.5);
        const px = Math.cos(ang) * dist * 2.1;
        const py = -bh / 2 + Math.sin(ang) * dist;
        const sz = (1 - bu) * 14 + 4;
        c.save(); c.translate(px, py); c.rotate(bu * 4.5 * (i % 2 ? 1 : -1));
        c.fillStyle = (i % 5 === 0 ? LEGO_GOLD : LEGO_COLS[i % 4]).main;
        c.strokeStyle = '#111111'; c.lineWidth = 2.4;
        c.fillRect(-sz / 2, -sz / 2, sz, sz); c.strokeRect(-sz / 2, -sz / 2, sz, sz);
        c.restore();
      }
    }

    if (!opts.mini) {
      // 读数置于高处 y=-248，绝不与高空掉落积木碰撞！
      c.font = `800 74px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#111111';
      c.fillText(`${Math.round(p * 100)}%`, 5, -244);
      c.fillStyle = dtDone > 0 ? '#FF3B30' : '#FFFFFF';
      c.strokeStyle = '#111111'; c.lineWidth = 8.5;
      c.strokeText(`${Math.round(p * 100)}%`, 0, -249);
      c.fillText(`${Math.round(p * 100)}%`, 0, -249);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = false ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('05 · 乐高像素积木', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-lego", "kind": "lego", "order": "05", "name": "乐高像素积木进度条", "shortTitle": "05 · 乐高像素积木", "enName": "Pop Brick Blocks", "dark": false, "barWidth": 852, "duration": 2.3, "fillS": 0.1, "fillE": 1.48};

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
      drawBar05_Lego(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
