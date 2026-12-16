// 傲娇躲猫猫 · 夏夏的AI灵感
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
  const easeOutBack = (t, s = 1.45) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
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
  const B = easeOutBack;
  const PI = Math.PI;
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
  const nms = { 1: "傲娇躲猫猫" };
  const nums = { 1: "02" };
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
  function drawUI02_ShyDodge(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const p = clamp(lt / BAR);
    const dodgeDist = mini ? 18 : 112;
    const d1 = easeOutBack(clamp((p - 0.2) / 0.14));
    const d2 = easeOutBack(clamp((p - 0.427) / 0.14));
    const caught = p >= 0.685;
    const press = smoothstep(0.66, 0.7, p) * (1 - smoothstep(0.75, 0.82, p));
    const rawBx = lerp(0, -dodgeDist, d1) + lerp(0, dodgeDist * 2, d2);
    const bx = mini ? lerp(rawBx, 0, smoothstep(0.685, 0.86, p)) : rawBx;
    const tilt = p > 0.2 && p < 0.405 ? -0.075 * Math.exp(-(p - 0.2) * 8) : p >= 0.427 && p < 0.685 ? 0.075 * Math.exp(-(p - 0.427) * 8) : 0;
    const shiver = p > 0.58 && p < 0.685 ? Math.sin(lt * 95) * 2 : 0;
    const w = 228, h = 72, r = 36;
    c.save();
    if (!mini && p > 0.2) {
      const ghostA = smoothstep(0.2, 0.3, p) * (1 - smoothstep(0.76, 0.9, p));
      if (ghostA > 0.01) {
        c.save();
        c.globalAlpha = ghostA;
        c.setLineDash([6, 6]);
        roundPath(c, -w / 2, -h / 2, w, h, r);
        c.strokeStyle = "rgba(24,25,28,0.16)";
        c.lineWidth = 1.4;
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }
    }
    c.save();
    c.translate(bx + shiver, 0);
    c.rotate(tilt);
    c.scale(1 - 0.04 * press, 1 - 0.04 * press);
    c.save();
    c.shadowColor = caught ? "rgba(16,185,129,0.28)" : "rgba(15,23,42,0.11)";
    c.shadowBlur = 26 - press * 10;
    c.shadowOffsetY = 12 - press * 6;
    roundPath(c, -w / 2, -h / 2, w, h, r);
    c.fillStyle = caught ? linearGrad(c, 0, -h / 2, 0, h / 2, [[0, "#10B981"], [1, "#059669"]]) : linearGrad(c, 0, -h / 2, 0, h / 2, [[0, "#FFFFFF"], [1, "#F6F7FA"]]);
    c.fill();
    c.restore();
    roundPath(c, -w / 2, -h / 2, w, h, r);
    c.strokeStyle = caught ? "rgba(5,150,105,0.65)" : "rgba(15,23,42,0.16)";
    c.lineWidth = 1.4;
    c.stroke();
    roundPath(c, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r - 1);
    c.strokeStyle = caught ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.92)";
    c.lineWidth = 1;
    c.stroke();
    if (!caught && p > 0.22) {
      const swP = p * 5 % 1;
      for (const [ox, oy, sc] of [[w / 2 + 12, -h / 2 - 6, 1], [w / 2 + 24, -h / 2 + 8, 0.7]]) {
        c.save();
        c.translate(ox, oy + swP * 8);
        c.scale(sc, sc);
        c.fillStyle = "#38BDF8";
        c.beginPath();
        c.moveTo(0, -8);
        c.quadraticCurveTo(6, 2, 0, 7);
        c.quadraticCurveTo(-6, 2, 0, -8);
        c.closePath();
        c.fill();
        c.restore();
      }
    }
    if (caught) {
      drawGlyph(c, "check", -55, 0, 19, "#FFFFFF", 2, clamp((p - 0.685) / 0.12));
      uiText(c, "好吧，给你", 12, 0.5, 20, "#FFFFFF", 500);
    } else if (p >= 0.427) {
      uiText(c, "别追啦！", 0, 0.5, 21, "#18191C", 600);
    } else if (p >= 0.2) {
      uiText(c, "抓不到我", 0, 0.5, 21, "#18191C", 600);
    } else {
      drawGlyph(c, "gift", -52, 0, 19, "#18191C", 1.65);
      uiText(c, "点我领奖", 14, 0.5, 21, "#18191C", 500);
    }
    c.restore();
    if (!mini) {
      let cx = 0, cy = 0;
      if (p < 0.24) {
        const u = smoothstep(0, 0.24, p);
        cx = lerp(95, 12, u);
        cy = lerp(95, 10, u);
      } else if (p < 0.47) {
        const u = smoothstep(0.24, 0.47, p);
        cx = lerp(12, -dodgeDist + 46, u);
        cy = lerp(10, 8, u) - Math.sin(u * Math.PI) * 18;
      } else {
        const u = smoothstep(0.47, 0.68, p);
        cx = lerp(-dodgeDist + 46, dodgeDist + 46, u);
        cy = lerp(8, 19, u) - Math.sin(u * Math.PI) * 24;
      }
      drawCursor(c, cx, cy, press, false, smoothstep(0, 0.06, p) * (1 - smoothstep(0.81, 0.9, p)));
    }
    c.restore();
  }
  function shyPos(p) {
    const u = B((p - 0.2) / 0.135), v = B((p - 0.427) / 0.14);
    const k = S(0.67, 0.91, p);
    return [CX + 66 * (u - 2 * v) + 12 * k, Y - 9 * sn(p * PI), 2.52 + 0.1 * sn(p * PI) + 0.057 * k];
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
    spot(c, "#fff", "#e9edf1");
    texture(c, 0.37);
    c.save();
    const [x, y, z] = shyPos(p);
    c.translate(x, y);
    c.scale(z, z);
    drawUI02_ShyDodge(c, lt, { mini });
    c.restore();
    title(c, 1, 1, false);
    c.restore();
  }
  window.drawButton = render;
})();
