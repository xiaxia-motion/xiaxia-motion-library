// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 08 熔岩能量舱进度条（Magma Reactor Core）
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
      c.fillStyle = '#140807'; c.fillRect(0, 0, W, H);
      const mg = c.createRadialGradient(CX, CY, 60, CX, CY, 780);
      mg.addColorStop(0, `rgba(255, 86, 20, ${0.24 + 0.16 * p + 0.06 * beat.kick})`);
      mg.addColorStop(0.55, 'rgba(140, 22, 8, 0.12)');
      mg.addColorStop(1, 'rgba(20, 8, 7, 0)');
      c.fillStyle = mg; c.fillRect(0, 0, W, H);
    
  }

  // ================= 原片同源核心进度条绘制（熔岩能量舱进度条） =================
  function drawBar08_Magma(c, p, t, dtDone, opts = {}) {
    const bw = 804, bh = 126, r = 26;
    const beat = getBeatInfo(t);
    const pulse = 1 + 0.024 * beat.kick;

    c.save();
    c.scale(pulse, 1 + 0.012 * beat.kick);

    // 右端上下双泄压烟囱＋100% 瞬间冲开的铰链翻盖阀与高压白雾蒸汽！
    const ventX = bw / 2 - 58;
    const lidOpen = dtDone > 0 ? clamp(springEval(dtDone, 440, 18), 0, 1.15) : 0;
    if (dtDone > 0 && dtDone < 0.58) {
      const su = dtDone / 0.58;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 11; i++) {
          const d = clamp((su - i * 0.026) * 1.38, 0, 1);
          if (d <= 0) continue;
          const sx = ventX + (hash1(i * 5) - 0.5) * 34 * d;
          const sy = side * (bh / 2 + 22 + easeOutQuart(d) * 125);
          const sr = lerp(11, 44, d);
          c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2);
          c.fillStyle = `rgba(248, 242, 238, ${(1 - d) * 0.40})`; c.fill();
        }
      }
    }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(ventX, side * (bh / 2));
      roundRect(c, -22, side < 0 ? -24 : 0, 44, 24, 5);
      const vg = c.createLinearGradient(-22, 0, 22, 0);
      vg.addColorStop(0, '#2B2424'); vg.addColorStop(0.5, '#544644'); vg.addColorStop(1, '#221C1C');
      c.fillStyle = vg; c.fill();
      c.strokeStyle = 'rgba(255, 166, 112, 0.32)'; c.lineWidth = 1.5; c.stroke();
      // 铰链金属翻盖阀（100% 冲开 62°！）
      c.save();
      c.translate(22, side * 24);
      c.rotate(side * (-lidOpen * 1.12));
      roundRect(c, -46, side < 0 ? -7 : 0, 48, 7, 3);
      c.fillStyle = '#D98E42'; c.fill();
      c.restore();
      c.restore();
    }

    // 重装黑曜石能量舱体
    c.save();
    c.shadowColor = `rgba(255, 68, 12, ${0.38 + 0.36 * p})`; c.shadowBlur = 48;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.fillStyle = '#1A1314'; c.fill();
    c.restore();

    // 舱内有机三层岩浆热浪＋熔核光珠＋防爆斜肋
    c.save();
    const pad = 12;
    const iw = bw - pad * 2, ih = bh - pad * 2;
    roundRect(c, -iw / 2, -ih / 2, iw, ih, 18);
    c.clip();
    c.fillStyle = '#120A0A'; c.fillRect(-iw / 2, -ih / 2, iw, ih);

    const fillW = p * iw;
    if (fillW > 2) {
      const mg = c.createLinearGradient(-iw / 2, 0, -iw / 2 + fillW, 0);
      mg.addColorStop(0, '#9E1400'); mg.addColorStop(0.5, '#FF4D00');
      mg.addColorStop(0.86, '#FFB300'); mg.addColorStop(1, '#FFF5B8');
      c.fillStyle = mg; c.fillRect(-iw / 2, -ih / 2, fillW, ih);

      c.save();
      c.beginPath(); c.rect(-iw / 2, -ih / 2, fillW, ih); c.clip();
      for (let w = 0; w < 3; w++) {
        c.beginPath();
        c.moveTo(-iw / 2, ih / 2);
        for (let sx = -iw / 2; sx <= -iw / 2 + fillW + 12; sx += 16) {
          const wy = (w - 1) * 18 + Math.sin(sx * 0.023 - t * (5.5 + w * 1.4) + w * 2.1) * 14;
          c.lineTo(sx, wy);
        }
        c.lineTo(-iw / 2 + fillW + 12, ih / 2); c.closePath();
        c.fillStyle = w === 0 ? 'rgba(120, 14, 4, 0.28)' : (w === 1 ? 'rgba(255, 218, 86, 0.28)' : 'rgba(255, 130, 22, 0.22)');
        c.fill();
      }
      for (let i = 0; i < 16; i++) {
        const uOrb = (hash1(i * 11 + 2) + t * 0.28) % 1;
        if (uOrb > p - 0.03) continue;
        const ox = -iw / 2 + uOrb * iw;
        const oy = (hash1(i * 7 + 5) - 0.5) * (ih - 28) + Math.sin(t * 7 + i) * 5;
        const or = 5 + hash1(i * 3) * 11;
        const og = c.createRadialGradient(ox, oy, 1, ox, oy, or);
        og.addColorStop(0, 'rgba(255, 252, 214, 0.88)');
        og.addColorStop(0.55, 'rgba(255, 148, 24, 0.44)');
        og.addColorStop(1, 'rgba(255, 80, 0, 0)');
        c.fillStyle = og; c.beginPath(); c.arc(ox, oy, or, 0, Math.PI * 2); c.fill();
      }
      const coreG = c.createLinearGradient(0, -ih / 2, 0, ih / 2);
      coreG.addColorStop(0, 'rgba(255,255,200,0)');
      coreG.addColorStop(0.5, `rgba(255,244,180,${0.46 + 0.22 * beat.kick})`);
      coreG.addColorStop(1, 'rgba(255,255,200,0)');
      c.fillStyle = coreG; c.fillRect(-iw / 2, -ih / 2, fillW, ih);
      roundRect(c, -iw / 2 + 12, -ih / 2 + 6, iw - 24, 14, 7);
      c.fillStyle = 'rgba(255, 244, 220, 0.26)'; c.fill();
      c.restore();
    }

    // 5 道重装暗铁防护笼肋
    c.fillStyle = 'rgba(22, 18, 20, 0.90)';
    for (let i = 1; i <= 5; i++) {
      const rx = lerp(-iw / 2, iw / 2, i / 6);
      c.beginPath();
      c.moveTo(rx - 14, -ih / 2 - 4); c.lineTo(rx + 6, -ih / 2 - 4);
      c.lineTo(rx - 12,  ih / 2 + 4); c.lineTo(rx - 32, ih / 2 + 4);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255, 166, 114, 0.26)'; c.lineWidth = 1.4; c.stroke();
    }
    c.restore();

    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.strokeStyle = 'rgba(255, 148, 86, 0.48)'; c.lineWidth = 3.2; c.stroke();

    // 左侧挂载模拟圆形压力指针表（指针随充能从 0° 狂扫进红区并在 100% 剧颤！）
    const gx = -bw / 2 - 22;
    const gr = 50;
    c.save();
    c.translate(gx, 0);
    c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    c.beginPath(); c.arc(0, 0, gr, 0, Math.PI * 2);
    const bezG = c.createLinearGradient(-gr, -gr, gr, gr);
    bezG.addColorStop(0, '#6B5C54'); bezG.addColorStop(0.5, '#2E2624'); bezG.addColorStop(1, '#1A1414');
    c.fillStyle = bezG; c.fill();
    clearShadow(c);
    c.beginPath(); c.arc(0, 0, gr - 8, 0, Math.PI * 2);
    c.fillStyle = '#181414'; c.fill();
    // 危险红区弧线＋刻度
    c.beginPath(); c.arc(0, 0, gr - 14, -Math.PI * 0.25, Math.PI * 0.25);
    c.strokeStyle = '#FF3818'; c.lineWidth = 5; c.stroke();
    for (let k = 0; k <= 8; k++) {
      const a = lerp(Math.PI * 0.75, Math.PI * 2.25, k / 8);
      c.strokeStyle = k >= 6 ? '#FF5E2E' : 'rgba(255, 224, 194, 0.65)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(Math.cos(a) * (gr - 20), Math.sin(a) * (gr - 20));
      c.lineTo(Math.cos(a) * (gr - 11), Math.sin(a) * (gr - 11)); c.stroke();
    }
    // 压感指针
    const jit = dtDone > 0 ? Math.sin(t * 95) * 0.08 : 0;
    const nAng = lerp(Math.PI * 0.75, Math.PI * 2.22, p) + jit;
    c.strokeStyle = '#FF6422'; c.lineWidth = 3.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(nAng) * (gr - 16), Math.sin(nAng) * (gr - 16)); c.stroke();
    c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fillStyle = '#F2C17A'; c.fill();
    c.restore();

    if (!opts.mini) {
      c.font = `800 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#FFF2A6' : '#FF8C42';
      c.fillText(`${Math.round(p * 100)}%`, 0, -154);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = true ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('08 · 熔岩能量舱', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-magma", "kind": "magma", "order": "08", "name": "熔岩能量舱进度条", "shortTitle": "08 · 熔岩能量舱", "enName": "Magma Reactor Core", "dark": true, "barWidth": 804, "duration": 2.25, "fillS": 0.1, "fillE": 1.38};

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
      drawBar08_Magma(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
