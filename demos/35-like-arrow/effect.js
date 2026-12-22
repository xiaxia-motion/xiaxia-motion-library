// 一箭穿心 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.arrow.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "7": ["#fff2ed", "#ffc8d0"] }, "names": { "7": "一箭穿心" } };
  const spec = { "id": 8, "key": "arrow", "name": "一箭穿心", "help": "按住拉弓，松手射出一箭。", "times": [0.011, 0.61, 1.755], "initial": 76, "cues": [0.997], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.88333333, 1.875]], "frames": [900, 1013, 900], "anchors": [[900, 900], [914.0625, 914], [928.125, 928], [942.1875, 942], [956.25, 956], [970.3125, 970], [984.375, 984], [998.4375, 998], [1012.5, 1013]] };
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
  const pulseT = 60 / cfg.bpm;
  const taps = [pulseT, 2 * pulseT, 3 * pulseT];
  const downbeat = pulseT * 4;
  function dart(c, x, y, a, h, tail, stretch = 1) {
    place(c, x, y, 1, a);
    let g = vy(c, -12, 12, "#ad5b18", "#ffe47e", "#fff9bf", "#e6a639", "#a85c0e");
    if (tail) {
      rect(c, -753 * stretch, -11, 673 * stretch, 23, 10, g, "#a66326", 1.6);
      for (let j = 0; j < 3; j++) {
        const xx = -655 * stretch + j * 34;
        for (let z of [-1, 1]) {
          const v = z > 0 ? ["#0c7396", "#169dc4", "#38e0ed"] : ["#19adc6", "#bffaff", "#70dff6"];
          poly(c, [[xx, 9 * z], [xx - 66, 77 * z], [xx - 30, 77 * z], [xx + 32, 9 * z]], vy(c, z * 4, 77 * z, ...v), "#157797", 2);
          stroke(c, xx + 8, z * 15, xx - 40, z * 72, "#f3ffffaa", 3);
        }
      }
      rect(c, -743 * stretch, -12, 21, 24, 5, g);
    }
    if (h) {
      rect(c, -228, -11, 216, 22, 9, g, "#ad6917", 1.6);
      poly(c, [[22, 0], [-111, -65], [-73, 0], [-111, 65]], vy(c, -64, 64, "#ffffc8", "#ffbf35", "#d76512"), "#b27125", 2.2);
      poly(c, [[21, 0], [-110, -64], [-72, 0]], lin(c, -104, -67, -70, 0, "#fcbb31", "#fffbc7", "#ffdb52"));
      poly(c, [[18, 0], [-99, 49], [-73, 1]], "#f89622");
      stroke(c, 8, 0, -70, 0, "#fffbc5", 3);
      rect(c, -121, -14, 21, 28, 6, g);
    }
    c.restore();
  }
  function dartPose(t) {
    const hit = wave(t - 0.997, 20, 5), stick = sm(0.698, 1.136, t);
    const g = -0.537 + 0.135 * hit - 0.047 * bump(t, 0.491, 0.175) + 0.016 * sin(6 * t);
    const d = -369 - 134 * sm(0.029, pulseT, t) + 889 * stick + 56 * hit;
    return { angle: g, x: X + cos(g) * d + 21 * hit, y: 451 + sin(g) * d - 19 * hit, d };
  }
  shots[8] = (c, t, parts = {}) => {
    const q = sm(0.919, 1.075, t), d = dartPose(t), w = wave(t - 0.934, 17, 4.4) - 0.21 * wave(t - 1.393, 23, 7), y = 451 - 29 * w + 4 * sin(4 * t), x = X + 53 * w;
    for (let j = 0; j < 3; j++) {
      const a = (0.14 + 0.12 * j) * PI * 2 + 0.4 * t, r = 304 + j * 56;
      dot(c, X, 451, r, null, alpha("#ffffff", 0.82 - 0.16 * j), j ? 4 : 9);
      for (let s of [-1, 1]) dot(c, X + s * cos(a) * r, 451 + s * sin(a) * r, 6, "#ffffffcc");
    }
    glow(c, X, 745, 241, 33, "#b85654", 0.29);
    const load = sm(0.054, 0.451, t) * (1 - sm(0.63, 0.952, t));
    if (!parts.mini && !parts.noDart) {
      op(c, load, () => {
        dot(c, X, 451, 310, null, "#d19b54", 4.4);
        for (let j = 0; j < 8; j++) {
          const ang = j * PI / 4 + 0.246 * load, rr = j % 2 ? 16 : 30;
          stroke(c, X + cos(ang) * (306 - rr), 451 + sin(ang) * (306 - rr), X + cos(ang) * 324, 451 + sin(ang) * 324, "#b06c39", j % 2 ? 4.2 : 7);
        }
      });
      touch(c, d.x - 67, d.y + 45, t - 0.409, 1.09);
    }
    const object = () => {
      if (parts.noHeart) return;
      const r = 244 + 17 * q - 43 * bump(t, 0.907, 0.053) + 29 * w;
      if (q < 1) jelly(c, x, y, r, "pearl", t, -0.086 - 0.115 * w, 1 + 0.07 * w);
      op(c, q, () => jelly(c, x, y, r, "berry", t, -0.086 - 0.115 * w, 1 + 0.07 * w));
      group(c, x, y, 1, -0.086 - 0.115 * w, () => {
        heart(c, 0, 0, r * 0.998, null, lin(c, -r, -r, r, r, "#fff7c8", "#bd7d39", "#fff1ac", "#db8d48", "#ffecae"), 6.2);
        heart(c, 0, -2, r * 0.976, null, "#fff8df8d", 2.1);
      }, 1 + 0.07 * w);
    };
    if (parts.noDart) {
      object();
    } else if (d.d < -50) {
      object();
      dart(c, d.x, d.y, d.angle, true, true);
    } else {
      dart(c, d.x, d.y, d.angle, true, false);
      object();
      place(c, d.x, d.y, 1, d.angle);
      const k = -d.d - 28;
      clip(c, -908, -192, 908 + k, 384, 0, () => dart(c, 0, 0, 0, true, true));
      c.restore();
      const cutX = d.x + k * cos(d.angle), cutY = d.y + k * sin(d.angle);
      op(c, sm(-50, 4, d.d), () => ellipse(c, cutX, cutY, 16, 9, "#940b3981", null, 0, d.angle + 1.2));
    }
    rayBurst(c, X, 429, t - 0.9375, 1.04, 462, ["#ff525f", "#ef3245", "#ffc61b", "#fff7bf", "#039eca"], 19, 0.22);
    for (let j = 0; j < 6; j++) {
      let a = rand(j + 42);
      const u = intv(0.919 + 0.02 * j, 1.689 + 0.061 * rand(j), t), ang = j * 1.21 + 1.058;
      if (u <= 0 || u >= 1) continue;
      const R = 276 + (85 + 160 * a) * out(u);
      const xx = X + cos(ang) * R, yy = 434 + sin(ang) * R * 0.754 - 67 * sin(PI * u) + 84 * u * u;
      jelly(c, xx, yy, 37 * sin(PI * u) ** 0.84, ["berry", "honey", "melon"][j % 3], u, 0.43 * sin(j + u));
    }
    star(c, d.x - 38, d.y - 3, (15 + 7 * sin(t * 11) + 37 * bump(t, taps[2], 0.051)) * q, "#fffcde", 0.38 * t);
    if (!parts.mini) counter(c, X, 811, 76, 77, intv(0.934, 1.11, t), "light", 218);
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
