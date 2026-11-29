// 夏夏的AI灵感 · 01 / 06 弧形焦点画廊（Arc Focus Carousel）
// 零依赖纯 HTML/CSS/JS 实现：支持定稿 60fps 演示回放与真实鼠标/触屏弧线拖拽、点选与键盘切换。
(() => {
  const CARDS = [
    { id: "ribs", img: "assets/ribs.jpg", title: "玻璃雨纹", en: "Glass Rain", subtitle: "竖向棱镜玻璃把冷暖色带折成细密光栅" },
    { id: "halo", img: "assets/halo.jpg", title: "虹彩暗珠", en: "Chroma Ring", subtitle: "一环细腻色散在静谧深面缓缓呼吸" },
    { id: "aurora", img: "assets/aurora.jpg", title: "极光垂幕", en: "North Veil", subtitle: "一道悬浮在夜幕里的青绿光帘，轻盈起伏" },
    { id: "chrome", img: "assets/chrome.jpg", title: "液态铬", en: "Quicksilver", subtitle: "流动金属曲面随弧顶光线折射出细腻高光" },
    { id: "fold", img: "assets/fold.jpg", title: "橘蓝褶光", en: "Blue Static", subtitle: "三色流体与光影折面层层交织，鲜明通透" },
    { id: "silk", img: "assets/silk.jpg", title: "流动丝绸", en: "Loose Silk", subtitle: "暖色光带如丝绸般顺滑翻涌，落回弧心焦点" },
    { id: "deep", img: "assets/deep.jpg", title: "幽蓝射线", en: "Blue Hour", subtitle: "深邃钴蓝光线由视觉中心向外缓慢延展" },
    { id: "signal", img: "assets/signal.jpg", title: "霞光漫射", en: "Sorbet", subtitle: "粉紫与暖橘在柔雾表面形成轻盈色彩过渡" },
    { id: "pearl", img: "assets/pearl.jpg", title: "珠光雾银", en: "Pearl Mist", subtitle: "丝绒般的珍珠光泽随观察视角柔和流转" },
  ];

  // 定稿视频阶段 01 真实时点（原片 282–592 帧，60 fps）
  const MOVES = [
    { start: 316, end: 358, delta: 1, press: 314 },
    { start: 368, end: 426, delta: 2, press: 366 },
    { start: 436, end: 476, delta: 1, press: 434 },
    { start: 488, end: 554, delta: -2, press: 486 },
  ];
  const WAYPOINTS = [
    { f: 304, x: 1120, y: 630 },
    { f: 316, x: 980, y: 486 },
    { f: 354, x: 770, y: 468 },
    { f: 368, x: 1015, y: 486 },
    { f: 422, x: 665, y: 468 },
    { f: 436, x: 980, y: 488 },
    { f: 472, x: 775, y: 470 },
    { f: 488, x: 605, y: 486 },
    { f: 550, x: 965, y: 468 },
    { f: 576, x: 860, y: 530 },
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
  const springOpen = (t) => {
    const u = clamp(t, 0, 1);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const w0 = 10.8;
    const d = 0.85;
    const wd = w0 * Math.sqrt(1 - d * d);
    const raw = (x) => 1 - Math.exp(-d * w0 * x) * (Math.cos(wd * x) + ((d * w0) / wd) * Math.sin(wd * x));
    return raw(u) / (raw(1) || 1);
  };

  function evalMoves(frame) {
    let val = 3;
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

  function mount(host, bridge) {
    host.style.background = "radial-gradient(ellipse 84% 72% at 50% 42%, #FFFFFF 0%, #F6F7FA 65%, #ECEFF5 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:#94A3B8;">01</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#0F172A;">Arc Focus Carousel</span>' +
      '<span style="font-size:17px;color:#94A3B8;">左右拖拽或点击卡片沿圆弧滑行</span>';
    host.appendChild(tag);

    const cardEls = [];
    const sheenEls = [];
    CARDS.forEach((card, i) => {
      const el = document.createElement("div");
      el.style.cssText =
        "position:absolute;left:800px;top:500px;width:252px;height:312px;margin-left:-126px;margin-top:-156px;" +
        "border-radius:24px;overflow:hidden;background:#0F172A;cursor:pointer;will-change:transform,opacity;";
      const img = document.createElement("img");
      img.src = card.img;
      img.alt = card.title;
      img.draggable = false;
      img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;";
      el.appendChild(img);

      const sheen = document.createElement("div");
      sheen.style.cssText =
        "position:absolute;inset:0;pointer-events:none;" +
        "background:linear-gradient(122deg,transparent 24%,rgba(255,255,255,0.42) 50%,transparent 76%);";
      el.appendChild(sheen);

      el.addEventListener("click", (e) => {
        if (bridge.getLive().dragMoved) return;
        e.stopPropagation();
        bridge.ensureLive();
        bridge.getLive().selectCard(i);
        bridge.wake();
      });

      host.appendChild(el);
      cardEls.push(el);
      sheenEls.push(sheen);
    });

    const meta = document.createElement("div");
    meta.style.cssText =
      "position:absolute;left:0;right:0;top:768px;display:flex;flex-direction:column;align-items:center;z-index:600;";
    meta.innerHTML =
      '<div style="width:700px;display:flex;align-items:center;justify-content:space-between;">' +
      '  <button type="button" data-nav="-1" style="width:52px;height:52px;border-radius:50%;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.85);color:#334155;font-size:30px;cursor:pointer;display:flex;align-items:center;justify-content:center;">‹</button>' +
      '  <div data-meta-body style="text-align:center;">' +
      '    <div style="font-size:42px;font-weight:700;color:#0F172A;letter-spacing:-0.02em;line-height:1.15;display:flex;align-items:baseline;justify-content:center;gap:12px;">' +
      '      <span data-title></span>' +
      '      <span data-en style="font-family:Outfit,sans-serif;font-size:24px;font-weight:700;color:#94A3B8;"></span>' +
      "    </div>" +
      '    <div data-sub style="margin-top:10px;font-size:21px;color:#64748B;line-height:1.4;"></div>' +
      "  </div>" +
      '  <button type="button" data-nav="1" style="width:52px;height:52px;border-radius:50%;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.85);color:#334155;font-size:30px;cursor:pointer;display:flex;align-items:center;justify-content:center;">›</button>' +
      "</div>" +
      '<button type="button" data-detail style="margin-top:24px;padding:11px 32px;border-radius:999px;border:none;background:#111318;color:#FFFFFF;font-size:17px;font-weight:600;letter-spacing:0.03em;box-shadow:0 10px 22px -6px rgba(15,23,42,0.34);cursor:pointer;">查看详情</button>' +
      '<div data-dots style="margin-top:28px;display:flex;align-items:center;gap:9px;"></div>';
    host.appendChild(meta);

    const dotsWrap = meta.querySelector("[data-dots]");
    const dotEls = CARDS.map((card, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.ariaLabel = card.title;
      d.style.cssText =
        "height:9px;border-radius:99px;border:none;padding:0;cursor:pointer;transition:background 0.15s;";
      d.onclick = () => {
        bridge.ensureLive();
        bridge.getLive().selectCard(i);
        bridge.wake();
      };
      dotsWrap.appendChild(d);
      return d;
    });

    meta.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.onclick = () => {
        bridge.ensureLive();
        bridge.getLive().step(Number(btn.getAttribute("data-nav")));
        bridge.wake();
      };
    });
    meta.querySelector("[data-detail]").onclick = () => {
      bridge.ensureLive();
      bridge.getLive().inspectCurrent();
      bridge.wake();
    };

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(15,23,42,0.35);"></div>' +
      '<div class="studio-cursor-dot" style="background:#0F172A;"></div>';
    host.appendChild(cursor);

    let dragging = false;
    let dragStartX = 0;
    let dragBaseIdx = 0;
    host.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      bridge.ensureLive();
      const pt = bridge.toStagePoint(e);
      dragStartX = pt.x;
      const lv = bridge.getLive();
      dragBaseIdx = lv.currentPos();
      lv.beginDrag();
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
      bridge.wake();
    });
    host.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const pt = bridge.toStagePoint(e);
      const dx = pt.x - dragStartX;
      bridge.getLive().dragTo(dragBaseIdx - dx / 230, Math.abs(dx));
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
    dom.sheenEls = sheenEls;
    dom.metaBody = meta.querySelector("[data-meta-body]");
    dom.title = meta.querySelector("[data-title]");
    dom.en = meta.querySelector("[data-en]");
    dom.sub = meta.querySelector("[data-sub]");
    dom.dotEls = dotEls;
    dom.cursor = cursor;
  }

  function paint(arcIndex, arcVel, spacingDeg, arcRadius, arcOpen, cursorState) {
    const N = CARDS.length;
    const ARC_CY = 1094;
    const RING_CY = 468;
    const normIdx = ((arcIndex % N) + N) % N;

    for (let i = 0; i < N; i++) {
      let d = (((i - normIdx) % N) + N) % N;
      if (d > N / 2) d -= N;
      const thetaDeg = d * spacingDeg;
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const focus = Math.exp(-d * d * 2.55);
      const x = Math.sin(thetaRad) * arcRadius;
      const y = ARC_CY - Math.cos(thetaRad) * arcRadius - focus * 38 - RING_CY;
      const rotZ = thetaDeg * (1 - 0.86 * focus) - arcVel * 3.6;
      const scale = 0.72 + 0.36 * focus;
      const alpha =
        (0.86 + 0.14 * focus) *
        clamp(1 - smoothstep(2.9, 3.85, Math.abs(d)), 0, 1) *
        (i === 3 ? 1 : clamp(arcOpen * 1.4, 0, 1));
      const el = dom.cardEls[i];
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.opacity = alpha.toFixed(3);
      el.style.zIndex = String(Math.round(500 - Math.abs(d) * 60));
      el.style.boxShadow =
        focus > 0.35
          ? `0 ${(20 + 18 * focus).toFixed(1)}px ${(40 + 30 * focus).toFixed(1)}px -14px rgba(15,23,42,${(0.18 + 0.16 * focus).toFixed(3)})`
          : "0 12px 26px -12px rgba(15,23,42,0.16)";
      const sheenShift = lerp(-140, 140, clamp(0.5 - d * 1.35 - arcVel * 0.25, 0, 1));
      dom.sheenEls[i].style.opacity = (focus * 0.82).toFixed(3);
      dom.sheenEls[i].style.transform = `translateX(${sheenShift.toFixed(1)}px)`;
    }

    const nearest = ((Math.round(arcIndex) % N) + N) % N;
    let frac = normIdx - nearest;
    if (frac > N / 2) frac -= N;
    if (frac < -N / 2) frac += N;
    const swapAlpha = clamp(1 - smoothstep(0.16, 0.42, Math.abs(frac)), 0, 1);
    const active = CARDS[nearest];
    dom.title.textContent = active.title;
    dom.en.textContent = active.en;
    dom.sub.textContent = active.subtitle;
    dom.metaBody.style.opacity = swapAlpha.toFixed(3);
    dom.metaBody.style.transform = `translateY(${(frac * 18).toFixed(1)}px)`;

    for (let i = 0; i < N; i++) {
      let dd = Math.abs(i - normIdx);
      if (dd > N / 2) dd = N - dd;
      const prox = clamp(1 - dd, 0, 1);
      dom.dotEls[i].style.width = `${lerp(9, 30, prox).toFixed(1)}px`;
      dom.dotEls[i].style.background =
        prox > 0.5 ? "#111318" : `rgba(15,23,42,${(0.16 + 0.55 * prox).toFixed(3)})`;
    }

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    const arcOpen = springOpen(invLerp(278, 318, frame));
    const idx = evalMoves(frame);
    const prev = evalMoves(frame - 1);
    const vel = clamp((idx - prev) * 14, -1, 1);
    const breathUp = easeInOutCubic(invLerp(504, 534, frame));
    const breathDown = easeInOutCubic(invLerp(534, 566, frame));
    const breath = breathUp * (1 - breathDown);
    const spacingDeg = lerp(20.4, 16.0, breath) * lerp(0.18, 1.0, arcOpen);
    const arcRadius = lerp(658, 594, breath);

    let cursorState = { x: 800, y: 500, opacity: 0, press: 0 };
    if (frame >= 304 && frame <= 582) {
      const pt = evalSpline(frame);
      let press = 0;
      for (const m of MOVES) {
        const p = smoothstep(m.press - 2, m.press + 4, frame) * (1 - smoothstep(m.end - 12, m.end - 2, frame));
        press = Math.max(press, p);
      }
      const op = smoothstep(304, 316, frame) * (1 - smoothstep(566, 582, frame));
      cursorState = { x: pt.x, y: pt.y, opacity: op, press };
    }
    paint(idx, vel, spacingDeg, arcRadius, arcOpen, cursorState);
  }

  function createLive(audio, onStatus) {
    let pos = 3;
    let target = 3;
    let vel = 0;
    let dragging = false;
    let dragMoved = false;
    let breath = 0;
    let breathTarget = 0;

    function announce(idx) {
      const N = CARDS.length;
      const c = CARDS[((Math.round(idx) % N) + N) % N];
      onStatus && onStatus(`当前焦点：${c.title}（${c.en}）— ${c.subtitle}`);
    }

    return {
      get dragMoved() {
        return dragMoved;
      },
      currentPos() {
        return pos;
      },
      beginDrag() {
        dragging = true;
        dragMoved = false;
      },
      dragTo(nextPos, distPx) {
        if (distPx > 6) dragMoved = true;
        vel = clamp((nextPos - pos) * 10, -1, 1);
        pos = nextPos;
        target = nextPos;
      },
      endDrag() {
        dragging = false;
        target = Math.round(pos);
        audio && audio.tick();
        announce(target);
        setTimeout(() => {
          dragMoved = false;
        }, 40);
      },
      selectCard(i) {
        const N = CARDS.length;
        const cur = ((pos % N) + N) % N;
        let diff = (((i - cur) % N) + N) % N;
        if (diff > N / 2) diff -= N;
        target = pos + diff;
        audio && audio.tick();
        announce(target);
      },
      step(delta) {
        target = Math.round(target) + delta;
        audio && audio.tick();
        announce(target);
      },
      inspectCurrent() {
        breathTarget = breathTarget > 0.5 ? 0 : 1;
        audio && audio.chime();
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
        if (act === "breath") {
          breathTarget = breathTarget > 0.5 ? 0 : 1;
          audio && audio.whoosh();
          return breathTarget > 0.5 ? "已收紧弧距进入呼吸特写" : "已恢复标准圆弧间距";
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
      sample() {
        if (!dragging) {
          const prev = pos;
          pos += (target - pos) * 0.14;
          if (Math.abs(target - pos) < 0.0005) pos = target;
          vel = clamp((pos - prev) * 14, -1, 1);
        }
        breath += (breathTarget - breath) * 0.12;
        return { pos, vel, breath };
      },
    };
  }

  function renderLive(state) {
    const spacingDeg = lerp(20.4, 16.0, state.breath);
    const arcRadius = lerp(658, 594, state.breath);
    paint(state.pos, state.vel, spacingDeg, arcRadius, 1, null);
  }

  window.CardUI = {
    config: { start: 282, end: 592, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
