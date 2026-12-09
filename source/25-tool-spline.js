// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》· 05 Spline（3D 虹彩玻璃环雕塑）
// 纯 HTML5 Canvas 2D 实时 3D 透视曲面投影 + 鼠标 360° 惯性拖拽旋转、滚轮缩放与材质切换，MIT 开源。
(() => {
  'use strict';

  const LW = 1440, LH = 1080;
  const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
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

  const MATERIALS = [
    { name: '虹彩玻璃', glow0: 'rgba(99,102,241,0.28)', glow1: 'rgba(56,189,248,0.08)', base: [78, 92, 168], l1: [155, 150, 88], l2: [96, 135, 85] },
    { name: '极光翠晶', glow0: 'rgba(16,185,129,0.28)', glow1: 'rgba(14,165,233,0.08)', base: [26, 98, 108], l1: [82, 178, 152], l2: [110, 96, 165] },
    { name: '熔金琉璃', glow0: 'rgba(245,158,11,0.26)', glow1: 'rgba(236,72,153,0.09)', base: [122, 62, 54], l1: [168, 126, 72], l2: [148, 68, 126] },
  ];

  function renderTorus(c, yaw, pitch, zoom, t, matIdx) {
    const mat = MATERIALS[matIdx % MATERIALS.length];
    c.fillStyle = '#08090F';
    c.fillRect(0, 0, LW, LH);
    const rg = c.createRadialGradient(LW / 2, 562, 40, LW / 2, 562, 560);
    rg.addColorStop(0, mat.glow0);
    rg.addColorStop(0.55, mat.glow1);
    rg.addColorStop(1, 'rgba(8,9,15,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, LW, LH);

    const cx = LW / 2, cy = 562;
    const R = 216 * zoom, r = 82 * zoom;
    const nu = 84, nv = 30;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const quads = [];

    const pt = (u, v) => {
      const twist = Math.sin(u * 3) * 24 * zoom;
      const rr0 = R + (r + twist * 0.45) * Math.cos(v);
      const x = rr0 * Math.cos(u);
      const y = (r + twist * 0.45) * Math.sin(v) + Math.cos(u * 3) * 28 * zoom;
      const z = rr0 * Math.sin(u);
      const nx = Math.cos(v) * Math.cos(u), ny = Math.sin(v), nz = Math.cos(v) * Math.sin(u);
      const x1 = x * cyaw - z * syaw, z1 = x * syaw + z * cyaw;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const nx1 = nx * cyaw - nz * syaw, nz1 = nx * syaw + nz * cyaw;
      const ny2 = ny * cp - nz1 * sp, nz2 = ny * sp + nz1 * cp;
      const p = 980 / (980 + z2);
      return { px: cx + x1 * p, py: cy + y2 * p, z: z2, nx: nx1, ny: ny2, nz: nz2, u };
    };

    const grid = [];
    for (let i = 0; i <= nu; i++) {
      const row = [];
      for (let j = 0; j <= nv; j++) row.push(pt((i / nu) * Math.PI * 2, (j / nv) * Math.PI * 2));
      grid.push(row);
    }
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const a = grid[i][j], b = grid[i + 1][j], d = grid[i + 1][j + 1], e = grid[i][j + 1];
        const nz = (a.nz + b.nz + d.nz + e.nz) * 0.25;
        if (nz > 0.22) continue;
        const nx = (a.nx + b.nx + d.nx + e.nx) * 0.25;
        const ny = (a.ny + b.ny + d.ny + e.ny) * 0.25;
        const zAvg = (a.z + b.z + d.z + e.z) * 0.25;
        const l1 = Math.max(0, -(nx * 0.48 + ny * 0.58 + nz * 0.65));
        const l2 = Math.max(0, nx * 0.68 - ny * 0.3 - nz * 0.66);
        const spec = Math.pow(l1, 16) * 1.15;
        const hueShift = Math.sin(a.u * 2 + t) * 0.5 + 0.5;
        const Rcol = Math.min(255, Math.round(mat.base[0] + l1 * mat.l1[0] + l2 * mat.l2[0] * hueShift + spec * 240));
        const Gcol = Math.min(255, Math.round(mat.base[1] + l1 * mat.l1[1] + l2 * mat.l2[1] + spec * 240));
        const Bcol = Math.min(255, Math.round(mat.base[2] + l1 * mat.l1[2] + l2 * mat.l2[2] + spec * 240));
        quads.push({ z: zAvg, a, b, d, e, col: `rgb(${Rcol},${Gcol},${Bcol})` });
      }
    }
    quads.sort((p1, p2) => p2.z - p1.z);
    for (let i = 0; i < quads.length; i++) {
      const q = quads[i];
      c.fillStyle = q.col;
      c.beginPath();
      c.moveTo(q.a.px, q.a.py); c.lineTo(q.b.px, q.b.py); c.lineTo(q.d.px, q.d.py); c.lineTo(q.e.px, q.e.py);
      c.closePath();
      c.fill();
    }

    c.fillStyle = 'rgba(255,255,255,0.68)';
    c.font = `400 18px ${FONT_MONO}`;
    c.textBaseline = 'middle';
    c.fillText(`SPLINE 3D  ·  REALTIME SCULPTURE  ·  ${mat.name}`, 72, 132);
    c.textAlign = 'right';
    c.fillStyle = '#93C5FD';
    const degX = Math.round(((pitch * 57.3) % 360 + 360) % 360);
    const degY = Math.round(((yaw * 57.3) % 360 + 360) % 360);
    c.fillText(`ORBIT  X ${degX}°  ·  Y ${degY}°  ·  ${Math.round(zoom * 100)}%`, LW - 72, 132);
    c.textAlign = 'left';
  }

  window.ToolEffect = {
    config: {
      id: '25-tool-spline',
      name: 'Spline 3D 虹彩玻璃雕塑',
      duration: 5.96,
      images: [],
    },
    createLiveState() {
      return {
        t: 0,
        yaw: 0.55,
        pitch: 0.45,
        vy: 0.42,
        vp: 0,
        zoom: 1.0,
        targetZoom: 1.0,
        matIdx: 0,
        dragging: false,
        lastX: 0,
        lastY: 0,
      };
    },
    renderDemo(c, lt) {
      const yaw = 0.55 + lt * 0.78;
      const pitch = 0.45 + Math.sin(lt * 0.9) * 0.35;
      renderTorus(c, yaw, pitch, 1.0, lt, 0);
      drawPromptDock(c, '05', 'Spline', '用 Spline 直接嵌入网页里可实时旋转的 3D 玻璃雕塑', lt);
    },
    renderLive(c, st, dt) {
      st.t += dt;
      if (!st.dragging) {
        st.yaw += st.vy * dt;
        st.pitch = clamp(st.pitch + st.vp * dt, -1.35, 1.35);
        st.vy = lerp(st.vy, 0.36, 1 - Math.pow(0.95, dt * 60));
        st.vp *= Math.pow(0.92, dt * 60);
      }
      st.zoom += (st.targetZoom - st.zoom) * (1 - Math.pow(0.82, dt * 60));
      renderTorus(c, st.yaw, st.pitch, st.zoom, st.t, st.matIdx);
      drawPromptDock(c, '05', 'Spline', '用 Spline 直接嵌入网页里可实时旋转的 3D 玻璃雕塑', 2.0);
    },
    onPointerDown(pt, st) {
      st.dragging = true;
      st.lastX = pt.x;
      st.lastY = pt.y;
      st.vy = 0;
      st.vp = 0;
    },
    onPointerMove(pt, st) {
      if (!st.dragging) return;
      const dx = pt.x - st.lastX;
      const dy = pt.y - st.lastY;
      st.lastX = pt.x;
      st.lastY = pt.y;
      st.yaw += dx * 0.0085;
      st.pitch = clamp(st.pitch + dy * 0.0075, -1.35, 1.35);
      st.vy = clamp(dx * 0.28, -5.5, 5.5);
      st.vp = clamp(dy * 0.22, -3.5, 3.5);
    },
    onPointerUp(_pt, st) {
      st.dragging = false;
    },
    onWheel(deltaY, _pt, st, ctx) {
      st.targetZoom = clamp(st.targetZoom - deltaY * 0.0006, 0.65, 1.35);
      ctx.setStatus(`3D 景深缩放：${Math.round(st.targetZoom * 100)}%（按住拖拽可 360° 惯性旋转）`);
    },
    onAction(act, st, ctx) {
      if (act === 'material') {
        st.matIdx = (st.matIdx + 1) % MATERIALS.length;
        ctx.audio && ctx.audio.cue('chime');
        return `已切换 3D 材质：${MATERIALS[st.matIdx].name}`;
      }
      if (act === 'spin') {
        st.vy = 3.8;
        st.vp = 0.65;
        ctx.audio && ctx.audio.cue('spring');
        return '已施加角动量轻推加速旋转！';
      }
      if (act === 'reset') {
        st.yaw = 0.55;
        st.pitch = 0.45;
        st.vy = 0.36;
        st.vp = 0;
        st.targetZoom = 1.0;
        ctx.audio && ctx.audio.cue('tick');
        return '已复位 3D 雕塑标准视角与缩放';
      }
      return '';
    },
    onKey(key, st) {
      if (key === 'ArrowRight') { st.vy = 2.6; return true; }
      if (key === 'ArrowLeft') { st.vy = -2.6; return true; }
      return false;
    },
  };
})();
