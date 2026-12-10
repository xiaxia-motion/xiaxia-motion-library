// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 02 引信爆燃进度条（Burning Fuse）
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


  function drawHexBolt(c, x, y, r = 7, dark = true) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
    const g = c.createLinearGradient(-r, -r, r, r);
    if (dark) {
      g.addColorStop(0, '#505868'); g.addColorStop(1, '#181C24');
    } else {
      g.addColorStop(0, '#E6C27A'); g.addColorStop(1, '#8A5B1E');
    }
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1.2; c.stroke();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const px = Math.cos(a) * r * 0.48, py = Math.sin(a) * r * 0.48;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = 'rgba(8, 10, 14, 0.72)'; c.fill();
    c.restore();
  }

  function drawBg(c, t, p) {
    const beat = getBeatInfo(t);
      c.fillStyle = '#110D0D'; c.fillRect(0, 0, W, H);
      const tipX = CX - 380 + p * 760;
      const flicker = 0.86 + 0.14 * Math.sin(t * 52);
      const fg = c.createRadialGradient(tipX, CY, 14, tipX, CY, 660);
      fg.addColorStop(0, `rgba(255, 152, 52, ${0.38 * flicker})`);
      fg.addColorStop(0.42, `rgba(210, 62, 18, ${0.15 * flicker})`);
      fg.addColorStop(1, 'rgba(17, 13, 13, 0)');
      c.fillStyle = fg; c.fillRect(0, 0, W, H);
    
  }

  // ================= 原片同源核心进度条绘制（引信爆燃进度条） =================
  function drawBar02_Fuse(c, p, t, dtDone, opts = {}) {
    const bw = 856, bh = 122;
    const x0 = -bw / 2 + 46, x1 = bw / 2 - 86;
    const tipX = lerp(x0, x1, p);
    const shake = dtDone > 0 && dtDone < 0.25 ? Math.sin(dtDone * 115) * 8 * (1 - dtDone / 0.25) : 0;

    c.save();
    c.translate(shake, shake * 0.45);

    // 锻造铸铁防爆主壳体＋铜色防爆侧轨
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.72)'; c.shadowBlur = 42; c.shadowOffsetY = 20;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 20);
    const ironG = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
    ironG.addColorStop(0, '#322C2D'); ironG.addColorStop(0.45, '#1D1819'); ironG.addColorStop(1, '#292324');
    c.fillStyle = ironG; c.fill();
    c.restore();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, 20);
    c.strokeStyle = 'rgba(255, 194, 146, 0.18)'; c.lineWidth = 2.2; c.stroke();

    // 上下嵌入式铜色防爆护条
    roundRect(c, -bw / 2 + 42, -bh / 2 + 8, bw - 140, 7, 3.5);
    c.fillStyle = 'rgba(186, 120, 56, 0.48)'; c.fill();
    roundRect(c, -bw / 2 + 42,  bh / 2 - 15, bw - 140, 7, 3.5);
    c.fillStyle = 'rgba(186, 120, 56, 0.48)'; c.fill();

    // 4 枚精车四角六角螺栓
    for (const bx of [-bw / 2 + 20, bw / 2 - 20]) {
      for (const by of [-bh / 2 + 20, bh / 2 - 20]) drawHexBolt(c, bx, by, 7, true);
    }

    // 内部深凹烧蚀导槽
    roundRect(c, x0 - 12, -26, (x1 - x0) + 24, 52, 26);
    c.fillStyle = '#0C0909'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1.6; c.stroke();

    // 已烧过的脉动红橙余烬焦槽
    if (p > 0.01) {
      const ashW = tipX - x0;
      const emberPulse = 0.86 + 0.14 * Math.sin(t * 11);
      const ag = c.createLinearGradient(x0, 0, tipX, 0);
      ag.addColorStop(0, dtDone > 0 ? `rgba(138, 40, 14, ${0.90 * emberPulse})` : 'rgba(72, 34, 22, 0.80)');
      ag.addColorStop(0.68, `rgba(226, 78, 18, ${0.95 * emberPulse})`);
      ag.addColorStop(1, 'rgba(255, 178, 56, 0.99)');
      c.save();
      if (dtDone > 0) { c.shadowColor = 'rgba(255, 120, 28, 0.60)'; c.shadowBlur = 18; }
      roundRect(c, x0, -11, ashW, 22, 11);
      c.fillStyle = ag; c.fill();
      c.restore();
    }

    // 燃烧后方袅袅上升的半透明浅灰青烟！
    if (p > 0.04 && !opts.mini) {
      for (let i = 0; i < 12; i++) {
        const age = (hash1(i * 11 + 4) + t * 0.95) % 1;
        const sx = tipX - age * 140 + Math.sin(t * 4 + i) * 14;
        if (sx < x0) continue;
        const sy = -12 - age * 110;
        const sr = 10 + age * 26;
        c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2);
        c.fillStyle = `rgba(198, 182, 172, ${(1 - age) * 0.13})`; c.fill();
      }
    }

    // 未燃双股粗绞麻绳引信
    if (p < 0.998) {
      c.save();
      c.beginPath(); c.rect(tipX, -20, x1 - tipX + 6, 40); c.clip();
      const rg = c.createLinearGradient(0, -15, 0, 15);
      rg.addColorStop(0, '#E8CA96'); rg.addColorStop(0.45, '#BC945C'); rg.addColorStop(1, '#684A26');
      roundRect(c, x0, -14, x1 - x0 + 8, 28, 14);
      c.fillStyle = rg; c.fill();
      c.strokeStyle = 'rgba(48, 28, 10, 0.62)'; c.lineWidth = 4.2;
      for (let rx = x0; rx < x1 + 20; rx += 14) {
        c.beginPath(); c.moveTo(rx - 6, -15); c.lineTo(rx + 8, 15); c.stroke();
      }
      c.strokeStyle = 'rgba(255, 244, 214, 0.40)'; c.lineWidth = 1.6;
      for (let rx = x0 + 6; rx < x1 + 20; rx += 14) {
        c.beginPath(); c.moveTo(rx - 6, -15); c.lineTo(rx + 8, 15); c.stroke();
      }
      c.restore();
    }

    // 右端精密黄铜雷管帽（含黑黄警戒斜纹＋触发后弹开的击针顶帽！）
    const capPop = dtDone > 0 ? 12 * springEval(dtDone, 440, 18) : 0;
    c.save();
    c.translate(x1 + capPop, 0);
    roundRect(c, -4, -36, 56, 72, 12);
    const brG = c.createLinearGradient(0, -36, 0, 36);
    brG.addColorStop(0, '#FAD07A'); brG.addColorStop(0.38, '#CF8E2C'); brG.addColorStop(1, '#784A0E');
    c.fillStyle = brG; c.fill();
    // 黑橙危险警示斜纹
    c.save();
    roundRect(c, 4, -26, 20, 52, 5); c.clip();
    c.fillStyle = '#181414'; c.fillRect(4, -26, 20, 52);
    c.strokeStyle = '#FF9C2E'; c.lineWidth = 5;
    for (let hy = -44; hy < 48; hy += 13) {
      c.beginPath(); c.moveTo(0, hy); c.lineTo(28, hy + 14); c.stroke();
    }
    c.restore();
    // 铜帽外框与发光状态灯
    roundRect(c, -4, -36, 56, 72, 12);
    c.strokeStyle = 'rgba(255, 238, 188, 0.65)'; c.lineWidth = 1.8; c.stroke();
    c.beginPath(); c.arc(38, 0, 7, 0, Math.PI * 2);
    c.fillStyle = dtDone > 0 ? '#FFF2A8' : '#FF4818'; c.fill();
    c.restore();

    // 炙热白金星芒火星核＋44 颗弹跳火星粒子
    if (p > 0.005 && dtDone < 0.35) {
      const sparkAlpha = dtDone > 0 ? clamp(1 - dtDone / 0.32) : 1;
      const haloR = (58 + 16 * Math.sin(t * 62)) * sparkAlpha;
      const hg = c.createRadialGradient(tipX, 0, 2, tipX, 0, Math.max(4, haloR));
      hg.addColorStop(0, `rgba(255, 255, 244, ${sparkAlpha})`);
      hg.addColorStop(0.30, `rgba(255, 182, 48, ${0.88 * sparkAlpha})`);
      hg.addColorStop(0.70, `rgba(255, 68, 14, ${0.36 * sparkAlpha})`);
      hg.addColorStop(1, 'rgba(255, 40, 0, 0)');
      c.fillStyle = hg; c.beginPath(); c.arc(tipX, 0, Math.max(4, haloR), 0, Math.PI * 2); c.fill();

      // 十字星芒闪光
      c.save();
      c.translate(tipX, 0); c.rotate(t * 6);
      c.strokeStyle = `rgba(255, 250, 220, ${0.85 * sparkAlpha})`; c.lineWidth = 2.4;
      for (const ang of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
        const L = ang === 0 || ang === Math.PI / 2 ? 28 : 16;
        c.beginPath(); c.moveTo(-Math.cos(ang) * L, -Math.sin(ang) * L); c.lineTo(Math.cos(ang) * L, Math.sin(ang) * L); c.stroke();
      }
      c.restore();

      const count = opts.mini ? 14 : 44;
      for (let i = 0; i < count; i++) {
        const life = (hash1(i * 13 + 7) + t * (2.7 + hash1(i * 3) * 1.5)) % 1;
        const ang = -Math.PI * 1.15 + hash1(i * 19 + 2) * Math.PI * 1.65;
        const spd = 92 + hash1(i * 23 + 5) * 200;
        const px = tipX + Math.cos(ang) * spd * life;
        let py = Math.sin(ang) * spd * life + 250 * life * life;
        // 火星撞到铁槽下沿产生真实弹跳！
        if (py > bh / 2 + 4 && !opts.mini) py = bh / 2 + 4 - (py - (bh / 2 + 4)) * 0.42;
        const vx = Math.cos(ang) * spd * 0.032;
        const vy = (Math.sin(ang) * spd + 480 * life) * 0.032;
        const a = (1 - life) * sparkAlpha;
        c.strokeStyle = life < 0.3 ? `rgba(255, 252, 214, ${a})` : `rgba(255, 134, 34, ${a})`;
        c.lineWidth = (1 - life) * 3.5 + 0.8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx, py - vy); c.stroke();
      }
    }

    // 100% 终爆火环
    if (dtDone > 0 && dtDone < 0.48) {
      const bu = dtDone / 0.48;
      const rRing = lerp(22, 235, easeOutQuart(bu));
      c.beginPath(); c.arc(x1 + 26, 0, rRing, 0, Math.PI * 2);
      c.strokeStyle = `rgba(255, 174, 62, ${(1 - bu) * 0.94})`;
      c.lineWidth = (1 - bu) * 13 + 1; c.stroke();
      const flash = c.createRadialGradient(x1 + 26, 0, 4, x1 + 26, 0, 165 * (1 - bu * 0.28));
      flash.addColorStop(0, `rgba(255, 252, 228, ${(1 - bu) * 0.96})`);
      flash.addColorStop(0.5, `rgba(255, 114, 24, ${(1 - bu) * 0.58})`);
      flash.addColorStop(1, 'rgba(255, 50, 0, 0)');
      c.fillStyle = flash; c.beginPath(); c.arc(x1 + 26, 0, 165, 0, Math.PI * 2); c.fill();
    }

    if (!opts.mini) {
      c.font = `700 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#FFC25A' : '#F6E2CA';
      c.fillText(`${Math.round(p * 100)}%`, 0, -152);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = true ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('02 · 引信爆燃', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-fuse", "kind": "fuse", "order": "02", "name": "引信爆燃进度条", "shortTitle": "02 · 引信爆燃", "enName": "Burning Fuse", "dark": true, "barWidth": 856, "duration": 2.3, "fillS": 0.12, "fillE": 1.48};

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
      drawBar02_Fuse(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
