// 日出时钟 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "2": "日出时钟" }, "dark": [], "colors": { "3": ["#ffe7bf", "#e7b2be"] }, "at": { "3": 10.133333333333333, "4": 14.133333333333333 } };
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
  const L = lerp;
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
  function bg(c, i, p) {
    const arr = cfg.colors[i];
    spot(c, arr[0], arr[1]);
    backdrop(c, i, p);
    grain(c, 0.37);
  }
  function clipRound(c, x, y, r, fn) {
    if (r <= 0) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    fn();
    c.restore();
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
  const fmt = (n) => nn(Math.floor(n / 60) % 24) + ":" + nn(n % 60);
  function dawnAt(p) {
    const v = 0.18 * p + 0.82 * S(0.04, 0.88, p);
    return { v, x: L(-133, 111, v), y: L(31, -159, v) - 47 * sin(P * v), hour: Math.round(300 + 120 * v) };
  }
  function dawnClock(c, p, mini, source = true) {
    const { v, x, y, hour } = dawnAt(p);
    if (!mini) ss(c, "#52304d4c", 48, 29, () => dot(c, 0, 4, 337, "#c89a8a"));
    dot(c, 0, 5, 341, grad(c, 0, -326, 0, 350, "#fff7da", "#ffdb93", "#d49765", "#915440"));
    dot(c, 0, 0, 340, con(c, 0, 0, -1.5, "#fff9ea", "#edb391", "#fff4cf", "#c57956", "#ffe4b6", "#fff7e6", "#fff9ea"), "#fff7d967", 1.4);
    dot(c, 0, 0, 325, grad(c, 0, -322, 0, 323, "#894f59", "#d7ae97", "#fff5d7"));
    clipRound(c, 0, 0, 319, () => {
      const bright = S(0.015, 0.914, v);
      rect(c, -330, -336, 660, 680, 0, grad(
        c,
        0,
        -317,
        0,
        131,
        [0, mix([25, 33, 88], [79, 167, 233], bright)],
        [0.38, mix([102, 83, 149], [126, 204, 251], bright)],
        [0.66, mix([252, 133, 125], [255, 234, 164], bright)],
        [0.91, "#ffb060"],
        [1, "#ee825c"]
      ));
      over(c, 1 - S(0.17, 0.63, v), () => {
        for (let j = 0; j < 48; j++) {
          const sx = 620 * R(3 * j + 17) - 310, sy = 291 * R(29 * j + 4) - 317;
          if (j % 6 === 1) star(c, sx, sy, 3.9 + 1.63 * sin(j + 21 * p), "#fff7c5");
          else dot(c, sx, sy, 1.1 + 1.45 * R(j), "#fffaffbd");
        }
      });
      if (source) {
        for (let j = 0; j < 3; j++) dot(c, x, y, 160 - 26 * j + 8 * cos(j + 7 * p), "#fff8b52b");
        haze(c, x, y, 181, 200, [255, 233, 140], 0.81);
        ss(c, "#ffd64a94", 20, 0, () => dot(c, x, y, 76, grad(c, x, y - 72, x, y + 72, "#fffef2", "#fff8bc", "#ffd147", "#ff8a28"), "#ffefba", 1.45));
      }
      for (let j = 0; j < 5; j++) {
        const a = [-259, 171, -81, 266, -318][j] + p * (41 + j * 14);
        const b = [-131, -223, -65, -127, -93][j];
        const w = 80 + j * 15;
        over(c, 0.39 + 0.11 * sin(p * 4 + j), () => {
          rect(c, a - w * 0.5, b, w, 9 + j, 6, "#fff5dc");
          rect(c, a - w * 0.5 - 19, b + 14, w * 0.69, 4 + j * 0.55, 4, "#fff0ca");
        });
      }
      for (let j = 0; j < 3; j++) {
        const x0 = 15 + j * 32 + 254 * p, y0 = -161 + 28 * sin(2 * p + 2) - 17 * (j % 2);
        const dy = -6 - 5 * sin(5 * j + 27 * p);
        c.beginPath();
        c.moveTo(x0 - 13, y0 + dy);
        c.quadraticCurveTo(x0 - 5, y0 + dy, x0, y0 + 1);
        c.quadraticCurveTo(x0 + 6, y0 + dy, x0 + 14, y0 + dy);
        draw(c, null, "#312445b8", 3);
      }
      const ridge = (j, base, high, col) => {
        const off = j * 1.64 - p * 0.19 * (j + 1);
        c.beginPath();
        c.moveTo(-325, 338);
        for (let xx = -325; xx <= 326; xx += 3) {
          const yy = base + high * (sin(0.013 * xx + off) * 0.48 + sin(0.027 * xx + off * 2.16) * 0.185 + sin(0.058 * xx + 3 * off) * 0.095) - Math.abs(xx) * 0.13;
          c.lineTo(xx, yy);
        }
        c.lineTo(330, 338);
        c.closePath();
        draw(c, col);
      };
      ridge(0, 38, 67, mix([191, 104, 134], [175, 172, 176], v));
      ridge(1, 72, 64, mix([124, 86, 141], [93, 139, 171], v));
      rect(c, -328, 75, 656, 150, 0, grad(c, 0, 73, 0, 172, "#ffc28b", "#ed9f81", "#785581"));
      for (let j = 0; j < 35; j++) {
        const f = R(j + 1);
        let a = x * 0.81 + (R(j * 3 + 7) - 0.5) * 230 * (f + 0.4);
        rect(c, a - 21 + 12 * sin(0.36 * j + 11 * p), 74 + f * 65, 14 + R(j + 4) * 48, 1.9 + R(j + 13) * 1.63, 3, "#fff8d78c");
      }
      ridge(2, 106, 80, mix([72, 54, 99], [52, 80, 124], v));
      ridge(3, 137, 49, grad(c, 0, 97, 0, 321, "#302e5a", "#1d213d", "#18192b"));
      if (source) txt(c, fmt(hour), 0, 202, 95, "#fff9e9", 660, "center", FONT_NUM);
    });
    dot(c, 0, 0, 319, null, "#fff4d590", 2.4);
    arc(c, 0, 0, 333, -2.57 + 0.16 * p, -1.3 + 0.16 * p, "#ffffffa0", 3.2);
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 3;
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
        dawnClock(c, p);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
