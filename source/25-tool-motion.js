// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 01 Motion（弹簧微交互与共享布局展开）
// 纯 HTML5 Canvas 2D 原片同源渲染 + 4 张卡片自由点击弹簧共享布局展开交互，MIT 开源。
(() => {
  'use strict';

  const LW = 1440, LH = 1080;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t), 5);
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
    c.shadowColor = 'rgba(0,0,0,0.26)';
    c.shadowBlur = 24;
    c.shadowOffsetY = 8;
    rr(c, bx, by, bw, bh, 33);
    c.fillStyle = 'rgba(18,19,23,0.93)';
    c.fill();
    c.restore();

    rr(c, bx, by, bw, bh, 33);
    c.strokeStyle = pulse > 0.1 ? `rgba(198,241,53,${0.4 + pulse * 0.6})` : 'rgba(255,255,255,0.18)';
    c.lineWidth = pulse > 0.1 ? 2.4 : 1.4;
    c.stroke();

    c.font = `700 19px "OutfitBold", ${FONT_CN}`;
    const badgeTxt = `${num}  ${toolName}`;
    const badgeW = Math.max(176, Math.ceil(c.measureText(badgeTxt).width) + 46);
    c.save();
    c.translate(bx + 12 + badgeW / 2, by + 33);
    c.scale(badgePop, badgePop);
    rr(c, -badgeW / 2, -22, badgeW, 44, 22);
    c.fillStyle = '#C6F135';
    c.fill();
    c.fillStyle = '#111214';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(badgeTxt, 0, 1);
    c.restore();

    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#F5F6F8';
    c.font = `700 22px ${FONT_CN}`;
    c.fillText(shown + (!sent ? '▍' : ''), bx + 12 + badgeW + 22, by + 34);

    rr(c, bx + bw - 126, by + 11, 114, 44, 22);
    c.fillStyle = sent ? (pulse > 0.2 ? '#C6F135' : 'rgba(198,241,53,0.22)') : 'rgba(255,255,255,0.08)';
    c.fill();
    c.fillStyle = sent ? (pulse > 0.2 ? '#111214' : '#C6F135') : '#94A3B8';
    c.font = `700 18px ${FONT_MONO}`;
    c.textAlign = 'center';
    c.fillText(sent ? '✓ 已生效' : '↵ 发送', bx + bw - 69, by + 34);
    c.textAlign = 'left';
    c.restore();
  }

  function drawMouseCursor(c, x, y, press = 0, ripple = 0, rippleCol = 'rgba(255,255,255,0.8)') {
    c.save();
    c.translate(x, y);
    if (ripple > 0.01 && ripple < 1) {
      c.strokeStyle = rippleCol;
      c.lineWidth = 3 * (1 - ripple);
      c.beginPath();
      c.arc(0, 0, 10 + ripple * 44, 0, Math.PI * 2);
      c.stroke();
    }
    const sc = lerp(1.0, 0.84, press);
    c.scale(sc, sc);
    c.shadowColor = 'rgba(0,0,0,0.32)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 4;
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(0, 34); c.lineTo(9, 26); c.lineTo(16, 40);
    c.lineTo(22, 37); c.lineTo(15, 23); c.lineTo(26, 22); c.closePath();
    c.fillStyle = '#111827';
    c.fill();
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 2.6;
    c.stroke();
    c.restore();
  }

  function evalMouse(kf, t) {
    if (t <= kf[0].t) return kf[0];
    for (let i = 0; i < kf.length - 1; i++) {
      const a = kf[i], b = kf[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = easeInOutSine((t - a.t) / Math.max(1e-5, b.t - a.t));
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), p: lerp(a.p || 0, b.p || 0, u) };
      }
    }
    return kf[kf.length - 1];
  }

  const CARDS = [
    {
      idx: 0, x: 88, y: 132, w: 612, h: 398, bg: '#262930', accent: '#C6F135',
      title: '微交互按压回弹', sub: 'whileTap + 真实速度继承，松手丝滑回位', tag: 'GESTURE',
      specs: ['STIFFNESS 420', 'DAMPING 28', 'MASS 0.8'],
      notes: ['按压即时响应', '松手零滞后回弹', '支持触控压感'],
    },
    {
      idx: 1, x: 740, y: 132, w: 612, h: 398, bg: '#DF5333', accent: '#FDE68A',
      title: '共享布局无缝展开', sub: '同一元素丝滑插值变为全幅画报', tag: 'LAYOUT ID',
      specs: ['STIFFNESS 320', 'DAMPING 24', 'MASS 0.9'],
      notes: ['自然过冲回弹', '实时继承手速', '零闪烁无缝接管'],
    },
    {
      idx: 2, x: 88, y: 562, w: 612, h: 398, bg: '#3E5B53', accent: '#A7F3D0',
      title: '手势拖拽阻尼', sub: '物理边界回弹不生硬，松手沿速度惯性滑停', tag: 'DRAG',
      specs: ['ELASTIC 0.25', 'BOUNCE 0.45', 'POWER 0.8'],
      notes: ['橡胶边界阻尼', '真实抛掷惯性', '方向锁定平滑'],
    },
    {
      idx: 3, x: 740, y: 562, w: 612, h: 398, bg: '#243447', accent: '#93C5FD',
      title: '列表重排自动补间', sub: '增删排序节点自动 FLIP 滑位不跳帧', tag: 'LAYOUT',
      specs: ['FLIP AUTO', 'Z-INDEX SAFE', '60 FPS GPU'],
      notes: ['增删自动补间', '文字防拉伸校准', '零手写坐标计算'],
    },
  ];

  function drawCardsScene(c, lt, activeIdx, exp, tapDip, showCloseBtn, showDemoCursor, presets) {
    c.fillStyle = '#F6F3EC';
    c.fillRect(0, 0, LW, LH);

    CARDS.filter((cd) => cd.idx !== activeIdx).forEach((cd) => {
      const floatY = Math.sin(lt * 2.2 + cd.idx * 1.4) * 3.5 * (1 - clamp(exp));
      c.save();
      const s = lerp(1, 0.94, clamp(exp));
      c.globalAlpha = lerp(1, 0.22, clamp(exp));
      c.translate(cd.x + cd.w / 2, cd.y + floatY + cd.h / 2);
      c.scale(s, s);
      c.translate(-cd.w / 2, -cd.h / 2);
      rr(c, 0, 0, cd.w, cd.h, 28);
      c.fillStyle = cd.bg;
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.58)';
      c.font = `700 16px ${FONT_MONO}`;
      c.textBaseline = 'middle';
      c.fillText(cd.tag, 36, 48);
      c.fillStyle = '#FFFFFF';
      c.font = `900 34px ${FONT_CN}`;
      c.fillText(cd.title, 36, 282);
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.font = `500 20px ${FONT_CN}`;
      c.fillText(cd.sub, 36, 330);
      c.restore();
    });

    const m = CARDS[activeIdx];
    const mx = lerp(m.x, 88, exp);
    const my = lerp(m.y, 128, exp);
    const mw = lerp(m.w, 1264, exp);
    const mh = lerp(m.h, 836, exp);

    c.save();
    c.translate(mx + mw / 2, my + mh / 2);
    c.scale(1 - tapDip, 1 - tapDip);
    c.translate(-(mx + mw / 2), -(my + mh / 2));
    c.shadowColor = 'rgba(20,16,12,0.28)';
    c.shadowBlur = lerp(18, 56, clamp(exp));
    c.shadowOffsetY = lerp(8, 24, clamp(exp));
    rr(c, mx, my, mw, mh, lerp(28, 36, clamp(exp)));
    c.fillStyle = m.bg;
    c.fill();
    c.shadowColor = 'transparent';

    c.save();
    rr(c, mx, my, mw, mh, lerp(28, 36, clamp(exp)));
    c.clip();

    const orbX = mx + mw - 140 + Math.cos(lt * 1.4) * 26;
    const orbY = my + 170 + Math.sin(lt * 1.8) * 18;
    c.beginPath();
    c.arc(orbX, orbY, lerp(110, 300, clamp(exp)), 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fill();
    c.beginPath();
    c.arc(orbX - 110, orbY + 120, lerp(48, 140, clamp(exp)), 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.06)';
    c.fill();

    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,0.78)';
    c.font = `700 18px ${FONT_MONO}`;
    c.fillText(`MOTION  ·  ${m.tag}${presets ? '  ·  ' + presets : ''}`, mx + 48, my + 56);

    if (showCloseBtn && exp > 0.55) {
      c.save();
      c.globalAlpha = clamp((exp - 0.55) / 0.35);
      rr(c, mx + mw - 156, my + 32, 112, 46, 23);
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.font = `700 18px ${FONT_CN}`;
      c.textAlign = 'center';
      c.fillText('× 收起', mx + mw - 100, my + 56);
      c.textAlign = 'left';
      c.restore();
    }

    c.fillStyle = '#FFFFFF';
    c.font = `900 ${Math.round(lerp(36, 68, clamp(exp)))}px ${FONT_CN}`;
    c.fillText(m.title, mx + 48, my + lerp(278, 224, clamp(exp)));
    c.fillStyle = 'rgba(255,255,255,0.88)';
    c.font = `500 ${Math.round(lerp(20, 30, clamp(exp)))}px ${FONT_CN}`;
    c.fillText(m.sub, mx + 48, my + lerp(328, 304, clamp(exp)));

    if (exp > 0.45) {
      c.globalAlpha = clamp((exp - 0.45) / 0.45);
      c.strokeStyle = m.accent;
      c.lineWidth = 3;
      c.beginPath();
      for (let k = 0; k <= 64; k++) {
        const u = k / 64;
        const wx0 = mx + 48 + u * 520;
        const wy0 = my + 394 - Math.exp(-3.4 * u) * Math.sin(u * 22 - lt * 4.5) * 26;
        if (k === 0) c.moveTo(wx0, wy0);
        else c.lineTo(wx0, wy0);
      }
      c.stroke();

      m.specs.forEach((k, i) => {
        const subFloat = Math.sin(lt * 2.6 + i * 1.2) * 4;
        const hi = 0.2 + 0.08 * Math.max(0, Math.sin(lt * 2.2 - i * 1.4));
        rr(c, mx + 48 + i * 384, my + 462 + subFloat, 356, 240, 22);
        c.fillStyle = `rgba(12,12,16,${hi.toFixed(3)})`;
        c.fill();
        c.fillStyle = m.accent;
        c.font = `700 18px ${FONT_MONO}`;
        c.fillText(k, mx + 78 + i * 384, my + 522 + subFloat);
        c.fillStyle = '#FFFFFF';
        c.font = `700 28px ${FONT_CN}`;
        c.fillText(m.notes[i], mx + 78 + i * 384, my + 592 + subFloat);
      });
    }
    c.restore();
    c.restore();

    if (showDemoCursor) {
      const mKf = [
        { t: 0.0, x: 1180, y: 820, p: 0 },
        { t: 0.9, x: 1020, y: 310, p: 0 }, { t: 1.06, x: 1020, y: 310, p: 1 }, { t: 1.24, x: 1060, y: 340, p: 0 },
        { t: 3.88, x: 1270, y: 196, p: 0 }, { t: 4.04, x: 1270, y: 196, p: 1 }, { t: 4.24, x: 1240, y: 240, p: 0 },
        { t: 5.8, x: 460, y: 720, p: 0 },
      ];
      const mc = evalMouse(mKf, lt);
      let rip = 0;
      if (lt >= 1.06 && lt < 1.56) rip = (lt - 1.06) / 0.5;
      else if (lt >= 4.04 && lt < 4.54) rip = (lt - 4.04) / 0.5;
      drawMouseCursor(c, mc.x, mc.y, mc.p, rip, 'rgba(255,255,255,0.80)');
    }
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-motion',
      name: 'Motion 弹簧微交互',
      duration: 5.8,
      images: [],
    },
    createLiveState() {
      return {
        t: 1.0,
        activeIdx: 1,
        targetExp: 0,
        exp: 0,
        vel: 0,
        bouncy: false,
        tapTimer: 0,
      };
    },
    renderDemo(c, lt) {
      let exp = 0;
      if (lt >= 1.1 && lt < 4.05) exp = springVal((lt - 1.1) / 0.85, 9.8, 0.58);
      else if (lt >= 4.05) exp = 1 - springVal((lt - 4.05) / 0.78, 10.5, 0.62);
      exp = clamp(exp, 0, 1.06);
      const tapDip = lt >= 0.96 && lt < 1.16 ? Math.sin(((lt - 0.96) / 0.2) * Math.PI) * 0.045 : 0;
      drawCardsScene(c, lt, 1, exp, tapDip, false, true, '');
      drawPromptDock(c, '01', 'Motion', '用 Motion 做弹簧微交互和卡片无缝展开', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      // 真实阻尼弹簧数值积分（切换阻尼档位即时生效）
      const k = st.bouncy ? 260 : 190;
      const damp = st.bouncy ? 14 : 21;
      const acc = (st.targetExp - st.exp) * k - st.vel * damp;
      st.vel += acc * dt;
      st.exp = clamp(st.exp + st.vel * dt, -0.02, 1.08);
      if (st.tapTimer > 0) st.tapTimer = Math.max(0, st.tapTimer - dt);
      const tapDip = st.tapTimer > 0 ? Math.sin((st.tapTimer / 0.16) * Math.PI) * 0.04 : 0;
      drawCardsScene(c, st.t, st.activeIdx, Math.max(0, st.exp), tapDip, true, false, st.bouncy ? 'BOUNCY' : 'SPRING');
      drawPromptDock(c, '01', 'Motion', '用 Motion 做弹簧微交互和卡片无缝展开', 2.0);
    },
    onPointerDown(pt, st, ctx) {
      if (st.targetExp > 0.5) {
        st.targetExp = 0;
        st.tapTimer = 0.14;
        ctx.audio && ctx.audio.cue('spring');
        ctx.setStatus('已用共享布局弹簧收起画报，点击任意 4 张卡片均可展开！');
        return;
      }
      const hit = CARDS.find((cd) => pt.x >= cd.x && pt.x <= cd.x + cd.w && pt.y >= cd.y && pt.y <= cd.y + cd.h);
      if (hit) {
        st.activeIdx = hit.idx;
        st.targetExp = 1;
        st.tapTimer = 0.16;
        ctx.audio && ctx.audio.cue('spring');
        ctx.setStatus(`正在弹簧展开「${hit.title}」，点击画面任意处或右上角收起。`);
      }
    },
    onAction(act, st, ctx) {
      if (act === 'toggle') {
        st.targetExp = st.targetExp > 0.5 ? 0 : 1;
        st.tapTimer = 0.16;
        ctx.audio && ctx.audio.cue('spring');
        return st.targetExp ? `已展开「${CARDS[st.activeIdx].title}」` : '已弹簧收起至四宫格';
      }
      if (act === 'next') {
        st.activeIdx = (st.activeIdx + 1) % CARDS.length;
        st.exp = 0;
        st.vel = 0;
        st.targetExp = 1;
        st.tapTimer = 0.16;
        ctx.audio && ctx.audio.cue('spring');
        return `已切换展开：${CARDS[st.activeIdx].title}`;
      }
      if (act === 'physics') {
        st.bouncy = !st.bouncy;
        // 切换弹性档位时立即以新阻尼参数轻弹一次，直观看见 Q 弹 vs 柔阻尼手感差异
        st.targetExp = 1;
        st.exp = 0.62;
        st.vel = 0;
        ctx.audio && ctx.audio.cue('pop');
        return st.bouncy ? '已切换：高弹性 Q 弹过冲参数（stiffness 260 / damping 14）' : '已切换：苹果高阻尼丝滑参数（stiffness 190 / damping 21）';
      }
      return '';
    },
    onKey(key, st, ctx) {
      const n = Number(key);
      if (n >= 1 && n <= 4) {
        st.activeIdx = n - 1;
        st.exp = 0;
        st.vel = 0;
        st.targetExp = 1;
        ctx.audio && ctx.audio.cue('spring');
        ctx.setStatus(`已展开第 ${n} 张卡片：${CARDS[st.activeIdx].title}`);
        return true;
      }
      if (key === 'Escape' || key === ' ') {
        st.targetExp = st.targetExp > 0.5 ? 0 : 1;
        ctx.audio && ctx.audio.cue('spring');
        return true;
      }
      return false;
    },
  };
})();
