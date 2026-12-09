// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 09 机械翻牌开关（Split-Flap Display）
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


  // ================= 原片同源核心绘制逻辑（机械翻牌开关） =================
  function drawBg_flap(c, s) {
    const onAmt = evalSmoothState(s, 0.14, 0.12);
    const g = c.createRadialGradient(CX, CY - 160, 80, CX, CY, 940);
    g.addColorStop(0, mixColor([36, 39, 48], [52, 26, 24], onAmt));
    g.addColorStop(0.55, '#16181F');
    g.addColorStop(1, '#0B0C10');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (onAmt > 0.01) {
      const rg = c.createRadialGradient(CX, CY + 120, 40, CX, CY + 120, 480);
      rg.addColorStop(0, `rgba(255, 68, 34, ${0.24 * onAmt})`);
      rg.addColorStop(1, 'rgba(255, 68, 34, 0)');
      c.fillStyle = rg;
      c.fillRect(0, 0, W, H);
    }
  }

  function drawSw_flap(c, s) {
    let deg = 0;
    if (s.events && s.events.length > 0) {
      for (let i = 0; i < s.events.length; i++) {
        const ev = s.events[i];
        if (s.t >= ev.snap) {
          deg += lerp(-14, 180, springEval(s.t - ev.snap, 440, 22));
        } else if (s.t >= ev.press) {
          const p = clamp((s.t - ev.press) / Math.max(0.03, ev.snap - ev.press), 0, 1);
          deg -= 14 * easeOutCubic(p);
        }
      }
    } else {
      if (s.snapDt <= 0) deg = -16 * easeOutCubic(s.pressP);
      else deg = lerp(-16, 180, springEval(s.snapDt, 340, 20));
    }

    const rad = (deg * Math.PI) / 180;
    const cosA = Math.cos(rad), sinA = Math.sin(rad);
    const showBack = cosA < 0;
    const fw = 590, fh = 310, fr = 30, pw = 516, ph = 236;

    c.save();
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.68)'; c.shadowBlur = 54; c.shadowOffsetY = 26;
    roundRect(c, -fw / 2, -fh / 2, fw, fh, fr);
    const bezelG = c.createLinearGradient(0, -fh / 2, 0, fh / 2);
    bezelG.addColorStop(0, '#444854'); bezelG.addColorStop(0.5, '#252831'); bezelG.addColorStop(1, '#14161C');
    c.fillStyle = bezelG; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2.5; c.stroke();
    c.restore();

    roundRect(c, -pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 24, 22);
    c.fillStyle = '#090A0E'; c.fill();

    for (const sx of [-fw / 2 - 6, fw / 2 - 14]) {
      const pinG = c.createLinearGradient(0, -24, 0, 24);
      pinG.addColorStop(0, '#7D5C22'); pinG.addColorStop(0.4, '#F5D68E'); pinG.addColorStop(1, '#583E14');
      roundRect(c, sx, -22, 20, 44, 6); c.fillStyle = pinG; c.fill();
    }

    const focal = 880;
    const proj = (x, y, z) => { const sc = focal / (focal - z); return [x * sc, y * sc]; };
    const halfW = pw / 2, halfH = ph / 2;
    const yTop = -halfH * cosA, zTop = -halfH * sinA;
    const yBot =  halfH * cosA, zBot =  halfH * sinA;
    const pTL = proj(-halfW, yTop, zTop), pTR = proj(halfW, yTop, zTop);
    const pBR = proj( halfW, yBot, zBot), pBL = proj(-halfW, yBot, zBot);

    c.save(); c.fillStyle = `rgba(0,0,0,${0.48 * Math.abs(sinA)})`; c.fillRect(-pw / 2, -ph / 2, pw, ph); c.restore();

    if (Math.abs(sinA) > 0.04) {
      const thick = 18;
      const edgeY = sinA > 0 ? yTop : yBot, edgeZ = sinA > 0 ? zTop : zBot;
      const e1L = proj(-halfW, edgeY, edgeZ), e1R = proj(halfW, edgeY, edgeZ);
      const e2L = proj(-halfW, edgeY + Math.sign(sinA) * thick * Math.abs(sinA), edgeZ - thick * Math.abs(cosA));
      const e2R = proj( halfW, edgeY + Math.sign(sinA) * thick * Math.abs(sinA), edgeZ - thick * Math.abs(cosA));
      c.beginPath(); c.moveTo(e1L[0], e1L[1]); c.lineTo(e1R[0], e1R[1]); c.lineTo(e2R[0], e2R[1]); c.lineTo(e2L[0], e2L[1]); c.closePath();
      c.fillStyle = '#B8BCC8'; c.fill();
    }

    c.save();
    c.beginPath(); c.moveTo(pTL[0], pTL[1]); c.lineTo(pTR[0], pTR[1]); c.lineTo(pBR[0], pBR[1]); c.lineTo(pBL[0], pBL[1]); c.closePath();
    const faceLight = Math.abs(cosA);
    const faceG = c.createLinearGradient(0, pTL[1], 0, pBL[1]);
    if (!showBack) {
      faceG.addColorStop(0, mixColor([22, 24, 30], [52, 56, 68], faceLight));
      faceG.addColorStop(1, mixColor([14, 15, 20], [30, 33, 42], faceLight));
    } else {
      faceG.addColorStop(0, mixColor([150, 26, 12], [255, 84, 48], faceLight));
      faceG.addColorStop(1, mixColor([115, 18, 8], [224, 48, 22], faceLight));
    }
    c.fillStyle = faceG; c.fill();
    c.strokeStyle = showBack ? 'rgba(255,210,190,0.5)' : 'rgba(255,255,255,0.2)'; c.lineWidth = 2.5; c.stroke();

    c.clip();
    c.save();
    c.scale(1, Math.max(0.02, Math.abs(cosA)));
    c.font = `800 108px ${FONT_EN}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = showBack ? '#FFFFFF' : '#9AA1B2';
    c.fillText(showBack ? 'ON' : 'OFF', 0, 5);
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.fillRect(-pw / 2, -2, pw, 4);
    c.restore();

    const localDeg = ((deg % 180) + 180) % 180;
    const sheenPos = lerp(-260, 260, clamp(localDeg / 180));
    const sh = c.createLinearGradient(0, sheenPos - 70, 0, sheenPos + 70);
    sh.addColorStop(0, 'rgba(255,255,255,0)');
    sh.addColorStop(0.5, `rgba(255,255,255,${0.36 * Math.abs(sinA) + 0.06})`);
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sh; c.fillRect(-pw, -ph, pw * 2, ph * 2);
    c.restore();

    if (!s.mini && s.snapDt < 0.05) drawTouchRipple(c, 0, 0, s.pressP, s.snapDt, 'rgba(255, 88, 52, 0.72)');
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
    const kind = 'flap';
    const txt = '机械翻牌';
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

  const CONFIG = {"id": "26-switch-flap", "kind": "flap", "order": "09", "name": "机械翻牌开关", "shortTitle": "机械翻牌", "enName": "Split-Flap Display", "dark": true, "duration": 2.15, "demoEvents": [{"press": 0.34, "snap": 0.469, "to": 1}, {"press": 0.81, "snap": 0.938, "to": 0}, {"press": 1.28, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_flap(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_flap(c, s);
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
