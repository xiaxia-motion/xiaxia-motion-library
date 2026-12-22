// 猫爪盖章 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.paw.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "2": ["#fff3cf", "#ffb179"] }, "names": { "2": "猫爪盖章" } };
  const spec = { "id": 3, "key": "paw", "name": "猫爪盖章", "help": "点两下，盖一轻一重两枚爪印。", "times": [0.105, 0.707, 1.839], "initial": 607, "cues": [0.46875, 0.9375], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.86666667, 1.875]], "frames": [338, 450, 337.5], "anchors": [[337.5, 338], [351.5625, 352], [365.625, 366], [379.6875, 380], [393.75, 394], [407.8125, 408], [421.875, 422], [435.9375, 436], [450, 450]] };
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
  function rayBurst(c, x, y, t, k, r, cols, count = 14, spin = 0) {
    if (t < 0 || t > 1.06) return;
    for (let n = 0; n < count; n++) {
      const u = sat((t - 0.064 * rand(n + 82)) / (0.62 + 0.32 * rand(n + 88))), a = (n + 0.11) * TAU / count + spin + 0.16 * rand(n) - 0.08;
      let R = r * (0.35 + (0.48 + 0.27 * rand(n * 43)) * out(u)), q = sin(PI * pow(u, 0.78)), xx = x + cos(a) * R, yy = y + sin(a) * R * 0.82 + u * u * r * 0.18, z = q * (11 + rand(21 * n) * 13) * k;
      if (x === 531) z *= 1 - sm(686, 731, xx) * sm(339, 417, yy) * (1 - sm(567, 658, yy));
      const col = cols[n % cols.length];
      if (n % 4 === 0) star(c, xx, yy, z * 1.43, col, 0.41 * u);
      else if (n % 4 === 1) group(c, xx, yy, 1, a + 0.5 * PI, () => rect(c, -z * 0.26, -z * 1.16, z * 0.52, z * 2.32, z * 0.2, col));
      else if (n % 4 === 2) ball(c, xx, yy, z * 0.52, col, blend(col, ink, 0.12));
      else group(c, xx, yy, 1, spin + 0.48 * cos(n) + sin(n) * u, () => heart(c, 0, 0, z, col));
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
  function printMark(c, t, r = 1) {
    const pop = perTap(t, (g) => wave(g, 23, 8)), a = sm(0.456, 0.542, t);
    place(c, -37, -20, 1 + 0.13 * pop, -0.13 + 0.08 * pop);
    const col = blend("#d4bbac", "#f04840", a);
    const active = vy(c, -120, 150, blend("#ffbda0", "#ff645f", sm(0.911, 1.017, t)), blend("#ff7761", "#eb3739", sm(0.911, 1.017, t)));
    heart(c, 0, 18, 135, a > 0 ? active : null, col, 13);
    for (let i = -1.5; i <= 1.5; i++) {
      const x = i * 75, y = abs(i) > 1 ? -105 : -142;
      ellipse(c, x, y, 24, 32, a > 0 ? active : null, col, 10, i * 0.28);
    }
    if (a > 0.92) {
      for (let j = 0; j < 138; j++) {
        let x = rand(400 + j) * 225 - 112, y = rand(89 + j) * 140 - 39;
        if (y > 99 - abs(x) * 0.65) continue;
        dot(c, x, y, rand(j + 200) * 2 + 0.65, "#ffefd7bb");
      }
      if (t < pulseT * 2 - 0.012) {
        c.restore();
        return;
      }
      const blink = 1 - 0.95 * bump(t, pulseT * 3, 0.059);
      ellipse(c, -43, -8, 9, 14 * blink, "#7a2020");
      ellipse(c, 43, -8, 9, 14 * blink, "#7a2020");
      c.beginPath();
      c.moveTo(-18, 10);
      c.bezierCurveTo(-13, 27, -4, 27, 0, 16);
      c.bezierCurveTo(4, 27, 13, 27, 18, 10);
      paint(c, null, "#7d2721", 5);
      ellipse(c, -71, 16, 16, 8, "#ff9980");
      ellipse(c, 71, 16, 16, 8, "#ff9980");
    }
    c.restore();
  }
  function catLimb(c, x, y, s, an, flatten = 0) {
    const f = sat(flatten);
    place(c, x, y, s * (1 + 0.074 * f), an, s * (1 - 0.098 * f));
    const fur = () => {
      c.beginPath();
      c.moveTo(-131, -1440);
      c.lineTo(-124, -177);
      c.bezierCurveTo(-119, -105, -194, -91, -190, 35);
      c.bezierCurveTo(-178, 222, 159, 237, 183, 55);
      c.bezierCurveTo(205, -79, 123, -92, 123, -176);
      c.lineTo(150, -1440);
      c.closePath();
    };
    const shadeY = 36 - 22 * f;
    shade(c, -12, shadeY, 48 - 26 * f, "#8f361445", () => {
      fur();
      paint(c, vx(c, -197, 190, "#ad4e25", "#ed7f2b", "#ffb354", "#ffd88c", "#ffbb73", "#d8642a"));
    });
    c.save();
    fur();
    c.clip();
    for (let j = 0; j < 7; j++) {
      const yy = -257 - 113 * j;
      for (let side of [-1, 1]) group(c, 0, yy + (side === 1 ? 24 : -23), side, 0, () => {
        c.beginPath();
        c.moveTo(136, -33);
        c.bezierCurveTo(87, -26, 70, -4, 18, 9);
        c.bezierCurveTo(62, 18, 109, -3, 144, 36);
        paint(c, "#b94b20af");
      }, 1);
    }
    c.beginPath();
    c.moveTo(-204, -83);
    c.bezierCurveTo(-151, -148, -96, -62, -37, -119);
    c.bezierCurveTo(41, -156, 42, -56, 112, -109);
    c.lineTo(226, -106);
    c.lineTo(201, 237);
    c.lineTo(-208, 241);
    c.closePath();
    paint(c, rad(c, -46, -31, 263, "#fffffa", "#fff2d3", "#e6a772", "#b96c41"));
    for (let j = 0; j < 445; j++) {
      const xx = rand(3 * j) * 367 - 183, yy = rand(j + 24) * 788 - 710, b = 18 * rand(907 + j);
      stroke(c, xx, yy, xx + 0.049 * xx, yy + b + 6, j % 4 ? "#ffffff45" : "#82371124", 1 + rand(j) * 1.86);
    }
    glow(c, -89, -240, 61, 507, "#fff0b8", 0.24);
    c.restore();
    glow(c, -10, 145, 219, 94, "#98441b", 0.36);
    for (let j of [0, 3, 1, 2]) {
      let d = j - 1.5, xx = d * (88 + 3 * f), yy = abs(d) < 1 ? 135 : 87;
      group(c, xx, yy, 1 - 0.04 * abs(d) + 0.044 * f, -d * 0.19, () => {
        ellipse(c, 2, 21, 59, 72, rad(c, -4, 35, 94, "#ab62306e", "#8b3d1649", "#9c481700"));
        ellipse(c, 0, 9, 61, 81, vy(c, -78, 101, "#fff2d400", "#fff0cd", "#ffd69d", "#bb6b35"));
        ellipse(c, -1, 0, 59, 80, rad(c, -17, -13, 99, "#fffef5", "#fff4d7", "#ffe3b8", "#fff9e100"));
        for (let u = 0; u < 31; u++) {
          const ax = rand(u + 83 * j) * 83 - 40, ay = rand(u * 3 + j) * 76 - 42;
          stroke(c, ax, ay, ax - 3 * d, ay + 7 + rand(u + 13 * j) * 9, "#fffef5ad", 1.8);
        }
        arcFuzz(c, -22, 39, 24, 18);
      }, 1 - 0.064 * f);
    }
    glow(c, 4, 11, 161, 117, "#fff8df", 0.52);
    group(c, 0, -176, 1, 0.033 + 0.093 * f, () => {
      rect(c, -134, -33, 268, 67, 19, vx(c, -133, 133, "#a13427", "#ff553d", "#fe795a", "#cf331e", "#941721"));
      rect(c, -131, -26, 260, 5, 2, "#ffd098a0");
      rect(c, -129, 17, 259, 4, 2, "#93172291");
      for (let j = -5; j < 6; j++) stroke(c, 21 * j - 5, 8, 21 * j + 6, 8, "#ffce91", 2);
      const a = 13 + 6 * f;
      dot(c, a, -1, 47, "#551e193b");
      ball(c, a, -3, 41, "#fffb9f", "#b95906");
      ellipse(c, a - 9, -22, 16, 5, "#fffde0", null, 1, -0.37);
      dot(c, a, 8, 8, "#823f16");
      stroke(c, a, 12, a, 34, "#913618", 5);
    });
    c.restore();
  }
  function arcFuzz(c, x, y, w, h) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + w * 0.54, y + h, x + w, y + 0.44 * h);
    paint(c, null, "#fff7dfb0", 3.6);
  }
  function pawPosition(t) {
    const s = sm(0.139, pulseT, t), up = bump(t, 0.707, 0.102, 0.115), leave = sm(0.976, 1.333, t);
    const x = 392 + 117 * s - 61 * up - 179 * leave;
    const y = -111 + 555 * s - 381 * up - 586 * leave + 11 * wave(t - pulseT, 23, 7) + 17 * wave(t - 2 * pulseT, 24, 8);
    return { x, y, z: 0.934 - 0.077 * s + 0.06 * up + 0.069 * leave, a: -0.206 - 0.129 * s + 0.156 * up - 0.16 * leave };
  }
  shots[3] = (c, t, parts = {}) => {
    const hit = bump(t, pulseT, 0.052, 0.082) + bump(t, 2 * pulseT, 0.041, 0.086), j = wave(t - pulseT, 23, 7) + 1.18 * wave(t - pulseT * 2, 25, 7);
    const y = 497 + 20 * j + 10 * hit + 2 * sin(5 * t), x = X - 18 + 3 * j;
    group(c, x, y, 0.99 - 0.023 * hit, -0.083 - 0.052 * j, () => {
      shade(c, 7, 49, 58, "#8b411856", () => rect(c, -378, -261, 764, 532, 56, "#dfa879"));
      for (let a = 2; a >= 0; a--) {
        place(c, 0, a * 7, 1, a * 0.092);
        rect(c, -381, -265, 762, 530, 54, vy(c, -240, 266, "#fffdf2", "#fffae9", "#fff6dc"), "#ecc7a0", 2);
        c.restore();
      }
      rect(c, -362, -246, 724, 492, 42, null, "#edc49a", 3);
      c.save();
      c.setLineDash([11, 12]);
      rect(c, -346, -230, 692, 460, 32, null, "#f2c8a1aa", 3);
      c.restore();
      for (let j2 = 0; j2 < 2; j2++) for (let k = 0; k < 2; k++) star(c, (j2 - 0.5) * 590, (k - 0.5) * 363, 11, "#ffb761", 0.22);
      place(c, -109, 26, 0.97);
      if (!parts.noHeart) printMark(c, t);
      c.restore();
      stroke(c, 28, -112, 28, 118, "#eed9be", 3);
      tally(c, t, 195, 3, 607, 132, "#cf3932", "#996748", taps.slice(0, 2));
    });
    const px = x - 149, py = y - 1;
    for (let k = 0; k < 2; k++) rayBurst(c, px, py, t - taps[k], 0.913 + 0.51 * k, 314 + 95 * k, ["#fa442c", "#ffa619", "#e14834", "#ff9925"], 9 + 4 * k, 0.67);
    const wink = intv(1.318, 1.756, t);
    group(c, px - 164 - 35 * wink, py - 121 - 168 * wink, 1, -0.191, () => heart(c, 0, 0, 48 * sin(PI * wink), "#ff6068", white, 4));
    const pose = pawPosition(t);
    if (!parts.noPaw) catLimb(c, pose.x, pose.y, pose.z, pose.a, hit);
    for (let i = 0; i < 3; i++) {
      const a = sm(1.043 + i * 0.052, 1.236 + i * 0.06, t) * (1 - sm(1.69, 2, t)), xx = px + [-232, -105, 222][i];
      star(c, xx, py + [-103, -246, -221][i], a * (20 + 7 * sin(7 * t + i)), "#ffaf08", 0.18 * sin(i + t));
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
