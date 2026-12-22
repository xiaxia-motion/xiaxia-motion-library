// 霓虹通电 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.neon.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "3": ["#222044", "#080b1e"] }, "names": { "3": "霓虹通电" } };
  const spec = { "id": 4, "key": "neon", "name": "霓虹通电", "help": "点三下，让霓虹心亮到 520。", "times": [0.318, 0.726, 1.174, 1.786], "initial": 517, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.88333333, 1.875]], "frames": [450, 563, 450], "anchors": [[450, 450], [464.0625, 464], [478.125, 478], [492.1875, 492], [506.25, 506], [520.3125, 520], [534.375, 534], [548.4375, 548], [562.5, 563]] };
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
  const vx = (c, x, X2, ...v) => lin(c, x, 0, X2, 0, ...v);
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
  function group(c, x, y, s, r, fn, sy = s) {
    if (abs(s) < 1e-4 || abs(sy) < 1e-4) return;
    place(c, x, y, s, r, sy);
    fn();
    c.restore();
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
  function bolt(c, x, y, r, light = false, a = 0.65) {
    place(c, x, y, 1, a);
    dot(c, 0, 0, r + 2, light ? "#33244251" : "#000000a0", "#fff7ef52", 1.5);
    dot(c, 0, 0, r, vy(c, -r, r, light ? "#ffffff" : "#8d92ac", light ? "#aeb1be" : "#2b2b42", light ? "#dbe0e8" : "#535876"));
    stroke(c, -r * 0.56, 0, r * 0.56, 0, "#111221a0", r * 0.28);
    c.restore();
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
  function touch(c, x, y, t, sz = 1) {
    if (manual) return;
    if (t < -0.11 || t > 0.306) return;
    const a = sm(-0.11, -5e-3, t) * (1 - sm(0.047, 0.202, t)), r = sz * mix(36, 20, sm(-0.11, 0.014, t));
    op(c, a, () => {
      glow(c, x, y, 65 * sz, 67 * sz, "#440d4f", 0.24);
      dot(c, x, y, r * 1.34, "#6313323b", "#7f103e79", 2);
      dot(c, x, y, r, "#ffffff54", white, 5);
      dot(c, x, y, r * 0.38, white);
    });
    if (t > 0 && t < 0.275) {
      let k = sat(t / 0.275);
      dot(c, x, y, sz * (25 + 71 * out(k)), null, alpha(white, (1 - k) ** 1.44), 4.46 * (1 - 0.64 * k));
    }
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
  function tally(c, t, x, y, start, size, col, dim, ts = taps) {
    let n = 0, q = 0;
    for (const h of ts) if (t >= h) {
      n++;
      q = sm(h, h + 0.123, t);
    }
    if (n === 0) {
      txt(c, start, x, y + 0.045 * size, size, dim, 725, num, "center", -0.035 * size);
      return;
    }
    numberRoll(c, start + n - 1, start + n, q, x, y, size, col, n === 1 ? dim : col);
  }
  function bez3(a, b, c, d, t) {
    let k = 1 - t;
    return k * k * k * a + 3 * k * k * t * b + 3 * k * t * t * c + t ** 3 * d;
  }
  function hSide(t, side = 1) {
    let p = sat(t) * 2, x, y;
    if (p <= 1) {
      x = bez3(0, 0.4, 1, 1, p);
      y = bez3(-0.519, -1.026, -0.783, -0.237, p);
    } else {
      p--;
      x = bez3(1, 1, 0.59, 0, p);
      y = bez3(-0.237, 0.168, 0.501, 0.89, p);
    }
    return [x * side, y];
  }
  function tube(c, x, y, r, u, col, w) {
    c.beginPath();
    for (let side of [-1, 1]) {
      let k = 0;
      for (; k <= ceil(94 * u); k++) {
        let [a, b] = hSide(1 - min(k / 94, u), side);
        if (!k) c.moveTo(x + a * r, y + b * r);
        else c.lineTo(x + a * r, y + b * r);
      }
    }
    paint(c, null, col, w);
  }
  shots[4] = (c, t, parts = {}) => {
    const p = perTap(t, (age, n) => sm(-0.029, n === 2 ? 0.077 : 0.142, age) * [0.377, 0.376, 0.247][n]), peak = perTap(t, (age, n) => bump(age, 0, 0.035, 0.117) * (0.63 + 0.194 * n)), flick = 1 - bump(t, 0.841, 0.043) * 0.254 - bump(t, 1.329, 0.041) * 0.31;
    const live = (0.713 + 0.219 * peak + 0.047 * cos(12 * t) + 0.122 * p) * flick;
    const ox = X, oy = 428 - 7 * peak, r = 265 + 14 * peak;
    glow(c, X, Y, 824, 687, "#911dbc", 0.1 + 0.28 * p);
    for (let x = -16; x < 1450; x += 69) {
      stroke(c, x, 0, x, H, "#08071955", 4);
      stroke(c, x + 4, 0, x + 4, H, "#ffffff05", 3);
    }
    for (let j of [-1, 1]) {
      const wire = (color, width, y = 0) => {
        c.beginPath();
        c.moveTo(X + j * 91, 704 + y);
        c.bezierCurveTo(X + 433 * j, 698 + y, X + 292 * j, 376 + y, X + 593 * j, 399 + y);
        c.bezierCurveTo(X + 641 * j, 405 + y, X + 724 * j, 499 + y, X + 793 * j, 479 + y);
        paint(c, null, color, width);
      };
      wire("#040411", 25, 14);
      wire("#221c38", 18);
      wire("#524575", 3, -5);
    }
    const panel = () => rect(c, 327, 100, 786, 772, 133, vy(c, 88, 876, "#292441", "#16142c", "#14122c", "#241737"), "#554569", 4);
    shade(c, 0, 22, 62, "#030111a8", panel);
    rect(c, 339, 112, 762, 744, 123, null, "#0c0c20", 5);
    for (let j of [-1, 1]) for (let k of [-1, 1]) bolt(c, X + j * 319, 486 + k * 313, 12, false, 0.54 * j * k);
    for (let j = 0; j < 11; j++) for (let k = 0; k < 12; k++) dot(c, 420 + 60 * j, 164 + 59 * k, 1.6, "#aea0d52b");
    glow(c, ox, oy, r * 1.8, r * 1.66, "#fa0057", 0.38 * p);
    if (!parts.noHeart) {
      tube(c, ox, oy + 10, r, 1, "#08091c", 58);
      tube(c, ox, oy, r, 1, "#655272", 46);
      tube(c, ox, oy + 2, r, 1, "#211735", 39);
      tube(c, ox, oy - 7, r, 1, "#a388b061", 7);
      if (p > 0) {
        op(c, live, () => {
          for (let [blur, size, col] of [[106, 38, "#ff005d"], [50, 36, "#f00a60"], [24, 28, "#ff0456"]])
            shade(c, 0, 0, blur, col, () => tube(c, ox, oy, r, p, col, size));
        });
        tube(c, ox, oy, r, p, alpha("#ff4390", live), 29);
        tube(c, ox, oy, r, p, alpha("#ffcae3", live), 17);
        tube(c, ox, oy - 3, r, p, "#fff5e8", 9);
        for (let j of [-1, 1]) {
          const [x, y] = hSide(1 - p, j), s = 1 - sm(1.55, 1.675, t);
          glow(c, ox + x * r, oy + y * r, 85, 85, "#fff4fe", s);
          star(c, ox + x * r, oy + y * r, 42 * s, white, t);
        }
      }
      for (let j of [-1, 1]) for (let u of [0.22, 0.632]) {
        const [a, b] = hSide(u, j), [g, h] = hSide(u + 5e-3, j);
        group(c, ox + a * r, oy + b * r, 1, Math.atan2(h - b, g - a), () => {
          glow(c, 0, 0, 36, 66, "#ff1c6e", sm(0.23, 0.83, p) * 0.67);
          rect(c, -7, -28, 14, 57, 6, vx(c, -7, 7, "#35314bd8", blend("#b297b5", "#ffbad9", p), "#292536c8"), "#08041866", 1.5);
          op(c, sm(0.24, 0.84, p), () => {
            rect(c, -6, -19, 3, 34, 1.5, "#ffcee5");
            ellipse(c, 0, -26, 6, 3, "#ffa6d5");
          });
          rect(c, -4, -22, 2.5, 42, 2, "#fff3ff7b");
        });
      }
    }
    for (let j = 0; j < 10; j++) {
      const a = (-0.92 + 0.204 * j) * PI, q = intv(1.335, 1.462, t), v = 1 - sm(1.452, 1.678, t);
      if (abs(sin(a)) > 0.85 || q <= 0 || v <= 0) continue;
      const x = ox + cos(a) * (322 + 55 * q), y = oy + sin(a) * (269 + 35 * q);
      stroke(c, x, y, x + cos(a) * 69 * v * q, y + sin(a) * 69 * v * q, alpha("#ff86dc", v), 8 * v);
    }
    glow(c, X, 756, 227, 91, "#ff115d", 0.44 * p);
    place(c, X, 755, 1 + 0.089 * perTap(t, (g) => wave(g, 22, 9)));
    tally(c, t, 0, 0, 517, 111, "#ffd9eb", "#9088a9");
    c.restore();
    tapSteps(t, (g) => touch(c, ox + 49, oy + 91, g, 1.05));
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
