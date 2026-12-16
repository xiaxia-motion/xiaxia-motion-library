// 弥散纸飞机 · 夏夏的AI灵感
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
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", monospace';
  const TAU = Math.PI * 2;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (x, m) => (x % m + m) % m;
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
  const PALETTE = [
    [255, 191, 113],
    [255, 103, 146],
    [172, 112, 252],
    [95, 148, 255],
    [108, 235, 246],
    [249, 230, 174],
    [255, 191, 113]
  ];
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;
  function specColor(u) {
    const p = mod(u, 1) * 6, i = Math.floor(p), q = smoothstep(0, 1, p - i);
    return PALETTE[i].map((a, k) => Math.round(lerp(a, PALETTE[i + 1][k], q)));
  }
  function specConic(c, x, y, ang, alpha) {
    const g = c.createConicGradient(ang, x, y);
    for (let j = 0; j <= 12; j++) g.addColorStop(j / 12, rgb(specColor(j / 12), alpha));
    return g;
  }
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
  function rimPoint(w, h, r, u) {
    r = Math.min(r, w / 2, h / 2);
    const dx = w - 2 * r, dy = h - 2 * r, arc = Math.PI * r / 2;
    let d = mod(u, 1) * (2 * dx + 2 * dy + 4 * arc);
    const x = w / 2, y = h / 2;
    if (d < dx) return [-x + r + d, -y];
    d -= dx;
    if (d < arc) {
      const a2 = -Math.PI / 2 + d / r;
      return [x - r + r * Math.cos(a2), -y + r + r * Math.sin(a2)];
    }
    d -= arc;
    if (d < dy) return [x, -y + r + d];
    d -= dy;
    if (d < arc) {
      const a2 = d / r;
      return [x - r + r * Math.cos(a2), y - r + r * Math.sin(a2)];
    }
    d -= arc;
    if (d < dx) return [x - r - d, y];
    d -= dx;
    if (d < arc) {
      const a2 = Math.PI / 2 + d / r;
      return [-x + r + r * Math.cos(a2), y - r + r * Math.sin(a2)];
    }
    d -= arc;
    if (d < dy) return [-x, y - r - d];
    d -= dy;
    const a = Math.PI + d / r;
    return [-x + r + r * Math.cos(a), -y + r + r * Math.sin(a)];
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
  function drawPrismGlass(c, w, h, r, t, power = 0.65, phase = 0.13) {
    const x = -w / 2, y = -h / 2;
    const drift = 0.21 * Math.sin(t * 0.85 + phase);
    const u = mod(phase + 0.08 * t + 0.025 * Math.sin(t * 0.7), 1);
    const a = rimPoint(w, h, r, u), b = rimPoint(w, h, r, u + 0.45);
    haze(c, a[0], a[1], w * 0.42, h * 0.62 + 10, specColor(u + 0.16), 0.14 + 0.18 * power);
    haze(c, b[0], b[1], w * 0.32, h * 0.5 + 8, specColor(u + 0.66), 0.07 + 0.11 * power);
    roundPath(c, x, y, w, h, r);
    for (const [lw, op] of [[11, 0.036], [6.2, 0.068], [3.4, 0.125]]) {
      c.strokeStyle = specConic(c, 0, 0, 0.1 + phase + drift, op * (0.55 + power));
      c.lineWidth = lw;
      c.stroke();
    }
    roundPath(c, x, y, w, h, r);
    c.fillStyle = linearGrad(c, x, y, w * 0.23, h * 0.56, [
      [0, "#262730"],
      [0.24, "#171820"],
      [0.6, "#101117"],
      [1, "#08090D"]
    ]);
    c.fill();
    c.save();
    c.clip();
    haze(c, -w * 0.22 + drift * w * 0.18, -h * 0.48, w * 0.68, h * 0.68, specColor(0.79 + phase * 0.13), 0.09 + 0.04 * power);
    haze(c, w * 0.4, h * 0.45, w * 0.55, h * 0.75, specColor(0.34 + phase * 0.16), 0.065 + 0.035 * power);
    haze(c, a[0], a[1], w * 0.22, h * 0.3 + 4, specColor(u + 0.16), 0.08 + 0.14 * power);
    c.restore();
    roundPath(c, x + 0.9, y + 0.9, w - 1.8, h - 1.8, Math.max(1, r - 0.9));
    c.strokeStyle = "rgba(236,240,255,0.13)";
    c.lineWidth = 1.15;
    c.stroke();
    roundPath(c, x, y, w, h, r);
    c.strokeStyle = specConic(c, 0, 0, 0.1 + phase + drift, 0.52 + 0.38 * power);
    c.lineWidth = 1.15 + 0.32 * power;
    c.stroke();
    for (let i = 0; i < 2; i++) {
      const u0 = u + i * 0.46, len = i ? 0.065 : 0.115;
      const pts = Array.from({ length: 18 }, (_, k) => rimPoint(w, h, r, u0 - len / 2 + len * k / 17));
      const g = linearGrad(c, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], [
        [0, "rgba(220,225,255,0)"],
        [0.48, rgb(specColor(u0 + 0.12), 0.68 + 0.26 * power)],
        [0.58, "rgba(252,249,248,0.82)"],
        [1, "rgba(223,234,255,0)"]
      ]);
      strokePolyline(c, pts, g, 1.65);
    }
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
  const Y = 564;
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
  const nms = { 0: "弥散纸飞机" };
  const nums = { 0: "01" };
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
  function drawUI01_PaperPlane(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const p = clamp(lt / BAR);
    const press = smoothstep(0.12, 0.2, p) * (1 - smoothstep(0.49, 0.58, p));
    const charge = smoothstep(0.16, 0.5, p);
    const launched = p >= 0.5;
    const flyP = launched ? clamp((p - 0.5) / 0.42) : 0;
    const hit = launched ? springHit((p - 0.5) * BAR, 16, 6.2) : 0;
    c.save();
    c.save();
    c.scale((1 - 0.03 * press) * (1 + 0.035 * hit), (1 - 0.055 * press) * (1 + 0.045 * hit));
    const w = 264, h = 74, r = 37;
    drawPrismGlass(c, w, h, r, lt * 1.5, 0.66 + 0.34 * press + (launched ? 0.16 : 0), 0.13);
    c.save();
    roundPath(c, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, r - 1.5);
    c.clip();
    if (charge > 2e-3) {
      const fw = (w - 3) * charge;
      c.fillStyle = linearGrad(c, -w / 2, 0, w / 2, 0, [
        [0, "rgba(93,205,236,0.18)"],
        [0.42, "rgba(132,118,248,0.28)"],
        [0.74, "rgba(242,126,204,0.28)"],
        [1, "rgba(255,190,122,0.24)"]
      ]);
      c.fillRect(-w / 2 + 1.5, -h / 2, fw, h);
      if (!launched) haze(c, -w / 2 + 1.5 + fw, 0, 26, 60, [220, 230, 255], 0.5 * Math.sin(charge * Math.PI));
    }
    c.restore();
    if (!launched) {
      drawGlyph(c, "plane", -52, 0, 20, "#F0F2FA", 1.7);
      uiText(c, press > 0.35 ? `${Math.round(charge * 100)} %` : "长按发送", 14, 0.5, 20.5, "#F5F6FA", 500, "center", press > 0.35 ? FONT_MONO : FONT_CN);
    } else {
      const ck = clamp((p - 0.58) / 0.14);
      c.save();
      c.globalAlpha = smoothstep(0.56, 0.68, p);
      drawGlyph(c, "check", -46, 0, 20, "#9FF7DE", 2, ck);
      uiText(c, "已发送", 14, 0.5, 21, "#E8FFF7", 500);
      c.restore();
    }
    c.restore();
    if (!mini) {
      if (opts.cover) {
        drawCursor(c, 74, 24, 0, true, 1);
      } else {
        const cx = lerp(95, 56, smoothstep(0, 0.18, p)) + smoothstep(0.56, 0.8, p) * 70;
        const cy = lerp(72, 19, smoothstep(0, 0.18, p)) + smoothstep(0.56, 0.8, p) * 55;
        drawCursor(c, cx, cy, press, true, smoothstep(0, 0.08, p) * (1 - smoothstep(0.65, 0.78, p)));
      }
    }
    c.restore();
  }
  function wings(c, b) {
    const u = clamp((b - 6) / 2), v = S(7.25, 8, b), leave = S(8, 8.43, b);
    const at = (k) => {
      const t = clamp(k / 1.58), p = E(t), z2 = S(1.25, 2, k);
      const x2 = 577 + 550 * p + 590 * z2;
      const y2 = Y - 394 * p + 137 * p * p - 242 * z2;
      return [x2, y2];
    };
    const [x, y] = at(b - 6);
    if (b < 7.91) {
      c.save();
      c.setLineDash([12, 15]);
      c.lineDashOffset = 21 * b;
      const pts = Array.from({ length: 60 }, (_, j) => at(Math.max(0, b - 6 - 0.94 + 0.94 * j / 59)));
      strokePolyline(c, pts, grad(c, pts[0][0], pts[0][1], x, y, "#9cedff05", "#9cedff66", "#fbe8ff"), 3.8);
      c.restore();
    }
    const angle = -0.58 + 0.28 * u + 0.41 * v + 0.21 * leave;
    const z = 2.35 + 2.3 * S(6, 7.36, b) + 2 * v;
    c.save();
    c.translate(x + 3500 * leave, y - 1390 * leave);
    c.rotate(angle);
    c.scale(z, z);
    poly(c, [[18, 0], [-14, -12], [-8, 0], [-14, 12]], "#fefeff");
    poly(c, [[18, 0], [-8, 0], [-14, 12]], grad(c, 0, -4, 0, 12, "#c8d2e4", "#edf3fd", "#f7faff"));
    poly(c, [[18, 0], [-8, 0], [-11, 3.6]], "#acbddb");
    poly(c, [[18, 0], [-11, 3.6], [-10, -0.45]], "#e7eefc");
    c.restore();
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
    spot(c, "#1c2032", "#070911");
    haze(c, 440, 550, 670, 445, [94, 128, 243], 0.14);
    haze(c, 930, 481, 612, 435, [220, 124, 188], 0.095);
    for (let k = 0; k < 35; k++) {
      const x = hash1(k * 9.43) * W, y = hash1(k * 12.333) * H;
      circ(c, x - 34 * p, y + 18 * p, 0.8 + hash1(k + 4) * 1.18, "#b7c7ff51");
    }
    ;
    texture(c, 0.37);
    c.save();
    const go = S(0.487, 0.952, p);
    const z = 2.55 + 0.25 * S(0, 0.49, p) - 0.42 * go;
    c.translate(CX - 142 * go, Y + 69 * go);
    c.scale(z, z);
    c.rotate(-0.03 * go);
    drawUI01_PaperPlane(c, lt, { mini });
    c.restore();
    title(c, 0, 1, true);
    if (p >= 0.5) wings(c, 4 + 4 * p);
    c.restore();
  }
  window.drawButton = render;
})();
