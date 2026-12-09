// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 07 NumberFlow（机械滚轮逐位跳数器）
// 7 位独立裁切机械滚轮连续转动 + 自动伸展千分位宽度 + 增长率胶囊与趋势线联动，MIT 开源。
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
    c.shadowColor = 'rgba(0,0,0,0.22)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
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

  function drawDrumsScene(c, t, titleEntries, wheels, visSlot, rateVal, curveP) {
    c.fillStyle = '#F4F6F2';
    c.fillRect(0, 0, LW, LH);
    c.strokeStyle = 'rgba(15,23,42,0.05)';
    c.lineWidth = 1;
    for (let x = 0; x < LW; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, LH); c.stroke(); }
    for (let y = 0; y < LH; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(LW, y); c.stroke(); }

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `700 28px ${FONT_CN}`;
    titleEntries.forEach(([txt, al]) => {
      if (al <= 0.01) return;
      c.save(); c.globalAlpha = al; c.fillStyle = '#64748B'; c.fillText(txt, LW / 2, 330); c.restore();
    });

    const comma1Vis = visSlot[0];
    const comma2Vis = visSlot[3];
    const dH = 200, dW = 104, dollarW = 94, commaW = 46;
    const items = [{ type: '$', w: dollarW, vis: 1 }];
    for (let k = 0; k < 7; k++) {
      items.push({ type: 'd', k, w: dW * visSlot[k], vis: visSlot[k] });
      if (k === 0) items.push({ type: ',', w: commaW * comma1Vis, vis: comma1Vis });
      if (k === 3) items.push({ type: ',', w: commaW * comma2Vis, vis: comma2Vis });
    }
    const totalW = items.reduce((acc, it) => acc + it.w, 0);

    c.save();
    let dx = (LW - totalW) / 2;
    c.font = `700 176px "OutfitBold", ${FONT_CN}`;
    items.forEach((it) => {
      if (it.vis <= 0.01) return;
      c.save();
      c.beginPath(); c.rect(dx, 522 - dH * 0.56, it.w, dH * 1.12); c.clip();
      c.globalAlpha = it.vis;
      if (it.type === '$' || it.type === ',') {
        c.fillStyle = it.type === '$' ? '#10B981' : '#94A3B8';
        c.fillText(it.type, dx + it.w / 2, 526);
      } else {
        const wv = ((wheels[it.k] % 10) + 10) % 10;
        const baseD = Math.floor(wv) % 10;
        const frac = wv - Math.floor(wv);
        c.fillStyle = '#0F172A';
        c.fillText(String(baseD), dx + it.w / 2, 526 - frac * dH);
        if (frac > 0.002) {
          c.fillText(String((baseD + 1) % 10), dx + it.w / 2, 526 + (1 - frac) * dH);
        }
      }
      c.restore();
      dx += it.w;
    });
    c.restore();

    const topFade = c.createLinearGradient(0, 408, 0, 444);
    topFade.addColorStop(0, 'rgba(244,246,242,0.95)'); topFade.addColorStop(1, 'rgba(244,246,242,0)');
    c.fillStyle = topFade; c.fillRect(140, 408, LW - 280, 36);
    const botFade = c.createLinearGradient(0, 604, 0, 640);
    botFade.addColorStop(0, 'rgba(244,246,242,0)'); botFade.addColorStop(1, 'rgba(244,246,242,0.95)');
    c.fillStyle = botFade; c.fillRect(140, 604, LW - 280, 36);

    c.strokeStyle = 'rgba(15,23,42,0.14)';
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(160, 408); c.lineTo(LW - 160, 408); c.moveTo(160, 640); c.lineTo(LW - 160, 640); c.stroke();

    const pillPulse = 1 + Math.sin(t * 3.2) * 0.012;
    c.save(); c.translate(LW / 2, 741); c.scale(pillPulse, pillPulse);
    rr(c, -146, -33, 292, 66, 33); c.fillStyle = '#10B981'; c.fill();
    c.fillStyle = '#FFFFFF'; c.font = `700 32px ${FONT_MONO}`;
    c.fillText(`+${rateVal.toFixed(1)}%`, 0, 1);
    c.restore();

    c.strokeStyle = 'rgba(16,185,129,0.42)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    const steps = Math.max(2, Math.floor(clamp(curveP) * 60));
    for (let i = 0; i <= steps; i++) {
      const f = i / 60;
      const sx = 360 + f * 720;
      const sy = 880 - Math.pow(f, 1.8) * 68 - Math.sin(f * 14) * 5;
      if (i === 0) c.moveTo(sx, sy);
      else c.lineTo(sx, sy);
    }
    c.stroke();
    c.textAlign = 'left';
  }

  function valueToDigits(val) {
    const s = String(Math.max(0, Math.min(9999999, Math.round(val)))).padStart(7, '0');
    return s.split('').map(Number);
  }

  function visibleMaskFor(val) {
    const len = String(Math.max(1, Math.round(val))).length;
    const firstIdx = Math.max(0, 7 - len);
    return [0, 1, 2, 3, 4, 5, 6].map((k) => (k >= firstIdx ? 1 : 0));
  }

  function setLiveTarget(st, newVal) {
    st.targetVal = clamp(Math.round(newVal), 1284, 9876540);
    const nextDigits = valueToDigits(st.targetVal);
    st.fromWheels = st.curWheels.slice();
    st.toWheels = nextDigits.map((d, k) => {
      const curMod = ((Math.round(st.curWheels[k]) % 10) + 10) % 10;
      const forward = (d - curMod + 10) % 10;
      const extraTurns = k >= 4 ? (k - 3) * 10 : 0;
      return st.curWheels[k] + forward + extraTurns;
    });
    st.animT = 0;
    st.targetMask = visibleMaskFor(st.targetVal);
    st.targetRate = Math.min(999.9, 12.4 + Math.log10(st.targetVal / 1284 + 1) * 148);
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-numberflow',
      name: 'NumberFlow 机械数字滚轮',
      duration: 6.54,
      images: [],
    },
    createLiveState() {
      const initDigits = valueToDigits(1284);
      return {
        t: 0,
        targetVal: 1284,
        curWheels: initDigits.slice(),
        fromWheels: initDigits.slice(),
        toWheels: initDigits.slice(),
        animT: 1,
        curMask: visibleMaskFor(1284),
        targetMask: visibleMaskFor(1284),
        rateVal: 12.4,
        targetRate: 12.4,
        curveP: 0.25,
        stepIdx: 0,
      };
    },
    renderDemo(c, lt) {
      const u1 = easeInOutSine(clamp((lt - 0.3) / 2.8));
      const u2 = easeInOutSine(clamp((lt - 3.1) / 3.05));
      const dStart = [1, 2, 0, 1, 2, 8, 4];
      const dMid = [1, 2, 4, 8, 9, 2, 0];
      const dEnd = [1, 2, 8, 4, 6, 9, 0];
      const turns1 = [0, 0, 0, 0, 1, 2, 3];
      const turns2 = [0, 0, 1, 1, 2, 3, 4];
      const wheels = [0, 1, 2, 3, 4, 5, 6].map((k) => {
        const delta1 = ((dMid[k] - dStart[k] + 10) % 10) + turns1[k] * 10;
        const delta2 = ((dEnd[k] - dMid[k] + 10) % 10) + turns2[k] * 10;
        return dStart[k] + u1 * delta1 + u2 * delta2;
      });
      const visSlot = [
        easeOutQuint(clamp((u2 - 0.1) / 0.24)),
        easeOutQuint(clamp((u2 - 0.04) / 0.24)),
        easeOutQuint(clamp((u1 - 0.06) / 0.24)),
        1, 1, 1, 1,
      ];
      const lb0 = 1 - easeInOutSine(clamp((lt - 1.35) / 0.45));
      const lb1 = easeInOutSine(clamp((lt - 1.35) / 0.45)) * (1 - easeInOutSine(clamp((lt - 3.65) / 0.45)));
      const lb2 = easeInOutSine(clamp((lt - 3.65) / 0.45));
      const rateVal = lerp(lerp(12.4, 168.5, u1), 428.9, u2);
      const curveP = clamp((lt - 0.15) / 6.2);

      drawDrumsScene(c, lt, [['今日实时营收', lb0], ['本周累计营收', lb1], ['本月突破营收', lb2]], wheels, visSlot, rateVal, curveP);
      drawPromptDock(c, '07', 'NumberFlow', '用 NumberFlow 让营收金额像机械滚轮一样流畅跳变', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      st.animT = clamp(st.animT + dt / 1.15, 0, 1);
      const u = easeOutQuint(st.animT);
      for (let k = 0; k < 7; k++) {
        st.curWheels[k] = lerp(st.fromWheels[k], st.toWheels[k], u);
        st.curMask[k] += (st.targetMask[k] - st.curMask[k]) * (1 - Math.pow(0.84, dt * 60));
      }
      st.rateVal += (st.targetRate - st.rateVal) * (1 - Math.pow(0.88, dt * 60));
      const targetCurve = clamp(0.2 + Math.log10(st.targetVal / 1284 + 1) * 0.26, 0.2, 1.0);
      st.curveP += (targetCurve - st.curveP) * (1 - Math.pow(0.88, dt * 60));

      const label = st.targetVal >= 1000000 ? '本月突破营收（点击数字继续跳增）' : st.targetVal >= 10000 ? '本周累计营收（点击数字继续跳增）' : '今日实时营收（点击数字体验滚轮跳变）';
      drawDrumsScene(c, st.t, [[label, 1]], st.curWheels, st.curMask, st.rateVal, st.curveP);
      drawPromptDock(c, '07', 'NumberFlow', '用 NumberFlow 让营收金额像机械滚轮一样流畅跳变', 2.0);
    },
    onPointerDown(_pt, st, ctx) {
      const presets = [48920, 268450, 1284690, 3890520, 1284];
      const next = presets[st.stepIdx % presets.length];
      st.stepIdx += 1;
      setLiveTarget(st, next);
      ctx.audio && ctx.audio.cue('wheel');
      ctx.setStatus(`机械滚轮正在滚动至 $${next.toLocaleString('en-US')}`);
    },
    onAction(act, st, ctx) {
      if (act === 'add10k') {
        setLiveTarget(st, st.targetVal + 12500);
        ctx.audio && ctx.audio.cue('wheel');
        return `金额递增至 $${st.targetVal.toLocaleString('en-US')}`;
      }
      if (act === 'add250k') {
        setLiveTarget(st, st.targetVal + 250000);
        ctx.audio && ctx.audio.cue('wheel');
        return `金额跃升至 $${st.targetVal.toLocaleString('en-US')}`;
      }
      if (act === 'surge') {
        const next = st.targetVal < 1000000 ? 1284690 : 4928160;
        setLiveTarget(st, next);
        ctx.audio && ctx.audio.cue('chime');
        return `触发 7 位满屏跳数：$${next.toLocaleString('en-US')}`;
      }
      if (act === 'reset') {
        setLiveTarget(st, 1284);
        ctx.audio && ctx.audio.cue('tick');
        return '已平滑收缩回 $1,284';
      }
      return '';
    },
    onKey(key, st, ctx) {
      if (key === ' ' || key === 'Enter') {
        setLiveTarget(st, st.targetVal + 37650);
        ctx.audio && ctx.audio.cue('wheel');
        ctx.setStatus(`金额滚轮跳变至 $${st.targetVal.toLocaleString('en-US')}`);
        return true;
      }
      return false;
    },
  };
})();
