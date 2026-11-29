// 夏夏的AI灵感 · 05 / 06 液态玻璃定价卡（Pricing — Liquid Glass）
// 零依赖纯 HTML/CSS/JS 实现：三档钴蓝液态玻璃卡片，实时追踪指针折射高光，切换月付/年付 −20% 触发双槽垂直滚轮平滑变价。
(() => {
  const TIERS = [
    {
      id: "starter",
      name: "Starter",
      monthly: 12,
      yearly: 10,
      desc: "适合个人独立项目与首次上线体验。",
      cta: "选择基础版",
      featured: false,
      features: ["3 个核心项目空间", "基础交互数据统计", "社区文档与支持", "自定义个人域名"],
    },
    {
      id: "studio",
      name: "Studio",
      badge: "POPULAR",
      monthly: 29,
      yearly: 23,
      desc: "为每周高频迭代的创意与产品团队打造。",
      cta: "开始免费试用",
      featured: true,
      features: ["不限项目与协作成员", "进阶动效性能分析", "优先工单快速响应", "50 GB 高速云端存储"],
    },
    {
      id: "scale",
      name: "Scale",
      monthly: 79,
      yearly: 63,
      desc: "面向多品牌矩阵与企业级设计系统。",
      cta: "联系顾问团队",
      featured: false,
      features: ["包含 Studio 全部权益", "SSO 单点登录与审计", "专属客户成功经理", "99.99% 可用性协议"],
    },
  ];

  // 定稿视频阶段 05 样条指针路径（1689–1977 帧，缩放至 1600×1200 舞台坐标）
  const PATH = [
    { f: 1696, x: 260, y: 650, hold: true },
    { f: 1726, x: 378, y: 540 },
    { f: 1752, x: 495, y: 480 },
    { f: 1776, x: 894, y: 186, hold: true },
    { f: 1794, x: 896, y: 188, hold: true },
    { f: 1838, x: 800, y: 540 },
    { f: 1882, x: 858, y: 610 },
    { f: 1926, x: 1228, y: 548 },
    { f: 1966, x: 1350, y: 625, hold: true },
  ];

  const CENTERS_X = [366, 800, 1234];
  const STAGE_CY = 626;
  const CARD_W = 398;
  const CARD_H = 626;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
  const smoothstep = (a, b, x) => {
    const t = invLerp(a, b, x);
    return t * t * (3 - 2 * t);
  };
  const easeInOutCubic = (t) => {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };

  function evalSmoothPath(frame) {
    if (frame <= PATH[0].f) return PATH[0];
    const last = PATH[PATH.length - 1];
    if (frame >= last.f) return last;
    let idx = 0;
    for (let i = 0; i < PATH.length - 1; i++) {
      if (frame >= PATH[i].f && frame <= PATH[i + 1].f) {
        idx = i;
        break;
      }
    }
    const p0 = PATH[Math.max(0, idx - 1)];
    const p1 = PATH[idx];
    const p2 = PATH[idx + 1];
    const p3 = PATH[Math.min(PATH.length - 1, idx + 2)];
    const raw = invLerp(p1.f, p2.f, frame);
    const t = p1.hold || p2.hold ? easeInOutCubic(raw) : raw;
    const t2 = t * t;
    const t3 = t2 * t;
    const c = (v0, v1, v2, v3) =>
      0.5 * (2 * v1 + (-v0 + v2) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 + (-v0 + 3 * v1 - 3 * v2 + v3) * t3);
    return {
      x: p1.hold && p2.hold ? lerp(p1.x, p2.x, t) : c(p0.x, p1.x, p2.x, p3.x),
      y: p1.hold && p2.hold ? lerp(p1.y, p2.y, t) : c(p0.y, p1.y, p2.y, p3.y),
    };
  }

  const dom = {};

  function mount(host, bridge) {
    host.style.background = "radial-gradient(ellipse 78% 70% at 50% 42%, #3164FC 0%, #1F4CE6 54%, #1436B4 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:rgba(219,234,254,0.58);">05</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#FFFFFF;">Pricing — Liquid Glass</span>' +
      '<span style="font-size:17px;color:rgba(219,234,254,0.78);">移动鼠标追踪液态玻璃高光，点击切换月付/年付</span>';
    host.appendChild(tag);

    const toggle = document.createElement("div");
    toggle.style.cssText =
      "position:absolute;left:50%;top:152px;transform:translateX(-50%);width:316px;height:58px;border-radius:999px;padding:5px;" +
      "background:rgba(255,255,255,0.14);border:1.4px solid rgba(255,255,255,0.42);" +
      "box-shadow:0 14px 32px -8px rgba(10,26,102,0.36),inset 0 1px 0 rgba(255,255,255,0.48);" +
      "display:flex;align-items:center;z-index:40;cursor:pointer;";
    toggle.innerHTML =
      '<div data-thumb style="position:absolute;left:5px;top:5px;width:136px;height:46px;border-radius:999px;background:#FFFFFF;box-shadow:0 6px 18px rgba(10,28,108,0.28);"></div>' +
      '<div data-m style="position:relative;z-index:2;width:140px;text-align:center;font-size:17px;font-weight:700;">月付</div>' +
      '<div data-y style="position:relative;z-index:2;width:166px;text-align:center;font-size:17px;font-weight:700;">年付 −20%</div>';
    toggle.onclick = () => {
      bridge.ensureLive();
      bridge.getLive().toggleBilling();
      bridge.wake();
    };
    host.appendChild(toggle);

    const cardEls = TIERS.map((tier, col) => {
      const h = tier.featured ? CARD_H + 36 : CARD_H;
      const wrap = document.createElement("div");
      wrap.style.cssText =
        `position:absolute;left:${CENTERS_X[col] - CARD_W / 2}px;top:${STAGE_CY - h / 2}px;width:${CARD_W}px;height:${h}px;` +
        `z-index:${tier.featured ? 30 : 20};will-change:transform;`;

      const bg = tier.featured
        ? "linear-gradient(160deg,rgba(255,255,255,0.28) 0%,rgba(255,255,255,0.13) 48%,rgba(255,255,255,0.18) 100%)"
        : "linear-gradient(160deg,rgba(255,255,255,0.17) 0%,rgba(255,255,255,0.07) 52%,rgba(255,255,255,0.12) 100%)";
      const shadow = tier.featured
        ? "0 34px 72px -16px rgba(10,24,98,0.56),inset 0 1.5px 1px rgba(255,255,255,0.72)"
        : "0 22px 48px -14px rgba(10,24,98,0.38),inset 0 1.5px 1px rgba(255,255,255,0.48)";

      const featHtml = tier.features
        .map(
          (f) =>
            '<div style="display:flex;align-items:center;gap:11px;font-size:16px;color:rgba(241,247,255,0.92);">' +
            '<span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,0.24);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">✓</span>' +
            `<span>${f}</span></div>`
        )
        .join("");

      wrap.innerHTML =
        `<div data-shell style="position:relative;width:100%;height:100%;border-radius:30px;padding:34px 32px 32px;overflow:hidden;background:${bg};box-shadow:${shadow};color:#FFFFFF;display:flex;flex-direction:column;justify-content:space-between;">` +
        '  <div data-glow style="position:absolute;inset:0;pointer-events:none;"></div>' +
        '  <div style="position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.22) 0%,transparent 40%,rgba(255,255,255,0.06) 100%);pointer-events:none;"></div>' +
        '  <div style="position:relative;z-index:2;">' +
        '    <div style="display:flex;align-items:center;justify-content:space-between;">' +
        `      <span style="font-family:Outfit,sans-serif;font-size:24px;font-weight:700;">${tier.name}</span>` +
        (tier.badge
          ? `<span style="padding:5px 13px;border-radius:999px;background:#FFFFFF;color:#1D4ED8;font-family:Outfit,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.06em;">${tier.badge}</span>`
          : "") +
        "    </div>" +
        '    <div style="margin-top:22px;display:flex;align-items:baseline;gap:8px;">' +
        '      <div style="position:relative;height:74px;min-width:146px;overflow:hidden;">' +
        `        <span data-pm style="position:absolute;left:0;top:0;font-family:Outfit,sans-serif;font-size:72px;font-weight:700;line-height:1;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;">$${tier.monthly}</span>` +
        `        <span data-py style="position:absolute;left:0;top:0;font-family:Outfit,sans-serif;font-size:72px;font-weight:700;line-height:1;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;">$${tier.yearly}</span>` +
        "      </div>" +
        '      <span style="font-size:18px;color:rgba(226,238,255,0.8);">/ 月</span>' +
        "    </div>" +
        `    <div style="margin-top:14px;font-size:16px;line-height:1.55;color:rgba(226,238,255,0.86);">${tier.desc}</div>` +
        `    <button type="button" data-cta style="margin-top:28px;width:100%;height:54px;border-radius:999px;cursor:pointer;font-size:17px;font-weight:700;${
          tier.featured
            ? "background:#FFFFFF;border:none;color:#1D4ED8;box-shadow:0 12px 26px rgba(10,28,108,0.3);"
            : "background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.34);color:#FFFFFF;"
        }">${tier.cta}</button>` +
        "  </div>" +
        `  <div style="position:relative;z-index:2;padding-top:24px;border-top:1px solid rgba(255,255,255,0.2);display:flex;flex-direction:column;gap:13px;">${featHtml}</div>` +
        "</div>";

      wrap.querySelector("[data-cta]").onclick = () => {
        bridge.ensureLive();
        bridge.getLive().pickTier(col);
        bridge.wake();
      };
      host.appendChild(wrap);
      return {
        wrap,
        shell: wrap.querySelector("[data-shell]"),
        glow: wrap.querySelector("[data-glow]"),
        pm: wrap.querySelector("[data-pm]"),
        py: wrap.querySelector("[data-py]"),
      };
    });

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(255,255,255,0.68);"></div>' +
      '<div class="studio-cursor-dot" style="background:#FFFFFF;"></div>';
    host.appendChild(cursor);

    host.addEventListener("pointermove", (e) => {
      if (bridge.getMode() !== "live") return;
      const pt = bridge.toStagePoint(e);
      bridge.getLive().setPointer(pt.x, pt.y, true);
      bridge.wake();
    });
    host.addEventListener("pointerleave", () => {
      if (bridge.getMode() !== "live") return;
      bridge.getLive().setPointer(800, 620, false);
      bridge.wake();
    });

    dom.thumb = toggle.querySelector("[data-thumb]");
    dom.mLbl = toggle.querySelector("[data-m]");
    dom.yLbl = toggle.querySelector("[data-y]");
    dom.cardEls = cardEls;
    dom.cursor = cursor;
  }

  function paint(yearlyP, px, py, pActive, cursorState) {
    const showYearly = yearlyP >= 0.5;
    dom.thumb.style.left = `${lerp(5, 147, yearlyP).toFixed(1)}px`;
    dom.thumb.style.width = `${lerp(136, 164, yearlyP).toFixed(1)}px`;
    dom.mLbl.style.color = showYearly ? "rgba(255,255,255,0.85)" : "#1D4ED8";
    dom.yLbl.style.color = showYearly ? "#1D4ED8" : "rgba(255,255,255,0.88)";

    for (let col = 0; col < TIERS.length; col++) {
      const tier = TIERS[col];
      const c = dom.cardEls[col];
      const cx = CENTERS_X[col];
      const dx = px - cx;
      const dy = py - STAGE_CY;
      const prox = pActive > 0.01 ? clamp(1 - Math.hypot(dx / 285, dy / 390), 0, 1) * pActive : 0;
      const gx = clamp(((px - (cx - CARD_W / 2)) / CARD_W) * 100, 5, 95);
      const gy = clamp(((py - (STAGE_CY - CARD_H / 2)) / CARD_H) * 100, 5, 95);
      const liftY = (tier.featured ? -14 : 0) - prox * 14;
      const scale = (tier.featured ? 1.03 : 1.0) + prox * 0.018;

      c.wrap.style.transform = `translate3d(0,${liftY.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
      c.shell.style.border = `1.6px solid rgba(255,255,255,${((tier.featured ? 0.62 : 0.34) + prox * 0.28).toFixed(3)})`;
      c.glow.style.background =
        prox > 0.01
          ? `radial-gradient(circle 260px at ${gx.toFixed(1)}% ${gy.toFixed(1)}%,rgba(255,255,255,${(0.34 * prox).toFixed(3)}) 0%,rgba(186,220,255,${(0.14 * prox).toFixed(3)}) 45%,transparent 74%)`
          : "none";

      c.pm.style.opacity = (1 - smoothstep(0.15, 0.72, yearlyP)).toFixed(3);
      c.pm.style.transform = `translateY(${(-yearlyP * 68).toFixed(1)}px)`;
      c.py.style.opacity = smoothstep(0.28, 0.85, yearlyP).toFixed(3);
      c.py.style.transform = `translateY(${((1 - yearlyP) * 68).toFixed(1)}px)`;
    }

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    const yearlyP = easeInOutCubic(invLerp(1782, 1810, frame));
    let px = 800;
    let py = 620;
    let pActive = 0;
    let press = 0;
    if (frame >= 1694 && frame <= 1973) {
      const pt = evalSmoothPath(frame);
      px = pt.x;
      py = pt.y;
      pActive = smoothstep(1694, 1712, frame) * (1 - smoothstep(1959, 1973, frame));
      press = smoothstep(1780, 1785, frame) * (1 - smoothstep(1788, 1796, frame));
    }
    paint(yearlyP, px, py, pActive, { x: px, y: py, opacity: pActive, press });
  }

  function createLive(audio, onStatus) {
    let yearlyTarget = 0;
    let yearly = 0;
    let px = 800;
    let py = 620;
    let pActive = 0;
    let pTarget = 0;

    return {
      toggleBilling() {
        yearlyTarget = yearlyTarget > 0.5 ? 0 : 1;
        audio && audio.chime();
        onStatus &&
          onStatus(
            yearlyTarget > 0.5
              ? "已切至年付 −20%：Starter $10 / Studio $23 / Scale $63"
              : "已切回月付原价：Starter $12 / Studio $29 / Scale $79"
          );
      },
      setPointer(x, y, active) {
        px = x;
        py = y;
        pTarget = active ? 1 : 0;
      },
      pickTier(col) {
        const t = TIERS[col];
        const price = yearlyTarget > 0.5 ? t.yearly : t.monthly;
        audio && audio.tick();
        onStatus && onStatus(`已选择 ${t.name} 方案（$${price}/月 · ${yearlyTarget > 0.5 ? "年付折后" : "按月计费"}）`);
      },
      action(act) {
        if (act === "billing") {
          this.toggleBilling();
          return "";
        }
        if (act === "studio") {
          px = 800;
          py = 560;
          pTarget = 1;
          this.pickTier(1);
          return "";
        }
        return "";
      },
      onKey(key) {
        if (key === " " || key === "Enter") {
          this.toggleBilling();
          return true;
        }
        return false;
      },
      sample() {
        yearly += (yearlyTarget - yearly) * 0.14;
        if (Math.abs(yearlyTarget - yearly) < 0.001) yearly = yearlyTarget;
        pActive += (pTarget - pActive) * 0.16;
        return { yearly, px, py, pActive };
      },
    };
  }

  function renderLive(state) {
    paint(state.yearly, state.px, state.py, state.pActive, null);
  }

  window.CardUI = {
    config: { start: 1689, end: 1977, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
