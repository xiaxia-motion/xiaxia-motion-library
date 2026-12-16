// 水银分身 · 夏夏的AI灵感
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
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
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
  const nms = { 4: "水银分身" };
  const nums = { 4: "05" };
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
  function mercury(c, p, mini = false) {
    const pull = S(0.168, 0.456, p) * (1 - S(0.665, 0.89, p)), active = p > 0.547;
    const pop = springHit((p - 0.546) * BAR, 21, 7);
    const sep = 340 * pull + 22 * springHit((p - 0.408) * BAR, 23, 7) * (1 - S(0.55, 0.66, p));
    const ink = "#f4f7ff", red = "#ff5275";
    const press = pulse(p, 0.173, 0.064, 0.105);
    const heartFocus = S(0.365, 0.574, p) * (1 - S(0.645, 0.856, p));
    c.save();
    c.translate(CX - 57 * heartFocus, Y);
    const zoom = 1 + 0.105 * heartFocus;
    c.scale(zoom, zoom);
    function bead(x, w, h, t, g, a) {
      c.save();
      c.translate(x, 0);
      c.scale(2.55, 2.55);
      drawPrismGlass(c, w / 2.55, h / 2.55, h / 5.1, t, g, a);
      c.restore();
    }
    haze(c, 0, 0, 620, 226, active ? [230, 52, 104] : [74, 135, 255], 0.155);
    const mainW = 601 - 411 * pull, mainH = 190, rad = 87 + 9 * pull;
    if (pull > 0.05 && pull < 0.995) {
      const pinch = 1 - S(0.655, 0.974, pull), gap = sep - mainW / 2 - rad;
      if (pinch > 0.02 && gap > -75) {
        for (let dir of [-1, 1]) {
          c.save();
          c.scale(dir, 1);
          const left = mainW / 2 - 64, right = sep - 49, mid = (right + left) / 2;
          const narrow = 2 + 43 * pinch;
          c.beginPath();
          c.moveTo(left, -80);
          c.bezierCurveTo(left + 59, -80, mid - 53, -narrow, mid, -narrow);
          c.bezierCurveTo(mid + 53, -narrow, right - 59, -78, right, -78);
          c.lineTo(right, 78);
          c.bezierCurveTo(right - 59, 78, mid + 53, narrow, mid, narrow);
          c.bezierCurveTo(mid - 54, narrow, left + 59, 80, left, 80);
          c.closePath();
          c.fillStyle = grad(c, 0, -77, 0, 77, "#4f5a76", "#3d405b", "#131523", "#483044", "#443750");
          c.fill();
          c.lineWidth = 2.8;
          c.strokeStyle = grad(c, left, 0, right, 0, "#78eaff", "#e7efff", "#ffa1bd");
          c.stroke();
          haze(c, mid, -narrow, 29, 11, [193, 213, 255], 0.65);
          c.restore();
        }
      }
    }
    if (pull > 0.03) {
      for (const d of [-1, 1]) {
        const hit = d === 1 ? pop : 0;
        c.save();
        c.translate(d * sep, 0);
        c.scale(1 + 0.145 * hit, 1 + 0.145 * hit);
        bead(0, rad * 2, rad * 2, p * 2, 0.8, d > 0 ? 0.69 : 0.22);
        drawGlyph(c, d < 0 ? "copy" : active ? "heartFill" : "heart", 0, 0, d > 0 ? 68 : 61, d > 0 && active ? red : ink, 1.64);
        if (active && d > 0) {
          const k = clamp((p - 0.547) / 0.215);
          echo(c, 0, 0, k, "#ff618e", 144);
          for (let i = 0; i < 9; i++) {
            const a = TAU * i / 9, r = 80 + 89 * E(k);
            drawGlyph(c, i % 2 ? "heartFill" : "spark", cs(a) * r, sn(a) * r, 25 * (1 - k), i % 2 ? "#ff6c93" : "#ffd1db");
          }
        }
        c.restore();
      }
    }
    c.save();
    c.scale(1 - 0.054 * press, 1 - 0.093 * press);
    bead(0, mainW, mainH, p * 3, 0.78, 0.064);
    if (pull > 0.5) drawGlyph(c, "link", 0, 0, 62, ink);
    else {
      drawGlyph(c, active ? "heartFill" : "share", -130, 0, 55, active ? red : ink, 1.75);
      uiText(c, active ? "已收藏" : "分享内容", 32, 1, 51, ink, 570);
    }
    c.restore();
    const u = S(0.26, 0.533, p);
    if (!mini) arrow(c, L(208, 141, S(0.02, 0.15, p)) + u * 225, L(162, 48, S(0.02, 0.145, p)) - sn(PI * u) * 78 - 19 * u, 0.05 * sn(PI * u), 2.62, Math.max(press, pulse(p, 0.554, 0.037, 0.065)), S(0.01, 0.07, p) * (1 - S(0.62, 0.735, p)));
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
    spot(c, "#161926", "#070910");
    texture(c, 0.37);
    c.save();
    mercury(c, p);
    c.restore();
    title(c, 4, 1, true);
    c.restore();
  }
  window.drawButton = render;
})();
