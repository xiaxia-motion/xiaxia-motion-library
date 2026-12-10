// 夏夏的AI灵感 · 第 27 期《一条进度条的 10 种等法》纯 Web Audio 离线材质微拟音引擎（零外部音频版权依赖）
// 依据 10 种实体材质分别合成“推进过程微拟音 + 100% 满格高潮音效”，声像随当前进度 p 从左向右自然平移。
(() => {
  function createNoiseBuffer(ctx, durSec) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 20261210;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed - 1) / 2147483646) * 2 - 1;
    }
    return buf;
  }

  window.ProgressAudio = {
    create() {
      let ctx = null;
      let noiseBuf = null;
      let enabled = false;
      let lastStepMs = 0;

      function ensureCtx() {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          noiseBuf = createNoiseBuffer(ctx, 0.35);
        }
        return ctx;
      }

      function makeOut(c, panVal, masterGain = 0.24) {
        const g = c.createGain();
        g.gain.value = masterGain;
        if (c.createStereoPanner) {
          const p = c.createStereoPanner();
          p.pan.value = Math.max(-0.75, Math.min(0.75, panVal));
          g.connect(p);
          p.connect(c.destination);
        } else {
          g.connect(c.destination);
        }
        return g;
      }

      function tone(c, out, t0, type, f0, f1, dur, amp = 0.45) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t0);
        if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g);
        g.connect(out);
        o.start(t0);
        o.stop(t0 + dur + 0.02);
      }

      function noise(c, out, t0, freq, q, dur, amp = 0.35, filterType = "bandpass") {
        if (!noiseBuf) return;
        const src = c.createBufferSource();
        src.buffer = noiseBuf;
        const f = c.createBiquadFilter();
        f.type = filterType;
        f.frequency.setValueAtTime(freq, t0);
        f.Q.value = q;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f);
        f.connect(g);
        g.connect(out);
        src.start(t0);
        src.stop(t0 + dur + 0.02);
      }

      function step(kind, p = 0.5) {
        if (!enabled) return;
        const nowMs = performance.now();
        if (nowMs - lastStepMs < 46) return;
        lastStepMs = nowMs;
        const c = ensureCtx();
        if (!c || c.state !== "running") return;
        const t0 = c.currentTime + 0.002;
        const pan = (p - 0.5) * 1.1;
        const out = makeOut(c, pan, 0.18);

        switch (kind) {
          case "liquid":
            tone(c, out, t0, "sine", 420 + p * 380, 680 + p * 440, 0.055, 0.42);
            break;
          case "fuse":
            noise(c, out, t0, 3200 + p * 1800, 3.2, 0.04, 0.52);
            tone(c, out, t0, "triangle", 190, 95, 0.03, 0.2);
            break;
          case "zipper":
            noise(c, out, t0, 4400 + p * 1400, 6.0, 0.022, 0.6);
            tone(c, out, t0, "square", 1500 + p * 600, 900, 0.016, 0.16);
            break;
          case "ink":
            noise(c, out, t0, 1100 + p * 450, 1.4, 0.075, 0.34);
            break;
          case "lego":
            tone(c, out, t0, "triangle", 320 + p * 540, 220 + p * 420, 0.04, 0.52);
            noise(c, out, t0, 2600, 2.6, 0.018, 0.36);
            break;
          case "laser":
            tone(c, out, t0, "sawtooth", 760 + p * 420, 820 + p * 440, 0.045, 0.18);
            noise(c, out, t0, 5200, 4.0, 0.03, 0.25);
            break;
          case "flap":
            noise(c, out, t0, 1850, 2.2, 0.03, 0.56);
            tone(c, out, t0, "triangle", 260 + p * 90, 110, 0.035, 0.38);
            break;
          case "magma":
            tone(c, out, t0, "sine", 92 + p * 48, 62 + p * 26, 0.09, 0.48);
            noise(c, out, t0, 520, 2.0, 0.07, 0.26);
            break;
          case "jelly":
            tone(c, out, t0, "sine", 260 + p * 220, 480 + p * 260, 0.08, 0.45);
            break;
          case "cyber":
          default:
            tone(c, out, t0, "sine", 520 + p * 660, 880 + p * 740, 0.05, 0.32);
            break;
        }
      }

      function complete(kind) {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c || c.state !== "running") return;
        const t0 = c.currentTime + 0.002;
        const out = makeOut(c, 0.18, 0.26);

        switch (kind) {
          case "liquid":
            tone(c, out, t0, "sine", 880, 1320, 0.14, 0.5);
            tone(c, out, t0 + 0.05, "sine", 1320, 1760, 0.16, 0.36);
            break;
          case "fuse":
            tone(c, out, t0, "sine", 150, 38, 0.22, 0.8);
            noise(c, out, t0, 950, 0.8, 0.22, 0.72, "lowpass");
            break;
          case "zipper":
            noise(c, out, t0, 4200, 4.5, 0.03, 0.7);
            tone(c, out, t0, "triangle", 1180, 620, 0.06, 0.45);
            tone(c, out, t0 + 0.04, "sine", 940, 1280, 0.08, 0.28);
            break;
          case "ink":
            tone(c, out, t0, "sine", 165, 62, 0.14, 0.78);
            noise(c, out, t0, 720, 1.5, 0.05, 0.48);
            break;
          case "lego":
            tone(c, out, t0, "square", 523.25, 523.25, 0.06, 0.28);
            tone(c, out, t0 + 0.055, "square", 659.25, 659.25, 0.06, 0.28);
            tone(c, out, t0 + 0.11, "square", 1046.5, 1046.5, 0.14, 0.32);
            break;
          case "laser":
            tone(c, out, t0, "sawtooth", 1420, 340, 0.16, 0.24);
            tone(c, out, t0 + 0.03, "sine", 1760, 1120, 0.12, 0.28);
            break;
          case "flap":
            noise(c, out, t0, 2100, 2.5, 0.04, 0.7);
            tone(c, out, t0, "triangle", 480, 190, 0.07, 0.5);
            tone(c, out, t0 + 0.05, "sine", 880, 880, 0.1, 0.25);
            break;
          case "magma":
            tone(c, out, t0, "sine", 130, 52, 0.18, 0.65);
            noise(c, out, t0 + 0.02, 2600, 1.1, 0.28, 0.62, "highpass");
            break;
          case "jelly":
            tone(c, out, t0, "sine", 240, 560, 0.11, 0.58);
            tone(c, out, t0 + 0.09, "sine", 560, 340, 0.14, 0.42);
            tone(c, out, t0 + 0.14, "sine", 780, 1180, 0.08, 0.26);
            break;
          case "cyber":
          default:
            tone(c, out, t0, "sine", 660, 1320, 0.14, 0.42);
            tone(c, out, t0 + 0.04, "triangle", 990, 1980, 0.18, 0.34);
            noise(c, out, t0, 3600, 2.0, 0.1, 0.3);
            break;
        }
      }

      return {
        async toggle() {
          const c = ensureCtx();
          if (!c) return false;
          if (!enabled) {
            if (c.state === "suspended") await c.resume();
            enabled = true;
          } else {
            enabled = false;
          }
          return enabled;
        },
        step,
        complete,
        isEnabled: () => enabled,
        dispose() {
          enabled = false;
          if (ctx) {
            ctx.close().catch(() => {});
            ctx = null;
          }
        },
      };
    },
  };
})();
