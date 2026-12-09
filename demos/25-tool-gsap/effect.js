// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 03 GSAP（ScrollTrigger 电影级滚轮时间轴）
// 纯 HTML5 Canvas 2D 原片同源渲染 + 鼠标滚轮/拖拽逐帧推进与毫秒级倒带交互，MIT 开源。
(() => {
  'use strict';

  const LW = 1440, LH = 1080;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(clamp(t) * Math.PI);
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

  function renderTimeline(c, p, idleT) {
    c.fillStyle = '#0D0F0E';
    c.fillRect(0, 0, LW, LH);

    const ty = 170;
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(72, ty); c.lineTo(LW - 72, ty); c.stroke();
    for (let k = 0; k <= 64; k++) {
      const tx = 72 + (k / 64) * (LW - 144);
      const maj = k % 8 === 0;
      c.beginPath(); c.moveTo(tx, ty - (maj ? 16 : 7)); c.lineTo(tx, ty + (maj ? 16 : 7)); c.stroke();
    }
    const playX = 72 + p * (LW - 144);
    c.strokeStyle = '#C6F135';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(playX, ty - 26); c.lineTo(playX, ty + 28); c.stroke();
    c.fillStyle = '#C6F135';
    c.font = `700 20px ${FONT_MONO}`;
    c.textBaseline = 'middle';
    c.fillText(
      `SCRUB  ${Math.round(p * 100)}%   FRAME ${String(Math.round(p * 360)).padStart(3, '0')}`,
      clamp(playX + 14, 72, LW - 340),
      ty - 38
    );

    const split = easeOutCubic(p) * 185;
    const cy = 568;

    c.save();
    c.translate(LW / 2, cy);
    c.scale(lerp(0.32, 1.0, p), lerp(0.32, 1.0, p));
    c.rotate(p * Math.PI * 1.45 + idleT * 0.14);
    c.globalAlpha = clamp(0.18 + p * 1.2);
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i / 6) * Math.PI * 2);
      rr(c, -22, -162, 44, 114, 12);
      c.fillStyle = i % 2 === 0 ? '#C6F135' : 'rgba(198,241,53,0.22)';
      c.fill();
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, 56, 0, Math.PI * 2);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#C6F135'; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
    c.restore();

    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFFFFF';
    c.font = `700 128px "OutfitBold", ${FONT_CN}`;
    c.fillText('SCROLL', LW / 2 - p * 110, cy - 82 - split * 0.72);
    c.fillStyle = '#C6F135';
    c.fillText('CINEMA', LW / 2 + p * 110, cy + 82 + split * 0.72);
    c.restore();

    c.fillStyle = 'rgba(255,255,255,0.65)';
    c.font = `700 22px ${FONT_CN}`;
    c.textBaseline = 'middle';
    c.fillText('滚轮前推 / 横拖 → 分镜展开', 88, 948);
    c.textAlign = 'right';
    c.fillText('滚轮回拉 → 毫秒倒带', LW - 88, 948);
    c.textAlign = 'left';
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-gsap',
      name: 'GSAP ScrollTrigger 电影时间轴',
      duration: 6.32,
      images: [],
    },
    createLiveState() {
      return {
        t: 0,
        targetP: 0.48,
        p: 0.48,
        dragging: false,
      };
    },
    renderDemo(c, lt) {
      const p =
        lt < 0.25
          ? 0
          : lt < 3.85
          ? easeInOutSine((lt - 0.25) / 3.6)
          : lerp(1.0, 0.56, easeInOutSine((lt - 3.85) / 2.47));
      renderTimeline(c, p, lt);
      drawPromptDock(c, '03', 'GSAP', '用 GSAP ScrollTrigger 把滚轮绑定成电影分镜时间轴', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      st.p += (st.targetP - st.p) * (1 - Math.pow(0.82, dt * 60));
      renderTimeline(c, st.p, st.t * 0.35);
      drawPromptDock(c, '03', 'GSAP', '用 GSAP ScrollTrigger 把滚轮绑定成电影分镜时间轴', 2.0);
    },
    onWheel(deltaY, _pt, st, ctx) {
      st.targetP = clamp(st.targetP + deltaY * 0.0008, 0, 1);
      ctx.setStatus(`时间轴绑定 SCRUB ${Math.round(st.targetP * 100)}%（FRAME ${String(Math.round(st.targetP * 360)).padStart(3, '0')}）`);
    },
    onPointerDown(pt, st, ctx) {
      st.dragging = true;
      st.targetP = clamp((pt.x - 72) / (LW - 144), 0, 1);
      ctx.audio && ctx.audio.cue('tick');
    },
    onPointerMove(pt, st, ctx) {
      if (!st.dragging) return;
      st.targetP = clamp((pt.x - 72) / (LW - 144), 0, 1);
      ctx.setStatus(`拖拽电影时间轴：${Math.round(st.targetP * 100)}%`);
    },
    onPointerUp(_pt, st) {
      st.dragging = false;
    },
    onAction(act, st, ctx) {
      if (act === 'forward') {
        st.targetP = 1.0;
        ctx.audio && ctx.audio.cue('spring');
        return '已前推至 100%（FRAME 360）完整展开排版';
      }
      if (act === 'mid') {
        st.targetP = 0.55;
        ctx.audio && ctx.audio.cue('tick');
        return '已定格于 55%（FRAME 198）中段分镜';
      }
      if (act === 'rewind') {
        st.targetP = 0.0;
        ctx.audio && ctx.audio.cue('spring');
        return '已毫秒倒带回 0%（FRAME 000）';
      }
      return '';
    },
    onKey(key, st) {
      if (key === 'ArrowRight' || key === 'ArrowDown') {
        st.targetP = clamp(st.targetP + 0.12, 0, 1);
        return true;
      }
      if (key === 'ArrowLeft' || key === 'ArrowUp') {
        st.targetP = clamp(st.targetP - 0.12, 0, 1);
        return true;
      }
      return false;
    },
  };
})();
