// 弹跳秒针 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "0": "弹跳秒针" }, "dark": [], "colors": { "1": ["#f9fdff", "#bbd6f1"] }, "at": { "1": 3.1333333333333333, "2": 6.133333333333334 }, "tick": [0.11, 0.57, 1.04, 1.46875, 1.703125, 1.9375, 2.40625] };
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
  const leftTime = (i) => at[i] * BEAT;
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
  const sixtieth = [38, 45, 50, 55, 60, 75, 90, 105];
  const ss = (c, col, blur, dy, fn, dx = 0) => {
    c.save();
    glow(c, col, blur, dy, dx);
    fn();
    c.restore();
  };
  function secState(t) {
    let value = 38, kick = 0, b = 1e-3;
    for (let j = 0; j < 7; j++) {
      const s = t - secondMarks[j], amt = sixtieth[j + 1] - sixtieth[j];
      value += amt * (S(j < 4 ? -0.098 : j < 6 ? -0.159 : -0.201, 0, s) + 0.163 * Ht(s, 39, 15));
      kick += pulse(s, 0.012, 0.056, 0.15);
      b += Ht(s, 34, 13);
    }
    return [value, kick, b];
  }
  function hand(c, ang, len, width, tail, fill, edge = "#111831") {
    place(c, 0, 0, 1, ang, () => {
      const r = width * 0.5;
      rect(c, -r, -len, width, len + tail, r, edge);
      rect(c, -r + 0.45, -len + 0.5, width - 0.9, len + tail - 1, r - 0.5, fill);
      line(c, [[-r + 0.8, -len + r], [-r + 0.8, tail - r]], "#ffffff30", 1);
    });
  }
  function enamel(c, t, small = false) {
    const [sec, kick, spring] = secState(t), mainTime = 4 * 60 + 56 + sec / 60;
    const rim = con(c, 0, 0, -2.55, "#f9feff", "#d7e8fe", "#abc0df", "#758cad", "#b3c7e6", "#eef7ff", "#ffffff", "#f9feff");
    c.save();
    c.scale(1 + 0.012 * spring, 1 - 9e-3 * spring);
    if (!small) ss(c, "#274a875e", 42, 31, () => dot(c, 0, 1, 319, "#96aece"));
    dot(c, 0, 7, 321, grad(c, 0, -287, 0, 323, "#effbff", "#d9edff", "#829cbd", "#6983a7"));
    dot(c, 0, -1, 322, rim, "#668cbb9e", 1.7);
    dot(c, 0, -2, 320, grad(c, -61, -324, 142, 309, "#ffffff", "#f4fbff", "#cfdfed", "#dce7f5"), "#ffffffa1", 2);
    arc(c, 0, -1, 317, -3.28, -0.73, "#ffffff", 4);
    dot(c, 0, 0, 298, con(c, 0, 0, -1.63, "#8c9bad", "#afc2d9", "#fcffff", "#f4fbff", "#abbdcc", "#8c9bad"));
    dot(c, 0, 0.3, 290, grad(c, 0, -290, 0, 290, "#a8b6c5", "#cfdce8", "#f1f5f9", "#ffffff"));
    dot(c, 0, 1, 286, ball(c, 27, 32, 335, "#ffffff", "#fdfefc", "#f5f8fb", "#d1deeb"));
    const inset = c.createRadialGradient(1, 10, 213, 1, 10, 300);
    inset.addColorStop(0, "#8190a100");
    inset.addColorStop(0.68, "#8195ad06");
    inset.addColorStop(1, "#70839b66");
    dot(c, 0, 0, 286, inset);
    for (let j = 0; j < 60; j++) {
      const a2 = (j / 60 - 0.25) * TAU, big = j % 5 === 0, quarter = j % 15 === 0;
      let h = 0;
      for (let k = 0; k < 7; k++) if (sixtieth[k + 1] % 60 === j) h += pulse(t, secondMarks[k] + 0.03, 0.075, 0.219);
      const col = mix([30, 43, 63], [251, 66, 54], h);
      line(c, [zpos(0, 0, 264 + 4 * h, a2), zpos(0, 0, 264 - (quarter ? 27 : big ? 19 : 9) - 8 * h, a2)], big ? col : "#85909e", quarter ? 10 : big ? 7.6 : 3.1);
      if (!big) continue;
      let n = j === 0 ? 12 : j / 5;
      const xy = zpos(0, 0, 208 - 7 * h, a2);
      place(c, xy[0], xy[1] + 2, 1 + 0.152 * h, 0, () => txt(c, "" + n, 0, 0, quarter ? 63 : 51, col, quarter ? 725 : 595, "center", FONT_NUM));
    }
    ss(c, "#18294542", 8, 6, () => {
      hand(c, TAU * mainTime / 720, 140, 30, 25, grad(c, 0, -112, 0, 65, "#172638", "#2c4058"));
      hand(c, TAU * mainTime / 60, 174, 18, 30, grad(c, 0, -180, 0, 18, "#1c2e44", "#354a61"));
    }, 2);
    const a = TAU * (sec / 60 - 0.25);
    const rt = 249 - 6 * spring;
    const red = grad(c, 0, -109, 0, 154, "#ff3423", "#f04333", "#c82015");
    if (!small) over(c, 0.73 * kick, () => {
      const rr = sec > 61 ? 1.19 : 0.44;
      for (let j = 0; j < 16; j++) arc(c, 0, 0, rt, a - rr + j / 16 * rr, a - rr + (j + 1.01) / 16 * rr, "rgba(251,76,37," + j / 16 * 0.51 + ")", 1 + 15 * j / 16);
    });
    ss(c, "#80241244", 5, 5, () => {
      line(c, [zpos(0, 0, -57, a), zpos(0, 0, rt, a)], red, 7.2);
      dot(c, ...zpos(0, 0, -52, a), 12, red);
      const pos = zpos(0, 0, rt, a);
      dot(c, ...pos, 13 + 5 * kick, "#ff4934", "#c43026", 1.3);
    }, 1);
    dot(c, 0, 0, 22, "#ff4632", "#bd2e1d", 1.5);
    dot(c, 0, -1, 18.6, ball(c, 0, -1, 19, "#ff9b76", "#ff4937", "#d92216"));
    dot(c, 0, 0, 7, con(c, 0, 0, 0, "#76331d", "#f5d0a8", "#fff4ce", "#c27142", "#76331d"));
    clipRound(c, 0, 0, 281, () => {
      const k = 100 * sin(0.716 * t);
      poly(c, [[-375 + k, -322], [-105 + k, -322], [-511 + k, 311], [-835 + k, 311]], "#ffffff28");
    });
    c.restore();
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 1;
    const u = clamp(Number.isFinite(position) ? position : 0);
    const p = (u * leftTime(2) - leftTime(1)) / (leftTime(2) - leftTime(1));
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
        enamel(c, leftTime(1) + p * (leftTime(2) - leftTime(1)));
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
