// 弹簧拇指 · 10种点赞UI · 夏夏的AI灵感 · MIT
// XiaxiaLikes.spring.mount(canvas, options) 绑定操作。demo 按进度绘制演示，draw 按进度绘制无手势画面。
(() => {
  const cfg = { "bpm": 128, "colors": { "6": ["#456fff", "#152894"] }, "names": { "6": "弹簧拇指" } };
  const spec = { "id": 7, "key": "spring", "name": "弹簧拇指", "help": "连续按压三次，看拇指弹高。", "times": [0.249, 0.68, 1.156, 1.802], "initial": 0, "cues": [0.46875, 0.9375, 1.40625], "timeline": [[0, 0], [0.23333333, 0.234375], [0.46666667, 0.46875], [0.7, 0.703125], [0.93333333, 0.9375], [1.16666667, 1.171875], [1.4, 1.40625], [1.63333333, 1.640625], [1.86666667, 1.875]], "frames": [788, 900, 787.5], "anchors": [[787.5, 788], [801.5625, 802], [815.625, 816], [829.6875, 830], [843.75, 844], [857.8125, 858], [871.875, 872], [885.9375, 886], [900, 900]] };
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
  function goodHand(c, x, y, s, an) {
    place(c, x, y, s, an);
    const edge = "#c6540c", sun = "#ffb00d";
    function thumb() {
      c.beginPath();
      c.moveTo(-114, 3);
      c.bezierCurveTo(-103, -37, -75, -36, -52, -85);
      c.bezierCurveTo(-31, -122, -49, -181, -16, -199);
      c.bezierCurveTo(19, -220, 54, -190, 59, -148);
      c.bezierCurveTo(65, -111, 55, -89, 42, -57);
      c.bezierCurveTo(79, -67, 143, -69, 164, -45);
      c.bezierCurveTo(185, -8, 160, 120, 130, 138);
      c.bezierCurveTo(87, 170, -5, 153, -50, 139);
      c.lineTo(-140, 127);
      c.closePath();
    }
    shade(c, 2, 19, 24, "#080e5b60", () => {
      thumb();
      paint(c, lin(c, -92, -136, 53, 174, "#fff8a2", "#ffd444", "#ffad0a", "#ec7413"), edge, 3);
    });
    c.save();
    thumb();
    c.clip();
    glow(c, 15, -134, 77, 137, "#ffdf44", 0.98);
    glow(c, 78, 63, 116, 172, "#c4540c", 0.59);
    glow(c, -27, 29, 110, 127, "#ffe44c", 0.63);
    c.beginPath();
    c.moveTo(-24, -164);
    c.bezierCurveTo(-19, -211, 29, -191, 31, -176);
    c.quadraticCurveTo(-2, -189, -24, -141);
    paint(c, "#ffffcaa1");
    c.beginPath();
    c.moveTo(39, -94);
    c.quadraticCurveTo(55, -61, 11, -30);
    paint(c, "#e4780660");
    c.restore();
    for (let j = 3; j >= 0; j--) {
      const xx = 130 - 5 * j - 1.7 * j * j, yy = -30 + 49.4 * j;
      place(c, xx, yy, 1 - 0.042 * j, -0.054 + j * 0.054);
      const w = 139 - j * 5;
      shade(c, -5, 5, 10, "#ad3e064f", () => rect(c, -w / 2, -31, w, 63, 32, vy(c, -31, 33, "#ffed83", "#ffd83e", "#ffbd17", "#f78c0b", "#e16906"), "#d9690422", 2));
      glow(c, -41, -8, 48, 30, "#ffec65", 0.83);
      ellipse(c, -19, -17, 26, 4, "#ffffbb7b", null, 1, -0.014);
      c.restore();
    }
    place(c, -132, 58, 1, 0.052);
    rect(c, -11, -83, 57, 178, 21, vx(c, -11, 47, "#b08556", "#f5880f", "#fbbe14"));
    rect(c, -28, -76, 61, 180, 14, vy(c, -75, 101, "#ffffff", "#e3eff7", "#7b8bb6"));
    rect(c, -80, -89, 102, 201, 28, vx(c, -80, 22, "#cb320d", "#fe3d3c", "#ff6750", "#c12325"));
    rect(c, -79, -84, 92, 183, 27, vy(c, -84, 96, "#ffb46b", "#ff4b38", "#f62939", "#d01933"));
    rect(c, -60, -80, 58, 7, 4, "#ffceb387");
    ball(c, -32, 64, 11, "#fcf5db", "#e0ab70");
    c.restore();
    c.restore();
  }
  function coil(c, x, y, x1, y1, len) {
    let amp = 69, loops = 5.4;
    const pt = (u) => [mix(x, x1, u) + amp * cos(u * loops * TAU), mix(y, y1, u) + 16 * sin(u * loops * TAU)];
    for (let k = 0; k < 2; k++) {
      for (let j = 0; j < ceil(loops); j++) {
        const z = j * TAU - k * PI;
        const trace = () => {
          c.beginPath();
          for (let m = 0; m <= 39; m++) {
            let u = (z + PI * m / 39) / (TAU * loops);
            if (u >= 0 && u <= 1) c.lineTo(...pt(u));
          }
        };
        const a = mix(x, x1, j / loops);
        trace();
        paint(c, null, "#163187", 22);
        trace();
        paint(c, null, k ? vx(c, a - 68, a + 73, "#7889b8", "#eff4ff", "#85a9df", "#ffffff", "#9eb7db", "#56679b") : vx(c, a - 77, a + 58, "#3b5089", "#758ecb", "#25356b"), 17);
        if (k) {
          trace();
          paint(c, null, "#f8ffffab", 4);
        }
      }
    }
  }
  function springPose(t) {
    const press = bump(t, 0.332, 0.076, 0.049), on = sm(0.355, 0.509, t);
    const recoil = perTap(t, (g, n) => n ? bump(g, -0.103, 0.075, 0.063) : 0);
    const tower = perTap(t, (g, n) => [106, 40, 39][n] * sm(-0.105, 0.057, g));
    const bounce = perTap(t, (g, n) => wave(g + 0.016, 24, 8.2) * [31, 41, 52][n]);
    const dy = 564 + 48 * press - tower - bounce + 90 * recoil + 16 * sm(1.284, 1.486, t);
    const x = X + perTap(t, (g, n) => wave(g, 19, 7) * 19 * (n % 2 ? -1 : 1));
    const angle = -0.068 * on + perTap(t, (g) => wave(g, 18, 7)) * 0.132;
    const s = on * (0.824 + 0.066 * sm(0.82, 1.514, t) + 0.031 * wave(t - 0.492, 27, 7));
    const textX = x + 253, textY = max(106, dy - 212 + 6 * sin(5 * t));
    return { dy, x, angle, s, on, textX, textY, press };
  }
  shots[7] = (c, t, parts = {}) => {
    const { dy, x, angle, s, on, textX, textY, press } = springPose(t);
    const deck = vy(c, 574, 746, "#ebfaff", "#829bfb", "#ecf9ff");
    glow(c, X, 461, 551, 527, "#41c8ff", 0.29 + 0.17 * on);
    glow(c, X, 826, 464, 66, "#020546", 0.73);
    rect(c, 405, 664, 630, 95, 39, vx(c, 405, 1035, "#243d9b", "#c9e5ff", "#6286e9", "#9fbdff", "#2236a5"));
    ellipse(c, X, 746, 315, 78, vx(c, 405, 1035, "#304498", "#c8deff", "#557ce2", "#aac4fa", "#354ec4"));
    ellipse(c, X, 722, 315, 79, null, "#d6eeff7a", 3);
    ellipse(c, X, 669, 315, 86, deck, "#ffffffc0", 3.4);
    ellipse(c, X, 662, 269, 64, vy(c, 594, 732, "#172863", "#081738", "#4055b7"));
    ellipse(c, X, 673, 218, 45, vy(c, 632, 729, "#101d4a", "#4062be", "#263a99"));
    for (let n = 0; n < 3; n++) {
      let light = sm(-0.02, 0.075, t - taps[n]), x0 = X + (n - 1) * 44;
      if (light > 0.02) glow(c, x0, 779, 46, 23, "#ffe375", 0.83 * light);
      dot(c, x0, 779, 11, "#28388b", "#e8edff", 2);
      ball(c, x0, 779, 8, blend("#354487", "#fff79e", light), blend("#0b1750", "#ff9716", light));
    }
    if (dy < 585) {
      ellipse(c, X, 654, 109, 29, vx(c, X - 125, X + 125, "#1b3175", "#9dbcf7", "#4a6ac9"));
      coil(c, X, 645, x, dy + 68, 645 - dy - 68);
      rect(c, x - 94, dy + 36, 188, 42, 19, vx(c, x - 94, x + 95, "#19357d", "#bbddff", "#3761b8", "#7ba9fc", "#162b79"));
      ellipse(c, x, dy + 64, 103, 25, null, "#9abbff", 6);
    }
    tapSteps(t, (g, n) => rayBurst(c, X, dy - 78, g, 0.88 + 0.188 * n, 416, ["#fa7358", "#ffeb6b", "#fff9d1", "#ff5587", "#74e1ff"], 10, 0.24 * n));
    const z = 1 - 0.256 * on, cy = dy;
    group(c, x, cy, z, 0, () => {
      ellipse(c, 0, 54, 246, 69, "#96261c");
      rect(c, -246, 0, 492, 57, 19, vx(c, -246, 246, "#bd3617", "#ff8a38", "#dc2c1a", "#a52b0d"));
      ellipse(c, 0, 41, 246, 65, vx(c, -251, 249, "#c0390f", "#ff9b3f", "#eb4c1b", "#bc2710"));
      ellipse(c, 0, 27, 245, 69, null, "#fff2ae71", 4);
      ellipse(c, 0, 0, 246, 74, vy(c, -76, 83, "#fff29b", "#ffa041", "#fa5921"), "#fff3a6", 5);
      ellipse(c, 0, -3, 210, 54, null, "#b744131f", 4);
      op(c, 1 - on, () => group(c, 0, 0, 1, 0, () => heart(c, 0, 0, 73, "#fff8e8"), 0.74));
      if (on > 0) glow(c, -8, -5, 217, 43, "#9d2008", 0.72 * on);
    });
    if (on > 0) {
      const py = cy - s * 153;
      goodHand(c, x + 5, py, s, angle);
      group(c, x + 5, py, s, angle, () => {
        heart(c, -158, 32, 28, "#fff6e0");
        curveBand(c);
      });
      op(c, sm(0.43, 0.564, t) * (1 - (parts.pick || 0)), () => {
        const label2 = "+" + max(1, taps.filter((h) => h <= t).length);
        group(c, textX, textY, 1 + 0.127 * perTap(t, (g) => bump(g, 0.036, 0.059)), 0.115, () => {
          txt(c, label2, 4, 7, 119, "#273886", 800, num);
          txt(c, label2, 0, 0, 119, "#fff68b", 800, num);
        });
      });
    }
    if (!parts.mini) {
      touch(c, X + 19, 587, t - 0.339, 1.21);
      for (let k = 1; k <= 2; k++) touch(c, x + 17, cy - 104, t - taps[k] + 0.088, 1.03);
    }
  };
  function curveBand(c) {
    for (let j = -3; j < 4; j++) stroke(c, -188, 94 + j * 3, -184, 96 + j * 3, "#ffcc8450", 1.7);
  }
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
