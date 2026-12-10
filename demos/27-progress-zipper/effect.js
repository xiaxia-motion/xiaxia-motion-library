// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》· 03 金属拉链进度条（Denim Metal Zipper）
// 纯 HTML5 Canvas 2D 原片同源渲染器，零外部框架与图片依赖，MIT 开源。
(() => {
  'use strict';

  const W = 1440, H = 1080, CX = 720, CY = 532;
  const BPM = 128.0;
  const BEAT = 60.0 / BPM;
  const BAR = BEAT * 4.0;

  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "JetBrains Mono", "PingFang SC", monospace';
  const FONT_SONG = '"Songti SC", "STSong", "PingFang SC", serif';

  // 严格确定性数学与缓动工具（零 Math.random）
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const u = clamp((x - a) / Math.max(1e-9, b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const smootherstep = (a, b, x) => {
    const u = clamp((x - a) / Math.max(1e-9, b - a), 0, 1);
    return u * u * u * (u * (u * 6 - 15) + 10);
  };
  const easeOutCubic = (x) => { const u = clamp(x); return 1 - (1 - u) ** 3; };
  const easeInCubic = (x) => { const u = clamp(x); return u * u * u; };
  const easeInOutCubic = (x) => {
    const u = clamp(x);
    return u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2;
  };
  const easeOutQuart = (x) => { const u = clamp(x); return 1 - (1 - u) ** 4; };
  const easeOutBack = (x, s = 1.25) => {
    const u = clamp(x) - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  };

  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function hash2(a, b) {
    const x = Math.sin(a * 127.1 + b * 269.5 + 17.3) * 43758.5453123;
    return x - Math.floor(x);
  }

  function springEval(dt, stiffness = 320, damping = 22, mass = 1.0) {
    if (dt <= 0) return 0;
    const w0 = Math.sqrt(stiffness / mass);
    const zeta = damping / (2 * Math.sqrt(stiffness * mass));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const env = Math.exp(-zeta * w0 * dt);
      return 1 - env * (Math.cos(wd * dt) + (zeta * w0 / wd) * Math.sin(wd * dt));
    }
    const env = Math.exp(-w0 * dt);
    return 1 - env * (1 + w0 * dt);
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function clearShadow(c) {
    c.shadowColor = 'rgba(0,0,0,0)';
    c.shadowBlur = 0;
    c.shadowOffsetX = 0;
    c.shadowOffsetY = 0;
  }

  function getBeatInfo(t) {
    const pos = Math.max(0, t);
    const phase = (pos % BEAT) / BEAT;
    const kick = Math.exp(-phase * 6.2);
    return { kick, phase, barIdx: Math.floor(pos / BAR) };
  }
  // 确定性程序纹理烘焙（零外部图片依赖）
  const TEX = (() => {
    let seed = 20261207;
    const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    const out = {};
    const denim = document.createElement('canvas');
    denim.width = 128; denim.height = 128;
    const dc = denim.getContext('2d');
    dc.fillStyle = '#1C3456'; dc.fillRect(0, 0, 128, 128);
    for (let i = -128; i < 256; i += 5) {
      dc.strokeStyle = 'rgba(255, 255, 255, 0.055)'; dc.lineWidth = 1.8;
      dc.beginPath(); dc.moveTo(i, 0); dc.lineTo(i + 128, 128); dc.stroke();
      dc.strokeStyle = 'rgba(6, 14, 28, 0.15)'; dc.lineWidth = 1.2;
      dc.beginPath(); dc.moveTo(i + 2.5, 0); dc.lineTo(i + 130.5, 128); dc.stroke();
    }
    out.denimPat = tctx.createPattern(denim, 'repeat');
    return out;
  })();


  function drawBg(c, t, p) {
    const beat = getBeatInfo(t);
      c.fillStyle = TEX.denimPat; c.fillRect(0, 0, W, H);
      const vg = c.createRadialGradient(CX, CY, 160, CX, CY, 920);
      vg.addColorStop(0, 'rgba(64, 110, 168, 0.26)');
      vg.addColorStop(1, 'rgba(8, 16, 32, 0.66)');
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      // 丹宁工装上下双道金黄双针车缝线（避让中央读数）
      c.save();
      c.strokeStyle = 'rgba(236, 186, 94, 0.34)'; c.lineWidth = 2.6; c.setLineDash([13, 8]);
      for (const yOff of [-242, -230, 230, 242]) {
        c.beginPath(); c.moveTo(0, CY + yOff); c.lineTo(W, CY + yOff); c.stroke();
      }
      c.restore();
    
  }

  // ================= 原片同源核心进度条绘制（金属拉链进度条） =================
  function drawBar03_Zipper(c, p, t, dtDone, opts = {}) {
    const bw = 856, bh = 132;
    const x0 = -bw / 2 + 42, x1 = bw / 2 - 42;
    const zipX = lerp(x0 + 28, x1 - 24, p);

    c.save();
    // 牛仔口袋主布贴片阴影与轮廓
    c.save();
    c.shadowColor = 'rgba(5, 10, 24, 0.56)'; c.shadowBlur = 36; c.shadowOffsetY = 18;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 22);
    c.fillStyle = '#182E4D'; c.fill();
    c.restore();

    c.save();
    roundRect(c, -bw / 2, -bh / 2, bw, bh, 22);
    c.clip();

    const openGap = (x) => (x <= zipX ? 0 : clamp((x - zipX) / 145, 0, 1) * 30);

    // 暖米色人字纹帆布内衬底（随 V 形张口露出）
    c.beginPath();
    c.moveTo(zipX, 0); c.lineTo(x1 + 48, -36); c.lineTo(x1 + 48, 36); c.closePath();
    const linG = c.createLinearGradient(0, -36, 0, 36);
    linG.addColorStop(0, '#C8BCA6'); linG.addColorStop(0.5, '#F2EBD9'); linG.addColorStop(1, '#C2B49A');
    c.fillStyle = linG; c.fill();
    // 帆布细纹
    c.strokeStyle = 'rgba(130, 114, 92, 0.16)'; c.lineWidth = 1.5;
    for (let lx = zipX; lx < x1 + 48; lx += 8) {
      c.beginPath(); c.moveTo(lx, -36); c.lineTo(lx + 10, 36); c.stroke();
    }

    // V 缝折痕暗影
    c.strokeStyle = 'rgba(8, 16, 30, 0.52)'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(zipX, 0); c.lineTo(x1 + 48, -36); c.moveTo(zipX, 0); c.lineTo(x1 + 48, 36); c.stroke();

    // 上下深靛蓝织带（带受力微光高光边）
    c.fillStyle = '#112138';
    c.beginPath();
    c.moveTo(-bw / 2, -bh / 2); c.lineTo(bw / 2, -bh / 2);
    c.lineTo(bw / 2, -openGap(bw / 2) - 11);
    for (let x = bw / 2; x >= zipX; x -= 14) c.lineTo(x, -openGap(x) - 11);
    c.lineTo(-bw / 2, -11); c.closePath(); c.fill();

    c.beginPath();
    c.moveTo(-bw / 2, bh / 2); c.lineTo(bw / 2, bh / 2);
    c.lineTo(bw / 2, openGap(bw / 2) + 11);
    for (let x = bw / 2; x >= zipX; x -= 14) c.lineTo(x, openGap(x) + 11);
    c.lineTo(-bw / 2, 11); c.closePath(); c.fill();

    // 香槟金黄铜咬合齿（咬合处流过一束流动金属反光星芒！）
    const step = 15.5;
    for (let x = x0; x <= x1; x += step) {
      const gap = openGap(x);
      const isZipped = x < zipX;
      const glint = isZipped ? Math.exp(-Math.pow((x - (zipX - 65)) / 48, 2)) : 0;
      const tyTop = isZipped ? -13.5 : -gap - 16.5;
      const g1 = c.createLinearGradient(x, tyTop, x, tyTop + 14);
      g1.addColorStop(0, glint > 0.35 ? '#FFFFFF' : '#FFF1BD');
      g1.addColorStop(0.5, '#DBA84A'); g1.addColorStop(1, '#855C18');
      roundRect(c, x - 4, tyTop, 9.5, isZipped ? 14.5 : 13, 3);
      c.fillStyle = g1; c.fill();

      const bx = x + step * 0.5;
      if (bx <= x1) {
        const gapB = openGap(bx);
        const tyBot = bx < zipX ? -1 : gapB + 3.5;
        const g2 = c.createLinearGradient(bx, tyBot, bx, tyBot + 14);
        g2.addColorStop(0, '#F6D884'); g2.addColorStop(0.5, '#C89234'); g2.addColorStop(1, '#754D10');
        roundRect(c, bx - 4, tyBot, 9.5, bx < zipX ? 14.5 : 13, 3);
        c.fillStyle = g2; c.fill();
      }
    }

    // 上下双道明线金黄缝线＋左右竖向打枣加固缝线
    c.strokeStyle = 'rgba(246, 200, 108, 0.78)'; c.lineWidth = 2.5; c.setLineDash([10, 6]);
    c.beginPath();
    c.moveTo(-bw / 2 + 20, -bh / 2 + 15); c.lineTo(bw / 2 - 20, -bh / 2 + 15);
    c.moveTo(-bw / 2 + 20,  bh / 2 - 15); c.lineTo(bw / 2 - 20,  bh / 2 - 15);
    c.stroke();
    c.setLineDash([]);
    // 末端黄铜止锁挡片
    roundRect(c, x1 + 4, -18, 12, 36, 4);
    c.fillStyle = '#D9A546'; c.fill();
    c.restore();

    // 4 枚精刻复古红铜牛仔铆钉！
    for (const rx of [-bw / 2 + 20, bw / 2 - 20]) {
      for (const ry of [-bh / 2 + 26, bh / 2 - 26]) {
        c.save(); c.translate(rx, ry);
        c.beginPath(); c.arc(0, 0, 9.5, 0, Math.PI * 2);
        const rg = c.createRadialGradient(-2.5, -2.5, 1, 0, 0, 9.5);
        rg.addColorStop(0, '#FFCE9E'); rg.addColorStop(0.55, '#B86A38'); rg.addColorStop(1, '#683518');
        c.fillStyle = rg; c.fill();
        c.strokeStyle = 'rgba(40, 18, 8, 0.65)'; c.lineWidth = 1.4; c.stroke();
        c.beginPath(); c.arc(0, 0, 3.6, 0, Math.PI * 2);
        c.fillStyle = '#754020'; c.fill();
        c.restore();
      }
    }

    // 立体 YKK 浮雕黄铜拉链头＋植鞣革金属拼接惯性拉片！
    const pullLag = p > 0.01 && p < 0.99 ? -0.22 : (dtDone > 0 ? 0.30 * Math.sin(dtDone * 30) * Math.exp(-dtDone * 8.5) : 0);
    c.save();
    c.translate(zipX, 0);
    c.shadowColor = 'rgba(0, 0, 0, 0.54)'; c.shadowBlur = 18; c.shadowOffsetY = 7;
    c.beginPath();
    c.moveTo(-28, -22); c.lineTo(24, -28); c.lineTo(32, -14);
    c.lineTo(32, 14); c.lineTo(24, 28); c.lineTo(-28, 22); c.closePath();
    const slG = c.createLinearGradient(0, -28, 0, 28);
    slG.addColorStop(0, '#FFF2BE'); slG.addColorStop(0.32, '#E0AE4E'); slG.addColorStop(0.78, '#96681A'); slG.addColorStop(1, '#CCA044');
    c.fillStyle = slG; c.fill();
    c.strokeStyle = 'rgba(255, 248, 218, 0.80)'; c.lineWidth = 1.7; c.stroke();
    // 滑块压花脊
    clearShadow(c);
    roundRect(c, -16, -12, 34, 24, 6);
    c.strokeStyle = 'rgba(110, 72, 14, 0.45)'; c.lineWidth = 1.6; c.stroke();

    // 惯性摆动拉片（金属环＋焦糖植鞣革缝线尾片！）
    c.rotate(pullLag);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
    roundRect(c, -86, -16, 78, 32, 16);
    const leaG = c.createLinearGradient(-86, -16, -8, 16);
    leaG.addColorStop(0, '#C2743B'); leaG.addColorStop(0.55, '#9A5122'); leaG.addColorStop(1, '#6E3512');
    c.fillStyle = leaG; c.fill();
    c.strokeStyle = '#E5AF56'; c.lineWidth = 1.8; c.stroke();
    clearShadow(c);
    // 皮革车缝小线＋铜鸡眼孔
    c.strokeStyle = 'rgba(255, 226, 168, 0.65)'; c.lineWidth = 1.3; c.setLineDash([4, 3]);
    roundRect(c, -80, -10, 62, 20, 10); c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.arc(-68, 0, 5.5, 0, Math.PI * 2);
    c.fillStyle = '#182A44'; c.fill();
    c.strokeStyle = '#F5CF76'; c.lineWidth = 2.2; c.stroke();
    // 黄铜转轴扣环
    roundRect(c, -16, -9, 26, 18, 7);
    c.fillStyle = '#FFF3C6'; c.fill();
    c.strokeStyle = '#9C6C1C'; c.lineWidth = 1.4; c.stroke();
    c.restore();

    if (!opts.mini) {
      c.font = `700 72px ${FONT_MONO}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = dtDone > 0 ? '#FFE28E' : '#EFF5FC';
      c.fillText(`${Math.round(p * 100)}%`, 0, -154);
    }
    c.restore();
  }

  function drawCaption(c) {
    c.save();
    c.font = `700 32px ${FONT_CN}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = true ? 'rgba(244, 247, 255, 0.90)' : 'rgba(20, 24, 34, 0.88)';
    c.fillText('03 · 金属拉链', CX, 956);
    c.restore();
  }

  const CONFIG = {"id": "27-progress-zipper", "kind": "zipper", "order": "03", "name": "金属拉链进度条", "shortTitle": "03 · 金属拉链", "enName": "Denim Metal Zipper", "dark": true, "barWidth": 856, "duration": 2.3, "fillS": 0.1, "fillE": 1.48};

  window.ProgressEffect = {
    config: CONFIG,
    evalDemo(pos) {
      const raw = clamp((pos - CONFIG.fillS) / Math.max(0.01, CONFIG.fillE - CONFIG.fillS), 0, 1);
      let p = raw;
      if (CONFIG.kind === 'liquid' || CONFIG.kind === 'magma') {
        p = smootherstep(0, 1, raw);
        p = clamp(p + Math.sin(raw * Math.PI * 3) * 0.022 * Math.sin(raw * Math.PI), 0, 1);
      } else if (CONFIG.kind === 'zipper' || CONFIG.kind === 'jelly') {
        p = easeInOutCubic(raw);
      } else if (CONFIG.kind === 'ink') {
        p = clamp(Math.pow(raw, 0.88) * (1 + 0.04 * Math.sin(raw * Math.PI)), 0, 1);
      }
      return { p, raw, dtDone: Math.max(0, pos - CONFIG.fillE) };
    },
    render(c, p, t, dtDone) {
      drawBg(c, t, p);
      c.save();
      c.translate(CX, CY);
      drawBar03_Zipper(c, p, t, dtDone, {});
      c.restore();
      drawCaption(c);
    },
  };
})();
