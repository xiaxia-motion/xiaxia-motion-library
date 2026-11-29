var PixelDuelCore = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // deliverables/小红书独立动效源码-20261119/work/pixelduel24/build/engine_browser.mjs
  var engine_browser_exports = {};
  __export(engine_browser_exports, {
    FLOOR_Y: () => FLOOR_Y,
    FPS: () => FPS2,
    INTRO_DUR: () => INTRO_DUR,
    SH: () => SH2,
    SW: () => SW2,
    TOTAL_DUR: () => TOTAL_DUR,
    VH: () => VH,
    VW: () => VW,
    initEngine: () => initEngine,
    renderFrame: () => renderFrame,
    renderSandbox: () => renderSandbox
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t) => a + (b - a) * t;
  var fract = (x) => x - Math.floor(x);
  var wrap = (x, m) => (x % m + m) % m;
  var seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
  var smooth = (e0, e1, x) => {
    const t = seg(x, e0, e1);
    return t * t * (3 - 2 * t);
  };
  var ease = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    inQuart: (t) => t * t * t * t,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inExpo: (t) => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
    outExpo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inSine: (t) => 1 - Math.cos(t * Math.PI / 2),
    outSine: (t) => Math.sin(t * Math.PI / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    inBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t,
    outBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    outElastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    outBounce: (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    }
  };
  function hash(...ns) {
    let h = 2654435769;
    for (const n of ns) {
      h = Math.imul(h ^ (n | 0), 2246822507);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489909);
      h ^= h >>> 16;
    }
    return h >>> 0;
  }
  var rand = (...ns) => hash(...ns) / 4294967296;
  var Rng = class {
    constructor(seed = 1) {
      this.s = seed >>> 0 || 1;
    }
    next() {
      let t = this.s = this.s + 1831565813 >>> 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(a, b) {
      return a + (b - a) * this.next();
    }
    int(a, b) {
      return Math.floor(this.range(a, b + 1));
    }
    chance(p) {
      return this.next() < p;
    }
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    }
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    }
    /** Roughly normal, mean 0, sd 1. */
    gauss() {
      return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
    }
  };
  var rng = (...ns) => new Rng(hash(...ns));
  function noise(x, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1;
  }
  function noise2(x, y, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = rand(ix, iy, seed), b = rand(ix + 1, iy, seed), c = rand(ix, iy + 1, seed), d = rand(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }
  function tileNoise(x, y, px = 0, py = 0, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
    const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
    const a = rand(x0, y0, seed), b = rand(x1, y0, seed), c = rand(x0, y1, seed), d = rand(x1, y1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }
  function loopNoise(phase, radius = 1, seed = 0) {
    const a = phase * TAU;
    return noise2(Math.cos(a) * radius + 50, Math.sin(a) * radius + 50, seed);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/color.js
  var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
  var red = (c) => c & 255;
  var green = (c) => c >>> 8 & 255;
  var blue = (c) => c >>> 16 & 255;
  function hex(h) {
    if (typeof h === "number") return h;
    let s = h.replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const v = parseInt(s.slice(0, 6), 16);
    return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
  }
  var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
  function mix(a, b, t) {
    t = clamp(t);
    return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
  }
  var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
  var ramp = (list) => list.map(hex);
  function fit(r, n) {
    r = r.map(hex);
    if (r.length === n) return r;
    return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
  }
  var PAL = {
    fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
    ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
    lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
    smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
    dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
    ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
    water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
    electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
    volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
    poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
    holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
    heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
    arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
    shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
    blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
    earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
    stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
    gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
    wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
    metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
    bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
    neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
    cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
    matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
    candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
    night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
  };
  var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
  var WHITE = hex("#ffffff");
  var BLACK = hex("#000000");
  var INK = hex("#0b0a10");
  var PATCH = hex("#f53cd1");

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/particles.js
  function fly(x, y, vx, vy, t, g = 0, drag = 0) {
    if (drag <= 0) return [x + vx * t, y + vy * t + 0.5 * g * t * t];
    const f = (1 - Math.exp(-drag * t)) / drag, vt = g / drag;
    return [x + vx * f, y + vt * t + (vy - vt) * f];
  }
  function cycle(t, period, count, seed, life, fn) {
    for (let i = 0; i < count; i++) {
      const g = rng(seed, i, 911);
      const born = g.next() * period;
      const L = typeof life === "function" ? life(g) : life;
      let age = ((t - born) % period + period) % period;
      for (; age < L; age += period) fn(age, L, rng(seed, i), i);
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/sim.js
  var GRAVITY = 950;
  var CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
  var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
  var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
  var rampAt = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
  var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
  var PF = { SMOKES: 1, BIG: 2, BACK: 4 };
  var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
  var Particles = class {
    constructor(opts = {}) {
      this.R = opts.rng ?? new Rng(opts.seed ?? 1);
      this.list = [];
      this.t = 0;
      this.ground = opts.ground ?? (() => Infinity);
      this.sparks = (opts.sparks ?? HOT).map(hex);
      this.haze = opts.haze === void 0 ? null : hex(opts.haze);
      this.onLand = opts.onLand ?? null;
    }
    /** delay: seconds before it appears; flag: PF bits. col 0 lets FIRE and SMOKE use their own ramps. */
    spawn(k, x, y, vx, vy, life, col = WHITE, size = 1, delay = 0, flag = 0) {
      this.list.push({ k, x, y, vx, vy, life, max: life, col: col ? hex(col) : 0, size, seed: this.R.next() * 100, delay, flag });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      this.t += dt;
      const R4 = this.R, t = this.t;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p = this.list[i];
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        if ((p.life -= dt) <= 0) {
          if (p.k === P.FIRE && p.flag & PF.SMOKES) {
            const big = p.flag & PF.BIG;
            this.spawn(P.SMOKE, p.x, p.y, p.vx * 0.6, p.vy * 0.6 - 6, big ? R4.range(1.3, 2.3) : R4.range(0.8, 1.4), 0, p.size * (big ? 0.85 : 0.7), 0, big ? PF.BIG : 0);
          }
          this.list.splice(i, 1);
          continue;
        }
        switch (p.k) {
          case P.FIRE:
            p.vy -= 95 * dt;
            p.vx += Math.sin(t * 17 + p.seed) * 30 * dt;
            p.vx -= p.vx * 5 * dt;
            p.vy -= p.vy * 3.2 * dt;
            break;
          case P.GRIT: {
            p.vy += GRAVITY * dt;
            p.vx -= p.vx * 0.8 * dt;
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) {
              p.y = g - 0.25;
              if (p.vy > 130 && R4.chance(0.4)) p.vy = -p.vy * 0.25, p.vx = p.vx * 0.5 + R4.range(-10, 10);
              else p.vx = p.vy = 0, p.life = Math.min(p.life, 0.5);
            } else p.y = ny;
            continue;
          }
          case P.BRAND: {
            p.vy += GRAVITY * 0.8 * dt;
            p.vx -= p.vx * 0.9 * dt;
            if (R4.chance(0.9 * Math.min(1, dt * 60))) this.spawn(P.FIRE, p.x, p.y, p.vx * 0.1 + R4.range(-7, 7), p.vy * 0.1 - 10, R4.range(0.16, 0.32), 0, R4.range(0.9, 1.7) * (0.5 + p.life / p.max * 0.6), 0, R4.chance(0.4) ? PF.SMOKES : 0);
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) {
              this.onLand?.(p.x, g);
              this.list.splice(i, 1);
            } else p.y = ny;
            continue;
          }
          case P.SPARK: {
            p.vy += GRAVITY * 0.45 * dt;
            p.vx -= p.vx * 2.2 * dt;
            p.vy -= p.vy * 2.2 * dt;
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) p.vy = -p.vy * 0.45, p.vx *= 0.7, p.y = g - 0.25;
            else p.y = ny;
            continue;
          }
          case P.STREAK:
            p.vx += p.vx * 3 * dt, p.vy += p.vy * 3 * dt;
            break;
          case P.FLAKE:
            p.vx -= p.vx * 2.2 * dt;
            p.vy -= p.vy * 2.2 * dt - 35 * dt;
            p.x += Math.sin(this.t * 2.5 + p.seed) * 7 * dt;
            break;
          case P.EMBER:
            p.vy += (-30 + Math.sin(t * 3 + p.seed) * 20) * dt;
            p.vx += Math.cos(t * 2.3 + p.seed) * 45 * dt;
            p.vx -= p.vx * 1.6 * dt;
            p.vy -= p.vy * 1.6 * dt;
            break;
          case P.SMOKE: {
            const big = p.flag & PF.BIG;
            p.vy -= (big ? 23 : 16) * dt;
            p.vx += Math.sin(t * 1.3 + p.seed) * 8 * dt;
            p.vx -= p.vx * 1.6 * dt;
            p.vy -= p.vy * 1.2 * dt;
            break;
          }
          case P.MOTE:
            p.vx -= p.vx * 0.6 * dt;
            p.vy -= p.vy * 0.6 * dt;
            break;
          default: {
            const drag = SOFT.has(p.k) ? 4 : 1.6;
            p.vx -= p.vx * drag * dt;
            p.vy -= p.vy * drag * dt + 5 * dt;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    draw(p, layer) {
      for (const q of this.list) {
        if (q.delay > 0) continue;
        if (layer && (SOFT.has(q.k) || q.flag & PF.BACK ? "back" : "front") !== layer) continue;
        const k = q.life / q.max, x = q.x, y = q.y, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp;
        switch (q.k) {
          case P.SPARK: {
            const S = this.sparks, head3 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
            p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head3 : S[S.length - 1]);
            p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head3);
            p.glow(x, y, 3, head3, 0.45 * k);
            break;
          }
          case P.MOTE: {
            const len2 = Math.min(16, 0.5 + sp * 0.026) * q.size, a = k < 0.35 ? k / 0.35 : 1;
            p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(q.col, 0.55), a);
            p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, q.col, a);
            p.glow(x, y, 2.5 + q.size, q.col, 0.4 * k);
            break;
          }
          case P.STREAK: {
            const L = clamp(sp / 30, 1, 7);
            for (let d = L; d >= 0; d -= 0.5) p.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? q.col : scale(q.col, 0.6), d < L * 0.5 ? 1 : 1.2 - d / L);
            p.glow(x, y, 4, q.col, 0.4);
            break;
          }
          case P.FLAKE: {
            const a = Math.min(1, k * 3);
            p.dot(x, y, q.col, a);
            if (q.size > 1.3) for (const [dx, dy] of CROSS) p.dot(x + dx, y + dy, scale(q.col, 0.8), a * 0.8);
            break;
          }
          case P.VAPOUR: {
            const r = q.size * (0.6 + (1 - k) * 0.9);
            p.disc(x, y, r, q.col, Math.pow(k, 1.3) * 0.45);
            if (this.haze) p.glow(x, y, r * 1.8, this.haze, 0.16 * k);
            break;
          }
          case P.DUST:
            p.disc(x, y, q.size * (0.6 + (1 - k) * 0.9), q.col, Math.pow(k, 1.3) * 0.7);
            break;
          case P.SMOKE: {
            const age = 1 - k, big = q.flag & PF.BIG;
            const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
            const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58);
            const c = q.col ? mix(q.col, rampAt(SMOKE_RAMP, age), age) : rampAt(SMOKE_RAMP, age * 1.05);
            p.disc(x, y, r, c, a * 0.45);
            p.disc(x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
            if (age < 0.5) p.disc(x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
            break;
          }
          case P.FIRE: {
            const age = 1 - k, heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), F = FIRE_RAMP, n = F.length;
            const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
            const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
            if (idx >= n - 2) p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
            else {
              p.circle(x, y, r, F[Math.min(n - 1, idx + 2)]);
              p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
              if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
              if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, F[Math.max(0, idx - 1)]);
              if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
            }
            break;
          }
          case P.BRAND:
            p.circle(x, y, 1.6, HOT[3]);
            p.px(x, y, Math.sin(this.t * 40 + q.seed) > 0 ? HOT[0] : HOT[1]);
            p.px(x + 1, y, HOT[1]);
            p.glow(x, y, 7, HOT[2], 0.45);
            break;
          case P.GRIT:
            if (k > 0.25 || k * 4 > 0.5) {
              p.px(x, y, q.col);
              if (q.size >= 2) p.px(x + 1, y, q.col), p.px(x, y + 1, scale(q.col, 0.8)), p.px(x + 1, y + 1, scale(q.col, 0.7));
            }
            break;
          case P.EMBER: {
            const c = k > 0.6 ? this.sparks[0] : k > 0.3 ? this.sparks[1] : this.sparks[2];
            if (k < 0.25 && Math.sin(this.t * 40 + q.seed) < 0) break;
            p.px(x, y, c);
            if (q.size > 1.5) p.px(x, y + 1, this.sparks[this.sparks.length - 1]);
            p.glow(x, y, 3 + q.size, c, 0.35 * k);
            break;
          }
          default: {
            const tw = 0.6 + 0.4 * Math.sin(this.t * (8 + q.seed % 5) + q.seed);
            if (q.size < 1) {
              if (tw * k > 0.25) p.px(x, y, tw > 0.8 ? WHITE : q.col);
              p.glow(x, y, 3, q.col, 0.4 * k * tw);
              break;
            }
            sparkle(p, x, y, q.size * tw * Math.min(1, k * 3), q.col, scale(q.col, 0.75), 0.5 * k * tw);
          }
        }
      }
    }
  };
  var Blazes = class {
    constructor(ps) {
      this.ps = ps;
      this.list = [];
    }
    add(x, y, life, power) {
      this.list.push({ x, y, life, max: life, acc: this.ps.R.next(), power });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      const ps = this.ps, R4 = ps.R;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        const k = b.life / b.max, intensity = b.power * (k > 0.7 ? 1 : 0.35 + k / 0.7 * 0.65);
        for (b.acc += dt * (6 + 16 * intensity); b.acc > 1; b.acc--) {
          const s = R4.range(1.2, 2.8) * intensity;
          ps.spawn(P.FIRE, b.x + R4.range(-1.5, 1.5), b.y - s * 0.6, R4.range(-6, 6), R4.range(-30, -12), R4.range(0.28, 0.6), 0, s, 0, PF.BACK | (R4.chance(0.3) ? PF.SMOKES : 0));
          if (R4.chance(0.06)) ps.spawn(P.EMBER, b.x, b.y - 1.5, R4.range(-15, 15), R4.range(-45, -15), R4.range(0.6, 1.4), HOT[2], 1, 0, PF.BACK);
        }
      }
    }
    drawBack(p) {
      for (const b of this.list) {
        const k = b.life / b.max;
        p.px(b.x, b.y, k > 0.4 ? Math.sin(b.life * 31 + b.x) > 0 ? HOT[1] : HOT[2] : HOT[3]);
        p.glow(b.x, b.y, 6 + 5 * k * b.power, HOT[2], 0.3 * k * b.power);
      }
    }
  };
  var B = { SHARD: 0, CHUNK: 1, DRIP: 2 };
  var Bits = class {
    constructor(opts = {}) {
      this.list = [];
      this.ground = opts.ground ?? (() => Infinity);
    }
    add(b) {
      const life = b.life ?? 1;
      this.list.push({ kind: B.SHARD, vx: 0, vy: 0, a: 0, va: 0, s: 1, c: WHITE, g: 1, drag: 0, bounce: 0, rest: false, ...b, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        if (b.rest) continue;
        b.vy += GRAVITY * b.g * dt;
        b.vx -= b.vx * b.drag * dt;
        b.vy -= b.vy * b.drag * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        const floor = this.ground(b.x), sp = b.vy;
        if (b.g <= 0 || b.y < floor || sp <= 0) continue;
        b.y = floor - 0.01;
        if (b.kind === B.DRIP) b.life = 0;
        else if (b.bounce > 0 && sp > 70) b.vy = -sp * b.bounce, b.vx *= 0.7, b.va *= 0.6;
        else b.rest = true, b.vx = b.vy = 0;
      }
    }
    draw(p) {
      for (const b of this.list) {
        const a = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a);
        if (b.kind === B.SHARD) {
          for (let d = -b.s / 2; d <= b.s / 2; d += 0.5) p.dot(b.x + ca * d, b.y + sa * d, d > b.s / 2 - 0.6 ? WHITE : hex(b.c), a);
        } else if (b.kind === B.DRIP) {
          p.dot(b.x, b.y, hex(b.c), a);
          p.dot(b.x, b.y - 1, hex(b.c), a * 0.5);
        } else {
          const R4 = (b.ramp ?? ["#1c2030", "#3a4a66", "#6e86a8", "#a8c0dc", "#e8f2ff"]).map(hex), n = R4.length;
          const x = Math.round(b.x), y = Math.round(b.y), r = Math.ceil(b.s) + 1;
          for (let py = -r; py <= r; py++)
            for (let px = -r; px <= r; px++) {
              const u = (px + 0.5) * ca + (py + 0.5) * sa, v = -(px + 0.5) * sa + (py + 0.5) * ca;
              const d = Math.abs(u) / b.s + Math.abs(v) / (b.s * 0.62);
              if (d > 1.3) continue;
              p.dot(x + px, y + py, d > 1 ? R4[0] : v < 0 ? u < 0 ? R4[n - 1] : R4[n - 2] : u < 0 ? R4[n - 3] : R4[Math.max(1, n - 4)], a);
            }
        }
      }
    }
  };
  var Lights = class {
    constructor() {
      this.list = [];
    }
    add(x, y, r, color, k, life) {
      this.list.push({ x, y, r, color: hex(color), k, life, max: life });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
    }
    draw(p) {
      for (const l of this.list) {
        const k = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
      }
    }
  };
  function sparkle(p, x, y, arm, c, tip = c, k = 0.6) {
    const n = Math.round(arm);
    if (n < 1) return;
    const X = Math.floor(x), Y = Math.floor(y);
    for (let d = 1; d <= n; d++) {
      const cc = d > n * 0.6 ? tip : c;
      for (const [dx, dy] of CROSS) p.px(X + dx * d, Y + dy * d, cc);
    }
    if (n >= 3) for (const [dx, dy] of DIAG) p.px(X + dx, Y + dy, c);
    if (n >= 6) for (const [dx, dy] of DIAG) p.px(X + dx * 2, Y + dy * 2, tip);
    p.px(X, Y, WHITE);
    p.glow(x, y, 4 + n * 2, c, k);
  }
  function flare(p, x, y, L, k, ramp2) {
    if (L < 1) return;
    const R4 = ramp2.map(hex), n = R4.length;
    for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4, len2 = i % 4 === 0 ? L : i % 2 === 0 ? L * 0.6 : L * 0.3, ca = Math.cos(an), sa = Math.sin(an);
      for (let d = 0; d <= len2; d += 0.5) {
        const u = d / len2;
        p.dot(x + ca * d, y + sa * d, u < 0.35 ? WHITE : u < 0.7 ? R4[n - 2] : R4[n - 3], u < 0.6 ? 1 : k * 1.5 * (1 - u) + 0.2);
      }
    }
  }
  function band(p, cx, cy, r, sy, th, k, ramp2, keep2 = () => true, hot = false) {
    if (r <= 0 || k <= 0) return;
    const R4 = ramp2.map(hex), n = R4.length;
    for (let j = 0, m = Math.ceil(r * TAU * 1.2); j < m; j++) {
      const ang = j / m * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
      if (!keep2(ang)) continue;
      for (let o = th; o >= 0; o -= 0.5) {
        const u = o / th, c = u < 0.15 ? hot ? WHITE : R4[n - 1] : u < 0.4 ? R4[n - 2] : u < 0.7 ? R4[n - 3] : R4[n - 4];
        p.dot(cx + ca * (r - o), cy + sa * (r - o) * sy, c, k * (u < 0.4 ? 1.2 : 1.15 - u));
      }
    }
  }
  function crystal(p, x, base, h, w, lean, ramp2, opts = {}) {
    if (h < 1.5) return;
    const R4 = ramp2.map(hex), n = R4.length, C = (i) => R4[Math.max(0, n - 1 - i)];
    const a = opts.a ?? 1, top = base - h, ridge0 = x - w * 0.14, glint = opts.glint ?? -1;
    const inside = (px, py) => {
      const u = (base - (py + 0.5)) / h;
      return u >= 0 && u <= 1 && Math.abs(px + 0.5 - (x + lean * u)) <= w / 2 * (1 - u) + 0.35;
    };
    for (let py = Math.floor(top) - 1; py < Math.ceil(base); py++)
      for (let px = Math.floor(x - w / 2 - Math.abs(lean) - 2); px <= Math.ceil(x + w / 2 + Math.abs(lean) + 2); px++) {
        if (!inside(px, py)) {
          if (inside(px - 1, py) || inside(px + 1, py) || inside(px, py + 1) || inside(px, py - 1) && py < base - 1) p.dot(px, py, R4[0], a);
          continue;
        }
        if (opts.white) {
          p.dot(px, py, WHITE, a);
          continue;
        }
        const u = (base - (py + 0.5)) / h, rx = ridge0 + (x + lean - ridge0) * u, c = x + lean * u, hw = w / 2 * (1 - u) + 0.35, fx = px + 0.5;
        let col = u > 0.9 ? WHITE : Math.abs(fx - rx) < 0.55 ? C(1) : fx < rx ? fx - (c - hw) < 1 ? C(1) : (fx - (c - hw)) / Math.max(1, rx - (c - hw)) > 0.55 ? C(2) : C(3) : c + hw - fx < 1.2 ? C(Math.min(n - 2, 6)) : (fx - rx) / Math.max(1, c + hw - rx) > 0.5 ? C(5) : C(4);
        if (glint >= 0 && fx <= rx + 0.6) {
          const g = Math.abs(u - glint);
          if (g < 0.05) col = WHITE;
          else if (g < 0.1) col = C(1);
        }
        p.dot(px, py, col, a);
      }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/font.js
  var MINI = {
    A: ".#.|#.#|###|#.#|#.#",
    B: "##.|#.#|##.|#.#|##.",
    C: ".##|#..|#..|#..|.##",
    D: "##.|#.#|#.#|#.#|##.",
    E: "###|#..|##.|#..|###",
    F: "###|#..|##.|#..|#..",
    G: ".##|#..|#.#|#.#|.##",
    H: "#.#|#.#|###|#.#|#.#",
    I: "###|.#.|.#.|.#.|###",
    J: "..#|..#|..#|#.#|.#.",
    K: "#.#|#.#|##.|#.#|#.#",
    L: "#..|#..|#..|#..|###",
    M: "#.#|###|###|#.#|#.#",
    N: "##.|#.#|#.#|#.#|#.#",
    O: ".#.|#.#|#.#|#.#|.#.",
    P: "##.|#.#|##.|#..|#..",
    Q: ".#.|#.#|#.#|##.|.##",
    R: "##.|#.#|##.|#.#|#.#",
    S: ".##|#..|.#.|..#|##.",
    T: "###|.#.|.#.|.#.|.#.",
    U: "#.#|#.#|#.#|#.#|###",
    V: "#.#|#.#|#.#|#.#|.#.",
    W: "#.#|#.#|###|###|#.#",
    X: "#.#|#.#|.#.|#.#|#.#",
    Y: "#.#|#.#|.#.|.#.|.#.",
    Z: "###|..#|.#.|#..|###",
    0: "###|#.#|#.#|#.#|###",
    1: ".#.|##.|.#.|.#.|###",
    2: "##.|..#|.#.|#..|###",
    3: "##.|..#|.#.|..#|##.",
    4: "#.#|#.#|###|..#|..#",
    5: "###|#..|##.|..#|##.",
    6: ".##|#..|###|#.#|###",
    7: "###|..#|.#.|.#.|.#.",
    8: "###|#.#|###|#.#|###",
    9: "###|#.#|###|..#|##.",
    "+": "...|.#.|###|.#.|...",
    "-": "...|...|###|...|...",
    "!": "#|#|#|.|#",
    "?": "##.|..#|.#.|...|.#.",
    ".": ".|.|.|.|#",
    ",": "..|..|..|.#|#.",
    ":": ".|#|.|#|.",
    "/": "..#|..#|.#.|#..|#..",
    "%": "#.#|..#|.#.|#..|#.#",
    x: "...|#.#|.#.|#.#|...",
    "*": "#.#|.#.|#.#|...|...",
    "'": "#|#|.|.|.",
    "(": ".#|#.|#.|#.|.#",
    ")": "#.|.#|.#|.#|#.",
    "<": "..#|.#.|#..|.#.|..#",
    ">": "#..|.#.|..#|.#.|#..",
    "=": "...|###|...|###|...",
    _: "...|...|...|...|###",
    "#": "#.#|###|#.#|###|#.#"
  };
  var BIG = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
    B: "####.|#...#|#...#|####.|#...#|#...#|####.",
    C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####",
    F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
    H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: "###|.#.|.#.|.#.|.#.|.#.|###",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
    K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
    L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
    O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
    R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.",
    T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
    W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
    X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
    Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
    1: ".#.|##.|.#.|.#.|.#.|.#.|###",
    2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
    4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
    5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
    7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
    8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    "!": "#|#|#|#|#|.|#",
    "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
    "-": "....|....|....|####|....|....|....",
    ".": ".|.|.|.|.|.|#",
    ",": "..|..|..|..|..|.#|#.",
    ":": ".|.|#|.|.|#|.",
    "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
    x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
    "'": "#|#|.|.|.|.|.",
    "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
    ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
    "=": "....|....|####|....|####|....|....",
    "(": "..#|.#.|#..|#..|#..|.#.|..#",
    ")": "#..|.#.|..#|..#|..#|.#.|#..",
    "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
  };
  function build(table, h) {
    const out = {};
    for (const [ch, src] of Object.entries(table)) {
      const rows = src.split("|");
      out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
      if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
    }
    return out;
  }
  var FONTS = {
    mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
    big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
  };
  function textWidth(str, font = "mini") {
    const F = FONTS[font];
    let w = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      w += (g ? g.w : F.space) + F.gap;
    }
    return Math.max(0, w - F.gap);
  }
  function rasterText(str, font, plot2) {
    const F = FONTS[font];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      if (!g) {
        x += F.space + F.gap;
        continue;
      }
      for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
      x += g.w + F.gap;
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/painter.js
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var OUT = { c: 0, a: 1, l: 0, k: 0 };
  var sprites = /* @__PURE__ */ new WeakMap();
  var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
  var Painter = class {
    constructor(frame2) {
      this.frame = frame2;
      this.reset();
    }
    /** Re-read the frame and clear placement, fade and light strength. */
    reset() {
      const f = this.frame;
      this.w = f.w;
      this.h = f.h;
      this.ox = f.ox | 0;
      this.oy = f.oy | 0;
      this.C = f.color;
      this.L = f.light;
      this.tx = 0;
      this.ty = 0;
      this.fx = 1;
      this.cs = 1;
      this.sn = 0;
      this.fade = 1;
      this.lightK = 1;
      this.layer = "front";
      return this;
    }
    /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
    place(x, y, flip = false, angle = 0) {
      this.tx = x;
      this.ty = y;
      this.fx = flip ? -1 : 1;
      this.cs = Math.cos(angle);
      this.sn = Math.sin(angle);
      return this;
    }
    // ---- transforms: local (effect) space <-> screen (frame) space
    toX(x, y) {
      return this.tx + x * this.fx * this.cs - y * this.sn;
    }
    toY(x, y) {
      return this.ty + x * this.fx * this.sn + y * this.cs;
    }
    fromX(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return (dx * this.cs + dy * this.sn) * this.fx;
    }
    fromY(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return -dx * this.sn + dy * this.cs;
    }
    // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
    cellX(x, y) {
      return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    cellY(x, y) {
      return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
    put(sx, sy, c, a = 1) {
      if (!c) return;
      a *= this.fade;
      if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.C[y * this.w + x] = c;
    }
    add(sx, sy, c, k = 1) {
      k *= this.fade * this.lightK;
      if (k <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.L[i];
      const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
      const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
      const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
      this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    }
    /**
     * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
     * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
     */
    blendPx(sx, sy, c, a) {
      a *= this.fade;
      if (!c || a <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
      const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
      this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    }
    /** Translucent pixel at a local point. */
    blend(x, y, c, a) {
      this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
    disc(cx, cy, r, c, a) {
      if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
      });
    }
    /** Read back the color under a local point (0 if empty). */
    get(x, y) {
      const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
      return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
    }
    // ---- pixels
    /** One opaque pixel. */
    px(x, y, c) {
      this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
    }
    /** One pixel at alpha a (0..1), faded by ordered dither. */
    dot(x, y, c, a = 1) {
      if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** Add light to one pixel. */
    light(x, y, c, k = 1) {
      this.add(this.cellX(x, y), this.cellY(x, y), c, k);
    }
    /**
     * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
     * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
     */
    each(x0, y0, x1, y1, fn) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 4; k++) {
        const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
        if (sx < ax) ax = sx;
        if (sx > bx) bx = sx;
        if (sy < ay) ay = sy;
        if (sy > by) by = sy;
      }
      const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
      const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
      for (let sy = sy0; sy <= sy1; sy++)
        for (let sx = sx0; sx <= sx1; sx++) {
          const cx = sx + 0.5, cy = sy + 0.5;
          fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
        }
    }
    /**
     * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
     * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
     */
    shade(x0, y0, x1, y1, fn) {
      const o = OUT;
      this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
        o.c = 0;
        o.a = 1;
        o.l = 0;
        o.k = 0;
        const c = fn(lx, ly, o) || o.c;
        if (c) this.put(sx, sy, c, o.a);
        if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
      });
    }
    // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
    /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
    line(x0, y0, x1, y1, c, a = 1) {
      let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
      const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
      const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
      const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
      let err = dx + dy, i = 0;
      for (; ; ) {
        const u = i++ / n;
        this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
        if (sx === ex && sy === ey) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          sx += stepx;
        }
        if (e2 <= dx) {
          err += dx;
          sy += stepy;
        }
      }
    }
    /** Lines through a list of points [[x, y], ...]. */
    polyline(pts, c, a = 1) {
      for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
    }
    /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
    beam(x0, y0, x1, y1, width, c, a = 1) {
      const r = width / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u - x, py = y0 + dy * u - y;
        const d2 = px * px + py * py;
        if (d2 > r * r) return;
        const v = Math.sqrt(d2) / r;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
    circle(cx, cy, r, c, a = 1) {
      if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
        if (d2 > 1) return;
        const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
    ring(cx, cy, r, w, c, a = 1) {
      const r0 = Math.max(0, r - w);
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r || d2 < r0 * r0) return;
        const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
        o.c = call(c, v, ang);
        o.a = call(a, v, ang);
      });
    }
    /**
     * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
     * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
     * for a crescent that tapers at both ends.
     */
    arc(cx, cy, r, w, a0, a1, c, a = 1) {
      const span = a1 - a0, wf = typeof w === "function";
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return;
        let ang = Math.atan2(dy, dx) - a0;
        ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
        if (ang > span) return;
        const u = ang / span, ww = wf ? w(u) : w;
        if (ww <= 0 || d < r - ww) return;
        const v = (d - (r - ww)) / ww;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled rectangle. */
    rect(x, y, w, h, c, a = 1) {
      if (this.sn === 0) {
        const X0 = Math.round(x), Y02 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
        for (let yy = Y02; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
        return;
      }
      this.shade(x, y, x + w, y + h, (lx, ly, o) => {
        if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
        o.c = c;
        o.a = a;
      });
    }
    /** Filled polygon from points [[x, y], ...] (even-odd rule). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) return;
        o.c = call(c, x, y);
        o.a = call(a, x, y);
      });
    }
    tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
      this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
    }
    // ---- light
    /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
    glow(x, y, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y);
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let sy = y0; sy <= y1; sy++) {
        const dy = (sy + 0.5 - cy) / r;
        for (let sx = x0; sx <= x1; sx++) {
          const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const f = 1 - Math.sqrt(d);
          this.add(sx, sy, c, f * f * k);
        }
      }
    }
    /** Glow around a segment (a soft beam of light). */
    glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const X0 = Math.floor(Math.min(ax, bx) - r), X1 = Math.ceil(Math.max(ax, bx) + r);
      const Y02 = Math.floor(Math.min(ay, by) - r), Y1 = Math.ceil(Math.max(ay, by) + r);
      for (let sy = Y02; sy <= Y1; sy++)
        for (let sx = X0; sx <= X1; sx++) {
          const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L2);
          const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
    glowRing(x, y, R4, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y), E = R4 + r;
      for (let sy = Math.floor(cy - E); sy <= Math.ceil(cy + E); sy++)
        for (let sx = Math.floor(cx - E); sx <= Math.ceil(cx + E); sx++) {
          const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R4) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    // ---- sprites, text, masks
    /**
     * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
     * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
     * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
     */
    sprite(rows, pal, x, y, opts = {}) {
      let s = sprites.get(rows);
      if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
      const k = opts.scale ?? 1, a = opts.a ?? 1, W3 = s[0]?.length ?? 0, cache = {};
      for (let r = 0; r < s.length; r++)
        for (let q = 0; q < s[r].length; q++) {
          const ch = s[r][q];
          if (ch === "." || ch === " ") continue;
          let c = opts.tint;
          if (c === void 0) {
            c = cache[ch];
            if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
          }
          if (!c) continue;
          const col = opts.flip ? W3 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
          if (k === 1) this.dot(x + col, y + row, c, a);
          else this.rect(x + col * k, y + row * k, k, k, c, a);
        }
    }
    /**
     * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
     * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
     */
    text(str, x, y, c, opts = {}) {
      const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
      const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
      const ol = opts.outline, sh = opts.shadow;
      if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
      if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
      rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
    }
    /** Size of text in pixels: [w, h]. */
    measure(str, opts = {}) {
      const k = opts.scale ?? 1;
      return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
    }
    /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
    mask(m, x, y, c, a = 1) {
      for (let my = 0; my < m.h; my++)
        for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
    /** The 1 px outline just outside a mask. */
    outline(m, x, y, c, a = 1) {
      const at4 = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
      for (let my = -1; my <= m.h; my++)
        for (let mx = -1; mx <= m.w; mx++)
          if (!at4(mx, my) && (at4(mx - 1, my) || at4(mx + 1, my) || at4(mx, my - 1) || at4(mx, my + 1)))
            this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
  };

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/actor.js
  var HERO = [
    "....kkkkk...",
    "..kkhhhhhk..",
    ".khhhhhhhhk.",
    ".khhhhhhhhhk",
    ".khhssssshhk",
    ".khsessesshk",
    ".khsessesshk",
    "..ksssssssk.",
    "...kkSSSkk..",
    "..kttttttk..",
    ".kttTttTttk.",
    ".ksttTTttsk.",
    ".kstttttttk.",
    "..kbbbbbbk..",
    "..kppkkppk..",
    "..kppk.kppk.",
    "..kppk.kppk.",
    "..koook.kook",
    "..kkkkk.kkkk"
  ];
  var HERO_PAL = {
    k: "#17121f",
    h: "#7a4128",
    s: "#f3c49d",
    S: "#c98b6c",
    e: "#17121f",
    t: "#5f6f94",
    T: "#46536f",
    b: "#8a5a32",
    p: "#38334a",
    o: "#6a4030",
    // the 2x character's extra detail
    H: "#a35d34",
    w: "#ffffff",
    m: "#a3564a",
    g: "#e8c060",
    L: "#7f90b6",
    O: "#8f5a3f",
    P: "#4b4560",
    // the scarf
    c: "#f53cd1",
    C: "#ff8fe6",
    D: "#a31f8a"
  };
  var DUMMY_PAL = {
    k: "#0e0c14",
    A: "#e4e6ec",
    B: "#b6b9c3",
    C: "#868995",
    D: "#5c5e6a",
    E: "#6e707c",
    F: "#4b4d58",
    G: "#34353f",
    J: "#2a2b33",
    m: "#f53cd1"
  };
  var HERO2 = [
    "...........kkk..........",
    "..........kAABk.........",
    ".........kAAABJk........",
    ".........kABBJJk........",
    ".........kBBBJCDk.......",
    ".........kBCJDDDk.......",
    ".........kkJJJDk........",
    ".......kkkkABBJCkk......",
    "......kAABCJBCCCkDk.....",
    "......kABBCJCCCmDkDk....",
    "......kBBCDDJCDDDkDk....",
    "......kABCDJDDDDDkk.....",
    ".....kAABDkDDDDJkk......",
    ".....kABCDkDDJJGkk......",
    ".....kABCkJJJGGGkk......",
    "....kJJCDkFFFGGGk.......",
    "....kAJJDkJJJGGGk.......",
    "....kJCJJkABBJGGk.......",
    ".....kJCCkBBCDJJJk......",
    ".....kCCCJBBCDJJDk......",
    ".....kCCCDJCCDkJDDk.....",
    "......kCDDJBCDkDDDk.....",
    ".......kDJJJCDkDDDkk....",
    ".......kJBCJCDkDDDkk....",
    ".......kBDJBCDkCDDkk....",
    "........kJJBCDkCDDk.....",
    "........kBBBCDkCCDDk....",
    "........kBBBCDkCCDDk....",
    ".........kBBCDkJDDDk....",
    "........kBJJJJkCJJJk....",
    "........kBBCCDkCCDDk....",
    "........kBBCDDkCDDk.....",
    "........kBBCDkCCDDk.....",
    "........kBCCDkCCDDk.....",
    "........kBCDDkCDDDk.....",
    ".......kJBCJkkkDJkkkk...",
    ".......kAJJAAAAkCCCCCk..",
    "........kkkkkkkkkkkkk..."
  ];
  function maskOf(rows, k = 1) {
    const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
    }));
    return { w, h, data };
  }
  var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
  function pixelsOf(rows, pal) {
    const w = rows[0].length, data = new Uint32Array(w * rows.length);
    rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
    return data;
  }
  var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
  function stockActor(k = 1) {
    k = k === 2 ? 2 : 1;
    const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
    return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/fx.js
  function createFrame(w, h, ox = 0, oy = 0) {
    return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(f) {
    f.color.fill(0);
    f.light.fill(0);
    return f;
  }
  var painters = /* @__PURE__ */ new WeakMap();
  function painterFor(frame2) {
    let p = painters.get(frame2);
    if (!p) painters.set(frame2, p = new Painter(frame2));
    return p.reset();
  }
  var FADE = 0.3;
  var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
  function resolveOptions(meta43, o = {}) {
    const opts = { ...meta43.options ?? {}, ...o };
    for (const [k, def] of Object.entries(meta43.options ?? {}))
      if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
    if (meta43.actor && !opts.actor) opts.actor = stockActor(meta43.actor === 2 ? 2 : 1);
    return opts;
  }
  function createFx(mod, o = {}) {
    const meta43 = mod.meta ?? {};
    const opts = resolveOptions(meta43, o);
    const impl = mod.create ? mod.create(opts) : mod;
    const D10 = meta43.duration ?? 1;
    let t = 0, stopAt = Infinity;
    return {
      meta: meta43,
      options: opts,
      get t() {
        return t;
      },
      update(dt) {
        t += dt;
        if (!impl.update) return;
        const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
        for (let i = 0; i < n; i++) impl.update(dt / n, opts);
      },
      draw(frame2, layer) {
        const p = painterFor(frame2);
        p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
        p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
        p.lightK = opts.light ?? 1;
        const tt = meta43.loop ? t % D10 : Math.min(t, D10);
        if (layer !== "front" && impl.drawBack) {
          p.layer = "back";
          impl.drawBack(p, tt, opts);
        }
        if (layer !== "back") {
          p.layer = "front";
          impl.draw(p, tt, opts);
        }
      },
      /** Let it end: loops fade out, one-shots cut short. */
      stop() {
        if (stopAt === Infinity) stopAt = t;
      },
      done() {
        return t - stopAt >= FADE || !meta43.loop && t >= D10;
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/scene.js
  var SKY = hex("#15131d");
  var SKY_TOP = hex("#0d0b14");
  var SKY_LOW = hex("#221d33");
  var FLOOR_EDGE = hex("#4a4263");
  var FLOOR = hex("#2b2639");
  var FLOOR_DARK = hex("#211d2d");
  var MORTAR = hex("#1a1724");

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/rig.js
  var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
  var INK2 = PAL2.k;
  var SEAM = PAL2.J;
  var MARK = PAL2.m;
  var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
  var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
  var DEG = Math.PI / 180;
  var W0 = 24;
  var H0 = 38;
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
  var rotY = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  };
  var rotZ = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  };
  var mm = (A, B2) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B2[c] + A[r * 3 + 1] * B2[3 + c] + A[r * 3 + 2] * B2[6 + c];
    return o;
  };
  var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
  var tv = (M2, v) => [M2[0] * v[0] + M2[3] * v[1] + M2[6] * v[2], M2[1] * v[0] + M2[4] * v[1] + M2[7] * v[2], M2[2] * v[0] + M2[5] * v[1] + M2[8] * v[2]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var M = {
    pelvis: 19.7,
    spine1: 2.8,
    spine2: 4.6,
    shoulderUp: 2.5,
    shoulderOut: 5.9,
    neckUp: 4,
    headUp: 3.1,
    hipDown: 1.1,
    hipOut: 2.8,
    thigh: 8.6,
    shin: 8.3,
    upper: 7.6,
    fore: 7.4,
    turn: 36 * DEG
  };
  var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
  function ik(a, target, L1, L2, pole) {
    let to = sub(target, a), d = len(to);
    const reach = L1 + L2 - 0.02;
    if (d > reach) {
      to = mul(to, reach / d);
      d = reach;
    }
    const u = unit(to), along5 = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along5 * along5));
    let v = sub(pole, mul(u, dot(pole, u)));
    v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
    return { joint: add(a, add(mul(u, along5), mul(v, h))), end: add(a, to), u, v };
  }
  function frame(t, R4) {
    return { t, R: R4 };
  }
  function boneFrame(a, b, pole) {
    const x = unit(sub(b, a));
    let y = sub(pole, mul(x, dot(pole, x)));
    y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
    const z = cross(x, y);
    return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  var weaponOf = (name) => WEAPONS[name];
  function solve(pose2) {
    const q = { ...STAND, ...pose2 }, lean = q.lean, W3 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
    const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
    const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
    const two = !!(q.two && W3), nearZ = q.fz ?? (two ? 3 : 4.5);
    const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
    let turn2 = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
    turn2 += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
    if (q.turn !== void 0) turn2 = q.turn;
    const hipTurn = M.turn + (turn2 - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
    const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn2));
    const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
    let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
    const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
    const maxLeg = (M.thigh + M.shin) * 0.995;
    for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
      const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
      if (flat < maxLeg * maxLeg) {
        const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
        if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
      }
    }
    const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
    const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
    const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
    const headTurn = M.turn * 0.9 + (turn2 - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
    const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
    const head3 = add(neck, mv(Rh, [0.15, M.headUp, 0]));
    const pick = (s, target) => {
      const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
      return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
    };
    const nearT = [q.fx, -q.fy, nearZ];
    const farT = two ? [q.fx + axis[0] * W3.two, -q.fy + axis[1] * W3.two, nearZ + axis[2] * W3.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
    const sN = pick(1, nearT), sF = pick(-1, farT);
    const pole = (s, T, shoulder, hold) => {
      const up = clamp01((T[1] - shoulder[1] + 2) / 10);
      const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
      if (!hold) return base;
      const u = unit(sub(T, shoulder));
      let best = base, score = Infinity;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        const A = ik(shoulder, T, M.upper, M.fore, v), f = unit(sub(A.end, A.joint));
        const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
        if (cost < score) {
          score = cost;
          best = v;
        }
      }
      return best;
    };
    const holdN = W3 ? W3.across ? side : axis : null, holdF = two ? W3.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
    const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
    const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
    const hipN = hipAt(1), hipF = hipAt(-1);
    const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
    const footDir = (s) => {
      const t = hipTurn * 0.6 + s * 8 * DEG;
      return [Math.cos(t), 0, Math.sin(t)];
    };
    const B2 = {
      pelvis: frame(pelvis, Rp),
      waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn2 + hipTurn) / 2))),
      chest: frame(chest, Rc),
      head: frame(head3, Rh),
      neck: frame(neck, Rh),
      upperN: boneFrame(sN, armN.joint, armN.v),
      foreN: boneFrame(armN.joint, armN.end, armN.v),
      upperF: boneFrame(sF, armF.joint, armF.v),
      foreF: boneFrame(armF.joint, armF.end, armF.v),
      thighN: boneFrame(hipN, legN.joint, legN.v),
      shinN: boneFrame(legN.joint, legN.end, legN.v),
      thighF: boneFrame(hipF, legF.joint, legF.v),
      shinF: boneFrame(legF.joint, legF.end, legF.v)
    };
    B2.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
    B2.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
    return { B: B2, W: W3, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn: turn2 };
  }
  var BW = 300;
  var BH = 240;
  var OX = 150;
  var OY = 180;
  var Zb = new Float32Array(BW * BH);
  var Tone = new Float32Array(BW * BH);
  var Part = new Int8Array(BW * BH);
  var Mat = new Int8Array(BW * BH);
  var Fr = new Int8Array(BW * BH);
  var LX = new Float32Array(BW * BH);
  var LY = new Float32Array(BW * BH);
  var Col = new Uint32Array(BW * BH);
  var touched = [];
  var LIGHT = unit([-0.55, 0.72, 0.5]);
  var clipBody = false;
  var clipWeapon = false;
  var curFrameIndex = 0;
  var curDim = 0;
  var onlyPart = 0;
  var FRAME_IDS = ["pelvis", "waist", "chest", "head", "neck", "upperN", "foreN", "upperF", "foreF", "thighN", "shinN", "thighF", "shinF", "footN", "footF"];
  function plot(i, z, tone, part, mat, wx, wy, color) {
    if (onlyPart && part !== onlyPart) return;
    if (Part[i] === 0) touched.push(i);
    else if (z <= Zb[i]) return;
    Zb[i] = z;
    Tone[i] = tone;
    Part[i] = part;
    Mat[i] = mat;
    Fr[i] = curFrameIndex;
    LX[i] = wx;
    LY[i] = wy;
    Col[i] = color;
  }
  function sphere(c, r, part, mat) {
    const x0 = Math.floor(c[0] - r), x1 = Math.ceil(c[0] + r), y0 = Math.floor(c[1] - r), y1 = Math.ceil(c[1] + r);
    for (let wy = y0; wy <= y1; wy++)
      for (let wx = x0; wx <= x1; wx++) {
        const dx = wx - c[0], dy = wy - c[1], d2 = dx * dx + dy * dy;
        if (d2 > r * r || clipBody && wy < 1.5) continue;
        const dz = Math.sqrt(r * r - d2), n = [dx / r, dy / r, dz / r], i = (OY - wy) * BW + (OX + wx);
        plot(i, c[2] + dz, dot(n, LIGHT), part, mat, wx, wy, 0);
      }
  }
  function sweep(a, b, ra, rb, part, mat, bulge = 0) {
    const n = Math.max(2, Math.ceil(len(sub(b, a)) / 0.4));
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      sphere(add(a, mul(sub(b, a), u)), ra + (rb - ra) * u + bulge * Math.sin(u * Math.PI), part, mat);
    }
  }
  function ellipsoid(c, R4, r, part, mat) {
    const big = Math.max(r[0], r[1], r[2]), x0 = Math.floor(c[0] - big), x1 = Math.ceil(c[0] + big), y0 = Math.floor(c[1] - big), y1 = Math.ceil(c[1] + big);
    const Rt = [R4[0], R4[3], R4[6], R4[1], R4[4], R4[7], R4[2], R4[5], R4[8]], D10 = [1 / (r[0] * r[0]), 1 / (r[1] * r[1]), 1 / (r[2] * r[2])];
    const A = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A[i * 3 + j] = R4[i * 3] * D10[0] * R4[j * 3] + R4[i * 3 + 1] * D10[1] * R4[j * 3 + 1] + R4[i * 3 + 2] * D10[2] * R4[j * 3 + 2];
    void Rt;
    for (let wy = y0; wy <= y1; wy++)
      for (let wx = x0; wx <= x1; wx++) {
        if (clipBody && wy < 1.5) continue;
        const dx = wx - c[0], dy = wy - c[1];
        const qa = A[8], qb = 2 * (A[2] * dx + A[5] * dy), qc = A[0] * dx * dx + 2 * A[1] * dx * dy + A[4] * dy * dy - 1, disc = qb * qb - 4 * qa * qc;
        if (disc < 0) continue;
        const dz = (-qb + Math.sqrt(disc)) / (2 * qa);
        const n = unit([A[0] * dx + A[1] * dy + A[2] * dz, A[3] * dx + A[4] * dy + A[5] * dz, A[6] * dx + A[7] * dy + A[8] * dz]);
        plot((OY - wy) * BW + (OX + wx), c[2] + dz, dot(n, LIGHT), part, mat, wx, wy, 0);
      }
  }
  var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
  var useFrame = (name) => {
    curFrameIndex = FRAME_IDS.indexOf(name);
  };
  function drawBody(S) {
    const { B: B2, armN, armF, legN, legF, sN, sF, hipN, hipF, turn: turn2 } = S, F_ = (name) => B2[name];
    useFrame("pelvis");
    ellipsoid(add(F_("pelvis").t, mv(F_("pelvis").R, [0, -0.2, 0])), F_("pelvis").R, [2.9, 2.6, 4.2], PART.pelvis, 0);
    useFrame("waist");
    sweep(F_("pelvis").t, F_("chest").t, 3, 3.3, PART.waist, 1);
    useFrame("chest");
    ellipsoid(add(F_("chest").t, mv(F_("chest").R, [0.2, 0.9, 0])), F_("chest").R, [3.4, 4.2, 5.5], PART.chest, 0);
    useFrame("neck");
    sweep(F_("neck").t, add(F_("neck").t, mv(F_("head").R, [0, 1.6, 0])), 1.25, 1.15, PART.neck, 1);
    useFrame("head");
    ellipsoid(F_("head").t, F_("head").R, [3, 3.3, 2.8], PART.head, 0);
    ellipsoid(add(F_("head").t, mv(F_("head").R, [0.85, -0.45, 0])), F_("head").R, [2.4, 2.7, 2.35], PART.face, 0);
    const arm = (far, A, sh, up, el, fo, ha, nameU, nameF) => {
      curDim = far ? 1 : 0;
      useFrame(nameU);
      sphere(sh, 2.5, up, 0);
      sweep(sh, A.joint, 2.1, 1.6, up, 0);
      sphere(A.joint, 1.45, el, 1);
      useFrame(nameF);
      sweep(A.joint, A.end, 1.6, 1.2, fo, 0, 0.15);
      sphere(A.end, 1.9, ha, 0);
      curDim = 0;
    };
    arm(false, armN, sN, PART.upperN, PART.elbowN, PART.foreN, PART.handN, "upperN", "foreN");
    arm(true, armF, sF, PART.upperF, PART.elbowF, PART.foreF, PART.handF, "upperF", "foreF");
    const leg = (far, L, hip, th, kn, sh, fo, nameT, nameS, nameFt) => {
      useFrame(nameT);
      sweep(hip, L.joint, 3.2, 2.2, th, 0);
      sphere(L.joint, 1.9, kn, 1);
      useFrame(nameS);
      sweep(L.joint, L.end, 2.15, 1.4, sh, 0, 0.4);
      useFrame(nameFt);
      const R4 = F_(nameFt).R, a = F_(nameFt).t;
      sweep(add(a, mv(R4, [-1.5, -0.6, 0])), add(a, mv(R4, [4.6, -1.1, 0])), 1.7, 1.25, fo, 0);
    };
    leg(false, legN, hipN, PART.thighN, PART.kneeN, PART.shinN, PART.footN, "thighN", "shinN", "footN");
    leg(true, legF, hipF, PART.thighF, PART.kneeF, PART.shinF, PART.footF, "thighF", "shinF", "footF");
    void turn2;
  }
  function along(H, axis, side, part) {
    const n = cross(axis, side);
    const T = (i, k, c, lift2 = 0) => {
      const x = H[0] + axis[0] * i + side[0] * k + n[0] * lift2, y = H[1] + axis[1] * i + side[1] * k + n[1] * lift2, z = H[2] + axis[2] * i + side[2] * k + n[2] * lift2;
      const wx = Math.round(x), wy = Math.round(y);
      if (clipWeapon && wy < 0) return;
      const idx = (OY - wy) * BW + (OX + wx);
      if (idx < 0 || idx >= BW * BH) return;
      curFrameIndex = -1;
      plot(idx, z + 0.05, 2, part, 2, wx, wy, c);
    };
    T.at = (i, k) => [H[0] + axis[0] * i + side[0] * k, H[1] + axis[1] * i + side[1] * k, H[2] + axis[2] * i + side[2] * k];
    return T;
  }
  var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
  function blade(T, from, length, w) {
    for (let i = from; i <= from + length + 0.01; i += 0.4) {
      const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
      for (let k = -wd; k <= wd + 0.01; k += 0.4) T(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
    }
  }
  var haft = (T, from, to, a, d, r = 0.8) => {
    for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T(i, k, k > 0.1 ? d : a);
  };
  var WEAPONS = {
    // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
    sword: { two: -4.4, draw(T, q) {
      const end = q.two ? -6.5 : -2.6;
      haft(T, end, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.4; k <= 1.4; k += 0.4) T(end - 0.4, k, STEEL.gold);
      for (let k = -4.6; k <= 4.6; k += 0.4) T(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 25, 2.2);
    } },
    greatsword: { two: -4.8, draw(T) {
      haft(T, -7.2, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.8; k <= 1.8; k += 0.4) T(-7.6, k, STEEL.gold);
      for (let k = -6.6; k <= 6.6; k += 0.4) T(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 31, 3);
      for (let i = 4; i <= 28; i += 0.4) T(i, 0, STEEL.b);
    } },
    dagger: { draw(T) {
      haft(T, -2.4, 1.8, STEEL.grip, STEEL.gripD);
      for (let k = -2.6; k <= 2.6; k += 0.4) T(2.2, k, STEEL.goldD);
      blade(T, 2.6, 10, 1.3);
    } },
    spear: { two: -12, draw(T) {
      haft(T, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
      blade(T, 36, 11, 2);
      for (let k = -2.4; k <= 2.4; k += 0.4) T(36, k, STEEL.goldD);
    } },
    hammer: { two: -7, draw(T) {
      for (const lift2 of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift2);
      for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
        const face = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
        T(i, k, face, 4.5);
        T(i, k, face, -4.5);
        if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
      }
    } },
    scythe: { two: -11, draw(T) {
      haft(T, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
      for (let j = 0; j <= 28; j += 0.4) {
        const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
        for (let k = -w; k <= w; k += 0.4) T(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
      }
    } },
    claw: { draw(T) {
      for (const q0 of [-2.4, 0, 2.4])
        for (let i = 2; i <= 9.5; i += 0.4) {
          const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
          T(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
          if (u < 0.6) T(i, k + 0.8, STEEL.d);
        }
    } },
    bow: { across: true, draw(T, q, off) {
      for (let u = -1; u <= 1.001; u += 0.025) {
        const k = u * 17, i = 6 * (1 - u * u) - 1;
        T(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
        T(i + 0.8, k, STEEL.woodD);
      }
      const tipA = T.at(-1, -17), tipB = T.at(-1, 17), mid = q.pull ? off : T.at(-1, 0);
      const line = (A, B2, c) => {
        const n = Math.max(2, Math.ceil(len(sub(B2, A)) / 0.4)), Z = STEEL.a;
        for (let k = 0; k <= n; k++) {
          const P3 = add(A, mul(sub(B2, A), k / n)), wx = Math.round(P3[0]), wy = Math.round(P3[1]), idx = (OY - wy) * BW + (OX + wx);
          curFrameIndex = -1;
          plot(idx, P3[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
        }
      };
      line(tipA, mid);
      line(tipB, mid);
      if (q.nocked) {
        const nock = mid, tip = T.at(13, 0);
        line(nock, tip, STEEL.wood);
        for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T(i, k, STEEL.hi);
      }
    } },
    pistol: { across: true, draw(T) {
      for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
      for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T(i, k, STEEL.gripD);
      T(9, -4.6, STEEL.hi);
    } },
    launcher: { two: -9, draw(T) {
      for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
      for (let k = -6.8; k <= -0.2; k += 0.4) T(22.4, k, STEEL.b), T(-14.4, k, STEEL.d);
    } },
    handle: { draw(T) {
      haft(T, -2.6, 6, STEEL.grip, STEEL.gripD);
      for (let k = -1.6; k <= 1.6; k += 0.4) T(-3, k, STEEL.gold), T(6.4, k, STEEL.gold);
    } }
  };
  function finish(S, restFrames) {
    const dim = (part) => part >= PART.upperF && part <= PART.handF ? 1 : part >= PART.thighF && part <= PART.footF ? 1 : 0;
    const toneOf = (v, part) => {
      let t = v > 0.8 ? 0 : v > 0.42 ? 1 : v > 0.08 ? 2 : 3;
      t = Math.min(3, t + dim(part));
      return t;
    };
    const tones = /* @__PURE__ */ new Map();
    for (const i of touched) tones.set(i, toneOf(Tone[i], Part[i]));
    for (const i of touched) {
      if (Mat[i] === 2) continue;
      const t = tones.get(i), votes = [0, 0, 0, 0];
      let same = false;
      for (const d of [-1, 1, -BW, BW]) {
        const j = i + d;
        if (Part[j] !== Part[i] || !tones.has(j)) continue;
        const u = tones.get(j);
        votes[u]++;
        if (u === t) same = true;
      }
      if (!same && votes.some((v) => v > 0)) tones.set(i, votes.indexOf(Math.max(...votes)));
    }
    for (const i of touched) {
      if (Mat[i] === 2) continue;
      Col[i] = (Mat[i] === 1 ? CORE : SHELL)[tones.get(i)];
    }
    const marks = /* @__PURE__ */ new Map();
    for (const i of touched) {
      for (const d of [1, BW]) {
        const j = i + d;
        if (Part[j] === 0 || Part[j] === Part[i]) continue;
        const far = Zb[i] < Zb[j] ? i : j, dz = Math.abs(Zb[i] - Zb[j]), steel = Mat[i] === 2 || Mat[j] === 2;
        if (Mat[far] === 2 && dz < 1) continue;
        const ink = steel || dz > 2.2;
        if (ink) marks.set(far, INK2);
        else if (!marks.has(far)) marks.set(far, SEAM);
      }
    }
    for (const [i, c] of marks) Col[i] = c;
    const { B: B2 } = S, chestAt = add(B2.chest.t, mv(B2.chest.R, [3, 1.6, -1.8]));
    if (mv(B2.chest.R, [1, 0, 0])[2] > 0.15) {
      const i = (OY - Math.round(chestAt[1])) * BW + (OX + Math.round(chestAt[0]));
      if (Part[i] === PART.chest) Col[i] = MARK;
    }
    const list = touched.slice(), ring3 = /* @__PURE__ */ new Map();
    for (const i of list) for (const d of [-1, 1, -BW, BW]) {
      const j = i + d;
      if (Part[j] === 0 && !ring3.has(j)) ring3.set(j, i);
    }
    const n = list.length + ring3.size, out = { n, xs: new Int16Array(n), ys: new Int16Array(n), color: new Uint32Array(n), src: new Int16Array(n), ink: new Uint8Array(n), x0: 0, y0: 0, x1: 0, y1: 0 };
    const srcFor = (i) => {
      const f = Fr[i];
      if (f < 0 || !restFrames) return -1;
      const name = FRAME_IDS[f], A = B2[name], R02 = restFrames[name], wx = i % BW - OX, wy = OY - (i / BW | 0), P3 = [wx, wy, Zb[i]];
      const lp = tv(A.R, sub(P3, A.t)), rp = add(R02.t, mv(R02.R, lp)), c = Math.round(rp[0]) + 12, r = 38 - Math.round(rp[1]);
      return c < 0 || r < 0 || c >= W0 || r >= H0 ? -1 : r * W0 + c;
    };
    let k = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const push = (i, c, s, isInk) => {
      const x = i % BW - OX, y = (i / BW | 0) - OY;
      out.xs[k] = x;
      out.ys[k] = y;
      out.color[k] = c;
      out.src[k] = s;
      out.ink[k] = isInk ? 1 : 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      k++;
    };
    for (const i of list) push(i, Col[i], srcFor(i), Col[i] === INK2);
    for (const [j, i] of ring3) push(j, INK2, srcFor(i), true);
    let zs = 0;
    for (const i of list) zs += Zb[i];
    Object.assign(out, { x0, y0, x1, y1, z: list.length ? zs / list.length : 0 });
    for (const i of list) Part[i] = 0;
    touched.length = 0;
    return out;
  }
  var turnAll = (S, a) => {
    const R4 = rotY(-a), P3 = (v) => mv(R4, v);
    for (const f of Object.values(S.B)) {
      f.t = P3(f.t);
      f.R = mm(R4, f.R);
    }
    for (const A of [S.armN, S.armF, S.legN, S.legF]) {
      A.joint = P3(A.joint);
      A.end = P3(A.end);
    }
    S.sN = P3(S.sN);
    S.sF = P3(S.sF);
    S.hipN = P3(S.hipN);
    S.hipF = P3(S.hipF);
    S.axis = P3(S.axis);
    S.side = P3(S.side);
  };
  var REST_FRAMES = null;
  function render(pose2) {
    const S = solve(pose2), q = S.q, whole = (q.yaw ?? 0) + (q.face === -1 ? Math.PI : 0);
    if (whole) turnAll(S, whole);
    const air = (q.y ?? 0) < -0.5;
    clipBody = !air;
    clipWeapon = !air;
    drawBody(S);
    clipBody = false;
    if (S.W) S.W.draw(along(S.armN.end, S.axis, S.side, PART.weapon), q, S.armF.end);
    if (S.OW) {
      const sb = q.sb ?? Math.PI;
      let ax = [Math.cos(sb), -Math.sin(sb), 0], sd = [-Math.sin(sb), -Math.cos(sb), 0];
      if (whole) {
        const R4 = rotY(-whole);
        ax = mv(R4, ax);
        sd = mv(R4, sd);
      }
      S.OW.draw(along(S.armF.end, ax, sd, PART.offWeapon), q, S.armF.end);
    }
    clipWeapon = false;
    return finish(S, REST_FRAMES);
  }
  REST_FRAMES = solve({}).B;
  var CACHE = /* @__PURE__ */ new Map();
  var keyOf = (p) => {
    let s = (p.y ?? 0) < -0.5 ? "air," : "";
    for (const k of Object.keys(p).sort()) {
      const v = p[k];
      if (v === void 0 || k === "x" || k === "y" || k === "ghost") continue;
      s += k + (typeof v === "number" ? k === "sa" || k === "sb" || k === "wl" || k === "yaw" || k === "turn" ? Math.round(v * 20) : Math.round(v) : v) + ",";
    }
    return s;
  };
  function posed(pose2) {
    const key = keyOf(pose2);
    let r = CACHE.get(key);
    if (!r) {
      if (CACHE.size > 6e3) CACHE.clear();
      CACHE.set(key, r = render(pose2));
    }
    return r;
  }
  function skeleton(pose2) {
    const S = solve(pose2), q = S.q, whole = (q.yaw ?? 0) + (q.face === -1 ? Math.PI : 0);
    if (whole) turnAll(S, whole);
    const { B: B2, armN, armF, legN, legF, sN, sF, hipN, hipF } = S, at4 = (f, v) => add(f.t, mv(f.R, v));
    const J = {
      pelvis: B2.pelvis.t,
      waist: B2.waist.t,
      chest: B2.chest.t,
      neck: B2.neck.t,
      head: B2.head.t,
      crown: at4(B2.head, [0, 3.3, 0]),
      shoulderN: sN,
      elbowN: armN.joint,
      handN: armN.end,
      shoulderF: sF,
      elbowF: armF.joint,
      handF: armF.end,
      hipN,
      kneeN: legN.joint,
      ankleN: legN.end,
      toeN: at4(B2.footN, [4.6, -1.1, 0]),
      hipF,
      kneeF: legF.joint,
      ankleF: legF.end,
      toeF: at4(B2.footF, [4.6, -1.1, 0])
    };
    const joints = Object.fromEntries(Object.entries(J).map(([k, v]) => [k, [v[0], -v[1], v[2]]]));
    const bones = [["pelvis", "waist"], ["waist", "chest"], ["chest", "neck"], ["neck", "head"], ["head", "crown"], ["chest", "shoulderN"], ["shoulderN", "elbowN"], ["elbowN", "handN"], ["chest", "shoulderF"], ["shoulderF", "elbowF"], ["elbowF", "handF"], ["pelvis", "hipN"], ["hipN", "kneeN"], ["kneeN", "ankleN"], ["ankleN", "toeN"], ["pelvis", "hipF"], ["hipF", "kneeF"], ["kneeF", "ankleF"], ["ankleF", "toeF"]];
    return { joints, bones, handles: ["handN", "handF", "ankleN", "ankleF"] };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/act.js
  var lerp2 = (a, b, u) => a + (b - a) * u;
  function lerpPose(a, b, u) {
    const out = { ...STAND, ...a };
    const B2 = { ...STAND, ...b };
    for (const k of Object.keys(B2)) {
      const v = B2[k];
      if (typeof v === "number" && typeof out[k] === "number") out[k] = lerp2(out[k], v, u);
      else if (out[k] === void 0 && typeof v === "number") out[k] = v;
    }
    for (const k of ["hx", "hy", "lean", "crouch"]) if (B2[k] === void 0 && typeof out[k] === "number") out[k] = lerp2(out[k], 0, u);
    if (B2.wl === void 0 && typeof out.wl === "number") out.wl = lerp2(out.wl, 1, u);
    return out;
  }
  var eases = { out: (u) => 1 - (1 - u) * (1 - u), in: (u) => u * u, line: (u) => u };
  function poseAt(track, t) {
    if (t <= track[0][0]) return track[0][1];
    for (let i = 0; i < track.length - 1; i++) {
      const [t0, a] = track[i], [t1, b, how] = track[i + 1];
      if (t >= t1) continue;
      if (how === "snap") return a;
      const e = eases[how] ?? ((u2) => u2 * u2 * (3 - 2 * u2));
      const stepped = t0 + Math.floor((t - t0) * 12 + 1e-6) / 12;
      const out = lerpPose(a, b, e((stepped - t0) / (t1 - t0)));
      const u = e((t - t0) / (t1 - t0));
      out.x = lerp2(a.x ?? 0, b.x ?? 0, u);
      out.y = lerp2(a.y ?? 0, b.y ?? 0, u);
      return out;
    }
    return track[track.length - 1][1];
  }
  var TW = 38;
  var TH = 52;
  var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
  var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
  var DUMMY = new Uint32Array(TW * TH);
  (function buildDummy() {
    const px = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
    };
    const R4 = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    };
    R4(15, 38, 8, 14, TP.ink);
    R4(16, 34, 6, 18, TP.wood);
    R4(16, 34, 2, 18, TP.woodL);
    R4(20, 34, 2, 18, TP.woodD);
    R4(1, 18, 36, 1, TP.ink);
    R4(1, 23, 36, 1, TP.ink);
    R4(1, 19, 36, 4, TP.wood);
    R4(1, 19, 36, 1, TP.woodL);
    R4(1, 22, 36, 1, TP.woodD);
    for (const [bx, s] of [[0, -1], [33, 1]]) {
      R4(bx, 17, 5, 8, TP.straw);
      for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
      px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
      px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
    }
    const sack = (x, y, w, h) => {
      R4(x + 1, y, w - 2, 1, TP.ink);
      R4(x + 1, y + h - 1, w - 2, 1, TP.ink);
      R4(x, y + 1, 1, h - 2, TP.ink);
      R4(x + w - 1, y + 1, 1, h - 2, TP.ink);
      R4(x + 1, y + 1, w - 2, h - 2, TP.burlap);
      R4(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
      R4(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
      R4(x + 1, y + 1, 1, h - 4, TP.burlapL);
      R4(x + 1, y + 1, w - 6, 1, TP.burlapL);
      for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
    };
    sack(9, 17, 20, 24);
    for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
      const d = Math.hypot(x - 18.5, y - 27);
      if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
    }
    for (let x = 10; x < 28; x++) {
      px(x, 36, x & 1 ? TP.woodL : TP.straw);
      px(x, 37, x & 1 ? TP.woodD : TP.wood);
    }
    for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
    sack(10, 1, 18, 16);
    for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
      px(ex + d, 7 + d, TP.ink);
      px(ex - d, 7 + d, TP.ink);
    }
    for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
    for (const x of [15, 18, 21]) {
      px(x, 11, TP.ink);
      px(x, 13, TP.ink);
    }
    for (let x = 12; x < 26; x++) {
      px(x, 16, x & 1 ? TP.woodL : TP.straw);
      px(x, 17, x & 1 ? TP.wood : TP.woodD);
    }
    for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
  })();
  var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
  var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
  var REST_MASK = new Uint8Array(24 * 38);
  var REST_PX = new Uint32Array(24 * 38);
  HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== ".") {
      REST_MASK[r * 24 + c] = 1;
      REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
    }
  }));
  var NEAREST = new Int16Array(24 * 38).fill(-1);
  for (let r = 0; r < 38; r++)
    for (let c = 0; c < 24; c++) {
      let best = -1, bd = 1e9;
      for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
        for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
          const d = (x - c) * (x - c) + (y - r) * (y - r);
          if (REST_MASK[y * 24 + x] && d < bd) {
            bd = d;
            best = y * 24 + x;
          }
        }
      NEAREST[r * 24 + c] = best;
    }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/poses.js
  var READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/core/chain.js
  function chain(cues) {
    return (o) => {
      const list = cues.map(({ fx, t: t2, until, x, y, flip, ...opts }, i) => ({ fx, t: t2 ?? 0, until: until ?? Infinity, x: x ?? 0, y: y ?? 0, flip: !!flip, opts: { ...opts, seed: (o.seed ?? 1) + i }, inst: null, over: false }));
      let t = 0;
      const at4 = (v) => typeof v === "function" ? v(t) : v;
      const each = (p, layer) => {
        const { frame: frame2, tx, ty, fx: sign, cs, sn, fade, lightK } = p;
        for (const c of list) {
          if (!c.inst || c.over) continue;
          c.inst.options.x = tx + sign * at4(c.x);
          c.inst.options.y = ty + at4(c.y);
          c.inst.options.flip = sign < 0 !== c.flip;
          c.inst.draw(frame2, layer);
        }
        Object.assign(p, { tx, ty, fx: sign, cs, sn, fade, lightK });
      };
      return {
        update(dt) {
          t += dt;
          for (const c of list) {
            if (c.over || t < c.t) continue;
            if (!c.inst) c.inst = createFx(c.fx, c.opts);
            else c.inst.update(dt);
            if (t >= c.until || c.inst.done() && !c.fx.meta?.loop) c.over = true;
          }
        },
        drawBack: (p) => each(p, "back"),
        draw: (p) => each(p, "front")
      };
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/arcane/magic-circle-cast.js
  var magic_circle_cast_exports = {};
  __export(magic_circle_cast_exports, {
    create: () => create,
    meta: () => meta
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/arcane/_lib.js
  var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var bayer = (x, y) => BAYER2[(Math.floor(y) & 3) << 2 | Math.floor(x) & 3];
  function floorRing(p, cx, cy, r, sy, c, a = 1, keep2 = null) {
    if (r < 0.5) return;
    const fc = typeof c === "function", fa = typeof a === "function", ry = r * sy;
    p.shade(cx - r - 1, cy - ry - 1, cx + r + 1, cy + ry + 1, (x, y, o) => {
      const nx = (x - cx) / r, ny = (y - cy) / Math.max(0.3, ry), d = Math.hypot(nx, ny);
      if (d < 1e-6) return;
      const g = Math.hypot(nx / r, ny / Math.max(0.3, ry)) / d;
      if (Math.abs(d - 1) / g > 0.5) return;
      const ang = Math.atan2(ny, nx);
      if (keep2 && !keep2(ang)) return;
      o.c = fc ? c(ang) : c;
      o.a = fa ? a(ang) : a;
    });
  }
  var GLYPHS = [
    [".#.", "#.#", ".#.", ".#.", "#.#"],
    ["#.#", "#.#", ".#.", "#.#", "#.#"],
    ["##.", "#.#", "##.", "#..", "#.."],
    ["#..", "#.#", "###", "#.#", "..#"],
    [".##", "#..", ".#.", "..#", "##."],
    ["###", ".#.", "###", ".#.", ".#."],
    ["#.#", "###", "#.#", "..#", "..#"],
    [".#.", ".##", ".#.", "##.", ".#."]
  ];
  function glyph(p, i, x, y, c, a = 1, under = 0) {
    const g = GLYPHS[(i % GLYPHS.length + GLYPHS.length) % GLYPHS.length], X = Math.round(x) - 1, Y = Math.round(y) - g.length + 1;
    if (under) p.sprite(g, {}, X, Y + 1, { tint: under, a });
    p.sprite(g, {}, X, Y, { tint: c, a });
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/arcane/magic-circle-cast.js
  var R = 40;
  var R2 = 35;
  var RI = 24;
  var RR = 30;
  var SY = 0.3;
  var TOP = 192;
  var W = 11;
  var NRUNE = 8;
  var PEN = [0.04, 0.42];
  var PEN2 = [0.1, 0.48];
  var INNER = [0.3, 0.6];
  var STAR = [0.52, 0.88];
  var RUNES = [0.9, 1.3];
  var FLASH = 1.52;
  var BREAK = 2.42;
  var GONE = 3.45;
  var END = 3.9;
  var meta = {
    name: "Magic circle cast",
    desc: "A circle draws itself on the floor, runes ignite one by one, it flashes, and a column of light fires up and breaks apart into glints.",
    tags: ["arcane", "magic", "circle", "rune", "cast", "column", "summon", "ground", "one-shot"],
    size: [200, 220],
    origin: [100, 192],
    duration: END,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, seed: 6 }
  };
  var wrap2 = (a) => (a % TAU + TAU) % TAU;
  var fromFront = (g) => Math.abs(Math.atan2(Math.sin(g - Math.PI / 2), Math.cos(g - Math.PI / 2)));
  var outerAt = (g, w) => w[0] + fromFront(g) / Math.PI * (w[1] - w[0]);
  var innerAt = (g) => INNER[0] + wrap2(g + Math.PI / 2) / TAU * (INNER[1] - INNER[0]);
  var runeAngle = (k) => -Math.PI / 2 + (k + 0.5) * TAU / NRUNE;
  var runeLit = (k) => RUNES[0] + k * (RUNES[1] - RUNES[0]) / (NRUNE - 1);
  var runeOut = (k) => BREAK + 0.2 + k * 0.08;
  function level(t) {
    if (t < RUNES[0]) return 0.55;
    if (t < FLASH) return 0.55 + 0.4 * smooth(RUNES[0], FLASH, t);
    if (t < FLASH + 0.07) return 1.2;
    if (t < BREAK) return 0.92;
    return 0.92 * (1 - smooth(BREAK, GONE, t));
  }
  function create(o) {
    const C = fit(o.palette, 8), S = o.seed, Rg = new Rng(S);
    const ps = new Particles({ rng: Rg, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const COL = [WHITE, C[6], C[5], C[4], C[3]];
    const strands = Array.from({ length: 9 }, () => ({ o: Rg.range(-0.85, 0.85), w: Rg.range(0.04, 0.1), f: Rg.range(1, 3) }));
    const tri = (a0) => [0, 1, 2].map((k) => a0 + k * TAU / 3).map((a) => [Math.cos(a) * RI, Math.sin(a) * RI]);
    const A = tri(-Math.PI / 2), Bt = tri(Math.PI / 2), edges2 = [];
    for (let k = 0; k < 3; k++)
      for (const T of [A, Bt]) edges2.push({ p0: T[k], p1: T[(k + 1) % 3], t0: STAR[0] + k * (STAR[1] - STAR[0]) / 3, dur: (STAR[1] - STAR[0]) / 3 });
    let t = 0, flashed = false, broke = false;
    const out = new Array(NRUNE).fill(false);
    const lineCol = (lvl, age) => age < 0.05 ? WHITE : age < 0.16 ? C[6] : lvl > 1 ? WHITE : lvl > 0.8 ? C[6] : lvl > 0.45 ? C[5] : lvl > 0.28 ? C[4] : C[3];
    const lineA = (lvl) => clamp(lvl / 0.3);
    function planeLine(p, p0, p1, t0, dur, lvl, far) {
      const s = clamp((t - t0) / dur);
      if (s <= 0) return;
      let u0 = 0, u1 = s;
      const v0 = p0[1], v1 = p1[1];
      if (v0 < 0 !== v1 < 0) {
        const uc = v0 / (v0 - v1);
        if (v0 < 0 === far) u1 = Math.min(u1, uc);
        else u0 = uc;
      } else if (v0 < 0 !== far) return;
      if (u1 <= u0) return;
      const P3 = (u) => [p0[0] + (p1[0] - p0[0]) * u, (v0 + (v1 - v0) * u) * SY];
      const [xa, ya] = P3(u0), [xb, yb] = P3(u1);
      p.line(xa, ya, xb, yb, (q) => lineCol(lvl, t - (t0 + (u0 + (u1 - u0) * q) * dur)), lineA(lvl));
    }
    function circle(p, far) {
      if (t >= GONE) return;
      const lvl = level(t), keep2 = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0, a = lineA(lvl);
      const ring3 = (r, when, chase2) => floorRing(p, 0, 0, r, SY, (g) => chase2 && chase2(g) ? WHITE : lineCol(lvl, t - when(g)), (g) => t < when(g) ? 0 : a, keep2);
      const run = t > RUNES[0] && t < BREAK ? (t - RUNES[0]) * 5 + (t - RUNES[0]) ** 2 * 4 : null;
      const chase = run === null ? null : (g) => [0, Math.PI].some((o2) => Math.abs(Math.atan2(Math.sin(g - run - o2), Math.cos(g - run - o2))) < 0.22);
      ring3(R, (g) => outerAt(g, PEN), chase);
      ring3(R2, (g) => outerAt(g, PEN2));
      ring3(RI, innerAt);
      for (let j = 0; j < 32; j++) {
        const g = (j + 0.5) * TAU / 32;
        if (Math.sin(g) < 0 !== far) continue;
        const when = outerAt(g, PEN2) + 0.03;
        if (t < when) continue;
        p.line(Math.cos(g) * R2, Math.sin(g) * R2 * SY, Math.cos(g) * R, Math.sin(g) * R * SY, lineCol(lvl, t - when), a * (j % 2 ? 0.6 : 1));
      }
      for (const e of edges2) planeLine(p, e.p0, e.p1, e.t0, e.dur, lvl, far);
    }
    function runes(p, far) {
      for (let k = 0; k < NRUNE; k++) {
        const g = runeAngle(k);
        if (Math.sin(g) < 0 !== far) continue;
        const x = Math.cos(g) * RR, y0 = Math.sin(g) * RR * SY, lit = t - runeLit(k), gone = clamp((t - runeOut(k)) / 0.25);
        if (t < innerAt(g) || gone >= 1) continue;
        if (lit < 0) {
          glyph(p, k, x, y0 - 1, C[3]);
          continue;
        }
        const rise = 3 * ease.outBack(clamp(lit / 0.2), 2.4), bob = lit > 0.2 ? Math.sin(t * 5 + k) * 0.5 : 0, y = y0 - 1 - rise + bob;
        const hot = lit < 0.07 || t > FLASH && t < FLASH + 0.07, lvl = level(t);
        glyph(p, k, x, y, hot ? WHITE : lvl > 0.8 ? WHITE : C[6], 1 - gone, hot ? C[6] : C[4]);
        if (lit < 0.1) sparkle(p, x, y - 2, 4 * (1 - lit / 0.1) + 1, C[6], C[5], 0.5);
        p.glow(x, y - 2, 8, C[5], (0.3 + 0.3 * lvl) * (1 - gone));
        p.glow(x, y0, 6, C[4], 0.2 * (1 - gone));
      }
    }
    function column(p) {
      if (t < FLASH - 0.22 || t > BREAK + 0.6) return;
      if (t < FLASH) {
        const a = smooth(FLASH - 0.22, FLASH - 0.04, t), top2 = -(TOP - 10) * ease.outCubic(a);
        for (let y = -1; y >= top2; y--) p.dot(0, y, y > top2 + 6 ? C[6] : WHITE, a * (0.35 + 0.65 * (1 + y / TOP)));
        p.glow(0, top2, 9, C[6], 0.5 * a);
        p.glow(0, -6, 24, C[5], 0.4 * a);
        return;
      }
      const u = t - FLASH, brk = clamp((t - BREAK) / 0.45), top = -TOP * ease.outExpo(clamp(u / 0.09));
      const w = t < BREAK ? W * (1 + 0.38 * Math.exp(-u * 9)) : W * (1 - ease.outCubic(brk) * 0.85);
      const fade = 1 - smooth(BREAK + 0.25, BREAK + 0.55, t), white = u < 0.067;
      if (fade <= 0) return;
      for (let y = 3; y >= Math.ceil(top); y--) {
        const h = -y, ww = w * (1 + 0.5 * Math.exp(-Math.max(0, h) / 6)), pulse = fract(h * 0.022 - u * 2.6) < 0.07 ? 1 : 0;
        for (let x = Math.floor(-ww * 1.3); x <= Math.ceil(ww * 1.3); x++) {
          const q = Math.abs(x + 0.5) / ww;
          if (brk > 0 && noise2(x * 0.32, h * 0.11 - (t - BREAK) * 6, S) * 0.5 + 0.5 < brk * 1.25 - 0.1) continue;
          let lv = q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.66 ? 2 : q < 0.88 ? 3 : 4;
          for (const s of strands) if (Math.abs((x + 0.5) / ww - s.o - 0.05 * Math.sin(t * s.f + s.o * 9)) < s.w) lv = Math.max(0, lv - 1);
          lv = white ? 0 : Math.max(0, lv - pulse);
          const a = (q < 0.88 ? 1 : (1.3 - q) / 0.42) * fade;
          if (a <= bayer(x, y) * (q < 0.66 ? 0.2 : 1)) continue;
          p.px(x, y, COL[lv]);
        }
        if ((h & 7) === 0 && h < TOP - ww * 2.4 - 8) p.glow(0, y, ww * 2.4 + 6, C[5], 0.3 * fade);
      }
      for (let i = 0; i < 6; i++) {
        const k = (t - (FLASH + 0.08 + i * 0.16)) / 0.8;
        if (k < 0 || k > 1) continue;
        const rx = w * 1.4 * (1 + k * 0.35), ry = rx * 0.3, yc = -3 - ease.outQuad(k) * 120, n = Math.ceil(rx * 7);
        for (let j = 0; j < n; j++) {
          const g = j / n * TAU;
          p.dot(Math.cos(g) * rx, yc + Math.sin(g) * ry, k < 0.3 ? WHITE : C[6], (1 - k) * fade * (Math.sin(g) < 0 ? 0.6 : 1));
        }
      }
      p.glow(0, -4, 34, C[6], 0.45 * fade);
      p.glow(0, -60, 70, C[4], 0.25 * fade);
    }
    function shock(p, far) {
      for (const [d, r0, r1, th, dur] of [[0, R * 0.6, R * 2, 6, 0.5], [0.08, R * 0.4, R * 1.4, 3, 0.4]]) {
        const k = (t - FLASH - d) / dur;
        if (k < 0 || k >= 1) continue;
        band(p, 0, 0, r0 + (r1 - r0) * ease.outCubic(k), SY, Math.max(1, th * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far, k < 0.2);
      }
    }
    return {
      update(dt) {
        t += dt;
        if (t > PEN[0] && t < STAR[1] && Rg.chance(0.5)) {
          let x, y;
          if (t < PEN[1]) {
            const g = Math.PI / 2 + Rg.sign() * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
            x = Math.cos(g) * R, y = Math.sin(g) * R * SY;
          } else if (t < INNER[1]) {
            const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
            x = Math.cos(g) * RI, y = Math.sin(g) * RI * SY;
          } else {
            const e = Rg.pick(edges2.filter((e2) => t >= e2.t0 && t < e2.t0 + e2.dur)) ?? edges2[0], s = clamp((t - e.t0) / e.dur);
            x = e.p0[0] + (e.p1[0] - e.p0[0]) * s, y = (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY;
          }
          ps.spawn(P.EMBER, x, y - 1, Rg.range(-12, 12), Rg.range(-30, -8), Rg.range(0.25, 0.55), C[6], 1);
        }
        if (t > RUNES[1] - 0.1 && t < FLASH - 0.05 && Rg.chance(0.7)) {
          const g = Rg.range(0, TAU), D10 = Rg.range(R * 0.7, R * 1.1), T = Rg.range(0.16, 0.24), v = D10 * 3 / (Math.exp(3 * T) - 1);
          const x = Math.cos(g) * D10, y = Math.sin(g) * D10 * SY - 1, l = Math.hypot(x, y + 2) || 1;
          ps.spawn(P.STREAK, x, y, -x / l * v, (-2 - y) / l * v, T, Rg.chance(0.5) ? C[6] : C[5]);
        }
        if (!flashed && t >= FLASH) {
          flashed = true;
          lights.add(0, -56, 104, C[5], 0.9, 0.6);
          lights.add(0, -5, 36, WHITE, 0.8, 0.14);
          for (let i = 0; i < 36; i++) {
            const s = Rg.sign(), sp = Rg.range(80, 175);
            ps.spawn(P.SPARK, s * Rg.range(0, R * 0.5), -1, s * sp, -Rg.range(30, 180), Rg.range(0.25, 0.7));
          }
          for (let i = 0; i < 26; i++)
            ps.spawn(P.STAR, Rg.range(-R, R), -Rg.range(1, 6), Rg.range(-20, 20), -Rg.range(40, 130), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.8, 2.3));
          for (let i = 0; i < 34; i++) {
            const s = Rg.sign();
            ps.spawn(P.STAR, s * Rg.range(0, 14), -Rg.range(1, 4), s * Rg.range(50, 140), -Rg.range(10, 90), Rg.range(0.4, 0.95), Rg.pick([WHITE, C[6], C[6], C[5]]), Rg.range(0.7, 2.2));
          }
        }
        if (t > RUNES[0] && t < BREAK + 0.2 && Rg.chance(0.12)) {
          const g = Rg.range(0, TAU), r = Rg.pick([R, R2, RI]);
          ps.spawn(P.STAR, Math.cos(g) * r, Math.sin(g) * r * SY - 0.5, 0, -Rg.range(2, 8), Rg.range(0.25, 0.45), Rg.pick([WHITE, C[6]]), Rg.range(0.8, 2));
        }
        if (t > FLASH && t < BREAK) {
          if (Rg.chance(0.5)) ps.spawn(P.STAR, Rg.range(-1, 1) * W * 1.5, -Rg.range(0, 120), Rg.range(-10, 10), -Rg.range(30, 85), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.7, 2));
          if (Rg.chance(0.35)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W * 0.8, -Rg.range(0, 50), 0, -Rg.range(160, 300), Rg.range(0.2, 0.35), Rg.chance(0.5) ? WHITE : C[6], 0.8);
        }
        if (!broke && t >= BREAK) {
          broke = true;
          for (let i = 0; i < 46; i++)
            ps.spawn(P.STAR, Rg.range(-1, 1) * W * 0.9, -Rg.range(2, TOP * 0.8), Rg.range(-12, 12), -Rg.range(8, 40), Rg.range(0.5, 1.15), Rg.pick([WHITE, WHITE, C[6], C[5]]), Rg.range(0.6, 2.4));
        }
        if (t > BREAK && t < BREAK + 0.4 && Rg.chance(0.8)) {
          ps.spawn(P.STAR, Rg.range(-1, 1) * W * 0.7, -Rg.range(2, TOP * 0.78), Rg.range(-8, 8), -Rg.range(10, 50), Rg.range(0.4, 0.9), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.6, 1.8));
          if (Rg.chance(0.4)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W * 0.5, -Rg.range(2, TOP * 0.7), 0, -Rg.range(60, 140), Rg.range(0.2, 0.4), C[6], 0.7);
        }
        for (let k = 0; k < NRUNE; k++)
          if (!out[k] && t >= runeOut(k)) {
            out[k] = true;
            const g = runeAngle(k), x = Math.cos(g) * RR, y = Math.sin(g) * RR * SY - 5;
            for (let i = 0; i < 4; i++) ps.spawn(P.STAR, x + Rg.range(-2, 2), y + Rg.range(-2, 2), Rg.range(-14, 14), -Rg.range(10, 40), Rg.range(0.3, 0.55), Rg.pick([WHITE, C[6]]), Rg.range(0.6, 1.6));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const lvl = level(t);
        if (t < GONE) {
          const k = lvl * smooth(PEN[0], PEN[1] + 0.2, t);
          p.glow(0, 0, R * 1.3, C[4], 0.28 * k);
          for (const s of [-1, 1]) p.glow(s * R * 0.6, 1, R * 0.7, C[5], 0.12 * k);
        }
        shock(p, true);
        circle(p, true);
        runes(p, true);
        column(p);
        ps.draw(p, "back");
      },
      draw(p) {
        shock(p, false);
        circle(p, false);
        runes(p, false);
        const pen = (x, y) => {
          sparkle(p, x, y, 2, C[6], C[5], 0.5);
          p.glow(x, y, 7, C[6], 0.45);
        };
        if (t > PEN[0] && t < PEN[1]) for (const s of [-1, 1]) {
          const g = Math.PI / 2 + s * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
          pen(Math.cos(g) * R, Math.sin(g) * R * SY);
        }
        if (t > INNER[0] && t < INNER[1]) {
          const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
          pen(Math.cos(g) * RI, Math.sin(g) * RI * SY);
        }
        for (const e of edges2)
          if (t > e.t0 && t < e.t0 + e.dur) {
            const s = (t - e.t0) / e.dur;
            pen(e.p0[0] + (e.p1[0] - e.p0[0]) * s, (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY);
          }
        if (t >= FLASH && t < FLASH + 0.24) {
          const a = (t - FLASH) / 0.24;
          flare(p, 0, -8, 34 * Math.pow(1 - a, 1.5), 1 - a, C);
          p.glow(0, -26, 56, WHITE, 0.5 * (1 - a));
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/bat.js
  var bat_exports = {};
  __export(bat_exports, {
    draw: () => draw,
    meta: () => meta2
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/_lib.js
  var shift = (t, D10, seed = 1) => wrap(t + (seed - 1) * 0.618 * D10, D10);
  var lnoise = (t, D10, F, off = 0, seed = 0) => tileNoise(t / D10 * F + off, 0.5, F, 0, seed);
  var spring = (age, hz, damp) => age < 0 ? 0 : Math.exp(-age * damp) * Math.cos(age * hz * TAU);
  function toss(x, y, vx, vy, age, g, floor = 0) {
    const tl = g > 0 ? (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (floor - y)))) / g : Infinity;
    if (age < tl) return { x: x + vx * age, y: y + vy * age + 0.5 * g * age * age, vx, vy: vy + g * age, landed: false, at: tl, lx: x + vx * tl };
    return { x: x + vx * tl, y: floor, vx: 0, vy: 0, landed: true, at: tl, lx: x + vx * tl };
  }
  var Grid = class {
    constructor(x0, y0, w, h) {
      this.x0 = Math.floor(x0);
      this.y0 = Math.floor(y0);
      this.w = w;
      this.h = h;
      this.c = new Uint32Array(w * h);
      this.a = new Float32Array(w * h);
      this.tag = new Uint8Array(w * h);
      this.o = { a: 1, t: 0 };
    }
    idx(x, y) {
      const ix = Math.floor(x) - this.x0, iy = Math.floor(y) - this.y0;
      return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix;
    }
    /** Paint a cell: color c, alpha a (below 1 is drawn translucent), tag (any 0..255 label for later passes). */
    set(x, y, c, a = 1, tag = 0) {
      const i = this.idx(x, y);
      if (i >= 0 && c) this.c[i] = c, this.a[i] = a, this.tag[i] = tag;
    }
    get(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.c[i];
    }
    tagAt(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.tag[i];
    }
    erase(x, y) {
      const i = this.idx(x, y);
      if (i >= 0) this.c[i] = 0;
    }
    /**
     * fn(x, y, out) at each cell center in the box returns a color (or 0 / undefined to leave it); it may set
     * out.a (alpha) and out.t (tag).
     */
    shade(x0, y0, x1, y1, fn) {
      const o = this.o;
      for (let y = Math.floor(y0); y <= Math.floor(y1); y++)
        for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
          o.a = 1;
          o.t = 0;
          const c = fn(x + 0.5, y + 0.5, o);
          if (c) this.set(x, y, c, o.a, o.t);
        }
    }
    /** Filled ellipse; c may be fn(nx, ny) of the normalized offset (-1..1), returning a color. */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) return 0;
        o.a = a;
        return typeof c === "function" ? c(nx, ny) : c;
      });
    }
    /** 1 px line; c may be fn(u). */
    line(x0, y0, x1, y1, c, a = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i / n) : c, a);
    }
    /** A line of discs, r may be fn(u): tails, tentacles, legs. c may be fn(u, v) with v 0 center .. 1 edge. */
    tube(pts, r, c, a = 1) {
      for (let k = 1; k < pts.length; k++) {
        const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L = Math.max(1, Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= L; s += 0.5) {
          const u = (k - 1 + s / L) / (pts.length - 1), rr = typeof r === "function" ? r(u) : r;
          const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L;
          if (rr < 0.75) {
            this.set(x, y, typeof c === "function" ? c(u, 0) : c, a);
            continue;
          }
          this.shade(x - rr, y - rr, x + rr, y + rr, (px, py, o) => {
            const d = Math.hypot(px - x, py - y) / rr;
            o.a = a;
            return d > 1 ? 0 : typeof c === "function" ? c(u, d) : c;
          });
        }
      }
    }
    /** Filled polygon (even-odd); c may be fn(x, y). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        o.a = a;
        return inside ? typeof c === "function" ? c(x, y) : c : 0;
      });
    }
    /**
     * A sprite from strings, its pixel (ax, ay) placed at (X, Y). opts: { sx, sy (scale), rot, flip }.
     * Scaled or turned sprites are resampled nearest-neighbour, so they stay hard pixels.
     */
    sprite(rows, pal, X, Y, { ax = 0, ay = 0, sx = 1, sy = 1, rot = 0, flip = false } = {}) {
      const H = rows.length, W3 = rows[0].length, cache = {};
      const col = (ch) => ch in cache ? cache[ch] : cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
      if (sx === 1 && sy === 1 && rot === 0) {
        for (let r = 0; r < H; r++)
          for (let q = 0; q < W3; q++) {
            const ch = rows[r][flip ? W3 - 1 - q : q];
            if (ch === "." || ch === " ") continue;
            const c = col(ch);
            if (c) this.set(Math.round(X - (flip ? W3 - 1 - ax : ax)) + q, Math.round(Y - ay) + r, c);
          }
        return;
      }
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const R4 = Math.hypot(Math.max(ax, W3 - ax) * Math.abs(sx), Math.max(ay, H - ay) * Math.abs(sy)) + 1;
      this.shade(X - R4, Y - R4, X + R4, Y + R4, (x, y) => {
        const dx = x - X, dy = y - Y, u = (dx * cs + dy * sn) / sx, v = (-dx * sn + dy * cs) / sy;
        let q = Math.floor(ax + u), r = Math.floor(ay + v);
        if (q < 0 || r < 0 || q >= W3 || r >= H) return 0;
        if (flip) q = W3 - 1 - q;
        const ch = rows[r][q];
        return ch === "." || ch === " " ? 0 : col(ch);
      });
    }
    /**
     * How deep each filled cell sits: 1 on the edge (next to an empty cell, 4-neighbour), 2 one in, ... up to max.
     * Returns a Uint8Array over the grid (0 where empty); depth(x, y) reads it.
     */
    depths(max = 4) {
      const { w, h, c } = this, d = new Uint8Array(w * h), q = [];
      for (let i = 0; i < w * h; i++) {
        if (!c[i]) continue;
        const x = i % w, y = i / w | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !c[i - 1] || !c[i + 1] || !c[i - w] || !c[i + w]) d[i] = 1, q.push(i);
      }
      for (let k = 0; k < q.length; k++) {
        const i = q[k], v = d[i];
        if (v >= max) continue;
        for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && c[j] && !d[j]) d[j] = v + 1, q.push(j);
      }
      for (let i = 0; i < w * h; i++) if (c[i] && !d[i]) d[i] = max;
      this.d = d;
      return d;
    }
    depth(x, y) {
      const i = this.idx(x, y);
      return i < 0 || !this.d ? 0 : this.d[i];
    }
    /**
     * Wrap everything drawn so far in a 1 px outline (4-neighbour). c is a color, or fn(x, y, nx, ny) with
     * (nx, ny) the outward direction there (summed from the filled neighbours), so the outline can be picked
     * per side: darker under the light, broken where a highlight touches it. Return 0 to leave a gap.
     */
    outline(c, a = 1) {
      const src = this.c.slice(), w = this.w, h = this.h, fn = typeof c === "function";
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (src[i]) continue;
          const l = x > 0 && src[i - 1], r = x < w - 1 && src[i + 1], u = y > 0 && src[i - w], d = y < h - 1 && src[i + w];
          if (!(l || r || u || d)) continue;
          const col = fn ? c(this.x0 + x, this.y0 + y, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0)) : c;
          if (col) this.c[i] = col, this.a[i] = a, this.tag[i] = 255;
        }
    }
    /** Rework every filled cell: fn(x, y, color, alpha, tag) returns its new color (0 erases it). */
    recolor(fn) {
      for (let i = 0; i < this.w * this.h; i++) {
        if (!this.c[i]) continue;
        this.c[i] = fn(this.x0 + i % this.w, this.y0 + (i / this.w | 0), this.c[i], this.a[i], this.tag[i]) || 0;
      }
    }
    /** Put the grid on the painter, moved by (dx, dy): opaque cells dithered by fade, translucent ones blended. */
    draw(p, fade = 1, dx = 0, dy = 0) {
      const X = this.x0 + Math.round(dx), Y = this.y0 + Math.round(dy);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const i = y * this.w + x, c = this.c[i];
          if (!c) continue;
          const a = this.a[i];
          if (a >= 0.999) p.dot(X + x, Y + y, c, fade);
          else p.blend(X + x, Y + y, c, a * fade);
        }
    }
    clear() {
      this.c.fill(0);
      this.tag.fill(0);
      this.d = null;
      return this;
    }
  };
  var Swarm = class {
    constructor(opts = {}) {
      this.ps = new Particles({ rng: new Rng(1), ...opts });
    }
    begin(t) {
      this.ps.list.length = 0;
      this.ps.t = t;
      return this;
    }
    add(k, x, y, vx, vy, age, life, col = WHITE, size = 1, flag = 0, seed = 0) {
      if (age < 0 || age >= life) return;
      this.ps.list.push({ k, x, y, vx, vy, life: life - age, max: life, col: col ? hex(col) : 0, size, seed, delay: 0, flag });
    }
    draw(p, layer) {
      this.ps.draw(p, layer);
    }
  };
  var LAYERS = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
  function tongue(p, x, y, h, w, sx, t, D10, n, heat2, only = -1) {
    if (h < 1) return;
    const F1 = Math.max(1, Math.round(9 * D10)), F2 = Math.max(1, Math.round(4 * D10));
    for (let li = 0; li < LAYERS.length; li++) {
      if (only >= 0 && li !== only) continue;
      const [lw, lh, ri] = LAYERS[li];
      const H = h * lh, col = heat2[ri];
      for (let r = 0; r <= H; r++) {
        const u = r / Math.max(1, H);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + lnoise(t, D10, F1, r * 0.45, n) * 0.5;
        const cx = x + sx * u * u * lh + lnoise(t, D10, F2, r * 0.2, n + 7) * u * 1.1;
        if (half < 0.3) continue;
        for (let px = Math.round(cx - half); px <= Math.round(cx + half); px++) p.px(px, Math.round(y - r), col);
      }
    }
  }
  function firePuff(p, x, y, k, size, seed, heat2) {
    const age = 1 - k, n = heat2.length, hot = Math.min(0.999, Math.pow(age, 0.62) + seed % 1 * 0.1);
    const idx = Math.min(n - 2, Math.floor(hot * (n - 1)));
    const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = heat2[idx];
    if (idx >= n - 2) return p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
    p.circle(x, y, r, heat2[Math.min(n - 1, idx + 2)]);
    p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, heat2[Math.max(0, idx - 1)]);
    if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
  }
  function shadow(p, cx, cy, rx, ry, c, a) {
    if (rx <= 0 || ry <= 0 || a <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d < 1) p.blend(x, y, c, a * (1 - d) ** 0.7);
      }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/bat.js
  var meta2 = {
    name: "Bat",
    desc: "A bat flaps in four snappy wing frames along a figure-eight, its body lifting on each downbeat, moonlight on its wing bones, red eyes glowing and glinting.",
    tags: ["critter", "bat", "night", "flying", "spooky", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: { palette: ["#0c0912", "#1f1629", "#382645", "#5b3f66", "#866089", "#b88fb0", "#e8cfe0"], eyes: ["#8a1020", "#ff3b30", "#ffb04a", "#fff0c0"], seed: 1 }
  };
  var D = meta2.duration;
  var FLAPS = 6;
  var GRID = new Grid(-24, -22, 48, 40);
  var FRAMES = [
    { arm: -58, al: 8, f: [-112, -76, -38], fl: [9, 11, 9], lift: 1 },
    { arm: -18, al: 9, f: [-40, -12, 16], fl: [10, 11, 9], lift: 0 },
    { arm: 28, al: 8, f: [50, 72, 94], fl: [9, 10, 8], lift: -2 },
    { arm: -42, al: 6, f: [-66, -38, -10], fl: [7, 8, 6], lift: -1 }
  ];
  var rad = (d) => d * Math.PI / 180;
  function at(t) {
    const a = t / D * TAU;
    return { x: 22 * Math.sin(a), y: 7 * Math.sin(2 * a), vx: Math.cos(a) };
  }
  var frameAt = (t) => Math.floor(wrap(t / D * FLAPS, 1) * 4) % 4;
  function wingPts(F, s) {
    const sh = [s * 2.5, -2], ar = rad(F.arm), wr = [sh[0] + s * Math.cos(ar) * F.al, sh[1] + Math.sin(ar) * F.al];
    const tips = F.f.map((d, i) => [wr[0] + s * Math.cos(rad(d)) * F.fl[i], wr[1] + Math.sin(rad(d)) * F.fl[i]]);
    const pull = (a, b, k) => [lerp((a[0] + b[0]) / 2, wr[0], k), lerp((a[1] + b[1]) / 2, wr[1], k)];
    const hip = [s * 2, 3.5];
    return { sh, wr, tips, hip, poly: [sh, wr, tips[0], pull(tips[0], tips[1], 0.22), tips[1], pull(tips[1], tips[2], 0.22), tips[2], pull(tips[2], hip, 0.38), hip] };
  }
  function bat(g, C, E, F, t) {
    g.clear();
    for (const s of [-1, 1]) {
      const w = wingPts(F, s), lead = (x, y) => {
        const [ax, ay] = w.wr, [bx, by] = w.tips[0], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
        return Math.abs(((x - ax) * dy - (y - ay) * dx) / L);
      };
      g.poly(w.poly, (x, y) => {
        const near = Math.hypot(x - w.sh[0], y - w.sh[1]);
        if (lead(x, y) < 1.2 && F.arm < 20) return C[3];
        return near < 4.5 ? C[1] : C[2];
      });
      g.line(w.sh[0], w.sh[1], w.wr[0], w.wr[1], C[4]);
      for (const tip of w.tips) g.line(w.wr[0], w.wr[1], tip[0], tip[1], (u) => u < 0.6 ? C[4] : C[3]);
      g.set(w.wr[0], w.wr[1] - 1, C[5]);
    }
    g.ellipse(0, 0.5, 3.8, 4.8, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.45 ? C[4] : nx * 0.6 + ny * 0.8 > 0.55 ? C[2] : ny > 0.1 && Math.abs(nx) < 0.5 ? C[4] : C[3]);
    for (const s of [-1, 1]) {
      g.poly([[s * 0.6, -3.5], [s * 3.6, -9.5], [s * 3.8, -3]], s < 0 ? C[4] : C[3]);
      g.line(s * 2.6, -4, s * 3.2, -7.5, C[5]);
    }
    g.set(-2, -1, E[1]);
    g.set(1, -1, E[1]);
    g.set(-1, 0, C[1]);
    g.set(0, 0, C[1]);
    g.set(-1, 1, C[6]);
    g.set(0, 1, C[6]);
    g.set(-2, 5, C[3]);
    g.set(1, 5, C[3]);
    g.outline(C[0]);
  }
  function draw(p, time, o) {
    const t = shift(time, D, o.seed), C = fit(o.palette, 7), E = fit(o.eyes, 4), S = at(t), fi = frameAt(t), F = FRAMES[fi];
    const X = Math.round(S.x), Y = Math.round(S.y + F.lift);
    for (let k = 2; k <= 16; k++) {
      const A = at(t - (k - 1) * 0.022), B2 = at(t - k * 0.022), u = 1 - k / 17;
      for (const ex of [-1.5, 1.5]) p.glowLine(A.x + ex, A.y - 0.5, B2.x + ex, B2.y - 0.5, 2.6, E[1], 0.16 * u);
    }
    cycle(t, D, 9, o.seed * 11 + 1, D, (age, L, r) => {
      const x = r.range(-50, 50) + Math.sin(age * 1.1 + r.next() * 6) * 3, y = r.range(-34, 34) + age * r.range(-2, 3);
      const tw = Math.sin(age * 2.6 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.4 + 0.5 * tw);
      p.dot(x, y, tw > 0.7 ? C[6] : C[5], a);
      if (tw > 0.5) p.glow(x, y, 3, C[5], 0.2 * a);
    });
    const g = GRID;
    if (fi === 2) {
      bat(g, C, E, FRAMES[1], t);
      g.recolor((x, y, c) => mix(c, C[4], 0.35));
      g.a.fill(0.35);
      g.draw(p, 1, X, Y - FRAMES[1].lift + F.lift);
    }
    bat(g, C, E, F, t);
    g.draw(p, 1, X, Y);
    p.glow(X - 3, Y - 6, 10, C[5], 0.12);
    for (const ex of [-1.5, 1.5]) p.glow(X + ex, Y - 0.5, 7, E[1], 0.6), p.glow(X + ex, Y - 0.5, 2.5, E[2], 0.5);
    p.glow(X, Y, 22, E[0], 0.25);
    for (const g0 of [0.3, 1.5]) {
      const k = wrap(t - g0, D) / 0.24;
      if (k < 1) sparkle(p, X - 2, Y - 1, 1 + 2.5 * Math.sin(Math.PI * k), E[3], E[2], 0.4 * Math.sin(Math.PI * k));
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/bird.js
  var bird_exports = {};
  __export(bird_exports, {
    draw: () => draw2,
    meta: () => meta3
  });
  var meta3 = {
    name: "Bird",
    desc: "A songbird flies in place: bursts of wingbeats that lift its body on each downstroke, a glide on spread wings, its tail fanning, a loose feather drifting away.",
    tags: ["critter", "bird", "flying", "animal", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0a0e1e", "#18244a", "#24407a", "#3466aa", "#5a94d4", "#9cc8f0", "#eaf6ff"],
      breast: ["#4a1a0e", "#a8441c", "#e8783a", "#ffb070"],
      seed: 1
    }
  };
  var D2 = meta3.duration;
  var GRID2 = new Grid(-26, -26, 52, 46);
  var BEAK = hex("#f0b030");
  var BEAKD = hex("#a86a18");
  var POSE = {
    up: [[0, 0], [-1, -8], [-5, -15], [-8, -13.5], [-10.5, -10.5], [-11, -7], [-9, -3], [-6, 1]],
    mid: [[0, 0], [-3, -2.5], [-9, -2.5], [-10.5, -0.5], [-10, 1.2], [-8.5, 2], [-7, 2.2], [-5, 2]],
    down: [[0, 0], [-1, 6], [-3.5, 12], [-6, 11], [-7.5, 8.5], [-8, 6], [-7, 3], [-5, 2]],
    fold: [[0, 0], [-3, -4], [-10, -5.5], [-11, -4], [-10, -2.5], [-8.5, -1], [-7, 0.5], [-5, 1.5]],
    glide: [[0, 0], [-2, -5], [-7, -10], [-10, -9], [-12, -6.5], [-11.5, -3.5], [-9, -1], [-6, 1]]
  };
  var mixPose = (a, b, u) => a.map(([x, y], i) => [lerp(x, b[i][0], u), lerp(y, b[i][1], u)]);
  var FLAPS2 = 4;
  var GLIDE = 1.5;
  function wing(t) {
    t = wrap(t, D2);
    if (t < GLIDE) {
      const u = t / GLIDE * FLAPS2 % 1;
      if (u < 0.4) {
        const k2 = ease.inOutSine(u / 0.4);
        return { pts: k2 < 0.5 ? mixPose(POSE.up, POSE.mid, k2 * 2) : mixPose(POSE.mid, POSE.down, k2 * 2 - 1), down: true, u };
      }
      const k = ease.inOutSine((u - 0.4) / 0.6);
      return { pts: k < 0.5 ? mixPose(POSE.down, POSE.fold, k * 2) : mixPose(POSE.fold, POSE.up, k * 2 - 1), down: false, u };
    }
    const g = (t - GLIDE) / (D2 - GLIDE), into = smooth(0, 0.15, g), out = smooth(0.85, 1, g);
    return { pts: mixPose(mixPose(POSE.up, POSE.glide, into), POSE.up, out), down: false, u: 0 };
  }
  function lift(t) {
    t = wrap(t, D2);
    let y = 0;
    for (let k = 0; k < 6; k++) if (wing(t - k * 0.02).down) y -= 0.45;
    if (t >= GLIDE) y += 2.2 * Math.sin(Math.PI * ((t - GLIDE) / (D2 - GLIDE)));
    return y + 1.2;
  }
  var SH = [1, -2];
  var wingPts2 = (w, far) => w.pts.map(([x, y]) => [SH[0] + x - (far ? 1 : 0), SH[1] + y * (far ? 0.85 : 1) - (far ? 1 : 0)]);
  function bird(g, C, Br, t, w) {
    g.clear();
    g.poly(wingPts2(w, true), C[1]);
    const tf = 0.25 + 0.35 * Math.sin(t / D2 * TAU * 2);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI + (i - 1) * tf * 0.5 + 0.1, L = 9 - Math.abs(i - 1);
      g.poly([[-7, -2.4], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L - 1.2], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L + 1.2], [-7, 0.6]], i === 0 ? C[3] : C[2]);
    }
    const inBody = (x, y) => ((x + 1) / 8.5) ** 2 + (y / 5.2) ** 2 <= 1 || (x - 6.5) ** 2 + (y + 3) ** 2 <= 4.6 ** 2;
    g.shade(-10, -9, 12, 6, (x, y) => {
      if (!inBody(x, y)) return 0;
      const top = !inBody(x, y - 2.2), under = !inBody(x + 0.5, y + 1.6);
      if (y > -0.5 && x > -2.5) return under ? Br[1] : x > 3 && y < 2 ? Br[3] : Br[2];
      if (y > 1.5) return under ? C[4] : C[5];
      return top ? x > 2 ? C[5] : C[4] : y < -3.5 && x > 3 ? C[4] : C[3];
    });
    g.poly([[10.5, -4.5], [14.5, -3], [10.5, -2]], (x, y) => y < -3 ? BEAK : BEAKD);
    g.set(8, -4, C[0]);
    g.set(8, -5, C[6]);
    g.set(9, -4, C[0]);
    g.line(5, -7, 9, -6.5, C[2]);
    const wp = wingPts2(w, false);
    const edge = (x, y) => {
      let m = Infinity;
      for (let i = 1; i < 3; i++) {
        const [ax, ay] = wp[i - 1], [bx, by] = wp[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y));
      }
      return m;
    };
    g.poly(wp, (x, y) => {
      const d = edge(x, y);
      return d < 1.2 ? C[5] : d < 3 ? C[4] : C[3];
    });
    for (let i = 3; i < 7; i++) g.line(wp[1][0], wp[1][1], lerp(wp[1][0], wp[i][0], 0.92), lerp(wp[1][1], wp[i][1], 0.92), C[2]);
    g.outline(C[0]);
  }
  function draw2(p, time, o) {
    const t = shift(time, D2, o.seed), C = fit(o.palette, 7), Br = fit(o.breast, 4), w = wing(t), y = lift(t);
    const g = GRID2;
    if (w.down && w.u > 0.1) {
      const s = t - 0.05, ws = wing(s);
      g.clear();
      g.poly(wingPts2(ws, false), C[6]);
      g.a.fill(0.42);
      g.draw(p, 1, 0, Math.round(lift(s)));
    }
    bird(g, C, Br, t, w);
    g.draw(p, 1, 0, Math.round(y));
    const fa = wrap(t - 0.45, D2);
    if (fa < 1.8) {
      const fx = -6 - 14 * fa - 3 * Math.sin(fa * 5), fy = 4 + 9 * fa + 1.5 * Math.cos(fa * 5) * fa, rock6 = Math.sin(fa * 5) * 0.8;
      const a = Math.min(1, (1.8 - fa) * 2);
      for (let i = -2; i <= 2; i++) p.dot(fx + i * Math.cos(rock6), fy + i * Math.sin(rock6) * 0.8, i < 0 ? C[5] : C[4], a);
      p.dot(fx + 2.6 * Math.cos(rock6), fy + 2.6 * Math.sin(rock6) * 0.8, C[3], a);
    }
    p.glow(2, y - 6, 16, C[5], 0.12);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/butterfly.js
  var butterfly_exports = {};
  __export(butterfly_exports, {
    draw: () => draw3,
    meta: () => meta4
  });
  var meta4 = {
    name: "Butterfly",
    desc: "An iridescent butterfly wanders a loop in bursts of quick wingbeats and open-winged glides, its veined, spotted wings shedding a twinkling trail of glowing dust.",
    tags: ["critter", "butterfly", "insect", "flying", "magic", "glow", "loop"],
    size: [128, 88],
    origin: [64, 44],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0b0f24", "#16224f", "#1f3f8a", "#2f74c8", "#4fb4f0", "#a0e6ff", "#ffffff"],
      spots: ["#3a1a08", "#c8641a", "#ffb43c", "#fff0b0"],
      seed: 1
    }
  };
  var D3 = meta4.duration;
  var GRID3 = new Grid(-22, -20, 44, 40);
  var FORE = [[0, -1], [3, -6], [8, -11], [13, -12.5], [16.5, -10.5], [16.5, -6], [13, -1.5], [7, 1], [2, 1.5]];
  var HIND = [[0, 1], [6, 1.5], [11, 4], [12.5, 8.5], [10.5, 12.5], [6.5, 13.5], [3, 11], [0.5, 6]];
  var BURSTS = [[0, 0.95], [1.5, 2.55]];
  function flapping(t) {
    for (const [a, b] of BURSTS) if (t >= a && t < b) return true;
    return false;
  }
  function fold(t) {
    t = wrap(t, D3);
    for (const [a, b] of BURSTS)
      if (t >= a && t < b) {
        const n = Math.round((b - a) * 6.3), ph = (t - a) / (b - a) * n;
        return 0.14 + 0.86 * (0.5 + 0.5 * Math.cos(ph * TAU));
      }
    return 1;
  }
  function at2(t) {
    t = wrap(t, D3);
    const a = t / D3 * TAU;
    let lift2 = 0;
    for (const [s, e] of BURSTS) lift2 += -3 * Math.sin(Math.PI * clamp((t - s) / (e - s)));
    return { x: 30 * Math.sin(a) + 6 * Math.sin(3 * a), y: 12 * Math.sin(2 * a + 0.4) + lift2, vx: Math.cos(a) };
  }
  var inPoly = (pts, x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  function edgeDist(pts, x, y) {
    let m = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2), px = ax + dx * u - x, py = ay + dy * u - y;
      m = Math.min(m, Math.hypot(px, py));
    }
    return m;
  }
  var FSPOTS = [[13.2, -10.2], [15.2, -8.4], [14.6, -5.6], [11.6, -11.4]];
  function wingColor(C, Sp, hind, u, v) {
    const pts = hind ? HIND : FORE, e = edgeDist(pts, u, v), r = Math.hypot(u, v), ang = Math.atan2(v, u);
    if (e < 1) return C[0];
    if (!hind) {
      if (u + v * -0.45 > 14.2 || r > 12.5 && v < -4) {
        for (const [sx, sy] of FSPOTS) if (Math.hypot(u - sx, v - sy) < 0.9) return C[6];
        return C[0];
      }
    } else {
      if (e < 2 && r > 8) return Math.sin(ang * 10) > 0.5 ? C[5] : C[1];
      const d = Math.hypot(u - 7.6, v - 9.4);
      if (d < 0.7) return C[6];
      if (d < 1.4) return C[0];
      if (d < 2.2) return Sp[2];
    }
    for (const va of hind ? [0.5, 1, 1.45] : [-1.2, -0.75, -0.3]) if (Math.abs(ang - va) * r < 0.45 && r > 3.5) return C[1];
    if (r < 3) return C[2];
    if (r < 6) return C[3];
    if (!hind && e < 2.4 && v < -3) return C[5];
    return C[4];
  }
  function butterfly(g, C, Sp, w, t) {
    g.clear();
    for (const s of [-1, 1])
      for (const hind of [true, false]) {
        const pts = hind ? HIND : FORE;
        g.shade(-20, -15, 20, 16, (x, y) => {
          if (Math.sign(x + 1e-3) !== s) return 0;
          const u = (Math.abs(x) - 1) / w, v = y;
          if (u < 0 || !inPoly(pts, u, v)) return 0;
          let c = wingColor(C, Sp, hind, u, v);
          if (w < 0.5 && c !== C[0]) c = mix(c, C[1], (0.5 - w) * 1.6);
          return c;
        });
      }
    g.ellipse(0, 0.5, 1.6, 2.6, (nx, ny) => nx + ny < -0.4 ? C[3] : C[1]);
    for (let y = 3; y < 10; y++) g.set(-1, y, y < 6 ? C[2] : C[1]), y < 8 && g.set(0, y, C[1]);
    g.set(-1, -3, C[3]);
    g.set(0, -3, C[2]);
    g.set(-1, -4, C[2]);
    g.set(0, -4, C[1]);
    for (const s of [-1, 1]) {
      const tip = [s * 4 - (s > 0 ? 0 : 1), -9.5];
      g.line(s > 0 ? 0 : -1, -5, tip[0], tip[1], C[2]);
      g.set(tip[0], tip[1], C[6]);
    }
    g.outline((x, y, nx, ny) => C[0]);
  }
  function draw3(p, time, o) {
    const t = shift(time, D3, o.seed), C = fit(o.palette, 7), Sp = fit(o.spots, 4), S = at2(t), w = fold(t);
    cycle(t, D3, 56, o.seed * 7 + 1, (r) => r.range(1, 1.8), (age, L, r, i) => {
      const born = wrap(t - age, D3), B2 = at2(born), k = age / L;
      if (!flapping(born) && r.chance(0.45)) return;
      const x = B2.x + r.range(-9, 9) + Math.sin(age * 3 + i) * 1.5, y = B2.y + r.range(-4, 8) + 7 * age + 3 * age * age;
      const tw = 0.5 + 0.5 * Math.sin(age * 11 + i * 2.1), a = Math.min(1, k * 8) * (1 - k);
      p.dot(x, y, tw > 0.7 ? C[6] : r.chance(0.3) ? Sp[2] : C[5], a * 1.2);
      p.glow(x, y, 6, C[4], 0.5 * a * tw);
      if (i % 9 === 0 && tw > 0.85 && k < 0.5) sparkle(p, x, y, 2, C[6], C[5], 0.3 * a);
    });
    const g = GRID3;
    butterfly(g, C, Sp, w, t);
    g.draw(p, 1, S.x, S.y);
    p.glow(S.x, S.y, 38, C[4], 0.16 + 0.14 * w);
    p.glow(S.x, S.y, 12, C[5], 0.12 + 0.1 * w);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/frog.js
  var frog_exports = {};
  __export(frog_exports, {
    draw: () => draw4,
    drawBack: () => drawBack,
    meta: () => meta5
  });
  var meta5 = {
    name: "Frog",
    desc: "A frog puffs its throat, blinks, crouches and leaps to snap a buzzing fly out of the air, then lands with a squash and a puff of dust, gulps and settles.",
    tags: ["critter", "frog", "animal", "hop", "ground", "loop"],
    size: [112, 88],
    origin: [56, 80],
    duration: 2.6,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#0a160c", "#173a18", "#256024", "#3a8a2e", "#62b440", "#a8e070", "#e8ffc0"],
      belly: ["#5e5a24", "#bdb45a", "#efe9a8"],
      seed: 1
    }
  };
  var D4 = meta5.duration;
  var GRID4 = new Grid(-22, -40, 44, 44);
  var SWARM = new Swarm();
  var T_CROUCH = 0.95;
  var T_UP = 1.2;
  var T_LAND = 1.62;
  var T_SNAP = 1.4;
  var T_BACK = 1.95;
  var G = 1e3;
  var HOP = G * (T_LAND - T_UP) ** 2 / 8;
  var EYE = ["#3a2a08", "#c89420", "#ffd860"].map(hex);
  var TONGUE = hex("#e8607a");
  var FLY = hex("#141018");
  var WINGS = hex("#c8d0e0");
  var DUST2 = hex("#8a7f92");
  function pose(t) {
    let by = 0, rot = 0, sq = 0, leg = 0, throat = 0, shut = 0;
    const age = wrap(t - T_LAND, D4);
    for (const [a, b] of [[0.05, 0.45], [0.5, 0.85], [1.75, 1.95]]) if (t > a && t < b) throat = Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.7 * (a > 1 ? 0.6 : 1);
    if (t > 0.88 && t < 0.95) shut = 1;
    if (t >= T_CROUCH && t < T_UP) {
      const u = ease.inOutSine(seg(t, T_CROUCH, T_UP));
      sq = -0.18 * u;
      rot = -0.12 * u;
    } else if (t >= T_UP && t < T_LAND) {
      const q = (t - T_UP) / (T_LAND - T_UP);
      by = -HOP * 4 * q * (1 - q);
      rot = lerp(0.42, -0.25, q);
      sq = lerp(0.18, 0.02, Math.min(1, q * 2));
      leg = q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
    } else {
      sq = -0.24 * spring(age, 2.4, 6.5);
      rot = -0.08 * Math.exp(-age * 6);
    }
    return { by, rot, sq, leg, throat, shut, air: t >= T_UP && t < T_LAND };
  }
  function fly2(t) {
    if (t > T_SNAP && t < T_BACK) return null;
    const a = t / D4 * TAU * 3, home = [16 + 6 * Math.sin(a), -40 + 3 * Math.sin(2 * a)];
    const inn = wrap(t - T_BACK, D4);
    if (inn < 0.45) {
      const u = ease.outCubic(inn / 0.45);
      return [lerp(-52, home[0], u), lerp(-46, home[1], u) + Math.sin(inn * 30) * 1.5];
    }
    return home;
  }
  function frog(g, C, Bl, Pz, t) {
    g.clear();
    const cs = Math.cos(Pz.rot), sn = Math.sin(Pz.rot), sx = 1 + Pz.sq * -0.6, sy = 1 + Pz.sq;
    const local = (x, y) => {
      const dx = x, dy = y + 7;
      return [(dx * cs + dy * sn) / sx, (-dx * sn + dy * cs) / sy - 7];
    };
    const inBody = (x, y) => ((x + 1) / 10.5) ** 2 + ((y + 7) / 6) ** 2 <= 1 || ((x - 6) / 6.2) ** 2 + ((y + 8.6) / 4.8) ** 2 <= 1;
    const inEye = (x, y) => (x - 5.5) ** 2 + (y + 13.2) ** 2 <= 3.2 ** 2;
    const lit = (x, y, k) => inBody(-4 + (x + 4) / k, -13 + (y + 13) / k);
    g.shade(-15, -22, 15, 1, (x, y) => {
      const [u, v] = local(x, y);
      if (!inBody(u, v) && !inEye(u, v)) return 0;
      if (inEye(u, v)) {
        const d = Math.hypot(u - 5.5, v - 13.2 * -1);
        if (Pz.shut) return v < -13.2 ? C[4] : C[3];
        if (Math.abs(v + 13) < 0.7 && Math.abs(u - 6) < 1.8) return C[0];
        if (u < 4.7 && v < -14) return EYE[2];
        return d < 2.4 ? EYE[1] : EYE[0];
      }
      if (v > -5 && u > -6) return v > -3 ? Bl[1] : Bl[2];
      for (const [px, py, r] of [[-5, -10, 1.6], [0, -11.5, 1.3], [-8, -7, 1.2], [3, -12.5, 0.9]]) if (Math.hypot(u - px, v - py) < r) return C[2];
      if (!inBody(u + 2, v + 2.4)) return C[2];
      return lit(u, v, 0.5) ? C[5] : lit(u, v, 0.8) ? C[4] : C[3];
    });
    const legs = [];
    if (Pz.leg < 0.5) {
      g.ellipse(-7.5, -4.5 + (1 - sy) * 3, 5, 3.6, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.35 ? C[4] : ny > 0.4 ? C[2] : C[3]);
      legs.push([[-4, -1.5], [-9, -1], [-3, -0.5], [4, -0.5]]);
    } else {
      const ex = -8 - 10 * Pz.leg, ey = 4 + 6 * Pz.leg;
      legs.push([[-6, -5], [-10, 0], [ex, ey], [ex - 5, ey + 2]]);
    }
    for (const L of legs) {
      g.tube(L, (u) => lerp(2, 0.7, u), (u, v) => v > 0.55 ? C[2] : u > 0.66 ? C[3] : C[4]);
      const [fx, fy] = L[L.length - 1], [px, py] = L[L.length - 2], dx = fx - px, dy = fy - py, l = Math.hypot(dx, dy) || 1;
      for (const k of [-1, 0, 1]) g.line(fx, fy, fx + dx / l * 2 - dy / l * k * 1.6, fy + dy / l * 2 + dx / l * k * 1.6, C[3]);
    }
    if (!Pz.shut) {
      const [gx, gy] = [4.6, -14.4], X = gx * cs - (gy + 7) * sn * 1, Y = gx * sn + (gy + 7) * cs - 7;
      g.set(X, Y, C[6]);
    }
    for (let u = 3; u <= 11; u++) {
      const v = -7.8 + (u - 3) * 0.05, X = u * sx * cs - (v + 7) * sy * sn, Y = u * sx * sn + (v + 7) * sy * cs - 7;
      g.set(X, Y, C[1]);
    }
    const fl = Pz.air ? [[7, -4], [9, -1]] : [[7, -4], [8, -0.5]];
    g.line(fl[0][0], fl[0][1], fl[1][0], fl[1][1], C[3]);
    g.set(fl[1][0] + 1, fl[1][1], C[3]);
    g.set(fl[1][0] - 1, fl[1][1], C[3]);
    if (Pz.throat > 0.05) {
      const r = 0.8 + 2.8 * Pz.throat, cx = 7, cy = -5.2 + r * 0.25;
      g.ellipse(cx, cy, r * 1.1, r, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.55 ? Bl[2] : ny > 0.5 ? Bl[1] : mix(Bl[2], C[5], 0.4), 0.9);
      g.set(cx - r * 0.4, cy - r * 0.45, C[6]);
    }
    g.outline(C[0]);
  }
  function draw4(p, time, o) {
    const t = shift(time, D4, o.seed), C = fit(o.palette, 7), Bl = fit(o.belly, 3), Pz = pose(t);
    const g = GRID4;
    frog(g, C, Bl, Pz, t);
    g.draw(p, 1, 0, Math.round(Pz.by));
    const ts = (t - T_SNAP + 0.06) / 0.14;
    if (ts > 0 && ts < 1) {
      const f2 = fly2(T_SNAP - 1e-3), e = Math.sin(Math.PI * ts), mx = 11, my = Pz.by - 8;
      const x1 = lerp(mx, f2[0], e), y1 = lerp(my, f2[1], e);
      p.line(mx, my, x1, y1, TONGUE);
      p.line(mx, my + 1, x1, y1 + 1, mix(TONGUE, C[0], 0.4));
      p.circle(x1, y1, 1.4, TONGUE);
    }
    const f = fly2(t);
    if (f) {
      const flap = Math.sin(t * 90) > 0;
      p.px(f[0], f[1], FLY);
      p.px(f[0] + 1, f[1], FLY);
      p.dot(f[0], f[1] - (flap ? 1 : 0), WINGS, 0.8);
      p.dot(f[0] + 1, f[1] - (flap ? 0 : 1), WINGS, 0.8);
      p.glow(f[0], f[1], 3, WINGS, 0.15);
    }
    const sw = SWARM.begin(t);
    for (const [t0, n, pow] of [[T_UP, 7, 0.6], [T_LAND, 18, 1]]) {
      const age = wrap(t - t0, D4);
      for (let i = 0; i < n; i++) {
        const r = rng(o.seed, i, t0 * 100), L = r.range(0.6, 1.1) * pow;
        if (age > L) continue;
        const s = r.sign(), v = r.range(24, 70) * pow, x = s * (7 + v / 3.5 * (1 - Math.exp(-age * 3.5))), y = -1.5 - r.range(1, 5) * age;
        sw.add(P.SMOKE, x, y, 0, 0, age, L, DUST2, r.range(2.2, 4.2) * (0.65 + 0.35 * pow), 2);
      }
      if (pow === 1)
        for (let i = 0; i < 8; i++) {
          const r = rng(o.seed, i, 909), b = toss(r.range(-8, 8), -1, r.range(-40, 40), -r.range(30, 70), age, 700, -0.5);
          if (age < 0.7) p.dot(b.x, b.y, i % 2 ? hex("#6a6074") : hex("#9a90a4"), b.landed ? 1.4 - age * 2 : 1);
        }
    }
    sw.draw(p);
  }
  function drawBack(p, time, o) {
    const t = shift(time, D4, o.seed), C = fit(o.palette, 7), Pz = pose(t), hgt = clamp(-Pz.by / HOP);
    shadow(p, 0, -0.2, 13 * (1 - 0.35 * hgt), 1.6, C[0], 0.6 - 0.3 * hgt);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/critters/wisp.js
  var wisp_exports = {};
  __export(wisp_exports, {
    draw: () => draw5,
    drawBack: () => drawBack2,
    meta: () => meta6
  });
  var meta6 = {
    name: "Wisp",
    desc: "A will-o'-the-wisp loops a figure-eight over the floor: a little soul-flame with a face, its flame tail licking up and streaming behind, shedding puffs and sparks.",
    tags: ["critter", "wisp", "spirit", "flame", "magic", "flying", "loop"],
    size: [128, 104],
    origin: [64, 96],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#0a1f2e", "#0f3d52", "#14707e", "#1fa8a8", "#4fe0c8", "#a8fff0", "#ffffff"], hover: 36, seed: 1 }
  };
  var D5 = meta6.duration;
  var SWARM2 = new Swarm();
  function at3(t, hover) {
    const a = t / D5 * TAU;
    return { x: 34 * Math.sin(a), y: -hover - 10 * Math.sin(2 * a), vx: 34 * TAU / D5 * Math.cos(a), vy: -20 * TAU / D5 * Math.cos(2 * a) };
  }
  function draw5(p, time, o) {
    const t = shift(time, D5, o.seed), C = fit(o.palette, 7), S = at3(t, o.hover);
    const heat2 = [C[6], C[6], C[5], C[5], C[4], C[4], C[3], C[3], C[3]];
    const lean = clamp(-S.vx / 80, -0.9, 0.9), stretch = clamp(S.vy / 120, -0.3, 0.4), X = S.x, Y = S.y;
    cycle(t, D5, 30, o.seed * 7 + 1, (r) => r.range(0.3, 0.6), (age, L, r) => {
      const S0 = at3(wrap(t - age, D5), o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y - r.range(0, 4), r.range(-8, 8), -r.range(6, 16), age, -40, 2.5);
      firePuff(p, x, y, 1 - age / L, r.range(1.2, 2.6), r.next() * 100, heat2);
    });
    const tails = [[-3.5, 13, 2.5, 3], [3.5, 14, 2.5, 7], [0, 20, 3.2, 11]];
    for (let li = 0; li < 4; li++)
      for (const [dx, h, w, n] of tails) {
        const hh = (h + 0.25 * h * lnoise(t, D5, 9, n, 5)) * (1 + stretch);
        tongue(p, X + dx, Y - 2, hh, w, lnoise(t, D5, 6, n, 40) * 1.5 + lean * hh * 0.9, t, D5, n, heat2, li);
      }
    const R4 = 7.5;
    p.shade(X - R4 - 2, Y - R4 - 2, X + R4 + 2, Y + R4 + 2, (x, y, out) => {
      const dx = x - X, dy = y - Y, ang = Math.atan2(dy, dx), rr = R4 + 0.7 * lnoise(t, D5, 16, ang * 1.6 + 10, 3) + (dy > 0 ? -0.6 : 0);
      const d = Math.hypot(dx, dy) / rr;
      if (d > 1) return 0;
      return d < 0.42 ? C[6] : d < 0.68 ? C[5] : d < 0.88 ? C[4] : C[3];
    });
    const look = Math.round(clamp(S.vx / 60, -1, 1)), blink = wrap(t, D5) > 2.2 && wrap(t, D5) < 2.28;
    for (const s of [-1, 1]) {
      const ex = Math.round(X) + s * 2 - (s > 0 ? 0 : 1) + look, ey = Math.round(Y) - 1;
      if (blink) p.px(ex, ey + 1, C[1]), p.px(ex + 1, ey + 1, C[1]);
      else {
        for (let k = 0; k < 3; k++) p.px(ex, ey + k, C[1]), p.px(ex + 1, ey + k, C[1]);
        p.px(ex + (look > 0 ? 1 : 0), ey, C[6]);
      }
    }
    p.px(Math.round(X) + look, Math.round(Y) + 3, C[2]);
    p.px(Math.round(X) - 1 + look, Math.round(Y) + 3, C[2]);
    const sw = SWARM2.begin(t);
    sw.ps.sparks = [C[6], C[5], C[4], C[3]];
    cycle(t, D5, 26, o.seed * 7 + 2, (r) => r.range(0.8, 1.6), (age, L, r) => {
      const S0 = at3(wrap(t - age, D5), o.hover), s = r.next() * 100, [x, y] = fly(S0.x + r.range(-5, 5), S0.y - r.range(4, 12), r.range(-20, 20), -r.range(20, 45), age, -15, 1.6);
      sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 3 * Math.min(1, age), y, 0, 0, age, L, C[4], r.chance(0.3) ? 2 : 1, 0, s);
    });
    sw.draw(p);
    const fl = 0.85 + 0.15 * lnoise(t, D5, 22, 0, 9);
    p.glow(X + lean * 3, Y - 6, 46 * fl, C[4], 0.38);
    p.glow(X, Y - 1, 13, C[5], 0.35 * fl);
  }
  function drawBack2(p, time, o) {
    const t = shift(time, D5, o.seed), C = fit(o.palette, 7), S = at3(t, o.hover), near = clamp(1 - (-S.y - 24) / 30);
    shadow(p, S.x, 0, 7, 1.2, C[0], 0.4);
    for (let x = -24; x <= 24; x += 6) p.glow(S.x + x, -1, 16, C[4], (0.08 + 0.1 * near) * (1 - Math.abs(x) / 32));
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/explosions/firework-burst.js
  var firework_burst_exports = {};
  __export(firework_burst_exports, {
    create: () => create2,
    meta: () => meta7
  });
  var meta7 = {
    name: "Firework burst",
    desc: "A shell climbs, slows and bursts into a sphere of coloured trailing stars round a gold core; they droop, crackle into white pops and fade, leaving glitter.",
    tags: ["firework", "celebration", "sparkle", "sky", "burst", "one-shot"],
    size: [240, 248],
    origin: [120, 100],
    duration: 3.6,
    loop: false,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
      core: ["#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
      seed: 9
    }
  };
  var RISE = 0.42;
  var Y0 = 72;
  var DRAG = 2.6;
  var G2 = 88;
  var TRAIL = 0.34;
  var TURN = 0.22;
  function create2(o) {
    const C = fit(o.palette, 7), K = fit(o.core, 7), R4 = new Rng(o.seed);
    const ps = new Particles({ rng: R4, sparks: [K[6], K[5], K[4], K[3]] }), lights = new Lights();
    const stars = [], pops = [];
    let t = 0, burst = false;
    const shell = (n, speed, ramp2, life, first) => {
      for (let i = 0; i < n; i++) {
        const z = R4.range(-1, 1), a = R4.range(0, TAU), s = Math.sqrt(1 - z * z), v = speed * R4.range(0.93, 1.05);
        stars.push({ x: 0, y: 0, vx: Math.cos(a) * s * v, vy: Math.sin(a) * s * v, life: R4.range(life[0], life[1]), age: 0, ramp: ramp2, first, big: R4.chance(0.2), pts: [], acc: R4.next(), seed: R4.range(0, 100) });
      }
    };
    return {
      update(dt) {
        t += dt;
        if (t < RISE) {
          const y = Y0 * (1 - ease.outCubic(t / RISE));
          if (R4.chance(50 * dt)) ps.spawn(P.SPARK, R4.range(-0.5, 0.5), y + 2, R4.range(-25, 25), R4.range(20, 70), R4.range(0.15, 0.35));
          if (R4.chance(14 * dt)) ps.spawn(P.VAPOUR, R4.range(-1, 1), y + 3, R4.range(-3, 3), R4.range(5, 15), R4.range(0.5, 0.8), hex("#4a4458"), R4.range(1.5, 2.5));
        }
        if (!burst && t >= RISE) {
          burst = true;
          lights.add(0, 0, 110, C[4], 0.6, 1.5);
          lights.add(0, 0, 30, WHITE, 0.5, 0.07);
          shell(66, 236, C, [1.35, 1.9], K);
          shell(26, 120, K, [1, 1.4], K);
          for (let i = 0; i < 7; i++) {
            const a = R4.range(0, TAU), d = R4.range(0, 8);
            ps.spawn(P.VAPOUR, Math.cos(a) * d, Math.sin(a) * d, Math.cos(a) * R4.range(10, 30), Math.sin(a) * R4.range(10, 30), R4.range(2.2, 3), hex("#4a4458"), R4.range(6, 11));
          }
          for (let i = 0; i < 24; i++) {
            const a = R4.range(0, TAU), sp = R4.range(40, 140);
            ps.spawn(P.SPARK, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.15, 0.35));
          }
        }
        for (let i = stars.length - 1; i >= 0; i--) {
          const s = stars[i];
          s.age += dt;
          const k = s.age / s.life;
          if (k >= 1) {
            for (let j = 0; j < 2 + (s.big ? 1 : 0); j++) pops.push({ x: s.x + R4.range(-3, 3), y: s.y + R4.range(-3, 3), t0: t + R4.range(0, 0.18), life: R4.range(0.06, 0.12), c: R4.chance(0.6) ? WHITE : s.ramp[5] });
            stars.splice(i, 1);
            continue;
          }
          s.vx -= s.vx * DRAG * dt;
          s.vy -= s.vy * DRAG * dt - G2 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.pts.push(s.x, s.y, t);
          while (s.pts.length > 3 && t - s.pts[2] > TRAIL) s.pts.splice(0, 3);
          for (s.acc += dt * (k < 0.25 ? 4 : 11); s.acc > 1; s.acc--) ps.spawn(P.STAR, s.x, s.y, s.vx * 0.15 + R4.range(-6, 6), s.vy * 0.15 + R4.range(0, 10), R4.range(0.35, 0.8), R4.chance(0.5) ? K[5] : WHITE, R4.chance(0.15) ? R4.range(1, 1.6) : 0.5);
        }
        for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        ps.draw(p, "back");
      },
      draw(p) {
        if (t < RISE) {
          const u = t / RISE, y = Y0 * (1 - ease.outCubic(u));
          p.line(0, y, 0, y + 3 + 6 * (1 - u), (q) => q < 0.3 ? K[5] : K[3]);
          p.px(0, y, WHITE);
          p.glow(0, y, 7, K[4], 0.5);
        }
        for (const s of stars) {
          const k = s.age / s.life, P22 = s.pts, n = P22.length / 3;
          for (let j = n - 1; j > 0; j--) {
            const u = (t - P22[j * 3 + 2]) / TRAIL;
            if (u >= 1) break;
            const ramp3 = s.age - (t - P22[j * 3 + 2]) < TURN ? s.first : s.ramp;
            const c = u < 0.3 ? ramp3[5] : u < 0.6 ? ramp3[4] : ramp3[3];
            p.line(P22[j * 3], P22[j * 3 + 1], P22[j * 3 - 3], P22[j * 3 - 2], c, Math.pow(1 - u, 0.8) * (1.3 - k * 0.6));
          }
          if (k > 0.72 && Math.sin(t * 60 + s.seed) < -0.2) continue;
          const ramp2 = s.age < TURN ? s.first : s.ramp, head3 = s.age < 0.04 ? WHITE : k < 0.55 ? ramp2[s.age < TURN ? 5 : 6] : ramp2[5];
          p.px(s.x, s.y, head3);
          if (s.big && k < 0.6 && s.age > 0.06) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(s.x + dx, s.y + dy, ramp2[5]);
          p.glow(s.x, s.y, s.big ? 7 : 5, ramp2[4], (s.big ? 0.7 : 0.5) * (1 - k * 0.6) * Math.min(1, s.age / 0.2));
        }
        for (const q of pops) {
          const u = (t - q.t0) / q.life;
          if (u < 0 || u > 1) continue;
          sparkle(p, q.x, q.y, 2.6 * Math.sin(Math.PI * u), q.c, mix(q.c, C[3], 0.5), 0.5);
        }
        const b = t - RISE;
        if (b >= 0 && b < 0.28) {
          const u = b / 0.28, L = 32 * Math.pow(1 - u, 1.3);
          flareRays(p, 0, 0, L, u * 0.6, C, K);
          if (b < 0.07) p.circle(0, 0, 2.6 - b * 20, WHITE);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }
  function flareRays(p, x, y, L, ang, C, K) {
    if (L < 1) return;
    for (let i = 0; i < 8; i++) {
      const diag = i % 2 === 1, an = ang + i * TAU / 8, len2 = diag ? L * 0.42 : L, ca = Math.cos(an), sa = Math.sin(an);
      for (let d = 0; d <= len2; d += 0.5) {
        const u = d / len2;
        p.dot(x + ca * d, y + sa * d, diag ? u < 0.5 ? K[5] : K[4] : u < 0.3 ? WHITE : u < 0.65 ? C[5] : C[4], u < 0.7 ? 1 : 1 - (u - 0.7) / 0.35);
      }
    }
    p.glow(x, y, 4 + L * 1.2, C[4], 0.3);
    p.glow(x, y, 2 + L * 0.3, WHITE, 0.25);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/explosions/firework-rocket.js
  var firework_rocket_exports = {};
  __export(firework_rocket_exports, {
    create: () => create3,
    meta: () => meta8
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/explosions/_lib.js
  var OUTLINE = hex("#1a1422");
  var SOOT = hex("#0d0a12");
  var SOOT2 = hex("#17121d");
  var LIFTS = /* @__PURE__ */ new Set([P.SMOKE, P.DUST, P.FIRE, P.EMBER, P.VAPOUR]);
  function cull(ps, x0, y0, x1, y1) {
    const L = ps.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) L.splice(i, 1);
    }
  }
  var SOFT2 = /* @__PURE__ */ new Set([P.SMOKE, P.DUST, P.VAPOUR]);

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/explosions/firework-rocket.js
  var meta8 = {
    name: "Firework rocket",
    desc: "A rocket fizzes off the ground on a sparkling gold trail, coasts, and bursts into a palm: heavy gold fronds arc out, droop on glittering trails and crackle at the tips.",
    tags: ["firework", "rocket", "celebration", "sparkle", "sky", "one-shot"],
    size: [300, 300],
    origin: [150, 288],
    duration: 3.8,
    loop: false,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#2a1406", "#6a3a0c", "#b8701a", "#f0a830", "#ffd860", "#fff2b0", "#ffffff"],
      tips: ["#0c2a3a", "#1a5a78", "#36a2c8", "#7cd8f0", "#c8f4ff", "#ffffff"],
      seed: 12
    }
  };
  var FLY2 = 1.05;
  var HIGH = 192;
  var DRAG2 = 1.35;
  var G3 = 105;
  var TRAIL2 = 1.15;
  function create3(o) {
    const C = fit(o.palette, 7), T = fit(o.tips, 6), R4 = new Rng(o.seed);
    const ps = new Particles({ rng: R4, sparks: [C[6], C[5], C[4], C[3]] }), lights = new Lights();
    const fronds = [], pops = [];
    const at4 = (t2) => [Math.sin(t2 * 8) * 1.6 * (t2 / FLY2), -8 - HIGH * ease.outQuad(clamp(t2 / FLY2))];
    let t = 0, burst = false, bx = 0, by = 0, acc = 0;
    lights.add(0, -14, 24, C[4], 0.7, 0.35);
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(60, 180);
      ps.spawn(P.SPARK, 0, -2, Math.cos(a) * sp, Math.sin(a) * sp * 0.6, R4.range(0.15, 0.4));
    }
    for (let i = 0; i < 5; i++) ps.spawn(P.VAPOUR, R4.range(-3, 3), -2, R4.range(-20, 20), -R4.range(2, 10), R4.range(0.6, 1), hex("#5a5468"), R4.range(3, 5));
    return {
      update(dt) {
        t += dt;
        if (t < FLY2) {
          const [x, y] = at4(t), [x2, y2] = at4(Math.max(0, t - 0.02)), vy = (y - y2) / 0.02, vx = (x - x2) / 0.02;
          for (acc += dt * 90; acc > 1; acc--) {
            const a = Math.PI / 2 + R4.range(-0.45, 0.45), sp = R4.range(30, 110);
            ps.spawn(P.SPARK, x, y + 4, Math.cos(a) * sp + vx * 0.2, Math.sin(a) * sp + vy * 0.15, R4.range(0.15, 0.4));
            if (R4.chance(0.25)) ps.spawn(P.STAR, x + R4.range(-1.5, 1.5), y + R4.range(2, 6), R4.range(-6, 6), R4.range(5, 20), R4.range(0.4, 0.9), R4.chance(0.5) ? C[5] : WHITE, R4.chance(0.15) ? 1.2 : 0.5);
            if (R4.chance(0.18)) ps.spawn(P.VAPOUR, x, y + 5, R4.range(-4, 4), R4.range(4, 12), R4.range(0.6, 1.1), hex("#4a4458"), R4.range(1.2, 2.2));
          }
        } else if (!burst) {
          burst = true;
          [bx, by] = at4(FLY2);
          lights.add(bx, by, 82, C[4], 0.8, 1.6);
          lights.add(bx, by, 40, WHITE, 0.6, 0.08);
          for (let i = 0; i < 9; i++) {
            const a = -Math.PI / 2 + (i - 4) / 4 * 1.4 + R4.range(-0.1, 0.1), sp = R4.range(180, 210) * (1 - 0.12 * Math.abs(i - 4) / 4);
            fronds.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: R4.range(1.8, 2.15), pts: [], acc: R4.next(), seed: R4.range(0, 100) });
          }
          for (let i = 0; i < 6; i++) ps.spawn(P.VAPOUR, bx + R4.range(-4, 4), by + R4.range(-4, 4), R4.range(-20, 20), R4.range(-15, 15), R4.range(1.8, 2.6), hex("#4a4458"), R4.range(6, 10));
          for (let i = 0; i < 30; i++) {
            const a = R4.range(0, TAU), sp = R4.range(40, 160);
            ps.spawn(P.SPARK, bx, by, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.15, 0.35));
          }
        }
        for (let i = fronds.length - 1; i >= 0; i--) {
          const f = fronds[i];
          f.age += dt;
          const k = f.age / f.life;
          if (k >= 1) {
            for (let j = 0; j < 4; j++) pops.push({ x: f.x + R4.range(-5, 5), y: f.y + R4.range(-5, 5), t0: t + R4.range(0, 0.2), life: R4.range(0.06, 0.12), c: R4.chance(0.5) ? WHITE : T[3] });
            fronds.splice(i, 1);
            continue;
          }
          f.vx -= f.vx * DRAG2 * dt;
          f.vy -= f.vy * DRAG2 * dt - G3 * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.pts.push(f.x, f.y, t);
          while (f.pts.length > 3 && t - f.pts[2] > TRAIL2) f.pts.splice(0, 3);
          for (f.acc += dt * 34; f.acc > 1; f.acc--) ps.spawn(P.STAR, f.x + R4.range(-1, 1), f.y + R4.range(-1, 1), f.vx * 0.1 + R4.range(-5, 5), R4.range(0, 14), R4.range(0.5, 1.1), R4.chance(0.6) ? C[5] : WHITE, R4.chance(0.12) ? R4.range(1, 1.5) : 0.5);
        }
        for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
        ps.update(dt);
        cull(ps, -meta8.origin[0] + 2, -meta8.origin[1] + 2, meta8.size[0] - meta8.origin[0] - 2, meta8.size[1] - meta8.origin[1] - 2);
        lights.update(dt);
      },
      drawBack(p) {
        ps.draw(p, "back");
      },
      draw(p) {
        if (t < FLY2) {
          const [x, y] = at4(t);
          p.line(x, y + 4, x, y + 12, hex("#5a4030"));
          p.rect(x - 1, y - 3, 3, 7, hex("#b8303a"));
          p.px(x - 1, y - 3, hex("#e86070"));
          p.px(x, y - 4, hex("#d8d0c0"));
          const fl = 2 + (Math.sin(t * 70) > 0 ? 1 : 0);
          p.line(x, y + 4, x, y + 4 + fl, (u) => u < 0.4 ? WHITE : C[5]);
          p.glow(x, y + 5, 9, C[4], 0.6);
        }
        for (const f of fronds) {
          const k = f.age / f.life, P22 = f.pts, n = P22.length / 3;
          for (let j = n - 1; j > 0; j--) {
            const u = (t - P22[j * 3 + 2]) / TRAIL2;
            if (u >= 1) break;
            const c = u < 0.08 ? C[6] : u < 0.25 ? C[5] : u < 0.5 ? C[4] : u < 0.75 ? C[3] : C[2], a = Math.pow(1 - u, 0.6) * (1.25 - k * 0.45);
            p.line(P22[j * 3], P22[j * 3 + 1], P22[j * 3 - 3], P22[j * 3 - 2], c, a);
            if (u < 0.7) p.line(P22[j * 3] + 1, P22[j * 3 + 1], P22[j * 3 - 3] + 1, P22[j * 3 - 2], u < 0.25 ? C[5] : u < 0.5 ? C[3] : C[2], a * 0.85);
            if (u < 0.35) p.line(P22[j * 3], P22[j * 3 + 1] + 1, P22[j * 3 - 3], P22[j * 3 - 2] + 1, C[3], a * 0.6);
          }
          if (k > 0.8 && Math.sin(t * 55 + f.seed) < 0) continue;
          p.rect(f.x - 0.5, f.y - 0.5, 2, 2, k < 0.5 ? WHITE : C[6]);
          if (k < 0.6) for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [0, 2]]) p.px(f.x + dx, f.y + dy, C[5]);
          p.glow(f.x, f.y, 10, C[4], 0.6 * (1 - k * 0.5));
        }
        for (const q of pops) {
          const u = (t - q.t0) / q.life;
          if (u < 0 || u > 1) continue;
          sparkle(p, q.x, q.y, 2.8 * Math.sin(Math.PI * u), q.c, T[2], 0.5);
        }
        const b = t - FLY2;
        if (b >= 0 && b < 0.26) {
          const u = b / 0.26, L = 30 * Math.pow(1 - u, 1.3);
          for (let i = 0; i < 8; i++) {
            const diag = i % 2 === 1, an = u * 0.5 + i * TAU / 8, len2 = diag ? L * 0.45 : L, ca = Math.cos(an), sa = Math.sin(an);
            for (let d = 0; d <= len2; d += 0.5) {
              const v = d / len2;
              p.dot(bx + ca * d, by + sa * d, v < 0.3 ? WHITE : v < 0.65 ? C[5] : C[4], v < 0.7 ? 1 : 1 - (v - 0.7) / 0.35);
            }
          }
          if (b < 0.07) p.circle(bx, by, 2.5, WHITE);
          p.glow(bx, by, 4 + L * 1.2, C[4], 0.35);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/explosions/implosion.js
  var implosion_exports = {};
  __export(implosion_exports, {
    create: () => create4,
    meta: () => meta9
  });
  var meta9 = {
    name: "Implosion",
    desc: "Everything is sucked in: streaks and grit rush inward, rings contract and a dark sphere collapses onto a crushed white point; a beat of stillness, then a sharp pop.",
    tags: ["implosion", "energy", "magic", "collapse", "pop", "one-shot"],
    size: [208, 184],
    origin: [104, 92],
    duration: 1.65,
    loop: false,
    fps: 30,
    bg: "dark",
    options: { palette: ["#0a0614", "#1c1236", "#3a2470", "#6a44c0", "#a080f0", "#d8c8ff", "#ffffff"], seed: 2 }
  };
  var SUCK = 0.8;
  var STILL = 1.02;
  var VOID = hex("#05040a");
  function create4(o) {
    const C = fit(o.palette, 7), R4 = new Rng(o.seed);
    const ps = new Particles({ rng: R4, sparks: [C[6], C[5], C[4], C[3]] }), lights = new Lights();
    const grit = Array.from({ length: 70 }, () => {
      const t0 = R4.range(0, 0.4);
      return { a: R4.range(0, TAU), d: R4.range(40, 86), t0, T: R4.range(0.3, SUCK - 0.04 - t0), spin: R4.sign() * R4.range(0.6, 1.6), c: R4.pick([C[2], C[3], C[4], hex("#4a4458"), hex("#6e6880")]) };
    });
    const rays = Array.from({ length: 4 }, (_, i) => i * TAU / 4 + Math.PI / 4);
    let t = 0, popped = false;
    return {
      update(dt) {
        t += dt;
        if (t < SUCK - 0.26) {
          const k = t / SUCK;
          for (let n = 0; n < 1 + Math.floor(k * 4); n++) {
            if (!R4.chance(0.9)) continue;
            const a = R4.range(0, TAU), D10 = R4.range(34, 82) * (1 - 0.3 * k), T = R4.range(0.14, 0.24), v = D10 * 3 / (Math.exp(3 * T) - 1);
            ps.spawn(P.STREAK, Math.cos(a) * D10, Math.sin(a) * D10, -Math.cos(a) * v, -Math.sin(a) * v, T, R4.chance(0.5) ? C[5] : C[4]);
          }
          if (R4.chance(14 * dt)) {
            const a = R4.range(0, TAU), D10 = R4.range(50, 80);
            ps.spawn(P.VAPOUR, Math.cos(a) * D10, Math.sin(a) * D10, -Math.cos(a) * 90, -Math.sin(a) * 90, R4.range(0.4, 0.6), C[3], R4.range(3, 5));
          }
        }
        if (!popped && t >= STILL) {
          popped = true;
          lights.add(0, 0, 90, C[4], 1, 0.4);
          lights.add(0, 0, 30, WHITE, 0.9, 0.08);
          for (let i = 0; i < 34; i++) {
            const a = R4.range(0, TAU), sp = R4.range(120, 330);
            ps.spawn(R4.chance(0.6) ? P.MOTE : P.STAR, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.45), R4.pick([C[6], C[5], C[4]]), R4.range(0.8, 1.8));
          }
        }
        ps.update(dt);
        cull(ps, -meta9.origin[0] + 3, -meta9.origin[1] + 3, meta9.size[0] - meta9.origin[0] - 3, meta9.size[1] - meta9.origin[1] - 3);
        lights.update(dt);
      },
      draw(p) {
        const k = clamp(t / SUCK);
        if (t < STILL) {
          const vr = 64 * (1 - ease.inCubic(k)) + 3;
          if (k < 1) {
            p.disc(0, 0, vr, VOID, 0.35 + 0.35 * k);
            p.ring(0, 0, vr + 1, 1, k < 0.5 ? C[3] : C[4], 0.5 + 0.5 * k);
            p.glowRing(0, 0, vr, 5, C[4], 0.18 + 0.3 * k);
          }
          for (let i = 0; i < 4; i++) {
            const u = (t - i * 0.17) / 0.34;
            if (u <= 0 || u >= 1) continue;
            const r = (70 - i * 8) * (1 - ease.inQuad(u)) + 2;
            p.ring(0, 0, r, u > 0.7 ? 2 : 1, u > 0.6 ? C[5] : C[3], 0.4 + 0.6 * u);
          }
          for (const q of grit) {
            const u = (t - q.t0) / q.T;
            if (u <= 0 || u >= 1) continue;
            const d = q.d * (1 - ease.inCubic(u)), a = q.a + q.spin * ease.inQuad(u) * 2, x = Math.cos(a) * d, y = Math.sin(a) * d;
            const x2 = Math.cos(a - q.spin * 0.1) * (d + 4 * u * u + 0.5), y2 = Math.sin(a - q.spin * 0.1) * (d + 4 * u * u + 0.5);
            p.line(x2, y2, x, y, (v) => v < 0.5 ? mix(q.c, VOID, 0.4) : q.c);
          }
          const still = t > SUCK, jit = still ? Math.floor(t * 40) % 2 ? 0.5 : -0.5 : 0, cr = still ? 1.6 : 1 + 3.5 * (1 - k) * k * 4;
          p.disc(jit, 0, cr + 3.5, VOID, 0.85);
          p.circle(jit, 0, cr + 1.2, C[4]);
          p.circle(jit, 0, cr, WHITE);
          p.glow(0, 0, 10 + 26 * k, C[4], 0.3 + 0.5 * k);
          if (still) p.glow(0, 0, 8, WHITE, 0.4 + 0.2 * Math.sin(t * 60));
        } else {
          const q = (t - STILL) / 0.5, e = ease.outCubic(clamp(q));
          if (q < 0.08) p.circle(0, 0, 6 * (1 - q / 0.08) + 1, WHITE);
          if (q < 0.35) {
            const L = (1 - q / 0.35) * 34 + 3;
            for (const a of rays) for (let d = 0; d <= L; d += 0.5) p.dot(Math.cos(a) * d, Math.sin(a) * d, d < L * 0.4 ? WHITE : C[5], d < L * 0.7 ? 1 : 1 - (d / L - 0.7) / 0.3);
            for (const a of rays) for (let d = 0; d <= L * 0.45; d += 0.5) p.dot(Math.cos(a + Math.PI / 4) * d, Math.sin(a + Math.PI / 4) * d, C[5], 1 - d / (L * 0.45));
          }
          if (q < 1) {
            p.ring(0, 0, 4 + 74 * e, Math.max(1, 2.5 * (1 - q)), q < 0.2 ? WHITE : C[5], 1.15 - q);
            p.ring(0, 0, 2 + 40 * ease.outCubic(clamp(q * 1.4)), 1, C[4], 1 - q);
          }
          if (q < 0.6) sparkle(p, 0, 0, 5 * (1 - q / 0.6), WHITE, C[5], 0.6);
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/brazier.js
  var brazier_exports = {};
  __export(brazier_exports, {
    draw: () => draw6,
    meta: () => meta10
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/_lib.js
  function pnoise(x, period, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = rand(wrap(i, period), seed), b = rand(wrap(i + 1, period), seed);
    return (a + (b - a) * u) * 2 - 1;
  }
  function noiseFor(D10) {
    if (!D10) return (tt, rate, seed = 0, off = 0) => noise(tt * rate + off, seed);
    return (tt, rate, seed = 0, off = 0) => {
      const P3 = Math.max(1, Math.round(rate * D10));
      return pnoise(tt / D10 * P3 + off, P3, seed);
    };
  }
  function looped(t, D10, count, seed, make, draw12) {
    for (let i = 0; i < count; i++) {
      const r = rng(seed, i), born = r.next() * D10, q = make(r, i);
      for (let age = wrap(t - born, D10); age < q.life; age += D10) draw12(q, age, i);
    }
  }
  var hotFirst = (F) => [...F].reverse();
  var LAYERS2 = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
  var BIG_LAYERS = [[1, 1, 6], [0.8, 0.9, 5], [0.62, 0.78, 4], [0.44, 0.6, 3], [0.26, 0.4, 1], [0.12, 0.22, 0]];
  var BACK_LAYERS = [[1, 1, 7], [0.76, 0.86, 5], [0.54, 0.68, 3], [0.3, 0.42, 2]];
  function flameTongue(p, x, y, h, w, sx, N3, n, H, layers = LAYERS2, jit = 0.5, wob = 1.1) {
    if (h < 1) return;
    for (const [lw, lh, ri] of layers) {
      const L = h * lh, c = H[ri];
      for (let r = 0; r <= L; r++) {
        const u = r / Math.max(1, L);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N3(9, n, r * 0.45) * jit;
        if (half < 0.3) continue;
        const cx = x + sx * u * u * lh + N3(4, n + 7, r * 0.2) * u * wob, Y = Math.round(y - r);
        for (let px = Math.round(cx - half), x1 = Math.round(cx + half); px <= x1; px++) p.px(px, Y, c);
      }
    }
  }
  function flameBlade(p, x, y, ux, uy, len2, w, bend2, N3, n, H, layers = LAYERS2, jit = 0.5, wob = 1.1) {
    if (len2 < 1) return;
    const nx = -uy, ny = ux;
    for (const [lw, lh, ri] of layers) {
      const L = len2 * lh, c = H[ri];
      for (let r = 0; r <= L; r += 0.5) {
        const u = r / Math.max(1, L);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N3(9, n, r * 0.45) * jit;
        if (half < 0.3) continue;
        const off = bend2 * u * u * lh + N3(4, n + 7, r * 0.2) * u * wob, cx = x + ux * r + nx * off, cy = y + uy * r + ny * off;
        for (let q = -half; q <= half; q += 0.5) p.px(cx + nx * q, cy + ny * q, c);
      }
    }
  }
  function solid(p, x, y, r, c) {
    if (r < 0.6) return p.px(x, y, c);
    const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
    for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
      const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
      if (s2 < 0) continue;
      const s = Math.sqrt(s2);
      for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.put(sx, sy, c, 1);
    }
  }
  function soft(p, x, y, r, c, a) {
    if (a <= 4e-3) return;
    if (r < 0.5) return p.blend(x, y, c, a);
    const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
    for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
      const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
      if (s2 < 0) continue;
      const s = Math.sqrt(s2);
      for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.blendPx(sx, sy, c, a);
    }
  }
  function firePuff2(p, x, y, k, size, frac2, H, glowK = 0.18, tx = 0, ty = -1) {
    const age = 1 - k, n = H.length, heat2 = Math.min(0.999, Math.pow(age, 0.62) + frac2 * 0.1);
    const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
    const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = H[idx];
    if (idx >= n - 2) return soft(p, x, y, r, c, Math.min(1, k * 3) * 0.85);
    solid(p, x, y, r, H[Math.min(n - 1, idx + 2)]);
    if (r > 1.6 && ty > -0.99) solid(p, x + tx * r * 1.5, y + ty * r * 1.5, r * 0.3, H[Math.min(n - 1, idx + 1)]);
    solid(p, x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) solid(p, x + tx * r * 0.9, y + ty * r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) solid(p, x - r * 0.28, y - r * 0.34, r * 0.36, H[Math.max(0, idx - 1)]);
    if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, glowK * k);
  }
  function lick(p, x, y, k, s, H) {
    const r = s * (0.4 + 0.6 * k);
    solid(p, x, y, r + 0.6, k > 0.5 ? H[5] : H[6]);
    if (k > 0.35) solid(p, x, y - 0.3, r * 0.6, k > 0.7 ? H[2] : H[4]);
  }
  var rampAt2 = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
  function smokePuff(p, x, y, k, size, col = 0, big = false, aMul = 1) {
    const age = 1 - k;
    const r = size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
    const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58) * aMul;
    const c = col ? mix(col, rampAt2(SMOKE_RAMP, age), age) : rampAt2(SMOKE_RAMP, age * 1.05);
    soft(p, x, y, r, c, a * 0.45);
    soft(p, x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
    if (age < 0.5) soft(p, x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
  }
  function ember(p, x, y, k, size, cols, ph) {
    if (k < 0.25 && Math.sin(ph) < 0) return;
    const c = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
    if (size >= 2) {
      const rim = k > 0.45 ? cols[2] : cols[3];
      p.px(x - 1, y, rim), p.px(x + 1, y, rim), p.px(x, y - 1, rim), p.px(x, y + 1, rim);
      p.px(x, y, c);
      p.glow(x, y, 8, c, 0.4 * k);
      return;
    }
    p.px(x, y, c);
    if (size > 1.4) p.px(x, y + 1, cols[3]);
    p.glow(x, y, 3 + size, c, 0.35 * k);
  }
  function spark(p, x, y, vx, vy, k, cols) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(9, 1 + sp * 0.022);
    const head3 = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
    p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head3 : cols[cols.length - 1]);
    p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head3);
    p.glow(x, y, 3, head3, 0.45 * k);
  }
  function along2(x, v, a, k, t) {
    if (k <= 0) return [x + v * t + 0.5 * a * t * t, v + a * t];
    const e = Math.exp(-k * t), vt = a / k;
    return [x + vt * t + (v - vt) * (1 - e) / k, vt + (v - vt) * e];
  }
  function drift(x, y, vx, vy, t, ax, ay, kx, ky) {
    const X = along2(x, vx, ax, kx, t), Y = along2(y, vy, ay, ky, t);
    return [X[0], Y[0], X[1], Y[1]];
  }
  function floorLight(p, x, y, rx, ry, c, k) {
    if (k <= 4e-3 || rx < 1 || ry < 0.5) return;
    p.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
      const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
      if (d >= 1) return;
      const f = 1 - Math.sqrt(d);
      out.l = c;
      out.k = f * f * k;
    });
  }
  function simDraw(p, ps, H, layer) {
    const all = ps.list, rest = [], fire = [];
    for (const q of all) (q.k === P.FIRE ? fire : rest).push(q);
    const puffs = (back) => {
      for (const q of fire) if (q.delay <= 0 && !!(q.flag & PF.BACK) === back) firePuff2(p, q.x, q.y, q.life / q.max, q.size, q.seed % 1, H);
    };
    ps.list = rest;
    if (layer !== "front") ps.draw(p, "back"), puffs(true);
    if (layer !== "back") puffs(false), ps.draw(p, "front");
    ps.list = all;
  }
  var SMOKE1 = hex("#5b5566");
  function burn(p, t, T, o) {
    const { H, D: D10, NL: NL3, S } = o, HC = o.height, X = o.x ?? 0, Y = o.y ?? 0, W3 = o.spread ?? 6, G7 = o.glow ?? 1;
    const N3 = (rate, seed = 0, off = 0) => NL3(t, rate, seed, off);
    const fla = (tt) => 0.74 + 0.16 * NL3(tt, 7.3, S + 1) + 0.1 * NL3(tt, 19, S + 2), fl = fla(t);
    const SMOKE = mix(SMOKE1, H[6], 0.25), EMB = [H[1], H[2], H[4], H[6]], GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25);
    const R4 = rng(S, 77), count = (rate) => Math.round(rate * D10);
    const TT = T.map(([dx, dy, h, w, back], i) => ({ dx: dx + R4.range(-0.3, 0.3), y: dy, h: 2 + HC * h * R4.range(0.92, 1.08), w: w * R4.range(0.92, 1.08), back, env: h, n: (S * 7 + i) * 13 }));
    const lean = (tt) => NL3(tt, 0.67, S + 90) * (o.lean ?? 0.1);
    const height = (i, tt) => {
      const { h, n } = TT[i], leap = Math.max(0, NL3(tt, 2.6, n + 70) - 0.55) * 1.4;
      return (h + 0.25 * h * NL3(tt, 3.3, n) + h * leap) * (0.9 + 0.1 * fla(tt));
    };
    const sweep2 = (i, tt, h) => NL3(tt, 2.2, TT[i].n + 40) * (1 + h * 0.08) + lean(tt) * h * 0.9 - clamp(TT[i].dx * 0.3, -2.5, 2.5);
    const tip = (i, tt) => {
      const h = height(i, tt);
      return [X + TT[i].dx + sweep2(i, tt, h) * 0.85, Y + TT[i].y - h * 0.88 + 3, h];
    };
    const tongueAt = (i) => {
      const { dx, y, w, n, back } = TT[i], h = height(i, t);
      flameTongue(p, X + dx, Y + y, h, w, sweep2(i, t, h), N3, n, H, back ? BACK_LAYERS : w > 2.2 ? BIG_LAYERS : LAYERS2, 0.5, 1.1 + h * 0.04);
    };
    looped(t, D10, count(o.smoke ?? 12), S + 300, (r) => ({ x: r.range(-W3, W3) * 0.7, y: -HC * 0.8 - r.range(0, 6), vx: r.range(-2, 2), vy: -r.range(10, 17), life: r.range(...o.smokeLife ?? [1.6, 2.6]), s: r.range(0.7, 1.1) * (o.smokeSize ?? 3) }), (q, age) => {
      const [x, y] = drift(q.x, q.y, q.vx, q.vy, age, o.wind ?? 3, -20, 1.6, 1);
      smokePuff(p, X + x + NL3(t - age, 0.8, S + 60) * (1.5 + 2.5 * age), Y + y, 1 - age / q.life, q.s, SMOKE);
    });
    const puffs = [];
    looped(t, D10, TT.length * count(o.puffs ?? 8), S + 200, (r, j) => {
      const i = j % TT.length, fire = r.range(0.14, 0.3), smokes = r.chance(0.45);
      return { i, fire, smokes, sl: r.range(0.8, 1.4), ox: r.range(-1, 1), oy: r.range(0, 4), vx: r.range(-4, 4), vy: -r.range(15, 30), s: r.range(0.8, 1.6) * (0.8 + 0.6 * TT[i].env), f: r.next(), life: fire + (smokes ? 1.4 : 0) };
    }, (q, age) => {
      const [tx, ty] = tip(q.i, t - age);
      const [x, y, vx, vy] = drift(tx + q.ox, ty + q.oy, q.vx, q.vy, Math.min(age, q.fire), 0, -95, 5, 3.2);
      if (age < q.fire) return puffs.push([x, y, 1 - age / q.fire, q.s, q.f]);
      if (age - q.fire > q.sl) return;
      const [sx, sy] = drift(x, y, vx * 0.6, vy * 0.6 - 6, age - q.fire, o.wind ?? 3, -16, 1.6, 1.2);
      smokePuff(p, sx, sy, 1 - (age - q.fire) / q.sl, q.s * 0.7, 0);
    });
    for (let i = 0; i < TT.length; i++) if (TT[i].back) tongueAt(i);
    for (let i = 0; i < TT.length; i++) if (!TT[i].back) tongueAt(i);
    o.mid?.(fl);
    looped(t, D10, TT.length * count(o.licks ?? 4), S + 220, (r, j) => ({ i: j % TT.length, vx: r.range(-3, 3), vy: -r.range(12, 22), s: r.range(0.9, 1.6) * (0.8 + 0.5 * TT[j % TT.length].env), life: 0.26 }), (q, age) => {
      const [tx, ty] = tip(q.i, t - age);
      lick(p, tx + q.vx * age, ty - 2 + q.vy * age, 1 - age / q.life, q.s, H);
    });
    for (const [x, y, k, s, f] of puffs) firePuff2(p, x, y, k, s, f, H);
    looped(t, D10, count(o.embers ?? 8), S + 500, (r) => ({ x: r.range(-W3, W3), y: -r.range(HC * 0.3, HC * 0.8), vx: r.range(-15, 15), vy: -r.range(25, 60), life: r.range(1.1, 2.4), s: r.chance(0.15) ? 2 : r.range(1, 1.6), a: r.range(0, 6.3), b: r.range(0, 6.3) }), (q, age) => {
      const [x, y] = drift(q.x, q.y, q.vx, q.vy, age, 0, -30, 1.6, 1.6);
      ember(p, X + x + 7 * (Math.sin(age * 2.3 + q.a) - Math.sin(q.a)), Y + y + 2 * (Math.sin(age * 3 + q.b) - Math.sin(q.b)), 1 - age / q.life, q.s, EMB, age * 40 + q.a);
    });
    if (G7 > 0) {
      const R1 = o.glowR ?? 46, lx = X + lean(t) * 12;
      p.glow(lx, Y - HC * 0.35, R1 * 1.5, GLOW, 0.22 * fl * G7);
      p.glow(lx, Y - HC * 0.75, R1, GLOW, 0.34 * fl * G7);
      p.glow(X, Y - HC * 0.2, R1 * 0.32, H[2], 0.2 * fl * G7);
      p.glow(X, Y - 2, 8, H[0], 0.14 * fl * G7);
    }
    return { tip, fl };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/brazier.js
  var meta10 = {
    name: "Brazier",
    desc: "An iron bowl on a tripod heaped with glowing coals and a big roaring fire, sparks and embers streaming up off it, light on the iron and the floor.",
    tags: ["fire", "brazier", "prop", "light", "sparks", "ambient", "loop"],
    size: [112, 148],
    origin: [56, 136],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      iron: ["#0b0910", "#1c1924", "#302c3a", "#4c4658", "#78708a"],
      seed: 8
    }
  };
  var D6 = meta10.duration;
  var NL = noiseFor(D6);
  var RIM = -25;
  var RX = 15;
  var RY = 3;
  var TONGUES = [
    [-7, -1.5, 0.5, 2, 1],
    [7.2, -1.5, 0.55, 2, 1],
    [-3, -2.5, 0.84, 2.2, 1],
    [3.3, -2.5, 0.86, 2.2, 1],
    [-11.5, 0.5, 0.2, 1.5, 0],
    [11.5, 0.5, 0.22, 1.5, 0],
    [-8.3, 0, 0.34, 2, 0],
    [8.5, 0, 0.38, 2, 0],
    [-4.7, -0.5, 0.6, 2.8, 0],
    [4.9, -0.5, 0.64, 2.8, 0],
    [0, -1, 1, 3.6, 0]
  ];
  function stand(p, I, H, fl) {
    const leg = (x0, y0, x1, y1) => {
      p.line(x0, y0, x1, y1, I[0]);
      p.line(x0 + 1, y0, x1 + 1, y1, I[2]);
      p.line(x0 + 2, y0, x1 + 2, y1, I[0]);
    };
    p.ellipse(0, -9, 9, 1.8, (d) => d > 0.6 ? I[2] : 0);
    leg(-6, -17, -12, -1);
    leg(4, -17, 10, -1);
    p.rect(-14, -1, 5, 1, I[2]), p.rect(-15, 0, 6, 1, I[0]), p.px(-15, -1, I[3]);
    p.rect(9, -1, 5, 1, I[2]), p.rect(9, 0, 6, 1, I[0]), p.px(13, -1, I[3]);
    p.rect(-1, -16, 3, 15, I[0]);
    p.rect(0, -16, 1, 15, mix(I[3], H[4], 0.15 * fl));
    p.rect(-2, -1, 5, 1, I[2]), p.rect(-2, 0, 5, 1, I[0]);
    p.ellipse(0, -9, 9, 1.8, (d, a) => Math.sin(a) > 0 && d > 0.55 ? d > 0.85 ? I[0] : I[3] : 0);
  }
  function bowl(p, I, H, fl) {
    p.shade(-RX - 1, RIM - 1, RX + 1, RIM + 9, (x, y) => {
      const v = (y - RIM) / 9, hw = RX * Math.sqrt(Math.max(0, 1 - v * v * 0.9)) - (v > 0.5 ? (v - 0.5) * 6 : 0);
      if (Math.abs(x) > hw + 0.5 || y < RIM) return;
      if (Math.abs(x) > hw - 0.5 || v > 0.92) return I[0];
      if (y < RIM + 1) return mix(I[3], H[4], 0.5 * fl);
      if (y < RIM + 2) return I[2];
      if (y < RIM + 3) return Math.round(x) % 4 === 0 ? mix(I[4], H[4], 0.25 * fl) : I[0];
      return x < -RX * 0.45 ? I[2] : x < RX * 0.25 ? I[1] : I[0];
    });
  }
  function coals(p, I, H, t, S) {
    p.shade(-RX, RIM - 6, RX, RIM + 1, (x, y, out) => {
      const top = RIM - 1 - 4 * Math.max(0, 1 - (x / (RX - 1)) ** 2);
      if (y < top || y > RIM + 0.5 || Math.abs(x) > RX - 0.5) return;
      const lump = rand(Math.floor((x + Math.floor(y) * 1.5) / 3), Math.floor(y / 2), S + 20), edge = y < top + 1;
      if (rand(Math.floor(x), Math.floor(y), S + 21) < 0.16 || edge && lump < 0.3) return I[0];
      const g = (0.5 + 0.5 * Math.sin(t / D6 * Math.PI * 4 + lump * 40)) * (edge ? 0.7 : 1);
      out.k = 0.3 * g;
      return g > 0.72 ? H[2] : g > 0.5 ? H[3] : g > 0.3 ? H[4] : g > 0.15 ? H[5] : H[6];
    });
  }
  function draw6(p, t, o) {
    const F = fit(o.palette, 9), H = hotFirst(F), I = fit(o.iron, 5), S = o.seed;
    const fl = 0.74 + 0.16 * NL(t, 7.3, S + 1) + 0.1 * NL(t, 19, S + 2), GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25);
    const SPARKS = [H[1], H[2], H[4], H[5]], EMB = [H[1], H[2], H[4], H[6]];
    floorLight(p, 0, 0.5, 40, 7, GLOW, 0.32 * fl);
    stand(p, I, H, fl);
    p.ellipse(0, RIM, RX, RY, (d, a) => Math.sin(a) < 0 && d > 0.7 ? d > 0.88 ? I[0] : mix(I[3], H[4], 0.3 * fl) : 0);
    burn(p, t, TONGUES, {
      H,
      D: D6,
      NL,
      S,
      x: 0,
      y: RIM,
      height: 32,
      lean: 0.1,
      spread: 7,
      puffs: 8,
      licks: 4,
      smoke: 14,
      smokeSize: 3,
      smokeLife: [1.6, 2.4],
      embers: 10,
      glowR: 58,
      glow: 1.4,
      wind: 3,
      mid: () => {
        coals(p, I, H, t, S);
        bowl(p, I, H, fl);
      }
    });
    looped(t, D6, 60, S + 600, (r) => {
      const side = r.range(-1, 1);
      return { x: side * 8, y: RIM - r.range(4, 18), vx: side * r.range(10, 40), vy: -r.range(70, 150), life: r.range(0.7, 1.7), a: r.range(0, 6.3), w: r.range(1.8, 3.2), m: r.range(3, 8), big: r.chance(0.12) };
    }, (q, age) => {
      const [x, y, vx, vy] = drift(q.x, q.y, q.vx, q.vy, age, 0, -22, 1.9, 1.9), k = 1 - age / q.life;
      const wob = q.m * (Math.sin(age * q.w + q.a) - Math.sin(q.a)) * Math.min(1, age * 1.5), wv = q.m * q.w * Math.cos(age * q.w + q.a) * Math.min(1, age * 1.5);
      if (Math.hypot(vx + wv, vy) > 40) spark(p, x + wob, y, vx + wv, vy, k, SPARKS);
      else ember(p, x + wob, y, k, q.big ? 2 : 1, EMB, age * 40 + q.a);
    });
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/flame-pillar.js
  var flame_pillar_exports = {};
  __export(flame_pillar_exports, {
    create: () => create5,
    meta: () => meta11
  });
  var meta11 = {
    name: "Flame pillar",
    desc: "The floor cracks and glows, a column of fire erupts white-hot and roars, spewing embers and shedding flame, then collapses into rolling smoke.",
    tags: ["fire", "pillar", "eruption", "spell", "ground", "one-shot"],
    size: [184, 256],
    origin: [92, 232],
    duration: 5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      stone: "#4a3f69",
      height: 140,
      seed: 5
    }
  };
  var ERUPT = 0.55;
  var RISE2 = 0.12;
  var FALL = 1.95;
  var GONE2 = 2.45;
  var SOOT3 = hex("#0d0a12");
  var OUTLINE2 = hex("#1a1422");
  var WARM = rgb(255, 176, 96);
  function stone(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
  }
  function rock(p, b, st) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
    p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      const lit = dx * lx + dy * ly;
      out.c = d > r ? OUTLINE2 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
      out.a = fade;
    });
  }
  function create5(o) {
    const F = fit(o.palette, 9), H = hotFirst(F), HMAX = o.height, st = stone(o.stone), R4 = new Rng(o.seed), floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [H[1], H[2], H[4], H[5]] });
    const bits = new Bits({ ground: floor }), lights = new Lights();
    const GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25), S = o.seed * 13;
    const cracks3 = [];
    const crack = (x, y, a, len2, t0, w) => {
      const pts = [[x, y]];
      for (let d = 0; d < len2; d += 2) a += R4.range(-0.55, 0.55), x += Math.cos(a) * 2, y += Math.sin(a) * 0.76, pts.push([x, y]);
      cracks3.push({ pts, t0, grow: R4.range(0.22, 0.36), w });
      return pts;
    };
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + R4.range(-0.25, 0.25), pts = crack(R4.range(-1, 1), R4.range(-0.3, 0.3), a, R4.range(20, 40), R4.range(0, 0.16), 1);
      const j = 3 + R4.int(0, pts.length - 6);
      if (pts.length > 8) crack(pts[j][0], pts[j][1], a + R4.sign() * R4.range(0.5, 1), R4.range(6, 14), 0.18 + R4.range(0, 0.15), 0);
    }
    const strands = Array.from({ length: 7 }, (_, i) => ({ o: (rand(i, S, 1) - 0.5) * 1.4, w: 0.05 + rand(i, S, 2) * 0.06, f: 1 + rand(i, S, 3) * 2 }));
    let t = 0, erupted = false, fell = false;
    const height = (tt) => tt < ERUPT ? 0 : tt < ERUPT + RISE2 ? HMAX * ease.outCubic((tt - ERUPT) / RISE2) : tt < FALL ? HMAX * (1 + 0.05 * noise(tt * 3, S)) : HMAX * (1 - ease.inQuad(clamp((tt - FALL) / (GONE2 - FALL))));
    const width = (tt) => tt < ERUPT ? 0 : tt < FALL ? 12 * (1 + 0.45 * Math.exp(-(tt - ERUPT) * 7)) * (0.94 + 0.06 * noise(tt * 9, S + 1)) : 12 * (1 - smooth(FALL, GONE2, tt)) + 1.5 * (1 - smooth(GONE2 - 0.1, GONE2, tt));
    const heat2 = (tt) => smooth(0, ERUPT, tt) * 0.75 + 0.25 * smooth(ERUPT - 0.05, ERUPT + 0.1, tt) - smooth(GONE2 - 0.3, meta11.duration - 0.6, tt) * 1.05;
    function column(p) {
      const h = height(t), w0 = width(t);
      if (h < 1 || w0 < 0.3) return;
      if (t < FALL + 0.25) {
        const k = clamp(w0 / 12), NZ = (rate, seed, off) => noise(t * rate + off, seed);
        for (let i = 0; i < 5; i++) {
          const n = (S + i) * 17, dx = (i - 2) * w0 * 0.4, th = (12 + 12 * (0.5 + 0.5 * noise(t * 3.3 + i, n))) * k * (i === 2 ? 1.2 : i % 4 === 0 ? 0.6 : 0.9);
          flameTongue(p, dx + noise(t * 2, n + 2) * 1.5, -h + 12, th, 3.4 * k * (i % 4 === 0 ? 0.7 : 1), -dx * 0.3 + noise(t * 2.2, n + 1) * 3, NZ, n, H, LAYERS2);
        }
      }
      const lvlC = [H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7]];
      for (let y = 0; y >= -h; y--) {
        const v = -y / h, cx = noise(-y * 0.04 + t * 1.6, S + 2) * 1.6 * v;
        const foot = 1 + 0.7 * Math.max(0, 1 - -y / 12) ** 2, top = 1 - smooth(0.82, 1, v) * 0.7;
        const wl = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 3)) ** 1.5), wr = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 4)) ** 1.5);
        const pulse = (-y * 0.032 + t * 3.6) % 1 < 0.09 ? 1 : 0;
        for (let x = Math.floor(cx - wl * 1.15); x <= Math.ceil(cx + wr * 1.15); x++) {
          const dx = x + 0.5 - cx, q = Math.abs(dx) / (dx < 0 ? wl : wr);
          if (q > 1.15) continue;
          let lvl = q < 0.12 ? 0 : q < 0.26 ? 1 : q < 0.42 ? 2 : q < 0.56 ? 3 : q < 0.7 ? 4 : q < 0.84 ? 5 : q < 0.96 ? 6 : 7;
          for (const s of strands) if (Math.abs(dx / w0 - s.o - 0.06 * Math.sin(t * s.f * 3 + s.o * 9)) < s.w) lvl = Math.max(0, lvl - 1);
          lvl = Math.max(0, lvl - pulse);
          if (lvl === 7 && rand(x, y, Math.floor(t * 20)) < 0.5) continue;
          p.px(x, y, lvlC[lvl]);
        }
        if (y % 12 === 0) p.glow(cx, y, w0 * 2.4 + 8, GLOW, 0.28 * clamp(w0 / 12));
      }
      p.glow(0, -h * 0.45, 92, GLOW, 0.3 * clamp(w0 / 12));
    }
    function cracksDraw(p) {
      const k = heat2(t);
      if (k <= -0.05) return;
      for (const c of cracks3) {
        const n = Math.floor(c.pts.length * clamp((t - c.t0) / c.grow));
        for (let i = 1; i < n; i++) {
          const u = i / c.pts.length, hot = k * (1 - 0.45 * u), [x0, y0] = c.pts[i - 1], [x1, y1] = c.pts[i];
          if (hot < 0) {
            const a = 1 + hot * 3;
            if (a > 0) p.line(x0, y0, x1, y1, SOOT3, a);
            continue;
          }
          const col = hot > 0.85 ? H[1] : hot > 0.65 ? H[2] : hot > 0.45 ? H[4] : hot > 0.25 ? H[5] : hot > 0.1 ? H[6] : H[7];
          if (c.w && i < c.pts.length * 0.5 && hot > 0.2) p.line(x0, y0 + 1, x1, y1 + 1, hot > 0.6 ? H[5] : H[6]), p.line(x0, y0 - 1, x1, y1 - 1, H[7]);
          p.line(x0, y0, x1, y1, col);
          if (i % 2 === 0) p.glow(x1, y1, 5 + 7 * hot, GLOW, 0.3 * hot);
        }
      }
      if (k > 0) floorLight(p, 0, 0.5, 44, 8, GLOW, 0.35 * k);
    }
    return {
      update(dt) {
        t += dt;
        if (t < ERUPT && R4.chance(0.6 * dt * 60 * smooth(0.15, ERUPT, t))) ps.spawn(P.FIRE, R4.range(-5, 5), -1, R4.range(-6, 6), -R4.range(20, 45), R4.range(0.15, 0.3), 0, R4.range(1, 2.2));
        if (t < ERUPT && R4.chance(0.5 * dt * 60 * smooth(0, ERUPT, t))) {
          const c = R4.pick(cracks3), i = R4.int(0, Math.floor(c.pts.length * clamp((t - c.t0) / c.grow)) - 1);
          if (i >= 0) {
            const [x, y] = c.pts[i];
            if (R4.chance(0.5)) ps.spawn(P.FIRE, x, y - 1, R4.range(-5, 5), -R4.range(15, 35), R4.range(0.15, 0.3), 0, R4.range(0.8, 1.6));
            else ps.spawn(P.EMBER, x, y - 1, R4.range(-15, 15), -R4.range(30, 70), R4.range(0.5, 1), H[3], 1);
          }
        }
        if (!erupted && t >= ERUPT) {
          erupted = true;
          lights.add(0, -40, 90, WARM, 0.7, 0.6);
          lights.add(0, -8, 44, WHITE, 0.7, 0.1);
          for (let i = 0; i < 70; i++) {
            const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(100, 260);
            ps.spawn(P.SPARK, R4.range(-4, 4), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.25, 0.7));
          }
          for (let i = 0; i < 18; i++) bits.add({ kind: B.CHUNK, x: R4.range(-6, 6), y: -2, vx: R4.range(-110, 110), vy: -R4.range(150, 330), g: 1, drag: 0.4, bounce: 0.3, life: R4.range(1.6, 2.4), a: R4.range(0, TAU), va: R4.range(-16, 16), s: R4.int(1, 3) });
          for (let i = 0; i < 60; i++) {
            const a = -Math.PI / 2 + R4.range(-0.9, 0.9), sp = R4.range(80, 260);
            ps.spawn(P.GRIT, R4.range(-5, 5), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 1.8), R4.pick([st.light, st.body, st.body, st.shade]), R4.chance(0.4) ? 2 : 1);
          }
          for (let i = 0; i < 14; i++) {
            const s = R4.sign();
            ps.spawn(P.SMOKE, s * R4.range(2, 10), -R4.range(1, 4), s * R4.range(40, 110), -R4.range(2, 10), R4.range(1, 1.8), st.dust, R4.range(4, 7), R4.range(0, 0.06), PF.BIG);
          }
        }
        const h = height(t), w = width(t);
        if (t > ERUPT && t < GONE2 && h > 4) {
          if (R4.chance(0.9 * dt * 60)) {
            const s = R4.sign(), y = -R4.range(4, h * 0.9);
            ps.spawn(P.FIRE, s * w * R4.range(0.7, 1.1), y, s * R4.range(15, 40), -R4.range(30, 70), R4.range(0.25, 0.5), 0, R4.range(1.6, 3.2), 0, R4.chance(0.35) ? PF.SMOKES : 0);
          }
          if (R4.chance(0.7 * dt * 60)) ps.spawn(P.FIRE, R4.range(-w, w), -h + R4.range(0, 6), R4.range(-20, 20), -R4.range(30, 80), R4.range(0.35, 0.7), 0, R4.range(3, 5.5), 0, R4.chance(0.6) ? PF.SMOKES | (t < FALL - 0.3 ? PF.BIG : 0) : 0);
          if (t < FALL && R4.chance(0.5 * dt * 60)) ps.spawn(P.EMBER, R4.range(-w, w) * 0.6, -h + 4, R4.range(-60, 60), -R4.range(50, 110), R4.range(0.7, 1.3), H[3], R4.chance(0.2) ? 2 : 1);
        }
        if (t >= FALL && !fell) fell = true;
        if (fell && t < GONE2 - 0.1 && R4.chance(1.6 * dt * 60)) ps.spawn(P.FIRE, R4.range(-w - 2, w + 2), -h - R4.range(0, 8), R4.range(-30, 30), -R4.range(10, 50), R4.range(0.4, 0.75), 0, R4.range(3.5, 6.5), 0, PF.SMOKES);
        bits.update(dt);
        for (const b of bits.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 18), R4.range(0.3, 0.6), st.dust, R4.range(1.3, 2.6));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        cracksDraw(p);
        simDraw(p, ps, H, "back");
        const k = (t - ERUPT) / 0.45;
        if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) < 0);
      },
      draw(p) {
        column(p);
        for (const b of bits.list) rock(p, b, st);
        simDraw(p, ps, H, "front");
        const k = (t - ERUPT) / 0.45;
        if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) >= 0, k < 0.15);
        const f = (t - ERUPT) / 0.08;
        if (f > 0 && f < 1) {
          p.ellipse(0, -2, 16 * (1 - f * 0.3), 6, H[2]);
          p.ellipse(0, -3, 11 * (1 - f * 0.3), 4, f < 0.5 ? WHITE : H[1]);
        }
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/meteor.js
  var meteor_exports = {};
  __export(meteor_exports, {
    create: () => create6,
    meta: () => meta12
  });
  var meta12 = {
    name: "Meteor",
    desc: "A burning rock streaks in from the upper left in a comet of fire and smashes into the floor: a white flash, a fireball, rocks and brands thrown, a glowing crater that cools.",
    tags: ["fire", "meteor", "impact", "explosion", "spell", "debris", "one-shot"],
    size: [272, 232],
    origin: [150, 208],
    duration: 5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      stone: "#4a3f69",
      rock: ["#120e16", "#2a2230", "#463a4a", "#6a5a66"],
      seed: 9
    }
  };
  var HIT = 0.62;
  var FROM = [-112, -142];
  var SOOT4 = hex("#0d0a12");
  var SOOT22 = hex("#17121d");
  var OUTLINE3 = hex("#1a1422");
  var WARM2 = rgb(255, 176, 96);
  function stone2(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
  }
  function rock2(p, b, st) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
    p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      const lit = dx * lx + dy * ly;
      out.c = d > r ? OUTLINE3 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
      out.a = fade;
    });
  }
  function create6(o) {
    const F = fit(o.palette, 9), H = hotFirst(F), RK = fit(o.rock, 4), st = stone2(o.stone), R4 = new Rng(o.seed), floor = () => 0, S = o.seed * 11;
    let blazes;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [H[1], H[2], H[4], H[5]], onLand: (x, y) => blazes.add(x, y - 0.25, R4.range(0.9, 1.6), R4.range(0.5, 0.85)) });
    blazes = new Blazes(ps);
    const bits = new Bits({ ground: floor }), lights = new Lights(), GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25);
    const len2 = Math.hypot(FROM[0], FROM[1]), ux = -FROM[0] / len2, uy = -FROM[1] / len2;
    const pos = (tt) => {
      const k = ease.inQuad(clamp(tt / HIT)) * 0.35 + clamp(tt / HIT) * 0.65;
      return [FROM[0] * (1 - k), FROM[1] * (1 - k)];
    };
    let t = 0, hit = false, last = pos(0);
    const meteor = (p, x, y, R02, cool, alpha = 1) => {
      p.shade(x - R02 - 2, y - R02 - 2, x + R02 + 2, y + R02 + 2, (px, py, out) => {
        out.a = alpha;
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rr = R02 * (1 + 0.18 * noise(a * 2.2 + 3, S) + 0.1 * noise(a * 5, S + 1));
        if (d > rr + 1) return;
        if (d > rr) return OUTLINE3;
        const face = (dx * ux + dy * uy) / Math.max(1, d), heat2 = (1 - cool) * (face * 0.6 + 0.5 - d / rr * 0.25);
        if (heat2 > 0.62) return heat2 > 0.85 ? H[0] : heat2 > 0.74 ? H[1] : H[2];
        if (heat2 > 0.42) return H[4];
        const h = rand(Math.floor(px - x), Math.floor(py - y), S + 3);
        if (h < 0.22 * (1 - cool * 0.7)) return 1 - cool > 0.5 ? H[4] : H[6];
        return dx * -0.6 + dy * -0.8 > 0 ? RK[2] : d / rr > 0.6 ? RK[0] : RK[1];
      });
    };
    const crater2 = (p) => {
      if (t < HIT) return;
      const a = t - HIT, end = 1 - smooth(meta12.duration - 1, meta12.duration - 0.15, t), rx = 36 * Math.min(1, a / 0.08), ry = 6;
      for (let y = -1; y <= 3; y++)
        for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
          const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) continue;
          const k = rand(x * 31 + y, S + 5), T = Math.pow(clamp(1 - a / 2.6), 1.3) * (1.25 - d) - k * 0.35;
          if (T > 0.06) {
            const ramp2 = [H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7], H[8]], c = ramp2[Math.min(8, Math.floor((1 - Math.min(1, T)) * 8))];
            p.dot(x, y, c, end);
            if ((x & 3) === 0) p.glow(x + 0.5, y, 7, c, 0.2 * T * end);
          } else p.dot(x, y, d < 0.55 ? SOOT4 : SOOT22, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * end);
        }
      for (let x = -40; x <= 40; x++) {
        const e = Math.abs(x) / 40, hh = e < 0.7 ? 0 : Math.round(2.4 * Math.sin((e - 0.7) / 0.3 * Math.PI) * (0.6 + 0.4 * rand(x, S + 7)));
        for (let j = 0; j < hh; j++) p.dot(x, -1 - j, j === hh - 1 ? mix(st.light, H[4], 0.5 * clamp(1 - a / 2)) : st.shade, end);
        if (hh) p.dot(x, 0, OUTLINE3, end);
      }
    };
    return {
      update(dt) {
        t += dt;
        if (t < HIT) {
          const [x, y] = pos(t), vx = (x - last[0]) / dt, vy = (y - last[1]) / dt;
          last = [x, y];
          for (let i = 0; i < 3; i++) {
            if (!R4.chance(0.8 * dt * 60)) continue;
            ps.spawn(P.FIRE, x - ux * R4.range(2, 8) + R4.range(-3, 3), y - uy * R4.range(2, 8) + R4.range(-3, 3), vx * 0.15 + R4.range(-20, 20), vy * 0.15 + R4.range(-30, 10), R4.range(0.3, 0.6), 0, R4.range(3, 6), 0, R4.chance(0.65) ? PF.SMOKES | PF.BIG : 0);
          }
          if (R4.chance(0.6 * dt * 60)) ps.spawn(P.SPARK, x, y, vx * 0.35 + R4.range(-80, 80), vy * 0.35 + R4.range(-80, 40), R4.range(0.2, 0.5));
          if (R4.chance(0.3 * dt * 60)) ps.spawn(P.EMBER, x, y, vx * 0.1 + R4.range(-30, 30), vy * 0.1 + R4.range(-40, 0), R4.range(0.8, 1.6), H[3], R4.chance(0.2) ? 2 : 1);
        } else if (!hit) {
          hit = true;
          lights.add(0, -40, 100, WARM2, 0.95, 0.9);
          lights.add(0, -20, 46, WHITE, 0.9, 0.12);
          for (let i = 0; i < 34; i++) {
            const a = -Math.PI / 2 + R4.range(-1.3, 1.3) + 0.25, sp = R4.range(50, 210);
            ps.spawn(P.FIRE, R4.range(-6, 6), -R4.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp * 0.75 - 30, R4.range(0.5, 1.1), 0, R4.range(5, 9), 0, R4.chance(0.5) ? PF.SMOKES | PF.BIG : 0);
          }
          for (let i = 0; i < 9; i++) ps.spawn(P.FIRE, R4.range(-6, 6), -6, R4.range(-14, 14), -R4.range(130, 220), R4.range(0.8, 1.2), 0, R4.range(6, 8.5), R4.range(0, 0.12), PF.SMOKES | PF.BIG);
          for (let i = 0; i < 20; i++) {
            const a = R4.range(-Math.PI, 0), d = R4.range(4, 18);
            ps.spawn(P.SMOKE, Math.cos(a) * d, -R4.range(6, 24), Math.cos(a) * R4.range(10, 40), -R4.range(30, 110), R4.range(1.8, 2.8), 0, R4.range(8, 12), R4.range(0.15, 0.5), PF.BIG);
          }
          for (let i = 0; i < 16; i++) {
            const s = R4.sign();
            ps.spawn(P.SMOKE, s * R4.range(4, 18), -R4.range(1, 5), s * R4.range(60, 130) + 10, -R4.range(2, 12), R4.range(1.2, 2), st.dust, R4.range(5, 8), R4.range(0, 0.06), PF.BIG);
          }
          for (let i = 0; i < 90; i++) {
            const a = -Math.PI / 2 + R4.range(-1.3, 1.3) + 0.15, sp = R4.range(100, 300);
            ps.spawn(P.SPARK, 0, -4, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.7));
          }
          for (let i = 0; i < 36; i++) {
            const a = R4.range(0, TAU), sp = R4.range(40, 150);
            ps.spawn(P.EMBER, Math.cos(a) * 8, -8 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 70, R4.range(1.2, 2.6), H[3]);
          }
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + R4.range(-1, 1.05), sp = R4.range(130, 240);
            ps.spawn(P.BRAND, 0, -6, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.7, 1.3));
          }
          for (let i = 0; i < 28; i++)
            bits.add({ kind: B.CHUNK, x: R4.range(-8, 8), y: -3, vx: R4.range(-80, 110), vy: -R4.range(140, 340), g: 1, drag: 0.4, bounce: 0.3, life: R4.range(1.8, 2.8), a: R4.range(0, TAU), va: R4.range(-16, 16), s: R4.int(1, 3), ramp: [OUTLINE3, st.shade, st.body, st.light, mix(st.light, WHITE, 0.3)] });
          for (let i = 0; i < 80; i++) {
            const u = R4.range(-1, 1), a = -Math.PI / 2 + u * 0.7 + 0.15, sp = R4.range(90, 270) * (1 - 0.4 * Math.abs(u));
            ps.spawn(P.GRIT, u * 6, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1.2, 2.2), R4.pick([st.light, st.body, st.body, st.shade]), R4.chance(0.45) ? 2 : 1);
          }
        }
        bits.update(dt);
        for (const b of bits.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 18), R4.range(0.3, 0.6), st.dust, R4.range(1.3, 2.6));
          }
        blazes.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        crater2(p);
        simDraw(p, ps, H, "back");
        blazes.drawBack(p);
        const k = (t - HIT) / 0.5;
        if (k > 0 && k < 1) band(p, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) < 0);
      },
      draw(p) {
        const k = (t - HIT) / 0.5;
        if (k > 0 && k < 1) band(p, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H[4], H[1]], (g) => Math.sin(g) >= 0, k < 0.12);
        for (const b of bits.list) rock2(p, b, st);
        if (t < HIT) {
          const [x, y] = pos(t), NZ = (rate, seed = 0, off = 0) => noise(t * rate + off, seed);
          floorLight(p, 0, 0.5, 30 + 40 * (t / HIT), 7, GLOW, 0.5 * (t / HIT) ** 2);
          [[36, 7, 0], [26, 7.5, -2.5], [26, 7.5, 2.5], [16, 8, 0]].forEach(([L, w, off], i) => {
            const n = (S + i) * 13;
            flameBlade(p, x - uy * off, y + ux * off, -ux, -uy, L * (0.85 + 0.25 * NZ(5, n)), w, NZ(3, n + 3) * 3, NZ, n, H, LAYERS2, 0.5, 1.6);
          });
          meteor(p, x, y, 6.5, 0);
          p.glow(x, y, 46, GLOW, 0.55);
          p.glow(x, y, 12, H[1], 0.4);
        } else {
          const a = t - HIT, cool = clamp(a / 2.8), end = 1 - smooth(meta12.duration - 1.1, meta12.duration - 0.2, t);
          if (end > 0) {
            meteor(p, 0, 0, 5.5, cool, end);
            p.glow(0, -2, 22, GLOW, 0.4 * (1 - cool) * end);
          }
        }
        simDraw(p, ps, H, "front");
        const f = (t - HIT) / 0.08;
        if (f > 0 && f < 1) {
          p.circle(0, -6, 11 * (1 - f * 0.3) + 1.5, H[3]);
          p.circle(0, -6, 11 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]);
          p.circle(0, -6, 7 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]);
        }
        const fr = (t - HIT) / 0.24;
        if (fr > 0 && fr < 1) flare(p, 0, -6, 44 * Math.pow(1 - fr, 1.4), 1 - fr, [H[6], H[4], H[2], H[1]]);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/fire/torch.js
  var torch_exports = {};
  __export(torch_exports, {
    draw: () => draw7,
    meta: () => meta13
  });
  var meta13 = {
    name: "Torch",
    desc: "A wall torch on an iron bracket: a licking flame leaping off a pitch-soaked wrap, licks and puffs torn off its tips, smoke, embers, a flickering light on the wall.",
    tags: ["fire", "torch", "prop", "light", "wall", "dungeon", "loop"],
    size: [72, 120],
    origin: [36, 94],
    duration: 2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      wood: ["#0e080a", "#24130f", "#3b2216", "#5a3520", "#8a5a34", "#b9884f"],
      iron: ["#0d0b12", "#1e1b26", "#363242", "#5b5566", "#8a8396"],
      seed: 4
    }
  };
  var D7 = meta13.duration;
  var NL2 = noiseFor(D7);
  var BASE = -16;
  var TONGUES2 = [
    [-1.9, -1, 0.74, 2, 1],
    [2.1, -1, 0.7, 2, 1],
    [-3.4, 0.5, 0.42, 1.6, 0],
    [3.6, 0.5, 0.46, 1.6, 0],
    [0, 0, 1, 2.9, 0]
  ];
  function plate(p, I, H, fl) {
    p.shade(-5.5, -5.5, 5.5, 11.5, (x, y) => {
      if (x < -5 || x > 5 || y < -5 || y > 11) return I[0];
      const rv = Math.abs(x) < 0.6 && (Math.abs(y + 3.5) < 0.6 || Math.abs(y - 9.5) < 0.6);
      if (rv) return mix(I[4], H[3], 0.35 * fl);
      if (y < -4 || x < -4) return mix(I[3], H[4], 0.3 * fl);
      if (y > 10 || x > 4) return I[1];
      return y < 2 ? I[2] : I[1];
    });
  }
  function handle(p, W3) {
    p.shade(-3, -12, 3, 15, (x, y) => {
      const half = 1.3 + clamp((14 - y) / 26) * 0.9;
      if (Math.abs(x) > half + 0.5 || y > 14.5) return;
      if (Math.abs(x) > half - 0.5 || y > 13.5) return W3[0];
      const g = rand(Math.floor(y / 3), Math.round(x), 9);
      return x < -0.3 ? g < 0.3 ? W3[2] : W3[4] : g < 0.4 ? W3[1] : W3[2];
    });
  }
  function ring(p, I, H, fl) {
    p.rect(-3, -2, 7, 4, I[0]);
    p.rect(-2, -1, 5, 1, mix(I[4], H[3], 0.3 * fl));
    p.rect(-2, 0, 5, 1, I[2]);
  }
  function wrap3(p, W3, I, H, t) {
    p.shade(-6, BASE - 2, 6, -9, (x, y, out) => {
      const v = (y - (BASE - 1.5)) / 7.5, half = 4.6 - v * 1.9;
      if (Math.abs(x) > half + 0.5 || y < BASE - 1.5 || y > -9.5) return;
      if (Math.abs(x) > half - 0.5 || y > -10.5) return W3[0];
      const cord = Math.floor(y - x * 0.6 + 40) % 3 === 0, h = rand(Math.floor(x), Math.floor(y), 31);
      if (v < 0.45) {
        if (h < 0.42) {
          const g = 0.5 + 0.5 * Math.sin(t / D7 * Math.PI * 4 + h * 40);
          out.k = 0.3 * g;
          return g > 0.66 ? H[2] : g > 0.33 ? H[4] : H[5];
        }
        return h < 0.75 ? W3[0] : W3[1];
      }
      if (cord) return I[2];
      return x < -1 ? W3[3] : x < 1.5 ? W3[2] : W3[1];
    });
  }
  function draw7(p, t, o) {
    const F = fit(o.palette, 9), H = hotFirst(F), W3 = fit(o.wood, 6), I = fit(o.iron, 5), S = o.seed;
    const fl0 = 0.74 + 0.16 * NL2(t, 7.3, S + 1) + 0.1 * NL2(t, 19, S + 2);
    plate(p, I, H, fl0);
    handle(p, W3);
    ring(p, I, H, fl0);
    burn(p, t, TONGUES2, {
      H,
      D: D7,
      NL: NL2,
      S,
      x: 0,
      y: BASE,
      height: 20,
      lean: 0.12,
      spread: 4,
      puffs: 10,
      licks: 5,
      smoke: 7,
      smokeSize: 2.3,
      smokeLife: [1.3, 2.1],
      embers: 7,
      glowR: 48,
      glow: 1.25,
      wind: 2,
      mid: () => wrap3(p, W3, I, H, t)
    });
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/holy/holy-pillar.js
  var holy_pillar_exports = {};
  __export(holy_pillar_exports, {
    create: () => create7,
    meta: () => meta14
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/holy/_lib.js
  var GOLD = ["#3b1d2a", "#7a3a2c", "#c4652e", "#f0a040", "#ffd25e", "#fff0a0", "#fffbe0", "#ffffff"];
  function oval(p, cx, cy, rx, ry, c, a = 1, keep2 = null) {
    if (rx < 0.5) return;
    const n = Math.ceil(Math.max(rx, ry) * TAU * 1.5) + 6, fc = typeof c === "function", fa = typeof a === "function";
    for (let j = 0; j < n; j++) {
      const g = j / n * TAU;
      if (keep2 && !keep2(g)) continue;
      p.dot(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, fc ? c(g) : c, fa ? a(g) : a);
    }
  }
  function feather(p, x, y, ang, len2, wid, R4, a = 1, side = 1, hot = 0, quill = 0.02) {
    if (len2 < 1.5 || a <= 0.02) return;
    const n = R4.length, ca = Math.cos(ang), sa = Math.sin(ang), x1 = x + ca * len2, y1 = y + sa * len2, pad = wid + 1.2, h = hot > 0.5;
    const edge = h ? R4[n - 3] : R4[n - 5], lead = h ? WHITE : R4[n - 2], B2 = h ? [WHITE, WHITE, R4[n - 2]] : [R4[n - 2], R4[n - 3], R4[n - 4]];
    p.each(Math.min(x, x1) - pad, Math.min(y, y1) - pad, Math.max(x, x1) + pad, Math.max(y, y1) + pad, (px, py, sx, sy) => {
      const dx = px - x, dy = py - y, u = (dx * ca + dy * sa) / len2;
      if (u < 0 || u > 1.05) return;
      const v = (-dx * sa + dy * ca) * side, av = Math.abs(v);
      const w = wid * Math.sqrt(clamp((u - quill) / 0.22)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.55) / 0.47), 2)));
      const lim = v < 0 ? w * 0.42 : w, fade = u < 0.72 ? 1 : 1 - (u - 0.72) * 1.6;
      if (av < 0.5 && u < 0.9) return p.put(sx, sy, u < 0.5 ? WHITE : B2[0], a);
      if (av > lim + 0.05 || w < 0.5) return;
      if (lim - av < 1) return v > 0 ? p.put(sx, sy, u > 0.85 ? B2[2] : edge, a * fade) : p.put(sx, sy, lead, a);
      if (u < 0.72) return p.put(sx, sy, u < 0.38 ? B2[0] : B2[1], a);
      p.blendPx(sx, sy, B2[2], a * fade);
    });
  }
  var Feathers = class {
    constructor(rng2, floor = 0) {
      this.R = rng2;
      this.floor = floor;
      this.list = [];
    }
    add(f) {
      const R4 = this.R;
      this.list.push({ vx: 0, vy: 0, a: 0, len: 7, wid: 2, delay: 0, back: false, side: R4.sign(), ph: R4.range(0, TAU), w: R4.range(3.2, 4.6), amp: R4.range(6, 11), sink: R4.range(14, 24), va: R4.range(-9, 9), tilt: R4.range(-0.35, 0.35), ...f, max: f.life, age: 0, landed: false });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const f = this.list[i];
        if (f.delay > 0) {
          f.delay -= dt;
          continue;
        }
        if ((f.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        f.age += dt;
        if (f.landed) {
          f.a += (Math.round(f.a / Math.PI) * Math.PI - f.a) * Math.min(1, dt * 10);
          continue;
        }
        f.vx -= f.vx * 3.4 * dt;
        f.vy -= f.vy * 3.4 * dt;
        const s = smooth(0.1, 0.6, f.age), ph = f.age * f.w + f.ph, c = Math.cos(ph);
        f.x += (f.vx + Math.sin(ph) * f.amp * s * 0.9) * dt;
        f.y += (f.vy + f.sink * s * (c * c * 1.5 - 0.2)) * dt;
        const rest = Math.round(f.a / Math.PI) * Math.PI + f.tilt + Math.sin(ph) * 0.6;
        f.a += f.va * dt * (1 - s) + (rest - f.a) * Math.min(1, dt * 5 * s);
        if (f.y >= this.floor - 0.5) {
          f.y = this.floor - 0.5;
          f.landed = true;
          f.life = Math.min(f.life, 0.6);
        }
      }
    }
    draw(p, R4, layer) {
      for (const f of this.list) {
        if (f.delay > 0 || layer && (f.back ? "back" : "front") !== layer) continue;
        const k = f.life / f.max, a = Math.min(1, f.life / 0.45, f.age / 0.06), ca = Math.cos(f.a), sa = Math.sin(f.a);
        feather(p, f.x - ca * f.len / 2, f.y - sa * f.len / 2, f.a, f.len, f.wid, R4, a, f.side, f.age < 0.06 ? 1 : 0, 0.2);
        p.glow(f.x, f.y, 4 + f.len * 0.5, R4[R4.length - 3], 0.22 * a * (0.4 + 0.6 * k));
      }
    }
  };

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/holy/holy-pillar.js
  var meta14 = {
    name: "Holy pillar",
    desc: "Light breaks through from above: a sun opens at the top and a fan of shafts converges on the mark, pulsing, while a sigil burns on the floor; then the fan folds shut.",
    tags: ["holy", "pillar", "light", "rays", "aoe", "sigil", "ground", "one-shot"],
    size: [192, 232],
    origin: [96, 204],
    duration: 3.5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: GOLD, shafts: 7, seed: 3 }
  };
  var TOP2 = -204;
  var PY = -1;
  var SUN = TOP2 + 38;
  var SY2 = 0.24;
  var RX2 = 26;
  var OPEN = 0.3;
  var HIT2 = 0.66;
  var FOLD = 2.05;
  var SHUT = 2.45;
  var LIFT = 2.75;
  var frac = (x) => x - Math.floor(x);
  function create7(o) {
    const C = fit(o.palette, 8), N3 = Math.max(3, o.shafts | 0), R4 = new Rng(o.seed), mid = (N3 - 1) / 2;
    const WING = [C[2], C[3], C[4], C[5], C[6], WHITE];
    const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
    const lights = new Lights(), feathers = new Feathers(R4, 0);
    const shafts = Array.from({ length: N3 }, (_, i) => {
      const off = i - mid, far = Math.abs(off) / mid;
      return { th: off * (0.4 / mid) + R4.range(-0.02, 0.02), spread: R4.range(0.05, 0.085) * (1 - far * 0.25), b: (1 - far * 0.35) * R4.range(0.8, 1), ph: R4.range(0, 1), far };
    });
    const motes = Array.from({ length: 72 }, () => ({ x: R4.range(-80, 80), y: R4.range(0, 1), v: R4.range(7, 18), amp: R4.range(0.5, 2.5), f: R4.range(0.6, 1.5), ph: R4.range(0, TAU) }));
    for (let i = 0; i < 6; i++)
      feathers.add({ x: R4.range(-46, 46), y: R4.range(-150, -100), vx: R4.range(-8, 8), vy: R4.range(0, 8), a: R4.range(-0.4, 0.4), len: R4.range(7, 9), wid: R4.range(1.9, 2.3), life: R4.range(1.4, 1.7), sink: R4.range(26, 36), back: i % 3 === 0, delay: HIT2 + 0.1 + i * 0.16 + R4.range(0, 0.08) });
    const DMAX = PY - TOP2, row = new Float32Array(192), core = new Uint8Array(192);
    let t = 0, hit = false, shut = false, glinted = false;
    const angle = (s, tt) => {
      const st = s.far * 0.1, open = ease.outBack(seg(tt, OPEN + st, OPEN + st + 0.42), 1.5), fold2 = ease.inOutCubic(seg(tt, FOLD - s.far * 0.1, SHUT));
      return s.th * open * (1 - fold2);
    };
    const frontD = (s, tt) => DMAX * (1 - ease.inQuad(seg(tt, OPEN + s.far * 0.06, HIT2 + s.far * 0.06)));
    const liftD = (tt) => DMAX * ease.inQuad(seg(tt, SHUT + 0.05, LIFT));
    const fade = (tt) => smooth(OPEN, OPEN + 0.1, tt) * (1 - smooth(LIFT - 0.05, LIFT + 0.05, tt));
    const width = (s, d, tt) => (1.4 + d * s.spread) * lerp(1, 0.25, smooth(SHUT, LIFT, tt));
    const pulse = (s, d, tt) => {
      if (tt < HIT2 || tt > SHUT) return 1;
      const D10 = DMAX * (1 - frac((tt - HIT2) / 0.6 + s.ph));
      return 1 + 0.9 * Math.exp(-(((d - D10) / 12) ** 2));
    };
    const lightAt = (x, y) => {
      const dy = PY - y;
      if (dy <= 0) return 0;
      let I = 0;
      for (const s of shafts) {
        const a = angle(s, t), d = dy / Math.cos(a), xc = Math.tan(a) * dy, hw = width(s, d, t) / 2 / Math.cos(a);
        if (d < liftD(t) || d < frontD(s, t)) continue;
        const v = (x - xc) / hw;
        if (Math.abs(v) < 1) I += (1 - v * v) * s.b;
      }
      return I * fade(t);
    };
    function fan(p) {
      const k = fade(t);
      if (k <= 0) return;
      const lift2 = liftD(t);
      for (let y = Math.ceil(TOP2); y < PY; y++) {
        const dy = PY - (y + 0.5);
        row.fill(0);
        core.fill(0);
        let any = false;
        for (const s of shafts) {
          const a = angle(s, t), ca = Math.cos(a), d = dy / ca;
          if (d < lift2 || d < frontD(s, t) - 6) continue;
          const xc = Math.tan(a) * dy, hw = width(s, d, t) / 2 / ca, soft2 = smooth(frontD(s, t) - 6, frontD(s, t) + 4, d) * smooth(lift2, lift2 + 6, d);
          const I0 = s.b * pulse(s, d, t) * soft2 * k;
          for (let x = Math.floor(xc - hw); x <= Math.ceil(xc + hw); x++) {
            const v = (x + 0.5 - xc) / hw, i = x + 96;
            if (i < 0 || i >= 192 || Math.abs(v) >= 1) continue;
            row[i] += I0 * Math.pow(1 - v * v, 1.3);
            any = true;
          }
          const ci = Math.round(xc - 0.5) + 96;
          if (ci >= 0 && ci < 192) core[ci] = Math.max(core[ci], Math.min(255, I0 * 200));
        }
        if (!any) continue;
        for (let i = 0; i < 192; i++) {
          const I = row[i];
          if (I < 0.02) continue;
          const x = i - 96;
          p.blend(x, y, C[6], Math.min(0.6, I * 0.38));
          p.light(x, y, C[4], Math.min(0.9, I * 0.32));
          if (core[i]) p.dot(x, y, core[i] > 150 ? WHITE : C[6], Math.min(1, core[i] / 180));
        }
      }
      if (t > HIT2 - 0.05) p.glow(0, PY - 3, 20, C[5], 0.5 * k);
    }
    function sun(p) {
      const r = 15 * ease.outBack(seg(t, 0.02, 0.45), 1.8) * (1 - ease.inBack(seg(t, SHUT, LIFT + 0.1), 1.5));
      if (r > 0.5) {
        const spin = t * 0.6;
        p.glow(0, SUN, Math.min(32, r * 3), C[4], 0.5);
        p.glow(0, SUN, r * 1.4, WHITE, 0.35);
        p.circle(0, SUN, r * 0.45, WHITE);
        oval(p, 0, SUN, r * 0.62, r * 0.62, C[6], 1);
        oval(p, 0, SUN, r, r, (g) => Math.sin(g * 6 + spin * 4) > 0.5 ? WHITE : C[5], 1);
        for (let j = 0; j < 16; j++) {
          const g = spin + j * TAU / 16, l = j % 2 ? 3 : 6;
          p.line(Math.cos(g) * (r + 2), SUN + Math.sin(g) * (r + 2), Math.cos(g) * (r + 2 + l), SUN + Math.sin(g) * (r + 2 + l), (u) => u < 0.4 ? C[6] : C[4], (u) => 1.1 - u);
        }
      }
      if (t > LIFT && t < LIFT + 0.3) sparkle(p, 0, SUN, 10 * (1 - (t - LIFT) / 0.3), WHITE, C[5], 0.6);
    }
    function sigil2(p, back) {
      if (t < HIT2) return;
      const u = seg(t, HIT2, HIT2 + 0.2), heat2 = 1 - smooth(SHUT, SHUT + 0.8, t), out = 1 - smooth(SHUT + 0.4, SHUT + 1, t);
      if (out <= 0) return;
      const keep2 = back ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      const burnt = (g) => Math.abs(((g - Math.PI / 2 + Math.PI) % TAU + TAU) % TAU - Math.PI) <= u * Math.PI + 0.01;
      const col = (g, hot) => {
        if (!burnt(g)) return 0;
        const flick = rand(Math.round(g * 40), Math.floor(t * 20)) < 0.18;
        return t < HIT2 + 0.08 || flick && heat2 > 0.4 ? WHITE : heat2 > 0.6 ? hot ? C[6] : C[5] : heat2 > 0.3 ? C[4] : heat2 > 0.1 ? C[3] : C[2];
      };
      oval(p, 0, 0, RX2, RX2 * SY2, (g) => col(g, true), out, (g) => keep2(g) && burnt(g));
      oval(p, 0, 0, RX2 * 0.72, RX2 * 0.72 * SY2, (g) => col(g, false), out, (g) => keep2(g) && burnt(g));
      for (let j = 0; j < 12; j++) {
        const g = t * 0.35 + j * TAU / 12;
        if (!keep2(g) || !burnt(g)) continue;
        const c = col(g, j % 2 === 0), r0 = RX2 * 0.78, r1 = RX2 * (j % 3 === 0 ? 0.95 : 0.88);
        if (c) p.line(Math.cos(g) * r0, Math.sin(g) * r0 * SY2, Math.cos(g) * r1, Math.sin(g) * r1 * SY2, c, out);
      }
      if (!back) {
        for (let i = -2; i <= 2; i++) p.glow(i * RX2 * 0.45, -2, 16, C[4], (0.34 - Math.abs(i) * 0.05) * out * (0.5 + 0.5 * heat2));
        p.glow(0, -1, 10, WHITE, 0.3 * heat2 * out);
      }
    }
    return {
      update(dt) {
        t += dt;
        if (t < OPEN + 0.1 && R4.chance(0.5)) {
          const a = R4.range(0, TAU), D10 = R4.range(22, 34), x = Math.cos(a) * D10, y = SUN + Math.sin(a) * D10, T = R4.range(0.18, 0.28), v = (D10 - 10) * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, x, y, -x / D10 * v, (SUN - y) / D10 * v, T, R4.chance(0.5) ? C[6] : C[5]);
        }
        if (!hit && t >= HIT2) {
          hit = true;
          lights.add(0, -30, 64, C[5], 0.85, 0.5);
          lights.add(0, -6, 30, WHITE, 0.8, 0.12);
          for (let i = 0; i < 26; i++) {
            const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 190);
            ps.spawn(P.SPARK, R4.range(-3, 3), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.25, 0.6));
          }
        }
        if (t > HIT2 && t < SHUT + 0.1 && R4.chance(0.35)) {
          const g = R4.range(0, TAU), r = RX2 * (R4.chance(0.5) ? 1 : 0.72);
          ps.spawn(P.EMBER, Math.cos(g) * r, Math.sin(g) * r * SY2 - 1, R4.range(-6, 6), -R4.range(12, 30), R4.range(0.5, 0.8), C[5], 1, 0, Math.sin(g) < 0 ? 4 : 0);
        }
        if (t > HIT2 && t < FOLD && R4.chance(0.05)) ps.spawn(P.STAR, R4.range(-1, 1) * 40, -R4.range(20, 160), 0, R4.range(2, 8), R4.range(0.3, 0.6), R4.chance(0.5) ? WHITE : C[6], R4.range(0.8, 1.8));
        if (!shut && t >= SHUT) {
          shut = true;
          lights.add(0, -60, 70, C[5], 0.7, 0.35);
          for (let i = 0; i < 12; i++) ps.spawn(P.STAR, R4.range(-4, 4), -R4.range(10, 170), R4.range(-25, 25), R4.range(-10, 10), R4.range(0.4, 0.8), R4.chance(0.5) ? WHITE : C[6], R4.range(0.8, 2));
        }
        if (!glinted && t >= LIFT) {
          glinted = true;
          lights.add(0, SUN, 40, WHITE, 0.6, 0.2);
        }
        ps.update(dt);
        feathers.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        fan(p);
        sigil2(p, true);
        feathers.draw(p, WING, "back");
        ps.draw(p, "back");
      },
      draw(p) {
        sigil2(p, false);
        for (const m of motes) {
          const y = TOP2 + ((m.y * DMAX + t * m.v) % DMAX + DMAX) % DMAX, x = m.x + Math.sin(t * m.f + m.ph) * m.amp, I = lightAt(x, y);
          if (I < 0.2) continue;
          p.dot(x, y, I > 0.7 ? WHITE : C[6], Math.min(1, I * 1.3));
          p.light(x, y, C[5], 0.4 * Math.min(1, I));
        }
        sun(p);
        if (t > HIT2 - 0.02 && t < HIT2 + 0.25) sparkle(p, 0, PY - 2, 12 * (1 - (t - HIT2) / 0.25), WHITE, C[5], 0.7);
        if (t > SHUT && t < SHUT + 0.2) sparkle(p, 0, PY - 2, 8 * (1 - (t - SHUT) / 0.2), WHITE, C[5], 0.5);
        feathers.draw(p, WING, "front");
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/ice/frost-nova.js
  var frost_nova_exports = {};
  __export(frost_nova_exports, {
    act: () => act,
    create: () => create8,
    meta: () => meta15
  });
  var meta15 = {
    name: "Frost nova",
    desc: "Frost spirals into a spinning snowflake, then a wave blooms three rings of ice crystals round the caster; snow drifts, frost creeps, and the ice melts back into the floor.",
    tags: ["ice", "nova", "aoe", "frost", "magic", "one-shot"],
    size: [288, 192],
    origin: [144, 150],
    duration: 3.4,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], reach: 104, seed: 4 }
  };
  var HIGH2 = { turn: 1.15, crouch: 0, fx: -7, fy: -44, bx: 8, by: -44, ffx: -5, fbx: 6 };
  var SLAM = { turn: 1.15, crouch: 8, lean: 3, fx: -9, fy: -8, bx: 11, by: -8, ffx: -8, fbx: 9 };
  var EASE = { turn: 1, crouch: 2, fx: -8, fy: -17, bx: 9, by: -17, ffx: -4, fbx: 5 };
  var act = {
    target: { x: 76 },
    poses: [
      [-0.34, READY],
      [-0.04, { ...HIGH2, crouch: 2, fy: -36, by: -36 }],
      [0.36, HIGH2],
      [0.42, SLAM, "snap"],
      [0.9, { ...SLAM, crouch: 7 }],
      [1.9, { ...SLAM, crouch: 6 }],
      [2.6, EASE],
      [3.4, READY]
    ],
    hits: [
      { t: 0.42, stop: 0.1, shake: 0.26, amp: 2, target: false },
      { t: 0.66, push: 0.9, straw: 6, y: -10, skin: "ice", shiver: 1.7 },
      { t: 2.9, push: 0.2, straw: 0, flash: 0, skin: null }
    ],
    dust: [{ t: 0.42, x: 10, n: 5, dir: 1, c: "#d8f2ff" }, { t: 0.42, x: -10, n: 5, dir: -1, c: "#d8f2ff" }]
  };
  var CHARGE = 0.42;
  var SPREAD = 0.62;
  var HOLD = 1.95;
  var MELT = 0.7;
  var CORE_Y = -24;
  var RINGS = [
    { q: [0.15, 0.24], h: [24, 32], w: [10, 13], n: 2, kids: 2 },
    { q: [0.36, 0.52], h: [13, 19], w: [7, 9], n: 3, kids: 1 },
    { q: [0.62, 0.9], h: [5, 10], w: [4, 6], n: 4, kids: 0 }
  ];
  function frost(p, C, x0, x1, reach, a, edge) {
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const d = Math.abs(x + 0.5), q = d / reach, k = clamp((a * 1.15 - q) / 0.15);
      if (k <= 0) continue;
      const h = rand(x, 17), fresh = edge > 0 && d > edge - 3, tuft = h < 0.45 ? Math.round((1 + rand(x, 5) * 3) * (1 - q * 0.6)) : 0, D10 = (4 + rand(x, 11) * 4) * (1 - q * 0.5);
      p.dot(x, 0, fresh || h < 0.25 ? WHITE : C[6], k);
      for (let j = 1; j <= tuft; j++) p.dot(x, -j, j === tuft ? WHITE : C[5], k);
      if (tuft > 1 && rand(x, 9) < 0.5) p.dot(x + (rand(x, 3) < 0.5 ? -1 : 1), -tuft + 1, C[6], k);
      for (let j = 1; j <= D10; j++) {
        const v = j / D10;
        p.dot(x, j, rand(x * 31 + j, 7) < 0.06 ? WHITE : v < 0.25 ? C[6] : v < 0.55 ? C[5] : C[4], k * (1.1 - v) * (fresh ? 1.3 : 1));
      }
    }
  }
  function snowflake(p, C, x, y, L, spin, k) {
    if (L < 0.8) return;
    for (let i = 0; i < 6; i++) {
      const a = spin + i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
      for (let d = 0; d <= L; d += 0.5) p.dot(x + ca * d, y + sa * d, d < L * 0.4 ? WHITE : C[6], k + 0.2);
      if (L > 3)
        for (const s of [-1, 1]) {
          const bx = x + ca * L * 0.6, by = y + sa * L * 0.6, ba = a + s * 0.9;
          for (let d = 0; d <= L * 0.35; d += 0.5) p.dot(bx + Math.cos(ba) * d, by + Math.sin(ba) * d, C[5], k);
        }
    }
    p.px(x, y, WHITE);
    p.glow(x, y, 10 + L * 3, C[5], 0.35 + 0.5 * k);
  }
  function create8(o) {
    const C = fit(o.palette, 8), DIM = [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]], REACH2 = o.reach;
    const R4 = new Rng(o.seed), floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
    const bits = new Bits({ ground: floor }), lights = new Lights();
    const front = (t2) => t2 < CHARGE ? 0 : REACH2 * (1 - Math.pow(1 - clamp((t2 - CHARGE) / SPREAD), 3));
    const reachedAt = (d) => CHARGE + SPREAD * (1 - Math.cbrt(1 - Math.min(1, d / REACH2)));
    const sites = [];
    for (const side of [-1, 1])
      RINGS.forEach((ring4, ri) => {
        for (let i = 0; i < ring4.n; i++) {
          const q = ring4.q[0] + (ring4.q[1] - ring4.q[0]) * (i + R4.range(0.2, 0.8)) / ring4.n, h = R4.range(...ring4.h), w = R4.range(...ring4.w);
          const parts = [{ dx: 0, h, w, lean: side * h * R4.range(0.1, 0.28) }];
          for (let k = 0; k < ring4.kids; k++) {
            const s = k % 2 ? -side : side, kh = h * R4.range(0.4, 0.62);
            parts.unshift({ dx: s * R4.range(0.3, 0.5) * w, h: kh, w: w * 0.62, lean: s * kh * R4.range(0.35, 0.6) });
          }
          sites.push({ x: side * q * REACH2, d: q * REACH2, h, back: (i + ri + (side > 0 ? 1 : 0)) % 2 === 1, t0: reachedAt(q * REACH2) + R4.range(0, 0.03), up: false, parts, phase: R4.next() });
        }
      });
    let t = 0, released = false;
    const sink = (tt) => smooth(HOLD, HOLD + MELT, tt);
    const drawCrystals = (p, back) => {
      const m = sink(t);
      for (const s of sites) {
        if (!s.up || s.back !== back || m >= 1) continue;
        const g = ease.outBack(clamp((t - s.t0) / 0.1), 2.6), white = t < s.t0 + 0.03, sw = ((t - s.t0) * 0.7 + s.phase * 3) % 1.6 / 0.5;
        for (const q of s.parts)
          crystal(p, s.x + q.dx, back ? -1 : 0, q.h * g * (1 - m), q.w * (1 - m * 0.3), q.lean * g * (1 - m), back ? DIM : C, { white, glint: sw <= 1 ? sw : -1 });
      }
    };
    const ring3 = (p, back) => {
      if (t < CHARGE) return;
      const u = clamp((t - CHARGE) / (SPREAD + 0.15));
      if (u >= 1) return;
      band(p, 0, 0, front(t) + 2, 0.16, Math.max(2, 10 * Math.pow(1 - u, 0.7)), u < 0.75 ? 1 : (1 - u) / 0.25, C, (g) => Math.sin(g) < 0 === back, t - CHARGE < 0.1);
      if (!back) for (const s of [-1, 1]) p.glow(s * (front(t) + 2), -2, 22, C[5], 0.55 * (1 - u));
    };
    return {
      update(dt) {
        t += dt;
        if (t < CHARGE - 0.06) {
          if (R4.chance(0.9)) {
            const a = R4.range(0, TAU), D10 = R4.range(26, 58), T = R4.range(0.2, 0.3), v = D10 * 3 / (Math.exp(3 * T) - 1);
            const x = Math.cos(a) * D10, y = Math.min(CORE_Y + Math.sin(a) * D10 * 0.8, -2), l = Math.hypot(x, y - CORE_Y) || 1;
            ps.spawn(P.STREAK, x, y, -x / l * v, (CORE_Y - y) / l * v, T, R4.chance(0.5) ? C[6] : C[5]);
          }
          if (R4.chance(0.14)) {
            const s = R4.sign();
            ps.spawn(P.VAPOUR, s * R4.range(28, 60), -R4.range(0, 2), -s * R4.range(35, 70), -R4.range(0, 3), R4.range(0.35, 0.5), C[6], R4.range(2, 3));
          }
        }
        if (t >= CHARGE && !released) {
          released = true;
          lights.add(0, CORE_Y, 84, C[4], 0.8, 0.55);
          lights.add(0, CORE_Y, 45, WHITE, 0.7, 0.12);
          for (let i = 0; i < 22; i++) {
            const a = R4.range(-Math.PI, 0.25), sp = R4.range(110, 280);
            bits.add({ kind: B.SHARD, x: R4.range(-3, 3), y: CORE_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.7, drag: 0.6, bounce: 0.3, life: R4.range(0.9, 1.5), a: R4.range(0, TAU), va: R4.range(-20, 20), s: R4.range(1.5, 3.5), c: R4.pick([C[7], C[6], C[5]]) });
          }
          for (let i = 0; i < 14; i++) {
            const a = R4.range(-Math.PI, 0), sp = R4.range(40, 160);
            ps.spawn(P.FLAKE, 0, CORE_Y, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1.2, 1.8), R4.chance(0.6) ? WHITE : C[6], R4.range(0.5, 1.6));
          }
        }
        const fr = front(t);
        if (t > CHARGE && t < CHARGE + SPREAD)
          for (const s of [-1, 1]) {
            ps.spawn(P.VAPOUR, s * fr + R4.range(-2, 2), -R4.range(0, 5), s * R4.range(15, 75), -R4.range(2, 15), R4.range(0.6, 1), R4.chance(0.7) ? C[6] : C[5], R4.range(3, 5.5) * (1 - 0.4 * (fr / REACH2)));
            if (R4.chance(0.45)) ps.spawn(P.FLAKE, s * fr, -2, s * R4.range(10, 45), -R4.range(30, 85), R4.range(1.1, 1.9), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.2));
          }
        for (const s of sites) {
          if (!s.up && t >= s.t0) {
            s.up = true;
            for (let i = 0; i < 2 + Math.round(s.h / 8); i++) {
              const a = -Math.PI / 2 + R4.range(-1.3, 1.3), sp = R4.range(60, 200) * (0.5 + s.h / 40);
              bits.add({ kind: B.SHARD, x: s.x + R4.range(-3, 3), y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.8, drag: 0.6, bounce: 0.3, life: R4.range(0.9, 1.6), a: R4.range(0, TAU), va: R4.range(-18, 18), s: R4.range(1.5, 3), c: R4.pick([C[7], C[6], C[5]]) });
            }
            ps.spawn(P.VAPOUR, s.x, -1, R4.range(-30, 30), -R4.range(2, 8), R4.range(0.5, 0.9), C[6], R4.range(2.5, 4));
            if (s.h > 10) ps.spawn(P.STAR, s.x + R4.range(-3, 3), -R4.range(4, s.h * 0.8), 0, -3, R4.range(0.3, 0.6), C[6], R4.range(1, 2.4));
          }
        }
        if (t > CHARGE + 0.2 && t < HOLD + 0.2) {
          if (R4.chance(0.5)) {
            const s = R4.pick(sites);
            if (s.up) ps.spawn(P.STAR, s.x + R4.range(-3, 3), -R4.range(2, s.h * 0.9), 0, -3, R4.range(0.3, 0.6), R4.chance(0.6) ? C[6] : WHITE, R4.range(0.6, 2.2));
          }
          if (t < HOLD - 0.3 && R4.chance(0.16)) ps.spawn(P.FLAKE, R4.range(-1, 1) * fr, -R4.range(40, 90), R4.range(-5, 5), R4.range(3, 10), R4.range(1.1, 1.5), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.4));
        }
        if (t > HOLD && t < HOLD + MELT) {
          if (R4.chance(0.5)) {
            const s = R4.pick(sites);
            bits.add({ kind: B.DRIP, x: s.x + R4.range(-3, 3), y: -R4.range(3, s.h * 0.6 * (1 - sink(t))), vy: 10, g: 0.6, life: 1, c: C[5] });
          }
          if (R4.chance(0.25)) ps.spawn(P.VAPOUR, R4.range(-1, 1) * REACH2 * 0.8, -R4.range(0, 3), R4.range(-10, 10), -R4.range(6, 16), R4.range(0.6, 1), C[5], R4.range(3, 5));
        }
        ps.update(dt);
        bits.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const out = 1 - smooth(HOLD + 0.2, HOLD + MELT + 0.6, t), fr = front(t);
        if (out > 0 && t > CHARGE) frost(p, C, -Math.max(12, fr + 1), Math.max(12, fr + 1), REACH2, out, fr);
        ring3(p, true);
        drawCrystals(p, true);
        ps.draw(p, "back");
      },
      draw(p) {
        ring3(p, false);
        drawCrystals(p, false);
        if (t < CHARGE) {
          const k = t / CHARGE, beat2 = 1 + 0.25 * Math.exp(-((t - CHARGE * 0.55) ** 2) / 2e-3) + 0.3 * Math.exp(-((t - CHARGE * 0.85) ** 2) / 2e-3);
          snowflake(p, C, 0, CORE_Y, (2 + 5.5 * k * k) * beat2, t * 4, k);
        } else if (t < CHARGE + 0.22) {
          const a = (t - CHARGE) / 0.22;
          flare(p, 0, CORE_Y, 36 * Math.pow(1 - a, 1.5), 1 - a, C);
          p.glow(0, CORE_Y, 46, WHITE, 0.6 * (1 - a));
        }
        if (t > CHARGE) {
          const k = (1 - smooth(HOLD, HOLD + MELT + 0.3, t)) * (0.85 + 0.15 * Math.sin(t * 2.4)), fr = front(t);
          for (let i = -3; i <= 3; i++) p.glow(i / 3.5 * fr, -4, 26, C[4], 0.16 * k);
        }
        bits.draw(p);
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/ice/ice-spikes.js
  var ice_spikes_exports = {};
  __export(ice_spikes_exports, {
    create: () => create9,
    meta: () => meta16
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/ice/_lib.js
  function inPoly2(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function splitPoly(pts, x, y, a) {
    const nx = -Math.sin(a), ny = Math.cos(a), side = (q) => (q[0] - x) * nx + (q[1] - y) * ny, L = [], Rt = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], sp = side(p), sq = side(q);
      (sp >= 0 ? L : Rt).push(p);
      if (sp >= 0 !== sq >= 0) {
        const u = sp / (sp - sq), m = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
        L.push(m);
        Rt.push(m);
      }
    }
    return [L, Rt].filter((s) => s.length >= 3);
  }
  function glassPoly(p, pts, c, a) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inPoly2(pts, x + 0.5, y + 0.5)) p.blend(x, y, c, a);
  }
  var Panes = class {
    constructor(opts = {}) {
      this.list = [];
      this.ground = opts.ground ?? (() => Infinity);
      this.onLand = opts.onLand ?? null;
      this.onCrumble = opts.onCrumble ?? null;
      this.onSkid = opts.onSkid ?? null;
    }
    add(q) {
      const life = q.life ?? 1;
      this.list.push({ vx: 0, vy: 0, a: 0, va: 0, f: 0, vf: 0, lit: 0.6, g: 1, drag: 0.3, bounce: 0.35, rest: false, brittle: false, ...q, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    /** The pane's corners as drawn: tumbled (squashed across its own width), turned and placed. */
    corners(q) {
      const ca = Math.cos(q.a), sa = Math.sin(q.a), k = Math.cos(q.f);
      return q.pts.map(([x, y]) => {
        const yy = y * k;
        return [q.x + x * ca - yy * sa, q.y + x * sa + yy * ca];
      });
    }
    seat(q) {
      let low = -Infinity;
      for (const c of this.corners(q)) low = Math.max(low, c[1]);
      return low;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const q = this.list[i];
        if ((q.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        const floor = this.ground(q.x) - 0.5;
        if (q.rest && q.crumble !== void 0 && (q.restT = (q.restT ?? 0) + dt) > q.crumble) {
          this.onCrumble?.(q);
          this.list.splice(i, 1);
          continue;
        }
        if (q.rest) {
          if (Math.abs(q.vx) > 8) this.onSkid?.(q, q.x, floor + 0.5);
          q.x += q.vx * dt;
          q.vx -= q.vx * 7 * dt;
          q.a += q.va * dt;
          q.va -= q.va * 9 * dt;
          q.vf -= q.vf * 9 * dt;
          q.f += q.vf * dt;
          q.y -= this.seat(q) - floor;
          continue;
        }
        q.vy += GRAVITY * q.g * dt;
        q.vx -= q.vx * q.drag * dt;
        q.vy -= q.vy * q.drag * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.a += q.va * dt;
        q.f += q.vf * dt;
        const low = this.seat(q);
        if (q.g <= 0 || low < floor || q.vy <= 0) continue;
        q.y -= low - floor;
        if (q.vy > 70) q.hits = (q.hits ?? 0) + 1, this.onLand?.(q, q.x, floor + 0.5, q.vy);
        if (q.brittle && q.vy > 70 && q.hits >= q.brittle) {
          this.list.splice(i, 1);
          continue;
        }
        if (q.vy > 70 && q.bounce > 0) {
          q.vy = -q.vy * q.bounce;
          q.vx *= 0.75;
          q.va *= 0.6;
          q.vf *= 0.5;
        } else {
          q.rest = true;
          q.vy = 0;
        }
      }
    }
    draw(p, C) {
      const n = C.length;
      for (const q of this.list) {
        const a = Math.min(1, q.life / 0.35), pts = this.corners(q), k = Math.cos(q.f), face = Math.abs(k);
        const lv = q.lit * (0.35 + 0.65 * face), flash = face > 0.97 && !q.rest;
        if (face > 0.25) {
          if (q.solid && q.tone !== void 0) {
            p.poly(pts, flash ? C[n - 1] : C[clamp(Math.round(1 + q.tone * 5 * (0.6 + 0.4 * face)), 1, n - 2)], a);
          } else if (q.solid) {
            const rr = q.ridge ?? -Math.PI / 2, cr = Math.cos(rr), sr = Math.sin(rr), ca = Math.cos(q.a), sa = Math.sin(q.a);
            const rx = cr * ca - sr * k * sa, ry = cr * sa + sr * k * ca;
            let nx = -ry, ny = rx;
            if (nx * -0.55 + ny * -0.84 < 0) nx = -nx, ny = -ny;
            const lit = flash ? C[n - 1] : C[clamp(Math.round(3 + lv * 3), 3, n - 2)], deep = C[clamp(Math.round(1 + lv * 2), 1, 3)];
            p.poly(pts, (x, y) => {
              const d = (x - q.x) * nx + (y - q.y) * ny;
              return d > 0.6 ? lit : d > -0.6 ? C[n - 2] : deep;
            }, a);
          } else glassPoly(p, pts, flash ? C[n - 1] : C[clamp(Math.round(3 + lv * 3), 3, n - 2)], (0.3 + 0.35 * lv + (flash ? 0.3 : 0)) * a);
        }
        let cx = 0, cy = 0, top = 0;
        for (const [x, y] of pts) cx += x, cy += y;
        cx /= pts.length;
        cy /= pts.length;
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
          let nx = y1 - y0, ny = x0 - x1;
          if (nx * ((x0 + x1) / 2 - cx) + ny * ((y0 + y1) / 2 - cy) < 0) nx = -nx, ny = -ny;
          const l = Math.hypot(nx, ny) || 1, lit = (-nx * 0.55 - ny * 0.84) / l;
          p.line(x0, y0, x1, y1, face < 0.25 || lit > 0.35 ? C[n - 1] : lit > -0.25 ? C[n - 2] : q.solid ? C[1] : C[Math.max(2, n - 4)], a);
          if (pts[i][1] < pts[top][1]) top = i;
        }
        if (face > 0.7) p.dot(pts[top][0], pts[top][1], WHITE, a);
        p.glow(cx, cy, 5, C[n - 3], (flash ? 0.5 : 0.14) * a);
      }
    }
  };
  function blade2(p, bx, by, tx, ty, w, C, opts = {}) {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy);
    if (L < 1.5 || w < 0.5) return;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, a = opts.a ?? 1, dim = opts.dim ?? 0, jag = opts.jag ?? -1, glint = opts.glint ?? -1;
    const K = (i) => C[clamp(i - dim, 0, C.length - 1)], hw = w / 2;
    const left = (u) => hw * (1 - u) + 0.35, right = (u) => hw * (1 - u) * (jag >= 0 && u > jag ? 0.55 : 1) + 0.35, ridge = (u) => -w * 0.12 * (1 - u);
    const pad = hw + 2;
    p.shade(Math.min(bx, tx) - pad, Math.min(by, ty) - pad, Math.max(bx, tx) + pad, Math.max(by, ty), (x, y, o) => {
      const rx = x - bx, ry = y - by, u = (rx * ux + ry * uy) / L, s = rx * nx + ry * ny;
      if (u < 0) return;
      const l = left(Math.min(u, 1)), r = right(Math.min(u, 1));
      if (u > 1 || s < -l || s > r) {
        const over = u > 1 ? (u - 1) * L : 0, out = Math.max(over, s < -l ? -l - s : s - r);
        if (out < 1 && u < 1 + 1 / L) {
          o.c = K(0);
          o.a = a;
        }
        return;
      }
      o.a = a;
      if (opts.white) return o.c = WHITE;
      const rd = ridge(u);
      let c;
      if (u > 0.88) c = WHITE;
      else if (Math.abs(s - rd) < 0.55) c = K(6);
      else if (s < rd) c = s + l < 1 ? K(6) : (s + l) / Math.max(1, rd + l) > 0.55 ? K(5) : K(4);
      else c = r - s < 1.1 ? K(1) : (s - rd) / Math.max(1, r - rd) > 0.5 ? K(2) : K(3);
      if (jag >= 0 && Math.abs(u - jag) * L < 0.8 && s > rd) c = K(6);
      else if (s < rd && c !== K(6) && (Math.floor(x) * 73856093 ^ Math.floor(y) * 19349663) % 997 < 30) c = K(7);
      if (glint >= 0 && s <= rd + 0.6) {
        const g = Math.abs(u - glint) * L;
        if (g < 0.8) c = WHITE;
        else if (g < 1.8) c = K(6);
      }
      o.c = c;
    });
  }
  function endBy(t, D10, ...systems) {
    const left = Math.max(1e-3, D10 - 0.05 - t);
    for (const sys of systems) for (const q of sys.list) if (q.life > left) q.life = left;
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/ice/ice-spikes.js
  var meta16 = {
    name: "Ice spikes",
    desc: "A frost line races along the floor and clusters of jagged ice blades burst up behind it in a rising wave, glint, flash white together and shatter into toppling shards.",
    tags: ["ice", "spikes", "ground", "wave", "directional", "magic", "one-shot"],
    size: [264, 112],
    origin: [24, 96],
    duration: 3,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], reach: 172, height: 56, seed: 3 }
  };
  var START = 0.04;
  var RUN = 0.44;
  var SHIMMER = 0.74;
  var TREMBLE = 1.2;
  var FLASH2 = 1.36;
  var SHATTER = 1.42;
  var MELT2 = 1.75;
  function create9(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), REACH2 = o.reach, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
    const bits = new Bits({ ground: floor }), lights = new Lights();
    const splinter = (x, y, vx, n) => {
      for (let i = 0; i < n; i++) bits.add({ kind: B.SHARD, x: x + R4.range(-2, 2), y: y - 1, vx: vx * 0.5 + R4.range(-45, 45), vy: -R4.range(30, 100), g: 0.8, drag: 0.6, bounce: 0.35, life: R4.range(0.4, 0.75), a: R4.range(0, TAU), va: R4.range(-18, 18), s: R4.range(1.2, 2.4), c: C[R4.int(4, 7)] });
    };
    const panes = new Panes({
      ground: floor,
      onCrumble: (q) => {
        splinter(q.x, 0, 0, 3);
        ps.spawn(P.VAPOUR, q.x, -1, R4.range(-12, 12), -R4.range(2, 8), R4.range(0.4, 0.7), C[6], R4.range(1.4, 2.2));
      },
      onLand: (q, x, y, v) => {
        if (v < 110) return;
        ps.spawn(P.VAPOUR, x, y - 1, R4.range(-20, 20), -R4.range(2, 8), R4.range(0.4, 0.7), C[6], R4.range(1.4, 2.4));
        splinter(x, y, q.vx, 3);
        if (R4.chance(0.3)) ps.spawn(P.STAR, x, y - 2, 0, -5, R4.range(0.2, 0.4), WHITE, R4.range(0.8, 1.6));
      }
    });
    const front = (t2) => REACH2 * (1 - Math.pow(1 - seg(t2, START, START + RUN), 1.7));
    const reachedAt = (x) => START + RUN * (1 - Math.pow(1 - clamp(x / REACH2), 1 / 1.7));
    const env = (q) => 0.28 + 0.72 * Math.exp(-(((q - 0.64) / 0.3) ** 2));
    const clusters = [];
    for (let x = 10; x < REACH2 - 2; x += R4.range(20, 26)) {
      const q = x / REACH2, H = o.height * env(q) * R4.range(0.88, 1.06), W3 = clamp(H * 0.36, 5, 14), lean = H * R4.range(0.2, 0.34);
      const list = [
        { dx: W3 * R4.range(0.35, 0.6), h: H * R4.range(0.5, 0.7), w: W3 * 0.7, lean: H * R4.range(0.4, 0.6), back: true, delay: R4.range(0.02, 0.05), jag: R4.chance(0.5) ? R4.range(0.35, 0.6) : -1 },
        { dx: 0, h: H, w: W3, lean, back: false, delay: 0, jag: R4.chance(0.7) ? R4.range(0.32, 0.58) : -1, main: true }
      ];
      if (H > 14) list.push({ dx: -W3 * R4.range(0.35, 0.55), h: H * R4.range(0.24, 0.4), w: W3 * 0.55, lean: -H * R4.range(0, 0.12), back: false, delay: R4.range(0.03, 0.07), jag: -1 });
      clusters.push({ x, q, H, W: W3, blades: list, main: list[1], t0: reachedAt(x) + 0.012, up: false });
    }
    const crest = clusters.reduce((a, c) => c.H > a.H ? c : a, clusters[0]);
    let t = 0, broke = false, trembled = false;
    const pose2 = (c, b) => {
      const g = ease.outBack(clamp((t - c.t0 - b.delay) / 0.09), 2.2), x = c.x + b.dx;
      return { g, x, tx: x + b.lean * g, ty: -b.h * g, white: t - c.t0 - b.delay < 0.03 || t >= FLASH2 && t < SHATTER };
    };
    const drawClusters = (p) => {
      if (t >= SHATTER) return;
      for (const pass of [0, 1, 2])
        for (const c of clusters) {
          if (t < c.t0) continue;
          const jx = t >= TREMBLE && t < FLASH2 ? (Math.floor(t * 40) + Math.round(c.x)) % 2 ? 1 : 0 : 0;
          for (const b of c.blades) {
            if (pass === 0 !== b.back || pass === 1 !== !!b.main) continue;
            const s = pose2(c, b);
            if (s.g <= 0) continue;
            const gl = (t - SHIMMER - c.q * 0.34) / 0.2;
            blade2(p, s.x + jx, 0, s.tx + jx, s.ty, b.w, C, { white: s.white, jag: b.jag, dim: b.back ? 1 : 0, glint: gl >= 0 && gl <= 1 ? gl : -1 });
          }
          if (pass === 2) {
            const pop = clamp(1 - (t - c.t0) / 0.15), wh = t >= FLASH2;
            p.glow(c.x + c.main.lean * 0.4, -c.H * 0.45, c.H * 0.9 + 10, C[4], (0.16 + 0.42 * pop + (wh ? 0.4 : 0)) * (0.85 + 0.15 * Math.sin(t * 3 + c.x)));
            if (pop > 0) p.glow(c.x, -2, 14, WHITE, 0.55 * pop);
          }
        }
    };
    const drawFrost = (p) => {
      const fr = front(t);
      for (let x = -3; x <= Math.min(fr, REACH2 + 6); x++) {
        const q = clamp(x / REACH2), age = t - reachedAt(Math.max(0, x)), a = 1 - smooth(MELT2 + q * 0.35, MELT2 + q * 0.35 + 0.6, t);
        if (a <= 0 || age < 0) continue;
        const h = rand(x, 17), grow = smooth(0, 0.3, age), head3 = fr - x < 3 && fr < REACH2;
        p.dot(x, 0, head3 || age < 0.06 || h < 0.3 ? WHITE : C[6], a);
        const L = h < 0.45 ? Math.round(grow * (1 + rand(x, 5) * 2.6)) : 0;
        for (let j = 1; j <= L; j++) p.dot(x, -j, j === L ? WHITE : C[5], a);
        if (L > 1 && rand(x, 9) < 0.5) p.dot(x + 1, -L + 1, C[6], a);
        const D10 = grow * (2 + rand(x, 11) * 4) * (1 - q * 0.3);
        for (let j = 1; j <= D10; j++) p.dot(x, j, rand(x * 31 + j, 7) < 0.06 ? WHITE : j < 2 ? C[5] : j < 4 ? C[4] : C[3], a * (1.1 - j / (D10 + 1)));
        if (head3) p.dot(x, -1, WHITE);
      }
      if (fr < REACH2 && t > START) {
        p.glow(fr, -2, 16, C[6], 0.6);
        p.glow(fr, -1, 7, WHITE, 0.6);
      }
    };
    const breakBlade = (c, b) => {
      const s = pose2(c, b), ax = s.tx - s.x, ay = s.ty, L = Math.hypot(ax, ay) || 1, nx = -ay / L, ny = ax / L, hw = b.w / 2;
      const tri = [[s.x - nx * hw, -ny * hw], [s.tx, s.ty], [s.x + nx * hw, ny * hw]];
      const ang = Math.atan2(ay, ax) + Math.PI / 2;
      let parts = [tri];
      if (b.h > 9) parts = parts.flatMap((poly) => splitPoly(poly, s.x + ax * 0.4, ay * 0.4, ang));
      if (b.h > 22) parts = parts.flatMap((poly) => poly.some(([, y]) => y < ay * 0.5) ? splitPoly(poly, s.x + ax * 0.72, ay * 0.72, ang) : [poly]);
      for (const part of parts) {
        let mx = 0, my = 0;
        for (const [x, y] of part) mx += x, my += y;
        mx /= part.length, my /= part.length;
        const up = clamp(-my / 40);
        panes.add({
          pts: part.map(([x, y]) => [x - mx, y - my]),
          x: mx,
          y: my,
          vx: R4.range(-25, 60),
          vy: -R4.range(40, 130) * (0.5 + up),
          a: 0,
          va: R4.range(-8, 8),
          f: R4.range(-0.7, 0.7),
          vf: R4.range(-6, 6),
          lit: b.back ? 0.45 : 0.75,
          g: 0.9,
          drag: 0.6,
          bounce: 0.3,
          solid: true,
          ridge: Math.atan2(ay, ax),
          brittle: b.h > 30 ? 2 : 1,
          crumble: R4.range(0.12, 0.4),
          life: R4.range(1, 1.4)
        });
      }
      for (let i = 0; i < 2 + b.h / 7; i++) {
        const u = R4.next();
        bits.add({ kind: R4.chance(0.15) ? B.CHUNK : B.SHARD, x: s.x + ax * u + R4.range(-1.5, 1.5), y: ay * u, vx: R4.range(-60, 90), vy: -R4.range(60, 230), g: 0.9, drag: 0.6, bounce: 0.3, life: R4.range(0.7, 1.3), a: R4.range(0, TAU), va: R4.range(-20, 20), s: R4.range(1.2, 3.2), c: C[R4.int(4, 7)], ramp: [C[1], C[3], C[4], C[6], C[7]] });
      }
    };
    return {
      update(dt) {
        t += dt;
        if (t - dt <= START && t > START) {
          for (let i = 0; i < 4; i++) ps.spawn(P.VAPOUR, R4.range(0, 6), -R4.range(0, 3), R4.range(10, 60), -R4.range(2, 12), R4.range(0.4, 0.7), C[6], R4.range(2, 3.2));
          lights.add(4, -4, 26, C[5], 0.6, 0.25);
        }
        const fr = front(t);
        if (t > START && fr < REACH2 - 1) {
          if (R4.chance(0.5)) ps.spawn(P.STREAK, fr - R4.range(4, 12), -R4.range(1, 3), R4.range(40, 80), -R4.range(0, 6), R4.range(0.08, 0.14), R4.chance(0.5) ? C[6] : WHITE);
          if (R4.chance(0.3)) ps.spawn(P.FLAKE, fr, -1, R4.range(10, 50), -R4.range(20, 70), R4.range(0.5, 0.9), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.2));
          if (R4.chance(0.12)) ps.spawn(P.VAPOUR, fr, -R4.range(0, 3), R4.range(20, 60), -R4.range(2, 10), R4.range(0.4, 0.7), C[6], R4.range(1.6, 2.8));
        }
        for (const c of clusters) {
          if (c.up || t < c.t0) continue;
          c.up = true;
          const big = c === crest, n = 3 + Math.round(c.H / 8);
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + R4.range(-1.1, 1), sp = R4.range(60, 190) * (0.45 + c.H / 44);
            bits.add({ kind: B.SHARD, x: c.x + R4.range(-3, 3), y: -1, vx: Math.cos(a) * sp + 25, vy: Math.sin(a) * sp, g: 0.8, drag: 0.6, bounce: 0.3, life: R4.range(0.6, 1.1), a: R4.range(0, TAU), va: R4.range(-18, 18), s: R4.range(1.2, 3), c: C[R4.int(5, 7)] });
          }
          ps.spawn(P.VAPOUR, c.x, -1, R4.range(-10, 40), -R4.range(2, 10), R4.range(0.5, 0.9), C[6], R4.range(2.2, 3.4) * (0.6 + c.H / 60));
          for (let i = 0; i < 2; i++) ps.spawn(P.FLAKE, c.x + R4.range(-4, 4), -R4.range(2, c.H * 0.5), R4.range(-20, 40), -R4.range(20, 60), R4.range(0.6, 1.1), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.3));
          if (c.H > 16) ps.spawn(P.STAR, c.x + c.main.lean, -c.H * 0.96, 0, -4, R4.range(0.3, 0.5), WHITE, R4.range(1.4, 2.6), 0.08);
          lights.add(c.x, -c.H * 0.4, 16 + c.H * 0.6, C[5], 0.5, 0.18);
          if (big) {
            lights.add(c.x, -c.H * 0.5, 54, WHITE, 0.5, 0.14);
            for (let i = 0; i < 4; i++) ps.spawn(P.VAPOUR, c.x + R4.range(-6, 6), -R4.range(0, 4), R4.range(-40, 60), -R4.range(4, 16), R4.range(0.6, 1), C[6], R4.range(3, 4.5));
          }
        }
        if (t > START + RUN && t < TREMBLE && R4.chance(0.09)) {
          const c = R4.pick(clusters), b = R4.pick(c.blades), s = pose2(c, b), u = R4.range(0.3, 0.95);
          ps.spawn(P.STAR, s.x + (s.tx - s.x) * u, s.ty * u, 0, -3, R4.range(0.25, 0.5), R4.chance(0.6) ? WHITE : C[6], R4.range(0.6, 2));
        }
        if (!trembled && t >= TREMBLE) {
          trembled = true;
          for (const c of clusters)
            for (let i = 0; i < 2; i++) bits.add({ kind: B.SHARD, x: c.x + R4.range(-4, 4), y: -R4.range(4, c.H * 0.8), vx: R4.range(-20, 20), vy: -R4.range(0, 30), g: 0.8, drag: 0.5, bounce: 0.3, life: R4.range(0.3, 0.6), a: R4.range(0, TAU), va: R4.range(-18, 18), s: R4.range(1, 1.8), c: C[R4.int(5, 7)] });
        }
        if (!broke && t >= SHATTER) {
          broke = true;
          for (const c of clusters) {
            for (const b of c.blades) breakBlade(c, b);
            for (let i = 0; i < 2; i++) ps.spawn(P.VAPOUR, c.x + R4.range(-6, 6), -R4.range(1, 8), R4.range(-30, 50), -R4.range(4, 18), R4.range(0.6, 1.1), C[6], R4.range(2.4, 4) * (0.7 + c.H / 60));
            if (R4.chance(0.7)) ps.spawn(P.STAR, c.x + R4.range(-6, 6), -R4.range(4, c.H), R4.range(-10, 10), -R4.range(6, 20), R4.range(0.4, 0.8), R4.chance(0.5) ? WHITE : C[6], R4.range(1, 2.2));
            for (let i = 0; i < 2; i++) ps.spawn(P.FLAKE, c.x + R4.range(-6, 6), -R4.range(4, c.H), R4.range(-30, 60), -R4.range(30, 90), R4.range(0.9, 1.5), R4.chance(0.6) ? WHITE : C[6], R4.range(0.5, 1.5));
            lights.add(c.x, -c.H * 0.5, 22 + c.H, WHITE, 0.45, 0.12);
          }
          for (let i = 0; i < 5; i++) lights.add(REACH2 * (i + 0.5) / 5, -18, 40, C[4], 0.4, 0.5);
        }
        if (broke && t < SHATTER + 0.8 && R4.chance(0.1) && bits.list.length) {
          const b = R4.pick(bits.list);
          ps.spawn(P.STAR, b.x, b.y - 1, 0, -3, R4.range(0.2, 0.4), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 1.5));
        }
        ps.update(dt);
        bits.update(dt);
        panes.update(dt);
        lights.update(dt);
        endBy(t, meta16.duration, ps, bits, panes);
      },
      drawBack(p) {
        drawFrost(p);
        ps.draw(p, "back");
      },
      draw(p) {
        drawClusters(p);
        const k = (1 - smooth(MELT2, MELT2 + 0.9, t)) * smooth(START, START + 0.3, t), fr = front(t);
        for (let i = 0; i < 6; i++) p.glow(fr * (i + 0.5) / 6, -3, 26, C[4], 0.15 * k);
        if (t >= FLASH2 && t < SHATTER + 0.1) for (const c of clusters) sparkle(p, c.x + c.main.lean, -c.H, 6 * (1 - clamp((t - FLASH2) / 0.16)), C[6], C[4], 0.4);
        panes.draw(p, C);
        bits.draw(p);
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/crit-hit.js
  var crit_hit_exports = {};
  __export(crit_hit_exports, {
    create: () => create10,
    meta: () => meta17
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/_lib.js
  var SOOT5 = hex("#0d0a12");
  var OUTLINE4 = hex("#1a1422");
  var LIGHT2 = Math.atan2(-1, -1);
  function stone3(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3), lip: mix(scale(c, 1.55), WHITE, 0.12) };
  }
  function spikes(R4, n, aim, { len: len2 = [7, 10], w = [1.5, 2.1], fwd = 1.8, back = 0.6, jag = 1, jit = 0.18 } = {}) {
    return Array.from({ length: n }, (_, i) => {
      const a = aim + i / n * TAU + R4.range(-jit, jit), cb = Math.cos(a - aim);
      const L = R4.range(len2[0], len2[1]) * (1 + fwd * Math.pow(Math.max(0, cb), 3) + back * Math.pow(Math.max(0, -cb), 3)) * (i % 2 ? jag : 1);
      return { a, len: L, w: R4.range(w[0], w[1]) * (i % 2 ? Math.sqrt(jag) : 1) };
    });
  }
  function star(p, x, y, list, sc, th, [rim, body, inner, core], a = 1, heart = 2.4) {
    for (let pass = 0; pass < 3; pass++)
      for (const s of list) {
        const c = Math.cos(s.a), sn = Math.sin(s.a), L = s.len * sc;
        for (let d = 0; d <= L; d += 0.5) {
          if (pass === 2 && d > L * 0.55) break;
          const hw0 = s.w * th * (1 - d / L) * Math.min(1, 0.5 + d / 3);
          const hw = pass === 0 ? hw0 + 0.8 : pass === 1 ? hw0 : hw0 * 0.45;
          const col = pass === 0 ? rim : pass === 1 ? d < L * 0.35 ? inner : body : core;
          for (let o = -hw; o <= hw; o += 0.5) p.dot(x + c * d - sn * o, y + sn * d + c * o, col, a);
        }
      }
    const r = heart * sc * Math.sqrt(th);
    p.circle(x, y, r + 0.8, inner, a);
    p.circle(x, y, r, core, a);
  }
  function brokenRing(p, x, y, r, th, segs, brk, c, c2 = c, k = 1, sy = 1, maxY = Infinity) {
    if (r <= 0 || k <= 0) return;
    const full = TAU / segs.length;
    for (const s of segs) {
      const span = full * (1 - s.gap * brk) + 0.02, rr = r * (1 + s.dr * brk), m = Math.max(4, Math.ceil(rr * span * 1.8));
      for (let j = 0; j <= m; j++) {
        const u = j / m, ang = s.a + (u - 0.5) * span, w = Math.max(0.5, th * (s.w ?? 1) * (1 - brk * Math.pow(Math.abs(2 * u - 1), 1.6)));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let o = -w / 2; o <= w / 2 + 0.01; o += 0.5) if (y + sa * (rr + o) * sy < maxY) p.dot(x + ca * (rr + o), y + sa * (rr + o) * sy, o > -0.26 ? c : c2, k);
      }
    }
  }
  function walk(R4, x, y, a, L, { jit = 0.55, steer = 0.45, step = [2, 4], maxY = Infinity, d0 = 0 } = {}) {
    const pts = [[x, y, d0]];
    let d = 0, cur = a;
    while (d < L - 0.01) {
      const s = Math.min(L - d, R4.range(step[0], step[1]));
      cur += R4.range(-jit, jit) + (a - cur) * steer;
      x += Math.cos(cur) * s;
      y = clamp(y + Math.sin(cur) * s, 0.5, maxY);
      d += s;
      pts.push([x, y, d0 + d]);
    }
    return pts;
  }
  function makeCracks(R4, n, { len: len2 = [14, 40], dive = 0.85, maxY = 22, forks = 0.5, x0 = [1, 5] } = {}) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, dip = 0.06 + Math.pow(R4.next(), 1.7) * dive, L = R4.range(len2[0], len2[1]) * (1 - 0.5 * dip / (dive + 0.06));
      const a = side > 0 ? dip : Math.PI - dip, pts = walk(R4, side * R4.range(x0[0], x0[1]), R4.range(0.5, 1.5), a, L, { maxY });
      const c = { pts, len: L, t0: R4.range(0, 0.035), kids: [] };
      for (let j = 2; j < pts.length - 1; j++)
        if (R4.chance(forks * 0.4)) {
          const [fx, fy, fd] = pts[j];
          c.kids.push(walk(R4, fx, fy, a + R4.sign() * R4.range(0.45, 1), R4.range(3, 9) * (1 - 0.5 * j / pts.length), { maxY, d0: fd, jit: 0.7, step: [1.5, 3] }));
        }
      out.push(c);
    }
    return out;
  }
  function drawCracks(p, cracks3, g, heat2, hot, dark, lip, k = 1) {
    if (k <= 0) return;
    const col = (d) => {
      const h = heat2(d);
      return h > 0.75 ? hot[0] : h > 0.5 ? hot[1] : h > 0.3 ? hot[2] : h > 0.12 ? hot[3] : dark;
    };
    for (const c of cracks3) {
      const G7 = g(c);
      if (G7 <= 0) continue;
      for (const path of [c.pts, ...c.kids]) {
        for (let i = 1; i < path.length; i++) {
          const [x0, y0, d0] = path[i - 1], [x1, y1, d1] = path[i];
          if (d0 >= G7) break;
          const f = d1 > G7 ? (G7 - d0) / (d1 - d0) : 1, ex = x0 + (x1 - x0) * f, ey = y0 + (y1 - y0) * f;
          p.line(x0, y0 + 1, ex, ey + 1, lip, (u) => rand(Math.round(x0 + (ex - x0) * u), Math.round(y0 + (ey - y0) * u), 5) < 0.3 ? k * 0.8 : 0);
          p.line(x0, y0, ex, ey, (u) => col(d0 + (d1 - d0) * f * u), k);
          const h = heat2(d0);
          if (h > 0.12) p.glow((x0 + ex) / 2, (y0 + ey) / 2, 4 + h * 4, hot[2], 0.22 * h * k);
        }
      }
    }
  }
  function frontCrescent(p, x, dir, h, w, cols, k = 1) {
    if (h < 1 || w < 0.3 || k <= 0) return;
    const ry = h * 0.8, cy = -h * 0.2, rx = Math.max(2, h * 0.55);
    const x0 = dir > 0 ? x - rx - w - 1 : x - 1, x1 = dir > 0 ? x + 1 : x + rx + w + 1;
    p.shade(x0, -h - 1, x1, 0, (px, py, out) => {
      if (py > 0) return;
      const ey = (py - cy) / ry;
      if (ey <= -1 || ey >= 1) return;
      const e2 = 1 - ey * ey, edge = rx * Math.sqrt(e2) - rx, wt = w * Math.pow(e2, 0.45), q = (edge - (px - x) * dir) / Math.max(0.5, wt);
      if (q < 0 || q > 1) return;
      out.c = q < 0.28 ? cols[0] : q < 0.62 ? cols[1] : cols[2];
      out.a = k * (ey < -0.8 ? 0.7 : 1) * (q > 0.7 ? 1.25 - q * 0.8 : 1);
    });
  }
  function dustRing(p, cx, cy, r, w, k, c, { sy = 1, ph = 0, brk = 0, lit = 0.35, maxY = Infinity, half = 0 } = {}) {
    if (k <= 0.01 || r <= 0) return;
    const W3 = w * 1.6, lite = mix(c, WHITE, lit);
    for (let y = Math.floor(cy - (r + W3) * sy) - 1; y <= Math.min(maxY - 1, Math.ceil(cy + (r + W3) * sy) + 1); y++)
      for (let x = Math.floor(cx - r - W3) - 1; x <= Math.ceil(cx + r + W3) + 1; x++) {
        const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) / sy, d = Math.hypot(dx, dy), g = Math.atan2(dy, dx);
        if (half < 0 && dy >= 0 || half > 0 && dy < 0) continue;
        const lumpy = 0.6 + 0.3 * Math.sin(5 * g + ph) + 0.18 * Math.sin(11 * g + ph * 2.1) + 0.12 * Math.sin(17 * g + ph * 0.7);
        const wt = w * lumpy, off = Math.abs(d - r - w * 0.25 * Math.sin(7 * g + ph));
        if (off >= wt) continue;
        const tear = brk > 0 ? clamp((0.55 + 0.45 * Math.sin(6 * g + ph * 1.7) - brk) / 0.25) : 1;
        const a = k * (1 - Math.pow(off / wt, 2)) * tear;
        if (a > 0.01) p.blend(x, y, dy < 0 && d > r - wt * 0.3 ? lite : c, a);
      }
  }
  var rockShape = (R4, n = 6) => Array.from({ length: n }, () => R4.range(0.7, 1.12));
  function rock3(p, b, st) {
    const r = 0.75 + b.s * 0.8, n = b.pts.length, fade = Math.min(1, b.life / 0.5), ca = Math.cos(b.a), sa = Math.sin(b.a);
    p.shade(b.x - r - 2, b.y - r - 2, b.x + r + 2, b.y + r + 2, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, d = Math.hypot(u, v);
      let ang = Math.atan2(v, u);
      if (ang < 0) ang += TAU;
      const f = ang / TAU * n, i = Math.floor(f) % n, w = f - Math.floor(f), edge = r * (b.pts[i] * (1 - w) + b.pts[(i + 1) % n] * w);
      if (d > edge + 0.85) return;
      out.a = fade;
      if (d > edge) return OUTLINE4;
      const lit = Math.cos((i + 0.5) / n * TAU + b.a - LIGHT2);
      if (d < edge * 0.42) return lit > 0.55 ? st.light : st.body;
      return lit > 0.35 ? st.light : lit < -0.4 ? st.shade : st.body;
    });
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/crit-hit.js
  var meta17 = {
    name: "Critical hit",
    desc: "A critical hit: a jagged starburst slams in white and overshoots, a ring breaks into flying arcs, sparks streak off, shards tumble to the floor under a big flare.",
    tags: ["impact", "hit", "crit", "critical", "combat", "directional", "one-shot"],
    size: [216, 136],
    origin: [84, 106],
    duration: 0.9,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#2a0510", "#5c0a1c", "#a3142a", "#e0302c", "#ff7a2a", "#ffc23d", "#fff09a", "#ffffff"], height: 26, aim: 0.12, seed: 3 }
  };
  var KEYS = [
    [0, 1, 1, 1, [6, 7, 7, 7]],
    [0.025, 1.3, 1, 1, [2, 5, 6, 7]],
    [0.058, 1.05, 0.72, 1, [2, 4, 5, 6]],
    [0.092, 1.22, 0.3, 1, [1, 2, 3, 4]],
    [0.125]
  ];
  function flare2(p, x, y, L, k, C) {
    for (const [dx, dy, len2] of [[1, 0, L], [0, 1, L * 0.45], [0.7, 0.7, L * 0.16], [0.7, -0.7, L * 0.16]])
      for (const s of [-1, 1])
        for (let d = 1; d <= len2; d++) {
          const u = d / len2, a = u < 0.7 ? 1 : k * (1.6 - u);
          p.dot(x + s * dx * d, y + s * dy * d, u < 0.35 ? WHITE : u < 0.7 ? C[6] : C[5], a);
          if (dy === 0 && u < 0.42) for (const e of [-1, 1]) p.dot(x + s * d, y + e, u < 0.2 ? C[6] : C[5], u < 0.3 ? 1 : k);
        }
    p.glowLine(x - L, y, x + L, y, 6, C[6], 0.5 * k);
    p.glowLine(x, y - L * 0.45, x, y + L * 0.45, 4, C[6], 0.3 * k);
  }
  function create10(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), X = 0, Y = -o.height, A = o.aim, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[3]] });
    const bits = new Bits({ ground: floor }), lights = new Lights();
    const sp = spikes(R4, 14, A, { len: [11, 15], w: [1.8, 2.5], fwd: 1.4, back: 0.6, jag: 0.5 });
    [...sp].sort((a, b) => b.len - a.len).slice(0, 2).forEach((s) => s.len *= 1.3);
    const segs = Array.from({ length: 7 }, (_, i) => {
      const a = A + i / 7 * TAU;
      return { a, gap: R4.range(0.55, 0.85), dr: R4.range(0.08, 0.4) + 0.15 * Math.max(0, Math.cos(a - A)), w: 0.7 + 0.5 * Math.max(0, Math.cos(a - A)) };
    });
    lights.add(X, Y, 84, C[5], 0.6, 0.5);
    lights.add(X, Y, 30, WHITE, 0.7, 0.1);
    lights.add(X, -4, 44, C[4], 0.3, 0.45);
    for (let i = 0; i < 36; i++) {
      const back = R4.chance(0.22), a = (back ? A + Math.PI : A) + R4.range(-1, 1) * (back ? 0.6 : 0.8), v = R4.range(170, 430) * (back ? 0.6 : 1);
      ps.spawn(P.SPARK, X, Y, Math.cos(a) * v, Math.sin(a) * v - 50, R4.range(0.15, 0.5), WHITE, 1, R4.chance(0.3) ? R4.range(0, 0.04) : 0);
    }
    for (let i = 0; i < 10; i++) {
      const a = A + R4.range(-1, 1) * 1.1 - 0.35, v = R4.range(110, 280);
      bits.add({ kind: B.SHARD, x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 0.8, drag: 0.7, bounce: 0.35, life: R4.range(0.55, 0.85), a: R4.range(0, TAU), va: R4.range(-25, 25), s: R4.range(2, 4.5), c: R4.pick([C[7], C[6], C[6], C[5]]) });
    }
    for (let i = 0; i < 12; i++) {
      const a = A - Math.PI / 2 + R4.range(-1.4, 1.4), v = R4.range(35, 110);
      ps.spawn(P.MOTE, X + Math.cos(a) * 4, Y + Math.sin(a) * 4, Math.cos(a) * v, Math.sin(a) * v - 15, R4.range(0.35, 0.7), R4.pick([C[6], C[5], C[5]]), 0.6, R4.range(0, 0.05));
    }
    for (let i = 0; i < 5; i++) {
      const a = R4.range(0, TAU), d = R4.range(14, 34);
      ps.spawn(P.STAR, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, 0, -4, R4.range(0.22, 0.38), R4.chance(0.5) ? C[6] : WHITE, R4.range(1.6, 3), R4.range(0.08, 0.32));
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        bits.update(dt);
        lights.update(dt);
      },
      draw(p) {
        const u = clamp((t - 0.03) / 0.37);
        if (t >= 0.03 && u < 1) {
          const r = 10 + 30 * ease.outCubic(u), brk = smooth(0.12, 0.6, u), th = Math.max(1, 3.6 * Math.pow(1 - u, 1.2));
          const i = u < 0.12 ? 7 : u < 0.3 ? 6 : u < 0.5 ? 5 : u < 0.75 ? 4 : 3;
          brokenRing(p, X, Y, r, th, segs, brk, C[i], C[Math.max(2, i - 2)], u < 0.6 ? 1 : (1 - u) / 0.4, 1, 0);
          if (u < 0.6) p.glowRing(X, Y, r, 6, C[5], 0.35 * Math.pow(1 - u / 0.6, 2));
        }
        bits.draw(p);
        ps.draw(p);
        const f = (t - 0.04) / 0.28;
        if (f > 0 && f < 1) {
          flare2(p, X, Y, 64 * Math.pow(1 - f, 1.3), 1 - f, C);
          p.glow(X, Y, 56, C[5], 0.4 * (1 - f));
        }
        for (let i = 0; i < KEYS.length - 1; i++)
          if (t >= KEYS[i][0] && t < KEYS[i + 1][0]) {
            const [, sc, th, a, cols] = KEYS[i];
            star(p, X, Y, sp, sc, th, cols.map((j) => C[j]), a, 2.6);
          }
        const pop = Math.exp(-t / 0.05);
        if (pop > 0.02) {
          p.glow(X, Y, 44, C[5], 0.4 * pop);
          p.glow(X, Y, 12, WHITE, 0.6 * pop);
        }
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/ground-slam.js
  var ground_slam_exports = {};
  __export(ground_slam_exports, {
    create: () => create11,
    meta: () => meta18
  });
  var meta18 = {
    name: "Ground slam",
    desc: "Something lands hard: the floor flashes and cracks, two crescent shock waves race out along it, a dust wave and a tall dust cloud rise, rocks erupt, bounce and settle.",
    tags: ["impact", "ground", "slam", "shockwave", "quake", "rocks", "dust", "one-shot"],
    size: [288, 208],
    origin: [144, 164],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#2a1712", "#5e2c1c", "#a4502a", "#e8893a", "#ffc764", "#fff0b4", "#ffffff"], stone: "#4a3f69", reach: 104, seed: 5 }
  };
  var WAVE = 0.6;
  function crater(p, st, hot, C, k) {
    for (let x = -12; x <= 11; x++) {
      const q = Math.abs(x + 0.5) / 12, dep = Math.round(2.6 * (1 - q * q));
      if (q < 0.84) {
        for (let y = 0; y < dep; y++) p.dot(x, y, SOOT5, k);
        p.dot(x, dep, hot > 0.5 ? C[5] : hot > 0.2 ? C[4] : st.lip, k);
      } else {
        p.dot(x, -1, q > 0.93 ? st.light : st.lip, k);
        if (q < 0.9) p.dot(x, -2, st.light, k * 0.8);
      }
    }
  }
  function create11(o) {
    const C = fit(o.palette, 7), st = stone3(o.stone), REACH2 = o.reach, R4 = new Rng(o.seed), floor = () => 0, D10 = meta18.duration;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[6], C[5], C[4], C[3]] });
    const bits = new Bits({ ground: floor }), lights = new Lights(), HOT2 = [WHITE, C[5], C[4], C[3]];
    const dustLit = mix(st.dust, WHITE, 0.2), cracks3 = makeCracks(R4, 10, { len: [22, 58], dive: 0.55, maxY: 22, forks: 0.7, x0: [2, 9] });
    const front = (t2) => 7 + (REACH2 - 7) * ease.outCubic(clamp((t2 - 0.015) / WAVE));
    const heat2 = (t2) => Math.pow(clamp(1 - t2 / 0.8), 1.4);
    const crest = (u) => [6 + 28 * Math.pow(1 - u, 0.75), 1.5 + 5 * Math.pow(1 - u, 0.9)];
    const burst = [
      { a: -0.07, len: R4.range(34, 40), w: 1.9 },
      { a: Math.PI + 0.07, len: R4.range(34, 40), w: 1.9 },
      { a: -0.42 + R4.range(-0.08, 0.08), len: R4.range(15, 20), w: 1.5 },
      { a: -Math.PI + 0.42 + R4.range(-0.08, 0.08), len: R4.range(15, 20), w: 1.5 },
      { a: -Math.PI / 2 + R4.range(-0.15, 0.15), len: R4.range(18, 24), w: 1.7 },
      { a: -1.05 + R4.range(-0.1, 0.1), len: R4.range(10, 14), w: 1.2 },
      { a: -Math.PI + 1.05 + R4.range(-0.1, 0.1), len: R4.range(10, 14), w: 1.2 }
    ];
    const embers = [];
    for (const c of cracks3)
      for (const [x, y, d] of c.pts) if (d > 3 && d < 32 && R4.chance(0.25)) embers.push({ x, y, d, life: R4.range(0.8, 2.2), ph: R4.range(0, TAU) });
    lights.add(0, -12, 96, C[4], 0.6, 0.6);
    lights.add(0, -4, 50, WHITE, 0.9, 0.14);
    for (let i = 0; i < 56; i++) {
      const low = i < 14, s = R4.sign(), a = low ? s > 0 ? -R4.range(0.04, 0.6) : Math.PI + R4.range(0.04, 0.6) : -Math.PI / 2 + R4.range(-1.15, 1.15);
      const sp = low ? R4.range(150, 380) : R4.range(200, 500);
      ps.spawn(P.SPARK, R4.range(-4, 4), -1, Math.cos(a) * sp, Math.sin(a) * sp, low ? R4.range(0.2, 0.5) : R4.range(0.25, 0.65), WHITE, 1, low ? 0 : R4.range(0, 0.05));
    }
    for (let i = 0; i < 20; i++) {
      const s = i < 3 ? 4 : R4.int(1, 3), a = -Math.PI / 2 + R4.range(-0.5, 0.5), sp = s > 3 ? R4.range(110, 190) : R4.range(170, 380) * (s > 2 ? 0.8 : 1);
      bits.add({ kind: B.CHUNK, x: R4.range(-7, 7), y: -2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.4, bounce: 0.38, life: R4.range(1.9, 2.7), a: R4.range(0, TAU), va: R4.range(-14, 14), s, pts: rockShape(R4), pvy: 0 });
    }
    for (let i = 0; i < 110; i++) {
      const u = R4.range(-1, 1), a = -Math.PI / 2 + u * 0.65, sp = R4.range(110, 380) * (1 - 0.35 * Math.abs(u));
      ps.spawn(P.GRIT, u * 6, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 2.2), R4.pick([st.light, st.body, st.body, st.shade, st.shade, st.lip]), R4.chance(0.35) ? 2 : 1);
    }
    for (let i = 0; i < 28; i++) {
      const core = i < 14, s = R4.sign();
      ps.spawn(P.SMOKE, core ? R4.range(-5, 5) : s * R4.range(4, 12), -R4.range(2, 10), core ? R4.range(-12, 12) : s * R4.range(14, 38), -R4.range(50, 130) * (core ? 1 : R4.range(0.3, 0.6)), R4.range(1.9, 2.7), R4.chance(0.35) ? dustLit : st.dust, core ? R4.range(4.5, 9) : R4.range(4, 7.5), R4.range(0.02, 0.22), PF.BIG);
    }
    for (let i = 0; i < 10; i++) {
      const s = R4.sign();
      ps.spawn(P.SMOKE, s * R4.range(2, 14), -R4.range(2, 6), s * R4.range(20, 70), -R4.range(4, 20), R4.range(1.4, 2.3), st.dust, R4.range(6, 9), R4.range(0, 0.08), PF.BIG);
    }
    for (let i = 0; i < 26; i++)
      ps.spawn(P.FLAKE, R4.range(-22, 22), -R4.range(14, 80), R4.range(-12, 12), R4.range(-10, 4), R4.range(1.2, 2), R4.chance(0.5) ? st.lip : dustLit, R4.range(0.5, 1.2), R4.range(0.25, 1));
    let t = 0;
    const acc = [R4.next(), R4.next()];
    const ring3 = (p, back) => {
      const u = clamp((t - 0.015) / (WAVE + 0.1));
      if (t < 0.015 || u >= 0.9) return;
      band(
        p,
        0,
        0.5,
        front(t) + 1,
        0.16,
        Math.max(1, 4 * Math.pow(1 - u, 0.8)),
        u < 0.55 ? 1.1 : (0.9 - u) / 0.35,
        u < 0.35 ? [C[3], C[4], C[5], C[6]] : [st.body, st.light, C[4], C[5]],
        (g) => Math.sin(g) < 0 === back,
        t < 0.09
      );
    };
    const fronts = (p) => {
      const u = clamp((t - 0.03) / (WAVE + 0.16));
      if (t < 0.03 || u >= 1) return;
      const fr = front(t), [h, w] = crest(u), k = u < 0.7 ? 1 : (1 - u) / 0.3;
      const cols = u < 0.14 ? [WHITE, C[6], C[5]] : u < 0.34 ? [C[6], C[5], C[4]] : u < 0.55 ? [C[5], C[4], st.lip] : [st.lip, st.light, st.dust];
      for (const s of [-1, 1]) {
        frontCrescent(p, s * fr, s, h, w, cols, k);
        p.glow(s * fr, -h * 0.3, 8 + h * 0.7, C[4], 0.5 * (1 - u) * k);
      }
    };
    return {
      update(dt) {
        t += dt;
        const u = clamp((t - 0.015) / WAVE);
        if (u > 0 && u < 1) {
          const fr = front(t), [h] = crest(u);
          for (let k = 0; k < 2; k++) {
            const s = k ? 1 : -1;
            for (acc[k] += dt * 120 * (1 - u * 0.7); acc[k] > 1; acc[k]--) {
              ps.spawn(P.SMOKE, s * (fr - R4.range(1, 7)), -R4.range(0.5, 3), s * R4.range(15, 70) * (1 - u), -R4.range(2, 12), R4.range(1, 2.1), R4.chance(0.3) ? dustLit : st.dust, R4.range(2.5, 6.5) * (1 - 0.4 * u), 0, PF.BIG);
              if (R4.chance(0.5)) ps.spawn(P.DUST, s * (fr - R4.range(0, 3)), -R4.range(0.3, 0.9) * h, s * R4.range(-15, 25), -R4.range(8, 35), R4.range(0.3, 0.6), R4.chance(0.5) ? dustLit : st.dust, R4.range(1.2, 2.4));
              if (R4.chance(0.4)) ps.spawn(P.GRIT, s * fr, -1, s * R4.range(10, 60), -R4.range(40, 140) * (1 - u), R4.range(0.5, 1), R4.pick([st.light, st.body, st.lip]), 1);
              if (u < 0.45 && R4.chance(0.2)) ps.spawn(P.SPARK, s * fr, -1, s * R4.range(60, 200), -R4.range(30, 160), R4.range(0.12, 0.3));
            }
          }
        }
        for (const b of bits.list) b.pvy = b.vy;
        bits.update(dt);
        for (const b of bits.list)
          if (b.pvy > 70 && b.vy <= 0) {
            const n = b.pvy > 200 ? 3 : 2;
            for (let i = 0; i < n; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 16), R4.range(0.3, 0.65), st.dust, R4.range(1.3, 2.4) * (0.7 + b.s * 0.25));
            b.pvy = 0;
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const fade = 1 - smooth(D10 - 0.9, D10 - 0.15, t), H = heat2(t);
        if (t > 0.02) crater(p, st, H, C, fade);
        drawCracks(p, cracks3, (c) => c.len * ease.outCubic(clamp((t - c.t0) / 0.1)), (d) => H * clamp(1.2 - d / 40), HOT2, SOOT5, st.light, fade);
        for (const e of embers) {
          const k = 1 - (t - 0.1) / e.life;
          if (t < 0.1 || k <= 0) continue;
          const f = 0.6 + 0.4 * Math.sin(t * 23 + e.ph);
          p.px(e.x, e.y, k * f > 0.55 ? C[5] : k * f > 0.25 ? C[4] : C[3]);
          p.glow(e.x, e.y, 4, C[4], 0.35 * k * f);
        }
        ring3(p, true);
        ps.draw(p, "back");
      },
      draw(p) {
        ring3(p, false);
        fronts(p);
        for (const b of bits.list) rock3(p, b, st);
        ps.draw(p, "front");
        if (t < 0.035) {
          p.ellipse(0, 0, 30, 4.5, (d) => d > 0.8 ? C[4] : d > 0.5 ? C[6] : WHITE);
          star(p, 0, -1, burst, 1, 1, [C[4], C[6], WHITE, WHITE]);
        } else if (t < 0.07) star(p, 0, -1, burst, 1.25, 0.5, [C[3], C[5], C[6], WHITE]);
        if (t < 0.14) p.glowLine(-80, 0, 80, 0, 10, C[5], 0.55 * (1 - t / 0.14));
        const H = heat2(t);
        if (H > 0) p.glow(0, 1, 46, C[4], 0.35 * H);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/heavy-landing.js
  var heavy_landing_exports = {};
  __export(heavy_landing_exports, {
    act: () => act2,
    create: () => create12,
    meta: () => meta19
  });
  var meta19 = {
    name: "Heavy landing",
    desc: "A character lands hard: the floor dents and cracks under their feet, two rings of dust roll out along the floor one after the other, and pebbles hop away.",
    tags: ["impact", "landing", "ground", "stomp", "dust", "rocks", "actor", "one-shot"],
    size: [176, 80],
    origin: [88, 60],
    duration: 1.6,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#1c1a24", "#2f2a3a", "#4a4258", "#6b6280", "#9088a4", "#bdb6cc", "#e6e1ee"], stone: "#4a3f69", seed: 14 }
  };
  var FALL2 = { turn: 0.8, y: -46, crouch: -1, lean: -1, fx: -9, fy: -42, bx: 10, by: -42, ffx: 6, ffy: -8, fbx: -3, fby: -3, toeB: true, ghost: 1 };
  var HERO_ = { y: 0, crouch: 8, lean: 5, fx: 13, fy: -8, bx: -6, by: -23, ffx: 11, fbx: -10 };
  var act2 = {
    poses: [
      [-0.26, FALL2],
      [-0.01, { ...FALL2, y: -6 }, "in"],
      [0, HERO_, "snap"],
      [0.55, { ...HERO_, crouch: 7 }],
      [0.95, { ...HERO_, crouch: 5, lean: 3, fx: 13, fy: -15, bx: -5, by: -20 }],
      [1.3, READY],
      [1.6, READY]
    ],
    hits: [{ t: 5e-3, stop: 0.13, shake: 0.32, amp: 3 }]
  };
  function dent(p, st, k) {
    for (let x = -10; x <= 9; x++) {
      const q = Math.abs(x + 0.5) / 10, dep = Math.round(1.8 * (1 - q * q));
      if (q < 0.82) {
        for (let y = 0; y < dep; y++) p.dot(x, y, SOOT5, k);
        p.dot(x, dep, st.lip, k);
      } else p.dot(x, -1, q > 0.92 ? st.light : st.lip, k);
    }
  }
  function create12(o) {
    const C = fit(o.palette, 7), st = stone3(o.stone), R4 = new Rng(o.seed), floor = () => 0, D10 = meta19.duration;
    const back = new Particles({ rng: R4, ground: floor }), front = new Particles({ rng: R4, ground: floor });
    const bits = new Bits({ ground: floor }), cracks3 = makeCracks(R4, 6, { len: [8, 20], dive: 0.7, maxY: 12, forks: 0.4, x0: [2, 6] });
    const DUST5 = mix(st.dust, C[5], 0.4), LIT2 = mix(DUST5, WHITE, 0.3), PH = R4.range(0, TAU);
    const ring3 = (n, v0, v1, size, delay) => {
      for (let i = 0; i < n; i++) {
        const g = i / n * TAU + R4.range(-0.1, 0.1), v = R4.range(v0, v1), far = Math.sin(g) < 0;
        (far ? back : front).spawn(P.DUST, Math.cos(g) * 4, Math.sin(g) * 0.7 - 1, Math.cos(g) * v, Math.sin(g) * v * 0.16 - R4.range(2, 10), R4.range(0.45, 0.8), R4.chance(0.45) ? LIT2 : DUST5, R4.range(size[0], size[1]), delay + R4.range(0, 0.03));
      }
    };
    ring3(20, 140, 190, [2.2, 3.4], 0.01);
    ring3(18, 70, 110, [3.4, 5.4], 0.12);
    for (let i = 0; i < 12; i++) {
      const s = R4.sign(), up = i < 6;
      (i % 2 ? front : back).spawn(P.DUST, s * R4.range(2, 10), -R4.range(1, 4), s * R4.range(10, 35) * (up ? 0.6 : 1), -(up ? R4.range(25, 60) : R4.range(4, 12)), R4.range(0.55, 0.9), R4.chance(0.5) ? LIT2 : DUST5, R4.range(3, 5), R4.range(0.02, 0.1));
    }
    for (let i = 0; i < 12; i++) {
      const s = R4.sign(), v = R4.range(50, 130);
      bits.add({ kind: B.CHUNK, x: s * R4.range(3, 8), y: -1, vx: s * v, vy: -R4.range(140, 230), g: 1, drag: 0.5, bounce: 0.55, life: R4.range(1, 1.45), a: R4.range(0, TAU), va: s * R4.range(8, 16), s: R4.chance(0.3) ? 2 : 1, pts: rockShape(R4) });
    }
    for (let i = 0; i < 24; i++) {
      const s = R4.sign(), a = -Math.PI / 2 + s * R4.range(0.3, 1.2), v = R4.range(60, 170);
      front.spawn(P.GRIT, s * R4.range(2, 7), -1, Math.cos(a) * v, Math.sin(a) * v, R4.range(0.6, 1.1), R4.pick([st.light, st.body, st.lip]), R4.chance(0.3) ? 2 : 1);
    }
    let t = 0;
    const rings = (p, far) => {
      for (const [t0, dur, r1, w, k0, edge] of [[0.01, 0.45, 58, 4.5, 0.75, 1], [0.12, 0.85, 42, 6, 0.8, 0]]) {
        const g = (t - t0) / dur;
        if (g <= 0 || g >= 1) continue;
        const r = 6 + r1 * ease.outCubic(g);
        dustRing(p, 0, 0, r, w * (1 + g), k0 * Math.pow(1 - g, 1.2) * Math.min(1, g / 0.06), DUST5, { sy: 0.2, ph: PH + t0 * 10, brk: g * 0.8, half: far ? -1 : 1 });
        if (edge && g < 0.75) band(p, 0, 0.5, r + 2, 0.2, Math.max(1, 2.5 * (1 - g)), 1.1 - g / 0.75, [st.body, st.light, LIT2, WHITE], (a) => Math.sin(a) < 0 === far);
      }
    };
    return {
      update(dt) {
        t += dt;
        for (const b of bits.list) b.pvy = b.vy;
        bits.update(dt);
        for (const b of bits.list)
          if (b.pvy > 80 && b.vy <= 0) {
            front.spawn(P.DUST, b.x, -0.5, R4.sign() * R4.range(6, 20), -R4.range(2, 10), R4.range(0.25, 0.45), DUST5, R4.range(1, 1.8));
            b.pvy = 0;
          }
        back.update(dt);
        front.update(dt);
      },
      drawBack(p) {
        const fade = 1 - smooth(D10 - 0.5, D10 - 0.1, t);
        dent(p, st, fade);
        drawCracks(p, cracks3, (c) => c.len * ease.outCubic(clamp((t - c.t0) / 0.08)), () => 0, [WHITE, WHITE, WHITE, WHITE], SOOT5, st.light, fade);
        rings(p, true);
        back.draw(p);
      },
      draw(p) {
        rings(p, false);
        front.draw(p);
        for (const b of bits.list) rock3(p, b, st);
        if (t < 0.035) p.ellipse(0, 0, 15, 2.5, (d) => d < 0.55 ? WHITE : C[6]);
        else if (t < 0.07) for (let x = -22; x <= 22; x++) p.dot(x, 0, Math.abs(x) < 10 ? WHITE : C[5], 1 - Math.abs(x) / 24);
        if (t < 0.12) p.glowLine(-20, 0, 20, 0, 8, C[6], 0.45 * (1 - t / 0.12));
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/hit-spark.js
  var hit_spark_exports = {};
  __export(hit_spark_exports, {
    create: () => create13,
    meta: () => meta20
  });
  var meta20 = {
    name: "Hit spark",
    desc: "The everyday hit: a sharp, lopsided cross flare with one long ray along the blow round a white diamond core, then a cone of sparks and hot chips that fall and bounce.",
    tags: ["impact", "hit", "spark", "combat", "directional", "one-shot"],
    size: [136, 80],
    origin: [44, 64],
    duration: 0.5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffe26b", "#fff3a6", "#ffffff"], height: 20, aim: 0.1, seed: 4 }
  };
  function ray(p, x, y, a, L, w, C, from = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let d = from * L; d <= L; d += 0.5) {
      const u = d / L, hw = w * Math.pow(1 - u, 1.6);
      const col = u < 0.3 ? WHITE : u < 0.62 ? C[5] : u < 0.88 ? C[4] : C[3];
      p.px(x + c * d, y + s * d, col);
      if (hw > 0.45) for (let o = 0.5; o <= hw; o += 0.5) for (const e of [-o, o]) p.px(x + c * d - s * e, y + s * d + c * e, u < 0.3 && o < 1 ? C[5] : C[4]);
    }
  }
  function diamond(p, x, y, r, C) {
    for (let dy = -r - 1; dy <= r + 1; dy++)
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= r) p.px(x + dx, y + dy, WHITE);
        else if (m === r + 1) p.px(x + dx, y + dy, C[3]);
      }
  }
  function create13(o) {
    const C = fit(o.palette, 7), R4 = new Rng(o.seed), X = 0, Y = -o.height, A = o.aim, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[6], C[5], C[4], C[2]] });
    const lights = new Lights();
    const tilt = R4.range(-0.08, 0.08);
    const rays = [
      { a: A + tilt, L: R4.range(33, 37), w: 2.2 },
      { a: A + Math.PI + tilt, L: R4.range(8, 10), w: 2.2 },
      { a: A - Math.PI / 2 + tilt, L: R4.range(15, 18), w: 2.6 },
      { a: A + Math.PI / 2 + tilt, L: R4.range(10, 12), w: 2.3 },
      { a: A - Math.PI / 4 + tilt, L: R4.range(5, 7), w: 1 }
    ];
    lights.add(X, Y, 38, C[4], 0.35, 0.18);
    lights.add(X + Math.cos(A) * 10, Y + Math.sin(A) * 10, 22, C[5], 0.45, 0.1);
    lights.add(X, -2, 26, C[3], 0.22, 0.22);
    for (let i = 0; i < 9; i++) {
      const a = A + R4.range(-0.6, 0.6) - 0.15, v = R4.range(170, 360);
      ps.spawn(P.SPARK, X + 1, Y, Math.cos(a) * v, Math.sin(a) * v - 40, R4.range(0.25, 0.45), WHITE, 1, i > 6 ? R4.range(0.01, 0.03) : 0);
    }
    for (let i = 0; i < 6; i++) {
      const a = A + R4.range(-1.1, 0.5) - 0.3, v = R4.range(70, 170);
      ps.spawn(P.GRIT, X + 1, Y, Math.cos(a) * v, Math.sin(a) * v - R4.range(30, 80), R4.range(0.35, 0.45), R4.pick([C[5], C[4], C[4], C[3]]), 1);
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        ps.draw(p);
        if (t < 0.025) {
          for (const r of rays) ray(p, X, Y, r.a, r.L, r.w, C);
          diamond(p, X, Y, 4, C);
        } else if (t < 0.058) {
          for (const r of rays) ray(p, X, Y, r.a, r.L * 1.2, r.w * 0.55, C, 0.12);
          diamond(p, X, Y, 3, C);
        } else if (t < 0.092) {
          const r = rays[0];
          ray(p, X, Y, r.a, r.L * 1.3, 0.6, [C[0], C[1], C[2], C[3], C[3], C[4]], 0.4);
        }
        const pop = Math.exp(-t / 0.045);
        if (pop > 0.02) {
          p.glow(X, Y, 22, C[4], 0.3 * pop);
          p.glow(X, Y, 7, WHITE, 0.15 * pop);
          p.glowLine(X, Y, X + Math.cos(A) * 26, Y + Math.sin(A) * 26, 4, C[5], 0.25 * pop);
        }
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/parry.js
  var parry_exports = {};
  __export(parry_exports, {
    create: () => create14,
    meta: () => meta21
  });
  var meta21 = {
    name: "Parry",
    desc: "Two blades clash: their edges flash in an X, a white four-point star rings out, a ring breaks into arcs and a fan of gold sparks sprays up and rains down.",
    tags: ["impact", "parry", "block", "clash", "sword", "metal", "sparks", "one-shot"],
    size: [200, 112],
    origin: [100, 96],
    duration: 1,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#2a1a08", "#6a4410", "#b07a1a", "#e8b030", "#ffe066", "#fff6c4", "#ffffff"], height: 30, seed: 11 }
  };
  function create14(o) {
    const C = fit(o.palette, 7), R4 = new Rng(o.seed), X = 0, Y = -o.height, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[4], C[4], C[3], C[2]] });
    const lights = new Lights();
    const sp = [];
    for (let i = 0; i < 8; i++) sp.push({ a: i * Math.PI / 4 + R4.range(-0.04, 0.04), len: i % 2 ? R4.range(6, 8) : i % 4 === 0 ? R4.range(19, 22) : R4.range(14, 17), w: i % 2 ? 1.2 : 2.2 });
    const segs = Array.from({ length: 6 }, (_, i) => ({ a: i / 6 * TAU + R4.range(-0.1, 0.1), gap: R4.range(0.55, 0.8), dr: R4.range(0.1, 0.35) }));
    const edges2 = [-0.62 + R4.range(-0.08, 0.08), Math.PI + 0.62 + R4.range(-0.08, 0.08)];
    lights.add(X, Y, 60, C[4], 0.65, 0.4);
    lights.add(X, Y, 22, WHITE, 0.8, 0.08);
    for (let i = 0; i < 24; i++) {
      const s = i % 2 ? 1 : -1, a = -Math.PI / 2 + s * R4.range(0.3, 1.3), v = R4.range(130, 290);
      ps.spawn(P.SPARK, X + s * R4.range(1, 3), Y, Math.cos(a) * v, Math.sin(a) * v, R4.range(0.45, 0.85), WHITE, 1, i > 17 ? R4.range(0.02, 0.07) : 0);
    }
    for (let i = 0; i < 8; i++) {
      const a = R4.range(0, TAU), v = R4.range(40, 110);
      ps.spawn(P.MOTE, X, Y, Math.cos(a) * v, Math.sin(a) * v - 20, R4.range(0.3, 0.55), R4.pick([C[5], C[6]]), 0.6, R4.range(0, 0.04));
    }
    for (let i = 0; i < 3; i++) {
      const a = R4.range(0, TAU), d = R4.range(12, 26);
      ps.spawn(P.STAR, X + Math.cos(a) * d, Y + Math.sin(a) * d, 0, -3, R4.range(0.22, 0.34), WHITE, R4.range(1.6, 2.6), R4.range(0.1, 0.3));
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        const u = (t - 0.03) / 0.36;
        if (u >= 0 && u < 1) {
          const r = 8 + 24 * ease.outCubic(u), brk = smooth(0.15, 0.6, u), i = u < 0.15 ? 6 : u < 0.35 ? 5 : u < 0.6 ? 4 : 3;
          brokenRing(p, X, Y, r, Math.max(1, 2.6 * Math.pow(1 - u, 1.2)), segs, brk, C[i], C[Math.max(2, i - 2)], u < 0.6 ? 1 : (1 - u) / 0.4, 1, 0);
          if (u < 0.5) p.glowRing(X, Y, r, 5, C[4], 0.3 * (1 - u / 0.5));
        }
        ps.draw(p);
        if (t < 0.058)
          for (const a of edges2) {
            const ca = Math.cos(a), sa = Math.sin(a), L = t < 0.025 ? 26 : 32, k = t < 0.025 ? 1 : 0.6;
            for (let d = -L; d <= L; d += 0.5) {
              const q = Math.abs(d) / L;
              p.dot(X + ca * d, Y + sa * d, q < 0.4 ? WHITE : q < 0.75 ? C[5] : C[4], q < 0.6 ? 1 : k * (1.3 - q));
            }
            p.glowLine(X - ca * L, Y - sa * L, X + ca * L, Y + sa * L, 4, C[5], 0.35 * k);
          }
        if (t < 0.025) star(p, X, Y, sp, 1, 1, [C[4], WHITE, WHITE, WHITE], 1, 2.6);
        else if (t < 0.058) star(p, X, Y, sp, 1.25, 0.65, [C[2], C[5], C[6], WHITE], 1, 2.6);
        else if (t < 0.092) star(p, X, Y, sp, 1.4, 0.3, [C[2], C[4], C[5], C[6]], 1, 2);
        const pop = Math.exp(-t / 0.05);
        if (pop > 0.02) {
          p.glow(X, Y, 30, C[4], 0.5 * pop);
          p.glow(X, Y, 10, WHITE, 0.4 * pop);
        }
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/impacts/shield-block.js
  var shield_block_exports = {};
  __export(shield_block_exports, {
    act: () => act3,
    create: () => create15,
    meta: () => meta22
  });
  var meta22 = {
    name: "Shield block",
    desc: "A blow is caught on a half-dome of energy in front of the character: its diamond lattice flashes, a ripple runs over it, sparks glance off, then it blinks out cell by cell.",
    tags: ["impact", "block", "shield", "barrier", "energy", "ripple", "actor", "one-shot"],
    size: [148, 104],
    origin: [40, 88],
    duration: 1.1,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      seed: 12
    }
  };
  var BRACE = { ...READY, crouch: 4, lean: 2, fx: 13, fy: -28, bx: 6, by: -21, ffx: 9, fbx: -9 };
  var act3 = {
    poses: [
      [-0.36, READY],
      [-0.1, BRACE],
      [0, { ...BRACE, x: -3, crouch: 6, lean: -2, fx: 10, fy: -26 }, "snap"],
      [0.18, { ...BRACE, x: -4, crouch: 5, lean: 0 }],
      [0.65, { ...BRACE, x: -3 }],
      [1.1, { ...READY, x: 0 }]
    ],
    hits: [{ t: 5e-3, stop: 0.09, shake: 0.2, amp: 2 }],
    dust: [{ t: 0.01, x: -10, n: 6, dir: -1 }]
  };
  var CX = 3;
  var RX3 = 28;
  var RY2 = 44;
  var GRID5 = 3.4;
  var HIT3 = { lon: 1.18, lat: 0.5 };
  var GONE3 = 0.5;
  var onDome = (lon, lat) => [CX + RX3 * Math.cos(lat) * Math.sin(lon), -RY2 * Math.sin(lat)];
  function create15(o) {
    const C = fit(o.palette, 8), S = fit(o.sparks, 4), R4 = new Rng(o.seed), floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: S });
    const lights = new Lights();
    const [hx, hy] = onDome(HIT3.lon, HIT3.lat), sp = spikes(R4, 8, 0.2, { len: [5, 8], w: [1.4, 1.9], fwd: 1.2, back: 0.3 });
    lights.add(hx, hy, 40, S[1], 0.7, 0.2);
    lights.add(hx, hy, 12, WHITE, 0.7, 0.06);
    const nA = Math.atan2(-Math.sin(HIT3.lat) / RY2, Math.cos(HIT3.lat) * Math.sin(HIT3.lon) / RX3);
    for (let i = 0; i < 14; i++) {
      const a = nA + R4.range(-1.2, 0.9), v = R4.range(130, 300);
      ps.spawn(P.SPARK, hx + 1, hy, Math.cos(a) * v, Math.sin(a) * v - 30, R4.range(0.15, 0.42), WHITE, 1, i > 10 ? R4.range(0.01, 0.04) : 0);
    }
    let t = 0;
    const dome = (p, back) => {
      const fade = 1 - smooth(GONE3 + 0.35, GONE3 + 0.55, t);
      if (fade <= 0) return;
      for (let y = -RY2 - 1; y < 0; y++)
        for (let x = CX; x <= CX + RX3 + 1; x++) {
          const u = (x + 0.5 - CX) / RX3, v = -(y + 0.5) / RY2, q = u * u + v * v;
          if (q > 1 || u < 0 || v < 0) continue;
          const z = Math.sqrt(1 - q) * (back ? -1 : 1), lon = Math.atan2(u, z), lat = Math.asin(clamp(v));
          const a = (lon + lat) * GRID5, b = (lon - lat) * GRID5, fa = a - Math.floor(a), fb = b - Math.floor(b);
          const cell = rand(Math.floor(a), Math.floor(b), 31), line = Math.min(fa, 1 - fa, fb, 1 - fb) < 0.13;
          const gone = GONE3 + cell * 0.35;
          if (t > gone) continue;
          const d = Math.acos(clamp(Math.cos(lat) * Math.cos(HIT3.lat) * Math.cos(lon - HIT3.lon) + Math.sin(lat) * Math.sin(HIT3.lat), -1, 1));
          let hit = 0;
          for (const [t0, k0] of [[0, 1], [0.12, 0.55]]) {
            const k = t - t0, front = k * 3.6;
            if (k < 0 || k > 0.55) continue;
            if (Math.abs(d - front) < 0.2) hit = Math.max(hit, k0 * (1 - k / 0.55));
            else if (d < front) hit = Math.max(hit, 0.3 * k0 * (1 - k / 0.55));
          }
          const rim = 1 - Math.abs(z), flash = t < 0.05, blink = t > gone - 0.06, sheen = Math.abs(((lat * 0.8 - lon * 0.3 - t * 1.6) % 1 + 1) % 1 - 0.5) < 0.05;
          if (back) {
            if (line) p.dot(x, y, C[3], 0.5 * fade);
            continue;
          }
          if (q > 0.9) p.dot(x, y, flash || hit > 0.5 ? WHITE : C[6], fade);
          else if (line) p.dot(x, y, flash || blink || hit > 0.5 ? WHITE : hit > 0.2 || sheen ? C[6] : rim > 0.7 ? C[5] : rim > 0.35 ? C[4] : C[3], fade);
          else p.blend(x, y, flash || hit > 0.35 ? C[6] : C[3], fade * Math.min(0.85, (flash ? 0.35 : 0.1 + 0.25 * rim * rim) + hit * 0.65));
          if ((x * 7 + y * 3 & 15) === 0) p.light(x, y, C[4], 0.15 + 0.5 * hit);
        }
    };
    return {
      update(dt) {
        t += dt;
        if (t > GONE3 && t < GONE3 + 0.38 && R4.chance(0.5)) {
          const lon = R4.range(0, Math.PI / 2), lat = R4.range(0.05, 1.4), [x, y] = onDome(lon, lat);
          ps.spawn(P.STAR, x, y, R4.range(-10, 10), -R4.range(10, 40), R4.range(0.2, 0.36), R4.chance(0.5) ? C[6] : C[5], R4.range(0.6, 1.4));
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        dome(p, true);
      },
      draw(p) {
        dome(p, false);
        const fade = 1 - smooth(GONE3 + 0.3, GONE3 + 0.55, t);
        if (fade > 0) for (let x = CX; x <= CX + RX3; x++) p.dot(x, 0, t < 0.05 ? WHITE : C[5], fade * (0.6 + 0.4 * ((x - CX) / RX3)));
        if (t < 0.03) star(p, hx, hy, sp, 1, 1, [S[3], S[0], S[1], WHITE], 1, 2);
        else if (t < 0.06) star(p, hx, hy, sp, 1.25, 0.55, [S[3], S[1], S[2], S[0]], 1, 2);
        ps.draw(p);
        p.glow(CX + RX3 * 0.5, -RY2 * 0.45, RY2 * 0.9, C[4], 0.2 * (1 - smooth(GONE3, GONE3 + 0.55, t)) + 0.35 * Math.exp(-t / 0.08));
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/charge-up.js
  var charge_up_exports = {};
  __export(charge_up_exports, {
    act: () => act4,
    create: () => create16,
    meta: () => meta23
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/_lib.js
  var VOLT = ["#120a33", "#2a1b78", "#4630c0", "#5a62f0", "#58a6ff", "#9ed8ff", "#e4f6ff", "#ffffff"];
  var PLASMA = ["#ffffff", "#c8f8ff", "#7ff3ff", "#1ab8e6"];
  var SOOT6 = hex("#110c16");
  var SOOT23 = hex("#1c1522");
  function zigzag(R4, x0, y0, x1, y1, jag = 0.32, forks = 0.35, w = 1, depth = 0) {
    const out = { paths: [] }, L = Math.hypot(x1 - x0, y1 - y0);
    let pts = [[x0, y0], [x1, y1]], off = L * jag;
    while (pts.length < 2 + L / 3) {
      const nxt = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R4.range(-off, off);
        nxt.push([(ax + bx) / 2 + -(by - ay) / l * o, (ay + by) / 2 + (bx - ax) / l * o], [bx, by]);
      }
      pts = nxt;
      off *= 0.52;
    }
    out.paths.push({ pts, w });
    if (depth < 2) {
      for (let i = 2; i < pts.length - 3; i++)
        if (R4.chance(forks / (1 + depth) / Math.max(4, pts.length / 6))) {
          const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
          const a = Math.atan2(by - ay, bx - ax) + R4.sign() * R4.range(0.35, 0.9), l = (L - i / pts.length * L) * R4.range(0.25, 0.55);
          out.paths.push(...zigzag(R4, ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks, w * 0.55, depth + 1).paths);
        }
    }
    return out;
  }
  function bend(b, fn) {
    return { paths: b.paths.map((q) => ({ w: q.w, pts: q.pts.map(([x, y]) => fn(x, y)) })) };
  }
  var N = 1024;
  var HALF = 512;
  var GRID6 = new Uint8Array(N * N);
  var HIT4 = [];
  function mark(x, y, lvl) {
    const X = Math.floor(x) + HALF, Y = Math.floor(y) + HALF;
    if (X < 0 || Y < 0 || X >= N || Y >= N) return;
    const i = Y * N + X, v = GRID6[i];
    if (!v) HIT4.push(i);
    if (lvl > v) GRID6[i] = lvl;
  }
  function stamp(x, y, r, lvl) {
    if (r <= 0.5) return mark(Math.round(x), Math.round(y), lvl);
    const r2 = r * r;
    for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
      const dy = py + 0.5 - y;
      for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
        const dx = px + 0.5 - x;
        if (dx * dx + dy * dy <= r2) mark(px, py, lvl);
      }
    }
  }
  function flush(p, cols, alphas) {
    for (const i of HIT4) {
      const v = GRID6[i];
      GRID6[i] = 0;
      const x = i % N - HALF, y = (i / N | 0) - HALF, a = alphas ? alphas[v - 1] : 1;
      if (a >= 1) p.px(x, y, cols[v - 1]);
      else if (a > 0) p.dot(x, y, cols[v - 1], a);
    }
    HIT4.length = 0;
  }
  var walk2 = (pts, fn) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, Math.hypot(bx - ax, by - ay));
      for (let d = 0; d <= l; d += 0.5) fn(ax + (bx - ax) * d / l, ay + (by - ay) * d / l, i);
    }
  };
  function stroke(p, b, k, C, s = 1, o = {}) {
    if (k <= 0.02) return;
    const lk = o.light ?? 0.5;
    for (const q of b.paths) {
      const trunk = q.w >= 1;
      if (!trunk && k < 0.5) continue;
      const rh = (trunk ? k > 0.6 ? 2.1 : 1.6 : 1.1) * s, rb = (trunk ? k > 0.6 ? 1.3 : 0.8 : 0.5) * s;
      const pts = o.upTo !== void 0 && trunk ? q.pts.slice(0, Math.max(2, Math.ceil(q.pts.length * o.upTo))) : q.pts;
      walk2(pts, (x, y) => {
        stamp(x, y, rh, 1);
        stamp(x, y, rb, trunk ? 3 : 2);
        if (trunk && k > 0.3) o.core ? stamp(x, y, o.core, 4) : mark(x, y, 4);
      });
      for (let i = 0; i < pts.length - 1; i += 3) if (o.minY === void 0 || pts[i][1] > o.minY) p.glow(pts[i][0], pts[i][1], (trunk ? 14 : 7) * s, C[4], lk * k * q.w);
    }
    const a = o.a ?? 1;
    flush(p, o.hero ? [C[3], C[6], C[7], C[7]] : [C[2], C[4], C[5], C[7]], [a, a, a, a]);
  }
  function crackle(p, b, k, C, glowK = 0.5, a = 1) {
    if (k <= 0.02) return;
    for (const q of b.paths) {
      const thick = q.w >= 1;
      walk2(q.pts, (x, y) => {
        if (k > 0.45 && thick) for (const [dx, dy] of CROSS2) mark(x + dx * 1.5, y + dy * 1.5, 1);
        if (k > 0.25 && (thick || q.w > 0.4)) mark(x + 1, y, 2), mark(x, y + 1, 2);
        mark(x, y, thick && k > 0.3 ? 4 : 3);
      });
      for (let i = 0; i < q.pts.length - 1; i += 3) p.glow(q.pts[i][0], q.pts[i][1], (thick ? 9 : 5) * (0.5 + k * 0.5), C[4], glowK * k * q.w);
    }
    flush(p, [C[3], C[5], C[5], C[7]], [Math.min(1, (k - 0.45) * 1.6) * a, a, a, a]);
  }
  var CROSS2 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function trace(p, pts, c, a = 1, from = 0, to = pts.length - 1) {
    for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, a);
  }
  function scorch(p, cx, cy, rx, T02, fade = 1, ry = Math.max(2.5, rx * 0.12)) {
    if (fade <= 0) return;
    for (let y = Math.floor(cy); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const n = rand(x, y, 41), T = T02 * (1.25 - d) - n * 0.35;
        if (T > 0.06) {
          const c = FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))];
          p.dot(x, y, c, fade);
          if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
        } else p.dot(x, y, d < 0.5 ? SOOT6 : SOOT23, (d < 0.95 - n * 0.3 ? 1 : 1 - d) * fade);
      }
  }
  var heat = (T) => T > 0.06 ? FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))] : 0;
  function flight(x, y, vx, vy, age, { g = 0.45, drag = 2.2, floor = Infinity, bounce = 0.45 } = {}) {
    const dt = 1 / 120;
    for (let s = 0; s < age; s += dt) {
      const h = Math.min(dt, age - s);
      vy += GRAVITY * g * h;
      vx -= vx * drag * h;
      vy -= vy * drag * h;
      const ny = y + vy * h;
      x += vx * h;
      if (vy > 0 && y <= floor && ny >= floor) vy = -vy * bounce, vx *= 0.7, y = floor - 0.25;
      else y = ny;
    }
    return [x, y, vx, vy];
  }
  function spark2(p, x, y, vx, vy, k, S) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, head3 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
    p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head3 : S[S.length - 1]);
    p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head3);
    p.glow(x, y, 3, head3, 0.45 * k);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/charge-up.js
  var meta23 = {
    name: "Charge up",
    desc: "Sparks streak and arcs whip in to a crackling core at the caster's hand that swells and pulses faster, then it flashes and bursts: bolts every way, a ring, a spray of sparks.",
    tags: ["lightning", "electric", "charge", "spell", "power-up", "actor", "one-shot"],
    size: [272, 184],
    origin: [124, 148],
    duration: 2.7,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: VOLT, sparks: PLASMA, charge: 1.6, seed: 4 }
  };
  var HOLD2 = { ...READY, crouch: 3, lean: -2, fx: 15, fy: -21, bx: 9, by: -17, ffx: 9, fbx: -7 };
  var BURST = { turn: 1.15, y: -2, crouch: 0, lean: -2, fx: -13, fy: -37, bx: 14, by: -36, ffx: -2, ffy: -6, fbx: 3, fby: -6 };
  var act4 = {
    onBody: true,
    follow: 0,
    poses: [
      [-0.36, READY],
      [0, HOLD2],
      [0.8, { ...HOLD2, crouch: 4 }],
      [1.4, { ...HOLD2, crouch: 6, lean: 0 }],
      [1.59, { ...HOLD2, crouch: 7, lean: 0 }],
      [1.6, BURST, "snap"],
      [1.95, { ...BURST, y: 0, crouch: 2, fy: -30, by: -30, ffy: -4, fby: -4 }],
      [2.7, READY]
    ],
    hits: [{ t: 1.6, stop: 0.14, shake: 0.3, amp: 3 }],
    dust: [{ t: 1.6, x: 10, n: 6, dir: 1 }, { t: 1.6, x: -10, n: 6, dir: -1 }]
  };
  var CX2 = 15;
  var CY = -21;
  var BK = [1, 0.7, 0.95, 0.5, 0.8, 0.35];
  var ASH = hex("#5b5566");
  var edges = /* @__PURE__ */ new WeakMap();
  function edgeOf(A) {
    let e = edges.get(A.mask);
    if (e) return e;
    const m = A.mask, on = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.data[y * m.w + x];
    e = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) e.push([A.x + x, A.y + y]);
    edges.set(A.mask, e);
    return e;
  }
  function create16(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), REL = o.charge, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: o.sparks }), lights = new Lights();
    const bolts = Array.from({ length: 8 }, (_, i) => {
      const a = i / 8 * TAU + R4.range(-0.25, 0.25), L = R4.range(44, 72), x1 = CX2 + Math.cos(a) * L, y1 = Math.min(0, CY + Math.sin(a) * L);
      return { x1, y1, t0: REL + R4.range(0, 0.05) };
    });
    const arcs2 = [];
    let t = 0, released = false, phase = 0, beats = [];
    const level3 = () => clamp(t / REL);
    return {
      update(dt) {
        t += dt;
        const k = level3(), e = k * k;
        if (t < REL) {
          for (let acc = (60 + 360 * e) * dt; acc > 0; acc--) {
            if (acc < 1 && !R4.chance(acc)) break;
            const a = R4.range(0, TAU), d = R4.range(30, 72) * (1 - 0.35 * k), life = R4.range(0.16, 0.26), sp = d / life * 0.95;
            ps.spawn(P.MOTE, CX2 + Math.cos(a) * d, Math.min(-2, CY + Math.sin(a) * d), -Math.cos(a) * sp - Math.sin(a) * sp * 0.4, -Math.sin(a) * sp + Math.cos(a) * sp * 0.4, life, R4.pick([C[7], C[6], C[5]]), 1);
          }
          if (k > 0.2 && R4.chance((2 + 16 * e) * dt)) {
            const a = R4.range(0, TAU), d = R4.range(20, 40);
            arcs2.push({ x: CX2 + Math.cos(a) * d, y: Math.min(-3, CY + Math.sin(a) * d), t, seed: R4.int(0, 1e6) });
          }
          phase += (1.5 + 11 * e) * dt;
          if (phase >= 1) phase -= 1, beats.push(t);
          if (R4.chance(4 * e * dt)) ps.spawn(P.STAR, CX2 + R4.range(-14, 14), CY + R4.range(-14, 10), 0, -4, R4.range(0.2, 0.35), C[6], R4.range(1, 2));
        } else if (!released) {
          released = true;
          lights.add(CX2, CY, 110, C[4], 0.8, 0.5);
          lights.add(CX2, CY, 28, WHITE, 0.6, 0.08);
          for (let i = 0; i < 70; i++) {
            const a = R4.range(0, TAU), sp = R4.range(140, 330) * (Math.sin(a) > 0.4 ? 0.55 : 1);
            ps.spawn(Math.sin(a) < -0.2 && R4.chance(0.35) ? P.MOTE : P.SPARK, CX2, CY, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.25, 0.55), R4.pick([C[7], C[6], C[5]]), R4.range(0.8, 1.4));
          }
          for (let i = 0; i < 10; i++) {
            const a = R4.range(0, TAU), sp = R4.range(60, 160);
            ps.spawn(P.STAR, CX2, CY, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.4, 0.8), R4.chance(0.5) ? C[6] : C[5], R4.range(1.2, 2.4));
          }
          for (let i = 0; i < 4; i++) ps.spawn(P.SMOKE, CX2 + R4.range(-5, 5), CY + R4.range(-4, 4), R4.range(-12, 12), -R4.range(8, 18), R4.range(0.6, 0.85), mix(ASH, C[4], 0.3), R4.range(3, 5), R4.range(0.05, 0.15));
        }
        beats = beats.filter((b) => t - b < 0.22);
        for (let i = arcs2.length - 1; i >= 0; i--) if (t - arcs2[i].t > 0.07) arcs2.splice(i, 1);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const k = level3();
        if (t < REL) p.glow(CX2 * 0.5, -3, 40, C[3], 0.3 * k * k);
        ps.draw(p, "back");
      },
      draw(p) {
        const k = level3(), e = k * k, f = Math.floor(t * 30 + 1e-4), A = o.actor;
        if (t < REL) {
          const jit = k > 0.85 ? (f % 2 ? 1 : -1) * ((k - 0.85) / 0.15) : 0, x = CX2 + jit, y = CY, pr = 0.5 + 0.5 * Math.sin(phase * TAU);
          for (const [ex, ey] of edgeOf(A)) {
            const d = Math.hypot(ex + 0.5 - x, ey + 0.5 - y);
            if (d < 6 + 10 * k && e > 0.08) p.px(ex, ey, d < 4 + 6 * k && e > 0.4 ? C[6] : C[4]);
          }
          for (const b of beats) {
            const q = (t - b) / 0.22;
            p.ring(x, y, 4 + 20 * (1 - ease.inQuad(q)) * (0.5 + k), 1, q > 0.6 ? C[6] : C[4], 0.4 + 0.6 * q);
          }
          for (const a of arcs2) crackle(p, zigzag(rng(a.seed, f), a.x, a.y, x, y, 0.35, 0.4), 0.85, C, 0.4);
          const r = 1.2 + 6.5 * e + pr * (0.5 + 1.2 * k);
          p.circle(x, y, r + 1.3, C[2]);
          p.circle(x, y, r, C[4]);
          p.circle(x - r * 0.12, y - r * 0.12, r * 0.7, C[5]);
          p.circle(x, y, r * 0.38, WHITE);
          if (r > 3)
            for (const s of [0, Math.PI])
              for (let a = 0; a < 1.3; a += 0.12) {
                const ang = t * 10 + s + a, rr = r * (0.62 + 0.1 * Math.sin(a * 3));
                p.dot(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, a < 0.5 ? WHITE : C[6]);
              }
          if (k > 0.35) {
            const q = rng(o.seed, 5, f), a = q.range(0, TAU), l = q.range(3, 6) * (0.5 + k);
            crackle(p, zigzag(q, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l), 0.4, 0.3), 0.7, C, 0.3);
          }
          p.glow(x, y, 12 + 30 * k, C[4], 0.35 + 0.45 * k);
          p.glow(x, y, 6 + 6 * k, C[6], 0.25 + 0.3 * k);
        } else {
          const a = t - REL;
          if (a < 0.07) p.mask(A.mask, A.x, A.y, a < 0.035 ? WHITE : C[6]);
          if (a < 0.22) {
            const q2 = a / 0.22;
            flare(p, CX2, CY, 46 * Math.pow(1 - q2, 1.4), 1 - q2, C);
            if (q2 < 0.3) p.circle(CX2, CY, 12 * (1 - q2 * 2.5) + 1.5, WHITE);
          }
          for (const [i, b] of bolts.entries()) {
            const ba = Math.floor((t - b.t0) * 30 + 1e-4);
            if (t < b.t0 || ba >= BK.length) continue;
            stroke(p, zigzag(rng(o.seed, 3, i, ba >> 1), CX2, CY, b.x1, b.y1, 0.25, 0.75), BK[ba], C, ba === 0 ? 0.95 : 0.75, { hero: ba === 0 });
            if (b.y1 > -1) p.glow(b.x1, -3, 18, C[5], 0.5 * BK[ba]);
          }
          const q = a / 0.45;
          if (q < 1) {
            const r = 8 + 80 * ease.outCubic(q), hide = (rr) => (v, g) => CY + Math.sin(g) * rr > -1 ? 0 : 1.1 - q;
            p.ring(CX2, CY, r, Math.max(1, 3 * (1 - q)), q < 0.25 ? WHITE : C[5], hide(r));
            const r2 = 6 + 56 * ease.outCubic(Math.min(1, q * 1.3));
            p.ring(CX2, CY, r2, 1, C[4], (v, g) => CY + Math.sin(g) * r2 > -1 ? 0 : 0.8 - q);
            p.glow(CX2, CY - 6, Math.min(r * 0.9, 46), C[3], 0.42 * (1 - q) * (1 - q));
          }
          if (a > 0.15 && a < 0.5) {
            const qq = rng(o.seed, 8, f), ang = qq.range(0, TAU), l = qq.range(5, 10);
            crackle(p, zigzag(qq, CX2, CY, CX2 + Math.cos(ang) * l, CY + Math.sin(ang) * l, 0.45, 0.3), 0.8 * (1 - (a - 0.15) / 0.35) + 0.15, C, 0.3);
          }
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/lightning-strike.js
  var lightning_strike_exports = {};
  __export(lightning_strike_exports, {
    create: () => create17,
    meta: () => meta24
  });
  var meta24 = {
    name: "Lightning strike",
    desc: "A targeted strike: a sigil charges on the floor, the scene darkens, a thick bolt slams into it, arcs race out along the cracks it splits, the channel crumbles to a scorch.",
    tags: ["lightning", "electric", "strike", "spell", "target", "impact", "ground", "one-shot"],
    size: [240, 264],
    origin: [120, 228],
    duration: 3,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: VOLT, sparks: PLASMA, seed: 5 }
  };
  var W2 = 120;
  var TOP3 = -224;
  var RX4 = 28;
  var SY3 = 0.22;
  var REACH = 52;
  var LEAD0 = 0.48;
  var STEPS = 9;
  var MEET = -30;
  var STROKES = [{ t: 0.76, k: 1 }, { t: 1.04, k: 0.8 }, { t: 1.26, k: 0.55 }];
  var FLICK = [1, 0.72, 0.3, 0.95, 0.5, 0.8, 0.22];
  var level2 = (a) => a < 0 ? 0 : FLICK[Math.floor(a * 30 + 1e-4)] ?? 0;
  var NIGHT = hex("#04030a");
  var DUST3 = hex("#6e6382");
  var ASH2 = hex("#5b5566");
  var STONE = ["#655b7a", "#4a4263", "#342d45"].map(hex);
  var S1 = STROKES[0].t;
  function cracks(R4) {
    const out = [];
    const grow = (x, y, a, len2, w, d, depth) => {
      const pts = [[x, y, d]];
      for (let s = 0; s < len2; s += 1.5) {
        a += R4.range(-0.32, 0.32);
        x += Math.cos(a) * 1.5;
        y = clamp(y + Math.sin(a) * 0.45, 0, 5);
        d += 1.5;
        pts.push([x, y, d]);
        if (depth < 2 && s > 3 && R4.chance(0.09)) grow(x, y, a + R4.sign() * R4.range(0.5, 1.2), (len2 - s) * R4.range(0.3, 0.6), w * 0.6, d, depth + 1);
      }
      out.push({ pts, w });
    };
    for (let i = 0; i < 6; i++) grow(R4.range(-1, 1), R4.range(0, 1), i % 2 ? R4.range(-0.5, 0.7) : Math.PI + R4.range(-0.7, 0.5), REACH * R4.range(0.55, 1), 1, 0, 0);
    return out;
  }
  function sigil(p, t, C, k, near) {
    const reveal = clamp(t / 0.22), spin = t * 0.8, burnt = t > S1 ? t - S1 : -1;
    if (burnt > 0.45) return;
    const a0 = burnt < 0 ? 1 : burnt < 0.07 ? 1 : 1 - (burnt - 0.07) / 0.38, hot = burnt >= 0 && burnt < 0.07;
    const on = (a) => Math.sin(a) >= 0 === near;
    const from = (a) => Math.abs(((a - Math.PI / 2) % TAU + TAU + Math.PI) % TAU - Math.PI) / Math.PI;
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + spin;
      if (!on(a) || from(a) > reveal) continue;
      for (const da of [0, 0.06, 0.12]) {
        const x = Math.cos(a + da) * RX4, y = Math.sin(a + da) * RX4 * SY3;
        p.dot(x, y, hot ? WHITE : near ? k > 0.7 ? C[6] : C[5] : k > 0.7 ? C[4] : C[3], a0);
        if (near) p.dot(x, y + 1, hot ? C[6] : C[2], a0);
      }
      if (i % 3 === 0) p.glow(Math.cos(a) * RX4, Math.sin(a) * RX4 * SY3, 5, C[4], 0.3 * k * a0);
    }
    for (let j = 0; j < 4; j++) {
      const a = spin * -0.5 + j * TAU / 4 + Math.PI / 4;
      if (!on(a) || reveal < 1) continue;
      p.line(Math.cos(a) * (RX4 - 5), Math.sin(a) * (RX4 - 5) * SY3, Math.cos(a) * (RX4 + 5), Math.sin(a) * (RX4 + 5) * SY3, hot ? WHITE : near ? C[6] : C[4], a0);
    }
    if (t > 0.3)
      for (let a = 0; a < TAU; a += 0.09) {
        if (!on(a)) continue;
        p.dot(Math.cos(a) * 14, Math.sin(a) * 14 * SY3, hot ? WHITE : near ? C[4] : C[2], a0 * clamp((t - 0.3) / 0.12));
      }
    if (near && burnt < 0) {
      const pulse = 0.6 + 0.4 * Math.sin(t * (10 + 30 * k));
      p.px(0, 0, k > 0.5 ? WHITE : C[6]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) p.px(dx, dy, C[5]);
      p.glow(0, -1, 10 + 10 * k, C[5], 0.3 + 0.4 * k * pulse);
    }
  }
  function keep(b) {
    const paths = [];
    for (const q of b.paths) {
      const pts = [];
      for (const pt of q.pts) {
        if (Math.abs(pt[0]) > W2 - 5 || pt[1] > -3 || pt[1] < TOP3 + 6) break;
        pts.push(pt);
      }
      if (q.w >= 1 || pts.length > 3) paths.push({ w: q.w, pts: q.w >= 1 ? q.pts : pts });
    }
    return { paths };
  }
  function create17(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: o.sparks }), hot = new Particles({ rng: R4, ground: floor }), lights = new Lights();
    const X0 = R4.range(8, 18) * (R4.chance(0.5) ? 1 : -1);
    const main = keep(zigzag(R4, X0, TOP3, 0, -1, 0.17, 0.5)), trunk = main.paths[0].pts;
    const drift2 = (dx) => (x, y) => [x + dx * Math.sin(Math.PI * y / TOP3), y];
    const bolts = [main, bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(1.5)), bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(3))];
    const chan = (i) => bolts[i].paths[0].pts, last = STROKES[STROKES.length - 1], end = chan(STROKES.length - 1);
    const tree = cracks(R4);
    const gone = end.map(([, y], i) => last.t + 0.25 + 0.75 * (0.55 * rand(o.seed, i, 5) + 0.45 * (1 - y / TOP3)));
    let t = 0, struck = -1;
    const now = () => {
      for (let i = STROKES.length - 1; i >= 0; i--) if (t >= STROKES[i].t) return { i, s: STROKES[i], a: t - STROKES[i].t, k: level2(t - STROKES[i].t) * STROKES[i].k };
      return null;
    };
    const charge = () => clamp(t / S1) ** 1.5;
    const heatAt = () => struck < 0 ? 0 : Math.max(...STROKES.slice(0, struck + 1).map((s) => s.k * Math.pow(clamp(1 - (t - s.t) / 1.6), 1.4)));
    return {
      update(dt) {
        t += dt;
        for (const [i, s] of STROKES.entries()) {
          if (struck >= i || t < s.t) continue;
          struck = i;
          const k = s.k;
          lights.add(0, -50, 120, C[4], 0.55 * k, 0.4);
          lights.add(0, -3, 24, WHITE, 0.5 * k, 0.1);
          for (let j = 0; j < Math.round(44 * k); j++) {
            const a = -Math.PI / 2 + R4.range(-1.3, 1.3), sp = R4.range(110, 320) * (0.65 + 0.35 * k);
            ps.spawn(P.SPARK, R4.range(-1.5, 1.5), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.55));
          }
          for (let j = 0; j < Math.round(12 * k); j++) {
            const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 220);
            hot.spawn(P.SPARK, R4.range(-2, 2), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.5, 1));
          }
          for (let j = 0; j < Math.round(5 * k); j++) hot.spawn(P.EMBER, R4.range(-4, 4), -2, R4.range(-25, 25), -R4.range(30, 80), R4.range(0.8, 1.5));
          for (let j = 0; j < Math.round(18 * k); j++) {
            const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(50, 190);
            ps.spawn(P.GRIT, R4.range(-3, 3), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 1.5), R4.pick(STONE), R4.chance(0.35) ? 2 : 1);
          }
          for (let j = 0; j < 8; j++) ps.spawn(P.DUST, R4.range(-3, 3), -1, R4.sign() * R4.range(30, 110), -R4.range(4, 24), R4.range(0.4, 0.8), DUST3, R4.range(1.5, 3));
          for (let j = 0; j < Math.round(4 * k); j++) ps.spawn(P.SMOKE, R4.range(-8, 8), -4, R4.range(-10, 10), -R4.range(10, 25), R4.range(1.1, 1.6), mix(ASH2, C[2], 0.3), R4.range(3, 6), R4.range(0.05, 0.25));
        }
        if (struck >= 0 && t < 1.7 && R4.chance(6 * dt)) ps.spawn(P.SMOKE, R4.range(-8, 8), -2, R4.range(-4, 4), -R4.range(9, 17), R4.range(1, 1.3), 0, R4.range(2, 3.5));
        for (let i = 0; i < gone.length - 1; i++)
          if (gone[i] <= t && gone[i] > t - dt && rand(o.seed, i, 6) < 0.5) {
            const [x, y] = end[i];
            ps.spawn(P.MOTE, x, y, R4.range(-8, 8), R4.range(6, 22), R4.range(0.4, 0.8), R4.chance(0.5) ? C[5] : C[4], R4.range(0.5, 0.9));
          }
        ps.update(dt);
        hot.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const dark = 0.5 * smooth(0.46, 0.66, t) * (1 - smooth(S1 - 0.01, S1 + 0.02, t));
        if (dark > 0.01)
          for (let y = -228; y < 36; y++)
            for (let x = -W2; x < W2; x++) {
              const d = Math.hypot(x / W2, (y + 96) / 132), a = dark * (1 - smooth(0.55, 1, d));
              if (a > 0.01) p.blend(x + 0.5, y + 0.5, NIGHT, a);
            }
        sigil(p, t, C, charge(), false);
        if (struck >= 0) {
          const s = now(), front = REACH * ease.outCubic(clamp((t - S1) / 0.35)), T02 = heatAt(), fade = 1 - smooth(2.3, 2.95, t);
          const elec = s.a < 0.14 ? s.s.k * (1 - s.a / 0.14) : 0;
          for (const br of tree)
            for (const [x, y, d] of br.pts) {
              if (d > front) break;
              const q = d / REACH, n = rand(Math.round(x * 2), Math.round(y * 2), 9), fresh = d > front - 6 && front < REACH;
              const T = T02 * (1.15 - q) * (br.w < 1 ? 0.8 : 1) - n * 0.25, c = fresh || elec > 0.3 && n < 0.85 ? q < 0.5 ? WHITE : C[6] : heat(T) || SOOT23;
              p.dot(x, y + 1, SOOT6, fade);
              p.dot(x, y, c, fade);
              if (br.w >= 1 && d < 9) p.dot(x, y + 2, SOOT6, fade);
              if ((fresh || elec > 0.3) && (Math.round(d) & 3) === 0) p.glow(x, y, 7, C[5], 0.4);
              else if (T > 0.2 && (Math.round(d) & 3) === 0) p.glow(x, y, 5, c, 0.2 * T);
            }
          scorch(p, 0, 0, 12, T02, fade);
          if (T02 > 0) p.glow(0, -2, 34, heat(0.55), 0.3 * T02);
        }
        ps.draw(p, "back");
        hot.draw(p, "back");
      },
      draw(p) {
        const s = now(), f = Math.floor(t * 30 + 1e-4), k = charge();
        sigil(p, t, C, k, true);
        if (t > 0.15 && t < S1) {
          const r = rng(o.seed, 61, f);
          for (let i = 0; i < Math.round(1 + 4 * k); i++) {
            const a = r.range(0, TAU), x = Math.cos(a) * RX4, y = Math.sin(a) * RX4 * SY3;
            crackle(p, zigzag(r, x, y, x + r.range(-2.5, 2.5), y - r.range(4, 9) * (0.6 + k), 0.45, 0.3), 0.45 + 0.4 * k, C, 0.3);
          }
          p.glow(0, -2, 36, C[4], 0.12 + 0.3 * k);
        }
        if (t >= LEAD0 && t < S1) {
          const u = clamp((t - LEAD0) / (S1 - LEAD0)), st = Math.min(STEPS, Math.floor(u * STEPS) + 1), fresh = 1 - u * STEPS % 1;
          const reach = TOP3 + (MEET - TOP3) * Math.pow(st / STEPS, 1.2), prev = TOP3 + (MEET - TOP3) * Math.pow((st - 1) / STEPS, 1.2);
          for (const q of main.paths) {
            const tk = q.w >= 1;
            for (let i = 0; i < q.pts.length - 1; i++) {
              const [ax, ay] = q.pts[i], [bx, by] = q.pts[i + 1];
              if (by > reach) {
                if (ay <= reach && i > 0) p.px(ax, ay, WHITE), p.glow(ax, ay, 7, C[5], 0.5 * fresh + 0.15);
                break;
              }
              const young = by > prev;
              p.line(ax, ay, bx, by, young ? fresh > 0.4 ? tk ? C[6] : C[5] : C[4] : tk ? C[3] : C[2]);
              if (i % 4 === 0 && ay > TOP3 + 14) p.glow(ax, ay, young ? 8 : 5, C[4], young ? 0.3 * fresh + 0.1 : 0.12);
            }
          }
          if (t > 0.62) {
            const h = -MEET * ease.outQuad((t - 0.62) / (S1 - 0.62)), r = rng(o.seed, 77, f);
            const b = zigzag(r, 0, -1, r.range(-2, 2), -Math.max(3, h), 0.3, 0.3), tip = b.paths[0].pts.at(-1);
            crackle(p, b, 0.85, C, 0.45);
            p.px(tip[0], tip[1], WHITE);
            p.glow(tip[0], tip[1], 9, C[5], 0.5);
          }
        }
        const next = STROKES.find((q) => q.t > t);
        if (next && next !== STROKES[0] && t > next.t - 0.06) {
          const tr = chan(STROKES.indexOf(next)), u = (t - (next.t - 0.06)) / 0.06, i1 = Math.floor(u * tr.length);
          trace(p, tr, C[3], 1);
          trace(p, tr, C[6], 1, i1 - 18, i1);
          for (let i = Math.max(0, i1 - 18); i < Math.min(tr.length, i1); i += 4) if (tr[i][1] > TOP3 + 14) p.glow(tr[i][0], tr[i][1], 9, C[4], 0.35);
        } else if (s && s.k > 0) {
          const hero = s.i === 0 && s.a < 1 / 30;
          stroke(p, bolts[s.i], s.k, C, s.i === 0 ? 1.5 : 1.2, { hero, core: s.k > 0.6 ? hero ? 1.2 : 0.8 : 0, minY: TOP3 + 14 });
          const r = 4.5 * s.k;
          p.circle(0, -1, r + 1.5, C[2]);
          p.circle(0, -1, r + 0.5, C[5]);
          p.circle(0, -1, r * 0.65, WHITE);
          if (s.a < 0.07) sparkle(p, 0, -2, Math.round(12 * s.k * (1 - s.a / 0.07)), C[6], C[4], 0.25);
          p.glow(0, -16, 96, C[3], 0.42 * s.k);
          p.glow(0, -3, 22, C[5], 0.3 * s.k);
          if (hero) p.glow(X0 * 0.5, -110, 170, C[3], 0.3);
        } else if (s) {
          const crumble = s.i === STROKES.length - 1, cool = clamp((s.a - 0.23) / 0.45), tr = chan(s.i);
          for (let i = 0; i < tr.length - 1; i++) {
            if (crumble && t >= gone[i]) continue;
            const h = crumble ? 1 - clamp((t - last.t - 0.23) / (gone[i] - last.t - 0.23)) : 1 - cool;
            p.line(tr[i][0], tr[i][1], tr[i + 1][0], tr[i + 1][1], h > 0.7 ? C[5] : h > 0.4 ? C[4] : h > 0.15 ? C[3] : C[2]);
            if (i % 6 === 0 && h > 0.3 && tr[i][1] > TOP3 + 14) p.glow(tr[i][0], tr[i][1], 6, C[4], 0.15 * h);
          }
        }
        if (s && s.a < 0.4) {
          const r = rng(o.seed, 91, f), run = s.i === 0 ? REACH * ease.outCubic(clamp(s.a / 0.35)) : REACH * clamp(s.a / 0.22);
          for (const br of tree) {
            if (br.w < 1 || r.next() < 0.3) continue;
            const i1 = br.pts.findIndex(([, , d]) => d > run), j1 = i1 < 0 ? br.pts.length : i1, j0 = Math.max(0, j1 - r.int(7, 13));
            const pts = br.pts.slice(j0, j1).map(([x, y]) => [x + r.range(-0.6, 0.6), y - 1.5 - r.range(0, 2.5)]);
            if (pts.length > 1) crackle(p, { paths: [{ pts, w: 1 }] }, 0.9 * (1 - s.a / 0.4) + 0.1, C, 0.35);
          }
        }
        ps.draw(p, "front");
        hot.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/storm-cloud.js
  var storm_cloud_exports = {};
  __export(storm_cloud_exports, {
    draw: () => draw8,
    meta: () => meta25
  });
  var meta25 = {
    name: "Storm cloud",
    desc: "A storm cloud boils overhead, billows lit from inside by flickering discharges, ragged scud under its flat dark base; rain slants down and once a loop a bolt cracks to the floor.",
    tags: ["lightning", "storm", "weather", "cloud", "rain", "ambient", "loop"],
    size: [168, 176],
    origin: [84, 164],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: VOLT, sparks: PLASMA, cloud: ["#09070f", "#120f1e", "#1b182e", "#252640", "#323758", "#464d78", "#646b9c"], rain: ["#2b3250", "#46527a", "#6d7cab", "#a5b5e0"], seed: 8 }
  };
  var FPS = 30;
  var N2 = 90;
  var P2 = 3;
  var BASE2 = -100;
  var TOP4 = -156;
  var TH2 = 0.35;
  var VIS = Math.sqrt(1 - Math.sqrt(TH2));
  var BILLOWS = [
    [-6, -132, 17],
    [18, -127, 14],
    [-28, -122, 12],
    [38, -118, 10],
    [0, -142, 12],
    [14, -149, 19, 0.38],
    [40, -148, 14, 0.34],
    [-48, -113, 10],
    [55, -110, 9],
    [-17, -115, 13],
    [22, -113, 12],
    [-42, -104, 11],
    [-10, -104, 12],
    [20, -104, 11],
    [48, -103, 9],
    [-63, -104, 7],
    [66, -103, 6]
  ];
  var FLASHES = [[7, 2, 0.8], [8, 9, 0.55], [29, 1, 0.75], [31, 10, 1], [33, 3, 0.5], [70, 0, 0.8], [71, 4, 0.55], [72, 5, 0.35]];
  var BOLT = 52;
  var BOLT_B = 12;
  var BK2 = [1, 0.7, 0.3, 0.95, 0.5, 0.75, 0.2];
  var W02 = -84;
  var H02 = TOP4 - 6;
  var GW = 168;
  var GH = BASE2 + 8 - H02;
  var FIELD = new Float32Array(GW * GH);
  var GX = new Float32Array(GW * GH);
  var GY = new Float32Array(GW * GH);
  var LIT = new Float32Array(GW * GH);
  function billows(seed, ph) {
    return BILLOWS.map(([x, y, v, sq = 1], i) => {
      const top = y < -112 && sq === 1, boil = 0.82 + 0.3 * Math.sin(Math.PI * ((ph + i * 0.37) % 1)) ** 2;
      return { sq, x: x + 3.5 * loopNoise(ph, 0.7, seed + i) + (sq < 1 ? 4 * loopNoise(ph, 0.5, seed + i + 90) : 0), y: y + 2 * loopNoise(ph, 0.7, seed + i + 30) - (top ? 4 * (boil - 0.97) : 0), r: v * (top ? boil : 1 + 0.08 * loopNoise(ph, 0.6, seed + i + 60)) / VIS };
    });
  }
  function cloud(p, B2, ph, seed, K, C, flashes) {
    FIELD.fill(0);
    GX.fill(0);
    GY.fill(0);
    LIT.fill(0);
    for (const [i, b] of B2.entries()) {
      const k = flashes.get(i) ?? 0, r2 = b.r * b.r, ry = b.r * b.sq;
      for (let y = Math.max(0, Math.floor(b.y - ry - H02)); y < Math.min(GH, Math.ceil(b.y + ry - H02)); y++)
        for (let x = Math.max(0, Math.floor(b.x - b.r - W02)); x < Math.min(GW, Math.ceil(b.x + b.r - W02)); x++) {
          const dx = x + W02 + 0.5 - b.x, dy = (y + H02 + 0.5 - b.y) / b.sq, d2 = (dx * dx + dy * dy) / r2;
          if (d2 >= 1) continue;
          const j = y * GW + x, u = 1 - d2, c = u * u;
          FIELD[j] += c;
          GX[j] += -4 * u * dx / r2;
          GY[j] += -4 * u * dy / (r2 * b.sq);
          if (k) LIT[j] += k * (0.25 + 0.75 * c) * (d2 < 1 ? 1 : 0);
        }
    }
    const ramp2 = [...K, C[3], C[4], C[5], C[6]], n = K.length;
    for (let y = 0; y < GH; y++) {
      const cy = y + H02 + 0.5;
      for (let x = 0; x < GW; x++) {
        const j = y * GW + x;
        if (FIELD[j] < TH2 - 0.06) continue;
        const cx = x + W02 + 0.5, base = BASE2 + 1.5 * tileNoise(cx * 0.12 + 9 * ph, 3, 9, 0, seed + 5);
        const F = FIELD[j] * (1 - smooth(base - 3, base, cy)) + 0.05 * tileNoise(cx * 0.21 + 18 * ph, cy * 0.21, 18, 0, seed);
        if (F < TH2) continue;
        const gl = Math.hypot(GX[j], GY[j]) || 1, lam = -(GX[j] * 0.42 + GY[j] * 0.9) / gl, edge = Math.min(1, gl * 5) * (F < TH2 + 0.08 ? 1 : 0.55);
        const h = 1 - 2 * clamp((cy - TOP4) / (BASE2 - TOP4));
        let i = 2.7 + 2.2 * h + 1.3 * lam * edge + 0.4 * tileNoise(cx * 0.16 + 12 * ph, cy * 0.16, 12, 0, seed + 9);
        if (F < TH2 + 0.05 && lam > 0.3 && h > -0.5) i += 1;
        if (cy > base - 6) i -= 1;
        i = clamp(Math.round(i), 0, n - 1);
        const L = LIT[j] * (0.7 + 0.6 * tileNoise(cx * 0.2 - 14 * ph, cy * 0.2, 14, 0, seed + 3));
        if (L > 0.12) i = Math.min(ramp2.length - 1, i + Math.round(L * 5.5));
        p.px(cx, cy, ramp2[i]);
      }
    }
  }
  function scud(p, ph, seed, K) {
    const r = rng(seed, 13);
    for (let w = 0; w < 6; w++) {
      const x0 = r.range(-60, 60), y0 = BASE2 + r.range(3, 9), rx = r.range(10, 20), ry = r.range(1.3, 2.2), off = r.next(), u = (ph + off) % 1, a = Math.sin(Math.PI * u) ** 0.8;
      const xc = x0 + 16 * (u - 0.5);
      for (let y = Math.floor(y0 - ry - 1); y <= y0 + ry + 1; y++)
        for (let x = Math.floor(xc - rx - 1); x <= xc + rx + 1; x++) {
          const dx = (x + 0.5 - xc) / rx, dy = (y + 0.5 - y0) / ry, nz = tileNoise((x + 0.5) * 0.35 + 10 * ph + w * 7, (y + 0.5) * 0.5, 10, 0, seed + 20 + w);
          const v = (1 - dx * dx - dy * dy) * a + 0.6 * nz - 0.25;
          if (v > 0) p.blend(x + 0.5, y + 0.5, v > 0.4 ? K[2] : K[3], Math.min(0.6, 0.2 + v * 0.7));
        }
    }
  }
  function draw8(p, t, o) {
    const C = fit(o.palette, 8), K = fit(o.cloud, 7), RN = fit(o.rain, 4), S = o.sparks.map(hex), f = Math.floor(t * FPS + 1e-6) % N2, ph = f / N2;
    const B2 = billows(o.seed, ph), br = rng(o.seed, 5, BOLT), ba = f - BOLT;
    const bx0 = BILLOWS[BOLT_B][0] + br.range(-4, 4), bx1 = br.range(-24, 24);
    const flashes = new Map(FLASHES.filter(([ff]) => ff === f).map(([, b, k]) => [b, k]));
    if (ba >= 0 && ba < BK2.length) flashes.set(BOLT_B, Math.max(flashes.get(BOLT_B) ?? 0, BK2[ba]));
    const lights = [...flashes].map(([b, k]) => ({ x: B2[b].x, y: B2[b].y, k, r: B2[b].r * VIS * (B2[b].sq < 1 ? 1.6 : 2.2) }));
    const flash = lights.reduce((s, l) => Math.max(s, l.k), 0);
    cycle(t, P2, 150, o.seed + 11, (g) => g.range(0.5, 0.62), (age, life, r) => {
      const x0 = r.range(-62, 62), vy = r.range(190, 240), vx = -vy * 0.18, tf = (0 - (BASE2 + 4)) / vy;
      if (age < tf) {
        const x = x0 + vx * age, y = BASE2 + 4 + vy * age, l = r.range(4, 6.5);
        p.line(x - vx * 0.018 * (l / 4), y - l, x, y, (u) => u > 0.7 ? flash > 0.5 ? C[5] : RN[3] : flash > 0.5 ? C[3] : RN[u > 0.35 ? 2 : 1]);
      } else if (age < tf + 0.12) {
        const x = x0 + vx * tf, a = (age - tf) / 0.12;
        for (const s of [-1, 1]) p.px(x + s * (1 + a * 2.5), -1 - Math.sin(a * Math.PI) * 2.5, a < 0.5 ? RN[3] : RN[2]);
        if (a < 0.4) p.px(x, 0, RN[3]);
      }
    });
    scud(p, ph, o.seed, K);
    cloud(p, B2, ph, o.seed, K, C, flashes);
    for (const l of lights) p.glow(l.x, l.y, l.r, C[4], 0.4 * l.k);
    p.glow(0, -122, 80, C[2], 0.05 + 0.22 * flash);
    for (const [ff, b, k] of FLASHES)
      if (ff === f && k > 0.6) {
        const r = rng(o.seed, 7, ff), x = B2[b].x;
        crackle(p, zigzag(r, x - r.range(12, 22), BASE2 - r.range(2, 6), x + r.range(12, 22), BASE2 - r.range(1, 5), 0.25, 0.5), 0.6, C, 0.4);
      }
    if (ba >= 0 && ba < BK2.length) {
      const k = BK2[ba];
      stroke(p, zigzag(rng(o.seed, 9, BOLT), bx0, BASE2 - 3, bx1, 0, 0.22, 0.7), k, C, ba === 0 ? 1.15 : 1, { hero: ba === 0 });
      p.circle(bx1, -1, 3 * k + 1.5, C[2]);
      p.circle(bx1, -1, 3 * k + 0.5, C[5]);
      p.circle(bx1, -1, 2 * k, WHITE);
      p.glow(bx1, -22, 78, C[3], 0.5 * k);
      p.glow(bx1, -3, 18, C[5], 0.45 * k);
      p.glow(bx0, BASE2, 84, C[4], 0.3 * k);
    }
    const sa = ((t - BOLT / FPS) % P2 + P2) % P2;
    for (let j = 0; j < 16; j++) {
      const q = rng(o.seed, 31, j), life = q.range(0.25, 0.6);
      if (sa >= life) continue;
      const a = -Math.PI / 2 + q.range(-1.3, 1.3), sp = q.range(60, 200), [x, y, vx, vy] = flight(bx1, -1, Math.cos(a) * sp, Math.sin(a) * sp, sa, { floor: 0 });
      spark2(p, x, y, vx, vy, 1 - sa / life, S);
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/lightning/thunderclap.js
  var thunderclap_exports = {};
  __export(thunderclap_exports, {
    act: () => act5,
    create: () => create18,
    meta: () => meta26
  });
  var meta26 = {
    name: "Thunderclap",
    desc: "A thunderclap round the caster: a white flash, forked bolts burst out and stab the floor, a heavy shock ring tears across the ground raising dust and grit, sparks streak away.",
    tags: ["lightning", "electric", "nova", "aoe", "spell", "shockwave", "one-shot"],
    size: [288, 156],
    origin: [144, 124],
    duration: 1.9,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: VOLT, sparks: PLASMA, reach: 104, seed: 6 }
  };
  var WIDE = { turn: 1.15, crouch: 5, lean: -1, fx: -15, fy: -33, bx: 15, by: -33, ffx: -7, fbx: 8 };
  var CLAP_ = { turn: 1.15, y: -2, crouch: 0, fx: -1, fy: -45, bx: 1, by: -45, ffx: -3, ffy: -5, fbx: 4, fby: -5 };
  var act5 = {
    onBody: true,
    follow: 0,
    target: { x: 104 },
    poses: [
      [-0.46, READY],
      [-0.18, WIDE],
      [0.08, { ...WIDE, crouch: 6 }],
      [0.12, CLAP_, "snap"],
      [0.55, { ...CLAP_, y: 0, ffy: -4, fby: -4, crouch: 1 }],
      [1.05, { turn: 1, crouch: 3, fx: -10, fy: -28, bx: 11, by: -28, ffx: -4, fbx: 5 }],
      [1.7, READY]
    ],
    hits: [
      { t: 0.12, stop: 0.13, shake: 0.3, amp: 3, target: false },
      { t: 0.42, push: 2, straw: 14, y: -8, skin: "shock", shiver: 0.5 },
      { t: 1.2, push: 0, straw: 0, flash: 0, skin: null }
    ]
  };
  var CLAP = 0.12;
  var CY2 = -22;
  var BK3 = [1, 0.7, 0.95, 0.5, 0.8, 0.3];
  var DUST4 = hex("#6e6382");
  var STONE2 = ["#655b7a", "#4a4263", "#342d45"].map(hex);
  var ASH3 = hex("#5b5566");
  function create18(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), REACH2 = o.reach, floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: o.sparks }), hot = new Particles({ rng: R4, ground: floor }), lights = new Lights();
    const bolts = Array.from({ length: 8 }, (_, i) => {
      const down = i % 2 === 0, side = i % 4 < 2 ? -1 : 1, a = down ? side > 0 ? R4.range(0.35, 0.75) : Math.PI - R4.range(0.35, 0.75) : side > 0 ? -R4.range(0.15, 1.2) : Math.PI + R4.range(0.15, 1.2);
      const L = down ? -CY2 / Math.sin(a) : R4.range(40, 62), x1 = Math.cos(a) * L, y1 = down ? 0 : CY2 + Math.sin(a) * L;
      return { down, x1, y1, t0: CLAP + R4.range(0, 0.06) };
    });
    const front = (t2) => t2 < CLAP ? 0 : 8 + (REACH2 - 8) * ease.outCubic(clamp((t2 - CLAP) / 0.5));
    let t = 0, clapped = false;
    const landed = bolts.map(() => false);
    return {
      update(dt) {
        t += dt;
        if (t < CLAP && R4.chance(60 * dt)) {
          const a = R4.range(0, TAU), d = R4.range(16, 30), T = R4.range(0.07, 0.1), v = d * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, Math.cos(a) * d, CY2 + Math.sin(a) * d * 0.8, -Math.cos(a) * v, -Math.sin(a) * v * 0.8, T, R4.chance(0.5) ? C[6] : C[5]);
        }
        if (t >= CLAP && !clapped) {
          clapped = true;
          lights.add(0, CY2 - 10, 100, C[4], 0.65, 0.45);
          lights.add(0, CY2, 26, WHITE, 0.5, 0.07);
          for (let i = 0; i < 64; i++) {
            const a = R4.range(0, TAU), sp = R4.range(170, 380) * (Math.sin(a) > 0.4 ? 0.5 : 1);
            ps.spawn(P.SPARK, Math.cos(a) * 6, CY2 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 40, R4.range(0.2, 0.55));
          }
          for (let i = 0; i < 8; i++) ps.spawn(P.SMOKE, R4.range(-8, 8), CY2 + R4.range(-6, 6), R4.range(-25, 25), -R4.range(10, 30), R4.range(0.8, 1.3), mix(ASH3, C[4], 0.3), R4.range(4, 7), R4.range(0.05, 0.2));
        }
        for (const [i, b] of bolts.entries())
          if (b.down && !landed[i] && t >= b.t0) {
            landed[i] = true;
            lights.add(b.x1, -4, 46, C[4], 0.7, 0.25);
            for (let j = 0; j < 12; j++) {
              const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 240);
              ps.spawn(P.SPARK, b.x1, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.5));
            }
            for (let j = 0; j < 5; j++) hot.spawn(P.SPARK, b.x1 + R4.range(-2, 2), -1, R4.range(-80, 80), -R4.range(60, 180), R4.range(0.4, 0.8));
          }
        const fr = front(t);
        if (t > CLAP && t < CLAP + 0.5)
          for (const s of [-1, 1]) {
            if (R4.chance(70 * dt)) ps.spawn(P.SMOKE, s * fr + R4.range(-3, 3), -R4.range(1, 4), s * R4.range(10, 40), -R4.range(5, 20), R4.range(0.6, 1.1), DUST4, R4.range(3, 6) * (1 - 0.4 * (fr / REACH2)), 0, PF.BIG);
            if (R4.chance(50 * dt)) ps.spawn(P.GRIT, s * fr, -1, s * R4.range(10, 60), -R4.range(60, 180), R4.range(0.8, 1.3), R4.pick(STONE2), R4.chance(0.3) ? 2 : 1);
          }
        ps.update(dt);
        hot.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        for (const b of bolts) if (b.down && t >= b.t0) scorch(p, b.x1, 0, 9, Math.pow(clamp(1 - (t - b.t0) / 1.1), 1.3), 1 - smooth(1.4, 1.85, t));
        const u = (t - CLAP) / 0.5;
        if (u > 0 && u < 1) band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) < 0, u < 0.15);
        ps.draw(p, "back");
        hot.draw(p, "back");
      },
      draw(p) {
        const f = Math.floor(t * 30 + 1e-4), u = (t - CLAP) / 0.5, A = o.actor;
        const a = t - CLAP;
        if (a >= 0 && a < 0.07) p.mask(A.mask, A.x, A.y, a < 0.035 ? WHITE : C[6]);
        if (a >= 0 && a < 0.2) {
          const q = a / 0.2;
          flare(p, 0, CY2, 44 * Math.pow(1 - q, 1.4), 1 - q, C);
          if (q < 0.35) p.circle(0, CY2, 10 * (1 - q * 2) + 2, WHITE);
          p.glow(0, CY2, 44, C[5], 0.32 * (1 - q));
        }
        for (const [i, b] of bolts.entries()) {
          const ba = Math.floor((t - b.t0) * 30 + 1e-4);
          if (t < b.t0 || ba >= BK3.length) continue;
          const r = rng(o.seed, 3, i, ba >> 1);
          stroke(p, zigzag(r, 0, CY2, b.x1, b.y1, 0.25, b.down ? 0.5 : 0.8), BK3[ba], C, ba === 0 ? 1 : 0.8, { hero: ba === 0 });
          if (b.down) {
            p.circle(b.x1, -1, 3 * BK3[ba] + 1, C[5]);
            p.px(b.x1, -1, WHITE);
            p.glow(b.x1, -3, 20, C[5], 0.5 * BK3[ba]);
          } else if (ba < 2) sparkle(p, b.x1, b.y1, 4, C[6], C[4], 0.4);
        }
        if (u > 0 && u < 1) {
          band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) >= 0, u < 0.15);
          for (const s of [-1, 1]) p.glow(s * front(t), -3, 28, C[4], 0.45 * (1 - u));
          const ua = (t - CLAP) / 0.26;
          const ra = 8 + 60 * ease.outCubic(ua);
          if (ua < 1) p.ring(0, CY2, ra, Math.max(1, 2 * (1 - ua)), ua < 0.25 ? C[5] : ua < 0.6 ? C[4] : C[3], (v, g) => CY2 + Math.sin(g) * ra > -1 ? 0 : 0.85 - 0.85 * ua);
        }
        if (a > 0.2 && a < 0.9) {
          const r = rng(o.seed, 9, f), k = 1 - (a - 0.2) / 0.7;
          if (r.next() < 0.8) {
            const x0 = r.range(-14, 14), y0 = r.range(-34, -4), b = r.range(0, TAU), l = r.range(6, 13);
            crackle(p, zigzag(r, x0, y0, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, 0.4, 0.3), 0.85 * k + 0.1, C, 0.35);
          }
        }
        ps.draw(p, "front");
        hot.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/double-slash.js
  var double_slash_exports = {};
  __export(double_slash_exports, {
    act: () => act6,
    create: () => create19,
    meta: () => meta27
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/_lib.js
  var swing = (o) => ({ cx: 0, cy: 0, R: 30, sy: 1, rot: 0, a0: 0, dir: 1, k: 0, ...o });
  function through(x, y, th, dir, R4, span, at4 = 0.55, extra = {}) {
    const a = th - dir * Math.PI / 2;
    return swing({ cx: x - Math.cos(a) * R4, cy: y - Math.sin(a) * R4, R: R4, sy: 1, rot: 0, a0: a - dir * span * at4, dir, span, ...extra });
  }
  function onSwing(s, r, u) {
    const a = s.a0 + s.dir * u, lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy - s.k * (s.R - r), c = Math.cos(s.rot), n = Math.sin(s.rot);
    return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
  }
  function travel(s, u) {
    const [x0, y0] = onSwing(s, s.R, u), [x1, y1] = onSwing(s, s.R, u + 0.01), l = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { x: x0, y: y0, dx: (x1 - x0) / l, dy: (y1 - y0) / l, a: s.a0 + s.dir * u };
  }
  function plane(s, x, y) {
    const c = Math.cos(s.rot), n = Math.sin(s.rot), dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * n, ly = -dx * n + dy * c;
    if (!s.k) return [Math.hypot(lx, ly / s.sy), Math.atan2(ly / s.sy, lx)];
    const m = ly + s.k * s.R, A = s.sy * s.sy - s.k * s.k, B2 = 2 * m * s.k, Cc = lx * lx * s.sy * s.sy + m * m;
    const r = (-B2 + Math.sqrt(B2 * B2 + 4 * A * Cc)) / (2 * A);
    return [r, Math.atan2((m - s.k * r) / s.sy, lx)];
  }
  function smear(p, s, u0, u1, wMax, fn, half = 0, pad = 1) {
    if (u1 - u0 < 5e-3) return;
    const c = Math.cos(s.rot), n = Math.sin(s.rot), A = s.R + pad + 1, Bn = A * s.sy + s.k * (wMax + 2);
    const hx = Math.hypot(A * c, Bn * n) + 1, hy = Math.hypot(A * n, Bn * c) + 1, rIn = s.R - wMax - 1;
    const over = Math.abs(n) * A + s.k * (wMax + 2) + 2, y0 = half > 0 ? s.cy - over : s.cy - hy, y1 = half < 0 ? s.cy + over : s.cy + hy;
    p.shade(s.cx - hx, y0, s.cx + hx, y1, (x, y, out) => {
      const [r, a] = plane(s, x, y);
      if (r > s.R + pad || r < rIn) return;
      if (half && (Math.sin(a) < 0 ? -1 : 1) !== half) return;
      let u = s.dir * (a - s.a0) % TAU;
      if (u < 0) u += TAU;
      while (u < u0) u += TAU;
      if (u > u1) return;
      return fn(u, r, out, a);
    });
  }
  function trace2(p, s, r, u0, u1, c, a, half = 0, step = 0.6) {
    const du = step / Math.max(4, r);
    for (let u = u0; u <= u1; u += du) {
      const g = s.a0 + s.dir * u;
      if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
      const [x, y] = onSwing(s, r, u), k = typeof a === "function" ? a(u) : a;
      if (k > 0) p.dot(x, y, typeof c === "function" ? c(u) : c, k);
    }
  }
  function glowAlong(p, s, r, u0, u1, rad2, c, k, half = 0, step = 0.35) {
    for (let u = u0; u <= u1; u += step) {
      const g = s.a0 + s.dir * u;
      if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
      const [x, y] = onSwing(s, r, u), kk = typeof k === "function" ? k(u) : k;
      if (kk > 4e-3) p.glow(x, y, rad2, c, kk);
    }
  }
  function slash(p, s, t, half = 0) {
    const u = t - s.t0;
    if (u < 0) return;
    const R4 = s.ramp, n = R4.length, life = s.sweep + s.hold + s.trail, hot = s.hot ?? 0;
    const head3 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, life, u), age = clamp(u / life);
    const U = s.span * head3, T = s.span * tail, W3 = s.W * (1 - tail * 0.55);
    if (tail < 1 && U - T > 0.01) {
      smear(p, s, T, U, W3, (uu, r, out) => {
        const v = (uu - T) / (U - T), w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, s.lens ? 1 : 2.2)), s.lens ? 0.75 : 0.6);
        if (w < 0.35) return;
        const q = (s.R - r) / w;
        if (q < 0 || q > 1) return;
        const ci = q < 0.22 && age < 0.5 || q < hot * 0.7 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4 - hot * 3);
        out.c = R4[n - 1 - clamp(ci, 0, n - 1)];
        out.a = Math.min(1, v / (s.lens ? 0.1 : 0.4));
      }, half);
      glowAlong(p, s, s.R - W3 * 0.4, T, U, 5 + W3, R4[n - 3], (uu) => (0.22 + hot * 0.3) * (1 - age) * ((uu - T) / (U - T)), half, 0.3);
    }
    const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
    if (tail > 0.02 && th > 0) trace2(p, s, s.R - 0.5, 0, T, R4[2], (uu) => th * (0.4 + 0.6 * uu / s.span), half);
  }
  var slashEnd = (s) => travel({ ...s, R: s.R - s.W * 0.3 }, s.span);
  function shavings(ps, R4, s, n, colors, from = 0.3) {
    for (let i = 0; i < n; i++) {
      const [x, y] = onSwing(s, s.R, s.span * R4.range(from, 1)), ox = x - s.cx, oy = y - s.cy, l = Math.hypot(ox, oy) || 1, sp = R4.range(30, 100);
      ps.spawn(P.MOTE, x, y, ox / l * sp, Math.min(25, oy / l * sp) - 10, R4.range(0.25, 0.55), R4.pick(colors), 0.6);
    }
  }
  function stone4(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3), dark: scale(c, 0.42) };
  }
  var OUTLINE5 = hex("#1a1422");
  function rock4(p, b, st) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
    p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      const lit = dx * lx + dy * ly;
      out.c = d > r ? OUTLINE5 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
      out.a = fade;
    });
  }
  function cracks2(R4, x0, n, reach, depth = 7, bias = 0.3) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const side = R4.chance(0.5 + bias * 0.5) ? 1 : -1, L = reach * R4.range(0.45, 1) * (i < 2 ? 1 : 0.7), pts = [[x0 + side * R4.range(0, 1.5), 0]];
      let x = pts[0][0], y = 0;
      while (Math.abs(x - x0) < L && y < depth) {
        x += side * R4.range(1.5, 3.5);
        y = Math.min(depth, Math.max(0, y + R4.range(-0.6, 1.6) * (Math.abs(x - x0) > 3 ? 1 : 0.3)));
        pts.push([Math.round(x), Math.round(y)]);
        if (R4.chance(0.18) && pts.length > 3 && y < depth - 2) {
          const f = [[Math.round(x), Math.round(y)]];
          let fx = x, fy = y;
          for (let j = R4.int(1, 3); j > 0; j--) fx += side * R4.range(1, 3), fy += R4.range(0.8, 2), f.push([Math.round(fx), Math.round(Math.min(depth + 1, fy))]);
          out.push({ pts: f, at: Math.abs(x - x0) / reach, fork: true });
        }
      }
      out.push({ pts, at: 0, fork: false });
    }
    return out;
  }
  function star2(p, x, y, spikes2, sc, th, core, body, inner, rim) {
    for (const pass of [0, 1, 2])
      for (const s of spikes2) {
        const c = Math.cos(s.a), sn = Math.sin(s.a), L = s.len * sc;
        for (let d = 0; d <= L; d += 0.5) {
          const hw0 = s.w * th * (1 - d / L) * Math.min(1, 0.5 + d / 3), hw = pass === 0 ? hw0 + 0.8 : pass === 1 ? hw0 : hw0 * 0.45;
          if (pass === 2 && d > L * 0.55) break;
          for (let o = -hw; o <= hw; o += 0.5) p.px(x + c * d - sn * o, y + sn * d + c * o, pass === 0 ? rim : pass === 1 ? d < L * 0.35 ? inner : body : core);
        }
      }
    const r = 2.4 * sc * Math.sqrt(th);
    p.circle(x, y, r + 0.8, inner);
    p.circle(x, y, r, core);
  }
  function sliver(p, x, y, a, r, arc2, c, k) {
    const n = Math.ceil(r * arc2 * 2.2);
    for (let j = 0; j <= n; j++) {
      const u = j / n - 0.5, th = a + u * arc2, w = 1.4 * (1 - Math.abs(u) * 2);
      for (let o = -w * 0.5; o <= w * 0.5 + 0.01; o += 0.5) p.dot(x + Math.cos(th) * (r + o), y + Math.sin(th) * (r + o), c, k);
    }
  }
  function along3(pts, len2, fn) {
    let d = 0;
    for (let i = 1; i < pts.length && d < len2; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0), f = Math.min(1, (len2 - d) / l);
      fn(x0, y0, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, d);
      d += l;
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/double-slash.js
  var meta27 = {
    name: "Double slash",
    desc: "A down cut, then an up cut that crosses it: the moment the X closes both strokes flash white, the crossing bursts with light and sparks, and a dotted X lingers.",
    tags: ["melee", "slash", "combo", "sword", "cross", "combat", "directional", "one-shot"],
    size: [164, 108],
    origin: [44, 92],
    duration: 0.8,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#2a0a22", "#5e1238", "#a01f4e", "#e0386a", "#ff86a6", "#ffd2dd", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      seed: 6
    }
  };
  var STANCE = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
  var HIGH3 = { ...STANCE, x: -7, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
  var LOW = { ...STANCE, x: 3, crouch: 6, lean: 6, fx: 22, fy: -20, sa: 0.62, bx: -8, by: -24, ffx: 13, fbx: -10, toeB: true };
  var act6 = {
    target: { x: 62 },
    poses: [
      [-0.42, { ...STANCE, x: -7 }],
      [-0.18, HIGH3],
      [-0.04, { ...HIGH3, crouch: 5 }],
      [0, { ...STANCE, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -9, ghost: 1 }, "snap"],
      [0.06, LOW, "snap"],
      [0.14, { ...LOW, x: 4, crouch: 6, lean: 5, fx: 20, fy: -17, sa: 0.85, ghost: 1 }],
      [0.17, { ...LOW, x: 5, crouch: 3, lean: 5, fx: 22, fy: -28, sa: 0.1, by: -18, toeB: true, ghost: 1 }, "snap"],
      [0.21, { ...LOW, x: 6, crouch: 1, lean: 6, fx: 19, fy: -37, sa: -0.95, by: -18, ffx: 13, fby: -6 }, "snap"],
      [0.5, { ...LOW, x: 6, crouch: 3, lean: 3, fx: 18, fy: -36, sa: -1.05, by: -19, ffx: 12 }],
      [0.92, { ...STANCE, x: -7 }]
    ],
    hits: [
      { t: 0.06, stop: 0.05, shake: 0.08, amp: 1, push: 1.4, straw: 8 },
      { t: 0.16, stop: 0.14, shake: 0.2, amp: 2, push: 2.8, straw: 18, y: -28 }
    ],
    dust: [{ t: 0.06, x: 16, n: 5, dir: 1 }, { t: 0.17, x: -8, n: 4, dir: -1 }]
  };
  var UP = 0.14;
  var R0 = 62;
  var cut = (x, y, th, dir, span, extra) => through(x, y, th, dir, R0, span, 0.55, extra);
  function create19(o) {
    const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
    const X = 34, Y = -23;
    const down = cut(X, Y, 0.72, 1, 0.84, { W: 10, t0: 0, sweep: 0.06, hold: 0.07, trail: 0.24, ramp: C, lens: true });
    const up = cut(X, Y, -0.66, -1, 0.84, { W: 11, t0: UP, sweep: 0.06, hold: 0.06, trail: 0.26, ramp: C, lens: true });
    const ends = [slashEnd(down), slashEnd(up)], slivers = [-2.4, -1.1, 0.2, 1.6].map((a) => ({ a: a + Rg.range(-0.2, 0.2), r: Rg.range(5, 8), v: Rg.range(70, 120), arc: Rg.range(0.4, 0.7) }));
    const CLOSE = UP + 0.012;
    let t = 0, cut1 = false, cut2 = false, closed = false;
    return {
      update(dt) {
        t += dt;
        if (!cut1 && t >= down.sweep) {
          cut1 = true;
          shavings(ps, Rg, down, 10, [C[4], C[5]]);
          for (let i = 0; i < 6; i++) {
            const a = Math.atan2(ends[0].dy, ends[0].dx) + Rg.range(-0.5, 0.5), sp = Rg.range(120, 300);
            ps.spawn(P.SPARK, ends[0].x, ends[0].y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.3));
          }
        }
        if (!closed && t >= CLOSE) {
          closed = true;
          lights.add(X, Y, 56, C[3], 0.45, 0.4);
          lights.add(X, Y, 18, WHITE, 0.6, 0.08);
          for (let i = 0; i < 18; i++) {
            const a = Rg.range(-Math.PI, Math.PI) * 0.8, sp = Rg.range(140, 360);
            ps.spawn(P.SPARK, X, Y, Math.cos(a) * sp, Math.sin(a) * sp - 40, Rg.range(0.14, 0.4));
          }
          for (let i = 0; i < 5; i++) ps.spawn(P.STAR, X + Rg.range(-14, 14), Y + Rg.range(-12, 12), 0, -4, Rg.range(0.2, 0.4), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1, 2.2), Rg.range(0.05, 0.2));
        }
        if (!cut2 && t >= UP + up.sweep) {
          cut2 = true;
          shavings(ps, Rg, up, 12, [C[4], C[5]]);
        }
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        const flash = t >= CLOSE && t < CLOSE + 0.07 ? 1 : 0;
        down.hot = up.hot = flash;
        slash(p, down, t);
        slash(p, up, t);
        for (const [s, e] of [[down, ends[0]], [up, ends[1]]]) {
          const g = t - s.t0 - s.sweep * 0.6;
          if (g > 0 && g < 0.2) sparkle(p, e.x, e.y, 7 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.2), C[5], C[3], 0.5);
        }
        const q = t - CLOSE;
        if (q >= 0 && q < 0.26) {
          const k = q / 0.26;
          flare(p, X, Y, 22 * Math.pow(1 - k, 1.4), 1 - k, C);
          p.glow(X, Y, 34, C[4], 0.35 * (1 - k));
        }
        if (q >= 0.03 && q < 0.15) {
          const k = (q - 0.03) / 0.12;
          for (const s of slivers) sliver(p, X, Y, s.a, s.r + s.v * (q - 0.03), s.arc * (1 - 0.4 * k), k < 0.4 ? C[6] : k < 0.7 ? C[5] : C[4], 1 - k);
        }
        for (const s of [down, up]) {
          const u = t - s.t0;
          if (u <= 0 || u >= 0.25) continue;
          const e = slashEnd({ ...s, span: s.span * ease.outExpo(clamp(u / s.sweep)) });
          p.glow(e.x, e.y, 40, C[3], 0.5 * (1 - u / 0.25));
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/heavy-cleave.js
  var heavy_cleave_exports = {};
  __export(heavy_cleave_exports, {
    act: () => act7,
    create: () => create20,
    meta: () => meta28
  });
  var meta28 = {
    name: "Heavy cleave",
    desc: "A glint over the head, then a thick ember arc accelerates over the top into the floor: a white slam, glowing cracks, dust rolling both ways, grit and rising embers.",
    tags: ["melee", "slash", "cleave", "axe", "heavy", "ground", "fire", "combat", "directional", "one-shot"],
    size: [208, 116],
    origin: [68, 96],
    duration: 1.9,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#2a0c10", "#5c1414", "#a3241a", "#e0481c", "#ff8a2a", "#ffc23d", "#fff0a0", "#ffffff"],
      stone: "#4a3f69",
      seed: 5
    }
  };
  var REST_ = { ...READY, weapon: "greatsword", two: true, sa: -1, fx: 11, fy: -21 };
  var OVER = { ...REST_, x: -4, crouch: 2, lean: -2, fx: 1, fy: -42, sa: -2.45, ffx: 8, fbx: -7 };
  var FLOOR2 = { ...REST_, x: 0, crouch: 7, lean: 6, fx: 17, fy: -21, sa: 0.72, ffx: 11, fbx: -10, toeB: true };
  var act7 = {
    target: { x: 66 },
    poses: [
      [-0.42, { ...REST_, x: -4 }],
      [-0.3, { ...REST_, x: -3, crouch: 4, fx: 13, fy: -29, sa: -1.3 }],
      [-0.12, { ...OVER, crouch: 4 }],
      [0.2, { ...OVER, crouch: 3 }],
      [0.27, { ...REST_, x: -1, y: -2, crouch: 0, lean: 2, fx: 11, fy: -42, sa: -1.45, ffx: 10, ghost: 1 }, "snap"],
      [0.31, { ...REST_, x: 0, y: -1, crouch: 3, lean: 4, fx: 18, fy: -33, sa: -0.45, ffx: 12, ghost: 1 }, "snap"],
      [0.335, FLOOR2, "snap"],
      [0.85, { ...FLOOR2, crouch: 6, lean: 5 }],
      [1.3, { ...REST_, x: -2, crouch: 4, lean: 2, fx: 15, fy: -23, sa: 0.1 }],
      [1.7, { ...REST_, x: -4 }]
    ],
    hits: [{ t: 0.335, stop: 0.2, shake: 0.34, amp: 3, push: 3.2, straw: 28, y: -8 }],
    dust: [{ t: 0.335, x: 18, n: 8, dir: 1 }, { t: 0.335, x: -12, n: 5, dir: -1 }]
  };
  var RAISE = 0.2;
  var SWING = 0.135;
  var HIT5 = RAISE + SWING;
  var HOLD3 = 0.05;
  var TRAIL3 = 0.22;
  var head = (t) => ease.inQuad(clamp((t - RAISE) / SWING));
  var passedAt = (f) => RAISE + SWING * Math.sqrt(clamp(f));
  function create20(o) {
    const C = fit(o.palette, 8), n = C.length, R4 = new Rng(o.seed), st = stone4(o.stone), floor = () => 0;
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[6], C[5], C[4], C[3]] }), bits = new Bits({ ground: floor }), lights = new Lights();
    const A = swing({ cx: 3, cy: -22, R: 37, sy: 0.88, rot: 0.32, a0: -2.45, dir: 1 });
    let U1 = 0;
    while (onSwing(A, A.R, U1)[1] < -0.5 && U1 < 4) U1 += 5e-3;
    const E = { ...A, R: A.R * 0.76 }, W3 = 16, WE = 5;
    const [X] = onSwing(A, A.R - 2, U1), GLINT = onSwing(A, A.R - 3, 0);
    const lines = cracks2(R4, X, 4, 40, 7, 0.4);
    const spikes2 = [-Math.PI, -2.7, -2.15, -1.62, -1.05, -0.45, 0].map((a, i) => ({ a: a + R4.range(-0.08, 0.08), len: (i === 0 || i === 6 ? 20 : i === 3 ? 15 : 9) + R4.range(0, 4), w: 1.6 + R4.range(0, 0.6) }));
    const shards = [-2.5, -1.9, -1.2, -0.6].map((a) => ({ a: a + R4.range(-0.15, 0.15), r: 8 + R4.range(0, 3), v: R4.range(80, 130), arc: R4.range(0.35, 0.6) }));
    let t = 0, hit = false;
    const arc2 = (p, s, w0, lag, rim) => {
      const tt = t - lag, U = U1 * head(tt), T = U1 * smooth(HIT5 + HOLD3, HIT5 + HOLD3 + TRAIL3, tt);
      if (U < 0.02 || T >= U - 0.02) return;
      const gone = smooth(HIT5 + HOLD3, HIT5 + HOLD3 + TRAIL3, tt), shrink = 1 - 0.75 * gone;
      smear(p, s, T, U, w0, (u, r, out) => {
        const age = Math.max(0, tt - passedAt(u / U1)), v = (u - T) / (U - T);
        const w = w0 * shrink * Math.pow(Math.sin(Math.PI * Math.pow(v, 2.2)), 0.6);
        if (w < 0.4) return;
        const q = (s.R - r) / w;
        if (q < 0 || q > 1) return;
        const ci = rim && q < 0.22 && age < 0.12 ? 0 : Math.round(q * (n - 1) * 0.62 + age * 7 + Math.max(0, tt - HIT5) * 10 - v * 0.8 + (rim ? 0.7 : 1.7));
        out.c = C[n - 1 - clamp(ci, 0, n - 1)];
        out.a = Math.min(1, v / 0.35) * (1.2 - gone);
      });
      if (rim) glowAlong(p, s, s.R - w0 * 0.4, T, U, 7 + w0 * 0.5, C[4], (u) => 0.26 * Math.exp(-Math.max(0, tt - passedAt(u / U1)) / 0.2) * ((u - T) / (U - T)));
    };
    return {
      update(dt) {
        t += dt;
        if (t < RAISE - 0.04 && R4.chance(0.35)) {
          const a = R4.range(0, TAU), D10 = R4.range(14, 26), T = R4.range(0.14, 0.2), v = D10 * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, GLINT[0] + Math.cos(a) * D10, GLINT[1] + Math.sin(a) * D10, -Math.cos(a) * v, -Math.sin(a) * v, T, R4.chance(0.5) ? C[5] : C[4]);
        }
        if (t > RAISE && t < HIT5 && R4.chance(0.7)) {
          const u = U1 * head(t) * R4.range(0.6, 1), [x, y] = onSwing(A, A.R - R4.range(0, 6), u);
          ps.spawn(P.EMBER, x, y, R4.range(-20, 20), R4.range(-40, -10), R4.range(0.5, 1.1), C[4], R4.range(1, 2));
        }
        if (!hit && t >= HIT5) {
          hit = true;
          lights.add(X, -6, 26, WHITE, 0.9, 0.1);
          lights.add(X, -12, 64, C[4], 0.5, 0.8);
          for (let i = 0; i < 26; i++) {
            const a = -Math.PI / 2 + R4.range(-1.2, 1.35), sp = R4.range(140, 360);
            ps.spawn(P.SPARK, X, -1, Math.cos(a) * sp, Math.sin(a) * sp - 40, R4.range(0.15, 0.5));
          }
          for (let i = 0; i < 20; i++) {
            const s = i % 2 ? -1 : 1;
            ps.spawn(P.SMOKE, X + s * R4.range(0, 8), -R4.range(2, 6), s * R4.range(45, 135), -R4.range(2, 12), R4.range(1, 1.45), st.dust, R4.range(5, 8.5), R4.range(0, 0.07), PF.BIG);
          }
          for (let i = 0; i < 4; i++) ps.spawn(P.SMOKE, X + R4.range(-4, 4), -R4.range(3, 8), R4.range(-15, 15), -R4.range(40, 90), R4.range(1, 1.45), st.dust, R4.range(4, 6.5), R4.range(0.02, 0.1), PF.BIG);
          for (let i = 0; i < 8; i++) ps.spawn(P.DUST, X + R4.range(-4, 4), -R4.range(1, 4), R4.range(-60, 60), -R4.range(8, 30), R4.range(0.35, 0.7), st.dust, R4.range(2, 3.5));
          for (let i = 0; i < 44; i++) {
            const a = -Math.PI / 2 + R4.range(-0.7, 1), sp = R4.range(60, 230);
            ps.spawn(P.GRIT, X + R4.range(-3, 3), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 1.5), R4.pick([st.light, st.body, st.body, st.shade]), R4.chance(0.35) ? 2 : 1);
          }
          for (let i = 0; i < 6; i++)
            bits.add({ kind: B.CHUNK, x: X + R4.range(-3, 3), y: -2, vx: R4.range(-50, 110), vy: -R4.range(120, 260), g: 1, drag: 0.4, bounce: 0.3, life: R4.range(1.15, 1.5), a: R4.range(0, TAU), va: R4.range(-14, 14), s: R4.int(1, 2) });
          for (let i = 0; i < 16; i++) ps.spawn(P.EMBER, X + R4.range(-8, 8), -R4.range(1, 6), R4.range(-50, 60), -R4.range(30, 110), R4.range(0.7, 1.5), C[4], R4.range(1, 2));
        }
        if (hit && t < HIT5 + 0.6 && R4.chance(0.12)) {
          const c = R4.pick(lines), pt = R4.pick(c.pts);
          ps.spawn(P.EMBER, pt[0], pt[1] - 1, R4.range(-12, 12), -R4.range(20, 50), R4.range(0.5, 0.9), C[4], 1);
        }
        bits.update(dt);
        for (const b of bits.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 2; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 30), -R4.range(2, 12), R4.range(0.3, 0.6), st.dust, R4.range(1.3, 2.4));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const q = t - HIT5;
        if (q >= 0) {
          const fade = 1 - smooth(1, 1.5, q);
          for (let y = 0; y <= 2; y++)
            for (let x = -9; x <= 9; x++) {
              const d = Math.hypot((x + 0.5) / 9, (y + 0.5) / 3.5);
              if (d > 1) continue;
              const T = Math.pow(clamp(1 - q / 0.8), 1.4) * (1.2 - d) - rand(x, y, 3) * 0.3;
              if (T > 0.08) p.dot(X + x, y, C[clamp(Math.round(T * 9), 1, 7)], fade);
              else p.dot(X + x, y, d < 0.5 ? st.dark : st.shade, (d < 0.9 - rand(x, y, 9) * 0.3 ? 1 : 1 - d) * fade);
            }
          const k = q / 0.45;
          if (k < 1) band(p, X, 0.5, 6 + 46 * ease.outCubic(k), 0.16, Math.max(1, 3 * (1 - k)), 1.15 - k, [st.body, st.light, C[4], C[6]], (g) => Math.sin(g) < 0);
        }
        ps.draw(p, "back");
      },
      draw(p) {
        const q = t - HIT5;
        if (t < RAISE + 0.03) {
          const g = ease.outBack(clamp(t / 0.1)) * (1 + 0.15 * Math.sin(t * 60)) * (t > RAISE ? 1 - (t - RAISE) / 0.03 : 1);
          sparkle(p, GLINT[0], GLINT[1], 1 + 7 * g, C[6], C[4], 0.5);
          p.glow(GLINT[0], GLINT[1], 22, C[4], 0.3 * g);
        }
        if (q >= 0) {
          const heat2 = Math.pow(clamp(1 - q / 1.2), 1.2), fade = 1 - smooth(1.15, 1.5, q);
          for (const c of lines) {
            const reach = 40 * ease.outCubic(clamp((q - c.at * 0.1) / 0.13)) * (c.fork ? 0.3 : 1);
            if (reach <= 0) continue;
            along3(c.pts, reach, (x0, y0, x1, y1, d) => {
              const h = heat2 * (1 - d / 46) - (c.fork ? 0.12 : 0), col = h > 0.72 ? WHITE : h > 0.08 ? C[clamp(Math.round(h * 8), 1, 6)] : st.dark;
              if (y1 > 0.5) p.line(x0 + 1, y0, x1 + 1, y1, st.dark, fade);
              p.line(x0, y0, x1, y1, col, fade);
              if (h > 0.25 && (d | 0) % 6 < 2) p.glow(x1, y1, 6, C[4], 0.2 * h * fade);
            });
          }
          if (heat2 > 0) p.glow(X, -2, 34, C[4], 0.32 * heat2 * fade);
          const k = q / 0.45;
          if (k < 1) band(p, X, 0.5, 6 + 46 * ease.outCubic(k), 0.16, Math.max(1, 3 * (1 - k)), 1.15 - k, [st.body, st.light, C[4], C[6]], (g) => Math.sin(g) >= 0);
        }
        arc2(p, E, WE, 0.02, false);
        arc2(p, A, W3, 0, true);
        const tail = U1 * smooth(HIT5 + HOLD3, HIT5 + HOLD3 + TRAIL3, t), th = 0.8 * (1 - clamp((t - HIT5 - HOLD3) / (TRAIL3 + 0.25)));
        if (tail > 0.02 && th > 0) trace2(p, A, A.R - 0.5, 0, tail, C[3], (u) => th * (0.4 + 0.6 * u / U1));
        if (t > RAISE && t < HIT5 + 0.05) {
          const [x, y] = onSwing(A, A.R - 5, U1 * head(t));
          p.glow(x, y, 40, C[4], 0.5);
        }
        if (q >= 0 && q < 0.035) star2(p, X, -1, spikes2, 1, 1, WHITE, C[6], C[7], C[5]);
        else if (q >= 0.035 && q < 0.07) star2(p, X, -1, spikes2, 1.25, 0.55, C[7], C[6], C[6], C[4]);
        if (q >= 0.05 && q < 0.16) {
          const k = (q - 0.05) / 0.11;
          for (const s of shards) sliver(p, X, -1, s.a, s.r + s.v * (q - 0.05), s.arc * (1 - 0.4 * k), k < 0.4 ? C[6] : k < 0.7 ? C[5] : C[4], 1 - k);
        }
        if (q >= 0 && q < 0.2) {
          const pop = Math.exp(-q / 0.05);
          p.glow(X, -6, 30, C[5], 0.8 * pop);
          p.glow(X, -2, 10, WHITE, 0.7 * pop);
        }
        for (const b of bits.list) rock4(p, b, st);
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/scythe-reap.js
  var scythe_reap_exports = {};
  __export(scythe_reap_exports, {
    act: () => act8,
    create: () => create21,
    meta: () => meta29
  });
  var meta29 = {
    name: "Scythe reap",
    desc: "A slow, huge dark crescent reaps round the front with a pale ghostly edge; it hangs, then tears away from the tail into curling wisps and cold vapour.",
    tags: ["melee", "scythe", "reap", "dark", "ghost", "death", "slash", "combat", "one-shot"],
    size: [184, 116],
    origin: [84, 98],
    duration: 2.1,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#07040c", "#140a22", "#24113a", "#3b1d58", "#5a3a82", "#7fd6c0", "#d8fff2", "#ffffff"],
      seed: 13
    }
  };
  var REST_2 = { ...READY, weapon: "scythe", x: 2, sa: -1.5, fx: 11, fy: -22, bx: 7, by: -16 };
  var OUT_ = { ...REST_2, two: true, crouch: 4, lean: 4, fx: 17, fy: -27, sa: -0.45, ffx: 11, fbx: -8 };
  var END2 = { ...REST_2, two: true, x: 0, yaw: 3.14, crouch: 6, lean: 4, fx: 15, fy: -24, sa: 0.3, ffx: 11, fbx: -10, toeB: true };
  var act8 = {
    target: { x: 66 },
    poses: [
      [-0.56, REST_2],
      [-0.26, OUT_],
      [0.08, { ...OUT_, crouch: 5 }],
      [0.2, { ...OUT_, yaw: 0.8, crouch: 5, lean: 3, fx: 16, fy: -23, sa: 0.1, ghost: 1 }],
      [0.3, { ...OUT_, x: 1, yaw: 1.9, crouch: 6, lean: 3, fx: 15, fy: -23, sa: 0.2, ghost: 1 }],
      [0.42, END2],
      [0.92, { ...END2, crouch: 5 }],
      [1.3, { ...REST_2, x: 1, yaw: 1.4, crouch: 4 }],
      [1.7, REST_2]
    ],
    hits: [{ t: 0.14, stop: 0.12, shake: 0.16, amp: 2, push: 2.4, straw: 20, skin: "shadow" }],
    dust: [{ t: 0.3, x: 2, n: 6 }]
  };
  var WIND = 0.08;
  var SWEEP = 0.34;
  var HANG = 0.14;
  var TEAR = 0.55;
  var T0 = WIND;
  var T1 = WIND + SWEEP;
  var T2 = T1 + HANG;
  var T3 = T2 + TEAR;
  var head2 = (t) => ease.inOutSine(clamp((t - T0) / SWEEP));
  function create21(o) {
    const C = fit(o.palette, 8), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, haze: C[5] }), lights = new Lights();
    const A = swing({ cx: 8, cy: -33, R: 52, sy: 0.6, k: 0.1, rot: 0.08, a0: -0.5, dir: 1, span: 3.5 });
    const W3 = 21;
    const wisps = [];
    let t = 0, lastTear = 0;
    const tear = () => smooth(T2, T3, t);
    const addWisp = (x, y, far) => wisps.push({ x, y, vx: Rg.range(-12, 12), vy: -Rg.range(8, 26), life: Rg.range(0.5, 0.9), max: 0, seed: Rg.range(0, 100), pts: [], far });
    return {
      update(dt) {
        t += dt;
        if (t < WIND && Rg.chance(0.5)) {
          const [x, y] = onSwing(A, A.R - 4, 0);
          ps.spawn(P.VAPOUR, x + Rg.range(-14, 14), y + Rg.range(-8, 8), Rg.range(-10, 10), Rg.range(-6, 6), Rg.range(0.3, 0.5), C[5], Rg.range(1.5, 2.5));
        }
        if (t > T0 && t < T1 && Rg.chance(0.5)) {
          const tr = travel(A, A.span * head2(t) * Rg.range(0.75, 1));
          ps.spawn(P.VAPOUR, tr.x, tr.y, tr.dx * 20, -Rg.range(4, 14), Rg.range(0.5, 0.9), C[6], Rg.range(2, 3.5), 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
        }
        const k = tear();
        for (let u = lastTear; u < k * 1.15; u += 0.022) {
          const uu = Math.min(1, u) * A.span, tr = travel({ ...A, R: A.R - Rg.range(0, 8) }, uu), far = Math.sin(tr.a) < 0;
          addWisp(tr.x, tr.y, far);
          if (Rg.chance(0.5)) ps.spawn(P.VAPOUR, tr.x, tr.y, Rg.range(-10, 10), -Rg.range(6, 18), Rg.range(0.55, 0.85), Rg.chance(0.5) ? C[5] : C[4], Rg.range(2.5, 4.5), 0, far ? PF.BACK : 0);
          if (Rg.chance(0.2)) ps.spawn(P.STAR, tr.x + Rg.range(-3, 3), tr.y + Rg.range(-3, 3), 0, -6, Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[6] : WHITE, Rg.range(0.6, 1.6), 0, far ? PF.BACK : 0);
        }
        lastTear = Math.max(lastTear, k * 1.15);
        for (let i = wisps.length - 1; i >= 0; i--) {
          const w = wisps[i];
          w.max += dt;
          if (w.max > w.life) {
            wisps.splice(i, 1);
            continue;
          }
          w.vy -= 30 * dt;
          w.vx += Math.sin(w.max * 9 + w.seed) * 120 * dt;
          w.vx -= w.vx * 2 * dt;
          w.vy -= w.vy * 1.2 * dt;
          w.x += w.vx * dt;
          w.y += w.vy * dt;
          w.pts.push([w.x, w.y]);
          if (w.pts.length > 14) w.pts.shift();
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        this.blade(p, -1);
        ps.draw(p, "back");
        this.threads(p, true);
      },
      draw(p) {
        this.blade(p, 1);
        if (t < WIND + 0.05) {
          const [x, y] = onSwing(A, A.R - 3, 0);
          sparkle(p, x, y, 6 * Math.min(1, t / 0.04) * (1 - smooth(WIND - 0.02, WIND + 0.05, t)), C[6], C[5], 0.45);
        }
        const g = t - T1 + 0.06;
        if (g > 0 && g < 0.3) {
          const [x, y] = onSwing(A, A.R - 3, A.span);
          sparkle(p, x, y, 9 * ease.outBack(Math.min(1, g / 0.06)) * (1 - g / 0.3), C[6], C[5], 0.55);
        }
        ps.draw(p, "front");
        this.threads(p, false);
        lights.draw(p);
      },
      blade(p, half) {
        const U = A.span * head2(t), k = tear();
        if (U < 0.02 || k >= 1) return;
        const ramp2 = half < 0 ? [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]] : C;
        smear(p, A, 0, U, W3, (u, r, out, a) => {
          const v = u / U, w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.7)), 0.55);
          if (w < 0.5) return;
          const q = (A.R - r) / w;
          if (q < 0 || q > 1) return;
          const n = rand(Math.floor(u * 40), Math.floor(r), 7);
          if (k > 0 && u / A.span < k * 1.2 - n * 0.2) return;
          const ci = q < 0.08 ? 7 : q < 0.16 ? 6 : q < 0.25 ? 5 : q < 0.4 ? 4 : q < 0.62 ? 3 : 2;
          out.c = ramp2[t > T1 && q < 0.2 ? ci - 1 : ci];
          out.a = Math.min(1, v / 0.25);
        }, half);
        glowAlong(p, A, A.R - 2, Math.max(0, k * 1.2 * A.span - 0.3), U, 14, C[5], (u) => 0.3 * (u / U), half, 0.25);
      },
      threads(p, back) {
        for (const w of wisps) {
          if (w.far !== back) continue;
          const life = 1 - w.max / w.life;
          for (let i = 1; i < w.pts.length; i++) {
            const f = i / w.pts.length;
            p.line(w.pts[i - 1][0], w.pts[i - 1][1], w.pts[i][0], w.pts[i][1], f > 0.75 ? C[6] : f > 0.4 ? C[5] : C[3], life * (0.3 + 0.7 * f));
          }
          if (life > 0.5) p.glow(w.x, w.y, 5, C[5], 0.25 * life);
        }
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/spear-sweep.js
  var spear_sweep_exports = {};
  __export(spear_sweep_exports, {
    act: () => act9,
    create: () => create22,
    meta: () => meta30
  });
  var meta30 = {
    name: "Spear sweep",
    desc: "A wide low sweep at shin height: a long flat crescent swings from behind the legs round the front, and the wind of it kicks a wake of dust and grit along the floor.",
    tags: ["melee", "sweep", "spear", "polearm", "low", "aoe", "ground", "dust", "combat", "one-shot"],
    size: [216, 84],
    origin: [104, 70],
    duration: 1.5,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#0f2a2a", "#18504a", "#22806e", "#3fb894", "#8fe6c0", "#dcfff0", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      stone: "#4a3f69",
      seed: 10
    }
  };
  var REST_3 = { ...READY, weapon: "spear", sa: -1.42, fx: 11, fy: -21, bx: 7, by: -16 };
  var COCK = { ...REST_3, two: true, yaw: 2.5, crouch: 6, lean: 2, fx: 15, fy: -17, sa: 0.05, ffx: 9, fbx: -8 };
  var OUT_2 = { ...REST_3, two: true, x: 2, crouch: 6, lean: 6, fx: 20, fy: -15, sa: 0.04, ffx: 12, fbx: -10, toeB: true };
  var act9 = {
    target: { x: 62 },
    poses: [
      [-0.56, REST_3],
      [-0.34, { ...REST_3, two: true, crouch: 4, fx: 14, fy: -22, sa: -0.7 }],
      [-0.14, COCK],
      [-0.02, { ...COCK, crouch: 7, yaw: 2.7 }],
      [0.045, { ...OUT_2, x: 1, yaw: 1.3, ghost: 1 }, "snap"],
      [0.09, { ...OUT_2, ghost: 1 }, "snap"],
      [0.14, OUT_2, "snap"],
      [0.62, { ...OUT_2, crouch: 5, lean: 5 }],
      [1.12, { ...REST_3, two: true, crouch: 4, sa: -0.7, fx: 14, fy: -22 }],
      [1.5, REST_3]
    ],
    hits: [{ t: 0.1, stop: 0.12, shake: 0.18, amp: 2, push: 2.6, straw: 18, y: -12 }],
    dust: [{ t: 0.09, x: 14, n: 6, dir: 1 }, { t: 0.09, x: -10, n: 5, dir: -1 }]
  };
  function create22(o) {
    const C = fit(o.palette, 7), Rg = new Rng(o.seed), st = stone4(o.stone), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
    const A = swing({ cx: 2, cy: -12, R: 50, sy: 0.2, k: 0.19, rot: -0.04, a0: Math.PI + 0.55, dir: -1, span: Math.PI + 0.35, W: 19, t0: 0, sweep: 0.13, hold: 0.05, trail: 0.3, ramp: C });
    const end = slashEnd(A);
    let t = 0, lastU = 0, done = false;
    return {
      update(dt) {
        t += dt;
        const U = A.span * ease.outExpo(clamp(t / A.sweep));
        for (let u = lastU; u < U; u += 0.09) {
          const tr = travel(A, u), near = Math.sin(tr.a) >= 0, fy = near ? -1 : -3, sp = Rg.range(30, 90);
          ps.spawn(P.SMOKE, tr.x, fy - Rg.range(0, 2), tr.dx * sp, -Rg.range(4, 16), Rg.range(0.7, 1.15), st.dust, Rg.range(3, 5.5), Rg.range(0, 0.05));
          if (Rg.chance(0.6)) ps.spawn(P.GRIT, tr.x, fy, tr.dx * Rg.range(40, 120) + Rg.range(-20, 20), -Rg.range(40, 130), Rg.range(0.6, 1), Rg.pick([st.light, st.body, st.shade]), Rg.chance(0.3) ? 2 : 1);
          if (Rg.chance(0.35)) ps.spawn(P.MOTE, tr.x, tr.y, tr.dx * Rg.range(40, 100), tr.dy * 40 - Rg.range(5, 20), Rg.range(0.2, 0.4), Rg.chance(0.5) ? C[4] : C[5], 0.6, 0, near ? 0 : PF.BACK);
        }
        lastU = U;
        if (!done && t >= A.sweep) {
          done = true;
          lights.add(end.x, end.y - 4, 50, C[3], 0.5, 0.35);
          for (let i = 0; i < 8; i++) {
            const a = Math.atan2(end.dy, end.dx) + Rg.range(-0.5, 0.3), sp = Rg.range(120, 260);
            ps.spawn(P.SPARK, end.x, end.y, Math.cos(a) * sp, Math.sin(a) * sp - 40, Rg.range(0.12, 0.3));
          }
          for (let i = 0; i < 6; i++) ps.spawn(P.SMOKE, end.x + Rg.range(-6, 4), -Rg.range(1, 4), Rg.range(30, 90), -Rg.range(4, 14), Rg.range(0.9, 1.25), st.dust, Rg.range(4.5, 7), Rg.range(0, 0.08), PF.BIG);
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        slash(p, A, t, -1);
        ps.draw(p, "back");
      },
      draw(p) {
        slash(p, A, t, 1);
        const g = t - A.sweep * 0.6;
        if (g > 0 && g < 0.24) sparkle(p, end.x, end.y, 9 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.24), C[5], C[3], 0.55);
        if (t < A.sweep + 0.12) {
          const [x, y] = onSwing(A, A.R - 5, A.span * ease.outExpo(clamp(t / A.sweep)));
          p.glow(x, y, 36, C[3], 0.45 * (1 - t / (A.sweep + 0.12)));
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/spin-slash.js
  var spin_slash_exports = {};
  __export(spin_slash_exports, {
    act: () => act10,
    create: () => create23,
    meta: () => meta31
  });
  var meta31 = {
    name: "Spin slash",
    desc: "The blade whirls once round the waist on a tilted plane, behind the body and back in front; the closed ring flares white, dissolves into a dotted trace and throws sparks.",
    tags: ["melee", "slash", "spin", "sword", "aoe", "combat", "one-shot"],
    size: [208, 104],
    origin: [104, 84],
    duration: 0.8,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#16224a", "#1f4a86", "#2a7fc0", "#48b8ec", "#9fe2ff", "#e2f7ff", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      radius: 46,
      seed: 3
    }
  };
  var STANCE2 = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
  var WOUND = { ...STANCE2, crouch: 6, lean: -2, yaw: 1.1, fx: 13, fy: -20, sa: 0.3, bx: 6, by: -24, ffx: 8, fbx: -8 };
  var WIDE2 = { ...STANCE2, crouch: 5, lean: 3, fx: 21, fy: -21, sa: 0.05, bx: -9, by: -23, ffx: 11, fbx: -11 };
  var act10 = {
    target: { x: 60 },
    poses: [
      [-0.46, STANCE2],
      [-0.2, WOUND],
      [-0.02, { ...WOUND, crouch: 7, yaw: 1.3 }],
      [0, { ...WIDE2, sa: -0.1, ghost: 1 }, "snap"],
      [0.05, { ...WIDE2, yaw: -1.57, ghost: 1 }, "snap"],
      [0.09, { ...WIDE2, yaw: -3.14, ghost: 1 }, "snap"],
      [0.13, { ...WIDE2, yaw: -4.71, ghost: 1 }, "snap"],
      [0.17, WIDE2, "snap"],
      [0.56, { ...WIDE2, crouch: 4, lean: 2 }],
      [0.92, STANCE2]
    ],
    hits: [{ t: 0.17, stop: 0.12, shake: 0.16, amp: 2, push: 2.4, straw: 16 }],
    dust: [{ t: 0, x: 0, n: 6 }, { t: 0.17, x: 12, n: 6, dir: 1 }]
  };
  var SW = 0.17;
  var FLARE = 0.3;
  var turn = (t) => 1 - Math.pow(1 - clamp(t / SW), 1.6);
  var passedAt2 = (f) => SW * (1 - Math.pow(1 - clamp(f), 1 / 1.6));
  function create23(o) {
    const C = fit(o.palette, 7), n = C.length, Rg = new Rng(o.seed), R02 = o.radius;
    const ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
    const A = swing({ cx: 0, cy: -17, R: R02, sy: 0.27, rot: -0.1, a0: 0.5, dir: -1, k: 0.15 });
    const E = { ...A, R: R02 * 0.8, k: 0.1 };
    const W3 = 16, WE = 5;
    const DIM = [C[0], C[0], C[1], C[2], C[3], C[4], C[5]];
    let t = 0, closed = false, lastU = 0;
    const body = (p, s, w0, lag, half, rim) => {
      const U = TAU * turn(t - lag), ramp2 = half < 0 ? DIM : C;
      if (U < 0.02 || t - lag > SW + 0.02) return;
      smear(p, s, 0, U, w0, (u, r, out) => {
        const age = t - lag - passedAt2(u / TAU), lead = U - u;
        const w = w0 * Math.pow(clamp(lead / 0.85), 0.5) * (0.3 + 0.7 * Math.exp(-age / 0.075)) * Math.pow(clamp(u / 1.3), 0.7);
        if (w < 0.45) return;
        const q = (s.R - r) / w;
        if (q < 0 || q > 1) return;
        const ci = rim && q < 0.26 && age < 0.06 ? 0 : Math.round(q * (n - 1) * 0.7 + age * 13 + (rim ? 0.4 : 1.4));
        out.c = ramp2[n - 1 - clamp(ci, 0, n - 1)];
        out.a = Math.min(1, u / 1.1 + 0.2);
      }, half);
    };
    const ring3 = (p, half) => {
      body(p, E, WE, 0.025, half, false);
      body(p, A, W3, 0, half, true);
      if (t < SW + 0.04) glowAlong(p, A, A.R - 5, 0, TAU * turn(t), 14, C[3], (u) => (half < 0 ? 0.2 : 0.3) * Math.exp(-(t - passedAt2(u / TAU)) / 0.08), half);
      if (t < SW) return;
      const f = (t - SW) / FLARE, ramp2 = half < 0 ? DIM : C;
      if (f < 1) {
        const R4 = A.R + 6 * ease.outCubic(f), th = f < 0.13 ? 9 : Math.max(1, 6 * Math.pow(1 - f, 1.5) + 0.5), S = { ...A, R: R4 };
        const step = f < 0.13 ? 6 : f < 0.3 ? 5 : f < 0.55 ? 4 : 3;
        smear(p, S, 0, TAU, th, (u, r, out) => {
          const q = (R4 - r) / th;
          if (q < 0 || q > 1) return;
          out.c = f < 0.13 ? q < 0.6 ? WHITE : ramp2[5] : q < 0.45 ? ramp2[step] : ramp2[step - 1];
          out.a = f < 0.4 ? 1 : 1.3 - f;
        }, half);
        glowAlong(p, S, R4 - 2, 0, TAU, 14, C[4], 0.32 * (1 - f) * (1 - f), half);
      }
      const k = 1 - clamp((t - SW - 0.06) / 0.4);
      if (k > 0) trace2(p, A, A.R - 0.5, 0, TAU, ramp2[4], (u) => clamp(k * 1.5 - rand(Math.floor(u * 30), 5) * 0.8) * 0.95, half);
    };
    return {
      update(dt) {
        t += dt;
        const U = TAU * turn(t);
        if (t < SW) {
          for (let u = lastU; u < U; u += 0.3) {
            const tr = travel(A, u), ox = tr.x - A.cx, oy = tr.y - A.cy, l = Math.hypot(ox, oy) || 1, sp = Rg.range(40, 120);
            ps.spawn(P.MOTE, tr.x, tr.y, tr.dx * sp + ox / l * sp * 0.35, tr.dy * sp * 0.6 - Rg.range(5, 30), Rg.range(0.22, 0.45), C[4 + Rg.int(0, 1)], 0.55, 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
          }
          lastU = U;
        }
        if (!closed && t >= SW) {
          closed = true;
          lights.add(A.cx, A.cy + 4, 90, C[3], 0.4, 0.4);
          const end = travel(A, TAU);
          for (let i = 0; i < 9; i++) {
            const a = Math.atan2(end.dy, end.dx) + Rg.range(-0.45, 0.35), sp = Rg.range(160, 360);
            ps.spawn(P.SPARK, end.x, end.y, Math.cos(a) * sp, Math.sin(a) * sp - Rg.range(20, 70), Rg.range(0.14, 0.36));
          }
          for (let i = 0; i < 16; i++) {
            const u = Rg.range(0, TAU), tr = travel(A, u), sp = Rg.range(110, 260);
            ps.spawn(P.SPARK, tr.x, tr.y, tr.dx * sp, tr.dy * sp - Rg.range(20, 80), Rg.range(0.12, 0.32), 0, 1, 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
          }
          for (let i = 0; i < 6; i++) {
            const u = Rg.range(0, TAU), [x, y] = onSwing(A, A.R + Rg.range(-1, 3), u);
            ps.spawn(P.STAR, x, y, 0, -Rg.range(2, 8), Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1.2, 2.6), Rg.range(0.04, 0.16), Math.sin(A.a0 + A.dir * u) < 0 ? PF.BACK : 0);
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        ring3(p, -1);
        ps.draw(p, "back");
      },
      draw(p) {
        ring3(p, 1);
        if (t < 0.06) {
          const [x, y] = onSwing(A, A.R - 3, 0);
          sparkle(p, x, y, 7 * (1 - t / 0.06), C[5], C[3], 0.5);
        }
        const g = t - SW * 0.85, tip = onSwing(A, A.R - 3, TAU);
        if (g > 0 && g < 0.24) sparkle(p, tip[0], tip[1], 10 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.24), C[5], C[3], 0.6);
        if (t < SW + 0.05) {
          const U = TAU * turn(t), [x, y] = onSwing(A, A.R - 5, U), far = Math.sin(A.a0 + A.dir * U) < 0;
          p.glow(x, y, far ? 26 : 38, C[3], (far ? 0.3 : 0.5) * (1 - smooth(SW - 0.04, SW + 0.05, t)));
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/sword-slash.js
  var sword_slash_exports = {};
  __export(sword_slash_exports, {
    act: () => act11,
    create: () => create24,
    meta: () => meta32
  });
  var meta32 = {
    name: "Sword slash",
    desc: "A tilted crescent whips round in two frames, cools from white to deep blue as it trails off, glints at the tip and throws sparks.",
    tags: ["melee", "slash", "sword", "combat", "directional", "one-shot"],
    size: [136, 104],
    origin: [44, 92],
    duration: 0.75,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#b8c9e8", "#e8f1ff", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      radius: 42,
      seed: 2
    }
  };
  var GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
  var WIND2 = { ...GUARD, x: -8, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
  var CUT = { ...GUARD, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -10, ghost: 1 };
  var DOWN = { ...GUARD, x: 2, crouch: 5, lean: 5, fx: 20, fy: -21, sa: 0.62, bx: -9, by: -24, ffx: 13, fbx: -10, toeB: true };
  var act11 = {
    target: { x: 58 },
    poses: [
      [-0.55, { ...GUARD, x: -8 }],
      [-0.3, WIND2],
      [-0.08, { ...WIND2, crouch: 5, lean: -5 }],
      [0, CUT, "snap"],
      [0.06, DOWN, "snap"],
      [0.3, { ...DOWN, x: 3, crouch: 6 }],
      [0.58, { ...GUARD, x: 1, crouch: 3, fx: 15, fy: -21, sa: 0.1, bx: -5, by: -21, ffx: 9, fbx: -7 }],
      [0.86, { ...GUARD, x: -8 }]
    ],
    hits: [{ t: 0.06, stop: 0.14, shake: 0.18, amp: 2, push: 2.8, straw: 18 }],
    dust: [{ t: 0.06, x: 16, n: 7, dir: 1 }, { t: 0.06, x: -11, n: 4, dir: -1 }]
  };
  function onArc(s, r, a) {
    const lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy, c = Math.cos(s.rot), n = Math.sin(s.rot);
    return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
  }
  function crescent(p, s, ta, L, W3, age) {
    if (Math.abs(L) < 0.02 || W3 < 0.3) return;
    const R4 = s.ramp, n = R4.length, dir = Math.sign(L), span = Math.abs(L), c = Math.cos(s.rot), sn = Math.sin(s.rot), B2 = s.R + 2;
    p.shade(s.cx - B2, s.cy - B2, s.cx + B2, s.cy + B2, (x, y, out) => {
      const dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * sn, ly = (-dx * sn + dy * c) / s.sy, r = Math.hypot(lx, ly);
      if (r > s.R + 0.5 || r < s.R - W3 - 1) return;
      let u = dir * (Math.atan2(ly, lx) - ta) % TAU;
      if (u < 0) u += TAU;
      if (u > span) return;
      const v = u / span, w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 2.2)), 0.6);
      if (w < 0.35) return;
      const q = (s.R - r) / w;
      if (q < 0 || q > 1) return;
      const ci = q < 0.22 && age < 0.5 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4);
      out.c = R4[n - 1 - clamp(ci, 0, n - 1)];
      out.a = Math.min(1, v / 0.4);
    });
    for (let u = 0; u <= span; u += 0.3) {
      const [x, y] = onArc(s, s.R - W3 * 0.4, ta + dir * u);
      p.glow(x, y, 5 + W3, R4[n - 3], 0.22 * (1 - age) * (u / span));
    }
  }
  function drawSlash(p, s, t) {
    const u = t - s.t0;
    if (u < 0) return;
    const span = s.a1 - s.a0, head3 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, s.sweep + s.hold + s.trail, u);
    const age = clamp(u / (s.sweep + s.hold + s.trail));
    if (tail < 1) crescent(p, s, s.a0 + span * tail, span * (head3 - tail), s.W * (1 - tail * 0.55), age);
    const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
    if (tail > 0.02 && th > 0)
      for (let k = 0; k <= tail; k += 0.6 / (Math.abs(span) * s.R)) {
        const [x, y] = onArc(s, s.R - 0.5, s.a0 + span * k);
        p.dot(x, y, s.ramp[1], th * (0.4 + 0.6 * k));
      }
  }
  function tipOf(s) {
    const [x, y] = onArc(s, s.R - s.W * 0.3, s.a1), [x2, y2] = onArc(s, s.R - s.W * 0.3, s.a1 + Math.sign(s.a1 - s.a0) * 0.05);
    const l = Math.hypot(x2 - x, y2 - y) || 1;
    return { x, y, dx: (x2 - x) / l, dy: (y2 - y) / l };
  }
  function create24(o) {
    const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks });
    const R02 = o.radius, a0 = -2.55, a1 = 0.95;
    const A = { cx: 6, cy: -26, R: R02, sy: 0.6, rot: -0.38, a0, a1, W: 12, t0: 0, sweep: 0.06, hold: 0.06, trail: 0.24, ramp: C };
    const E = { ...A, R: R02 * (33 / 42), W: R02 * (4.5 / 42), a0: a0 + (a1 - a0) * 0.1, a1: a1 - (a1 - a0) * (0.15 / 3.5), t0: 0.017, hold: 0.03, trail: 0.2, ramp: C.slice(0, 6) };
    const tip = tipOf(A);
    let t = 0, landed = false;
    return {
      update(dt) {
        t += dt;
        if (!landed && t >= A.sweep) {
          landed = true;
          for (let i = 0; i < 10; i++) {
            const a = Math.atan2(tip.dy, tip.dx) + Rg.range(-0.5, 0.5), sp = Rg.range(150, 400);
            ps.spawn(P.SPARK, tip.x, tip.y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.35));
          }
          for (let i = 0; i < 16; i++) {
            const a = a0 + (a1 - a0) * Rg.range(0.3, 1), [x, y] = onArc(A, A.R, a);
            const ox = x - A.cx, oy = y - A.cy, l = Math.hypot(ox, oy) || 1, sp = Rg.range(30, 100);
            ps.spawn(P.MOTE, x, y, ox / l * sp, oy / l * sp - 10, Rg.range(0.25, 0.55), C[4 + Rg.int(0, 1)], 0.6);
          }
        }
        ps.update(dt);
      },
      draw(p) {
        drawSlash(p, E, t);
        drawSlash(p, A, t);
        const g = t - A.sweep * 0.6;
        if (g > 0 && g < 0.22) sparkle(p, tip.x, tip.y, 9 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.22), C[5], C[3], 0.6);
        if (t < 0.3) {
          const [x, y] = onArc(A, A.R - 4, A.a0 + (A.a1 - A.a0) * ease.outExpo(clamp(t / A.sweep)));
          p.glow(x, y, 40, C[3], 0.5 * (1 - t / 0.3));
        }
        ps.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/thrust.js
  var thrust_exports = {};
  __export(thrust_exports, {
    act: () => act12,
    create: () => create25,
    meta: () => meta33
  });
  var meta33 = {
    name: "Thrust",
    desc: "A piercing stab: a bundle of streaks shoots out from the hand to a point, a long four-point star flares at the tip with a pierce ring, sparks and speed lines.",
    tags: ["melee", "thrust", "stab", "spear", "rapier", "pierce", "combat", "directional", "one-shot"],
    size: [196, 76],
    origin: [34, 62],
    duration: 0.75,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#2a1608", "#6b3c10", "#b8701a", "#f0b42e", "#ffe27a", "#fff6cf", "#ffffff"],
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      reach: 66,
      seed: 4
    }
  };
  var STANCE3 = { ...READY, weapon: "sword", x: -14, fx: 12, fy: -21, sa: -0.3 };
  var BACK = { ...STANCE3, crouch: 5, lean: -3, fx: -3, fy: -19, sa: -0.05, bx: 8, by: -30, armsFront: true, ffx: 10, fbx: -8 };
  var LUNGE = { ...STANCE3, crouch: 6, lean: 6, fx: 23, fy: -20, sa: 0, bx: -8, by: -24, ffx: 15, fbx: -11, toeB: true };
  var act12 = {
    target: { x: 80 },
    poses: [
      [-0.46, STANCE3],
      [-0.24, BACK],
      [-0.05, { ...BACK, crouch: 6, fx: -5 }],
      [0, { ...LUNGE, ghost: 1 }, "snap"],
      [0.07, LUNGE, "snap"],
      [0.3, { ...LUNGE, crouch: 5, lean: 5 }],
      [0.7, STANCE3]
    ],
    hits: [{ t: 0.07, stop: 0.12, shake: 0.14, amp: 2, push: 2.8, straw: 16, y: -26 }],
    dust: [{ t: 0, x: -24, n: 6, dir: -1 }, { t: 0.07, x: 1, n: 6, dir: 1 }]
  };
  var OUT2 = 0.07;
  var HOLD4 = 0.06;
  var PULL = 0.2;
  function longStar(p, x, y, L, k, C) {
    if (L < 1) return;
    const arms = [[1, 0, L], [-1, 0, L * 0.7], [0, -1, L * 0.42], [0, 1, L * 0.42]];
    for (const [dx, dy, len2] of arms)
      for (let d = 1; d <= len2; d += 0.5) {
        const u = d / len2, c = u < 0.3 ? WHITE : u < 0.65 ? C[5] : C[4];
        p.dot(x + dx * d, y + dy * d, c, u < 0.7 ? 1 : 1 - (u - 0.7) / 0.35);
        if (u < 0.25 && len2 > 6) p.dot(x + dx * d - dy, y + dy * d + dx, C[5]), p.dot(x + dx * d + dy, y + dy * d - dx, C[5]);
      }
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let d = 1; d <= Math.min(3, L * 0.14); d++) p.px(x + dx * d, y + dy * d, d < 2 ? C[5] : C[4]);
    p.px(x, y, WHITE);
    p.glow(x, y, 6 + L * 1.3, C[4], 0.35 * k);
    p.glow(x, y, 3 + L * 0.4, WHITE, 0.3 * k);
  }
  function create25(o) {
    const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
    const HX = 9, HY = -20, TX2 = HX + o.reach, TY = HY;
    const streaks = [-7, -4, -2, 0, 2, 4, 7].map((off) => ({ off, x0: HX + 1 + Rg.range(0, 5) + Math.abs(off) * 0.6, t0: Rg.range(0, 0.02) + Math.abs(off) * 3e-3, w: off === 0 ? 2 : 1, hot: off === 0, len: Rg.range(0.75, 1) }));
    const lines = [];
    let t = 0, struck = false;
    return {
      update(dt) {
        t += dt;
        if (t < OUT2 + 0.08 && Rg.chance(0.5)) {
          const s = Rg.sign();
          lines.push({ x: HX + Rg.range(0, o.reach * 0.6), y: HY + s * Rg.range(7, 17), l: Rg.range(18, 42), v: Rg.range(200, 340), t });
        }
        for (let i = lines.length - 1; i >= 0; i--) if (t - lines[i].t > 0.24) lines.splice(i, 1);
        for (const l of lines) l.x += l.v * dt;
        if (!struck && t >= OUT2) {
          struck = true;
          lights.add(TX2, TY, 44, C[4], 0.45, 0.3);
          lights.add(TX2, TY, 14, WHITE, 0.6, 0.06);
          for (let i = 0; i < 12; i++) {
            const a = Rg.range(-0.55, 0.45), sp = Rg.range(150, 330);
            ps.spawn(P.SPARK, TX2, TY, Math.cos(a) * sp, Math.sin(a) * sp - 30, Rg.range(0.12, 0.35));
          }
          for (let i = 0; i < 10; i++) {
            const a = Rg.range(-0.9, 0.9) + (Rg.chance(0.3) ? Math.PI : 0), sp = Rg.range(40, 120);
            ps.spawn(P.MOTE, TX2 + Rg.range(-6, 2), TY + Rg.range(-2, 2), Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[5] : C[4], 0.6);
          }
          for (let i = 0; i < 4; i++) ps.spawn(P.STAR, TX2 + Rg.range(-10, 8), TY + Rg.range(-9, 9), 0, -3, Rg.range(0.2, 0.4), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1, 2), Rg.range(0.06, 0.2));
        }
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        if (t < 0.05) sparkle(p, HX + 2, HY, 5 * (1 - t / 0.05) + 1, C[5], C[3], 0.4);
        for (const l of lines) {
          const k = (t - l.t) / 0.24;
          for (let d = 0; d < l.l * (1 - k * 0.6); d++) p.dot(l.x - d, l.y, d < 3 ? WHITE : d < l.l * 0.4 ? C[5] : C[3], (1 - d / l.l) * (1 - k));
        }
        const pull = smooth(OUT2 + HOLD4, OUT2 + HOLD4 + PULL, t);
        for (const s of streaks) {
          const u = clamp((t - s.t0) / OUT2), head3 = ease.outExpo(u);
          if (u <= 0 || pull >= 1) continue;
          const y0 = HY + s.off, end = s.x0 + (TX2 - s.x0) * s.len, x1 = s.x0 + (end - s.x0) * head3, xa = s.x0 + (end - s.x0) * Math.max(pull, head3 * 0.35 * (1 - s.len) * 3);
          const yAt = (x) => y0 + (TY - y0) * clamp((x - s.x0) / (TX2 - s.x0)) * 0.85;
          for (let x = xa; x <= x1; x += 0.5) {
            const v = (x - xa) / Math.max(1, x1 - xa), c = v > 0.88 ? WHITE : s.hot ? v > 0.35 ? C[6] : C[5] : v > 0.55 ? C[5] : v > 0.25 ? C[4] : C[3];
            p.dot(x, yAt(x), c, v < 0.12 ? v / 0.12 : 1);
            if (s.w > 1 && v > 0.1) p.dot(x, yAt(x) + 1, v > 0.6 ? C[5] : C[3], v < 0.2 ? v / 0.2 : 1);
          }
        }
        if (t < OUT2 + HOLD4 + PULL) p.glowLine(HX + (TX2 - HX) * pull, HY, HX + (TX2 - HX) * ease.outExpo(clamp(t / OUT2)), TY, 6, C[4], 0.22 * (1 - pull));
        const q = t - OUT2;
        if (q >= 0 && q < 0.4) {
          const g = ease.outBack(clamp(q / 0.04), 2.4) * (1 - smooth(0.08, 0.4, q)) * (1 + 0.12 * Math.sin(q * 70));
          longStar(p, TX2, TY, 24 * g, 1 - q / 0.4, C);
        }
        if (q >= 0 && q < 0.2) {
          const k = q / 0.2, rx = 2 + 7 * ease.outCubic(k), ry = 4 + 12 * ease.outCubic(k);
          for (let a = 0; a < TAU; a += 0.05) p.dot(TX2 + 4 + 10 * k + Math.cos(a) * rx, TY + Math.sin(a) * ry, k < 0.3 ? WHITE : C[5], 1.15 - k);
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/melee/uppercut.js
  var uppercut_exports = {};
  __export(uppercut_exports, {
    act: () => act13,
    create: () => create26,
    meta: () => meta34
  });
  var meta34 = {
    name: "Uppercut",
    desc: "A crescent rises from the floor past the face, and at the top a comic impact star bursts: bold outline, hot core, burst lines, twinkles and sparks.",
    tags: ["melee", "uppercut", "punch", "rising", "launcher", "comic", "combat", "directional", "one-shot"],
    size: [132, 128],
    origin: [48, 110],
    duration: 0.85,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: {
      palette: ["#3a1408", "#7a2a10", "#c4501a", "#f08a2a", "#ffc94a", "#fff2a8", "#ffffff"],
      outline: "#2a0a08",
      sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
      seed: 11
    }
  };
  var FISTS = { ...READY, fx: 12, fy: -25, bx: 9, by: -27, crouch: 3, lean: 1 };
  var COIL = { ...FISTS, crouch: 7, lean: 3, fx: 8, fy: -11, bx: 8, by: -27, ffx: 10, fbx: -9 };
  var TOP5 = { ...FISTS, x: 1, y: -11, crouch: -1, lean: 2, fx: 12, fy: -42, bx: -6, by: -21, ffx: 8, ffy: -8, fbx: -3, fby: -2, toeB: true, ghost: 1 };
  var act13 = {
    target: { x: 44 },
    poses: [
      [-0.42, FISTS],
      [-0.16, COIL],
      [0, { ...COIL, crouch: 8 }],
      [0.03, { ...FISTS, y: -4, crouch: 1, lean: 4, fx: 18, fy: -27, bx: -5, by: -23, ffx: 9, fbx: -7, toeB: true, ghost: 1 }, "snap"],
      [0.076, TOP5, "snap"],
      [0.3, { ...TOP5, y: -13, ghost: void 0 }],
      [0.56, { ...TOP5, y: 0, crouch: 2, fx: 13, fy: -31, ffx: 7, ffy: -6, fbx: -5, fby: -5, ghost: void 0 }, "in"],
      [0.6, { ...FISTS, y: 0, crouch: 7, lean: 3, fx: 12, fy: -14, bx: -6, by: -16, ffx: 10, fbx: -9 }, "snap"],
      [0.98, FISTS]
    ],
    hits: [{ t: 0.076, stop: 0.13, shake: 0.18, amp: 2, push: -2.6, straw: 18, y: -34 }],
    dust: [{ t: 0.03, x: 8, n: 6 }, { t: 0.6, x: 0, n: 6 }]
  };
  function create26(o) {
    const C = fit(o.palette, 7), INK3 = hex(o.outline), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
    const A = swing({ cx: 8, cy: -25, R: 27, sy: 1, rot: 0, a0: 1.08, dir: -1, span: 2.5, W: 13, t0: 0.02, sweep: 0.07, hold: 0.05, trail: 0.22, ramp: C });
    const top = slashEnd(A), SX = top.x + 3, SY7 = top.y - 5, HIT7 = A.t0 + A.sweep * 0.8;
    const spikes2 = Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * TAU + Rg.range(-0.12, 0.12) - Math.PI / 2, len: (i % 2 ? 7 : 13) + Rg.range(0, 4), w: i % 2 ? 2.2 : 3 }));
    const bursts = Array.from({ length: 8 }, (_, i) => ({ a: i / 8 * TAU + 0.2 + Rg.range(-0.15, 0.15), r0: Rg.range(15, 18), L: Rg.range(5, 9) }));
    let t = 0, hit = false, kicked = false;
    return {
      update(dt) {
        t += dt;
        if (!kicked) {
          kicked = true;
          for (let i = 0; i < 4; i++) ps.spawn(P.DUST, 18 + Rg.range(-4, 4), -1, Rg.range(-30, 30), -Rg.range(5, 20), Rg.range(0.3, 0.55), "#6a6080", Rg.range(1.5, 2.6));
        }
        if (!hit && t >= HIT7) {
          hit = true;
          lights.add(SX, SY7, 56, C[4], 0.6, 0.4);
          lights.add(SX, SY7, 18, WHITE, 0.7, 0.08);
          for (let i = 0; i < 16; i++) {
            const a = -Math.PI / 2 + Rg.range(-1.6, 1.6), sp = Rg.range(120, 320);
            ps.spawn(P.SPARK, SX, SY7, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.15, 0.45));
          }
          for (let i = 0; i < 6; i++) {
            const a = Rg.range(0, TAU), d = Rg.range(14, 24);
            ps.spawn(P.STAR, SX + Math.cos(a) * d, SY7 + Math.sin(a) * d, Math.cos(a) * 20, Math.sin(a) * 20 - 10, Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1.4, 2.6), Rg.range(0.04, 0.18));
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        slash(p, A, t);
        const u = t - A.t0;
        if (u > 0 && u < 0.16)
          for (const [dx, y0, L] of [[A.cx + A.R + 7, -16, 18], [A.cx + A.R + 11, -30, 12], [A.cx - 4, -40, 10]]) {
            const k = u / 0.16, y = y0 - 30 * k;
            for (let d = 0; d < L; d += 1) p.dot(dx, y + d, d < 3 ? WHITE : d < L * 0.5 ? C[5] : C[3], (1 - d / L) * (1 - k));
          }
        if (u > 0 && u < A.sweep + 0.06) {
          const [x, y] = onSwing(A, A.R - 5, A.span * ease.outExpo(clamp(u / A.sweep)));
          p.glow(x, y, 34, C[3], 0.45 * (1 - u / (A.sweep + 0.06)));
        }
        const q = t - HIT7;
        if (q >= 0 && q < 0.36) {
          const pop = ease.outBack(clamp(q / 0.05), 2.6), out = 1 - smooth(0.16, 0.36, q), sc = pop * (0.35 + 0.65 * out), turn2 = q * 1.2;
          const sp = spikes2.map((s) => ({ ...s, a: s.a + turn2 }));
          if (sc > 0.08) {
            star2(p, SX, SY7, sp, sc * 1.12, 1, INK3, INK3, INK3, INK3);
            star2(p, SX, SY7, sp, sc, 1, q < 0.05 ? WHITE : C[6], C[4], C[3], C[2]);
          }
          p.glow(SX, SY7, 30, C[4], 0.45 * out);
        }
        if (q >= 0.02 && q < 0.24) {
          const k = (q - 0.02) / 0.22, r = 7 + 17 * ease.outCubic(k), th = Math.max(1, 2.2 * (1 - k)), col = k < 0.25 ? WHITE : k < 0.5 ? C[5] : k < 0.75 ? C[4] : C[3];
          for (let a = 0; a < TAU; a += 0.6 / r) for (let o2 = 0; o2 < th; o2 += 0.5) p.dot(SX + Math.cos(a) * (r - o2), SY7 + Math.sin(a) * (r - o2), col, 1.15 - k);
        }
        if (q >= 0.02 && q < 0.2) {
          const k = (q - 0.02) / 0.18;
          for (const b of bursts) {
            const r0 = b.r0 + 10 * ease.outCubic(k), ca = Math.cos(b.a), sa = Math.sin(b.a);
            p.line(SX + ca * r0, SY7 + sa * r0, SX + ca * (r0 + b.L * (1 - k)), SY7 + sa * (r0 + b.L * (1 - k)), k < 0.4 ? WHITE : C[5], 1.1 - k);
          }
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/moves/arrow-shot.js
  var arrow_shot_exports = {};
  __export(arrow_shot_exports, {
    act: () => act14,
    create: () => create27,
    meta: () => meta36
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/projectiles/arrow.js
  var arrow_exports = {};
  __export(arrow_exports, {
    draw: () => draw9,
    meta: () => meta35
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/projectiles/_lib.js
  function beat(t, period, n, seed, life, fn) {
    for (let i = 0; i < n; i++) {
      const L = typeof life === "function" ? life(rng(seed, i, 911)) : life;
      for (let age = wrap(t - i * period / n + 1e-7, period); age < L; age += period) fn(age, L, rng(seed, i), i);
    }
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/projectiles/arrow.js
  var meta35 = {
    name: "Arrow",
    desc: "An arrow in flight: a steel broadhead catching the light, a wooden shaft, fletching fluttering in the wind, streaks of air peeling off its head and swirling off its feathers.",
    tags: ["projectile", "arrow", "bow", "medieval", "directional", "loop"],
    size: [112, 32],
    origin: [92, 16],
    duration: 0.6,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#7a1f2c", "#b8323c", "#e8e2d6", "#ffffff"],
      wood: ["#3a2414", "#6e4422", "#a8723c", "#d8a868"],
      steel: ["#2e3648", "#5a6680", "#9aa6ba", "#dfe7f2"],
      wind: "#b8c8e8",
      seed: 3
    }
  };
  var HEAD = ["..LL....", "..sLLL..", "bbsSSSSW", "..dDDD..", "..DD...."];
  var FLETCH = [
    ["AAa.........", ".aAAa.......", "..aaAAa.....", "nkkkkkkkkkkk", "..cCCc......", ".cCCc.......", "CCc........."],
    [".AAa........", "..aAAa......", "..aaAAAa....", "nkkkkkkkkkkk", "..cCCCc.....", "..cCCc......", ".CCc........"],
    ["AAAa........", "aAAa........", ".aaAAa......", "nkkkkkkkkkkk", "..ccCc......", "cCCc........", "CCc........."]
  ];
  function draw9(p, t, o) {
    const PL = fit(o.palette, 4), W3 = fit(o.wood, 4), ST = fit(o.steel, 4), wind = hex(o.wind), S = o.seed, D10 = meta35.duration;
    const fr = Math.floor(t * 30 + 1e-6), ph = t / D10, left = -meta35.origin[0] + 2, LEN = 36;
    beat(t, D10, 9, S, (r) => r.range(0.14, 0.26), (age, life, r) => {
      const k = age / life, top = r.chance(0.5) ? -1 : 1, from = r.chance(0.6) ? -3 : -LEN + 6;
      const x0 = from - age * r.range(160, 240), len2 = r.range(8, 16) * (0.5 + k), y = 0.5 + top * (r.range(3, 5) + k * r.range(1, 2.5));
      if (x0 - len2 < left) return;
      const c = k < 0.4 ? wind : mix(wind, hex("#2a2540"), (k - 0.4) * 1.2);
      p.line(x0, y, x0 - len2, y, (u) => u < 0.25 && k < 0.4 ? mix(wind, WHITE, 0.5) : c, (u) => u < 0.65 ? 1 : (1 - u) / 0.35);
    });
    beat(t, D10, 6, S + 3, (r) => r.range(0.15, 0.25), (age, life, r) => {
      const k = age / life, cx = -LEN - 2 - age * r.range(100, 150), cy = 0.5 + r.sign() * r.range(2, 4), a = age * 30 + r.range(0, TAU), rr = 1.2 + k * 1.5;
      if (cx < left + 4) return;
      for (let i = 0; i < 4; i++) p.dot(cx + Math.cos(a + i * 0.5) * rr, cy + Math.sin(a + i * 0.5) * rr, wind, (1 - k) * (1 - i * 0.2));
    });
    p.line(-LEN + 11, 0, -7, 0, W3[2]);
    for (let x = -LEN + 14; x < -8; x += 6) p.px(x, 0, W3[3]);
    const pose2 = FLETCH[Math.floor(rand(fr, S) * 3)];
    p.sprite(pose2, { a: PL[2], A: PL[3], c: PL[0], C: PL[1], k: W3[1], n: W3[0] }, -LEN, -3);
    p.sprite(HEAD, { L: ST[3], s: ST[2], S: ST[2], d: ST[0], D: ST[1], b: W3[0], W: WHITE }, -7, -2);
    const g = ph * 2 % 1;
    if (g < 0.25) sparkle(p, -5 + g * 16, -1, 1 + Math.round(2 * Math.sin(g / 0.25 * Math.PI)), WHITE, ST[3], 0.25);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/moves/arrow-shot.js
  var LOOSE = 0.56;
  var FLY3 = 0.24;
  var HIT6 = LOOSE + FLY3;
  var TX = 180;
  var SPEED = (TX - 30) / FLY3;
  var meta36 = {
    name: "Arrow shot",
    desc: "He raises the bow, draws to his cheek, holds his breath and looses: the string snaps forward, the arrow crosses the floor and thuds home.",
    tags: ["move", "bow", "arrow", "projectile", "ranged", "one-shot"],
    size: [300, 74],
    origin: [38, 66],
    duration: 1.9,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { seed: 1 }
  };
  var REST_4 = { ...READY, weapon: "bow", sa: -0.4, fx: 12, fy: -20, bx: 6, by: -17 };
  var AIM = { ...REST_4, crouch: 3, lean: 1, fx: 18, fy: -28, sa: 0, bx: 10, by: -27, nocked: true, ffx: 11, fbx: -9 };
  var DRAWN = { ...AIM, crouch: 4, lean: -2, fx: 18, bx: -3, by: -29, pull: true };
  var LOOSED = { ...AIM, crouch: 3, lean: 2, fx: 19, fy: -28, bx: -9, by: -32, nocked: false, pull: false };
  var act14 = {
    target: { x: TX },
    poses: [
      [-0.44, REST_4],
      [-0.14, AIM],
      [0.16, DRAWN],
      [LOOSE, { ...DRAWN, crouch: 4 }],
      [LOOSE + 2e-3, LOOSED, "snap"],
      [1.1, { ...LOOSED, bx: -6, by: -25 }],
      [1.6, REST_4],
      [1.9, REST_4]
    ],
    hits: [{ t: HIT6, stop: 0.07, shake: 0.12, amp: 2, push: 2.2, straw: 14, y: -28 }]
  };
  var create27 = chain([
    { fx: arrow_exports, t: LOOSE, until: HIT6, x: (t) => 30 + (t - LOOSE) * SPEED, y: -28 },
    { fx: hit_spark_exports, t: HIT6, x: TX - 10, height: 30 }
  ]);

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/nature/earth-spike.js
  var earth_spike_exports = {};
  __export(earth_spike_exports, {
    create: () => create28,
    meta: () => meta37
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/nature/_lib.js
  function stoneShape(R4, n = R4.int(5, 7)) {
    const pts = [], a0 = R4.range(0, TAU), squash = R4.range(0.7, 1);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + R4.range(-0.28, 0.28)) * TAU / n, r = R4.range(0.72, 1.12);
      pts.push([Math.cos(a) * r, Math.sin(a) * r * squash]);
    }
    return pts;
  }
  var LX2 = -0.6;
  var LY2 = -0.8;
  var inPoly3 = (V, x, y) => {
    let inside = false;
    for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
      const [xi, yi] = V[i], [xj, yj] = V[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  var MASK = new Uint8Array(64 * 64);
  var FACE = new Int8Array(64 * 64);
  var ROWS = 400;
  var RL = new Float32Array(ROWS);
  var RR2 = new Float32Array(ROWS);
  var RU = new Float32Array(ROWS);
  function drawRock(p, x, y, s, a, pts, S, alpha = 1, white = false) {
    const n = S.length, top = n - 2, ca = Math.cos(a), sa = Math.sin(a);
    if (s < 1.4) {
      p.dot(x, y, S[top - 1], alpha);
      p.dot(x + 1, y, S[top - 3], alpha);
      return;
    }
    const V = pts.map(([u, v]) => [(u * ca - v * sa) * s, (u * sa + v * ca) * s]);
    const ang = V.map(([vx, vy]) => Math.atan2(vy, vx));
    const lit = V.map(([ax, ay], i) => {
      const [bx, by] = V[(i + 1) % V.length], ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey) || 1;
      let nx = ey / l, ny = -ex / l;
      if (nx * (ax + bx) + ny * (ay + by) < 0) nx = -nx, ny = -ny;
      return nx * LX2 + ny * LY2;
    });
    const X0 = Math.floor(x) - Math.ceil(s * 1.25) - 1, Y02 = Math.floor(y) - Math.ceil(s * 1.25) - 1, N3 = Math.min(62, 2 * Math.ceil(s * 1.25) + 3);
    for (let j = 0; j < N3; j++)
      for (let i = 0; i < N3; i++) {
        const dx = X0 + i + 0.5 - x, dy = Y02 + j + 0.5 - y, k = j * 64 + i;
        MASK[k] = inPoly3(V, dx, dy) ? 1 : 0;
        if (!MASK[k]) continue;
        const g = Math.atan2(dy, dx);
        let f = 0;
        for (let q = 0; q < ang.length; q++) {
          const a0 = ang[q], a1 = ang[(q + 1) % ang.length];
          let d = (g - a0) % TAU, span = (a1 - a0) % TAU;
          if (d < 0) d += TAU;
          if (span < 0) span += TAU;
          if (d <= span) {
            f = q;
            break;
          }
        }
        FACE[k] = f;
      }
    const at4 = (i, j) => i >= 0 && j >= 0 && i < N3 && j < N3 && MASK[j * 64 + i] === 1;
    for (let j = -1; j <= N3; j++)
      for (let i = -1; i <= N3; i++) {
        const X = X0 + i, Y = Y02 + j;
        if (!at4(i, j)) {
          if (at4(i - 1, j) || at4(i + 1, j) || at4(i, j - 1) || at4(i, j + 1)) p.dot(X, Y, S[0], alpha);
          continue;
        }
        if (white) {
          p.dot(X, Y, WHITE, alpha);
          continue;
        }
        const L = lit[FACE[j * 64 + i]], edge = !at4(i - 1, j) || !at4(i + 1, j) || !at4(i, j - 1) || !at4(i, j + 1);
        let c = L > 0.55 ? S[top] : L > 0.15 ? S[top - 1] : L > -0.3 ? S[top - 2] : S[top - 3];
        if (edge) c = L > 0.3 ? S[top + 1] : L < -0.2 ? S[Math.max(1, top - 4)] : c;
        p.dot(X, Y, c, alpha);
      }
  }
  function drawSpike(p, x, base, h, w, lean, sp, S, opts = {}) {
    if (h < 1.5) return;
    const a = opts.a ?? 1, white = opts.white, glint = opts.glint ?? -1, clip = opts.clip ?? 1, floorY = opts.floor ?? Infinity;
    const hw = (u, side) => {
      let v = w / 2 * Math.pow(Math.max(0, 1 - u), 0.85) + 0.3;
      for (const n of sp.notches) if (n.side === side && u > n.u && u < n.u + 0.07) v -= n.d * (1 - u * 0.5);
      return Math.max(0, v);
    };
    const half = opts.half ?? 0, Y02 = Math.floor(base - h) - 2, NR = Math.min(ROWS, Math.ceil(base) - Y02 + 2);
    for (let k = 0; k < NR; k++) {
      const u = (base - (Y02 + k + 0.5)) / h;
      RU[k] = u;
      if (u < 0 || u > 1 || Y02 + k + 0.5 > floorY) RL[k] = Infinity, RR2[k] = -Infinity;
      else RL[k] = x + lean * u - hw(u, -1), RR2[k] = x + lean * u + hw(u, 1);
    }
    const inside = (px, py) => {
      const k = py - Y02, fx = px + 0.5;
      if (k < 0 || k >= NR || fx < RL[k] || fx > RR2[k]) return false;
      if (clip < 1 && RU[k] > clip + (rand(px, 77) - 0.5) * 0.07) return false;
      if (!half) return true;
      const q = (fx - RL[k]) / Math.max(0.5, RR2[k] - RL[k]) * 2 - 1;
      return half < 0 ? q < -0.18 : q >= -0.18;
    };
    const X0 = Math.floor(x - w / 2 - Math.abs(lean) - 2), X1 = Math.ceil(x + w / 2 + Math.abs(lean) + 2);
    for (let py = Math.floor(base - h) - 1; py < Math.ceil(base); py++)
      for (let px = X0; px <= X1; px++) {
        if (!inside(px, py)) {
          if (py + 0.5 <= floorY && (inside(px - 1, py) || inside(px + 1, py) || inside(px, py + 1) || inside(px, py - 1) && py < base - 1)) p.dot(px, py, S[0], a);
          continue;
        }
        if (white) {
          p.dot(px, py, WHITE, a);
          continue;
        }
        const k0 = py - Y02, u = RU[k0], c = x + lean * u, l = RL[k0], r = RR2[k0], fx = px + 0.5;
        let band2 = 0, st = false;
        for (const s of sp.strata) {
          const d = u * h - s * h - sp.slope * (fx - c);
          if (d > 0) band2++;
          if (Math.abs(d) < 0.5) st = true;
        }
        const jog = (rand(band2, sp.seed) - 0.5) * 0.3, q = (fx - l) / Math.max(0.5, r - l) * 2 - 1, qr = -0.18 + jog;
        let i;
        if (u > 0.93) i = q < qr + 0.3 ? 7 : 5;
        else if (Math.abs(q - qr) < Math.max(0.09, 0.55 / Math.max(1, r - l))) i = 7;
        else if (q < qr) i = fx - l < 1 ? 7 : q < -0.5 + jog ? 6 : 5;
        else i = r - fx < 1 ? 3 : q < 0.38 + jog ? 4 : 2;
        if (st && i < 7) i -= 1;
        const fleck = rand(px * 7 + 3, py * 13 + 5);
        if (fleck < 0.035) i = q < qr ? 7 : i - 1;
        else if (fleck > 0.965) i -= 1;
        if (glint >= 0 && q < qr + 0.1) {
          const g = Math.abs(u - glint);
          if (g < 0.035) i = 8;
          else if (g < 0.07) i = Math.max(i, 7);
        }
        p.dot(px, py, i >= 8 ? WHITE : S[clamp(i, 0, S.length - 1)], a);
      }
    if (opts.cracks && opts.crack > 0)
      for (const path of opts.cracks) {
        const m = Math.max(1, Math.floor(path.length * opts.crack));
        for (let k = 1; k < m; k++) {
          const [u0, v0] = path[k - 1], [u1, v1] = path[k];
          const P3 = ([u, v]) => [x + lean * u + v * hw(u, v < 0 ? -1 : 1), base - u * h];
          const [ax, ay] = P3([u0, v0]), [bx, by] = P3([u1, v1]);
          if (u1 > clip) break;
          if (!inside(Math.floor(ax), Math.floor(ay)) || !inside(Math.floor(bx), Math.floor(by))) continue;
          const hot = opts.heat ?? 0, Gl = opts.glowRamp;
          if (hot > 0.05 && Gl) {
            p.line(ax + 1, ay, bx + 1, by, S[0], a);
            p.line(ax, ay, bx, by, hot > 0.7 ? Gl[4] : hot > 0.4 ? Gl[3] : hot > 0.2 ? Gl[2] : Gl[1], a);
            if (k % 2 === 0) p.glow(bx, by, 7, Gl[2], 0.35 * hot);
          } else {
            p.line(ax, ay, bx, by, S[0], a);
            p.dot(bx + 1, by - 1, S[6], a * 0.7);
          }
        }
      }
  }
  function spikeLook(R4) {
    const notches = [], strata = [];
    for (let i = 0, n = R4.int(3, 5); i < n; i++) notches.push({ u: R4.range(0.1, 0.8), side: R4.sign(), d: R4.range(0.8, 1.8) });
    for (let i = 0, n = R4.int(2, 4); i < n; i++) strata.push(R4.range(0.12, 0.8));
    return { notches, strata, slope: R4.range(-0.25, 0.25), seed: R4.int(1, 9999) };
  }
  function spikeCrack(R4, u0, v0, dir) {
    const pts = [[u0, v0]];
    let u = u0, v = v0;
    for (let i = 0; i < 9; i++) {
      u += R4.range(0.03, 0.08);
      v += dir * R4.range(0.05, 0.28) + R4.range(-0.12, 0.12);
      if (u > 0.95 || Math.abs(v) > 1) break;
      pts.push([u, v]);
    }
    return pts;
  }
  function floorCrack(R4, side, len2) {
    const pts = [[0, 0]];
    for (let x = 0; Math.abs(x) < len2; ) {
      x += side * R4.range(2, 5);
      pts.push([x, R4.int(0, 2)]);
    }
    return pts;
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/nature/earth-spike.js
  var meta37 = {
    name: "Earth spike",
    desc: "The floor cracks with light and heaves, a faceted stone spike rams up with two side shards in a burst of chips, grit and dust; rubble rains, then it splits and crumbles.",
    tags: ["nature", "earth", "stone", "spike", "ground", "attack", "one-shot"],
    size: [272, 150],
    origin: [136, 132],
    duration: 3.4,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#120c0c", "#251917", "#3b2a24", "#553d31", "#715440", "#8f6e52", "#b8966e", "#e6d0a8"],
      glow: ["#4a1a0c", "#a8401a", "#ff8a2a", "#ffd27a", "#fff4d0"],
      height: 62,
      seed: 5
    }
  };
  var UP2 = 0.34;
  var RISE3 = 0.09;
  var CRACK = 1.18;
  var SPLIT = 1.5;
  var PART2 = 0.1;
  var FALL3 = 0.42;
  var SINK = 0.55;
  function create28(o) {
    const S = fit(o.palette, 8), G7 = fit(o.glow, 5), R4 = new Rng(o.seed), floor = () => 0, H = o.height;
    const DUST5 = mix(S[6], hex("#8c8494"), 0.45), DUST22 = mix(S[5], hex("#6c6474"), 0.4);
    const ps = new Particles({ rng: R4, ground: floor, sparks: [G7[4], G7[3], G7[2], G7[1]] });
    const bits = new Bits({ ground: floor }), lights = new Lights();
    const spikes2 = [
      { x: -H * 0.17, H: H * 0.52, w: H * 0.22, lean: -H * R4.range(0.13, 0.18), at: UP2 + 0.045, split: SPLIT - 0.1, back: true },
      { x: H * 0.18, H: H * 0.4, w: H * 0.2, lean: H * R4.range(0.11, 0.15), at: UP2 + 0.085, split: SPLIT + 0.08, back: false },
      { x: 0, H, w: H * 0.36, lean: R4.range(-2, 2), at: UP2, split: SPLIT, back: false, main: true }
    ];
    for (const s of spikes2) {
      s.look = spikeLook(R4);
      s.cracks = [spikeCrack(R4, R4.range(0.04, 0.16), R4.range(-0.6, -0.1), 1), spikeCrack(R4, R4.range(0.22, 0.4), R4.range(0.1, 0.6), -1), spikeCrack(R4, R4.range(0.42, 0.58), R4.range(-0.4, 0.4), R4.sign())];
      s.up = s.split0 = false;
      s.cut = R4.range(0.24, 0.32);
      s.top = 1;
    }
    const cracks3 = [floorCrack(R4, -1, R4.range(34, 44)), floorCrack(R4, 1, R4.range(34, 44)), floorCrack(R4, -1, R4.range(14, 20)), floorCrack(R4, 1, R4.range(14, 20))];
    const slabs = [-1, 1].map((sd) => ({ sd, x: sd * R4.range(13, 16), pts: [[-1.2, -0.32], [1.1, -0.42], [1.2, 0.36], [-1.1, 0.4]], s: R4.range(5.5, 7), a: sd * R4.range(0.45, 0.65) }));
    const rock6 = (b) => bits.add({ ...b, pts: stoneShape(R4) });
    let t = 0;
    const grown = (s) => t < s.at ? 0 : ease.outBack(clamp((t - s.at) / RISE3), 2.2);
    const open = () => ease.outCubic(clamp((t - 0.02) / 0.24));
    const heat2 = () => t < UP2 ? smooth(0, UP2, t) : 1 - smooth(UP2, UP2 + 0.9, t);
    const gap = (s) => smooth(s.split, s.split + PART2, t) * (s.main ? 3 : 2);
    const tip = (s) => smooth(s.split, s.split + PART2 + FALL3, t) * 0.12 * s.H;
    const topAt = (s) => lerp(1, s.cut, ease.inQuad(clamp((t - s.split - 0.04) / FALL3)));
    const erupt = (s) => {
      const k = s.H / H;
      lights.add(s.x, -s.H * 0.4, 30 * k + 14, WHITE, 0.5 * k + 0.1, 0.1);
      lights.add(s.x, -10, 60 * k + 20, G7[2], 0.34 * k, 0.5);
      for (let i = 0; i < Math.round(16 * k) + 3; i++) {
        const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(140, 360) * (0.6 + 0.4 * k);
        rock6({ kind: B.CHUNK, x: s.x + R4.range(-s.w / 3, s.w / 3), y: -R4.range(1, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.35, bounce: 0.32, life: R4.range(1.4, 2.4), a: R4.range(0, TAU), va: R4.range(-14, 14), s: R4.range(1.6, 3.8) * (0.6 + 0.4 * k) });
      }
      for (let i = 0; i < Math.round(55 * k) + 10; i++) {
        const u = R4.range(-1, 1), a = -Math.PI / 2 + u * 0.9, sp = R4.range(90, 330) * (1 - 0.35 * Math.abs(u));
        ps.spawn(P.GRIT, s.x + u * s.w * 0.4, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 2), R4.pick([S[6], S[5], S[4], S[4], S[3]]), R4.chance(0.4) ? 2 : 1);
      }
      for (let i = 0; i < Math.round(9 * k) + 2; i++) {
        const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(160, 380);
        ps.spawn(P.SPARK, s.x, -R4.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.15, 0.4));
      }
      for (let i = 0; i < Math.round(10 * k) + 3; i++) {
        const sd = R4.sign();
        ps.spawn(P.SMOKE, s.x + sd * R4.range(2, 10), -R4.range(1, 4), sd * R4.range(50, 170) * (0.5 + 0.5 * k), -R4.range(3, 16), R4.range(0.9, 1.6), R4.chance(0.5) ? DUST5 : DUST22, R4.range(3, 5.5) * (0.6 + 0.4 * k), R4.range(0, 0.05), PF.BIG);
      }
      for (let i = 0; i < Math.round(14 * k) + 4; i++) {
        const sd = R4.sign();
        ps.spawn(P.DUST, s.x + sd * R4.range(0, 8), -R4.range(0, 3), sd * R4.range(40, 160), -R4.range(2, 20), R4.range(0.5, 1), R4.chance(0.5) ? DUST5 : DUST22, R4.range(1.5, 3.2));
      }
      for (let i = 0; i < Math.round(3 * k) + 1; i++)
        ps.spawn(P.SMOKE, s.x + R4.range(-6, 6), -R4.range(2, 12), R4.range(-20, 20), -R4.range(15, 45), R4.range(1, 1.6), DUST5, R4.range(4, 6) * k + 2, R4.range(0.02, 0.12), PF.BIG);
      if (s.main) {
        for (let i = 0; i < 3; i++) ps.spawn(P.STAR, s.x + R4.range(-5, 5), -R4.range(10, s.H * 0.9), 0, -3, R4.range(0.25, 0.5), S[7], R4.range(1, 2.2), R4.range(0.1, 0.4));
        for (let i = 0; i < 14; i++) ps.spawn(P.GRIT, R4.range(-60, 60), -R4.range(110, 125), R4.range(-15, 15), R4.range(10, 60), R4.range(1.2, 1.8), R4.pick([S[5], S[4], S[3]]), R4.chance(0.35) ? 2 : 1, R4.range(0.25, 0.9));
      }
    };
    const crumble = (s, u0, u1) => {
      const g = gap(s), lean = s.lean, tp = tip(s);
      for (const half of [-1, 1]) {
        const u = (u0 + u1) / 2, hw = s.w / 2 * Math.pow(1 - u, 0.85), x = s.x + lean * u + half * (g / 2 + hw * 0.45 + tp * u), y = -u * s.H;
        if (hw < 0.8 && half > 0) continue;
        rock6({ kind: B.CHUNK, x, y, vx: half * R4.range(8, 40) + lean * 0.6, vy: -R4.range(0, 50), g: 1, drag: 0.3, bounce: 0.3, life: Math.min(R4.range(1.1, 1.6), meta37.duration - 0.15 - t), a: R4.range(0, TAU), va: R4.range(-8, 8), s: clamp(hw * 0.62, 1.6, 4.8) });
        for (let i = 0; i < 3; i++) ps.spawn(P.GRIT, x + R4.range(-2, 2), y + R4.range(-2, 2), half * R4.range(5, 45), -R4.range(10, 70), R4.range(0.9, 1.6), R4.pick([S[6], S[5], S[4], S[3]]), R4.chance(0.35) ? 2 : 1);
      }
      if (R4.chance(0.5)) ps.spawn(P.DUST, s.x + lean * u1 + R4.range(-4, 4), -u1 * s.H, R4.sign() * R4.range(15, 45), R4.range(20, 60), R4.range(0.35, 0.6), DUST5, R4.range(2, 3.5));
    };
    const drawShard = (p, s) => {
      const g = grown(s);
      if (g <= 0) return;
      if (t < s.split) {
        const white = t - s.at < 0.04 || t > s.split - 0.045, crack = smooth(CRACK + (s.main ? 0 : 0.05), s.split - 0.03, t);
        const sw = (t - s.at) * 0.9 - 0.15, glint = sw > 0 && sw % 1.2 < 0.55 ? sw % 1.2 / 0.55 : -1;
        drawSpike(p, s.x, 0, s.H * g, s.w, s.lean * Math.min(1, g), s.look, S, { white, glint, cracks: s.cracks, crack, heat: smooth(CRACK, s.split, t), glowRamp: G7 });
        return;
      }
      const top = topAt(s), gp = gap(s), tp = tip(s), sink = smooth(s.split + FALL3, s.split + FALL3 + SINK, t) * s.H * (s.cut + 0.06);
      if (sink >= s.H * (s.cut + 0.05)) return;
      for (const half of [-1, 1]) drawSpike(p, s.x + half * gp / 2, sink, s.H, s.w, s.lean + half * tp, s.look, S, { half, clip: top, floor: 0, cracks: s.cracks, crack: 1, heat: 1 - smooth(s.split, s.split + 0.45, t), glowRamp: G7 });
    };
    return {
      update(dt) {
        t += dt;
        const f = Math.min(1, dt * 120);
        if (t < UP2) {
          const L = open();
          for (const c of cracks3)
            if (R4.chance(0.35 * f)) {
              const q = c[Math.min(c.length - 1, Math.floor(R4.range(0, L) * c.length))];
              ps.spawn(P.GRIT, q[0], -1, R4.range(-20, 20), -R4.range(30, 110), R4.range(0.5, 1), R4.pick([S[5], S[4]]), 1);
              if (R4.chance(0.25)) ps.spawn(P.DUST, q[0], -1, R4.range(-15, 15), -R4.range(4, 14), R4.range(0.3, 0.6), DUST22, R4.range(1.5, 3));
            }
          if (t > 0.12 && R4.chance(0.2 * f)) ps.spawn(P.DUST, R4.sign() * R4.range(10, 16), -R4.range(1, 4), R4.sign() * R4.range(10, 30), -R4.range(4, 12), R4.range(0.4, 0.7), DUST22, R4.range(2, 3.5));
        }
        for (const s of spikes2) {
          if (!s.up && t >= s.at) s.up = true, erupt(s);
          if (!s.split0 && t >= s.split) {
            s.split0 = true;
            lights.add(s.x, -s.H * 0.5, 30, WHITE, 0.3, 0.08);
            ps.spawn(P.STAR, s.x + s.lean * 0.5, -s.H * 0.55, 0, -2, 0.3, S[7], 2.5);
          }
          if (t >= s.split) {
            const top = topAt(s);
            while (s.top - top > 0.045 || top <= s.cut + 1e-6 && s.top > s.cut + 1e-6) {
              const u1 = s.top, u0 = Math.max(top, s.top - 0.11);
              crumble(s, u0, u1);
              s.top = u0;
              if (u0 <= s.cut + 1e-6) break;
            }
          }
          if (t < s.split && t > CRACK && R4.chance(0.12 * f)) {
            const u = R4.range(0.1, 0.7);
            ps.spawn(P.GRIT, s.x + s.lean * u + R4.range(-2, 2), -u * s.H, R4.range(-15, 15), -R4.range(0, 20), R4.range(0.6, 1.1), R4.pick([S[5], S[4]]), 1);
            if (R4.chance(0.3)) ps.spawn(P.DUST, s.x + s.lean * u, -u * s.H, R4.range(-10, 10), -R4.range(2, 8), R4.range(0.4, 0.7), DUST5, R4.range(1.5, 2.5));
          }
          if (s.up && t < s.split && t > s.at + 0.2 && R4.chance(0.05 * f)) {
            const u = R4.range(0.2, 0.8), sd = R4.sign();
            ps.spawn(P.GRIT, s.x + s.lean * u + sd * (s.w / 2) * (1 - u), -u * s.H, sd * R4.range(10, 30), -R4.range(0, 15), R4.range(0.7, 1.2), R4.pick([S[6], S[5]]), 1);
          }
          if (s.main && s.up && t < s.split && t > s.at + 0.25 && R4.chance(0.03 * f))
            ps.spawn(P.STAR, s.x + R4.range(-4, 2), -R4.range(8, s.H * 0.85), 0, -2, R4.range(0.25, 0.45), R4.chance(0.5) ? S[7] : G7[3], R4.range(0.8, 2));
          if (t > s.split + FALL3 && t < s.split + FALL3 + SINK * 0.8 && R4.chance(0.15 * f))
            ps.spawn(P.DUST, s.x + R4.range(-s.w / 2, s.w / 2), -R4.range(0, 2), R4.sign() * R4.range(20, 60), -R4.range(0, 5), R4.range(0.4, 0.7), DUST22, R4.range(1.5, 3));
        }
        bits.update(dt);
        for (const b of bits.list)
          if (b.rest && !b.dusted) {
            b.dusted = true;
            for (let i = 0; i < 2; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 14), R4.range(0.3, 0.6), DUST22, R4.range(1.3, 2.6));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const L = open(), hk = heat2(), fade = 1 - smooth(meta37.duration - 1.1, meta37.duration - 0.3, t);
        for (const c of cracks3) {
          const m = Math.max(2, Math.ceil(c.length * L));
          for (let k = 1; k < m; k++) {
            const [x0, y0] = c[k - 1], [x1, y1] = c[k];
            p.line(x0, y0 + 1, x1, y1 + 1, S[0], fade);
            p.line(x0, y0, x1, y1, hk > 0.65 ? G7[4] : hk > 0.35 ? G7[3] : hk > 0.12 ? G7[2] : hk > 0.03 ? G7[1] : S[1], fade);
            if (k % 2 === 0) p.glow(x1, y1, 6, G7[2], 0.3 * hk);
          }
        }
        if (hk > 0) p.glow(0, -3, 26, G7[2], 0.35 * hk);
        ps.draw(p, "back");
        for (const s of spikes2) if (s.back) drawShard(p, s);
      },
      draw(p) {
        if (t < UP2 + 0.02) {
          const k = smooth(0.06, UP2, t), hm = 8 * k, jx = Math.sin(t * 95) * 0.8 * k;
          if (hm > 0.6)
            p.shade(-16, -hm - 1, 16, 1, (x, y, out) => {
              const dx = (x - jx) / 15, dy = y / hm, d = dx * dx + dy * dy;
              if (y > 0.5 || d > 1.18) return;
              out.c = d > 1 ? S[0] : dy < -0.72 ? S[6] : dx < -0.3 ? S[5] : dx > 0.35 ? S[3] : S[4];
            });
        }
        if (t >= UP2) {
          const sink = smooth(SPLIT + FALL3, SPLIT + FALL3 + SINK, t) * 7, a = 1 - smooth(SPLIT + FALL3, SPLIT + FALL3 + SINK, t);
          for (const sl of slabs) {
            const g = ease.outBack(clamp((t - UP2) / 0.1), 2);
            if (a > 0) drawRock(p, sl.x, -1.5 + sink, sl.s * Math.min(1, g), sl.a * g, sl.pts, S, a, t - UP2 < 0.04);
          }
        }
        for (const s of spikes2) if (!s.back) drawShard(p, s);
        const m0 = spikes2[2], leak = smooth(CRACK, SPLIT, t) * (1 - smooth(SPLIT, SPLIT + 0.5, t));
        if (leak > 0) p.glowLine(m0.x, -4, m0.x + m0.lean * 0.6, -m0.H * 0.6, 20, G7[2], 0.22 * leak);
        for (const b of bits.list) drawRock(p, b.x, b.y, b.s, b.a, b.pts, S, Math.min(1, b.life / 0.4));
        ps.draw(p, "front");
        const m = spikes2[2], e = t - m.at;
        if (e > 0 && e < 0.2) {
          const g = ease.outBack(clamp(e / RISE3), 2.2);
          sparkle(p, m.x + m.lean, -m.H * g, 10 * (1 - e / 0.2), S[7], G7[3], 0.5);
          p.glowLine(m.x, 0, m.x + m.lean, -m.H * g, 10, G7[3], 0.3 * (1 - e / 0.2));
        }
        lights.draw(p);
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/shadow/eclipse.js
  var eclipse_exports = {};
  __export(eclipse_exports, {
    draw: () => draw10,
    drawBack: () => drawBack3,
    meta: () => meta38
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/shadow/_lib.js
  var VOID2 = ["#06040b", "#150c26", "#2a1150", "#461a84", "#6f2cc0", "#9d5cec", "#cfa6ff", "#f6eaff"];
  function unlight(p, x0, y0, x1, y1, dark, keep2 = 0) {
    const L = p.L, w = p.w, ox = p.ox, oy = p.oy;
    p.each(x0, y0, x1, y1, (x, y, sx, sy) => {
      if (!dark(x, y)) return;
      const i = (sy - oy) * w + (sx - ox), d = L[i];
      if (!d) return;
      if (keep2 <= 0) L[i] = 0;
      else L[i] = 255 << 24 | (d >>> 16 & 255) * keep2 << 16 | (d >>> 8 & 255) * keep2 << 8 | (d & 255) * keep2;
    });
  }
  function annulus(x, y, r0, r1, fn) {
    const r02 = r0 > 0 ? r0 * r0 : -1, r12 = r1 * r1;
    for (let py = Math.floor(y - r1); py <= Math.ceil(y + r1); py++) {
      const cy = py + 0.5, dy = cy - y, dy2 = dy * dy;
      if (dy2 >= r12) continue;
      const xo = Math.sqrt(r12 - dy2), xi = dy2 < r02 ? Math.sqrt(r02 - dy2) : 0;
      for (let px = Math.floor(x - xo), x1 = Math.ceil(x + xo); px <= x1; px++) {
        const cx = px + 0.5, dx = cx - x;
        if (xi > 0 && dx > -xi && dx < xi) {
          px = Math.max(px, Math.floor(x + xi) - 1);
          continue;
        }
        const d2 = dx * dx + dy2;
        if (d2 < r12 && d2 >= r02) fn(cx, cy, Math.sqrt(d2));
      }
    }
  }
  function halo(p, x, y, r0, r1, c, k) {
    if (r1 <= r0 || k <= 4e-3) return;
    const col = hex(c), w = r1 - r0;
    annulus(x, y, Math.max(0, r0), r1, (cx, cy, d) => {
      const f = 1 - (d - r0) / w;
      p.light(cx, cy, col, f * f * k);
    });
  }
  var PK = { FLAME: 0, SOOT: 1 };
  var Puffs = class {
    constructor(o) {
      this.R = o.rng;
      this.list = [];
      this.t = 0;
      this.F = ramp(o.flame);
      this.soot = ramp(o.soot);
      this.cap = hex(o.cap);
      this.rim = ramp(o.rim);
      this.floor = o.floor ?? null;
    }
    spawn(k, x, y, vx, vy, life, size, delay = 0, smokes = false) {
      this.list.push({ k, x, y, vx, vy, life, max: life, size, delay, smokes, seed: this.R.next() * 100 });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      this.t += dt;
      const t = this.t;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const q = this.list[i];
        if (q.delay > 0) {
          q.delay -= dt;
          continue;
        }
        if ((q.life -= dt) <= 0) {
          if (q.k === PK.FLAME && q.smokes) this.spawn(PK.SOOT, q.x, q.y - 1, q.vx * 0.5, q.vy * 0.5 - 6, this.R.range(0.9, 1.6), q.size * 1.25);
          this.list.splice(i, 1);
          continue;
        }
        if (q.k === PK.FLAME) {
          q.vy -= 95 * dt;
          q.vx += Math.sin(t * 17 + q.seed) * 30 * dt;
          q.vx -= q.vx * 5 * dt;
          q.vy -= q.vy * 3.2 * dt;
        } else {
          q.vy -= 18 * dt;
          q.vx += Math.sin(t * 1.3 + q.seed) * 8 * dt;
          q.vx -= q.vx * 1.6 * dt;
          q.vy -= q.vy * 1.3 * dt;
        }
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (this.floor && q.k === PK.SOOT) {
          const f = this.floor(q.x) - q.size * 0.6;
          if (q.y > f) q.y = f, q.vy = Math.min(0, q.vy), q.vx *= 1 - 2 * dt;
        }
      }
    }
    draw(p, kind, light = null) {
      const F = this.F, n = F.length;
      for (const q of this.list) {
        if (q.delay > 0 || q.k !== kind) continue;
        const k = q.life / q.max, age = 1 - k, x = q.x, y = q.y;
        if (q.k === PK.FLAME) {
          const heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
          const r2 = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
          if (idx >= n - 3) p.disc(x, y, r2, c, Math.min(1, k * 3) * 0.8);
          else {
            p.circle(x, y, r2, F[Math.min(n - 1, idx + 2)]);
            p.circle(x - r2 * 0.16, y - r2 * 0.22, r2 * 0.78, c);
            if (r2 > 1.6) p.circle(x, y - r2 * 0.9, r2 * 0.42, c);
            if (idx <= 3 && r2 > 1.8) p.circle(x - r2 * 0.28, y - r2 * 0.34, r2 * 0.36, F[Math.max(0, idx - 1)]);
            if (idx < 6) p.glow(x, y, r2 * 2.4 + 2, c, 0.2 * k);
          }
          continue;
        }
        const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * 0.45);
        const a = Math.min(1, age * 10) * Math.min(1, k * 2.2) * 0.72, body = mix(this.soot[0], this.soot[1], age);
        const edge = a * 0.5, core = 1 - (1 - a * 0.5) * (1 - a * 0.62);
        p.disc(x, y + r * 0.06, r, body, (d) => d < 0.72 ? core : edge);
        const lk = light ? light.k : 0;
        if (lk < 0.5) p.disc(x - r * 0.2, y - r * 0.32, r * 0.48, this.cap, a * 0.32 * (1 - age * 0.7) * (1 - lk * 2));
        if (lk <= 0.02) continue;
        const lx = light.x - x, ly = light.y - y, dl = Math.sqrt(lx * lx + ly * ly) || 1, ux = lx / dl, uy = ly / dl;
        const lit = Math.min(1, light.k * clamp(1.3 - dl / light.reach)) * a;
        if (lit <= 0.02) continue;
        const [hot, warm, dim] = this.rim;
        p.disc(x + ux * r * 0.26, y + uy * r * 0.26, r * 0.72, dim, lit * 0.55);
        p.disc(x + ux * r * 0.5, y + uy * r * 0.5, r * 0.46, warm, lit * 0.5);
        if (r > 3) p.disc(x + ux * r * 0.68, y + uy * r * 0.68, r * 0.24, hot, lit * 0.4);
      }
    }
  };
  var Drops = class {
    constructor(o = {}) {
      this.list = [];
      this.floor = o.floor ?? (() => 0);
      this.onLand = o.onLand ?? null;
      this.g = o.g ?? 0.8;
    }
    add(x, y, vx, vy, size = 1) {
      this.list.push({ x, y, vx, vy, size });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const d = this.list[i];
        d.vy += GRAVITY * this.g * dt;
        d.vx -= d.vx * 0.4 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const f = this.floor(d.x);
        if (d.vy > 0 && d.y >= f) {
          this.onLand?.(d.x, f, d.vy, d.size);
          this.list.splice(i, 1);
        }
      }
    }
    draw(p, body, shine) {
      for (const d of this.list) {
        const up = d.vy < 0;
        p.px(d.x, d.y, body);
        if (d.size > 1.4) p.px(d.x, d.y + (up ? 1 : -1), body);
        p.px(d.x, d.y - (d.size > 1.4 && !up ? 1 : 0), shine);
      }
    }
  };
  function floorPool(p, C, rx, t, ripples) {
    if (rx < 1) return;
    const ry = rx * 0.17 + 0.6;
    p.shade(-rx - 3, -ry - 2, rx + 3, ry + 2, (x, y) => {
      const dx = x / rx, dy = (y - 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1.18) return;
      if (d > 1) {
        if (dy < 0 && d < 1.09) return Math.abs(dx) < 0.55 ? C[6] : Math.abs(dx) < 0.85 ? C[5] : C[4];
        if (dy >= 0 && d < 1.09) return C[2];
        return y > -0.5 && noise(x * 0.7, 9) > 0.15 ? C[1] : void 0;
      }
      for (const r of ripples) {
        const age = t - r.t0, rr = age * 46 * r.w + 1, ex = x - r.x, ey = (y - 0.5) / 0.17, e = Math.sqrt(ex * ex + ey * ey) || 1;
        const g = Math.sqrt(ex * ex + (ey / 0.17) ** 2) / e;
        if (Math.abs(e - rr) < 0.55 * g && age < r.life) return age < r.life * 0.5 ? C[4] : C[3];
      }
      if (dy < -0.55 && dy > -0.85 && noise(x * 0.25 + t * 1.3, 4) > 0.2) return noise(x * 0.6 - t * 2, 6) > 0.55 ? C[5] : C[2];
      if (dy < -0.35 && d > 0.72) return d > 0.9 ? C[3] : C[2];
      return d > 0.86 ? C[1] : C[0];
    });
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/shadow/eclipse.js
  var meta38 = {
    name: "Eclipse",
    desc: "A black moon over the sun: a breathing pearl corona with long streamers, a thin white rim, and one diamond bead blazing on its edge.",
    tags: ["shadow", "eclipse", "moon", "sun", "corona", "sky", "magic", "loop"],
    size: [160, 144],
    origin: [80, 72],
    duration: 4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: { palette: VOID2, pearl: ["#5a4f8a", "#a99be0", "#e6defa", "#fffaf2"], seed: 3 }
  };
  var R3 = 19;
  var D8 = 4;
  var BEAD = -0.72;
  var breathe = (t, k, ph) => Math.sin(TAU * k * t / D8 + ph);
  var STREAMS = Array.from({ length: 30 }, (_, i) => {
    const side = i % 2 ? 0 : Math.PI, spread = (rand(i, 1) - 0.5) * (rand(i, 2) < 0.7 ? 1.3 : 3.1);
    const a = side + spread, eq = Math.abs(Math.cos(a));
    return { a, len: (10 + rand(i, 3) * 28) * (0.45 + 0.75 * eq), curl: (rand(i, 4) - 0.5) * 18e-5, k: 1 + i % 3, ph: rand(i, 5) * TAU, w: rand(i, 6) };
  });
  function drawBack3(p, t, o) {
    const C = fit(o.palette, 8), Q = fit(o.pearl, 4), S = o.seed;
    cycle(t, D8, 26, S, (r) => r.range(1.2, 2.6), (age, L, r) => {
      const x = r.range(-78, 78), y = r.range(-70, 70);
      if (Math.hypot(x, y) < R3 + 22) return;
      const k = Math.sin(Math.PI * age / L);
      p.dot(x, y, k > 0.7 ? WHITE : Q[1], k * 1.2);
      if (k > 0.85 && r.next() < 0.4) p.dot(x - 1, y, Q[0], 0.8), p.dot(x + 1, y, Q[0], 0.8);
    });
    const b = 1 + 0.08 * breathe(t, 1, 0);
    p.glow(0, 0, 72 * b, C[4], 0.38);
    p.glow(0, 0, 46 * b, Q[1], 0.34);
    for (const s of STREAMS) {
      const L = s.len * (1 + 0.18 * breathe(t, s.k, s.ph));
      for (let d = 4; d <= L; d += 0.5) {
        const u = d / L, a = s.a + s.curl * d * d, r = R3 + 1 + d, x = Math.cos(a) * r, y = Math.sin(a) * r;
        p.dot(x, y, u < 0.3 ? Q[2] : u < 0.65 ? Q[1] : C[5], u < 0.75 ? 1 : (1 - u) * 4);
      }
      p.glowLine(Math.cos(s.a) * (R3 + 4), Math.sin(s.a) * (R3 + 4), Math.cos(s.a) * (R3 + L * 0.6), Math.sin(s.a) * (R3 + L * 0.6), 3, Q[1], 0.12);
    }
  }
  function draw10(p, t, o) {
    const C = fit(o.palette, 8), Q = fit(o.pearl, 4), b = 1 + 0.08 * breathe(t, 1, 0);
    const W3 = R3 + 10;
    p.shade(-W3, -W3, W3, W3, (x, y, out) => {
      const r = Math.sqrt(x * x + y * y);
      if (r < R3 - 0.5 || r > R3 + 9 * b) return;
      const a = Math.atan2(y, x), e = (r - R3) / (9 * b);
      const streak = 0.55 + 0.3 * Math.cos(a * 23 + Math.sin(a * 5) * 2) + 0.15 * Math.cos(a * 41 - TAU * t / D8);
      const I = (1 - e) ** 2.2 * streak * (0.75 + 0.4 * Math.abs(Math.cos(a)));
      if (r < R3 + 0.9) return Q[3];
      if (I < 0.1) return;
      if (I > 0.45 && (Math.floor(x) + Math.floor(y) & 1) === 0) out.k = 0.2 * I;
      return I > 0.72 ? Q[2] : I > 0.42 ? Q[1] : I > 0.22 ? C[5] : C[4];
    });
    p.shade(-R3, -R3, R3, R3, (x, y) => {
      const r = Math.sqrt(x * x + y * y);
      if (r >= R3 - 0.5) return;
      return r > R3 - 2.2 && x < -R3 * 0.45 ? C[1] : C[0];
    });
    const bx = Math.cos(BEAD) * (R3 + 0.4), by = Math.sin(BEAD) * (R3 + 0.4), k = 0.75 + 0.25 * breathe(t, 2, 1);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.12, len2 = (i % 2 ? 7 : 22) * k * (i === 1 || i === 5 ? 1.6 : 1);
      for (let d = 1; d <= len2; d += 0.5) {
        const u = d / len2, x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d;
        if (x * x + y * y < (R3 - 0.5) ** 2) break;
        p.dot(x, y, u < 0.35 ? WHITE : u < 0.7 ? Q[2] : Q[1], u < 0.5 ? 1 : (1 - u) * 2.2);
      }
    }
    p.circle(bx, by, 3 * k, Q[2]);
    p.circle(bx, by, 2.2 * k, Q[3]);
    p.circle(bx, by, 1.4, WHITE);
    p.glow(bx, by, 46 * k, Q[2], 0.8 * k);
    p.glow(bx, by, 14, WHITE, 0.8);
    halo(p, 0, 0, R3 - 0.5, R3 + 16, Q[2], 0.35 * b);
    unlight(p, -R3, -R3, R3, R3, (x, y) => x * x + y * y < (R3 - 0.6) ** 2);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/shadow/shadow-tendrils.js
  var shadow_tendrils_exports = {};
  __export(shadow_tendrils_exports, {
    create: () => create29,
    meta: () => meta39
  });
  var meta39 = {
    name: "Shadow tendrils",
    desc: "A dark pool opens on the floor; tentacles with lit rims and hooked tips lash up out of it with a splash, writhe, and sink back as it closes.",
    tags: ["shadow", "tentacle", "tendril", "ground", "dark", "magic", "one-shot"],
    size: [208, 130],
    origin: [104, 106],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: VOID2, seed: 3 }
  };
  var RX5 = 40;
  var OPEN2 = 0.34;
  var SHUT2 = 2.5;
  var SINK2 = 0.5;
  var LX3 = -0.6;
  var LY3 = -0.8;
  function spine(T, t) {
    const e = clamp((t - T.t0) / 0.2), s1 = clamp((t - T.t1) / SINK2);
    if (e <= 0 || s1 >= 1) return null;
    const lift2 = 0.07 * Math.sin(Math.PI * clamp(s1 / 0.3)), down = ease.inOutCubic(clamp((s1 - 0.12) / 0.88));
    const rise = ease.outBack(e, 1.8) * (1 + lift2) * (1 - down), hidden = (1 - rise) * T.L;
    const writhe = T.A * (0.25 + 0.75 * smooth(T.t0 + 0.08, T.t0 + 0.5, t));
    const hook = (0.04 + T.H * ease.outBack(clamp((t - T.t0 - 0.1) / 0.32), 2.5)) * (1 + 0.5 * s1) * (1 + 0.18 * Math.sin(t * 2.3 + T.ph));
    let lean = T.lean + 0.12 * Math.sin(t * 1.6 + T.ph);
    if (T.whip) lean += T.whip.a * Math.exp(-(((t - T.whip.t) / 0.14) ** 2));
    let th = -Math.PI / 2 + lean, x = T.x - Math.cos(th) * hidden, y = T.y - Math.sin(th) * hidden;
    const pts = [], n = Math.ceil(T.L / 0.5);
    for (let i = 0; i <= n; i++) {
      const s = i * 0.5, u = s / T.L;
      pts.push({ x, y, th, w: T.W * Math.pow(1 - u, 0.75) + 0.45, u, s });
      th += 0.5 * (writhe * Math.sin(s / T.lam * TAU - T.om * t + T.ph) + T.curl * hook * smooth(0.58, 1, u));
      x += Math.cos(th) * 0.5;
      y += Math.sin(th) * 0.5;
    }
    return pts;
  }
  function tentacle(p, T, pts, C, t) {
    const surf = T.y;
    for (const q of pts) {
      if (q.y > surf) continue;
      const nx = -Math.sin(q.th), ny = Math.cos(q.th), ks = nx * LX3 + ny * LY3 >= 0 ? 1 : -1;
      for (let v = -q.w; v <= q.w; v += 0.5) {
        const x = q.x + nx * v, y = q.y + ny * v;
        const u = v / q.w * ks;
        if (y <= surf) p.px(x, y, u > 0.55 ? C[2] : u > -0.45 ? C[1] : C[0]);
      }
    }
    const pulse = (t - T.t0) * 150, slow = (t - T.t0) * 55 % (T.L * 1.8) - 4;
    for (const q of pts) {
      if (q.y > surf) continue;
      const nx = -Math.sin(q.th), ny = Math.cos(q.th), f = nx * LX3 + ny * LY3, ks = f >= 0 ? 1 : -1;
      const lit = ks * q.w, x0 = q.x + nx * lit, y0 = q.y + ny * lit, x1 = q.x - nx * lit, y1 = q.y - ny * lit;
      if (y1 <= surf) p.px(x1, y1, C[3]);
      if (y0 <= surf) p.px(x0, y0, Math.abs(f) > 0.8 && q.u > 0.15 ? C[7] : q.u > 0.85 ? C[6] : Math.abs(f) > 0.3 ? C[6] : C[5]);
      if (q.u > 0.62 && q.u < 0.93 && q.s % 3 < 0.5) p.px(q.x + nx * T.curl * q.w * 0.45, q.y + ny * T.curl * q.w * 0.45, C[4]);
      const dp = Math.min(Math.abs(q.s - pulse), Math.abs(q.s - slow) * 1.6);
      if (dp < 2.5) p.px(q.x, q.y, dp < 1 ? C[7] : C[5]);
    }
    const tip = pts[pts.length - 1];
    if (tip.y <= surf) {
      p.px(tip.x, tip.y, WHITE);
      p.glow(tip.x, tip.y, 6, C[6], 0.25);
    }
    for (let i = 0; i < pts.length; i += 8) if (pts[i].y < surf) p.glow(pts[i].x, pts[i].y, 9, C[4], 0.1);
    const pq = pts[Math.min(pts.length - 1, Math.max(0, Math.round(pulse * 2)))];
    if (pulse < T.L && pq.y < surf) p.glow(pq.x, pq.y, 10, C[6], 0.45);
    const base = pts.find((q) => q.y <= surf);
    if (base) {
      const w = base.w + 1.5;
      p.line(base.x - w, surf, base.x + w, surf, C[5]);
      p.px(base.x - w - 1, surf + 0.5, C[3]);
      p.px(base.x + w + 1, surf + 0.5, C[3]);
    }
  }
  function create29(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), floor = () => 0;
    const DIM = [C[0], C[0], C[1], C[1], C[3], C[4], C[5], C[6]];
    const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[4] });
    const puffs = new Puffs({ rng: R4, flame: [C[7], C[6], C[5], C[4], C[3], C[2], C[1], C[1], C[0]], soot: [mix(C[3], C[2], 0.55), mix(C[2], C[1], 0.5)], cap: mix(C[4], C[2], 0.5), rim: [C[6], C[5], C[4]], floor });
    const ripples = [], splats = [], lights = [];
    let t = 0, acc = 0;
    const rx = (tt) => RX5 * ease.outCubic(clamp(tt / OPEN2)) * (1 - ease.inCubic(clamp((tt - SHUT2) / 0.45)));
    const inPool = (x, tt) => Math.abs(x) < rx(tt) * 0.95;
    const drops = new Drops({
      onLand: (x, y, v, s) => {
        if (inPool(x, t)) ripples.push({ x, t0: t, life: 0.5, w: 0.6 });
        else splats.push({ x, t0: t, s });
      }
    });
    const rows = [[-22, -2.5], [-8, -3], [7, -3], [21, -2.5], [-28, 2.5], [-1, 3], [27, 2.5]];
    const order = [3, 0, 5, 2, 4, 1, 6], last = [1, 5, 0, 6, 3, 2, 4];
    const tents = rows.map(([x, y], i) => {
      const back = y < 0, sx = Math.sign(x) || 1;
      return {
        x: x + R4.range(-3, 3),
        y,
        back,
        L: back ? R4.range(46, 62) : R4.range(32, 46),
        W: back ? R4.range(3.2, 4) : R4.range(3.8, 4.6),
        lean: sx * (0.06 + Math.abs(x) / 120) + R4.range(-0.06, 0.06),
        curl: R4.chance(0.75) ? -sx : sx,
        lam: R4.range(36, 50),
        om: R4.range(4.5, 7) * R4.sign(),
        ph: R4.range(0, TAU),
        A: R4.range(0.06, 0.085),
        H: R4.range(0.15, 0.32),
        t0: 0.3 + order[i] * 0.045 + R4.range(0, 0.03),
        t1: 1.5 + last[i] * 0.1 + R4.range(0, 0.05),
        whip: R4.chance(0.45) ? { t: R4.range(0.9, 1.5), a: R4.range(0.28, 0.45) * R4.sign() } : null,
        up: false,
        down: false
      };
    });
    function splash(x, y, n, power) {
      for (let i = 0; i < n; i++) drops.add(x + R4.range(-2, 2), y - 1, R4.range(-70, 70) * power, -R4.range(90, 230) * power, R4.chance(0.4) ? 2 : 1);
      ripples.push({ x, t0: t, life: 0.7, w: 1 });
      lights.push({ x, y: y - 7, r: 30, k: 0.6 * power, life: 0.25, max: 0.25 });
    }
    return {
      update(dt) {
        t += dt;
        for (const T of tents) {
          if (!T.up && t >= T.t0) {
            T.up = true;
            splash(T.x, T.y, 12, 1);
            for (let i = 0; i < 4; i++) ps.spawn(P.SPARK, T.x, T.y - 2, R4.range(-80, 80), -R4.range(120, 260), R4.range(0.2, 0.45));
          }
          if (!T.down && t >= T.t1 + SINK2 * 0.8) {
            T.down = true;
            splash(T.x, T.y, 6, 0.6);
          }
          if (t > T.t0 + 0.2 && t < T.t1 && R4.chance(dt * 1.6)) {
            const pts = spine(T, t), q = pts && pts[Math.floor(R4.range(0.3, 0.95) * pts.length)];
            if (q && q.y < T.y) ps.spawn(P.STAR, q.x - Math.sin(q.th) * q.w, q.y + Math.cos(q.th) * q.w, 0, -4, R4.range(0.25, 0.5), C[6], R4.range(1, 2.2));
          }
        }
        const r = rx(t);
        if (r > 8 && t < SHUT2 - 0.4) {
          for (acc += dt * 9; acc > 1; acc--) puffs.spawn(PK.SOOT, R4.range(-0.8, 0.8) * r, -R4.range(1, 4), R4.range(-8, 8), -R4.range(14, 30), R4.range(0.6, 0.85), R4.range(3, 6));
          if (R4.chance(dt * 16)) ps.spawn(P.MOTE, R4.range(-0.8, 0.8) * r, -2, R4.range(-8, 8), -R4.range(30, 80), R4.range(0.5, 1), R4.pick([C[7], C[6], C[6], C[5]]), R4.range(0.6, 1.1));
          if (R4.chance(dt * 5)) ps.spawn(P.EMBER, R4.range(-0.8, 0.8) * r, -3, R4.range(-10, 10), -R4.range(20, 45), R4.range(0.6, 1), C[6]);
          if (R4.chance(dt * 3)) ripples.push({ x: R4.range(-0.7, 0.7) * r, t0: t, life: 0.6, w: 0.5 });
          if (R4.chance(dt * 7)) ps.spawn(P.VAPOUR, R4.range(-0.7, 0.7) * r, -R4.range(2, 8), R4.range(-6, 6), -R4.range(10, 22), R4.range(0.6, 0.9), R4.chance(0.5) ? C[3] : C[4], R4.range(3, 6));
        }
        for (const a of [ripples, splats]) for (let i = a.length - 1; i >= 0; i--) if (t - a[i].t0 > (a[i].life ?? 0.6)) a.splice(i, 1);
        for (let i = lights.length - 1; i >= 0; i--) if ((lights[i].life -= dt) <= 0) lights.splice(i, 1);
        drops.update(dt);
        puffs.update(dt);
        ps.update(dt);
      },
      drawBack(p) {
        const r = rx(t), k = r / RX5;
        floorPool(p, C, r, t, ripples);
        if (k > 0) {
          p.glow(0, -16, 86, C[4], 0.22 * k);
          p.glow(0, -8, r * 1.7 + 12, C[4], 0.32 * k * (0.9 + 0.1 * Math.sin(t * 5)));
          p.glow(0, 0, r * 1.15, C[5], 0.18 * k);
        }
        puffs.draw(p, PK.SOOT, { x: 0, y: 6, k, reach: 70 });
        ps.draw(p, "back");
        for (const T of tents) if (T.back) {
          const pts = spine(T, t);
          if (pts) tentacle(p, T, pts, DIM, t);
        }
      },
      draw(p) {
        for (const T of tents) if (!T.back) {
          const pts = spine(T, t);
          if (pts) tentacle(p, T, pts, C, t);
        }
        drops.draw(p, C[1], C[5]);
        for (const s of splats) {
          const a = 1 - (t - s.t0) / 0.6;
          p.dot(s.x, -0.5, C[1], a * 1.5);
          p.dot(s.x + 1, -0.5, C[2], a);
          if (s.s > 1) p.dot(s.x - 1, -0.5, C[2], a);
          p.dot(s.x, -1.5, C[5], a);
        }
        ps.draw(p, "front");
        for (const l of lights) {
          const q = l.life / l.max;
          p.glow(l.x, l.y, l.r * (0.6 + 0.4 * q), C[5], l.k * q * q);
        }
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/water/fountain.js
  var fountain_exports = {};
  __export(fountain_exports, {
    draw: () => draw11,
    drawBack: () => drawBack4,
    meta: () => meta40
  });

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/water/_lib.js
  var WATER = ["#0a1630", "#123063", "#1b5596", "#2a7fc4", "#45a9e3", "#86d3f5", "#cdf1ff", "#ffffff"];
  var ROCK = ["#141219", "#221f2b", "#34303f", "#4a4558", "#655f74", "#8a8498"];
  function bead(p, x, y, vx, vy, s, C, a = 1) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, tail = Math.min(5, sp * 0.011);
    if (tail >= 1) p.line(x - ux * (tail + 1), y - uy * (tail + 1), x - ux * 1.2, y - uy * 1.2, (u) => u < 0.45 ? C[3] : s > 1 ? C[5] : C[4], a);
    if (s >= 3) {
      p.circle(x, y, 1.75, C[4], a);
      p.circle(x - 0.25, y - 0.25, 1.15, C[6], a);
      p.dot(x - 0.7, y - 0.7, WHITE, a);
    } else if (s >= 2) {
      const X = Math.floor(x), Y = Math.floor(y);
      p.dot(X, Y, WHITE, a);
      p.dot(X + 1, Y, C[6], a);
      p.dot(X, Y + 1, C[5], a);
      p.dot(X + 1, Y + 1, C[4], a);
    } else p.dot(x, y, sp > 160 ? C[6] : C[5], a);
  }
  var Drops2 = class {
    constructor({ sy = 0.22, g = 820, drag = 0.35, onLand = null } = {}) {
      this.sy = sy;
      this.g = g;
      this.drag = drag;
      this.onLand = onLand;
      this.list = [];
    }
    add(d) {
      const life = d.life ?? 4;
      this.list.push({ x: 0, z: 0, h: 0, vx: 0, vz: 0, vh: 0, s: 1, delay: 0, ...d, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      const k = this.drag * dt;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const d = this.list[i];
        if (d.delay > 0) {
          d.delay -= dt;
          continue;
        }
        if ((d.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        d.vh -= this.g * dt;
        d.vx -= d.vx * k;
        d.vz -= d.vz * k;
        d.vh -= d.vh * k * 0.5;
        d.x += d.vx * dt;
        d.z += d.vz * dt;
        d.h += d.vh * dt;
        if (d.h <= 0 && d.vh < 0) {
          d.h = 0;
          this.list.splice(i, 1);
          this.onLand?.(d);
        }
      }
    }
    /** Draw the drops behind z = 0 ("back"), in front of it ("front"), or all. */
    draw(p, C, layer) {
      for (const d of this.list) {
        if (d.delay > 0 || layer === "back" && d.z >= 0 || layer === "front" && d.z < 0) continue;
        const x = d.x, y = d.z * this.sy - d.h;
        bead(p, x, y, d.vx, d.vz * this.sy - d.vh, d.s, C, Math.min(1, d.life / 0.2));
        p.glow(x, y, 2.5 + d.s, C[5], 0.1 + 0.05 * d.s);
      }
    }
  };
  function ring2(p, cx, cy, r, sy, k, C, { n = 2, gap = 3, half = 0, hot = false, glint = 0, seed = 0, wob = 0 } = {}) {
    if (k <= 0.02 || r < 0.5) return;
    for (let j = 0; j < n; j++) {
      const rr = r - j * gap;
      if (rr < 0.6) break;
      const kj = k * (1 - j * 0.42), m = Math.max(6, Math.ceil(rr * TAU * 1.3)), need = 1.15 - 2.3 * Math.min(1, kj * 1.25);
      for (let i = 0; i < m; i++) {
        const a = i / m * TAU, s = Math.sin(a), near = s > 0;
        if (half > 0 && !near || half < 0 && near) continue;
        if (noise(a * 4.7 + seed * 13.1 + j * 5.3, seed) * 0.65 + noise(a * 11.3 + seed * 7.7, seed + 3) * 0.35 < need) continue;
        const lit = kj * (near ? 1 : 0.7) * (0.88 - 0.12 * Math.cos(a));
        const c = hot && near && j === 0 ? WHITE : C[lit > 0.7 ? 6 : lit > 0.38 ? 5 : 4], ra = wob ? rr + wob * noise(a * 2.6 + seed * 1.9 + j, seed + 11) : rr;
        const x = cx + Math.cos(a) * ra, y = cy + s * ra * sy;
        p.dot(x, y, c);
        if (j === 0) p.light(x, y, C[4], 0.3 * lit);
      }
    }
    if (glint > 0 && half >= 0) {
      const x = cx + Math.cos(2.05) * r, y = cy + Math.sin(2.05) * r * sy;
      p.px(x, y, WHITE);
      p.glow(x, y, 3 + glint * 2, C[5], 0.35 * glint);
    }
  }
  var Ripples = class {
    constructor({ sy = 0.22 } = {}) {
      this.sy = sy;
      this.list = [];
    }
    add(x, z, r0, r1, life, o = {}) {
      this.list.push({ x, z, r0, r1, life, age: -(o.delay ?? 0), k: o.k ?? 1, n: o.n ?? 2, gap: o.gap ?? 3, hot: o.hot ?? 0.1, glint: o.glint ?? 0, seed: this.seq = (this.seq ?? 0) + 1 });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].age += dt) >= this.list[i].life) this.list.splice(i, 1);
    }
    draw(p, C, half = 0) {
      for (const q of this.list) {
        if (q.age < 0) continue;
        const u = q.age / q.life, r = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - u, 2.6)), k = q.k * Math.pow(1 - u, 1.7);
        ring2(p, q.x, q.z * this.sy, r, this.sy, k, C, { n: q.n, gap: q.gap * (0.55 + 0.6 * u), half, hot: q.age < q.hot, glint: q.glint * k, seed: q.seed });
      }
    }
  };
  function lace(p, cx, cy, rx, ry, k, C, t, seed = 0) {
    if (k <= 0.01 || rx < 1) return;
    const sy = ry / rx;
    p.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d > 1) return;
      const u = (x - cx) * 0.36, v = (y - cy) / sy * 0.36;
      const n = noise2(u + seed * 7.13, v - t * 0.35, seed), m = noise2(u * 2.2 - t * 0.3, v * 2.2 + seed * 3.1, seed + 9);
      const net = 1 - Math.abs(n) * 4.6 + m * 0.3, need = 1.02 - k * (1.15 - d * 0.9);
      if (net < need) return;
      o.c = net > need + 0.4 ? WHITE : C[6];
    });
  }
  var Mist = class {
    constructor() {
      this.list = [];
    }
    add(x, y, vx, vy, r0, r1, life, c, a = 0.25, delay = 0) {
      this.list.push({ x, y, vx, vy, r0, r1, life, max: life, c: hex(c), a, delay });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const m = this.list[i];
        if (m.delay > 0) {
          m.delay -= dt;
          continue;
        }
        if ((m.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        m.vx -= m.vx * 2.4 * dt;
        m.vy -= m.vy * 2.4 * dt + 7 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      }
    }
    draw(p, haze) {
      for (const m of this.list) {
        if (m.delay > 0) continue;
        const age = 1 - m.life / m.max, r = m.r0 + (m.r1 - m.r0) * (1 - Math.pow(1 - age, 2.2));
        const a = m.a * Math.min(1, age / 0.12) * Math.pow(1 - age, 1.4);
        if (a < 0.01) continue;
        p.disc(m.x, m.y, r, m.c, (d) => a * (1 - d * d) * (1 - d * 0.5));
        p.disc(m.x - r * 0.2, m.y - r * 0.32, r * 0.55, WHITE, (d) => a * 0.25 * (1 - d) * (1 - d));
        if (haze) p.glow(m.x, m.y, r * 1.5, haze, 0.16 * a / m.a * Math.min(1, m.a * 3));
      }
    }
  };
  function billow(p, x, y, r, C, a = 1) {
    if (r < 0.9) return p.dot(x, y, C[6], a);
    p.circle(x + r * 0.12, y + r * 0.2, r, C[4], a);
    p.circle(x, y, r * 0.84, C[6], a);
    if (r > 1.6) p.circle(x - r * 0.3, y - r * 0.32, r * 0.46, WHITE, a);
  }
  var rock5 = () => ROCK.map(hex);

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/water/fountain.js
  var meta40 = {
    name: "Fountain",
    desc: "A stone basin; a jet rises from its spout and blooms into glassy arcs that break into beads, fall back and plink into the water with rings.",
    tags: ["water", "fountain", "jet", "basin", "prop", "ambient", "loop"],
    size: [120, 104],
    origin: [60, 96],
    duration: 2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: WATER, seed: 3 }
  };
  var D9 = meta40.duration;
  var SY4 = 0.34;
  var G4 = 600;
  var RIM2 = 10;
  var RX6 = 36;
  var IN = 29.5;
  var JET = 54;
  var ARCS = 12;
  var BY = -RX6 * SY4;
  var LEVEL = RIM2 - 1.2;
  var arcs = (S) => Array.from({ length: ARCS }, (_, i) => {
    const a = (i + 0.5) / ARCS * TAU + rand(i, S) * 0.25, vr = 38 + 14 * rand(i, S + 1), vh = 30 + 26 * rand(i, S + 2);
    const tl = (vh + Math.sqrt(vh * vh + 2 * G4 * (JET - LEVEL))) / G4;
    return { a, vr, vh, tl, ca: Math.cos(a), sa: Math.sin(a) };
  });
  var along4 = (q, tau) => {
    const r = q.vr * tau, h = JET + q.vh * tau - 0.5 * G4 * tau * tau;
    return [q.ca * r, BY + q.sa * r * SY4 - h, h];
  };
  var inEll = (x, y, rx, cy) => (x / rx) ** 2 + ((y - cy) / (rx * SY4)) ** 2 <= 1;
  function basin(p, ST, half) {
    const cy = BY - RIM2, ry = RX6 * SY4;
    p.shade(-RX6 - 1, cy - ry - 1, RX6 + 1, 1, (x, y, out) => {
      if (inEll(x, y, RX6, cy)) {
        if (inEll(x, y, IN, cy)) return;
        const near = y > cy;
        if (near !== half > 0) return;
        const outer = !inEll(x, y - 1, RX6, cy) || !inEll(x, y + 1, RX6, cy) || !inEll(x - 1, y, RX6, cy) || !inEll(x + 1, y, RX6, cy);
        const inner = inEll(x, y - 1, IN, cy) || inEll(x, y + 1, IN, cy) || inEll(x - 1, y, IN, cy) || inEll(x + 1, y, IN, cy);
        const a = Math.atan2((y - cy) / ry, x / RX6), lit = -Math.cos(a) * 0.65 - Math.sin(a) * 0.45;
        out.c = outer ? ST[0] : inner ? y < cy ? ST[2] : ST[1] : lit > 0.4 ? ST[5] : lit > -0.05 ? ST[4] : lit > -0.45 ? ST[3] : ST[2];
        return;
      }
      if (half < 0 || Math.abs(x) >= RX6) return;
      const dx = x / RX6, top = cy + Math.sqrt(1 - dx * dx) * ry, base = top + RIM2;
      if (y < top || y > base) return;
      const u = Math.asin(clamp(dx)) * RX6 * 0.62, block = ((u + 40) / 9 % 1 + 1) % 1, row = y - top, course = row > RIM2 * 0.5 ? 1 : 0;
      const joint = ((u + 40 + course * 4.5) / 9 % 1 + 1) % 1 < 0.1;
      out.c = y > base - 1 || Math.abs(x) > RX6 - 1 || row < 1 ? ST[0] : joint || Math.abs(row - RIM2 * 0.5) < 0.5 ? ST[1] : dx < -0.4 ? ST[4] : dx < 0.3 ? ST[3] : ST[2];
      if (row >= 1 && row < 2 && !joint) out.c = dx < 0 ? ST[2] : ST[1];
    });
  }
  function pool(p, C, ph) {
    const rx = IN, ry = rx * SY4, cy = BY - LEVEL, T = ph * TAU;
    for (let Y = Math.floor(cy - ry); Y < cy + ry; Y++)
      for (let X = -Math.ceil(rx); X < rx; X++) {
        const x = X + 0.5, y = Y + 0.5, dx = x / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
        if (d > 1) continue;
        p.blend(x, y, dy < -0.55 ? C[3] : C[1], dy < -0.55 ? 0.8 : 0.85);
        const u = x * 0.25 + 1.6 * Math.sin(y * 0.6 + T), w = y * 0.7 + 1.6 * Math.sin(x * 0.14 - T * 2);
        const f = Math.max(0, 1 - Math.abs(Math.sin(u) + Math.sin(w)) * 2.6) * (1 - d);
        if (f > 0.35) p.light(x, y, C[5], 0.3 * f);
      }
  }
  function drawBack4(p, t, o) {
    const C = fit(o.palette, 8), ph = t / D9, S = o.seed, ST = rock5(), Q = arcs(S);
    basin(p, ST, -1);
    pool(p, C, ph);
    for (const q of Q) if (q.sa < 0) arc(p, C, q, ph, true);
  }
  function arc(p, C, q, ph, back) {
    let prev = null;
    for (let tau = 0; tau <= q.tl; tau += 0.012) {
      const [x, y] = along4(q, tau), u = tau / q.tl;
      if (prev && u < 0.66) p.line(prev[0], prev[1], x, y, back ? u < 0.25 ? C[5] : C[4] : u < 0.2 ? WHITE : u < 0.45 ? C[6] : C[5]);
      prev = [x, y];
    }
    for (let k = 0; k < 6; k++) {
      const u = (ph * 2 + k / 6) % 1 * 0.42 + 0.58, tau = u * q.tl, [x, y] = along4(q, tau), vy = (q.vh - G4 * tau) * -1 + q.sa * q.vr * SY4;
      bead(p, x, y, q.ca * q.vr, vy, back ? 1 : k % 3 === 0 ? 2 : 1, back ? [C[0], C[1], C[2], C[2], C[3], C[4], C[5], C[5]] : C);
    }
    const g = (ph * 4 + q.a) % 1 * 0.6, [gx, gy] = along4(q, g * q.tl);
    p.px(gx, gy, WHITE);
    if (!back) p.glow(gx, gy, 3, C[5], 0.3);
  }
  function draw11(p, t, o) {
    const C = fit(o.palette, 8), ph = t / D9, S = o.seed, ST = rock5(), Q = arcs(S), T = ph * TAU;
    p.shade(-3.5, BY - 16, 3.5, BY - LEVEL + 0.5, (x, y, out) => {
      const w = y < BY - 14 ? 3.4 : 2.2;
      if (Math.abs(x) > w) return;
      out.c = Math.abs(x) > w - 0.8 || y < BY - 15.5 ? ST[0] : x < -0.6 ? ST[4] : x < 0.8 ? ST[3] : ST[2];
    });
    p.shade(-3, BY - JET - 1, 3, BY - 16, (x, y, out) => {
      const v = (BY - 16 - y) / (JET - 16), sway = Math.sin(T * 2 + v * 5) * 0.5 * v, w = 1.3 + 0.5 * v + 0.3 * Math.sin(T * 3 + y * 0.4), q = (x - sway) / w;
      if (Math.abs(q) > 1) return;
      const n = tileNoise(x * 0.9, y * 0.15 + ph * 16, 0, 16, S);
      out.c = q < -0.4 ? C[6] : q < 0.35 ? n > -0.3 ? WHITE : C[6] : C[5];
    });
    p.circle(0, BY - JET - 1, 2.4, C[6]);
    p.circle(-0.4, BY - JET - 1.5, 1.4, WHITE);
    p.glow(0, BY - JET, 22, C[5], 0.46 + 0.06 * Math.sin(T * 4));
    p.glow(0, BY - JET - 1, 8, WHITE, 0.3);
    cycle(t, D9, 10, S + 30, (g) => g.range(0.2, 0.35), (age, life, r) => {
      const q = Q[Math.floor(r.next() * ARCS)], [x, y] = along4(q, r.range(0.1, 0.7) * q.tl), k = Math.sin(Math.PI * age / life);
      if (q.sa < -0.3) return;
      p.px(x, y, WHITE);
      if (k > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx, y + dy, C[6]);
      p.glow(x, y, 5, C[5], 0.4 * k);
    });
    for (let i = 0; i < 4; i++) p.px(Math.sin(T * 3 + i * 1.7) * 2.5, BY - 16 - i % 2, i % 2 ? C[6] : WHITE);
    for (const q of Q) if (q.sa >= 0) arc(p, C, q, ph, false);
    Q.forEach((q, i) => {
      const f = (ph * 2 + rand(i, S + 9)) % 1, [x, y] = along4(q, q.tl);
      ring2(p, x, y, 2 + f * 8, SY4, 0.8 * Math.pow(1 - f, 1.3), C, { n: 1, half: 1, seed: i });
      const g = (ph * 6 + rand(i, S + 10)) % 1;
      if (g < 0.15) p.px(x, y - 1, WHITE);
      if (g < 0.3 && q.sa > -0.2) p.line(x, y - 1, x + (rand(i, S + 11) - 0.5) * 2, y - 1 - 3 * (1 - g / 0.3), C[6]);
      p.glow(x, y, 6, C[5], 0.18 * (1 - g));
    });
    basin(p, ST, 1);
    cycle(t, D9, 16, S + 20, (g) => g.range(0.8, 1.4), (age, life, r) => {
      const k = age / life, a = r.range(0, TAU), rr = r.range(4, 20) + k * 6, x = Math.cos(a) * rr, y = BY - JET + r.range(-4, 16) + k * 10;
      if (k > 0.75 && r.next() < (k - 0.75) * 4) return;
      p.px(x, y, r.next() < 0.4 ? WHITE : C[6]);
    });
    p.glowLine(0, BY - 16, 0, BY - JET, 10, C[5], 0.18);
    p.glow(0, BY - LEVEL - 2, 46, C[4], 0.26 + 0.03 * Math.sin(T * 2));
    p.glow(0, BY - LEVEL - 20, 30, C[5], 0.12);
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/water/geyser.js
  var geyser_exports = {};
  __export(geyser_exports, {
    create: () => create30,
    meta: () => meta41
  });
  var meta41 = {
    name: "Geyser",
    desc: "A pool heaves and burbles faster and faster, then blasts a white column of water skyward with a churning foam head; it rains back down in drops and steam, slumps and sputters out.",
    tags: ["water", "geyser", "eruption", "steam", "column", "nature", "one-shot"],
    size: [184, 168],
    origin: [92, 146],
    duration: 5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: WATER, height: 100, seed: 4 }
  };
  var SY5 = 0.22;
  var G5 = 820;
  var ERUPT2 = 1.15;
  var FALL4 = 2.6;
  var GONE4 = 3.3;
  var SPURTS = [[0.46, 7], [0.72, 12], [0.92, 9], [1.04, 15], [GONE4 + 0.15, 15], [GONE4 + 0.55, 8]];
  function create30(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), HMAX = o.height, S = o.seed;
    const ps = new Particles({ rng: R4 }), mist = new Mist(), lights = new Lights(), rings = new Ripples({ sy: SY5 });
    const plinks = [], pops = [];
    const V0 = Math.sqrt(2 * G5 * HMAX);
    let t = 0;
    const poolR = (tt) => (12 + 7 * smooth(0, 1, tt) + 15 * ease.outCubic(clamp((tt - ERUPT2) / 1.2))) * (1 - 0.25 * smooth(GONE4, 4.6, tt));
    const poolK = (tt) => smooth(0, 0.2, tt) * (1 - smooth(4, 4.85, tt));
    const drops = new Drops2({
      sy: SY5,
      g: G5,
      onLand: (d) => {
        const inPool = Math.hypot(d.x, d.z) < poolR(t);
        rings.add(d.x, d.z, 0.6, (inPool ? 2.5 : 1.5) + d.s * 1.6, 0.32 + d.s * 0.1, { n: 1, k: inPool ? 0.95 : 0.7, hot: 0.05 });
        plinks.push({ x: d.x, y: d.z * SY5, s: d.s, age: 0 });
        if (d.s > 1 && !d.small)
          for (let i = 0; i < 2; i++) {
            const a = R4.range(0, TAU), v = R4.range(8, 28);
            drops.add({ x: d.x, z: d.z, h: 0.5, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: R4.range(45, 95), s: 1, small: true, life: 1 });
          }
      }
    });
    const top = (tt) => {
      if (tt < ERUPT2 || tt > GONE4) return 0;
      return HMAX * ease.outCubic(clamp((tt - ERUPT2) / 0.3)) * (0.93 + 0.07 * noise(tt * 2.2, S)) * (1 - ease.inQuad(clamp((tt - FALL4) / (GONE4 - FALL4))));
    };
    const head3 = (tt) => smooth(ERUPT2 + 0.08, ERUPT2 + 0.3, tt) * (1 - smooth(FALL4 + 0.1, FALL4 + 0.45, tt));
    const spurt = (tt) => {
      let h = 0;
      for (const [s0, hs] of SPURTS) h = Math.max(h, hs * Math.sin(Math.PI * clamp((tt - s0) / 0.2)));
      return h;
    };
    const done = /* @__PURE__ */ new Set(), once = (key, at4) => !done.has(key) && t >= at4 && done.add(key);
    const emit = (rate, dt) => R4.chance(Math.min(1, rate * dt));
    function column(p, H, thin) {
      if (H < 1) return;
      const tau = (h) => (V0 - Math.sqrt(Math.max(0, V0 * V0 - 2 * G5 * Math.min(h, HMAX * 0.96)))) / G5;
      p.shade(-22, -H - 2, 22, 0, (x, y, out) => {
        const h = -y, v = h / H, sway = noise(t * 1.6 + h * 0.025, S + 5) * 2.5 * v;
        const rag = noise2(h * 0.2 - t * 11, x < sway ? 3 : 7, S + 6) * (0.5 + 1.8 * v);
        const w = (3.6 + 7.5 * Math.pow(v, 1.8)) * thin + rag, q = (x - sway) / Math.max(1, w), aq = Math.abs(q);
        if (aq > 1) return;
        const X = Math.floor(x), streak = noise2(X * 1.618 + 0.3, (tau(h) - t) * 14, S), body = noise2(Math.floor((x + 40) / 2) * 2.3, (tau(h) - t) * 5, S + 1);
        let lvl = aq < 0.42 ? 0 : aq < 0.7 ? 1 : aq < 0.9 ? 2 : 3;
        if (q > 0.38) lvl++;
        if (streak > 0.28) lvl--;
        if (body < -0.4) lvl++;
        out.c = [WHITE, C[6], C[5], C[4], C[3]][clamp(lvl, 0, 4)];
      });
      p.glowLine(0, 0, 0, -H, 16 + 8 * thin, C[5], 0.12 * thin);
    }
    function foamHead(p, H, k, back) {
      if (k <= 0.01 || H < 4) return;
      if (back) {
        for (let i = 0; i < 16; i++) {
          const side = i % 2 ? 1 : -1, x0 = side * (5 + 9 * rand(i, S + 20)) * k, len2 = (14 + 26 * rand(i, S + 21)) * k, speed = 70 + 50 * rand(i, S + 22);
          for (let j = 0; j < 3; j++) {
            const f = (t * speed / len2 + j / 3 + rand(i, S + 23)) % 1, y0 = -H + 2 + f * len2, x = x0 + side * f * f * 6, L = 1 + 4 * f * (1 - f) * 2;
            if (f < 0.85) p.line(x, y0, x + side * 0.6, y0 + L, f < 0.4 ? C[6] : f < 0.7 ? C[5] : C[4]);
          }
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + t * (i % 2 ? 1.3 : -1.1), z = Math.sin(a);
        if (z < 0 !== back) continue;
        const rho = (3 + 7 * rand(i, S)) * k, x = Math.cos(a) * rho * 1.25 + noise(t * 3 + i, S + 8) * 2.5;
        const y = -H + z * rho * 0.45 + rho / 10 * 4 - 4 * (1 - rho / (10 * k)) + noise(t * 3 + i + 50, S + 9) * 2.5, r = (2 + 2.6 * rand(i, S + 2) + 0.7 * Math.sin(t * 7 + i)) * k;
        if (back) billow(p, x, y, r, [C[0], C[1], C[2], C[3], C[3], C[4], C[5], C[5]]);
        else {
          p.circle(x + r * 0.15, y + r * 0.25, r, C[4]);
          p.circle(x, y, r * 0.82, rho > 6 * k ? C[5] : C[6]);
          p.circle(x - r * 0.25, y - r * 0.3, r * 0.5, WHITE);
        }
      }
      if (!back) p.glow(0, -H - 2, 38, C[5], 0.34 * k);
    }
    return {
      update(dt) {
        t += dt;
        const H = top(t), hk = head3(t), k = t / ERUPT2;
        if (t < ERUPT2 && emit(1.5 + 9 * k * k, dt)) {
          const a = R4.range(0, TAU), r = R4.range(0, 7), x = Math.cos(a) * r, z = Math.sin(a) * r;
          pops.push({ x, y: z * SY5 - R4.range(1, 3), age: 0, r: R4.range(1, 2) });
          rings.add(x, z, 1, R4.range(5, 9), 0.55, { n: 1, k: 0.85 });
          for (let i = 0; i < R4.int(1, 3); i++) drops.add({ x, z, h: 2, vx: R4.range(-25, 25), vz: R4.range(-15, 15), vh: R4.range(50, 120), s: 1, small: true, life: 1 });
        }
        if (t < ERUPT2 && emit(3 + 7 * k, dt)) mist.add(R4.range(-8, 8), -R4.range(1, 5), R4.range(-10, 10), -R4.range(6, 18), 2, R4.range(5, 9), R4.range(0.9, 1.5), C[6], 0.22);
        for (const [s0, hs] of SPURTS)
          if (once("spurt" + s0, s0 + 0.08))
            for (let i = 0; i < 3 + Math.round(hs / 4); i++) {
              const a = R4.range(0, TAU), v = R4.range(10, 40);
              drops.add({ x: 0, z: 0, h: hs * 0.8, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: R4.range(20, 90), s: R4.chance(0.3) ? 2 : 1 });
            }
        if (once("erupt", ERUPT2)) {
          lights.add(0, -26, 64, C[5], 0.85, 0.6);
          lights.add(0, -4, 28, WHITE, 0.75, 0.1);
          rings.add(0, 0, 6, 40, 1.2, { n: 2, gap: 3, k: 1.2, hot: 0.12, glint: 1 });
          for (let i = 0; i < 44; i++) {
            const a = R4.range(0, TAU), v = R4.range(30, 120);
            drops.add({ x: Math.cos(a) * 3, z: Math.sin(a) * 3, h: R4.range(2, 10), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: R4.range(180, 400), s: R4.chance(0.15) ? 3 : R4.chance(0.35) ? 2 : 1, delay: R4.range(0, 0.12) });
          }
          for (let i = 0; i < 12; i++) {
            const s = i % 2 ? 1 : -1;
            mist.add(s * R4.range(3, 9), -R4.range(1, 6), s * R4.range(30, 80), -R4.range(4, 18), 3, R4.range(9, 14), R4.range(1.2, 1.9), R4.chance(0.5) ? C[6] : WHITE, 0.3, R4.range(0, 0.15));
          }
          for (let i = 0; i < 14; i++) ps.spawn(P.STAR, R4.range(-16, 16), -R4.range(8, 80), R4.range(-10, 10), -6, R4.range(0.3, 0.7), R4.chance(0.5) ? WHITE : C[6], R4.range(1, 2.6), R4.range(0.05, 0.5));
        }
        if (hk > 0) {
          if (emit(60 * hk, dt)) {
            const a = R4.range(0, TAU), v = R4.range(10, 60);
            drops.add({ x: R4.range(-9, 9), z: R4.range(-4, 4), h: H + R4.range(-8, 3), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: R4.range(-40, 60), s: R4.chance(0.08) ? 3 : R4.chance(0.3) ? 2 : 1 });
          }
          if (emit(9 * hk, dt)) mist.add(R4.range(-8, 8), -H + R4.range(-6, 2), R4.range(-34, 34), -R4.range(14, 34), 3, R4.range(8, 13), R4.range(0.9, 1.4), R4.chance(0.6) ? C[6] : WHITE, 0.2);
          if (emit(5 * hk, dt)) mist.add(R4.sign() * R4.range(3, 9), -R4.range(1, 6), R4.sign() * R4.range(20, 50), -R4.range(2, 10), 3, R4.range(8, 12), R4.range(1, 1.6), C[6], 0.22);
          if (emit(40 * hk, dt)) {
            const s = R4.sign(), hh = R4.range(8, H * 0.95);
            ps.spawn(P.FLAKE, s * (3 + 6 * Math.pow(hh / H, 1.8)), -hh, s * R4.range(10, 45), R4.range(-20, 10), R4.range(0.6, 1.2), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 1.3));
          }
          if (emit(4 * hk, dt)) rings.add(R4.range(-2, 2), R4.range(-2, 2), 4, poolR(t) * R4.range(0.7, 1), 0.9, { n: 1, k: 0.8 });
          if (emit(7 * hk, dt)) ps.spawn(P.STAR, R4.range(-14, 14), -R4.range(10, H + 8), R4.range(-6, 6), -4, R4.range(0.25, 0.55), R4.chance(0.4) ? WHITE : C[6], R4.range(0.8, 2.2), 0);
        }
        if (once("collapse", FALL4 + 0.12)) {
          for (let i = 0; i < 40; i++) {
            const a = R4.range(0, TAU), v = R4.range(15, 80);
            drops.add({ x: R4.range(-6, 6), z: R4.range(-3, 3), h: top(t) + R4.range(-8, 4), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: R4.range(-40, 60), s: R4.chance(0.12) ? 3 : R4.chance(0.35) ? 2 : 1, delay: R4.range(0, 0.25) });
          }
          for (let i = 0; i < 6; i++) mist.add(R4.range(-8, 8), -top(t) + R4.range(-6, 6), R4.range(-34, 34), -R4.range(10, 26), 4, R4.range(9, 13), R4.range(0.8, 1.2), C[6], 0.18);
        }
        for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].age += dt) > 0.12) pops.splice(i, 1);
        for (let i = plinks.length - 1; i >= 0; i--) if ((plinks[i].age += dt) > 0.14) plinks.splice(i, 1);
        drops.update(dt);
        rings.update(dt);
        mist.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const pr = poolR(t), pk = poolK(t);
        if (pk > 0)
          p.each(-pr, -pr * SY5, pr, pr * SY5, (x, y, sx, sy) => {
            const d = (x / pr) ** 2 + (y / (pr * SY5)) ** 2;
            if (d > 1) return;
            p.blendPx(sx, sy, d < 0.15 ? C[2] : C[1], 0.6 * pk * Math.min(1, (1 - d) * 4));
            if (y < 0 && d > 0.78 && d < 0.95) p.blendPx(sx, sy, C[4], 0.7 * pk);
          });
        rings.draw(p, C, -1);
        const u = (t - ERUPT2) / 0.4;
        if (u > 0 && u < 1) ring2(p, 0, 0.5, 6 + 42 * ease.outCubic(u), SY5, 1.5 * (1 - u), C, { n: 3, gap: 1.6 + 2 * u, half: -1, hot: u < 0.3, seed: 9 });
        foamHead(p, top(t), head3(t), true);
        drops.draw(p, C, "back");
      },
      draw(p) {
        const H = top(t), hk = head3(t), k = clamp(t / ERUPT2), thin = smooth(ERUPT2, ERUPT2 + 0.12, t) * (1 - 0.55 * smooth(FALL4, GONE4, t));
        rings.draw(p, C, 1);
        const u = (t - ERUPT2) / 0.4;
        if (u > 0 && u < 1) ring2(p, 0, 0.5, 6 + 42 * ease.outCubic(u), SY5, 1.5 * (1 - u), C, { n: 3, gap: 1.6 + 2 * u, half: 1, hot: u < 0.3, seed: 9 });
        const fk = smooth(ERUPT2, ERUPT2 + 0.3, t) * (1 - smooth(GONE4 - 0.3, 4.4, t));
        if (fk > 0) lace(p, 0, 0, 8 + 10 * fk, (8 + 10 * fk) * SY5 + 0.5, fk, C, t, S);
        if (t < ERUPT2 + 0.05) {
          const beat2 = Math.pow(Math.max(0, Math.sin(t * (8 + 18 * k * k))), 3), rd = 4 + 3.5 * k + 1.5 * beat2, hd = 1.5 + 3 * k + 3 * beat2;
          p.shade(-rd - 1, -hd - 1, rd + 1, 0.5, (x, y, out) => {
            const dx = x / rd, dy = y / hd, d = dx * dx + dy * dy;
            if (d > 1 || y > 0.5) return;
            const lit = -dx * 0.7 - dy * 0.7, rim = d > 0.68;
            out.c = rim ? lit > 0.3 ? WHITE : lit > -0.15 ? C[6] : C[4] : lit > 0.55 ? C[6] : lit > 0.12 ? C[5] : lit > -0.3 ? C[4] : C[3];
          });
          p.px(-rd * 0.35, -hd * 0.6, WHITE);
          p.glow(0, -5, 16 + 16 * k + 8 * beat2, C[5], 0.06 + 0.12 * k + 0.12 * beat2);
        }
        const sp = spurt(t);
        if (sp > 1 && H < 1) {
          p.shade(-2, -sp - 1, 2, 0, (x, y, out) => {
            const q = x / (1 + 0.8 * (1 + y / sp));
            if (Math.abs(q) > 1) return;
            out.c = q < -0.3 ? C[6] : q < 0.35 ? WHITE : C[5];
          });
          p.circle(0, -sp, 1.3, C[6]);
          p.px(0, -sp - 1, WHITE);
          p.glowLine(0, 0, 0, -sp, 8, C[5], 0.3);
        }
        column(p, H, thin);
        if (hk > 0 || H > 1 && t < GONE4)
          for (let i = 0; i < 7; i++) {
            const a = i / 7 * TAU + t * 2.1, r = 4 + 2 * Math.sin(t * 5 + i * 1.7), x = Math.cos(a) * r * 1.3, y = Math.sin(a) * r * SY5 - 2;
            billow(p, x, y, (1.6 + 1.2 * rand(i, S + 4)) * Math.max(hk, thin * 0.6), C);
          }
        foamHead(p, H, hk, false);
        for (const q of pops) {
          const g = q.age / 0.12;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7], [0, -1]]) p.dot(q.x + dx * (q.r + 3 * g), q.y + dy * (q.r + 3 * g), C[6], 1 - g);
        }
        for (const q of plinks) {
          const g = q.age / 0.14;
          if (g < 0.5) p.px(q.x, q.y, WHITE);
          if (q.s > 1) p.line(q.x, q.y - 1, q.x, q.y - 1 - 3 * (1 - g), g < 0.4 ? WHITE : C[6]);
          p.glow(q.x, q.y, 4, C[5], 0.25 * (1 - g));
        }
        drops.draw(p, C, "front");
        const f = (t - ERUPT2) / 0.07;
        if (f >= 0 && f < 1) {
          p.circle(0, -4, 7 * (1 - f * 0.4), WHITE);
          p.ellipse(0, 0, 12, 2.6, (d) => d < 0.6 ? WHITE : C[6]);
        }
        ps.draw(p);
        mist.draw(p, C[5]);
        lights.draw(p);
        if (H > 1) p.glowLine(0, 0, 0, -H, 26, C[4], 0.2 * thin);
        p.glow(0, -2, 46, C[4], 0.24 * Math.max(hk, 0.3 * k * (t < ERUPT2 ? 1 : 0)));
        p.glow(0, 2, 60, C[3], 0.12 * poolK(t));
      }
    };
  }

  // 视频/02-案例展示/月影霜镰-20261126/工程/pixelfx/src/fx/water/wave-crash.js
  var wave_crash_exports = {};
  __export(wave_crash_exports, {
    create: () => create31,
    meta: () => meta42
  });
  var meta42 = {
    name: "Wave crash",
    desc: "A swell rolls in and steepens, its lip throws forward and curls over a dark barrel, then crashes into a burst of white foam and spray that surges on and fades to lace.",
    tags: ["water", "wave", "crash", "surf", "foam", "spray", "one-shot"],
    size: [224, 104],
    origin: [112, 86],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: WATER, seed: 6 }
  };
  var SY6 = 0.22;
  var G6 = 820;
  var CRASH = 1.2;
  var LIP0 = 0.62;
  var EDGE = 110;
  var crestX = (t) => t < CRASH ? -80 + 72 * ease.inOutSine(t / CRASH) : -8 + 30 * ease.outCubic(clamp((t - CRASH) / 1.4));
  var crestH = (t) => t < CRASH ? 5 + 33 * ease.inOutSine(clamp(t / (CRASH * 0.92))) : 38 * (1 - ease.outCubic(clamp((t - CRASH) / 0.45))) + 5 * (1 - smooth(CRASH, CRASH + 1.6, t));
  var faceW = (t) => t < CRASH ? 24 - 16 * smooth(0.3, CRASH, t) : 8 + 14 * smooth(CRASH, CRASH + 0.6, t);
  var lipK = (t) => clamp((t - LIP0) / (CRASH - LIP0));
  function create31(o) {
    const C = fit(o.palette, 8), R4 = new Rng(o.seed), S = o.seed;
    const ps = new Particles({ rng: R4 }), mist = new Mist(), lights = new Lights(), rings = new Ripples({ sy: SY6 }), puffs = [], plinks = [];
    const drops = new Drops2({
      sy: SY6,
      g: G6,
      onLand: (d) => {
        rings.add(d.x, d.z, 0.6, 2 + d.s * 1.8, 0.3 + d.s * 0.1, { n: 1, k: 0.9, hot: 0.05 });
        plinks.push({ x: d.x, y: d.z * SY6, age: 0 });
      }
    });
    let t = 0, crashed = false;
    const height = (x, tt) => {
      const xc = crestX(tt), A = crestH(tt), dx = x - xc;
      return A * Math.exp(-((dx / (dx < 0 ? 30 : faceW(tt))) ** 2));
    };
    const lip = (s, tt) => {
      const k = lipK(tt), xc = crestX(tt), A = crestH(tt);
      return [xc + 1 + s * 30 * Math.pow(k, 0.8), -A - 4 * s * (1 - s) * (1 + 4 * k) + s * s * A * ease.inQuad(k) * 0.98, (11 - 8.5 * s) * (0.5 + 0.5 * k)];
    };
    const puff = (x, y, vx, vy, r0, r1, life, delay = 0) => puffs.push({ x, y, vx, vy, r0, r1, life, max: life, delay });
    function body(p, fade) {
      const xc = crestX(t), A = crestH(t);
      for (let X = -EDGE; X < EDGE; X++) {
        const x = X + 0.5, h = height(x, t), edge = 1 - smooth(EDGE - 24, EDGE, Math.abs(x));
        if (h < 0.6 || edge <= 0) continue;
        const face = x > xc, near = Math.exp(-(((x - xc) / 9) ** 2)), a = fade * edge * 1.4;
        for (let Y = Math.floor(-h); Y < 0; Y++) {
          const y = Y + 0.5, u = (y + h) / h, depth = y + h;
          let c;
          if (depth < 1) c = near > 0.5 && A > 14 && noise(x * 0.6 + t * 9, S) > -0.35 ? WHITE : face ? C[5] : C[6];
          else if (depth < 2.4 && near > 0.35 && A > 14) c = noise2(x * 0.5, y * 0.5 + t * 6, S + 1) > -0.1 ? WHITE : C[6];
          else {
            const win = near * (1 - u) * 1.6, up = noise2((x * 0.9 - y * 0.35) * 0.8, y * 0.12 + t * 5, S + 2), wind = noise2(x * 0.18 - t * 2, y * 0.9, S + 3);
            const fi = up > 0.55 && u < 0.85 ? 6 : win > 0.8 ? 5 : win > 0.45 || up > 0.3 ? 4 : win > 0.2 || up > 0.05 ? 3 : u < 0.6 ? 2 : 1;
            const bi = u < 0.14 ? 4 : wind > 0.55 ? 4 : wind > 0.25 || u < 0.32 ? 3 : u < 0.7 ? 2 : 1;
            c = C[Math.round(bi + (fi - bi) * smooth(xc - 5, xc + 5, x))];
          }
          p.dot(X, Y, c, a);
        }
      }
    }
    function curl(p) {
      const k = lipK(t);
      if (k <= 0 || t >= CRASH) return;
      const cells = /* @__PURE__ */ new Map();
      for (let s = 0; s <= 1; s += 0.012) {
        const [x, y, w] = lip(s, t), [x2, y2] = lip(Math.min(1, s + 0.012), t), tx2 = x2 - x, ty2 = y2 - y, l = Math.hypot(tx2, ty2) || 1, nx = ty2 / l, ny = -tx2 / l;
        for (let q = 0; q <= 1; q += 0.5 / Math.max(1, w)) {
          const px = x + nx * (q - 0.5) * w, py = y + ny * (q - 0.5) * w, key = Math.floor(py) * 1024 + Math.floor(px);
          const c = q < 0.18 ? WHITE : q < 0.36 ? s > 0.8 ? WHITE : C[6] : q < 0.56 ? C[5] : q < 0.76 ? C[4] : C[3];
          const cur = cells.get(key);
          if (!cur || q < cur.q) cells.set(key, { x: px, y: py, c, q });
        }
      }
      for (const c of cells.values()) p.px(c.x, c.y, c.c);
      for (let s = 0; s <= 1; s += 0.125) {
        const [x, y, w] = lip(s, t);
        p.glow(x, y, 6 + w, C[5], 0.24 * k);
      }
      const [tx, ty] = lip(1, t), g = Math.sin(Math.PI * clamp((k - 0.55) / 0.45));
      if (g > 0.05) sparkle(p, tx, ty, 6 * g, C[6], C[5], 0.5 * g);
      const [bx, by] = lip(0.6, t);
      p.glow(bx - 3, by + 8, 16, C[4], 0.25 * k);
    }
    function sea(p, fade) {
      for (let X = -EDGE; X < EDGE; X++) {
        const x = X + 0.5, edge = 1 - smooth(EDGE - 30, EDGE, Math.abs(x)), a = fade * edge;
        if (a <= 0.02) continue;
        const g = noise(x * 0.3 - t * 3, S + 4);
        p.dot(X, 0, g > 0.55 ? C[6] : C[4], a * 1.2);
        p.blend(x, 1.5, C[2], 0.6 * a);
        p.blend(x, 2.5, C[1], 0.45 * a);
      }
    }
    return {
      update(dt) {
        t += dt;
        const k = lipK(t);
        if (t < CRASH && crestH(t) > 14 && R4.chance(0.5)) {
          const xc = crestX(t), A = crestH(t);
          ps.spawn(P.FLAKE, xc + R4.range(-4, 3), -A - R4.range(0, 2), -R4.range(20, 60), -R4.range(10, 40), R4.range(0.5, 0.9), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 1.3));
        }
        if (k > 0.3 && t < CRASH && R4.chance(0.35)) {
          const [x, y] = lip(1, t);
          drops.add({ x, z: R4.range(-3, 3), h: -y, vx: R4.range(30, 90), vz: R4.range(-10, 10), vh: R4.range(-20, 40), s: R4.chance(0.3) ? 2 : 1 });
        }
        if (!crashed && t >= CRASH) {
          crashed = true;
          const [X0] = lip(1, CRASH - 1e-3);
          lights.add(X0, -20, 56, C[5], 0.8, 0.55);
          lights.add(X0, -4, 22, WHITE, 0.6, 0.1);
          for (let i = 0; i < 46; i++) {
            const a = R4.range(-0.9, 0.6) * Math.PI, v = R4.range(30, 120);
            drops.add({ x: X0 + R4.range(-6, 6), z: R4.range(-4, 4), h: R4.range(2, 8), vx: Math.cos(a) * v * 0.85 + 18, vz: Math.sin(a) * v * 0.5, vh: R4.range(120, 320), s: R4.chance(0.15) ? 3 : R4.chance(0.35) ? 2 : 1, delay: R4.range(0, 0.1) });
          }
          for (let i = 0; i < 14; i++) drops.add({ x: X0 + R4.range(-3, 3), z: R4.range(-2, 2), h: R4.range(2, 6), vx: R4.range(-15, 25), vz: R4.range(-8, 8), vh: R4.range(220, 300), s: R4.chance(0.3) ? 2 : 1, delay: R4.range(0.04, 0.16) });
          for (let i = 0; i < 34; i++) puff(X0 + R4.range(-12, 10), -R4.range(2, 12), R4.range(-40, 130), -R4.range(30, 150), R4.range(1, 2), R4.range(1.8, 4.2), R4.range(0.4, 0.95), R4.range(0, 0.14));
          for (let i = 0; i < 34; i++) {
            const a = R4.range(-Math.PI * 0.95, -Math.PI * 0.05), v = R4.range(40, 160);
            ps.spawn(P.FLAKE, X0 + R4.range(-8, 8), -R4.range(4, 14), Math.cos(a) * v + 25, Math.sin(a) * v, R4.range(0.6, 1.3), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 1.4), R4.range(0, 0.1));
          }
          for (let i = 0; i < 12; i++) mist.add(X0 + R4.range(-10, 14), -R4.range(3, 16), R4.range(-20, 70), -R4.range(6, 24), 3, R4.range(9, 15), R4.range(1.1, 1.7), R4.chance(0.5) ? C[6] : WHITE, 0.26, R4.range(0, 0.2));
          for (let i = 0; i < 10; i++) ps.spawn(P.STAR, X0 + R4.range(-20, 24), -R4.range(6, 40), 0, -5, R4.range(0.3, 0.6), C[6], R4.range(1, 2.4), R4.range(0.05, 0.4));
          rings.add(X0, 0, 6, 40, 1.2, { n: 2, gap: 3, k: 1.1, hot: 0.12 });
        }
        if (crashed && t < CRASH + 1.1 && R4.chance(0.45 * (1 - (t - CRASH) / 1.1))) {
          const x = crestX(t) + R4.range(-6, 14);
          puff(x, -R4.range(1, 4), R4.range(10, 40), -R4.range(10, 40), R4.range(0.9, 1.8), R4.range(1.8, 3.6), R4.range(0.4, 0.8));
        }
        if (crashed && t < CRASH + 0.8 && R4.chance(0.12)) mist.add(crestX(t) + R4.range(-8, 8), -R4.range(2, 6), R4.range(10, 40), -R4.range(3, 10), 3, R4.range(7, 11), R4.range(0.8, 1.1), C[6], 0.2);
        for (let i = puffs.length - 1; i >= 0; i--) {
          const f = puffs[i];
          if (f.delay > 0) {
            f.delay -= dt;
            continue;
          }
          if ((f.life -= dt) <= 0) {
            puffs.splice(i, 1);
            continue;
          }
          f.vx -= f.vx * 2.5 * dt;
          f.vy += (160 - f.vy * 2.5) * dt;
          f.x += f.vx * dt;
          f.y = Math.min(f.y + f.vy * dt, -1);
        }
        for (let i = plinks.length - 1; i >= 0; i--) if ((plinks[i].age += dt) > 0.12) plinks.splice(i, 1);
        drops.update(dt);
        rings.update(dt);
        mist.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const fade = smooth(0, 0.25, t) * (1 - smooth(meta42.duration - 0.7, meta42.duration - 0.1, t));
        sea(p, fade);
        rings.draw(p, C, -1);
        drops.draw(p, C, "back");
      },
      draw(p) {
        const fade = smooth(0, 0.25, t) * (1 - smooth(meta42.duration - 0.7, meta42.duration - 0.1, t));
        body(p, fade);
        curl(p);
        rings.draw(p, C, 1);
        if (crashed) {
          const k = 1 - smooth(CRASH + 0.4, meta42.duration - 0.15, t), x0 = -20, x1 = crestX(t) + 10;
          for (let X = Math.floor(x0); X < x1; X++) {
            const x = X + 0.5, n = 1 - Math.abs(noise2(x * 0.35, t * 0.8, S + 7)) * 4;
            if (n > 1.15 - k * 1.1) p.px(X, 0, n > 1.4 - k ? WHITE : C[6]);
            if (n > 1.4 - k * 0.9) p.px(X, 1, C[5]);
          }
        }
        for (const f2 of puffs) {
          if (f2.delay > 0) continue;
          const g = 1 - f2.life / f2.max, r = (f2.r0 + (f2.r1 - f2.r0) * ease.outCubic(g)) * (1 - smooth(0.7, 1, g));
          if (r > 0.6) billow(p, f2.x, f2.y, r, C);
        }
        for (const q of plinks) {
          if (q.age < 0.06) p.px(q.x, q.y, WHITE);
          p.glow(q.x, q.y, 4, C[5], 0.25 * (1 - q.age / 0.12));
        }
        drops.draw(p, C, "front");
        const f = (t - CRASH) / 0.08;
        if (f >= 0 && f < 1) {
          const [X0] = lip(1, CRASH - 1e-3);
          p.circle(X0, -3, 8 * (1 - f * 0.4), WHITE);
          p.ellipse(X0, 0, 14, 2.6, (d) => d < 0.6 ? WHITE : C[6]);
        }
        ps.draw(p);
        mist.draw(p, C[5]);
        lights.draw(p);
        if (t < CRASH) {
          p.glow(crestX(t) + 4, -crestH(t) + 2, 26, C[4], 0.22 * smooth(0.2, CRASH, t));
          p.glowLine(crestX(t) - 26, -crestH(t) * 0.45, crestX(t), -crestH(t), 10, C[5], 0.14 * smooth(0.2, CRASH, t));
        } else p.glow(crestX(t), -10, 34, C[4], 0.26 * (1 - smooth(CRASH, meta42.duration - 0.3, t)));
      }
    };
  }

  // deliverables/小红书独立动效源码-20261119/work/pixelduel24/build/fx_registry.mjs
  var FX_MODULES = {
    "arcane/magic-circle-cast": magic_circle_cast_exports,
    "critters/bat": bat_exports,
    "critters/bird": bird_exports,
    "critters/butterfly": butterfly_exports,
    "critters/frog": frog_exports,
    "critters/wisp": wisp_exports,
    "explosions/firework-burst": firework_burst_exports,
    "explosions/firework-rocket": firework_rocket_exports,
    "explosions/implosion": implosion_exports,
    "fire/brazier": brazier_exports,
    "fire/flame-pillar": flame_pillar_exports,
    "fire/meteor": meteor_exports,
    "fire/torch": torch_exports,
    "holy/holy-pillar": holy_pillar_exports,
    "ice/frost-nova": frost_nova_exports,
    "ice/ice-spikes": ice_spikes_exports,
    "impacts/crit-hit": crit_hit_exports,
    "impacts/ground-slam": ground_slam_exports,
    "impacts/heavy-landing": heavy_landing_exports,
    "impacts/hit-spark": hit_spark_exports,
    "impacts/parry": parry_exports,
    "impacts/shield-block": shield_block_exports,
    "lightning/charge-up": charge_up_exports,
    "lightning/lightning-strike": lightning_strike_exports,
    "lightning/storm-cloud": storm_cloud_exports,
    "lightning/thunderclap": thunderclap_exports,
    "melee/double-slash": double_slash_exports,
    "melee/heavy-cleave": heavy_cleave_exports,
    "melee/scythe-reap": scythe_reap_exports,
    "melee/spear-sweep": spear_sweep_exports,
    "melee/spin-slash": spin_slash_exports,
    "melee/sword-slash": sword_slash_exports,
    "melee/thrust": thrust_exports,
    "melee/uppercut": uppercut_exports,
    "moves/arrow-shot": arrow_shot_exports,
    "nature/earth-spike": earth_spike_exports,
    "projectiles/arrow": arrow_exports,
    "shadow/eclipse": eclipse_exports,
    "shadow/shadow-tendrils": shadow_tendrils_exports,
    "water/fountain": fountain_exports,
    "water/geyser": geyser_exports,
    "water/wave-crash": wave_crash_exports
  };

  // deliverables/小红书独立动效源码-20261119/work/pixelduel24/build/fighters_browser.mjs
  var KCOL = {
    tsuka: hex("#1e2845") >>> 0,
    tsukaD: hex("#11162b") >>> 0,
    gold: hex("#ffd966") >>> 0,
    goldD: hex("#a67824") >>> 0,
    bladeHi: hex("#ffffff") >>> 0,
    bladeEdge: hex("#9ef4ff") >>> 0,
    bladeMid: hex("#5cb8e6") >>> 0,
    bladeDark: hex("#2e5c8a") >>> 0,
    scyShaft: hex("#261a38") >>> 0,
    scyShaftD: hex("#130b20") >>> 0,
    scyWrap: hex("#9c1b47") >>> 0,
    scyEdgeHi: hex("#ffe6f4") >>> 0,
    scyEdge: hex("#ff3d81") >>> 0,
    scyMid: hex("#732056") >>> 0,
    scyBack: hex("#241236") >>> 0
  };
  WEAPONS.katana = {
    two: -4.2,
    draw(T, q) {
      const end = q.two ? -7.2 : -4.2;
      for (let i = end; i <= 2.2; i += 0.4) {
        for (let k = -0.8; k <= 0.8; k += 0.4) {
          const wrap4 = Math.floor(i * 1.4) & 1;
          T(i, k, k > 0.2 ? KCOL.tsukaD : wrap4 ? KCOL.tsuka : KCOL.bladeDark);
        }
      }
      for (let k = -3.4; k <= 3.4; k += 0.4) {
        T(2.5, k, Math.abs(k) > 2.6 ? KCOL.goldD : KCOL.gold);
        T(2.9, k, KCOL.goldD);
      }
      const L = 28;
      for (let i = 3.2; i <= 3.2 + L; i += 0.35) {
        const u = (i - 3.2) / L;
        const curve = u * u * 3;
        const halfW = u > 0.84 ? Math.max(0.25, (1 - u) / 0.16 * 1.35) : 1.35 - u * 0.2;
        for (let k = -halfW; k <= halfW; k += 0.35) {
          const c = k < -halfW * 0.35 ? KCOL.bladeHi : k < halfW * 0.15 ? KCOL.bladeEdge : k < halfW * 0.65 ? KCOL.bladeMid : KCOL.bladeDark;
          T(i, k - curve, c);
        }
      }
    }
  };
  WEAPONS.reaperScythe = {
    two: -11,
    draw(T) {
      for (let i = -17; i <= 33; i += 0.4) {
        const banded = i > -5 && i < 2 || i > 22 && i < 27;
        for (let k = -0.75; k <= 0.75; k += 0.4) {
          T(i, k, banded ? KCOL.scyWrap : k > 0.1 ? KCOL.scyShaftD : KCOL.scyShaft);
        }
      }
      for (let i = 33; i <= 37; i += 0.4) {
        const w = (37 - i) * 0.35;
        for (let k = -w; k <= w; k += 0.4) T(i, k, i > 35 ? KCOL.gold : KCOL.goldD);
      }
      for (let j = 0; j <= 31; j += 0.35) {
        const u = j / 31;
        const w = 3.6 * (1 - u * 0.88) + 0.35;
        const spine2 = 32.5 - u * u * 15.5;
        for (let k = -w; k <= w; k += 0.35) {
          const c = k < -w * 0.48 ? KCOL.scyEdgeHi : k < -w * 0.05 ? KCOL.scyEdge : k < w * 0.45 ? KCOL.scyMid : KCOL.scyBack;
          T(spine2 + k, j + 0.6, c);
        }
      }
    }
  };
  var DUMMY_KEYS = {};
  for (const [k, c] of Object.entries(DUMMY_PAL)) DUMMY_KEYS[hex(c) >>> 0] = k;
  var SHADE_IDX = { A: 0, B: 1, C: 2, D: 3, E: 2, F: 3, G: 4, J: 4, m: 0 };
  var SKINS2 = {
    shimoha: {
      ink: "#0d1326",
      plate: ["#effeff", "#a2ecff", "#52a7d8", "#2a5a8a", "#162d4d"],
      cloth: ["#d4f4ff", "#6da9d4", "#2e4e7e", "#1a2c50", "#0f1830"],
      legs: ["#8fa7c2", "#526888", "#33425e", "#202a42", "#13192b"],
      glow: "#a8f8ff",
      glowRgb: [130, 238, 255],
      scarfInk: "#0e1b33",
      scarfMid: "#49bee8",
      scarfHi: "#dcfbff",
      headPal: ["#0c1224", "#708ea8", "#cbe7f5", "#f5fdff", "#1e4880", "#f2d3be", "#c79a82", "#7af8ff"],
      head: [
        ".....0023320....",
        "...00233332200..",
        "..0233322233210.",
        ".02322112223320.",
        "01210444444440..",
        "..004444444440..",
        "...01255555550..",
        "...01255775570..",
        "....0155555550..",
        "....006555560...",
        ".....0066600...."
      ]
    },
    yuuen: {
      ink: "#0b0614",
      plate: ["#ff78a8", "#d92b6b", "#87184b", "#4d0e33", "#26081e"],
      cloth: ["#6e408c", "#452463", "#291440", "#190c2b", "#0f071c"],
      legs: ["#594370", "#3a294d", "#241836", "#160e24", "#0d0817"],
      glow: "#ff4287",
      glowRgb: [255, 62, 132],
      capeInk: "#0c0514",
      capeMid: "#2a1242",
      capeTrim: "#b31c54",
      headPal: ["#0a0512", "#221036", "#4d2673", "#5e183d", "#eee4f2", "#b6a4c2", "#c41e58", "#ff388c"],
      head: [
        "..030......030..",
        "...0300000030...",
        "...0122222210...",
        "..012111111210..",
        "..011444444110..",
        ".01144644644110.",
        ".01140774077410.",
        "..014544445410..",
        "..015546645510..",
        "...0154444510...",
        "....00555500....",
        ".....000000....."
      ]
    },
    archer: {
      ink: "#0a0712",
      plate: ["#ffd08a", "#d9534f", "#8a2335", "#4d1424", "#240a14"],
      cloth: ["#59385c", "#38223e", "#22142b", "#140b1c", "#0b0612"],
      legs: ["#4a3b59", "#30243d", "#1e1629", "#120d1a", "#09070f"],
      glow: "#ff944d",
      glowRgb: [255, 160, 82],
      capeInk: "#0b0612",
      capeMid: "#4f182e",
      capeTrim: "#d93850",
      headPal: ["#0a0612", "#3d2224", "#7a3b2e", "#ba683c", "#f0b86c", "#1c1224", "#ff9e42"],
      head: [
        "......0000......",
        "....00344300....",
        "..002334433200..",
        "0012223333222100",
        ".00001122110000.",
        "....05555550....",
        "....05565560....",
        "....05555550....",
        ".....000000....."
      ]
    }
  };
  var HEX_CACHE = /* @__PURE__ */ new Map();
  var rgbU32 = (c) => {
    let v = HEX_CACHE.get(c);
    if (v === void 0) {
      v = hex(c) >>> 0;
      HEX_CACHE.set(c, v);
    }
    return v;
  };
  var MOVE_MODS = {};
  var MOVE_MAP = {
    cut: "melee/sword-slash",
    double: "melee/double-slash",
    upper: "melee/uppercut",
    spin: "melee/spin-slash",
    heavyCleave: "melee/heavy-cleave",
    thrust: "melee/thrust",
    spearSweep: "melee/spear-sweep",
    reap: "melee/scythe-reap",
    arrowShot: "moves/arrow-shot"
  };
  async function loadMovePoses() {
    for (const [k, id] of Object.entries(MOVE_MAP)) {
      if (!MOVE_MODS[k]) {
        MOVE_MODS[k] = FX_MODULES[id];
      }
    }
  }
  var form = (v) => ({ ...READY, ...v });
  var POSES = {
    ready: form({ weapon: "katana", fx: 11, fy: -20, sa: -0.92, bx: 7, by: -23, ffx: 8, fbx: -8 }),
    iaido: form({ weapon: "katana", crouch: 7, lean: 6, fx: 2, fy: -16, sa: 2.95, bx: 11, by: -17, ffx: 12, fbx: -11 }),
    dash: form({ weapon: "katana", crouch: 7, lean: 10, fx: -8, fy: -19, sa: 2.85, bx: 14, by: -20, ffx: 14, fbx: -13, toeB: true }),
    backflip: form({ weapon: "katana", y: -8, crouch: 2, lean: -7, fx: 12, fy: -32, sa: -2.1, bx: -8, by: -22, ffx: 9, ffy: -8, fbx: -8, fby: -6 }),
    frostPlant: form({ weapon: "katana", two: true, crouch: 10, lean: 7, fx: 14, fy: -9, sa: 1.52, ffx: 12, fbx: -10 }),
    waterStance: form({ weapon: "katana", crouch: 6, lean: 4, fx: 14, fy: -26, sa: -0.45, bx: -7, by: -24, ffx: 12, fbx: -11 }),
    holyRaise: form({ weapon: "katana", two: true, crouch: 2, lean: -2, fx: 6, fy: -39, sa: -1.55, ffx: 9, fbx: -9 }),
    land: form({ weapon: "katana", crouch: 9, lean: 7, fx: 13, fy: -14, sa: 0.25, bx: -8, by: -15, ffx: 13, fbx: -11 }),
    guard: form({ weapon: "katana", crouch: 5, lean: -4, fx: 13, fy: -29, sa: -1.68, bx: 11, by: -26, ffx: 11, fbx: -9 }),
    hurt: form({ weapon: "katana", crouch: 6, lean: -8, hx: -2, fx: -5, fy: -33, sa: -2.5, bx: 6, by: -18, ffx: 6, fbx: -12 }),
    finalSlash: form({ weapon: "katana", crouch: 7, lean: 10, fx: 21, fy: -23, sa: -0.18, bx: -12, by: -22, ffx: 15, fbx: -13, toeB: true }),
    finish: form({ weapon: "katana", crouch: 7, lean: 6, fx: 18, fy: -19, sa: 0.35, bx: -10, by: -20, ffx: 14, fbx: -12 }),
    sheathe: form({ weapon: "katana", crouch: 2, lean: 1, fx: 4, fy: -18, sa: 2.75, bx: 9, by: -19, ffx: 7, fbx: -7 }),
    reaperIdle: form({ weapon: "reaperScythe", crouch: 3, lean: 2, fx: 11, fy: -22, sa: -1.48, bx: 7, by: -18, ffx: 8, fbx: -8 }),
    frozen: form({ weapon: "reaperScythe", crouch: 5, lean: -5, fx: 8, fy: -28, sa: -1.9, bx: 6, by: -24, ffx: 8, fbx: -9 }),
    burstOut: form({ weapon: "reaperScythe", crouch: 4, lean: 5, fx: 16, fy: -31, sa: -0.75, bx: -10, by: -26, ffx: 12, fbx: -11 }),
    signalRaise: form({ weapon: "reaperScythe", crouch: 2, lean: -2, fx: -6, fy: -22, sa: -1.8, bx: 12, by: -40, armsFront: true, ffx: 9, fbx: -9 }),
    summonCast: form({ weapon: "reaperScythe", two: true, crouch: 4, lean: -3, fx: 8, fy: -35, sa: -1.52, ffx: 10, fbx: -10 }),
    stompSlam: form({ weapon: "reaperScythe", two: true, crouch: 9, lean: 8, fx: 15, fy: -13, sa: 1.15, ffx: 13, fbx: -11 }),
    finalReap: form({ weapon: "reaperScythe", two: true, crouch: 7, lean: 9, fx: 20, fy: -24, sa: 0.15, ffx: 15, fbx: -13, toeB: true }),
    kneel: form({ weapon: "reaperScythe", crouch: 12, lean: 7, hx: 2, hy: 2, fx: 11, fy: -14, sa: -1.56, bx: 6, by: -14, ffx: 10, fbx: -9 })
  };
  var ARCHER_REST = form({ weapon: "bow", crouch: 3, lean: 2, fx: 12, fy: -20, sa: -0.25, bx: 5, by: -18, ffx: 8, fbx: -8 });
  var ARCHER_AIM = form({ weapon: "bow", crouch: 4, lean: 4, fx: 17, fy: -25, sa: 0.34, bx: 9, by: -26, nocked: true, ffx: 11, fbx: -9 });
  var ARCHER_DRAW = form({ weapon: "bow", crouch: 5, lean: 2, fx: 17, fy: -25, sa: 0.36, bx: -3, by: -29, nocked: true, pull: true, ffx: 11, fbx: -9 });
  var ARCHER_LOOSE = form({ weapon: "bow", crouch: 4, lean: 5, fx: 18, fy: -25, sa: 0.36, bx: -9, by: -31, nocked: false, pull: false, ffx: 11, fbx: -9 });
  var clamp012 = (x) => Math.max(0, Math.min(1, x));
  function sampleFighterTrack(track, t) {
    const pts = track.positions;
    if (t <= pts[0][0]) return { x: pts[0][1], y: pts[0][2], face: pts[0][3], vx: 0 };
    for (let i = 1; i < pts.length; i++) {
      const [t0, x0, y0, f0] = pts[i - 1];
      const [t1, x1, y1, f1] = pts[i];
      if (t <= t1) {
        const dt = Math.max(1e-5, t1 - t0);
        const u = clamp012((t - t0) / dt);
        const s = u * u * (3 - 2 * u);
        return {
          x: x0 + (x1 - x0) * s,
          y: y0 + (y1 - y0) * s,
          face: u > 0.99 ? f1 : f0,
          vx: (x1 - x0) / dt
        };
      }
    }
    const last = pts[pts.length - 1];
    return { x: last[1], y: last[2], face: last[3], vx: 0 };
  }
  function isInRanges(ranges, t) {
    if (!ranges) return false;
    return ranges.some(([a, b]) => t >= a && t < b);
  }
  function resolveFighterPose(who, track, t) {
    const defaultWeapon = track.weapon;
    const neutral = who === "shimoha" ? POSES.ready : POSES.reaperIdle;
    const breath = Math.sin(t * 5.2 + (who === "yuuen" ? 1.4 : 0)) * 1;
    const act15 = track.actions.find(([a, b]) => t >= a && t < b);
    let q;
    if (!act15) {
      q = { ...neutral, crouch: neutral.crouch + breath, hy: breath * 0.35 };
    } else {
      const [a, b, kind, mark2] = act15;
      if (MOVE_MODS[kind]?.act?.poses) {
        q = { ...poseAt(MOVE_MODS[kind].act.poses, t - mark2) };
        q.weapon = defaultWeapon;
      } else {
        q = { ...POSES[kind] || neutral };
        q.weapon = defaultWeapon;
        if (kind === "hurt") {
          q.lean -= 1.6 * Math.sin((t - a) * 18);
          q.hx = -2 + Math.sin((t - a) * 14);
        } else if (kind === "frozen") {
          q.lean += Math.sin(t * 40) * 0.35;
        } else if (kind === "backflip") {
          const u = clamp012((t - a) / Math.max(0.05, b - a));
          q.yaw = u * Math.PI * 2;
        } else if (kind === "sheathe") {
          const u = clamp012((t - mark2) / 0.35);
          q = lerpPose(POSES.finish, POSES.sheathe, u);
          q.weapon = defaultWeapon;
        }
      }
      const fadeIn = clamp012((t - a) / 0.085);
      const holdEnd = ["kneel", "finish", "sheathe", "iaido", "frostPlant", "frozen", "summonCast", "holyRaise"].includes(kind);
      const fadeOut = holdEnd ? 1 : clamp012((b - t) / 0.09);
      const k = Math.min(fadeIn, fadeOut);
      if (k < 0.999) {
        const blended = lerpPose(neutral, q, k);
        blended.weapon = k > 0.35 ? q.weapon : neutral.weapon;
        q = blended;
      }
    }
    const tr = sampleFighterTrack(track, t);
    const speed = Math.abs(tr.vx);
    if (tr.y < -8) {
      const lift2 = clamp012((-tr.y - 6) / 28);
      q.y = -10;
      q.ffy = (q.ffy ?? 0) - 5 * lift2;
      q.fby = (q.fby ?? 0) - 8 * lift2;
      q.ffx = (q.ffx ?? 7) + 3 * lift2;
      q.fbx = (q.fbx ?? -7) - 3 * lift2;
    } else if (speed > 26 && speed < 260 && (!act15 || ["ready", "reaperIdle", "dash"].includes(act15[2]))) {
      const phase = Math.sin(t * 23 + (who === "yuuen" ? 1.1 : 0));
      const stride = Math.min(1, speed / 95);
      q.ffx = (q.ffx ?? 7) + 7 * phase * stride;
      q.fbx = (q.fbx ?? -7) - 6 * phase * stride;
      q.ffy = (q.ffy ?? 0) - Math.max(0, phase) * 2.5 * stride;
      q.fby = (q.fby ?? 0) + Math.min(0, phase) * 2.5 * stride;
      q.crouch = (q.crouch ?? 3) + Math.abs(phase) * stride;
    }
    return { pose: q, track: tr };
  }
  function resolveArcherState(arch, t, secondOffset) {
    const { enterT, drawT, fireT, exitT } = arch;
    const fire2T = fireT + secondOffset;
    if (t < enterT - 0.12 || t > exitT + 0.35) return null;
    let alpha = 1;
    let dx = 0;
    let pose2 = ARCHER_REST;
    if (t < enterT + 0.32) {
      const u = clamp012((t - (enterT - 0.12)) / 0.44);
      alpha = clamp012(u * 1.4);
      dx = -16 * (1 - u);
      const step = Math.sin(u * Math.PI * 3);
      pose2 = { ...ARCHER_REST, ffx: 8 + step * 5, fbx: -8 - step * 5, crouch: 3 + Math.abs(step) };
    } else if (t > exitT) {
      const u = clamp012((t - exitT) / 0.35);
      alpha = 1 - u;
      dx = -16 * u;
      pose2 = ARCHER_REST;
    } else if (t < drawT) {
      const u = clamp012((t - (enterT + 0.32)) / Math.max(0.05, drawT - (enterT + 0.32)));
      pose2 = lerpPose(ARCHER_REST, ARCHER_AIM, u);
      pose2.weapon = "bow";
      pose2.nocked = u > 0.35;
    } else if (t < fireT) {
      const u = clamp012((t - drawT) / Math.max(0.05, fireT - drawT));
      pose2 = lerpPose(ARCHER_AIM, ARCHER_DRAW, Math.min(1, u * 1.4));
      pose2.weapon = "bow";
      pose2.nocked = true;
      pose2.pull = u > 0.2;
    } else if (t < fireT + 0.16) {
      pose2 = ARCHER_LOOSE;
    } else if (t < fire2T) {
      const u = clamp012((t - (fireT + 0.16)) / Math.max(0.05, fire2T - (fireT + 0.16)));
      pose2 = lerpPose(ARCHER_AIM, ARCHER_DRAW, u);
      pose2.weapon = "bow";
      pose2.nocked = true;
      pose2.pull = u > 0.25;
    } else if (t < fire2T + 0.24) {
      pose2 = ARCHER_LOOSE;
    } else {
      const u = clamp012((t - (fire2T + 0.24)) / 0.28);
      pose2 = lerpPose(ARCHER_LOOSE, ARCHER_REST, u);
      pose2.weapon = "bow";
    }
    return { x: arch.x + dx, y: arch.y, alpha, pose: pose2 };
  }
  function drawCharacterToBuffer(bufC, bufL, W3, H, who, pose2, worldX, worldY, face, t, vx, opts = {}) {
    const {
      ghostAlpha = 1,
      ghostTint = null,
      frozen = false,
      warmLight = 0,
      scale: scale2 = 1,
      hitFlash = 0,
      guardFlash = 0,
      dimMul = 1,
      rimLight = null
    } = opts;
    const s = SKINS2[who];
    const body = posed(pose2);
    const jt = skeleton(pose2).joints;
    const baseX = Math.round(worldX);
    const baseY = Math.round(worldY);
    const collectRim = !ghostTint && ghostAlpha >= 0.95 && (rimLight && rimLight.strength > 0.04 || guardFlash > 0.05);
    const rimPts = collectRim ? [] : null;
    const rimMask = collectRim ? /* @__PURE__ */ new Set() : null;
    function plotPx(lx, ly, u32, addGlow = null) {
      const sx = face === -1 ? -lx : lx;
      const wx = baseX + Math.round(sx * scale2);
      const wy = baseY + Math.round(ly * scale2);
      if (wx < 0 || wx >= W3 || wy < 0 || wy >= H) return;
      const idx = wy * W3 + wx;
      if (collectRim && !rimMask.has(idx)) {
        rimMask.add(idx);
        rimPts.push(wx, wy, idx);
      }
      let r = u32 & 255;
      let g = u32 >>> 8 & 255;
      let b = u32 >>> 16 & 255;
      if (frozen) {
        r = Math.round(r * 0.34 + 145 * 0.66);
        g = Math.round(g * 0.4 + 232 * 0.6);
        b = Math.round(b * 0.44 + 255 * 0.56);
      }
      if (warmLight > 0.01) {
        r = Math.min(255, Math.round(r + 65 * warmLight));
        g = Math.min(255, Math.round(g + 32 * warmLight));
        b = Math.min(255, Math.round(b + 10 * warmLight));
      }
      if (hitFlash > 0.01) {
        const lum = r * 0.3 + g * 0.59 + b * 0.11;
        const k = lum < 28 ? hitFlash * 0.52 : hitFlash * 0.94;
        r = Math.min(255, Math.round(r * (1 - k) + 255 * k));
        g = Math.min(255, Math.round(g * (1 - k) + 252 * k));
        b = Math.min(255, Math.round(b * (1 - k) + 245 * k));
      }
      if (guardFlash > 0.01) {
        const k = guardFlash * 0.58;
        r = Math.min(255, Math.round(r * (1 - k) + 175 * k));
        g = Math.min(255, Math.round(g * (1 - k) + 242 * k));
        b = Math.min(255, Math.round(b * (1 - k) + 255 * k));
      }
      if (dimMul < 0.999) {
        r = Math.round(r * dimMul);
        g = Math.round(g * dimMul);
        b = Math.round(b * dimMul);
      }
      if (ghostTint) {
        r = Math.round(r * 0.25 + ghostTint[0] * 0.75);
        g = Math.round(g * 0.25 + ghostTint[1] * 0.75);
        b = Math.round(b * 0.25 + ghostTint[2] * 0.75);
      }
      if (ghostAlpha >= 0.999) {
        bufC[idx] = 255 << 24 | b << 16 | g << 8 | r;
      } else {
        const dst = bufC[idx];
        const dr = dst & 255;
        const dg = dst >>> 8 & 255;
        const db = dst >>> 16 & 255;
        bufC[idx] = 255 << 24 | Math.round(db * (1 - ghostAlpha) + b * ghostAlpha) << 16 | Math.round(dg * (1 - ghostAlpha) + g * ghostAlpha) << 8 | Math.round(dr * (1 - ghostAlpha) + r * ghostAlpha);
      }
      if (addGlow && ghostAlpha > 0.4) {
        const k = ghostAlpha * addGlow[3] * dimMul;
        bufL[idx * 3] += addGlow[0] * k;
        bufL[idx * 3 + 1] += addGlow[1] * k;
        bufL[idx * 3 + 2] += addGlow[2] * k;
      }
      if (hitFlash > 0.25 && ghostAlpha > 0.9) {
        bufL[idx * 3] += 110 * hitFlash;
        bufL[idx * 3 + 1] += 105 * hitFlash;
        bufL[idx * 3 + 2] += 95 * hitFlash;
      }
    }
    function fillPoly(points, colorStr, addGlow = null) {
      const col = rgbU32(colorStr);
      const p = points.map(([x, y]) => [Math.round(x), Math.round(y)]);
      let minY = 1e9;
      let maxY = -1e9;
      for (const [, y] of p) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      for (let y = minY; y <= maxY; y++) {
        const xs = [];
        for (let j = 0; j < p.length; j++) {
          const [x1, y1] = p[j];
          const [x2, y2] = p[(j + 1) % p.length];
          if (y1 <= y && y2 > y || y2 <= y && y1 > y) {
            xs.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
          }
        }
        xs.sort((a, b) => a - b);
        for (let z = 0; z + 1 < xs.length; z += 2) {
          for (let x = Math.ceil(xs[z]); x <= Math.floor(xs[z + 1]); x++) {
            plotPx(x, y, col, addGlow);
          }
        }
      }
    }
    const [nx, ny] = jt.neck;
    const [px, py] = jt.pelvis;
    const [cx, cy] = jt.chest;
    const relSpeed = Math.max(-14, Math.min(18, -vx * face * 0.08));
    const wave1 = Math.sin(t * 13 + (who === "yuuen" ? 2.1 : who === "archer" ? worldX * 0.1 : 0)) * 2.2;
    const wave2 = Math.cos(t * 9 + (who === "yuuen" ? 0.8 : worldX * 0.07)) * 2.6;
    const wind = 5.5 + Math.max(0, relSpeed);
    if (who === "shimoha") {
      const scarf = [
        [nx + 1, ny - 2],
        [nx - 5, ny - 3],
        [nx - 11 - wind * 0.35, ny - 2 + wave1],
        [nx - 19 - wind * 0.72, ny - 5 + wave2],
        [nx - 25 - wind, ny - 3 + wave1],
        [nx - 20 - wind * 0.72, ny + 2 + wave2],
        [nx - 13 - wind * 0.35, ny + 3 + wave1],
        [nx - 6, ny + 2],
        [nx + 1, ny + 2]
      ];
      fillPoly(scarf, s.scarfInk);
      fillPoly(scarf.map(([x, y], i) => [x + (i === 4 ? 2 : 0), y + (i < 5 ? 0.6 : -0.6)]), s.scarfMid);
      fillPoly(
        [
          [nx - 2, ny - 2],
          [nx - 10 - wind * 0.3, ny - 1 + wave1],
          [nx - 17 - wind * 0.6, ny - 4 + wave2],
          [nx - 13 - wind * 0.4, ny + wave1],
          [nx - 6, ny + 1]
        ],
        s.scarfHi,
        [70, 215, 255, 0.18]
      );
    } else if (who === "yuuen") {
      const cape = [
        [nx - 1, ny - 2],
        [nx - 7, ny + 2],
        [px - 10 - wind * 0.4, py + 5 + wave1 * 0.6],
        [px - 19 - wind * 0.82, py + 11 + wave2],
        [px - 12 - wind * 0.55, py + 13 + wave1],
        [px - 6 - wind * 0.25, py + 9 + wave2 * 0.4],
        [px - 2, py + 5],
        [nx + 2, ny - 1]
      ];
      fillPoly(cape, s.capeInk);
      fillPoly(cape.map(([x, y], i) => [x + (i === 3 ? 2 : 0), y + (i < 4 ? 0.7 : -0.7)]), s.capeMid);
      fillPoly(
        [
          [px - 10 - wind * 0.4, py + 7 + wave1 * 0.6],
          [px - 18 - wind * 0.8, py + 11 + wave2],
          [px - 12 - wind * 0.55, py + 12 + wave1],
          [px - 6 - wind * 0.25, py + 8 + wave2 * 0.4]
        ],
        s.capeTrim,
        [255, 48, 118, 0.22]
      );
    } else {
      const cape = [
        [nx - 1, ny - 1],
        [nx - 8, ny + 3 + wave1 * 0.4],
        [px - 11, py + 4 + wave2 * 0.5],
        [px - 5, py + 5 + wave1 * 0.3],
        [px, py + 1]
      ];
      fillPoly(cape, s.capeInk);
      fillPoly(cape.map(([x, y], i) => [x + (i === 2 ? 1.5 : 0), y + (i < 3 ? 0.6 : -0.6)]), s.capeMid);
      fillPoly([[nx - 7, ny + 3 + wave1 * 0.4], [px - 10, py + 4 + wave2 * 0.5], [px - 6, py + 4]], s.capeTrim);
    }
    for (let i = 0; i < body.n; i++) {
      const raw = body.color[i] >>> 0;
      const key = DUMMY_KEYS[raw];
      const src = body.src[i];
      let colU32;
      let glow = null;
      if (body.ink[i] || key === "k") {
        colU32 = rgbU32(s.ink);
      } else if (key !== void 0) {
        const ry = Math.floor(src / 24);
        const rx = src % 24;
        const shades = ry > 20 ? s.legs : ry > 14 ? s.cloth : rx < 8 || rx > 16 ? s.plate : s.cloth;
        colU32 = key === "m" ? rgbU32(s.glow) : rgbU32(shades[SHADE_IDX[key] ?? 2]);
        if (key === "m") glow = [...s.glowRgb, 0.42];
      } else {
        colU32 = raw;
        if (raw === KCOL.bladeHi || raw === KCOL.bladeEdge) glow = [105, 232, 255, 0.38];
        else if (raw === KCOL.scyEdgeHi || raw === KCOL.scyEdge) glow = [255, 50, 128, 0.42];
      }
      plotPx(body.xs[i], body.ys[i], colU32, glow);
    }
    const [hx, hy] = jt.head;
    const headRows = s.head;
    const hOx = Math.round(hx) - Math.floor(headRows[0].length / 2);
    const hOy = Math.round(hy) - Math.floor(headRows.length / 2) - (who === "archer" ? 2 : 1);
    const eyeIdx = who === "archer" ? 6 : 7;
    for (let y = 0; y < headRows.length; y++) {
      const row = headRows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === ".") continue;
        const ci = Number(ch);
        plotPx(hOx + x, hOy + y, rgbU32(s.headPal[ci]), ci === eyeIdx ? [...s.glowRgb, 0.85] : null);
      }
    }
    if (who !== "archer") {
      const [shx, shy] = jt.shoulderN;
      fillPoly(
        [
          [shx - 4, shy - 2],
          [shx + 1, shy - 4],
          [shx + 4, shy - 1],
          [shx + 3, shy + 2],
          [shx - 3, shy + 3],
          [shx - 5, shy + 1]
        ],
        s.plate[2]
      );
      for (let j = -3; j <= 1; j++) plotPx(shx + j, shy - 2, rgbU32(s.plate[0]));
      for (let k = -4; k <= 3; k++) plotPx(px + k, py - 1, rgbU32(k === 0 || k === 1 ? s.glow : s.plate[3]));
      plotPx(cx + 1, cy - 1, rgbU32(s.glow), [...s.glowRgb, 0.4]);
    }
    if (collectRim && rimPts.length > 0) {
      for (let i = 0; i < rimPts.length; i += 3) {
        const wx = rimPts[i];
        const wy = rimPts[i + 1];
        const idx = rimPts[i + 2];
        if (guardFlash > 0.05) {
          const isEdge = !rimMask.has(wy * W3 + (wx - 1)) || !rimMask.has(wy * W3 + (wx + 1)) || !rimMask.has((wy - 1) * W3 + wx);
          if (isEdge) {
            const dst = bufC[idx];
            const k = Math.min(0.88, guardFlash * 0.92);
            const nr = Math.min(255, Math.round((dst & 255) * (1 - k) + 195 * k));
            const ng = Math.min(255, Math.round((dst >>> 8 & 255) * (1 - k) + 248 * k));
            const nb = Math.min(255, Math.round((dst >>> 16 & 255) * (1 - k) + 255 * k));
            bufC[idx] = 255 << 24 | nb << 16 | ng << 8 | nr;
            bufL[idx * 3] += 130 * k;
            bufL[idx * 3 + 1] += 230 * k;
            bufL[idx * 3 + 2] += 255 * k;
          }
        }
        if (rimLight && rimLight.strength > 0.04) {
          const dir = rimLight.dir;
          const hitSide = dir === 0 ? !rimMask.has((wy - 1) * W3 + wx) : !rimMask.has(wy * W3 + (wx + dir)) || !rimMask.has((wy - 1) * W3 + wx);
          if (hitSide) {
            const dst = bufC[idx];
            const k = Math.min(0.76, rimLight.strength * 0.72) * dimMul;
            const [rr, rg, rb] = rimLight.rgb;
            const nr = Math.min(255, Math.round((dst & 255) * (1 - k) + rr * k));
            const ng = Math.min(255, Math.round((dst >>> 8 & 255) * (1 - k) + rg * k));
            const nb = Math.min(255, Math.round((dst >>> 16 & 255) * (1 - k) + rb * k));
            bufC[idx] = 255 << 24 | nb << 16 | ng << 8 | nr;
            bufL[idx * 3] += rr * k * 0.55;
            bufL[idx * 3 + 1] += rg * k * 0.55;
            bufL[idx * 3 + 2] += rb * k * 0.55;
          }
        }
      }
    }
  }

  // deliverables/小红书独立动效源码-20261119/work/pixelduel24/build/engine_browser.mjs
  var SW2 = 576;
  var SH2 = 432;
  var VW = 384;
  var VH = 288;
  var FLOOR_Y = 392;
  var INTRO_DUR = 2.5;
  var FPS2 = 60;
  var TOTAL_DUR = 35.5;
  var movie = null;
  var STAGES = null;
  var PUDDLES = null;
  var MOVE_TITLES = [];
  var BADGES = {};
  var LAVA_PIXELS = null;
  function computeLavaPixels() {
    const buf = STAGES.C;
    const xs = [];
    const ys = [];
    const rs = [];
    const gs = [];
    const bs = [];
    for (let y = 232; y <= 354; y++) {
      for (let x = 160; x <= 424; x++) {
        const q = (y * SW2 + x) * 4;
        const r = buf[q];
        const g = buf[q + 1];
        const b = buf[q + 2];
        if (r > 175 && r > b * 2.2 && g > 40) {
          xs.push(x);
          ys.push(y);
          rs.push(r);
          gs.push(g);
          bs.push(b);
        }
      }
    }
    return {
      n: xs.length,
      x: new Int16Array(xs),
      y: new Int16Array(ys),
      r: new Uint8Array(rs),
      g: new Uint8Array(gs),
      b: new Uint8Array(bs)
    };
  }
  var AMBIENT = (() => {
    const R4 = new Rng(20261130);
    const leaves = Array.from({ length: 22 }, () => ({
      x0: R4.range(0, SW2),
      y0: R4.range(0, FLOOR_Y),
      vx: R4.range(-26, -12),
      vy: R4.range(14, 28),
      phase: R4.range(0, 6.28),
      col: R4.range(0, 1) > 0.45 ? [218, 66, 38] : [242, 168, 48]
    }));
    const snow = Array.from({ length: 38 }, () => ({
      x0: R4.range(0, SW2),
      y0: R4.range(0, FLOOR_Y),
      vx: R4.range(-14, -4),
      vy: R4.range(16, 36),
      phase: R4.range(0, 6.28),
      big: R4.range(0, 1) > 0.72
    }));
    const embers = Array.from({ length: 28 }, () => ({
      x0: R4.range(30, SW2 - 30),
      y0: R4.range(60, FLOOR_Y),
      vx: R4.range(-10, 10),
      vy: R4.range(-30, -14),
      phase: R4.range(0, 6.28),
      bright: R4.range(0.65, 1)
    }));
    return { leaves, snow, embers };
  })();
  var PAL_ICE = ["#0c1c3d", "#163973", "#2368b8", "#3da6e8", "#7ce0ff", "#c9f8ff", "#eefeff", "#ffffff"];
  var PAL_SHADOW = ["#090412", "#1f0b2e", "#4d1348", "#961959", "#db2b6f", "#ff6da3", "#ffc7df", "#ffffff"];
  var PAL_FIREWORK = ["#380918", "#8a1632", "#d92b48", "#ff6240", "#ffb84d", "#fff0a8", "#ffffff"];
  var PAL_FIREWORK_CORE = ["#4a2006", "#944a0c", "#e08b1c", "#ffc845", "#fff2a6", "#fffbe0", "#ffffff"];
  var PAL_VOLT = ["#140c38", "#2a1c75", "#4b3ec4", "#6b8cff", "#9ce6ff", "#e0fbff", "#ffffff"];
  var PAL_FIRE = ["#2e0806", "#7a190c", "#c93812", "#ff6e1c", "#ffb638", "#fff09e", "#ffffff"];
  var PAL_WATER = ["#091e3a", "#144478", "#2275b8", "#44b4ea", "#8ce8ff", "#dcfaff", "#ffffff"];
  var PAL_HOLY_ICE = ["#182d59", "#2e65b3", "#5ec0f5", "#b5f0ff", "#fff4c2", "#ffffff"];
  var PAL_CLASH = ["#1a3154", "#4094d8", "#99eeff", "#ff9e3d", "#fff0b0", "#ffffff"];
  var PAL_ECLIPSE_SHATTER = ["#1f0b2e", "#70185a", "#db3888", "#b8e8ff", "#fff8d4", "#ffffff"];
  var FX_CATALOG = {
    scytheReap: ["melee/scythe-reap", 0.95, { palette: PAL_SHADOW, seed: 13 }],
    swordSlashIce: ["melee/sword-slash", 0.72, { palette: PAL_ICE, sparks: ["#ffffff", "#bdf7ff", "#62d4ff", "#2b88d8"], seed: 21 }],
    doubleSlashIce: ["melee/double-slash", 0.78, { palette: PAL_ICE, sparks: ["#ffffff", "#c7f8ff", "#65d6ff", "#2b88d8"], seed: 22 }],
    uppercutIce: ["melee/uppercut", 0.75, { palette: PAL_ICE, sparks: ["#ffffff", "#c7f8ff", "#65d6ff", "#2b88d8"], seed: 23 }],
    spinSlashShadow: ["melee/spin-slash", 0.76, { palette: PAL_SHADOW, sparks: ["#fff0b8", "#ff80a8", "#e02868", "#8a1242"], seed: 24 }],
    thrustIce: ["melee/thrust", 0.56, { palette: PAL_ICE, sparks: ["#ffffff", "#b8f6ff", "#58ceff"], seed: 25 }],
    heavyCleaveShadow: ["melee/heavy-cleave", 1.45, { palette: PAL_SHADOW, stone: "#49526b", seed: 26 }],
    spearSweepShadow: ["melee/spear-sweep", 1.05, { palette: PAL_SHADOW, sparks: ["#fff0b8", "#ff709e", "#d62464"], stone: "#4b3b44", seed: 27 }],
    parry: ["impacts/parry", 0.8, { seed: 31 }],
    shieldIce: ["impacts/shield-block", 0.78, { palette: PAL_ICE, sparks: ["#ffffff", "#c2f7ff", "#62d4ff", "#2a7ec4"], seed: 32 }],
    hitSpark: ["impacts/hit-spark", 0.48, { height: 0, seed: 33 }],
    critHit: ["impacts/crit-hit", 0.85, { height: 0, seed: 34 }],
    heavyLanding: ["impacts/heavy-landing", 0.95, { stone: "#4c5268", seed: 35 }],
    groundSlam: ["impacts/ground-slam", 1.75, { palette: PAL_ICE, stone: "#4a3d46", reach: 108, seed: 36 }],
    sheatheSpark: ["impacts/hit-spark", 0.48, { palette: PAL_ICE, height: 0, seed: 40 }],
    frostNova: ["ice/frost-nova", 1.45, { palette: PAL_ICE, reach: 120, seed: 53 }],
    iceSpikes: ["ice/ice-spikes", 2.45, { palette: PAL_ICE, reach: 180, height: 52, seed: 54 }],
    earthSpike: ["nature/earth-spike", 2.45, { glow: PAL_FIRE, height: 68, seed: 55 }],
    lightningCharge: ["lightning/charge-up", 1.45, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 61 }],
    stormCloud: ["lightning/storm-cloud", 2.4, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 62, _cloudOnly: true }],
    lightningStrike: ["lightning/lightning-strike", 1.85, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 63 }],
    thunderclap: ["lightning/thunderclap", 1.3, { palette: PAL_VOLT, sparks: PAL_VOLT, reach: 96, seed: 64 }],
    fireworkRocket: ["explosions/firework-rocket", 3, { palette: PAL_FIREWORK_CORE, tips: PAL_FIREWORK, seed: 81 }],
    fireworkBurst: ["explosions/firework-burst", 2.85, { palette: PAL_FIREWORK, core: PAL_FIREWORK_CORE, seed: 82 }],
    arrow: ["projectiles/arrow", 0.6, { palette: ["#7a1528", "#d92b4b", "#ff8aa3", "#ffffff"], wind: "#ffe2c2", seed: 83 }],
    magicCircleFire: ["arcane/magic-circle-cast", 2.25, { palette: PAL_FIRE, seed: 91, _topFade: 36 }],
    meteor: ["fire/meteor", 2.5, { palette: PAL_FIRE, stone: "#544a58", seed: 92 }],
    flamePillar: ["fire/flame-pillar", 3.05, { palette: PAL_FIRE, stone: "#4c3630", height: 156, seed: 93 }],
    geyser: ["water/geyser", 2.5, { palette: PAL_WATER, height: 128, seed: 101 }],
    waveCrash: ["water/wave-crash", 2.45, { palette: PAL_WATER, seed: 102 }],
    implosionClash: ["explosions/implosion", 1.45, { palette: PAL_CLASH, seed: 103 }],
    eclipse: ["shadow/eclipse", 2.6, { palette: PAL_SHADOW, seed: 111 }],
    eclipseShatter: ["explosions/implosion", 1.45, { palette: PAL_ECLIPSE_SHATTER, seed: 114 }],
    shadowTendrils: ["shadow/shadow-tendrils", 2.25, { palette: PAL_SHADOW, seed: 112 }],
    holyPillar: ["holy/holy-pillar", 2.95, { palette: PAL_HOLY_ICE, seed: 113, _topFade: 32 }],
    // —— 官方 PixelFX 背景活景小元素（喷泉 / 青蛙 / 蝴蝶 / 飞鸟 / 壁挂火把 / 蝙蝠 / 鬼火 / 三脚火盆） ——
    fountain: ["water/fountain", 2, { seed: 3, _ambientLoop: true }],
    frog: ["critters/frog", 2.6, { seed: 1, _ambientLoop: true }],
    butterfly: ["critters/butterfly", 3.2, { seed: 5, _ambientLoop: true }],
    butterflyWarm: [
      "critters/butterfly",
      3.2,
      {
        palette: ["#240a06", "#661d0e", "#ad3612", "#e8681c", "#ffa638", "#ffe088", "#fff8d4"],
        spots: ["#1e0c26", "#742882", "#d468c8", "#ffe4ff"],
        seed: 19,
        _ambientLoop: true
      }
    ],
    bird: ["critters/bird", 2.4, { seed: 1, _ambientLoop: true }],
    torch: ["fire/torch", 2, { seed: 7, _ambientLoop: true }],
    bat: ["critters/bat", 2.4, { seed: 9, _ambientLoop: true }],
    wispIce: ["critters/wisp", 3.2, { seed: 11, _ambientLoop: true }],
    wispFire: [
      "critters/wisp",
      3.2,
      {
        palette: ["#280908", "#681a0e", "#b53412", "#f0681e", "#ffa836", "#ffe48a", "#fffbe0"],
        hover: 26,
        seed: 14,
        _ambientLoop: true
      }
    ],
    brazier: ["fire/brazier", 3, { seed: 8, _ambientLoop: true }]
  };
  var BAKED_FX = {};
  var GLOW_PAD = 48;
  async function bakeAllEffects(onProgress) {
    const entries = Object.entries(FX_CATALOG);
    let doneCnt = 0;
    const t0 = Date.now();
    const fps = movie.fxFps || 30;
    for (const [key, [id, dur, rawOpts]] of entries) {
      const { _cloudOnly, _topFade, _ambientLoop, ...opts } = rawOpts;
      const mod = FX_MODULES[id];
      if (!mod) throw new Error("Missing PixelFX module: " + id);
      const meta43 = mod.meta;
      const [mw, mh] = meta43.size;
      const [mox, moy] = meta43.origin;
      const pad = key === "arrow" ? 8 : GLOW_PAD;
      const w = mw + pad * 2;
      const h = mh + pad * 2;
      const ox = mox + pad;
      const oy = moy + pad;
      const n = Math.max(1, Math.ceil(dur * fps));
      const frame2 = createFrame(w, h);
      const fx = createFx(mod, { x: ox, y: oy, ...opts });
      if (_ambientLoop || meta43.loop) {
        for (let warm = 0; warm < n; warm++) fx.update(1 / fps);
      }
      const frames = new Array(n);
      const needsFull = key === "arrow" || movie.effects.some((e) => e.key === key && Math.abs((e.scale ?? 1) - 1) >= 0.01) || (movie.ambientProps || []).some((p) => p.key === key && Math.abs((p.scale ?? 1) - 1) >= 0.01);
      for (let i = 0; i < n; i++) {
        if (i > 0) fx.update(1 / fps);
        clearFrame(frame2);
        fx.draw(frame2);
        const light = frame2.light;
        const color = frame2.color;
        if (_cloudOnly) {
          const cutY = Math.max(0, oy - 86);
          color.fill(0, cutY * w);
          light.fill(0, cutY * w);
        }
        if (_topFade) {
          const yStart = pad;
          const yEnd = Math.min(h, pad + _topFade);
          for (let y = 0; y < yEnd; y++) {
            const k2 = y <= yStart ? 0 : (y - yStart) / _topFade;
            const rowOff = y * w;
            for (let x = 0; x < w; x++) {
              const p = rowOff + x;
              const c = color[p];
              if (c >>> 24 > 0) {
                const na = Math.round((c >>> 24 & 255) * k2);
                color[p] = na << 24 | c & 16777215;
              }
              const l = light[p] & 16777215;
              if (l) {
                const lr = Math.round((l & 255) * k2);
                const lg = Math.round((l >>> 8 & 255) * k2);
                const lb = Math.round((l >>> 16 & 255) * k2);
                light[p] = lb << 16 | lg << 8 | lr;
              }
            }
          }
        }
        if (pad >= 24) {
          const edge = 16;
          for (let y = 0; y < h; y++) {
            const fy = y < edge ? y / edge : y >= h - edge ? (h - 1 - y) / edge : 1;
            for (let x = 0; x < w; x++) {
              const fxk = x < edge ? x / edge : x >= w - edge ? (w - 1 - x) / edge : 1;
              const k2 = fy * fxk;
              if (k2 < 1) {
                const p = y * w + x;
                const l = light[p] & 16777215;
                if (l) {
                  const lr = Math.round((l & 255) * k2);
                  const lg = Math.round((l >>> 8 & 255) * k2);
                  const lb = Math.round((l >>> 16 & 255) * k2);
                  light[p] = lb << 16 | lg << 8 | lr;
                }
              }
            }
          }
        }
        let cnt = 0;
        const total = w * h;
        for (let p = 0; p < total; p++) {
          if (color[p] >>> 24 > 0 || (light[p] & 16777215) !== 0) cnt++;
        }
        const idxArr = new Uint32Array(cnt);
        const colArr = new Uint32Array(cnt);
        const lgtArr = new Uint32Array(cnt);
        let k = 0;
        for (let p = 0; p < total; p++) {
          const c = color[p];
          const l = light[p] & 16777215;
          if (c >>> 24 > 0 || l !== 0) {
            idxArr[k] = p;
            colArr[k] = c;
            lgtArr[k] = l;
            k++;
          }
        }
        frames[i] = needsFull ? { idx: idxArr, col: colArr, lgt: lgtArr, fullC: new Uint32Array(color), fullL: new Uint32Array(light) } : { idx: idxArr, col: colArr, lgt: lgtArr };
      }
      BAKED_FX[key] = { w, h, ox, oy, n, fps, loop: !!meta43.loop, frames };
      doneCnt++;
      if (onProgress) onProgress(doneCnt, entries.length);
      if (doneCnt % 4 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    console.log(`已预烘焙 ${Object.keys(BAKED_FX).length} 组防方框留白 PixelFX 特效（耗时 ${((Date.now() - t0) / 1e3).toFixed(2)}s）`);
  }
  function buildShatterGrid() {
    const R4 = new Rng(20261127);
    const Ix = VW * 0.44;
    const Iy = VH * 0.62;
    const NR = 14;
    const RINGS2 = [0, 22, 54, 102, 175, 290];
    const ang = Array.from({ length: NR }, (_, i) => (i + R4.range(-0.22, 0.22)) / NR * Math.PI * 2);
    const verts = ang.map(
      (a) => RINGS2.map((r, j) => {
        if (j === 0) return [Ix, Iy];
        const rr = r * R4.range(0.86, 1.14);
        const aa = a + R4.range(-0.06, 0.06);
        return [Ix + Math.cos(aa) * rr, Iy + Math.sin(aa) * rr];
      })
    );
    const crackLines = [];
    for (let i = 0; i < NR; i++) {
      for (let j = 0; j < RINGS2.length - 1; j++) {
        const A = verts[i][j];
        const B2 = verts[i][j + 1];
        const dist = Math.hypot(A[0] - Ix, A[1] - Iy);
        crackLines.push({ ax: A[0], ay: A[1], bx: B2[0], by: B2[1], t0: dist / 760 });
      }
      const i2 = (i + 1) % NR;
      for (let j = 1; j < RINGS2.length - 1; j++) {
        const A = verts[i][j];
        const B2 = verts[i2][j];
        const dist = Math.hypot(A[0] - Ix, A[1] - Iy);
        crackLines.push({ ax: A[0], ay: A[1], bx: B2[0], by: B2[1], t0: dist / 620 + 0.04 });
      }
    }
    const shards = [];
    for (let i = 0; i < NR; i++) {
      const i2 = (i + 1) % NR;
      for (let j = 0; j < RINGS2.length - 1; j++) {
        const poly = j === 0 ? [verts[i][0], verts[i][1], verts[i2][1]] : [verts[i][j], verts[i][j + 1], verts[i2][j + 1], verts[i2][j]];
        let cx = 0;
        let cy = 0;
        let minX = 1e9;
        let minY = 1e9;
        let maxX = -1e9;
        let maxY = -1e9;
        for (const [x, y] of poly) {
          cx += x / poly.length;
          cy += y / poly.length;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
        if (maxX < 0 || minX >= VW || maxY < 0 || minY >= VH) continue;
        const dx = cx - Ix;
        const dy = cy - Iy;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 130 + (1 - Math.min(1, d / 240)) * 200 + R4.range(-25, 45);
        shards.push({
          poly,
          cx,
          cy,
          minX: Math.max(0, Math.floor(minX)),
          maxX: Math.min(VW - 1, Math.ceil(maxX)),
          minY: Math.max(0, Math.floor(minY)),
          maxY: Math.min(VH - 1, Math.ceil(maxY)),
          vx: dx / d * speed + R4.range(-30, 30),
          vy: dy / d * speed - R4.range(40, 120),
          rotV: R4.range(-5.2, 5.2),
          delay: d / 280 * 0.12 + R4.range(0, 0.04)
        });
      }
    }
    const pointInPoly = (px, py, poly) => {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
          inside = !inside;
        }
      }
      return inside;
    };
    for (const sh of shards) {
      const xs = [];
      const ys = [];
      const edges2 = [];
      const maskW = sh.maxX - sh.minX + 1;
      const maskH = sh.maxY - sh.minY + 1;
      const mask = new Uint8Array(maskW * maskH);
      for (let y = sh.minY; y <= sh.maxY; y++) {
        for (let x = sh.minX; x <= sh.maxX; x++) {
          if (!pointInPoly(x + 0.5, y + 0.5, sh.poly)) continue;
          const isEdge = !pointInPoly(x - 0.5, y + 0.5, sh.poly) || !pointInPoly(x + 1.5, y + 0.5, sh.poly) || !pointInPoly(x + 0.5, y - 0.5, sh.poly) || !pointInPoly(x + 0.5, y + 1.5, sh.poly);
          xs.push(x);
          ys.push(y);
          edges2.push(isEdge ? 1 : 0);
          mask[(y - sh.minY) * maskW + (x - sh.minX)] = isEdge ? 2 : 1;
        }
      }
      sh.pxX = new Int16Array(xs);
      sh.pxY = new Int16Array(ys);
      sh.pxEdge = new Uint8Array(edges2);
      sh.maskW = maskW;
      sh.maskH = maskH;
      sh.mask = mask;
    }
    return { Ix, Iy, crackLines, shards };
  }
  var SHATTER2 = null;
  function buildBurnField() {
    const ox = VW * movie.burnTransition.originFrac[0];
    const oy = VH * movie.burnTransition.originFrac[1];
    const maxD = Math.hypot(Math.max(ox, VW - ox), Math.max(oy, VH - oy));
    const field = new Float32Array(VW * VH);
    const hash2 = (ix, iy) => {
      let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 20261127;
      n = Math.imul(n ^ n >>> 13, 1274126177);
      return ((n ^ n >>> 16) >>> 0) / 4294967296;
    };
    const vNoise = (x, y, cell) => {
      const gx = Math.floor(x / cell);
      const gy = Math.floor(y / cell);
      const fx = (x - gx * cell) / cell;
      const fy = (y - gy * cell) / cell;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = hash2(gx, gy);
      const b = hash2(gx + 1, gy);
      const c = hash2(gx, gy + 1);
      const d = hash2(gx + 1, gy + 1);
      return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    };
    for (let y = 0; y < VH; y++) {
      for (let x = 0; x < VW; x++) {
        const px = x & ~1;
        const py = y & ~1;
        const dist = Math.hypot(px - ox, py - oy) / maxD;
        const fbm = vNoise(px, py, 28) * 0.55 + vNoise(px, py, 12) * 0.3 + vNoise(px, py, 5) * 0.15;
        const lift2 = (VH - py) / VH * 0.08;
        field[y * VW + x] = dist * 0.72 + fbm * 0.34 - lift2;
      }
    }
    const R4 = new Rng(20261129);
    const sparks = Array.from({ length: 84 }, () => ({
      x: R4.range(12, VW - 12),
      y: R4.range(18, VH - 12),
      vx: R4.range(-26, 26),
      vy: R4.range(-95, -36),
      size: R4.range(0, 1) > 0.65 ? 2 : 1,
      phase: R4.range(0, 6.28)
    }));
    return { field, sparks };
  }
  var BURN = null;
  var PIXEL_FONT = {
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"],
    "7": ["111", "001", "010", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "111"],
    A: ["010", "101", "111", "101", "101"],
    B: ["110", "101", "110", "101", "110"],
    C: ["011", "100", "100", "100", "011"],
    D: ["110", "101", "101", "101", "110"],
    E: ["111", "100", "110", "100", "111"],
    F: ["111", "100", "110", "100", "100"],
    G: ["011", "100", "101", "101", "011"],
    H: ["101", "101", "111", "101", "101"],
    I: ["111", "010", "010", "010", "111"],
    K: ["101", "101", "110", "101", "101"],
    L: ["100", "100", "100", "100", "111"],
    M: ["101", "111", "101", "101", "101"],
    N: ["111", "101", "101", "101", "101"],
    O: ["111", "101", "101", "101", "111"],
    P: ["110", "101", "110", "100", "100"],
    R: ["110", "101", "110", "101", "101"],
    S: ["111", "100", "111", "001", "111"],
    T: ["111", "010", "010", "010", "010"],
    U: ["101", "101", "101", "101", "111"],
    W: ["101", "101", "101", "111", "101"],
    X: ["101", "101", "010", "101", "101"],
    Y: ["101", "101", "010", "010", "010"],
    "!": ["010", "010", "010", "000", "010"],
    ".": ["000", "000", "000", "000", "010"],
    " ": ["000", "000", "000", "000", "000"]
  };
  var clamp013 = (x) => Math.max(0, Math.min(1, x));
  var smoothStep = (u) => u * u * (3 - 2 * u);
  function sampleStepSeries(pts, t) {
    let val = pts[0][1];
    let lastHitT = -99;
    for (let i = 1; i < pts.length; i++) {
      if (t >= pts[i][0]) {
        if (pts[i][1] < val) lastHitT = pts[i][0];
        val = pts[i][1];
      } else break;
    }
    return { val, lastHitT };
  }
  function sampleLinearSeries(pts, t) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      if (t <= t1) {
        const u = clamp013((t - t0) / Math.max(1e-5, t1 - t0));
        return v0 + (v1 - v0) * u;
      }
    }
    return pts[pts.length - 1][1];
  }
  function getHudAlpha(t) {
    let a = 1;
    if (t < 0.35) a = Math.min(a, smoothStep(t / 0.35));
    for (const [r0, r1] of movie.hud.hideRanges) {
      const fade = 0.24;
      if (t >= r0 && t <= r1) return 0;
      if (t >= r0 - fade && t < r0) a = Math.min(a, 1 - smoothStep((t - (r0 - fade)) / fade));
      else if (t > r1 && t <= r1 + fade) a = Math.min(a, smoothStep((t - r1) / fade));
    }
    return a;
  }
  function drawArcadeHud(buf, t) {
    const hudA = getHudAlpha(t);
    if (hudA <= 0.01) return;
    const setPx = (x, y, r, g, b, a = 1) => {
      const px = Math.round(x);
      const py = Math.round(y);
      if (px < 0 || px >= VW || py < 0 || py >= VH) return;
      const al = a * hudA;
      if (al <= 0.01) return;
      const oi = (py * VW + px) * 4;
      const inv = 1 - al;
      buf[oi] = Math.round(buf[oi] * inv + r * al);
      buf[oi + 1] = Math.round(buf[oi + 1] * inv + g * al);
      buf[oi + 2] = Math.round(buf[oi + 2] * inv + b * al);
    };
    const fillRect = (x, y, w, h, r, g, b, a = 1) => {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) setPx(x + dx, y + dy, r, g, b, a);
      }
    };
    const drawText = (str, x0, y0, r, g, b, a = 1) => {
      let cx = x0;
      for (const ch of str) {
        const gl = PIXEL_FONT[ch];
        if (gl) {
          for (let gy = 0; gy < 5; gy++) {
            for (let gx = 0; gx < 3; gx++) {
              if (gl[gy][gx] === "1") {
                setPx(cx + gx + 1, y0 + gy + 1, 8, 10, 18, a * 0.85);
                setPx(cx + gx, y0 + gy, r, g, b, a);
              }
            }
          }
        }
        cx += 4;
      }
    };
    const shNow = sampleStepSeries(movie.hud.hp.shimoha, t);
    const shLag = sampleStepSeries(movie.hud.hp.shimoha, Math.max(0, t - 0.34)).val;
    const yuNow = sampleStepSeries(movie.hud.hp.yuuen, t);
    const yuLag = sampleStepSeries(movie.hud.hp.yuuen, Math.max(0, t - 0.34)).val;
    const shShake = t - shNow.lastHitT < 0.18 ? Math.round(Math.sin((t - shNow.lastHitT) * 90) * 1.4) : 0;
    const yuShake = t - yuNow.lastHitT < 0.18 ? Math.round(Math.sin((t - yuNow.lastHitT) * 90) * 1.4) : 0;
    const barW = 154;
    const barH = 6;
    const topY = 9;
    const lx = 14 + shShake;
    const ly = topY;
    fillRect(lx - 1, ly - 1, barW + 2, barH + 2, 10, 14, 24, 0.88);
    fillRect(lx, ly, barW, barH, 24, 30, 48, 0.72);
    const shLagW = Math.round(shLag / 100 * barW);
    const shNowW = Math.round(shNow.val / 100 * barW);
    if (shLagW > shNowW) {
      fillRect(lx + (barW - shLagW), ly, shLagW - shNowW, barH, 255, 196, 72, 0.92);
    }
    const shDanger = shNow.val <= 22 ? 0.5 + 0.5 * Math.sin(t * 20) : 0;
    for (let dy = 0; dy < barH; dy++) {
      const hi = dy === 0 ? 1.18 : dy === 1 ? 1.06 : dy === barH - 1 ? 0.68 : 0.92;
      const cr = Math.min(255, Math.round((86 + 150 * shDanger) * hi));
      const cg = Math.min(255, Math.round((214 - 110 * shDanger) * hi));
      const cb = Math.min(255, Math.round((255 - 125 * shDanger) * hi));
      fillRect(lx + (barW - shNowW), ly + dy, shNowW, 1, cr, cg, cb, 0.95);
    }
    fillRect(lx - 1, ly - 1, barW + 2, 1, 145, 228, 255, 0.65);
    drawText("SHIMOHA", lx, ly + barH + 3, 212, 246, 255, 0.92);
    const rx = VW - 14 - barW + yuShake;
    const ry = topY;
    fillRect(rx - 1, ry - 1, barW + 2, barH + 2, 14, 8, 22, 0.88);
    fillRect(rx, ry, barW, barH, 36, 18, 38, 0.72);
    const yuLagW = Math.round(yuLag / 100 * barW);
    const yuNowW = Math.round(yuNow.val / 100 * barW);
    if (yuLagW > yuNowW) {
      fillRect(rx + yuNowW, ry, yuLagW - yuNowW, barH, 255, 188, 66, 0.92);
    }
    const yuDanger = yuNow.val > 0 && yuNow.val <= 22 ? 0.5 + 0.5 * Math.sin(t * 20) : 0;
    for (let dy = 0; dy < barH; dy++) {
      const hi = dy === 0 ? 1.18 : dy === 1 ? 1.06 : dy === barH - 1 ? 0.68 : 0.92;
      const cr = Math.min(255, Math.round((245 + 10 * yuDanger) * hi));
      const cg = Math.min(255, Math.round((66 + 90 * yuDanger) * hi));
      const cb = Math.min(255, Math.round((132 - 60 * yuDanger) * hi));
      fillRect(rx, ry + dy, yuNowW, 1, cr, cg, cb, 0.95);
    }
    fillRect(rx - 1, ry - 1, barW + 2, 1, 255, 130, 178, 0.65);
    drawText("YUUEN", rx + barW - 20, ry + barH + 3, 255, 206, 226, 0.92);
    const cxBox = VW / 2 - 11;
    fillRect(cxBox, 6, 22, 12, 10, 12, 22, 0.9);
    fillRect(cxBox, 6, 22, 1, 255, 214, 118, 0.8);
    fillRect(cxBox, 17, 22, 1, 255, 214, 118, 0.5);
    if (t >= movie.hud.koAt) {
      const koFlash = 0.65 + 0.35 * Math.sin(t * 26);
      drawText("KO", cxBox + 7, 10, 255, Math.round(230 * koFlash + 25), 96, 1);
    } else {
      const secLeft = Math.max(0, 99 - Math.floor(t));
      drawText(String(secLeft).padStart(2, "0"), cxBox + 7, 10, 255, 232, 152, 0.96);
    }
    const mW = 104;
    const mH = 4;
    const mY = VH - 10;
    const shM = clamp013(sampleLinearSeries(movie.hud.meter.shimoha, t) / 100);
    const yuM = clamp013(sampleLinearSeries(movie.hud.meter.yuuen, t) / 100);
    const pulse = 0.55 + 0.45 * Math.sin(t * 22);
    fillRect(13, mY - 1, mW + 2, mH + 2, 8, 12, 22, 0.84);
    const shMW = Math.round(shM * mW);
    const shMax = shM >= 0.99;
    fillRect(14, mY, shMW, mH, shMax ? 255 : 88, shMax ? Math.round(220 + 35 * pulse) : 210, shMax ? Math.round(140 + 115 * pulse) : 255, 0.92);
    if (shMax) {
      fillRect(13, mY - 1, mW + 2, 1, 255, 245, 180, 0.92);
      drawText("MAX", 14 + mW + 4, mY - 1, 255, 238, 148, 0.95);
    }
    const rmX = VW - 14 - mW;
    fillRect(rmX - 1, mY - 1, mW + 2, mH + 2, 12, 8, 22, 0.84);
    const yuMW = Math.round(yuM * mW);
    const yuMax = yuM >= 0.99;
    fillRect(rmX + (mW - yuMW), mY, yuMW, mH, 255, yuMax ? Math.round(210 + 45 * pulse) : 82, yuMax ? Math.round(125 + 125 * pulse) : 148, 0.92);
    if (yuMax) {
      fillRect(rmX - 1, mY - 1, mW + 2, 1, 255, 240, 175, 0.92);
      drawText("MAX", rmX - 15, mY - 1, 255, 225, 138, 0.95);
    }
    for (const co of movie.callouts || []) {
      if (t < co.t || t > co.t + co.dur) continue;
      const dt = t - co.t;
      const u = dt / co.dur;
      const pop = dt < 0.08 ? smoothStep(dt / 0.08) : u > 0.78 ? 1 - smoothStep((u - 0.78) / 0.22) : 1;
      const slide = Math.round((1 - Math.min(1, dt / 0.08)) * 8);
      const tw = co.text.length * 4 - 1;
      const boxW = tw + 8;
      const bx = co.side === "center" ? Math.round(VW / 2 - boxW / 2) : co.side === "right" ? VW - 14 - boxW + slide : 14 - slide;
      const by = co.side === "center" ? 24 : 26;
      const [cr, cg, cb] = co.color;
      fillRect(bx, by, boxW, 9, 10, 12, 22, 0.82 * pop);
      fillRect(bx, by, boxW, 1, cr, cg, cb, 0.9 * pop);
      fillRect(bx, by + 8, boxW, 1, cr, cg, cb, 0.45 * pop);
      fillRect(bx, by, 2, 9, cr, cg, cb, 0.95 * pop);
      drawText(co.text, bx + 4, by + 2, cr, cg, cb, pop);
    }
  }
  function drawCeremonyOverlays(buf, t) {
    const blendPx = (x, y, r, g, b, a) => {
      const px = Math.round(x);
      const py = Math.round(y);
      if (px < 0 || px >= VW || py < 0 || py >= VH || a <= 0.01) return;
      const oi = (py * VW + px) * 4;
      const inv = 1 - a;
      buf[oi] = Math.round(buf[oi] * inv + r * a);
      buf[oi + 1] = Math.round(buf[oi + 1] * inv + g * a);
      buf[oi + 2] = Math.round(buf[oi + 2] * inv + b * a);
    };
    const fillBox = (x0, y0, w, h, r, g, b, a) => {
      const sx0 = Math.max(0, Math.floor(x0));
      const sx1 = Math.min(VW - 1, Math.floor(x0 + w - 1));
      const sy0 = Math.max(0, Math.floor(y0));
      const sy1 = Math.min(VH - 1, Math.floor(y0 + h - 1));
      for (let y = sy0; y <= sy1; y++) {
        for (let x = sx0; x <= sx1; x++) blendPx(x, y, r, g, b, a);
      }
    };
    const drawScaledAscii = (str, cx, cy, scale2, topRgb, botRgb, a, spacing = 1) => {
      const totalW = (str.length * (3 + spacing) - spacing) * scale2;
      const totalH = 5 * scale2;
      let ox = Math.round(cx - totalW / 2);
      const oy = Math.round(cy - totalH / 2);
      for (const ch of str) {
        const gl = PIXEL_FONT[ch];
        if (gl) {
          for (let gy = 0; gy < 5; gy++) {
            const frac2 = gy / 4;
            const r = Math.round(topRgb[0] * (1 - frac2) + botRgb[0] * frac2);
            const g = Math.round(topRgb[1] * (1 - frac2) + botRgb[1] * frac2);
            const b = Math.round(topRgb[2] * (1 - frac2) + botRgb[2] * frac2);
            for (let gx = 0; gx < 3; gx++) {
              if (gl[gy][gx] !== "1") continue;
              fillBox(ox + gx * scale2 + Math.max(1, scale2 >> 1), oy + gy * scale2 + Math.max(1, scale2 >> 1), scale2, scale2, 8, 8, 16, a * 0.9);
              fillBox(ox + gx * scale2, oy + gy * scale2, scale2, scale2, r, g, b, a);
            }
          }
        }
        ox += (3 + spacing) * scale2;
      }
    };
    const drawPixelBitmap = (bmp, ox0, oy0, topRgb, botRgb, a, sheen = 0) => {
      if (!bmp || a <= 0.01) return;
      const bw = bmp.w;
      const bh = bmp.h;
      const rows = bmp.rows;
      for (let y = 0; y < bh; y++) {
        const row = rows[y];
        for (let x = 0; x < bw; x++) {
          if (row[x] !== "1") continue;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              blendPx(ox0 + x + dx, oy0 + y + dy, 6, 6, 12, 0.94 * a);
            }
          }
          blendPx(ox0 + x + 2, oy0 + y + 2, 4, 4, 10, 0.65 * a);
        }
      }
      for (let y = 0; y < bh; y++) {
        const f = y / Math.max(1, bh - 1);
        const r = Math.min(255, Math.round(topRgb[0] * (1 - f) + botRgb[0] * f + 65 * sheen));
        const g = Math.min(255, Math.round(topRgb[1] * (1 - f) + botRgb[1] * f + 65 * sheen));
        const b = Math.min(255, Math.round(topRgb[2] * (1 - f) + botRgb[2] * f + 65 * sheen));
        const row = rows[y];
        for (let x = 0; x < bw; x++) {
          if (row[x] === "1") blendPx(ox0 + x, oy0 + y, r, g, b, a);
        }
      }
    };
    const drawRpgFrame = (x0, y0, w, h, tagText, a) => {
      fillBox(x0 + 3, y0 + 3, w, h, 4, 4, 10, 0.72 * a);
      fillBox(x0, y0, w, h, 10, 13, 28, 0.9 * a);
      for (let y = y0 + 2; y < y0 + h - 2; y += 2) {
        fillBox(x0 + 2, y, w - 4, 1, 22, 28, 52, 0.24 * a);
      }
      fillBox(x0, y0, w, 1, 244, 206, 118, 0.96 * a);
      fillBox(x0, y0 + h - 1, w, 1, 212, 166, 86, 0.92 * a);
      fillBox(x0, y0, 1, h, 244, 206, 118, 0.96 * a);
      fillBox(x0 + w - 1, y0, 1, h, 212, 166, 86, 0.92 * a);
      fillBox(x0 + 2, y0 + 2, w - 4, 1, 96, 128, 176, 0.62 * a);
      fillBox(x0 + 2, y0 + h - 3, w - 4, 1, 96, 128, 176, 0.5 * a);
      fillBox(x0 + 2, y0 + 2, 1, h - 4, 96, 128, 176, 0.62 * a);
      fillBox(x0 + w - 3, y0 + 2, 1, h - 4, 96, 128, 176, 0.5 * a);
      for (const [cx, cy] of [
        [x0 + 2, y0 + 2],
        [x0 + w - 5, y0 + 2],
        [x0 + 2, y0 + h - 5],
        [x0 + w - 5, y0 + h - 5]
      ]) {
        fillBox(cx, cy, 3, 3, 255, 232, 158, 0.96 * a);
        blendPx(cx + 1, cy + 1, 136, 92, 34, 0.92 * a);
      }
      if (tagText) {
        const tw = tagText.length * 4 - 1;
        const bw = tw + 12;
        const bx = Math.round(x0 + (w - bw) / 2);
        const by = y0 - 5;
        fillBox(bx, by, bw, 11, 14, 18, 36, 0.96 * a);
        fillBox(bx, by, bw, 1, 255, 224, 136, 0.95 * a);
        fillBox(bx, by + 10, bw, 1, 132, 224, 255, 0.8 * a);
        fillBox(bx, by, 1, 11, 255, 224, 136, 0.92 * a);
        fillBox(bx + bw - 1, by, 1, 11, 255, 224, 136, 0.92 * a);
        drawScaledAscii(tagText, bx + bw / 2, by + 5.5, 1, [255, 246, 198], [156, 234, 255], a, 1);
      }
    };
    const drawMenuButton = (bx, by, bw, bh, bmp, selected, confirmedFlash, bobX, a) => {
      const flash = confirmedFlash > 0.5;
      if (flash) {
        fillBox(bx, by, bw, bh, 255, 244, 192, 0.95 * a);
        fillBox(bx, by, bw, 1, 255, 255, 255, a);
        fillBox(bx, by + bh - 1, bw, 1, 255, 212, 112, a);
      } else if (selected) {
        fillBox(bx + 1, by + 1, bw, bh, 4, 6, 14, 0.72 * a);
        fillBox(bx, by, bw, bh, 24, 42, 74, 0.94 * a);
        fillBox(bx, by, bw, 1, 255, 232, 142, 0.98 * a);
        fillBox(bx, by + bh - 1, bw, 1, 126, 236, 255, 0.95 * a);
        fillBox(bx, by, 1, bh, 255, 232, 142, 0.95 * a);
        fillBox(bx + bw - 1, by, 1, bh, 126, 236, 255, 0.95 * a);
        fillBox(bx + 2, by + 2, bw - 4, 1, 255, 246, 196, 0.35 * a);
      } else {
        fillBox(bx, by, bw, bh, 14, 18, 34, 0.8 * a);
        fillBox(bx, by, bw, 1, 74, 88, 122, 0.72 * a);
        fillBox(bx, by + bh - 1, bw, 1, 56, 68, 98, 0.72 * a);
        fillBox(bx, by, 1, bh, 68, 82, 114, 0.72 * a);
        fillBox(bx + bw - 1, by, 1, bh, 68, 82, 114, 0.72 * a);
      }
      if (selected) {
        const ax = bx + 12 + bobX;
        const ay = by + (bh >> 1);
        for (let c = 0; c < 5; c++) {
          const half = 4 - c;
          for (let dy = -half; dy <= half; dy++) {
            blendPx(ax + c + 1, ay + dy + 1, 6, 6, 14, 0.85 * a);
            blendPx(
              ax + c,
              ay + dy,
              flash ? 24 : 255,
              flash ? 26 : 228,
              flash ? 48 : 118,
              a
            );
          }
        }
      }
      if (bmp) {
        const tx = Math.round(bx + (bw - bmp.w) / 2 + (selected ? 5 : 0));
        const ty = Math.round(by + (bh - bmp.h) / 2);
        if (flash) {
          drawPixelBitmap(bmp, tx, ty, [26, 20, 38], [52, 32, 24], a);
        } else if (selected) {
          drawPixelBitmap(bmp, tx, ty, [255, 252, 224], [255, 212, 116], a);
        } else {
          drawPixelBitmap(bmp, tx, ty, [154, 168, 198], [116, 130, 162], 0.86 * a);
        }
      }
    };
    if (t >= 0.06 && t <= 0.47) {
      const dt = t - 0.06;
      const u = dt / 0.41;
      const a = dt < 0.05 ? smoothStep(dt / 0.05) : u > 0.8 ? 1 - smoothStep((u - 0.8) / 0.2) : 1;
      const bandW = Math.round(VW * (0.45 + 0.55 * Math.min(1, dt / 0.07)));
      const bx = Math.round((VW - bandW) / 2);
      fillBox(bx, 114, bandW, 24, 8, 12, 22, 0.58 * a);
      fillBox(bx, 114, bandW, 1, 140, 232, 255, 0.85 * a);
      fillBox(bx, 137, bandW, 1, 255, 212, 122, 0.72 * a);
      drawScaledAscii("READY", VW / 2, 126, 2, [242, 252, 255], [132, 226, 255], a, 2);
    }
    if (t >= 0.49 && t <= 0.88) {
      const dt = t - 0.49;
      const u = dt / 0.39;
      const a = dt < 0.04 ? dt / 0.04 : u > 0.65 ? 1 - smoothStep((u - 0.65) / 0.35) : 1;
      const flash = dt < 0.06 ? 1 - dt / 0.06 : 0;
      fillBox(0, 110, VW, 32, 18, 8, 16, 0.54 * a);
      fillBox(0, 110, VW, 1, 255, 224, 126, 0.92 * a);
      fillBox(0, 141, VW, 1, 255, 92, 108, 0.85 * a);
      drawScaledAscii(
        "GO!",
        VW / 2,
        126,
        3,
        [255, Math.round(248 - 10 * (1 - flash)), Math.round(190 + 65 * flash)],
        [255, 112, 72],
        a,
        2
      );
    }
    const sm = movie.slowMo;
    if (sm && t >= sm.start && t <= sm.end + 0.08) {
      const dt = t - sm.start;
      const dur = sm.end - sm.start;
      const a = dt < 0.05 ? dt / 0.05 : dt > dur ? 1 - smoothStep((dt - dur) / 0.08) : 1;
      const cy = 96;
      const bandH = 34;
      const sweep2 = Math.min(1, dt / 0.075);
      const xMax = Math.round(VW * sweep2);
      for (let x = 0; x < xMax; x++) {
        const slope = Math.round((x - VW * 0.5) * -0.055);
        const yTop = cy - (bandH >> 1) + slope;
        for (let dy = 0; dy < bandH; dy++) {
          const y = yTop + dy;
          if (dy === 0 || dy === bandH - 1) {
            blendPx(x, y, 255, 228, 128, 0.96 * a);
          } else if (dy === 1 || dy === bandH - 2) {
            blendPx(x, y, 255, 96, 92, 0.72 * a);
          } else {
            blendPx(x, y, 10, 8, 18, 0.78 * a);
          }
        }
      }
      const popScale = dt < 0.05 ? 5 : 4;
      const koGlow = dt < 0.12 ? 1 - dt / 0.12 : 0;
      drawScaledAscii(
        "K.O.",
        VW / 2,
        cy,
        popScale,
        [255, 252, Math.round(212 + 43 * koGlow)],
        [255, 92, 78],
        a,
        1
      );
    }
    if (t >= 28.62) {
      const dt = t - 28.62;
      const a = smoothStep(clamp013(dt / 0.28));
      fillBox(0, 0, VW, VH, 6, 5, 14, 0.44 * a);
      for (let y = 0; y < VH; y += 2) {
        fillBox(0, y, VW, 1, 0, 0, 0, 0.1 * a);
      }
      const titlePop = dt < 0.1 ? smoothStep(dt / 0.1) : 1;
      const titleY = Math.round(38 - (1 - titlePop) * 8);
      const sheen = dt < 0.22 ? 1 - dt / 0.22 : 0;
      drawScaledAscii(
        "GAME CLEAR",
        VW / 2,
        titleY,
        3,
        [255, Math.min(255, Math.round(248 + 7 * sheen)), Math.min(255, Math.round(196 + 59 * sheen))],
        [255, 146, 68],
        a,
        1
      );
      const boxA = smoothStep(clamp013((dt - 0.1) / 0.26));
      if (boxA > 0.01) {
        const bx = 56;
        const by = 68;
        const bw = 272;
        const bh = 152;
        drawRpgFrame(bx, by, bw, bh, "CLEAR", boxA);
        if (BADGES.outroLine1) {
          const b1 = BADGES.outroLine1.bitmap;
          drawPixelBitmap(b1, Math.round((VW - b1.w) / 2), by + 22, [255, 246, 206], [255, 202, 108], boxA);
        }
        const repoA = smoothStep(clamp013((dt - 0.22) / 0.26));
        if (repoA > 0.01 && BADGES.outroLine2) {
          const b2 = BADGES.outroLine2.bitmap;
          const pillW = b2.w + 26;
          const pillH = b2.h + 10;
          const px0 = Math.round((VW - pillW) / 2);
          const py0 = by + 44;
          fillBox(px0, py0, pillW, pillH, 14, 24, 46, 0.92 * repoA);
          fillBox(px0, py0, pillW, 1, 134, 236, 255, 0.94 * repoA);
          fillBox(px0, py0 + pillH - 1, pillW, 1, 255, 214, 122, 0.88 * repoA);
          fillBox(px0, py0, 1, pillH, 134, 236, 255, 0.86 * repoA);
          fillBox(px0 + pillW - 1, py0, 1, pillH, 255, 214, 122, 0.86 * repoA);
          const pcy = py0 + (pillH >> 1);
          for (const sx2 of [px0 + 6, px0 + pillW - 7]) {
            for (const [ox, oy] of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) {
              blendPx(sx2 + ox, pcy + oy, 138, 236, 255, 0.95 * repoA);
            }
          }
          drawPixelBitmap(b2, Math.round((VW - b2.w) / 2), py0 + 5, [255, 255, 255], [204, 244, 255], repoA);
        }
        fillBox(bx + 22, by + 84, bw - 44, 1, 244, 206, 118, 0.48 * boxA);
        for (const [ox, oy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
          blendPx(Math.round(VW / 2) + ox, by + 84 + oy, 255, 224, 136, 0.88 * boxA);
        }
        const btnA = smoothStep(clamp013((dt - 0.34) / 0.24));
        if (btnA > 0.01) {
          const bobX = Math.round(Math.sin(dt * 12) * 1.5);
          drawMenuButton(98, by + 100, 82, 30, BADGES.outroReplay?.bitmap, true, 0, bobX, btnA);
          drawMenuButton(204, by + 100, 82, 30, BADGES.outroQuit?.bitmap, false, 0, 0, btnA);
        }
      }
    }
    for (const mt of MOVE_TITLES) {
      if (t < mt.t0 || t > mt.t1) continue;
      const dt = t - mt.t0;
      const rem = mt.t1 - t;
      const inDur = 0.075;
      const outDur = 0.1;
      const inK = dt < inDur ? 1 - Math.pow(1 - dt / inDur, 3) : 1;
      const outK = rem < outDur ? smoothStep(rem / outDur) : 1;
      const a = clamp013(inK * outK);
      if (a <= 0.01) continue;
      const bmp = mt.bitmap;
      const bw = bmp.w;
      const bh = bmp.h;
      const cy = mt.id === "05_archers" ? 262 : 250;
      const ribW = bw + 30;
      const ribH = bh + 8;
      const slideDir = mt.slide === "left" ? -1 : mt.slide === "right" ? 1 : 0;
      const shiftX = Math.round(slideDir * (1 - inK) * 18 - slideDir * (1 - outK) * 5);
      const rx0 = Math.round((VW - ribW) / 2) + shiftX;
      const ry0 = cy - (ribH >> 1);
      const [er, eg, eb] = mt.edgeRgb;
      const [bgr, bgg, bgb] = mt.bgRgb;
      const sheen = dt < 0.09 ? 1 - dt / 0.09 : 0;
      const expand = mt.slide === "center" ? 0.35 + 0.65 * inK : 1;
      const visHalf = Math.round(ribW * expand / 2);
      const ribMid = rx0 + (ribW >> 1);
      for (let dy = 0; dy < ribH; dy++) {
        const skew = (ribH >> 1) - dy >> 1;
        const y = ry0 + dy;
        for (let dx = -visHalf; dx < visHalf; dx++) {
          const x = ribMid + dx + skew;
          if (dy === 0) {
            blendPx(x, y, Math.min(255, Math.round(er + 60 * sheen)), Math.min(255, Math.round(eg + 60 * sheen)), Math.min(255, Math.round(eb + 60 * sheen)), 0.94 * a);
          } else if (dy === ribH - 1) {
            blendPx(x, y, er, eg, eb, 0.68 * a);
          } else {
            blendPx(x, y, bgr, bgg, bgb, 0.76 * a);
          }
        }
      }
      for (const sx of [rx0 + 7, rx0 + ribW - 8]) {
        for (const [ox, oy] of [
          [0, -2],
          [-1, -1],
          [0, -1],
          [1, -1],
          [-2, 0],
          [-1, 0],
          [0, 0],
          [1, 0],
          [2, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
          [0, 2]
        ]) {
          blendPx(sx + ox, cy + oy, er, eg, eb, 0.94 * a);
        }
      }
      const ox0 = Math.round((VW - bw) / 2) + shiftX;
      const oy0 = cy - (bh >> 1);
      const rows = bmp.rows;
      for (let y = 0; y < bh; y++) {
        const row = rows[y];
        for (let x = 0; x < bw; x++) {
          if (row[x] !== "1") continue;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              blendPx(ox0 + x + dx, oy0 + y + dy, 6, 6, 12, 0.94 * a);
            }
          }
          blendPx(ox0 + x + 2, oy0 + y + 2, 4, 4, 10, 0.68 * a);
        }
      }
      const [tr, tg, tb] = mt.topRgb;
      const [br, bg, bb] = mt.botRgb;
      for (let y = 0; y < bh; y++) {
        const f = y / Math.max(1, bh - 1);
        const r = Math.min(255, Math.round(tr * (1 - f) + br * f + 65 * sheen));
        const g = Math.min(255, Math.round(tg * (1 - f) + bg * f + 65 * sheen));
        const b = Math.min(255, Math.round(tb * (1 - f) + bb * f + 65 * sheen));
        const row = rows[y];
        for (let x = 0; x < bw; x++) {
          if (row[x] === "1") blendPx(ox0 + x, oy0 + y, r, g, b, a);
        }
      }
    }
  }
  function sampleCamera(t) {
    const ks = movie.camera;
    if (t <= ks[0][0]) return { x: ks[0][1], y: ks[0][2], zoom: ks[0][3] };
    for (let i = 1; i < ks.length; i++) {
      const [t0, x0, y0, z0] = ks[i - 1];
      const [t1, x1, y1, z1, mode] = ks[i];
      if (t <= t1) {
        let u = clamp013((t - t0) / Math.max(1e-5, t1 - t0));
        if (mode === "out") u = 1 - (1 - u) * (1 - u);
        else if (mode === "in") u = u * u;
        else u = smoothStep(u);
        return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, zoom: z0 + (z1 - z0) * u };
      }
    }
    const last = ks[ks.length - 1];
    return { x: last[1], y: last[2], zoom: last[3] };
  }
  function toSimTime(t) {
    const sm = movie.slowMo;
    if (!sm || t <= sm.start) return t;
    const slowDur = sm.end - sm.start;
    if (t <= sm.end) return sm.start + (t - sm.start) * sm.rate;
    return sm.start + slowDur * sm.rate + (t - sm.end);
  }
  function getEffectiveActionTime(simT) {
    for (const hs of movie.hitStops) {
      if (simT >= hs.t && simT < hs.t + hs.dur) return hs.t;
    }
    return simT;
  }
  function getHitReaction(who, t) {
    let hitFlash = 0;
    let guardFlash = 0;
    let jitterX = 0;
    for (const hr of movie.hitReactions || []) {
      if (hr.who !== who) continue;
      const dt = t - hr.t;
      if (dt < 0) continue;
      if (hr.kind === "hit" && dt < 0.085) {
        const k = dt < 0.052 ? 1 : 1 - (dt - 0.052) / 0.033;
        hitFlash = Math.max(hitFlash, k);
        jitterX += Math.sin(dt * 240) * 1.6 * (1 - dt / 0.085);
      } else if (hr.kind === "guard" && dt < 0.12) {
        const k = 1 - dt / 0.12;
        guardFlash = Math.max(guardFlash, k);
      }
    }
    return { hitFlash, guardFlash, jitterX };
  }
  function getActiveSuperFlash(t) {
    for (const sf of movie.superFlashes || []) {
      if (t >= sf.t && t < sf.t + sf.dur) {
        const dt = t - sf.t;
        const u = dt / sf.dur;
        const env = dt < 0.03 ? dt / 0.03 : dt > sf.dur - 0.07 ? (sf.dur - dt) / 0.07 : 1;
        return { ...sf, dt, u, env: clamp013(env) };
      }
    }
    return null;
  }
  function drawGuardSkidSparks(t, fStates) {
    for (const hr of movie.hitReactions || []) {
      if (hr.kind !== "guard") continue;
      const dt = t - hr.t;
      if (dt < 0 || dt > 0.28) continue;
      const fsData = fStates[hr.who];
      if (!fsData) continue;
      const fx = fsData.track.x;
      const fy = FLOOR_Y + fsData.track.y;
      const backDir = -fsData.track.face;
      const life = 1 - dt / 0.28;
      for (let k = 0; k < 8; k++) {
        const seed = hr.t * 31 + k * 7.3 + (hr.who === "yuuen" ? 5 : 0);
        const vx = backDir * (26 + k % 4 * 18) + Math.sin(seed) * 10;
        const vy = -(22 + k * 11 % 28);
        const sx = fx + backDir * 4 + vx * dt;
        const sy = fy - 1 + vy * dt + 145 * dt * dt;
        if (sy > FLOOR_Y + 2) continue;
        const hot = k % 3 === 0;
        plotWorldBlend(
          sx,
          sy,
          hot ? 255 : 155,
          hot ? 236 : 242,
          hot ? 150 : 255,
          0.92 * life,
          0.65
        );
      }
    }
  }
  function drawSuperFlashOverlay(sf) {
    const { x: cx, y: cy, color, u, env } = sf;
    const [cr, cg, cb] = color;
    const dim = 1 - 0.72 * env;
    for (let i = 0; i < worldC.length; i++) {
      const c = worldC[i];
      worldC[i] = 255 << 24 | Math.round((c >>> 16 & 255) * dim) << 16 | Math.round((c >>> 8 & 255) * dim) << 8 | Math.round((c & 255) * dim);
      worldL[i * 3] *= dim * 0.7;
      worldL[i * 3 + 1] *= dim * 0.7;
      worldL[i * 3 + 2] *= dim * 0.7;
    }
    for (let k = 0; k < 12; k++) {
      const ang = k / 12 * Math.PI * 2 + u * 0.45;
      const r0 = 14 + k % 3 * 8 + u * 18;
      const r1 = 155 + k % 2 * 45;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let r = r0; r < r1; r += 2) {
        const fade = (1 - (r - r0) / (r1 - r0)) * env * 0.75;
        plotWorldBlend(cx + ca * r, cy + sa * r, cr, cg, cb, fade, 0.55);
      }
    }
    const ringR = Math.max(6, 56 * (1 - smoothStep(u)) + 8);
    const steps = Math.max(24, Math.round(ringR * 6));
    for (let s = 0; s < steps; s++) {
      const a = s / steps * Math.PI * 2;
      plotWorldBlend(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, cr, cg, cb, 0.78 * env, 0.45);
      if (ringR > 16) {
        plotWorldBlend(cx + Math.cos(a) * (ringR - 3), cy + Math.sin(a) * (ringR - 3), 255, 255, 255, 0.42 * env, 0.25);
      }
    }
    const starLen = Math.round((14 + 34 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * env);
    for (let d = -starLen; d <= starLen; d++) {
      const k = (1 - Math.abs(d) / Math.max(1, starLen)) * env;
      plotWorldBlend(cx + d, cy, 255, 255, 255, 0.92 * k, 0.48);
      plotWorldBlend(cx, cy + d * 0.68, 255, 255, 255, 0.85 * k, 0.42);
      if (Math.abs(d) < starLen * 0.42) {
        plotWorldBlend(cx + d * 0.7, cy + d * 0.7, cr, cg, cb, 0.72 * k, 0.35);
        plotWorldBlend(cx + d * 0.7, cy - d * 0.7, cr, cg, cb, 0.72 * k, 0.35);
      }
    }
    addPointGlow(cx, cy, 72, cr, cg, cb, 0.38 * env);
  }
  function collectDynamicLights(sceneId, simT) {
    const lights = [];
    const MAP = {
      frostNova: { rgb: [118, 232, 255], radius: 135, strength: 0.28, yOff: -24 },
      lightningStrike: { rgb: [145, 212, 255], radius: 165, strength: 0.36, yOff: -60 },
      thunderclap: { rgb: [158, 224, 255], radius: 140, strength: 0.32, yOff: -18 },
      iceSpikes: { rgb: [108, 228, 255], radius: 120, strength: 0.24, yOff: -16 },
      magicCircleFire: { rgb: [255, 168, 58], radius: 115, strength: 0.26, yOff: -12 },
      meteor: { rgb: [255, 122, 42], radius: 175, strength: 0.36, yOff: -45 },
      flamePillar: { rgb: [255, 124, 38], radius: 155, strength: 0.34, yOff: -65 },
      geyser: { rgb: [88, 220, 255], radius: 125, strength: 0.26, yOff: -40 },
      waveCrash: { rgb: [92, 224, 255], radius: 145, strength: 0.32, yOff: -28 },
      implosionClash: { rgb: [255, 222, 138], radius: 165, strength: 0.4, yOff: 0 },
      eclipse: { rgb: [235, 76, 175], radius: 160, strength: 0.22, yOff: 0 },
      shadowTendrils: { rgb: [228, 66, 162], radius: 110, strength: 0.24, yOff: -18 },
      holyPillar: { rgb: [255, 250, 220], radius: 220, strength: 0.44, yOff: -85 },
      critHit: { rgb: [255, 232, 145], radius: 150, strength: 0.38, yOff: 0 }
    };
    for (const fx of movie.effects) {
      if (fx.scene !== sceneId) continue;
      const cfg = MAP[fx.key];
      if (!cfg) continue;
      if (simT >= fx.t && simT < fx.t + fx.dur) {
        const u = (simT - fx.t) / fx.dur;
        const env = Math.sin(Math.min(1, u * 4.2) * Math.PI * 0.5) * Math.min(1, (1 - u) * 3.5);
        const flick = 0.88 + 0.12 * Math.sin(simT * 29 + fx.x * 0.1);
        const str = cfg.strength * env * flick;
        if (str > 0.02) {
          const lx = fx.x;
          const ly = fx.y + cfg.yOff;
          lights.push({ x: lx, y: ly, rgb: cfg.rgb, radius: cfg.radius, strength: str });
          addPointGlow(lx, ly, cfg.radius, cfg.rgb[0], cfg.rgb[1], cfg.rgb[2], str);
        }
      }
    }
    return lights;
  }
  function resolveFighterRimLight(fx, fy, lights) {
    let best = null;
    let bestScore = 0;
    for (const l of lights) {
      const dx = l.x - fx;
      const dy = l.y - (fy - 22);
      const dist = Math.hypot(dx, dy);
      if (dist > l.radius * 1.15) continue;
      const fall = 1 - dist / (l.radius * 1.15);
      const score = fall * l.strength * 2.6;
      if (score > bestScore) {
        bestScore = score;
        best = {
          dir: Math.abs(dx) < 16 ? 0 : dx > 0 ? 1 : -1,
          rgb: l.rgb,
          strength: Math.min(1, score)
        };
      }
    }
    return best;
  }
  function getCameraShake(t) {
    let sx = 0;
    let sy = 0;
    for (const sh of movie.shakes) {
      if (t >= sh.t && t < sh.t + sh.dur) {
        const u = (t - sh.t) / sh.dur;
        const env = (1 - u) * (1 - u);
        const step = Math.floor((t - sh.t) * 60);
        sx += Math.sin(step * 2.7 + sh.t * 17) * sh.ampX * env;
        sy += Math.cos(step * 3.5 + sh.t * 23) * sh.ampY * env;
      }
    }
    return [sx, sy];
  }
  var worldC = new Uint32Array(SW2 * SH2);
  var worldL = new Float32Array(SW2 * SH2 * 3);
  var baseStageC = new Uint32Array(SW2 * SH2);
  var viewRgba = new Uint8ClampedArray(VW * VH * 4);
  var frozenViewA = new Uint8ClampedArray(VW * VH * 4);
  var frozenViewB = new Uint8ClampedArray(VW * VH * 4);
  var hasFrozenA = false;
  var hasFrozenB = false;
  function plotWorldBlend(wx, wy, r, g, b, alpha, glowMul = 0) {
    const x = Math.round(wx);
    const y = Math.round(wy);
    if (x < 0 || x >= SW2 || y < 0 || y >= SH2 || alpha <= 0.01) return;
    const idx = y * SW2 + x;
    const dst = worldC[idx];
    const inv = 1 - alpha;
    worldC[idx] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + b * alpha) << 16 | Math.round((dst >>> 8 & 255) * inv + g * alpha) << 8 | Math.round((dst & 255) * inv + r * alpha);
    if (glowMul > 0) {
      const li = idx * 3;
      worldL[li] += r * alpha * glowMul;
      worldL[li + 1] += g * alpha * glowMul;
      worldL[li + 2] += b * alpha * glowMul;
    }
  }
  function applyLiveEnvironment(sceneId, t) {
    if (sceneId === "A") {
      for (const lf of AMBIENT.leaves) {
        const x = ((lf.x0 + lf.vx * t + Math.sin(t * 2.4 + lf.phase) * 14) % SW2 + SW2) % SW2;
        const y = ((lf.y0 + lf.vy * t) % (FLOOR_Y - 6) + (FLOOR_Y - 6)) % (FLOOR_Y - 6);
        const [r, g, b] = lf.col;
        plotWorldBlend(x, y, r, g, b, 0.85, 0);
        plotWorldBlend(x + 1, y, r, g, b, 0.8, 0);
        plotWorldBlend(x + (Math.sin(t * 6 + lf.phase) > 0 ? 1 : 0), y + 1, Math.round(r * 0.72), Math.round(g * 0.72), Math.round(b * 0.72), 0.72, 0);
      }
    } else if (sceneId === "B") {
      for (const sn of AMBIENT.snow) {
        const x = ((sn.x0 + sn.vx * t + Math.sin(t * 1.9 + sn.phase) * 8) % SW2 + SW2) % SW2;
        const y = ((sn.y0 + sn.vy * t) % (FLOOR_Y - 4) + (FLOOR_Y - 4)) % (FLOOR_Y - 4);
        plotWorldBlend(x, y, 218, 238, 255, sn.big ? 0.78 : 0.56, 0.08);
        if (sn.big) plotWorldBlend(x + 1, y, 185, 215, 248, 0.42, 0);
      }
    } else if (sceneId === "C") {
      const n = LAVA_PIXELS.n;
      const xs = LAVA_PIXELS.x;
      const ys = LAVA_PIXELS.y;
      const rs = LAVA_PIXELS.r;
      const gs = LAVA_PIXELS.g;
      const bs = LAVA_PIXELS.b;
      for (let i = 0; i < n; i++) {
        const x = xs[i];
        const y = ys[i];
        const wave = Math.sin(y * 0.3 - t * 9.8 + Math.sin(x * 0.24) * 1.8) * 0.5 + 0.5;
        const shimmer = Math.sin(y * 0.14 - t * 5.2 + x * 0.11) * 0.5 + 0.5;
        const boost = wave * 0.65 + shimmer * 0.35;
        const nr = Math.min(255, Math.round(rs[i] * (0.86 + 0.26 * boost)));
        const ng = Math.min(255, Math.round(gs[i] * (0.78 + 0.55 * boost)));
        const nb = Math.min(255, Math.round(bs[i] + 58 * Math.pow(boost, 3)));
        const idx = y * SW2 + x;
        worldC[idx] = 255 << 24 | nb << 16 | ng << 8 | nr;
        const li = idx * 3;
        const glow = 0.12 + 0.22 * boost;
        worldL[li] += 255 * glow;
        worldL[li + 1] += 130 * glow;
        worldL[li + 2] += 28 * glow;
      }
      const fl1 = 0.78 + 0.22 * Math.sin(t * 14.5) * Math.cos(t * 6.3);
      const fl2 = 0.78 + 0.22 * Math.sin(t * 13.1 + 1.8) * Math.cos(t * 7.1);
      addPointGlow(102, 299, 26, 255, 148, 44, 0.24 * fl1);
      addPointGlow(474, 299, 26, 255, 148, 44, 0.24 * fl2);
      plotWorldBlend(102, 299, 255, 224, 128, 0.85 * fl1, 0.45);
      plotWorldBlend(474, 299, 255, 224, 128, 0.85 * fl2, 0.45);
      for (const em of AMBIENT.embers) {
        const x = ((em.x0 + em.vx * t + Math.sin(t * 2.7 + em.phase) * 10) % SW2 + SW2) % SW2;
        const span = FLOOR_Y - 40;
        const y = 40 + ((em.y0 - 40 + em.vy * t) % span + span) % span;
        const flick = (0.55 + 0.45 * Math.sin(t * 11 + em.phase)) * em.bright;
        plotWorldBlend(x, y, 255, Math.round(145 + 75 * flick), 48, 0.82 * flick, 0.45);
      }
    }
  }
  function blitBakedFx(bufC, bufL, bufW, bufH, key, localT, worldX, worldY, flip, scale2 = 1, alphaMul = 1, lightMul = 1) {
    const fx = BAKED_FX[key];
    if (!fx) return;
    let fi = Math.floor(localT * fx.fps);
    if (fx.loop) fi = (fi % fx.n + fx.n) % fx.n;
    else if (fi < 0 || fi >= fx.n) return;
    const fr = fx.frames[fi];
    const { w, h, ox, oy } = fx;
    const cx = Math.round(worldX);
    const cy = Math.round(worldY);
    const isUnit = Math.abs(scale2 - 1) < 0.01;
    if (isUnit) {
      const { idx, col, lgt } = fr;
      for (let i = 0; i < idx.length; i++) {
        const p = idx[i];
        const sx = p % w;
        const sy = p / w | 0;
        const dx = cx + (flip ? ox - sx : sx - ox);
        const dy = cy + (sy - oy);
        if (dx < 0 || dx >= bufW || dy < 0 || dy >= bufH) continue;
        const di = dy * bufW + dx;
        const c = col[i];
        const ca = (c >>> 24) / 255 * alphaMul;
        if (ca > 4e-3) {
          const cr = c & 255;
          const cg = c >>> 8 & 255;
          const cb = c >>> 16 & 255;
          if (ca >= 0.996) {
            bufC[di] = 255 << 24 | cb << 16 | cg << 8 | cr;
          } else {
            const dst = bufC[di];
            const inv = 1 - ca;
            bufC[di] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + cb * ca) << 16 | Math.round((dst >>> 8 & 255) * inv + cg * ca) << 8 | Math.round((dst & 255) * inv + cr * ca);
          }
        }
        const l = lgt[i];
        if (l) {
          const li = di * 3;
          bufL[li] += (l & 255) * alphaMul * lightMul;
          bufL[li + 1] += (l >>> 8 & 255) * alphaMul * lightMul;
          bufL[li + 2] += (l >>> 16 & 255) * alphaMul * lightMul;
        }
      }
      return;
    }
    const { fullC, fullL } = fr;
    if (!fullC) return;
    const invS = 1 / scale2;
    const minX = Math.max(0, Math.floor(cx - (flip ? w - ox : ox) * scale2));
    const maxX = Math.min(bufW - 1, Math.ceil(cx + (flip ? ox : w - ox) * scale2));
    const minY = Math.max(0, Math.floor(cy - oy * scale2));
    const maxY = Math.min(bufH - 1, Math.ceil(cy + (h - oy) * scale2));
    for (let dy = minY; dy <= maxY; dy++) {
      const sy = Math.floor((dy - cy) * invS + oy);
      if (sy < 0 || sy >= h) continue;
      for (let dx = minX; dx <= maxX; dx++) {
        const lx = (dx - cx) * invS;
        const sx = Math.floor(flip ? ox - lx : lx + ox);
        if (sx < 0 || sx >= w) continue;
        const si = sy * w + sx;
        const c = fullC[si];
        const l = fullL[si] & 16777215;
        const ca = (c >>> 24) / 255 * alphaMul;
        if (ca <= 4e-3 && !l) continue;
        const di = dy * bufW + dx;
        if (ca > 4e-3) {
          const cr = c & 255;
          const cg = c >>> 8 & 255;
          const cb = c >>> 16 & 255;
          if (ca >= 0.996) {
            bufC[di] = 255 << 24 | cb << 16 | cg << 8 | cr;
          } else {
            const dst = bufC[di];
            const inv = 1 - ca;
            bufC[di] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + cb * ca) << 16 | Math.round((dst >>> 8 & 255) * inv + cg * ca) << 8 | Math.round((dst & 255) * inv + cr * ca);
          }
        }
        if (l) {
          const li = di * 3;
          bufL[li] += (l & 255) * alphaMul * lightMul;
          bufL[li + 1] += (l >>> 8 & 255) * alphaMul * lightMul;
          bufL[li + 2] += (l >>> 16 & 255) * alphaMul * lightMul;
        }
      }
    }
  }
  function blitRotatedArrow(bufC, bufL, tipX, tipY, angleRad, localT, alphaMul = 1) {
    const fx = BAKED_FX.arrow;
    const fi = (Math.floor(localT * fx.fps) % fx.n + fx.n) % fx.n;
    const fr = fx.frames[fi];
    const { w, h, ox, oy } = fx;
    const { fullC, fullL } = fr;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const R4 = 64;
    const x0 = Math.max(0, Math.floor(tipX - R4));
    const x1 = Math.min(SW2 - 1, Math.ceil(tipX + R4));
    const y0 = Math.max(0, Math.floor(tipY - R4));
    const y1 = Math.min(SH2 - 1, Math.ceil(tipY + R4));
    for (let dy = y0; dy <= y1; dy++) {
      const ry = dy - tipY;
      for (let dx = x0; dx <= x1; dx++) {
        const rx = dx - tipX;
        const lx = rx * cos + ry * sin;
        const ly = -rx * sin + ry * cos;
        const sx = Math.round(lx + ox);
        const sy = Math.round(ly + oy);
        if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
        const si = sy * w + sx;
        const c = fullC[si];
        const l = fullL[si] & 16777215;
        const ca = (c >>> 24) / 255 * alphaMul;
        if (ca <= 0.01 && !l) continue;
        const di = dy * SW2 + dx;
        if (ca > 0.01) {
          const cr = c & 255;
          const cg = c >>> 8 & 255;
          const cb = c >>> 16 & 255;
          if (ca >= 0.99) {
            bufC[di] = 255 << 24 | cb << 16 | cg << 8 | cr;
          } else {
            const dst = bufC[di];
            const inv = 1 - ca;
            bufC[di] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + cb * ca) << 16 | Math.round((dst >>> 8 & 255) * inv + cg * ca) << 8 | Math.round((dst & 255) * inv + cr * ca);
          }
        }
        if (l) {
          const li = di * 3;
          bufL[li] += (l & 255) * alphaMul * 0.7;
          bufL[li + 1] += (l >>> 8 & 255) * alphaMul * 0.7;
          bufL[li + 2] += (l >>> 16 & 255) * alphaMul * 0.7;
        }
      }
    }
  }
  function drawStuckArrow(bufC, x, y, angle, wobble) {
    const ang = angle + wobble;
    const len2 = 18;
    const cShaft = 255 << 24 | 36 << 16 | 74 << 8 | 120;
    const cFletch = 255 << 24 | 75 << 16 | 42 << 8 | 220;
    const cTip = 255 << 24 | 230 << 16 | 210 << 8 | 190;
    for (let d = 0; d <= len2; d += 0.5) {
      const px = Math.round(x - Math.cos(ang) * d);
      const py = Math.round(y - Math.sin(ang) * d);
      if (px < 0 || px >= SW2 || py < 0 || py >= SH2) continue;
      const col = d < 3 ? cTip : d > len2 - 4 ? cFletch : cShaft;
      bufC[py * SW2 + px] = col;
      if (d > len2 - 4 && py - 1 >= 0) bufC[(py - 1) * SW2 + px] = cFletch;
    }
  }
  function drawGroundShadow(cx, footY, heightAboveGround, scale2 = 1) {
    const lift2 = Math.max(0, -heightAboveGround);
    const rx = Math.max(4, Math.round(13 * scale2 * (1 - lift2 / 120)));
    const ry = Math.max(2, Math.round(3.5 * scale2 * (1 - lift2 / 130)));
    const alpha = Math.max(0.18, 0.52 * (1 - lift2 / 100));
    const x0 = Math.round(cx);
    const y0 = Math.round(footY) + 1;
    for (let dy = -ry; dy <= ry; dy++) {
      const wy = y0 + dy;
      if (wy < 0 || wy >= SH2) continue;
      for (let dx = -rx; dx <= rx; dx++) {
        const wx = x0 + dx;
        if (wx < 0 || wx >= SW2) continue;
        const d = dx * dx / (rx * rx) + dy * dy / (ry * ry);
        if (d <= 1) {
          const k = 1 - alpha * (1 - d * 0.65);
          const idx = wy * SW2 + wx;
          const dst = worldC[idx];
          worldC[idx] = 255 << 24 | Math.round((dst >>> 16 & 255) * k) << 16 | Math.round((dst >>> 8 & 255) * k) << 8 | Math.round((dst & 255) * k);
        }
      }
    }
  }
  function addPointGlow(cx, cy, radius, r, g, b, strength = 1) {
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(SW2 - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const y1 = Math.min(SH2 - 1, Math.ceil(cy + radius));
    const r2 = radius * radius;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 >= r2) continue;
        const fall = 1 - Math.sqrt(d2) / radius;
        const k = fall * fall * strength;
        const li = (y * SW2 + x) * 3;
        worldL[li] += r * k;
        worldL[li + 1] += g * k;
        worldL[li + 2] += b * k;
      }
    }
  }
  function renderWorldToView(targetRgba, sceneId, t) {
    const simT = toSimTime(t);
    const actT = getEffectiveActionTime(simT);
    const srcStage = STAGES[sceneId];
    const srcPuddle = PUDDLES[sceneId];
    worldL.fill(0);
    for (let p = 0, q = 0; p < SW2 * SH2; p++, q += 4) {
      const u32 = 255 << 24 | srcStage[q + 2] << 16 | srcStage[q + 1] << 8 | srcStage[q];
      worldC[p] = u32;
      baseStageC[p] = u32;
    }
    applyLiveEnvironment(sceneId, simT);
    for (const prop of movie.ambientProps || []) {
      if (prop.scene !== sceneId) continue;
      let px = prop.x;
      let py = prop.y;
      let flip = !!prop.flip;
      const ph = prop.phase ?? 0;
      if (prop.orbit) {
        const [rx, ry, freq] = prop.orbit;
        const ang = simT * freq + ph;
        px += Math.sin(ang) * rx;
        py += Math.sin(ang * 2) * ry * 0.65 + Math.cos(ang) * ry * 0.35;
        const vx = Math.cos(ang) * rx * freq;
        if (Math.abs(vx) > 0.5) flip = vx < 0;
      } else if (prop.drift) {
        const [vx, vy, bobAmp, bobFreq] = prop.drift;
        const spanW = SW2 + 120;
        px = ((prop.x + vx * simT + 60) % spanW + spanW) % spanW - 60;
        py = prop.y + vy * ((simT + ph) % 6) + Math.sin(simT * bobFreq + ph) * bobAmp;
        flip = vx < 0;
      }
      if (prop.key === "fountain" || prop.key === "brazier") {
        drawGroundShadow(px, py, 0, prop.key === "fountain" ? 2.1 : 1.15);
      }
      if (prop.glow) {
        const [gr, gg, gb, rad2, str] = prop.glow;
        const fl = 0.84 + 0.16 * Math.sin(simT * 13.5 + ph * 4) * Math.cos(simT * 6.8 + ph);
        addPointGlow(px, py - 14, rad2, gr, gg, gb, str * fl);
      }
      blitBakedFx(
        worldC,
        worldL,
        SW2,
        SH2,
        prop.key,
        simT + ph,
        px,
        py,
        flip,
        prop.scale ?? 1,
        prop.alpha ?? 1,
        prop.light ?? 0.65
      );
    }
    let warmBoost = 0;
    const fw = movie.fireworkLight;
    if (sceneId === "B" && simT >= fw.t0 && simT <= fw.t1) {
      const u = (simT - fw.t0) / (fw.t1 - fw.t0);
      const g = Math.sin(Math.min(1, u * 4.5) * Math.PI * 0.5) * Math.pow(1 - u, 1.35);
      warmBoost = Math.max(warmBoost, g);
      addPointGlow(fw.x, fw.y + 20, 180, 255, 130, 68, 0.24 * g);
    }
    const ml = movie.meteorLight;
    if (sceneId === "B" && simT >= ml.t0 && simT <= ml.t1) {
      const u = (simT - ml.t0) / (ml.t1 - ml.t0);
      const g = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * Math.pow(1 - u, 1.2);
      warmBoost = Math.max(warmBoost, g * 1.15);
      addPointGlow(ml.x, ml.y, 210, 255, 110, 38, 0.32 * g);
    }
    if (sceneId === "C") {
      const lavaPulse = 0.22 + 0.06 * Math.sin(simT * 4.2);
      warmBoost = Math.max(warmBoost, lavaPulse);
      addPointGlow(210, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
      addPointGlow(372, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
    }
    const dynLights = collectDynamicLights(sceneId, simT);
    for (const fx of movie.effects) {
      if (fx.scene !== sceneId || fx.layer !== "sky") continue;
      if (simT >= fx.t && simT < fx.t + fx.dur) {
        const localT = simT - fx.t;
        const fadeIn = fx.fadeIn ? clamp013(localT / fx.fadeIn) : 1;
        const fadeOut = fx.dur > 1.5 && simT > fx.t + fx.dur - 0.3 ? clamp013((fx.t + fx.dur - simT) / 0.3) : 1;
        blitBakedFx(worldC, worldL, SW2, SH2, fx.key, localT, fx.x, fx.y, !!fx.flip, fx.scale ?? 1, fadeIn * fadeOut, 1);
      }
    }
    const activeArrows = [];
    const stuckArrows = [];
    if (sceneId === "B") {
      for (let i = 0; i < movie.archers.length; i++) {
        const arch = movie.archers[i];
        const st = resolveArcherState(arch, simT, movie.secondVolleyOffset);
        if (st) {
          drawGroundShadow(st.x, st.y, 0, 0.72);
          drawCharacterToBuffer(
            worldC,
            worldL,
            SW2,
            SH2,
            "archer",
            st.pose,
            st.x,
            st.y,
            1,
            simT,
            0,
            { ghostAlpha: st.alpha, warmLight: warmBoost * 0.85, scale: 0.86 }
          );
        }
        for (let wave = 0; wave < 2; wave++) {
          const fireT = arch.fireT + wave * movie.secondVolleyOffset;
          const flyDur = 0.44 + i % 2 * 0.04;
          const sx = arch.x + 12;
          const sy = arch.y - 22;
          const tx = arch.targetX + (wave === 1 ? (i - 2) * 7 : 0);
          const ty = arch.targetY + (wave === 1 && !arch.deflected ? 2 : 0);
          const ang = Math.atan2(ty - sy, tx - sx);
          if (simT >= fireT && simT < fireT + flyDur) {
            const u = (simT - fireT) / flyDur;
            activeArrows.push({
              x: sx + (tx - sx) * u,
              y: sy + (ty - sy) * u - Math.sin(Math.PI * u) * 7,
              ang,
              localT: simT - fireT
            });
          } else if (simT >= fireT + flyDur && !arch.deflected) {
            const age = simT - (fireT + flyDur);
            const wobble = Math.sin(age * 52) * Math.exp(-age * 5.2) * 0.24;
            stuckArrows.push({ x: tx, y: Math.min(FLOOR_Y + 3, ty), ang, wobble, age });
          }
        }
      }
    }
    const drawLayer = (layerName) => {
      for (const fx of movie.effects) {
        if (fx.scene !== sceneId || fx.layer !== layerName) continue;
        if (simT >= fx.t && simT < fx.t + fx.dur) {
          const localT = (layerName === "front" ? actT : simT) - fx.t;
          if (localT < 0) continue;
          const fadeOut = fx.dur > 1.1 && simT > fx.t + fx.dur - 0.25 ? clamp013((fx.t + fx.dur - simT) / 0.25) : 1;
          blitBakedFx(worldC, worldL, SW2, SH2, fx.key, localT, fx.x, fx.y, !!fx.flip, fx.scale ?? 1, fadeOut, 0.92);
        }
      }
    };
    drawLayer("back");
    for (const sa of stuckArrows) {
      drawStuckArrow(worldC, sa.x, sa.y, sa.ang, sa.wobble);
      if (sa.age < 0.26) {
        const life = 1 - sa.age / 0.26;
        for (let k = 0; k < 5; k++) {
          const vx = -18 + k * 9;
          const vy = -(18 + k % 3 * 10);
          plotWorldBlend(sa.x + vx * sa.age, sa.y + vy * sa.age + 110 * sa.age * sa.age, 224, 244, 255, 0.85 * life, 0.2);
        }
      }
    }
    const activeSF = getActiveSuperFlash(t);
    if (activeSF) drawSuperFlashOverlay(activeSF);
    const fStates = {};
    for (const who of ["shimoha", "yuuen"]) {
      const track = movie.fighters[who];
      const st = resolveFighterPose(who, track, actT);
      fStates[who] = { track, ...st };
      drawGroundShadow(st.track.x, FLOOR_Y, st.track.y, 1);
      if (isInRanges(track.ghostRanges, actT)) {
        const tint = who === "shimoha" ? [88, 226, 255] : [255, 58, 128];
        for (let g = 2; g >= 1; g--) {
          const gt = Math.max(0, actT - g * 0.036);
          const gst = resolveFighterPose(who, track, gt);
          drawCharacterToBuffer(
            worldC,
            worldL,
            SW2,
            SH2,
            who,
            gst.pose,
            gst.track.x,
            FLOOR_Y + gst.track.y,
            gst.track.face,
            gt,
            gst.track.vx,
            { ghostAlpha: 0.36 - g * 0.1, ghostTint: tint }
          );
        }
      }
    }
    for (const who of ["yuuen", "shimoha"]) {
      const fsData = fStates[who];
      const frozen = isInRanges(fsData.track.frostRanges, actT);
      const react = getHitReaction(who, t);
      const dimMul = activeSF && activeSF.who !== who ? 1 - 0.65 * activeSF.env : 1;
      const rimLight = resolveFighterRimLight(fsData.track.x, FLOOR_Y + fsData.track.y, dynLights);
      drawCharacterToBuffer(
        worldC,
        worldL,
        SW2,
        SH2,
        who,
        fsData.pose,
        fsData.track.x + react.jitterX,
        FLOOR_Y + fsData.track.y,
        fsData.track.face,
        actT,
        fsData.track.vx,
        {
          frozen,
          warmLight: warmBoost * 0.4,
          hitFlash: react.hitFlash,
          guardFlash: react.guardFlash,
          dimMul,
          rimLight
        }
      );
    }
    drawGuardSkidSparks(t, fStates);
    for (const ar of activeArrows) {
      blitRotatedArrow(worldC, worldL, ar.x, ar.y, ar.ang, ar.localT, 1);
    }
    drawLayer("front");
    for (let wy = FLOOR_Y + 1; wy < SH2; wy++) {
      const dist = wy - FLOOR_Y;
      const srcY = FLOOR_Y - Math.round(dist * 1.15);
      if (srcY < 60 || srcY >= FLOOR_Y) continue;
      const ripple = Math.round(Math.sin(dist * 0.5 + t * 4.5) * 0.7);
      const distFade = Math.max(0.15, 1 - dist / 34);
      for (let wx = 0; wx < SW2; wx++) {
        const m = srcPuddle[wy * SW2 + wx];
        if (m < 28) continue;
        const sx = wx + ripple;
        if (sx < 0 || sx >= SW2) continue;
        const si = srcY * SW2 + sx;
        const di = wy * SW2 + wx;
        const sCol = worldC[si];
        const slr = worldL[si * 3];
        const slg = worldL[si * 3 + 1];
        const slb = worldL[si * 3 + 2];
        const hasFg = sCol !== baseStageC[si];
        const hasLight = slr + slg + slb > 16;
        if (!hasFg && !hasLight) continue;
        const rk = m / 255 * 0.34 * distFade;
        if (hasFg) {
          const dst = worldC[di];
          const inv = 1 - rk;
          worldC[di] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + (sCol >>> 16 & 255) * rk) << 16 | Math.round((dst >>> 8 & 255) * inv + (sCol >>> 8 & 255) * rk) << 8 | Math.round((dst & 255) * inv + (sCol & 255) * rk);
        }
        if (hasLight) {
          const lk = m / 255 * 0.42 * distFade;
          worldL[di * 3] += slr * lk;
          worldL[di * 3 + 1] += slg * lk;
          worldL[di * 3 + 2] += slb * lk;
        }
      }
    }
    const cam = sampleCamera(t);
    const [shX, shY] = getCameraShake(t);
    const halfW = VW * 0.5 / cam.zoom;
    const halfH = VH * 0.5 / cam.zoom;
    const cx = Math.max(halfW, Math.min(SW2 - halfW, cam.x + shX));
    const cy = Math.max(halfH, Math.min(SH2 - halfH, cam.y + shY));
    const left = cx - halfW;
    const top = cy - halfH;
    const stepX = halfW * 2 / VW;
    const stepY = halfH * 2 / VH;
    const koT = movie.hud.koAt;
    const isFinalFlash = t >= koT && t < koT + 0.067;
    const flashIdx = isFinalFlash ? Math.floor((t - koT) * 60) : -1;
    for (let vy = 0; vy < VH; vy++) {
      const sy = Math.max(0, Math.min(SH2 - 1, Math.floor(top + (vy + 0.5) * stepY)));
      const sRow = sy * SW2;
      for (let vx = 0; vx < VW; vx++) {
        const sx = Math.max(0, Math.min(SW2 - 1, Math.floor(left + (vx + 0.5) * stepX)));
        const si = sRow + sx;
        const c = worldC[si];
        let r = Math.min(255, (c & 255) + Math.round(worldL[si * 3]));
        let g = Math.min(255, (c >>> 8 & 255) + Math.round(worldL[si * 3 + 1]));
        let b = Math.min(255, (c >>> 16 & 255) + Math.round(worldL[si * 3 + 2]));
        if (isFinalFlash) {
          const lum = r * 0.299 + g * 0.587 + b * 0.114;
          if (flashIdx < 2) {
            r = g = b = lum > 76 ? 255 : 10;
          } else {
            if (lum > 76) {
              r = 12;
              g = 18;
              b = 36;
            } else {
              r = 165;
              g = 246;
              b = 255;
            }
          }
        }
        const oi = (vy * VW + vx) * 4;
        targetRgba[oi] = r;
        targetRgba[oi + 1] = g;
        targetRgba[oi + 2] = b;
        targetRgba[oi + 3] = 255;
      }
    }
  }
  function applyFrostAndCracks(buf, t) {
    const st = movie.sceneTransition;
    const frostU = clamp013((t - st.frostStart) / (st.freezeFull - st.frostStart));
    const maxR = Math.hypot(VW, VH);
    const waveR = frostU * maxR * 1.12;
    const ox = SHATTER2.Ix;
    const oy = SHATTER2.Iy;
    for (let y = 0; y < VH; y++) {
      for (let x = 0; x < VW; x++) {
        const d = Math.hypot(x - ox, y - oy);
        const jag = Math.sin(Math.atan2(y - oy, x - ox) * 14) * 10 + Math.cos((x + y) * 0.11) * 5;
        const cover = clamp013((waveR - (d + jag)) / 24);
        if (cover <= 0.01) continue;
        const oi = (y * VW + x) * 4;
        const r = buf[oi];
        const g = buf[oi + 1];
        const b = buf[oi + 2];
        const edgeRim = cover > 0.05 && cover < 0.85 ? 1 : 0;
        const facet = Math.sin((x * 1.4 + y * 0.9) * 0.055) > 0.35 ? 0.06 : 0;
        const k = cover * (0.46 + facet);
        let nr = Math.round(r * (1 - k) + 128 * k);
        let ng = Math.round(g * (1 - k) + 216 * k);
        let nb = Math.round(b * (1 - k) + 255 * k);
        if (edgeRim) {
          nr = Math.min(255, nr + 85);
          ng = Math.min(255, ng + 105);
          nb = Math.min(255, nb + 115);
        }
        buf[oi] = nr;
        buf[oi + 1] = ng;
        buf[oi + 2] = nb;
      }
    }
    if (t >= st.crackStart) {
      const ct = t - st.crackStart;
      const preFlash = t >= st.shatterAt - 0.055;
      for (const ln of SHATTER2.crackLines) {
        if (ct < ln.t0) continue;
        const prog = clamp013((ct - ln.t0) / 0.08);
        const steps = Math.max(2, Math.ceil(Math.hypot(ln.bx - ln.ax, ln.by - ln.ay) * prog));
        for (let s = 0; s <= steps; s++) {
          const u = s / steps * prog;
          const px = Math.round(ln.ax + (ln.bx - ln.ax) * u);
          const py = Math.round(ln.ay + (ln.by - ln.ay) * u);
          if (px < 0 || px >= VW || py < 0 || py >= VH) continue;
          const oi = (py * VW + px) * 4;
          buf[oi] = preFlash ? 255 : 235;
          buf[oi + 1] = preFlash ? 255 : 250;
          buf[oi + 2] = 255;
          if (px + 1 < VW) {
            const oi2 = (py * VW + px + 1) * 4;
            buf[oi2] = 72;
            buf[oi2 + 1] = 152;
            buf[oi2 + 2] = 215;
          }
        }
      }
    }
  }
  var menuRgba = new Uint8Array(VW * VH * 4);
  var menuStageRgba = new Uint8Array(VW * VH * 4);
  function renderGameStartMenu(buf, menuT) {
    const camX = 288 + Math.sin(menuT * 0.7) * 6;
    const camY = 236;
    const left = camX - VW * 0.5;
    const top = camY - VH * 0.5;
    const stageA = STAGES.A;
    for (let vy = 0; vy < VH; vy++) {
      const sy = Math.max(0, Math.min(SH2 - 1, Math.floor(top + vy)));
      const scan = vy % 2 === 0 ? 0.92 : 1;
      for (let vx = 0; vx < VW; vx++) {
        const sx = Math.max(0, Math.min(SW2 - 1, Math.floor(left + vx)));
        const si = (sy * SW2 + sx) * 4;
        const oi = (vy * VW + vx) * 4;
        const dx = (vx - VW * 0.5) / (VW * 0.5);
        const dy = (vy - VH * 0.5) / (VH * 0.5);
        const vig = Math.max(0.28, 0.56 - (dx * dx + dy * dy) * 0.24) * scan;
        buf[oi] = Math.round(stageA[si] * vig * 0.86 + 6);
        buf[oi + 1] = Math.round(stageA[si + 1] * vig * 0.88 + 8);
        buf[oi + 2] = Math.round(stageA[si + 2] * vig * 1.15 + 18);
        buf[oi + 3] = 255;
      }
    }
    for (const lf of AMBIENT.leaves) {
      const x = ((lf.x0 + lf.vx * menuT + Math.sin(menuT * 2.2 + lf.phase) * 7) % VW + VW) % VW;
      const y = ((lf.y0 + lf.vy * menuT) % VH + VH) % VH;
      const px = Math.floor(x);
      const py = Math.floor(y);
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const xx = px + dx;
          const yy = py + dy;
          if (xx < 0 || xx >= VW || yy < 0 || yy >= VH) continue;
          const oi = (yy * VW + xx) * 4;
          buf[oi] = Math.round(buf[oi] * 0.35 + lf.col[0] * 0.65);
          buf[oi + 1] = Math.round(buf[oi + 1] * 0.35 + lf.col[1] * 0.65);
          buf[oi + 2] = Math.round(buf[oi + 2] * 0.35 + lf.col[2] * 0.65);
        }
      }
    }
    const blendPx = (x, y, r, g, b, a) => {
      const px = Math.round(x);
      const py = Math.round(y);
      if (px < 0 || px >= VW || py < 0 || py >= VH || a <= 0.01) return;
      const oi = (py * VW + px) * 4;
      const inv = 1 - a;
      buf[oi] = Math.round(buf[oi] * inv + r * a);
      buf[oi + 1] = Math.round(buf[oi + 1] * inv + g * a);
      buf[oi + 2] = Math.round(buf[oi + 2] * inv + b * a);
    };
    const fillBox = (x0, y0, w, h, r, g, b, a) => {
      const sx0 = Math.max(0, Math.floor(x0));
      const sx1 = Math.min(VW - 1, Math.floor(x0 + w - 1));
      const sy0 = Math.max(0, Math.floor(y0));
      const sy1 = Math.min(VH - 1, Math.floor(y0 + h - 1));
      for (let y = sy0; y <= sy1; y++) {
        for (let x = sx0; x <= sx1; x++) blendPx(x, y, r, g, b, a);
      }
    };
    const drawAscii = (str, cx, cy, scale2, topRgb, botRgb, a, spacing = 1) => {
      const totalW = (str.length * (3 + spacing) - spacing) * scale2;
      const totalH = 5 * scale2;
      let ox = Math.round(cx - totalW / 2);
      const oy = Math.round(cy - totalH / 2);
      for (const ch of str) {
        const gl = PIXEL_FONT[ch];
        if (gl) {
          for (let gy = 0; gy < 5; gy++) {
            const frac2 = gy / 4;
            const r = Math.round(topRgb[0] * (1 - frac2) + botRgb[0] * frac2);
            const g = Math.round(topRgb[1] * (1 - frac2) + botRgb[1] * frac2);
            const b = Math.round(topRgb[2] * (1 - frac2) + botRgb[2] * frac2);
            for (let gx = 0; gx < 3; gx++) {
              if (gl[gy][gx] !== "1") continue;
              fillBox(ox + gx * scale2 + 1, oy + gy * scale2 + 1, scale2, scale2, 6, 6, 14, a * 0.85);
              fillBox(ox + gx * scale2, oy + gy * scale2, scale2, scale2, r, g, b, a);
            }
          }
        }
        ox += (3 + spacing) * scale2;
      }
    };
    const drawBmp = (bmp, ox0, oy0, topRgb, botRgb, a, withOutline = true) => {
      if (!bmp || a <= 0.01) return;
      if (withOutline) {
        for (let y = 0; y < bmp.h; y++) {
          const row = bmp.rows[y];
          for (let x = 0; x < bmp.w; x++) {
            if (row[x] !== "1") continue;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                blendPx(ox0 + x + dx, oy0 + y + dy, 6, 6, 12, 0.94 * a);
              }
            }
            blendPx(ox0 + x + 2, oy0 + y + 2, 4, 4, 10, 0.65 * a);
          }
        }
      }
      for (let y = 0; y < bmp.h; y++) {
        const f = y / Math.max(1, bmp.h - 1);
        const r = Math.round(topRgb[0] * (1 - f) + botRgb[0] * f);
        const g = Math.round(topRgb[1] * (1 - f) + botRgb[1] * f);
        const b = Math.round(topRgb[2] * (1 - f) + botRgb[2] * f);
        const row = bmp.rows[y];
        for (let x = 0; x < bmp.w; x++) {
          if (row[x] === "1") blendPx(ox0 + x, oy0 + y, r, g, b, a);
        }
      }
    };
    const bx = 56;
    const by = 68;
    const bw = 272;
    const bh = 152;
    fillBox(bx + 3, by + 3, bw, bh, 4, 4, 10, 0.76);
    fillBox(bx, by, bw, bh, 10, 13, 28, 0.92);
    for (let y = by + 2; y < by + bh - 2; y += 2) {
      fillBox(bx + 2, y, bw - 4, 1, 22, 28, 54, 0.24);
    }
    fillBox(bx, by, bw, 1, 244, 206, 118, 0.96);
    fillBox(bx, by + bh - 1, bw, 1, 212, 166, 86, 0.92);
    fillBox(bx, by, 1, bh, 244, 206, 118, 0.96);
    fillBox(bx + bw - 1, by, 1, bh, 212, 166, 86, 0.92);
    fillBox(bx + 2, by + 2, bw - 4, 1, 96, 128, 176, 0.62);
    fillBox(bx + 2, by + bh - 3, bw - 4, 1, 96, 128, 176, 0.5);
    fillBox(bx + 2, by + 2, 1, bh - 4, 96, 128, 176, 0.62);
    fillBox(bx + bw - 3, by + 2, 1, bh - 4, 96, 128, 176, 0.5);
    for (const [cx, cy] of [
      [bx + 2, by + 2],
      [bx + bw - 5, by + 2],
      [bx + 2, by + bh - 5],
      [bx + bw - 5, by + bh - 5]
    ]) {
      fillBox(cx, cy, 3, 3, 255, 232, 158, 0.96);
      blendPx(cx + 1, cy + 1, 136, 92, 34, 0.92);
    }
    {
      const tag = "SYSTEM";
      const tw = tag.length * 4 - 1;
      const tbw = tw + 12;
      const tbx = Math.round(bx + (bw - tbw) / 2);
      const tby = by - 5;
      fillBox(tbx, tby, tbw, 11, 14, 18, 36, 0.96);
      fillBox(tbx, tby, tbw, 1, 255, 224, 136, 0.96);
      fillBox(tbx, tby + 10, tbw, 1, 132, 224, 255, 0.82);
      fillBox(tbx, tby, 1, 11, 255, 224, 136, 0.92);
      fillBox(tbx + tbw - 1, tby, 1, 11, 255, 224, 136, 0.92);
      drawAscii(tag, tbx + tbw / 2, tby + 5.5, 1, [255, 246, 198], [156, 234, 255], 1, 1);
    }
    if (BADGES.menuLine1) {
      const m1 = BADGES.menuLine1.bitmap;
      drawBmp(m1, Math.round((VW - m1.w) / 2), by + 26, [255, 250, 224], [255, 210, 118], 1);
    }
    if (BADGES.menuLine2) {
      const m2 = BADGES.menuLine2.bitmap;
      drawBmp(m2, Math.round((VW - m2.w) / 2), by + 54, [238, 250, 255], [148, 226, 255], 1);
    }
    fillBox(bx + 22, by + 84, bw - 44, 1, 244, 206, 118, 0.5);
    for (const [ox, oy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
      blendPx(Math.round(VW / 2) + ox, by + 84 + oy, 255, 224, 136, 0.9);
    }
    const selectYes = menuT >= 0.85;
    const confirmed = menuT >= 1.55;
    const confirmBlink = confirmed && Math.floor((menuT - 1.55) * 14) % 2 === 0;
    const bobX = confirmed ? 0 : Math.round(Math.sin(menuT * 14) * 1.5);
    const drawBtn = (x0, y0, w, h, bmp, isSel, isFlash) => {
      if (isFlash) {
        fillBox(x0, y0, w, h, 255, 246, 196, 0.98);
        fillBox(x0, y0, w, 1, 255, 255, 255, 1);
        fillBox(x0, y0 + h - 1, w, 1, 255, 212, 112, 1);
      } else if (isSel) {
        fillBox(x0 + 1, y0 + 1, w, h, 4, 6, 14, 0.72);
        fillBox(x0, y0, w, h, 24, 46, 82, 0.95);
        fillBox(x0, y0, w, 1, 255, 232, 142, 0.98);
        fillBox(x0, y0 + h - 1, w, 1, 126, 236, 255, 0.96);
        fillBox(x0, y0, 1, h, 255, 232, 142, 0.96);
        fillBox(x0 + w - 1, y0, 1, h, 126, 236, 255, 0.96);
        fillBox(x0 + 2, y0 + 2, w - 4, 1, 255, 248, 206, 0.36);
      } else {
        fillBox(x0, y0, w, h, 14, 18, 34, 0.82);
        fillBox(x0, y0, w, 1, 74, 88, 122, 0.72);
        fillBox(x0, y0 + h - 1, w, 1, 56, 68, 98, 0.72);
        fillBox(x0, y0, 1, h, 68, 82, 114, 0.72);
        fillBox(x0 + w - 1, y0, 1, h, 68, 82, 114, 0.72);
      }
      if (isSel) {
        const ax = x0 + 14 + bobX;
        const ay = y0 + (h >> 1);
        for (let c = 0; c < 5; c++) {
          const half = 4 - c;
          for (let dy = -half; dy <= half; dy++) {
            blendPx(ax + c + 1, ay + dy + 1, 6, 6, 14, 0.85);
            blendPx(ax + c, ay + dy, isFlash ? 22 : 255, isFlash ? 24 : 230, isFlash ? 44 : 118, 1);
          }
        }
      }
      if (bmp) {
        const tx = Math.round(x0 + (w - bmp.w) / 2 + (isSel ? 5 : 0));
        const ty = Math.round(y0 + (h - bmp.h) / 2);
        if (isFlash) drawBmp(bmp, tx, ty, [22, 18, 36], [42, 26, 20], 1, false);
        else if (isSel) drawBmp(bmp, tx, ty, [255, 252, 226], [255, 212, 116], 1);
        else drawBmp(bmp, tx, ty, [152, 166, 198], [114, 128, 160], 0.86);
      }
    };
    drawBtn(98, by + 100, 82, 30, BADGES.menuYes?.bitmap, selectYes, confirmBlink);
    drawBtn(204, by + 100, 82, 30, BADGES.menuNo?.bitmap, !selectYes, false);
    if (confirmed) {
      const dtC = menuT - 1.55;
      if (dtC < 0.45) {
        const u = dtC / 0.45;
        const spA = 1 - u;
        const ringPad = Math.round(u * 14);
        const rx = 98 - ringPad;
        const ry = by + 100 - Math.round(ringPad * 0.55);
        const rw = 82 + ringPad * 2;
        const rh = 30 + Math.round(ringPad * 1.1);
        fillBox(rx, ry, rw, 1, 255, 236, 148, 0.85 * spA);
        fillBox(rx, ry + rh - 1, rw, 1, 134, 236, 255, 0.85 * spA);
        fillBox(rx, ry, 1, rh, 255, 236, 148, 0.85 * spA);
        fillBox(rx + rw - 1, ry, 1, rh, 134, 236, 255, 0.85 * spA);
      }
    }
    const hintA = confirmed ? 0.92 : 0.58 + 0.3 * Math.sin(menuT * 6.5);
    drawAscii(
      confirmed ? "START..." : "SELECT",
      VW / 2,
      by + bh + 18,
      1,
      [224, 238, 255],
      [142, 186, 232],
      hintA,
      2
    );
  }
  function renderBattleFrameAt(t) {
    const st = movie.sceneTransition;
    const bt = movie.burnTransition;
    if (!hasFrozenA && t >= st.freezeFull && t < st.shatterEnd) {
      renderWorldToView(frozenViewA, "A", st.freezeFull);
      applyFrostAndCracks(frozenViewA, st.freezeFull);
      hasFrozenA = true;
    }
    if (!hasFrozenB && t >= bt.burnStart && t < bt.burnEnd) {
      renderWorldToView(frozenViewB, "B", bt.burnStart);
      hasFrozenB = true;
    }
    if (t < st.freezeFull) {
      renderWorldToView(viewRgba, "A", t);
      if (t >= st.frostStart) applyFrostAndCracks(viewRgba, t);
    } else if (t < st.shatterAt) {
      viewRgba.set(frozenViewA);
      applyFrostAndCracks(viewRgba, t);
    } else if (t < st.shatterEnd) {
      renderWorldToView(viewRgba, "B", t);
      const dtAll = t - st.shatterAt;
      const whitePop = dtAll < 0.045 ? (1 - dtAll / 0.045) * 0.55 : 0;
      for (const sh of SHATTER2.shards) {
        const age = dtAll - sh.delay;
        if (age < 0) {
          const xs = sh.pxX;
          const ys = sh.pxY;
          const ed = sh.pxEdge;
          for (let i = 0; i < xs.length; i++) {
            const oi = (ys[i] * VW + xs[i]) * 4;
            if (ed[i]) {
              viewRgba[oi] = 235;
              viewRgba[oi + 1] = 250;
              viewRgba[oi + 2] = 255;
            } else {
              viewRgba[oi] = frozenViewA[oi];
              viewRgba[oi + 1] = frozenViewA[oi + 1];
              viewRgba[oi + 2] = frozenViewA[oi + 2];
            }
          }
          continue;
        }
        const life = clamp013(1 - age / 0.72);
        if (life <= 0.02) continue;
        const offX = sh.vx * age;
        const offY = sh.vy * age + 0.5 * 520 * age * age;
        const ang = sh.rotV * age;
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const scale2 = Math.max(0.25, 1 - age * 0.25);
        const invScale = 1 / scale2;
        const glint = Math.max(0, Math.sin(ang * 2.5)) * 68;
        let dMinX = 1e9;
        let dMaxX = -1e9;
        let dMinY = 1e9;
        let dMaxY = -1e9;
        for (const [px, py] of sh.poly) {
          const rx = (px - sh.cx) * scale2;
          const ry = (py - sh.cy) * scale2;
          const tx = sh.cx + offX + rx * cos - ry * sin;
          const ty = sh.cy + offY + rx * sin + ry * cos;
          if (tx < dMinX) dMinX = tx;
          if (tx > dMaxX) dMaxX = tx;
          if (ty < dMinY) dMinY = ty;
          if (ty > dMaxY) dMaxY = ty;
        }
        const x0 = Math.max(0, Math.floor(dMinX));
        const x1 = Math.min(VW - 1, Math.ceil(dMaxX));
        const y0 = Math.max(0, Math.floor(dMinY));
        const y1 = Math.min(VH - 1, Math.ceil(dMaxY));
        const ncx = sh.cx + offX;
        const ncy = sh.cy + offY;
        const a = life;
        const inv = 1 - a;
        for (let dy = y0; dy <= y1; dy++) {
          const ry = dy - ncy;
          for (let dx = x0; dx <= x1; dx++) {
            const rx = dx - ncx;
            const sx = Math.round(sh.cx + (rx * cos + ry * sin) * invScale);
            const sy = Math.round(sh.cy + (-rx * sin + ry * cos) * invScale);
            if (sx < sh.minX || sx > sh.maxX || sy < sh.minY || sy > sh.maxY) continue;
            const mv2 = sh.mask[(sy - sh.minY) * sh.maskW + (sx - sh.minX)];
            if (mv2 === 0) continue;
            const si = (sy * VW + sx) * 4;
            const di = (dy * VW + dx) * 4;
            const sr = mv2 === 2 ? 245 : Math.min(255, frozenViewA[si] + glint);
            const sg = mv2 === 2 ? 252 : Math.min(255, frozenViewA[si + 1] + glint);
            const sb = mv2 === 2 ? 255 : Math.min(255, frozenViewA[si + 2] + glint * 1.1);
            viewRgba[di] = Math.round(viewRgba[di] * inv + sr * a);
            viewRgba[di + 1] = Math.round(viewRgba[di + 1] * inv + sg * a);
            viewRgba[di + 2] = Math.round(viewRgba[di + 2] * inv + sb * a);
          }
        }
      }
      if (whitePop > 0.01) {
        for (let i = 0; i < viewRgba.length; i += 4) {
          viewRgba[i] = Math.min(255, Math.round(viewRgba[i] + 255 * whitePop));
          viewRgba[i + 1] = Math.min(255, Math.round(viewRgba[i + 1] + 255 * whitePop));
          viewRgba[i + 2] = Math.min(255, Math.round(viewRgba[i + 2] + 255 * whitePop));
        }
      }
    } else if (t < bt.burnStart) {
      renderWorldToView(viewRgba, "B", t);
    } else if (t < bt.burnEnd) {
      renderWorldToView(viewRgba, "C", t);
      const u = clamp013((t - bt.burnStart) / (bt.burnEnd - bt.burnStart));
      const prog = -0.08 + smoothStep(u) * 1.24;
      const fld = BURN.field;
      for (let p = 0; p < VW * VH; p++) {
        const diff = fld[p] - prog;
        if (diff <= 0) continue;
        const oi = p * 4;
        if (diff > 0.115) {
          const heat2 = diff < 0.19 ? (0.19 - diff) / 0.075 : 0;
          viewRgba[oi] = Math.min(255, Math.round(frozenViewB[oi] + 95 * heat2));
          viewRgba[oi + 1] = Math.min(255, Math.round(frozenViewB[oi + 1] + 28 * heat2));
          viewRgba[oi + 2] = Math.max(0, Math.round(frozenViewB[oi + 2] * (1 - 0.35 * heat2)));
        } else if (diff > 0.082) {
          const k = (diff - 0.082) / 0.033;
          viewRgba[oi] = Math.round(32 + frozenViewB[oi] * 0.24 * k);
          viewRgba[oi + 1] = Math.round(12 + frozenViewB[oi + 1] * 0.14 * k);
          viewRgba[oi + 2] = Math.round(10 + frozenViewB[oi + 2] * 0.12 * k);
        } else if (diff > 0.042) {
          const k = (diff - 0.042) / 0.04;
          viewRgba[oi] = 255;
          viewRgba[oi + 1] = Math.round(230 - k * 145);
          viewRgba[oi + 2] = Math.round(145 - k * 125);
        } else if (diff > 0.016) {
          viewRgba[oi] = 255;
          viewRgba[oi + 1] = 248;
          viewRgba[oi + 2] = 212;
        } else {
          const a = diff / 0.016;
          viewRgba[oi] = Math.min(255, Math.round(viewRgba[oi] * (1 - a) + 255 * a));
          viewRgba[oi + 1] = Math.min(255, Math.round(viewRgba[oi + 1] * (1 - a) + 148 * a));
          viewRgba[oi + 2] = Math.min(255, Math.round(viewRgba[oi + 2] * (1 - a) + 46 * a));
        }
      }
      const dtB = t - bt.burnStart;
      for (const sp of BURN.sparks) {
        const fVal = fld[Math.min(VH - 1, Math.floor(sp.y)) * VW + Math.min(VW - 1, Math.floor(sp.x))];
        const age = prog - fVal;
        if (age < 0.01 || age > 0.42) continue;
        const sx = Math.round(sp.x + sp.vx * age + Math.sin(dtB * 11 + sp.phase) * 3.5);
        const sy = Math.round(sp.y + sp.vy * age);
        const bright = 1 - age / 0.42;
        for (let dy = 0; dy < sp.size; dy++) {
          for (let dx = 0; dx < sp.size; dx++) {
            const px = sx + dx;
            const py = sy + dy;
            if (px < 0 || px >= VW || py < 0 || py >= VH) continue;
            const oi = (py * VW + px) * 4;
            viewRgba[oi] = Math.min(255, Math.round(viewRgba[oi] * (1 - bright) + 255 * bright));
            viewRgba[oi + 1] = Math.min(255, Math.round(viewRgba[oi + 1] * (1 - bright) + 195 * bright));
            viewRgba[oi + 2] = Math.min(255, Math.round(viewRgba[oi + 2] * (1 - bright) + 75 * bright));
          }
        }
      }
    } else {
      renderWorldToView(viewRgba, "C", t);
    }
    drawArcadeHud(viewRgba, t);
    drawCeremonyOverlays(viewRgba, t);
  }
  function renderFrame(frameIndex) {
    const globalT = frameIndex / movie.renderFps;
    if (globalT < INTRO_DUR) {
      renderGameStartMenu(menuRgba, globalT);
      if (globalT < 2.05) {
        viewRgba.set(menuRgba);
        return viewRgba;
      }
      renderBattleFrameAt(0);
      menuStageRgba.set(viewRgba);
      const u = smoothStep(clamp013((globalT - 2.05) / (INTRO_DUR - 2.05)));
      const openHalf = Math.round(u * (VH * 0.5));
      const midY = VH >> 1;
      const topEdge = midY - openHalf;
      const botEdge = midY + openHalf;
      for (let y = 0; y < VH; y++) {
        const rowStart = y * VW * 4;
        const rowEnd = rowStart + VW * 4;
        if (y > topEdge && y < botEdge) {
          viewRgba.set(menuStageRgba.subarray(rowStart, rowEnd), rowStart);
        } else if (y === topEdge || y === botEdge) {
          for (let x = 0; x < VW; x++) {
            const oi = rowStart + x * 4;
            viewRgba[oi] = 255;
            viewRgba[oi + 1] = 236;
            viewRgba[oi + 2] = 166;
            viewRgba[oi + 3] = 255;
          }
        } else if (y === topEdge - 1 || y === botEdge + 1) {
          for (let x = 0; x < VW; x++) {
            const oi = rowStart + x * 4;
            viewRgba[oi] = 126;
            viewRgba[oi + 1] = 234;
            viewRgba[oi + 2] = 255;
            viewRgba[oi + 3] = 255;
          }
        } else {
          const srcY = y < topEdge ? Math.min(VH - 1, y + openHalf) : Math.max(0, y - openHalf);
          const sStart = srcY * VW * 4;
          viewRgba.set(menuRgba.subarray(sStart, sStart + VW * 4), rowStart);
        }
      }
      return viewRgba;
    }
    const t = globalT - INTRO_DUR;
    renderBattleFrameAt(t);
    if (t > movie.duration - 0.36) {
      const fade = smoothStep(clamp013((movie.duration - t) / 0.36));
      if (fade < 0.999) {
        for (let i = 0; i < viewRgba.length; i += 4) {
          viewRgba[i] = Math.round(viewRgba[i] * fade);
          viewRgba[i + 1] = Math.round(viewRgba[i + 1] * fade);
          viewRgba[i + 2] = Math.round(viewRgba[i + 2] * fade);
        }
      }
    }
    return viewRgba;
  }
  function renderSandbox(sceneId, simT, bursts) {
    const srcStage = STAGES[sceneId] || STAGES.A;
    const srcPuddle = PUDDLES[sceneId] || PUDDLES.A;
    worldL.fill(0);
    for (let p = 0, q = 0; p < SW2 * SH2; p++, q += 4) {
      const u32 = 255 << 24 | srcStage[q + 2] << 16 | srcStage[q + 1] << 8 | srcStage[q];
      worldC[p] = u32;
      baseStageC[p] = u32;
    }
    applyLiveEnvironment(sceneId, simT);
    for (const prop of movie.ambientProps || []) {
      if (prop.scene !== sceneId) continue;
      let px = prop.x;
      let py = prop.y;
      let flip = !!prop.flip;
      const ph = prop.phase ?? 0;
      if (prop.orbit) {
        const [rx, ry, freq] = prop.orbit;
        const ang = simT * freq + ph;
        px += Math.sin(ang) * rx;
        py += Math.sin(ang * 2) * ry * 0.65 + Math.cos(ang) * ry * 0.35;
        const vx = Math.cos(ang) * rx * freq;
        if (Math.abs(vx) > 0.5) flip = vx < 0;
      } else if (prop.drift) {
        const [vx, vy, bobAmp, bobFreq] = prop.drift;
        const spanW = SW2 + 120;
        px = ((prop.x + vx * simT + 60) % spanW + spanW) % spanW - 60;
        py = prop.y + vy * ((simT + ph) % 6) + Math.sin(simT * bobFreq + ph) * bobAmp;
        flip = vx < 0;
      }
      if (prop.key === "fountain" || prop.key === "brazier") {
        drawGroundShadow(px, py, 0, prop.key === "fountain" ? 2.1 : 1.15);
      }
      if (prop.glow) {
        const [gr, gg, gb, rad2, str] = prop.glow;
        const fl = 0.84 + 0.16 * Math.sin(simT * 13.5 + ph * 4) * Math.cos(simT * 6.8 + ph);
        addPointGlow(px, py - 14, rad2, gr, gg, gb, str * fl);
      }
      blitBakedFx(worldC, worldL, SW2, SH2, prop.key, simT + ph, px, py, flip, prop.scale ?? 1, prop.alpha ?? 1, prop.light ?? 0.65);
    }
    if (sceneId === "C") {
      const lavaPulse = 0.22 + 0.06 * Math.sin(simT * 4.2);
      addPointGlow(210, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
      addPointGlow(372, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
    }
    const activeCount = bursts ? bursts.length : 0;
    const f1St = resolveFighterPose("shimoha", movie.fighters.shimoha, activeCount > 0 ? 5.65 : 0.35);
    const f2St = resolveFighterPose("yuuen", movie.fighters.yuuen, activeCount > 0 ? 14.85 : 0.35);
    drawGroundShadow(222, FLOOR_Y, 0, 1);
    drawGroundShadow(354, FLOOR_Y, 0, 1);
    drawCharacterToBuffer(worldC, worldL, SW2, SH2, "shimoha", f1St.pose, 222, FLOOR_Y + Math.sin(simT * 3.2) * 0.6, 1, simT, 0, {});
    drawCharacterToBuffer(worldC, worldL, SW2, SH2, "yuuen", f2St.pose, 354, FLOOR_Y + Math.sin(simT * 3.2 + 1.4) * 0.6, -1, simT, 0, {});
    let shakeAmp = 0;
    for (const b of bursts || []) {
      const lt = simT - b.startT;
      if (lt < 0 || lt > b.dur) continue;
      const fade = lt > b.dur - 0.35 ? clamp013((b.dur - lt) / 0.35) : 1;
      blitBakedFx(worldC, worldL, SW2, SH2, b.key, lt, b.x, b.y, !!b.flip, b.scale ?? 1, fade, 1);
      if (lt < 0.45) {
        shakeAmp = Math.max(shakeAmp, (b.shake || 4) * (1 - lt / 0.45));
      }
    }
    for (let y = FLOOR_Y; y < SH2; y++) {
      const mirrorY = FLOOR_Y * 2 - 1 - y;
      if (mirrorY < 0 || mirrorY >= SH2) continue;
      const rowOff = y * SW2;
      const mOff = mirrorY * SW2;
      const distFade = clamp013(1 - (y - FLOOR_Y) / 48);
      for (let x = 0; x < SW2; x++) {
        const m = srcPuddle[rowOff + x];
        if (m < 8) continue;
        const sx = Math.max(0, Math.min(SW2 - 1, x + Math.round(Math.sin(y * 0.38 + simT * 5.2) * 1.4)));
        const si = mOff + sx;
        const di = rowOff + x;
        const sCol = worldC[si];
        if (sCol !== baseStageC[si]) {
          const rk = m / 255 * 0.36 * distFade;
          const dst = worldC[di];
          const inv = 1 - rk;
          worldC[di] = 255 << 24 | Math.round((dst >>> 16 & 255) * inv + (sCol >>> 16 & 255) * rk) << 16 | Math.round((dst >>> 8 & 255) * inv + (sCol >>> 8 & 255) * rk) << 8 | Math.round((dst & 255) * inv + (sCol & 255) * rk);
        }
        const lk = m / 255 * 0.42 * distFade;
        worldL[di * 3] += worldL[si * 3] * lk;
        worldL[di * 3 + 1] += worldL[si * 3 + 1] * lk;
        worldL[di * 3 + 2] += worldL[si * 3 + 2] * lk;
      }
    }
    const shX = shakeAmp > 0.1 ? Math.sin(simT * 57) * shakeAmp : 0;
    const shY = shakeAmp > 0.1 ? Math.cos(simT * 43) * shakeAmp * 0.7 : 0;
    const left = Math.max(0, Math.min(SW2 - VW, Math.round((SW2 - VW) * 0.5 + shX)));
    const top = Math.max(0, Math.min(SH2 - VH, Math.round(118 + shY)));
    for (let vy = 0; vy < VH; vy++) {
      const sRow = (top + vy) * SW2;
      for (let vx = 0; vx < VW; vx++) {
        const si = sRow + left + vx;
        const c = worldC[si];
        const oi = (vy * VW + vx) * 4;
        viewRgba[oi] = Math.min(255, (c & 255) + Math.round(worldL[si * 3]));
        viewRgba[oi + 1] = Math.min(255, (c >>> 8 & 255) + Math.round(worldL[si * 3 + 1]));
        viewRgba[oi + 2] = Math.min(255, (c >>> 16 & 255) + Math.round(worldL[si * 3 + 2]));
        viewRgba[oi + 3] = 255;
      }
    }
    return viewRgba;
  }
  async function initEngine(cfg) {
    movie = cfg.movie;
    STAGES = cfg.stages;
    PUDDLES = cfg.puddles;
    MOVE_TITLES = cfg.moveTitles || [];
    BADGES = cfg.badges || {};
    TOTAL_DUR = Number((INTRO_DUR + movie.duration).toFixed(3));
    LAVA_PIXELS = computeLavaPixels();
    SHATTER2 = buildShatterGrid();
    BURN = buildBurnField();
    await loadMovePoses();
    await bakeAllEffects(cfg.onProgress);
  }
  return __toCommonJS(engine_browser_exports);
})();
