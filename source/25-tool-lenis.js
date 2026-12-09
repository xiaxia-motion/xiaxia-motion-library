// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 02 Lenis（惯性阻尼平滑滚动长卷画廊）
// 左栏生硬阶跃跳格 vs 右栏真实 Lenis lerp 阻尼惯性＋速度斜切＋图片视差同屏对照，MIT 开源。
(() => {
  'use strict';

  const LW = 1440, LH = 1080;
  const SCROLL_MAX_DEMO = 1140;
  const SCROLL_MAX_LIVE = 1060;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const springVal = (t, w = 10.5, z = 0.56) => {
    if (t <= 0) return 0;
    const wd = w * Math.sqrt(Math.max(0.01, 1 - z * z));
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  };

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
    c.shadowColor = 'rgba(0,0,0,0.36)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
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

  function drawCoverImg(c, img, x, y, w, h, zoom = 1.0, panX = 0, panY = 0) {
    if (!img) {
      c.fillStyle = '#262624';
      c.fillRect(x, y, w, h);
      return;
    }
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    const ir = img.width / img.height, tr = w / h;
    let dw, dh;
    if (ir > tr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    c.drawImage(img, x + (w - dw) / 2 + panX, y + (h - dh) / 2 + panY, dw, dh);
    c.restore();
  }

  function renderSplitGallery(c, rawStep, smoothY, vel, lerpVal, imgs) {
    c.fillStyle = '#121210';
    c.fillRect(0, 0, LW, LH);
    const photos = [
      { im: imgs.concrete, title: '01  光之混凝土中庭', sub: 'Architectural Daylight Study' },
      { im: imgs.volcano, title: '02  北欧迷雾火山湖', sub: 'Monochrome Leica Print' },
      { im: imgs.chair, title: '03  午后暖石灰石展厅', sub: 'Mid-Century Studio Light' },
    ];
    const lw = 384, hdrTop = 106, hdrH = 64, clipTop = hdrTop + hdrH;

    // 左侧：原生滚屏阶跃跳格
    c.save(); c.beginPath(); c.rect(0, clipTop, lw, LH - clipTop); c.clip();
    c.fillStyle = '#181816'; c.fillRect(0, clipTop, lw, LH - clipTop);
    photos.forEach((ph, i) => {
      const py = clipTop + 26 + i * 540 - rawStep;
      drawCoverImg(c, ph.im, 32, py, lw - 64, 380, 1.0);
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.fillRect(32, py, lw - 64, 380);
      c.fillStyle = '#A1A1AA'; c.font = `500 18px ${FONT_CN}`; c.textBaseline = 'middle';
      c.fillText(ph.title, 32, py + 412);
    });
    c.restore();

    c.fillStyle = '#181816'; c.fillRect(0, 0, lw, clipTop);
    c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, clipTop - 1, lw, 1);
    c.fillStyle = '#EF4444'; c.beginPath(); c.arc(42, hdrTop + hdrH / 2, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#D4D4D8'; c.font = `700 22px ${FONT_CN}`; c.textBaseline = 'middle';
    c.fillText('原生滚屏 · 生硬跳格', 62, hdrTop + hdrH / 2);

    // 右侧：Lenis 丝滑惯性长卷画廊
    const rx = lw + 4, rw = LW - rx;
    c.fillStyle = '#C6F135'; c.fillRect(lw, hdrTop, 4, LH - hdrTop);
    c.save(); c.beginPath(); c.rect(rx, clipTop, rw, LH - clipTop); c.clip();
    c.fillStyle = '#0D0D0C'; c.fillRect(rx, clipTop, rw, LH - clipTop);

    photos.forEach((ph, i) => {
      const py = clipTop + 24 + i * 620 - smoothY;
      const pw = rw - 128, phH = 468;
      c.save();
      c.translate(rx + rw / 2, py + phH / 2);
      c.transform(1, vel * 0.028, 0, 1, 0, 0);
      drawCoverImg(c, ph.im, -pw / 2, -phH / 2, pw, phH, 1.06, 0, -vel * 22);
      c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1.4; c.strokeRect(-pw / 2, -phH / 2, pw, phH);
      c.restore();
      c.fillStyle = '#FFFFFF'; c.font = `900 28px ${FONT_CN}`; c.textBaseline = 'middle';
      c.fillText(ph.title, rx + 64, py + phH + 38);
      c.fillStyle = '#A1A1AA'; c.font = `400 17px ${FONT_MONO}`; c.textAlign = 'right';
      c.fillText(ph.sub, rx + rw - 64, py + phH + 38); c.textAlign = 'left';
    });
    c.restore();

    c.fillStyle = '#0D0D0C'; c.fillRect(rx, 0, rw, clipTop);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(rx, clipTop - 1, rw, 1);
    c.fillStyle = '#C6F135'; c.beginPath(); c.arc(rx + 46, hdrTop + hdrH / 2, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFFFFF'; c.font = `900 24px ${FONT_CN}`; c.textBaseline = 'middle';
    c.fillText('Lenis 丝滑惯性长卷画廊', rx + 66, hdrTop + hdrH / 2);
    c.fillStyle = '#C6F135'; c.font = `700 18px ${FONT_MONO}`; c.textAlign = 'right';
    c.fillText(`LERP ${lerpVal.toFixed(2)}  ·  SCROLL ${Math.round(smoothY)} px`, LW - 46, hdrTop + hdrH / 2);
    c.textAlign = 'left';
  }

  const LERP_MODES = [0.08, 0.04, 0.16];

  window.ToolEffect = {
    config: {
      id: '25-tool-lenis',
      name: 'Lenis 惯性平滑滚动',
      duration: 7.08,
      images: [
        ['concrete', 'assets/p3_gallery_concrete.jpg'],
        ['volcano', 'assets/p3_gallery_volcano.jpg'],
        ['chair', 'assets/p3_gallery_chair.jpg'],
      ],
    },
    createLiveState() {
      return {
        targetY: 220,
        smoothY: 220,
        vel: 0,
        lerpIdx: 0,
        dragging: false,
        lastY: 0,
      };
    },
    renderDemo(c, lt, imgs) {
      let rawStep = 0;
      for (let s = 0; s < 6; s++) {
        const st = 0.65 + s * 0.92;
        rawStep += easeOutCubic(clamp((lt - st) / 0.08)) * (SCROLL_MAX_DEMO / 6);
      }
      const lenisU = clamp((lt - 0.35) / 6.7);
      const smoothY = (1 - Math.pow(1 - lenisU, 2.35)) * SCROLL_MAX_DEMO;
      const nextU = clamp((lt + 0.016 - 0.35) / 6.7);
      const smoothNext = (1 - Math.pow(1 - nextU, 2.35)) * SCROLL_MAX_DEMO;
      const vel = clamp((smoothNext - smoothY) / 14, -1, 1);

      renderSplitGallery(c, rawStep, smoothY, vel, 0.08, imgs);
      drawPromptDock(c, '02', 'Lenis', '用 Lenis 接管页面滚轮，长图摄影画廊丝滑惯性滚动', lt);
    },
    renderLive(c, st, dt, imgs) {
      const k = LERP_MODES[st.lerpIdx];
      const factor = 1 - Math.pow(1 - k, dt * 60);
      const prev = st.smoothY;
      st.smoothY += (st.targetY - st.smoothY) * factor;
      const instVel = clamp((st.smoothY - prev) / 16, -1, 1);
      st.vel += (instVel - st.vel) * 0.25;
      // 左侧严格量化为 180px 阶跃生硬跳格，形成直观体感对比
      const rawStep = Math.round(st.targetY / 180) * 180;
      renderSplitGallery(c, rawStep, st.smoothY, st.vel, k, imgs);
      drawPromptDock(c, '02', 'Lenis', '用 Lenis 接管页面滚轮，长图摄影画廊丝滑惯性滚动', 2.0);
    },
    onWheel(deltaY, _pt, st, ctx) {
      st.targetY = clamp(st.targetY + deltaY * 1.15, 0, SCROLL_MAX_LIVE);
      ctx.setStatus(`目标滚动 ${Math.round(st.targetY)} px · 观察左侧生硬跳格 vs 右侧 Lenis 惯性阻尼`);
    },
    onPointerDown(pt, st) {
      st.dragging = true;
      st.lastY = pt.y;
    },
    onPointerMove(pt, st) {
      if (!st.dragging) return;
      const dy = st.lastY - pt.y;
      st.lastY = pt.y;
      st.targetY = clamp(st.targetY + dy * 1.6, 0, SCROLL_MAX_LIVE);
    },
    onPointerUp(_pt, st) {
      st.dragging = false;
    },
    onAction(act, st, ctx) {
      if (act === 'down') {
        st.targetY = clamp(st.targetY + 420, 0, SCROLL_MAX_LIVE);
        ctx.audio && ctx.audio.cue('tick');
        return `已向下惯性滑行至 ${Math.round(st.targetY)} px`;
      }
      if (act === 'up') {
        st.targetY = 0;
        ctx.audio && ctx.audio.cue('tick');
        return '已平滑阻尼回弹至长卷顶部';
      }
      if (act === 'lerp') {
        st.lerpIdx = (st.lerpIdx + 1) % LERP_MODES.length;
        ctx.audio && ctx.audio.cue('pop');
        return `已切换 Lenis 阻尼系数：LERP ${LERP_MODES[st.lerpIdx].toFixed(2)}`;
      }
      return '';
    },
    onKey(key, st) {
      if (key === 'ArrowDown' || key === ' ') {
        st.targetY = clamp(st.targetY + 320, 0, SCROLL_MAX_LIVE);
        return true;
      }
      if (key === 'ArrowUp') {
        st.targetY = clamp(st.targetY - 320, 0, SCROLL_MAX_LIVE);
        return true;
      }
      return false;
    },
  };
})();
