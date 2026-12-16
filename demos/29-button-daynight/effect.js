// 一键昼夜 · 夏夏的AI灵感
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
  const Y = 564;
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
  const nms = { 6: "一键昼夜" };
  const nums = { 6: "07" };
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
  function echo(c, x, y, u, col, r = 448) {
    if (u <= 0 || u >= 1) return;
    c.save();
    c.globalAlpha *= 1 - S(0.05, 1, u);
    circ(c, x, y, 5 + r * E(u), null, col, 1 + 4 * (1 - u));
    c.restore();
  }
  function drawUI07_DayNight(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const p = clamp(lt / BAR);
    const press = smoothstep(0.24, 0.325, p) * (1 - smoothstep(0.35, 0.42, p));
    const day = smoothstep(0.31, 0.63, p);
    const w = 258, h = 76, r = 38;
    c.save();
    c.scale(1 - 0.035 * press, 1 - 0.035 * press);
    c.save();
    c.shadowColor = day > 0.5 ? "rgba(251,146,60,0.28)" : "rgba(56,189,248,0.22)";
    c.shadowBlur = 28;
    c.shadowOffsetY = 10;
    roundPath(c, -w / 2, -h / 2, w, h, r);
    c.fillStyle = day > 0.5 ? linearGrad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, "#FFFFFF"], [1, "#FFF5E6"]]) : linearGrad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, "#1B2238"], [1, "#0D1220"]]);
    c.fill();
    c.restore();
    roundPath(c, -w / 2, -h / 2, w, h, r);
    c.strokeStyle = day > 0.5 ? "rgba(245,158,11,0.42)" : "rgba(148,185,255,0.28)";
    c.lineWidth = 1.5;
    c.stroke();
    const ix = -62;
    c.save();
    c.beginPath();
    c.arc(ix, 0, 21, 0, TAU);
    c.fillStyle = day > 0.5 ? "#FEF3C7" : "#1E293B";
    c.fill();
    c.clip();
    drawGlyph(c, "moon", ix, day * 36, 18, "#93C5FD", 1.6);
    c.save();
    c.translate(ix, (1 - day) * 36);
    c.rotate(day * 1.2);
    drawGlyph(c, "sun", 0, 0, 18, "#F59E0B", 1.7);
    c.restore();
    c.restore();
    uiText(c, day > 0.5 ? "切换暗夜" : "点亮白天", 20, 0.5, 21, day > 0.5 ? "#18191C" : "#F3F6FC", 500);
    c.restore();
    if (!mini) {
      const cx = lerp(100, 52, smoothstep(0, 0.22, p));
      const cy = lerp(88, 19, smoothstep(0, 0.22, p));
      drawCursor(c, cx, cy, press, day < 0.5, smoothstep(0, 0.06, p) * (1 - smoothstep(0.68, 0.8, p)));
    }
  }
  function night(c, p) {
    spot(c, "#182645", "#060b1d");
    const wave = S(0.311, 0.675, p);
    for (let i = 0; i < 95; i++) {
      const x = hash1(i + 70) * W, y = hash1(i * 21 + 4) * H;
      const r = 1.1 + hash1(9 * i) * 2.8 + 0.63 * sn(i + 12 * p);
      if (i % 8) circ(c, x, y, r, "#cddff5a5");
      else drawGlyph(c, "spark", x, y, r * 4.8, "#fff4cd");
    }
    if (wave > 0) {
      const rad = wave * 1285;
      const x = 557, y = 558;
      c.save();
      c.beginPath();
      c.arc(x, y, rad, 0, TAU);
      c.clip();
      spot(c, "#fffef6", "#ffdc9d", x, y, 1028);
      c.save();
      c.translate(x, y);
      c.rotate(0.19 * p);
      c.globalAlpha = 0.115;
      for (let i = 0; i < 22; i++) {
        c.rotate(TAU / 22);
        poly(c, [[0, 0], [1330, -77], [1330, 74]], "#ffb742");
      }
      c.restore();
      haze(c, x, y, 810, 775, [255, 255, 250], 0.73);
      c.restore();
      circ(c, x, y, rad, null, "#ffc249", 5 * (1 - wave) + 0.5);
      if (wave < 1) echo(c, x, y, clamp(wave * 1.02), "#fcead7", 1389);
    }
  }
  function caption(c, i, p, a = 1) {
    if (i === 9) return;
    if (i === 6) {
      const radius = S(0.311, 0.675, p) * 1285;
      if (radius < 335) {
        title(c, 6, a, true, 10 * (1 - a));
        return;
      }
      if (radius > 624) {
        title(c, 6, a, false, 10 * (1 - a));
        return;
      }
      c.save();
      c.beginPath();
      c.rect(0, 0, W, H);
      c.arc(557, 558, radius, 0, TAU);
      c.clip("evenodd");
      title(c, 6, a, true, 10 * (1 - a));
      c.restore();
      c.save();
      c.beginPath();
      c.arc(557, 558, radius, 0, TAU);
      c.clip();
      title(c, 6, a, false, 10 * (1 - a));
      c.restore();
      return;
    }
    const onDark = i % 2 === 0;
    const fade = 1;
    title(c, i, a * fade, onDark, 10 * (1 - a));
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
    night(c, p);
    texture(c, 0.37);
    c.save();
    const u = S(0.315, 0.671, p), z = 2.52 + 0.21 * S(0, 0.312, p) - 0.25 * u;
    c.translate(CX, Y);
    c.scale(z, z);
    drawUI07_DayNight(c, lt, { mini });
    c.restore();
    caption(c, 6, p);
    c.restore();
  }
  window.drawButton = render;
})();
