// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 04 Rive（矢量状态机大眼精灵）
// 纯 HTML5 Canvas 2D 原片同源渲染 + 鼠标实时眼球/天线追踪与果冻弹跳换表情状态机，MIT 开源。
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
    c.shadowColor = 'rgba(0,0,0,0.24)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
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

  const STATE_NAMES = ['STATE: TRACK 眼球追踪', 'STATE: HAPPY 愉悦响应', 'STATE: FOCUS 惊喜聚焦'];

  function renderBot(c, t, dotX, dotY, alphas, sq, showOrbit) {
    c.fillStyle = '#EBF0FA';
    c.fillRect(0, 0, LW, LH);
    const cx = LW / 2, cy = 562;

    if (showOrbit) {
      c.strokeStyle = 'rgba(37,99,235,0.12)';
      c.lineWidth = 2;
      c.setLineDash([8, 10]);
      c.beginPath(); c.ellipse(cx, cy, 430, 230, 0, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }

    const dx = dotX - cx, dy = dotY - cy, dist = Math.hypot(dx, dy) + 1;
    const scaleReach = clamp(dist / 320, 0, 1);
    const lookX = (dx / dist) * 34 * scaleReach;
    const lookY = (dy / dist) * 24 * scaleReach;
    const bob = Math.sin(t * 3.8) * 10;

    c.save();
    c.translate(cx + lookX * 0.55, cy + bob + lookY * 0.45);
    c.scale(sq, 2 - sq);

    c.fillStyle = 'rgba(30,41,59,0.12)';
    c.beginPath(); c.ellipse(0, 255 - bob, 190, 28, 0, 0, Math.PI * 2); c.fill();

    rr(c, -210, -185, 420, 360, 150);
    c.fillStyle = '#1E293B'; c.fill();
    c.strokeStyle = '#1E293B'; c.lineWidth = 14; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -185); c.quadraticCurveTo(lookX * 1.2, -245, lookX * 1.6, -268); c.stroke();
    c.fillStyle = '#FB7185'; c.beginPath(); c.arc(lookX * 1.6, -270, 22, 0, Math.PI * 2); c.fill();

    rr(c, -162, -124, 324, 236, 98);
    c.fillStyle = '#FFFFFF'; c.fill();

    c.save();
    c.translate(lookX, lookY);
    const [a0, a1, a2] = alphas;
    if (a0 > 0.01) {
      c.save(); c.globalAlpha = a0;
      [-64, 64].forEach((ex) => {
        c.fillStyle = '#0F172A'; c.beginPath(); c.ellipse(ex, -6, 34, 46, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 10, -20, 12, 0, Math.PI * 2); c.fill();
      });
      c.strokeStyle = '#0F172A'; c.lineWidth = 8;
      c.beginPath(); c.arc(0, 44, 24, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.restore();
    }
    if (a1 > 0.01) {
      c.save(); c.globalAlpha = a1;
      c.strokeStyle = '#10B981'; c.lineWidth = 14; c.lineCap = 'round';
      [-64, 64].forEach((ex) => { c.beginPath(); c.arc(ex, 6, 32, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); });
      c.fillStyle = 'rgba(251,113,133,0.35)';
      c.beginPath(); c.ellipse(-108, 34, 26, 14, 0, 0, Math.PI * 2); c.ellipse(108, 34, 26, 14, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0F172A'; c.beginPath(); c.arc(0, 44, 28, 0, Math.PI); c.fill();
      c.restore();
    }
    if (a2 > 0.01) {
      c.save(); c.globalAlpha = a2;
      [-64, 64].forEach((ex) => {
        c.fillStyle = '#2563EB'; c.beginPath(); c.arc(ex, -6, 40, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, -6, 16, 0, Math.PI * 2); c.fill();
      });
      c.strokeStyle = '#0F172A'; c.lineWidth = 8; c.beginPath(); c.arc(0, 56, 14, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    c.restore();
    c.restore();

    c.save();
    c.shadowColor = 'rgba(234,78,34,0.45)'; c.shadowBlur = 24;
    c.fillStyle = '#EA4E22'; c.beginPath(); c.arc(dotX, dotY, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(dotX - 6, dotY - 6, 6, 0, Math.PI * 2); c.fill();
    c.restore();

    rr(c, LW / 2 - 190, 120, 380, 48, 24);
    c.fillStyle = '#FFFFFF'; c.fill();
    c.strokeStyle = 'rgba(30,41,59,0.12)'; c.lineWidth = 1.4; c.stroke();
    c.font = `700 20px ${FONT_CN}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    STATE_NAMES.forEach((nm, i) => {
      if (alphas[i] <= 0.01) return;
      c.save(); c.globalAlpha = alphas[i];
      c.fillStyle = i === 1 ? '#059669' : '#2563EB';
      c.fillText(nm, LW / 2, 145);
      c.restore();
    });
    c.textAlign = 'left';
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-rive',
      name: 'Rive 矢量状态机精灵',
      duration: 5.77,
      images: [],
    },
    createLiveState() {
      return {
        t: 0,
        targetX: LW / 2 + 320,
        targetY: 500,
        dotX: LW / 2 + 320,
        dotY: 500,
        exprIdx: 0,
        alphas: [1, 0, 0],
        bounceT: 9,
        autoOrbit: false,
      };
    },
    renderDemo(c, lt) {
      const cx = LW / 2, cy = 562;
      const ang = lt * 1.45 - 0.8;
      const dotX = cx + Math.cos(ang) * 430;
      const dotY = cy + Math.sin(ang * 1.3) * 230;
      const w1 = easeInOutSine(clamp((lt - 1.92) / 0.38));
      const w2 = easeInOutSine(clamp((lt - 3.72) / 0.38));
      const alphas = [1 - w1, w1 * (1 - w2), w2];
      const b1 = lt > 1.92 ? Math.exp(-(lt - 1.92) * 5.2) * Math.sin((lt - 1.92) * 18) * 0.08 : 0;
      const b2 = lt > 3.72 ? Math.exp(-(lt - 3.72) * 5.2) * Math.sin((lt - 3.72) * 18) * 0.08 : 0;
      renderBot(c, lt, dotX, dotY, alphas, 1.0 + b1 - b2, true);
      drawPromptDock(c, '04', 'Rive', '用 Rive 塞进跟着鼠标转眼睛的状态机矢量角色', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      st.bounceT += dt;
      if (st.autoOrbit) {
        const ang = st.t * 1.45;
        st.targetX = LW / 2 + Math.cos(ang) * 420;
        st.targetY = 562 + Math.sin(ang * 1.3) * 220;
      }
      const follow = 1 - Math.pow(0.75, dt * 60);
      st.dotX += (st.targetX - st.dotX) * follow;
      st.dotY += (st.targetY - st.dotY) * follow;

      const blend = 1 - Math.pow(0.84, dt * 60);
      for (let i = 0; i < 3; i++) {
        const target = i === st.exprIdx ? 1 : 0;
        st.alphas[i] += (target - st.alphas[i]) * blend;
      }
      const bounce = st.bounceT < 1.2 ? Math.exp(-st.bounceT * 5.2) * Math.sin(st.bounceT * 18) * 0.11 : 0;
      renderBot(c, st.t, st.dotX, st.dotY, st.alphas, 1.0 + bounce, st.autoOrbit);
      drawPromptDock(c, '04', 'Rive', '用 Rive 塞进跟着鼠标转眼睛的状态机矢量角色', 2.0);
    },
    onPointerMove(pt, st) {
      st.autoOrbit = false;
      st.targetX = clamp(pt.x, 80, LW - 80);
      st.targetY = clamp(pt.y, 120, LH - 60);
    },
    onPointerDown(pt, st, ctx) {
      st.autoOrbit = false;
      st.targetX = clamp(pt.x, 80, LW - 80);
      st.targetY = clamp(pt.y, 120, LH - 60);
      st.exprIdx = (st.exprIdx + 1) % 3;
      st.bounceT = 0;
      ctx.audio && ctx.audio.cue('pop');
      ctx.setStatus(`状态机已切换：${STATE_NAMES[st.exprIdx]}（移动鼠标让精灵实时追焦！）`);
    },
    onAction(act, st, ctx) {
      if (act === 'state') {
        st.exprIdx = (st.exprIdx + 1) % 3;
        st.bounceT = 0;
        ctx.audio && ctx.audio.cue('pop');
        return `状态机切换为：${STATE_NAMES[st.exprIdx]}`;
      }
      if (act === 'bounce') {
        st.bounceT = 0;
        ctx.audio && ctx.audio.cue('spring');
        return '触发矢量角色果冻弹性挤压回弹！';
      }
      if (act === 'orbit') {
        st.autoOrbit = !st.autoOrbit;
        ctx.audio && ctx.audio.cue('tick');
        return st.autoOrbit ? '已开启自动环绕光球演示' : '已切换为跟随鼠标指针实时追焦';
      }
      return '';
    },
    onKey(key, st, ctx) {
      const n = Number(key);
      if (n >= 1 && n <= 3) {
        st.exprIdx = n - 1;
        st.bounceT = 0;
        ctx.audio && ctx.audio.cue('pop');
        ctx.setStatus(`切换状态：${STATE_NAMES[st.exprIdx]}`);
        return true;
      }
      return false;
    },
  };
})();
