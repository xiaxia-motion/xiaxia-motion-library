// 夏夏的AI灵感 · 04 / 06 堆叠换卡（Card Swap）
// 零依赖纯 HTML/CSS/JS 实现：前卡保持 100% 不透明沿单条 C² 连续弧线向左下绕过牌堆左缘无痕切至背层滑回栈尾。
(() => {
  const CARDS = [
    { id: "sorbet", img: "assets/signal.jpg", label: "Sorbet", cn: "霞光漫射" },
    { id: "bluehour", img: "assets/deep.jpg", label: "Blue Hour", cn: "幽蓝射线" },
    { id: "silk", img: "assets/silk.jpg", label: "Loose Silk", cn: "流动丝绸" },
    { id: "pearl", img: "assets/halo.jpg", label: "Dark Pearl", cn: "虹彩暗珠" },
    { id: "static", img: "assets/fold.jpg", label: "Blue Static", cn: "橘蓝褶光" },
  ];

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
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 4);

  const slotX = (d) => -76 + d * 42;
  const slotY = (d) => 6 - d * 25;
  const slotScale = (d) => 1 - d * 0.068;
  const slotBright = (d) => clamp(1 - d * 0.13, 0.48, 1);

  function computeCardPose(depth, activeSwapP) {
    let x = slotX(depth);
    let y = slotY(depth);
    let scale = slotScale(depth);
    let brightness = slotBright(depth);
    let rotZ = 0;
    let rotY = 0;
    let zIndex = Math.round(600 - depth * 80);

    // 真实不透明物理绕尾轨迹：全程 alpha = 1.0，u=0.463 脱离牌堆左缘瞬间无痕切至背层 zIndex=80
    if (activeSwapP > 0 && activeSwapP < 1) {
      const u = activeSwapP;
      const s = 0.5 - 0.5 * Math.cos(Math.PI * u);
      const swing = Math.sin(Math.PI * Math.pow(u, 0.9));
      const c = easeInOutCubic(u);
      x = lerp(slotX(0), slotX(4), s) - 398 * swing;
      y = lerp(slotY(0), slotY(4), s) + 92 * Math.sin(Math.PI * u) * Math.cos(Math.PI * 0.42 * u);
      scale = lerp(slotScale(0), slotScale(4), c);
      brightness = lerp(slotBright(0), slotBright(4), c);
      rotZ = -14.5 * Math.sin(Math.PI * u);
      rotY = 26 * Math.sin(Math.PI * u);
      zIndex = u < 0.463 ? 720 : 80;
      depth = lerp(0, 4, c);
    }

    return { x, y, scale, brightness, rotZ, rotY, zIndex, depth };
  }

  const dom = {};

  function mount(host, bridge) {
    host.style.background = "radial-gradient(ellipse 72% 66% at 50% 46%, #181C29 0%, #0C0E15 58%, #07080D 100%)";
    host.innerHTML = "";

    const tag = document.createElement("div");
    tag.style.cssText = "position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:12px;z-index:40;";
    tag.innerHTML =
      '<span style="font-family:Outfit,sans-serif;font-size:19px;font-weight:700;color:rgba(203,213,225,0.5);">04</span>' +
      '<span style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;color:#F8FAFC;">Card Swap</span>' +
      '<span style="font-size:17px;color:rgba(203,213,225,0.65);">点击最前卡片触发物理绕尾换卡</span>';
    host.appendChild(tag);

    const glow = document.createElement("div");
    glow.style.cssText =
      "position:absolute;left:50%;top:790px;width:720px;height:130px;transform:translateX(-50%);border-radius:50%;" +
      "background:radial-gradient(ellipse at center,rgba(167,139,250,0.18) 0%,transparent 72%);pointer-events:none;";
    host.appendChild(glow);

    const cardEls = CARDS.map((card) => {
      const el = document.createElement("div");
      el.style.cssText =
        "position:absolute;left:800px;top:560px;width:366px;height:466px;margin-left:-183px;margin-top:-233px;" +
        "border-radius:30px;padding:10px;cursor:pointer;will-change:transform;" +
        "background:linear-gradient(145deg,rgba(255,255,255,0.44) 0%,rgba(255,255,255,0.11) 46%,rgba(255,255,255,0.28) 100%);" +
        "border:1.5px solid rgba(255,255,255,0.5);" +
        "box-shadow:0 32px 68px -14px rgba(0,0,0,0.72),inset 0 1.5px 1px rgba(255,255,255,0.65),inset 0 -1.5px 2px rgba(255,255,255,0.22);";
      el.innerHTML =
        '<div style="position:relative;width:100%;height:100%;border-radius:21px;overflow:hidden;background:#090B10;">' +
        `  <img data-img src="${card.img}" alt="${card.cn}" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;">` +
        '  <div style="position:absolute;inset:0;background:linear-gradient(155deg,rgba(255,255,255,0.22) 0%,transparent 44%,rgba(0,0,0,0.28) 100%);pointer-events:none;"></div>' +
        `  <div data-pill style="position:absolute;left:16px;bottom:16px;padding:6px 16px;border-radius:999px;background:rgba(12,14,22,0.48);border:1px solid rgba(255,255,255,0.34);color:#FFFFFF;font-family:Outfit,sans-serif;font-size:15px;font-weight:700;">${card.label}</div>` +
        "</div>";

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        bridge.ensureLive();
        bridge.getLive().swapNext();
        bridge.wake();
      });
      host.appendChild(el);
      return {
        root: el,
        img: el.querySelector("[data-img]"),
        pill: el.querySelector("[data-pill]"),
      };
    });

    const pill = document.createElement("div");
    pill.style.cssText =
      "position:absolute;left:50%;top:1028px;transform:translateX(-50%);width:264px;height:54px;border-radius:999px;" +
      "background:rgba(255,255,255,0.07);border:1.3px solid rgba(255,255,255,0.3);" +
      "box-shadow:0 14px 30px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.25);" +
      "display:flex;align-items:center;justify-content:space-between;padding:0 20px;color:#F8FAFC;z-index:800;";
    pill.innerHTML =
      '<button type="button" data-nav="prev" style="background:none;border:none;color:#F8FAFC;font-size:26px;cursor:pointer;padding:0 8px;">‹</button>' +
      '<span data-counter style="font-family:Outfit,sans-serif;font-size:20px;font-weight:700;letter-spacing:0.1em;font-variant-numeric:tabular-nums;">01 / 05</span>' +
      '<button type="button" data-nav="next" style="background:none;border:none;color:#F8FAFC;font-size:26px;cursor:pointer;padding:0 8px;">›</button>';
    host.appendChild(pill);

    pill.querySelector('[data-nav="prev"]').onclick = () => {
      bridge.ensureLive();
      bridge.getLive().swapPrev();
      bridge.wake();
    };
    pill.querySelector('[data-nav="next"]').onclick = () => {
      bridge.ensureLive();
      bridge.getLive().swapNext();
      bridge.wake();
    };

    const cursor = document.createElement("div");
    cursor.className = "studio-cursor";
    cursor.innerHTML =
      '<div class="studio-cursor-ring" style="border-color:rgba(248,250,252,0.55);"></div>' +
      '<div class="studio-cursor-dot" style="background:#F8FAFC;"></div>';
    host.appendChild(cursor);

    dom.cardEls = cardEls;
    dom.counter = pill.querySelector("[data-counter]");
    dom.cursor = cursor;
  }

  function applyPoses(poses, counterNum, cursorState) {
    for (let i = 0; i < CARDS.length; i++) {
      const p = poses[i];
      const c = dom.cardEls[i];
      c.root.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) perspective(1200px) rotateY(${p.rotY.toFixed(2)}deg) rotate(${p.rotZ.toFixed(2)}deg) scale(${p.scale.toFixed(4)})`;
      c.root.style.zIndex = String(p.zIndex);
      c.img.style.filter = `brightness(${p.brightness.toFixed(3)})`;
      c.pill.style.opacity = clamp(1 - p.depth * 0.65, 0, 1).toFixed(3);
    }
    dom.counter.textContent = `0${counterNum} / 05`;

    if (cursorState && cursorState.opacity > 0.01) {
      dom.cursor.style.opacity = cursorState.opacity.toFixed(3);
      dom.cursor.style.transform = `translate3d(${cursorState.x.toFixed(1)}px,${cursorState.y.toFixed(1)}px,0) scale(${(1 - cursorState.press * 0.18).toFixed(3)})`;
    } else {
      dom.cursor.style.opacity = "0";
    }
  }

  function renderDemo(frame) {
    // 定稿视频阶段 04 两次完整绕尾换卡（1344–1626 帧）
    const sw1P = invLerp(1396, 1476, frame);
    const sw2P = invLerp(1510, 1592, frame);
    const counterNum = sw2P > 0.46 ? 3 : sw1P > 0.46 ? 2 : 1;

    const poses = CARDS.map((_, idx) => {
      let depth = idx;
      let activeSwapP = 0;
      if (sw1P > 0) {
        if (idx === 0) {
          if (sw1P < 1) activeSwapP = sw1P;
          else depth = 4;
        } else {
          depth -= easeInOutCubic(invLerp(0.08, 0.84, sw1P));
        }
      }
      if (sw2P > 0) {
        if (idx === 1) {
          if (sw2P < 1) activeSwapP = sw2P;
          else depth = 4;
        } else {
          depth -= easeInOutCubic(invLerp(0.08, 0.84, sw2P));
        }
      }
      return computeCardPose(depth, activeSwapP);
    });

    let cursorState = { x: 800, y: 580, opacity: 0, press: 0 };
    if (frame >= 1372 && frame <= 1604) {
      if (frame < 1492) {
        const enter = easeOutQuart(invLerp(1372, 1392, frame));
        const p = smoothstep(1390, 1395, frame) * (1 - smoothstep(1398, 1407, frame));
        cursorState = { x: lerp(980, 752, enter), y: lerp(760, 602, enter), opacity: enter, press: p };
      } else {
        const settle = easeInOutCubic(invLerp(1492, 1506, frame));
        const p = smoothstep(1504, 1509, frame) * (1 - smoothstep(1512, 1521, frame));
        const exit = 1 - smoothstep(1580, 1600, frame);
        cursorState = { x: lerp(752, 766, settle), y: lerp(602, 586, settle), opacity: exit, press: p };
      }
    }
    applyPoses(poses, counterNum, cursorState);
  }

  function createLive(audio, onStatus) {
    let order = [0, 1, 2, 3, 4];
    let activeAnim = null; // { cardIdx, dir: 1 | -1, progress }
    let queued = 0;

    function startSwap(dir) {
      if (dir === 1) {
        const front = order[0];
        activeAnim = { cardIdx: front, dir: 1, progress: 0 };
        audio && audio.swap();
        const nextFront = CARDS[order[1]];
        onStatus && onStatus(`前卡绕尾入栈，当前最前：${nextFront.label}（${nextFront.cn}）`);
      } else {
        const last = order.pop();
        order.unshift(last);
        activeAnim = { cardIdx: last, dir: -1, progress: 0 };
        audio && audio.swap();
        const cur = CARDS[order[0]];
        onStatus && onStatus(`已取回上一张卡片：${cur.label}（${cur.cn}）`);
      }
    }

    return {
      swapNext() {
        if (!activeAnim) startSwap(1);
        else if (queued < 3) queued += 1;
      },
      swapPrev() {
        if (!activeAnim) startSwap(-1);
      },
      action(act) {
        if (act === "swap") {
          this.swapNext();
          return "";
        }
        if (act === "prev") {
          this.swapPrev();
          return "";
        }
        if (act === "reset") {
          order = [0, 1, 2, 3, 4];
          activeAnim = null;
          queued = 0;
          audio && audio.tick();
          return "已重置牌堆至 01 / 05 Sorbet";
        }
        return "";
      },
      onKey(key) {
        if (key === " " || key === "ArrowRight" || key === "Enter") {
          this.swapNext();
          return true;
        }
        if (key === "ArrowLeft") {
          this.swapPrev();
          return true;
        }
        return false;
      },
      sample() {
        if (activeAnim) {
          activeAnim.progress = Math.min(1, activeAnim.progress + 1 / 46);
          if (activeAnim.progress >= 1) {
            if (activeAnim.dir === 1) {
              order.push(order.shift());
            }
            activeAnim = null;
            if (queued > 0) {
              queued -= 1;
              startSwap(1);
            }
          }
        }
        const poses = new Array(CARDS.length);
        if (!activeAnim) {
          order.forEach((cid, depth) => {
            poses[cid] = computeCardPose(depth, 0);
          });
        } else if (activeAnim.dir === 1) {
          const u = activeAnim.progress;
          order.forEach((cid, depth) => {
            if (depth === 0) {
              poses[cid] = computeCardPose(0, u);
            } else {
              poses[cid] = computeCardPose(depth - easeInOutCubic(invLerp(0.08, 0.84, u)), 0);
            }
          });
        } else {
          const u = 1 - activeAnim.progress;
          order.forEach((cid, depth) => {
            if (depth === 0) {
              poses[cid] = computeCardPose(0, u);
            } else {
              poses[cid] = computeCardPose(depth - easeInOutCubic(invLerp(0.08, 0.84, u)), 0);
            }
          });
        }
        const frontId =
          activeAnim && activeAnim.dir === 1 && activeAnim.progress > 0.46 ? order[1] : order[0];
        return { poses, counterNum: frontId + 1 };
      },
    };
  }

  function renderLive(state) {
    applyPoses(state.poses, state.counterNum, null);
  }

  window.CardUI = {
    config: { start: 1344, end: 1626, fps: 60 },
    mount,
    renderDemo,
    createLive,
    renderLive,
  };
})();
