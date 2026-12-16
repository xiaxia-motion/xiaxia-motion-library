// 弹力磁吸 · 夏夏的AI灵感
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
  const mod = (x, m) => (x % m + m) % m;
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
  const S = smoothstep;
  const E = easeOutCubic;
  const PI = Math.PI;
  const Y = 564;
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
  const nms = { 8: "弹力磁吸" };
  const nums = { 8: "09" };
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
  function magnetPos(p) {
    if (manual) return { x: touch.x, y: touch.y, pull: clamp((touch.x - CX) / 850 + 0.5), r: touch.r, tipX: 0, tipY: 0 };
    const a = S(8e-3, 0.215, p), snap = S(0.13, 0.209, p);
    const pull = S(0.277, 0.602, p);
    const release = S(0.622, 0.725, p);
    const r = springHit((p - 0.708) * 2.344, 18, 5.85);
    const x = 720 - 270 * snap + 700 * pull - 430 * release - 195 * r;
    const y = Y - 62 * snap + 107 * pull - 45 * release - 32 * r - 65 * sn(pull * PI);
    const tipX = 125 + 412 * a + 700 * pull + 82 * S(0.62, 0.77, p);
    const tipY = 388 + 155 * a + 107 * pull - 65 * sn(pull * PI) + 127 * S(0.62, 0.775, p);
    return { x, y, tipX, tipY, pull, release, r, snap };
  }
  function magnet(c, p, mini = false) {
    const { x, y, tipX, tipY, pull, release, r, snap } = magnetPos(p);
    const dx = x - CX, dy = y - Y, len = Math.hypot(dx, dy), stretch = clamp(len / 420);
    const angle = Math.atan2(dy, dx);
    const attached = S(0.138, 0.235, p) * (1 - S(0.612, 0.656, p));
    if (len > 7) {
      c.save();
      c.translate(CX, Y);
      c.rotate(angle);
      const s = 69 - 31 * stretch;
      const rr = 52 + 6 * stretch, yy = 37 * (1 - stretch) + 7;
      const cloth = new Path2D();
      cloth.moveTo(0, -s);
      cloth.bezierCurveTo(len * 0.26, -s, len * 0.26, -yy, len * 0.46, -yy);
      cloth.bezierCurveTo(len * 0.7, -yy, len * 0.81, -rr, len, -rr);
      cloth.lineTo(len, rr);
      cloth.bezierCurveTo(len * 0.81, rr, len * 0.7, yy, len * 0.46, yy);
      cloth.bezierCurveTo(len * 0.26, yy, len * 0.26, s, 0, s);
      cloth.closePath();
      c.fillStyle = grad(c, 0, -rr, 0, rr, "#c8eaff", "#4788ff", "#205eff", "#1855da", "#7733fb");
      c.fill(cloth);
      c.strokeStyle = "#77afff";
      c.lineWidth = 3;
      c.stroke(cloth);
      circ(c, 0, 0, s, grad(c, 0, -s, 0, s, "#5089fd", "#3267ff", "#3763ff", "#2533d6"));
      if (len > 259) echo(c, 0, 0, (stretch - 0.57) * 2.4, "#6694ff", 126);
      c.restore();
    }
    const size = 1 - 0.412 * stretch + 0.037 * r;
    const w = 630 * size, h = 191 - 17 * stretch + 23 * r;
    c.save();
    c.translate(x, y);
    c.rotate(0.07 * sn(PI * pull) + 0.08 * r);
    c.shadowColor = "#2167ff62";
    c.shadowBlur = 32 * DPR;
    c.shadowOffsetY = 9 * DPR;
    rect(c, -w / 2, -h / 2, w, h, h / 2, grad(c, -w / 2, -h / 2, w / 2, h / 2, "#7fd2ff", "#4177ff", "#313cfa", "#652ceb"), "#8dbbff", 3);
    c.shadowColor = "transparent";
    rect(c, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, h / 2, null, grad(c, 0, -h / 2, 0, h / 2, "#fff8", "#ffffff03", "#9591ff4d"), 2);
    const label = p < 0.193 ? "靠近试试" : p < 0.425 ? "吸住了" : p < 0.623 ? "松手！" : "弹回来了";
    const fs = 50 - 6 * stretch, ww = fs * label.length;
    c.save();
    c.translate(-ww / 2 - 18, 0);
    c.rotate(-0.75 + 0.2 * r);
    c.lineWidth = 10;
    c.strokeStyle = "#fbfbff";
    c.beginPath();
    c.moveTo(-16, -18);
    c.lineTo(-16, 0);
    c.arc(0, 0, 16, PI, 0, true);
    c.lineTo(16, -18);
    c.stroke();
    c.fillStyle = "#90f9ff";
    c.fillRect(-21, -22, 10, 8);
    c.fillStyle = "#ff9fa4";
    c.fillRect(11, -22, 10, 8);
    c.restore();
    uiText(c, label, 31, 0, fs, "white", 620);
    c.restore();
    if (!mini) {
      for (let i = 0; i < 3; i++) {
        const j = mod(3.4 * p + i / 3, 1);
        c.save();
        c.globalAlpha *= S(0, 0.09, p) * (1 - S(0.18, 0.24, p)) * (1 - j);
        circ(c, tipX, tipY, 26 + 135 * j, null, "#7ba9ff", 2.5);
        c.restore();
      }
      arrow(c, tipX, tipY, -0.13 + 0.24 * sn(p * 7), 3, attached * 0.68, 1 - S(0.735, 0.86, p), true);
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
    spot(c, "#111934", "#060811");
    const pt = magnetPos(p);
    for (let j = 0; j < 12; j++) {
      const k = mod(j / 12 + p * 0.61, 1);
      const q = (1 - k) * (0.18 + Math.pow(sn(k * PI), 2));
      c.save();
      c.translate(CX + (pt.x - CX) * (1 - k), Y + (pt.y - Y) * (1 - k));
      c.rotate(0.28 * sn(p * 6) * (1 - k));
      c.beginPath();
      c.ellipse(0, 0, 124 + k * 833, 75 + k * 563, 0, 0, TAU);
      c.lineWidth = 1.7;
      c.strokeStyle = rgb([83, 146, 255], 0.41 * q);
      c.stroke();
      const a = j * 2.11 + p * 4;
      circ(c, cs(a) * (124 + k * 833), sn(a) * (75 + k * 563), 3.5, rgb([119, 193, 255], q));
      c.restore();
    }
    ;
    texture(c, 0.37);
    c.save();
    magnet(c, p, manual);
    c.restore();
    title(c, 8, 1, true);
    c.restore();
  }
  window.drawButton = render;
})();
