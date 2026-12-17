// 辉光管钟 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "4": "辉光管钟" }, "dark": [5], "colors": { "5": ["#67382b", "#160f18"] }, "at": { "5": 18.133333333333333, "6": 22.133333333333333 } };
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
  function drawNixieTube(c, x, y, digit, glowStr) {
    const tw = 56, th = 114;
    c.save();
    c.translate(x, y);
    haze(c, 0, -4, 62, 76, [255, 118, 28], 0.36 * glowStr);
    c.save();
    roundPath(c, -tw / 2, -th / 2, tw, th, tw / 2);
    c.fillStyle = linearGrad(c, -tw / 2, 0, tw / 2, 0, [
      [0, "rgba(255,210,165,0.14)"],
      [0.3, "rgba(22,16,12,0.82)"],
      [0.72, "rgba(18,12,9,0.88)"],
      [1, "rgba(255,190,130,0.16)"]
    ]);
    c.fill();
    c.clip();
    c.strokeStyle = "rgba(255,180,120,0.08)";
    c.lineWidth = 0.8;
    for (let gy = -th / 2 + 12; gy < th / 2 - 12; gy += 8) {
      c.beginPath();
      c.moveTo(-tw / 2, gy);
      c.lineTo(tw / 2, gy);
      c.stroke();
    }
    uiText(c, "8", 0, 2, 58, "rgba(255,175,110,0.08)", 300, "center", FONT_NUM);
    c.shadowColor = `rgba(255,105,15,${0.95 * glowStr})`;
    c.shadowBlur = 20;
    uiText(c, digit, 0, 2, 58, `rgba(255,126,34,${0.95 * glowStr})`, 400, "center", FONT_NUM);
    c.shadowBlur = 8;
    uiText(c, digit, 0, 2, 58, `rgba(255,235,205,${0.92 * glowStr})`, 300, "center", FONT_NUM);
    c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,0.22)";
    roundPath(c, -tw / 2 + 6, -th / 2 + 18, 4.5, th - 40, 2.2);
    c.fill();
    c.fillStyle = "rgba(255,215,175,0.12)";
    roundPath(c, tw / 2 - 9, -th / 2 + 24, 2.6, th - 50, 1.3);
    c.fill();
    c.restore();
    roundPath(c, -tw / 2, -th / 2, tw, th, tw / 2);
    c.strokeStyle = "rgba(255,205,160,0.28)";
    c.lineWidth = 1.4;
    c.stroke();
    roundPath(c, -tw / 2 + 2, th / 2 - 12, tw - 4, 16, 4);
    c.fillStyle = linearGrad(c, -tw / 2, 0, tw / 2, 0, [[0, "#3B281E"], [0.5, "#784E34"], [1, "#2B1D16"]]);
    c.fill();
    c.restore();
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
  const tubeX = [-366, -142, 142, 366];
  const tubeSequence = ["0800", "0820", "0840", "0900"];
  function tubeState(j, p) {
    const v = 4 * p, index = Math.min(3, Math.floor(v + 2e-3));
    const settling = pulse(v, 0.16 + 0.096 * j, 0.201, 0.38);
    const stage = Math.min(3, Math.floor(v + 0.46 - j * 0.024));
    const old = tubeSequence[index][j], after = tubeSequence[stage][j];
    let shown = old, flash = 0.098;
    if (after !== old) {
      const f = S(stage - 0.455 + 0.034 * j, stage - 0.021, v);
      const u = S(stage - 0.414, stage - 0.036, v);
      const mins = 8 * 60 + 20 * (stage - 1) + 10 * Math.round(u * 2);
      shown = (nn(Math.floor(mins / 60)) + nn(mins % 60))[j];
      flash += 0.39 * sin(P * f);
    }
    const fire = Math.min(1, 0.88 + 0.106 * cos(2 * P * (v - 0.03 * j)) + 0.23 * settling + flash);
    return [shown, fire, 1 + 0.026 * settling + 0.046 * pulse(v, 2.98, 0.072, 0.231)];
  }
  function tubesClock(c, p, mini) {
    const t = p * 4;
    if (!mini) {
      haze(c, -347, 38, 215, 243, [255, 123, 50], 0.17);
      haze(c, 340, -28, 238, 301, [255, 103, 5], 0.19);
      haze(c, 0, 201, 665, 260, [251, 127, 23], 0.12);
    }
    for (const d of [-1, 1]) rect(c, d * 369 - 55, 216, 110, 38, 10, grad(c, d * 369 - 56, 224, d * 369 + 55, 224, "#351e14", "#c78b50", "#fff3b5", "#6a3b1e", "#ae7244"));
    ss(c, "#10060688", 36, 24, () => rect(c, -525, 124, 1050, 115, 34, grad(c, 0, 130, 0, 238, "#efaf68", "#8d452c", "#50211a", "#36191a"), "#ca8650", 2.2));
    c.save();
    roundPath(c, -522, 125, 1044, 112, 32);
    c.clip();
    for (let j = 0; j < 35; j++) {
      const y = 174 + j * 2;
      c.beginPath();
      c.moveTo(-520, y);
      for (let k = -520; k < 551; k += 30) c.lineTo(k, y + 4.5 * sin(k * 0.011 + R(j) * 5) + 2.1 * sin(k * 0.027 + R(j + 7) * 3));
      draw(c, null, j % 2 ? "#e8985126" : "#1b0e103b", 0.7 + R(j) * 3);
    }
    c.restore();
    rect(c, -522, 116, 1044, 65, 31, grad(c, 0, 116, 0, 180, "#663016", "#c5814a", "#e4a966", "#633524", "#f0c279"));
    for (const d of [-1, 1]) dot(c, d * 465, 208, 9, ball(c, d * 465, 208, 9, "#fff8ca", "#b78242", "#6f411c"));
    rect(c, -121, 192, 242, 28, 12, "#190f13", "#e6b7788c", 2);
    for (let j = 0; j < 12; j++) dot(c, (j - 5.5) * 18, 206, 4.1, j <= t * 3 ? "#ffa74a" : "#7d4c31");
    for (let j = 0; j < 4; j++) {
      const x = tubeX[j], [dig, fire, z] = tubeState(j, p);
      oval(c, x, 144, 108, 17, "#301414a0");
      place(c, x, -40, 3.44 * z, 0, () => {
        rect(c, -3.6, -61, 7.2, 9, 2.6, "#ffc5805b", "#fff2d98e", 0.58);
        drawNixieTube(c, 0, 0, dig, fire);
        arc(c, 0, -29, 26, -2.77, -1.83, "#fff4d49e", 1.35);
        arc(c, 0, -29, 26, -1.24, -0.283, "#fdc88d77", 0.71);
        for (let k = 0; k < 2; k++) rect(c, -26, 48 + k * 5, 52, 4.8, 1.4, grad(c, -26, 0, 26, 0, "#57311a", "#dd8841", "#ffe6a8", "#944929", "#4c261e", "#dc8844"));
        if (!mini) for (let k = 0; k < 13; k++) {
          const xx = (R(35 * j + k * 3) - 0.5) * 39, yy = 43 - mod(R(77 * k + 3) * 91 + p * 41, 85);
          dot(c, xx, yy, 0.45 + 0.19 * sin(6 * t + k), "#ffb33a60");
        }
      });
    }
    for (const side of [-1, 1]) {
      const y = -34 + side * 55, r = 12 + 5 * pulse(mod(t + 0.2, 1), 0.2, 0.163, 0.39);
      haze(c, 0, y, 68, 76, [255, 126, 24], 0.75);
      dot(c, 0, y, r, "#fff3b2", "#ff9234", 4);
    }
  }
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 5;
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
        tubesClock(c, p);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
