// 夏夏的AI灵感 · 第 25 期《一颗开关的 10 种性格》· 05 金属拨杆开关（CNC Brushed Metal）
// 纯 HTML5 Canvas 2D 原片同源渲染器，零外部框架与图片依赖，MIT 开源。
(() => {
  'use strict';

  const W = 1440;
  const H = 1080;
  const CX = 720;
  const CY = 515;

  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_EN = '"SF Pro Display", "Avenir Next", "Helvetica Neue", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", monospace';

  // 严格确定性数学与缓动工具（零 Math.random）
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const u = clamp((x - a) / Math.max(1e-9, b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const easeOutCubic = (x) => { const u = clamp(x); return 1 - (1 - u) ** 3; };
  const easeInOutCubic = (x) => {
    const u = clamp(x);
    return u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2;
  };
  const easeOutQuart = (x) => { const u = clamp(x); return 1 - (1 - u) ** 4; };

  function springEval(dt, stiffness = 280, damping = 22, mass = 1.0) {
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

  // 严格连续线性叠加弹簧（支持任意节拍反复开合零位置跳变、零速度跳变）
  function evalSpringPos(s, stiffness = 340, damping = 24, tOverride = null) {
    const tt = tOverride !== null ? tOverride : s.t;
    if (s.events && s.events.length > 0) {
      let pos = 0;
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (tt >= ev.snap) {
          pos += (ev.to === 1 ? 1 : -1) * springEval(tt - ev.snap, stiffness, damping);
        }
      }
      return pos;
    }
    const dt = tOverride !== null ? Math.max(0, s.snapDt + (tOverride - s.t)) : s.snapDt;
    return dt > 0 ? springEval(dt, stiffness, damping) : 0;
  }

  function evalSmoothState(s, riseDur = 0.16, fallDur = 0.14) {
    if (s.events && s.events.length > 0) {
      let v = 0;
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (s.t >= ev.snap) {
          const d = ev.to === 1 ? riseDur : fallDur;
          const u = smoothstep(0, d, s.t - ev.snap);
          v = ev.to === 1 ? v + (1 - v) * u : v * (1 - u);
        }
      }
      return clamp(v, 0, 1);
    }
    return smoothstep(0, riseDur, s.snapDt);
  }

  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function mixColor(c1, c2, t) {
    const u = clamp(t);
    const r = Math.round(lerp(c1[0], c2[0], u));
    const g = Math.round(lerp(c1[1], c2[1], u));
    const b = Math.round(lerp(c1[2], c2[2], u));
    return `rgb(${r},${g},${b})`;
  }

  function rgba(c, a) {
    return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1)})`;
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function drawTouchRipple(c, x, y, pressProgress, snapDt, color = 'rgba(255,255,255,0.65)') {
    if (pressProgress > 0 && snapDt <= 0) {
      const r = lerp(50, 24, easeOutCubic(pressProgress));
      const alpha = smoothstep(0, 0.25, pressProgress) * 0.50;
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = color;
      c.globalAlpha = alpha;
      c.lineWidth = 3.2;
      c.stroke();
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = alpha * 0.22;
      c.fillStyle = g;
      c.fill();
      c.restore();
    } else if (snapDt > 0 && snapDt < 0.30) {
      const u = snapDt / 0.30;
      const r = lerp(24, 92, easeOutQuart(u));
      const alpha = (1 - u) * (1 - u) * 0.40;
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = color;
      c.globalAlpha = alpha;
      c.lineWidth = lerp(3.8, 1, u);
      c.stroke();
      c.restore();
    }
  }

  // 棚拍微颗粒质感纹理
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 256;
  grainCanvas.height = 256;
  {
    const gctx = grainCanvas.getContext('2d');
    const img = gctx.createImageData(256, 256);
    const d = img.data;
    for (let i = 0; i < 256 * 256; i++) {
      const v = Math.floor(hash1(i * 1.37 + 19.4) * 255);
      d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = v; d[i * 4 + 3] = 10;
    }
    gctx.putImageData(img, 0, 0);
  }
  let grainPattern = null;


  // 程序化烘焙拉丝阳极氧化铝面板纹理（零外部图片依赖）
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 720;
  metalCanvas.height = 440;
  {
    const mctx = metalCanvas.getContext('2d');
    const grad = mctx.createLinearGradient(0, 0, 0, 440);
    grad.addColorStop(0, '#E4E2DC');
    grad.addColorStop(0.45, '#D2D0C8');
    grad.addColorStop(1, '#BCBAB2');
    mctx.fillStyle = grad;
    mctx.fillRect(0, 0, 720, 440);
    for (let y = 0; y < 440; y++) {
      const a = (hash1(y * 3.17 + 7.1) - 0.5) * 0.085;
      mctx.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`;
      mctx.fillRect(0, y, 720, 1);
      if (y % 3 === 0) {
        const sx = hash1(y * 11.3) * 280;
        const sw = 180 + hash1(y * 5.9) * 420;
        mctx.fillStyle = `rgba(255,255,255,${0.03 + hash1(y * 2.1) * 0.04})`;
        mctx.fillRect(sx, y, sw, 1);
      }
    }
  }

  // ================= 原片同源核心绘制逻辑（金属拨杆开关） =================
  function drawBg_metal(c, s) {
    const ledOn = evalSmoothState(s, 0.10, 0.08);
    const g = c.createRadialGradient(CX, CY - 80, 120, CX, CY, 940);
    g.addColorStop(0, '#282A30');
    g.addColorStop(0.6, '#17191E');
    g.addColorStop(1, '#0E0F12');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (ledOn > 0.01) {
      const rg = c.createRadialGradient(CX + 185, CY, 10, CX + 185, CY, 560);
      rg.addColorStop(0, `rgba(255, 72, 24, ${0.24 * ledOn})`);
      rg.addColorStop(0.5, `rgba(255, 58, 16, ${0.08 * ledOn})`);
      rg.addColorStop(1, 'rgba(255, 58, 16, 0)');
      c.fillStyle = rg;
      c.fillRect(0, 0, W, H);
    }
  }

  function drawPhillipsScrew(c, x, y, r, angle) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r + 3, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.42)'; c.fill();
    const sg = c.createLinearGradient(-r, -r, r, r);
    sg.addColorStop(0, '#EAE8E2'); sg.addColorStop(0.5, '#B2B0A9'); sg.addColorStop(1, '#787670');
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = sg; c.fill();
    c.rotate(angle); c.strokeStyle = '#4B4A45'; c.lineWidth = r * 0.34; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-r * 0.56, 0); c.lineTo(r * 0.56, 0); c.moveTo(0, -r * 0.56); c.lineTo(0, r * 0.56); c.stroke();
    c.restore();
  }

  function drawSw_metal(c, s) {
    const pw = 680, ph = 390, pr = 30;
    const leverPos = evalSpringPos(s, 540, 22);
    const pDir = s.pressDir || 1;
    const detentPull = s.pressP > 0 ? easeOutCubic(s.pressP) * 16 * pDir : 0;
    const detentTremor = s.pressP > 0.55 ? Math.sin(s.t * 145) * smoothstep(0.55, 1.0, s.pressP) * 1.65 : 0;
    const hitDt = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    const ring = hasHit ? Math.exp(-hitDt * 20) * Math.sin(hitDt * 92) * 3.8 * (s.lastTo === 0 ? -1 : 1) : 0;
    const angleDeg = clamp(lerp(-34, 34, leverPos) + detentPull + detentTremor + ring, -42, 42);
    const ledOn = evalSmoothState(s, 0.09, 0.07);
    const filamentSurge = (hasHit && s.lastTo !== 0) ? 1.0 + 0.34 * Math.exp(-hitDt * 11.5) : 1.0;
    const ledPulse = ledOn * (0.94 + 0.06 * Math.sin(s.t * 5.2)) * filamentSurge;

    c.save();
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.62)'; c.shadowBlur = 55; c.shadowOffsetY = 26;
    roundRect(c, -pw / 2, -ph / 2, pw, ph, pr); c.fillStyle = '#C9C7BF'; c.fill();
    c.restore();

    c.save();
    roundRect(c, -pw / 2, -ph / 2, pw, ph, pr); c.clip();
    c.drawImage(metalCanvas, -pw / 2, -ph / 2, pw, ph);
    const bev = c.createLinearGradient(0, -ph / 2, 0, ph / 2);
    bev.addColorStop(0, 'rgba(255,255,255,0.62)'); bev.addColorStop(0.04, 'rgba(255,255,255,0)');
    bev.addColorStop(0.95, 'rgba(0,0,0,0)'); bev.addColorStop(1, 'rgba(0,0,0,0.34)');
    c.fillStyle = bev; c.fillRect(-pw / 2, -ph / 2, pw, ph);
    if (ledPulse > 0.01) {
      const lg = c.createRadialGradient(178, 0, 8, 178, 0, 260);
      lg.addColorStop(0, `rgba(255, 82, 26, ${0.42 * ledPulse})`);
      lg.addColorStop(0.45, `rgba(255, 62, 16, ${0.14 * ledPulse})`);
      lg.addColorStop(1, 'rgba(255, 62, 16, 0)');
      c.fillStyle = lg; c.fillRect(-pw / 2, -ph / 2, pw, ph);
    }
    c.restore();

    roundRect(c, -pw / 2 + 1.5, -ph / 2 + 1.5, pw - 3, ph - 3, pr - 1);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5; c.stroke();

    drawPhillipsScrew(c, -pw / 2 + 40, -ph / 2 + 40, 13, 0.35);
    drawPhillipsScrew(c,  pw / 2 - 40, -ph / 2 + 40, 13, -0.28);
    drawPhillipsScrew(c, -pw / 2 + 40,  ph / 2 - 40, 13, 0.72);
    drawPhillipsScrew(c,  pw / 2 - 40,  ph / 2 - 40, 13, 0.14);

    c.save();
    c.font = `700 32px ${FONT_MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#53524C'; c.fillText('0', -235, 0);
    c.fillStyle = ledPulse > 0.4 ? '#D9340B' : '#53524C'; c.fillText('1', 25, 0);
    c.restore();

    c.save(); c.translate(-105, 0);
    c.beginPath(); c.arc(0, 0, 96, 0, Math.PI * 2);
    const wellGrad = c.createLinearGradient(0, -96, 0, 96);
    wellGrad.addColorStop(0, '#101114'); wellGrad.addColorStop(1, '#2D3038');
    c.fillStyle = wellGrad; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3; c.stroke();

    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      i === 0 ? c.moveTo(Math.cos(a) * 66, Math.sin(a) * 66) : c.lineTo(Math.cos(a) * 66, Math.sin(a) * 66);
    }
    c.closePath();
    const nutGrad = c.createLinearGradient(-66, -66, 66, 66);
    nutGrad.addColorStop(0, '#F0EFEA'); nutGrad.addColorStop(0.5, '#A9A8A1'); nutGrad.addColorStop(1, '#585752');
    c.fillStyle = nutGrad; c.fill(); c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2; c.stroke();

    c.beginPath(); c.arc(0, 0, 42, 0, Math.PI * 2); c.fillStyle = '#181A1F'; c.fill();
    c.strokeStyle = '#8C8B84'; c.lineWidth = 4; c.stroke();

    const rad = (angleDeg * Math.PI) / 180;
    const tipX = Math.sin(rad) * 145, tipY = -Math.cos(rad) * 32 + 12;
    c.save();
    c.beginPath(); c.moveTo(0, 14); c.lineTo(tipX * 1.18 + 12, tipY + 52);
    c.lineWidth = 52; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,0.34)'; c.filter = 'blur(14px)'; c.stroke();
    c.restore();

    const shaftLen = 142;
    const endX = Math.sin(rad) * shaftLen, endY = -Math.cos(rad) * 28;
    const perpX = -endY / (Math.hypot(endX, endY) + 1e-6);
    const perpY = endX / (Math.hypot(endX, endY) + 1e-6);
    const baseR = 20, tipR = 32;
    const shGrad = c.createLinearGradient(
      endX * 0.5 + perpX * tipR, endY * 0.5 + perpY * tipR,
      endX * 0.5 - perpX * tipR, endY * 0.5 - perpY * tipR
    );
    shGrad.addColorStop(0, '#505258'); shGrad.addColorStop(0.22, '#D8D9DE');
    shGrad.addColorStop(0.42, '#FFFFFF'); shGrad.addColorStop(0.65, '#8A8D96');
    shGrad.addColorStop(0.86, '#3B3D44'); shGrad.addColorStop(1, '#70737C');
    c.beginPath();
    c.moveTo(perpX * baseR, perpY * baseR); c.lineTo(endX + perpX * tipR, endY + perpY * tipR);
    c.lineTo(endX - perpX * tipR, endY - perpY * tipR); c.lineTo(-perpX * baseR, -perpY * baseR);
    c.closePath(); c.fillStyle = shGrad; c.fill();

    c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 2;
    for (let k = 0.45; k <= 0.85; k += 0.1) {
      const px = endX * k, py = endY * k, rr = lerp(baseR, tipR, k);
      c.beginPath(); c.moveTo(px + perpX * rr * 0.88, py + perpY * rr * 0.88);
      c.lineTo(px - perpX * rr * 0.88, py - perpY * rr * 0.88); c.stroke();
    }

    const capGrad = c.createRadialGradient(endX - 10, endY - 12, 4, endX, endY, tipR + 6);
    capGrad.addColorStop(0, '#FFFFFF'); capGrad.addColorStop(0.32, '#E5E6EB');
    capGrad.addColorStop(0.72, '#83858E'); capGrad.addColorStop(1, '#3B3D44');
    c.beginPath(); c.arc(endX, endY, tipR + 3, 0, Math.PI * 2); c.fillStyle = capGrad; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6; c.stroke();

    if (!s.mini) drawTouchRipple(c, endX, endY, s.pressP, s.snapDt, 'rgba(255,95,40,0.85)');
    c.restore();

    c.save(); c.translate(178, 0);
    c.beginPath(); c.arc(0, 0, 56, 0, Math.PI * 2);
    const bz = c.createLinearGradient(-40, -40, 40, 40);
    bz.addColorStop(0, '#72726C'); bz.addColorStop(0.5, '#EAE8E2'); bz.addColorStop(1, '#4F4E49');
    c.fillStyle = bz; c.fill();

    c.beginPath(); c.arc(0, 0, 43, 0, Math.PI * 2);
    if (ledPulse > 0.02) {
      c.shadowColor = `rgba(255, 62, 18, ${0.95 * ledPulse})`; c.shadowBlur = 46 * ledPulse;
      const onG = c.createRadialGradient(-8, -10, 4, 0, 0, 44);
      onG.addColorStop(0, '#FFF8E8'); onG.addColorStop(0.28, '#FF8F45');
      onG.addColorStop(0.72, '#FF3B12'); onG.addColorStop(1, '#8E1605');
      c.fillStyle = onG;
    } else {
      const offG = c.createRadialGradient(-10, -12, 4, 0, 0, 44);
      offG.addColorStop(0, '#6B2A22'); offG.addColorStop(0.6, '#3D130E'); offG.addColorStop(1, '#1E0806');
      c.fillStyle = offG;
    }
    c.fill();
    c.shadowBlur = 0;
    c.beginPath(); c.ellipse(-13, -15, 13, 7, -0.6, 0, Math.PI * 2);
    c.fillStyle = `rgba(255,255,255,${0.32 + 0.42 * ledPulse})`; c.fill();
    c.restore();
    c.restore();
  }

  function drawTrackedText(c, txt, cx, cy, trackingPx) {
    const chars = Array.from(txt);
    if (!chars.length) return 0;
    const widths = chars.map((ch) => c.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + trackingPx * (chars.length - 1);
    let x = cx - totalW / 2;
    c.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      c.fillText(chars[i], x, cy);
      x += widths[i] + trackingPx;
    }
    return totalW;
  }

  function drawCaption(c, s) {
    const kind = 'metal';
    const txt = '金属拨杆';
    const ty = 932;
    const darkMix = kind === 'sky' ? evalSmoothState(s, 0.14, 0.09) : (true ? 1.0 : 0.0);
    const isLit = s.curOn;
    c.save();
    c.textBaseline = 'middle';
    if (kind === 'brutal') {
      c.font = `800 64px ${FONT_CN}`;
      const chars = Array.from(txt);
      const tw = chars.reduce((acc, ch) => acc + c.measureText(ch).width, 0) + 3 * (chars.length - 1);
      const bw = tw + 68, bh = 96;
      roundRect(c, CX - bw / 2 + 8, ty - bh / 2 + 8, bw, bh, 12);
      c.fillStyle = '#0D0D0D'; c.fill();
      roundRect(c, CX - bw / 2, ty - bh / 2, bw, bh, 12);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.lineWidth = 5; c.strokeStyle = '#0D0D0D'; c.stroke();
      c.fillStyle = '#0D0D0D';
      drawTrackedText(c, txt, CX, ty + 2, 3);
    } else if (kind === 'pixel') {
      c.font = `800 66px ${FONT_CN}`;
      c.fillStyle = '#080A12';
      drawTrackedText(c, txt, CX + 5, ty + 5, 5);
      c.fillStyle = isLit > 0.3 ? '#D6FFAA' : '#EFF4FA';
      drawTrackedText(c, txt, CX, ty, 5);
    } else if (kind === 'cyber') {
      c.font = `700 66px ${FONT_CN}`;
      c.shadowColor = isLit > 0.3 ? 'rgba(255, 68, 160, 0.72)' : 'rgba(0, 240, 255, 0.72)';
      c.shadowBlur = 22;
      c.fillStyle = '#F2FCFF';
      const tw = drawTrackedText(c, txt, CX, ty, 5);
      c.shadowBlur = 12;
      c.strokeStyle = isLit > 0.3 ? '#FF4BA0' : '#00F0FF';
      c.lineWidth = 3;
      const bx = tw / 2 + 34, bh = 26, bl = 12;
      c.beginPath();
      c.moveTo(CX - bx + bl, ty - bh); c.lineTo(CX - bx, ty - bh); c.lineTo(CX - bx, ty + bh); c.lineTo(CX - bx + bl, ty + bh);
      c.moveTo(CX + bx - bl, ty - bh); c.lineTo(CX + bx, ty - bh); c.lineTo(CX + bx, ty + bh); c.lineTo(CX + bx - bl, ty + bh);
      c.stroke();
    } else if (kind === 'lamp') {
      c.font = `700 68px ${FONT_CN}`;
      c.fillStyle = isLit > 0.2 ? '#FFF3D4' : '#DCE2EC';
      c.shadowColor = isLit > 0.2 ? 'rgba(255, 206, 108, 0.36)' : 'rgba(0,0,0,0.45)';
      c.shadowBlur = 20;
      drawTrackedText(c, txt, CX, ty, 3);
    } else {
      c.font = `700 68px ${FONT_CN}`;
      c.fillStyle = mixColor([20, 22, 29], [246, 248, 252], darkMix);
      if (darkMix > 0.35) {
        c.shadowColor = `rgba(0,0,0,${0.42 * darkMix})`;
        c.shadowBlur = 18;
      }
      drawTrackedText(c, txt, CX, ty, 3);
    }
    c.restore();
  }

  const CONFIG = {"id": "25-switch-metal", "kind": "metal", "order": "05", "name": "金属拨杆开关", "shortTitle": "金属拨杆", "enName": "CNC Brushed Metal", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.33, "snap": 0.469, "to": 1}, {"press": 0.8, "snap": 0.938, "to": 0}, {"press": 1.27, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_metal(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_metal(c, s);
      c.restore();
      drawCaption(c, s);
      if (CONFIG.kind !== 'pixel') {
        if (!grainPattern) grainPattern = c.createPattern(grainCanvas, 'repeat');
        if (grainPattern) {
          c.save();
          c.fillStyle = grainPattern;
          c.fillRect(0, 0, W, H);
          c.restore();
        }
      }
    },
  };
})();
