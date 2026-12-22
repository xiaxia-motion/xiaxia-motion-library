// 果冻爆赞 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.jelly.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "0": ["#fffefe", "#e1e6f5"] }, "names": { "0": "果冻爆赞" } };
  const spec = { "id": 1, "key": "jelly", "name": "果冻爆赞", "help": "连按三下，等果冻心冲破一千。", "times": [0.378, 0.734, 1.196, 3.205], "initial": 996, "cues": [0.46875, 0.9375, 1.40625, 1.875], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.88333333, 1.875], [2.11666667, 2.109375], [2.35, 2.34375], [2.58333333, 2.578125], [2.81666667, 2.8125], [3.05, 3.046875], [3.28333333, 3.28125], [3.51666667, 3.515625], [3.75, 3.75]], "frames": [0, 225, 0], "anchors": [[0, 0], [14.0625, 14], [28.125, 28], [42.1875, 42], [56.25, 56], [70.3125, 70], [84.375, 84], [98.4375, 98], [112.5, 113], [126.5625, 127], [140.625, 141], [154.6875, 155], [168.75, 169], [182.8125, 183], [196.875, 197], [210.9375, 211], [225, 225]] };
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
  function rings(c, x, y, r, t, color = white) {
    if (t < 0 || t > 0.36) return;
    const u = t / 0.36;
    op(c, (1 - u) ** 1.15, () => {
      dot(c, x, y, r * (0.3 + out(u) * 0.83), alpha(color, 0.2 * (1 - u)), color, 4 * (1 - u) + 1);
      dot(c, x, y, r * 0.21 * (1 - u), color);
    });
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
  const skinCache = new Map();
  function heartSkin(kind) {
    if (skinCache.has(kind)) return skinCache.get(kind);
    const n = DPR > 1.75 ? 1460 : DPR < 0.86 ? 486 : 872, h = n, r = n * 0.479, m = surface(n, n, 1), cx = n / 2, cy = n / 2;
    heart(m, cx, cy, r, white);
    const image = m.getImageData(0, 0, n, n), p = image.data, Z = new Float32Array(n * n);
    for (let j = 0; j < Z.length; j++) Z[j] = p[4 * j + 3] > 122 ? n : 0;
    for (let a of [1, -1]) {
      let z = a > 0 ? n * n - n : n, j = a > 0 ? n : n * n - n - 1;
      for (; a > 0 ? j < z : j >= z; j += a) if (Z[j]) Z[j] = min(Z[j], Z[j - a] + 1, Z[j - a * n] + 1, Z[j - a * n - a] + 1.4142, Z[j - a * n + a] + 1.4142);
    }
    const temp = new Float32Array(Z.length);
    function blur(k) {
      const dn = 1 / (2 * k + 1);
      for (let y = 0; y < n; y++) {
        let b = y * n, sum = 0;
        for (let x = 0; x <= 2 * k; x++) sum += Z[b + x];
        for (let x = k; x < n - k - 1; x++) {
          temp[b + x] = sum * dn;
          sum += Z[b + x + k + 1] - Z[b + x - k];
        }
      }
      for (let x = 0; x < n; x++) {
        let sum = 0;
        for (let y = 0; y <= 2 * k; y++) sum += temp[x + n * y];
        for (let y = k; y < n - k - 1; y++) {
          Z[x + y * n] = sum * dn;
          sum += temp[x + (y + k + 1) * n] - temp[x + (y - k) * n];
        }
      }
    }
    blur(round(n * 0.018));
    blur(round(n * 0.018));
    blur(round(n * 0.017));
    blur(round(n * 0.016));
    let tones = {
      berry: [[171, 3, 55], [249, 24, 68], [255, 106, 119], [255, 112, 74]],
      melon: [[184, 11, 71], [255, 37, 101], [255, 145, 145], [255, 152, 42]],
      blue: [[26, 33, 169], [39, 98, 255], [104, 211, 255], [48, 232, 255]],
      lilac: [[93, 12, 176], [149, 65, 255], [241, 144, 251], [255, 80, 210]],
      honey: [[207, 77, 15], [255, 174, 14], [255, 238, 96], [255, 227, 56]],
      pearl: [[68, 79, 112], [135, 154, 188], [204, 215, 235], [152, 170, 208]]
    }[kind];
    for (let j = 0; j < n * n; j++) {
      if (!p[4 * j + 3]) continue;
      const x = (j % n - cx) / r, y = (floor(j / n) - cy) / r, u = Z[j] / r;
      const h0 = (0.41 - 0.271 * sm(0.09, 0.32, u)) / sqrt(6e-3 + u), a0 = -(Z[j + 1] - Z[j - 1]) * 0.5 * h0 + x * 0.53, b0 = -(Z[j + n] - Z[j - n]) * 0.5 * h0 + y * 0.42;
      const g = 1 / sqrt(1 + a0 * a0 + b0 * b0), a = a0 * g, b = b0 * g;
      const v = sat(0.18 + 0.65 * g - 0.25 * a - 0.43 * b - 0.22 * y - 0.24 * exp(-u * 7));
      const q0 = v < 0.53 ? 0 : 1, l = q0 === 0 ? v / 0.53 : (v - 0.53) / 0.47;
      const refl = exp(-((a + 0.39) ** 2 * 30 + (b + 0.56) ** 2 * 60)) * 0.63 + exp(-((a - 0.64) ** 2 * 60 + (b + 0.36) ** 2 * 20)) * 0.26;
      const edge = (1 - g) ** 2 + exp(-((u - 0.037) ** 2) * 1520) * (0.3 + 0.11 * cos(x * 4));
      const under = exp(-((u - 0.15) ** 2) * 45) * 0.89 * sat(0.05 + y + 0.22 * x), hot = exp(-((a - 0.34) ** 2 * 17 + (b - 0.62) ** 2 * 64)) * 0.54;
      for (let k = 0; k < 3; k++) {
        const base2 = mix(tones[q0][k], tones[q0 + 1][k], l);
        let val = mix(base2, tones[3][k], sat(under + hot * 0.9));
        val = mix(val, 255, sat(refl + edge * 0.85 + hot * 0.34));
        p[j * 4 + k] = val;
      }
    }
    m.putImageData(image, 0, 0);
    skinCache.set(kind, m.canvas);
    return m.canvas;
  }
  function jelly(c, x, y, r, col = "berry", t = 0, tilt = 0, stretch = 1, shine = 1) {
    if (r <= 0.1) return;
    place(c, x, y, r, tilt, r * stretch);
    const width = 1 / 0.479;
    c.drawImage(heartSkin(col), -width * 0.5, -width * 0.5, width, width);
    if (shine > 1e-3) {
      const a = 0.026 * sin(t * 3.32);
      op(c, shine, () => {
        const g = lin(c, -0.71, -0.29, -0.52, -0.715, "#ffffff20", "#fffffffc", "#ffffffb8");
        c.beginPath();
        c.moveTo(-0.846 + a, -0.32);
        c.bezierCurveTo(-0.793 + a, -0.58, -0.531 + a, -0.733, -0.372 + a, -0.612);
        c.bezierCurveTo(-0.287 + a, -0.523, -0.501 + a, -0.52, -0.631 + a, -0.383);
        c.bezierCurveTo(-0.79 + a, -0.211, -0.875 + a, -0.225, -0.846 + a, -0.32);
        paint(c, g);
        ellipse(c, -0.826 + a, -0.15, 0.034, 0.054, "#ffffffba", null, 1, 0.36);
        ellipse(c, 0.625 + a, -0.529, 0.172, 0.05, "#ffffffa2", null, 1, 0.468);
        c.beginPath();
        c.moveTo(0.925, -0.039);
        c.bezierCurveTo(0.82, 0.234, 0.44, 0.474, 0.116, 0.754);
        c.bezierCurveTo(0.473, 0.558, 0.865, 0.175, 0.925, -0.039);
        paint(c, "#ffe1de8a");
      });
    }
    c.restore();
  }
  function pill(c, x, y, w, h, tone = "white", depth = 24) {
    const light = tone === "white";
    place(c, x, y, 1);
    const r = h / 2;
    glow(c, 0, r + depth, w * 0.64, h * 0.29, light ? "#465071" : "#bd174a", 0.25);
    shade(c, 0, 22, 44, light ? "#27376c35" : "#a1004d36", () => rect(c, -w / 2, -r + depth, w, h, r, vx(c, -w * 0.5, w * 0.5, ...light ? ["#afb6ce", "#e1e5ef", "#c4cbde", "#eff2fc", "#aab3cd"] : ["#cd164b", "#ff5d83", "#e31255", "#ff4478", "#a20642"])));
    rect(c, -w / 2, -r, w, h, r, vy(c, -r, r, ...light ? ["#ffffff", "#ffffff", "#f9fafe", "#e7ecf6"] : ["#ff8497", "#ff476b", "#ff245d", "#ec104e"]), light ? "#dbe1ee" : "#ef2856", 2);
    rect(c, -w / 2 + 4, -r + 4, w - 8, h - 8, r, null, light ? "#ffffffea" : "#ffccd793", 6);
    c.restore();
  }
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
  function stages(t) {
    return perTap(t, (age, i) => sm(-6e-3, 0.146, age));
  }
  function jstate(t) {
    const power = stages(t), d = t - downbeat;
    const count = perTap(t, (age, n) => bump(age, 0, 0.083, 0.049) * (0.72 + 0.303 * n)), kick = perTap(t, (age, n) => (0.86 + 0.25 * n) * wave(age - 6e-3, 24, 7.7));
    const wind = sm(1.516, 1.865, t), explode = sm(-3e-3, 0.11, d), stage = sm(-8e-3, 0.179, d) * (1 - sm(0.647, 0.953, d));
    const pop = bump(d, 0.127, 0.067, 0.108), bounce = wave(d - 0.168, 19, 5.2), press = bump(d, 0.917, 0.065, 0.052), recoil = wave(d - 0.934, 21.5, 5.9), jump = bump(d, 1.408, 0.093, 0.088);
    const big = power / 3 * (1 - explode);
    const side = 1 + 0.124 * big - 0.073 * count + 0.047 * kick - 0.174 * wind * (1 - explode) + 0.108 * stage - 0.077 * press + 0.033 * recoil - 0.07 * jump;
    const px = X - 12 * count + 6 * kick, py = 510 + 19 * count - 12 * kick + 35 * wind * (1 - explode) + 18 * press - 12 * recoil + 19 * jump;
    const tilt = 0.023 * count - 0.014 * kick - 0.057 * wind * (1 - explode) + 0.024 * press;
    const homeX = px - 192 * side * cos(tilt), homeY = py - 192 * side * sin(tilt);
    const settle = sm(0.496, 0.918, d), boom = sm(-2e-3, 0.126, d) * (1 - settle);
    const kick2 = bump(d, pulseT, 0.061, 0.123), beat = wave(d - pulseT, 23, 7);
    const scale = 1 + 0.071 * big + 0.141 * kick - 0.059 * count - 0.211 * wind * (1 - explode) + 0.095 * explode - 0.139 * press + 0.198 * recoil - 0.112 * jump;
    let radius = mix(134 * scale, 282 + 32 * pop + 19 * bounce + 22 * kick2 + 18 * beat, boom);
    const x = mix(homeX, 720 + 17 * bounce, boom), y = mix(homeY - 43 * kick + 19 * count + 28 * press - 69 * recoil + 39 * jump, 348 - 17 * pop + 22 * bounce - 27 * beat, boom) - 135 * sin(PI * settle);
    const stretch = 1 + 0.172 * kick - 0.207 * count - 0.237 * wind * (1 - explode) + 0.063 * pop + 0.063 * bounce * boom - 0.339 * press + 0.154 * recoil - 0.197 * jump;
    return { x, y, r: radius, tilt: -0.062 * explode - 0.104 * kick + 0.128 * bounce * boom - 0.064 * beat + 0.072 * jump, sy: stretch, side, px, py, angle: tilt, count, kick, power, wind, press, recoil, d, pop, stage, explode, boom, settle, jump };
  }
  function openerSky(c, t, j) {
    const d = j.d, night = sm(0.55, 1.817, t) * (1 - sm(0.522, 1.053, d));
    const rose = sm(0.338, 1.51, t) * (1 - sm(0.674, 1.149, d));
    if (rose > 1e-3) {
      const light = sm(-0.018, 0.072, d) * (1 - sm(0.472, 0.858, d)), pulse = bump(d, pulseT, 0.062, 0.113);
      const b = blend("#ffcfdf", "#230d32", night), m = blend("#fff7f5", "#741649", night);
      op(c, rose, () => rect(c, -4, -4, W + 8, H + 8, 0, rad(c, X, 490, 996, blend(m, "#ffbc82", light), blend(b, "#f94261", light), blend(b, "#85094a", light))));
      glow(c, X, 447, 610 + 341 * light, 392 + 233 * light, "#ff3249", night * 0.51 + light * 0.3);
      if (t > 1.2 && d < 1.1) {
        for (let k = 0; k < 24; k++) {
          const r = rand(k + 58), a = TAU * (k + rand(k + 73) * 0.49) / 24 + 0.079 * d;
          const pull = intv(1.303 + r * 0.11, 1.865, t), fly = out(intv(-6e-3, 0.559 + 0.281 * r, d));
          const len = (547 + 581 * r) * (1 - pull) + 123 + (769 + 419 * r) * fly;
          const q = sm(1.29, 1.588, t) * (1 - sm(0.257, 0.812, d));
          group(c, mix(533, 720, j.explode), 482, 1, a, () => {
            stroke(c, len, 0, len + 22 + 151 * ((1 - pull) * pull * 3 + sin(PI * fly)), 0, alpha(k % 2 ? "#ffe3a7" : "#ffffff", q * (0.207 + 0.546 * r)), 1.7 + 6 * r);
          });
        }
      }
      for (let e of [0, pulseT]) {
        const v = intv(e, e + 0.615, d);
        if (v > 0 && v < 1) {
          const x = mix(550, 720, sm(0, 0.19, d)), r = 153 + 920 * out(v), a = (1 - v) ** 2;
          dot(c, x, 466, r, null, alpha("#fff1d9", a * 0.62), 32 * a + 1);
          dot(c, x, 466, r * 0.89, null, alpha("#ffc5ac", a * 0.581), 5);
        }
      }
      glow(c, 720, 389, 534, 359, "#fffccf", 0.53 * light + 0.16 * pulse);
      grain(c, 0.26);
    }
  }
  function pointer(c, t, j) {
    if (t < 0.058 || t > 2.048) return;
    const q = out(intv(0.082, 0.421, t)), f = sm(-0.021, 0.151, j.d);
    const x = mix(889, min(612, j.x + 61), q) - 364 * f + 13 * j.kick;
    const y = mix(819, j.y + 38, q) + 17 * (1 - q) + 291 * f - 38 * abs(j.kick);
    const size = (0.918 + 0.075 * j.power - 0.193 * j.count - 0.174 * j.wind) * sm(0.071, 0.174, t);
    op(c, 1 - sm(5e-3, 0.061, j.d), () => group(c, x, y, size, -0.179 + 0.073 * j.count + 1.89 * f, () => {
      shade(c, 0, 7, 12, "#24314c57", () => poly(c, [[0, 0], [7, 108], [37, 84], [56, 129], [81, 115], [57, 74], [99, 67]], "#1a1d2e", white, 6));
    }));
  }
  function layeredHeart(c, t, j) {
    const { x, y, r, sy, tilt, power, explode, d } = j;
    const level = 0.252 * power + 0.121 * min(1, power) + 0.093 * sm(1.49, 1.78, t) + 0.03 * j.kick;
    if (explode < 0.999 && level < 1) jelly(c, x, y, r, "pearl", t, tilt, sy);
    if (level > 1e-3 || explode > 0) {
      const height = mix(0.932 - 1.785 * level, -1.18, explode);
      group(c, x, y, r, tilt, () => {
        if (height > -0.856) {
          c.save();
          heartPath(c, 0, 0, 1);
          c.clip();
          let yl = (x2) => height + (0.021 + 0.046 * abs(j.kick)) * sin(t * 17 + 5 * x2) + 0.05 * x2 * j.kick;
          c.beginPath();
          c.moveTo(-1.1, 1.11);
          for (let i = 0; i <= 55; i++) {
            let u = -1.1 + 2.2 * i / 55;
            c.lineTo(u, yl(u));
          }
          c.lineTo(1.1, 1.11);
          c.closePath();
          c.clip();
          jelly(c, 0, 0, 1, "berry", t);
          c.beginPath();
          for (let i = 0; i <= 55; i++) {
            let u = -1.1 + 2.2 * i / 55;
            c.lineTo(u, yl(u) + 0.023);
          }
          paint(c, null, "#ffd4cbad", 0.037);
          c.restore();
        } else jelly(c, 0, 0, 1, "berry", t);
        op(c, 0.52 * explode, () => {
          star(c, -0.62, -0.541, 0.106 + 0.065 * sin(15 * d), white, 0.18 + t);
          star(c, 0.801, -0.32, 0.049, white, t);
        });
      }, r * sy);
    }
  }
  function spraySugar(c, j, t) {
    const d = j.d;
    if (d < 0 || d > 1.57) return;
    for (let n = 0; n < 42; n++) {
      const seed = rand(n + 97), k = n < 15, q = n % 3 === 0;
      const start = k ? 0.016 + 0.063 * seed : 0.034 + 0.128 * seed, life = 0.777 + rand(n + 49) * 0.648;
      const u = intv(start, start + life, d);
      if (u <= 0 || u >= 1) continue;
      const side = n % 2 ? -1 : 1, phase = n * 19, tall = rand(n + 66);
      const x = 720 + side * (105 + (294 + 365 * seed) * out(u)) + 36 * cos(phase + u * 4);
      const y = 493 + (164 * rand(n + 172) - 99) - (500 + 322 * tall) * u * (2.016 - u) + 1060 * u * u;
      const a = (0.19 + 0.81 * sm(3e-3, 0.181, u)) * (1 - sm(0.425, 0.942, u));
      const size = a * (k ? 25 + 51 * rand(n + 139) : 9 + 17 * seed) * (1 - sm(0.448, 0.938, d));
      if (k) jelly(c, x, y, size, ["berry", "melon", "honey", "lilac", "melon", "blue", "honey"][n % 7], d, side * (0.071 + 1.43 * u) + sin(phase), 1 + 0.104 * sin(9 * u + n));
      else if (q) ball(c, x, y, size, "#fff4d6", "#ffad25");
      else star(c, x, y, size, n % 4 ? "#fff6e8" : "#ffe058", phase + d);
    }
  }
  function shot1(c, t, parts = {}) {
    const j = jstate(t), { px, py, angle, side, kick, count, wind, press, power, stage, d, explode, boom } = j;
    if (!parts.mini && !parts.noHeart && !parts.transparent) openerSky(c, t, j);
    const lead = 1 - explode, dir = power / 3, shape = 1 - 0.77 * stage;
    if (!parts.mini) {
      for (let n = 0; n < 3; n++) {
        const k = intv(taps[n], taps[n] + 0.54, t);
        if (k <= 0 || k >= 1) continue;
        const r = 114 + (271 + 105 * n) * out(k);
        group(c, j.x, j.y, 1, 0, () => heart(c, 0, 0, r, null, alpha(n === 0 ? "#fb5b6c" : "#fff9e7", (1 - k) ** 1.35 * 0.708), 4 + 9 * (1 - k)));
      }
      spraySugar(c, j, t);
    }
    op(c, 1 - sm(0.035, 0.47, stage), () => group(c, px, py + stage * 214, side * shape, angle - 0.08 * stage, () => {
      glow(c, 0, 184, 504, 62, "#891545", 0.29 * dir);
      glow(c, -170, 71, 270, 72, "#9d1236", 0.15);
      pill(c, 0, 0, 867, 338, "white", max(5, 28 - 13 * count - 17 * press));
      glow(c, -188, 84, 183, 48, "#274b87", 0.15 * lead);
      glow(c, -188, 84, 181 + 62 * press, 53, "#ef2756", 0.32 * dir);
      if (!parts.mini) op(c, (1 - sm(0.318, 0.592, d)) * dir, () => rect(c, -430, -166, 860, 332, 166, null, alpha("#ff637e", 0.41 + 0.32 * kick), 3 + 3 * count));
    }, side * (1 - 0.039 * count - 0.065 * press) * shape));
    const boxX = px + side * 165 * cos(angle), boxY = py + side * 165 * sin(angle);
    const z = 1 + 0.118 * kick + 0.042 * count + 0.076 * j.recoil;
    if (!parts.noHeart) layeredHeart(c, t, j);
    if (t < downbeat) group(c, boxX, boxY, side * z, angle, () => tally(c, t, 0, 0, 996, 179, dir > 0.57 ? "#e8194c" : ink, ink));
    else {
      const cast = sm(0.016, 0.108, d) * (1 - sm(0.658, 0.916, d));
      const x = mix(boxX, 720, sm(0.073, 0.188, d) * (1 - sm(0.611, 0.882, d))), y = mix(boxY, 778, cast) - 13 * wave(d - 0.14, 21, 9);
      const size = 238, growth = mix(159, 238 + 22 * bump(d, pulseT, 0.076), cast) / size;
      group(c, x, y, side * z * growth * (0.76 + 0.24 * explode + 0.056 * wave(d - pulseT, 23, 8)), angle * (1 - boom), () => {
        const v = sm(0.042, 0.082, d) * (1 - sm(0.765, 0.813, d)), w = 15 * v;
        if (v > 0.01) {
          c.save();
          c.lineJoin = "round";
          c.strokeStyle = alpha("#b01647", 0.68 * v);
          c.lineWidth = 9 * v;
          c.letterSpacing = -size * 0.04 + "px";
          c.font = "810 " + size + "px " + num;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.strokeText("1000", 0, 1);
          c.restore();
          txt(c, "1000", 1, w, size, "#af1337", 810, num, "center", -size * 0.04);
          txt(c, "1000", 1, w * 0.57, size, "#ffac4d", 810, num, "center", -size * 0.04);
        }
        txt(c, "1000", 0, 1, size, blend(d < 0.5 ? "#e8194c" : ink, "#fffdf4", v), 810, num, "center", -size * 0.04);
      });
    }
    if (t < downbeat && !parts.mini && !parts.manual) {
      tapSteps(t, (g, n) => {
        if (g >= 0 && g < 0.312) rings(c, j.x + 56, j.y + 37, 135 + n * 23, g, white);
      });
    }
    if (!parts.mini && !parts.manual) pointer(c, t, j);
    if (d >= 0 && d < 0.38) glow(c, j.x, j.y, 826, 728, "#fff4be", 0.405 * bump(d, 0.034, 0.026, 0.068));
    if (d > 0 && !parts.mini) {
      rayBurst(c, 719, 356, d - pulseT, 1, 410, ["#ffe281", white, "#ff8c8a", "#fffcc3"], 17, 0.17);
      if (d > 0.921) {
        star(c, 422, 364, 33 * bump(d, 1.05, 0.107), white, 0.44);
        star(c, 629, 396, 18 * bump(d, 1.18, 0.12), "#fffbda", 0.224);
      }
    }
  }
  shots[1] = shot1;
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
