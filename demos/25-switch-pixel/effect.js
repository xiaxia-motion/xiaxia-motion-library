// 夏夏的AI灵感 · 第 25 期《一颗开关的 10 种性格》· 08 像素掌机开关（8-Bit Handheld）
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


  // 8-Bit 锐利低分像素工作缓冲（180×135 最近邻 8× 放大）
  const pxW = 180, pxH = 135;
  const pixelCanvas = document.createElement('canvas');
  pixelCanvas.width = pxW;
  pixelCanvas.height = pxH;
  const pxCtx = pixelCanvas.getContext('2d');

  // ================= 原片同源核心绘制逻辑（像素掌机开关） =================
  function drawPixelRect(pc, x, y, w, h, col) {
    pc.fillStyle = col;
    pc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawSwitchPixelCore(pc, cx, cy, s) {
    let rawStep = 0;
    const hitDt = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    if (s.events && s.events.length > 0) {
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (s.t >= ev.snap) {
          const q = clamp((s.t - ev.snap) / 0.095);
          const stp = q >= 1 ? 1 : Math.floor(q * 5) / 5;
          rawStep += (ev.to === 1 ? 1 : -1) * stp;
        }
      }
      rawStep = clamp(rawStep, 0, 1);
    } else if (s.snapDt > 0) {
      const q = clamp(s.snapDt / 0.14);
      rawStep = q >= 1 ? 1 : Math.floor(q * 5) / 5;
    }
    const isOn = rawStep >= 0.6;
    const hitFlash = hasHit && hitDt >= 0.075 && hitDt <= 0.115;
    const pressDrop = s.pressP > 0.2 ? 2 : 0;

    const tw = 78, th = 38;
    const x0 = Math.round(cx - tw / 2), y0 = Math.round(cy - th / 2);

    drawPixelRect(pc, x0 + 3, y0 + 5, tw - 4, th - 2, '#0B0C16');
    drawPixelRect(pc, x0 + 1, y0 + 3, tw, th - 4, '#0B0C16');
    drawPixelRect(pc, x0 + 2, y0, tw - 4, th, '#080910');
    drawPixelRect(pc, x0, y0 + 2, tw, th - 4, '#080910');

    const mainCol = hitFlash ? '#A7F070' : (isOn ? '#38B764' : '#7A2848');
    const darkCol = hitFlash ? '#38B764' : (isOn ? '#257179' : '#4E1832');
    const hiCol   = hitFlash ? '#FFFFFF' : (isOn ? '#A7F070' : '#B13E53');

    drawPixelRect(pc, x0 + 3, y0 + 2, tw - 6, th - 4, mainCol);
    drawPixelRect(pc, x0 + 2, y0 + 3, tw - 4, th - 6, mainCol);
    drawPixelRect(pc, x0 + 3, y0 + 2, tw - 6, 4, darkCol);
    drawPixelRect(pc, x0 + 3, y0 + th - 4, tw - 6, 2, hiCol);

    pc.fillStyle = darkCol;
    for (let py = y0 + 6; py < y0 + 14; py += 2) {
      for (let px = x0 + 5; px < x0 + tw - 5; px += 4) pc.fillRect(px + ((py & 2) ? 2 : 0), py, 1, 1);
    }

    if (isOn) {
      drawPixelRect(pc, x0 + 16, y0 + 11, 3, 16, '#E8FFB0');
    } else {
      drawPixelRect(pc, x0 + tw - 22, y0 + 12, 8, 2, '#D97B93');
      drawPixelRect(pc, x0 + tw - 22, y0 + 24, 8, 2, '#D97B93');
      drawPixelRect(pc, x0 + tw - 22, y0 + 14, 2, 10, '#D97B93');
      drawPixelRect(pc, x0 + tw - 16, y0 + 14, 2, 10, '#D97B93');
    }

    const kw = 30, kh = 28;
    const kx = Math.round(lerp(x0 + 5, x0 + tw - 5 - kw, rawStep));
    const ky = Math.round(y0 + 5 + pressDrop);

    drawPixelRect(pc, kx + 1, ky + 3, kw, kh - 1, '#080910');
    drawPixelRect(pc, kx + 1, ky, kw - 2, kh, '#080910');
    drawPixelRect(pc, kx, ky + 1, kw, kh - 2, '#080910');
    drawPixelRect(pc, kx + 2, ky + 2, kw - 4, kh - 4, '#F4F4E4');
    drawPixelRect(pc, kx + 2, ky + 2, kw - 4, 3, '#FFFFFF');
    drawPixelRect(pc, kx + 2, ky + kh - 5, kw - 4, 3, '#94B0C2');
    drawPixelRect(pc, kx + 10, ky + 9, 2, 10, '#94B0C2');
    drawPixelRect(pc, kx + 14, ky + 9, 2, 10, '#94B0C2');
    drawPixelRect(pc, kx + 18, ky + 9, 2, 10, '#94B0C2');

    if (hasHit && hitDt > 0.08 && hitDt < 0.24) {
      const u = (hitDt - 0.08) / 0.16;
      const qu = Math.floor(u * 14) / 14;
      const colors = ['#FFCD75', '#A7F070', '#73EFF7', '#FFFFFF', '#FF6B97'];
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + 0.18;
        const spd = 28 + hash1(i * 4.7) * 38;
        const sx = Math.round(kx + kw / 2 + Math.cos(ang) * (20 + spd * easeOutCubic(qu)));
        const sy = Math.round(ky + kh / 2 + Math.sin(ang) * (20 + spd * easeOutCubic(qu)) + qu * qu * 16);
        if (qu < 0.88) {
          const col = colors[i % colors.length];
          if (i % 2 === 0 && qu < 0.72) {
            drawPixelRect(pc, sx - 2, sy, 5, 1, col);
            drawPixelRect(pc, sx, sy - 2, 1, 5, col);
          } else {
            drawPixelRect(pc, sx, sy, 2, 2, col);
          }
        }
      }
    }
  }

  function drawBg_pixel(c, s) {
    pxCtx.fillStyle = '#181A2E';
    pxCtx.fillRect(0, 0, pxW, pxH);
    const isOn = s.curOn !== undefined ? (s.curOn > 0.5) : (s.snapDt >= 0.12);
    const pulse = Math.floor((s.t * 4) % 2);
    pxCtx.fillStyle = isOn ? '#233046' : '#22243B';
    for (let y = 6; y < pxH; y += 8) for (let x = 6; x < pxW; x += 8) pxCtx.fillRect(x, y, 1, 1);

    const cornerCol = isOn ? '#38B764' : '#566C86';
    const m = 10, len = 10;
    drawPixelRect(pxCtx, m, m, len, 2, cornerCol); drawPixelRect(pxCtx, m, m, 2, len, cornerCol);
    drawPixelRect(pxCtx, pxW - m - len, m, len, 2, cornerCol); drawPixelRect(pxCtx, pxW - m - 2, m, 2, len, cornerCol);
    drawPixelRect(pxCtx, m, pxH - m - 2, len, 2, cornerCol); drawPixelRect(pxCtx, m, pxH - m - len, 2, len, cornerCol);
    drawPixelRect(pxCtx, pxW - m - len, pxH - m - 2, len, 2, cornerCol); drawPixelRect(pxCtx, pxW - m - 2, pxH - m - len, 2, len, cornerCol);

    if (isOn) {
      drawPixelRect(pxCtx, pxW / 2 - 48, 64, 2, 2, pulse ? '#A7F070' : '#38B764');
      drawPixelRect(pxCtx, pxW / 2 + 46, 64, 2, 2, pulse ? '#38B764' : '#A7F070');
    }

    c.save(); c.imageSmoothingEnabled = false; c.drawImage(pixelCanvas, 0, 0, W, H); c.restore();
    c.save(); c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 2);
    c.restore();
  }

  function drawSw_pixel(c, s) {
    const sw = 176, sh = 116;
    const tmp = drawSw_pixel._tmp || (drawSw_pixel._tmp = document.createElement('canvas'));
    if (tmp.width !== sw || tmp.height !== sh) { tmp.width = sw; tmp.height = sh; }
    const tc = tmp.getContext('2d');
    tc.clearRect(0, 0, sw, sh);
    drawSwitchPixelCore(tc, sw / 2, sh / 2, s);
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(tmp, -sw * 4, -sh * 4, sw * 8, sh * 8); c.restore();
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
    const kind = 'pixel';
    const txt = '像素掌机';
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

  const CONFIG = {"id": "25-switch-pixel", "kind": "pixel", "order": "08", "name": "像素掌机开关", "shortTitle": "像素掌机", "enName": "8-Bit Handheld", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.345, "snap": 0.469, "to": 1}, {"press": 0.815, "snap": 0.938, "to": 0}, {"press": 1.285, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_pixel(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_pixel(c, s);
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
