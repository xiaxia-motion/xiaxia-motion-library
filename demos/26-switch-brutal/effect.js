// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 07 粗野积木开关（Neo-Brutalist Pop）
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


  // ================= 原片同源核心绘制逻辑（粗野积木开关） =================
  function drawBg_brutal(c, s) {
    const isOn = s.curOn !== undefined ? (s.curOn > 0.5) : (s.snapDt > 0);
    c.fillStyle = isOn ? '#5CF2A9' : '#FFE93B';
    c.fillRect(0, 0, W, H);
    c.save();
    c.fillStyle = 'rgba(13, 13, 13, 0.11)';
    const drift = (s.t * 28) % 28;
    for (let y = 20; y < H; y += 28) {
      for (let x = 20; x < W; x += 28) {
        const dist = Math.hypot((x - CX) / 680, (y - CY) / 500);
        if (dist > 0.72) {
          c.beginPath();
          c.arc(x + drift * 0.25, y, 4.2 * clamp((dist - 0.72) * 2.5), 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.restore();
  }

  function drawSw_brutal(c, s) {
    const tw = 560, th = 264, r = 18;
    const isOn = s.curOn !== undefined ? (s.curOn > 0.5) : (s.snapDt > 0);
    const hitDt = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    const slam = s.pressP > 0 ? easeOutQuart(s.pressP) * 16 : 0;
    const popBounce = hasHit ? Math.exp(-hitDt * 22) * Math.sin(hitDt * 48) * -10 : 0;
    const thumbT = clamp(evalSpringPos(s, 720, 30), 0, 1);

    c.save();
    if (hasHit && hitDt < 0.22) {
      const u = hitDt / 0.22;
      c.save(); c.strokeStyle = '#0D0D0D'; c.lineWidth = lerp(9, 2, u); c.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + 0.15;
        const rx = Math.cos(ang), ry = Math.sin(ang);
        const baseD = (Math.abs(rx) > Math.abs(ry) * 1.4) ? 315 : 195;
        const d0 = baseD + easeOutCubic(u) * 65;
        const d1 = d0 + (1 - u) * (72 + (i % 3) * 24);
        c.beginPath(); c.moveTo(rx * d0, ry * d0); c.lineTo(rx * d1, ry * d1); c.stroke();
      }
      c.restore();
    }

    roundRect(c, -tw / 2 + 20, -th / 2 + 20, tw, th, r);
    c.fillStyle = '#0D0D0D'; c.fill();

    c.translate(slam + popBounce * 0.35, slam + popBounce * 0.35);
    roundRect(c, -tw / 2, -th / 2, tw, th, r);
    c.fillStyle = isOn ? '#7A4DFF' : '#FFFFFF'; c.fill();
    c.lineWidth = 11; c.strokeStyle = '#0D0D0D'; c.stroke();

    c.save();
    roundRect(c, -tw / 2 + 12, -th / 2 + 12, tw - 24, th - 24, r - 6); c.clip();
    c.strokeStyle = isOn ? 'rgba(255,255,255,0.20)' : 'rgba(13,13,13,0.08)'; c.lineWidth = 8;
    for (let x = -340; x < 340; x += 28) { c.beginPath(); c.moveTo(x, -160); c.lineTo(x - 110, 160); c.stroke(); }
    c.restore();

    const kw = 228, kh = 206;
    const kx = lerp(-tw / 2 + 26, tw / 2 - 26 - kw, thumbT), ky = -kh / 2;
    roundRect(c, kx + 10, ky + 10, kw, kh, 12); c.fillStyle = '#0D0D0D'; c.fill();
    roundRect(c, kx, ky, kw, kh, 12);
    c.fillStyle = isOn ? '#FFFFFF' : '#FF476F'; c.fill();
    c.lineWidth = 9; c.strokeStyle = '#0D0D0D'; c.stroke();

    c.save(); c.translate(kx + kw / 2, 0);
    if (isOn) {
      c.strokeStyle = '#0D0D0D'; c.lineWidth = 16; c.lineCap = 'square'; c.lineJoin = 'miter';
      c.beginPath(); c.moveTo(-40, 2); c.lineTo(-10, 32); c.lineTo(44, -28); c.stroke();
    } else {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 15;
      c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.stroke();
    }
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
    const kind = 'brutal';
    const txt = '粗野积木';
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

  const CONFIG = {"id": "26-switch-brutal", "kind": "brutal", "order": "07", "name": "粗野积木开关", "shortTitle": "粗野积木", "enName": "Neo-Brutalist Pop", "dark": false, "duration": 2.15, "demoEvents": [{"press": 0.34, "snap": 0.469, "to": 1}, {"press": 0.81, "snap": 0.938, "to": 0}, {"press": 1.28, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_brutal(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_brutal(c, s);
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
