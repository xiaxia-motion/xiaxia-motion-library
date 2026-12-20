// 果冻回弹 · 10种旋钮UI · 夏夏的AI灵感 · MIT
// XiaxiaKnobs.jelly.mount(canvas, options) 绑定交互。draw 绘制数值，demo 按时间演示。
(() => {
  const cfg = { "colors": { "2": ["#fff6e7", "#ffd9d1"] }, "names": { "1": "果冻回弹" }, "headY": 968, "at": { "2": 4, "3": 8 }, "jelly": [[0.042, 0.221, 1.84], [0.405, 0.59, -2.08], [0.739, 0.826, 1.045]] };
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
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, m) => (a % m + m) % m;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
  const hash1 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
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
  const X = CX;
  const Y = 481;
  const P = Math.PI;
  const S = smoothstep;
  const E = easeOutCubic;
  const L = lerp;
  const Ht = springHit;
  const R = hash1;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
  const txt = uiText;
  const nn = (v) => String(v).padStart(2, "0");
  const pulse = (t, x, up = 0.1, down = 0.19) => S(x - up, x, t) * (1 - S(x, x + down, t));
  const zpos = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
  function rect(c, x, y, w, h, r, f, s, l = 1) {
    if (w <= 5e-3 || h <= 5e-3) return;
    roundPath(c, x, y, w, h, Math.max(0, r));
    draw(c, f, s, l);
  }
  function dot(c, x, y, r, f, s, l = 1) {
    if (r <= 5e-3) return;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    draw(c, f, s, l);
  }
  function oval(c, x, y, w, h, f, s, l = 1, a = 0) {
    if (w <= 5e-3 || h <= 5e-3) return;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, TAU);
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
  function poly(c, pts, f, s, l = 1) {
    path(c, pts, true);
    draw(c, f, s, l);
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
  function grad(c, x1, y1, x2, y2, ...cols) {
    return linearGrad(c, x1, y1, x2, y2, cols.map((a, i) => typeof a === "string" ? [i / (cols.length - 1), a] : a));
  }
  function con(c, x, y, a, ...cols) {
    const g = c.createConicGradient(a, x, y);
    cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
    return g;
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
  function star(c, x, y, r, f, a = 0) {
    if (r <= 0.05) return;
    place(c, x, y, r, a, () => {
      c.beginPath();
      c.moveTo(-1, 0);
      c.bezierCurveTo(-0.22, -0.1, -0.14, -0.17, 0, -1);
      c.bezierCurveTo(0.14, -0.17, 0.22, -0.1, 1, 0);
      c.bezierCurveTo(0.22, 0.1, 0.14, 0.17, 0, 1);
      c.bezierCurveTo(-0.14, 0.17, -0.22, 0.1, -1, 0);
      draw(c, f);
    });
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
  const delta = (i, p) => (at[i + 1] - at[i]) * BEAT * p;
  function gelState(p) {
    if (manual) return manual.state;
    let angle = 0, wobble = 0, stretch = 0, squeeze = 0;
    for (const [from, release, target] of cfg.jelly) {
      if (p < from) continue;
      const t = delta(2, p - release), q = clamp((p - from) / (release - from));
      angle += target * (t <= 0 ? S(0, 1, q) : Math.exp(-10.45 * t) * (cos(24 * t) + 0.4354 * sin(24 * t)));
      wobble += target * Ht(t, 30, 9.5);
      squeeze += pulse(p, release, 0.097, 0.057);
      stretch += target * Math.sin(q * P);
    }
    return { angle, wobble, stretch, squeeze };
  }
  function jelly(c, lt, opts) {
    const p = lt / BAR, { angle: a, wobble: w, stretch: m, squeeze: k } = gelState(p);
    const dir = a < 0 ? -1 : 1, theta = a - P * 0.5;
    const col = "#e95252", chrome = con(c, 0, 0, -1, "#fff9f2", "#ffd5c2", "#fffdfa", "#f8b6ba", "#fff9f2");
    haze(c, 0, 27, 153, 129, [174, 49, 39], 0.38);
    dot(c, 0, 4, 127, chrome, "#fffaf2", 1.8);
    dot(c, 0, 0, 124, grad(c, -76, -94, 68, 112, "#fffef9", "#ffe1d7"), "#fffafa", 1.6);
    dot(c, 0, 1, 101, grad(c, 0, -100, 0, 100, "#f7ac98", "#ffcdc4", "#fff8ee"), "#dd7c701a", 1.7);
    arc(c, 0, 0, 112, Math.min(-P * 0.5, theta), Math.max(-P * 0.5, theta), "#fa7068", 4.2);
    for (let i = -10; i <= 10; i++) {
      const e = -P * 0.5 + i * 0.236, big = i % 5 === 0;
      const lit = i * dir >= 0 && Math.abs(i * 0.236) <= Math.abs(a) + 6e-3;
      line(c, [zpos(0, 0, 108, e), zpos(0, 0, big ? 118 : 115, e)], lit ? "#ef4939" : "#cf9389", big ? 3 : 1.6);
    }
    dot(c, ...zpos(0, 0, 112, theta), 5.5, "#fd524e", "#fff5ee", 1.8);
    const shape = (r, off = 0) => {
      c.beginPath();
      for (let i = 0; i <= 120; i++) {
        const e = TAU * i / 120, rr = r * (1 + (0.014 * k + 0.024 * w) * cos(3 * e - 2 * a) + (0.024 * m + 0.04 * w) * sin(2 * e + 0.31) + 0.026 * cos(7 * e - 6.81 * a + 0.3));
        const x = rr * cos(e) + 2.8 * m + 1.95 * w, y = rr * sin(e) + off + 0.6 * k;
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.closePath();
    };
    ss(c, "#a4283550", 20, 19, () => {
      shape(92, 4);
      draw(c, "#e63a50");
    });
    shape(92);
    draw(c, grad(c, -14, -91, 23, 96, "#ffcc9e", "#ff7d77", "#fc5260", "#e83259", "#ff946f"), "#fff7eb", 1.22);
    c.save();
    c.clip();
    haze(c, -29, -34, 124, 95, [255, 222, 180], 0.71);
    haze(c, 18, 85, 85, 68, [255, 225, 58], 0.72);
    haze(c, -70, 46, 42, 63, [239, 20, 96], 0.71);
    for (let j = 0; j < (opts.mini ? 4 : 27); j++) {
      const e = TAU * R(j + 37) + a * 0.73 - 0.09 * w, r = 62 + 22 * R(j + 95);
      const [x, y] = zpos(0, 0, r, e);
      const z = 1.05 + 2.95 * R(j + 133);
      dot(c, x, y, z, "#ffe98228", "#fff2d06f", 0.61);
      dot(c, x - z * 0.29, y - z * 0.42, z * 0.32, "#fffffba8");
    }
    oval(c, -32 + 2 * w, -50, 38, 19, "#ffedc55a", null, 0, -0.56 + 0.06 * m);
    oval(c, -40, -58, 20, 6.8, "#fff9e5cb", null, 0, -0.58 + 0.04 * m);
    oval(c, 69, 24, 5, 20, "#ffd9af84", null, 0, 0.36);
    dot(c, -64, -35, 4.7, "#fff7eac9");
    dot(c, 55, 53, 4.2, "#fff5ae90");
    c.restore();
    shape(87);
    draw(c, null, "#ffdeac72", 1.2);
    place(c, 2.2 * m + 2.3 * w, 0, 1, a, () => {
      ss(c, "#be343362", 5, 2, () => rect(c, -6.3, -87, 12.6, 25, 6.3, "#fffdf4", "#fff4c9", 0.7));
      dot(c, 0, -80, 2.8, "#ffae5f");
    });
    const tilt = 0.276 * a - 0.095 * m - 0.094 * w;
    place(c, 7.5 * sin(a) + 5.1 * w, 5 + 2 * m, 1, tilt, () => {
      const ink = "#512033", blink = clamp(k + 0.27 * Math.abs(w));
      for (let d of [-1, 1]) {
        const x = 27 * d, y = -6;
        oval(c, x + d * 8, 11, 12.5, 5.6, "#f334509a");
        if (blink < 0.69) {
          oval(c, x, y, 5.8, 10 * (1 - blink * 0.94), ink);
          dot(c, x + d * 0.18 - 1.05, y - 3.4, 2.07 * (1 - blink), "#fffceb");
        } else line(c, [[x + 6 * d, y - 5], [x - 5 * d, y], [x + 6 * d, y + 5]], ink, 3.8);
      }
      c.beginPath();
      c.moveTo(-10, 8);
      c.bezierCurveTo(-6, 16 + 3 * k, 7, 16 + 3 * k, 10, 8);
      c.lineCap = "round";
      draw(c, null, ink, 3.5);
    });
    if (!opts.mini) for (const [start, release, target] of manual ? [[0, 0, manual.tug]] : cfg.jelly) {
      const t = (p - release) / 0.179;
      if (t > 0 && t < 1) for (const d of [-1, 1]) {
        const e = target * 0.34 + d * 1.48 - P * 0.5;
        star(c, ...zpos(0, 0, 124 + 35 * E(t), e), 8.7 * sin(t * P), "#ff9266", t * 0.54);
      }
    }
  }
  const isDark = (i) => [1, 3, 6, 7, 9].includes(i);
  function backdrop(c, i, p) {
    if ([2, 5, 8, 10].includes(i)) {
      for (let j = -5; j < 6; j++) {
        const x = j * 368 + p * 108;
        poly(c, [[x, 0], [x + 171, 0], [x + 952, H], [x + 781, H]], i === 5 ? "#ffffff13" : "#fffcf32b");
      }
    }
    if (i === 2) {
      const { wobble: w } = gelState(p);
      for (let j = 0; j < 11; j++) {
        const a = 0.43 * P + TAU * j / 11 + 0.15 * p;
        const [x, y] = zpos(X, Y, 482 + 195 * R(j + 15) + 12 * w, a);
        const r = 7 + 32 * R(j + 351);
        dot(c, x, y, r, "#ffffff1a", "#ffffff88", 2.4);
        dot(c, x - r * 0.42, y - r * 0.51, r * 0.186, "#ffffffba");
      }
    }
  }
  const centerY = (i) => Y + [0, 44, 0, -36, -10, 1, 0, 0, -33, -34, -5][i];
  function zoomK(i, p, mini = false) {
    const z = [0, 2.777, 3.04, 2.87, 3.137, 2.965, 3.059, 3.03, 2.9, 2.92, 2.966][i];
    let k = 1 + 0.027 * S(0.024, 0.91, p);
    if (i === 2) k += 0.026 * gelState(p).wobble;
    return z * (mini ? 1 : k);
  }
  const spec = { "n": 2, "key": "jelly", "name": "果冻回弹", "initial": 0.5, "steps": 40, "arc": 4.72, "offset": [0, 0] };
  const drawMaterial = jelly;
  function originalValue(p) {
    const s = gelState(p);
    return clamp(s.angle / 4.72 + 0.5);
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
