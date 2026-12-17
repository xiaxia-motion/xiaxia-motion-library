// 机械腕表 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "7": "机械腕表" }, "dark": [8], "colors": { "8": ["#393741", "#0e0f18"] }, "at": { "8": 30.133333333333333, "9": 34.13333333333333 } };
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
  const easeInOutCubic = (t) => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const beatKick = (lt) => Math.exp(-mod(Math.max(0, lt) / BEAT, 1) * 7.8);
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
  function traceGear(c, rOuter, rInner, teeth) {
    c.beginPath();
    const step = TAU / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.68;
      const a4 = a0 + step * 0.82;
      if (i === 0) c.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      else c.lineTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      c.lineTo(Math.cos(a1) * rInner, Math.sin(a1) * rInner);
      c.lineTo(Math.cos(a2) * rOuter, Math.sin(a2) * rOuter);
      c.lineTo(Math.cos(a3) * rOuter, Math.sin(a3) * rOuter);
      c.lineTo(Math.cos(a4) * rInner, Math.sin(a4) * rInner);
    }
    c.closePath();
  }
  function traceEscapeWheel(c, rOuter, rInner, teeth = 15) {
    c.beginPath();
    const step = TAU / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const aTip = a0 + step * 0.42;
      const aBack = a0 + step * 0.56;
      const aRoot = a0 + step * 0.86;
      if (i === 0) c.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      else c.lineTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
      c.lineTo(Math.cos(aTip) * rOuter, Math.sin(aTip) * rOuter);
      c.lineTo(Math.cos(aBack) * (rOuter - 0.8), Math.sin(aBack) * (rOuter - 0.8));
      c.lineTo(Math.cos(aRoot) * rInner, Math.sin(aRoot) * rInner);
    }
    c.closePath();
  }
  function drawBluedScrew(c, x, y, r, slotAng = 0.6, steel = false) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r + 1, 0, TAU);
    c.fillStyle = "rgba(0,0,0,0.62)";
    c.fill();
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = steel ? linearGrad(c, -r, -r, r, r, [[0, "#F0EFEA"], [0.45, "#8F8F8B"], [1, "#2D2E30"]]) : linearGrad(c, -r, -r, r, r, [[0, "#6B7F9E"], [0.38, "#324665"], [0.78, "#1B283C"], [1, "#0C121B"]]);
    c.fill();
    c.rotate(slotAng);
    c.strokeStyle = "rgba(6,6,8,0.88)";
    c.lineWidth = Math.max(0.85, r * 0.28);
    c.beginPath();
    c.moveTo(-r * 0.82, 0);
    c.lineTo(r * 0.82, 0);
    c.stroke();
    c.strokeStyle = steel ? "rgba(255,255,255,0.42)" : "rgba(186,204,228,0.34)";
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(-r * 0.72, -r * 0.24);
    c.lineTo(r * 0.72, -r * 0.24);
    c.stroke();
    c.restore();
  }
  function drawRubyChaton(c, x, y, r, withScrews = false) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r * 1.48, 0, TAU);
    c.fillStyle = linearGrad(c, -r * 1.5, -r * 1.5, r * 1.5, r * 1.5, [[0, "#EDE1C8"], [0.5, "#B69B6A"], [1, "#584627"]]);
    c.fill();
    c.strokeStyle = "rgba(0,0,0,0.62)";
    c.lineWidth = 0.7;
    c.stroke();
    if (withScrews) {
      for (let k = 0; k < 3; k++) {
        const a = k / 3 * TAU - Math.PI / 6;
        c.beginPath();
        c.arc(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38, Math.max(1.05, r * 0.23), 0, TAU);
        c.fillStyle = "#4B5B73";
        c.fill();
      }
    }
    const rg = c.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    rg.addColorStop(0, "#A8324B");
    rg.addColorStop(0.45, "#73162B");
    rg.addColorStop(0.82, "#420A17");
    rg.addColorStop(1, "#21040B");
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = rg;
    c.fill();
    c.beginPath();
    c.arc(0, 0, r * 0.3, 0, TAU);
    c.fillStyle = "#DCDAD4";
    c.fill();
    c.beginPath();
    c.arc(-r * 0.34, -r * 0.34, r * 0.2, 0, TAU);
    c.fillStyle = "rgba(250,232,236,0.82)";
    c.fill();
    c.restore();
  }
  const PERLAGE_PTS = (() => {
    const pts = [];
    for (let ring = 0; ring <= 8; ring++) {
      const rr = ring * 11.5;
      const cnt = ring === 0 ? 1 : Math.round(TAU * rr / 11.5);
      for (let j = 0; j < cnt; j++) {
        const a = j / cnt * TAU + ring * 0.21;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
    }
    return pts;
  })();
  const X = CX;
  const Y = 500;
  const S = smoothstep;
  const I = easeInOutCubic;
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
  function drawCL09_Tourbillon(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const p = clamp(lt / BAR);
    const bk = beatKick(lt);
    const R_CASE = 114;
    const R_DIAL = 99;
    const gearPhase = p * 3.38 + 0.18 * I(p), rewinding = 0, powerRes = 0.92 - 0.61 * p;
    const balOsc = Math.sin(lt * 34) * 0.68;
    c.save();
    haze(c, 0, -10, 210, 210, [210, 198, 176], 0.065 + 0.025 * bk);
    for (const sgn of [-1, 1]) {
      for (const side of [-1, 1]) {
        c.save();
        c.beginPath();
        c.moveTo(side * 40, sgn * 96);
        c.lineTo(side * 66, sgn * 90);
        c.lineTo(side * 61, sgn * 126);
        c.quadraticCurveTo(side * 54, sgn * 130, side * 46, sgn * 126);
        c.lineTo(side * 42, sgn * 108);
        c.closePath();
        c.fillStyle = linearGrad(c, side * 40, sgn * 92, side * 66, sgn * 128, [
          [0, "#454644"],
          [0.35, "#C8C7C2"],
          [0.7, "#343536"],
          [1, "#121314"]
        ]);
        c.fill();
        c.strokeStyle = "rgba(245,244,240,0.46)";
        c.lineWidth = 1;
        c.stroke();
        c.restore();
      }
      roundPath(c, -41, sgn < 0 ? -121 : 108, 82, 13, 3);
      c.fillStyle = linearGrad(c, -41, 0, 41, 0, [[0, "#101012"], [0.3, "#242527"], [0.7, "#191A1C"], [1, "#09090B"]]);
      c.fill();
      c.strokeStyle = "rgba(180,180,176,0.18)";
      c.lineWidth = 0.8;
      c.stroke();
    }
    c.save();
    c.beginPath();
    c.moveTo(R_CASE - 8, -28);
    c.lineTo(R_CASE + 7, -21);
    c.lineTo(R_CASE + 7, -14);
    c.lineTo(R_CASE - 2, -14);
    c.lineTo(R_CASE - 2, 14);
    c.lineTo(R_CASE + 7, 14);
    c.lineTo(R_CASE + 7, 21);
    c.lineTo(R_CASE - 8, 28);
    c.closePath();
    c.fillStyle = linearGrad(c, R_CASE - 8, -28, R_CASE + 8, 28, [[0, "#8E8E8A"], [0.45, "#343536"], [0.75, "#C4C3BE"], [1, "#141516"]]);
    c.fill();
    c.strokeStyle = "rgba(245,244,240,0.32)";
    c.lineWidth = 0.9;
    c.stroke();
    roundPath(c, R_CASE + 1, -15, 13, 30, 3.5);
    c.fillStyle = linearGrad(c, R_CASE + 1, -15, R_CASE + 1, 15, [
      [0, "#323335"],
      [0.22, "#DFDED9"],
      [0.5, "#8A8A86"],
      [0.78, "#464749"],
      [1, "#121314"]
    ]);
    c.fill();
    c.save();
    roundPath(c, R_CASE + 1, -15, 13, 30, 3.5);
    c.clip();
    const knurlOff = mod(gearPhase * 18, 4.2);
    for (let ky = -18 + knurlOff; ky <= 18; ky += 4.2) {
      c.fillStyle = "rgba(12,12,14,0.72)";
      c.fillRect(R_CASE + 2.5, ky, 10.5, 1.5);
      c.fillStyle = "rgba(250,249,245,0.44)";
      c.fillRect(R_CASE + 2.5, ky + 1.5, 10.5, 0.8);
    }
    c.restore();
    c.fillStyle = "#B89D6C";
    c.fillRect(R_CASE + 1.2, -13, 1.8, 26);
    c.restore();
    c.save();
    c.shadowColor = "rgba(0,0,0,0.72)";
    c.shadowBlur = 24;
    c.shadowOffsetY = 10;
    c.beginPath();
    c.arc(0, 0, R_CASE, 0, TAU);
    const bezelConic = c.createConicGradient(-Math.PI * 0.75, 0, 0);
    bezelConic.addColorStop(0, "#E8E7E2");
    bezelConic.addColorStop(0.16, "#4E4F4E");
    bezelConic.addColorStop(0.32, "#222325");
    bezelConic.addColorStop(0.5, "#C9C8C3");
    bezelConic.addColorStop(0.68, "#363739");
    bezelConic.addColorStop(0.84, "#6E6E6B");
    bezelConic.addColorStop(1, "#E8E7E2");
    c.fillStyle = bezelConic;
    c.fill();
    c.restore();
    c.beginPath();
    c.arc(0, 0, R_CASE - 0.6, 0, TAU);
    c.strokeStyle = "rgba(255,254,250,0.40)";
    c.lineWidth = 1.1;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, R_DIAL + 6.5, 0, TAU);
    c.strokeStyle = "rgba(10,10,12,0.88)";
    c.lineWidth = 1.8;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, R_DIAL + 5.2, 0, TAU);
    c.strokeStyle = "rgba(236,235,230,0.48)";
    c.lineWidth = 1;
    c.stroke();
    if (!mini) {
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + Math.PI / 6;
        drawBluedScrew(c, Math.cos(a) * (R_CASE - 5.2), Math.sin(a) * (R_CASE - 5.2), 2.5, a + Math.PI / 2, true);
      }
    }
    c.save();
    c.beginPath();
    c.arc(0, 0, R_DIAL + 4.5, 0, TAU);
    c.fillStyle = linearGrad(c, -R_DIAL, -R_DIAL, R_DIAL, R_DIAL, [[0, "#232426"], [0.5, "#111214"], [1, "#2E2F32"]]);
    c.fill();
    c.beginPath();
    c.arc(0, 0, R_DIAL, 0, TAU);
    c.clip();
    c.fillStyle = linearGrad(c, 0, -R_DIAL, 0, R_DIAL, [[0, "#131416"], [0.55, "#0B0B0D"], [1, "#060607"]]);
    c.fillRect(-R_DIAL, -R_DIAL, R_DIAL * 2, R_DIAL * 2);
    if (!mini) {
      c.save();
      c.strokeStyle = "rgba(220,218,212,0.055)";
      c.lineWidth = 0.7;
      for (let i = 0; i < PERLAGE_PTS.length; i++) {
        const [px, py] = PERLAGE_PTS[i];
        c.beginPath();
        c.arc(px, py, 7.6, 0, TAU);
        c.stroke();
      }
      c.restore();
    }
    c.save();
    c.beginPath();
    c.moveTo(-R_DIAL, -56);
    c.lineTo(R_DIAL, -56);
    c.lineTo(R_DIAL, -8);
    c.quadraticCurveTo(0, -24, -R_DIAL, -8);
    c.closePath();
    c.fillStyle = "#17181B";
    c.fill();
    c.save();
    c.clip();
    if (!mini) {
      for (let gx = -R_DIAL; gx <= R_DIAL; gx += 7) {
        c.fillStyle = linearGrad(c, gx, 0, gx + 7, 0, [[0, "rgba(255,254,250,0.05)"], [0.55, "rgba(0,0,0,0.09)"], [1, "rgba(255,254,250,0.015)"]]);
        c.fillRect(gx, -R_DIAL, 7, R_DIAL * 2);
      }
    }
    c.restore();
    c.strokeStyle = "rgba(225,224,218,0.24)";
    c.lineWidth = 0.9;
    c.stroke();
    c.restore();
    const ang1 = gearPhase * 0.95;
    const ang3 = -ang1 * (36 / 26) + 0.14;
    const ang4 = -ang3 * (26 / 22) + 0.11;
    const ang5 = -ang4 * (22 / 20) + 0.16;
    function drawPrecisionWheel(wx, wy, teeth, rPitch, ang, style, spokes = 5, withChatonScrews = false) {
      const m = 1.9;
      const rOut = rPitch + 0.85 * m;
      const rIn = rPitch - 0.95 * m;
      c.save();
      c.translate(wx, wy);
      c.save();
      c.shadowColor = "rgba(0,0,0,0.75)";
      c.shadowBlur = 7;
      c.shadowOffsetY = 3;
      c.rotate(ang);
      traceGear(c, rOut, rIn, teeth);
      if (style === "gold") {
        c.fillStyle = linearGrad(c, -rOut, -rOut, rOut, rOut, [[0, "#EFE4CB"], [0.35, "#C8AF80"], [0.72, "#8F754A"], [1, "#4C3D24"]]);
      } else if (style === "rose") {
        c.fillStyle = linearGrad(c, -rOut, -rOut, rOut, rOut, [[0, "#E3D0BE"], [0.4, "#B59073"], [0.75, "#7A5B43"], [1, "#3E2C1F"]]);
      } else {
        c.fillStyle = linearGrad(c, -rOut, -rOut, rOut, rOut, [[0, "#ECEBE6"], [0.4, "#92928E"], [0.75, "#4A4B4D"], [1, "#1E1F21"]]);
      }
      c.fill();
      if (wx > 9) {
        c.shadowBlur = 0;
        const a = -0.63 - ang;
        c.strokeStyle = linearGrad(c, -rOut * cos(a), -rOut * sin(a), rOut * cos(a), rOut * sin(a), [
          [0, "#9f7b44"],
          [0.32, "#ffeaa2"],
          [0.47, "#fffbe9"],
          [0.67, "#d7b16a"],
          [1, "#fff1bc"]
        ]);
        c.lineWidth = 1.13;
        c.stroke();
      }
      c.restore();
      c.save();
      c.rotate(ang);
      c.beginPath();
      c.arc(0, 0, rIn * 0.9, 0, TAU);
      c.strokeStyle = style === "steel" ? "rgba(255,255,255,0.38)" : "rgba(250,244,230,0.40)";
      c.lineWidth = 0.85;
      c.stroke();
      c.beginPath();
      c.arc(0, 0, rIn * 0.77, 0, TAU);
      c.fillStyle = "rgba(8,8,10,0.88)";
      c.fill();
      c.strokeStyle = "rgba(0,0,0,0.68)";
      c.lineWidth = 1.1;
      c.stroke();
      for (let s = 0; s < spokes; s++) {
        const a = s / spokes * TAU;
        c.save();
        c.rotate(a);
        c.beginPath();
        c.moveTo(4, -2.4);
        c.lineTo(rIn * 0.79, -1.4);
        c.lineTo(rIn * 0.79, 1.4);
        c.lineTo(4, 2.4);
        c.closePath();
        c.fillStyle = style === "gold" ? "#eec989" : style === "rose" ? "#e19c71" : "#c4c4c0";
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.30)";
        c.lineWidth = 0.5;
        c.stroke();
        c.restore();
      }
      traceGear(c, Math.min(9.5, rIn * 0.34), Math.min(7.2, rIn * 0.25), 10);
      c.fillStyle = linearGrad(c, -8, -8, 8, 8, [[0, "#EAE9E4"], [0.5, "#686865"], [1, "#202123"]]);
      c.fill();
      c.restore();
      drawRubyChaton(c, 0, 0, Math.max(3.2, rPitch * 0.16), withChatonScrews && !mini);
      c.restore();
    }
    drawPrecisionWheel(0, 0, 28, 26.6, gearPhase * 0.55, "rose", 5, false);
    c.save();
    c.translate(-36, -34);
    c.save();
    c.shadowColor = "rgba(0,0,0,0.78)";
    c.shadowBlur = 9;
    c.shadowOffsetY = 4;
    c.rotate(ang1);
    traceGear(c, 34.2 + 1.6, 34.2 - 1.8, 36);
    c.fillStyle = linearGrad(c, -36, -36, 36, 36, [[0, "#EFE4CB"], [0.4, "#C4A878"], [0.75, "#8A7045"], [1, "#4A3A20"]]);
    c.fill();
    c.restore();
    c.beginPath();
    c.arc(0, 0, 29.2, 0, TAU);
    c.fillStyle = "#08080A";
    c.fill();
    c.save();
    c.rotate(ang1 * 0.4);
    const coilTight = lerp(0.96, 1.04, powerRes);
    c.beginPath();
    for (let k = 0; k <= 170; k++) {
      const a = k * 0.17;
      const rad = (7.4 + k * 0.118) * coilTight;
      if (rad > 27.4) break;
      const mx = Math.cos(a) * rad, my = Math.sin(a) * rad;
      if (k === 0) c.moveTo(mx, my);
      else c.lineTo(mx, my);
    }
    c.strokeStyle = "#383A40";
    c.lineWidth = 1.6;
    c.stroke();
    c.strokeStyle = "rgba(196,200,208,0.52)";
    c.lineWidth = 0.58;
    c.stroke();
    c.restore();
    c.save();
    c.rotate(ang1);
    for (let s = 0; s < 3; s++) {
      const a = s / 3 * TAU;
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(8, -4.5);
      c.lineTo(29.5, -2.5);
      c.lineTo(29.5, 2.5);
      c.lineTo(8, 4.5);
      c.closePath();
      c.fillStyle = linearGrad(c, 8, -4, 30, 4, [[0, "#E2E1DC"], [0.5, "#8E8E8A"], [1, "#444547"]]);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.34)";
      c.lineWidth = 0.5;
      c.stroke();
      c.restore();
    }
    c.restore();
    c.beginPath();
    c.arc(0, 0, 9.5, 0, TAU);
    const sunG = c.createConicGradient(ang1, 0, 0);
    sunG.addColorStop(0, "#EBEAE5");
    sunG.addColorStop(0.25, "#48494B");
    sunG.addColorStop(0.5, "#D4D3CE");
    sunG.addColorStop(0.75, "#2E2F31");
    sunG.addColorStop(1, "#EBEAE5");
    c.fillStyle = sunG;
    c.fill();
    drawBluedScrew(c, 0, 0, 4.6, ang1 + 0.5, false);
    c.restore();
    c.save();
    c.translate(-68, -50);
    c.rotate(-1.05 + Math.sin(gearPhase * 36) * 0.05);
    c.fillStyle = linearGrad(c, -10, -4, 10, 6, [[0, "#EBEAE5"], [0.6, "#8F8F8B"], [1, "#444547"]]);
    c.beginPath();
    c.moveTo(-11, 2);
    c.quadraticCurveTo(0, -3.5, 9, 2.5);
    c.lineTo(7, 5.5);
    c.lineTo(-9, 4.5);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.40)";
    c.lineWidth = 0.5;
    c.stroke();
    drawBluedScrew(c, 4.5, 2.5, 1.9, 0.9, false);
    c.restore();
    drawPrecisionWheel(22, -23.5, 26, 24.7, ang3, "gold", 5, true);
    drawPrecisionWheel(67.6, -22.6, 22, 20.9, ang4, "steel", 6, false);
    drawPrecisionWheel(55.5, 15.4, 20, 19, ang5, "rose", 4, false);
    c.save();
    c.translate(-58, 18);
    const escStep = Math.floor(lt * 8) * (TAU / 15) + smoothstep(0, 0.25, mod(lt * 8, 1)) * (TAU / 15);
    const escAng = rewinding > 0.05 ? gearPhase * 4.2 : escStep;
    c.save();
    c.rotate(escAng);
    traceEscapeWheel(c, 19.2, 14.5, 15);
    c.fillStyle = linearGrad(c, -19, -19, 19, 19, [[0, "#EADDC2"], [0.5, "#B29460"], [1, "#584526"]]);
    c.fill();
    c.beginPath();
    c.arc(0, 0, 12.2, 0, TAU);
    c.fillStyle = "#09090B";
    c.fill();
    c.strokeStyle = "#BDA270";
    c.lineWidth = 1.8;
    for (let s = 0; s < 3; s++) {
      const a = s / 3 * TAU;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * 12.6, Math.sin(a) * 12.6);
      c.stroke();
    }
    c.restore();
    drawRubyChaton(c, 0, 0, 3, false);
    c.restore();
    c.save();
    c.translate(-37, 29);
    c.rotate(0.45 + Math.sin(lt * 34) * 0.14);
    c.strokeStyle = "#D8D7D2";
    c.lineWidth = 2;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-10, -7);
    c.lineTo(0, 0);
    c.lineTo(-10, 7);
    c.stroke();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(13, 0);
    c.stroke();
    c.fillStyle = "#871C34";
    c.fillRect(-12, -8.5, 3.6, 2.4);
    c.fillRect(-12, 6.1, 3.6, 2.4);
    c.beginPath();
    c.arc(0, 0, 2.4, 0, TAU);
    c.fillStyle = "#C8C7C2";
    c.fill();
    c.restore();
    c.save();
    c.translate(0, -68);
    c.strokeStyle = "rgba(225,224,218,0.22)";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, 18, 22, -Math.PI * 0.78, -Math.PI * 0.22);
    c.stroke();
    c.strokeStyle = "#BEA372";
    c.lineWidth = 1.3;
    for (let i = 0; i <= 4; i++) {
      const a = lerp(-Math.PI * 0.78, -Math.PI * 0.22, i / 4);
      c.beginPath();
      c.moveTo(Math.cos(a) * 18.5, 18 + Math.sin(a) * 18.5);
      c.lineTo(Math.cos(a) * 24.5, 18 + Math.sin(a) * 24.5);
      c.stroke();
    }
    const prAng = lerp(-Math.PI * 0.76, -Math.PI * 0.24, powerRes);
    c.strokeStyle = "#ECEAE4";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 18);
    c.lineTo(Math.cos(prAng) * 21, 18 + Math.sin(prAng) * 21);
    c.stroke();
    c.beginPath();
    c.arc(0, 18, 2.4, 0, TAU);
    c.fillStyle = "#C4A978";
    c.fill();
    c.restore();
    c.save();
    c.shadowColor = "rgba(0,0,0,0.82)";
    c.shadowBlur = 10;
    c.shadowOffsetY = 4;
    c.beginPath();
    c.moveTo(-88, -16);
    c.quadraticCurveTo(-48, -4, 0, -9);
    c.quadraticCurveTo(44, -14, 88, 6);
    c.lineTo(84, 18);
    c.quadraticCurveTo(40, 2, 0, 9);
    c.quadraticCurveTo(-44, 12, -85, -2);
    c.closePath();
    c.fillStyle = linearGrad(c, -88, -14, 88, 16, [
      [0, "#2F3032"],
      [0.22, "#57585A"],
      [0.5, "#202123"],
      [0.78, "#464749"],
      [1, "#1E1F21"]
    ]);
    c.fill();
    c.restore();
    c.save();
    c.beginPath();
    c.moveTo(-88, -16);
    c.quadraticCurveTo(-48, -4, 0, -9);
    c.quadraticCurveTo(44, -14, 88, 6);
    c.lineTo(84, 18);
    c.quadraticCurveTo(40, 2, 0, 9);
    c.quadraticCurveTo(-44, 12, -85, -2);
    c.closePath();
    c.save();
    c.clip();
    if (!mini) {
      for (let gx = -90; gx <= 90; gx += 5.5) {
        c.fillStyle = linearGrad(c, gx, -18, gx + 5.5, 18, [[0, "rgba(255,254,250,0.08)"], [0.5, "rgba(0,0,0,0.12)"], [1, "rgba(255,254,250,0.02)"]]);
        c.fillRect(gx, -22, 5.5, 44);
      }
    }
    c.restore();
    c.strokeStyle = "rgba(240,239,234,0.52)";
    c.lineWidth = 1.05;
    c.stroke();
    c.restore();
    for (const [sx, sy, sa] of [[-74, -8, 0.4], [-42, 2, 1.1], [44, -2, -0.5], [75, 11, 0.8], [-52, -52, 0.3], [52, -52, -0.4]]) {
      drawBluedScrew(c, sx, sy, 2.7, sa, true);
    }
    c.save();
    c.translate(0, 42);
    c.beginPath();
    c.arc(0, 0, 35.5, 0, TAU);
    c.fillStyle = "rgba(6,6,8,0.94)";
    c.fill();
    c.strokeStyle = linearGrad(c, -35, -35, 35, 35, [[0, "#EBEAE5"], [0.5, "#4A4B4D"], [1, "#C4C3BE"]]);
    c.lineWidth = 2.4;
    c.stroke();
    if (!mini) {
      c.strokeStyle = "rgba(225,224,218,0.24)";
      c.lineWidth = 0.7;
      for (let i = 0; i < 30; i++) {
        const a = i / 30 * TAU;
        const r0 = i % 5 === 0 ? 31.2 : 32.5;
        c.beginPath();
        c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        c.lineTo(Math.cos(a) * 34.2, Math.sin(a) * 34.2);
        c.stroke();
      }
    }
    c.save();
    c.rotate(gearPhase * 1.45);
    c.strokeStyle = "#8C8C88";
    c.lineWidth = 2.1;
    c.beginPath();
    c.arc(0, 0, 30.2, 0, TAU);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU - Math.PI / 2;
      c.save();
      c.rotate(a);
      c.fillStyle = linearGrad(c, 0, -2, 30, 2, [[0, "#E4E3DE"], [1, "#636466"]]);
      c.beginPath();
      c.moveTo(7, -2.1);
      c.lineTo(30, -1.2);
      c.lineTo(30, 1.2);
      c.lineTo(7, 2.1);
      c.closePath();
      c.fill();
      c.fillStyle = "#C4A978";
      c.beginPath();
      c.arc(28.2, 0, 1.35, 0, TAU);
      c.fill();
      c.restore();
    }
    c.restore();
    c.save();
    const hairSc = 1 + balOsc * 0.085;
    c.scale(hairSc, hairSc);
    c.beginPath();
    for (let k = 0; k <= 165; k++) {
      const a = k * 0.22;
      const rad = 4.2 + k * 0.112;
      const hx = Math.cos(a) * rad, hy = Math.sin(a) * rad;
      if (k === 0) c.moveTo(hx, hy);
      else c.lineTo(hx, hy);
    }
    c.strokeStyle = "#5B6D82";
    c.lineWidth = 1.05;
    c.stroke();
    c.strokeStyle = "rgba(218,226,236,0.68)";
    c.lineWidth = 0.45;
    c.stroke();
    c.restore();
    c.save();
    c.rotate(balOsc);
    c.strokeStyle = linearGrad(c, -24, -24, 24, 24, [[0, "#EFE4CB"], [0.5, "#C2A674"], [1, "#6E5835"]]);
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 24.5, 0, TAU);
    c.stroke();
    c.lineWidth = 1.9;
    c.beginPath();
    c.moveTo(-24.5, 0);
    c.lineTo(24.5, 0);
    c.stroke();
    if (!mini) {
      for (let w = 0; w < 12; w++) {
        const a = w / 12 * TAU;
        c.fillStyle = w % 3 === 0 ? "#F2E9D6" : "#B89B68";
        c.beginPath();
        c.arc(Math.cos(a) * 26.8, Math.sin(a) * 26.8, w % 3 === 0 ? 1.5 : 1.05, 0, TAU);
        c.fill();
      }
    }
    c.restore();
    c.save();
    c.shadowColor = "rgba(0,0,0,0.85)";
    c.shadowBlur = 7;
    c.shadowOffsetY = 3;
    c.beginPath();
    c.moveTo(-38, -2.6);
    c.lineTo(-10, -2.6);
    c.arc(0, 0, 10.2, Math.PI, 0, false);
    c.lineTo(38, -2.6);
    c.lineTo(38, 2.6);
    c.lineTo(10, 2.6);
    c.arc(0, 0, 10.2, 0, Math.PI, false);
    c.lineTo(-38, 2.6);
    c.closePath();
    c.fillStyle = linearGrad(c, -38, -4, 38, 4, [[0, "#626365"], [0.28, "#EBEAE5"], [0.5, "#8F8F8B"], [0.75, "#D8D7D2"], [1, "#444547"]]);
    c.fill();
    c.restore();
    drawBluedScrew(c, -34, 0, 2.4, 0.6, true);
    drawBluedScrew(c, 34, 0, 2.4, -0.6, true);
    c.strokeStyle = "#CEB484";
    c.lineWidth = 1.15;
    c.beginPath();
    c.arc(0, 0, 7.6, -Math.PI * 0.78, Math.PI * 0.78);
    c.stroke();
    drawRubyChaton(c, 0, 0, 5.1, false);
    c.restore();
    c.beginPath();
    c.arc(0, 0, R_DIAL - 2.2, 0, TAU);
    c.strokeStyle = "rgba(210,208,202,0.18)";
    c.lineWidth = 0.8;
    c.stroke();
    if (!mini) {
      for (let i = 0; i < 60; i++) {
        if (i % 5 === 0) continue;
        const a = -Math.PI / 2 + i / 60 * TAU;
        c.strokeStyle = "rgba(215,213,208,0.30)";
        c.lineWidth = 0.75;
        c.beginPath();
        c.moveTo(Math.cos(a) * (R_DIAL - 5.5), Math.sin(a) * (R_DIAL - 5.5));
        c.lineTo(Math.cos(a) * (R_DIAL - 1.2), Math.sin(a) * (R_DIAL - 1.2));
        c.stroke();
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i / 12 * TAU;
      const isQ = i % 3 === 0;
      const bw = isQ ? 4.8 : 2.8, bh = isQ ? 12.5 : 8.2;
      c.save();
      c.rotate(a + Math.PI / 2);
      c.shadowColor = "rgba(0,0,0,0.75)";
      c.shadowBlur = 4;
      c.shadowOffsetY = 2;
      c.fillStyle = isQ ? "#EFE4CC" : "#ECEBE6";
      c.fillRect(-bw / 2, -(R_DIAL - 2), bw / 2, bh);
      c.fillStyle = isQ ? "#9C8256" : "#646567";
      c.fillRect(0, -(R_DIAL - 2), bw / 2, bh);
      c.shadowBlur = 0;
      if (isQ) {
        c.fillStyle = "#F7F4EC";
        c.fillRect(-0.85, -(R_DIAL - 4.2), 1.7, bh - 4.5);
      }
      c.restore();
    }
    const light = linearGrad(c, -87, 4, 89, -12, [[0, "#03050a6b"], [0.49, "#03050a77"], [0.62, "#03050a38"], [0.895, "#03050a20"], [1, "#03050a50"]]);
    dot(c, 0, 0, R_DIAL - 10, light);
    const now = minutesAt(8, p);
    const hAng = -Math.PI / 2 + now / 720 * TAU;
    const mAng = -Math.PI / 2 + now / 60 * TAU;
    for (const [ang, len, wid] of [[hAng, 61, 12.2], [mAng, 90, 9.6]]) {
      c.save();
      c.rotate(ang + Math.PI / 2);
      c.shadowColor = "rgba(0,0,0,0.78)";
      c.shadowBlur = 9;
      c.shadowOffsetY = 5;
      poly(c, [[0, -len - 2], [-wid * 0.64, -12], [0, 18], [wid * 0.64, -12]], "#0e0c08");
      c.fillStyle = linearGrad(c, -wid / 2, -len, 0, 14, [[0, "#FAF9F5"], [0.65, "#DCDAD4"], [1, "#8C8C88"]]);
      c.beginPath();
      c.moveTo(0, -len);
      c.lineTo(-wid / 2, -12);
      c.lineTo(0, 16);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = linearGrad(c, 0, -len, wid / 2, 14, [[0, "#fff5de"], [0.55, "#e9b962"], [1, "#ab6c32"]]);
      c.beginPath();
      c.moveTo(0, -len);
      c.lineTo(wid / 2, -12);
      c.lineTo(0, 16);
      c.closePath();
      c.fill();
      c.fillStyle = "#faf2ca";
      c.beginPath();
      c.moveTo(0, -len * 0.54);
      c.lineTo(-wid * 0.2, -14);
      c.lineTo(wid * 0.2, -14);
      c.closePath();
      c.fill();
      c.fillStyle = "#F6F2E8";
      c.beginPath();
      c.moveTo(0, -len + 4);
      c.lineTo(-1.4, -len * 0.58);
      c.lineTo(1.4, -len * 0.58);
      c.closePath();
      c.fill();
      c.restore();
    }
    const sAng = -Math.PI / 2 + gearPhase * 2.25;
    c.save();
    c.rotate(sAng + Math.PI / 2);
    c.shadowColor = "rgba(0,0,0,0.70)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 3;
    c.strokeStyle = "#D1B98C";
    c.lineWidth = 1.4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0, 22);
    c.lineTo(0, -90);
    c.stroke();
    c.strokeStyle = "#9E262E";
    c.lineWidth = 1.85;
    c.beginPath();
    c.moveTo(0, -76);
    c.lineTo(0, -90);
    c.stroke();
    c.strokeStyle = "#C8B084";
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(0, 25, 4.2, 0, TAU);
    c.stroke();
    c.restore();
    c.beginPath();
    c.arc(0, 0, 7.6, 0, TAU);
    c.fillStyle = linearGrad(c, -7, -7, 7, 7, [[0, "#FAF9F5"], [0.5, "#8A8A86"], [1, "#222325"]]);
    c.fill();
    c.beginPath();
    c.arc(0, 0, 3.8, 0, TAU);
    c.fillStyle = "#7A192E";
    c.fill();
    c.beginPath();
    c.arc(-1.1, -1.1, 1.15, 0, TAU);
    c.fillStyle = "#F5DCE2";
    c.fill();
    const domeG = linearGrad(c, -R_DIAL, -R_DIAL, R_DIAL * 0.45, R_DIAL * 0.45, [
      [0, "rgba(255,254,250,0.10)"],
      [0.34, "rgba(255,255,255,0.02)"],
      [0.58, "rgba(255,255,255,0)"],
      [1, "rgba(255,255,255,0)"]
    ]);
    c.fillStyle = domeG;
    c.fillRect(-R_DIAL, -R_DIAL, R_DIAL * 2, R_DIAL * 2);
    c.strokeStyle = "rgba(250,249,245,0.20)";
    c.lineWidth = 2;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, 0, R_DIAL - 4.5, -Math.PI * 0.86, -Math.PI * 0.56);
    c.stroke();
    c.restore();
    c.restore();
  }
  const isDark = (i) => cfg.dark.includes(i);
  function minutesAt(i, p) {
    if (i === 8) return 630 + 27 * (0.23 * p + 0.77 * S(0.04, 0.9, p));
    if (i === 9) return 657 + S(0.03, 0.251, p) + S(0.326, 0.476, p) + S(0.49, 0.609, p);
    return 0;
  }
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
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 8;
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
        drawCL09_Tourbillon(c, p * BAR);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
