// 液态玻璃 · 夏夏的AI灵感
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
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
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
  const nms = { 2: "液态玻璃" };
  const nums = { 2: "03" };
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
  const canvasLayer = () => {
    const e = document.createElement("canvas");
    e.width = PW;
    e.height = PH;
    const g = e.getContext("2d", { alpha: true });
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    return g;
  };
  function paste(c, g, a = 1, x = 0, y = 0, s = 1, rot = 0) {
    if (a <= 1e-3 || s < 1e-4) return;
    c.save();
    c.globalAlpha *= clamp(a);
    c.translate(CX + x, CY + y);
    c.rotate(rot);
    c.scale(s, s);
    c.drawImage(g.canvas, -CX, -CY, W, H);
    c.restore();
  }
  const silk = canvasLayer();
  function optics(c, p, mini = false) {
    spot(c, "#242541", "#090b19");
    c.save();
    c.translate(0, 36 * sn(p * 3) - 3);
    for (let k = 0; k < 2; k++) {
      c.save();
      c.translate(CX, 552 + k * 64);
      c.rotate(-0.245);
      const bands = k === 0 ? ["#2844A0", "#5579ff", "#6ef3ff", "#75a2ff", "#b470ff", "#ff7298", "#ffa36a"] : ["#090829", "#313496", "#624bff", "#5031aa", "#81daff", "#ffd2c1", "#72204a"];
      const spectrum = grad(c, -855, 0, 814, 0, ...bands);
      for (let j = 0; j < 66; j++) {
        const u = j / 65, z = sn(u * PI), phase = 1.45 * p + u * 1.5;
        const y = -194 + u * 259 + k * 85;
        c.globalAlpha = k ? 0.42 + 0.42 * z : 0.5 + 0.48 * z;
        c.beginPath();
        c.moveTo(-990, y + 45 * cs(phase));
        c.bezierCurveTo(-201, y + 275 * sn(phase - 0.2), 153, y - 226 * cs(phase - 0.3), 985, y - 128 * sn(phase));
        c.strokeStyle = spectrum;
        c.lineWidth = 7;
        c.stroke();
        if (j % 7 === 0 || j === 65) {
          c.lineWidth = j === 65 ? 1.8 : 1;
          c.strokeStyle = "rgba(244,249,255,.27)";
          c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
    c.save();
    c.translate(720, 560);
    c.rotate(-0.25);
    for (let j = -18; j <= 18; j++) {
      c.fillStyle = "rgba(255,255,255,.26)";
      c.fillRect(j * 49, -105, 1.4, j % 5 ? 14 : 27);
    }
    c.restore();
    haze(c, 1010, 422, 436, 285, [255, 180, 225], 0.21);
    const docX = 550 + 170 * S(0.584, 0.792, p);
    c.save();
    for (const d of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const px = docX + d * (83 + i * 26), yy = Y - (px - docX) * 0.103;
        c.strokeStyle = "rgba(255,255,255,.57)";
        c.lineWidth = i % 4 ? 2 : 3;
        c.beginPath();
        c.moveTo(px, yy - 7);
        c.lineTo(px, yy + 7 + (i % 4 ? 0 : 9));
        c.stroke();
      }
    }
    if (!mini) leaf(c, docX, Y, 79, 0, true);
    c.restore();
    texture(c, 0.55);
  }
  function lensState(p) {
    const x = 954 - 404 * S(0.069, 0.402, p) + 170 * S(0.584, 0.792, p);
    const y = Y - 47 * sn(PI * S(0.048, 0.417, p));
    const press = S(0.38, 0.481, p) * (1 - S(0.66, 0.781, p));
    const j = springHit((p - 0.681) * 1.406, 25, 6.6);
    const w = 604 + 65 * S(0, 0.42, p) + 74 * press - 56 * j;
    const h = 190 + 38 * S(0, 0.42, p) + 98 * press + 32 * j - 62 * pulse(p, 0.41, 0.063, 0.057);
    return { x, y, w, h, press, j };
  }
  function lensShape(c, w, h, amt) {
    const x = w / 2, r = h / 2;
    c.beginPath();
    c.moveTo(-x + r, -r);
    c.bezierCurveTo(0, -r, 10, -r + amt, x - r, -r);
    c.bezierCurveTo(x + r * 0.34, -r, x + r * 0.34, r, x - r, r);
    c.bezierCurveTo(x * 0.3, r + amt * 0.29, -x * 0.45, r + amt * 0.22, -x + r, r);
    c.bezierCurveTo(-x - r * 0.34, r, -x - r * 0.34, -r, -x + r, -r);
    c.closePath();
  }
  function crystal(c, p, mini = false, ink = 1) {
    const { x, y, w, h, press, j } = lensState(p);
    c.save();
    c.translate(x, y);
    const dent = press * 37 - j * 23;
    c.save();
    c.shadowColor = "#0b052c83";
    c.shadowBlur = 42 * DPR;
    c.shadowOffsetY = 20 * DPR;
    lensShape(c, w, h, dent);
    c.fillStyle = "#191932";
    c.fill();
    c.restore();
    c.save();
    lensShape(c, w, h, dent);
    c.clip();
    const slices = mini ? 72 : 254;
    for (let k = 0; k < slices; k++) {
      const u = (k + 0.5) / slices * 2 - 1, edge = Math.abs(u) ** 6;
      const mag = 1.125 + 1.89 * press + 0.59 * edge;
      const ox = u * w * 0.5;
      const sx = x + ox * (1 - 0.18 * edge) / (1.125 + 1.89 * press);
      const sy = y + sn(u * PI) * dent * 0.22 - 12 * edge + 3 * j;
      const sh = (h + 44) / mag;
      c.drawImage(silk.canvas, (sx - 0.5 * w / slices) * DPR, (sy - 0.5 * sh) * DPR, (w / slices + 1) * DPR, sh * DPR, ox - w * 0.5 / slices, -h * 0.5 - 22, w / slices + 1.5, h + 44);
    }
    const label = mini ? 1 : 1 - S(0.21, 0.337, p);
    c.fillStyle = "rgba(12,17,52," + 0.36 * label + ")";
    c.fillRect(-w / 2, -h, w, h * 2);
    c.globalAlpha = 0.34 + 0.66 * label;
    c.fillStyle = grad(c, 0, -h * 0.5, 0, h * 0.5, [0, "#f4fbffab"], [0.17, "#dee8ff1e"], [0.46, "#0d103743"], [0.79, "#22205644"], [1, "#d1edff92"]);
    c.fillRect(-w / 2, -h, w, h * 2);
    c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, [0, "#98eaffbf"], [0.06, "#d6ffff22"], [0.45, "#12053a30"], [0.89, "#fffaff0f"], [1, "#ffa6f8b0"]);
    c.fillRect(-w / 2, -h, w, h * 2);
    c.beginPath();
    c.ellipse(0, -h * 0.47, w * 0.46, 28 + dent * 0.56, 0, 0, TAU);
    c.fillStyle = "#ffffff32";
    c.fill();
    echo(c, 154, 28, (p - 0.396) / 0.324, "#e8ffff", 412);
    c.restore();
    lensShape(c, w, h, dent);
    c.lineWidth = 4;
    c.strokeStyle = grad(c, -w / 2, -h / 2, w / 2, h / 2, "#ffffff", "#ffffff5a", "#ffe3ff71", "#eeffff");
    c.stroke();
    lensShape(c, w - 12, h - 11, dent);
    c.lineWidth = 1.7;
    c.strokeStyle = "#ecfaff65";
    c.stroke();
    c.globalAlpha = label * ink;
    c.shadowColor = "#141437e1";
    c.shadowBlur = 9 * DPR;
    c.shadowOffsetY = 3 * DPR;
    drawGlyph(c, "spark", -144, 0, 46, "white");
    uiText(c, "按住放大", 33, 1 + dent * 0.18, 52 + 8 * press, "#fff", 630);
    c.restore();
    if (!mini) arrow(c, x + 175, y + 39 + 14 * press, -0.085 * sn(p * TAU), 2.7, press, S(0.03, 0.11, p) * (1 - S(0.662, 0.755, p)));
  }
  function leaf(c, x, y, w, r = 0, shade = true) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(w / 228, w / 228);
    const paper = new Path2D("M-93 -135 H52 L114 -73 V114 Q114 135 93 135 H-93 Q-114 135 -114 114 V-114 Q-114 -135 -93 -135Z");
    c.save();
    if (shade) {
      c.shadowColor = "#5b162024";
      c.shadowBlur = 24 * DPR;
      c.shadowOffsetY = 10 * DPR;
    }
    c.fillStyle = "#fff";
    c.fill(paper);
    c.restore();
    c.lineWidth = 1.6;
    c.strokeStyle = "#dfd7d6";
    c.stroke(paper);
    const fold = new Path2D("M52 -135 L114 -73 H69 Q52 -73 52 -90Z");
    c.fillStyle = "#ffc3bd";
    c.fill(fold);
    rect(c, -81, -90, 69, 18, 8, "#ff473c");
    for (let k = 0; k < 5; k++) rect(c, -81, -40 + k * 29, k === 4 ? 95 : 162, 9, 5, k === 4 ? "#f5a59a" : "#cbd0d6");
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
    optics(silk, p);
    paste(c, silk);
    ;
    c.save();
    crystal(c, p);
    c.restore();
    title(c, 2, 1, true);
    c.restore();
  }
  window.drawButton = render;
})();
