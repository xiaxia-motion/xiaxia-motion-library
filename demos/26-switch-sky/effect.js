// 夏夏的AI灵感 · 第 26 期《一颗开关的 10 种性格》· 03 昼夜穹顶开关（Day / Night Sky）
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


  // ================= 原片同源核心绘制逻辑（昼夜穹顶开关） =================
  function drawBg_sky(c, s) {
    const night = evalSmoothState(s, 0.22, 0.20);
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, mixColor([142, 206, 255], [9, 14, 34], night));
    bg.addColorStop(0.55, mixColor([206, 234, 255], [16, 24, 56], night));
    bg.addColorStop(1, mixColor([238, 248, 255], [10, 14, 34], night));
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    if (night > 0.05) {
      const aur = c.createRadialGradient(CX + 180, 260, 40, CX + 120, 320, 620);
      aur.addColorStop(0, `rgba(98, 165, 255, ${0.22 * night})`);
      aur.addColorStop(0.5, `rgba(128, 92, 240, ${0.12 * night})`);
      aur.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = aur;
      c.fillRect(0, 0, W, H);

      for (let i = 0; i < 36; i++) {
        const sx = hash1(i * 19.3 + 2.1) * W;
        const sy = hash1(i * 7.7 + 5.3) * H * 0.78;
        const tw = 0.35 + 0.65 * Math.sin(s.t * (2.5 + hash1(i) * 3) + i) ** 2;
        c.beginPath();
        c.arc(sx, sy, 1.3 + hash1(i * 4.1) * 1.8, 0, Math.PI * 2);
        c.fillStyle = `rgba(220, 236, 255, ${0.55 * night * tw})`;
        c.fill();
      }
    }
  }

  function drawSw_sky(c, s) {
    const tw = 600, th = 286, tr = 143;
    const rawOn0 = evalSpringPos(s, 360, 23);
    const rec = s.recoil || 0;
    const rawOn = rawOn0 * (1 - rec);
    const night = evalSmoothState(s, 0.22, 0.20);
    const sunset = Math.sin(night * Math.PI);

    c.save();
    c.save();
    c.shadowColor = night > 0.5 ? 'rgba(4, 10, 28, 0.65)' : 'rgba(38, 102, 168, 0.25)';
    c.shadowBlur = 52;
    c.shadowOffsetY = 24;
    roundRect(c, -tw / 2 - 10, -th / 2 - 10, tw + 20, th + 20, tr + 10);
    const frameG = c.createLinearGradient(0, -th / 2, 0, th / 2);
    frameG.addColorStop(0, mixColor([255, 255, 255], [56, 72, 120], night));
    frameG.addColorStop(1, mixColor([206, 226, 246], [24, 34, 68], night));
    c.fillStyle = frameG;
    c.fill();
    c.restore();

    c.save();
    roundRect(c, -tw / 2, -th / 2, tw, th, tr);
    c.clip();

    const skyG = c.createLinearGradient(0, -th / 2, 0, th / 2);
    skyG.addColorStop(0, mixColor([44, 148, 246], [12, 22, 62], night));
    skyG.addColorStop(0.55, mixColor([112, 198, 255], [24, 42, 98], night));
    skyG.addColorStop(1, mixColor([178, 228, 255], [34, 58, 122], night));
    c.fillStyle = skyG;
    c.fillRect(-tw / 2, -th / 2, tw, th);

    if (sunset > 0.02) {
      const sunSetG = c.createLinearGradient(-tw / 2, th / 2, tw / 2, -th / 2);
      sunSetG.addColorStop(0, `rgba(255, 138, 72, ${0.42 * sunset})`);
      sunSetG.addColorStop(0.5, `rgba(232, 92, 148, ${0.32 * sunset})`);
      sunSetG.addColorStop(1, `rgba(82, 74, 186, ${0.28 * sunset})`);
      c.fillStyle = sunSetG;
      c.fillRect(-tw / 2, -th / 2, tw, th);
    }

    if (night > 0.15) {
      const starA = smoothstep(0.15, 0.85, night);
      const stars = [
        [-210, -78, 7], [-150, -34, 5], [-92, -88, 8], [-32, -46, 5], [-175, 42, 6],
        [-115, 68, 4.5], [-45, 22, 6.5], [14, -76, 5.5], [-235, 10, 4], [-68, -12, 4],
        [40, 56, 4.5], [-132, 12, 5.5], [22, -22, 4], [-18, 78, 5],
      ];
      for (let i = 0; i < stars.length; i++) {
        const [sx, sy, sr] = stars[i];
        const twk = 0.55 + 0.45 * Math.sin(s.t * 4.5 + i * 1.7);
        const dropY = lerp(-36, 0, starA);
        c.save();
        c.translate(sx, sy + dropY);
        c.scale(twk * starA, twk * starA);
        c.fillStyle = '#FFFDF0';
        c.beginPath();
        c.moveTo(0, -sr * 1.4);
        c.quadraticCurveTo(0, 0, sr * 1.4, 0);
        c.quadraticCurveTo(0, 0, 0, sr * 1.4);
        c.quadraticCurveTo(0, 0, -sr * 1.4, 0);
        c.quadraticCurveTo(0, 0, 0, -sr * 1.4);
        c.fill();
        c.restore();
      }

      const isFinalSkyNight = !s.events || (s.lastTo === 1 && s.lastEventIdx === s.events.length - 1);
      const mDt = s.events ? s.lastSnapDt : s.snapDt;
      if (isFinalSkyNight && mDt > 0.14 && mDt < 0.72) {
        const mu = (mDt - 0.14) / 0.58;
        const mx = lerp(-230, 10, easeOutCubic(mu));
        const my = lerp(-105, 18, easeOutCubic(mu));
        const mAlpha = Math.sin(mu * Math.PI);
        const mg = c.createLinearGradient(mx, my, mx - 88, my - 46);
        mg.addColorStop(0, `rgba(255, 255, 255, ${0.95 * mAlpha})`);
        mg.addColorStop(1, 'rgba(140, 210, 255, 0)');
        c.strokeStyle = mg;
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(mx, my);
        c.lineTo(mx - 88, my - 46);
        c.stroke();
      }
    }

    const cloudSink = easeInOutCubic(night) * 210;
    const cloudDrift = Math.sin(s.t * 0.9) * 14;
    if (cloudSink < 205) {
      c.save();
      c.translate(cloudDrift * 0.6, cloudSink * 0.85);
      c.fillStyle = 'rgba(255,255,255,0.48)';
      const backClouds = [[20, 105, 86], [115, 92, 98], [218, 65, 104], [-75, 118, 76], [285, 15, 90]];
      c.beginPath();
      for (const [cx0, cy0, cr0] of backClouds) { c.moveTo(cx0 + cr0, cy0); c.arc(cx0, cy0, cr0, 0, Math.PI * 2); }
      c.fill();
      c.restore();

      c.save();
      c.translate(cloudDrift, cloudSink);
      c.fillStyle = 'rgba(255,255,255,0.95)';
      const frontClouds = [[-40, 138, 78], [55, 128, 86], [155, 118, 92], [248, 82, 96], [295, 38, 78]];
      c.beginPath();
      for (const [cx0, cy0, cr0] of frontClouds) { c.moveTo(cx0 + cr0, cy0); c.arc(cx0, cy0, cr0, 0, Math.PI * 2); }
      c.fill();
      c.restore();
    }

    const orbR = 112;
    const orbX = lerp(-tw / 2 + 143, tw / 2 - 143, rawOn);
    const pressBump = s.pressP > 0 ? easeOutCubic(s.pressP) * 16 * (s.pressDir || 1) : 0;

    for (let k = 3; k >= 1; k--) {
      c.beginPath();
      c.arc(orbX + pressBump, 0, orbR + k * 42, 0, Math.PI * 2);
      c.fillStyle = night > 0.5
        ? `rgba(170, 206, 255, ${0.06 * (4 - k) * night})`
        : `rgba(255, 245, 200, ${0.09 * (4 - k) * (1 - night)})`;
      c.fill();
    }

    c.save();
    c.translate(orbX + pressBump, 0);
    c.shadowColor = night > 0.5 ? 'rgba(130, 185, 255, 0.45)' : 'rgba(255, 188, 42, 0.55)';
    c.shadowBlur = 32;
    c.beginPath();
    c.arc(0, 0, orbR, 0, Math.PI * 2);
    const orbG = c.createRadialGradient(-30, -32, 12, 0, 0, orbR);
    orbG.addColorStop(0, mixColor([255, 246, 178], [248, 250, 255], night));
    orbG.addColorStop(0.6, mixColor([255, 206, 62], [218, 224, 238], night));
    orbG.addColorStop(1, mixColor([242, 152, 24], [154, 166, 192], night));
    c.fillStyle = orbG;
    c.fill();
    c.shadowBlur = 0;

    c.save();
    c.beginPath();
    c.arc(0, 0, orbR, 0, Math.PI * 2);
    c.clip();
    if (night > 0.1) {
      const ca = smoothstep(0.15, 0.85, night);
      const rollShift = lerp(110, 0, ca);
      const craters = [[-28, -22, 22], [28, 18, 30], [-14, 42, 14], [34, -38, 13], [-52, 18, 11]];
      for (const [cx1, cy1, cr1] of craters) {
        c.beginPath(); c.arc(cx1 + rollShift, cy1, cr1, 0, Math.PI * 2);
        c.fillStyle = `rgba(132, 145, 174, ${0.46 * ca})`; c.fill();
        c.beginPath(); c.arc(cx1 + rollShift + 2.5, cy1 + 2.5, cr1 * 0.86, 0, Math.PI * 2);
        c.fillStyle = `rgba(182, 192, 214, ${0.28 * ca})`; c.fill();
      }
    }
    c.restore();

    if (!s.mini) drawTouchRipple(c, 0, 0, s.pressP, s.snapDt, night > 0.5 ? 'rgba(180,215,255,0.85)' : 'rgba(255,220,90,0.85)');
    c.restore();

    c.strokeStyle = 'rgba(0,0,0,0.22)';
    c.lineWidth = 18;
    c.shadowColor = 'rgba(0,0,0,0.34)';
    c.shadowBlur = 24;
    c.shadowOffsetY = 10;
    roundRect(c, -tw / 2 - 4, -th / 2 - 4, tw + 8, th + 8, tr + 4);
    c.stroke();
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
    const kind = 'sky';
    const txt = '昼夜穹顶';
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

  const CONFIG = {"id": "26-switch-sky", "kind": "sky", "order": "03", "name": "昼夜穹顶开关", "shortTitle": "昼夜穹顶", "enName": "Day / Night Sky", "dark": false, "duration": 2.15, "demoEvents": [{"press": 0.33, "snap": 0.469, "to": 1}, {"press": 0.8, "snap": 0.938, "to": 0}, {"press": 1.27, "snap": 1.406, "to": 1}]};

  window.SwitchEffect = {
    config: CONFIG,
    render(c, s, rig) {
      const r = rig || { zoom: 1, shakeX: 0, shakeY: 0, rot: 0 };
      drawBg_sky(c, s);
      c.save();
      c.translate(CX + r.shakeX, CY + r.shakeY);
      if (r.rot) c.rotate(r.rot);
      c.scale(r.zoom, r.zoom);
      drawSw_sky(c, s);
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
