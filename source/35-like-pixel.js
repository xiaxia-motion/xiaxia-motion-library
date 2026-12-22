// 像素暴击 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.pixel.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "1": ["#43277c", "#150e32"] }, "names": { "1": "像素暴击" } };
  const spec = { "id": 2, "key": "pixel", "name": "像素暴击", "help": "点三下，把像素心一层层点亮。", "times": [0.322, 0.733, 1.198, 1.784], "initial": 96, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.88333333, 1.875]], "frames": [225, 338, 225], "anchors": [[225, 225], [239.0625, 239], [253.125, 253], [267.1875, 267], [281.25, 281], [295.3125, 295], [309.375, 309], [323.4375, 323], [337.5, 338]] };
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
  function poly(c, ps, f, k, w = 1) {
    c.beginPath();
    c.moveTo(...ps[0]);
    for (let j = 1; j < ps.length; j++) c.lineTo(...ps[j]);
    c.closePath();
    paint(c, f, k, w);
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
  function stages(t) {
    return perTap(t, (age, i) => sm(-6e-3, 0.146, age));
  }
  const pxHeart = ["..###...###..", ".#####.#####.", "#############", "#############", "#############", ".###########.", "..#########..", "...#######...", "....#####....", ".....###.....", "......#......"];
  const digits = { "6": ["111", "100", "111", "101", "111"], "7": ["111", "001", "010", "010", "010"], "0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"], "9": ["111", "101", "111", "001", "111"], "8": ["111", "101", "111", "101", "111"], "+": ["000", "010", "111", "010", "000"], "×": ["000", "101", "010", "101", "000"] };
  function pixtext(c, text, x, y, s, col) {
    const w = (text.length * 4 - 1) * s;
    for (let j = 0; j < text.length; j++) digits[text[j]].forEach((row, b) => {
      [...row].forEach((v, a) => {
        if (v === "1") {
          c.fillStyle = col;
          c.fillRect(x - w / 2 + (4 * j + a) * s, y - 2.5 * s + b * s, s + 0.2, s + 0.2);
        }
      });
    });
  }
  function pstar(c, x, y, r, col) {
    if (r <= 0) return;
    rect(c, x - r, y - r * 0.19, 2 * r, r * 0.38, 0, col);
    rect(c, x - r * 0.19, y - r, r * 0.38, 2 * r, 0, col);
    rect(c, x - r * 0.445, y - r * 0.445, 0.89 * r, 0.89 * r, 0, col);
  }
  function pixelCore(c, t, full = false) {
    let pot = perTap(t, (age, j) => sm(-0.037, 0.129, age) * [0.413, 0.316, 0.271][j]), hit = perTap(t, (age) => bump(age, 0, 0.065, 0.039)), k = perTap(t, (age, j) => wave(age, 23, 8) * (0.75 + 0.24 * j)), size = 29.7 * (1 - 0.115 * hit + 0.116 * k);
    const exists = (x, y) => pxHeart[y]?.[x] === "#";
    const reverse = sm(-0.057, 0.121, t);
    let hb = full ? 1 : pot;
    place(c, 0, -50 + hit * 13 - k * 31, 1);
    glow(c, 0, -12, 379, 362, "#ff123c", 0.39 * hb);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 13; x++) {
      if (!exists(x, y)) continue;
      const edge = !exists(x - 1, y) || !exists(x + 1, y) || !exists(x, y - 1) || !exists(x, y + 1);
      const b = (10 - y + 0.36 * rand(x + 13 * y)) / 11;
      const f = full ? 1 : sm(b - 0.13, b + 0.06, pot);
      const fill = ["#ff8e91", "#ff6866", "#ff4e64", "#ff274e", "#fe2542", "#ef1941", "#ee1243", "#d40c3d", "#ae0742", "#980a47", "#96183b"][y];
      const col = y === 2 && x === 3 || y === 2 && x === 4 || y === 3 && x === 2 || y === 1 && x === 9 ? "#fff3de" : edge ? y > 4 ? "#870934" : "#ff8392" : fill;
      const ao = full ? 1 : reverse, xx = (x - 6.5) * size, yy = (y - 5.3) * size;
      rect(c, xx, yy + 5, size - 0.65, size - 0.1, 1, edge ? "#120a36" : "#291448");
      rect(c, xx, yy, size - 0.65, size - 0.65, 1.8, blend(edge ? "#988cc7" : "#392b61", col, f));
      if (f > 0.01) rect(c, xx + 1, yy + 0.6, size - 3, 1.6, 1, alpha("#ffffff", 0.2 * f));
    }
    c.restore();
  }
  shots[2] = (c, t, parts = {}) => {
    const focus = stages(t) / 3, u = perTap(t, (age) => wave(age, 25, 9));
    for (let j = 0; j < 37; j++) {
      const z = 2 + 3.7 * rand(671 + j);
      rect(c, rand(773 + j) * 1440, mod(rand(481 + j) * 905 - 32 * t, 909), z, z, 0, alpha("#cdacff", 0.23 + 0.2 * sin(3 * t + j)));
    }
    glow(c, 721, 553, 710, 599, "#9232ff", 0.21);
    place(c, X, 485 - 11 * u + 4 * sin(t * 3), 1 + 0.032 * u, 0.016 * u);
    shade(c, 0, 26, 40, "#080316b8", () => rect(c, -425, -294, 850, 632, 88, vy(c, -320, 329, "#473185", "#6137c0", "#341471", "#523098"), "#1c0d40", 4));
    rect(c, -426, -316, 852, 616, 87, vy(c, -316, 301, "#c9acff", "#8964ff", "#5d42c0"), "#d7baff", 4);
    rect(c, -413, -301, 826, 585, 77, null, "#39275f44", 2);
    rect(c, -369, -267, 738, 518, 44, vy(c, -267, 252, "#1b102d", "#39225e", "#aa8aff"));
    rect(c, -360, -256, 720, 494, 41, rad(c, 0, -20, 418, "#2a1850", "#130e2a", "#090920"), "#24143f", 5);
    clip(c, -359, -255, 718, 492, 39, () => {
      for (let k = -6; k < 8; k++) stroke(c, -378, 31.5 * k, 378, 31.5 * k, "#8b5dc520", 1.45);
      for (let k = -11; k < 12; k++) stroke(c, 31.5 * k, -256, 31.5 * k, 246, "#8b5dc520", 1.45);
      if (!parts.noHeart) pixelCore(c, t);
      const num2 = 96 + taps.filter((v) => v <= t + 1e-5).length;
      pixtext(c, "×" + num2, 0, 168 - 10 * u, 16.3 + 1.44 * u, blend("#e4d7ff", "#fff69c", focus));
      for (let m = 0; m < 8; m++) {
        const a = m < 4 ? -1 : 1, j = m % 4;
        const k = sm(0.12, 0.82, t), x = a * [270, 294, 233, 264][j], y = [-139, -20, 59, 142][j] - 7 * sin(3 * t + m);
        const size = [24, 9, 15, 8][j] * (0.31 + 0.72 * k + 0.31 * sin(7 * t + m * 3));
        pstar(c, x, y, size, j % 2 ? "#ff7cf5" : "#ffde44");
      }
      for (let j = 0; j < 102; j++) stroke(c, -365, -256 + 5 * j, 365, -256 + 5 * j, "#0e022718", 1.65);
      poly(c, [[-405, -292], [-78, -292], [-349, 178], [-405, 204]], "#ffffff08");
    });
    for (let x of [-392, 392]) for (let y of [-206, 197]) bolt(c, x, y, 8.5, false, 0.7);
    for (let j = 0; j < 3; j++) dot(c, -46 + 46 * j, 274, 7.5, focus > (j + 0.1) / 3 ? ["#ffca1c", "#ff748f", "#4cffec"][j] : "#432377", "#8861bc", 2);
    if (!parts.mini && !parts.manual) tapSteps(t, (age, j) => {
      if (age < -0.095 || age > 0.266) return;
      const a = sm(-0.099, -0.011, age) * (1 - sm(0.079, 0.236, age)), sz = 14, q = 1 + round(2.1 * sm(-0.015, 0.149, age));
      op(c, a, () => group(c, 96, 12, 1, 0, () => {
        for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) {
          if (abs(Math.hypot(x, y) - q) < 0.51) rect(c, x * sz - 6, y * sz - 6, 12, 12, 0, "#fffdd6");
        }
        rect(c, -9, -9, 18, 18, 1, "#fffcb7");
      }));
    });
    c.restore();
    const burst = intv(taps[2], 1.748, t);
    if (burst > 0 && burst < 1) for (let j = 0; j < 14; j++) {
      const a = TAU * j / 14 + PI / 14, rr = 330 + 266 * out(burst), xx = X + cos(a) * rr, yy = 468 + sin(a) * rr * 0.683 + burst ** 3 * 47;
      let r = sin(PI * burst) * (8 + 19 * rand(j * 14));
      if (j % 2) pstar(c, xx, yy, r, j % 3 ? "#fff862" : "#f997ff");
      else rect(c, xx - r * 0.5, yy - r * 0.5, r, r, 1, j % 4 ? "#82fffb" : "#ff4765");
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
