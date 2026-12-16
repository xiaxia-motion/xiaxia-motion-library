// 火箭发射 · 夏夏的AI灵感
// drawLoading(canvas, position, { labels: true, transparent: false })
// position 为动画位置（0 到 1），前三拍依次落在 0.25、0.5、0.75，最后一拍显示完成动作。
(() => {
  const cfg = { "names": { "9": "火箭发射" }, "dark": [10], "colors": { "10": ["#1e254a", "#060921"] } };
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
  function con(c, x, y, a, ...cols) {
    const g = c.createConicGradient(a, x, y);
    cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
    return g;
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
  const chrome = ["#a4adb8", "#fffefa", "#dce0e3", "#686e7d", "#e7e8e6", "#f2f6fc", "#6b7177", "#a4adb8"];
  function jewel(c, x, y, r, h, d, white = "#fffefa") {
    if (r < 0.05) return;
    dot(c, x, y, r, ball(c, x, y, r, white, h, h, d), white + "64", r * 0.025);
    oval(c, x - r * 0.28, y - r * 0.54, r * 0.31, r * 0.123, "#ffffffbb", null, 0, -0.49);
    arc(c, x, y, r * 0.84, 0.64, 1.96, "#ffffff56", r * 0.058);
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
  function rocket(c, s, m) {
    const u = count3(s), end = S(2.995, 3.962, s), v = clamp((s - 3.248) / 0.789);
    const kick = bump(s, 1, 1.06) + bump(s, 2, 1.06) + bump(s, 3, 1.06);
    const y = -41 + 15 * sin(3.5 * s) + 11 * kick - 787 * v * v;
    const col = "#ee5341";
    haze(c, 0, 143, 315, 359, [255, 120, 58], 0.14 + 0.28 * end);
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 157, hot = on(s, j + 1, 0.1);
      rect(c, x - 70, 238, 140, 40, 20, "#101531", "#fff6", 2.4);
      rect(c, x - 65, 243, 130 * hot, 30, 15, ["#ff6d55", "#ffbc5f", "#49f4b6"][j]);
    }
    local(c, (1 + u) * sin(s * 71) * 0.87 + 270 * v * v, y, () => {
      const k = 0.41 + 0.18 * u + end * 1.36 + 0.08 * sin(s * 26);
      local(c, 0, 146, () => {
        const a = 1 + 0.18 * sin(32 * s);
        trace(c, "M-53 0 Q-72 62 0 144 Q73 60 53 0Z", grad(c, 0, 0, 0, 150, "#ffe384", "#ff732c", "#ff303f38"));
        trace(c, "M-30 0 Q-31 51 0 86 Q34 40 30 0Z", "#fffbce");
        if (!m) for (let j = 0; j < 21; j++) {
          const p = mod(s * 2 + R(j), 1);
          dot(c, (R(j * 4) - 0.5) * (76 + 20 * p), 17 + 145 * p, 5 * (1 - p), "#ffbd71bb");
        }
      }, 0, 1, k);
      for (const d of [-1, 1]) local(c, 0, 0, () => {
        trace(c, "M63 0 Q159 50 149 190 L66 120Z", grad(c, 66, 40, 150, 154, "#991e31", "#fb6142", "#f71938"));
        trace(c, "M82 19 Q154 87 145 148 Q127 80 82 19Z", "#ffdfbf6b");
      }, 0, d, 1);
      rect(c, -62, 106, 124, 52, 13, grad(c, -62, 0, 62, 0, "#23283b", "#acb5c7", "#414761", "#212336"));
      const f = grad(c, -100, -25, 103, 24, "#b4c0dc", "#fff", "#fdfdff", "#bec6df", "#5f6b99");
      trace(c, "M-70 120 Q-135 -109 -11 -235 Q0 -245 11 -235 Q135 -109 70 120 Q0 143 -70 120Z", f);
      trace(c, "M-68 -152 Q-47 -201 -11 -235 Q0 -245 11 -235 Q44 -201 68 -152 Q0 -132 -68 -152Z", grad(c, -57, 0, 65, 0, "#be2631", "#ff7762", col, "#ad2339"));
      dot(c, 0, -39, 59, con(c, 0, 0, 0.612, ...chrome), "#65739c", 4);
      jewel(c, 0, -39, 46, "#3cafff", "#09206e");
      for (let j = 0; j < 3; j++) dot(c, (j - 1) * 27, 65, 9, s >= j + 1 ? "#03b185" : "#737d92");
    }, 0.021 * sin(s * 8) + 0.43 * v, 1 + 0.012 * kick);
    if (end > 0) over(c, 1 - S(3.55, 3.955, s), () => {
      for (let j = 0; j < 24; j++) {
        let x = (j % 2 ? -1 : 1) * (43 + R(944 + j) * 387) * end, h = 49 + 62 * R(43 + j), y2 = 243 - 67 * end - 91 * R(54 + j) + 22 * cos(j + 7 * s);
        dot(c, x, y2, h * end, grad(c, 0, y2 - h, 0, y2 + h, "#fff7de", "#ffe1a6", "#f4956459"));
      }
    });
  }
  function hero(c, i, s, m) {
    rocket(c, max(0, s), m);
  }
  function drawLoading(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 10;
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
