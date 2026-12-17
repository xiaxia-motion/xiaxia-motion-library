// 撞色闹钟 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "9": "撞色闹钟" }, "dark": [], "colors": { "10": ["#fff49f", "#ffbf44"] }, "at": { "10": 38.13333333333333, "11": 42.13333333333333 } };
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
  function alarmClock(c, p, mini = false) {
    const bt = p * 4, beatNo = Math.min(3, Math.floor(bt + 1e-3));
    const t = (bt - beatNo) * BEAT;
    const ringT = bt - 3, ringing = ringT >= -1e-3;
    const jump = pulse(bt, 1.046, 0.191, 0.321) + pulse(bt, 2.03, 0.19, 0.34) + 1.8 * pulse(bt, 3.055, 0.29, 0.325);
    const snap = Ht(t, 36, 11);
    const vibration = ringing ? sin(37 * ringT) * Math.exp(-1.82 * ringT) : 0;
    const data = [["11", "57"], ["11", "58"], ["11", "59"], ["12", "00"]][beatNo];
    const color = [["#fff9e2", "#ff5635"], ["#f86930", "#ffdf55"], ["#a3ebcc", "#fffdf3"], ["#fff5d3", "#ff5137"]][beatNo];
    const black = "#151729";
    if (!mini) oval(c, 0, 272, 396 - 59 * jump, 26 - 5 * jump, "#914d182e");
    c.save();
    c.translate(0, 13 - 41 * jump);
    c.rotate((beatNo % 2 ? -1 : 1) * 0.054 * snap + 0.044 * vibration);
    for (let d of [-1, 1]) {
      c.save();
      c.translate(d * 267, 180);
      c.rotate(-d * 0.41);
      rect(c, -29, -23, 58, 109, 18, black);
      c.restore();
    }
    for (const d of [-1, 1]) {
      place(c, d * 258, -189 - 17 * snap, 1, d * 0.36 + 0.285 * vibration - 0.08 * d * jump, () => {
        rect(c, -11, -28, 22, 107, 8, black);
        dot(c, 0, -86, 22, black);
        c.beginPath();
        c.moveTo(-104, 0);
        c.arc(0, 0, 104, P, TAU);
        c.closePath();
        draw(c, ringing ? "#ff553c" : "#fff5dc", black, 15);
        rect(c, -114, -10, 228, 28, 14, black);
        arc(c, 0, 0, 77, -2.69, -1.83, ringing ? "#ffb196" : "#ffffff", 10);
        if (!mini && ringing) for (let j = -1; j < 2; j++) {
          const a = (j * 0.175 - 0.5) * P;
          line(c, [zpos(0, 0, 139, a), zpos(0, 0, 161 + 9 * cos(ringT * 35 + j), a)], black, 12);
        }
      });
    }
    place(c, 0, -83, 1, vibration * 0.66, () => {
      rect(c, -10, -169, 20, 153, 7, black);
      rect(c, -77, -188, 154, 40, 15, black);
    });
    rect(c, -454, -129, 908, 292, 69, black);
    for (let j = 0; j < 2; j++) {
      const d = j * 2 - 1;
      place(c, d * 225, -1 + 6 * d * snap, 1 - 0.055 * d * snap, 8e-3 * d, () => {
        rect(c, -201, -146, 422, 329, 52, black);
        rect(c, -210, -161, 420, 322, 47, color[j], black, 15);
        txt(c, data[j], 0, 8, 279, color[j] === "#ff5137" || color[j] === "#ff5635" ? "#fffde7" : black, 790, "center", FONT_NUM);
        line(c, [[-156, -133], [-92, -133]], "#ffffffa9", 7);
      }, 1 + 0.089 * d * snap);
    }
    for (const y of [-44, 44]) dot(c, 0, y, 11.6, "#fff0ac");
    c.restore();
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 10;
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
        alarmClock(c, p);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
