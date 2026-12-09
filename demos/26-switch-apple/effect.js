// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 01 极简苹果开关（Minimalist Apple）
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


  // ================= 原片同源核心绘制逻辑（极简苹果开关） =================
  function drawBg_apple(c, s) {
    const on = clamp(evalSpringPos(s, 280, 26), 0, 1.06);
    const g = c.createRadialGradient(CX, CY - 140, 80, CX, CY, 980);
    g.addColorStop(0, mixColor([251, 251, 253], [238, 251, 243], clamp(on)));
    g.addColorStop(0.55, mixColor([241, 242, 246], [231, 243, 237], clamp(on)));
    g.addColorStop(1, mixColor([223, 226, 233], [214, 228, 222], clamp(on)));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (on > 0.01) {
      const glow = c.createRadialGradient(CX + 90, CY + 20, 40, CX + 60, CY + 20, 520);
      glow.addColorStop(0, `rgba(52, 199, 89, ${0.19 * clamp(on)})`);
      glow.addColorStop(0.5, `rgba(52, 199, 89, ${0.06 * clamp(on)})`);
      glow.addColorStop(1, 'rgba(52, 199, 89, 0)');
      c.fillStyle = glow;
      c.fillRect(0, 0, W, H);
    }
    const sheenX = lerp(240, 1200, (s.t * 0.24) % 1);
    const sg = c.createLinearGradient(sheenX - 240, 0, sheenX + 240, H);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.18)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sg;
    c.fillRect(0, 0, W, H);
  }

  function drawSw_apple(c, s) {
    const tw = 560, th = 280, tr = 140;
    const hasOverride = (s.overrideThumbPos !== undefined && s.overrideThumbPos !== null);
    const rawOn0 = hasOverride ? s.overrideThumbPos : evalSpringPos(s, 380, 25);
    const rawOn = rawOn0 * (1 - (s.recoil || 0));
    const onColorT = hasOverride ? 0 : smoothstep(0.05, 0.85, clamp(rawOn));
    const hitDt = s.lastSnapDt !== undefined ? s.lastSnapDt : s.snapDt;
    const hasHit = s.lastEventIdx !== undefined ? (s.lastEventIdx >= 0) : (s.snapDt > 0);
    const pressStretch = hasOverride
      ? (s.extraStretch || 0)
      : (s.pressP > 0 ? easeOutCubic(s.pressP) * 52 : (hasHit ? Math.max(0, Math.exp(-hitDt * 15) * 42) : 0) + Math.sin((s.recoil || 0) * Math.PI) * 32);
    const thumbH = 236;
    const thumbW = thumbH + pressStretch;
    const thumbX = lerp(-tw / 2 + 22, tw / 2 - 22 - thumbW, rawOn);
    const pressScale = hasOverride ? 1 : (s.pressP > 0 ? 1 - 0.018 * easeOutCubic(s.pressP) : (hasHit ? 1 + 0.016 * Math.exp(-hitDt * 13) * Math.sin(hitDt * 28) : 1));

    c.save();
    c.scale(pressScale, pressScale);

    c.save();
    c.shadowColor = onColorT > 0.3 ? `rgba(28, 150, 62, ${0.22 * onColorT + 0.08})` : 'rgba(20, 28, 45, 0.14)';
    c.shadowBlur = 48;
    c.shadowOffsetY = 24;
    roundRect(c, -tw / 2, -th / 2, tw, th, tr);
    const trackGrad = c.createLinearGradient(0, -th / 2, 0, th / 2);
    trackGrad.addColorStop(0, mixColor([206, 210, 218], [32, 184, 72], onColorT));
    trackGrad.addColorStop(0.55, mixColor([222, 225, 232], [52, 199, 89], onColorT));
    trackGrad.addColorStop(1, mixColor([231, 234, 240], [66, 214, 102], onColorT));
    c.fillStyle = trackGrad;
    c.fill();
    c.restore();

    c.save();
    roundRect(c, -tw / 2, -th / 2, tw, th, tr);
    c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.16)';
    c.lineWidth = 14;
    c.shadowColor = 'rgba(0,0,0,0.22)';
    c.shadowBlur = 22;
    c.shadowOffsetY = 8;
    roundRect(c, -tw / 2 - 4, -th / 2 - 4, tw + 8, th + 8, tr + 4);
    c.stroke();
    c.restore();

    roundRect(c, -tw / 2 + 1, -th / 2 + 1, tw - 2, th - 2, tr - 1);
    c.strokeStyle = 'rgba(255,255,255,0.68)';
    c.lineWidth = 2;
    c.stroke();

    c.save();
    c.globalAlpha = 0.55 * onColorT;
    c.fillStyle = '#FFFFFF';
    roundRect(c, -tw / 2 + 128, -32, 10, 64, 5);
    c.fill();
    c.globalAlpha = 0.34 * (1 - onColorT);
    c.strokeStyle = '#7A808D';
    c.lineWidth = 9;
    c.beginPath();
    c.arc(tw / 2 - 134, 0, 27, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    c.save();
    c.shadowColor = 'rgba(15, 22, 35, 0.24)';
    c.shadowBlur = 32;
    c.shadowOffsetY = 14;
    c.shadowOffsetX = lerp(4, -4, clamp(rawOn));
    roundRect(c, thumbX, -thumbH / 2, thumbW, thumbH, thumbH / 2);
    const knGrad = c.createLinearGradient(0, -thumbH / 2, 0, thumbH / 2);
    knGrad.addColorStop(0, '#FFFFFF');
    knGrad.addColorStop(0.72, '#F7F8FA');
    knGrad.addColorStop(1, '#E6E9F0');
    c.fillStyle = knGrad;
    c.fill();
    c.restore();

    c.save();
    roundRect(c, thumbX + 3, -thumbH / 2 + 3, thumbW - 6, thumbH - 6, (thumbH - 6) / 2);
    const rim = c.createLinearGradient(0, -thumbH / 2, 0, thumbH / 2);
    rim.addColorStop(0, 'rgba(255,255,255,0.98)');
    rim.addColorStop(0.35, 'rgba(255,255,255,0.12)');
    rim.addColorStop(1, 'rgba(0,0,0,0.06)');
    c.strokeStyle = rim;
    c.lineWidth = 3;
    c.stroke();
    c.restore();

    if (!s.mini && !hasOverride) drawTouchRipple(c, thumbX + thumbW * 0.5, 0, s.pressP, s.snapDt, 'rgba(52,199,89,0.72)');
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
    const kind = 'apple';
    const txt = '极简苹果';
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

  const CONFIG = {"id": "26-switch-apple", "kind": "apple", "order": "01", "name": "极简苹果开关", "shortTitle": "极简苹果", "enName": "Minimalist Apple", "dark": false, "duration": 2.15, "demoEvents": [{"press": 0.24, "snap": 0.349, "to": 1}, {"press": 0.7, "snap": 0.818, "to": 0}, {"press": 1.17, "snap": 1.286, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_apple(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_apple(c, s);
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
