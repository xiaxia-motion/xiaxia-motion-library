// 机械翻页 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "1": "机械翻页" }, "dark": [], "colors": { "2": ["#ffcf75", "#ef8a47"] }, "at": { "2": 6.133333333333334, "3": 10.133333333333333 } };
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
  const Ht = springHit;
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
  function grad(c, x1, y1, x2, y2, ...cols) {
    return linearGrad(c, x1, y1, x2, y2, cols.map((a, i) => typeof a === "string" ? [i / (cols.length - 1), a] : a));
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
  function hinge(c, x, y, gold = true) {
    const plate = gold ? ["#5b371b", "#e3b064", "#fff2bf", "#bd7930", "#775132"] : ["#151922", "#a7b0c0", "#fff", "#647388", "#212731"];
    rect(c, x - 8.5, y - 24, 17, 48, 6, "#0c0d11", "#ffffff2b", 1.2);
    rect(c, x - 6.6, y - 21, 13.2, 42, 4, grad(c, x, y - 22, x, y + 22, ...plate));
    rect(c, x - 7, y - 2, 14, 4, 1, "#2e251e");
  }
  function flapPanel(c, x, from, to, t) {
    const w = 404, h = 432, m = w * 0.5, n = h * 0.5;
    const k = S(-0.286, 0, t), co = cos(P * k);
    const back = grad(c, 0, -n, 0, n, [0, "#494d5b"], [0.48, "#252937"], [0.5, "#232533"], [0.51, "#161925"], [0.89, "#242733"], [1, "#303340"]);
    const half = (d, up, pers = 1, front = false) => {
      c.save();
      c.beginPath();
      c.rect(-m - 14, up ? -n - 1 : 0, w + 28, n + 1);
      c.clip();
      if (front) c.scale(1 + 0.033 * sin(P * k), pers);
      rect(c, -m, -n, w, h, 27, back, "#070910", 3);
      rect(c, -m + 2, -n + 2, w - 4, h - 4, 25, null, "#ffffff2b", 2.4);
      txt(c, d, 0, 9, 296, up ? "#fffcf2" : "#eee9dd", 680, "center", FONT_NUM);
      if (front) rect(c, -m, -n, w, h, 28, up ? "rgba(9,12,23," + (1 - pers) * 0.63 + ")" : "rgba(255,253,246," + (1 - pers) * 0.31 + ")");
      c.restore();
    };
    c.save();
    c.translate(x, 0);
    rect(c, -m - 10, -n - 12, w + 20, h + 28, 37, "#080a10", "#626370", 2);
    half(to, true);
    half(from, false);
    if (k > 0 && k < 1) {
      const h0 = 48 + 166 * Math.abs(co);
      rect(c, -m, co > 0 ? -h0 : 0, w, h0, 10, grad(c, 0, 0, 0, co > 0 ? -h0 : h0, "#000000c4", "#00000005"));
    }
    if (Math.abs(co) > 5e-4) half(co > 0 ? from : to, co > 0, Math.abs(co), true);
    rect(c, -m, 0, w, 6, 0, "#ffffff1c");
    rect(c, -m, -5.3, w, 10.6, 1, "#070810");
    for (const side of [-1, 1]) hinge(c, side * (m - 19), 0);
    c.restore();
  }
  function flipClock(c, p, mini) {
    const beat = p * 4, phase = Math.min(2, Math.floor(beat));
    const t = (beat - phase - 1) * BEAT;
    const dt = (beat - Math.round(beat)) * BEAT;
    const bounce = beat < 0.51 ? 0 : Ht(dt, 47, 15), strike = beat < 0.51 ? 0 : pulse(dt, 0, 0.075, 0.16);
    const times = ["57", "58", "59", "00"];
    place(c, 0, 7 * bounce, 1 + 7e-3 * bounce, 0, () => {
      if (!mini) ss(c, "#65300957", 45, 38, () => rect(c, -478, -243, 956, 518, 63, "#52321f"));
      rect(c, -487, -261, 974, 535, 66, grad(c, 0, -263, 0, 269, "#64616d", "#312d36", "#0c0c0e", "#19191b"), "#332619", 2.4);
      rect(c, -484, -265, 968, 526, 64, grad(c, -478, -248, 482, 215, "#4d4b50", "#282931", "#17181e", "#434652"), "#8b8180", 3);
      rect(c, -474, -255, 948, 505, 54, "#101015", "#17161a", 2.8);
      rect(c, -463, -244, 926, 488, 43, null, "#5b5856", 1);
      flapPanel(c, -226, "04", phase === 2 ? "05" : "04", phase === 2 ? t + 0.029 : -10);
      flapPanel(c, 226, times[phase], times[phase + 1], t);
      for (const side of [-1, 1]) {
        const y = side * 48;
        dot(c, 0, y, 12, "#0e121d", "#ffffff39", 2);
        ss(c, "#f18d48", 12, 0, () => dot(c, 0, y, 7.4 + 2 * strike, "#ffe2a0"));
      }
      for (let j = 0; j < 3; j++) rect(c, j * 26 - 34, 243, 16, 6, 3, j === phase ? "#ffae54" : "#dbd7c13b");
    });
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 2;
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
        flipClock(c, p);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
