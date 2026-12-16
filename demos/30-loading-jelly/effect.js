// 果冻吞球 · 夏夏的AI灵感
// drawLoading(canvas, position, { labels: true, transparent: false })
// position 为动画位置（0 到 1），前三拍依次落在 0.25、0.5、0.75，最后一拍显示完成动作。
(() => {
  const cfg = { "names": { "2": "果冻吞球" }, "dark": [], "colors": { "3": ["#fff9e3", "#f8dcaa"] } };
  let DPR = 1;
  const W = 1440;
  const H = 1080;
  const CX = W / 2;
  const CY = H / 2;
  const BPM = 128;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const TAU = Math.PI * 2;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const FONT_NUM = '"SF Pro Display", "Helvetica Neue", -apple-system, sans-serif';
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, m) => (a % m + m) % m;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
  const hash1 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;
  function roundPath(c, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.roundRect(x, y, w, h, rr);
  }
  function linearGrad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }
  function haze(c, x, y, rx, ry, col, a) {
    if (a <= 2e-3 || rx <= 0 || ry <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgb(col, a));
    g.addColorStop(0.28, rgb(col, a * 0.56));
    g.addColorStop(0.64, rgb(col, a * 0.16));
    g.addColorStop(1, rgb(col, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function uiText(c, str, x, y, size, color, weight = 500, align = "center", fam = FONT_CN) {
    c.save();
    c.font = `${weight} ${size}px ${fam}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(str, x, y);
    c.restore();
  }
  const grainPattern = (() => {
    const g = document.createElement("canvas");
    g.width = 160;
    g.height = 160;
    const gc = g.getContext("2d");
    const img = gc.createImageData(160, 160);
    let seed = 812419;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = seed * 1664525 + 1013904223 >>> 0;
      const bv = seed >>> 24 & 255, d = bv > 128 ? 255 : 0;
      img.data[i] = d;
      img.data[i + 1] = d;
      img.data[i + 2] = d;
      img.data[i + 3] = Math.round((seed >>> 16 & 15) * 0.52);
    }
    gc.putImageData(img, 0, 0);
    return gc.createPattern(g, "repeat");
  })();
  const X = CX;
  const Y = 516;
  const P = Math.PI;
  const S = smoothstep;
  const L = lerp;
  const Ht = springHit;
  const R = hash1;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
  const txt = uiText;
  const nn = (v) => String(v).padStart(2, "0");
  const pulse = (t, x, up = 0.1, down = 0.19) => S(x - up, x, t) * (1 - S(x, x + down, t));
  function rect(c, x, y, w, h, r, f, s, l = 1) {
    if (w <= 5e-3 || h <= 5e-3) return;
    roundPath(c, x, y, w, h, Math.max(0, r));
    draw(c, f, s, l);
  }
  function dot(c, x, y, r, f, s, l = 1) {
    if (r <= 5e-3) return;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    draw(c, f, s, l);
  }
  function oval(c, x, y, w, h, f, s, l = 1, a = 0) {
    if (w <= 5e-3 || h <= 5e-3) return;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, TAU);
    draw(c, f, s, l);
  }
  function draw(c, f, s, l = 1) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s && l > 0) {
      c.strokeStyle = s;
      c.lineWidth = l;
      c.stroke();
    }
  }
  function arc(c, x, y, r, a, b, col, l = 3, cap = "round") {
    if (r <= 0 || b <= a || l <= 1e-3) return;
    c.save();
    c.lineCap = cap;
    c.beginPath();
    c.arc(x, y, r, a, b);
    draw(c, null, col, l);
    c.restore();
  }
  function path(c, pts, closed = false) {
    c.beginPath();
    pts.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p));
    if (closed) c.closePath();
  }
  function line(c, pts, col, l = 3, cap = "round") {
    if (l < 1e-3) return;
    c.save();
    c.lineCap = cap;
    c.lineJoin = "round";
    path(c, pts);
    draw(c, null, col, l);
    c.restore();
  }
  function grad(c, x1, y1, x2, y2, ...cols) {
    return linearGrad(c, x1, y1, x2, y2, cols.map((a, i) => typeof a === "string" ? [i / (cols.length - 1), a] : a));
  }
  function ball(c, x, y, r, ...cols) {
    const g = c.createRadialGradient(x - r * 0.29, y - r * 0.48, 0.05, x, y, r);
    cols.forEach((v, j) => g.addColorStop(j / (cols.length - 1), v));
    return g;
  }
  function paint(c, f) {
    c.fillStyle = f;
    c.fillRect(0, 0, W, H);
  }
  function spot(c, a, b, x = X, y = Y, r = 1030) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    paint(c, g);
  }
  function grain(c, f = 0.33) {
    c.save();
    c.globalAlpha *= f;
    paint(c, grainPattern);
    c.restore();
  }
  function glow(c, color, blur = 24, dy = 0, dx = 0) {
    const m = Math.min(DPR, Math.hypot(c.getTransform().a, c.getTransform().b));
    c.shadowColor = color;
    c.shadowOffsetY = dy * m;
    c.shadowOffsetX = dx * m;
    c.shadowBlur = blur * m;
  }
  function over(c, a, fn) {
    if (a < 1e-3) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }
  function place(c, x, y, k, a, fn, sy = k) {
    if (Math.abs(k) < 1e-4 || Math.abs(sy) < 1e-4) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, sy);
    fn();
    c.restore();
  }
  function star(c, x, y, r, f, a = 0) {
    if (r <= 0.05) return;
    place(c, x, y, r, a, () => {
      c.beginPath();
      c.moveTo(-1, 0);
      c.bezierCurveTo(-0.22, -0.1, -0.14, -0.17, 0, -1);
      c.bezierCurveTo(0.14, -0.17, 0.22, -0.1, 1, 0);
      c.bezierCurveTo(0.22, 0.1, 0.14, 0.17, 0, 1);
      c.bezierCurveTo(-0.14, 0.17, -0.22, 0.1, -1, 0);
      draw(c, f);
    });
  }
  const { sqrt, abs, pow, exp, floor, round, min, max, atan2 } = Math;
  const half = P / 2;
  function local(c, x, y, fn, a = 0, s = 1, sy = s) {
    place(c, x, y, s, a, fn, sy);
  }
  function shade(c, color, blur, dy, fn, dx = 0) {
    c.save();
    glow(c, color, blur, dy, dx);
    fn();
    c.restore();
  }
  function soft(c, x, y, w, h, depth = 0.24, col = [12, 15, 34]) {
    haze(c, x, y, w, h, col, depth);
  }
  function trace(c, svg, fill, stroke, width = 1) {
    const d = new Path2D(svg);
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (fill) {
      c.fillStyle = fill;
      c.fill(d);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(d);
    }
    c.restore();
  }
  const num = (c, s, x, y, r, col, w = 620, align = "center") => txt(c, String(s), x, y, r, col, w, align, FONT_NUM);
  const bump = (s, t, d = 0.64) => Ht(s - t, 17 / d, 5.2 / d);
  const on = (s, t, r = 0.25) => S(t - r, t, s);
  const count3 = (s) => on(s, 1, 0.56) + on(s, 2, 0.56) + on(s, 3, 0.56);
  function checkMark(c, x, y, w, col, u = 1, d = 0.14) {
    if (u <= 0) return;
    u = clamp(u);
    place(c, x, y, w, 0, () => {
      let a = [-0.48, 6e-3], b = [-0.143, 0.33], e = [0.49, -0.34], v = min(1, u / 0.343), z = S(0.343, 1, u);
      const pts = [a, [L(a[0], b[0], v), L(a[1], b[1], v)]];
      if (u > 0.343) pts.push([L(b[0], e[0], z), L(b[1], e[1], z)]);
      line(c, pts, col, d);
    });
  }
  function jewel(c, x, y, r, h, d, white = "#fffefa") {
    if (r < 0.05) return;
    dot(c, x, y, r, ball(c, x, y, r, white, h, h, d), white + "64", r * 0.025);
    oval(c, x - r * 0.28, y - r * 0.54, r * 0.31, r * 0.123, "#ffffffbb", null, 0, -0.49);
    arc(c, x, y, r * 0.84, 0.64, 1.96, "#ffffff56", r * 0.058);
  }
  function polarSag(c, x, y, rx, ry, col, k = 1) {
    for (let j = 0; j < 9; j++) {
      let a = j * 2.38, tx = x + rx * (0.48 + 0.52 * R(j + 929)) * cos(a), ty = y + ry * (0.48 + 0.52 * R(j + 492)) * sin(a);
      star(c, tx, ty, k * (4 + 16 * R(j + 123)), col, 0.08 + sin(j) * 0.25);
    }
  }
  function field(c, i, s, mini = false) {
    const [a, b] = cfg.colors[i];
    spot(c, a, b, X + 160 * sin(s * 0.643 + i), Y - 115 + 74 * cos(s * 0.7 + i * 0.522), 1040);
    if (!mini) {
      environment(c, i, s);
      grain(c, 0.165);
    }
  }
  function title(c, i, s, a = 1, dx = 0) {
    if (a < 1e-3 || i < 1 || i > 10) return;
    const dark = cfg.dark.includes(i), col = dark ? "#fafafc" : "#161a22";
    over(c, a, () => {
      const name = names[i - 1], width = name.length * 58 + 135;
      const x = X - width * 0.5 + dx, y = 945 + 12 * (1 - a);
      num(c, nn(i), x + 36, y + 2, 61, col, 680);
      rect(c, x + 101, y - 23, 3, 46, 2, dark ? "#ffffff55" : "#161a224d");
      txt(c, name, x + 135, y, 58, col, 625, "left");
      if (typeof indicator === "function") indicator(c, i, s, dark, col);
      else positions(c, i, s, col);
    });
  }
  function positions(c, i, s, col) {
    let x = X - 143;
    for (let j = 1; j <= 10; j++) {
      const w = j === i ? 50 : 12;
      rect(c, x, 90, w, 12, 6, j === i ? col : col + (j < i ? "66" : "29"));
      x += w + 14;
    }
  }
  function drawArt(c, i, s, mini = false) {
    c.save();
    c.translate(X, Y);
    hero(c, i, s, mini);
    c.restore();
  }
  function indicator(c, i, s, dark, col) {
    const intro = S(-0.173, 0.254, s);
    if (i === 1 && intro < 1e-3) return;
    if (i === 1) c.globalAlpha *= intro;
    const done = S(3, 3.113, s), leave = S(2.86, 3, s), y = 120;
    over(c, 1 - leave, () => {
      txt(c, "加载中", X - 44, y - 21 * leave, 51, col, 560);
      for (let j = 0; j < 3; j++) {
        let h = on(s, j + 1, 0.45), u = pulse(s, j + 0.88, 0.407, 0.27);
        dot(c, X + 58 + j * 29, y + 7 - 14 * u - 21 * leave, 8 + 1.8 * u, col + (h > 0.52 ? "ff" : "45"));
      }
    });
    over(c, done * (i === 10 ? 1 - S(3.27, 3.49, s) : 1), () => {
      const k = 1 + 0.097 * bump(s, 3.03);
      place(c, X, y + 24 * (1 - done), k, 0, () => {
        dot(c, -86, 0, 23, dark ? "#66f6b2" : "#12815e");
        checkMark(c, -86, 0, 22, dark ? "#0f2230" : "#fff");
        txt(c, "已完成", 34, 0, 51, col, 620);
      });
    });
  }
  function environment(c, i, s) {
    if (i === 1) {
      haze(c, 720, 677, 700, 250, [127, 163, 232], 0.16);
    }
    if (i === 2 || i === 6 || i === 10) {
      const t = i === 10 ? S(2.79, 3.74, s) : 0;
      for (let j = 0; j < 74; j++) {
        const x = R(j * 17.672 + 41) * W, y = mod(R(j * 18.167 + 476) * H + 6 * s + 254 * t, H);
        const r = R(j * 31.33 + 1) * 2.43 + 0.67, a = 0.59 + 0.32 * cos(2.6 * s + 13 * j);
        if (i === 10 && j % 6 === 1) star(c, x, y, r * 3 * a, "#e6f7ffb9", 0.59 * s + j);
        else oval(c, x, y, r * 0.62, r * (0.45 + 2.86 * t), i === 2 ? "#d9be9838" : "#97beff75");
      }
      if (i === 6) haze(c, 750, 577, 668, 668, [29, 109, 255], 0.25);
      if (i === 10) haze(c, 732, 860, 642, 554, [103, 91, 244], 0.28);
    }
    if (i === 3) haze(c, X, 651, 727, 224, [255, 190, 117], 0.28);
    if (i === 4) {
      haze(c, 532, 318, 750, 737, [255, 176, 103], 0.125);
    }
    if (i === 5) {
      for (let j = -9; j < 17; j++) line(c, [[j * 138 + s * 9, 0], [j * 138 - 530 + s * 9, H]], "#ffefc422", 2.3);
    }
    if (i === 7) for (let y = 0; y < 23; y++) for (let x = 0; x < 30; x++) dot(c, x * 51 + mod(y, 2) * 23 + s * 3, y * 51, 3.45, "#b583202e");
    if (i === 8) {
      for (let j = 0; j < 29; j++) {
        line(c, [[j * 56, 0], [j * 56, H]], "#90ecce0c", 1.2);
        line(c, [[0, j * 56], [W, j * 56]], "#90ecce0c", 1.2);
      }
    }
    if (i === 9) {
      haze(c, 1040, 293, 656, 581, [255, 246, 193], 0.61);
      haze(c, 281, 812, 680, 617, [188, 189, 246], 0.39);
      for (let j = 0; j < 16; j++) star(c, W * R(270 + j), H * R(j * 32 + 1) + s * 11, 8 + sin(j + 2 * s) * 6, "#fffdfcc6", j * 0.9 + 0.3 * s);
    }
  }
  function jelly(c, s, m) {
    const u = count3(s), end = S(3, 3.23, s), j = floor(clamp(s, 0, 2.999));
    const bump3 = bump(s, 1, 1.2) + bump(s, 2, 1.2) + bump(s, 3, 1.4);
    const sx = 1 + 0.167 * bump3, sy = 1 - 0.213 * bump3;
    const r = 154 + 22 * u, h = r * 0.94 * sy, w = r * sx * 1.07, x = 28 * sin(s * P) * (1 - end);
    const y = 202 - h;
    soft(c, x, 206, 316, 55, 0.28, [139, 55, 28]);
    const falling = [];
    for (let k = 0; k < 3; k++) {
      let d = s - k - 1;
      if (d > 0.06 || d < -1.08 || k === 0 && s < 0.36) continue;
      const u2 = S(-1, -0.28, d), vx = (k - 1) * 196;
      const ax = x + vx * (1 - u2), ay = L(-264, y + 32, clamp((d + 0.803) / 0.803) ** 2);
      let a = S(-1.143, -0.826, d) * (1 - S(-0.053, 0.065, d));
      falling.push(() => place(c, ax, ay, a, 0, () => jewel(c, 0, 0, 40, ["#f978ad", "#49d2e1", "#a18bff"][k], ["#c1395e", "#188cb1", "#6948dd"][k])));
    }
    local(c, x, y, () => {
      c.save();
      c.scale(w / 200, h / 200);
      const f = grad(c, -123, -200, 118, 204, "#ffbb93", "#ff8a79", "#fa5d50", "#e6493a", "#ffb95e");
      const shape = "M-208 98 C-209 13 -185 -197 0 -197 C185 -197 209 13 208 98 C208 177 145 201 0 201 C-145 201 -208 177 -208 98Z";
      shade(c, "#f04c322e", 21, 12, () => trace(c, shape, f, "#dd563a", 3));
      trace(c, "M-177 -9 C-143 -184 30 -214 116 -131 C19 -187 -97 -123 -128 -46 Q-142 -8 -177 -9Z", "#ffffff57");
      oval(c, -107, -115, 44, 17, "#fffbeaaf", null, 0, -0.76);
      oval(c, -147, -62, 12, 8, "#fff9", null, 0, -0.93);
      for (let j2 = 0; j2 < 11; j2++) {
        const x1 = -158 + 317 * R(j2 + 11), y1 = 102 + R(j2 * 6) * 54;
        dot(c, x1, y1 - 6 * sin(s * 5 + j2), 3 + 5 * R(j2 + 74), null, "#fff6bd80", 2);
      }
      for (const side of [-1, 1]) {
        const dx = side * 78;
        if (end > 0.57) arc(c, dx, 15, 22, P, TAU, "#612132", 12);
        else {
          const o = 1 - 0.76 * pulse(s, j + 0.976, 0.092, 0.119);
          oval(c, dx, -6, 17, 30 * o, "#4d192e");
          dot(c, dx + (j - 1) * 6, -15, 6 * o, "#fffcf6");
        }
        oval(c, side * 122, 34, 24, 11, "#d93a5491");
      }
      const gape = max(...[1, 2, 3].map((h2) => pulse(s, h2 - 0.038, 0.246, 0.151))) * (1 - end);
      if (gape > 0.075) oval(c, 0, 33, 27 + 19 * gape, 8 + 36 * gape, "#591f33");
      else arc(c, 0, 15, 32, 0.57, P - 0.57, "#591f33", 10);
      c.restore();
    });
    for (const drawDrop of falling) drawDrop();
    if (end > 0) {
      polarSag(c, 0, 9, 395, 328, "#ff8f36", end);
      checkMark(c, 0, y + h * 0.59, 58, "#fff", end, 0.204);
    }
  }
  function hero(c, i, s, m) {
    jelly(c, max(0, s), m);
  }
  function drawLoading(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 3;
    const s = 4 * clamp(Number.isFinite(position) ? position : 0);
    DPR = Math.min(canvas.width / W, canvas.height / H);
    if (DPR <= 0) return;
    c.save();
    try {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(DPR, 0, 0, DPR, (canvas.width - W * DPR) / 2, (canvas.height - H * DPR) / 2);
      if (!options.transparent) field(c, i, s);
      drawArt(c, i, s);
      if (options.labels !== false) title(c, i, s);
    } finally {
      c.restore();
    }
  }
  window.drawLoading = drawLoading;
})();
