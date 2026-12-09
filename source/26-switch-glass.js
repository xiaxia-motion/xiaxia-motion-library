// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 04 液态玻璃开关（Liquid Glass）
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


  // 液态玻璃逐像素真实光学折射工作缓冲
  const glassBgW = 760, glassBgH = 440;
  const glassBgCanvas = document.createElement('canvas');
  glassBgCanvas.width = glassBgW;
  glassBgCanvas.height = glassBgH;
  const glassBgCtx = glassBgCanvas.getContext('2d', { willReadFrequently: true });

  const glassOutCanvas = document.createElement('canvas');
  glassOutCanvas.width = glassBgW;
  glassOutCanvas.height = glassBgH;
  const glassOutCtx = glassOutCanvas.getContext('2d');

  // ================= 原片同源核心绘制逻辑（液态玻璃开关） =================
  function renderGlassBackdropTo(gctx, gw, gh, t, onAmt, offsetX, offsetY, scale = 1) {
    gctx.save();
    const bg = gctx.createLinearGradient(0, 0, gw, gh);
    bg.addColorStop(0, '#070B19');
    bg.addColorStop(0.5, '#0F1630');
    bg.addColorStop(1, '#090D1E');
    gctx.fillStyle = bg;
    gctx.fillRect(0, 0, gw, gh);

    const blobs = [
      { x: 0.25 + 0.05 * Math.sin(t * 1.1), y: 0.36, r: 0.44, col: [46, 212, 255], a: 0.78 },
      { x: 0.54 + 0.06 * Math.cos(t * 0.9), y: 0.52, r: 0.40, col: [165, 92, 255], a: 0.80 },
      { x: 0.78 - 0.04 * Math.sin(t * 1.2), y: 0.42, r: 0.42, col: [255, 96, 178], a: 0.75 },
      { x: 0.46 + 0.14 * onAmt,             y: 0.64, r: 0.36, col: [72, 255, 206], a: 0.45 + 0.35 * onAmt },
    ];
    for (const b of blobs) {
      const bx = (b.x * W - offsetX) * scale;
      const by = (b.y * H - offsetY) * scale;
      const br = b.r * W * scale;
      const rg = gctx.createRadialGradient(bx, by, 0, bx, by, br);
      rg.addColorStop(0, `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${b.a})`);
      rg.addColorStop(0.55, `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${b.a * 0.3})`);
      rg.addColorStop(1, `rgba(${b.col[0]},${b.col[1]},${b.col[2]},0)`);
      gctx.fillStyle = rg;
      gctx.fillRect(0, 0, gw, gh);
    }

    gctx.save();
    gctx.strokeStyle = 'rgba(255,255,255,0.22)';
    gctx.lineWidth = 2.2 * scale;
    const step = 34 * scale;
    const drift = (t * 18 * scale) % step;
    for (let x = -gh; x < gw + gh; x += step) {
      gctx.beginPath();
      gctx.moveTo(x + drift, 0);
      gctx.lineTo(x + drift - gh * 0.55, gh);
      gctx.stroke();
    }
    gctx.restore();

    gctx.save();
    gctx.font = `900 ${Math.round(210 * scale)}px ${FONT_EN}`;
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    const tx = (CX - offsetX) * scale;
    const ty = (CY - offsetY) * scale;
    gctx.fillStyle = 'rgba(255,255,255,0.26)';
    gctx.fillText('LIQUID', tx, ty + 6 * scale);
    gctx.strokeStyle = 'rgba(255,255,255,0.52)';
    gctx.lineWidth = 2.5 * scale;
    gctx.strokeText('LIQUID', tx, ty + 6 * scale);
    gctx.restore();
    gctx.restore();
  }

  function drawBg_glass(c, s) {
    const onAmt = clamp(evalSpringPos(s, 300, 23), 0, 1);
    renderGlassBackdropTo(c, W, H, s.t, onAmt, 0, 0, 1);
  }

  function sdRoundedBox(px, py, bx, by, r) {
    const qx = Math.abs(px) - bx + r;
    const qy = Math.abs(py) - by + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function sampleBilinear(data, w, h, fx, fy, ch) {
    const x0 = clamp(Math.floor(fx), 0, w - 2);
    const y0 = clamp(Math.floor(fy), 0, h - 2);
    const tx = clamp(fx - x0, 0, 1);
    const ty = clamp(fy - y0, 0, 1);
    const i00 = (y0 * w + x0) * 4 + ch;
    const top = data[i00] + (data[i00 + 4] - data[i00]) * tx;
    const bot = data[i00 + w * 4] + (data[i00 + w * 4 + 4] - data[i00 + w * 4]) * tx;
    return top + (bot - top) * ty;
  }

  function drawSw_glass(c, s) {
    const rawOn = evalSpringPos(s, 320, 22);
    const onAmt = clamp(rawOn, 0, 1);
    const rawOnNext = evalSpringPos(s, 320, 22, s.t + 0.016);
    const vel = Math.abs(rawOnNext - rawOn) * 32;
    const pressStretch = s.pressP > 0 ? easeOutCubic(s.pressP) * 32 : 0;

    const tw = 580, th = 264, tr = 132;
    const dropW = 248 + Math.min(68, vel * 95) + pressStretch;
    const dropH = 216 - Math.min(26, vel * 32) - pressStretch * 0.22;
    const dropCx = lerp(-tw / 2 + 24 + dropW / 2, tw / 2 - 24 - dropW / 2, rawOn);

    if (s.mini) {
      c.save();
      roundRect(c, -tw / 2, -th / 2, tw, th, tr);
      const tg = c.createLinearGradient(-tw / 2, -th / 2, tw / 2, th / 2);
      tg.addColorStop(0, `rgba(120,230,255,${0.20 + 0.25 * onAmt})`);
      tg.addColorStop(0.5, `rgba(255,255,255,${0.14 + 0.14 * onAmt})`);
      tg.addColorStop(1, `rgba(255,115,215,${0.20 + 0.22 * onAmt})`);
      c.fillStyle = tg; c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.62)'; c.lineWidth = 4; c.stroke();
      c.save();
      c.shadowColor = 'rgba(110,240,255,0.45)'; c.shadowBlur = 24;
      roundRect(c, dropCx - dropW / 2, -dropH / 2, dropW, dropH, dropH / 2);
      const dg = c.createRadialGradient(dropCx - 30, -36, 10, dropCx, 0, dropW * 0.65);
      dg.addColorStop(0, 'rgba(255,255,255,0.92)');
      dg.addColorStop(0.45, 'rgba(155,235,255,0.42)');
      dg.addColorStop(0.85, 'rgba(215,155,255,0.34)');
      dg.addColorStop(1, 'rgba(255,255,255,0.75)');
      c.fillStyle = dg; c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.stroke();
      c.restore(); c.restore();
      return;
    }

    const offX = CX - glassBgW / 2, offY = CY - glassBgH / 2;
    renderGlassBackdropTo(glassBgCtx, glassBgW, glassBgH, s.t, onAmt, offX, offY, 1.0);
    const src = glassBgCtx.getImageData(0, 0, glassBgW, glassBgH).data;
    const outImg = glassOutCtx.createImageData(glassBgW, glassBgH);
    const dst = outImg.data;

    const halfW = glassBgW / 2, halfH = glassBgH / 2;
    const tBx = tw / 2, tBy = th / 2, dBx = dropW / 2, dBy = dropH / 2, dR = dropH / 2;
    const minX = Math.max(2, Math.floor(halfW - tBx - 12));
    const maxX = Math.min(glassBgW - 3, Math.ceil(halfW + tBx + 12));
    const minY = Math.max(2, Math.floor(halfH - tBy - 12));
    const maxY = Math.min(glassBgH - 3, Math.ceil(halfH + tBy + 12));

    for (let y = minY; y <= maxY; y++) {
      const ly = y - halfH;
      for (let x = minX; x <= maxX; x++) {
        const lx = x - halfW;
        const dtTrack = sdRoundedBox(lx, ly, tBx, tBy, tr);
        if (dtTrack > 2) continue;
        const dlx = lx - dropCx;
        const dtDrop = sdRoundedBox(dlx, ly, dBx, dBy, dR);
        const idx = (y * glassBgW + x) * 4;

        if (dtDrop < 1.5) {
          const aa = clamp((1.5 - dtDrop) / 2.2, 0, 1);
          const edge = clamp(1 + dtDrop / 52, 0, 1);
          const e2 = edge * edge;
          const eps = 1.5;
          const gx = sdRoundedBox(dlx + eps, ly, dBx, dBy, dR) - sdRoundedBox(dlx - eps, ly, dBx, dBy, dR);
          const gy = sdRoundedBox(dlx, ly + eps, dBx, dBy, dR) - sdRoundedBox(dlx, ly - eps, dBx, dBy, dR);
          const glen = Math.hypot(gx, gy) + 1e-6;
          const nx = gx / glen, ny = gy / glen;
          const bend = 10 + 48 * e2 * edge;
          const magX = -dlx * 0.16 * (1 - e2), magY = -ly * 0.16 * (1 - e2);

          let r = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend * 1.38 + magX, y - ny * bend * 1.38 + magY, 0);
          let g = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend * 1.00 + magX, y - ny * bend * 1.00 + magY, 1);
          let b = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend * 0.62 + magX, y - ny * bend * 0.62 + magY, 2);

          const fresnel = Math.pow(edge, 2.8);
          const topLight = Math.max(0, -nx * 0.45 - ny * 0.89);
          const botBounce = Math.max(0, nx * 0.35 + ny * 0.92);
          const spec = Math.pow(topLight, 3.2) * fresnel * 210 + Math.pow(botBounce, 2.6) * fresnel * 105;
          const tint = 4 + 28 * fresnel;

          dst[idx]     = clamp(r * 1.04 + tint + spec + onAmt * 6, 0, 255);
          dst[idx + 1] = clamp(g * 1.06 + tint + spec + onAmt * 12, 0, 255);
          dst[idx + 2] = clamp(b * 1.10 + tint + spec + onAmt * 18, 0, 255);
          dst[idx + 3] = Math.round(aa * 255);
        } else {
          const aa = clamp((1.5 - dtTrack) / 2.2, 0, 1);
          const edge = clamp(1 + dtTrack / 34, 0, 1);
          const eps = 1.5;
          const gx = sdRoundedBox(lx + eps, ly, tBx, tBy, tr) - sdRoundedBox(lx - eps, ly, tBx, tBy, tr);
          const gy = sdRoundedBox(lx, ly + eps, tBx, tBy, tr) - sdRoundedBox(lx, ly - eps, tBx, tBy, tr);
          const glen = Math.hypot(gx, gy) + 1e-6;
          const nx = gx / glen, ny = gy / glen;
          const bend = 16 * edge * edge;

          let r = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend * 1.12, y - ny * bend * 1.12, 0);
          let g = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend, y - ny * bend, 1);
          let b = sampleBilinear(src, glassBgW, glassBgH, x - nx * bend * 0.88, y - ny * bend * 0.88, 2);

          const rim = Math.pow(edge, 3.2) * (Math.max(0, -ny * 0.8 - nx * 0.3) * 140 + 45);
          const glowOn = onAmt * 32;
          dst[idx]     = clamp(r * 0.78 + 14 + rim + glowOn * 0.4, 0, 255);
          dst[idx + 1] = clamp(g * 0.82 + 18 + rim + glowOn * 1.1, 0, 255);
          dst[idx + 2] = clamp(b * 0.88 + 26 + rim + glowOn * 1.3, 0, 255);
          dst[idx + 3] = Math.round(aa * 255);
        }
      }
    }
    glassOutCtx.putImageData(outImg, 0, 0);

    c.save();
    const caus = c.createRadialGradient(dropCx, th * 0.52, 8, dropCx, th * 0.56, 170);
    caus.addColorStop(0, `rgba(${Math.round(lerp(130, 100, onAmt))}, 240, 255, ${0.42 + 0.22 * onAmt})`);
    caus.addColorStop(0.5, 'rgba(180, 130, 255, 0.14)');
    caus.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = caus;
    c.fillRect(-360, 40, 720, 220);

    c.drawImage(glassOutCanvas, -glassBgW / 2, -glassBgH / 2);

    roundRect(c, -tBx, -tBy, tw, th, tr);
    const rimGrad = c.createLinearGradient(-tBx, -tBy, tBx, tBy);
    rimGrad.addColorStop(0, 'rgba(255,255,255,0.88)');
    rimGrad.addColorStop(0.28, 'rgba(140,240,255,0.38)');
    rimGrad.addColorStop(0.65, 'rgba(255,140,225,0.28)');
    rimGrad.addColorStop(1, 'rgba(255,255,255,0.72)');
    c.strokeStyle = rimGrad; c.lineWidth = 2.6; c.stroke();

    c.save();
    roundRect(c, dropCx - dBx + 14, -dBy + 12, dropW - 28, dropH * 0.42, (dropH * 0.42) / 2);
    const topGlint = c.createLinearGradient(0, -dBy + 12, 0, -dBy + dropH * 0.54);
    topGlint.addColorStop(0, 'rgba(255,255,255,0.52)');
    topGlint.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = topGlint; c.fill();
    c.restore();

    roundRect(c, dropCx - dBx, -dBy, dropW, dropH, dR);
    c.strokeStyle = 'rgba(255,255,255,0.82)'; c.lineWidth = 2.2; c.stroke();
    drawTouchRipple(c, dropCx, 0, s.pressP, s.snapDt, 'rgba(130,242,255,0.85)');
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
    const kind = 'glass';
    const txt = '液态玻璃';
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

  const CONFIG = {"id": "26-switch-glass", "kind": "glass", "order": "04", "name": "液态玻璃开关", "shortTitle": "液态玻璃", "enName": "Liquid Glass", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.335, "snap": 0.469, "to": 1}, {"press": 0.805, "snap": 0.938, "to": 0}, {"press": 1.275, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_glass(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_glass(c, s);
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
