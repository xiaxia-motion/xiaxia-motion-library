// 夏夏的AI灵感 · 06 / 06 科技悬停卡（Card — Tech）
// 零依赖纯 HTML/CSS/JS 实现：三张瑞士高对比科技卡，悬停放大封图并亮出四角准星与往返橙光扫描线，支持无闪切平滑黑白主题反相。
(() => {
  const CARDS = [
    {
      id: "neural",
      eyebrow: "01 / RENDER",
      title: "Neural Rendering",
      desc: "由稀疏采样实时补全光影、景深与运动细节，画面顺滑生成。",
      img: "assets/chrome.jpg",
      defaultDark: true,
      coords: "X 0418 / Y 0294",
    },
    {
      id: "optical",
      eyebrow: "02 / PHOTONICS",
      title: "Optical Compute",
      desc: "以光路替代高频路径电流，在满载推理下大幅降低功耗与延迟。",
      img: "assets/pearl.jpg",
      defaultDark: false,
      coords: "X 0782 / Y 0512",
    },
    {
      id: "edge",
      eyebrow: "03 / RUNTIME",
      title: "Edge Inference",
      desc: "轻量模型紧贴传感器端运行，原始数据留在本地即可毫秒决策。",
      img: "assets/amber.jpg",
      defaultDark: true,
      coords: "X 0924 / Y 0168",
    },
  ];

  // 定稿视频阶段 06 样条指针路径（2043–2331 帧）
  const PATH = [
    { f: 2046, x: 250, y: 630, hold: true },
    { f: 2076, x: 364, y: 454 },
    { f: 2124, x: 406, y: 498 },
    { f: 2170, x: 1224, y: 452 },
    { f: 2212, x: 1258, y: 492 },
    { f: 2252, x: 834, y: 1006, hold: true },
    { f: 2266, x: 834, y: 1006, hold: true },
    { f: 2288, x: 800, y: 468 },
    { f: 2318, x: 824, y: 498, hold: true },
  ];

  const CENTERS_X = [366, 800, 1234];
  const STAGE_CY = 576;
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
  const mixHex = (hexA, hexB, t) => {
    const u = clamp(t, 0, 1);
    const parse = (h) => {
      const n = parseInt(h.replace("#", ""), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const [r1, g1, b1] = parse(hexA);
    const [r2, g2, b2] = parse(hexB);
    return `rgb(${Math.round(lerp(r1, r2, u))},${Math.round(lerp(g1, g2, u))},${Math.round(lerp(b1, b2, u))})`;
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
    host.style.background = "radial-gradient(ellipse 84% 72% at 50% 40%, #F4F5F8 0%, #E9EBEE 64%, #DFE2E7 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:#94A3B8;">06</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#0F172A;">Card — Tech</span>' +
      '<span style="font-size:17px;color:#64748B;">悬停或点击触发激光扫描，底部一键黑白反相</span>';
    host.appendChild(tag);

    const cardEls = CARDS.map((tech, col) => {
      const wrap = document.createElement("div");
      wrap.style.cssText =
        `position:absolute;left:${CENTERS_X[col] - CARD_W / 2}px;top:${STAGE_CY - CARD_H / 2}px;width:${CARD_W}px;height:${CARD_H}px;` +
        "cursor:pointer;will-change:transform,opacity;";

      wrap.innerHTML =
        '<div data-shell style="position:relative;width:100%;height:100%;border-radius:24px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">' +
        '  <div style="position:relative;height:316px;border-radius:15px;overflow:hidden;background:#090B10;">' +
        `    <img data-img src="${tech.img}" alt="${tech.title}" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;">` +
        '    <div data-hud style="position:absolute;inset:0;pointer-events:none;opacity:0;">' +
        '      <div style="position:absolute;left:14px;top:14px;width:16px;height:16px;border-top:2px solid #fff;border-left:2px solid #fff;opacity:0.85;"></div>' +
        '      <div style="position:absolute;right:14px;top:14px;width:16px;height:16px;border-top:2px solid #fff;border-right:2px solid #fff;opacity:0.85;"></div>' +
        '      <div style="position:absolute;left:14px;bottom:14px;width:16px;height:16px;border-bottom:2px solid #fff;border-left:2px solid #fff;opacity:0.85;"></div>' +
        '      <div style="position:absolute;right:14px;bottom:14px;width:16px;height:16px;border-bottom:2px solid #fff;border-right:2px solid #fff;opacity:0.85;"></div>' +
        '      <div data-scan style="position:absolute;left:0;right:0;top:12%;height:2.5px;background:#FF6B35;box-shadow:0 0 16px 4px rgba(243,86,39,0.82),0 -18px 26px rgba(243,86,39,0.25);"></div>' +
        `      <div style="position:absolute;right:18px;bottom:16px;font-family:Menlo,monospace;font-size:11px;font-weight:600;letter-spacing:0.08em;color:rgba(255,255,255,0.88);text-shadow:0 1px 6px rgba(0,0,0,0.8);">${tech.coords}</div>` +
        "    </div>" +
        "  </div>" +
        '  <div style="padding:18px 12px 10px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">' +
        "    <div>" +
        `      <div data-eye style="font-family:Menlo,Outfit,monospace;font-size:12px;font-weight:700;letter-spacing:0.1em;">${tech.eyebrow}</div>` +
        `      <div data-title style="margin-top:8px;font-family:Outfit,sans-serif;font-size:28px;font-weight:700;letter-spacing:-0.02em;line-height:1.15;">${tech.title}</div>` +
        `      <div data-desc style="margin-top:10px;font-size:15px;line-height:1.56;">${tech.desc}</div>` +
        "    </div>" +
        '    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:18px;">' +
        '      <div data-btn style="padding:9px 20px;border-radius:9px;color:#FFFFFF;font-size:14px;font-weight:700;display:inline-flex;align-items:center;gap:6px;"><span>了解更多</span><span data-arr style="display:inline-block;">→</span></div>' +
        '      <div data-dot style="width:10px;height:10px;border-radius:50%;"></div>' +
        "    </div>" +
        "  </div>" +
        "</div>";

      wrap.addEventListener("pointerenter", () => {
        if (bridge.getMode() !== "live") return;
        bridge.getLive().setHover(col);
        bridge.wake();
      });
      wrap.addEventListener("pointerleave", () => {
        if (bridge.getMode() !== "live") return;
        bridge.getLive().clearHover(col);
        bridge.wake();
      });
      wrap.addEventListener("click", () => {
        bridge.ensureLive();
        bridge.getLive().lockHover(col);
        bridge.wake();
      });
      host.appendChild(wrap);
      return {
        wrap,
        shell: wrap.querySelector("[data-shell]"),
        img: wrap.querySelector("[data-img]"),
        hud: wrap.querySelector("[data-hud]"),
        scan: wrap.querySelector("[data-scan]"),
        eye: wrap.querySelector("[data-eye]"),
        title: wrap.querySelector("[data-title]"),
        desc: wrap.querySelector("[data-desc]"),
        btn: wrap.querySelector("[data-btn]"),
        arr: wrap.querySelector("[data-arr]"),
        dot: wrap.querySelector("[data-dot]"),
      };
    });

    const sw = document.createElement("button");
    sw.type = "button";
    sw.style.cssText =
      "position:absolute;left:50%;top:986px;transform:translateX(-50%);padding:10px 22px;border-radius:999px;" +
      "background:#FFFFFF;border:1px solid rgba(15,23,42,0.1);box-shadow:0 10px 24px -8px rgba(15,23,42,0.14);" +
      "display:flex;align-items:center;gap:14px;cursor:pointer;z-index:50;";
    sw.innerHTML =
      '<span style="font-size:16px;font-weight:700;color:#334155;">黑白反相</span>' +
      '<div data-track style="width:52px;height:28px;border-radius:999px;padding:3px;position:relative;">' +
      '  <div data-knob style="width:22px;height:22px;border-radius:50%;background:#FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.2);"></div>' +
      "</div>";
    sw.onclick = () => {
      bridge.ensureLive();
      bridge.getLive().toggleInvert();
      bridge.wake();
    };
    host.appendChild(sw);

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(15,23,42,0.35);"></div>' +
      '<div class="studio-cursor-dot" style="background:#0F172A;"></div>';
    host.appendChild(cursor);

    dom.cardEls = cardEls;
    dom.track = sw.querySelector("[data-track]");
    dom.knob = sw.querySelector("[data-knob]");
    dom.cursor = cursor;
  }

  function paint(hovers, scanYs, invertSmooth, cursorState) {
    const anyH = Math.max(hovers[0], hovers[1], hovers[2]);
    const pulse = Math.sin(Math.PI * invertSmooth);

    for (let col = 0; col < CARDS.length; col++) {
      const tech = CARDS[col];
      const c = dom.cardEls[col];
      const hTech = hovers[col];
      const otherDim = anyH > 0.01 ? lerp(1, 0.72, anyH * (1 - hTech)) : 1;
      const otherScale = anyH > 0.01 ? lerp(1, 0.982, anyH * (1 - hTech)) : 1;
      const scale = (otherScale + hTech * 0.016) * (1 - 0.015 * pulse);
      const liftY = -hTech * 18;

      const lightAmt = tech.defaultDark ? invertSmooth : 1 - invertSmooth;
      const bg = mixHex("#111318", "#FFFFFF", lightAmt);
      const titleCol = mixHex("#F8FAFC", "#0F172A", lightAmt);
      const eyeCol = mixHex("#8C97A8", "#94A3B8", lightAmt);
      const descCol = mixHex("#B4C0D2", "#64748B", lightAmt);
      const idleBtn = mixHex("#2A2F3B", "#111318", lightAmt);
      const btnBg = mixHex(idleBtn, "#F35627", smoothstep(0.12, 0.78, hTech));
      const idleDot = mixHex("#434A58", "#CBD5E1", lightAmt);
      const dotBg = mixHex(idleDot, "#F35627", smoothstep(0.12, 0.78, hTech));

      c.wrap.style.transform = `translate3d(0,${liftY.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
      c.wrap.style.opacity = otherDim.toFixed(3);
      c.wrap.style.zIndex = hTech > 0.3 ? "30" : "20";

      c.shell.style.background = bg;
      c.shell.style.border = `1.5px solid ${mixHex("#2B313E", "#D8DEE9", lightAmt)}`;
      c.shell.style.boxShadow =
        hTech > 0.1
          ? `0 ${(14 + 26 * hTech).toFixed(1)}px ${(32 + 42 * hTech).toFixed(1)}px -12px rgba(15,23,42,${(0.14 + 0.26 * hTech).toFixed(3)})`
          : "0 14px 32px -12px rgba(15,23,42,0.14)";

      c.img.style.transform = `scale(${(1 + hTech * 0.16).toFixed(4)})`;
      c.hud.style.opacity = hTech.toFixed(3);
      c.scan.style.top = `${scanYs[col].toFixed(1)}%`;
      c.eye.style.color = eyeCol;
      c.title.style.color = titleCol;
      c.desc.style.color = descCol;
      c.btn.style.background = btnBg;
      c.btn.style.boxShadow = hTech > 0.1 ? `0 8px 20px rgba(243,86,39,${(0.4 * hTech).toFixed(3)})` : "none";
      c.arr.style.transform = `translateX(${(hTech * 4).toFixed(1)}px)`;
      c.dot.style.background = dotBg;
      c.dot.style.boxShadow = hTech > 0.1 ? `0 0 12px 3px rgba(243,86,39,${(0.75 * hTech).toFixed(3)})` : "none";
    }

    dom.track.style.background = mixHex("#CBD5E1", "#F35627", invertSmooth);
    dom.knob.style.transform = `translateX(${(invertSmooth * 24).toFixed(1)}px)`;

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    const h1 = easeInOutCubic(invLerp(2062, 2084, frame)) * (1 - easeInOutCubic(invLerp(2130, 2154, frame)));
    const h2 = easeInOutCubic(invLerp(2154, 2176, frame)) * (1 - easeInOutCubic(invLerp(2216, 2238, frame)));
    const inv = easeInOutCubic(invLerp(2258, 2278, frame));
    const hCenter = easeInOutCubic(invLerp(2274, 2292, frame)) * (1 - easeInOutCubic(invLerp(2314, 2328, frame)));

    const scanYs = [
      8 + 84 * (0.5 - 0.5 * Math.cos(clamp(invLerp(2066, 2144, frame), 0, 1) * Math.PI * 1.45)),
      8 + 84 * (0.5 - 0.5 * Math.cos(clamp(invLerp(2276, 2326, frame), 0, 1) * Math.PI * 1.45)),
      8 + 84 * (0.5 - 0.5 * Math.cos(clamp(invLerp(2158, 2232, frame), 0, 1) * Math.PI * 1.45)),
    ];

    let cursorState = { x: 800, y: 500, opacity: 0, press: 0 };
    if (frame >= 2046 && frame <= 2324) {
      const pt = evalSmoothPath(frame);
      const op = smoothstep(2046, 2064, frame) * (1 - smoothstep(2310, 2324, frame));
      const press = smoothstep(2256, 2261, frame) * (1 - smoothstep(2264, 2272, frame));
      cursorState = { x: pt.x, y: pt.y, opacity: op, press };
    }
    paint([h1, hCenter, h2], scanYs, inv, cursorState);
  }

  function createLive(audio, onStatus) {
    let hovered = -1;
    let locked = 0;
    const hVals = [0, 0, 0];
    let invertTarget = 0;
    let invert = 0;
    let phase = 0;

    return {
      setHover(col) {
        hovered = col;
        locked = -1;
        audio && audio.scan();
        onStatus && onStatus(`正在激光扫描：${CARDS[col].title}（${CARDS[col].coords}）`);
      },
      clearHover(col) {
        if (hovered === col) hovered = -1;
      },
      lockHover(col) {
        locked = locked === col ? -1 : col;
        hovered = -1;
        audio && audio.scan();
        onStatus &&
          onStatus(locked >= 0 ? `已锁定扫描：${CARDS[locked].title}` : "已取消扫描锁定，移动鼠标悬停任意卡片");
      },
      toggleInvert() {
        invertTarget = invertTarget > 0.5 ? 0 : 1;
        audio && audio.invert();
        onStatus && onStatus(invertTarget > 0.5 ? "已切换至黑白反相配色" : "已恢复默认黑白对照配色");
      },
      action(act) {
        if (act === "invert") {
          this.toggleInvert();
          return "";
        }
        if (act === "next") {
          const cur = locked >= 0 ? locked : hovered >= 0 ? hovered : -1;
          locked = (cur + 1) % CARDS.length;
          hovered = -1;
          audio && audio.scan();
          return `正在扫描：${CARDS[locked].title}`;
        }
        return "";
      },
      onKey(key) {
        if (key === "i" || key === "I" || key === " ") {
          this.toggleInvert();
          return true;
        }
        if (key === "ArrowRight") {
          this.action("next");
          return true;
        }
        return false;
      },
      sample() {
        const active = hovered >= 0 ? hovered : locked;
        phase += 0.045;
        for (let i = 0; i < 3; i++) {
          const tgt = i === active ? 1 : 0;
          hVals[i] += (tgt - hVals[i]) * 0.16;
          if (Math.abs(tgt - hVals[i]) < 0.002) hVals[i] = tgt;
        }
        invert += (invertTarget - invert) * 0.14;
        if (Math.abs(invertTarget - invert) < 0.001) invert = invertTarget;
        const scanY = 8 + 84 * (0.5 - 0.5 * Math.cos(phase));
        return { hovers: [hVals[0], hVals[1], hVals[2]], scanYs: [scanY, scanY, scanY], invert };
      },
    };
  }

  function renderLive(state) {
    paint(state.hovers, state.scanYs, state.invert, null);
  }

  window.CardUI = {
    config: { start: 2043, end: 2331, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
