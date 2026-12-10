// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 06 激光灼刻进度条（CNC Laser Engraving）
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
    const metal = document.createElement('canvas');
    metal.width = 256; metal.height = 128;
    const mc = metal.getContext('2d');
    mc.fillStyle = '#252B35'; mc.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y++) {
      const a = 0.035 + rng() * 0.08;
      mc.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.45})`;
      mc.fillRect(0, y, 256, 1);
    }
    out.metalPat = tctx.createPattern(metal, 'repeat');
    return out;
  })();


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
      c.fillStyle = '#090C12'; c.fillRect(0, 0, W, H);
      const cutX = CX - 390 + p * 780;
      const lg = c.createRadialGradient(cutX, CY - 30, 20, cutX, CY, 700);
      lg.addColorStop(0, p < 0.995 ? 'rgba(84, 218, 255, 0.30)' : 'rgba(255, 118, 36, 0.24)');
      lg.addColorStop(0.55, 'rgba(26, 76, 128, 0.09)');
      lg.addColorStop(1, 'rgba(9, 12, 18, 0)');
      c.fillStyle = lg; c.fillRect(0, 0, W, H);
      // 极淡工业暗格背景
      c.strokeStyle = 'rgba(120, 180, 225, 0.035)'; c.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 72) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
      for (let gy = 0; gy <= H; gy += 72) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
    
  }

  // ================= 原片同源核心进度条绘制（激光灼刻进度条） =================
  function drawBar06_Laser(c, p, t, dtDone, opts = {}) {
    const bw = 852, bh = 122;
    const x0 = -bw / 2 + 38, x1 = bw / 2 - 38;
    const cutX = lerp(x0, x1, p);
    const beamOn = p > 0.004 && dtDone < 0.09;

    c.save();
    // 拉丝钛合金精密工件座
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = 46; c.shadowOffsetY = 22;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 14);
    c.fillStyle = TEX.metalPat; c.fill();
    c.restore();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, 14);
    const bevel = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
    bevel.addColorStop(0, 'rgba(255,255,255,0.24)'); bevel.addColorStop(0.18, 'rgba(255,255,255,0.03)');
    bevel.addColorStop(0.82, 'rgba(0,0,0,0.20)'); bevel.addColorStop(1, 'rgba(255,255,255,0.10)');
    c.fillStyle = bevel; c.fill();
    c.strokeStyle = 'rgba(170, 212, 245, 0.28)'; c.lineWidth = 2; c.stroke();

    // 4 枚精车六角螺栓＋上下精密激光刻尺刻度
    for (const sx of [-bw / 2 + 19, bw / 2 - 19]) {
      for (const sy of [-bh / 2 + 19, bh / 2 - 19]) drawHexBolt(c, sx, sy, 6.5, true);
    }
    c.strokeStyle = 'rgba(180, 214, 240, 0.26)'; c.lineWidth = 1.2;
    for (let k = 0; k <= 40; k++) {
      const kx = lerp(x0, x1, k / 40);
      const len = k % 10 === 0 ? 10 : (k % 5 === 0 ? 7 : 4);
      c.beginPath(); c.moveTo(kx, -bh / 2 + 4); c.lineTo(kx, -bh / 2 + 4 + len); c.stroke();
      c.beginPath(); c.moveTo(kx,  bh / 2 - 4); c.lineTo(kx,  bh / 2 - 4 - len); c.stroke();
    }

    // 铣削暗槽
    roundRect(c, x0, -25, x1 - x0, 50, 8);
    c.fillStyle = '#080B10'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.5; c.stroke();

    // 炽热冷却金属灼刻光轨
    if (p > 0.005) {
      const coolFade = dtDone > 0 ? clamp(1 - dtDone * 0.62, 0.48, 1) : 1;
      const gw = Math.max(8, cutX - x0);
      const hg = c.createLinearGradient(x0, 0, cutX, 0);
      hg.addColorStop(0, `rgba(176, 36, 18, ${0.90 * coolFade})`);
      hg.addColorStop(0.55, `rgba(255, 98, 22, ${0.96 * coolFade})`);
      hg.addColorStop(0.86, `rgba(255, 220, 102, ${coolFade})`);
      hg.addColorStop(1, dtDone > 0.08 ? '#FF9A3C' : '#FFFFFF');
      c.save();
      c.shadowColor = 'rgba(255, 120, 32, 0.76)'; c.shadowBlur = 22;
      roundRect(c, x0 + 3, -19, gw - 3, 38, 6);
      c.fillStyle = hg; c.fill();
      c.restore();
    }

    // 前置细红光测距引导点（在切割点前方提前 28px 精准引导！）
    if (beamOn && cutX + 28 < x1) {
      c.beginPath(); c.arc(cutX + 28, 0, 3.2, 0, Math.PI * 2);
      c.fillStyle = '#FF3850'; c.fill();
    }

    // 上方精密 CNC 铝合金导轨与同步滑行激光发射机头（solo 清晰展示，绝不遮挡顶部数字！）
    const headY = opts.mini ? -66 : -170;
    const headRetract = dtDone > 0 ? 18 * springEval(dtDone, 360, 20) : 0;
    if (!opts.mini) {
      // 横跨工件的精密双导轨横梁
      roundRect(c, -bw / 2 - 20, headY - 22, bw + 40, 26, 6);
      const railG = c.createLinearGradient(0, headY - 22, 0, headY + 4);
      railG.addColorStop(0, '#444E5E'); railG.addColorStop(0.45, '#252B36'); railG.addColorStop(1, '#181C24');
      c.fillStyle = railG; c.fill();
      c.strokeStyle = 'rgba(170, 210, 245, 0.25)'; c.lineWidth = 1.5; c.stroke();
      // 银亮直线滚珠丝杠杆
      c.fillStyle = '#9EB2C8';
      c.fillRect(-bw / 2 - 14, headY - 12, bw + 28, 5);

      // 滑行光学激光头（精准锁定 cutX！）
      c.save();
      c.translate(cutX, headY - headRetract);
      c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 20; c.shadowOffsetY = 8;
      roundRect(c, -30, -34, 60, 56, 8);
      const hdG = c.createLinearGradient(-30, 0, 30, 0);
      hdG.addColorStop(0, '#2B3342'); hdG.addColorStop(0.5, '#465266'); hdG.addColorStop(1, '#232936');
      c.fillStyle = hdG; c.fill();
      c.strokeStyle = 'rgba(140, 224, 255, 0.45)'; c.lineWidth = 1.6; c.stroke();
      clearShadow(c);
      // 散热发光青色鳍片
      for (let fy = -22; fy <= 4; fy += 8) {
        roundRect(c, -20, fy, 40, 4, 2);
        c.fillStyle = beamOn ? '#42E6FF' : '#4C5A70'; c.fill();
      }
      // 底部精车紫铜聚焦激光喷嘴
      c.beginPath();
      c.moveTo(-14, 22); c.lineTo(14, 22); c.lineTo(7, 42); c.lineTo(-7, 42); c.closePath();
      const nzG = c.createLinearGradient(-14, 0, 14, 0);
      nzG.addColorStop(0, '#A86234'); nzG.addColorStop(0.5, '#F5B882'); nzG.addColorStop(1, '#78401C');
      c.fillStyle = nzG; c.fill();
      c.restore();
    }

    // 从聚焦喷嘴精准射落到工件槽的高能炽蓝白激光束＋熔池火花！
    if (beamOn) {
      const bAlpha = dtDone > 0 ? clamp(1 - dtDone / 0.09) : 1;
      const nozzleY = opts.mini ? -64 : (headY + 42 - headRetract);
      c.save();
      c.globalCompositeOperation = 'lighter';
      const gOut = c.createLinearGradient(cutX - 34, 0, cutX + 34, 0);
      gOut.addColorStop(0, 'rgba(0, 180, 255, 0)');
      gOut.addColorStop(0.5, `rgba(56, 218, 255, ${0.46 * bAlpha})`);
      gOut.addColorStop(1, 'rgba(0, 180, 255, 0)');
      c.fillStyle = gOut; c.fillRect(cutX - 34, nozzleY, 68, -nozzleY + 4);
      c.fillStyle = `rgba(255, 255, 255, ${0.98 * bAlpha})`;
      c.fillRect(cutX - 2.6, nozzleY, 5.2, -nozzleY + 4);

      const pg = c.createRadialGradient(cutX, 0, 2, cutX, 0, 46);
      pg.addColorStop(0, `rgba(255,255,255,${bAlpha})`);
      pg.addColorStop(0.36, `rgba(110,238,255,${0.86 * bAlpha})`);
      pg.addColorStop(1, 'rgba(0,160,255,0)');
      c.fillStyle = pg; c.beginPath(); c.arc(cutX, 0, 46, 0, Math.PI * 2); c.fill();

      const nSp = opts.mini ? 8 : 26;
      for (let i = 0; i < nSp; i++) {
        const life = (hash1(i * 17 + 3) + t * (3.2 + hash1(i * 5) * 1.6)) % 1;
        const ang = -Math.PI * 0.94 + hash1(i * 9 + 1) * Math.PI * 0.88;
        const spd = 95 + hash1(i * 7 + 4) * 185;
        const sx = cutX + Math.cos(ang) * spd * life;
        const sy = Math.sin(ang) * spd * life + 190 * life * life;
        c.strokeStyle = life < 0.35 ? `rgba(220, 252, 255, ${(1 - life) * bAlpha})` : `rgba(255, 168, 56, ${(1 - life) * bAlpha})`;
        c.lineWidth = (1 - life) * 2.7 + 0.8;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - Math.cos(ang) * 11, sy - Math.sin(ang) * 11); c.stroke();
      }
      c.restore();
    }

    if (!opts.mini) {
      // 数字置于 CNC 导轨上方 y=-262，激光束永不穿字！
      c.font = `700 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#FFB054' : '#80E8FF';
      c.fillText(`${Math.round(p * 100)}%`, 0, -262);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = true ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('06 · 激光灼刻', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-laser", "kind": "laser", "order": "06", "name": "激光灼刻进度条", "shortTitle": "06 · 激光灼刻", "enName": "CNC Laser Engraving", "dark": true, "barWidth": 852, "duration": 2.3, "fillS": 0.12, "fillE": 1.46};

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
      drawBar06_Laser(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
