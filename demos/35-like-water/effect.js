// 水滴灌心 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.water.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "5": ["#eaffff", "#86ccef"] }, "names": { "5": "水滴灌心" } };
  const spec = { "id": 6, "key": "water", "name": "水滴灌心", "help": "点三下，用三滴水灌满爱心。", "times": [0.04, 0.641, 1.108, 1.811], "initial": 96, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.88333333, 1.875]], "frames": [675, 788, 675], "anchors": [[675, 675], [689.0625, 689], [703.125, 703], [717.1875, 717], [731.25, 731], [745.3125, 745], [759.375, 759], [773.4375, 773], [787.5, 788]] };
  let DPR = 1;
  let manual = false;
  const W = 1440;
  const H = 1080;
  const X = 720;
  const Y = 507;
  const PI = Math.PI;
  const TAU = 2 * PI;
  const { sin, cos, min, max, abs, sqrt, exp, pow, round, floor, ceil } = Math;
  const cn = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
  const num = '"Helvetica Neue","Arial",sans-serif';
  const ink = "#191b2a";
  const white = "#ffffff";
  const gold = "#ffbe22";
  const dark = [false, false, true, false, true, false, false, true, false, true, false];
  const sat = (t) => min(1, max(0, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const intv = (a, b, t) => sat((t - a) / (b - a));
  const sm = (a, b, t) => {
    let u = intv(a, b, t);
    return u * u * (3 - 2 * u);
  };
  const out = (t) => 1 - (1 - sat(t)) ** 3;
  const wave = (t, w = 22, d = 6) => t < 0 ? 0 : sin(w * t) * exp(-d * t);
  const bump = (t, mid, lo, hi = lo) => exp(-(((t - mid) / (t < mid ? lo : hi)) ** 2));
  const mod = (n, v) => (n % v + v) % v;
  function rand(n) {
    let z = Math.imul((n | 0) ^ 1125690593, 73244475);
    z = Math.imul(z ^ z >>> 16, 668265261);
    return ((z ^ z >>> 15) >>> 0) / 4294967296;
  }
  function alpha(hex, a) {
    return hex.slice(0, 7) + round(255 * sat(a)).toString(16).padStart(2, "0");
  }
  function blend(h, k, u) {
    let a = parseInt(h.slice(1), 16), b = parseInt(k.slice(1), 16);
    return "#" + [16, 8, 0].map((z) => round(mix(a >> z & 255, b >> z & 255, sat(u))).toString(16).padStart(2, "0")).join("");
  }
  function stops(g, cols) {
    cols.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  const lin = (c, x, y, a, b, ...v) => stops(c.createLinearGradient(x, y, a, b), v);
  const vy = (c, y, Y2, ...v) => lin(c, 0, y, 0, Y2, ...v);
  const rad = (c, x, y, r, ...v) => stops(c.createRadialGradient(x, y, 0, x, y, max(1e-3, r)), v);
  function surface(w = W, h = H, d = DPR) {
    const el = document.createElement("canvas");
    el.width = round(w * d);
    el.height = round(h * d);
    const c = el.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0);
    return c;
  }
  function place(c, x, y, s = 1, r = 0, sy = s) {
    c.save();
    c.translate(x, y);
    if (r) c.rotate(r);
    c.scale(s, sy);
  }
  function op(c, a, fn) {
    if (a <= 1e-3) return;
    c.save();
    c.globalAlpha *= sat(a);
    fn();
    c.restore();
  }
  let softLayer = null;
  function shade(c, x, y, blur, col, fn) {
    const a = col.length === 9 ? parseInt(col.slice(-2), 16) / 255 : 1;
    c.save();
    c.translate(x, y);
    softLayer = { b: blur, a, col: col.slice(0, 7) };
    fn();
    softLayer = null;
    c.restore();
    fn();
  }
  function paint(c, f, k, w = 1) {
    if (softLayer) {
      const { b, a, col } = softLayer;
      c.save();
      let orig = c.globalAlpha;
      c.fillStyle = col;
      c.strokeStyle = col;
      c.lineJoin = "round";
      c.lineCap = "round";
      if (f) {
        c.globalAlpha = orig * a * 0.68;
        c.fill();
      }
      const steps = f ? 20 : 18;
      for (let j = 0; j < steps; j++) {
        const u = (j + 0.5) / steps, edge = 2.6 * u, weight = exp(-edge * edge * 0.5);
        c.lineWidth = max(0.3, (k ? w : 0) + b * edge);
        c.globalAlpha = orig * min(1, a * (f ? 1.27 : 1.5) * weight / steps);
        c.stroke();
      }
      c.restore();
      return;
    }
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (k && w > 0) {
      c.lineWidth = w;
      c.strokeStyle = k;
      c.stroke();
    }
  }
  function rect(c, x, y, w, h, r, f, k, l = 1) {
    if (w <= 0 || h <= 0) return;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    paint(c, f, k, l);
  }
  function ellipse(c, x, y, rx, ry, f, k, w = 1, a = 0) {
    if (rx <= 0 || ry <= 0) return;
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, TAU);
    paint(c, f, k, w);
  }
  function dot(c, x, y, r, f, k, w = 1) {
    ellipse(c, x, y, r, r, f, k, w);
  }
  function stroke(c, x, y, x1, y1, col, w) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    paint(c, null, col, w);
  }
  function glow(c, x, y, w, h, col, a = 1, r = 0) {
    if (w < 1 || h < 1 || a < 2e-3) return;
    place(c, x, y, w, r, h);
    c.fillStyle = rad(c, 0, 0, 1, alpha(col, a), alpha(col, a * 0.53), alpha(col, a * 0.135), alpha(col, 0));
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function clip(c, x, y, w, h, r, fn) {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.clip();
    fn();
    c.restore();
  }
  function txt(c, text, x, y, sz, color, weight = 640, font = cn, align = "center", kern = 0) {
    c.save();
    c.font = weight + " " + sz + "px " + font;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = color;
    if (kern) c.letterSpacing = kern + "px";
    c.fillText(String(text), x, y);
    c.restore();
  }
  function star(c, x, y, r, col = gold, rotation = 0, thin = 0.29) {
    if (r < 0.3) return;
    place(c, x, y, 1, rotation);
    c.beginPath();
    c.moveTo(0, -r);
    for (let k = 0; k < 4; k++) {
      c.quadraticCurveTo(r * thin, -r * thin, r, 0);
      c.rotate(PI / 2);
    }
    c.closePath();
    paint(c, col);
    c.restore();
  }
  function ball(c, x, y, r, bright, deep, shine = true) {
    if (r <= 0) return;
    dot(c, x, y, r, rad(c, x - 0.32 * r, y - 0.4 * r, 1.38 * r, blend(bright, white, 0.35), bright, deep, blend(bright, deep, 0.7)));
    if (shine && r > 3) ellipse(c, x - 0.31 * r, y - 0.45 * r, r * 0.25, r * 0.13, "#ffffffd1", null, 1, -0.6);
  }
  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y - 0.519 * s);
    for (const d of [1, -1]) {
      if (d === 1) {
        c.bezierCurveTo(x + 0.4 * s, y - 1.026 * s, x + s, y - 0.783 * s, x + s, y - 0.237 * s);
        c.bezierCurveTo(x + s, y + 0.172 * s, x + 0.578 * s, y + 0.49 * s, x + 0.091 * s, y + 0.854 * s);
        c.quadraticCurveTo(x, y + 0.932 * s, x - 0.091 * s, y + 0.854 * s);
      } else {
        c.bezierCurveTo(x - 0.578 * s, y + 0.49 * s, x - s, y + 0.172 * s, x - s, y - 0.237 * s);
        c.bezierCurveTo(x - s, y - 0.783 * s, x - 0.4 * s, y - 1.026 * s, x, y - 0.519 * s);
      }
    }
    c.closePath();
  }
  function heart(c, x, y, s, fill, edge, w = 1) {
    if (s <= 0) return;
    heartPath(c, x, y, s);
    paint(c, fill, edge, w);
  }
  const dust = (() => {
    const m = surface(170, 170, 1), d = m.createImageData(170, 170);
    for (let j = 0; j < d.data.length; j += 4) {
      const v = rand(j) * 256;
      d.data[j] = d.data[j + 1] = d.data[j + 2] = v;
      d.data[j + 3] = 13;
    }
    m.putImageData(d, 0, 0);
    return m.canvas;
  })();
  function grain(c, amount = 0.4) {
    op(c, amount, () => {
      c.fillStyle = c.createPattern(dust, "repeat");
      c.fillRect(-2, -2, W + 4, H + 4);
    });
  }
  function base(c, i, t) {
    const [a, b] = cfg.colors[i - 1];
    const xx = X - 120 + 56 * sin(t * 2 + i), yy = 378 + 32 * cos(2 * t);
    c.fillStyle = rad(c, xx, yy, 1045, a, b);
    c.fillRect(-1, -1, W + 2, H + 2);
    if (i === 1) {
      glow(c, 153, 256, 831, 565, "#ffcbcb", 0.3);
      glow(c, 1257, 719, 589, 430, "#b2bff8", 0.37);
    }
    if (i === 3) {
      for (let j = -4; j < 18; j++) {
        let x = j * 108 - 10 * sin(t);
        stroke(c, x + 312, -4, x - 210, 1085, "#fff2ce21", 46);
      }
    }
    if (i === 6) {
      glow(c, 213, 305, 705, 804, "#ffffff", 0.67);
      glow(c, 1293, 790, 640, 602, "#43e6dc", 0.35);
    }
    if (i === 7) {
      for (let j = 0; j < 4; j++) dot(c, X, Y + 162, 461 + 111 * j + 38 * sin(1.6 * t + j), null, "#abc8ff20", 2);
    }
    if (i === 8) {
      glow(c, X, 600, 840, 687, "#fff8c7", 0.43);
    }
    if (i === 10) {
      glow(c, 282, 300, 800, 640, "#ffadc1", 0.6);
      glow(c, 1330, 209, 645, 950, "#ffdd8c", 0.51);
      glow(c, 877, 934, 693, 555, "#ff9eac", 0.41);
    }
    grain(c, dark[i] ? 0.32 : 0.42);
  }
  function label(c, i, t, a = 1) {
    const fg = i === 1 ? blend(ink, white, sm(2.485, 2.072, t) * (t < 1.133 ? 0 : 1)) : dark[i] ? white : ink, n = ("0" + i).slice(-2), name = cfg.names[i - 1];
    const nameAlpha = i === 1 ? max(1 - sm(1.47, 1.683, t), sm(2.711, 2.946, t)) : 1;
    op(c, a * nameAlpha, () => {
      const len = name.length * 72 + 139, x = X - len / 2;
      let y = 965 + (1 - a) * 18;
      txt(c, n, x + 43, y + 1, 68, fg, 720, num);
      rect(c, x + 107, y - 24, 4, 49, 2, alpha(fg, 0.4));
      txt(c, name, x + 139, y, 72, fg, 660, cn, "left", 1.2);
    });
  }
  function numberRoll(c, from, to, u, x, y, size, color, oldColor = color) {
    let v = sm(0, 1, u);
    clip(c, x - size * 1.7, y - 0.58 * size, 3.4 * size, 1.16 * size, 0, () => {
      if (v < 1) txt(c, from, x, y + size * (0.055 - v * 1.18), size, oldColor, 720, num, "center", -size * 0.033);
      if (v > 0) txt(c, to, x, y + size * (0.055 + 1.18 * (1 - v)), size, color, 720, num, "center", -size * 0.033);
    });
  }
  function counter(c, x, y, from, to, u, scheme = "light", w = 236) {
    const dk = scheme === "dark", t = sm(0, 0.75, u), C = blend(dk ? "#d5d6e5" : "#73809c", dk ? "#ff6282" : "#f82a54", t);
    place(c, x, y, 1.24);
    glow(c, 0, 38, 172, 29, dk ? "#100722" : "#2876af", 0.16);
    rect(c, -w / 2, -48, w, 96, 48, dk ? "#120821d0" : "#fffffff2", dk ? "#f194ff65" : "#fffffffa", 2.85);
    heart(c, -w / 2 + 55, 0, 25 + 6 * wave(u * 0.4), t > 0.2 ? C : null, C, 5);
    numberRoll(c, from, to, u, 36, 0, 62, dk ? white : ink, dk ? "#dee0ec" : "#505068");
    c.restore();
  }
  const shots = [];
  const pulseT = 60 / cfg.bpm;
  const taps = [pulseT, 2 * pulseT, 3 * pulseT];
  const downbeat = pulseT * 4;
  function perTap(t, fn, ts = taps) {
    let k = 0;
    for (let j = 0; j < ts.length; j++) k += fn(t - ts[j], j);
    return k;
  }
  function tapSteps(t, fn, ts = taps) {
    for (let j = 0; j < ts.length; j++) fn(t - ts[j], j);
  }
  function dew(c, x, y, r, tilt = 0) {
    if (r <= 0) return;
    place(c, x, y, r, tilt);
    c.beginPath();
    c.moveTo(0.03, -1.59);
    c.bezierCurveTo(0.25, -1.18, 1, -0.47, 1, 0.17);
    c.bezierCurveTo(1, 1.36, -0.98, 1.36, -0.98, 0.17);
    c.bezierCurveTo(-0.98, -0.42, -0.26, -1.23, 0.03, -1.59);
    paint(c, rad(c, -0.28, -0.51, 1.61, "#92fff8", "#22cef9", "#1880ed", "#244ad5", "#87e8ff"), "#d9ffff", 0.036);
    ellipse(c, -0.36, -0.31, 0.146, 0.36, "#ffffffed", null, 1, 0.5);
    ellipse(c, -0.6, 0.14, 0.083, 0.102, white);
    c.restore();
  }
  function pool(c, x, y, r, t) {
    const fill = perTap(t, (g, k) => sm(-0.012, k === 2 ? 0.129 : 0.22, g) * [0.31, 0.34, 0.35][k]), jet = perTap(t, (g) => bump(g, 1e-3, 0.043, 0.093));
    const hue = perTap(t, (g) => wave(g, 27, 8));
    place(c, x, y, r / 291 * (1 - 0.045 * hue), 0, r / 291 * (1 + 0.073 * hue));
    const shape = () => heartPath(c, 0, 0, 284);
    const bevel = lin(c, -260, -204, 218, 229, "#ffffff", "#66abd5", "#ffffff", "#4996da", "#f9ffff", "#1b75ae");
    shade(c, 0, 27, 38, "#0360a332", () => heart(c, 0, 9, 298, vy(c, -241, 252, "#e8ffff", "#72d3ee", "#4f94dc", "#bfe3fc"), bevel, 6));
    heart(c, 0, 3, 304, null, vy(c, -237, 283, "#4ab8ea", "#1b8def", "#0054b9"), 5);
    heart(c, 0, 0, 298, lin(c, -326, -190, 267, 306, "#eeffff", "#fcffff", "#8cc7e0", "#aad9f0", "#e7ffff"), white, 4.5);
    heart(c, 0, 0, 284, rad(c, 22, -15, 283, "#e3ffff", "#b1e6f8", "#82cced"), bevel, 6);
    c.save();
    shape();
    c.clip();
    glow(c, 91, -66, 238, 254, "#ffffff", 0.71);
    const level = 213 - 468 * fill + perTap(t, (g) => wave(g - 0.011, 19, 6)) * 39;
    function ad(x2, k = 0) {
      const amp = 1 + 0.74 * bump(t, 0.876, 0.28);
      const ang = x2 / 55 + 7 * t + k;
      return level + amp * (sin(ang) * 13 + 7 * sin(1.85 * ang + 0.6)) + x2 / 274 * 35 * sin(t * 8.55) + jet * 34 * exp(-x2 * x2 / 2601);
    }
    function body(k, col, offset, stroke2, sw) {
      c.beginPath();
      for (let z = -318; z < 325; z += 3) c.lineTo(z, ad(z, k) + offset);
      c.lineTo(336, 312);
      c.lineTo(-330, 312);
      c.closePath();
      paint(c, col, stroke2, sw);
    }
    body(2.3, vy(c, level - 16, 307, "#7df6f5", "#0ab7e5", "#2460fc"), -22, "#ffffffb3", 2);
    body(0, vy(c, level - 9, 277, "#5affef", "#10baf6", "#0577f7", "#2041d6", "#122bb6"), 1, "#bdffff", 6);
    body(0.33, vy(c, level + 1, 276, "#63f7ff74", "#0739cc23", "#075fc345"), 22, null, 0);
    glow(c, 34, 132, 216, 171, "#43e5ff", 0.38 * fill);
    for (let k = 0; k < 48; k++) {
      let z = mod(t * (0.193 + 0.18 * rand(k + 81)) + rand(k * 7), 1), b = rand(341 + k);
      let x2 = (rand(k + 421) - 0.5) * 518 + 14 * sin(15 * z + k), y2 = 249 - z * 516, a = sm(ad(x2) + 2, ad(x2) + 52, y2);
      let r2 = (3 + 11 * b * b) * a;
      if (r2 < 0.12) continue;
      dot(c, x2, y2, r2, rad(c, x2 - r2 * 0.32, y2 - r2 * 0.43, r2 * 1.5, "#ffffffa7", "#e8ffff07", "#cbffff81"), "#e9ffff7b", 1.1);
      dot(c, x2 - r2 * 0.25, y2 - r2 * 0.48, 0.23 * r2, "#e4ffffc4");
    }
    for (let k = 0; k < 3; k++) {
      const g = t - taps[k];
      for (let j = 0; j < 9; j++) {
        const u = sat((g - 0.012 * rand(j + 120)) / (0.321 + 0.181 * rand(j + 2)));
        if (u <= 0 || u >= 1) continue;
        const xx = (j % 2 ? 1 : -1) * (16 + out(u) * (72 + 84 * rand(j + k))), yy = level - (59 + 103 * rand(j + 74)) * sin(PI * u) + 30 * u;
        const r2 = (6 + 12 * rand(j + 62)) * sin(PI * u);
        if (yy < ad(xx) + 13) ball(c, xx, yy, r2, "#a5ffff", "#0791ed");
      }
      if (g > 0 && g < 0.384) ellipse(c, 0, level - 1, 18 + 180 * out(g / 0.384), 6 + 19 * g, null, alpha("#e8ffff", 1 - g / 0.384), 5 - 6 * g);
    }
    c.restore();
    heart(c, 0, 1, 278, null, lin(c, -290, 13, 310, -44, "#fffffff0", "#8fd6f900", "#ffffff23", "#03c6dd72", "#ffffffd1"), 6);
    c.beginPath();
    c.moveTo(-247, -53);
    c.bezierCurveTo(-229, -202, -115, -205, -98, -170);
    c.bezierCurveTo(-81, -133, -188, -154, -218, -69);
    c.quadraticCurveTo(-243, -19, -247, -53);
    paint(c, "#ffffffce");
    ellipse(c, -234, -19, 9, 14, "#ffffffdc", null, 1, -0.32);
    ellipse(c, 169, -178, 42, 13, "#ffffffc6", null, 1, 0.28);
    c.beginPath();
    c.moveTo(233, 12);
    c.quadraticCurveTo(198, 99, 48, 194);
    c.quadraticCurveTo(189, 88, 233, 12);
    paint(c, "#efffffab");
    star(c, 239, -165, 26 * bump(t, 1.42, 0.22), white, -0.162);
    const wet = sm(0.678, 0.958, fill), rimY = -186;
    const rim = blend("#73caf1", "#0072e6", wet);
    c.beginPath();
    c.moveTo(-61, -203);
    c.bezierCurveTo(-28, -184, 28, -184, 61, -203);
    c.lineTo(58, -158);
    c.quadraticCurveTo(0, -113, -58, -158);
    c.closePath();
    paint(c, vy(c, -194, -136, blend("#bfebfa", "#0085e2", wet), blend("#ace2f8", "#02bafb", wet), alpha(rim, 2e-3)));
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(39 * s, rimY + 3);
      c.quadraticCurveTo(s * 31, -167, s * 55, -148);
      c.quadraticCurveTo(s * 33, -163, s * 29, rimY + 5);
      c.closePath();
      paint(c, vy(c, rimY, -147, "#eaffffbe", "#f5fffe00"));
    }
    ellipse(c, 0, rimY, 48, 17, vy(c, -203, -164, "#d7ffff", rim), "#ffffffd9", 4);
    ellipse(c, 0, rimY - 1, 40, 11, vy(c, -194, -174, blend("#076ea4", "#0357ac", wet), blend("#67c7ee", "#00d5fe", wet)));
    for (let k = 0; k < 3; k++) {
      let g = t - taps[k], v = intv(-0.415, -0.158, g);
      if (g <= -0.43 || g >= 0.034) continue;
      if (g <= -0.158) {
        const yy = mix(-369, rimY + 2, sm(-0.25, -0.158, g));
        dew(c, 0, yy, (36 + k * 1.5) * sm(0.013, 0.431, v) * (1 - 0.23 * sm(0.87, 1, v)), 0);
      } else {
        const u = sm(-0.158, 0.018, g);
        const h = mix(rimY + 2, [167, 38, -86][k], u);
        dew(c, 0, h, (0.77 * (36 + k * 1.5) + 6 * sm(0.049, 0.424, u)) * (1 - u ** 5), 0);
      }
    }
    c.beginPath();
    c.ellipse(0, rimY + 3, 44, 13, 0, 0, PI);
    paint(c, null, "#b6f7ffc9", 5);
    c.beginPath();
    c.ellipse(0, rimY - 1, 42, 14, 0, 0, PI);
    paint(c, null, "#ffffff", 3);
    c.restore();
  }
  shots[6] = (c, t, parts = {}) => {
    const x = X, y = 442 + 6 * sin(t * 4.2) + 8 * perTap(t, (g) => wave(g, 24, 7));
    for (let j = 0; j < 18; j++) {
      const yj = mod(1048 * rand(97 + j) - 52 * t, 1040), xj = 1190 * rand(103 + j) + 110;
      const r = 18 + rand(401 + j) * 37;
      if (abs(xj - X) > 323 && yj < 916) {
        dot(c, xj, yj, r, rad(c, xj - r / 2, yj - 0.43 * r, r * 1.59, "#f6ffffd7", "#98e3f04d", "#ffffff4c"), "#ffffff85", 2);
        ellipse(c, xj - 0.4 * r, yj - 0.613 * r, r * 0.246, 0.095 * r, "#ffffffda", null, 1, -0.53);
      }
    }
    glow(c, X, 744, 307, 38, "#0871c4", 0.29);
    let u = intv(0.036, 0.327, t);
    if (!parts.noHeart) pool(c, x, y, 292, t);
    if (!parts.noHeart && !parts.mini && !parts.manual) tapSteps(t, (g) => {
      const u2 = g + 0.244;
      if (u2 < -0.151 || u2 > 0.257) return;
      const ix = X + 119, iy = y + 29, k = sm(-0.139, 2e-3, u2) * (1 - sm(0.026, 0.133, u2));
      op(c, sm(-0.151, -0.071, u2) * (1 - sm(0.101, 0.229, u2)), () => {
        const r = 37 - 12 * k;
        glow(c, ix, iy, 67, 67, "#192d76", 0.39);
        dot(c, ix, iy, r + 12, "#15385e49", white, 3.5);
        dot(c, ix, iy, r, "#ff3766", white, 5);
        heart(c, ix, iy, 13, white);
      });
      if (u2 > 0) {
        const q = sat(u2 / 0.247), R = 34 + 54 * out(q);
        dot(c, ix, iy, R, null, alpha("#11376e", 0.49 * (1 - q)), 7 * (1 - q));
        dot(c, ix, iy, R - 2, null, alpha("#ffffff", 1 - q), 5 * (1 - q));
      }
    });
    if (!parts.mini) {
      const n = taps.filter((g2) => t >= g2).length, g = n === 0 ? 0 : intv(0, 0.123, t - taps[n - 1]);
      counter(c, X, 808, 96 + max(0, n - 1), 96 + n, g, "light", 229);
    }
  };
  /*! 每个组件按实际输入推进。操作模式不绘制影片的示意指尖，演示模式按定稿拍点重放。 */
  const id = spec.id;
  const route = spec.times;
  const limit = route.length - 1;
  const finite = (v) => Number.isFinite(v) ? v : 0;
  function mapTime(progress) {
    const [first, end, art] = spec.frames;
    let f = first + sat(finite(progress)) * (end - first);
    if (abs(round(f) - f) < 1e-7) f = round(f);
    f = f / 60 * 60;
    for (let i = 1; i < spec.anchors.length; i++) {
      const [a, b] = spec.anchors[i - 1], [d, e] = spec.anchors[i];
      if (f <= e + 1e-9) return (a + (f - b) * (d - a) / (e - b)) / 60 - art / 60;
    }
    return spec.timeline[spec.timeline.length - 1][1];
  }
  function countAt(t) {
    return spec.initial + spec.cues.filter((z) => t >= z - 1e-6).length;
  }
  function textFor(val) {
    return id === 7 ? "+" + val : String(val);
  }
  function paintLike(el, t, live, options = {}) {
    if (!el || typeof el.getContext !== "function") throw new TypeError("请传入 canvas 元素");
    const pen = el.getContext("2d");
    if (!pen) throw new Error("需要 Canvas 2D");
    DPR = Math.min(el.width / W, el.height / H);
    manual = live;
    pen.save();
    try {
      pen.resetTransform();
      pen.clearRect(0, 0, el.width, el.height);
      pen.setTransform(DPR, 0, 0, DPR, (el.width - W * DPR) / 2, (el.height - H * DPR) / 2);
      pen.lineJoin = pen.lineCap = "round";
      pen.imageSmoothingQuality = "high";
      if (!options.transparent) base(pen, id, t);
      shots[id](pen, t, { manual: live, transparent: options.transparent });
      if (options.labels) label(pen, id, t);
    } finally {
      pen.restore();
    }
    return countAt(t);
  }
  /*! mount 只给自己的画布绑定操作。每个实例有独立的动作队列、松手状态和帧请求。 */
  function mount(el, opt = {}) {
    let step = 0, t = id === 1 ? 0 : route[0], active = false, held = false, task = null, raf = 0, owner = null, queued = 0, gone = false;
    let value = spec.initial;
    const abort = new AbortController();
    const listen = (obj, k, fn) => obj.addEventListener(k, fn, { signal: abort.signal });
    const saved = new Map(["tabindex", "aria-label", "role", "aria-pressed", "data-step", "data-value", "data-held", "data-busy"].map((k) => [k, el.getAttribute(k)]));
    const previousTouch = el.style.touchAction;
    el.style.touchAction = "none";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    const limitQueue = 12;
    function state() {
      return { value, step, time: t, held, active, busy: !!task, done: step === limit, queued };
    }
    function notify() {
      if (gone) return;
      const hint = step === limit ? id === 8 ? "再按住松手，重新发射" : id === 10 ? "按住开始新一轮" : "再点一下，开始新一轮" : id === 8 && held ? "松手发射" : id === 10 && value > 201 && !held ? "按住继续" : spec.help;
      el.dataset.step = step;
      el.dataset.value = value;
      el.dataset.held = held;
      el.dataset.busy = Boolean(task);
      el.setAttribute("aria-label", spec.name + "，" + textFor(value) + "，" + hint);
      el.setAttribute("aria-pressed", String(held));
      opt.onState?.({ ...state(), hint });
    }
    function show(next, silent = false) {
      t = next;
      const prev = value;
      value = paintLike(el, next, true, opt);
      if (value !== prev && !silent) {
        for (let mark = prev + 1; mark <= value; mark++) {
          opt.onSound?.("hit", mark - spec.initial);
          opt.onChange?.(mark);
        }
        notify();
      }
    }
    function cancel() {
      cancelAnimationFrame(raf);
      raf = 0;
      task = null;
      queued = 0;
      held = false;
      owner = null;
    }
    function reset() {
      if (gone) return;
      cancel();
      step = 0;
      show(id === 1 ? 0 : route[0], true);
      notify();
    }
    function enable() {
      if (gone || active) return;
      active = true;
      opt.onActivate?.();
      reset();
    }
    function disable() {
      if (gone) return;
      cancel();
      active = false;
      notify();
    }
    function tick(ms) {
      if (!task || gone) return;
      const a = task;
      show(min(a.end, a.start + max(0, ms - a.stamp) * a.rate / 1e3));
      if (task !== a || gone) return;
      if (t < a.end - 1e-6) {
        raf = requestAnimationFrame(tick);
        return;
      }
      task = null;
      step++;
      notify();
      if (id === 8 && step === 1) {
        if (!held) play();
        return;
      }
      if (step === limit) opt.onComplete?.(value);
      if (queued > 0) {
        queued--;
        play();
      }
    }
    function play() {
      if (gone || !active) return;
      if (step === limit) {
        step = 0;
        t = route[0];
      }
      const start = id === 10 ? max(route[0], t) : route[step];
      const rate = id === 8 && step === 0 ? 1.45 : id === 3 && step === 0 ? 1.24 : 1;
      task = { start, end: route[step + 1], rate, stamp: performance.now() };
      show(start, true);
      notify();
      raf = requestAnimationFrame(tick);
    }
    function press(key = "api") {
      if (gone || held) return;
      enable();
      if (id === 8 && task && step === 1) return;
      held = true;
      owner = key;
      opt.onSound?.("press", step === limit ? 1 : step + 1);
      if (task) {
        if (id !== 8 && id !== 10) queued = min(limitQueue, queued + 1);
        notify();
        return;
      }
      play();
    }
    function release(key = "api", cancelled = false) {
      if (!held || key !== owner || gone) return;
      held = false;
      owner = null;
      if (id === 8) {
        if (cancelled) {
          reset();
          return;
        }
        opt.onSound?.("release", 1);
        if (step === 1 && !task) {
          play();
          return;
        }
      }
      if (id === 10 && task) {
        const last = spec.cues[spec.cues.length - 1];
        if (t < last) {
          cancelAnimationFrame(raf);
          task = null;
          const target = spec.cues[taskIndex] ?? last;
          if (!cancelled && value === startValue) show(min(route[1], target + 0.012));
          if (t >= last) {
            step = limit;
            opt.onComplete?.(value);
          }
        }
      }
      notify();
    }
    let startValue = spec.initial, taskIndex = 0;
    function down(key = "api") {
      if (held || gone) return;
      startValue = step === limit ? spec.initial : value;
      taskIndex = startValue - spec.initial;
      press(key);
    }
    listen(el, "pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || held) return;
      e.preventDefault();
      el.focus({ preventScroll: true });
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
      down(e.pointerId);
    });
    listen(el, "pointerup", (e) => release(e.pointerId));
    for (const k of ["pointercancel", "lostpointercapture"]) listen(el, k, (e) => release(e.pointerId, true));
    listen(el, "contextmenu", (e) => e.preventDefault());
    listen(el, "keydown", (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.code === "KeyR") {
        e.preventDefault();
        enable();
        reset();
        return;
      }
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) down(e.code);
    });
    listen(el, "keyup", (e) => release(e.code));
    listen(el, "click", (e) => {
      if (e.detail === 0 && !held) {
        down();
        release();
      }
    });
    const stop = () => {
      if (held) release(owner, true);
    };
    listen(el, "blur", stop);
    listen(window, "blur", stop);
    listen(document, "visibilitychange", () => {
      if (document.hidden) stop();
    });
    function destroy() {
      if (gone) return;
      gone = true;
      cancel();
      abort.abort();
      el.style.touchAction = previousTouch;
      saved.forEach((v, k) => {
        if (v == null) el.removeAttribute(k);
        else el.setAttribute(k, v);
      });
    }
    if (opt.active !== false) enable();
    else el.setAttribute("aria-label", spec.name + "，" + spec.help);
    return {
      press: down,
      release,
      tap() {
        down();
        release();
      },
      reset,
      activate: enable,
      deactivate: disable,
      destroy,
      get state() {
        return state();
      },
      get active() {
        return active;
      },
      get value() {
        return value;
      }
    };
  }
  const lib = window.XiaxiaLikes || (window.XiaxiaLikes = {});
  lib[spec.key] = Object.freeze({
    mount,
    initial: spec.initial,
    name: spec.name,
    format: textFor,
    demo: (el, u, opt) => paintLike(el, mapTime(u), false, opt),
    draw: (el, u, opt) => paintLike(el, mapTime(u), true, opt)
  });
})();
