// 雷达扫描 · 夏夏的AI灵感
// drawLoading(canvas, position, { labels: true, transparent: false })
// position 为动画位置（0 到 1），前三拍依次落在 0.25、0.5、0.75，最后一拍显示完成动作。
(() => {
  const cfg = { "names": { "7": "雷达扫描" }, "dark": [8], "colors": { "8": ["#0d3834", "#011517"] } };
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
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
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
  const E = easeOutCubic;
  const L = lerp;
  const Ht = springHit;
  const R = hash1;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
  const txt = uiText;
  const nn = (v) => String(v).padStart(2, "0");
  const pulse = (t, x, up = 0.1, down = 0.19) => S(x - up, x, t) * (1 - S(x, x + down, t));
  const zpos = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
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
  function con(c, x, y, a, ...cols) {
    const g = c.createConicGradient(a, x, y);
    cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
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
  function ticks(c, x, y, r, n, t, a, b, d = 13, l = 3, o = 0) {
    for (let j = 0; j < n; j++) {
      let ang = TAU * j / n + t, s = j % 5 === 0;
      line(c, [zpos(x, y, r, ang), zpos(x, y, r - d * (s ? 1.6 : 1), ang)], s ? a : b, l * (s ? 1.35 : 1));
    }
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
  function ring(c, x, y, r, u, f = "#ffffff", width = 6) {
    if (u <= 0 || u >= 1) return;
    over(c, (1 - u) ** 1.6, () => dot(c, x, y, r * E(u), null, f, width * (1 - 0.73 * u)));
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
  function inside(c, x, y, r, fn) {
    if (r <= 0.01) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    fn();
    c.restore();
  }
  const num = (c, s, x, y, r, col, w = 620, align = "center") => txt(c, String(s), x, y, r, col, w, align, FONT_NUM);
  function lin(t, ...pts) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let j = 1; j < pts.length; j++) if (t <= pts[j][0]) {
      const [t0, a] = pts[j - 1], [t1, b] = pts[j];
      return L(a, b, S(t0, t1, t));
    }
    return pts[pts.length - 1][1];
  }
  const bump = (s, t, d = 0.64) => Ht(s - t, 17 / d, 5.2 / d);
  const on = (s, t, r = 0.25) => S(t - r, t, s);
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
  function signal(c, s, m) {
    const end = S(3, 3.41, s);
    const a = -P * 0.989 + TAU * min(1, s / 3), r = 276;
    const dots = [[-119, 21], [-37, 101], [128, -92]];
    const angles = dots.map(([x, y]) => atan2(y, x));
    const angle = lin(s, [0, angles[0] + 2.9], [1, angles[0]], [2, angles[1]], [3, angles[2]], [4, angles[2] - 0.77]);
    dot(c, 0, 0, r + 6, "#052824", "#518d77", 2.6);
    dot(c, 0, 0, r - 4, "#021e1a", "#63ffb5", 2);
    inside(c, 0, 0, r - 4, () => {
      for (let j = 1; j < 5; j++) dot(c, 0, 0, j * r / 5, null, "#2e6c585d", 2);
      for (let j = 0; j < 8; j++) line(c, [[0, 0], zpos(0, 0, r, j * P / 4)], "#60e3ab35", 2);
      const v = con(c, 0, 0, angle, "#53ffaecc", "#37f89934", "#51eba100", "#53e59000", "#53e59000", "#53e59000", "#53e59000");
      over(c, 1 - end, () => {
        dot(c, 0, 0, r - 5, v);
        shade(c, "#10ffaa", 14, 0, () => line(c, [[0, 0], zpos(0, 0, r - 4, angle)], "#acffe0", 4.4));
      });
      for (let j = 0; j < 3; j++) {
        const d = s - j - 1, [x, y] = dots[j];
        dot(c, x, y, 6, "#44a37f");
        if (d >= 0) {
          const n = 1 + 0.47 * bump(s, j + 1);
          haze(c, x, y, 57, 57, [10, 255, 175], 0.59);
          dot(c, x, y, 14 * n, "#b9ffb8");
          ring(c, x, y, 91, d / 0.76, "#8bffe1", 7);
        }
      }
      if (end > 0) over(c, end, () => {
        haze(c, 0, 0, 270, 270, [20, 225, 154], 0.29);
        line(c, dots, "#a2ffb8", 26);
      });
    });
    ticks(c, 0, 0, 309, 90, 0.06 * s, "#64ffc2", "#285648", 10, 2.8);
    if (!m) for (let j = 0; j < 3; j++) {
      local(c, 0, 0, () => {
        rect(c, -42, -312, 84, 7, 3, "#7fdabc");
      }, TAU * j / 3 - 0.14 * s);
    }
  }
  function hero(c, i, s, m) {
    signal(c, max(0, s), m);
  }
  function drawLoading(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 8;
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
