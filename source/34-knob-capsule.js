// 扭蛋机 · 10种旋钮UI · 夏夏的AI灵感 · MIT
// XiaxiaKnobs.capsule.mount(canvas, options) 绑定交互。draw 绘制数值，demo 按时间演示。
(() => {
  const cfg = { "colors": { "5": ["#e3fff7", "#64d2c9"] }, "names": { "4": "扭蛋机" }, "headY": 968, "at": { "5": 16, "6": 21 }, "turns": [[0.055, 0.25, 0, 0.43], [0.289, 0.544, 0.43, 1]], "landings": [0.711, 0.834] };
  let manual = null;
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
    let seed = 418927;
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
  function drawScrew(c, x, y, r, slotAng = 0.6, steel = true) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = steel ? linearGrad(c, -r, -r, r, r, [[0, "#EEEDE8"], [0.45, "#8A8B88"], [1, "#262729"]]) : linearGrad(c, -r, -r, r, r, [[0, "#5E7DA8"], [0.48, "#2C4263"], [1, "#121D2E"]]);
    c.fill();
    c.strokeStyle = "rgba(0,0,0,0.45)";
    c.lineWidth = 0.6;
    c.stroke();
    c.rotate(slotAng);
    c.strokeStyle = "rgba(8,8,10,0.78)";
    c.lineWidth = Math.max(0.8, r * 0.36);
    c.beginPath();
    c.moveTo(-r * 0.72, 0);
    c.lineTo(r * 0.72, 0);
    c.stroke();
    c.restore();
  }
  const X = CX;
  const Y = 481;
  const P = Math.PI;
  const S = smoothstep;
  const L = lerp;
  const Ht = springHit;
  const R = hash1;
  const cos = Math.cos;
  const sin = Math.sin;
  const { at, names } = cfg;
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
  function line(c, pts, col, l = 3, cap2 = "round") {
    if (l < 1e-3) return;
    c.save();
    c.lineCap = cap2;
    c.lineJoin = "round";
    path(c, pts);
    draw(c, null, col, l);
    c.restore();
  }
  function grad(c, x1, y1, x2, y2, ...cols) {
    return linearGrad(c, x1, y1, x2, y2, cols.map((a, i) => typeof a === "string" ? [i / (cols.length - 1), a] : a));
  }
  function con(c, x, y, a, ...cols) {
    const g = c.createConicGradient(a, x, y);
    cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
    return g;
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
  function star(c, x, y, r, f, a = 0) {
    if (r <= 0.05) return;
    place(c, x, y, r, a, () => {
      c.beginPath();
      c.moveTo(-1, 0);
      c.bezierCurveTo(-0.22, -0.1, -0.14, -0.17, 0, -1);
      c.bezierCurveTo(0.14, -0.17, 0.22, -0.1, 1, 0);
      c.bezierCurveTo(0.22, 0.1, 0.14, 0.17, 0, 1);
      c.bezierCurveTo(-0.14, 0.17, -0.22, 0.1, -1, 0);
      draw(c, f);
    });
  }
  function bg(c, i, p) {
    const arr = cfg.colors[i];
    spot(c, arr[0], arr[1]);
    backdrop(c, i, p);
    grain(c, 0.37);
  }
  function cap(c, i, p, alpha = 1) {
    if (i < 1 || i > 10 || alpha < 2e-3) return;
    const dark = isDark(i, p), fg = dark ? "#fafbfd" : "#171b26";
    const name = names[i - 1], w = 70 * name.length + 148;
    over(c, alpha, () => {
      c.translate(X - w / 2, cfg.headY + 17 * (1 - alpha));
      txt(c, nn(i), 40, 1, 69, fg, 710, "center", FONT_NUM);
      line(c, [[113, -29], [113, 29]], dark ? "#ffffff80" : "#22253066", 3);
      txt(c, name, 148, -1, 70, fg, 670, "left");
    });
  }
  const ss = (c, color, b, dy, fn, dx = 0) => {
    c.save();
    glow(c, color, b, dy, dx);
    fn();
    c.restore();
  };
  const clip = (c, x, y, w, h, r, fn) => {
    c.save();
    roundPath(c, x, y, w, h, r);
    c.clip();
    fn();
    c.restore();
  };
  const delta = (i, p) => (at[i + 1] - at[i]) * BEAT * p;
  function clipRound(c, x, y, r, fn) {
    if (r <= 0) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    fn();
    c.restore();
  }
  const shells = [
    ["#8afaff", "#00cdd8", "#027398"],
    ["#fff988", "#ffb817", "#fa7417"],
    ["#ffb7c7", "#ff6588", "#cf214b"],
    ["#c8caff", "#8e80ff", "#5044c2"],
    ["#baff9a", "#44e7a5", "#00a289"],
    ["#7aceff", "#407dff", "#2148b9"]
  ];
  function capsule(c, x, y, r, a, number2, special = false) {
    const [h, m, l] = shells[number2 % shells.length];
    place(c, x, y, r / 36, a, () => {
      dot(c, 0, 0, 36, ball(c, 0, 0, 36, h, m, l), "#681d4138", 0.9);
      clipRound(c, 0, 0, 35.8, () => {
        c.beginPath();
        c.moveTo(-39, 2);
        c.quadraticCurveTo(0, 12, 39, 2);
        c.lineTo(39, 42);
        c.lineTo(-39, 42);
        c.closePath();
        draw(c, grad(c, 0, 0, 0, 38, "#fffefa", "#fff6ee", "#d9cbdf", "#a7a6ba"));
        c.beginPath();
        c.moveTo(-36, 3);
        c.quadraticCurveTo(0, 13, 36, 3);
        draw(c, null, "#50243540", 2.1);
        c.beginPath();
        c.moveTo(-36, 1);
        c.quadraticCurveTo(0, 11, 36, 1);
        draw(c, null, "#fffff6e0", 1.5);
        if (special) {
          dot(c, 0, 3, 14.7, "#ffc025", "#fff8ce", 2.5);
          const pts = Array.from({ length: 10 }, (_, j) => zpos(0, 2.8, j % 2 ? 4.96 : 10.7, j * P / 5 - P * 0.5));
          poly(c, pts, "#ffffed");
        }
        oval(c, -14, -22, 10.5, 4.8, "#fffdfbd4", null, 0, -0.61);
        dot(c, -24, -11, 2.5, "#fffdf9ba");
        arc(c, 0, 0, 33, 4.36, 5.25, "#ffffff6b", 2.2);
        oval(c, 27, 2, 3.1, 11, "#ffffff60", null, 0, 0.14);
      });
    });
  }
  const handMark = P - 0.74;
  function vendState(p) {
    let angle = 0, tension = 0;
    for (const [a, b, start, stop] of cfg.turns) {
      if (p < a) break;
      const q2 = clamp((p - a) / (b - a));
      angle = TAU * L(start, stop, S(0, 1, q2)) + 0.111 * Ht(delta(5, p - b), 45, 14);
      tension = sin(q2 * P);
    }
    const [t1, t2] = cfg.landings;
    const q = (p - 0.545) / (t1 - 0.545), v = (p - t1) / (t2 - t1), z = (p - t2) / 0.061;
    const y = p < t1 ? L(-52, 58, clamp(q) ** 2) : p < t2 ? 58 - 4 * 21 * v * (1 - v) : p < t2 + 0.061 ? 58 - 4 * 4 * z * (1 - z) : 58;
    const x = 92 - 9 * S(0.573, t1, p) + 7 * S(t1, t2, p) - 3 * S(t2, 0.92, p);
    const hit = pulse(p, t1, 8e-3, 0.032) + 0.52 * pulse(p, t2, 6e-3, 0.023);
    return { angle: manual ? manual.value * TAU : angle, tension: manual ? manual.tension : tension, x, y, hit };
  }
  function vend(c, lt, opts) {
    const p = lt / BAR, { angle, tension: t, x, y, hit } = vendState(p);
    const tomato = grad(c, 0, -45, 0, 126, "#ff8b69", "#f5493b", "#f7343b", "#be1f2f");
    const lift = Ht(delta(5, p - 0.544), 41, 12), blue = "#25344b";
    haze(c, 0, 120, 203, 30, [3, 70, 73], 0.29);
    c.save();
    c.translate(0, 1.9 * lift + 1.26 * hit);
    for (const d of [-1, 1]) rect(c, d * 119 - 18, 105, 36, 21, 7, blue);
    rect(c, -145, -137, 290, 121, 38, grad(c, 0, -137, 0, -38, "#efffff", "#b5f0f0", "#6ec7cc"), "#f7ffff", 3.8);
    clip(c, -142, -134, 284, 133, 35, () => {
      for (let j = 0; j < 13; j++) {
        const back = j < 6, ix = back ? j : j - 6, r = back ? 25 : 24;
        const xx = -119 + ix * 48 - (back ? -16 : 24) + t * 6 * sin(j * 2.137 + angle);
        const yy = (back ? -89 : -48) + 3 * sin(j * 31.7) - Math.abs(17 * t * sin(angle * 1.36 + j * 0.98) + 9 * lift * cos(j));
        capsule(c, xx, yy, r, (R(j + 45) - 0.45) * 3 + angle * (j % 2 ? 0.25 : -0.25), [5, 1, 2, 4, 3, 1, 1, 4, 3, 1, 0, 2, 5][j]);
      }
      rect(c, -142, -134, 284, 120, 35, grad(c, -142, 0, 142, 0, "#0a659c30", "#ffffff0c", "#ffffff00", "#ffffff0c", "#30609442"));
      poly(c, [[-106, -137], [-66, -137], [-121, -24], [-161, -24]], "#ffffff4c");
      poly(c, [[-59, -137], [-48, -137], [-103, -24], [-114, -24]], "#ffffff4c");
      rect(c, -108, -130, 130, 5, 2.5, "#ffffffbb");
      rect(c, 117, -117, 8, 56, 4, "#ffffff65");
    });
    rect(c, -151, -47, 302, 17, 7, "#8c2528");
    rect(c, -145, -49, 290, 8, 4, "#ffeac5");
    ss(c, "#a62c3938", 28, 13, () => rect(c, -167, -40, 334, 155, 26, "#a41126"));
    rect(c, -167, -46, 334, 154, 26, tomato, "#ffbf90", 1.1);
    rect(c, -159, -40, 318, 137, 21, null, "#ffedce55", 1.2);
    rect(c, -140, -42, 246, 4, 2, "#ffe8c684");
    for (let dx of [-148, 148]) for (let dy of [-26, 87]) drawScrew(c, dx, dy, 4, dx * 0.014 + dy * 0.1);
    rect(c, 23, -28, 123, 125, 18, "#b21e26", "#ff9d7a", 1.5);
    rect(c, 27, -25, 115, 119, 16, grad(c, 27, 0, 144, 10, "#ffc254", "#fff3bd", "#ffcc68", "#ff8f20"));
    rect(c, 33, -19, 103, 107, 11, grad(c, 0, -20, 0, 90, "#150f24", "#332232", "#6b363d"));
    clip(c, 33, -19, 103, 107, 11, () => {
      rect(c, 33, 80, 103, 14, 0, grad(c, 0, 80, 0, 92, "#c58166", "#7f4b48"));
      haze(c, 86, 82, 48, 8, [9, 12, 20], opts.empty ? 0 : S(0.605, 0.687, p));
      if (p >= 0.545 && !opts.empty) place(c, x, y, 1 + hit * 0.067, 0, () => {
        capsule(c, 0, -3 + hit * 2.2, 30, -0.25 + 1.16 * (1 - S(0.539, 0.892, p)), 0, true);
      }, 1 - hit * 0.08);
      const flap = S(0.525, 0.63, p) * (1 - S(0.691, 0.813, p));
      rect(c, 33, -21, 103, 24 - 18 * flap, 4, grad(c, 0, -21, 0, 1, "#1f2639", "#483f4f", "#221e2f"));
      rect(c, 38, 0 - 18 * flap, 93, 2, 1, "#d7d2b65a");
    });
    place(c, -65, 31, 1, 0, () => {
      dot(c, 0, 3, 69, "#d92f28", "#ff995b", 1.2);
      dot(c, 0, 0, 66, con(c, 0, 0, -0.4, "#ffe7a9", "#fca323", "#ffc441", "#fff1a1", "#ffe7a9"), "#fff8bb", 1.1);
      dot(c, 0, 0, 61, grad(c, 0, -61, 0, 61, "#561a25", "#902926", "#f35940"));
      for (let j = 0; j < 16; j++) dot(c, ...zpos(0, 0, 56.8, j * TAU / 16), 1.55, "#ffd27c");
      arc(c, 0, 0, 56.8, -P * 0.74, -0.37, "#fff5ac", 3.5);
      poly(c, [[46, -26], [58, -32], [56, -13]], "#fff4a7");
      place(c, 0, 0, 1 - 0.016 * t, angle + handMark, () => {
        ss(c, "#59131a85", 14, 9, () => dot(c, 0, 0, 49, "#cea678"));
        dot(c, 0, -1, 47, grad(c, -19, -45, 28, 38, "#fffef3", "#fff2cb", "#efc398"), "#fffaef", 1.2);
        rect(c, -13, -41, 32, 87, 13, "#b57647a5");
        rect(c, -16, -47, 32, 90, 13, grad(c, -16, 0, 16, 0, "#ffc577", "#fff8c9", "#fffae6", "#fed6a3"), "#fffdeb", 1.25);
        rect(c, -12, -44, 24, 81, 10, grad(c, -12, -25, 12, 13, "#fffefa", "#fffbde"));
        dot(c, 0, -26.3, 7.35, "#e89b50");
        dot(c, 0, -26.3, 5.7, "#ff4a32");
        dot(c, -2, -28.3, 1.98, "#ffb481");
      });
    });
    if (!opts.mini) {
      for (let d of [-1, 1]) {
        const q = S(0.7, 0.91, p);
        star(c, 88 + d * (31 + 12 * q), 41 - 24 * q, 10.3 * sin(q * P), "#fffac4", d * 0.24);
      }
    }
    c.restore();
  }
  const isDark = (i) => [1, 3, 6, 7, 9].includes(i);
  function backdrop(c, i, p) {
    if ([2, 5, 8, 10].includes(i)) {
      for (let j = -5; j < 6; j++) {
        const x = j * 368 + p * 108;
        poly(c, [[x, 0], [x + 171, 0], [x + 952, H], [x + 781, H]], i === 5 ? "#ffffff13" : "#fffcf32b");
      }
    }
  }
  const centerY = (i) => Y + [0, 44, 0, -36, -10, 1, 0, 0, -33, -34, -5][i];
  function zoomK(i, p, mini = false) {
    const z = [0, 2.777, 3.04, 2.87, 3.137, 2.965, 3.059, 3.03, 2.9, 2.92, 2.966][i];
    let k = 1 + 0.027 * S(0.024, 0.91, p);
    if (i === 5) k += 0.034 * pulse(p, 0.749, 0.182, 0.178);
    return z * (mini ? 1 : k);
  }
  const spec = { "n": 5, "key": "capsule", "name": "扭蛋机", "initial": 0, "steps": 24, "arc": 6.283185307179586, "offset": [-65, 31] };
  const drawMaterial = vend;
  function originalValue(p) {
    const s = vendState(p);
    return clamp(s.angle / TAU);
  }
  /*! 单个旋钮只依赖 Canvas 2D。演示沿用原片时间曲线，交互根据角位移与松手速度更新。 */
  const number = spec.n;
  const steps = spec.steps;
  const zero = spec.initial;
  const circular = number === 8 || number === 9;
  const finite = (x, fallback = zero) => Number.isFinite(x) ? x : fallback;
  const apertures = ["1.4", "2", "2.8", "4", "5.6", "8", "11"];
  const snapped = [1, 3, 4, 6].includes(number);
  const normal = (x) => snapped ? Math.round(clamp(finite(x)) * steps) / steps : clamp(finite(x));
  const displayAngle = (v) => Math.round(v * 360) % 360;
  function caption(x) {
    const v = normal(x);
    switch (number) {
      case 1:
        return 1 + Math.round(v * 9) + " 档";
      case 2:
        return Math.round((v - 0.5) * 4.72 * 180 / P) + "°";
      case 3:
        return "f/" + apertures[Math.round(v * 6)];
      case 4:
        return 1 + Math.round(v * 3) + " / 4";
      case 5:
        return v >= 0.99999 ? "扭蛋落下" : Math.round(360 * v) + "°";
      case 6:
        return Math.round(16 + v * 14) + "°C";
      case 7:
        return "增益 " + Math.round(v * 100) + "%";
      case 8:
      case 9:
        return displayAngle(v) + "°";
      case 10:
        return v >= 0.99999 ? "100% · 锁定" : Math.round(100 * v) + "%";
    }
  }
  function materialInput(v, h = {}) {
    const age = h.age ?? 2, speed = h.speed || 0, d = h.dir || 0, rel = h.release ?? 2;
    const ripple = Ht(age, 38, 15) * d;
    const input = { value: v, reverse: speed < 0, tug: h.tug || 0 };
    const hit = Math.exp(-age * 14), grip = clamp(Math.abs(speed) * 0.57);
    let p = 0.5;
    switch (number) {
      case 1:
        input.state = { val: clamp(1 + 9 * v + 0.13 * ripple, 1, 10), snapPulse: hit, hit: age };
        break;
      case 2:
        p = clamp(rel / 1.875);
        input.state = { angle: (v - 0.5) * 4.72, wobble: input.tug * Ht(rel, 30, 9.5), stretch: h.down ? (v - 0.5) * 2.4 : 0, squeeze: h.down ? 0.35 * Math.abs(v - 0.5) : Math.exp(-rel * 23) };
        break;
      case 3:
        input.state = clamp(v * 6 + 0.1 * ripple, 0, 6);
        break;
      case 4:
        input.state = { step: 3 * v + 0.14 * ripple, shake: ripple, maxPop: v === 1 ? 1 + 0.11 * ripple : 0 };
        break;
      case 5:
        input.tension = grip;
        p = v < 1 ? 0.544 * v : Math.min(1, 0.545 + rel / 2.34375);
        break;
      case 6:
        input.state = { f: v, temp: 16 + 14 * v, theta: L(-2.38, 2.38, v) + 0.063 * ripple, energy: ripple };
        break;
      case 7:
        input.state = { gain: v, vu: clamp((h.needle ?? v) + 0.14 * Ht(age, 25, 8) * d, 0.06, 1.04) };
        break;
      case 8:
        input.state = { ang: v * TAU, omega: Math.abs(speed) * 0.89, brakePulse: h.down ? 0 : hit };
        break;
      case 9:
        input.state = { ang: v * TAU, rpm: speed * 60, scratch: clamp(Math.abs(speed - 5 / 9) * 1.2) * Number(!!h.down) };
        break;
      case 10:
        p = v >= 1 ? clamp(0.758 + age * 0.43) : 0.12 + 0.61 * v;
        input.state = { power: v, crownAng: (v - 0.1) / 0.9 * 1.5 * P + 0.052 * ripple, windVel: grip, pawlLift: 0.39 * S(0.96, 1, v), releaseU: 0 };
    }
    return { input, p };
  }
  function renderFrame(canvas, p, input, opts = {}) {
    const c = canvas.getContext("2d"), ratio = Math.min(canvas.width / W, canvas.height / H);
    if (!ratio) return;
    c.save();
    try {
      DPR = ratio;
      manual = input;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(ratio, 0, 0, ratio, (canvas.width - W * ratio) / 2, (canvas.height - H * ratio) / 2);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      if (!opts.transparent) bg(c, number, p);
      const k = zoomK(number, p, !!input);
      place(c, X, centerY(number), k, 0, () => drawMaterial(c, p * BAR, { mini: false }));
      if (opts.labels !== false) cap(c, number, p);
    } finally {
      manual = null;
      DPR = 1;
      c.restore();
    }
  }
  function demo(canvas, progress, opts) {
    const p = clamp(finite(progress, 0));
    renderFrame(canvas, p, null, opts);
    return originalValue(p);
  }
  function drawValue(canvas, v, opts) {
    const { input, p } = materialInput(normal(v));
    renderFrame(canvas, p, input, opts);
  }
  const mounted = new WeakMap();
  function mount(canvas, opts = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("请提供一个 canvas 元素");
    mounted.get(canvas)?.destroy();
    const reduced = opts.reducedMotion ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
    const listeners = [], oldTouch = canvas.style.touchAction;
    const attrs = ["role", "tabindex", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext", "aria-orientation"].map((k) => [k, canvas.getAttribute(k)]);
    const listen = (el, k, fn) => {
      el.addEventListener(k, fn);
      listeners.push(() => el.removeEventListener(k, fn));
    };
    canvas.style.touchAction = "none";
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "slider");
    canvas.setAttribute("aria-label", opts.label || spec.name);
    canvas.setAttribute("aria-valuemin", "0");
    canvas.setAttribute("aria-valuemax", "100");
    canvas.setAttribute("aria-orientation", "horizontal");
    let active = opts.active !== false, disposed = false, frame = 0, last = 0;
    let pointer = null, start, prev, dragging = false, linear = false, position = 0, hold = 0, lastMove = 0;
    let v = normal(opts.value), coast = false, motor = false, strain = false, count = 0;
    const h = { speed: 0, needle: v, age: 2, release: 2, down: false, tug: 0, dir: 0 };
    function speak(kind, weight = 1) {
      opts.onSound?.(kind, v, weight, h.dir);
    }
    function accessible() {
      canvas.setAttribute("aria-valuenow", String(Math.round(v * 1e4) / 100));
      canvas.setAttribute("aria-valuetext", caption(v));
    }
    function paint2() {
      if (!active || disposed) return;
      const { input, p } = materialInput(v, h);
      renderFrame(canvas, p, input, opts);
    }
    function request() {
      if (active && !document.hidden && !disposed && !frame) frame = requestAnimationFrame(animate);
    }
    function change(x, live = true) {
      const next = normal(x);
      if (Math.abs(v - next) < 1e-8) return;
      const old = v;
      v = next;
      if (live) {
        h.dir = Math.sign(next - old);
        h.age = reduced ? 2 : 0;
        const density = number === 10 ? 21 : number === 5 ? 8 : Math.min(steps, 24);
        if (Math.round(old * density) !== Math.round(v * density)) speak("step", 0.62);
        if (number === 5 && v === 1) {
          h.release = reduced ? 2 : 0;
          count = 0;
          speak("drop");
        }
        if (number === 10 && v === 1) speak("lock");
      }
      accessible();
      opts.onInput?.(v);
    }
    function animate(ms) {
      frame = 0;
      if (!active || disposed || document.hidden) return;
      const dt = last ? clamp((ms - last) / 1e3, 0, 0.05) : 1 / 60;
      last = ms;
      h.age += dt;
      h.release += dt;
      if (h.down && ms - lastMove > 55) h.speed *= Math.exp(-dt * 24);
      if (number === 7) h.needle = L(h.needle, v, 1 - Math.exp(-(v > h.needle ? 25 : 10) * dt));
      if (coast) {
        const decay = Math.exp(-2.26 * dt);
        change(mod(v + h.speed * (1 - decay) / 2.26, 1), false);
        h.speed *= decay;
        if (Math.abs(h.speed) < 0.014) {
          coast = false;
          h.speed = 0;
          h.age = 0;
          change(mod(Math.round(v * steps) / steps, 1), false);
          speak("lock", 0.56);
          opts.onChange?.(v);
        }
      }
      if (motor) {
        h.speed = L(h.speed, 5 / 9, 1 - Math.exp(-dt * 12));
        change(mod(v + dt * h.speed, 1), false);
      }
      if (strain) {
        const t = h.release;
        change(0.5 + h.tug / 4.72 * Math.exp(-10.45 * t) * (cos(24 * t) + 0.4354 * sin(24 * t)), false);
        if (t > 0.65) {
          strain = false;
          change(0.5, false);
          opts.onChange?.(v);
        }
      }
      if (number === 5 && v === 1 && count < 2) {
        const times = [0.711, 0.834];
        while (count < 2 && h.release >= (times[count] - 0.545) * 2.34375) {
          if (!reduced) speak("bounce", count === 0 ? 1 : 0.56);
          count++;
        }
      }
      if (!h.down && !coast && !motor) h.speed *= Math.exp(-dt * 16);
      paint2();
      if (motor || coast || strain || h.age < 0.85 || h.release < 1.14 || Math.abs(h.speed) > 8e-3 || Math.abs(v - h.needle) > 5e-4 && number === 7) request();
      else last = 0;
    }
    function cancelMotion() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      coast = motor = strain = false;
      h.speed = 0;
    }
    function dropPointer() {
      const id = pointer;
      pointer = null;
      h.down = false;
      if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    function reset(value = zero) {
      dropPointer();
      cancelMotion();
      v = position = normal(value);
      Object.assign(h, { age: 2, release: 2, dir: 0, tug: 0, needle: v });
      count = 2;
      accessible();
      paint2();
    }
    function activate() {
      if (active || disposed) return;
      active = true;
      opts.onActivate?.();
      paint2();
    }
    function coordinate(e) {
      const box = canvas.getBoundingClientRect(), w = canvas.width, h2 = canvas.height;
      const k = Math.min(w / W, h2 / H), z = zoomK(number, 0.5, true);
      const x = ((e.clientX - box.left) / box.width * w - (w - k * W) / 2) / k - X - z * spec.offset[0];
      const y = ((e.clientY - box.top) / box.height * h2 - (h2 - k * H) / 2) / k - centerY(number) - z * spec.offset[1];
      return { x, y, a: Math.atan2(y, x), r: Math.hypot(x, y), t: e.timeStamp };
    }
    function move(e) {
      if (e.pointerId !== pointer) return;
      const pt = coordinate(e);
      if (!dragging && Math.hypot(pt.x - start.x, pt.y - start.y) < 7) return;
      dragging = true;
      const dt = clamp((pt.t - prev.t) / 1e3, 1 / 180, 0.1);
      const deltaAngle = Math.atan2(sin(pt.a - prev.a), cos(pt.a - prev.a));
      const increment = linear ? (pt.x - prev.x - (pt.y - prev.y)) / 700 : pt.r < 44 || prev.r < 44 ? 0 : deltaAngle / spec.arc;
      prev = pt;
      if (Math.abs(increment) < 1e-6) return;
      const old = position;
      position = circular ? mod(position + increment, 1) : clamp(position + increment);
      if (number === 5 && v === 1) position = 1;
      h.speed = L(h.speed, clamp((circular ? increment : position - old) / dt, -7, 7), 0.62);
      lastMove = performance.now();
      change(position);
      paint2();
      request();
    }
    function tap(pt) {
      const angle = Math.atan2(sin(pt.a + P / 2), cos(pt.a + P / 2));
      if (number === 5) {
        change(1);
        return;
      }
      if (number === 10) {
        change(v < 0.399 ? 0.4 : v < 0.709 ? 0.71 : v < 0.999 ? 1 : 0.1);
        return;
      }
      if (number === 2) {
        change(pt.x < 0 ? 0.145 : 0.855);
        return;
      }
      if (number === 8) {
        h.speed = (pt.x < 0 ? -1 : 1) * 4;
        change(mod(v + h.speed * 0.012, 1));
        return;
      }
      if (number === 9) {
        motor = !hold && !reduced;
        h.speed = motor ? 5 / 9 : 0;
        return;
      }
      if (pt.r < 75) change(v >= 1 ? 0 : v + 1 / steps);
      else if (number === 3) change(v >= 1 ? 0 : v + 1 / steps);
      else change(0.5 + angle / spec.arc);
    }
    function finish(cancelled = false) {
      if (number === 2) {
        h.tug = (v - 0.5) * 4.72;
        h.release = reduced ? 2 : 0;
        if (reduced) change(0.5, false);
        else strain = true;
        speak("elastic", 0.72);
      }
      if (number === 8 && !reduced && !cancelled && Math.abs(h.speed) > 0.035) coast = true;
      if (number === 9 && dragging && !reduced && !cancelled) motor = true;
      if (!motor && !coast) h.speed = 0;
      if (!strain && !coast) opts.onChange?.(v);
      paint2();
      request();
    }
    listen(canvas, "pointerdown", (e) => {
      if (e.button !== 0 || pointer !== null || !e.isPrimary) return;
      e.preventDefault();
      activate();
      hold = motor;
      cancelMotion();
      canvas.focus({ preventScroll: true });
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      start = prev = coordinate(e);
      linear = start.r < 108;
      lastMove = performance.now();
      dragging = false;
      h.down = true;
      h.tug = 0;
      if (number === 5 && v >= 0.99999) change(0);
      position = v;
      speak("press", 0.52);
      paint2();
    });
    listen(canvas, "pointermove", move);
    function release(e) {
      if (e.pointerId !== pointer) return;
      const cancelled = e.type !== "pointerup";
      if (!cancelled) move(e);
      if (number === 8 && performance.now() - lastMove > 110) h.speed = 0;
      dropPointer();
      if (!dragging && !cancelled) tap(start);
      finish(cancelled);
    }
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) listen(canvas, ev, release);
    listen(canvas, "keydown", (e) => {
      const jump = Math.max(1, Math.round(steps / 10)) / steps;
      const step = e.shiftKey ? jump : 1 / steps;
      const keys = { ArrowLeft: -step, ArrowRight: step, ArrowUp: step, ArrowDown: -step, PageUp: jump, PageDown: -jump };
      if (!Object.prototype.hasOwnProperty.call(keys, e.key) && !["Home", "End", " ", "Enter"].includes(e.key)) return;
      e.preventDefault();
      activate();
      hold = motor;
      dropPointer();
      cancelMotion();
      dragging = false;
      if (e.key === " " || e.key === "Enter") {
        tap({ x: 1, y: 0, r: 0, a: 0 });
        finish();
        return;
      }
      let next = e.key === "Home" ? 0 : e.key === "End" ? 1 : v + keys[e.key];
      if (number === 5 && v === 1 && next > 1) next = 1 / steps;
      change(circular && next !== 1 ? mod(next, 1) : next);
      if (number === 2 && !reduced) {
        h.down = true;
        paint2();
        return;
      }
      finish();
    });
    listen(canvas, "keyup", (e) => {
      if (number === 2 && h.down && pointer === null && /^(Arrow|Page|Home|End)/.test(e.key)) {
        h.down = false;
        finish();
      }
    });
    listen(canvas, "blur", () => {
      if (h.down && pointer === null) {
        h.down = false;
        finish();
      }
    });
    listen(document, "visibilitychange", () => {
      last = 0;
      if (!document.hidden) request();
    });
    const api = {
      get active() {
        return active;
      },
      get value() {
        return v;
      },
      set value(x) {
        activate();
        reset(x);
      },
      get description() {
        return caption(v);
      },
      draw: paint2,
      reset,
      activate,
      pause() {
        dropPointer();
        cancelMotion();
        active = false;
      },
      destroy() {
        api.pause();
        disposed = true;
        listeners.forEach((f) => f());
        mounted.delete(canvas);
        canvas.style.touchAction = oldTouch;
        for (const [k, old] of attrs) {
          if (old === null) canvas.removeAttribute(k);
          else canvas.setAttribute(k, old);
        }
      }
    };
    mounted.set(canvas, api);
    accessible();
    paint2();
    return api;
  }
  window.XiaxiaKnobs = window.XiaxiaKnobs || {};
  window.XiaxiaKnobs[spec.key] = Object.freeze({ mount, draw: drawValue, demo, caption });
})();
