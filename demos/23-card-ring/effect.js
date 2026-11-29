// 夏夏的AI灵感 · 02 / 06 环形滑廊（Circular Slider）
// 零依赖纯 HTML/CSS 3D 透视实现：支持定稿 60fps 惯性旋环演示与 360° 拖拽旋环、动态俯角景深切换。
(() => {
  const CARDS = [
    { type: "quote", quote: "每个微交互都像打磨过的实体器物，拿上手就能感到克制与精准。", author: "陈屿", role: "产品设计总监", grad: "linear-gradient(135deg,#FDBA74,#FB7185)" },
    { type: "art", img: "assets/aurora.jpg", tag: "North Veil", cn: "极光垂幕" },
    { type: "art", img: "assets/ribs.jpg", tag: "Glass Rain", cn: "玻璃雨纹" },
    { type: "quote", quote: "新版上线三周，核心转化率翻了一倍，团队不再为动效手感反复拉扯。", author: "林知微", role: "品牌设计负责人", grad: "linear-gradient(135deg,#D8B4FE,#818CF8)" },
    { type: "quote", quote: "不靠滤镜堆砌，单凭透视景深与磨砂光边，就能让界面自己说话。", author: "周砚白", role: "设计系统架构师", grad: "linear-gradient(135deg,#6EE7B7,#38BDF8)" },
    { type: "art", img: "assets/silk.jpg", tag: "Loose Silk", cn: "流动丝绸" },
    { type: "art", img: "assets/chrome.jpg", tag: "Quicksilver", cn: "液态铬" },
    { type: "quote", quote: "圆环滑动时的惯性与透视遮挡恰到好处，既有重量感又足够轻盈。", author: "苏明澈", role: "创意前端主程", grad: "linear-gradient(135deg,#FDE047,#FB923C)" },
    { type: "art", img: "assets/fold.jpg", tag: "Blue Static", cn: "橘蓝褶光" },
    { type: "art", img: "assets/signal.jpg", tag: "Sorbet", cn: "霞光漫射" },
  ];

  // 定稿视频阶段 02 真实时点（原片 662–938 帧，60 fps）
  const MOVES = [
    { start: 678, end: 734, delta: 2, press: 676 },
    { start: 744, end: 832, delta: 3, press: 742 },
    { start: 844, end: 918, delta: -2, press: 842 },
  ];
  const WAYPOINTS = [
    { f: 668, x: 1050, y: 645 },
    { f: 678, x: 970, y: 555 },
    { f: 730, x: 660, y: 545 },
    { f: 744, x: 1010, y: 555 },
    { f: 828, x: 570, y: 535 },
    { f: 844, x: 625, y: 555 },
    { f: 914, x: 975, y: 548 },
    { f: 930, x: 1030, y: 600 },
  ];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
  const smoothstep = (a, b, x) => {
    const t = invLerp(a, b, x);
    return t * t * (3 - 2 * t);
  };
  const silkyStep = (u) => {
    const x = clamp(u, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const easeInOutCubic = (t) => {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };
  const wrapDeg = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;

  function evalMoves(frame) {
    let val = 2;
    for (const m of MOVES) val += m.delta * silkyStep(invLerp(m.start, m.end, frame));
    return val;
  }

  function evalSpline(frame) {
    if (frame <= WAYPOINTS[0].f) return WAYPOINTS[0];
    const last = WAYPOINTS[WAYPOINTS.length - 1];
    if (frame >= last.f) return last;
    let idx = 0;
    for (let i = 0; i < WAYPOINTS.length - 1; i++) {
      if (frame >= WAYPOINTS[i].f && frame <= WAYPOINTS[i + 1].f) {
        idx = i;
        break;
      }
    }
    const p0 = WAYPOINTS[Math.max(0, idx - 1)];
    const p1 = WAYPOINTS[idx];
    const p2 = WAYPOINTS[idx + 1];
    const p3 = WAYPOINTS[Math.min(WAYPOINTS.length - 1, idx + 2)];
    const t = invLerp(p1.f, p2.f, frame);
    const t2 = t * t;
    const t3 = t2 * t;
    const c = (v0, v1, v2, v3) =>
      0.5 * (2 * v1 + (-v0 + v2) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 + (-v0 + 3 * v1 - 3 * v2 + v3) * t3);
    return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
  }

  const dom = {};

  function buildCardHtml(card) {
    const back =
      '<div data-back style="position:absolute;inset:0;border-radius:24px;' +
      "background:linear-gradient(155deg,rgba(255,198,168,0.36) 0%,rgba(232,102,52,0.24) 100%);" +
      "border:1.5px solid rgba(255,232,218,0.44);" +
      'box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.42),inset 0 -10px 24px rgba(180,52,14,0.18);"></div>';

    let front = "";
    if (card.type === "art") {
      front =
        '<div data-front style="position:absolute;inset:0;border-radius:24px;padding:8px;overflow:hidden;' +
        "background:linear-gradient(155deg,rgba(255,236,224,0.34) 0%,rgba(255,168,126,0.18) 100%);" +
        'border:1.5px solid rgba(255,240,230,0.7);box-shadow:0 26px 56px -14px rgba(84,20,4,0.42),inset 0 1.5px 1px rgba(255,255,255,0.58);">' +
        '  <div style="position:relative;width:100%;height:100%;border-radius:17px;overflow:hidden;">' +
        `    <img src="${card.img}" alt="${card.cn}" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;">` +
        '    <div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,0.22) 0%,transparent 42%,rgba(0,0,0,0.26) 100%);"></div>' +
        `    <div style="position:absolute;left:14px;bottom:14px;padding:5px 13px;border-radius:99px;background:rgba(20,12,10,0.44);border:1px solid rgba(255,255,255,0.32);color:#fff;font-size:13px;font-weight:700;font-family:Outfit,sans-serif;">${card.tag}</div>` +
        "  </div>" +
        "</div>";
    } else {
      front =
        '<div data-front style="position:absolute;inset:0;border-radius:24px;padding:22px 22px 20px;overflow:hidden;' +
        "background:linear-gradient(155deg,rgba(255,224,206,0.34) 0%,rgba(240,118,66,0.28) 52%,rgba(226,92,42,0.36) 100%);" +
        'border:1.6px solid rgba(255,240,232,0.68);box-shadow:0 28px 58px -14px rgba(84,20,4,0.42),inset 0 1.5px 1px rgba(255,255,255,0.62);display:flex;flex-direction:column;justify-content:space-between;color:#FFF9F5;">' +
        '  <div style="position:relative;z-index:1;">' +
        '    <div style="font-family:Georgia,serif;font-size:46px;line-height:0.72;color:rgba(255,248,242,0.82);margin-bottom:14px;font-weight:700;">“</div>' +
        `    <div style="font-size:18px;line-height:1.58;font-weight:600;color:#FFFFFF;text-shadow:0 1px 6px rgba(120,32,8,0.24);">${card.quote}</div>` +
        "  </div>" +
        '  <div style="position:relative;z-index:1;display:flex;align-items:center;gap:11px;padding-top:12px;border-top:1px solid rgba(255,240,232,0.22);">' +
        `    <div style="width:34px;height:34px;border-radius:50%;background:${card.grad};border:1.5px solid rgba(255,255,255,0.72);flex-shrink:0;"></div>` +
        `    <div><div style="font-size:14px;font-weight:700;color:#fff;">${card.author}</div><div style="font-size:12px;color:rgba(255,236,224,0.82);margin-top:2px;">${card.role}</div></div>` +
        "  </div>" +
        "</div>";
    }
    return back + front;
  }

  function mount(host, bridge) {
    host.style.background = "radial-gradient(ellipse 78% 72% at 50% 42%, #F16535 0%, #DF5323 56%, #C13E13 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:rgba(255,236,224,0.65);">02</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#FFF9F5;">Circular Slider</span>' +
      '<span style="font-size:17px;color:rgba(255,236,224,0.78);">水平拖拽 360° 旋环，近大远小透视景深</span>';
    host.appendChild(tag);

    const cardEls = [];
    CARDS.forEach((card, i) => {
      const el = document.createElement("div");
      el.style.cssText =
        "position:absolute;left:800px;top:520px;width:244px;height:300px;margin-left:-122px;margin-top:-150px;" +
        "cursor:grab;will-change:transform,opacity;";
      el.innerHTML = buildCardHtml(card);
      el.addEventListener("click", (e) => {
        if (bridge.getLive().dragMoved) return;
        e.stopPropagation();
        bridge.ensureLive();
        bridge.getLive().selectCard(i);
        bridge.wake();
      });
      host.appendChild(el);
      cardEls.push({
        root: el,
        front: el.querySelector("[data-front]"),
        back: el.querySelector("[data-back]"),
      });
    });

    const pill = document.createElement("div");
    pill.style.cssText =
      "position:absolute;left:50%;top:998px;transform:translateX(-50%);width:280px;height:56px;border-radius:999px;" +
      "background:rgba(255,255,255,0.14);border:1.4px solid rgba(255,240,232,0.52);" +
      "box-shadow:0 14px 30px -8px rgba(84,20,4,0.32),inset 0 1px 0 rgba(255,255,255,0.45);" +
      "display:flex;align-items:center;justify-content:space-between;padding:0 18px;color:#FFF9F5;z-index:1200;";
    pill.innerHTML =
      '<button type="button" data-nav="-1" style="background:none;border:none;color:#FFF9F5;font-size:28px;cursor:pointer;padding:0 8px;">‹</button>' +
      '<span data-counter style="font-family:Outfit,sans-serif;font-size:21px;font-weight:700;letter-spacing:0.1em;font-variant-numeric:tabular-nums;">03 / 10</span>' +
      '<button type="button" data-nav="1" style="background:none;border:none;color:#FFF9F5;font-size:28px;cursor:pointer;padding:0 8px;">›</button>';
    host.appendChild(pill);

    pill.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.onclick = () => {
        bridge.ensureLive();
        bridge.getLive().step(Number(btn.getAttribute("data-nav")));
        bridge.wake();
      };
    });

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(255,245,238,0.65);"></div>' +
      '<div class="studio-cursor-dot" style="background:#FFF9F5;"></div>';
    host.appendChild(cursor);

    let dragging = false;
    let startX = 0;
    let baseSlot = 0;
    host.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      bridge.ensureLive();
      const pt = bridge.toStagePoint(e);
      startX = pt.x;
      const lv = bridge.getLive();
      baseSlot = lv.currentSlot();
      lv.beginDrag();
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
      bridge.wake();
    });
    host.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const pt = bridge.toStagePoint(e);
      const dx = pt.x - startX;
      bridge.getLive().dragTo(baseSlot - dx / 185, Math.abs(dx));
      bridge.wake();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      bridge.getLive().endDrag();
      bridge.wake();
    };
    host.addEventListener("pointerup", endDrag);
    host.addEventListener("pointercancel", endDrag);

    dom.cardEls = cardEls;
    dom.counter = pill.querySelector("[data-counter]");
    dom.cursor = cursor;
  }

  function paint(ringSlot, tiltDeg, driftDeg, cursorState) {
    const N = CARDS.length;
    const rotDeg = ringSlot * 36 + driftDeg;
    const liftY = Math.max(0, tiltDeg - 16.5) * 6.8;
    const topY = 505 - liftY;
    const R = 450;

    for (let i = 0; i < N; i++) {
      const phiDeg = wrapDeg(i * 36 - rotDeg);
      const phiRad = (phiDeg * Math.PI) / 180;
      const depth = Math.cos(phiRad);
      const frontVis = smoothstep(0.06, 0.24, depth);
      const isBack = depth < 0.08;
      const frontFocus = Math.pow(Math.max(0, depth), 3.4);
      const scale = 0.94 + 0.13 * frontFocus;
      const alpha = isBack ? 0.46 + 0.3 * ((depth + 1) / 2) : 0.9 + 0.1 * frontFocus;

      const c = dom.cardEls[i];
      c.root.style.top = `${topY.toFixed(1)}px`;
      c.root.style.transform = `perspective(1600px) rotateX(${(-tiltDeg).toFixed(2)}deg) rotateY(${phiDeg.toFixed(2)}deg) translateZ(${R}px) scale(${scale.toFixed(4)})`;
      c.root.style.opacity = alpha.toFixed(3);
      c.root.style.zIndex = String(Math.round((depth + 1) * 500));
      c.front.style.opacity = frontVis.toFixed(3);
      c.back.style.opacity = (1 - frontVis).toFixed(3);
    }

    const idx = ((Math.round(ringSlot) % N) + N) % N;
    dom.counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    const slot = evalMoves(frame);
    const drift = Math.sin(frame * 0.045) * 0.55;
    const tiltUp = easeInOutCubic(invLerp(736, 806, frame));
    const tiltDown = easeInOutCubic(invLerp(806, 918, frame));
    const tilt = 16.5 + (25.0 - 16.5) * tiltUp - (25.0 - 16.8) * tiltDown + Math.sin(frame * 0.05) * 0.45;

    let cursorState = { x: 800, y: 550, opacity: 0, press: 0 };
    if (frame >= 668 && frame <= 930) {
      const pt = evalSpline(frame);
      let press = 0;
      for (const m of MOVES) {
        const p = smoothstep(m.press - 2, m.press + 4, frame) * (1 - smoothstep(m.end - 12, m.end - 2, frame));
        press = Math.max(press, p);
      }
      const op = smoothstep(668, 678, frame) * (1 - smoothstep(914, 930, frame));
      cursorState = { x: pt.x, y: pt.y, opacity: op, press };
    }
    paint(slot, tilt, drift, cursorState);
  }

  function createLive(audio, onStatus) {
    let slot = 2;
    let target = 2;
    let tilt = 16.5;
    let tiltTarget = 16.5;
    let dragging = false;
    let dragMoved = false;

    function announce(s) {
      const N = CARDS.length;
      const idx = ((Math.round(s) % N) + N) % N;
      const c = CARDS[idx];
      const name = c.type === "art" ? `${c.cn}（${c.tag}）` : `${c.author} · ${c.role}`;
      onStatus && onStatus(`当前正面卡片 ${String(idx + 1).padStart(2, "0")} / 10：${name}`);
    }

    return {
      get dragMoved() {
        return dragMoved;
      },
      currentSlot() {
        return slot;
      },
      beginDrag() {
        dragging = true;
        dragMoved = false;
      },
      dragTo(nextSlot, distPx) {
        if (distPx > 6) dragMoved = true;
        slot = nextSlot;
        target = nextSlot;
      },
      endDrag() {
        dragging = false;
        target = Math.round(slot);
        audio && audio.tick();
        announce(target);
        setTimeout(() => {
          dragMoved = false;
        }, 40);
      },
      selectCard(i) {
        const N = CARDS.length;
        const cur = ((slot % N) + N) % N;
        let diff = (((i - cur) % N) + N) % N;
        if (diff > N / 2) diff -= N;
        target = slot + diff;
        audio && audio.tick();
        announce(target);
      },
      step(delta) {
        target = Math.round(target) + delta;
        audio && audio.tick();
        announce(target);
      },
      action(act) {
        if (act === "prev") {
          this.step(-1);
          return "";
        }
        if (act === "next") {
          this.step(1);
          return "";
        }
        if (act === "spin") {
          target = Math.round(target) + 3;
          audio && audio.whoosh();
          announce(target);
          return "";
        }
        if (act === "tilt") {
          tiltTarget = tiltTarget > 20 ? 16.5 : 25.0;
          audio && audio.chime();
          return tiltTarget > 20 ? "已切换至 25° 高俯角 3D 景深视角" : "已恢复 16.5° 标准正面俯角";
        }
        return "";
      },
      onKey(key) {
        if (key === "ArrowLeft") {
          this.step(-1);
          return true;
        }
        if (key === "ArrowRight") {
          this.step(1);
          return true;
        }
        return false;
      },
      sample(liveFrame) {
        if (!dragging) {
          slot += (target - slot) * 0.12;
          if (Math.abs(target - slot) < 0.0005) slot = target;
        }
        tilt += (tiltTarget - tilt) * 0.1;
        return { slot, tilt, drift: Math.sin(liveFrame * 0.04) * 0.45 };
      },
    };
  }

  function renderLive(state) {
    paint(state.slot, state.tilt, state.drift, null);
  }

  window.CardUI = {
    config: { start: 662, end: 938, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
