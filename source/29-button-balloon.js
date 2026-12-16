// 气球连击 · 夏夏的AI灵感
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
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutBack = (t, s = 1.45) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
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
    g.addColorStop(0.26, rgb(col, a * 0.6));
    g.addColorStop(0.62, rgb(col, a * 0.16));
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
  function drawGlyph(c, name, x, y, size, color = "#F1F2F6", lw = 1.7, prog = 1) {
    c.save();
    c.translate(x, y);
    c.scale(size / 24, size / 24);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = lw;
    const sp = (d) => c.stroke(new Path2D(d));
    switch (name) {
      case "plane":
        sp("M-8.5 1.5 L9 -8 L2.5 8.5 L-1 2.2 Z M-1 2.2 L9 -8");
        break;
      case "check": {
        const p1 = clamp(prog / 0.45), p2 = clamp((prog - 0.42) / 0.58);
        c.beginPath();
        c.moveTo(-7.5, 0.5);
        c.lineTo(lerp(-7.5, -2, p1), lerp(0.5, 5.8, p1));
        if (p2 > 0) c.lineTo(lerp(-2, 8.2, p2), lerp(5.8, -5.8, p2));
        c.stroke();
        break;
      }
      case "spark":
        c.fill(new Path2D("M0 -9.5 C1.5 -2.2 2.2 -1.5 9.5 0 C2.2 1.5 1.5 2.2 0 9.5 C-1.5 2.2 -2.2 1.5 -9.5 0 C-2.2 -1.5 -1.5 -2.2 0 -9.5Z"));
        break;
      case "trash":
        sp("M-7.5 -5.5 H7.5 M-3 -5.5 V-8 H3 V-5.5 M-5.5 -5.5 L-4.8 7 A1.5 1.5 0 0 0 -3.3 8.5 H3.3 A1.5 1.5 0 0 0 4.8 7 L5.5 -5.5 M-2 -1.5 V4.5 M2 -1.5 V4.5");
        break;
      case "share":
        sp("M-6 0 A2.2 2.2 0 1 0 -6 0.01 M6 -6 A2.2 2.2 0 1 0 6 -5.99 M6 6 A2.2 2.2 0 1 0 6 6.01 M-4 -1 L4 -5 M-4 1 L4 5");
        break;
      case "copy":
        sp("M-3.5 -3.5 H6.5 A1.5 1.5 0 0 1 8 -2 V7.5 A1.5 1.5 0 0 1 6.5 9 H-3.5 A1.5 1.5 0 0 1 -5 7.5 V-2 A1.5 1.5 0 0 1 -3.5 -3.5 Z M-8 3.5 V-6.5 A1.5 1.5 0 0 1 -6.5 -8 H3.5");
        break;
      case "link":
        sp("M-2 2 L2 -2 M-5 -1 L-7 1 A4.2 4.2 0 0 0 -1 7 L1 5 M5 1 L7 -1 A4.2 4.2 0 0 0 1 -7 L-1 -5");
        break;
      case "heart":
        sp("M0 8 C-12 -1 -8 -10 -2 -6 L0 -4 L2 -6 C8 -10 12 -1 0 8Z");
        break;
      case "heartFill":
        c.fill(new Path2D("M0 8 C-12 -1 -8 -10 -2 -6 L0 -4 L2 -6 C8 -10 12 -1 0 8Z"));
        break;
      case "gift":
        sp("M-8 -2 H8 V8 H-8 Z M-9 -5 H9 V-2 H-9 Z M0 -5 V8 M0 -5 C-2 -9 -6 -9 -5 -6 C-4.5 -4.5 -2 -5 0 -5 C2 -5 4.5 -4.5 5 -6 C6 -9 2 -9 0 -5");
        break;
      case "confetti":
        sp("M-7 8 L-2 -8 L7 3 Z M4 -6 L8 -8 M8 -1 L11 0 M1 -9 L2 -12");
        break;
      case "bolt":
        c.fill(new Path2D("M1 -10 L-8 1 H-1 L-2 10 L8 -1 H1 Z"));
        break;
      case "moon":
        c.fill(new Path2D("M5.5 3.5 A7 7 0 0 1 -3.5 -5.5 A7.5 7.5 0 1 0 5.5 3.5 Z"));
        break;
      case "sun": {
        c.beginPath();
        c.arc(0, 0, 4.4, 0, TAU);
        c.fill();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU;
          c.beginPath();
          c.moveTo(Math.cos(a) * 6.8, Math.sin(a) * 6.8);
          c.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5);
          c.stroke();
        }
        break;
      }
      case "arrow":
        sp("M-7.5 0 H7.5 M2 -5.5 L7.5 0 L2 5.5");
        break;
    }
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
  const S = smoothstep;
  const E = easeOutCubic;
  const B = easeOutBack;
  const L = lerp;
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
  function poly(c, pts, fill, stroke = null, lw = 1) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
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
  const nms = { 5: "气球连击" };
  const nums = { 5: "06" };
  function title(c, i, alpha = 1, light = true, dy = 0) {
    if (alpha <= 1e-3) return;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(CX, 148 + dy);
    const ink = light ? "#F7F9FF" : "#16171B";
    const w = 54 * nms[i].length + 103;
    uiText(c, nums[i], -w / 2 + 26, 2, 44, light ? "#c1c8df" : "#565961", 550, "center", NUM_FONT);
    c.save();
    c.translate(-w / 2 + 75, 0);
    c.rotate(0.24);
    rect(c, -1, -21, 2, 42, 1, light ? "#8992a4" : "#858691");
    c.restore();
    uiText(c, nms[i], -w / 2 + 103, 0, 54, ink, 600, "left");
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
  function echo(c, x, y, u, col, r = 448) {
    if (u <= 0 || u >= 1) return;
    c.save();
    c.globalAlpha *= 1 - S(0.05, 1, u);
    circ(c, x, y, 5 + r * E(u), null, col, 1 + 4 * (1 - u));
    c.restore();
  }
  function bubble(c, x, y, w, h, theta, z, lit = 1) {
    c.save();
    c.translate(x, y);
    c.rotate(theta);
    const rx = w / 2, ry = h / 2;
    const r = Math.min(rx, ry);
    c.save();
    c.shadowColor = "#c8214840";
    c.shadowOffsetY = 20 * DPR;
    c.shadowBlur = 42 * DPR;
    rect(c, -rx, -ry, w, h, r, "#f8345a");
    c.restore();
    c.save();
    roundPath(c, -rx, -ry, w, h, r);
    c.clip();
    const g = grad(c, 0, -ry, 0, ry, "#ff97a0", "#ff556f", "#fa2b52", "#e91041", "#ff7188");
    c.fillStyle = g;
    c.fillRect(-rx, -ry, w, h);
    haze(c, -rx * 0.65, -ry * 0.5, rx * 0.87, ry * 1.35, [255, 162, 113], 0.82);
    haze(c, rx * 0.7, ry * 0.19, rx * 0.67, ry * 1.04, [255, 0, 110], 0.58);
    haze(c, rx * 0.12, ry * 0.08, rx * 0.86, ry, [174, 0, 41], 0.33);
    for (const d of [-1, 1]) {
      c.beginPath();
      c.ellipse(d * (rx - ry * 0.34), -ry * 0.26, ry * 0.119, ry * 0.367, d * 0.36, 0, TAU);
      c.fillStyle = d < 0 ? "#fff7ed9d" : "#fff9ed40";
      c.fill();
    }
    c.save();
    c.translate(-rx * 0.22, -ry * 0.72);
    c.rotate(-0.019 - z * 0.04);
    c.beginPath();
    c.ellipse(0, 0, rx * 0.46, ry * 0.107, 0, 0, TAU);
    c.fillStyle = grad(c, -rx * 0.42, 0, rx * 0.49, 0, "#fff4", "#fffa", "#fff0");
    c.fill();
    c.restore();
    c.restore();
    rect(c, -rx + 3, -ry + 3, w - 6, h - 6, r - 3, null, grad(c, 0, -ry, 0, ry, "#ffded7", "#ff6377", "#ee1b52", "#ffb6c2"), 3);
    c.restore();
  }
  function party(c, p, mini = false) {
    const first = S(0.132, 0.25, p), second = S(0.326, 0.45, p), third = S(0.523, 0.632, p);
    const z = first * 0.32 + second * 0.34 + third * 0.34;
    const taps = [0.145, 0.342, 0.54], pop = 0.682;
    let force = 0, press = 0;
    for (const x2 of taps) {
      force += springHit((p - x2) * 2.344, 22, 7.8);
      press += pulse(p, x2, 0.028, 0.054);
    }
    const burst = p >= pop, u = clamp((p - pop) / 0.318);
    const w = 610 + 206 * z + 37 * force - 21 * press;
    const h = 188 + 305 * z + 32 * force - 33 * press;
    const turn = 0.019 * sn(p * 19) + 0.028 * force;
    const x = CX + 19 * sn(p * 13) * z;
    const y = Y + 12 * sn(5 * p) - 44 * z - 12 * force;
    if (!burst) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.beginPath();
      c.moveTo(0, h / 2);
      c.bezierCurveTo(49 * sn(p * 10), h / 2 + 46, -100 * sn(p * 8), h / 2 + 120, 27 * sn(p * 9), h / 2 + 187 - z * 33);
      c.strokeStyle = "#d1868a";
      c.lineWidth = 2.8;
      c.stroke();
      poly(c, [[-3, h / 2 - 8], [3, h / 2 - 8], [24, h / 2 + 23], [-19, h / 2 + 28]], "#f82450");
      rect(c, -12, h / 2 + 1, 24, 8, 4, "#ac1042");
      c.restore();
      bubble(c, x, y, w, h, turn, z);
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      const step = taps.filter((t) => p > t).length;
      c.shadowColor = "#81112165";
      c.shadowBlur = 8 * DPR;
      c.shadowOffsetY = 3 * DPR;
      uiText(c, ["点我充气", "再来一下", "快撑爆了", "啊啊啊！"][step], 0, 0, 52 + 24 * z, "#fff", 650);
      c.restore();
    } else {
      const appear = B((u - 0.031) / 0.35, 1.45);
      echo(c, x, y, u * 2, "#ff7893", 660);
      if (appear > 2e-3) {
        c.save();
        c.translate(x, y + 15 * E(u));
        c.scale(appear, appear);
        rect(c, -210, -72, 420, 144, 72, "#171c29", "#343b50", 2.2);
        drawGlyph(c, "check", -93, 1, 44, "#9effd6", 2.45, clamp(u * 6));
        uiText(c, "已完成", 29, 0, 48, "#fff", 580);
        c.restore();
      }
    }
    if (!mini) {
      const tx = x + w * 0.296 + 142 * (1 - S(0, 0.133, p)), ty = y + h * 0.208 + 140 * (1 - S(0.015, 0.13, p)) - 21 * pulse(p, 0.257, 0.063, 0.075) - 28 * pulse(p, 0.462, 0.06, 0.06);
      arrow(c, tx + 94 * E(u), ty + 115 * E(u), -0.12 * z + u * 0.52, 2.9, press, S(0, 0.064, p) * (1 - S(0.68, 0.79, p)), false);
    }
  }
  function partyBits(c, b) {
    const t = (b - 27.41) * BEAT;
    if (t < 0 || b > 30.2) return;
    const n = S(28.17, 29.45, b), k = S(29.66, 30.2, b);
    for (let i = 0; i < 120; i++) {
      const a = i * 2.39996, v = 258 + hash1(i + 19) * 720;
      const px = 720 + cs(a) * (240 + v * (1 - Math.exp(-3.65 * t)));
      const py = 523 + sn(a) * (180 + v * 0.76 * (1 - Math.exp(-3.65 * t))) + 306 * t * t;
      const x = L(px, hash1(233 + i * 9) * W, n), y = L(py, hash1(i * 11 + 1) * H, n);
      const size = 6 + hash1(i * 3 + 8) * 17;
      const color = ["#ff5266", "#fb9f1e", "#6456ff", "#00bebb", "#fe587e", "#e82b64"][i % 6];
      c.save();
      c.translate(x, y);
      c.rotate(a + t * 9);
      const vscale = 0.1 + 0.9 * Math.abs(sn(t * 7 + i));
      c.globalAlpha *= 1 - k;
      if (n < 0.95) {
        c.globalAlpha *= 1 - n;
        rect(c, -size * 0.46, -size * 0.89, size * vscale, size * 1.77, i % 3 === 0 ? size * 0.49 : 2, color);
      }
      if (n > 0) {
        c.globalAlpha = n * (1 - k);
        drawGlyph(c, "spark", 0, 0, 2 + size * 0.55, "#fff9d8");
      }
      c.restore();
    }
  }
  let hidePointer = false;
  let manual = false;
  let touch = null;
  function render(p, input = null) {
    const c = ctx, mini = false, lt = p * BAR;
    manual = Boolean(input);
    touch = input;
    hidePointer = manual;
    c.save();
    spot(c, "#fff7f2", "#ffdddd", 723, 460);
    texture(c, 0.37);
    c.save();
    party(c, p);
    c.restore();
    title(c, 5, 1, false);
    partyBits(c, 24 + 5 * p);
    c.restore();
  }
  window.drawButton = render;
})();
