// 复古音响 · 10种旋钮UI · 夏夏的AI灵感 · MIT
// XiaxiaKnobs.amplifier.mount(canvas, options) 绑定交互。draw 绘制数值，demo 按时间演示。
(() => {
  const cfg = { "colors": { "7": ["#472816", "#100b09"] }, "names": { "6": "复古音响" }, "headY": 968, "at": { "7": 25, "8": 29 } };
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
  const easeOutBack = (t, s = 1.45) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;
  function roundPath(c, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.roundRect(x, y, w, h, rr);
  }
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
  function traceGear(c, rOuter, rInner, teeth) {
    c.beginPath();
    const step = TAU / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.68;
      const a4 = a0 + step * 0.82;
      if (i === 0) c.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      else c.lineTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      c.lineTo(Math.cos(a1) * rInner, Math.sin(a1) * rInner);
      c.lineTo(Math.cos(a2) * rOuter, Math.sin(a2) * rOuter);
      c.lineTo(Math.cos(a3) * rOuter, Math.sin(a3) * rOuter);
      c.lineTo(Math.cos(a4) * rInner, Math.sin(a4) * rInner);
    }
    c.closePath();
  }
  function drawHexBolt(c, x, y, r) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = linearGrad(c, -r, -r, r, r, [[0, "#626468"], [0.5, "#2A2C30"], [1, "#101114"]]);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.22)";
    c.lineWidth = 0.7;
    c.stroke();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.PI / 6;
      const px = Math.cos(a) * r * 0.52, py = Math.sin(a) * r * 0.52;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = "#090A0C";
    c.fill();
    c.restore();
  }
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
  function glow(c, color, blur = 24, dy = 0, dx = 0) {
    c.shadowColor = color;
    c.shadowOffsetY = dy * DPR;
    c.shadowOffsetX = dx * DPR;
    c.shadowBlur = blur * DPR;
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
  const ss = (c, color, b, dy, fn, dx = 0) => {
    c.save();
    glow(c, color, b, dy, dx);
    fn();
    c.restore();
  };
  function getKnob07State(lt) {
    if (manual) return manual.state;
    const p = clamp(lt / BAR);
    const keys = [
      { t0: 0, t1: 0.24, v0: 0.24, v1: 0.64 },
      { t0: 0.24, t1: 0.5, v0: 0.64, v1: 0.96 },
      { t0: 0.5, t1: 0.74, v0: 0.96, v1: 0.48 },
      { t0: 0.74, t1: 0.94, v0: 0.48, v1: 0.8 }
    ];
    let gain = 0.24, vuBounce = 0;
    for (const k of keys) {
      if (p >= k.t0) {
        const dt = (p - k.t0) * BAR;
        const u = clamp((p - k.t0) / (k.t1 - k.t0));
        gain = lerp(k.v0, k.v1, easeOutBack(clamp(u / 0.76), 1.15));
        vuBounce += springHit(dt, 24, 7.5) * (k.v1 > k.v0 ? 0.14 : -0.1);
      }
    }
    const vu = clamp(gain + vuBounce + Math.sin(lt * 22) * 0.018, 0.06, 1.04);
    return { gain: clamp(gain, 0, 1), vu };
  }
  function drawKN07_TubeAmpVU(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { gain, vu } = getKnob07State(lt);
    const knobAng = lerp(-Math.PI * 0.76, Math.PI * 0.76, gain);
    c.save();
    haze(c, 0, -68, 190, 110, [238, 166, 76], 0.14 + 0.09 * vu);
    c.save();
    c.shadowColor = "rgba(0,0,0,0.84)";
    c.shadowBlur = 24;
    c.shadowOffsetY = 10;
    roundPath(c, -132, -126, 264, 252, 16);
    c.fillStyle = linearGrad(c, -132, 0, 132, 0, [[0, "#3C271A"], [0.06, "#5A3B27"], [0.1, "#22150E"], [0.9, "#22150E"], [0.94, "#5A3B27"], [1, "#362116"]]);
    c.fill();
    c.restore();
    roundPath(c, -118, -118, 236, 236, 10);
    c.fillStyle = linearGrad(c, -118, -118, 118, 118, [[0, "#232326"], [0.5, "#141416"], [1, "#0C0C0E"]]);
    c.fill();
    c.strokeStyle = "rgba(222,194,142,0.22)";
    c.lineWidth = 1.1;
    c.stroke();
    for (const sx of [-106, 106]) {
      for (const sy of [-106, 106]) drawHexBolt(c, sx, sy, 3.6);
    }
    const vx = -94, vy = -102, vw = 188, vh = 78;
    roundPath(c, vx, vy, vw, vh, 7);
    const vuBg = c.createRadialGradient(0, vy + vh * 0.92, 10, 0, vy + vh * 0.5, 116);
    vuBg.addColorStop(0, "#F7DFB2");
    vuBg.addColorStop(0.55, "#E2BA7B");
    vuBg.addColorStop(1, "#AE8246");
    c.fillStyle = vuBg;
    c.fill();
    c.save();
    roundPath(c, vx, vy, vw, vh, 7);
    c.clip();
    const pivX = 0, pivY = vy + vh + 30, arcR = 88;
    c.strokeStyle = "#2A2118";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(pivX, pivY, arcR, -Math.PI / 2 - 0.64, -Math.PI / 2 + 0.32);
    c.stroke();
    c.strokeStyle = "#B52B24";
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(pivX, pivY, arcR, -Math.PI / 2 + 0.32, -Math.PI / 2 + 0.64);
    c.stroke();
    const vuLabels = ["-20", "-10", "-5", "0", "+3"];
    const vuPos = [0, 0.28, 0.54, 0.75, 1];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const a = -Math.PI / 2 + lerp(-0.64, 0.64, u);
      const isRed = u >= 0.75;
      c.strokeStyle = isRed ? "#B52B24" : "#2A2118";
      c.lineWidth = i % 3 === 0 ? 1.5 : 0.9;
      c.beginPath();
      c.moveTo(pivX + Math.cos(a) * (arcR - 7), pivY + Math.sin(a) * (arcR - 7));
      c.lineTo(pivX + Math.cos(a) * (arcR + 1), pivY + Math.sin(a) * (arcR + 1));
      c.stroke();
    }
    if (!mini) {
      for (let i = 0; i < vuLabels.length; i++) {
        const a = -Math.PI / 2 + lerp(-0.64, 0.64, vuPos[i]);
        uiText(c, vuLabels[i], pivX + Math.cos(a) * (arcR - 17), pivY + Math.sin(a) * (arcR - 17), 8.2, vuPos[i] >= 0.75 ? "#A82620" : "#2A2118", 700, "center", FONT_MONO);
      }
      uiText(c, "VU", 0, vy + 64, 10.5, "rgba(42,33,24,0.56)", 700, "center", FONT_NUM);
    }
    const nAng = -Math.PI / 2 + lerp(-0.62, 0.64, vu);
    c.strokeStyle = "rgba(30,22,12,0.22)";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(pivX + 2, pivY + 2);
    c.lineTo(pivX + 2 + Math.cos(nAng) * (arcR + 4), pivY + 2 + Math.sin(nAng) * (arcR + 4));
    c.stroke();
    c.strokeStyle = "#1B1917";
    c.lineWidth = 1.9;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(pivX, pivY);
    c.lineTo(pivX + Math.cos(nAng) * (arcR + 4), pivY + Math.sin(nAng) * (arcR + 4));
    c.stroke();
    c.fillStyle = linearGrad(c, vx, vy, vx + 70, vy + 78, [[0, "rgba(255,255,255,0.22)"], [0.45, "rgba(255,255,255,0.04)"], [1, "rgba(255,255,255,0)"]]);
    c.beginPath();
    c.moveTo(vx, vy);
    c.lineTo(vx + 110, vy);
    c.lineTo(vx + 50, vy + vh);
    c.lineTo(vx, vy + vh);
    c.closePath();
    c.fill();
    c.restore();
    roundPath(c, vx, vy, vw, vh, 7);
    c.strokeStyle = "#09090B";
    c.lineWidth = 2.6;
    c.stroke();
    c.save();
    c.translate(0, 46);
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      const a = -Math.PI / 2 + lerp(-Math.PI * 0.76, Math.PI * 0.76, u);
      const lit = u <= gain + 0.04;
      const isHot = i >= 9;
      c.beginPath();
      c.arc(Math.cos(a) * 62, Math.sin(a) * 62, lit ? 2.5 : 1.7, 0, TAU);
      c.fillStyle = lit ? isHot ? "#D44B3A" : "#E8C688" : "rgba(255,255,255,0.20)";
      c.fill();
    }
    c.shadowColor = "rgba(0,0,0,0.82)";
    c.shadowBlur = 16;
    c.shadowOffsetY = 7;
    c.rotate(knobAng);
    traceGear(c, 50, 46.5, 28);
    const brassG = c.createConicGradient(-Math.PI * 0.72, 0, 0);
    brassG.addColorStop(0, "#F4E8CC");
    brassG.addColorStop(0.22, "#A88B5A");
    brassG.addColorStop(0.45, "#DFC798");
    brassG.addColorStop(0.7, "#6B5532");
    brassG.addColorStop(1, "#F4E8CC");
    c.fillStyle = brassG;
    c.fill();
    c.shadowBlur = 0;
    c.beginPath();
    c.arc(0, 0, 42, 0, TAU);
    const faceG = c.createConicGradient(-Math.PI * 0.75 - knobAng, 0, 0);
    faceG.addColorStop(0, "#EFE2C4");
    faceG.addColorStop(0.25, "#9F8456");
    faceG.addColorStop(0.5, "#E3CE9F");
    faceG.addColorStop(0.75, "#78603A");
    faceG.addColorStop(1, "#EFE2C4");
    c.fillStyle = faceG;
    c.fill();
    c.strokeStyle = "rgba(255,250,238,0.52)";
    c.lineWidth = 1;
    c.stroke();
    roundPath(c, -2.2, -39, 4.4, 16, 2.2);
    c.fillStyle = "#201912";
    c.fill();
    c.restore();
    c.restore();
  }
  const isDark = (i) => [1, 3, 6, 7, 9].includes(i);
  function backdrop(c, i, p) {
    if (i === 7) {
      const g = getKnob07State(p * BAR), av = g.vu;
      haze(c, X, Y - 159, 774, 521, [255, 164, 61], av * 0.44);
      for (let d of [-1, 1]) {
        for (let j = 0; j < 6; j++) for (let l = 0; l < 34; l++) {
          const x = X + d * (438 + j * 30), y = Y - 306 + l * 19;
          dot(c, x, y, 5.7, "#010204b0");
          arc(c, x, y - 1, 6.1, 0.2, 2.92, "#ffffff24", 1.2);
        }
        for (let j = 0; j < 3; j++) {
          const a = d < 0 ? P : 0;
          over(c, clamp((av - 0.14 - 0.215 * j) * 4.68), () => {
            const r = 64 + 40 * j + 19 * av, xx = X + d * 388;
            ss(c, "#ffac4c5e", 16, 0, () => arc(c, xx, Y + 21, r, a - 0.548, a + 0.548, "#ffbf5c", 9));
          });
        }
      }
    }
  }
  const centerY = (i) => Y + [0, 44, 0, -36, -10, 1, 0, 0, -33, -34, -5][i];
  function zoomK(i, p, mini = false) {
    const z = [0, 2.777, 3.04, 2.87, 3.137, 2.965, 3.059, 3.03, 2.9, 2.92, 2.966][i];
    let k = 1 + 0.027 * S(0.024, 0.91, p);
    if (i === 7) k += 0.022 * pulse(p, 0.369, 0.13, 0.314);
    return z * (mini ? 1 : k);
  }
  const spec = { "n": 7, "key": "amplifier", "name": "复古音响", "initial": 0.48, "steps": 100, "arc": 4.775220833456485, "offset": [0, 46] };
  const drawMaterial = drawKN07_TubeAmpVU;
  function originalValue(p) {
    const s = getKnob07State(p * BAR);
    return clamp(s.gain);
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
