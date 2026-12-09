// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 10 全息赛博开关（Holographic Cyber）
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


  // ================= 原片同源核心绘制逻辑（全息赛博开关） =================
  function drawHexGrid(c, waveR, waveAlpha, t) {
    const r = 44, dx = r * 1.5, dy = r * Math.sqrt(3);
    c.save();
    for (let row = -1; row <= Math.ceil(H / dy) + 1; row++) {
      for (let col = -1; col <= Math.ceil(W / dx) + 1; col++) {
        const x = col * dx, y = row * dy + (col % 2 ? dy / 2 : 0);
        const dist = Math.hypot(x - CX, y - CY);
        const waveHit = waveAlpha > 0 ? Math.exp(-Math.pow((dist - waveR) / 95, 2)) * waveAlpha : 0;
        const a = 0.045 + 0.02 * Math.sin(dist * 0.012 - t * 2.4) + waveHit * 0.55;
        if (a < 0.02) continue;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i;
          i === 0 ? c.moveTo(x + Math.cos(ang) * (r - 2), y + Math.sin(ang) * (r - 2))
                  : c.lineTo(x + Math.cos(ang) * (r - 2), y + Math.sin(ang) * (r - 2));
        }
        c.closePath();
        c.strokeStyle = waveHit > 0.15
          ? `rgba(${Math.round(lerp(0, 255, waveHit))}, ${Math.round(lerp(240, 72, waveHit * 0.6))}, 255, ${a})`
          : `rgba(0, 232, 255, ${a})`;
        c.lineWidth = waveHit > 0.15 ? 2.0 : 1.0;
        c.stroke();
      }
    }
    c.restore();
  }

  function chamferPath(c, x, y, w, h, cut) {
    c.beginPath();
    c.moveTo(x + cut, y); c.lineTo(x + w - cut, y); c.lineTo(x + w, y + cut);
    c.lineTo(x + w, y + h - cut); c.lineTo(x + w - cut, y + h); c.lineTo(x + cut, y + h);
    c.lineTo(x, y + h - cut); c.lineTo(x, y + cut); c.closePath();
  }

  function drawBg_cyber(c, s) {
    const bg = c.createRadialGradient(CX, CY, 60, CX, CY, 980);
    bg.addColorStop(0, '#0C162A'); bg.addColorStop(0.55, '#070B16'); bg.addColorStop(1, '#03040A');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);

    // 支持全息赛博双爆冲击波（Bar 9.1 首爆 + Bar 9.3 二爆！）
    let activeWaveR = 0, activeWaveA = 0;
    const waves = [];
    if (s.events && s.events.length > 0) {
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (ev.to === 1 && s.t >= ev.snap) {
          const dt = s.t - ev.snap;
          if (dt < 0.78) {
            const wR = easeOutQuart(clamp(dt / 0.70)) * 1050;
            const wA = clamp(1 - dt / 0.78, 0, 1);
            waves.push([wR, wA]);
            if (wA >= activeWaveA) { activeWaveR = wR; activeWaveA = wA; }
          }
        }
      }
    } else if (s.snapDt > 0 && s.snapDt < 0.88) {
      activeWaveR = easeOutQuart(clamp(s.snapDt / 0.78)) * 1050;
      activeWaveA = clamp(1 - s.snapDt / 0.88, 0, 1);
      waves.push([activeWaveR, activeWaveA]);
    }
    drawHexGrid(c, activeWaveR, activeWaveA, s.t);

    for (const [waveR, waveA] of waves) {
      if (waveA > 0.01) {
        c.save();
        c.beginPath(); c.arc(CX, CY, waveR, 0, Math.PI * 2);
        c.strokeStyle = `rgba(0, 240, 255, ${0.75 * waveA})`;
        c.lineWidth = lerp(14, 2, 1 - waveA); c.shadowColor = '#00F0FF'; c.shadowBlur = 32; c.stroke();
        c.beginPath(); c.arc(CX, CY, waveR * 0.72, 0, Math.PI * 2);
        c.strokeStyle = `rgba(255, 42, 138, ${0.55 * waveA})`; c.lineWidth = lerp(8, 1, 1 - waveA); c.stroke();
        c.restore();
      }
    }
  }

  function drawSw_cyber(c, s) {
    const tw = 616, th = 256, cut = 34;
    const isOn = s.curOn !== undefined ? (s.curOn > 0.5) : (s.snapDt > 0);
    const hitDt = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    const rec = s.recoil || 0;
    const travel = evalSpringPos(s, 420, 23) * (1 - rec);
    const onAmt = clamp(travel, 0, 1);
    const coreX = lerp(-tw / 2 + 128, tw / 2 - 128, travel);
    const charge = (s.pressP > 0 && (s.pressDir === undefined || s.pressDir === 1)) ? easeOutCubic(s.pressP) : 0;
    const rgbSplit = (hasHit && hitDt < 0.16) ? Math.exp(-hitDt * 22) * 9.5 : 0;
    const jitterX = charge > 0.1 ? Math.sin(s.t * 95) * charge * 4.5 : 0;
    const jitterY = charge > 0.1 ? Math.cos(s.t * 82) * charge * 3.0 : 0;

    c.save(); c.translate(jitterX, jitterY);
    chamferPath(c, -tw / 2, -th / 2, tw, th, cut);
    const hullG = c.createLinearGradient(-tw / 2, 0, tw / 2, 0);
    hullG.addColorStop(0, 'rgba(6, 18, 34, 0.92)');
    hullG.addColorStop(0.5, isOn ? 'rgba(24, 14, 44, 0.94)' : 'rgba(8, 22, 42, 0.92)');
    hullG.addColorStop(1, isOn ? 'rgba(42, 10, 44, 0.94)' : 'rgba(6, 18, 34, 0.92)');
    c.fillStyle = hullG; c.fill();

    c.save();
    chamferPath(c, -tw / 2 + 10, -th / 2 + 10, tw - 20, th - 20, cut - 6); c.clip();
    c.strokeStyle = 'rgba(0, 240, 255, 0.22)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-tw / 2 + 40, 0); c.lineTo(tw / 2 - 40, 0); c.stroke();
    if (onAmt > 0.02) {
      const trailG = c.createLinearGradient(-tw / 2 + 128, 0, coreX, 0);
      trailG.addColorStop(0, 'rgba(0, 240, 255, 0.10)');
      trailG.addColorStop(0.55, 'rgba(0, 240, 255, 0.58)');
      trailG.addColorStop(1, 'rgba(255, 42, 138, 0.92)');
      c.fillStyle = trailG; c.fillRect(-tw / 2 + 128, -22, Math.max(0, coreX - (-tw / 2 + 128)), 44);
    }
    c.restore();

    const drawFrameStroke = (ox, col, lw) => {
      c.save(); c.translate(ox, 0); chamferPath(c, -tw / 2, -th / 2, tw, th, cut);
      c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.restore();
    };
    if (rgbSplit > 0.3) {
      drawFrameStroke(-rgbSplit, 'rgba(255, 42, 138, 0.72)', 4);
      drawFrameStroke( rgbSplit, 'rgba(0, 240, 255, 0.72)', 4);
    }
    c.save();
    c.shadowColor = isOn ? '#FF2A8A' : '#00F0FF'; c.shadowBlur = 24 + charge * 18;
    drawFrameStroke(0, isOn ? '#FF4BA0' : '#00F0FF', 3.5);
    c.restore();

    c.save();
    c.strokeStyle = isOn ? 'rgba(255, 75, 160, 0.75)' : 'rgba(0, 240, 255, 0.65)'; c.lineWidth = 3;
    const bx = tw / 2 + 18, by = th / 2 + 16, bl = 26;
    for (const [sx, sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
      c.beginPath(); c.moveTo(sx * bx, sy * (by - bl)); c.lineTo(sx * bx, sy * by); c.lineTo(sx * (bx - bl), sy * by); c.stroke();
    }
    c.restore();

    if (isOn && hasHit && hitDt < 0.45) {
      const u = hitDt / 0.45;
      for (let i = 0; i < 32; i++) {
        const ang = (i / 32) * Math.PI * 2 + hash1(i * 3.1) * 0.25;
        const spd = 95 + hash1(i * 9.7) * 210;
        const px = coreX + Math.cos(ang) * spd * easeOutQuart(u);
        const py = Math.sin(ang) * spd * easeOutQuart(u);
        const len = (1 - u) * 24;
        c.strokeStyle = i % 2 === 0 ? `rgba(0, 240, 255, ${1 - u})` : `rgba(255, 75, 160, ${1 - u})`;
        c.lineWidth = 3 * (1 - u * 0.6);
        c.beginPath(); c.moveTo(px, py); c.lineTo(px - Math.cos(ang) * len, py - Math.sin(ang) * len); c.stroke();
      }
    }

    c.save(); c.translate(coreX, 0);
    const spin = s.t * (1.8 + charge * 6.5) + onAmt * 3.2;
    c.save(); c.rotate(spin); c.strokeStyle = isOn ? '#FF4BA0' : '#00F0FF'; c.lineWidth = 4;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 82, i * (Math.PI * 2 / 3), i * (Math.PI * 2 / 3) + 1.25); c.stroke(); }
    c.restore();
    c.save(); c.rotate(-spin * 1.4); c.strokeStyle = isOn ? '#00F0FF' : '#96F7FF'; c.lineWidth = 2.5; c.setLineDash([12, 10]);
    c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.restore();

    c.save(); c.shadowColor = isOn ? '#FF2A8A' : '#00F0FF'; c.shadowBlur = 36;
    chamferPath(c, -44, -44, 88, 88, 18);
    const coreG = c.createRadialGradient(0, 0, 4, 0, 0, 56);
    coreG.addColorStop(0, '#FFFFFF'); coreG.addColorStop(0.45, isOn ? '#FF6BB8' : '#7AF8FF'); coreG.addColorStop(1, isOn ? '#B80C60' : '#006E88');
    c.fillStyle = coreG; c.fill();
    c.restore();

    if (!s.mini) drawTouchRipple(c, 0, 0, s.pressP, s.snapDt, 'rgba(0, 240, 255, 0.9)');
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
    const kind = 'cyber';
    const txt = '全息赛博';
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

  const CONFIG = {"id": "26-switch-cyber", "kind": "cyber", "order": "10", "name": "全息赛博开关", "shortTitle": "全息赛博", "enName": "Holographic Cyber", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.24, "snap": 0.469, "to": 1}, {"press": 0.815, "snap": 0.938, "to": 0}, {"press": 1.285, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_cyber(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_cyber(c, s);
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
