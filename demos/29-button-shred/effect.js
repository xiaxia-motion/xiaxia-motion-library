// 碎纸机删除 · 夏夏的AI灵感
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
  const springHit = (dt, freq = 18, damp = 6.2) => dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0;
  const hash1 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };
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
  const PI = Math.PI;
  const Y = 564;
  const pulse = (x, t, attack, decay) => S(t - attack, t, x) * (1 - S(t, t + decay, x));
  const sn = Math.sin;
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
  const nms = { 3: "碎纸机删除" };
  const nums = { 3: "04" };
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
  function shredder(c, p, mini = false, doc = true) {
    const s = 1 + 0.076 * sn(PI * p) - 0.04 * S(0.6, 0.95, p);
    const y = Y + 45 - 95 * S(0.18, 0.9, p);
    const feed = S(0.19, 0.65, p), press = pulse(p, 0.217, 0.059, 0.09), done = S(0.72, 0.777, p);
    const hum = S(0.21, 0.265, p) * (1 - S(0.62, 0.71, p));
    c.save();
    c.translate(CX + hum * sn(p * 172) * 2.25, y);
    c.scale(s, s);
    if (doc && p < 0.67) {
      c.save();
      c.beginPath();
      c.rect(-300, -630, 600, 562);
      c.clip();
      leaf(c, 0, -214 + 289 * feed, 226, 0, true);
      c.restore();
    }
    c.save();
    c.beginPath();
    c.rect(-422, 64, 844, 600);
    c.clip();
    for (let k = 0; k < 9; k++) {
      const a = clamp((p - 0.235 - 0.01 * (k * 7 % 5)) / 0.571);
      if (a <= 0) continue;
      const xo = (k - 4) * 25, drift = hash1(k * 34.5 + 7), yy = 86 - 225 + S(0, 0.705, a) * 221 + Math.max(0, a - 0.51) ** 2 * (1360 + 1270 * drift);
      const z = sn(a * 5 + k * 1.27);
      c.save();
      c.translate(xo + 11 * z + (k - 4) * a * a * 24, yy);
      c.rotate(z * 0.095 + (k - 4) * a * a * 0.059);
      const bend = (18 + 14 * a) * sn(k * 2.6 + 11 * a);
      const strip = new Path2D();
      strip.moveTo(-10, 0);
      strip.bezierCurveTo(-10 + bend, 70, -10 - bend, 150, -10, 224);
      strip.lineTo(10, 224);
      strip.bezierCurveTo(10 - bend, 150, 10 + bend, 70, 10, 0);
      strip.closePath();
      c.shadowColor = "#68101e30";
      c.shadowBlur = 6 * DPR;
      c.shadowOffsetY = 3;
      c.fillStyle = grad(c, 0, 0, 22, 212, "#c0b2ae", "#fff", "#f6f0f0", "#fff2f2");
      c.fill(strip);
      c.shadowColor = "transparent";
      c.clip();
      c.fillStyle = k < 4 || k > 6 ? "#ff5045" : "#be2634";
      c.fillRect(-45, 164, 90, 29);
      for (let j = 0; j < 4; j++) {
        c.fillStyle = j % 2 ? "#dc6267" : "#bcc1ce";
        c.fillRect(-41, 25 + 29 * j, 82, 10);
      }
      c.restore();
    }
    c.restore();
    c.save();
    const scale = 1 - 0.058 * press + 0.042 * springHit((p - 0.757) * BAR, 25, 7.5);
    c.scale(scale, scale);
    const working = p >= 0.208 && p < 0.758;
    c.save();
    c.shadowColor = working ? "#c4283349" : "#87232d18";
    c.shadowBlur = 32 * DPR;
    c.shadowOffsetY = 12 * DPR;
    rect(c, -321, -90, 642, 180, 42, working ? grad(c, 0, -90, 0, 90, "#ff5c4e", "#eb253a") : done > 0.5 ? "#fff" : "#fff5f4", working ? "#cb1532" : done > 0.5 ? "#d3d0d3" : "#ef776d", 3);
    c.restore();
    rect(c, -130, -88, 260, 11, 6, working ? "#830728" : "#fec9c5");
    const ink = working ? "#fff" : done > 0.5 ? "#434854" : "#df2836";
    drawGlyph(c, done > 0.5 ? "check" : "trash", -141, 3, 52, ink, 1.95, S(0.745, 0.813, p));
    uiText(c, done > 0.5 ? "已删除" : working ? "粉碎中…" : "删除草稿", 32, 3, 53, ink, 620);
    if (working) {
      rect(c, -133, 73, 266, 7, 4, "#b02033");
      rect(c, -133, 73, 266 * feed, 7, 4, "#ffd9c9");
    }
    c.restore();
    if (!mini) arrow(c, 137 + 137 * (1 - S(0, 0.185, p)) + 123 * S(0.232, 0.45, p), 34 + 96 * (1 - S(0, 0.185, p)) + 102 * S(0.232, 0.45, p), 0, 2.7, press, S(0, 0.09, p) * (1 - S(0.45, 0.6, p)), false);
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
    spot(c, "#fffdf9", "#efeae7");
    texture(c, 0.37);
    c.save();
    shredder(c, p);
    c.restore();
    title(c, 3, 1, false);
    c.restore();
  }
  window.drawButton = render;
})();
