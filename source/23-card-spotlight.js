// 夏夏的AI灵感 · 03 / 06 聚光人像轮播（Spotlight Carousel）
// 零依赖纯 HTML/CSS/JS 实现：支持定稿 60fps 三连步进+长滑回中演示与点击侧卡聚焦、拖拽切换。
// 注：开源演示包内附 6 张原创程序生成编辑风艺术画作，可按 README 替换为任意自定义肖像照片。
(() => {
  const CARDS = [
    { id: "wind", img: "assets/art-wind.jpg", title: "Wind Line", subtitle: "逆风侧影里静止的呼吸感" },
    { id: "quiet", img: "assets/art-quiet.jpg", title: "Quiet Hours", subtitle: "极简暗调下的冷峻轮廓" },
    { id: "red", img: "assets/art-red.jpg", title: "Full Colour", subtitle: "值得多看两眼的高饱和热浪" },
    { id: "motion", img: "assets/art-motion.jpg", title: "In Motion", subtitle: "慢门留住光带掠过眉眼的一瞬" },
    { id: "velvet", img: "assets/art-velvet.jpg", title: "After Dark", subtitle: "夜幕降临后依然饱满的红丝绒质感" },
    { id: "profile", img: "assets/art-profile.jpg", title: "Close Range", subtitle: "柔和漫射光勾勒出的近距肖像" },
  ];

  // 定稿视频阶段 03 真实时点（原片 1002–1284 帧，60 fps）
  const MOVES = [
    { start: 1022, end: 1066, delta: 1, press: 1018 },
    { start: 1078, end: 1122, delta: 1, press: 1074 },
    { start: 1134, end: 1176, delta: 1, press: 1130 },
    { start: 1190, end: 1258, delta: -3, press: 1186 },
  ];
  const WAYPOINTS = [
    { f: 1008, x: 1250, y: 675 },
    { f: 1020, x: 1120, y: 545 },
    { f: 1074, x: 1130, y: 535 },
    { f: 1130, x: 1116, y: 548 },
    { f: 1184, x: 482, y: 540 },
    { f: 1252, x: 1050, y: 528 },
    { f: 1270, x: 1160, y: 610 },
  ];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
  const smoothstep = (a, b, x) => {
    const t = invLerp(a, b, x);
    return t * t * (3 - 2 * t);
  };
  const silkyQuint = (u) => {
    const x = clamp(u, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };

  function evalMoves(frame) {
    let val = 2;
    for (const m of MOVES) val += m.delta * silkyQuint(invLerp(m.start, m.end, frame));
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
    host.style.background = "radial-gradient(ellipse 84% 72% at 50% 42%, #FFFFFF 0%, #F2F3F7 64%, #E8EBF1 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:#94A3B8;">03</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#0F172A;">Spotlight Carousel</span>' +
      '<span style="font-size:17px;color:#94A3B8;">点击任意侧卡滑入聚光焦点</span>';
    host.appendChild(tag);

    const cardEls = CARDS.map((card, i) => {
      const el = document.createElement("div");
      el.style.cssText =
        "position:absolute;overflow:hidden;background:#0F172A;cursor:pointer;will-change:transform,opacity;";
      el.innerHTML =
        `<img data-img src="${card.img}" alt="${card.title}" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;">` +
        '<div data-cap style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 42%,rgba(8,10,16,0.56) 74%,rgba(8,10,16,0.88) 100%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 26px 28px;text-align:center;">' +
        `  <div style="font-family:Outfit,sans-serif;font-size:32px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;line-height:1.15;">${card.title}</div>` +
        `  <div style="margin-top:7px;font-size:16px;color:rgba(241,245,249,0.86);line-height:1.4;">${card.subtitle}</div>` +
        '  <button type="button" data-open style="margin-top:18px;padding:9px 26px;border-radius:999px;border:none;background:#FFFFFF;color:#0F172A;font-size:15px;font-weight:700;box-shadow:0 8px 20px rgba(0,0,0,0.28);cursor:pointer;">查看作品</button>' +
        "</div>";

      el.querySelector("[data-open]").onclick = (e) => {
        e.stopPropagation();
        bridge.ensureLive();
        bridge.getLive().inspect(i);
        bridge.wake();
      };
      el.addEventListener("click", (e) => {
        if (bridge.getLive().dragMoved) return;
        e.stopPropagation();
        bridge.ensureLive();
        bridge.getLive().selectCard(i);
        bridge.wake();
      });
      host.appendChild(el);
      return {
        root: el,
        img: el.querySelector("[data-img]"),
        cap: el.querySelector("[data-cap]"),
      };
    });

    const leftFog = document.createElement("div");
    leftFog.style.cssText =
      "position:absolute;left:0;top:240px;width:210px;height:620px;pointer-events:none;z-index:620;" +
      "background:linear-gradient(90deg,#F2F3F7 24%,rgba(242,243,247,0) 100%);";
    const rightFog = document.createElement("div");
    rightFog.style.cssText =
      "position:absolute;right:0;top:240px;width:210px;height:620px;pointer-events:none;z-index:620;" +
      "background:linear-gradient(270deg,#F2F3F7 24%,rgba(242,243,247,0) 100%);";
    host.appendChild(leftFog);
    host.appendChild(rightFog);

    const dotsWrap = document.createElement("div");
    dotsWrap.style.cssText =
      "position:absolute;left:50%;top:906px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;z-index:640;";
    const dotEls = CARDS.map((card, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.ariaLabel = card.title;
      d.style.cssText = "height:9px;border-radius:99px;border:none;padding:0;cursor:pointer;";
      d.onclick = () => {
        bridge.ensureLive();
        bridge.getLive().selectCard(i);
        bridge.wake();
      };
      dotsWrap.appendChild(d);
      return d;
    });
    host.appendChild(dotsWrap);

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(15,23,42,0.35);"></div>' +
      '<div class="studio-cursor-dot" style="background:#0F172A;"></div>';
    host.appendChild(cursor);

    let dragging = false;
    let startX = 0;
    let baseIdx = 0;
    host.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      bridge.ensureLive();
      startX = bridge.toStagePoint(e).x;
      baseIdx = bridge.getLive().currentPos();
      bridge.getLive().beginDrag();
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
      bridge.wake();
    });
    host.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = bridge.toStagePoint(e).x - startX;
      bridge.getLive().dragTo(baseIdx - dx / 270, Math.abs(dx));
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
    dom.dotEls = dotEls;
    dom.cursor = cursor;
  }

  function paint(spotIndex, spotSpeed, cursorState) {
    const N = CARDS.length;
    const CX = 800;
    const CY = 556;
    const norm = ((spotIndex % N) + N) % N;

    for (let i = 0; i < N; i++) {
      let d = (((i - norm) % N) + N) % N;
      if (d > N / 2) d -= N;
      const absD = Math.abs(d);
      const c = dom.cardEls[i];
      if (absD > 2.75) {
        c.root.style.opacity = "0";
        c.root.style.pointerEvents = "none";
        continue;
      }
      c.root.style.pointerEvents = "auto";
      const focus = Math.exp(-d * d * 4.2);
      const sign = d === 0 ? 0 : d > 0 ? 1 : -1;
      const xDist = absD <= 1 ? absD * 316 : 316 + (absD - 1) * 246;
      const x = sign * xDist;
      const w = lerp(228, 384, focus);
      const h = lerp(322, 480, focus);
      const y = -focus * 16;
      const edgeDim = clamp(1 - smoothstep(1.9, 2.65, absD), 0, 1);
      const bright = lerp(0.52, 1.02, focus);
      const borderPx = lerp(0, 7.5, focus);
      const settleVis = 1 - smoothstep(2.0, 4.2, spotSpeed);
      const capAlpha = smoothstep(0.68, 0.96, focus) * settleVis;

      c.root.style.left = `${(CX + x - w / 2).toFixed(1)}px`;
      c.root.style.top = `${(CY + y - h / 2).toFixed(1)}px`;
      c.root.style.width = `${w.toFixed(1)}px`;
      c.root.style.height = `${h.toFixed(1)}px`;
      c.root.style.borderRadius = `${lerp(24, 32, focus).toFixed(1)}px`;
      c.root.style.border = borderPx > 0.3 ? `${borderPx.toFixed(1)}px solid #FFFFFF` : "1px solid rgba(15,23,42,0.06)";
      c.root.style.boxShadow =
        focus > 0.3
          ? `0 ${(18 + 22 * focus).toFixed(1)}px ${(34 + 38 * focus).toFixed(1)}px -16px rgba(15,23,42,${(0.18 + 0.22 * focus).toFixed(3)})`
          : "0 10px 24px -10px rgba(15,23,42,0.14)";
      c.root.style.opacity = edgeDim.toFixed(3);
      c.root.style.zIndex = String(Math.round(500 - absD * 100));
      c.img.style.filter = `brightness(${bright.toFixed(3)})`;
      c.img.style.transform = `scale(${lerp(1.06, 1.0, focus).toFixed(3)})`;
      c.cap.style.opacity = capAlpha.toFixed(3);
      c.cap.style.transform = `translateY(${((1 - capAlpha) * 14).toFixed(1)}px)`;
    }

    for (let i = 0; i < N; i++) {
      let dd = Math.abs(i - norm);
      if (dd > N / 2) dd = N - dd;
      const prox = clamp(1 - dd, 0, 1);
      dom.dotEls[i].style.width = `${lerp(9, 30, prox).toFixed(1)}px`;
      dom.dotEls[i].style.background =
        prox > 0.5 ? "#111318" : `rgba(15,23,42,${(0.18 + 0.5 * prox).toFixed(3)})`;
    }

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    const idx = evalMoves(frame);
    const prev = evalMoves(frame - 1);
    const speed = Math.abs(idx - prev) * 60;
    let cursorState = { x: 800, y: 550, opacity: 0, press: 0 };
    if (frame >= 1008 && frame <= 1270) {
      const pt = evalSpline(frame);
      let press = 0;
      for (let i = 0; i < MOVES.length; i++) {
        const m = MOVES[i];
        const p =
          i < 3
            ? smoothstep(m.press - 2, m.press + 3, frame) * (1 - smoothstep(m.press + 6, m.press + 14, frame))
            : smoothstep(m.press - 2, m.press + 4, frame) * (1 - smoothstep(m.end - 12, m.end - 2, frame));
        press = Math.max(press, p);
      }
      const op = smoothstep(1008, 1020, frame) * (1 - smoothstep(1254, 1270, frame));
      cursorState = { x: pt.x, y: pt.y, opacity: op, press };
    }
    paint(idx, speed, cursorState);
  }

  function createLive(audio, onStatus) {
    let pos = 2;
    let target = 2;
    let speed = 0;
    let dragging = false;
    let dragMoved = false;

    function announce(idx) {
      const N = CARDS.length;
      const c = CARDS[((Math.round(idx) % N) + N) % N];
      onStatus && onStatus(`当前聚光作品：${c.title} — ${c.subtitle}`);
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
        speed = Math.abs(nextPos - pos) * 60;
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
      inspect(i) {
        const c = CARDS[i];
        audio && audio.chime();
        onStatus && onStatus(`已打开《${c.title}》详情：${c.subtitle}`);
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
        if (act === "sweep") {
          target = Math.round(target) - 3;
          audio && audio.whoosh();
          announce(target);
          return "";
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
          speed = Math.abs(pos - prev) * 60;
        }
        return { pos, speed };
      },
    };
  }

  function renderLive(state) {
    paint(state.pos, state.speed, null);
  }

  window.CardUI = {
    config: { start: 1002, end: 1284, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
