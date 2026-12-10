// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 01 液态玻璃管进度条（Liquid Glass Tube）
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
      const g = c.createRadialGradient(CX, CY - 80, 80, CX, CY, 980);
      g.addColorStop(0, '#FAFDFF'); g.addColorStop(0.58, '#EBF3FA'); g.addColorStop(1, '#D8E6F4');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // 实验室台面轻地平线＋流动青蓝焦散水纹倒影
      c.fillStyle = 'rgba(204, 222, 240, 0.25)';
      c.fillRect(0, CY + 126, W, H - (CY + 126));
      const caustX = CX - 320 + p * 320;
      const caust = c.createRadialGradient(caustX, CY + 148, 12, caustX, CY + 150, 480);
      caust.addColorStop(0, `rgba(0, 214, 202, ${0.22 * p + 0.04})`);
      caust.addColorStop(0.55, `rgba(0, 140, 245, ${0.09 * p})`);
      caust.addColorStop(1, 'rgba(0, 210, 198, 0)');
      c.fillStyle = caust; c.fillRect(0, 0, W, H);
      // 3 道微弱流动水纹焦散光丝
      if (p > 0.06) {
        c.save();
        c.globalAlpha = 0.22 * p;
        c.strokeStyle = '#38F2E2'; c.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          const rx = 120 + k * 65 + Math.sin(t * 7 + k) * 14;
          c.ellipse(caustX - 40 + k * 24, CY + 148 + k * 8, rx * p, 9 + k * 3, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
    
  }

  // ================= 原片同源核心进度条绘制（液态玻璃管进度条） =================
  function drawBar01_Liquid(c, p, t, dtDone, opts = {}) {
    const bw = 840, bh = 128, r = bh / 2;
    const beat = getBeatInfo(t);
    const pop = dtDone > 0 ? 1 + 0.048 * Math.sin(Math.min(1, dtDone / 0.35) * Math.PI) * Math.exp(-dtDone * 5) : 1;
    c.save();
    c.scale(pop, 2 - pop);

    // 右端顶部弹簧泄压针（100% 满压瞬间弹起＋蹦出 4 颗晶莹水珠！）
    const pinLift = dtDone > 0 ? 22 * springEval(dtDone, 480, 16) : 0;
    const valveX = bw / 2 - 42;
    c.save();
    // 金属阀座
    roundRect(c, valveX - 18, -bh / 2 - 14, 36, 18, 5);
    const vsG = c.createLinearGradient(valveX - 18, 0, valveX + 18, 0);
    vsG.addColorStop(0, '#96A6B8'); vsG.addColorStop(0.5, '#F4F8FC'); vsG.addColorStop(1, '#7D8FA2');
    c.fillStyle = vsG; c.fill();
    // 弹起泄压柱与青绿顶帽
    roundRect(c, valveX - 6, -bh / 2 - 22 - pinLift, 12, 16 + pinLift, 4);
    c.fillStyle = '#D2DEE9'; c.fill();
    roundRect(c, valveX - 13, -bh / 2 - 30 - pinLift, 26, 11, 5.5);
    c.fillStyle = dtDone > 0 ? '#0EE6BC' : '#7E92A8'; c.fill();
    // 满压蹦出的 4 颗晶莹水滴
    if (dtDone > 0 && dtDone < 0.55) {
      const du = dtDone / 0.55;
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI * 0.78 + (i / 3) * Math.PI * 0.56;
        const spd = 85 + hash1(i * 7) * 55;
        const dx = valveX + Math.cos(ang) * spd * du;
        const dy = -bh / 2 - 28 + Math.sin(ang) * spd * du + 180 * du * du;
        c.beginPath(); c.arc(dx, dy, (1 - du) * 6.5 + 1.5, 0, Math.PI * 2);
        c.fillStyle = `rgba(18, 224, 210, ${(1 - du) * 0.9})`; c.fill();
      }
    }
    c.restore();

    // 柔和物理投影
    c.save();
    c.shadowColor = 'rgba(18, 56, 92, 0.18)'; c.shadowBlur = 44; c.shadowOffsetY = 24;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.fillStyle = 'rgba(225, 238, 250, 0.92)'; c.fill();
    c.restore();

    // 玻璃内腔体底色
    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    const bgG = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
    bgG.addColorStop(0, '#CFE1F2'); bgG.addColorStop(0.48, '#EEF6FD'); bgG.addColorStop(1, '#C7DBEE');
    c.fillStyle = bgG; c.fill();

    // 管内流动液柱＋左端高压水柱射流＋浪峰白沫＋24 颗上升气泡
    c.save();
    const pad = 11;
    const iw = bw - pad * 2, ih = bh - pad * 2, ir = ih / 2;
    roundRect(c, -iw / 2, -ih / 2, iw, ih, ir);
    c.clip();

    const fillW = Math.max(0, p * iw);
    const frontX = -iw / 2 + fillW;
    const sloshAmp = (1 - Math.pow(p, 6)) * (13 + 8 * beat.kick) + (dtDone > 0 ? 8 * Math.exp(-dtDone * 6) : 0);

    if (fillW > 2) {
      // 后层海蓝浪波
      c.beginPath();
      c.moveTo(-iw / 2 - 4, ih / 2 + 4); c.lineTo(-iw / 2 - 4, -ih / 2 - 4);
      for (let sy = -ih / 2; sy <= ih / 2; sy += 5) {
        c.lineTo(frontX + 9 + Math.sin(sy * 0.085 - t * 15) * sloshAmp * 0.85, sy);
      }
      c.lineTo(-iw / 2 - 4, ih / 2 + 4); c.closePath();
      c.fillStyle = 'rgba(0, 118, 230, 0.52)'; c.fill();

      // 前层青绿流光液柱
      c.beginPath();
      c.moveTo(-iw / 2 - 4, ih / 2 + 4); c.lineTo(-iw / 2 - 4, -ih / 2 - 4);
      for (let sy = -ih / 2; sy <= ih / 2; sy += 5) {
        c.lineTo(frontX + Math.sin(sy * 0.095 + t * 18 + 1.1) * sloshAmp, sy);
      }
      c.lineTo(-iw / 2 - 4, ih / 2 + 4); c.closePath();
      const lg = c.createLinearGradient(-iw / 2, 0, iw / 2, 0);
      lg.addColorStop(0, '#006CFF'); lg.addColorStop(0.52, '#00C4EC'); lg.addColorStop(1, '#12F4BE');
      c.fillStyle = lg; c.fill();

      // 液面浪峰晶亮泡沫高光缘
      if (p < 0.992) {
        c.beginPath();
        for (let sy = -ih / 2; sy <= ih / 2; sy += 5) {
          const wx = frontX + Math.sin(sy * 0.095 + t * 18 + 1.1) * sloshAmp;
          if (sy === -ih / 2) c.moveTo(wx, sy); else c.lineTo(wx, sy);
        }
        c.strokeStyle = 'rgba(235, 255, 255, 0.82)'; c.lineWidth = 4; c.stroke();
      }

      // 左端进水高压微射流束（注水期间激起翻涌白丝）
      if (p < 0.98) {
        const jetLen = Math.min(fillW, 130);
        const jg = c.createLinearGradient(-iw / 2, 0, -iw / 2 + jetLen, 0);
        jg.addColorStop(0, 'rgba(220, 255, 255, 0.72)');
        jg.addColorStop(1, 'rgba(220, 255, 255, 0)');
        c.fillStyle = jg;
        c.fillRect(-iw / 2, -9, jetLen, 18);
      }

      // 24 颗确定性上升折射气泡
      for (let i = 0; i < 24; i++) {
        const bxNorm = hash1(i * 7 + 1) * 0.94;
        if (bxNorm > p - 0.015) continue;
        const bx = -iw / 2 + bxNorm * iw + Math.sin(t * 5.5 + i) * 5;
        const byCycle = (hash1(i * 11 + 3) + t * (0.48 + hash1(i) * 0.38)) % 1;
        const by = ih / 2 - byCycle * ih;
        const br = 2.4 + hash1(i * 5) * 5.0;
        c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.42)'; c.fill();
        c.beginPath(); c.arc(bx - br * 0.3, by - br * 0.3, br * 0.36, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.90)'; c.fill();
      }
    }

    // 管壁丝印实验室精密白刻度线（0 / 25 / 50 / 75 / 100＋细刻度！）
    c.save();
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const kx = lerp(-iw / 2 + 44, iw / 2 - 44, u);
      const isMajor = (k % 5 === 0);
      const tickH = isMajor ? 20 : 10;
      c.strokeStyle = u <= p ? 'rgba(255, 255, 255, 0.72)' : 'rgba(42, 74, 110, 0.28)';
      c.lineWidth = isMajor ? 2.2 : 1.3;
      c.beginPath(); c.moveTo(kx, ih / 2 - tickH - 4); c.lineTo(kx, ih / 2 - 4); c.stroke();
    }
    c.restore();

    // 管顶长弧玻璃镜面反光带＋管底次级折射高光
    const topSpec = c.createLinearGradient(0, -ih / 2, 0, -ih / 2 + 30);
    topSpec.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
    topSpec.addColorStop(0.55, 'rgba(255, 255, 255, 0.25)');
    topSpec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    roundRect(c, -iw / 2 + 12, -ih / 2 + 4, iw - 24, 26, 13);
    c.fillStyle = topSpec; c.fill();

    if (dtDone > 0 && dtDone < 0.42) {
      const sw = dtDone / 0.42;
      const sx = lerp(-bw * 0.7, bw * 0.7, easeOutCubic(sw));
      const sg = c.createLinearGradient(sx - 95, 0, sx + 95, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, `rgba(255,255,255,${0.86 * (1 - sw)})`);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(sx - 95, -ih / 2, 190, ih);
    }
    c.restore();

    // 硼硅酸玻璃厚壁描边
    roundRect(c, -bw / 2, -bh / 2, bw, bh, r);
    c.strokeStyle = 'rgba(255, 255, 255, 0.94)'; c.lineWidth = 3.4; c.stroke();
    roundRect(c, -bw / 2 + 2.5, -bh / 2 + 2.5, bw - 5, bh - 5, r - 2.5);
    c.strokeStyle = 'rgba(82, 136, 186, 0.34)'; c.lineWidth = 1.6; c.stroke();

    // 左右滚花 CNC 铝端盖＋黑色橡胶 O 型密封圈＋左端进水黄铜接口
    for (const side of [-1, 1]) {
      const sealX = side < 0 ? -bw / 2 + 18 : bw / 2 - 26;
      roundRect(c, sealX, -bh / 2 + 10, 8, bh - 20, 4);
      c.fillStyle = '#2A3442'; c.fill();

      const capX = side < 0 ? -bw / 2 - 16 : bw / 2 - 20;
      roundRect(c, capX, -bh / 2 + 6, 36, bh - 12, 10);
      const cg = c.createLinearGradient(0, -bh / 2 + 6, 0, bh / 2 - 6);
      cg.addColorStop(0, '#CFD9E6'); cg.addColorStop(0.28, '#FFFFFF');
      cg.addColorStop(0.68, '#95A6B6'); cg.addColorStop(1, '#C4D2E0');
      c.fillStyle = cg; c.fill();
      c.strokeStyle = 'rgba(58, 80, 104, 0.42)'; c.lineWidth = 1.5; c.stroke();
      // 滚花防滑竖纹
      c.strokeStyle = 'rgba(70, 92, 118, 0.25)'; c.lineWidth = 1.4;
      for (let ky = -bh / 2 + 18; ky <= bh / 2 - 18; ky += 10) {
        c.beginPath(); c.moveTo(capX + 8, ky); c.lineTo(capX + 28, ky); c.stroke();
      }
    }
    // 左侧黄铜进水管嘴
    roundRect(c, -bw / 2 - 34, -18, 20, 36, 5);
    const brG = c.createLinearGradient(0, -18, 0, 18);
    brG.addColorStop(0, '#F5CE7A'); brG.addColorStop(0.5, '#C48A2C'); brG.addColorStop(1, '#855614');
    c.fillStyle = brG; c.fill();

    if (!opts.mini) {
      c.font = `700 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#009E8E' : '#122940';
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
    c.fillText('01 · 液态玻璃管', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-liquid", "kind": "liquid", "order": "01", "name": "液态玻璃管进度条", "shortTitle": "01 · 液态玻璃管", "enName": "Liquid Glass Tube", "dark": false, "barWidth": 840, "duration": 2.3, "fillS": 0.1, "fillE": 1.5};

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
      drawBar01_Liquid(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
