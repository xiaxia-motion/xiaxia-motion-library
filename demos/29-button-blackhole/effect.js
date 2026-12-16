// 黑洞吞噬 · 夏夏的AI灵感
// 画布坐标 1440 × 1080。drawButton 接收 0 到 1 的进度和可选的手动输入。
(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  const W = 1440;
  const H = 1080;
  const CX = W / 2;
  const CY = H / 2;
  const DPR = 1600 / W;
  const PW = Math.round(W * DPR);
  const PH = Math.round(H * DPR);
  canvas.width = PW;
  canvas.height = PH;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const BPM = 128;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Helvetica Neue", -apple-system, sans-serif';
  const NUM_FONT = '"SF Pro Display", "Helvetica Neue", -apple-system, sans-serif';
  const TAU = Math.PI * 2;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (x, m) => (x % m + m) % m;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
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
    g.addColorStop(0.26, rgb(col, a * 0.6));
    g.addColorStop(0.62, rgb(col, a * 0.16));
    g.addColorStop(1, rgb(col, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function strokePolyline(c, pts, style, lw = 1.4) {
    c.beginPath();
    pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py));
    c.strokeStyle = style;
    c.lineWidth = lw;
    c.lineCap = "round";
    c.stroke();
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
  const grainCanvas = document.createElement("canvas");
  grainCanvas.width = 160;
  grainCanvas.height = 160;
  (() => {
    const gc = grainCanvas.getContext("2d");
    const img = gc.createImageData(160, 160);
    let seed = 731941;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = seed * 1664525 + 1013904223 >>> 0;
      const v = seed >>> 24 & 255, d = v > 128 ? 255 : 0;
      img.data[i] = d;
      img.data[i + 1] = d;
      img.data[i + 2] = d;
      img.data[i + 3] = Math.round((seed >>> 16 & 15) * 0.55);
    }
    gc.putImageData(img, 0, 0);
  })();
  const grainPattern = ctx.createPattern(grainCanvas, "repeat");
  function mixRGB(a, b, t) {
    return [
      Math.round(lerp(a[0], b[0], t)),
      Math.round(lerp(a[1], b[1], t)),
      Math.round(lerp(a[2], b[2], t))
    ];
  }
  const S = smoothstep;
  const L = lerp;
  const PI = Math.PI;
  const Y = 564;
  const pulse = (x, t, attack, decay) => S(t - attack, t, x) * (1 - S(t, t + decay, x));
  const sn = Math.sin;
  const cs = Math.cos;
  function rect(c, x, y, w, h, r, fill, border, thick = 1) {
    roundPath(c, x, y, w, h, Math.max(0, r));
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = thick;
      c.stroke();
    }
  }
  function circ(c, x, y, r, fill, border, thick = 1) {
    if (r <= 0) return;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = thick;
      c.stroke();
    }
  }
  function grad(c, x0, y0, x1, y1, ...paints) {
    return linearGrad(c, x0, y0, x1, y1, paints.map((s, i) => typeof s === "string" ? [i / (paints.length - 1), s] : s));
  }
  function paint(c, col) {
    c.fillStyle = col;
    c.fillRect(0, 0, W, H);
  }
  function spot(c, a, b, x = CX, y = Y, r = 955) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    paint(c, g);
  }
  function texture(c, strength = 0.35) {
    c.save();
    c.globalAlpha *= strength;
    paint(c, grainPattern);
    c.restore();
  }
  function eyes(c, x, y, col, mood, t, click = 0) {
    c.save();
    c.translate(x, y);
    c.lineCap = "round";
    c.lineJoin = "round";
    const closing = pulse(t, 0.2, 0.045, 0.043);
    for (const d of [-1, 1]) {
      c.save();
      c.translate(d * 6.7, 0);
      if (mood === 3 || click > 0.78) {
        strokePolyline(c, [[d * 3, -5], [-d * 3, 0], [d * 3, 5]], col, 3.2);
      } else {
        const h = (mood == 2 ? 19 : 15.2) * (1 - 0.81 * closing);
        const ex = 1.7 * cs(t * 3.4);
        c.rotate(mood === 1 ? 0.24 * d : 0);
        rect(c, -4, -h / 2, 8, h, 4, col);
        if (h > 8) circ(c, ex, -2, 1.65, col === "#18191C" ? "#fff" : "#121624");
        if (mood === 2) {
          strokePolyline(c, [[-4, -14], [4, -13 - d * 1.5]], col, 2);
        }
      }
      c.restore();
    }
    c.restore();
  }
  const pointer = new Path2D("M-.7 .5 Q-.8 -1.4 .8 -.25 L15.5 13.4 Q16.5 14.7 14.8 14.7 L9 14.8 12.9 22.6 Q13.6 23.9 12.1 24.5 L9.7 25.5 Q8.4 25.9 7.9 24.7 L4.4 17.0 .4 21.2 Q-.8 22.4 -.8 20.3 Z");
  function drawCursor(c, x, y, press = 0, dark = true, alpha = 1, rotation = 0, scale = 1) {
    if (alpha <= 5e-3 || hidePointer) return;
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.globalAlpha *= alpha;
    const k = (1 - 0.17 * press) * scale;
    c.scale(k, k);
    if (press > 0.035) {
      circ(c, 0, 0, 5 + press * 17, null, dark ? "rgba(255,255,255," + 0.38 * (1 - press) + ")" : "rgba(24,25,28," + 0.34 * (1 - press) + ")", 1.25);
    }
    c.save();
    c.shadowColor = "#05051260";
    c.shadowBlur = 7 * DPR;
    c.shadowOffsetY = 3 * DPR;
    c.strokeStyle = "#fff";
    c.lineWidth = 3.1;
    c.lineJoin = "round";
    c.stroke(pointer);
    c.restore();
    c.fillStyle = "#14151A";
    c.fill(pointer);
    c.restore();
  }
  function arrow(c, x, y, r = 0, scale = 2.72, press = 0, alpha = 1, dark = true) {
    drawCursor(c, x, y, press, dark, alpha, r, scale);
  }
  function warpPoint(x, y, k) {
    const u = x - CX, v = y - Y;
    const r = Math.hypot(u, v);
    const local = S(0, 0.54 + 0.42 * clamp(r / 918), k);
    const turn = 2.18 * local * (1 - 0.7 * clamp(r / 1020));
    const dist = 1 - 0.98 * local ** 2;
    return [CX + (u * cs(turn) - v * sn(turn)) * dist, Y + (u * sn(turn) + v * cs(turn)) * dist];
  }
  function wellBackdrop(c, p, mini = false) {
    const k = S(0.224, 0.758, p), night = S(0.28, 0.535, p);
    const az = S(0.274, 0.442, p), mid = S(0.36, 0.54, p);
    const front = mixRGB(mixRGB([255, 254, 249], [103, 123, 170], az), [19, 15, 30], mid);
    const back = mixRGB(mixRGB([229, 229, 233], [35, 44, 84], az), [4, 4, 10], mid);
    spot(c, rgb(front), rgb(back));
    if (!mini && k < 0.999) {
      c.save();
      c.globalAlpha = 1 - S(0.54, 0.9, k);
      for (let i = -10; i <= 10; i++) {
        const color = rgb(mixRGB([39, 43, 60], [188, 197, 247], S(0.29, 0.412, p)), i % 3 === 0 ? 0.215 : 0.113);
        const x = [], y = [];
        for (let j = -34; j <= 34; j++) {
          x.push(warpPoint(CX + j * 32, Y + 106 * i, k));
          y.push(warpPoint(CX + i * 106, Y + j * 32, k));
        }
        strokePolyline(c, x, color, 1.45);
        strokePolyline(c, y, color, 1.45);
      }
      c.restore();
    }
    texture(c, 0.35);
  }
  function orbit(c, x, y, r, p, mini = false) {
    if (r <= 0.01) return;
    c.save();
    c.translate(x, y);
    c.scale(r / 170, r / 170);
    const t = p * 2.813;
    haze(c, 0, 0, 495, 418, [224, 91, 37], 0.34);
    haze(c, -56, 8, 355, 296, [148, 137, 251], 0.34);
    c.save();
    c.rotate(-0.235 + 0.08 * sn(p * 9));
    const bg = c.createRadialGradient(0, 0, 130, 0, 0, 288);
    [[0, "#03030a"], [0.19, "#0c0810"], [0.255, "#3a1b17"], [0.29, "#ffc078"], [0.32, "#fff9da"], [0.342, "#ff9a55"], [0.4, "#ef642067"], [0.73, "#d9511b10"], [1, "#ff731900"]].forEach((a) => bg.addColorStop(...a));
    circ(c, 0, 0, 288, bg);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let j = 0; j < (mini ? 22 : 88); j++) {
      const d = hash1(j * 27.91), a = hash1(j * 9.1 + 2) * TAU + t * (2.3 + 1.8 * d);
      const rad = 172 + d * d * 62;
      c.beginPath();
      c.arc(0, 0, rad, a, a + 0.14 + 0.84 * hash1(j + 16));
      c.lineWidth = 0.78 + 1.82 * hash1(j + 79);
      c.strokeStyle = j % 5 ? "rgba(255,137,68," + 0.24 * (1 - d) + ")" : "rgba(116,157,254,.23)";
      c.stroke();
    }
    c.restore();
    circ(c, 0, 0, 165, "#030208", "#ffbd86", 1.4);
    const n = mini ? 15 : 42;
    for (let j = 0; j < n; j++) {
      const u = j / (n - 1), r1 = 295 + 260 * u;
      const a = hash1(j + 15) * TAU;
      c.beginPath();
      c.moveTo(-r1, -12 + u * 59);
      c.bezierCurveTo(-180, -15 + u * 14, -154, -5 + u * 103, 0, 9 + u * 64);
      c.bezierCurveTo(178, 8 + u * 11, 164, 3 + u * 22, r1, -45 + u * 44);
      const ink = j % 5 ? "255,145,62" : "123,177,255";
      const q = 0.33 + 0.56 * Math.pow(0.5 + 0.5 * cs(a + t * 8), 2);
      c.strokeStyle = grad(c, -r1, 0, r1, 0, [0, "rgba(" + ink + ",0)"], [0.27, "rgba(" + ink + "," + q * 0.64 + ")"], [0.545, "rgba(255,221,169," + q + ")"], [0.715, "rgba(" + ink + "," + q * 0.6 + ")"], [1, "rgba(" + ink + ",0)"]);
      c.lineWidth = j % 7 ? 1.38 : 3.4;
      c.stroke();
    }
    c.globalCompositeOperation = "lighter";
    haze(c, -143, 6, 335, 39, [255, 100, 29], 0.52);
    haze(c, 128, 21, 328, 37, [255, 153, 58], 0.39);
    haze(c, -174, 10, 81, 28, [255, 217, 160], 0.81);
    c.restore();
    c.restore();
  }
  function tenTitle(c, p) {
    const fade = 1 - S(0.31, 0.423, p);
    if (fade > 0) {
      c.save();
      c.globalAlpha = fade * S(0, 0.067, p);
      circ(c, CX, 148, 53, "#f9f9fa", "#acadb5", 2);
      uiText(c, "10", CX, 149, 49, "#22242d", 560, "center", NUM_FONT);
      c.restore();
    }
    if (p < 0.476) return;
    const ch = ["1", "0", "/", "黑", "洞", "吞", "噬"], off = [-148, -122, -84, -34, 20, 74, 128];
    for (let j = 0; j < ch.length; j++) {
      const u = S(0.689 + j * 0.019, 0.849 + j * 0.019, p);
      if (u > 0.994) continue;
      const reveal = S(0.476 + j * 5e-3, 0.53 + j * 5e-3, p);
      const x0 = off[j], y0 = 148 - Y + 22 * (1 - reveal), angle = u * (1.84 + 1.22 * u);
      const d = 1 - u * 0.965;
      c.save();
      c.translate(CX + (cs(angle) * x0 - sn(angle) * y0) * d, Y + (sn(angle) * x0 + cs(angle) * y0) * d);
      c.rotate(angle);
      c.scale(1 - 0.86 * u, 1 - 0.65 * u);
      c.globalAlpha = reveal * (1 - S(0.53, 0.91, u));
      uiText(c, ch[j], 0, 0, j === 2 ? 39 : j < 2 ? 44 : 54, j <= 2 ? "#c1c8df" : "#fff1dd", j === 2 ? 300 : 595, "center", j < 3 ? NUM_FONT : FONT_CN);
      c.restore();
    }
  }
  function well(c, p, mini = false) {
    const press = pulse(p, 0.229, 0.054, 0.092);
    const fall = S(0.238, 0.424, p), radius = 207 * (1 - S(0.728, 0.948, p)) * (S(0.263, 0.514, p) + 0.061 * sn(p * 14));
    const fade = 1 - S(0.82, 0.945, p);
    if (!mini) {
      tenTitle(c, p);
      if (p > 0.31 && p < 0.94) {
        const u = S(0.304, 0.56, p) * (1 - S(0.865, 0.944, p));
        c.save();
        c.translate(CX, Y);
        c.globalAlpha = u;
        for (let j = 0; j < 335; j++) {
          const t = mod(hash1(27 * j + 13) + 0.64 * p + 0.93 * p * p, 1);
          const r = 142 + 855 * (1 - t) ** 1.5;
          const a = TAU * hash1(j * 47.2) + t * t * 2.43;
          const pts = [];
          for (let m = 0; m < 5; m++) {
            const g = m * 18e-4 * (0.08 + t * t * 1.7) * (0.33 + 1.24 * hash1(j + 21));
            pts.push([(r + g * 1284) * cs(a - g * 4), (r + g * 1284) * sn(a - g * 4)]);
          }
          const ink = j % 4 ? [255, 194, 148] : [174, 220, 255];
          strokePolyline(c, pts, rgb(ink, 0.82 * sn(t * PI)), 0.7 + hash1(j + 48) * 2.68);
        }
        c.restore();
      }
    }
    if (fall < 0.999) {
      c.save();
      c.translate(CX, Y);
      c.rotate(fall * 1.86);
      const w = L(662, 113, fall) * (1 - 0.07 * press), h = L(195, 113, fall) * (1 - 0.145 * press);
      c.shadowColor = "#1e192a4c";
      c.shadowBlur = 38 * DPR;
      c.shadowOffsetY = 16 * DPR;
      rect(c, -w / 2, -h / 2, w, h, h / 2, grad(c, 0, -h / 2, 0, h / 2, "#3d3d47", "#121219", "#07070a"), "#09090c", 2);
      c.shadowColor = "transparent";
      rect(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h / 2, null, "#ffffff42", 2);
      c.save();
      c.globalAlpha = 1 - S(0.015, 0.39, fall);
      c.scale(1 - fall, 1 - fall);
      eyes(c, -157, 0, "#fff", p < 0.18 ? 2 : 3, p * 5, press);
      uiText(c, "这次真别点", 46, 0, 51, "#ffffff", 605);
      c.restore();
      c.restore();
    }
    if (!mini && p < 0.643) {
      const hit = S(0.185, 0.236, p);
      const dip = S(0.235, 0.636, p);
      const u = S(0.017, 0.192, p);
      const x = (manual ? touch.x - CX : L(324, 167, u)) + 299 * sn(PI * dip);
      const y = (manual ? touch.y - Y : L(208, 45, u)) + 175 * sn(PI * dip);
      c.save();
      c.translate(CX, Y);
      c.rotate(4.45 * dip);
      arrow(c, x * (1 - dip), y * (1 - dip), -0.17 * (1 - u) + dip, 3.08 * (1 - dip * 0.51), hit * (1 - S(0.235, 0.313, p)), S(0, 0.055, p) * (1 - S(0.64, 0.92, dip)));
      c.restore();
    }
    if (p > 0.263) orbit(c, CX, Y, Math.max(0, radius), p, mini);
    const collapse = S(0.834, 0.958, p);
    if (collapse > 1e-3) {
      const u = S(0.952, 1, p);
      haze(c, CX, Y, 138 + 710 * u, 29 + 150 * u, [255, 168, 94], collapse * 0.68);
      haze(c, CX, Y, 35 + 210 * u, 35 + 210 * u, [255, 211, 167], collapse * 0.8);
      circ(c, CX, Y, 4 + 14 * u, "#fff5dc");
    }
  }
  let hidePointer = false;
  let manual = false;
  let touch = null;
  function render(p, input = null) {
    const c = ctx, mini = false, lt = p * BAR;
    manual = Boolean(input);
    touch = input;
    hidePointer = manual && p < 0.18;
    c.save();
    wellBackdrop(c, p);
    c.save();
    well(c, p);
    c.restore();
    c.restore();
  }
  window.drawButton = render;
})();
