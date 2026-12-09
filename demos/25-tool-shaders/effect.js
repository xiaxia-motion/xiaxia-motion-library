// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 06 Paper Shaders（丝绸流体着色器背景）
// 连续 RGB 融色多光团丝绸流场 + 鼠标引力扰动 + 三套色系实时点击丝滑切换，MIT 开源。
(() => {
  'use strict';

  const LW = 1440, LH = 1080;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(clamp(t) * Math.PI);
  const springVal = (t, w = 10.5, z = 0.56) => {
    if (t <= 0) return 0;
    const wd = w * Math.sqrt(Math.max(0.01, 1 - z * z));
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  };

  function hexRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(h1, h2, t) {
    const u = clamp(t);
    const a = hexRgb(h1), b = hexRgb(h2);
    return `rgb(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))})`;
  }
  function rr(c, x, y, w, h, r) {
    const cr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + cr, y);
    c.arcTo(x + w, y, x + w, y + h, cr);
    c.arcTo(x + w, y + h, x, y + h, cr);
    c.arcTo(x, y + h, x, y, cr);
    c.arcTo(x, y, x + w, y, cr);
    c.closePath();
  }

  function drawPromptDock(c, num, toolName, promptText, lt) {
    const bw = 1220, bh = 66, bx = (LW - bw) / 2, by = 24;
    const typeP = clamp(lt / 0.55);
    const sent = lt >= 0.55;
    const shown = promptText.slice(0, Math.max(1, Math.floor(promptText.length * typeP)));
    const pulse = lt >= 0.55 && lt < 0.92 ? Math.sin(clamp((lt - 0.55) / 0.37) * Math.PI) : 0;
    const badgePop = lt < 0.32 ? lerp(0.88, 1.0, springVal(lt / 0.3, 12.5, 0.58)) : 1.0;

    c.save();
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.34)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    rr(c, bx, by, bw, bh, 33); c.fillStyle = 'rgba(18,19,23,0.93)'; c.fill();
    c.restore();

    rr(c, bx, by, bw, bh, 33);
    c.strokeStyle = pulse > 0.1 ? `rgba(198,241,53,${0.4 + pulse * 0.6})` : 'rgba(255,255,255,0.18)';
    c.lineWidth = pulse > 0.1 ? 2.4 : 1.4; c.stroke();

    c.font = `700 19px "OutfitBold", ${FONT_CN}`;
    const badgeTxt = `${num}  ${toolName}`;
    const badgeW = Math.max(176, Math.ceil(c.measureText(badgeTxt).width) + 46);
    c.save();
    c.translate(bx + 12 + badgeW / 2, by + 33); c.scale(badgePop, badgePop);
    rr(c, -badgeW / 2, -22, badgeW, 44, 22); c.fillStyle = '#C6F135'; c.fill();
    c.fillStyle = '#111214'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(badgeTxt, 0, 1);
    c.restore();

    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#F5F6F8'; c.font = `700 22px ${FONT_CN}`;
    c.fillText(shown + (!sent ? '▍' : ''), bx + 12 + badgeW + 22, by + 34);

    rr(c, bx + bw - 126, by + 11, 114, 44, 22);
    c.fillStyle = sent ? (pulse > 0.2 ? '#C6F135' : 'rgba(198,241,53,0.22)') : 'rgba(255,255,255,0.08)';
    c.fill();
    c.fillStyle = sent ? (pulse > 0.2 ? '#111214' : '#C6F135') : '#94A3B8';
    c.font = `700 18px ${FONT_MONO}`; c.textAlign = 'center';
    c.fillText(sent ? '✓ 已生效' : '↵ 发送', bx + bw - 69, by + 34);
    c.textAlign = 'left';
    c.restore();
  }

  const PALS = [
    ['#0B1026', '#2563EB', '#06B6D4', '#818CF8', '#EC4899'],
    ['#1C0B16', '#EA580C', '#F59E0B', '#E11D48', '#A855F7'],
    ['#041A1A', '#059669', '#0EA5E9', '#34D399', '#38BDF8'],
  ];
  const PAL_RGB = PALS.map((row) => row.map(hexRgb));
  const PAL_NAMES = ['极光靛青', '熔岩落日', '深海极光'];
  const BASE_X = LW / 2 - 252;
  const PILL_Y = 656;

  function samplePalette(pos) {
    const p = clamp(pos, 0, 2);
    const i0 = Math.min(1, Math.floor(p));
    const u = p - i0;
    const a = PAL_RGB[i0], b = PAL_RGB[i0 + 1];
    return [0, 1, 2, 3, 4].map((idx) => {
      const r = Math.round(lerp(a[idx][0], b[idx][0], u));
      const g = Math.round(lerp(a[idx][1], b[idx][1], u));
      const bl = Math.round(lerp(a[idx][2], b[idx][2], u));
      return `rgb(${r},${g},${bl})`;
    });
  }

  function renderSilk(c, t, activePos, ptrX, ptrY, pulseAmp) {
    const pal = samplePalette(activePos);
    c.fillStyle = pal[0];
    c.fillRect(0, 0, LW, LH);

    const mx = (ptrX / LW - 0.5) * 0.22;
    const my = (ptrY / LH - 0.5) * 0.2;

    c.save();
    c.globalCompositeOperation = 'screen';
    [
      { cx: 0.25 + 0.18 * Math.sin(t * 1.1) + mx, cy: 0.34 + 0.14 * Math.cos(t * 0.8) + my, r: 720 + pulseAmp * 110, col: pal[1] },
      { cx: 0.76 + 0.16 * Math.cos(t * 0.9) - mx * 0.7, cy: 0.36 + 0.15 * Math.sin(t * 1.2) + my * 0.6, r: 680 + pulseAmp * 90, col: pal[2] },
      { cx: 0.50 + 0.19 * Math.sin(t * 0.8 + 2) + mx * 0.8, cy: 0.74 + 0.12 * Math.cos(t * 1.0) - my * 0.6, r: 760 + pulseAmp * 120, col: pal[3] },
      { cx: 0.20 + 0.15 * Math.cos(t * 1.3 + 1) - mx * 0.5, cy: 0.76 + 0.12 * Math.sin(t * 0.9) + my * 0.7, r: 580 + pulseAmp * 80, col: pal[4] },
    ].forEach((b) => {
      const bx = b.cx * LW, by = b.cy * LH;
      const g = c.createRadialGradient(bx, by, 20, bx, by, b.r);
      g.addColorStop(0, b.col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, LW, LH);
    });
    c.restore();

    c.strokeStyle = `rgba(255,255,255,${(0.22 + pulseAmp * 0.18).toFixed(3)})`;
    c.lineWidth = 1.6;
    for (let k = 0; k < 7; k++) {
      c.beginPath();
      for (let x = 0; x <= LW; x += 24) {
        const pull = Math.exp(-Math.pow((x - ptrX) / 280, 2)) * (ptrY - (210 + k * 108)) * 0.12;
        const y = 210 + k * 108 + Math.sin(x * 0.0042 + t * 1.6 + k * 0.8) * (52 + pulseAmp * 34) + pull;
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }

    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,0.80)';
    c.font = `700 20px ${FONT_MONO}`;
    c.fillText('ZERO GLSL BOILERPLATE  ·  GPU SILK MESH', LW / 2, 408);
    c.fillStyle = '#FFFFFF';
    c.font = `900 108px ${FONT_CN}`;
    c.fillText('丝绸流体背景', LW / 2, 524);

    PAL_NAMES.forEach((_nm, i) => {
      rr(c, BASE_X + i * 176, PILL_Y, 152, 46, 23);
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fill();
    });
    rr(c, BASE_X + activePos * 176, PILL_Y, 152, 46, 23);
    c.fillStyle = '#FFFFFF';
    c.fill();
    PAL_NAMES.forEach((nm, i) => {
      const dist = clamp(1 - Math.abs(activePos - i));
      c.fillStyle = mixHex('#FFFFFF', '#0F172A', dist);
      c.font = `700 20px ${FONT_CN}`;
      c.fillText(nm, BASE_X + i * 176 + 76, PILL_Y + 24);
    });
    c.restore();
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-shaders',
      name: 'Paper Shaders 丝绸流体背景',
      duration: 6.45,
      images: [],
    },
    createLiveState() {
      return {
        t: 0,
        targetPos: 0,
        activePos: 0,
        ptrX: LW / 2,
        ptrY: LH / 2,
        targetPtrX: LW / 2,
        targetPtrY: LH / 2,
        pulse: 0,
      };
    },
    renderDemo(c, lt) {
      const t01 = easeInOutSine(clamp((lt - 1.75) / 0.8));
      const t12 = easeInOutSine(clamp((lt - 3.85) / 0.8));
      renderSilk(c, lt, t01 + t12, LW / 2, LH / 2, 0);
      drawPromptDock(c, '06', 'Paper Shaders', '用 Paper Shaders 跑出零负担动态丝绸着色器背景', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      const k = 1 - Math.pow(0.86, dt * 60);
      st.activePos += (st.targetPos - st.activePos) * k;
      st.ptrX += (st.targetPtrX - st.ptrX) * (1 - Math.pow(0.88, dt * 60));
      st.ptrY += (st.targetPtrY - st.ptrY) * (1 - Math.pow(0.88, dt * 60));
      st.pulse *= Math.pow(0.92, dt * 60);
      renderSilk(c, st.t, st.activePos, st.ptrX, st.ptrY, st.pulse);
      drawPromptDock(c, '06', 'Paper Shaders', '用 Paper Shaders 跑出零负担动态丝绸着色器背景', 2.0);
    },
    onPointerMove(pt, st) {
      st.targetPtrX = clamp(pt.x, 0, LW);
      st.targetPtrY = clamp(pt.y, 0, LH);
    },
    onPointerDown(pt, st, ctx) {
      st.targetPtrX = clamp(pt.x, 0, LW);
      st.targetPtrY = clamp(pt.y, 0, LH);
      // 检查是否点中三枚色系胶囊
      for (let i = 0; i < 3; i++) {
        const px = BASE_X + i * 176;
        if (pt.x >= px - 8 && pt.x <= px + 160 && pt.y >= PILL_Y - 10 && pt.y <= PILL_Y + 56) {
          st.targetPos = i;
          st.pulse = 0.85;
          ctx.audio && ctx.audio.cue('chime');
          ctx.setStatus(`已丝滑融色至「${PAL_NAMES[i]}」色系（移动鼠标牵引流体丝带）`);
          return;
        }
      }
      st.targetPos = (Math.round(st.targetPos) + 1) % 3;
      st.pulse = 1.0;
      ctx.audio && ctx.audio.cue('chime');
      ctx.setStatus(`已切换至「${PAL_NAMES[st.targetPos]}」流光场`);
    },
    onAction(act, st, ctx) {
      if (act === 'p0' || act === 'p1' || act === 'p2') {
        const idx = Number(act[1]);
        st.targetPos = idx;
        st.pulse = 0.7;
        ctx.audio && ctx.audio.cue('chime');
        return `已融色切换至：${PAL_NAMES[idx]}`;
      }
      if (act === 'pulse') {
        st.pulse = 1.15;
        ctx.audio && ctx.audio.cue('pop');
        return '触发流光波纹脉冲扰动！';
      }
      return '';
    },
    onKey(key, st, ctx) {
      const n = Number(key);
      if (n >= 1 && n <= 3) {
        st.targetPos = n - 1;
        st.pulse = 0.7;
        ctx.audio && ctx.audio.cue('chime');
        ctx.setStatus(`已切换色系：${PAL_NAMES[n - 1]}`);
        return true;
      }
      return false;
    },
  };
})();
