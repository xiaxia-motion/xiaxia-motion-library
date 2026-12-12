// 夏夏的AI灵感 · 第 28 期《一格音量的 10 种响法》纯 Web Audio 离线声学拟音引擎（零外部音频版权依赖）
// 依据 10 种声学材质分别合成：低音炮胸腔重低音、博朗静音咔哒反差、声柱电音脉冲、粗野喇叭、拨弦泛音、玻璃水滴共振、分贝表过载提示、百叶钢琴琶音、电动推子伺服与 523Hz/1046Hz 香槟金音叉共鸣。
(() => {
  function createNoiseBuffer(ctx, durSec) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 20261212;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed - 1) / 2147483646) * 2 - 1;
    }
    return buf;
  }

  window.VolumeAudio = {
    create() {
      let ctx = null;
      let noiseBuf = null;
      let enabled = false;
      let lastMs = 0;

      function ensureCtx() {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          noiseBuf = createNoiseBuffer(ctx, 0.35);
        }
        return ctx;
      }

      function makeOut(c, panVal = 0, masterGain = 0.25) {
        const g = c.createGain();
        g.gain.value = masterGain;
        if (c.createStereoPanner) {
          const p = c.createStereoPanner();
          p.pan.value = Math.max(-0.7, Math.min(0.7, panVal));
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

      function cue(kind, vol = 0.7, action = "step") {
        if (!enabled) return;
        const nowMs = performance.now();
        if (action === "step" && nowMs - lastMs < 55) return;
        lastMs = nowMs;
        const c = ensureCtx();
        if (!c || c.state !== "running") return;
        const t0 = c.currentTime + 0.002;
        const gain = 0.10 + Math.max(0, Math.min(1, vol)) * 0.24;
        const out = makeOut(c, (vol - 0.5) * 0.8, gain);

        if (action === "mute") {
          noise(c, out, t0, 1450, 2.8, 0.028, 0.7);
          tone(c, out, t0, "triangle", 320, 110, 0.04, 0.45);
          return;
        }

        switch (kind) {
          case "subwoofer":
            tone(c, out, t0, "sine", 118 + vol * 44, 42, action === "accent" ? 0.22 : 0.13, 0.85);
            noise(c, out, t0, 180, 1.1, 0.06, 0.25, "lowpass");
            break;
          case "braun":
            noise(c, out, t0, 2100, 3.0, 0.024, 0.55);
            tone(c, out, t0, "sine", 340 + vol * 320, 340 + vol * 320, 0.06, 0.36);
            break;
          case "spectrum": {
            const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
            const f = notes[Math.min(notes.length - 1, Math.floor(vol * notes.length))];
            tone(c, out, t0, "triangle", f, f * 1.01, 0.09, 0.42);
            tone(c, out, t0, "sine", f * 2, f * 2, 0.07, 0.18);
            break;
          }
          case "brutal":
            tone(c, out, t0, "sawtooth", 180 + vol * 260, 140 + vol * 210, action === "accent" ? 0.16 : 0.07, 0.34);
            noise(c, out, t0, 1200, 1.5, 0.04, 0.38);
            break;
          case "string": {
            const f = 196 * Math.pow(2, vol * 1.25);
            tone(c, out, t0, "triangle", f, f * 0.996, 0.32, 0.56);
            tone(c, out, t0, "sine", f * 2, f * 2, 0.24, 0.28);
            tone(c, out, t0, "sine", f * 3, f * 3, 0.14, 0.14);
            noise(c, out, t0, 2800, 3.2, 0.018, 0.35);
            break;
          }
          case "glass": {
            const f = 480 + vol * 540;
            tone(c, out, t0, "sine", f, f * 1.18, 0.12, 0.48);
            tone(c, out, t0 + 0.025, "sine", f * 1.5, f * 1.52, 0.16, 0.24);
            break;
          }
          case "dbmeter":
            tone(c, out, t0, "sine", 240 + vol * 460, 240 + vol * 480, 0.075, 0.36);
            if (vol >= 0.85) {
              tone(c, out, t0, "triangle", 1180, 1180, 0.06, 0.26);
            }
            break;
          case "louvers": {
            const scale = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5];
            const f = scale[Math.min(10, Math.floor(vol * 10.99))];
            tone(c, out, t0, "sine", f, f, 0.16, 0.42);
            noise(c, out, t0, 3100, 4.0, 0.015, 0.22);
            break;
          }
          case "fader":
            noise(c, out, t0, 1600 + vol * 1200, 2.6, 0.045, 0.36);
            tone(c, out, t0, "sine", 220 + vol * 360, 220 + vol * 380, 0.06, 0.28);
            break;
          case "fork":
          default: {
            const amp = action === "accent" ? 0.62 : 0.42;
            const dur = action === "accent" ? 1.15 : 0.65;
            tone(c, out, t0, "sine", 523.25, 523.25, dur, amp);
            tone(c, out, t0, "sine", 1046.5, 1046.5, dur * 0.72, amp * 0.36);
            tone(c, out, t0, "sine", 1567.98, 1567.98, dur * 0.45, amp * 0.14);
            noise(c, out, t0, 2400, 4.0, 0.018, 0.32);
            break;
          }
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
        cue,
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
