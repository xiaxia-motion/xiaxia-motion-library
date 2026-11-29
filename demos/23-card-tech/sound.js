// 夏夏的AI灵感 · 第 23 期卡片交互离线合成微拟音（零外部音频依赖，纯 Web Audio API）
(() => {
  function createAudio() {
    let ctx = null;
    let enabled = false;

    function ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("AudioContext unavailable");
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") return ctx.resume().then(() => ctx);
      return Promise.resolve(ctx);
    }

    function tone(freq0, freq1, dur, gainPeak, type = "sine", delay = 0) {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq0, now);
      if (freq1 !== freq0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq1), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function noiseBurst(dur, bandFreq, q, gainPeak, delay = 0) {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 4.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(bandFreq, now);
      filter.Q.setValueAtTime(q, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainPeak, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    }

    return {
      get enabled() {
        return enabled;
      },
      async toggle() {
        if (!enabled) {
          await ensure();
          enabled = true;
          tone(660, 880, 0.08, 0.05, "triangle");
        } else {
          enabled = false;
        }
        return enabled;
      },
      tick() {
        tone(820, 460, 0.045, 0.045, "triangle");
        noiseBurst(0.025, 2200, 2.2, 0.02);
      },
      whoosh() {
        noiseBurst(0.18, 920, 1.1, 0.045);
        tone(340, 220, 0.14, 0.025, "sine");
      },
      swap() {
        noiseBurst(0.2, 1100, 1.3, 0.055);
        tone(420, 250, 0.12, 0.04, "triangle");
        tone(620, 840, 0.08, 0.035, "sine", 0.16);
      },
      chime() {
        tone(587.33, 587.33, 0.16, 0.045, "sine", 0);
        tone(880, 880, 0.22, 0.04, "triangle", 0.045);
      },
      scan() {
        tone(520, 780, 0.09, 0.03, "sine");
      },
      invert() {
        tone(440, 660, 0.09, 0.045, "triangle", 0);
        tone(660, 494, 0.11, 0.035, "sine", 0.06);
      },
      dispose() {
        enabled = false;
        if (ctx && ctx.close) {
          ctx.close().catch(() => {});
          ctx = null;
        }
      },
    };
  }

  window.CardAudio = { create: createAudio };
})();
