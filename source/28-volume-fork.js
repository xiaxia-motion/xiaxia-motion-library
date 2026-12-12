// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 10 建筑音叉共鸣箱音量（Architectural Tuning Fork）
// 纯 HTML5 Canvas 2D 原片同源渲染器，零外部框架与图片依赖，MIT 开源。
(() => {
  'use strict';

  const W = 1440, H = 1080, CX = W / 2, CY = H / 2;
  const BPM = 128.0;
  const BEAT = 60.0 / BPM;
  const BAR = BEAT * 4.0;
  const TAU = Math.PI * 2;

  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_NUM = '"SF Pro Display", "Helvetica Neue", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", monospace';

  // 严格确定性数学工具（零 Math.random）
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, m) => ((a % m) + m) % m;
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = (t) => Math.pow(clamp(t), 3);
  const easeInOutCubic = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOutBack = (t, s = 1.45) => { const x = clamp(t) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
  const springHit = (dt, freq = 18, damp = 6.2) => (dt > 0 ? Math.exp(-damp * dt) * Math.sin(freq * dt) : 0);
  const beatKick = (lt) => Math.exp(-mod(Math.max(0, lt) / BEAT, 1) * 7.8);
  const hash1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
  const mixRGB = (a, b, t) => [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
  const rgb = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${clamp(a)})`;

  function roundPath(c, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    if (c.roundRect) {
      c.roundRect(x, y, w, h, rr);
    } else {
      c.moveTo(x + rr, y);
      c.arcTo(x + w, y, x + w, y + h, rr);
      c.arcTo(x + w, y + h, x, y + h, rr);
      c.arcTo(x, y + h, x, y, rr);
      c.arcTo(x, y, x + w, y, rr);
      c.closePath();
    }
  }

  function linearGrad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }

  function haze(c, x, y, rx, ry, col, a) {
    if (a <= 0.002 || rx <= 0 || ry <= 0) return;
    c.save(); c.translate(x, y); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgb(col, a));
    g.addColorStop(0.28, rgb(col, a * 0.56));
    g.addColorStop(0.64, rgb(col, a * 0.16));
    g.addColorStop(1, rgb(col, 0));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function uiText(c, str, x, y, size, color, weight = 500, align = 'center', fam = FONT_CN) {
    c.save();
    c.font = `${weight} ${size}px ${fam}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
    c.restore();
  }

  // 确定性微纸纹平铺纹理
  const grainPattern = (() => {
    const g = document.createElement('canvas'); g.width = 160; g.height = 160;
    const gc = g.getContext('2d'); const img = gc.createImageData(160, 160);
    let seed = 519283;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const bv = (seed >>> 24) & 255, d = bv > 128 ? 255 : 0;
      img.data[i] = d; img.data[i + 1] = d; img.data[i + 2] = d;
      img.data[i + 3] = Math.round(((seed >>> 16) & 15) * 0.52);
    }
    gc.putImageData(img, 0, 0);
    return gc.createPattern(g, 'repeat');
  })();


  let liveOverride = null;

  // ================= 原片同源核心绘制逻辑（建筑音叉共鸣箱音量） =================
  function getVol10State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    // 前 3 拍分两级轻敲（0.10 -> 35%，0.44 -> 70%），第 4 拍大幅后撤蓄力，20.625s (lt === BAR) 精准全量敲响「叮嗡——」！
    const strikes = [
      { t0: 0.12 * BAR, amp: 0.42 },
      { t0: 0.46 * BAR, amp: 0.72 },
      { t0: BAR - 0.015, amp: 1.15 },
    ];
    let ring = 0, ringT = 0;
    for (const s of strikes) {
      if (lt >= s.t0) {
        const dt = lt - s.t0;
        const env = s.amp * Math.exp(-dt * 2.8);
        if (env > ring) { ring = env; ringT = dt; }
      }
    }
    // 右侧黄铜毛毡音槌摆动轨迹（0 = 贴叉敲击位，正值 = 向右后撤蓄力！）
    let malletAng = 0.42;
    if (p < 0.12) malletAng = lerp(0.50, 0.00, easeInCubic(p / 0.12));
    else if (p < 0.34) malletAng = lerp(0.00, 0.62, easeOutCubic((p - 0.12) / 0.22));
    else if (p < 0.46) malletAng = lerp(0.62, 0.00, easeInCubic((p - 0.34) / 0.12));
    else if (p < 0.88) malletAng = lerp(0.00, 0.92, easeInOutCubic((p - 0.46) / 0.42)); // 第 4 拍优雅大幅后撤蓄满全力！
    else if (lt < BAR) malletAng = lerp(0.92, 0.00, easeInCubic(clamp((lt - 0.88 * BAR) / (0.12 * BAR))));
    else malletAng = lerp(0.00, 0.38, easeOutCubic(clamp((lt - BAR) / 0.20)));

    const releaseU = lt > BAR - 0.02 ? clamp((lt - (BAR - 0.02)) / 0.24) : 0;
    const volPct = lt >= BAR - 0.02 ? 100 : (p >= 0.46 ? 70 : (p >= 0.12 ? 35 : 15));
    return { ring, ringT, malletAng, releaseU, volPct };
  }

  function drawVL10_TuningFork(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { ring, ringT, malletAng, releaseU, volPct } = getVol10State(lt);

    c.save();

    // 1. 左右对称 5 层细密香槟金声波同心弧尺（随音叉共鸣逐层亮起泛波！）
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const rr = 48 + i * 18 + ring * 5;
        const lit = clamp(ring * 1.4 - i * 0.18);
        c.beginPath();
        c.arc(side * 12, -36, rr, side > 0 ? -0.56 : Math.PI - 0.56, side > 0 ? 0.56 : Math.PI + 0.56);
        c.strokeStyle = lit > 0.05
          ? `rgba(196,158,92,${0.25 + 0.65 * lit})`
          : 'rgba(42,36,28,0.12)';
        c.lineWidth = lit > 0.05 ? 2.2 : 1.0; c.lineCap = 'round'; c.stroke();
      }
    }

    // 2. 烟熏深胡桃木建筑声学共鸣底座箱＋双层柔投影
    c.save();
    roundPath(c, -94 + 8, 56 + 12, 188, 56, 12);
    c.fillStyle = 'rgba(34,26,18,0.20)'; c.filter = 'blur(14px)'; c.fill(); c.filter = 'none';
    c.restore();

    roundPath(c, -94, 56, 188, 56, 12);
    c.fillStyle = linearGrad(c, -94, 56, 94, 112, [[0, '#5A3E2D'], [0.45, '#3E291D'], [1, '#24160F']]);
    c.fill();
    c.strokeStyle = 'rgba(218,192,146,0.42)'; c.lineWidth = 1.2; c.stroke();

    // 音箱正面镶嵌式椭圆共鸣孔＋香槟金饰圈
    c.beginPath(); c.ellipse(0, 84, 34, 14, 0, 0, TAU);
    c.fillStyle = '#120B07'; c.fill();
    c.strokeStyle = '#C4A56E'; c.lineWidth = 1.6; c.stroke();

    // 共鸣箱顶面香槟古铜安装座
    roundPath(c, -18, 46, 36, 12, 4);
    c.fillStyle = linearGrad(c, -18, 46, 18, 58, [[0, '#8A7045'], [0.35, '#EFE2C5'], [0.75, '#B2935E'], [1, '#584424']]);
    c.fill();

    // 3. 正中雕塑级精抛 18K 香槟金音叉（440 Hz！双股随敲击肉眼高频颤振泛光！）
    const vib = Math.sin(ringT * 115) * ring * 3.8;

    // 高频共鸣时的柔和金色双股残影
    if (ring > 0.08) {
      c.save();
      c.strokeStyle = `rgba(216,182,118,${ring * 0.42})`;
      c.lineWidth = 15; c.lineCap = 'round'; c.lineJoin = 'round';
      for (const sgn of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 48); c.lineTo(0, 6);
        c.quadraticCurveTo(sgn * (24 + vib * 1.6), 4, sgn * (24 + vib * 1.6), -18);
        c.lineTo(sgn * (24 + vib * 2.2), -98);
        c.stroke();
      }
      c.restore();
    }

    // 主体 18K 精抛香槟金音叉
    c.save();
    c.shadowColor = 'rgba(42,32,18,0.28)'; c.shadowBlur = 12; c.shadowOffsetX = 4; c.shadowOffsetY = 6;
    const forkG = linearGrad(c, -30, -98, 34, 48, [
      [0.00, '#F7ECD2'],
      [0.28, '#D2B47D'],
      [0.58, '#EFE1C0'],
      [0.82, '#8F7345'],
      [1.00, '#584422'],
    ]);
    c.strokeStyle = forkG; c.lineWidth = 11.5; c.lineCap = 'round'; c.lineJoin = 'round';
    // 叉柄＋左股
    c.beginPath();
    c.moveTo(0, 48); c.lineTo(0, 6);
    c.quadraticCurveTo(-24 - vib * 0.7, 4, -24 - vib * 0.7, -18);
    c.lineTo(-24 - vib, -98);
    c.stroke();
    // 右股
    c.beginPath();
    c.moveTo(0, 6);
    c.quadraticCurveTo(24 + vib * 0.7, 4, 24 + vib * 0.7, -18);
    c.lineTo(24 + vib, -98);
    c.stroke();
    c.shadowBlur = 0;

    // 精抛锐利高光细棱
    c.strokeStyle = 'rgba(255,252,244,0.68)'; c.lineWidth = 2.0;
    c.beginPath(); c.moveTo(-26 - vib, -22); c.lineTo(-26 - vib, -96); c.stroke();
    c.beginPath(); c.moveTo(22 + vib, -22);  c.lineTo(22 + vib, -96);  c.stroke();
    c.restore();

    // 4. 右侧可动毛毡黄铜音槌（枢轴在右下角，挥动敲击右股！）
    c.save();
    c.translate(82, 42);
    c.rotate(malletAng);
    c.strokeStyle = linearGrad(c, 0, 0, -40, -104, [[0, '#6E5530'], [0.5, '#D4B67E'], [1, '#EFE2C5']]);
    c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-42, -104); c.stroke();
    // 枢轴黄铜圆帽
    c.beginPath(); c.arc(0, 0, 6.2, 0, TAU);
    c.fillStyle = '#B89A64'; c.fill();
    // 暖象牙羊毛毡槌头（敲击瞬点精准触碰右股 (-24..+24 -> +24+8)！）
    c.save();
    c.translate(-42, -104);
    c.shadowColor = 'rgba(34,28,20,0.24)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
    c.beginPath(); c.arc(0, 0, 12.5, 0, TAU);
    c.fillStyle = linearGrad(c, -10, -10, 10, 10, [[0, '#FFFFFF'], [0.6, '#EFEAE0'], [1, '#CFC7B8']]);
    c.fill();
    c.strokeStyle = 'rgba(54,46,36,0.22)'; c.lineWidth = 1.0; c.stroke();
    c.restore();
    c.restore();

    // 20.625s 「叮嗡——」共鸣绽放香槟金声波环
    if (!mini && releaseU > 0.04) {
      c.save();
      c.beginPath(); c.arc(0, -36, 56 + releaseU * 104, 0, TAU);
      c.strokeStyle = `rgba(214,180,118,${(1 - releaseU * 0.55) * 0.65})`;
      c.lineWidth = 2.6 * (1 - releaseU * 0.45) + 0.6; c.stroke();
      c.restore();
    }

    if (!mini) {
      uiText(c, `${volPct}%`, 0, 134, 14.5, '#3E362E', 600, 'center', FONT_MONO);
    }
    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = false;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#F5F1E9');
    bg.addColorStop(1, '#E6E0D4');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    c.save();
    c.translate(dx * 0.28, dy * 0.28);
    c.strokeStyle = isDark ? 'rgba(255,255,255,0.032)' : 'rgba(24,25,28,0.036)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(CX, 200); c.lineTo(CX, H - 90); c.stroke();
    c.beginPath(); c.moveTo(190, CY + 24); c.lineTo(W - 190, CY + 24); c.stroke();
    c.restore();

    c.save();
    c.globalAlpha = isDark ? 0.22 : 0.24;
    c.fillStyle = grainPattern;
    c.fillRect(0, 0, W, H);
    c.restore();

    uiText(c, '10', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '建筑音叉共鸣箱', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    const dtA = live.clock - live.accentAt; const swing = dtA >= 0 && dtA < 0.08; const sDt = dtA - 0.08; const env = sDt >= 0 ? Math.max(0.22 * clamp(live.vol), live.accentAmp * 1.18 * Math.exp(-sDt * 1.15)) : 0.16 * clamp(live.vol); const malletAng = swing ? lerp(0.76, 0.0, easeInCubic(dtA / 0.08)) : (sDt >= 0 && sDt < 0.48 ? lerp(0.0, 0.48, easeOutCubic(sDt / 0.48)) : (live.muted ? 0.68 : 0.48)); const releaseU = sDt >= 0 && sDt < 0.65 ? clamp(sDt / 0.55) : 0; return { ring: live.muted ? 0 : env, ringT: Math.max(0, sDt), malletAng, releaseU: live.muted ? 0 : releaseU, volPct: live.muted ? 0 : Math.round(clamp(live.vol) * 100) };
  }

  const CONFIG = {"id": "28-volume-fork", "kind": "fork", "order": "10", "name": "建筑音叉共鸣箱音量", "shortTitle": "建筑音叉共鸣箱", "enName": "Architectural Tuning Fork", "dark": false, "axis": "strike", "duration": 2.25};

  window.VolumeEffect = {
    config: CONFIG,
    renderDemo(c, pos) {
      liveOverride = null;
      const lt = CONFIG.kind === 'fork' ? clamp(pos, 0, BAR + 0.30) : clamp(pos, 0, BAR);
      const p = clamp(lt / BAR);
      const dx = Math.sin(p * Math.PI) * 8;
      const sc = lerp(0.985, 1.035, p);
      drawStageBgAndHeader(c, dx, 0);
      c.save();
      c.translate(CX + dx, CY + 24);
      c.scale(sc * 2.12, sc * 2.12);
      drawVL10_TuningFork(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL10_TuningFork(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
