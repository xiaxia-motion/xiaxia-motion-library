// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》· 02 博朗静音键音量（Braun Ceramic Mute）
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


  function drawSpeakerIcon(c, x, y, sc, col, waves = 0, muted = false, waveCol = null) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-14, -7); c.lineTo(-5, -7); c.lineTo(5, -15);
    c.lineTo(5, 15); c.lineTo(-5, 7); c.lineTo(-14, 7);
    c.closePath(); c.fill();
    if (!muted) {
      c.strokeStyle = waveCol || col; c.lineCap = 'round';
      for (let i = 0; i < waves; i++) {
        const rr = 11 + i * 6.5;
        c.lineWidth = 2.6;
        c.beginPath(); c.arc(6, 0, rr, -0.68, 0.68); c.stroke();
      }
    } else {
      c.strokeStyle = waveCol || '#C9332B'; c.lineWidth = 3.0; c.lineCap = 'round';
      c.beginPath(); c.moveTo(11, -7); c.lineTo(25, 7); c.moveTo(25, -7); c.lineTo(11, 7); c.stroke();
    }
    c.restore();
  }

  let liveOverride = null;

  // ================= 原片同源核心绘制逻辑（博朗静音键音量） =================
  function getVol02State(lt) {
    if (liveOverride !== null) return liveOverride;
    const p = clamp(lt / BAR);
    // 0.00-0.36 顺推至 78% -> 0.36-0.64 咔哒按下实体静音键 MUTE(真音频同步静音反差!) -> 0.64-0.96 弹起回涌 86%!
    let vol = 0.78, muted = false, mutePress = 0;
    if (p < 0.36) {
      vol = lerp(0.28, 0.78, easeInOutCubic(p / 0.36));
    } else if (p < 0.64) {
      muted = true;
      mutePress = easeOutBack(clamp((p - 0.36) / 0.08), 1.1) * (1 - smoothstep(0.60, 0.64, p));
      vol = 0;
    } else {
      vol = lerp(0.0, 0.86, easeOutBack(clamp((p - 0.64) / 0.24), 0.95));
    }
    return { vol: clamp(vol), muted, mutePress };
  }

  function drawVL02_BraunMute(c, lt, opts = {}) {
    const mini = !!opts.mini;
    const { vol, muted, mutePress } = getVol02State(lt);
    const vib = muted ? 0 : beatKick(lt) * vol;

    c.save();

    // 1. 建筑双层落地影＋博朗暖白陶瓷机身
    c.save();
    roundPath(c, -118 + 10, -118 + 16, 236, 236, 26);
    c.fillStyle = 'rgba(34,30,24,0.14)'; c.filter = 'blur(18px)'; c.fill(); c.filter = 'none';
    c.restore();

    roundPath(c, -118, -118, 236, 236, 26);
    const bodyG = linearGrad(c, -118, -118, 118, 118, [[0, '#FFFFFF'], [0.55, '#F6F3EC'], [1, '#E2DDD2']]);
    c.fillStyle = bodyG; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 1.6; c.stroke();
    roundPath(c, -118, -118, 236, 236, 26);
    c.strokeStyle = 'rgba(42,38,32,0.12)'; c.lineWidth = 0.8; c.stroke();

    // 2. 上半部：经典 Dieter Rams 圆形冲孔扬声器栅格（静音时静止，发声时中心孔微颤发声！）
    c.save();
    c.translate(0, -32);
    const rings = [0, 14, 28, 42, 56];
    const counts = [1, 6, 12, 18, 24];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const rr = rings[rIdx];
      const cnt = counts[rIdx];
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * TAU;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        const holeR = 3.1 + (rIdx <= 1 ? vib * 0.45 : 0);
        c.beginPath(); c.arc(px, py, holeR, 0, TAU);
        c.fillStyle = muted ? '#66635E' : '#262523'; c.fill();
      }
    }
    c.restore();

    // 3. 下半部左侧：实体按压式陶瓷静音开关（按下时物理沉降并亮陶红 MUTE！）
    c.save();
    c.translate(-68, 66);
    roundPath(c, -26, -24, 52, 48, 12);
    c.fillStyle = '#DBD6CB'; c.fill();

    const dy = mutePress * 3.5;
    c.save();
    c.translate(0, dy);
    if (!muted) {
      c.shadowColor = 'rgba(34,30,24,0.16)'; c.shadowBlur = 7; c.shadowOffsetY = 3;
    }
    roundPath(c, -23, -21, 46, 42, 10);
    c.fillStyle = muted ? '#D64527' : linearGrad(c, -23, -21, 23, 21, [[0, '#FFFFFF'], [1, '#EAE5DB']]);
    c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = muted ? 'rgba(130,30,15,0.35)' : 'rgba(42,38,32,0.14)';
    c.lineWidth = 1.0; c.stroke();
    drawSpeakerIcon(c, -2, 0, 0.58, muted ? '#FFF9F4' : '#262523', muted ? 0 : (vol > 0.55 ? 2 : 1), muted, muted ? '#FFF9F4' : '#D64527');
    c.restore();
    c.restore();

    // 4. 下半部右侧：博朗陶红横向音量槽与实时刻度
    c.save();
    c.translate(28, 66);
    const tw = 128, th = 14;
    roundPath(c, -tw / 2, -th / 2, tw, th, th / 2);
    c.fillStyle = '#DED9CE'; c.fill();
    c.strokeStyle = 'rgba(42,38,32,0.12)'; c.lineWidth = 0.8; c.stroke();

    const fillW = Math.max(muted ? 0 : 12, tw * vol);
    if (fillW > 1) {
      roundPath(c, -tw / 2, -th / 2, fillW, th, th / 2);
      c.fillStyle = '#D64527'; c.fill();
    }
    // 槽上方精致读数（静音时醒目显示 MUTE！）
    if (!mini) {
      uiText(c, muted ? 'MUTE' : `${Math.round(vol * 100)}%`, 0, -20, 12.5, muted ? '#D64527' : '#3C3A36', 700, 'center', FONT_MONO);
    }
    c.restore();

    c.restore();
  }

  function drawStageBgAndHeader(c, dx, dy) {
    const isDark = false;
    const bg = c.createRadialGradient(CX + dx * 0.35, CY - 20 + dy * 0.35, 60, CX, CY, 960);
    bg.addColorStop(0, '#F6F4EE');
    bg.addColorStop(1, '#E7E2D8');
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

    uiText(c, '02', CX, 78, 17, isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,25,28,0.38)', 600, 'center', FONT_MONO);
    uiText(c, '博朗静音键', CX, 118, 34, isDark ? '#F5F7FB' : '#18191C', 600, 'center', FONT_CN);
  }

  function computeLiveState(live) {
    return { vol: clamp(live.vol), muted: live.muted, mutePress: clamp(live.mutePress) };
  }

  const CONFIG = {"id": "28-volume-braun", "kind": "braun", "order": "02", "name": "博朗静音键音量", "shortTitle": "博朗静音键", "enName": "Braun Ceramic Mute", "dark": false, "axis": "horizontal", "duration": 1.95};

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
      drawVL02_BraunMute(c, lt, { mini: false });
      c.restore();
    },
    renderLive(c, live) {
      liveOverride = computeLiveState(live);
      drawStageBgAndHeader(c, 0, 0);
      c.save();
      c.translate(CX, CY + 24);
      c.scale(2.12, 2.12);
      drawVL02_BraunMute(c, live.clock, { mini: false });
      c.restore();
      liveOverride = null;
    },
  };
})();
