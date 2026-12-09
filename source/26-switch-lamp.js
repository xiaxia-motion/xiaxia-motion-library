// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 06 拉绳台灯开关（Pull-Cord Lamp）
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


  // ================= 原片同源核心绘制逻辑（拉绳台灯开关） =================
  function computeLampMotion(s) {
    const lit = evalSmoothState(s, 0.11, 0.09);
    let pullY = 0, sway = Math.sin(s.t * 2.1) * 0.025 + (s.initSway || 0), shadeDip = 0;
    if (s.events && s.events.length > 0) {
      if (s.pressP > 0) {
        const p = easeOutCubic(s.pressP);
        pullY += p * 112;
        shadeDip += p * 9;
      }
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (s.t >= ev.snap) {
          const dt = s.t - ev.snap;
          const sign = (i % 2 === 0) ? 1 : -1;
          pullY += Math.exp(-dt * 12.0) * Math.cos(dt * 26) * 96;
          shadeDip += Math.exp(-dt * 14.0) * Math.cos(dt * 28) * 7.5;
          sway += sign * 0.22 * Math.exp(-dt * 2.6) * Math.sin(dt * 9.8);
        }
      }
    } else if (s.snapDt <= 0) {
      const p = easeOutCubic(s.pressP);
      pullY = p * 126;
      shadeDip = p * 10;
    } else {
      pullY = Math.exp(-s.snapDt * 9.5) * Math.cos(s.snapDt * 22) * 110;
      shadeDip = Math.exp(-s.snapDt * 12) * Math.cos(s.snapDt * 26) * 8;
      sway += 0.24 * Math.exp(-s.snapDt * 2.1) * Math.sin(s.snapDt * 9.4);
    }
    const shadeSway = -sway * 0.28;
    return { lit, pullY, sway, shadeDip, shadeSway };
  }

  function drawBg_lamp(c, s) {
    const lm = computeLampMotion(s);
    const lit = lm.lit;
    const beamFade = s.beamFade !== undefined ? s.beamFade : 1.0;
    const flicker = lit * (0.97 + 0.03 * Math.sin(s.t * 14.0)) * beamFade;

    const bg = c.createRadialGradient(CX, 240, 60, CX, 560, 960);
    bg.addColorStop(0, mixColor([18, 21, 30], [72, 52, 28], flicker));
    bg.addColorStop(0.55, mixColor([12, 14, 21], [38, 27, 16], flicker));
    bg.addColorStop(1, mixColor([7, 8, 12], [18, 13, 9], flicker));
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    if (flicker > 0.01) {
      c.save();
      // 暖光锥体绕顶杆支点 (CX, CY - 340) 与灯罩同步耦合倾斜！
      const pivotY = CY - 340;
      c.save();
      c.translate(CX, pivotY);
      c.rotate(lm.shadeSway);
      c.translate(-CX, -pivotY);
      c.beginPath();
      c.moveTo(CX - 146, 368 + lm.shadeDip); c.lineTo(CX + 146, 368 + lm.shadeDip);
      c.lineTo(CX + 580, H + 80);            c.lineTo(CX - 580, H + 80);
      c.closePath();
      const beam = c.createLinearGradient(0, 350, 0, H);
      beam.addColorStop(0, `rgba(255, 226, 152, ${0.44 * flicker})`);
      beam.addColorStop(0.42, `rgba(255, 192, 98, ${0.19 * flicker})`);
      beam.addColorStop(1, `rgba(255, 164, 68, ${0.03 * flicker})`);
      c.fillStyle = beam;
      c.fill();
      c.restore();

      for (let i = 0; i < 32; i++) {
        const u = hash1(i * 7.3 + 1.1);
        const v = hash1(i * 13.7 + 4.9);
        const py = 350 + ((v * 680 + s.t * (12 + u * 16)) % 660);
        const halfSpread = lerp(110, 420, (py - 310) / (H - 310));
        const px = CX + Math.sin(lm.shadeSway) * (py - pivotY) + (u - 0.5) * 2 * halfSpread + Math.sin(s.t * (1.2 + u) + i) * 14;
        const rad = 1.6 + hash1(i * 2.9) * 3.2;
        const twinkle = 0.35 + 0.65 * Math.sin(s.t * 2.4 + i * 1.9) ** 2;
        c.beginPath(); c.arc(px, py, rad, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 232, 168, ${0.55 * flicker * twinkle})`;
        c.fill();
      }
      c.restore();
    }
  }

  function drawSw_lamp(c, s) {
    const { lit, pullY, sway, shadeDip, shadeSway } = computeLampMotion(s);

    c.save();
    // 整个吊灯绕上方悬杆支点 (0, -340) 做轻微物理耦合摇摆
    c.translate(0, -340);
    c.rotate(shadeSway);
    c.translate(0, 340);

    if (s.mini && lit > 0.01) {
      c.save();
      c.beginPath(); c.moveTo(-125, -145); c.lineTo(125, -145); c.lineTo(310, 320); c.lineTo(-310, 320); c.closePath();
      const mb = c.createLinearGradient(0, -145, 0, 320);
      mb.addColorStop(0, `rgba(255, 224, 146, ${0.48 * lit})`); mb.addColorStop(1, 'rgba(255, 175, 70, 0)');
      c.fillStyle = mb; c.fill();
      c.restore();
    }

    const rodGrad = c.createLinearGradient(0, -640, 0, -280 + shadeDip);
    rodGrad.addColorStop(0, 'rgba(56, 52, 48, 0)');
    rodGrad.addColorStop(0.55, 'rgba(72, 66, 58, 0.88)');
    rodGrad.addColorStop(1, '#4C463E');
    c.fillStyle = s.mini ? '#383430' : rodGrad;
    c.fillRect(-5, s.mini ? -520 : -640, 10, (s.mini ? 240 : 365) + shadeDip);

    const lampTopY = -285 + shadeDip, rimY = -145 + shadeDip;

    c.save();
    c.beginPath(); c.arc(0, rimY + 6, 48, 0, Math.PI * 2);
    if (lit > 0.02) {
      c.shadowColor = `rgba(255, 206, 105, ${0.95 * lit})`; c.shadowBlur = 75 * lit;
      const bg = c.createRadialGradient(0, rimY + 6, 4, 0, rimY + 6, 52);
      bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.45, '#FFE8A3'); bg.addColorStop(1, '#FFAE42');
      c.fillStyle = bg;
    } else {
      const offb = c.createRadialGradient(-10, rimY - 4, 4, 0, rimY + 6, 50);
      offb.addColorStop(0, '#555A68'); offb.addColorStop(1, '#232630');
      c.fillStyle = offb;
    }
    c.fill();
    c.restore();

    c.save();
    const capG = c.createLinearGradient(-34, 0, 34, 0);
    capG.addColorStop(0, '#8C6B2D'); capG.addColorStop(0.35, '#F2D28B');
    capG.addColorStop(0.68, '#B88D3E'); capG.addColorStop(1, '#5E441A');
    roundRect(c, -34, lampTopY - 22, 68, 34, 10); c.fillStyle = capG; c.fill();

    c.beginPath();
    c.moveTo(-42, lampTopY + 8);
    c.bezierCurveTo(-115, lampTopY + 12, -162, rimY - 40, -168, rimY);
    c.lineTo(168, rimY);
    c.bezierCurveTo(162, rimY - 40, 115, lampTopY + 12, 42, lampTopY + 8);
    c.closePath();
    const shG = c.createLinearGradient(-168, 0, 168, 0);
    shG.addColorStop(0, '#1B1E26'); shG.addColorStop(0.30, '#454A59');
    shG.addColorStop(0.55, '#2E323D'); shG.addColorStop(1, '#14161D');
    c.fillStyle = shG; c.fill();

    c.beginPath(); c.ellipse(0, rimY, 168, 18, 0, 0, Math.PI * 2);
    c.fillStyle = lit > 0.05 ? mixColor([36, 39, 48], [255, 224, 148], lit) : '#242731';
    c.fill(); c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2; c.stroke();
    c.restore();

    const cordOriginY = rimY + 46, cordLen = 235 + pullY;
    const endX = Math.sin(sway) * cordLen, endY = cordOriginY + Math.cos(sway) * cordLen;
    const ctrlX = Math.sin(sway * 0.55) * cordLen * 0.52, ctrlY = cordOriginY + Math.cos(sway * 0.55) * cordLen * 0.52;

    c.save();
    c.beginPath(); c.moveTo(0, cordOriginY); c.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    c.strokeStyle = lit > 0.2 ? '#D9B982' : '#7B7E88'; c.lineWidth = 6.5; c.lineCap = 'round'; c.stroke();
    c.setLineDash([4, 7]); c.strokeStyle = lit > 0.2 ? '#FFF1CC' : '#A9ACB6'; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]);

    c.translate(endX, endY); c.rotate(-sway * 1.15);
    c.shadowColor = lit > 0.2 ? 'rgba(255, 198, 92, 0.45)' : 'rgba(0,0,0,0.65)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    const beadW = 40, beadH = 74;
    const bGrad = c.createLinearGradient(-beadW / 2, 0, beadW / 2, 0);
    bGrad.addColorStop(0, '#6E5020'); bGrad.addColorStop(0.28, '#FCE4A2');
    bGrad.addColorStop(0.55, '#CFA049'); bGrad.addColorStop(0.84, '#6A4C1E'); bGrad.addColorStop(1, '#A67C32');
    roundRect(c, -beadW / 2, -6, beadW, beadH, 20); c.fillStyle = bGrad; c.fill();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(70, 42, 10, 0.55)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-beadW / 2 + 2, 16); c.lineTo(beadW / 2 - 2, 16); c.moveTo(-beadW / 2 + 2, 46); c.lineTo(beadW / 2 - 2, 46); c.stroke();
    if (!s.mini) drawTouchRipple(c, 0, 32, s.pressP, s.snapDt, 'rgba(255, 220, 128, 0.85)');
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
    const kind = 'lamp';
    const txt = '拉绳台灯';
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

  const CONFIG = {"id": "26-switch-lamp", "kind": "lamp", "order": "06", "name": "拉绳台灯开关", "shortTitle": "拉绳台灯", "enName": "Pull-Cord Lamp", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.305, "snap": 0.469, "to": 1}, {"press": 0.785, "snap": 0.938, "to": 0}, {"press": 1.245, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_lamp(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_lamp(c, s);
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
