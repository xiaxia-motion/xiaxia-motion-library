// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 08 Sonner + Vaul（堆叠弹窗与景深手势抽屉）
// 苹果级弹簧堆叠弹窗（悬停扇形展开）＋ Vaul 底部手势拖拽抽屉（整页背景真实 3D 圆角缩远），MIT 开源。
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
    c.shadowColor = 'rgba(0,0,0,0.42)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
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
      c.fillStyle = '#2B2621';
      c.fillRect(x, y, w, h);
      return;
    }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const ir = img.width / img.height, tr = w / h;
    let dw, dh;
    if (ir > tr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    c.drawImage(img, x + (w - dw) / 2 + panX, y + (h - dh) / 2 + panY, dw, dh);
    c.restore();
  }

  // 离屏页面画布，用于 Vaul 拉出时整页丝滑圆角缩远
  const pageBuf = document.createElement('canvas');
  pageBuf.width = LW;
  pageBuf.height = LH;
  const pctx = pageBuf.getContext('2d');

  const TOAST_POOL = [
    { t: '订单已确认', s: '北欧牛皮休闲椅 · 顺丰次日达', col: '#10B981' },
    { t: '高清画册生成完毕', s: '已同步至云端设计库', col: '#3B82F6' },
    { t: '全部 8 款动效已接入', s: '页面交互体验升级完成', col: '#F59E0B' },
    { t: '设计令牌已导出', s: 'Tailwind v4 变量表已复制', col: '#8B5CF6' },
    { t: '性能体检满分通过', s: '60 fps 零丢帧 · 首屏 < 120ms', col: '#EC4899' },
  ];

  function renderComposite(c, t, toastsList, fan, dr, sweepPos, imgs, showLiveButtons) {
    pctx.save();
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.fillStyle = '#F3EFE6';
    pctx.fillRect(0, 0, LW, LH);
    drawCoverImg(pctx, imgs.chair, 0, 0, LW, LH, 1.04 + Math.sin(t * 0.45) * 0.02, -Math.sin(t * 0.35) * 14, 0);
    const vg = pctx.createLinearGradient(0, 0, LW * 0.65, 0);
    vg.addColorStop(0, 'rgba(18,17,15,0.68)');
    vg.addColorStop(1, 'rgba(18,17,15,0)');
    pctx.fillStyle = vg;
    pctx.fillRect(0, 0, LW, LH);

    pctx.fillStyle = '#FFFFFF';
    pctx.font = `900 68px ${FONT_CN}`;
    pctx.textBaseline = 'middle';
    pctx.fillText('极简家居画册', 88, 260);
    pctx.fillStyle = 'rgba(255,255,255,0.82)';
    pctx.font = `500 28px ${FONT_CN}`;
    pctx.fillText('Sonner 苹果级堆叠弹窗 ＋ Vaul 真实景深缩放抽屉', 88, 336);

    if (showLiveButtons) {
      // 画布内直观可点击双按钮（便于直接上手体验）
      rr(pctx, 88, 404, 240, 58, 29);
      pctx.fillStyle = 'rgba(255,255,255,0.92)'; pctx.fill();
      pctx.fillStyle = '#0F172A'; pctx.font = `700 21px ${FONT_CN}`; pctx.textAlign = 'center';
      pctx.fillText('+ 弹出 Sonner 通知', 208, 434);

      rr(pctx, 346, 404, 248, 58, 29);
      pctx.fillStyle = '#C6F135'; pctx.fill();
      pctx.fillStyle = '#111214';
      pctx.fillText(dr > 0.5 ? '↓ 收起 Vaul 抽屉' : '↑ 拉出 Vaul 抽屉', 470, 434);
      pctx.textAlign = 'left';
    }

    // 渲染所有活跃的 Sonner 弹簧堆叠弹窗
    for (let i = 0; i < toastsList.length; i++) {
      const item = toastsList[i];
      if (item.alpha <= 0.005) continue;
      let rank = 0;
      for (let j = i + 1; j < toastsList.length; j++) rank += clamp(toastsList[j].enter, 0, 1);
      if (rank > 3.2) continue;
      const tw = 460, th = 104, bx = LW - tw - 64, baseY = 816;
      const enterSlide = (1 - clamp(item.enter, 0, 1.08)) * 84;
      const ty = lerp(baseY - rank * 18, baseY - rank * (th + 14), fan) + enterSlide;
      const s = lerp(1 - rank * 0.06, 1, fan) * lerp(0.92, 1.0, clamp(item.enter, 0, 1));
      pctx.save();
      pctx.globalAlpha = item.alpha * clamp(lerp(1 - rank * 0.22, 1, fan), 0.12, 1);
      pctx.translate(bx + tw / 2, ty + th / 2);
      pctx.scale(s, s);
      pctx.shadowColor = 'rgba(0,0,0,0.28)'; pctx.shadowBlur = 28; pctx.shadowOffsetY = 12;
      rr(pctx, -tw / 2, -th / 2, tw, th, 20); pctx.fillStyle = 'rgba(255,255,255,0.96)'; pctx.fill();
      pctx.shadowColor = 'transparent';
      pctx.beginPath(); pctx.arc(-tw / 2 + 34, 0, 11, 0, Math.PI * 2); pctx.fillStyle = item.col; pctx.fill();
      pctx.fillStyle = '#0F172A'; pctx.font = `700 23px ${FONT_CN}`; pctx.textBaseline = 'middle';
      pctx.fillText(item.t, -tw / 2 + 62, -14);
      pctx.fillStyle = '#64748B'; pctx.font = `400 17px ${FONT_CN}`;
      pctx.fillText(item.s, -tw / 2 + 62, 18);
      pctx.restore();
    }
    pctx.restore();

    // 主画布：深空底层 + 整页真实 3D 景深圆角缩远
    c.fillStyle = '#08090C';
    c.fillRect(0, 0, LW, LH);
    const pageSc = lerp(1.0, 0.82, dr);
    const pageY = lerp(0, 26, dr);
    const pageR = lerp(0, 32, dr);

    c.save();
    c.translate(LW / 2, LH / 2 + pageY);
    c.scale(pageSc, pageSc);
    c.translate(-LW / 2, -LH / 2);
    rr(c, 0, 0, LW, LH, pageR);
    c.save();
    c.clip();
    c.drawImage(pageBuf, 0, 0, LW, LH);
    if (dr > 0.01) {
      c.fillStyle = `rgba(0,0,0,${dr * 0.42})`;
      c.fillRect(0, 0, LW, LH);
    }
    c.restore();
    c.restore();

    // Vaul 底部手势抽屉
    if (dr > 0.005) {
      const dw = 1180, dh = 474, dx = (LW - dw) / 2;
      const dy = lerp(LH + 40, 500, dr);
      c.save();
      c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 54; c.shadowOffsetY = -12;
      rr(c, dx, dy, dw, dh, 34); c.fillStyle = '#FFFFFF'; c.fill();
      c.restore();

      rr(c, LW / 2 - 48, dy + 22, 96, 8, 4); c.fillStyle = '#D1D5DB'; c.fill();
      c.fillStyle = '#0F172A'; c.font = `900 42px ${FONT_CN}`; c.textBaseline = 'middle';
      c.fillText('Vaul 原生景深手势抽屉', dx + 64, dy + 108);
      c.fillStyle = '#64748B'; c.font = `500 24px ${FONT_CN}`;
      c.fillText('拉出抽屉的同时，整张网页背景自动圆角缩远（按住顶部横条可上下拖拽）', dx + 64, dy + 172);

      ['阻尼拖拽回弹', '背景真实 3D 景深缩远', '移动端零配置即用'].forEach((tg, i) => {
        const focus = clamp(1 - Math.abs(sweepPos - i) * 1.15);
        rr(c, dx + 64 + i * 356, dy + 244 - focus * 5, 336, 100, 18);
        c.fillStyle = mixHex('#F3F4F6', '#ECFCCB', focus); c.fill();
        if (focus > 0.05) {
          c.strokeStyle = `rgba(101,163,13,${focus * 0.85})`; c.lineWidth = 2.2; c.stroke();
        }
        c.fillStyle = '#111827'; c.font = `700 24px ${FONT_CN}`; c.textAlign = 'center';
        c.fillText(tg, dx + 232 + i * 356, dy + 295 - focus * 5);
      });
      c.textAlign = 'left';
    }
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-sonner-vaul',
      name: 'Sonner 弹窗 + Vaul 景深抽屉',
      duration: 6.64,
      images: [['chair', 'assets/p3_gallery_chair.jpg']],
    },
    createLiveState() {
      return {
        t: 0,
        toasts: [
          { ...TOAST_POOL[0], bornAt: -1.0, enter: 1, alpha: 1 },
          { ...TOAST_POOL[1], bornAt: -0.5, enter: 1, alpha: 1 },
        ],
        nextPoolIdx: 2,
        fanTarget: 0,
        fan: 0,
        drawerTarget: 0,
        drawer: 0,
        draggingDrawer: false,
        dragStartY: 0,
        dragStartDr: 0,
      };
    },
    renderDemo(c, lt, imgs) {
      const tStarts = [0.55, 1.12, 1.68];
      const toasts = tStarts.map((st, i) => ({
        ...TOAST_POOL[i],
        enter: lt < st ? 0 : springVal((lt - st) / 0.42, 11.2, 0.64),
        alpha: lt < st ? 0 : easeOutQuint(clamp((lt - st) / 0.2)),
      }));
      const fanOpen = easeOutQuint(clamp((lt - 2.02) / 0.38));
      const fanClose = easeInOutSine(clamp((lt - 2.68) / 0.34));
      const fan = clamp(fanOpen - fanClose);
      const dr = lt < 2.9 ? 0 : easeOutQuint(clamp((lt - 2.9) / 0.88));
      const sweep = clamp((lt - 3.65) / 2.6) * 2.4;
      renderComposite(c, lt, toasts, fan, dr, sweep, imgs, false);
      drawPromptDock(c, '08', 'Sonner + Vaul', '用 Sonner 叠苹果级通知，配 Vaul 景深缩放抽屉', lt);
    },
    renderLive(c, st, dt, imgs) {
      st.t += dt;
      for (const item of st.toasts) {
        const age = Math.max(0, st.t - item.bornAt);
        item.enter = springVal(age / 0.42, 11.2, 0.64);
        item.alpha = easeOutQuint(clamp(age / 0.2));
      }
      const k = 1 - Math.pow(0.84, dt * 60);
      st.fan += (st.fanTarget - st.fan) * k;
      if (!st.draggingDrawer) {
        st.drawer += (st.drawerTarget - st.drawer) * k;
      }
      const sweep = (Math.sin(st.t * 1.1) * 0.5 + 0.5) * 2.0;
      renderComposite(c, st.t, st.toasts, st.fan, st.drawer, sweep, imgs, true);
      drawPromptDock(c, '08', 'Sonner + Vaul', '用 Sonner 叠苹果级通知，配 Vaul 景深缩放抽屉', 2.0);
    },
    onPointerMove(pt, st) {
      if (st.draggingDrawer) {
        const dy = pt.y - st.dragStartY;
        st.drawer = clamp(st.dragStartDr - dy / 520, 0, 1.05);
        return;
      }
      // 悬停右下角通知堆时自动扇形展开
      const overToasts = st.drawer < 0.2 && pt.x > LW - 560 && pt.y > 480 && pt.y < 960;
      st.fanTarget = overToasts ? 1 : 0;
    },
    onPointerDown(pt, st, ctx) {
      // 如果抽屉已打开，点抽屉区启动拖拽，点暗色背景收起抽屉
      if (st.drawer > 0.35) {
        const dy = lerp(LH + 40, 500, st.drawer);
        if (pt.y >= dy && pt.x >= 130 && pt.x <= LW - 130) {
          st.draggingDrawer = true;
          st.dragStartY = pt.y;
          st.dragStartDr = st.drawer;
          return;
        }
        st.drawerTarget = 0;
        ctx.audio && ctx.audio.cue('drawer');
        ctx.setStatus('已收起 Vaul 手势抽屉，背景恢复 100% 满幅');
        return;
      }
      // 点击画布内「+ 弹出 Sonner 通知」按钮
      if (pt.x >= 88 && pt.x <= 328 && pt.y >= 404 && pt.y <= 462) {
        const tmpl = TOAST_POOL[st.nextPoolIdx % TOAST_POOL.length];
        st.nextPoolIdx += 1;
        st.toasts.push({ ...tmpl, bornAt: st.t, enter: 0, alpha: 0 });
        if (st.toasts.length > 5) st.toasts.shift();
        ctx.audio && ctx.audio.cue('pop');
        ctx.setStatus(`已弹出新通知「${tmpl.t}」，悬停右下角通知堆可扇形展开！`);
        return;
      }
      // 点击画布内「↑ 拉出 Vaul 抽屉」按钮
      if (pt.x >= 346 && pt.x <= 594 && pt.y >= 404 && pt.y <= 462) {
        st.drawerTarget = 1;
        ctx.audio && ctx.audio.cue('drawer');
        ctx.setStatus('已拉出 Vaul 景深手势抽屉，按住抽屉可向下拖收或点上方暗区关闭');
        return;
      }
      // 点击其他区域默认切换抽屉或推新通知
      st.drawerTarget = st.drawerTarget > 0.5 ? 0 : 1;
      ctx.audio && ctx.audio.cue('drawer');
      ctx.setStatus(st.drawerTarget ? '已拉出 Vaul 景深手势抽屉' : '已收起 Vaul 景深手势抽屉');
    },
    onPointerUp(_pt, st, ctx) {
      if (!st.draggingDrawer) return;
      st.draggingDrawer = false;
      st.drawerTarget = st.drawer > 0.55 ? 1 : 0;
      ctx.audio && ctx.audio.cue('drawer');
    },
    onAction(act, st, ctx) {
      if (act === 'toast') {
        st.drawerTarget = 0;
        const tmpl = TOAST_POOL[st.nextPoolIdx % TOAST_POOL.length];
        st.nextPoolIdx += 1;
        st.toasts.push({ ...tmpl, bornAt: st.t, enter: 0, alpha: 0 });
        if (st.toasts.length > 5) st.toasts.shift();
        ctx.audio && ctx.audio.cue('pop');
        return `弹出新通知「${tmpl.t}」（当前堆叠 ${Math.min(3, st.toasts.length)} 层）`;
      }
      if (act === 'fan') {
        st.drawerTarget = 0;
        st.fanTarget = st.fanTarget > 0.5 ? 0 : 1;
        ctx.audio && ctx.audio.cue('spring');
        return st.fanTarget ? '已扇形展开全部 Sonner 通知卡' : '已收拢为苹果级立体叠卡';
      }
      if (act === 'drawer') {
        st.drawerTarget = st.drawerTarget > 0.5 ? 0 : 1;
        ctx.audio && ctx.audio.cue('drawer');
        return st.drawerTarget ? '已拉出 Vaul 景深抽屉，观察背景同步圆角缩远' : '已收起 Vaul 景深抽屉';
      }
      return '';
    },
    onKey(key, st, ctx) {
      if (key === ' ') {
        st.drawerTarget = st.drawerTarget > 0.5 ? 0 : 1;
        ctx.audio && ctx.audio.cue('drawer');
        return true;
      }
      if (key === 'Escape' && st.drawerTarget > 0.5) {
        st.drawerTarget = 0;
        ctx.audio && ctx.audio.cue('drawer');
        return true;
      }
      return false;
    },
  };
})();
