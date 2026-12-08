// 夏夏的AI灵感 · 第 25 期《一颗开关的 10 种性格》· 02 果冻弹跳开关（Squishy Jelly）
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


  // ================= 原片同源核心绘制逻辑（果冻弹跳开关） =================
  function drawBg_jelly(c, s) {
    const onAmt = clamp(evalSpringPos(s, 260, 16), 0, 1);
    const g = c.createRadialGradient(CX, CY - 90, 90, CX, CY, 960);
    g.addColorStop(0, mixColor([255, 244, 241], [234, 255, 247], onAmt));
    g.addColorStop(0.6, mixColor([255, 229, 232], [212, 248, 234], onAmt));
    g.addColorStop(1, mixColor([244, 208, 218], [188, 235, 218], onAmt));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    const glow = c.createRadialGradient(CX + lerp(-120, 120, onAmt), CY + 45, 30, CX, CY + 40, 460);
    glow.addColorStop(0, onAmt < 0.5 ? 'rgba(255, 92, 130, 0.22)' : 'rgba(36, 219, 160, 0.24)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
  }

  function drawSw_jelly(c, s) {
    const tw = 564, th = 276, tr = 138;
    const hitDtAll = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    const hitDir = (s.lastTo === 0) ? -1 : 1; // +1 撞右壁，-1 撞左壁！

    let pos = evalSpringPos(s, 310, 15.5);
    const posNext = evalSpringPos(s, 310, 15.5, s.t + 0.014);
    const vel = (posNext - pos) / 0.014;
    const speedStretch = Math.min(0.36, Math.abs(vel) * 0.068);
    let stretchX = 1.0 + speedStretch;
    let stretchY = 1.0 / (1.0 + speedStretch * 0.78);
    let wobblePhase = 0;
    let bubbleLag = -clamp(vel * 4.5, -26, 26);

    if (s.pressP > 0) {
      const p = easeOutCubic(s.pressP);
      stretchX += p * 0.24;
      stretchY *= (1 - p * 0.12);
    }
    const flightDur = 0.095;
    if (hasHit && hitDtAll >= flightDur) {
      const hitDt = hitDtAll - flightDur;
      // 加入 32ms 撞墙压缩起振斜坡，彻底消除 hitDt=0 处宽高瞬跳 ±28% 的单帧卡顿！
      const hitRamp = smoothstep(0, 0.032, hitDt);
      const jiggle = Math.exp(-hitDt * 6.5) * Math.cos(hitDt * 30.0) * hitRamp;
      const jiggleSin = Math.exp(-hitDt * 6.5) * Math.sin(hitDt * 30.0) * hitRamp;
      stretchX = stretchX - 0.28 * jiggle;
      stretchY = stretchY + 0.28 * jiggle;
      wobblePhase = jiggleSin * hitDir;
      bubbleLag += 20 * jiggleSin * hitDir;
    }

    const rec = s.recoil || 0;
    if (rec > 0) {
      pos = lerp(pos, 0, rec);
      stretchX = lerp(stretchX, 1 + 0.16 * Math.sin(rec * Math.PI), rec);
      stretchY = lerp(stretchY, 1 - 0.10 * Math.sin(rec * Math.PI), rec);
    }

    const colT = smoothstep(0.18, 0.92, clamp(pos));
    const baseCol = [Math.round(lerp(255, 32, colT)), Math.round(lerp(88, 214, colT)), Math.round(lerp(132, 156, colT))];
    const deepCol = [Math.round(lerp(214, 14, colT)), Math.round(lerp(42, 158, colT)), Math.round(lerp(88, 114, colT))];
    const hiCol   = [Math.round(lerp(255, 165, colT)), Math.round(lerp(195, 255, colT)), Math.round(lerp(212, 232, colT))];

    // 双向果冻撞墙回弹：撞右壁向右挤、撞左壁向左挤！
    let traySX = 1.0, traySY = 1.0, trayShiftX = 0;
    if (hasHit && hitDtAll > flightDur && rec < 0.05) {
      const hitDt = hitDtAll - flightDur;
      const trayKick = Math.exp(-hitDt * 9.5) * Math.sin(hitDt * 25.0);
      traySX = 1.0 + 0.044 * trayKick;
      traySY = 1.0 - 0.032 * trayKick;
      trayShiftX = 9.5 * trayKick * hitDir;
    }

    c.save();
    c.save();
    c.translate(trayShiftX, 0);
    c.scale(traySX, traySY);
    c.save();
    c.shadowColor = rgba(baseCol, 0.28);
    c.shadowBlur = 46;
    c.shadowOffsetY = 22;
    roundRect(c, -tw / 2, -th / 2, tw, th, tr);
    const trayG = c.createLinearGradient(0, -th / 2, 0, th / 2);
    trayG.addColorStop(0, 'rgba(255,255,255,0.92)');
    trayG.addColorStop(1, rgba(hiCol, 0.45));
    c.fillStyle = trayG;
    c.fill();
    c.restore();

    c.save();
    roundRect(c, -tw / 2 + 12, -th / 2 + 12, tw - 24, th - 24, tr - 12);
    const inG = c.createLinearGradient(0, -th / 2, 0, th / 2);
    inG.addColorStop(0, rgba(baseCol, 0.16));
    inG.addColorStop(1, 'rgba(255,255,255,0.55)');
    c.fillStyle = inG;
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    c.restore();

    const blobR = 98;
    const bx = lerp(-tw / 2 + 138, tw / 2 - 144, clamp(pos, -0.02, 1.02));

    c.save();
    c.translate(bx, 0);

    if (hasHit && hitDtAll > flightDur && hitDtAll < 0.44) {
      const u = (hitDtAll - flightDur) / (0.44 - flightDur);
      for (let i = 0; i < 6; i++) {
        const ang = (hitDir > 0 ? 0 : Math.PI) + (-0.95 + i * 0.38);
        const dist = 85 + easeOutQuart(u) * (88 + (i % 3) * 26);
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist + u * u * 36;
        const dr = (1 - u) * (10 + (i % 2) * 5);
        c.beginPath();
        c.arc(dx, dy, Math.max(0.5, dr), 0, Math.PI * 2);
        c.fillStyle = rgba(baseCol, (1 - u) * 0.78);
        c.fill();
      }
    }

    c.save();
    c.shadowColor = rgba(baseCol, 0.44);
    c.shadowBlur = 34;
    c.shadowOffsetY = 16;
    c.beginPath();
    const N = 64;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nearWall = (hitDir > 0 && pos > 0.88 && ca > 0) || (hitDir < 0 && pos < 0.12 && ca < 0);
      const wallFlatten = nearWall ? Math.max(0, 1 - stretchX) * ca * ca * 26 * hitDir : 0;
      const organicRipple = wobblePhase * Math.cos(3 * a) * 9;
      const px = ca * blobR * stretchX - wallFlatten + organicRipple;
      const py = sa * blobR * stretchY + Math.sin(2 * a) * wobblePhase * 5;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath();

    const jg = c.createRadialGradient(-28 * stretchX, -34 * stretchY, 12, 8, 12, blobR * 1.25);
    jg.addColorStop(0, rgba(hiCol, 0.96));
    jg.addColorStop(0.32, rgba(baseCol, 0.92));
    jg.addColorStop(0.78, rgba(deepCol, 0.94));
    jg.addColorStop(1, rgba(hiCol, 0.82));
    c.fillStyle = jg;
    c.fill();
    c.restore();

    const bubbles = [
      { x: -34, y: -18, r: 10 }, { x: 24, y: 26, r: 13 }, { x: -12, y: 36, r: 7 },
      { x: 38, y: -14, r: 8 }, { x: -42, y: 18, r: 6 }, { x: 6, y: -32, r: 5 },
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const bb = bubbles[i];
      const ox = bb.x * stretchX + bubbleLag * (0.7 + 0.1 * i);
      const oy = bb.y * stretchY + Math.sin(s.t * 3 + i) * 3;
      c.beginPath();
      c.arc(ox, oy, bb.r, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,0.42)';
      c.fill();
      c.beginPath();
      c.arc(ox - bb.r * 0.3, oy - bb.r * 0.3, bb.r * 0.32, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.fill();
    }

    c.save();
    c.scale(stretchX, stretchY);
    c.beginPath();
    c.ellipse(-26, -46, 44, 19, -0.35, 0, Math.PI * 2);
    const specG = c.createLinearGradient(0, -68, 0, -24);
    specG.addColorStop(0, 'rgba(255,255,255,0.92)');
    specG.addColorStop(1, 'rgba(255,255,255,0.06)');
    c.fillStyle = specG;
    c.fill();
    c.beginPath();
    c.ellipse(38, 52, 26, 9, -0.3, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.34)';
    c.fill();
    c.restore();

    if (!s.mini && s.snapDt < 0.12) drawTouchRipple(c, 0, 0, s.pressP, s.snapDt, rgba(baseCol, 0.72));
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
    const kind = 'jelly';
    const txt = '果冻弹跳';
    const ty = 932;
    const darkMix = kind === 'sky' ? evalSmoothState(s, 0.14, 0.09) : (false ? 1.0 : 0.0);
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

  const CONFIG = {"id": "25-switch-jelly", "kind": "jelly", "order": "02", "name": "果冻弹跳开关", "shortTitle": "果冻弹跳", "enName": "Squishy Jelly", "dark": false, "duration": 2.15, "demoEvents": [{"press": 0.325, "snap": 0.469, "to": 1}, {"press": 0.795, "snap": 0.938, "to": 0}, {"press": 1.265, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_jelly(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_jelly(c, s);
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
