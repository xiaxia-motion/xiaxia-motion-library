// 夏夏的AI灵感 · 第 25 期《一颗开关的 10 种性格》纯浏览器 Web Audio 离线材质微拟音引擎（零外部音频版权依赖）
// 依据 10 种实体材质分别合成“触发瞬态 + 材质本体 + 极短尾音”，开态略右偏脆亮、关态略左偏沉稳。
(() => {
  function createNoiseBuffer(ctx, durSec) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 1337;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed - 1) / 2147483646) * 2 - 1;
    }
    return buf;
  }

  window.SwitchAudio = {
    create() {
      let ctx = null;
      let noiseBuf = null;
      let enabled = false;

      function ensureCtx() {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          noiseBuf = createNoiseBuffer(ctx, 0.25);
        }
        return ctx;
      }

      function makeOut(c, panVal, masterGain = 0.26) {
        const g = c.createGain();
        g.gain.value = masterGain;
        if (c.createStereoPanner) {
          const p = c.createStereoPanner();
          p.pan.value = panVal;
          g.connect(p);
          p.connect(c.destination);
        } else {
          g.connect(c.destination);
        }
        return g;
      }

      function tone(c, out, t0, dur, type, f0, f1, peak) {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, f0), t0);
        if (f1 && f1 !== f0) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
        }
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.006, dur * 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + dur + 0.01);
      }

      function burst(c, out, t0, dur, filterType, freq, q, peak) {
        if (!noiseBuf) return;
        const src = c.createBufferSource();
        src.buffer = noiseBuf;
        const f = c.createBiquadFilter();
        f.type = filterType;
        f.frequency.setValueAtTime(freq, t0);
        f.Q.value = q;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f);
        f.connect(g);
        g.connect(out);
        src.start(t0);
        src.stop(t0 + dur + 0.01);
      }

      return {
        get enabled() {
          return enabled;
        },
        async toggle() {
          const c = ensureCtx();
          if (!c) throw new Error("Web Audio unavailable");
          enabled = !enabled;
          if (enabled && c.state === "suspended") {
            await c.resume();
          }
          if (enabled) this.play(window.SwitchEffect ? window.SwitchEffect.config.kind : "apple", true);
          return enabled;
        },
        play(kind, isOn) {
          if (!enabled) return;
          const c = ensureCtx();
          if (!c || c.state !== "running") return;
          const t0 = c.currentTime + 0.003;
          const pan = isOn ? 0.16 : -0.16;
          const out = makeOut(c, pan, 0.28);

          switch (kind) {
            case "apple":
              burst(c, out, t0, 0.028, "bandpass", isOn ? 2400 : 1700, 2.2, 0.42);
              tone(c, out, t0, 0.055, "sine", isOn ? 520 : 390, isOn ? 220 : 165, 0.34);
              break;
            case "jelly":
              tone(c, out, t0, 0.14, "sine", isOn ? 210 : 320, isOn ? 560 : 190, 0.42);
              tone(c, out, t0 + 0.035, 0.11, "triangle", isOn ? 460 : 280, isOn ? 310 : 210, 0.22);
              burst(c, out, t0, 0.04, "bandpass", 1200, 3.0, 0.14);
              break;
            case "sky":
              burst(c, out, t0, 0.09, "lowpass", isOn ? 1400 : 1900, 1.0, 0.16);
              tone(c, out, t0 + 0.01, 0.22, "sine", isOn ? 880 : 660, isOn ? 1320 : 528, 0.22);
              tone(c, out, t0 + 0.04, 0.18, "triangle", isOn ? 1320 : 990, isOn ? 1760 : 784, 0.11);
              break;
            case "glass":
              burst(c, out, t0, 0.05, "highpass", 3200, 1.8, 0.22);
              tone(c, out, t0, 0.16, "sine", isOn ? 1480 : 1180, isOn ? 2220 : 960, 0.22);
              tone(c, out, t0 + 0.015, 0.13, "sine", isOn ? 2960 : 2100, isOn ? 3120 : 1850, 0.12);
              break;
            case "metal":
              burst(c, out, t0, 0.022, "highpass", 3800, 2.5, 0.55);
              burst(c, out, t0 + 0.022, 0.045, "bandpass", isOn ? 2600 : 1950, 4.0, 0.48);
              tone(c, out, t0 + 0.018, 0.09, "triangle", isOn ? 1120 : 820, isOn ? 380 : 240, 0.36);
              break;
            case "lamp":
              burst(c, out, t0, 0.032, "bandpass", 1600, 1.5, 0.25);
              burst(c, out, t0 + 0.03, 0.026, "highpass", 2900, 2.4, 0.52);
              tone(c, out, t0 + 0.028, 0.075, "sine", isOn ? 640 : 420, isOn ? 240 : 170, 0.34);
              break;
            case "brutal":
              burst(c, out, t0, 0.042, "bandpass", isOn ? 950 : 720, 1.4, 0.56);
              tone(c, out, t0, 0.085, "triangle", isOn ? 280 : 220, 78, 0.52);
              break;
            case "pixel":
              tone(c, out, t0, 0.045, "square", isOn ? 523.25 : 659.25, isOn ? 523.25 : 659.25, 0.18);
              tone(c, out, t0 + 0.045, 0.07, "square", isOn ? 783.99 : 392.0, isOn ? 1046.5 : 329.63, 0.16);
              break;
            case "flap":
              burst(c, out, t0, 0.035, "bandpass", 1500, 1.8, 0.34);
              burst(c, out, t0 + 0.048, 0.032, "highpass", 2200, 2.2, 0.55);
              tone(c, out, t0 + 0.046, 0.06, "triangle", isOn ? 460 : 340, 140, 0.34);
              break;
            case "cyber":
              tone(c, out, t0, 0.18, "sine", isOn ? 140 : 110, 44, 0.44);
              tone(c, out, t0, 0.14, "sawtooth", isOn ? 320 : 680, isOn ? 1280 : 240, 0.14);
              burst(c, out, t0, 0.06, "bandpass", isOn ? 3600 : 2400, 3.2, 0.28);
              break;
            default:
              tone(c, out, t0, 0.06, "sine", isOn ? 520 : 360, 200, 0.3);
          }
        },
        dispose() {
          if (ctx) {
            try {
              ctx.close();
            } catch {}
            ctx = null;
          }
        },
      };
    },
  };
})();
