// 果冻拉环 · 10种下拉刷新UI · 夏夏的AI灵感 · MIT
// XiaxiaPull.jelly.mount(canvas, { onRefresh })。向下拖动，松手刷新。调用 destroy() 解绑。
(() => {
  const cfg = { "dark": [false, false, false, false, true, false, false, true, false, true, false], "colors": { "0": ["#faffff", "#cde6fc"] }, "names": { "0": "果冻拉环" }, "action": { "0": [0.46875, 0.9375, 1.40625, 1.875, 2.109375, 2.34375, 2.8125, 3.28125] } };
  const spec = { "id": 1, "key": "jelly", "name": "果冻拉环", "help": "下拉蓝色果冻，松手看箭头变成对勾。", "frames": [0, 225, 0, 225], "anchors": [[0, 0], [28.125, 28], [56.25, 56], [84.375, 84], [112.5, 113], [126.5625, 127], [140.625, 141], [168.75, 169], [196.875, 197], [225, 225]] };
  let DPR = 1;
  let manual = false;
  let turn = 0;
  const W = 1440;
  const H = 1080;
  const X = 720;
  const PI = Math.PI;
  const TAU = 2 * PI;
  const { sin, cos, min, max, abs, sqrt, exp, pow, round, floor, ceil } = Math;
  const cn = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
  const num = '"Helvetica Neue","Arial",sans-serif';
  const ink = "#191b2a";
  const white = "#ffffff";
  const gold = "#ffbe22";
  const dark = cfg.dark;
  const sat = (t) => min(1, max(0, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const intv = (a, b, t) => sat((t - a) / (b - a));
  const sm = (a, b, t) => {
    let u = intv(a, b, t);
    return u * u * (3 - 2 * u);
  };
  const out = (t) => 1 - (1 - sat(t)) ** 3;
  const back = (t, j = 1.5) => {
    const u = sat(t) - 1;
    return 1 + u * u * ((j + 1) * u + j);
  };
  const wave = (t, w = 22, d = 6) => t < 0 ? 0 : sin(w * t) * exp(-d * t);
  const arrive = (t, w = 21, d = 8) => t < 0 ? 0 : 1 - exp(-d * t) * (cos(w * t) + d / w * sin(w * t));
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
  const vy = (c, y, Y, ...v) => lin(c, 0, y, 0, Y, ...v);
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
  function bolt(c, x, y, r, light = false, a = 0.65) {
    place(c, x, y, 1, a);
    dot(c, 0, 0, r + 2, light ? "#33244251" : "#000000a0", "#fff7ef52", 1.5);
    dot(c, 0, 0, r, vy(c, -r, r, light ? "#ffffff" : "#8d92ac", light ? "#aeb1be" : "#2b2b42", light ? "#dbe0e8" : "#535876"));
    stroke(c, -r * 0.56, 0, r * 0.56, 0, "#111221a0", r * 0.28);
    c.restore();
  }
  function ball(c, x, y, r, bright, deep, shine = true) {
    if (r <= 0) return;
    dot(c, x, y, r, rad(c, x - 0.32 * r, y - 0.4 * r, 1.38 * r, blend(bright, white, 0.35), bright, deep, blend(bright, deep, 0.7)));
    if (shine && r > 3) ellipse(c, x - 0.31 * r, y - 0.45 * r, r * 0.25, r * 0.13, "#ffffffd1", null, 1, -0.6);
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
  const shots = [];
  const toys = [];
  const release = [0, 0.48, 0.5, 0.65, 0.52, 0.66, 0.5, 0.64, 0.48, 0.55, 0.58];
  const doneTime = [0, 1.17, 1.19, 1.61, 1.12, 1.63, 1.45, 1.41, 1.16, 1.42, 1.304];
  const deck = [[], ["#b7eaff", "#6099ff"], ["#73d9ff", "#0866e0"], ["#ffde9d", "#ff916b"], ["#221f43", "#282445"], ["#fff4da", "#f47d68"], ["#f6e6ca", "#b87954"], ["#261755", "#5245cf"], ["#50bcf5", "#b4eeff"], ["#19162a", "#433159"], ["#81e4f2", "#fff0b3"]];
  const arc = (c, x, y, r, a, b, col, w) => {
    c.beginPath();
    c.arc(x, y, r, a, b);
    paint(c, null, col, w);
  };
  function curve(c, x, y, x1, y1, x2, y2, x3, y3, k, w) {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    paint(c, null, k, w);
  }
  function motion(i, t) {
    if (i === 1) return tension(t);
    const r = release[i], dt = t - r, m = doneTime[i], e = t - m;
    const pull = sm(0.044, r - 0.016, t), stretch = pull * (1 - sm(0, 0.21, dt)), hold = sm(-0.014, 0.204, dt) * (1 - sm(-0.012, 0.316, e));
    const y = 447 + 211 * stretch + 161 * hold - 20 * wave(dt, 23, 9) - 19 * wave(e + 0.219, 21, 10);
    return { t, i, r, dt, m, e, pull, stretch, hold, y, amp: (y - 447) / 220 };
  }
  function base(c, i, t) {
    const [a, b] = cfg.colors[i - 1];
    rect(c, -1, -1, W + 2, H + 2, 0, rad(c, X - 121 + 43 * sin(2 * t), 355, 1020, a, b));
    glow(c, 1203, 772, 591, 662, dark[i] ? "#6360cf" : white, dark[i] ? 0.16 : 0.32);
    if (i === 1) {
      const v = 0.26 * sm(0.31, 0.74, t) + 0.25 * sm(0.762, 1.166, t) + 0.49 * sm(1.197, 1.799, t), night = v * (1 - sm(2.484, 3.24, t));
      op(c, night, () => rect(c, -2, -2, W + 4, H + 4, 0, rad(c, X, 460, 898, "#7af8ff", "#1566e5", "#071143")));
      if (t > 1.848 && t < 2.88) {
        const d = sat((t - 1.848) / 1.032);
        for (let a2 = 0; a2 < 3; a2++) {
          let u = sat((d - 0.09 * a2) * 1.43);
          if (!u || u >= 1) continue;
          dot(c, X, 482, 153 + 883 * out(u), null, alpha("#b8ffff", (1 - u) ** 1.6 * 0.81), 17 - 12 * u);
        }
      }
    }
    grain(c, 0.34);
  }
  function label(c, i, t, a = 1) {
    const fg = i === 1 && t > 1.218 && t < 2.793 ? white : dark[i] ? white : ink, n = ("0" + i).slice(-2), name = cfg.names[i - 1];
    op(c, a, () => {
      const len = name.length * 72 + 139, x = X - len / 2;
      let y = 968 + (1 - a) * 18;
      txt(c, n, x + 43, y + 1, 68, fg, 720, num);
      rect(c, x + 107, y - 24, 4, 49, 2, alpha(fg, 0.4));
      txt(c, name, x + 139, y, 72, fg, 660, cn, "left", 1.2);
    });
  }
  const photos = [
    ["#ffdfb1", "#fc8069", "#df5b72", "#933459"],
    ["#9feafa", "#6384fe", "#4055ce", "#222c99"],
    ["#fdeba7", "#ffc546", "#ea7538", "#af3d27"],
    ["#a4f9cb", "#36c5be", "#097e85", "#15576b"],
    ["#5241b2", "#f394ca", "#822faa", "#321c66"],
    ["#b3f3ff", "#48a6ea", "#3179bb", "#10477d"],
    ["#ffdd97", "#fea275", "#c54f3b", "#813f3d"],
    ["#dbb2ff", "#8c72fc", "#463bbf", "#292464"],
    ["#c3edfc", "#5ed4c1", "#118e7c", "#124863"],
    ["#ffccfe", "#f56384", "#b33e6c", "#721846"],
    ["#fff6c8", "#a9e764", "#54a450", "#207856"]
  ];
  function scenic(c, n, s = 1) {
    const j = mod(n, photos.length), [a, b, d, f] = photos[j], dir = j % 2 ? -1 : 1;
    group(c, 0, 0, s, 0, () => clip(c, -84, -64, 168, 128, 28, () => {
      rect(c, -85, -65, 170, 130, 0, vy(c, -63, 58, a, b));
      dot(c, 36 * dir, -19, 22, "#fffad5");
      if (j === 4 || j === 7) for (let k = 0; k < 9; k++) star(c, -66 + rand(k + 9) * 129, -56 + rand(k + 30) * 46, 2 + rand(k) * 2, white);
      c.scale(dir, 1);
      for (let k = 0; k < 3; k++) {
        let y = -18 + 24 * k + 6 * sin(n), x = -28 + k % 2 * 73;
        c.beginPath();
        c.moveTo(-95, 69);
        c.lineTo(-95, y + 45);
        c.bezierCurveTo(x - 40, y + 43, x - 22, y - 7, x, y);
        c.bezierCurveTo(x + 20, y, x + 42, y + 40, 95, y + 35);
        c.lineTo(95, 72);
        c.closePath();
        paint(c, [blend(d, b, 0.36), d, f][k]);
      }
      if (j % 3 === 1) for (let k = 0; k < 3; k++) stroke(c, 17 + k * 10, 28 + 11 * k, 57 - k * 4, 28 + 11 * k, "#ffffff82", 3);
    }));
  }
  function okMark(c, x, y, r, u, color = white) {
    group(c, x, y, r / 100, 0, () => {
      c.beginPath();
      c.moveTo(-39, 0);
      c.lineTo(-39 + 28 * sat(u * 3), 28 * sat(u * 3));
      if (u > 0.333) c.lineTo(-11 + 56 * sat((u - 0.333) * 1.5), 28 - 60 * sat((u - 0.333) * 1.5));
      paint(c, null, color, 15);
    });
  }
  function down(c, x, y, r, col, w = 14) {
    group(c, x, y, r / 66, 0, () => {
      stroke(c, 0, -40, 0, 37, col, w);
      c.beginPath();
      c.moveTo(-33, 7);
      c.lineTo(0, 40);
      c.lineTo(33, 7);
      paint(c, null, col, w);
    });
  }
  const PULSE = 60 / 128;
  const shotT = 4 * PULSE;
  function tension(t) {
    const steps = [0.31, 0.37, 0.32], g = t - shotT;
    let pull = 0, strain = 0;
    steps.forEach((w, k) => {
      let d = t - (k + 1) * PULSE;
      pull += w * sm(-0.348 + 0.029 * k, 2e-3, d) + (0.06 + 0.014 * k) * wave(d, 27, 9.8);
      strain += (0.62 + k * 0.24) * bump(d, -5e-3, 0.049, 0.084);
    });
    pull += 0.054 * sm(1.52, 1.846, t);
    const settle = sm(0.493, 0.953, g);
    const y = 487 + 162 * pull * (1 - sm(4e-3, 0.324, g)) + 151 * sm(8e-3, 0.269, g) * (1 - settle) - 40 * settle - 45 * wave(g + 0.012, 21, 8.3) - 48 * wave(g - 0.903, 21, 10.3);
    return { i: 1, t, r: shotT, dt: g, m: PULSE * 6 - 0.111, e: g - PULSE * 2 + 0.111, pull, stretch: pull * (1 - sm(4e-3, 0.279, g)), hold: sm(2e-3, 0.144, g) * (1 - settle), y, amp: (y - 447) / 251, strain };
  }
  function touchHandle(c, o) {
    const { i, t, r, dt, y, pull } = o;
    if (dt > 0.225 || t < -0.063) return;
    const intro = i === 1, active = sm(-0.046, 0.072, t) * (1 - (i === 4 ? sm(-0.049, 8e-3, dt) : sm(0.031, 0.164, dt)));
    const px = X + 73 + 4 * sin(2.13 * t), py = min(B - 57, y + 100);
    const q = 1 - 0.16 * sm(-0.01, 0.073, t) + 0.151 * wave(t - 0.068, 24, 8) + 0.184 * (o.strain || 0);
    op(c, active, () => {
      const w = min(258, 199 * pull + 61 * sin(pull * PI));
      if (w > 5) rect(c, px - 14, py - w, 28, w, 14, vy(c, py - w, py, "#1174ff00", "#1174ff51", "#1174ffb5"));
      glow(c, px, py + 6, 76, 74, "#0c68f8", 0.29);
      dot(c, px, py, q * 46, "#1078f645", white, 4);
      dot(c, px, py, q * 33, rad(c, px - 10, py - 15, 43, "#77ddff", "#1671ff", "#0353de"), white, 4);
      down(c, px, py, 28 * q, white, 12);
      op(c, 1 - sm(0.48, 0.94, pull), () => {
        for (let n = 0; n < 2; n++) {
          const yy = py - 55 - n * 24 + 8.5 * sin(t * 13 - n * 0.96);
          poly(c, [[px - 20, yy - 9], [px, yy + 5], [px + 20, yy - 9], [px + 20, yy - 1], [px, yy + 13], [px - 20, yy - 1]], "#1d70ff");
        }
      });
    });
    if (intro) for (let n = 1; n < 4; n++) rings(c, px, py, 60 + 5 * n, t - PULSE * n, "#2385ff");
    rings(c, px, py, 58, dt, "#2786ff");
  }
  const albumNames = ["云海日落", "深海蓝", "浪花日记", "猫的午后", "灯下时光", "幸运星", "手冲日常", "太空来信", "雨后初晴", "黑胶私藏", "像素池塘"];
  function albumArt(c, n, s) {
    const j = mod(n, 11);
    group(c, 161, 0, s, 0, () => {
      glow(c, 1, 55, 93, 24, "#2a4261", 0.23);
      if (j === 0 || n < 0) {
        scenic(c, n);
        clip(c, -84, -64, 168, 128, 28, () => {
          for (let k = 0; k < 6; k++) {
            let bx = 15 + rand(k) * 43, by = 12 + k * 7;
            stroke(c, bx - 12, by, bx + 13, by, "#ffeebe69", 2.2);
          }
          for (let k = 0; k < 2; k++) {
            let xx = -43 + 21 * k, yy = -31 - 10 * k;
            curve(c, xx - 8, yy - 2, xx - 5, yy - 3, xx - 1, yy, xx, yy + 3, "#6f405f", 2.6);
            curve(c, xx, yy + 3, xx + 3, yy - 1, xx + 5, yy - 1, xx + 8, yy, "#6f405f", 2.6);
          }
        });
      } else {
        clip(c, -84, -64, 168, 128, 25, () => {
          group(c, 0, 0, 0.685, 0, () => cardImage(c, j));
          rect(c, -84, -64, 168, 128, 0, vy(c, -64, 64, "#ffffff24", "#ffffff00", "#09215810"));
        });
      }
      rect(c, -84, -64, 168, 128, 26, null, "#21223516", 2);
    });
  }
  function row(c, n, yy, appear = 1, fresh = 0) {
    n += turn;
    const j = mod(n, 11), name = n < 0 ? "暮色山谷" : albumNames[j], stat = [36, 18, 42, 64, 21, 28, 16, 51, 17, 22, 26][j];
    group(c, 0, yy, 1, 0, () => {
      if (fresh > 2e-3) rect(c, 33, -81, 1047, 162, 40, vx(c, 33, 1080, alpha("#e4f4ff", fresh * 0.84), alpha("#dcf0ff", fresh * 0.19)));
      albumArt(c, n, appear);
      group(c, 292, 0, 0.94 + 0.06 * appear, 0, () => {
        txt(c, name, 0, 0, 54, "#273144", 670, cn, "left", 0.67);
        if (fresh > 2e-3) dot(c, 54.7 * name.length + 26, -3, 10.5 * fresh, "#197bff");
      });
      const sub = "#68788d";
      group(c, 771, 0, appear, 0, () => {
        rect(c, -20, -17, 44, 34, 7, null, sub, 3.6);
        dot(c, 13, -6, 4.3, sub);
        poly(c, [[-16, 10], [-6, -1], [3, 7], [9, 2], [21, 13], [-15, 13]], sub);
        curve(c, -29, -6, -30, 25, -30, 25, 9, 25, sub, 3);
        txt(c, stat, 42, 0, 43, sub, 550, num, "left");
      });
      group(c, 991, 0, appear, 0, () => {
        const k = sm(0.17, 0.827, fresh), fg = "#8793a6";
        op(c, k, () => {
          dot(c, 0, 0, 40 * back(k, 1.18), vy(c, -41, 41, "#52bcff", "#145cf4"));
          okMark(c, 0, 0, 55, sm(0.22, 0.94, fresh));
        });
        op(c, 1 - k, () => {
          c.beginPath();
          c.moveTo(0, 18);
          c.lineTo(-24, 33);
          c.lineTo(-24, -23);
          c.quadraticCurveTo(-24, -33, -14, -33);
          c.lineTo(14, -33);
          c.quadraticCurveTo(24, -33, 24, -23);
          c.lineTo(24, 33);
          c.closePath();
          paint(c, "#f5f7fb", fg, 5);
        });
      });
    });
  }
  const L = 164;
  const R = W - L;
  const T = 177;
  const B = 861;
  const Width = R - L;
  const Height = B - T;
  function list(c, o, fixed = false) {
    const { y, i, t, dt, e } = o;
    const enter = t - cfg.action[i - 1][i === 1 ? 6 : 2];
    const result = fixed ? 1 : sm(-0.219, -0.01, enter), nx = arrive(max(0, enter + 0.246), 17, 13);
    place(c, L, y);
    shade(c, 0, -6, 19, "#19385e27", () => rect(c, 0, 0, Width, 720, 56, vy(c, 0, 320, "#ffffff", "#f9fbff")));
    rect(c, Width / 2 - 57, 14, 114, 10, 5, "#dce3ed");
    const ypos = 113;
    if (result > 1e-4) clip(c, 22, 27, Width - 44, 184, 23, () => {
      op(c, sm(0.45, 0.886, result), () => row(c, i, ypos - 124 * (1 - result) + 7 * wave(enter - 0.026, 30, 10), 0.85 + 0.15 * nx, fixed ? 0 : sm(-0.17, 0.04, enter) * (1 - sm(0.295, 0.449, enter))));
    });
    row(c, i - 1, ypos + 183 * result, 1, 0);
    row(c, i - 2, ypos + 183 * (1 + result), 1, 0);
    for (let k of [-1, 0, 1]) {
      let h = 205 + (k + result) * 183;
      if (h > 28) stroke(c, 72, h, 1040, h, "#e7ebf3", 2.5);
    }
    c.restore();
  }
  function gesture(c, o) {
    if (!manual) touchHandle(c, o);
  }
  function panel(c, i, t) {
    const m = motion(i, t);
    const [a, b] = deck[i];
    rect(c, L - 2, T - 3, Width + 4, Height + 8, 75, white);
    clip(c, L, T, Width, Height, 74, () => {
      rect(c, L, T, Width, Height, 0, lin(c, L, T, R, B, a, b));
      group(c, X, 0, 1, 0, () => toys[i](c, m));
      list(c, m);
      gesture(c, m);
    });
    rect(c, L, T, Width, Height, 74, null, "#ffffffb8", 4);
  }
  function plate(c) {
    glow(c, X, B + 14, 639, 77, "#1a3457", 0.16);
    shade(c, 0, 21, 50, "#172d522b", () => rect(c, L - 6, T - 6, Width + 12, Height + 19, 79, vy(c, T, B + 5, "#fbfdff", "#c4d4e9", "#e5ebf3")));
    rect(c, L - 5, T - 4, Width + 10, Height + 12, 79, null, "#ffffffb3", 2.7);
  }
  for (let k = 1; k <= 10; k++) shots[k] = (c, t) => {
    plate(c);
    panel(c, k, t);
  };
  function flecks(c, x, y, t, r, cols = [white, gold], n = 16, gravity = 168, sideways = 0) {
    if (t < 0 || t > 1.1) return;
    for (let j = 0; j < n; j++) {
      let l = 0.43 + rand(j * 3 + 2) * 0.39, u = sat((t - rand(j * 4) * 0.061) / l);
      if (u === 0 || u === 1) continue;
      let a = -PI + 0.21 + (PI - 0.42) * (j + 0.24 * rand(j * 2)) / (n - 1), v = r * (0.6 + rand(j + 32) * 0.49) * (1 - (1 - u) ** 2.15);
      let xx = x + v * cos(a) + sideways * u, yy = y + v * sin(a) + gravity * u * u, sz = (6 + rand(j + 4) * 13) * sin(PI * pow(u, 0.73)), co = cols[j % cols.length];
      if (j % 4 === 0) star(c, xx, yy, sz * 1.43, co, 1.2 * u);
      else ball(c, xx, yy, sz, co, blend(co, "#193a88", 0.24));
    }
  }
  function bubbles(c, t, y, k = 0) {
    for (let i = 0; i < 16; i++) {
      let s = i + 251 * k, x = rand(s + 32) * 1032 - 516, r = rand(s + 7) * 18 + 4, yy = 169 + mod(rand(s) * 514 - t * (36 + 49 * rand(s + 418)), 518);
      op(c, (1 - sm(y - 60, y + 22, yy)) * 0.48, () => {
        dot(c, x, yy, r, "#ffffff20", "#ffffff97", 1.7);
        ellipse(c, x - r * 0.32, yy - r * 0.45, r * 0.26, r * 0.16, white, null, 1, -0.64);
      });
    }
  }
  function mouth(c, x, y, w, k = 8, color = "#452333") {
    c.beginPath();
    c.moveTo(x - w, y);
    c.quadraticCurveTo(x, y + w * 1.06, x + w, y);
    paint(c, null, color, k);
  }
  function eye(c, x, y, r, blink = 1) {
    if (blink < 0.12) {
      stroke(c, x - r, y, x + r, y, "#331d3a", r * 0.39);
      return;
    }
    ellipse(c, x, y, r, r * 1.27 * blink, vy(c, y - r, y + r, "#201730", "#553138"));
    dot(c, x - r * 0.22, y - 0.44 * r * blink, r * 0.31 * blink, white);
  }
  function badge(c, r, p = 1, a = 1, tw = 0) {
    group(c, 0, 0, r / 100, 0, () => {
      dot(c, 0, 0, 100, rad(c, -25, -53, 156, "#c6fcff", "#35cfff", "#0977fd", "#0525b9", "#50cdff"), "#dbfcff", 2.6);
      c.save();
      c.beginPath();
      c.arc(0, 0, 98, 0, TAU);
      c.clip();
      ellipse(c, 3, 34, 80, 70, rad(c, 8, 25, 82, "#0821c6a4", "#0752ed44", "#58dbff00"));
      ellipse(c, -6, -40, 81, 43, vy(c, -92, 3, "#f5ffffb5", "#ceffff10", "#f3ffff2b"), null, 0, -0.26);
      glow(c, 17, 86, 83, 24, "#91ffff", 0.88, -0.31);
      glow(c, -71, 48, 44, 20, "#9198ff", 0.65, 0.84);
      arc(c, 0, 2, 92, 0.35, 2.12, "#70ffff86", 5.75);
      arc(c, 0, 0, 96, 3.22, 5.28, "#efffffd5", 3);
      arc(c, 1, 0, 86, 2.57, 3.11, "#dde8ff85", 2.2);
      arc(c, -3, 4, 77, 0.51, 1.42, "#d6ffffa2", 1.7);
      ellipse(c, -42, -62, 27, 9, "#ffffffc6", null, 1, -0.56);
      ellipse(c, -69, -37, 5, 7, "#ffffffb0", null, 1, 0.31);
      ellipse(c, 58, 63, 13, 3, "#ffffffad", null, 1, -0.71);
      const f = sm(0.01, 0.26, tw) * (1 - sm(0.29, 0.495, tw));
      if (f > 0) op(c, 0.76 * f, () => group(c, -150 + 580 * tw, -9, 1, -0.45, () => rect(c, -23, -141, 46, 282, 0, vx(c, -23, 23, "#d8ffff00", "#eeffff9e", "#d8ffff00"))));
      c.restore();
      op(c, a, () => {
        okMark(c, 0, 4, 133, p, "#0838d2");
        okMark(c, 0, 0, 133, p);
      });
    });
  }
  function hydro(c, z, g, shrink) {
    const w = max(4, 69 - 55 * sat(z) + 12 * (1 - shrink)), bottom = g, mid = 181 + (g - 181) * 0.52;
    if (bottom <= 164) return;
    let grad = vx(c, -137, 137, "#d7ffff", "#51e5ff", "#1279ff", "#0f62ee", "#3dccff", "#d4ffff");
    c.beginPath();
    c.moveTo(-177, 145);
    c.bezierCurveTo(-159, 187, -w * 0.96, 157, -w, mid);
    c.bezierCurveTo(-w, bottom - 37, -129, bottom - 88, -109, bottom + 43);
    c.lineTo(109, bottom + 43);
    c.bezierCurveTo(129, bottom - 88, w, bottom - 37, w, mid);
    c.bezierCurveTo(w * 0.96, 157, 159, 187, 177, 145);
    c.closePath();
    paint(c, grad, "#b9faffb5", 2.8);
    curve(c, -137, 173, -w - 7, 189, -w * 0.73, 198, -w * 0.68, mid, "#b6ffffb6", 6.1);
    curve(c, w * 0.78, mid, w * 0.78, bottom - 46, 75, bottom - 57, 78, bottom - 27, "#bceaff82", 4.1);
    glow(c, -w * 0.33, mid, 7 + 20 * (1 - z), max(6, mid - 185), "#80ffff", 0.72);
  }
  function tidal(c, o, cy, r) {
    const { i, t, pull, y, dt, stretch, strain } = o;
    const night = sm(0.23, 1.873, t) * (1 - sm(0.38, 1.357, dt));
    rect(c, -565, 163, 1130, 718, 0, rad(c, -177, 230, 842, blend("#ddfaff", "#158dfe", night), blend("#80ccff", "#124ac9", night), blend("#518cff", "#090f66", night)));
    bubbles(c, t, y);
    for (let s of [-1, 1]) {
      for (let k = 0; k < 4; k++) star(c, s * (226 + 85 * k), 273 + 213 * rand(k + s * 12) + 25 * sin(3.1 * t + k + 3 * s), 7 + 6 * cos(3.6 * t + k), white);
      op(c, (1 - sm(-0.011, 0.096, dt)) * sm(0.079, 0.276, t), () => {
        for (let j = 0; j < 3; j++) {
          const d = t - (j + 1) * PULSE, lit = sm(-0.061, 0.039, d), pl = wave(d, 22, 9), h = 295 + j * 87 + 43 * stretch - 25 * pl;
          const col = blend("#bde5ff", "#fff2ba", lit), edge = s * (269 + 27 * j + 11 * sin(t * 4 + j));
          op(c, lit, () => {
            glow(c, edge, h, 74, 75, "#d6faff", 0.69);
            ball(c, edge, h, 14 + 6 * lit + 12 * pl, "#abfbff", "#3468f6");
            star(c, edge - 10, h - 10, 26 * max(0, pl), white, t);
          });
        }
      });
    }
    if (dt > -0.11 && dt < 1) {
      const b = sm(-0.118, 3e-3, dt), f = 1 - sm(0.069, 0.718, dt);
      glow(c, 0, 469, 617, 548, "#94faff", b * f);
      for (let v = 0; v < 3; v++) {
        const u = sat((dt - v * 0.075) / 0.628);
        if (!u || u >= 1) continue;
        dot(c, 0, 446, 109 + 639 * out(u), null, alpha(v === 0 ? "#efffff" : "#89faff", 0.94 * (1 - u)), 19 * (1 - u) + 2);
      }
      for (let v = 0; v < 44; v++) {
        const a = v * TAU / 44 + 0.057 * rand(v + 145), u = sat((dt - rand(v + 95) * 0.12) / (0.46 + rand(v + 6) * 0.42));
        if (!u || u >= 1) continue;
        const k = sin(PI * u), rr = 111 + out(u) * (185 + 251 * rand(239 + v)), xx = cos(a) * rr, yy = 419 + 0.74 * sin(a) * rr + 160 * u * u;
        if (v % 4 === 2) star(c, xx, yy, k * 24, white, a + u);
        else {
          const sz = (7 + 13 * rand(500 + v)) * k;
          ellipse(c, xx, yy, sz * (1 + 0.56 * k), sz, rad(c, xx - 3, yy - 5, sz * 1.68, "#ffffff", "#67ecff", "#2f78f8"), white, 0.9, a);
          dot(c, xx - 3, yy - 6, sz * 0.24, "#ffffffc8");
        }
      }
    }
  }
  toys[1] = (c, o) => {
    const { t, y, pull, stretch, dt, e, strain, airborne } = o;
    const snap = sm(-0.013, 0.168, dt), ret = sm(0.542, 1.166, dt);
    const realY = mix(327 + 225 * pull, 421 - 123 * ret - 41 * wave(dt - 0.083, 17, 7) + 13 * wave(dt - 0.525, 17, 8) + 10 * wave(dt - 0.912, 20, 7), snap);
    const r = 119 + 12 * min(1, pull) + 80 * sm(-0.012, 0.151, dt) - 114 * ret + 9 * wave(dt - 0.11, 21, 7);
    const q = 1 + 0.104 * stretch - 0.052 * strain - 0.116 * bump(dt, -0.025, 0.049) + 0.26 * wave(dt, 27, 8.5);
    const cy = min(realY, y - r * q - 12);
    tidal(c, o, cy, r);
    glow(c, 0, y - 5, 214 + 68 * stretch, 42, "#053c8d", 0.44 * (1 - ret));
    if (dt < 0.166) {
      let h = sm(-0.013, 0.147, dt);
      hydro(c, stretch, mix(cy - 23, 163, h), h);
      group(c, 0, y, 1, 0, () => {
        c.beginPath();
        c.moveTo(-195, 0);
        c.bezierCurveTo(-85, -7, -63, -23, -67, -99);
        c.lineTo(66, -99);
        c.bezierCurveTo(62, -33, 82, -12, 195, 0);
        c.lineTo(195, 13);
        c.lineTo(-195, 13);
        c.closePath();
        paint(c, vx(c, -140, 140, "#5ae6ff", "#00a4f5", "#1959fa", "#3ce4ff"));
        curve(c, -123, -5, -86, -10, -81, -19, -71, -46, "#cffdff", 4);
      }, 1 - 0.997 * h);
    }
    if (airborne) return;
    const tick = sm(0.392, 0.492, dt), spin = sm(-0.014, 0.44, dt);
    if (dt > -0.092 && dt < 0.856) for (let k = 0; k < 2; k++) {
      const u = sat((dt + 0.065 - 0.104 * k) / 0.626);
      arc(c, 0, cy, r + 28 + 62 * u, TAU * u + k * PI, 0.79 * PI + TAU * u + k * PI, alpha("#c0ffff", sin(PI * u) * 0.9), 10 - 7 * u);
    }
    group(c, 0, cy, 1 / q, 0, () => {
      badge(c, r, tick, tick, dt);
      op(c, 1 - sm(-0.018, 0.051, dt), () => {
        let a = strain * 8 + 3 * sin(t * 6);
        down(c, 0, 3 + a, r * 0.742, "#174fd7", 17);
        down(c, 0, -2 + a, r * 0.742, white, 17);
      });
      op(c, sm(-0.014, 0.053, dt) * (1 - sm(0.35, 0.449, dt)), () => group(c, 0, 0, r / 100, spin * TAU * 1.027, () => {
        arc(c, 0, 0, 46, 0.211, 5.286, white, 14);
        poly(c, [[27, -59], [44, -23], [7, -29]], white, white, 4);
      }));
    }, q);
    op(c, sm(0.395, 0.49, dt) * (1 - sm(0.673, 1.18, dt)), () => {
      for (let s of [-1, 1]) star(c, s * (r + 43), cy + s * 46, 27 + 9 * sin(17 * t), white, t);
    });
    for (let s of [-1, 1]) flecks(c, (r + 46) * s, cy + 34, dt - 0.451, 99, [white, "#caffec", "#61ffed", "#ffe275"], 10, 129, 43 * s);
  };
  function tubDuck(c, x, y, z, a, t) {
    group(c, x, y, z, a, () => {
      c.beginPath();
      c.moveTo(71, -36);
      c.bezierCurveTo(89, -7, 139, 14, 177, -53);
      c.bezierCurveTo(204, 36, 131, 112, 11, 114);
      c.bezierCurveTo(-76, 121, -132, 84, -129, 43);
      c.bezierCurveTo(-124, -18, -34, -47, 71, -36);
      paint(c, lin(c, 0, -50, 16, 116, "#fffc9a", "#ffdd22", "#ffbb08", "#f17c04"));
      curve(c, -105, 69, -13, 135, 139, 99, 166, 19, "#ffe763bd", 7.5);
      curve(c, 112, -8, 137, -8, 160, -23, 166, -35, "#ffffff87", 6.3);
      ellipse(c, 51, 32, 78, 47, vy(c, -20, 86, "#ffe740", "#ffb508", "#ed8619"), null, 1, -0.26);
      group(c, 44, 22, 1, -0.19 - 0.094 * sin(8 * t), () => {
        ellipse(c, 0, 0, 72, 43, vy(c, -42, 46, "#fff487", "#ffe139", "#ffa50f"));
        arc(c, -2, 1, 33, -2.3, -1.36, "#ffffff70", 6);
        for (let k = 0; k < 3; k++) curve(c, 14 + k * 13, 9 - k * 9, 29 + k * 9, 12 - k * 10, 42 + k * 11, 8 - k * 11, 50 + k * 7, 3 - k * 9, "#f8a31695", 3.3);
        curve(c, -46, 19, -18, 47, 27, 40, 57, 17, "#fff677c9", 4);
      });
      glow(c, -50, -11, 114, 40, "#ce6a22", 0.58);
      dot(c, -66, -63, 96, rad(c, -97, -118, 157, "#fffbad", "#ffe944", "#ffca0c", "#f68a12"));
      ellipse(c, -85, -137, 24, 9, "#ffffffac", null, 1, -0.41);
      ellipse(c, -160, -44, 57, 26, vy(c, -70, -19, "#ff9440", "#ff7315", "#d03b10"), null, 1, 0.047);
      ellipse(c, -161, -55, 58, 18, vy(c, -76, -39, "#ffb845", "#ff9123", "#f47708"), null, 1, 0.061);
      ellipse(c, -184, -63, 13, 3, "#ffe6ae");
      curve(c, -213, -49, -189, -43, -154, -42, -123, -49, "#c94c139b", 2.8);
      ellipse(c, -175, -61, 3.4, 1.6, "#ae500dd9");
      arc(c, -66, -63, 89, 0.61, 1.843, "#ffeb7147", 6);
      for (let k = 0; k < 4; k++) dot(c, -66 + k * 9, -34 - k % 2 * 8, 2.25, "#ffd965");
      eye(c, -98, -77, 12, 1 - bump(mod(t + 1, 1.36), 0.67, 0.041));
      ellipse(c, -62, -41, 21, 12, "#ff833481");
      eye(c, -152, -77, 6.6, 1 - bump(mod(t + 1, 1.36), 0.67, 0.041));
    });
  }
  function surf(c, y, phase, amp, color, line) {
    c.beginPath();
    c.moveTo(-587, 875);
    for (let x = -592; x <= 604; x += 6) c.lineTo(x, y + amp * (sin(x * 0.011 - phase) + 0.51 * sin(x * 0.024 + phase * 0.71) + 0.18 * sin(phase * 2 + x * 0.035)));
    c.lineTo(592, 872);
    c.closePath();
    paint(c, color, line, 5);
  }
  function mackerel(c, x, y, s, a, t) {
    group(c, x, y, s, a, () => {
      const blue = lin(c, 0, -57, 0, 54, "#146cf1", "#23caff", "#8ffff6", "#fffffc");
      group(c, 63, 0, 1, 0.28 * sin(22 * t), () => {
        c.beginPath();
        c.moveTo(-7, 0);
        c.quadraticCurveTo(22, -28, 47, -42);
        c.quadraticCurveTo(57, -11, 44, 0);
        c.quadraticCurveTo(57, 21, 43, 39);
        c.quadraticCurveTo(18, 29, -7, 0);
        paint(c, blue, "#1374c2", 3);
      });
      ellipse(c, -7, 0, 83, 55, blue, "#1884c1", 3.1);
      eye(c, -47, -9, 8);
      curve(c, -70, -23, -36, -58, 16, -49, 43, -30, "#e6ffffb3", 4);
      curve(c, -28, -15, -12, -3, -14, 12, -29, 24, "#0a86c792", 3.65);
      curve(c, -84, 6, -78, 4, -75, 9, -71, 5, "#12619a", 3);
      for (let n = 0; n < 2; n++) for (let m = 0; m < 4; m++) arc(c, 1 + 14 * m + n * 7, -5 + 15 * n, 7.6, -1.3, 1.24, "#e2fcffa9", 2.7);
      for (let i = 0; i < 3; i++) arc(c, 4 + 20 * i, -38, 15, -0.65, 2.21, "#2072c987", 7);
      group(c, 16, 13, 0.93, -0.1 + 0.18 * sin(12 * t), () => ellipse(c, 0, 0, 25, 12, "#1d96f1"));
    });
  }
  function catHead(c, x, y, z, a, t, b) {
    group(c, x, y, z, a, () => {
      for (let s of [-1, 1]) group(c, 0, 0, s, 0, () => {
        c.beginPath();
        c.moveTo(24, -79);
        c.bezierCurveTo(150, -192, 141, -130, 135, -2, 130, 23);
        c.closePath();
        paint(c, vy(c, -117, 10, "#f07839", "#ffa447"));
        c.beginPath();
        c.moveTo(57, -81);
        c.quadraticCurveTo(129, -162, 119, -35);
        c.closePath();
        paint(c, "#ff9283");
      }, 1);
      ellipse(c, 0, 0, 142, 112, rad(c, -37, -55, 163, "#ffdb7d", "#ffab45", "#ec7026"));
      c.beginPath();
      c.moveTo(-3, -46);
      c.bezierCurveTo(-19, 2, -88, -17, -122, 49);
      c.bezierCurveTo(-100, 129, 97, 135, 122, 49);
      c.bezierCurveTo(98, -17, 14, 2, 3, -46);
      c.closePath();
      paint(c, vy(c, 0, 117, "#fffef4", "#fff3db", "#ffd4a0"));
      for (let s of [-1, 1]) {
        stroke(c, s * 34, -98, s * 29, -82, "#db6925", 10);
        eye(c, s * 67 - 8 * b, 5 + 3 * b, 13, 1 - bump(t, 0.822, 0.051));
        ellipse(c, s * 94, 32, 22, 11, "#ff997d90");
        for (let j = 0; j < 2; j++) stroke(c, s * 109, 22 + j * 16, s * 169, 15 + 31 * j, "#9b4c36", 5);
        mouth(c, s * 13, 35, 13, 4.8);
      }
      stroke(c, 0, -99, 0, -73, "#db6925", 13);
      for (let u of [-1, 1]) {
        curve(c, 108 * u, -82, 131 * u, -132, 125 * u, -84, 120 * u, -53, "#ffdf8e", 4);
        for (let k = 0; k < 2; k++) curve(c, 133 * u, -37 + 19 * k, 127 * u, -32 + 20 * k, 115 * u, -31 + 19 * k, 105 * u, -31 + 17 * k, "#e36b2a", 7);
        for (let k = 0; k < 3; k++) dot(c, u * (41 + k * 11), 28 + k % 2 * 9, 2.67, "#a4665175");
      }
      arc(c, 0, 1, 112, 0.95, 2.02, "#fff2d19c", 3);
      poly(c, [[-10, 21], [10, 21], [0, 31]], "#793c38", "#793c38", 7);
    });
  }
  function bulb(c, x, y, z, lit, t) {
    group(c, x, y, z, 0, () => {
      if (lit > 0) {
        glow(c, 0, 10, 376, 362, "#ffa931", lit * 0.95);
        glow(c, 0, 10, 199, 187, "#ffde5c", lit);
      }
      let f = blend("#b5cef4", "#fff385", lit);
      c.beginPath();
      c.moveTo(-46, -81);
      c.bezierCurveTo(-47, -44, -100, -47, -100, 29);
      c.bezierCurveTo(-100, 163, 100, 163, 100, 29);
      c.bezierCurveTo(100, -47, 47, -44, 46, -81);
      c.closePath();
      paint(c, rad(c, -14, 39, 137, alpha(blend("#6175bf", "#ffffff", lit), 0.22 + 0.78 * lit), alpha(f, 0.33 + 0.67 * lit), alpha(blend("#23264b", "#ffae1e", lit), 0.82), f), alpha(f, 0.85), 5);
      const k = blend("#666492", "#fffcee", lit);
      for (let s of [-1, 1]) stroke(c, 13 * s, -75, 36 * s, 33, k, 6);
      op(c, 1 - lit * 0.89, () => {
        c.beginPath();
        c.moveTo(-36, 33);
        for (let i = 1; i < 7; i++) c.lineTo(-36 + 12 * i, 33 - i % 2 * 21);
        paint(c, null, "#ffb94d", 5);
      });
      arc(c, -1, 28, 83, 3.04, 4.13, "#ffffffc1", 9);
      arc(c, -1, 28, 87, 0.08, 1.35, "#fffdf699", 4);
      arc(c, -1, 28, 80, 2.04, 2.67, "#e8f8ffad", 3);
      ellipse(c, -54, -15, 7, 25, "#fffc", null, 1, 0.42);
      ellipse(c, 43, 89, 18, 4, "#fffbf0b2", null, 1, -0.54);
      op(c, lit, () => {
        glow(c, 0, 37, 132, 68, "#ffa50b", 0.89);
        for (let k2 = 0; k2 < 11; k2++) {
          const xx = -39 + 7 * k2, yy = 30 + 10 * (1 - ((xx + 3) / 39) ** 2);
          ellipse(c, xx, yy, 6.1, 9.2, null, "#fff8b2", 3.2, 0.36);
        }
        glow(c, -9, 37, 98, 39, "#ffffff", 0.6);
      });
      for (let i = 0; i < 4; i++) rect(c, -53, -128 + 13 * i, 106, 16, 8, vx(c, -52, 52, "#393852", "#818394", "#f3f1f9", "#585979", "#2c2c46"), "#292437", 2);
      rect(c, -47, -155, 94, 36, 15, vy(c, -155, -122, "#605d76", "#17152a"));
      for (let k2 = 0; k2 < 12; k2++) {
        let a = k2 * TAU / 12 + 0.2;
        if (sin(a) < -0.65) continue;
        let r = 127 + 12 * lit;
        op(c, sm(0.2, 0.9, lit), () => stroke(c, r * cos(a), 26 + r * sin(a), (r + 29 + 10 * cos(5 * t)) * cos(a), 26 + (r + 29 + 10 * cos(5 * t)) * sin(a), "#ffdf6e", 9));
      }
    });
  }
  function capsule(c, x, y, r, col, theta, sep = 0) {
    group(c, x, y, r / 100, theta, () => {
      for (let s of [-1, 1]) {
        const k = s < 0 ? col : "#fff5db";
        group(c, 0, s * sep, 1, 0, () => {
          c.beginPath();
          c.arc(0, 0, 99, s === 1 ? 0 : PI, s === 1 ? PI : TAU);
          c.closePath();
          paint(c, rad(c, -36, -30, 134, blend(k, white, 0.56), k, blend(k, "#551637", 0.34), k), "#8f3a3828", 3);
          stroke(c, -97, 0, 97, 0, s === 1 ? "#aa6454" : "#fff5ee", 5);
          if (s === -1) ellipse(c, -43, -54, 28, 13, "#ffffffb8", null, 1, -0.58);
        });
      }
    });
  }
  function prize(c, x, y, r, t) {
    group(c, x, y, r / 74, 0.14 * wave(t, 19, 5), () => {
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        for (let j = 0; j < 10; j++) {
          const a = j * PI / 5 - PI * 0.5, rr = j % 2 ? 42 : 76;
          c.lineTo(rr * cos(a), rr * sin(a) - i * 8);
        }
        c.closePath();
        let col = i ? vy(c, -72, 42, "#fff276", "#ffd128", "#ffa30d") : "#db6421";
        paint(c, col, col, 17);
      }
      eye(c, -23, -6, 6);
      eye(c, 23, -6, 6);
      mouth(c, 0, 6, 12, 5);
      ellipse(c, -36, 8, 8, 4, "#ff8481");
      ellipse(c, 36, 8, 8, 4, "#ff8481");
    });
  }
  toys[5] = (c, o) => {
    const { t, y, amp, stretch, dt, e } = o;
    for (let i = 0; i < 20; i++) {
      const x = rand(i * 2 + 18) * 1100 - 550, yy = 219 + rand(i) * 391 + 20 * sin(4 * t + i);
      if (abs(x) > 216) star(c, x, yy, 6 + 20 * rand(i + 122), "#fff6c5b3", 0.773 * t + i);
    }
    const progress = sm(0.011, 0.69, dt), shrink = sm(-0.061, 0.22, e), s = (y - 208 - 25 * sm(0.018, 0.219, dt)) / 500;
    const cx = -144 * progress + 6 * wave(dt, 37, 9), baseY = y - 37 - 25 * sm(0.018, 0.219, dt);
    glow(c, cx, baseY, 257 * s, 35 * s, "#8e1327", 0.46);
    group(c, cx, baseY, s, 0.025 * wave(dt, 34, 5), () => {
      const shell = vx(c, -181, 181, "#ae1432", "#f43346", "#ff5e58", "#f73439", "#af1238");
      rect(c, -120, -438, 240, 99, 49, shell);
      rect(c, -113, -410, 226, 24, 11, vx(c, -116, 116, "#b95a0e", "#ffe98f", "#ffc14d", "#fff0a2", "#a94b1c"));
      rect(c, -92, -431, 85, 8, 4, "#fff8bf89");
      rect(c, -177, -399, 354, 258, 119, rad(c, -55, -366, 337, "#fffef7", "#fffee5ad", "#ffc87d8a", "#fff8e7"), white, 6);
      const pos = [[-99, 0], [-36, -16], [27, 0], [99, -8], [-68, -64], [3, -72], [72, -75], [-29, -129], [45, -127]];
      const cols = ["#ef3837", "#0bb2fc", "#ffc10c", "#40ddae", "#e987ff", "#ffa62f", "#ff5045", "#3692ff", "#3eeaae"];
      clip(c, -171, -395, 342, 250, 110, () => {
        for (let j = 0; j < pos.length; j++) {
          const [x, jy] = pos[j];
          let f = sm(0.16, 0.4, t) * (1 - sm(0.114, 0.48, dt));
          const bounce = (17 + 17 * rand(432 * j)) * sin(18 * t + j) * f;
          capsule(c, x + 7 * f * cos(j + 11 * t), jy - 199 + bounce, 39, cols[j], rand(j) * PI + f * sin(4 * t + j));
        }
      });
      clip(c, -170, -393, 340, 234, 114, () => {
        const xx = -280 + 511 * sm(-0.12, 0.39, dt);
        group(c, xx, -251, 1, 0.33, () => {
          rect(c, -60, -218, 80, 436, 0, vx(c, -60, 20, "#ffffff00", "#ffffffaa", "#ffffff00"));
          rect(c, 36, -218, 11, 436, 0, "#ffffff4f");
        });
        glow(c, 75, -201, 155, 87, "#fd9359", 0.32);
      });
      rect(c, -176, -397, 352, 239, 114, lin(c, -166, -370, 158, -254, "#ffffff77", "#ffffff13", "#ffc9bc0c", "#ff720b20", "#ffffff83"), "#fffdf9", 4);
      arc(c, -59, -289, 91, 3.48, 4.48, "#ffffffd6", 15);
      rect(c, -176, -180, 352, 170, 42, shell, "#bd0a2a", 4);
      rect(c, -182, -186, 364, 28, 13, vy(c, -185, -159, "#ff7975", "#d9193f"));
      rect(c, -189, -28, 378, 33, 16, vy(c, -31, 4, "#fc5857", "#a10f2b"));
      rect(c, 28, -132, 123, 93, 25, "#ad1235", "#ff8463", 6);
      rect(c, 36, -125, 107, 78, 20, vy(c, -121, -45, "#371b2b", "#841d27"));
      rect(c, 16, -140, 149, 8, 4, "#fc795f");
      rect(c, 40, -60, 97, 11, 5, vy(c, -60, -48, "#401721", "#ffc269"));
      dot(c, -71, -91, 71, "#830b30", "#ffac62", 4);
      for (let c0 = 0; c0 < 12; c0++) {
        const b0 = TAU * c0 / 12;
        dot(c, -71 + 67 * cos(b0), -91 + 67 * sin(b0), 3.7, "#ffcf68");
      }
      group(c, -71, -94, 1, PI * o.pull + PI * sm(-4e-3, 0.17, dt) + 0.33 * wave(dt, 23, 8), () => {
        ball(c, 0, 0, 62, "#fffbb2", "#fcab08", false);
        dot(c, 0, 0, 48, "#f39805");
        rect(c, -15, -53, 39, 114, 14, "#b5630b");
        rect(c, -20, -57, 40, 114, 14, vx(c, -19, 20, "#ffd84b", "#fff9a1", "#ffb716"));
      });
    });
    const u = sm(0.131, 0.487, dt), dropT = intv(0.176, 0.491, dt), peel = sm(0.571, 0.747, dt), stage = sm(0.73, 0.928, dt);
    const x0 = cx + 89 * s, y0 = baseY - 85 * s;
    const sz = (0.389 * s + 0.933 * u) * (1 - 0.28 * shrink);
    const tx = 158 - 9 * shrink, ty = baseY + 5 - 91 * sz;
    const px = mix(x0, tx, u), py = mix(y0, ty, u) - 35 * sin(PI * dropT) - 30 * wave(dt - 0.491, 30, 13);
    if (dt < 0.01) return;
    glow(c, px, baseY + 10, 108 * sz, 21, "#7b1933", 0.47 * sz);
    if (dt < 0.169) {
      clip(c, cx + 37 * s, baseY - 124 * s, 106 * s, 77 * s, 14, () => {
        capsule(c, x0, y0 - 73 * s * (1 - sm(0.01, 0.106, dt)), 39 * s, "#fc3546", -0.714 + 1.33 * sm(0.01, 0.416, dt));
        rect(c, cx + 33 * s, baseY - 124 * s, 112 * s, 31 * s, 0, vy(c, baseY - 124 * s, baseY - 93 * s, "#39101bd1", "#93184300"));
      });
    } else {
      op(c, 1 - stage, () => group(c, px, py, 1 + 0.097 * bump(dt, 0.492, 0.036), 0, () => capsule(c, 0, 0, 93 * sz, "#fc3546", -0.63 + PI * 2.16 * u, 79 * peel), 1 - 0.121 * bump(dt, 0.49, 0.033)));
    }
    glow(c, px, py - 36, 285, 214, "#fffc99", 0.86 * bump(dt, 0.748, 0.109, 0.204));
    if (peel > 0 && !o.pickPrize) {
      const rise = sm(0.649, 0.974, dt);
      const h = mix(py - 43, 313 + 12 * amp, rise) + 14 * wave(dt - 0.807);
      prize(c, px, h, sz * 100 * back(intv(0.601, 0.82, dt), 1.32), dt - 0.821);
      for (let j = 0; j < 11; j++) {
        const u2 = intv(0.601 + 0.039 * rand(j), 1.115 + 0.131 * rand(j + 32), dt);
        const a = TAU * j / 11, dist = 125 + 126 * u2;
        if (u2 > 2e-3 && u2 < 1) star(c, px + dist * cos(a), h + dist * sin(a) * 0.74, (10 + 9 * rand(j + 76)) * sin(PI * u2), j % 3 ? white : "#ffe627", 4 * t + j);
      }
    }
  };
  function chrome(c, l, r) {
    return vx(c, l, r, "#5d595e", "#babdbd", "#f8faf7", "#c2c2bf", "#777679", "#47444a", "#bcbcbc", "#fffffa", "#767076");
  }
  function cup(c, x, y, z, a, fill, t) {
    group(c, x, y, z, a, () => {
      const mug = lin(c, -147, 0, 147, 12, "#a39899", "#f5ecd9", "#fffdf2", "#fff4df", "#caada1");
      ellipse(c, 129, -67, 62, 49, null, "#9f7865", 30);
      ellipse(c, 129, -73, 62, 49, null, mug, 24);
      ellipse(c, 3, 10, 202, 36, vy(c, -22, 49, "#fffefc", "#f7dfcf", "#aa7964"));
      ellipse(c, 0, 0, 197, 30, "#f4e5d2", "#fffaf1", 3);
      glow(c, 0, 1, 153, 32, "#532915", 0.74);
      c.beginPath();
      c.moveTo(-140, -138);
      c.quadraticCurveTo(-137, 3, -65, 3);
      c.lineTo(56, 3);
      c.quadraticCurveTo(138, 0, 140, -138);
      c.closePath();
      paint(c, mug);
      curve(c, -134, -96, -128, -53, -106, -17, -77, -13, "#fffdf58a", 7);
      curve(c, 120, -94, 119, -64, 108, -32, 73, -17, "#aa6c4330", 6);
      ellipse(c, 0, -135, 140, 42, vy(c, -177, -92, "#c8b8b3", "#ebe3d4", "#fffdf3"), "#fffef6", 9);
      clip(c, -143, -177, 288, 86, 43, () => {
        c.save();
        c.beginPath();
        c.ellipse(0, -135, 134, 36, 0, 0, TAU);
        c.clip();
        const q = -38 - 100 * fill;
        const steam = 1 - sm(0.64, 0.997, fill);
        ellipse(c, 0, q, 134, 45, vy(c, q - 42, q + 16, "#532710", "#ba6a30", "#853d14"), "#ecb363", 7);
        for (let j = 0; j < 32; j++) {
          let ang = TAU * j / 32;
          dot(c, 118 * cos(ang), q + 26 * sin(ang), 1.6 + rand(j) * 3.1, "#f4c589b6");
        }
        for (let i = 0; i < 6; i++) {
          let a2 = mod(t * 3 + i * 0.37, 1);
          ellipse(c, (i % 2 ? 1 : -1) * 26, q, 15 + 49 * a2, 5 + 12 * a2, null, alpha("#ffdea2", (1 - a2) * 0.72 * steam), 3);
        }
        op(c, sm(0.63, 0.995, fill), () => {
          for (let i = 0; i < 3; i++) {
            group(c, 0, q + 2 + i * 1.5, 1 - i * 0.24, 0, () => {
              c.beginPath();
              c.moveTo(0, -11);
              c.bezierCurveTo(35, -36, 108, -7, 0, 27);
              c.bezierCurveTo(-108, -7, -35, -36, 0, -11);
              paint(c, i === 1 ? "#dc9653" : "#ffefce");
            });
          }
        });
        c.restore();
      });
      curve(c, -119, -106, -61, -80, 65, -80, 119, -106, "#fffdf9", 4);
      for (let i = -1; i <= 1; i++) group(c, 30 * i, -53 + cos(4 * i) * 8, 1, 0.35 * i, () => {
        ellipse(c, 0, 0, 11, 15, vy(c, -13, 16, "#6b361c", "#a36238"));
        curve(c, -3, -12, 6, -8, -7, 3, 2, 12, "#ffe7c5a8", 2.4);
      });
    });
  }
  function puff(c, x, y, z, face = false, mood = 0) {
    group(c, x, y, z, 0, () => {
      c.beginPath();
      c.moveTo(-122, 68);
      c.bezierCurveTo(-226, 65, -206, -69, -110, -58);
      c.bezierCurveTo(-82, -169, 71, -180, 101, -58);
      c.bezierCurveTo(203, -78, 218, 67, 126, 68);
      c.closePath();
      paint(c, vy(c, -130, 79, white, "#f4fcff", "#cde3ff", "#8abafa"), "#ffffffbb", 4);
      arc(c, -3, -37, 89, 3.5, 4.22, "#ffffffd9", 11);
      if (face) for (let s of [-1, 1]) {
        ellipse(c, 78 * s, 11, 20, 11, "#ff9a9897");
        if (mood > 0.46) {
          arc(c, s * 53, -8, 12, 3.24, 6.17, "#212a4f", 8);
        } else eye(c, s * 53, -13, 10);
        if (s === 1) mouth(c, 0, 6, 19, 7, "#252849");
      }
    });
  }
  function craft(c, x, y, s, r, fire = 0, t = 0) {
    group(c, x, y, s, r, () => {
      if (fire > 0) for (let j = 0; j < 2; j++) {
        let w = 42 - 13 * j, h = fire * (141 + 23 * sin(51 * t)) * (1 - j * 0.29);
        c.beginPath();
        c.moveTo(-w, 94);
        c.bezierCurveTo(-w, 124, -0.64 * w, 122 + h * 0.52, 0, 117 + h);
        c.bezierCurveTo(0.68 * w, 122 + h * 0.52, w, 127, w, 94);
        c.closePath();
        paint(c, vy(c, 97, 117 + h, j ? "#ffffff" : "#ffc800", j ? "#ffea47" : "#ff3c08"));
      }
      for (let d of [-1, 1]) group(c, 0, 0, d, 0, () => {
        c.beginPath();
        c.moveTo(42, -29);
        c.quadraticCurveTo(113, 21, 97, 97);
        c.lineTo(49, 65);
        c.closePath();
        paint(c, vx(c, 40, 104, "#880f3d", "#ff2445", "#fe785a"));
      }, 1);
      rect(c, -47, 72, 94, 36, 9, chrome(c, -44, 44));
      rect(c, -43, 99, 86, 12, 4, "#263674");
      c.beginPath();
      c.moveTo(0, -154);
      c.bezierCurveTo(56, -114, 78, -4, 48, 84);
      c.quadraticCurveTo(5, 94, -48, 84);
      c.bezierCurveTo(-78, -4, -56, -114, 0, -154);
      paint(c, vx(c, -66, 69, "#9db6f0", "#f0fffc", "#fffcf6", "#c3d1eb", "#8e9fc9"));
      c.save();
      c.clip();
      rect(c, -128, -184, 256, 109, 1, vx(c, -49, 56, "#ef1735", "#ff795d", "#fc3b2b", "#b70735"));
      rect(c, -109, 53, 218, 19, 7, "#ff3b3e");
      c.restore();
      ball(c, 0, -18, 41, "#314170", "#10142e", false);
      dot(c, 0, -18, 34, rad(c, -11, -34, 55, "#adffff", "#2abbff", "#095dec", "#031f88"), "#dbeafa", 5);
      ellipse(c, -11, -32, 13, 7, "#ffffffc7", null, 1, -0.74);
      for (let i = 0; i < 8; i++) {
        const theta = i * PI / 4;
        dot(c, 38 * cos(theta), -18 + 38 * sin(theta), 2.7, "#d4e9ff");
      }
      arc(c, 0, -18, 24, 0.18, 1.14, "#88e0ff", 2.9);
      curve(c, -24, -109, -40, -82, -42, -63, -42, -54, "#ffffffae", 5);
      for (let k of [-1, 0, 1]) dot(c, 16 * k, 36, 4, fire > 0.03 ? "#0adbba" : "#194056");
    });
  }
  const ribbon = ["#ff5168", "#ff993f", "#ffe83e", "#56dc86", "#3fa7ff", "#9570eb"];
  function arch(c, rad2, fill, width) {
    for (let j = 0; j < 6; j++) {
      let r = rad2 - j * width * 0.946;
      if (r > 0 && fill > 1e-4) {
        let t = PI * (1 + fill);
        arc(c, 0, 0, r, PI, t, ribbon[j], width);
        arc(c, 0, 0, r + width * 0.32, PI, t, alpha(white, 0.25 + 0.06 * cos(j)), width * 0.18);
        arc(c, 0, 0, r - width * 0.33, PI, t, "#64154921", width * 0.15);
        if (fill < 0.995) glow(c, r * cos(t), r * sin(t), width * 1.42, width * 1.42, "#ffffbe", 0.68);
      }
    }
  }
  function record(c, s, r, a, t, p = 1) {
    group(c, 0, 0, s, 0, () => {
      glow(c, 0, 12, 260, 259, "#090517", 0.79);
      dot(c, 0, 0, 198, "#100e14", chrome(c, -188, 183), 9);
      dot(c, 0, 0, 190, "#0a0911", "#393846", 4);
      const h = -0.42 + 0.053 * sin(4 * t);
      let gradient = stops(c.createConicGradient(h, 0, 0), ["#11111e", "#191726", "#574f69", "#151522", "#090914", "#0b0a12", "#161421", "#423d4f", "#171523", "#0e0f19", "#11111e"]);
      dot(c, 0, 0, 184, gradient);
      for (let j = 0; j < 68; j++) {
        let b = TAU * j / 68 + r;
        arc(c, 0, 0, 194, b, b + 0.041, j % 4 ? "#f4e7fa8c" : "#fff7cc", j % 4 ? 2.75 : 4.66);
      }
      for (let j = 0; j < 30; j++) dot(c, 0, 0, 181 - j * 3.5, null, j % 4 === 0 ? "#100e1699" : "#9394bd39", 1.43);
      group(c, 0, 0, 1, r, () => {
        dot(c, 0, 0, 72, vy(c, -63, 61, "#ffb460", "#ff563d", "#c03251"));
        dot(c, 0, 0, 63, null, "#ffc986", 2);
        arc(c, 0, 0, 126, -2.9, -2.66, "#d4b3ff72", 4);
        arc(c, 0, 0, 167, 0.86, 1.11, "#ffffff7a", 3);
        arc(c, 0, 0, 57, -2.81, -0.3, "#ffecd3", 6);
        arc(c, 0, 0, 54, 0.62, 2.44, "#ffcc7b", 4);
        for (let j = -2; j <= 2; j++) rect(c, -30 + 12 * j, 23 - 4 * cos(j * 2), 7, 14 + 7 * cos(j * 2), 4, "#7c2048");
        poly(c, [[-10, -41], [-10, -19], [10, -30]], "#fffae9");
        dot(c, 0, 0, 15, "#5e2746");
        ball(c, 0, 0, 9, "#ffffff", "#939898");
      });
      if (p) group(c, 224, -111, 0.84, -0.21 + 0.704 * a + 0.034 * wave(t - 0.715, 23, 7), () => {
        glow(c, -41, 239, 78, 46, "#ff7927", 0.43 * bump(t, 0.785, 0.07, 0.134));
        stroke(c, 6, 6, 6, 186, "#0000008f", 23);
        stroke(c, 0, 0, 0, 193, chrome(c, -8, 8), 16);
        stroke(c, 0, 193, -42, 237, "#d4cedc", 15);
        ball(c, 0, 0, 36, "#e6e7e9", "#555569");
        dot(c, 0, 0, 23, "#29293b");
        bolt(c, 0, 0, 10, true, 0.64);
        group(c, -45, 241, 1, 0.83, () => {
          rect(c, -13, -23, 26, 52, 6, "#ee5724");
          rect(c, -19, -39, 38, 55, 9, chrome(c, -17, 21), "#121321", 2);
          stroke(c, -11, 4, 10, 4, "#5b566a", 4);
        });
      });
    });
  }
  toys[9] = (c, o) => {
    const { t, y, dt, e, pull, amp } = o;
    const act = sm(-0.019, 0.218, dt), power = sm(-0.019, 0.16, dt);
    let cx = -14 * amp, cy = (179 + y) / 2 + 4;
    const z = (y - 213) / 437;
    for (let j = 0; j < 3; j++) op(c, 0.2 * power, () => dot(c, cx, cy, (298 + 98 * j + 16 * sin(t * 6)) * z, null, "#ffc9fc", 2));
    for (let d of [-1, 1]) for (let j = 0; j < 9; j++) {
      const x = d * (277 + j * 28), h = (17 + 157 * (0.47 + 0.22 * sin(t * 23 + j) + 0.27 * sin(t * 15 - j * 0.51))) * power + 11;
      rect(c, x - 7, cy - h * 0.5, 14, h, 7, vy(c, cy - h * 0.5, cy + h * 0.5, "#ffcd66", "#f33587", "#c36efe"));
    }
    const spin = 0.22 * t - 0.44 * PI * pull + max(0, dt) * 8.47 * act;
    if (!o.liftDisc) group(c, cx, cy, 1, 0, () => record(c, z, spin, act, t));
    for (let j = 0; j < 3; j++) {
      let u = sat((dt - 0.09 - j * 0.194) / 0.671), s = j % 2 ? 1 : -1;
      if (u < 2e-3 || u > 0.998) continue;
      group(c, s * (185 + 117 * u + j * 19), cy - 3 - (88 + 9 * j) * u, 1.13 * sin(PI * u), 0.32 * s, () => {
        let col = [gold, "#ff5a93", "#b28dff"][j % 3];
        ellipse(c, 0, 3, 21, 17, blend(col, ink, 0.55), null, 1, -0.45);
        ellipse(c, 0, 0, 20, 15, vy(c, -14, 11, white, col, blend(col, ink, 0.28)), null, 1, -0.45);
        stroke(c, 14, -3, 14, -66, col, 10);
        stroke(c, 12, -3, 12, -64, alpha(white, 0.64), 2.5);
        curve(c, 14, -65, 18, -53, 51, -56, 41, -30, col, 9);
      });
    }
  };
  const frogFace = [
    "    11111     11111    ",
    "   1322231   1322231   ",
    "  1366666311136666631  ",
    "  1366611632311666631  ",
    "  1366611632311666631  ",
    "  1236663222223666321  ",
    " 132222222222222222231 ",
    " 122744221222122447221 ",
    " 123222222111222222321 ",
    "  1233566666666653321  ",
    "  1135666666666665311  ",
    " 133356666666666653331 ",
    " 1211335666666665331121",
    " 1232123556666553212321",
    "  111 11111111111 111  "
  ];
  const frogInk = ["", "#132e37", "#64db54", "#2ab467", "#ff8769", "#ffefab", "#fffde3", "#fa9d6e"];
  function stampFrog(c, x, y, sz, t, phase, blink, hot = false) {
    group(c, x, y, sz, 0, () => {
      for (let j = 0; j < frogFace.length; j++) {
        const row2 = frogFace[j];
        for (let k = 0; k < row2.length; k++) {
          let v = +row2[k];
          if (!v) continue;
          if (blink && j > 1 && j < 6 && (k > 3 && k < 9 || k > 13 && k < 19)) v = j === 4 ? 1 : 2;
          if (j > 9 && phase > 0.37 && (k < 5 || k > 17)) {
            const xx = k;
            rect(c, xx - 11.5, j - 7.5 - (14 - j) * phase * 1.44, 1.051, 1.09, 0, frogInk[v]);
          } else rect(c, k - 11.5, j - 7.5, 1.04, 1.06, 0, frogInk[v]);
        }
      }
      for (let k of [-1, 1]) group(c, 4 * k, 7 + 0.62 * phase, 1, 0, () => {
        rect(c, -3, 0, 6, 1.95, 0, frogInk[1]);
        rect(c, -2, 0.01, 4, 1, 0, frogInk[2]);
      });
      if (hot) {
        rect(c, -3, 0, 7, 3.1, 0, "#582540");
        rect(c, -2, 2, 5, 1, 0, "#ff7998");
      }
    });
  }
  function token(c, x, y, s, t) {
    group(c, x, y, s * (0.206 + 0.794 * abs(cos(t * 8))), 0, () => {
      c.beginPath();
      const pts = [[-3, -6], [3, -6], [3, -5], [5, -5], [5, -3], [6, -3], [6, 3], [5, 3], [5, 5], [3, 5], [3, 6], [-3, 6], [-3, 5], [-5, 5], [-5, 3], [-6, 3], [-6, -3], [-5, -3], [-5, -5], [-3, -5]];
      c.lineJoin = "miter";
      poly(c, pts, "#ffc409", "#813715", 1.28);
      rect(c, -2, -4, 4, 8, 0, "#d67204");
      rect(c, -1, -4, 2, 7, 0, "#fff370");
      rect(c, -4, -3, 2, 2, 0, white);
    }, s);
  }
  const tileData = [null, [0.38, 0, 408, 0.44], [0.63, -28, 434, 0.427], [1.049, 12, 421, 0.327], [0.74, -7, 348, 0.466], [1.36, -3, 392, 0.346], [0.81, 8, 376, 0.449], [0.614, 0, 457, 0.396], [0.95, 0, 408, 0.269], [1.03, 0, 398, 0.397], [0.829, 32, 365, 0.435]];
  const thumbCache = new Map();
  function cardImage(c, i) {
    if (!thumbCache.has(i)) {
      const [t, x, y, s] = tileData[i], pw = 251, ph = 343;
      const scale = min(3, max(1, DPR * 1.14)), m = surface(pw, ph, scale);
      m.lineJoin = "round";
      m.lineCap = "round";
      m.imageSmoothingQuality = "high";
      const [A, B2] = i === 2 ? ["#2360ab", "#1056ac"] : i === 4 ? ["#292044", "#782c43"] : deck[i];
      rect(m, 0, 0, pw, ph, 0, rad(m, pw * 0.39, ph * 0.26, 314, A, B2));
      m.save();
      m.translate(pw * 0.5, ph / 2 + 2);
      m.scale(s, s);
      m.translate(-x, -y);
      const o = motion(i, t);
      if (i === 1) group(m, 0, y, 1, 0, () => {
        badge(m, 151, 0, 0);
        down(m, 0, 0, 116, white, 17);
      });
      else if (i === 2) {
        tubDuck(m, x, y, 1.07, -0.087, t);
        surf(m, y + 99, 4, 11, vy(m, y + 86, y + 171, "#6fe8ff", "#009afd", "#2475de"), "#ffffff");
      } else if (i === 3) {
        curve(m, 42, y + 93, -84, y - 84, -185, y - 199, -280, y - 117, "#833d29", 9);
        catHead(m, 109, y, 0.96, -0.17, t, 0.85);
        mackerel(m, -173, y + 48, 1.27, 0.31, t);
        stroke(m, -280, y - 117, -269, y + 20, "#ab684a", 5);
      } else if (i === 4) {
        glow(m, -29, y, 355, 335, "#ff902b", 0.81);
        bulb(m, -9, y - 22, 0.95, 1, t);
      } else if (i === 6) {
        cup(m, 2, y + 85, 1.28, 0, 1, t);
        for (let q of [-1, 1]) curve(m, q * 45, y - 136, q * 25, y - 184, q * 67, y - 182, q * 53, y - 200, "#fff7e9", 8);
      } else if (i === 7) {
        craft(m, 0, y - 27, 1.08, -0.34, 0.41, t);
        star(m, -142, y - 56, 27, white);
        star(m, 151, y + 69, 24, "#ffc04b");
      } else if (i === 8) {
        group(m, 0, y + 114, 1, 0, () => arch(m, 290, 1, 28));
        for (let v of [-1, 1]) puff(m, 237 * v, y + 129, 0.947, true, 1);
      } else if (i === 10) {
        stampFrog(m, -33, y, 13.55, t, 0.04, false, true);
        stroke(m, -19, y + 22, 155, y - 73, "#601333", 27);
        stroke(m, -19, y + 22, 155, y - 73, "#ff3265", 16);
        token(m, 160, y - 73, 10, 0);
      } else toys[i](m, o);
      m.restore();
      if (![2, 4, 7, 9].includes(i)) {
        rect(m, 0, 0, 251, 343, 0, vy(m, 0, 343, "#fffdfa8c", "#ffffff00", "#ffffff00", "#ffffff00", "#fffaf3e6"));
      } else rect(m, 0, 0, 251, 343, 0, vy(m, 0, 343, "#0017434d", "#00174300", "#00174300", "#00174300", "#061530c0"));
      thumbCache.set(i, m.canvas);
    }
    c.drawImage(thumbCache.get(i), -125.5, -171.5, 251, 343);
  }
  /*! 一款只管理自己的画布。按片内时刻可重放演示，手动拖动时由位移控制拉力。 */
  const id = spec.id;
  const cues = cfg.action[id - 1];
  const launch = id === 1 ? shotT : release[id];
  const success = cues[id === 1 ? 6 : 2];
  const spanSec = (spec.frames[3] - spec.frames[2]) / 60;
  const safe = (v) => Number.isFinite(v) ? v : 0;
  function mapTime(p) {
    const [first, end, art] = spec.frames;
    let f = first + sat(safe(p)) * (end - first);
    if (abs(round(f) - f) < 1e-7) f = round(f);
    f = f / 60 * 60;
    for (let j = 1; j < spec.anchors.length; j++) {
      const [a, b] = spec.anchors[j - 1], [d, e] = spec.anchors[j];
      if (f <= e + 1e-9) return (a + (f - b) * (d - a) / (e - b)) / 60 - art / 60;
    }
    return spanSec;
  }
  function paintFrame(el, t, interactive, rounds, opt = {}, reset = 0) {
    const c = el.getContext("2d");
    const scale = min(el.width / W, el.height / H);
    if (!scale) return;
    if (abs(scale - DPR) > 1e-5) thumbCache.clear();
    DPR = scale;
    turn = rounds;
    manual = interactive;
    c.save();
    try {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      c.setTransform(DPR, 0, 0, DPR, (el.width - W * DPR) / 2, (el.height - H * DPR) / 2);
      c.lineJoin = "round";
      c.lineCap = "round";
      c.imageSmoothingQuality = "high";
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      if (!opt.transparent) base(c, id, t);
      shots[id](c, t);
      if (opt.labels) label(c, id, t);
      if (reset > 0) {
        turn = rounds + 1;
        op(c, reset, () => {
          if (!opt.transparent) base(c, id, 0);
          shots[id](c, 0);
          if (opt.labels) label(c, id, 0);
        });
      }
    } finally {
      c.restore();
      turn = 0;
      manual = false;
    }
  }
  function mount(el, opt = {}) {
    if (!el || !el.getContext) throw new TypeError("请传入画布");
    const events = new AbortController(), oldTouch = el.style.touchAction;
    const saved = ["tabindex", "role", "aria-label", "aria-busy", "data-mode", "data-status", "data-count", "data-pull"].map((k) => [k, el.getAttribute(k)]);
    let live = false, disposed = false, owner = null, y0 = 0, dist = 0, progress = 0, seconds = 0, clock = 0, frame = 0;
    let phase = "idle", cycle = 0, token2 = 0, request = null, failed = false, waiting = false, lastHint = "", blendIn = 0;
    const listen = (target, k, fn) => target.addEventListener(k, fn, { signal: events.signal });
    el.style.touchAction = "none";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", spec.name + "，向下拖动后松手刷新，也可按空格或回车");
    const threshold = 0.79;
    function getState() {
      const hint = phase === "drag" ? progress >= threshold ? "松手刷新" : "再往下拉" : phase === "busy" ? waiting ? "正在刷新" : "刷新中" : phase === "revert" ? "已取消" : phase === "error" ? "刷新失败 可重试" : phase === "start" ? "下拉中" : cycle ? "再次下拉" : "向下拉动";
      return { active: live, phase, progress, armed: phase === "drag" && progress >= threshold, busy: ["start", "busy", "revert"].includes(phase), count: cycle, value: cycle, hint };
    }
    function emit(name, ...args) {
      if (typeof opt[name] === "function") opt[name](...args);
    }
    function draw() {
      if (disposed || !live) return;
      paintFrame(el, seconds, true, cycle, opt, blendIn);
      const s = getState();
      el.dataset.status = s.phase;
      el.dataset.mode = "live";
      el.dataset.count = String(cycle);
      el.dataset.pull = String(round(progress * 100));
      el.setAttribute("aria-busy", String(s.busy));
      const label2 = s.hint + cycle + el.dataset.pull;
      if (label2 !== lastHint) {
        lastHint = label2;
        emit("onState", s);
      }
    }
    function dropPointer() {
      const p = owner;
      owner = null;
      if (p !== null && el.hasPointerCapture(p)) el.releasePointerCapture(p);
    }
    function stop() {
      token2++;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      clock = 0;
      waiting = false;
      const pending = request;
      request = null;
      pending?.abort();
      dropPointer();
      progress = seconds = blendIn = 0;
      phase = "idle";
      lastHint = "";
      failed = false;
    }
    function activate() {
      if (disposed || live) return;
      live = true;
      stop();
      emit("onActivate");
      draw();
    }
    function deactivate() {
      if (disposed) return;
      live = false;
      stop();
      el.dataset.mode = "demo";
      el.dataset.status = "demo";
      el.dataset.pull = "0";
      el.setAttribute("aria-busy", "false");
    }
    function reset() {
      if (disposed) return;
      stop();
      cycle = 0;
      draw();
    }
    function queue() {
      if (!disposed && live && !frame) frame = requestAnimationFrame(tick);
    }
    function cancel() {
      if (phase !== "drag" || !live) return;
      dropPointer();
      phase = "revert";
      clock = 0;
      emit("onSound", "cancel", 1);
      draw();
      queue();
    }
    function arm(v) {
      const armed = progress >= threshold;
      progress = sat(v);
      seconds = progress * (launch - 0.028);
      if (progress >= threshold && !armed) emit("onSound", "arm", 1);
      draw();
    }
    function pull(fraction) {
      if (disposed) return;
      if (!live) activate();
      if (phase === "idle" || phase === "error") {
        phase = "drag";
        emit("onSound", "press", 1);
      }
      if (phase === "drag") arm(safe(fraction));
    }
    function startRefresh() {
      const key = ++token2;
      phase = "busy";
      progress = 1;
      seconds = launch;
      clock = 0;
      failed = false;
      request = new AbortController();
      emit("onSound", "go", 1);
      let value;
      try {
        value = opt.onRefresh?.({ index: cycle + 1, signal: request.signal, key: spec.key });
      } catch (error) {
        value = Promise.reject(error);
      }
      if (key !== token2) return;
      if (value && typeof value.then === "function") {
        waiting = true;
        Promise.resolve(value).then(() => {
          if (key !== token2) return;
          waiting = false;
          clock = 0;
          queue();
        }, (err) => {
          if (key !== token2) return;
          waiting = false;
          failed = true;
          clock = 0;
          emit("onError", err);
          queue();
        });
      }
      draw();
      queue();
    }
    function releasePull() {
      if (!live || phase !== "drag") return;
      if (progress < threshold) {
        cancel();
        return;
      }
      dropPointer();
      phase = "start";
      clock = 0;
      draw();
      queue();
    }
    function refresh() {
      if (disposed) return false;
      if (!live) activate();
      if (!["idle", "error"].includes(phase)) return false;
      pull(0);
      phase = "start";
      clock = 0;
      queue();
      return true;
    }
    function tick(ms) {
      frame = 0;
      if (!live || disposed) return;
      const dt = clock ? min(0.05, (ms - clock) * 1e-3) : 0;
      clock = ms;
      if (phase === "start") {
        progress = min(1, progress + dt / (id === 1 ? 0.78 : 0.39));
        seconds = progress * (launch - 0.028);
        if (progress >= 1) {
          startRefresh();
          return;
        }
      } else if (phase === "revert") {
        progress = max(0, progress - dt * 4.1);
        seconds = (launch - 0.028) * progress;
        if (progress <= 0) {
          phase = "idle";
          draw();
          return;
        }
      } else if (phase === "busy") {
        if (failed) {
          request = null;
          seconds = progress = 0;
          phase = "error";
          draw();
          return;
        }
        const old = seconds;
        seconds += dt;
        const hold = success - 0.265;
        if (waiting && seconds >= hold) {
          seconds = hold;
          progress = 0;
          draw();
          return;
        }
        progress = sat(1 - (seconds - launch) / 0.32);
        const hit = cues[id === 1 ? 5 : 1];
        if (old < hit && seconds >= hit) emit("onSound", "hit", 2);
        if (old < success && seconds >= success) emit("onSound", "finish", 3);
        blendIn = sm(spanSec - 0.18, spanSec, seconds);
        if (seconds >= spanSec) {
          cycle++;
          progress = seconds = blendIn = 0;
          request = null;
          phase = "idle";
          draw();
          emit("onComplete", cycle);
          return;
        }
      } else return;
      draw();
      queue();
    }
    listen(el, "pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || owner !== null || !["idle", "error"].includes(phase)) return;
      e.preventDefault();
      el.focus({ preventScroll: true });
      pull(0);
      owner = e.pointerId;
      y0 = e.clientY;
      const box = el.getBoundingClientRect();
      dist = max(36, min(158, box.height * 0.245));
      el.setPointerCapture(owner);
    });
    function move(e) {
      if (e.pointerId !== owner || phase !== "drag") return;
      e.preventDefault();
      const u = sat((e.clientY - y0) / dist);
      arm(u * (1.24 - 0.24 * u));
    }
    listen(el, "pointermove", move);
    listen(el, "pointerup", (e) => {
      if (e.pointerId === owner) {
        move(e);
        releasePull();
      }
    });
    for (const ev of ["pointercancel", "lostpointercapture"]) listen(el, ev, (e) => {
      if (e.pointerId === owner) cancel();
    });
    listen(window, "blur", cancel);
    listen(el, "keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["Enter", " ", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) refresh();
      } else if (e.key === "Escape") cancel();
      else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        if (!live) activate();
        reset();
      }
    });
    listen(el, "click", (e) => {
      if (e.detail === 0) refresh();
    });
    if (opt.active !== false) activate();
    return {
      activate,
      deactivate,
      pull,
      release: releasePull,
      cancel,
      refresh,
      reset,
      get value() {
        return cycle;
      },
      get active() {
        return live;
      },
      get state() {
        return getState();
      },
      destroy() {
        if (disposed) return;
        deactivate();
        disposed = true;
        events.abort();
        el.style.touchAction = oldTouch;
        for (const [k, v] of saved) if (v === null) el.removeAttribute(k);
        else el.setAttribute(k, v);
      }
    };
  }
  const registry = window.XiaxiaPull || (window.XiaxiaPull = {});
  registry[spec.key] = Object.freeze({
    name: spec.name,
    mount,
    format: (v) => String(v) + " 次",
    demo: (el, p, opt = {}) => paintFrame(el, mapTime(p), false, 0, opt),
    draw: (el, p, opt = {}) => paintFrame(el, mapTime(p), true, 0, opt)
  });
})();
