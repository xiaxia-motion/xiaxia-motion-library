// 夏夏的AI灵感 · 第 25 期《VibeCoding 前端动效 8 神器》离线 Web Audio UI 微拟音合成器（零外部版权音频）
(() => {
  window.ToolAudio = {
    create() {
      let ctx = null;
      let enabled = false;

      function ensureCtx() {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
        }
        return ctx;
      }

      function tone(c, t0, dur, type, f0, f1, peak) {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, f0), t0);
        if (f1 && f1 !== f0) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
        }
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.008, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.01);
      }

      return {
        get enabled() {
          return enabled;
        },
        async toggle() {
          const c = ensureCtx();
          if (!c) throw new Error("Web Audio unavailable");
          enabled = !enabled;
          if (enabled && c.state === "suspended") await c.resume();
          if (enabled) this.cue("pop");
          return enabled;
        },
        cue(kind = "click") {
          if (!enabled) return;
          const c = ensureCtx();
          if (!c || c.state !== "running") return;
          const t0 = c.currentTime + 0.003;
          switch (kind) {
            case "spring":
              tone(c, t0, 0.14, "sine", 260, 540, 0.16);
              tone(c, t0 + 0.03, 0.1, "triangle", 520, 380, 0.08);
              break;
            case "tick":
              tone(c, t0, 0.032, "triangle", 1100, 620, 0.09);
              break;
            case "pop":
              tone(c, t0, 0.09, "sine", 420, 880, 0.14);
              break;
            case "chime":
              tone(c, t0, 0.18, "sine", 660, 990, 0.12);
              tone(c, t0 + 0.03, 0.16, "triangle", 990, 1320, 0.07);
              break;
            case "drawer":
              tone(c, t0, 0.15, "sine", 180, 320, 0.16);
              break;
            case "wheel":
              tone(c, t0, 0.045, "square", 780, 520, 0.05);
              break;
            default:
              tone(c, t0, 0.06, "sine", 540, 290, 0.13);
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
