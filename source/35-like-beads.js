// 磁珠聚心 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.beads.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "8": ["#3d2b50", "#0b0819"] }, "names": { "8": "磁珠聚心" } };
  const spec = { "id": 9, "key": "beads", "name": "磁珠聚心", "help": "点三下，把三波磁珠吸成一颗心。", "times": [0.079, 0.641, 1.128, 1.805], "initial": 85, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.86666667, 1.875]], "frames": [1013, 1125, 1012.5], "anchors": [[1012.5, 1013], [1026.5625, 1027], [1040.625, 1041], [1054.6875, 1055], [1068.75, 1069], [1082.8125, 1083], [1096.875, 1097], [1110.9375, 1111], [1125, 1125]] };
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
  function pearls() {
    const m = surface(4, 4, 1);
    heartPath(m, 0, 0, 307);
    const result = [];
    for (let j = -10; j < 12; j++) for (let k = -9; k <= 9; k++) {
      const px = k * 37 + (j % 2 === 0 ? 0 : 18.5), baseY = j * 32.2;
      const py = baseY - (22 * exp(-(((abs(px) - 136) / 95) ** 2)) - 31 * exp(-((px / 79) ** 2))) * sm(-67, -198, baseY);
      if (!m.isPointInPath(px, baseY)) continue;
      let n = result.length, ang = Math.atan2(py, px);
      result.push({ px, py, x: px, y: py, n, ang, R: 332 + rand(n + 171) * 216, phase: taps[min(2, floor(rand(n + 81) * 3))] + 0.054 * (rand(n + 98) - 0.5), sz: 16.9 + 0.74 * rand(n + 123), far: rand(n + 2248) });
    }
    return result;
  }
  const beads = pearls();
  const beadPack = new Map();
  function chromeBead(c, x, y, r, color) {
    if (r <= 0.2) return;
    if (!beadPack.has(color)) {
      const s = surface(96, 96, 1);
      const top = blend(color, white, 0.6), mid = blend(color, "#33003e", 0.28);
      dot(s, 48, 48, 46, rad(s, 32, 21, 81, white, top, color, mid, "#23022f", color), "#ffe2ff82", 2);
      s.save();
      s.beginPath();
      s.arc(48, 48, 46, 0, TAU);
      s.clip();
      s.beginPath();
      s.moveTo(1, 39);
      s.bezierCurveTo(17, 52, 41, 35, 56, 42);
      s.bezierCurveTo(75, 47, 81, 55, 101, 37);
      s.lineTo(93, 63);
      s.lineTo(0, 65);
      paint(s, vy(s, 40, 66, "#18022283", "#100b1900"));
      ellipse(s, 32, 23, 16, 7, "#ffffffef", null, 0, -0.51);
      ellipse(s, 76, 35, 8, 17, "#fff5ff87", null, 0, -0.58);
      glow(s, 56, 87, 41, 17, color, 0.91);
      s.restore();
      beadPack.set(color, s.canvas);
    }
    c.drawImage(beadPack.get(color), x - r, y - r, r * 2, r * 2);
  }
  const metalPalette = ["#ff354d", "#ff2565", "#ff3e9c", "#f752b7", "#e345da", "#ac33ef", "#8143ff", "#7a73f6"];
  function form(c, t, merge = 0, fromHeart = 0) {
    let draw = [];
    for (let b of beads) {
      const { n, phase, sz, far } = b, u = intv(phase - 0.331, phase + 9e-3, t);
      const drift = 1 - sm(0.03, 0.8, t);
      const r0 = (1 - sm(0.18, 0.42, t)) * 9 * sin(5 * t + n);
      const ang = b.ang + (far - 0.5) * 0.9 + mix(0.2, 0.94, far) * t + u * (1 - u) * 1.52;
      const a = sm(0.02, 0.997, u), R = mix(b.R, b.R * (1 + 0.16 * sin(PI * u)), sin(PI * u));
      const h = wave(t - phase, 27, 8), pop = perTap(t, (g) => wave(g, 21, 8));
      let x = b.px * (1 + 0.04 * pop) + 5 * cos(5 * t + n) * pop, y = b.py * (1 + 0.04 * pop) - 17 * pop;
      const q = 1 - (1 - a) * (1 - fromHeart);
      x = mix(cos(ang) * R, x, q) + h * 22 * cos(b.ang);
      y = mix((R + r0) * 0.646 * sin(ang), y, q) + h * 18 * sin(b.ang);
      const color = metalPalette[min(7, max(0, round(3.4 + (b.py * 0.62 + b.px * 0.38) / 63)))];
      let z = mix(0.55 + 0.44 * far, 1, q);
      draw.push({ x, y, r: sz * z * 1.056, c: color, z: n + u * 300 + far * 48 });
    }
    draw.sort((a, b) => a.z - b.z);
    for (let b of draw) chromeBead(c, b.x, b.y, b.r, b.c);
  }
  shots[9] = (c, t, parts = {}) => {
    if (parts.mini) {
      group(c, X, 425, 1.04, -0.055, () => {
        heart(c, 0, 0, 291, vy(c, -231, 274, "#ff90d2", "#da48a9", "#692298"));
        const path = surface(2, 2, 1);
        heartPath(path, 0, 0, 301);
        for (let j = -6; j <= 6; j++) for (let k2 = -5; k2 <= 5; k2++) {
          const x = k2 * 55 + (j % 2 ? 27.5 : 0), y2 = j * 48;
          if (path.isPointInPath(x, y2)) chromeBead(c, x, y2, 28, metalPalette[min(7, max(0, round(3.4 + (y2 * 0.62 + x * 0.38) / 63)))]);
        }
      });
      return;
    }
    const k = stages(t) / 3, y = 433 + 4 * sin(5 * t), wink = 0.61 + 0.39 * cos(6 * t);
    glow(c, X, y + 20, 711, 521, "#8e1ac3", 0.22 + 0.19 * k);
    glow(c, X - 149, y - 91, 427, 363, "#df0148", 0.22 * k);
    for (let j = 0; j < 3; j++) {
      const a = 0.67 * t + 1.41 * j;
      ellipse(c, X, y, 534 - 37 * j, 340 - 31 * j, null, "#f4b3ff14", 1.5);
      star(c, X + cos(a) * (534 - 37 * j), y + sin(a) * (340 - 31 * j), 4 + 6 * bump(t, j * 0.64 + 0.3, 0.22), "#ffe6ff", 0.74 * PI);
    }
    if (k < 1) op(c, 1 - k, () => {
      c.save();
      c.setLineDash([5, 16]);
      heart(c, X, y, 305, "#26052e44", "#f4c9ff91", 4);
      c.restore();
    });
    if (!parts.noHeart) {
      place(c, X, y, 1, 0.023 * sin(t * 3));
      form(c, t, 0, parts.fromHeart || 0);
      for (let j = 0; j < 5; j++) {
        let a = bump(t, taps[j % 3] + 0.019 * j, 0.103);
        const x = [-182, -109, 94, 233, 72][j], y2 = [-136, -66, -127, 4, 102][j];
        glow(c, x, y2, 61, 61, "#fff3ff", a * 0.58);
        star(c, x, y2, 34 * a, white, t * 0.8);
      }
      c.restore();
    }
    if (!parts.mini) {
      const n = taps.filter((g2) => t >= g2).length, g = n === 0 ? 0 : intv(0, 0.112, t - taps[n - 1]);
      counter(c, X, 827, 85 + max(0, n - 1), 85 + n, g, "dark", 221);
      tapSteps(t, (g2) => touch(c, X + 57, y + 7, g2 + 0.222, 1.075));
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
