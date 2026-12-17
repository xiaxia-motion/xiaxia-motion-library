// 翻转沙漏 · 夏夏的AI灵感
// drawClock(canvas, position, { labels: true, transparent: false })
// position 取 0 到 1，表示这一款时钟的动画进度。读数按演示设计变化。
(() => {
  const cfg = { "names": { "6": "翻转沙漏" }, "dark": [7], "colors": { "7": ["#246167", "#05262e"] }, "at": { "7": 26.133333333333333, "8": 30.133333333333333 } };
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
  const SAND_GRAINS = Array.from({ length: 650 }, (_, i) => {
    const palette = ["#FAF6EE", "#EFE4D0", "#E0CCA9", "#C7AC82", "#A6885E", "#7C6342", "#5A462E"];
    return {
      x: (hash1(i * 17.3 + 1.1) - 0.5) * 124,
      y: hash1(i * 23.7 + 2.9) * 86,
      r: 0.26 + hash1(i * 31.1 + 5.3) * 0.4,
      col: palette[Math.floor(hash1(i * 41.9 + 7.7) * palette.length)],
      al: 0.22 + hash1(i * 53.3 + 9.1) * 0.34
    };
  });
  const X = CX;
  const Y = 500;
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
  function drawCL08_FlipHourglass(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const p = clamp(lt / BAR);
    let rot = 0, liftY = 0, topFill = 0.82, botFill = 0.18, pouring = true;
    if (p < 0.42) {
      const u = easeInOutCubic(p / 0.42);
      topFill = lerp(0.82, 0.14, u);
      botFill = 1 - topFill;
    } else if (p < 0.68) {
      const u = (p - 0.42) / 0.26;
      rot = easeInOutCubic(u) * Math.PI;
      liftY = -Math.sin(u * Math.PI) * 18;
      topFill = 0.14;
      botFill = 0.86;
      pouring = false;
    } else {
      const dt = (p - 0.68) * BAR;
      rot = Math.PI + Math.sin(dt * 28) * Math.exp(-dt * 11) * 0.085;
      const u = easeInOutCubic(clamp((p - 0.68) / 0.32));
      botFill = lerp(0.86, 0.24, u);
      topFill = 1 - botFill;
      pouring = true;
    }
    const H_HALF = 96, W_BULB = 64, NECK = 6.2;
    const flipBlend = smoothstep(0.45, 0.66, p);
    c.save();
    const airRatio = clamp(-liftY / 18);
    const cosVis = 0.45 + 0.55 * Math.abs(Math.cos(rot));
    c.save();
    const shR = lerp(84, 58, airRatio) * cosVis;
    const shG = c.createRadialGradient(0, H_HALF + 20, 8, 0, H_HALF + 20, shR);
    shG.addColorStop(0, `rgba(28,25,23,${0.26 * (1 - 0.52 * airRatio)})`);
    shG.addColorStop(0.55, `rgba(28,25,23,${0.1 * (1 - 0.48 * airRatio)})`);
    shG.addColorStop(1, "rgba(28,25,23,0)");
    c.fillStyle = shG;
    c.beginPath();
    c.ellipse(0, H_HALF + 20, shR, lerp(13, 8, airRatio), 0, 0, TAU);
    c.fill();
    if (airRatio < 0.4) {
      c.fillStyle = `rgba(182,152,108,${0.12 * (1 - airRatio * 2.5)})`;
      c.beginPath();
      c.ellipse(-6, H_HALF + 19, 34, 5.5, 0, 0, TAU);
      c.fill();
    }
    c.restore();
    c.translate(0, liftY);
    c.rotate(rot);
    c.fillStyle = linearGrad(c, -2.5, 0, 2.5, 0, [[0, "#3C3022"], [0.5, "#968062"], [1, "#2B2117"]]);
    c.fillRect(-2.2, -H_HALF + 8, 4.4, (H_HALF - 8) * 2);
    function traceBulb(ctx2, inset = 0) {
      const wb = W_BULB - inset;
      const nk = Math.max(2.6, NECK - inset * 0.52);
      const hh = H_HALF - 14 - inset * 0.5;
      ctx2.beginPath();
      ctx2.moveTo(-wb, -hh);
      ctx2.bezierCurveTo(-wb, -26, -nk, -15, -nk, 0);
      ctx2.bezierCurveTo(-nk, 15, -wb, 26, -wb, hh);
      ctx2.lineTo(wb, hh);
      ctx2.bezierCurveTo(wb, 26, nk, 15, nk, 0);
      ctx2.bezierCurveTo(nk, -15, wb, -26, wb, -hh);
      ctx2.closePath();
    }
    c.save();
    traceBulb(c, 0);
    const glassOut = linearGrad(c, -W_BULB, 0, W_BULB, 0, [
      [0, "rgba(188,186,182,0.44)"],
      [0.14, "rgba(255,255,255,0.86)"],
      [0.48, "rgba(250,249,246,0.34)"],
      [0.85, "rgba(208,205,198,0.40)"],
      [1, "rgba(110,108,104,0.44)"]
    ]);
    c.fillStyle = glassOut;
    c.fill();
    c.restore();
    c.save();
    traceBulb(c, 3.4);
    const cavityBg = linearGrad(c, -W_BULB, 0, W_BULB, 0, [
      [0, "rgba(242,240,236,0.58)"],
      [0.32, "rgba(255,255,254,0.78)"],
      [0.78, "rgba(232,229,224,0.48)"],
      [1, "rgba(156,152,146,0.36)"]
    ]);
    c.fillStyle = cavityBg;
    c.fill();
    c.clip();
    const innerBase = H_HALF - 15.5;
    function drawChamberSand(dir, fill, isConeMode) {
      const sandH = fill * 72;
      if (sandH <= 0.8) return;
      const yBase = dir * innerBase;
      c.save();
      c.beginPath();
      if (!isConeMode) {
        const yEdge = dir * sandH;
        const dip = (pouring ? 10.5 : 4.5) * Math.min(1, fill * 1.6);
        const yCenter = dir * Math.max(0, sandH - dip);
        c.moveTo(-W_BULB, yEdge);
        c.quadraticCurveTo(0, yCenter, W_BULB, yEdge);
        c.lineTo(W_BULB, 0);
        c.lineTo(-W_BULB, 0);
        c.closePath();
      } else {
        const conePeak = dir * Math.max(2, innerBase - sandH - 9 * Math.min(1, fill * 1.4));
        const coneRim = dir * Math.min(innerBase - 1, innerBase - sandH + 14 * Math.min(1, fill * 1.3));
        c.moveTo(-W_BULB, yBase);
        c.lineTo(-W_BULB, coneRim);
        c.quadraticCurveTo(-18, coneRim - dir * 7, 0, conePeak);
        c.quadraticCurveTo(18, coneRim - dir * 7, W_BULB, coneRim);
        c.lineTo(W_BULB, yBase);
        c.closePath();
      }
      const lx0 = flipped ? W_BULB * 0.85 : -W_BULB * 0.85;
      const lx1 = -lx0;
      const sg = linearGrad(c, lx0, 0, lx1, 0, [
        [0, "#d88721"],
        [0.24, "#ffeaaa"],
        [0.52, "#ffc551"],
        [0.8, "#ea8e28"],
        [1, "#78370c"]
      ]);
      c.fillStyle = sg;
      c.fill();
      c.save();
      c.clip();
      if (isConeMode) {
        const litLeft = !flipped;
        const leftG = linearGrad(c, litLeft ? -W_BULB : W_BULB, yBase - dir * sandH, 0, yBase, [
          [0, "rgba(255,252,245,0.48)"],
          [0.6, "rgba(241,230,210,0.14)"],
          [1, "rgba(255,255,255,0)"]
        ]);
        c.fillStyle = leftG;
        c.fillRect(litLeft ? -W_BULB : 0, Math.min(0, yBase), W_BULB, Math.abs(yBase));
        const rightG = linearGrad(c, 0, yBase - dir * sandH, litLeft ? W_BULB : -W_BULB, yBase, [
          [0, "rgba(72,56,36,0.10)"],
          [1, "rgba(46,35,22,0.38)"]
        ]);
        c.fillStyle = rightG;
        c.fillRect(litLeft ? 0 : -W_BULB, Math.min(0, yBase), W_BULB, Math.abs(yBase));
      } else {
        const yLip = dir * sandH;
        c.fillStyle = "rgba(255,252,245,0.46)";
        c.beginPath();
        c.ellipse(0, yLip, W_BULB * 0.82, 5.2, 0, 0, TAU);
        c.fill();
        c.fillStyle = "rgba(92,72,48,0.22)";
        c.beginPath();
        c.ellipse(flipped ? -4 : 4, yLip - dir * 1.5, W_BULB * 0.62, 3.2, 0, 0, TAU);
        c.fill();
      }
      if (!mini) {
        const drainShift = isConeMode ? 0 : (1 - fill) * 32;
        for (let i = 0; i < SAND_GRAINS.length; i++) {
          const g = SAND_GRAINS[i];
          const gyLocal = mod(g.y + drainShift, 84);
          const py = dir < 0 ? -gyLocal : isConeMode ? innerBase - gyLocal : gyLocal;
          c.globalAlpha = g.al;
          c.fillStyle = g.col;
          c.beginPath();
          c.arc(g.x, py, g.r, 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      const ao = linearGrad(c, -W_BULB, 0, W_BULB, 0, [
        [0, "rgba(54,42,26,0.28)"],
        [0.14, "rgba(54,42,26,0)"],
        [0.84, "rgba(54,42,26,0)"],
        [1, "rgba(54,42,26,0.36)"]
      ]);
      c.fillStyle = ao;
      c.fillRect(-W_BULB, Math.min(0, yBase), W_BULB * 2, Math.abs(yBase));
      c.restore();
      c.restore();
    }
    const flipped = flipBlend >= 0.5;
    drawChamberSand(-1, topFill, flipped);
    drawChamberSand(1, botFill, !flipped);
    if (pouring) {
      const targetDir = flipped ? -1 : 1;
      const targetFill = flipped ? topFill : botFill;
      const apexY = targetDir * Math.max(6, innerBase - targetFill * 72 - 8 * Math.min(1, targetFill * 1.4));
      c.strokeStyle = "rgba(176,149,108,0.92)";
      c.lineWidth = 2.4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, -targetDir * 4.5);
      c.lineTo(0, apexY);
      c.stroke();
      c.strokeStyle = "rgba(252,248,240,0.90)";
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(flipped ? 0.45 : -0.45, -targetDir * 4);
      c.lineTo(flipped ? 0.45 : -0.45, apexY);
      c.stroke();
      const cnt = mini ? 8 : 24;
      for (let i = 0; i < cnt; i++) {
        const gp = (lt * (4.4 + i % 3 * 0.7) + i / cnt) % 1;
        const gy = lerp(0, apexY, gp);
        const gx = (hash1(i * 13.7 + Math.floor(lt * 12) * 0.01) - 0.5) * 2.4;
        c.fillStyle = i % 3 === 0 ? "#ffedb9" : "#ffba47";
        c.beginPath();
        c.arc(gx, gy, i % 3 === 0 ? 0.68 : 0.46, 0, TAU);
        c.fill();
      }
      if (!mini) {
        for (let i = 0; i < 9; i++) {
          const sp = (lt * 5.6 + i * 0.111) % 1;
          const sx = (hash1(i * 19.1) - 0.5) * 14 * sp;
          const sy = apexY - targetDir * (Math.sin(sp * Math.PI) * 4.8 - sp * 4);
          c.fillStyle = `rgba(250,245,235,${(1 - sp) * 0.78})`;
          c.beginPath();
          c.arc(sx, sy, 0.55, 0, TAU);
          c.fill();
        }
      }
    }
    c.save();
    for (const sgn of [-1, 1]) {
      c.strokeStyle = "rgba(255,255,255,0.74)";
      c.lineWidth = 6.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-W_BULB + 12, sgn * (H_HALF - 26));
      c.bezierCurveTo(-W_BULB + 11, sgn * 48, -W_BULB + 22, sgn * 24, -NECK - 7, sgn * 11);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.95)";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-W_BULB + 7, sgn * (H_HALF - 28));
      c.bezierCurveTo(-W_BULB + 6, sgn * 46, -W_BULB + 16, sgn * 22, -NECK - 4, sgn * 10);
      c.stroke();
      c.strokeStyle = "rgba(224,208,182,0.36)";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(W_BULB - 9, sgn * (H_HALF - 30));
      c.bezierCurveTo(W_BULB - 9, sgn * 46, W_BULB - 18, sgn * 24, NECK + 6, sgn * 12);
      c.stroke();
    }
    c.strokeStyle = "rgba(255,255,255,0.82)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(0, 0, NECK + 1.2, 2.2, 0, 0, TAU);
    c.stroke();
    c.restore();
    c.restore();
    traceBulb(c, 0);
    c.strokeStyle = "rgba(82,80,76,0.42)";
    c.lineWidth = 1.5;
    c.stroke();
    traceBulb(c, 3.2);
    c.strokeStyle = "rgba(255,255,255,0.58)";
    c.lineWidth = 0.9;
    c.stroke();
    for (const rx of [-74, 74]) {
      c.fillStyle = linearGrad(c, rx - 3.6, 0, rx + 3.6, 0, [
        [0, "#3D3122"],
        [0.22, "#9A8466"],
        [0.46, "#EFE8DC"],
        [0.68, "#C0AA8B"],
        [0.88, "#6B5941"],
        [1, "#2B2217"]
      ]);
      c.fillRect(rx - 3.2, -H_HALF + 8, 6.4, (H_HALF - 8) * 2);
      for (const cy of [-H_HALF + 20, -H_HALF + 28, H_HALF - 28, H_HALF - 20]) {
        roundPath(c, rx - 5.2, cy - 2.3, 10.4, 4.6, 2.3);
        c.fillStyle = linearGrad(c, rx - 5.2, 0, rx + 5.2, 0, [
          [0, "#413424"],
          [0.35, "#EFE7D9"],
          [0.7, "#B09978"],
          [1, "#2D2318"]
        ]);
        c.fill();
        c.strokeStyle = "rgba(0,0,0,0.28)";
        c.lineWidth = 0.6;
        c.stroke();
      }
      for (const sgn of [-1, 1]) {
        c.beginPath();
        c.arc(rx, sgn * (H_HALF + 3.5), 4.4, 0, TAU);
        c.fillStyle = linearGrad(c, rx - 4, sgn * H_HALF, rx + 4, sgn * (H_HALF + 6), [[0, "#F3ECE0"], [0.55, "#B39C7B"], [1, "#4A3B27"]]);
        c.fill();
      }
    }
    for (const sgn of [-1, 1]) {
      const yPlate = sgn < 0 ? -H_HALF : H_HALF - 11;
      const yWood = sgn < 0 ? -H_HALF + 11 : H_HALF - 17;
      roundPath(c, -70, yWood, 140, 6.5, 2.5);
      c.fillStyle = linearGrad(c, -70, 0, 70, 0, [
        [0, "#1D1815"],
        [0.28, "#423730"],
        [0.55, "#302722"],
        [0.82, "#211B17"],
        [1, "#14100E"]
      ]);
      c.fill();
      c.strokeStyle = "rgba(245,238,228,0.14)";
      c.lineWidth = 0.7;
      c.stroke();
      roundPath(c, -80, sgn < 0 ? yPlate + 8 : yPlate - 2.5, 160, 4.5, 2);
      c.fillStyle = linearGrad(c, -80, 0, 80, 0, [
        [0, "#52422E"],
        [0.32, "#EAE0CF"],
        [0.65, "#B09A7A"],
        [1, "#3A2E20"]
      ]);
      c.fill();
      roundPath(c, -86, yPlate, 172, 10.5, 4.5);
      c.fillStyle = linearGrad(c, -86, yPlate, 86, yPlate, [
        [0, "#4E3F2C"],
        [0.18, "#B29C7C"],
        [0.36, "#F2ECE0"],
        [0.52, "#C8B394"],
        [0.76, "#8F7A5D"],
        [0.92, "#BEA989"],
        [1, "#3B2F20"]
      ]);
      c.fill();
      c.strokeStyle = "rgba(255,252,246,0.58)";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-82, yPlate + 1.1);
      c.lineTo(82, yPlate + 1.1);
      c.stroke();
      c.strokeStyle = "rgba(30,24,16,0.48)";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-82, yPlate + 9.6);
      c.lineTo(82, yPlate + 9.6);
      c.stroke();
    }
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
  function drawClock(canvas, position, options = {}) {
    const c = canvas.getContext("2d"), i = 7;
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
        drawCL08_FlipHourglass(c, p * BAR);
      });
      if (options.labels !== false) cap(c, i, p);
    } finally {
      c.restore();
    }
  }
  window.drawClock = drawClock;
})();
