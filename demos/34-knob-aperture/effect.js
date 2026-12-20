// 光圈收放 · 10种旋钮UI · 夏夏的AI灵感 · MIT
// XiaxiaKnobs.aperture.mount(canvas, options) 绑定交互。draw 绘制数值，demo 按时间演示。
(() => {
  const cfg = { "colors": { "3": ["#203956", "#070d1d"] }, "names": { "2": "光圈收放" }, "headY": 968, "at": { "3": 8, "4": 12 } };
  let manual = null;
  let DPR = 1;
  const W = 1440;
  const H = 1080;
  const CX = W / 2;
  const CY = H / 2;
  const BPM = 128;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const TAU = Math.PI * 2;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const FONT_NUM = '"SF Pro Display", "Helvetica Neue", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", monospace';
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, m) => (a % m + m) % m;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutBack = (t, s = 1.45) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
  const mixRGB = (a, b, t) => [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;
  function linearGrad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }
  function haze(c, x, y, rx, ry, col, a) {
    if (a <= 2e-3 || rx <= 0 || ry <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgb(col, a));
    g.addColorStop(0.28, rgb(col, a * 0.56));
    g.addColorStop(0.64, rgb(col, a * 0.16));
    g.addColorStop(1, rgb(col, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function uiText(c, str, x, y, size, color, weight = 500, align = "center", fam = FONT_CN) {
    c.save();
    c.font = `${weight} ${size}px ${fam}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(str, x, y);
    c.restore();
  }
  const grainPattern = (() => {
    const g = document.createElement("canvas");
    g.width = 160;
    g.height = 160;
    const gc = g.getContext("2d");
    const img = gc.createImageData(160, 160);
    let seed = 418927;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = seed * 1664525 + 1013904223 >>> 0;
      const bv = seed >>> 24 & 255, d = bv > 128 ? 255 : 0;
      img.data[i] = d;
      img.data[i + 1] = d;
      img.data[i + 2] = d;
      img.data[i + 3] = Math.round((seed >>> 16 & 15) * 0.52);
    }
    gc.putImageData(img, 0, 0);
    return gc.createPattern(g, "repeat");
  })();
  const X = CX;
  const Y = 481;
  const P = Math.PI;
  const S = smoothstep;
  const L = lerp;
  const Ht = springHit;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
  const txt = uiText;
  const nn = (v) => String(v).padStart(2, "0");
  const pulse = (t, x, up = 0.1, down = 0.19) => S(x - up, x, t) * (1 - S(x, x + down, t));
  const zpos = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
  function dot(c, x, y, r, f, s, l = 1) {
    if (r <= 5e-3) return;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    draw(c, f, s, l);
  }
  function draw(c, f, s, l = 1) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s && l > 0) {
      c.strokeStyle = s;
      c.lineWidth = l;
      c.stroke();
    }
  }
  function arc(c, x, y, r, a, b, col, l = 3, cap2 = "round") {
    if (r <= 0 || b <= a || l <= 1e-3) return;
    c.save();
    c.lineCap = cap2;
    c.beginPath();
    c.arc(x, y, r, a, b);
    draw(c, null, col, l);
    c.restore();
  }
  function path(c, pts, closed = false) {
    c.beginPath();
    pts.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p));
    if (closed) c.closePath();
  }
  function line(c, pts, col, l = 3, cap2 = "round") {
    if (l < 1e-3) return;
    c.save();
    c.lineCap = cap2;
    c.lineJoin = "round";
    path(c, pts);
    draw(c, null, col, l);
    c.restore();
  }
  function paint(c, f) {
    c.fillStyle = f;
    c.fillRect(0, 0, W, H);
  }
  function spot(c, a, b, x = X, y = Y, r = 1030) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    paint(c, g);
  }
  function grain(c, f = 0.33) {
    c.save();
    c.globalAlpha *= f;
    paint(c, grainPattern);
    c.restore();
  }
  function over(c, a, fn) {
    if (a < 1e-3) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }
  function place(c, x, y, k, a, fn, sy = k) {
    if (Math.abs(k) < 1e-4 || Math.abs(sy) < 1e-4) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, sy);
    fn();
    c.restore();
  }
  function bg(c, i, p) {
    const arr = cfg.colors[i];
    spot(c, arr[0], arr[1]);
    backdrop(c, i, p);
    grain(c, 0.37);
  }
  function cap(c, i, p, alpha = 1) {
    if (i < 1 || i > 10 || alpha < 2e-3) return;
    const dark = isDark(i, p), fg = dark ? "#fafbfd" : "#171b26";
    const name = names[i - 1], w = 70 * name.length + 148;
    over(c, alpha, () => {
      c.translate(X - w / 2, cfg.headY + 17 * (1 - alpha));
      txt(c, nn(i), 40, 1, 69, fg, 710, "center", FONT_NUM);
      line(c, [[113, -29], [113, 29]], dark ? "#ffffff80" : "#22253066", 3);
      txt(c, name, 148, -1, 70, fg, 670, "left");
    });
  }
  function getKnob03FStop(lt) {
    if (manual) return manual.state;
    const p = clamp(lt / BAR);
    if (p < 0.25) return lerp(0, 3, easeOutBack(clamp((p - 0.04) / 0.18), 1.1));
    if (p < 0.56) return lerp(3, 6, easeOutBack(clamp((p - 0.28) / 0.22), 1.15));
    return lerp(6, 0, easeOutCubic(clamp((p - 0.62) / 0.3)));
  }
  function drawKN03_Aperture(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const fIdx = clamp(getKnob03FStop(lt), 0, 6);
    const stops = ["1.4", "2", "2.8", "4", "5.6", "8", "11"];
    const open = lerp(0.93, 0.115, fIdx / 6);
    const ringAng = -fIdx * 0.27;
    c.save();
    haze(c, 0, 0, 195, 195, [156, 154, 178], 0.09 * open);
    c.save();
    c.shadowColor = "rgba(0,0,0,0.84)";
    c.shadowBlur = 24;
    c.shadowOffsetY = 10;
    c.beginPath();
    c.arc(0, 0, 124, 0, TAU);
    const barG = c.createConicGradient(-Math.PI * 0.72, 0, 0);
    barG.addColorStop(0, "#5A5C63");
    barG.addColorStop(0.2, "#1D1E23");
    barG.addColorStop(0.45, "#46484E");
    barG.addColorStop(0.72, "#141519");
    barG.addColorStop(1, "#5A5C63");
    c.fillStyle = barG;
    c.fill();
    c.restore();
    c.beginPath();
    c.arc(0, 0, 123.5, 0, TAU);
    c.strokeStyle = "rgba(240,238,232,0.22)";
    c.lineWidth = 1.1;
    c.stroke();
    c.save();
    c.rotate(ringAng);
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU;
      c.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.65)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(Math.cos(a) * 117, Math.sin(a) * 117);
      c.lineTo(Math.cos(a) * 124, Math.sin(a) * 124);
      c.stroke();
    }
    c.beginPath();
    c.arc(0, 0, 114, 0, TAU);
    c.fillStyle = "#15161A";
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.12)";
    c.lineWidth = 1;
    c.stroke();
    for (let i = 0; i < stops.length; i++) {
      const a = -Math.PI / 2 + i * 0.27;
      c.save();
      c.rotate(a + Math.PI / 2);
      c.strokeStyle = i === 0 ? "#D4B47C" : "rgba(242,240,234,0.68)";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(0, -112);
      c.lineTo(0, -106);
      c.stroke();
      if (!mini) {
        uiText(c, stops[i], 0, -96, 11.5, i === 0 ? "#E8CFA0" : "#ECEAE2", 600, "center", FONT_MONO);
      }
      c.restore();
    }
    c.restore();
    c.beginPath();
    c.arc(0, -118, 3.6, 0, TAU);
    c.fillStyle = "#C2342C";
    c.fill();
    c.beginPath();
    c.arc(-1, -119, 1.1, 0, TAU);
    c.fillStyle = "rgba(255,220,215,0.75)";
    c.fill();
    const R_OPT = 80;
    c.beginPath();
    c.arc(0, 0, R_OPT + 5, 0, TAU);
    c.fillStyle = linearGrad(c, -85, -85, 85, 85, [[0, "#3C3E44"], [0.5, "#121316"], [1, "#2C2E33"]]);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, R_OPT, 0, TAU);
    c.clip();
    const glassG = c.createRadialGradient(-20, -24, 6, 0, 0, R_OPT);
    glassG.addColorStop(0, "#26345c");
    glassG.addColorStop(0.45, "#17223d");
    glassG.addColorStop(0.82, "#0c1633");
    glassG.addColorStop(1, "#040508");
    c.fillStyle = glassG;
    c.fillRect(-R_OPT, -R_OPT, R_OPT * 2, R_OPT * 2);
    c.save();
    c.rotate(-0.55 + ringAng * 0.15);
    const arcG = c.createLinearGradient(-46, -50, 18, 22);
    arcG.addColorStop(0, `rgba(174,190,232,${0.26 * open + 0.06})`);
    arcG.addColorStop(0.5, `rgba(218,186,144,${0.16 * open + 0.04})`);
    arcG.addColorStop(1, "rgba(174,190,232,0)");
    c.beginPath();
    c.ellipse(-18, -24, 34, 15, -0.4, 0, TAU);
    c.fillStyle = arcG;
    c.fill();
    c.beginPath();
    c.ellipse(24, 28, 16, 7, -0.4, 0, TAU);
    c.fillStyle = `rgba(196,178,220,${0.18 * open + 0.04})`;
    c.fill();
    c.restore();
    const flux = clamp((open - 0.15) / 0.71);
    haze(c, -12 + 20 * flux, -6, 71, 72, [63, 143, 255], 0.126 + 0.52 * flux);
    haze(c, 28, 26, 31, 23, [111, 247, 203], 0.75 * flux);
    arc(c, 0, 0, 54, -2.65 + 0.22 * flux, -1.19 + 0.22 * flux, "#71d8f2ad", 2.7);
    dot(c, -21 - 9 * flux, -20, 5.2, "#f5feff95");
    const N_BLADES = 9;
    const stepA = TAU / N_BLADES;
    const rHole = lerp(12, R_OPT - 2, open);
    const irisRot = (1 - open) * 0.62 - Math.PI / 2;
    for (let i = 0; i < N_BLADES; i++) {
      let rayToRim2 = function(px, py, dx, dy, R) {
        const b = 2 * (px * dx + py * dy);
        const cc = px * px + py * py - R * R;
        const disc = Math.max(0, b * b - 4 * cc);
        const s = (-b + Math.sqrt(disc)) * 0.5;
        return [px + dx * s, py + dy * s];
      };
      var rayToRim = rayToRim2;
      const a0 = irisRot + i * stepA;
      const a1 = irisRot + (i + 1) * stepA;
      const v0x = Math.cos(a0) * rHole, v0y = Math.sin(a0) * rHole;
      const v1x = Math.cos(a1) * rHole, v1y = Math.sin(a1) * rHole;
      const aPrev = irisRot + (i - 1) * stepA;
      const vpX = Math.cos(aPrev) * rHole, vpY = Math.sin(aPrev) * rHole;
      let d1x = v1x - v0x, d1y = v1y - v0y;
      const l1 = Math.hypot(d1x, d1y) || 1;
      d1x /= l1;
      d1y /= l1;
      let d0x = v0x - vpX, d0y = v0y - vpY;
      const l0 = Math.hypot(d0x, d0y) || 1;
      d0x /= l0;
      d0y /= l0;
      const [e1x, e1y] = rayToRim2(v1x, v1y, d1x, d1y, R_OPT + 3);
      const [e0x, e0y] = rayToRim2(v0x, v0y, d0x, d0y, R_OPT + 3);
      const angE0 = Math.atan2(e0y, e0x), angE1 = Math.atan2(e1y, e1x);
      c.beginPath();
      c.moveTo(v0x, v0y);
      c.lineTo(v1x, v1y);
      c.lineTo(e1x, e1y);
      c.arc(0, 0, R_OPT + 3, angE1, angE0, true);
      c.closePath();
      const midA = (a0 + a1) * 0.5;
      const shade = 0.5 + 0.5 * Math.cos(midA + 0.72);
      const cHi = mixRGB([55, 58, 68], [128, 137, 150], shade);
      const cLo = mixRGB([16, 17, 21], [28, 30, 35], shade);
      c.fillStyle = linearGrad(c, v0x, v0y, e1x, e1y, [[0, `rgb(${cHi})`], [1, `rgb(${cLo})`]]);
      c.fill();
      c.strokeStyle = "rgba(232,230,224,0.62)";
      c.lineWidth = 1.05;
      c.stroke();
    }
    c.beginPath();
    c.arc(0, 0, R_OPT - 0.8, 0, TAU);
    c.strokeStyle = "rgba(255,255,255,0.14)";
    c.lineWidth = 1.2;
    c.stroke();
    c.restore();
    if (!mini) {
      const curStop = stops[Math.round(fIdx)];
      uiText(c, `f/${curStop}`, 0, 143, 21, "#f7ebd7", 600, "center", FONT_MONO);
    }
    c.restore();
  }
  const isDark = (i) => [1, 3, 6, 7, 9].includes(i);
  function backdrop(c, i, p) {
    if ([1, 3, 9].includes(i)) {
      for (let k = 0; k < 4; k++) {
        const r = 462 + 66 * k;
        const a = sweep(i, p) * 0.55 + 0.45 * k;
        arc(c, X, Y, r, a, a + 4.58, i === 9 ? "#ecaa5520" : "#a2b7ef13", 1.78);
        dot(c, ...zpos(X, Y, r, a), 4, i === 9 ? "#f4b57170" : "#deeaff35");
      }
      if (i === 3) haze(c, X, Y, 806, 714, [58, 160, 254], 0.09 + 0.28 * (1 - getKnob03FStop(p * BAR) / 6));
    }
  }
  function sweep(i, p) {
    return p;
  }
  const centerY = (i) => Y + [0, 44, 0, -36, -10, 1, 0, 0, -33, -34, -5][i];
  function zoomK(i, p, mini = false) {
    const z = [0, 2.777, 3.04, 2.87, 3.137, 2.965, 3.059, 3.03, 2.9, 2.92, 2.966][i];
    let k = 1 + 0.027 * S(0.024, 0.91, p);
    if (i === 3) k += 0.029 * pulse(p, 0.48, 0.171, 0.208);
    return z * (mini ? 1 : k);
  }
  const spec = { "n": 3, "key": "aperture", "name": "光圈收放", "initial": 0.5, "steps": 6, "arc": -1.62, "offset": [0, 0] };
  const drawMaterial = drawKN03_Aperture;
  function originalValue(p) {
    const s = getKnob03FStop(p * BAR);
    return clamp(s / 6);
  }
  /*! 单个旋钮只依赖 Canvas 2D。演示沿用原片时间曲线，交互根据角位移与松手速度更新。 */
  const number = spec.n;
  const steps = spec.steps;
  const zero = spec.initial;
  const circular = number === 8 || number === 9;
  const finite = (x, fallback = zero) => Number.isFinite(x) ? x : fallback;
  const apertures = ["1.4", "2", "2.8", "4", "5.6", "8", "11"];
  const snapped = [1, 3, 4, 6].includes(number);
  const normal = (x) => snapped ? Math.round(clamp(finite(x)) * steps) / steps : clamp(finite(x));
  const displayAngle = (v) => Math.round(v * 360) % 360;
  function caption(x) {
    const v = normal(x);
    switch (number) {
      case 1:
        return 1 + Math.round(v * 9) + " 档";
      case 2:
        return Math.round((v - 0.5) * 4.72 * 180 / P) + "°";
      case 3:
        return "f/" + apertures[Math.round(v * 6)];
      case 4:
        return 1 + Math.round(v * 3) + " / 4";
      case 5:
        return v >= 0.99999 ? "扭蛋落下" : Math.round(360 * v) + "°";
      case 6:
        return Math.round(16 + v * 14) + "°C";
      case 7:
        return "增益 " + Math.round(v * 100) + "%";
      case 8:
      case 9:
        return displayAngle(v) + "°";
      case 10:
        return v >= 0.99999 ? "100% · 锁定" : Math.round(100 * v) + "%";
    }
  }
  function materialInput(v, h = {}) {
    const age = h.age ?? 2, speed = h.speed || 0, d = h.dir || 0, rel = h.release ?? 2;
    const ripple = Ht(age, 38, 15) * d;
    const input = { value: v, reverse: speed < 0, tug: h.tug || 0 };
    const hit = Math.exp(-age * 14), grip = clamp(Math.abs(speed) * 0.57);
    let p = 0.5;
    switch (number) {
      case 1:
        input.state = { val: clamp(1 + 9 * v + 0.13 * ripple, 1, 10), snapPulse: hit, hit: age };
        break;
      case 2:
        p = clamp(rel / 1.875);
        input.state = { angle: (v - 0.5) * 4.72, wobble: input.tug * Ht(rel, 30, 9.5), stretch: h.down ? (v - 0.5) * 2.4 : 0, squeeze: h.down ? 0.35 * Math.abs(v - 0.5) : Math.exp(-rel * 23) };
        break;
      case 3:
        input.state = clamp(v * 6 + 0.1 * ripple, 0, 6);
        break;
      case 4:
        input.state = { step: 3 * v + 0.14 * ripple, shake: ripple, maxPop: v === 1 ? 1 + 0.11 * ripple : 0 };
        break;
      case 5:
        input.tension = grip;
        p = v < 1 ? 0.544 * v : Math.min(1, 0.545 + rel / 2.34375);
        break;
      case 6:
        input.state = { f: v, temp: 16 + 14 * v, theta: L(-2.38, 2.38, v) + 0.063 * ripple, energy: ripple };
        break;
      case 7:
        input.state = { gain: v, vu: clamp((h.needle ?? v) + 0.14 * Ht(age, 25, 8) * d, 0.06, 1.04) };
        break;
      case 8:
        input.state = { ang: v * TAU, omega: Math.abs(speed) * 0.89, brakePulse: h.down ? 0 : hit };
        break;
      case 9:
        input.state = { ang: v * TAU, rpm: speed * 60, scratch: clamp(Math.abs(speed - 5 / 9) * 1.2) * Number(!!h.down) };
        break;
      case 10:
        p = v >= 1 ? clamp(0.758 + age * 0.43) : 0.12 + 0.61 * v;
        input.state = { power: v, crownAng: (v - 0.1) / 0.9 * 1.5 * P + 0.052 * ripple, windVel: grip, pawlLift: 0.39 * S(0.96, 1, v), releaseU: 0 };
    }
    return { input, p };
  }
  function renderFrame(canvas, p, input, opts = {}) {
    const c = canvas.getContext("2d"), ratio = Math.min(canvas.width / W, canvas.height / H);
    if (!ratio) return;
    c.save();
    try {
      DPR = ratio;
      manual = input;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(ratio, 0, 0, ratio, (canvas.width - W * ratio) / 2, (canvas.height - H * ratio) / 2);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      if (!opts.transparent) bg(c, number, p);
      const k = zoomK(number, p, !!input);
      place(c, X, centerY(number), k, 0, () => drawMaterial(c, p * BAR, { mini: false }));
      if (opts.labels !== false) cap(c, number, p);
    } finally {
      manual = null;
      DPR = 1;
      c.restore();
    }
  }
  function demo(canvas, progress, opts) {
    const p = clamp(finite(progress, 0));
    renderFrame(canvas, p, null, opts);
    return originalValue(p);
  }
  function drawValue(canvas, v, opts) {
    const { input, p } = materialInput(normal(v));
    renderFrame(canvas, p, input, opts);
  }
  const mounted = new WeakMap();
  function mount(canvas, opts = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("请提供一个 canvas 元素");
    mounted.get(canvas)?.destroy();
    const reduced = opts.reducedMotion ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
    const listeners = [], oldTouch = canvas.style.touchAction;
    const attrs = ["role", "tabindex", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext", "aria-orientation"].map((k) => [k, canvas.getAttribute(k)]);
    const listen = (el, k, fn) => {
      el.addEventListener(k, fn);
      listeners.push(() => el.removeEventListener(k, fn));
    };
    canvas.style.touchAction = "none";
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "slider");
    canvas.setAttribute("aria-label", opts.label || spec.name);
    canvas.setAttribute("aria-valuemin", "0");
    canvas.setAttribute("aria-valuemax", "100");
    canvas.setAttribute("aria-orientation", "horizontal");
    let active = opts.active !== false, disposed = false, frame = 0, last = 0;
    let pointer = null, start, prev, dragging = false, linear = false, position = 0, hold = 0, lastMove = 0;
    let v = normal(opts.value), coast = false, motor = false, strain = false, count = 0;
    const h = { speed: 0, needle: v, age: 2, release: 2, down: false, tug: 0, dir: 0 };
    function speak(kind, weight = 1) {
      opts.onSound?.(kind, v, weight, h.dir);
    }
    function accessible() {
      canvas.setAttribute("aria-valuenow", String(Math.round(v * 1e4) / 100));
      canvas.setAttribute("aria-valuetext", caption(v));
    }
    function paint2() {
      if (!active || disposed) return;
      const { input, p } = materialInput(v, h);
      renderFrame(canvas, p, input, opts);
    }
    function request() {
      if (active && !document.hidden && !disposed && !frame) frame = requestAnimationFrame(animate);
    }
    function change(x, live = true) {
      const next = normal(x);
      if (Math.abs(v - next) < 1e-8) return;
      const old = v;
      v = next;
      if (live) {
        h.dir = Math.sign(next - old);
        h.age = reduced ? 2 : 0;
        const density = number === 10 ? 21 : number === 5 ? 8 : Math.min(steps, 24);
        if (Math.round(old * density) !== Math.round(v * density)) speak("step", 0.62);
        if (number === 5 && v === 1) {
          h.release = reduced ? 2 : 0;
          count = 0;
          speak("drop");
        }
        if (number === 10 && v === 1) speak("lock");
      }
      accessible();
      opts.onInput?.(v);
    }
    function animate(ms) {
      frame = 0;
      if (!active || disposed || document.hidden) return;
      const dt = last ? clamp((ms - last) / 1e3, 0, 0.05) : 1 / 60;
      last = ms;
      h.age += dt;
      h.release += dt;
      if (h.down && ms - lastMove > 55) h.speed *= Math.exp(-dt * 24);
      if (number === 7) h.needle = L(h.needle, v, 1 - Math.exp(-(v > h.needle ? 25 : 10) * dt));
      if (coast) {
        const decay = Math.exp(-2.26 * dt);
        change(mod(v + h.speed * (1 - decay) / 2.26, 1), false);
        h.speed *= decay;
        if (Math.abs(h.speed) < 0.014) {
          coast = false;
          h.speed = 0;
          h.age = 0;
          change(mod(Math.round(v * steps) / steps, 1), false);
          speak("lock", 0.56);
          opts.onChange?.(v);
        }
      }
      if (motor) {
        h.speed = L(h.speed, 5 / 9, 1 - Math.exp(-dt * 12));
        change(mod(v + dt * h.speed, 1), false);
      }
      if (strain) {
        const t = h.release;
        change(0.5 + h.tug / 4.72 * Math.exp(-10.45 * t) * (cos(24 * t) + 0.4354 * sin(24 * t)), false);
        if (t > 0.65) {
          strain = false;
          change(0.5, false);
          opts.onChange?.(v);
        }
      }
      if (number === 5 && v === 1 && count < 2) {
        const times = [0.711, 0.834];
        while (count < 2 && h.release >= (times[count] - 0.545) * 2.34375) {
          if (!reduced) speak("bounce", count === 0 ? 1 : 0.56);
          count++;
        }
      }
      if (!h.down && !coast && !motor) h.speed *= Math.exp(-dt * 16);
      paint2();
      if (motor || coast || strain || h.age < 0.85 || h.release < 1.14 || Math.abs(h.speed) > 8e-3 || Math.abs(v - h.needle) > 5e-4 && number === 7) request();
      else last = 0;
    }
    function cancelMotion() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      coast = motor = strain = false;
      h.speed = 0;
    }
    function dropPointer() {
      const id = pointer;
      pointer = null;
      h.down = false;
      if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    function reset(value = zero) {
      dropPointer();
      cancelMotion();
      v = position = normal(value);
      Object.assign(h, { age: 2, release: 2, dir: 0, tug: 0, needle: v });
      count = 2;
      accessible();
      paint2();
    }
    function activate() {
      if (active || disposed) return;
      active = true;
      opts.onActivate?.();
      paint2();
    }
    function coordinate(e) {
      const box = canvas.getBoundingClientRect(), w = canvas.width, h2 = canvas.height;
      const k = Math.min(w / W, h2 / H), z = zoomK(number, 0.5, true);
      const x = ((e.clientX - box.left) / box.width * w - (w - k * W) / 2) / k - X - z * spec.offset[0];
      const y = ((e.clientY - box.top) / box.height * h2 - (h2 - k * H) / 2) / k - centerY(number) - z * spec.offset[1];
      return { x, y, a: Math.atan2(y, x), r: Math.hypot(x, y), t: e.timeStamp };
    }
    function move(e) {
      if (e.pointerId !== pointer) return;
      const pt = coordinate(e);
      if (!dragging && Math.hypot(pt.x - start.x, pt.y - start.y) < 7) return;
      dragging = true;
      const dt = clamp((pt.t - prev.t) / 1e3, 1 / 180, 0.1);
      const deltaAngle = Math.atan2(sin(pt.a - prev.a), cos(pt.a - prev.a));
      const increment = linear ? (pt.x - prev.x - (pt.y - prev.y)) / 700 : pt.r < 44 || prev.r < 44 ? 0 : deltaAngle / spec.arc;
      prev = pt;
      if (Math.abs(increment) < 1e-6) return;
      const old = position;
      position = circular ? mod(position + increment, 1) : clamp(position + increment);
      if (number === 5 && v === 1) position = 1;
      h.speed = L(h.speed, clamp((circular ? increment : position - old) / dt, -7, 7), 0.62);
      lastMove = performance.now();
      change(position);
      paint2();
      request();
    }
    function tap(pt) {
      const angle = Math.atan2(sin(pt.a + P / 2), cos(pt.a + P / 2));
      if (number === 5) {
        change(1);
        return;
      }
      if (number === 10) {
        change(v < 0.399 ? 0.4 : v < 0.709 ? 0.71 : v < 0.999 ? 1 : 0.1);
        return;
      }
      if (number === 2) {
        change(pt.x < 0 ? 0.145 : 0.855);
        return;
      }
      if (number === 8) {
        h.speed = (pt.x < 0 ? -1 : 1) * 4;
        change(mod(v + h.speed * 0.012, 1));
        return;
      }
      if (number === 9) {
        motor = !hold && !reduced;
        h.speed = motor ? 5 / 9 : 0;
        return;
      }
      if (pt.r < 75) change(v >= 1 ? 0 : v + 1 / steps);
      else if (number === 3) change(v >= 1 ? 0 : v + 1 / steps);
      else change(0.5 + angle / spec.arc);
    }
    function finish(cancelled = false) {
      if (number === 2) {
        h.tug = (v - 0.5) * 4.72;
        h.release = reduced ? 2 : 0;
        if (reduced) change(0.5, false);
        else strain = true;
        speak("elastic", 0.72);
      }
      if (number === 8 && !reduced && !cancelled && Math.abs(h.speed) > 0.035) coast = true;
      if (number === 9 && dragging && !reduced && !cancelled) motor = true;
      if (!motor && !coast) h.speed = 0;
      if (!strain && !coast) opts.onChange?.(v);
      paint2();
      request();
    }
    listen(canvas, "pointerdown", (e) => {
      if (e.button !== 0 || pointer !== null || !e.isPrimary) return;
      e.preventDefault();
      activate();
      hold = motor;
      cancelMotion();
      canvas.focus({ preventScroll: true });
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      start = prev = coordinate(e);
      linear = start.r < 108;
      lastMove = performance.now();
      dragging = false;
      h.down = true;
      h.tug = 0;
      if (number === 5 && v >= 0.99999) change(0);
      position = v;
      speak("press", 0.52);
      paint2();
    });
    listen(canvas, "pointermove", move);
    function release(e) {
      if (e.pointerId !== pointer) return;
      const cancelled = e.type !== "pointerup";
      if (!cancelled) move(e);
      if (number === 8 && performance.now() - lastMove > 110) h.speed = 0;
      dropPointer();
      if (!dragging && !cancelled) tap(start);
      finish(cancelled);
    }
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) listen(canvas, ev, release);
    listen(canvas, "keydown", (e) => {
      const jump = Math.max(1, Math.round(steps / 10)) / steps;
      const step = e.shiftKey ? jump : 1 / steps;
      const keys = { ArrowLeft: -step, ArrowRight: step, ArrowUp: step, ArrowDown: -step, PageUp: jump, PageDown: -jump };
      if (!Object.prototype.hasOwnProperty.call(keys, e.key) && !["Home", "End", " ", "Enter"].includes(e.key)) return;
      e.preventDefault();
      activate();
      hold = motor;
      dropPointer();
      cancelMotion();
      dragging = false;
      if (e.key === " " || e.key === "Enter") {
        tap({ x: 1, y: 0, r: 0, a: 0 });
        finish();
        return;
      }
      let next = e.key === "Home" ? 0 : e.key === "End" ? 1 : v + keys[e.key];
      if (number === 5 && v === 1 && next > 1) next = 1 / steps;
      change(circular && next !== 1 ? mod(next, 1) : next);
      if (number === 2 && !reduced) {
        h.down = true;
        paint2();
        return;
      }
      finish();
    });
    listen(canvas, "keyup", (e) => {
      if (number === 2 && h.down && pointer === null && /^(Arrow|Page|Home|End)/.test(e.key)) {
        h.down = false;
        finish();
      }
    });
    listen(canvas, "blur", () => {
      if (h.down && pointer === null) {
        h.down = false;
        finish();
      }
    });
    listen(document, "visibilitychange", () => {
      last = 0;
      if (!document.hidden) request();
    });
    const api = {
      get active() {
        return active;
      },
      get value() {
        return v;
      },
      set value(x) {
        activate();
        reset(x);
      },
      get description() {
        return caption(v);
      },
      draw: paint2,
      reset,
      activate,
      pause() {
        dropPointer();
        cancelMotion();
        active = false;
      },
      destroy() {
        api.pause();
        disposed = true;
        listeners.forEach((f) => f());
        mounted.delete(canvas);
        canvas.style.touchAction = oldTouch;
        for (const [k, old] of attrs) {
          if (old === null) canvas.removeAttribute(k);
          else canvas.setAttribute(k, old);
        }
      }
    };
    mounted.set(canvas, api);
    accessible();
    paint2();
    return api;
  }
  window.XiaxiaKnobs = window.XiaxiaKnobs || {};
  window.XiaxiaKnobs[spec.key] = Object.freeze({ mount, draw: drawValue, demo, caption });
})();
