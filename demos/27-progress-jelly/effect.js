// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 09 果冻糖霜进度条（Berry Peach Jelly）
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
      const g = c.createRadialGradient(CX, CY - 60, 80, CX, CY, 960);
      g.addColorStop(0, '#FFF6F9'); g.addColorStop(0.6, '#FFE4EE'); g.addColorStop(1, '#FFCFE0');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // 柔和糖果影棚台面线
      c.fillStyle = 'rgba(255, 168, 202, 0.16)';
      c.fillRect(0, CY + 122, W, H - (CY + 122));
    
  }

  // ================= 原片同源核心进度条绘制（果冻糖霜进度条） =================
  function drawBar09_Jelly(c, p, t, dtDone, opts = {}) {
    const bw = 840, bh = 132, r = bh / 2;
    const duang = dtDone > 0 ? Math.sin(dtDone * 34) * Math.exp(-dtDone * 7.2) : 0;
    const jSx = 1 - duang * 0.09;
    const jSy = 1 + duang * 0.12;

    c.save();
    c.scale(jSx, jSy);

    // 柔粉水晶果冻模外槽
    c.save();
    c.shadowColor = 'rgba(224, 72, 130, 0.24)'; c.shadowBlur = 42; c.shadowOffsetY = 20;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.fillStyle = '#FFF7FA'; c.fill();
    c.restore();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.strokeStyle = 'rgba(255, 148, 188, 0.62)'; c.lineWidth = 4; c.stroke();

    const pad = 12;
    const iw = bw - pad * 2, ih = bh - pad * 2, ir = ih / 2;
    const fillW = Math.max(ih * Math.min(1, p * 4), p * iw);
    if (p > 0.005) {
      c.save();
      roundRect(c, -iw / 2, -ih / 2, iw, ih, ir);
      c.clip();

      // 晶莹莓果到蜜桃双色果冻次表面渐变
      const jg = c.createLinearGradient(-iw / 2, -ih / 2, -iw / 2 + fillW, ih / 2);
      jg.addColorStop(0, '#FF2674'); jg.addColorStop(0.52, '#FF5C98'); jg.addColorStop(1, '#FF9AB8');
      c.save();
      c.shadowColor = 'rgba(255, 52, 124, 0.46)'; c.shadowBlur = 24;
      roundRect(c, -iw / 2, -ih / 2, fillW, ih, ir);
      c.fillStyle = jg; c.fill();
      c.restore();

      // 悬浮果肉小方丁（7 块半透明白桃果肉随果冻轻晃！）
      for (let i = 0; i < 7; i++) {
        const uCube = 0.09 + (i / 7) * 0.80;
        if (uCube > p - 0.04) continue;
        const cx0 = -iw / 2 + uCube * iw + duang * 14 * (i % 2 ? 1 : -1);
        const cy0 = (hash1(i * 9 + 3) - 0.5) * (ih - 44) + Math.sin(t * 7 + i * 1.4) * 4;
        const ang = hash1(i * 5) * 0.9 + duang * 0.35;
        c.save();
        c.translate(cx0, cy0); c.rotate(ang);
        roundRect(c, -11, -11, 22, 22, 6);
        c.fillStyle = 'rgba(255, 240, 246, 0.44)'; c.fill();
        c.strokeStyle = 'rgba(255, 255, 255, 0.65)'; c.lineWidth = 1.5; c.stroke();
        c.restore();
      }

      // 14 颗果冻内气泡晶珠
      for (let i = 0; i < 14; i++) {
        const ub = hash1(i * 13 + 2) * 0.92;
        if (ub > p - 0.02) continue;
        const bx = -iw / 2 + ub * iw, by = (hash1(i * 7 + 1) - 0.5) * (ih - 28);
        c.beginPath(); c.arc(bx, by, 2.2 + hash1(i) * 3.5, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.56)'; c.fill();
      }

      // 湿润软糖顶弧主高光带＋前鼻高光糖点
      roundRect(c, -iw / 2 + 16, -ih / 2 + 10, Math.max(24, fillW - 32), 28, 14);
      const specG = c.createLinearGradient(0, -ih / 2 + 10, 0, -ih / 2 + 38);
      specG.addColorStop(0, 'rgba(255, 255, 255, 0.88)'); specG.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
      c.fillStyle = specG; c.fill();
      if (fillW > 80) {
        c.beginPath(); c.ellipse(-iw / 2 + fillW - 38, -ih / 2 + 24, 20, 8.5, -0.15, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.94)'; c.fill();
      }
      roundRect(c, -iw / 2 + 22, ih / 2 - 18, Math.max(18, fillW - 44), 10, 5);
      c.fillStyle = 'rgba(255, 218, 232, 0.60)'; c.fill();
      c.restore();
    }

    // 100% 撞壁瞬间从右端俏皮蹦出 5 颗粉红晶莹糖浆液滴！
    if (dtDone > 0 && dtDone < 0.52) {
      const du = dtDone / 0.52;
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI * 0.45 + (i / 4) * Math.PI * 0.9;
        const dist = lerp(10, 96, easeOutQuart(du)) * (0.8 + hash1(i * 3) * 0.4);
        const dx = bw / 2 - 8 + Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist + 70 * du * du;
        const dr = (1 - du) * 9 + 2;
        c.beginPath(); c.arc(dx, dy, dr, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 76, 142, ${(1 - du) * 0.92})`; c.fill();
        c.beginPath(); c.arc(dx - dr * 0.3, dy - dr * 0.3, dr * 0.35, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 255, 255, ${(1 - du) * 0.9})`; c.fill();
      }
    }

    if (!opts.mini) {
      c.font = `800 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#E81E68' : '#C7386E';
      c.fillText(`${Math.round(p * 100)}%`, 0, -152);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = false ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('09 · 果冻糖霜', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-jelly", "kind": "jelly", "order": "09", "name": "果冻糖霜进度条", "shortTitle": "09 · 果冻糖霜", "enName": "Berry Peach Jelly", "dark": false, "barWidth": 840, "duration": 2.25, "fillS": 0.1, "fillE": 1.38};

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
      drawBar09_Jelly(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
