// 布谷鸟钟 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "8": "布谷鸟钟" }, "dark": [], "colors": { "9": ["#fff6db", "#f4cc94"] }, "at": { "9": 34.13333333333333, "10": 38.13333333333333 } };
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
  const easeOutBack = (t, s = 1.45) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };
  const hash1 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
  const mixRGB = (a, b, t) => [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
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
    let seed = 314159;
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
  const Y = 500;
  const P = Math.PI;
  const S = smoothstep;
  const B = easeOutBack;
  const R = hash1;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
  const mix = (a, b, k) => rgb(mixRGB(a, b, clamp(k)));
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
  function arc(c, x, y, r, a, b, col, l = 3, cap2 = "round") {
    if (r <= 0 || b <= a || l <= 1e-3) return;
    c.save();
    c.lineCap = cap2;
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
  function poly(c, pts, f, s, l = 1) {
    path(c, pts, true);
    draw(c, f, s, l);
  }
  function line(c, pts, col, l = 3, cap2 = "round") {
    if (l < 1e-3) return;
    c.save();
    c.lineCap = cap2;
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
  function glow(c, color, blur = 24, dy = 0, dx = 0) {
    c.shadowColor = color;
    c.shadowOffsetY = dy * DPR;
    c.shadowOffsetX = dx * DPR;
    c.shadowBlur = blur * DPR;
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
  function bg(c, i, p) {
    const arr = cfg.colors[i];
    spot(c, arr[0], arr[1]);
    backdrop(c, i, p);
    grain(c, 0.37);
  }
  function sparks(c, b, col, count = 78) {
    for (let j = 0; j < count; j++) {
      const x = mod(R(j + 21) * W + 12 * b, H + 360), y = mod(R(j * 73) * H - 6 * b, H);
      over(c, 0.35 + 0.25 * cos(j + 3 * b), () => dot(c, x, y, 0.95 + R(j * 1.41) * 2.28, col));
    }
  }
  const isDark = (i) => cfg.dark.includes(i);
  function minutesAt(i, p) {
    if (i === 8) return 630 + 27 * (0.23 * p + 0.77 * S(0.04, 0.9, p));
    if (i === 9) return 657 + S(0.03, 0.251, p) + S(0.326, 0.476, p) + S(0.49, 0.609, p);
    return 0;
  }
  function backdrop(c, i, p) {
    if (i === 4 || i === 8) {
      sparks(c, p, i === 4 ? "#ebedff" : "#e6b77382", i === 4 ? 126 : 19);
      if (i === 4) for (let j = 0; j < 3; j++) {
        const r = 453 + j * 108, a = 1.1 * p + 1.8 * j;
        arc(c, X, Y, r, a, a + 4.8, "#afd7ff15", 1.4);
        dot(c, ...zpos(X, Y, r, a), 3 + j * 2, "#c5ccff67");
      }
    } else if (i === 3) {
      const k = S(0.104, 0.813, p);
      spot(c, mix([206, 165, 193], [255, 231, 189], k), mix([101, 100, 159], [247, 179, 116], k), X + 302 * k - 98, 381, 908);
    } else if (i === 5) {
      haze(c, 742, 658, 782, 423, [255, 117, 38], 0.17);
    } else if (i === 7) {
      haze(c, 606, 233, 768, 681, [112, 221, 220], 0.106);
    } else {
      const k = (i === 1 ? 0.5 : 1) * p;
      haze(c, X + 494 - 138 * k, 128, 691, 786, [255, 255, 253], 0.23);
      if (i !== 10) for (let j = 0; j < 3; j++) {
        const x = 148 + j * 309 - 55 * k;
        poly(c, [[x - 42, 0], [x + 135, 0], [x - 464, 1080], [x - 739, 1080]], "#fffef61b");
      }
    }
  }
  function cap(c, i, p, alpha = 1) {
    const fg = isDark(i) ? "#fffdf8" : "#161c28";
    over(c, alpha, () => {
      const w = 78 * names[i - 1].length + 169;
      const x = X - w / 2, y = 951 + 13 * (1 - alpha);
      txt(c, nn(i), x + 48, y + 2, 78, fg, 706, "center", FONT_NUM);
      rect(c, x + 133, y - 32, 4.1, 64, 2, isDark(i) ? "#ffffff61" : "#151e335e");
      txt(c, names[i - 1], x + 171, y, 78, fg, 650, "left");
    });
  }
  function transformOf(i, p) {
    let z = 1 + 0.034 * S(0.03, 0.855, p), y = 0, x = 0;
    if (i === 1) {
      z = 0.982 + 0.058 * S(0.069, 0.82, p);
    }
    if (i === 3) {
      z *= 0.993;
    }
    if (i === 7) {
      const h = pulse(p, 0.54, 0.182, 0.179);
      z *= 2.61 * (1 - 0.124 * h);
      y = 31 * h - 6;
    }
    if (i === 8) {
      const a = 1 - S(0.027, 0.391, p);
      z = 2.74 + 0.986 * a;
      x = 21 * z * a;
      y = -8 - 42 * z * a;
    }
    if (i === 9) z = 0.974 + 0.042 * S(0.1, 0.75, p);
    if (i === 10) y = 34;
    return [X + x, Y + y, z];
  }
  const secondMarks = cfg.tick;
  const ss = (c, col, blur, dy, fn, dx = 0) => {
    c.save();
    glow(c, col, blur, dy, dx);
    fn();
    c.restore();
  };
  function hand(c, ang, len, width, tail, fill, edge = "#111831") {
    place(c, 0, 0, 1, ang, () => {
      const r = width * 0.5;
      rect(c, -r, -len, width, len + tail, r, edge);
      rect(c, -r + 0.45, -len + 0.5, width - 0.9, len + tail - 1, r - 0.5, fill);
      line(c, [[-r + 0.8, -len + r], [-r + 0.8, tail - r]], "#ffffff30", 1);
    });
  }
  const pendulum = (p) => 0.327 * cos(4 * P * p);
  const cuckooBeat = (p) => pulse(p, 0.535, 0.048, 0.081) + pulse(p, 0.735, 0.045, 0.087);
  function golden(c, x, y, r) {
    return ball(c, x - r * 0.03, y - r * 0.05, 1.06 * r, "#fff9dd", "#ffdf7d", "#ea9124", "#af5215");
  }
  function littleBird(c, p, mini) {
    const open = B((p - 0.39) / 0.135, 0.94) * (1 - S(0.821, 0.916, p));
    const chirp = cuckooBeat(p);
    const hole = grad(c, 0, -240, 0, -112, "#1f1011", "#54271b", "#81472c");
    ss(c, "#6f2b1652", 5, 6, () => dot(c, 0, -176, 66, grad(c, -48, -247, 45, -110, "#ffce75", "#e89641", "#a65427")));
    dot(c, 0, -176, 55, hole, "#6a351e", 3);
    for (let k of [-1, 1]) {
      c.save();
      c.translate(k * 55, -176);
      c.scale(k * (1 - 1.86 * open), 1);
      c.beginPath();
      c.moveTo(0, -54);
      c.quadraticCurveTo(-28, -51, -54, -1);
      c.lineTo(-54, 2);
      c.quadraticCurveTo(-43, 44, 0, 54);
      c.closePath();
      if (open < 0.55) {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(-55, 0, 54, -P / 2, P / 2);
        c.closePath();
      }
      draw(c, grad(c, -55, -36, -16, 50, "#8bd6c5", "#3a9781", "#287660"), "#285745", 3.5);
      for (let q = 0; q < 4; q++) line(c, [[-45, -25 + 14 * q], [-16, -25 + 14 * q]], "#154b4270", 4);
      dot(c, -44, 2, 4.4, "#ffce6c");
      c.restore();
    }
    rect(c, -79, -127, 158, 16, 8, grad(c, 0, -128, 0, -113, "#ffe7a8", "#df8e38", "#974319"));
    const appear = B((p - 0.425) / 0.085, 0.97) * (1 - S(0.811, 0.899, p));
    if (appear <= 0) return;
    place(c, 0, -193 + (1 - appear) * 50 - 19 * chirp, appear * (mini ? 1.37 : 1.314), 0.068 * sin(4 * P * p), () => {
      for (const k of [-1, 1]) place(c, k * 44, 14, 1, k * (0.42 + 1.13 * chirp), () => {
        oval(c, 0, 8, 17, 32, grad(c, -11, -29, 22, 31, "#ffe156", "#ffab22", "#c65718"), "#c27318", 1.4);
      });
      ss(c, "#61321456", 9, 7, () => oval(c, 0, 1, 50, 53, ball(c, 1, 1, 55, "#fff7a4", "#ffda33", "#f39818")));
      oval(c, 0, 31, 28, 20, "#fffacb");
      for (const k of [-1, 1]) {
        dot(c, k * 22, -5, 6.4, "#37251f");
        dot(c, k * 22 - 1.5, -7, 2, "#fff");
        oval(c, k * 34, 6, 7, 4.2, "#ff924c");
        oval(c, k * 15, 54, 10, 6, "#ef8923");
      }
      oval(c, 0, 6, 13, 6 + 11 * chirp, "#782b12");
      oval(c, 0, 9 + 9 * chirp, 11, 5.8, "#df4b10");
      oval(c, 0, 3 - 3 * chirp, 14, 7, grad(c, 0, -5, 0, 9, "#ffd552", "#e84c13"));
      if (!mini) for (let d of [-1, 1]) for (let j = -1; j <= 1; j++) {
        const a = j * 0.46 - 0.08;
        line(c, [[d * 86 * cos(a), 86 * sin(a)], [d * (92 + 28 * chirp) * cos(a), (92 + 28 * chirp) * sin(a)]], "#fff7cc", 8 * chirp);
      }
    });
  }
  function cuckooClock(c, p, mini = false) {
    const a = pendulum(p), hit = cuckooBeat(p);
    const sway = 7e-3 * sin(4 * P * p);
    c.save();
    c.rotate(sway);
    place(c, 0, 105, 1, a, () => {
      rect(c, -11, 0, 22, 218, 10, grad(c, -11, 0, 11, 0, "#af681f", "#ffe189", "#a85a17"));
      dot(c, 0, 152, 16, "#c98828", "#f6b83a", 2);
      ss(c, "#65370f43", 10, 9, () => dot(c, 0, 225, 50, golden(c, 0, 225, 50), "#ab571c", 2.5));
      dot(c, 0, 225, 41, null, "#fff4a8", 2.1);
      arc(c, 0, 225, 37, -2.35 - 1.2 * a, -1.01 - 1.2 * a, "#fffddfcc", 6);
    });
    ss(c, "#5426134f", 35, 22, () => {
      poly(c, [[-209, 209], [-209, -166], [0, -319], [209, -166], [209, 209]], "#9e471c");
    });
    c.save();
    poly(c, [[-209, 204], [-209, -174], [0, -324], [209, -174], [209, 204]], grad(c, -180, -158, 201, 203, "#ffc368", "#db7c37", "#b85c26"), "#914720", 5);
    c.clip();
    for (let j = 0; j < 11; j++) {
      const x = (j - 5) * 40;
      rect(c, x - 19, -327, 38, 554, 3, grad(c, x - 18, 0, x + 20, 0, "#ffe49424", "#ce762400", "#61220920"));
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x - 12 + k * 13, -320);
        for (let i = -300; i <= 210; i += 12) c.lineTo(x - 12 + k * 13 + 2.5 * sin(i * 0.032 + j + k * 2) + 1.9 * sin(i * 0.052 - j * 0.89), i);
        draw(c, null, "#702f161a", 0.9 + R(89 * j + k) * 1.2);
      }
    }
    c.restore();
    rect(c, -224, 187, 448, 43, 18, grad(c, 0, 190, 0, 224, "#bd6032", "#782d19", "#672516"));
    rect(c, -237, 180, 474, 28, 14, grad(c, 0, 180, 0, 210, "#ffb468", "#da612a", "#8e341e"));
    for (let d of [-1, 1]) {
      const xx = 171 * d;
      for (let k = 0; k < 3; k++) dot(c, xx, 96 + 30 * k, 8, k % 2 ? "#ffcf74" : "#9c4926", "#9c4926", 1);
      rect(c, d * 183 - 9, -125, 18, 199, 7, "#9b462654");
    }
    const roof = [[-261, -134], [0, -337], [261, -134]];
    ss(c, "#67201472", 16, 17, () => line(c, roof, "#77201e", 71));
    line(c, roof, grad(c, 0, -371, 0, -103, "#f36d3d", "#e53a20", "#b8261e"), 65);
    line(c, roof.map(([x, y]) => [x, y - 13]), "#ff9e6e", 8);
    line(c, roof.map(([x, y]) => [x, y - 21]), "#ffc79a", 3);
    const total = minutesAt(9, p);
    place(c, 0, 30, 1 + 0.014 * hit, 0, () => {
      ss(c, "#66301784", 14, 7, () => dot(c, 0, 0, 147, "#713117"));
      dot(c, 0, 0, 145, con(c, 0, 0, 1, "#ce863d", "#fff2c7", "#974f1e", "#ffe398", "#b36932", "#ce863d"));
      dot(c, 0, 0, 132, ball(c, 0, 0, 134, "#ffffff", "#fff9e7", "#e3ca99"), "#a96737", 2.5);
      for (let j = 0; j < 12; j++) {
        const a2 = (j / 12 - 0.25) * TAU;
        if (j % 3) dot(c, ...zpos(0, 0, 105, a2), 5.8, "#683e20");
        else txt(c, "" + (j || 12), ...zpos(0, 2, 100, a2), 40, "#432a20", 685, "center", FONT_NUM);
      }
      ss(c, "#78381a55", 4, 4, () => {
        hand(c, total * TAU / 720, 64, 16, 17, "#522c1c", "#4b2c20");
        hand(c, total * TAU / 60, 89, 10, 17, "#57261a", "#46251c");
      });
      dot(c, 0, 0, 13, "#ec3f1d", "#ac2d12", 2);
      dot(c, -2, -3, 4, "#ffbb69");
    });
    littleBird(c, p, mini);
    c.restore();
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 9;
    const u = clamp(Number.isFinite(position) ? position : 0);
    const p = u;
    DPR = Math.min(canvas.width / W, canvas.height / H);
    if (DPR <= 0) return;
    c.save();
    try {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(DPR, 0, 0, DPR, (canvas.width - W * DPR) / 2, (canvas.height - H * DPR) / 2);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      if (!options.transparent) bg(c, i, p);
      const [x, y, zoom] = transformOf(i, p);
      place(c, x, y, zoom, 0, () => {
        cuckooClock(c, p);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
