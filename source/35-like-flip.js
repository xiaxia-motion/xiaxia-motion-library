// 翻牌破万 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.flip.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "4": ["#ffdc65", "#f3932b"] }, "names": { "4": "翻牌破万" } };
  const spec = { "id": 5, "key": "flip", "name": "翻牌破万", "help": "连按三下，翻过 9999。", "times": [0.248, 0.656, 1.113, 1.785], "initial": 9997, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.86666667, 1.875]], "frames": [563, 675, 562.5], "anchors": [[562.5, 563], [576.5625, 577], [590.625, 591], [604.6875, 605], [618.75, 619], [632.8125, 633], [646.875, 647], [660.9375, 661], [675, 675]] };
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
  const flipTimes = taps.map((k) => k - 0.145);
  function flap(c, x, y, prev, next, t, lit) {
    place(c, x, y, 1);
    const turn = prev !== next ? sat(t / 0.145) : 1;
    rect(c, -75, -129, 150, 273, 15, "#0a0b10", "#5e5a5a", 2);
    function half(val, dir, sy = 1, sh = 0) {
      if (abs(sy) < 4e-3) return;
      const top = dir < 0, yy = top ? -125 : 3;
      place(c, 0, 0, 1, 0, sy);
      rect(c, -71, yy + 4, 142, 122, 11, "#090a12");
      const pencil = top ? ["#484752", "#272631"] : ["#33303d", "#1b1b24"];
      const color = top ? ["#fffefd", "#ede7dd"] : ["#d7d2cf", "#fffdf9"];
      rect(c, -70, yy, 140, 122, 10, vy(c, yy, yy + 122, ...pencil), "#ffffff16", 1.4);
      clip(c, -70, yy, 140, 122, 10, () => {
        group(c, 0, 0, 1, 0, () => txt(c, val, -1, 7, 206, vy(c, yy * 0.79, yy + 100, ...color), 780, num), 1.208);
        if (sh > 0) rect(c, -70, yy, 140, 122, 10, alpha("#060610", sh));
      });
      c.restore();
    }
    half(next, -1, 1, 0.28 * (1 - turn));
    half(prev, 1, 1, 0.25 * turn);
    if (turn < 0.5) half(prev, -1, cos(turn * PI), turn * 0.75);
    else half(next, 1, -cos(turn * PI), (1 - turn) * 0.65);
    for (let j of [-1, 1]) {
      rect(c, j * 68 - 4, -16, 9, 33, 3, "#100d15");
      rect(c, j * 68 - 5, -12, 10, 24, 3, vy(c, -12, 12, "#ffc675", "#fffbbb", "#b77b3e", "#6d4629"), "#150e0c", 1);
    }
    c.restore();
  }
  function panelKey(c, x, y, t, show = true) {
    let press = 0;
    for (let a of flipTimes) press += bump(t, a, 0.053, 0.083);
    const dp = 14 * press;
    dot(c, x, y + 13, 116, "#272323");
    dot(c, x, y, 119, vy(c, y - 119, y + 119, "#858383", "#fffff7", "#b2aca4"), "#756854", 4);
    dot(c, x, y, 108, "#372024");
    dot(c, x, y + 8, 99, "#7a112a");
    dot(c, x, y - 6 + dp, 99, vy(c, y - 97, y + 97, "#ff9a80", "#ff4257", "#df1937"), "#960929", 3);
    dot(c, x, y - 6 + dp, 93, null, "#ffcab259", 3);
    if (show) heart(c, x, y - 4 + dp, 56 - 0.084 * 56 * press, "#fff6e3");
    for (let a of flipTimes) touch(c, x + 10, y + 31, t - a, 1.04);
  }
  shots[5] = (c, t, parts = {}) => {
    const shake = perTap(t, (age, j) => wave(age, 27, 11 - j)), p = sm(1.262, 1.49, t);
    glow(c, X, 755, 691, 125, "#b85808", 0.44);
    place(c, X, Y - 11 + 9 * shake + 4 * sin(3 * t), 1 + 0.021 * shake, -0.021 + 0.019 * shake);
    shade(c, 6, 42, 53, "#8d360b63", () => rect(c, -574, -191, 1148, 437, 76, vy(c, -219, 258, "#806744", "#fff6de", "#d3ae6f", "#93643c", "#6b4936"), "#814820", 3));
    rect(c, -577, -221, 1154, 434, 78, vy(c, -221, 211, "#fffbee", "#fff2ce", "#dfbb8d"), "#e8c185", 3);
    rect(c, -572, -214, 1144, 419, 76, null, "#ffffff9a", 5);
    rect(c, -277, -162, 811, 325, 38, vy(c, -162, 164, "#956e40", "#eee0be", "#fff3d8"));
    rect(c, -269, -154, 795, 310, 32, vy(c, -155, 153, "#110f19", "#211e27", "#101018"), "#443328", 4);
    for (let a of [-1, 1]) for (let b of [-1, 1]) bolt(c, 513 * a, b * 181, 9, true, a * b * 0.52);
    for (let j = 0; j < 3; j++) {
      const x = -423 + j * 32;
      dot(c, x, -158, 9, "#746043");
      dot(c, x, -158, 6.3, t > flipTimes[j] ? "#ff3e3e" : "#8d876e");
      if (t > flipTimes[j]) glow(c, x, -158, 25, 25, "#ff320b", 0.79);
    }
    panelKey(c, -392, 0, t, !parts.noHeart);
    for (let i = 0; i < 5; i++) {
      let step = flipTimes.filter((z) => t >= z).length;
      const curr = String(9997 + step).padStart(5, " "), last = String(9997 + max(0, step - 1)).padStart(5, " ");
      const dt = step === 0 ? 1 : t - flipTimes[step - 1] - 9e-3 * (4 - i);
      const lift = i > 0 && parts.bubbles > 0.345;
      flap(c, -178 + i * 153, -2, lift ? " " : last[i], lift ? " " : curr[i], dt, p);
    }
    for (let i = 0; i < 6; i++) rect(c, -440 + 19 * i, 160, 9, 23, 5, vy(c, 160, 182, "#5c4333", "#997d56"), "#fff6d6", 1.2);
    c.restore();
    if (t > 1.36) {
      const energy = bump(t, 1.469, 0.063, 0.186);
      glow(c, X + 100, 362, 760, 187, "#ffce61", 0.48 * energy);
      for (let j = 0; j < 32; j++) {
        let u = sat((t - 1.36 - 0.037 * rand(j * 6)) / (0.77 + 0.32 * rand(j + 524)));
        const dx = rand(136 + j) * 2 - 1, v = rand(631 + j);
        const x = 724 + dx * (424 + 303 * out(u)), y = 333 - (231 + 156 * v) * out(u) + 379 * u * u + 29 * (j % 2);
        let k = sin(PI * u) ** 0.57 * 2.24;
        if (j % 6 === 1) star(c, x, y, 26 * k, "#fff6d2", 3 * u);
        else group(c, x, y, k, dx * u * 6, () => rect(c, -5, -13, 11, 26, 2, ["#ff304a", "#af40ea", "#1756ed", "#ffe44e", "#fff9e6"][j % 5]), k * (0.21 + 0.79 * abs(cos(u * PI * 3))));
      }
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
