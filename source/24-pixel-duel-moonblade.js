// 夏夏的AI灵感 · 第 24 期《纯代码像素打斗（月影霜镰 · 四象破阵）》核心渲染引擎源码（浏览器版）
// 原片 384×288 逐像素实时绘制引擎（10× 最近邻放大至原生 4K60 3840×2880），特效底座基于 PixelFX (MIT)。

import { createFrame, clearFrame, createFx, Rng } from './pixelfx';
import { FX_MODULES } from './fx_registry.mjs';
import {
  loadMovePoses,
  isInRanges,
  resolveFighterPose,
  resolveArcherState,
  drawCharacterToBuffer,
} from './fighters_browser.mjs';

export const SW = 576;
export const SH = 432;
export const VW = 384;
export const VH = 288;
export const FLOOR_Y = 392;
export const INTRO_DUR = 2.50;
export const FPS = 60;
export let TOTAL_DUR = 35.50;

let movie = null;
let STAGES = null;
let PUDDLES = null;
let MOVE_TITLES = [];
let BADGES = {};

// 升级一：三座舞台活环境预计算（场景 C 熔岩瀑布自动提取 + 枫叶/飞雪/火星）
// ============================================================
let LAVA_PIXELS = null;
function computeLavaPixels() {
  const buf = STAGES.C;
  const xs = [];
  const ys = [];
  const rs = [];
  const gs = [];
  const bs = [];
  for (let y = 232; y <= 354; y++) {
    for (let x = 160; x <= 424; x++) {
      const q = (y * SW + x) * 4;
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
    b: new Uint8Array(bs),
  };
}

const AMBIENT = (() => {
  const R = new Rng(20261130);
  const leaves = Array.from({ length: 22 }, () => ({
    x0: R.range(0, SW),
    y0: R.range(0, FLOOR_Y),
    vx: R.range(-26, -12),
    vy: R.range(14, 28),
    phase: R.range(0, 6.28),
    col: R.range(0, 1) > 0.45 ? [218, 66, 38] : [242, 168, 48],
  }));
  const snow = Array.from({ length: 38 }, () => ({
    x0: R.range(0, SW),
    y0: R.range(0, FLOOR_Y),
    vx: R.range(-14, -4),
    vy: R.range(16, 36),
    phase: R.range(0, 6.28),
    big: R.range(0, 1) > 0.72,
  }));
  const embers = Array.from({ length: 28 }, () => ({
    x0: R.range(30, SW - 30),
    y0: R.range(60, FLOOR_Y),
    vx: R.range(-10, 10),
    vy: R.range(-30, -14),
    phase: R.range(0, 6.28),
    bright: R.range(0.65, 1.0),
  }));
  return { leaves, snow, embers };
})();

const PAL_ICE = ['#0c1c3d', '#163973', '#2368b8', '#3da6e8', '#7ce0ff', '#c9f8ff', '#eefeff', '#ffffff'];
const PAL_SHADOW = ['#090412', '#1f0b2e', '#4d1348', '#961959', '#db2b6f', '#ff6da3', '#ffc7df', '#ffffff'];
const PAL_FIREWORK = ['#380918', '#8a1632', '#d92b48', '#ff6240', '#ffb84d', '#fff0a8', '#ffffff'];
const PAL_FIREWORK_CORE = ['#4a2006', '#944a0c', '#e08b1c', '#ffc845', '#fff2a6', '#fffbe0', '#ffffff'];
const PAL_VOLT = ['#140c38', '#2a1c75', '#4b3ec4', '#6b8cff', '#9ce6ff', '#e0fbff', '#ffffff'];
const PAL_FIRE = ['#2e0806', '#7a190c', '#c93812', '#ff6e1c', '#ffb638', '#fff09e', '#ffffff'];
const PAL_WATER = ['#091e3a', '#144478', '#2275b8', '#44b4ea', '#8ce8ff', '#dcfaff', '#ffffff'];
const PAL_HOLY_ICE = ['#182d59', '#2e65b3', '#5ec0f5', '#b5f0ff', '#fff4c2', '#ffffff'];
const PAL_CLASH = ['#1a3154', '#4094d8', '#99eeff', '#ff9e3d', '#fff0b0', '#ffffff'];
const PAL_ECLIPSE_SHATTER = ['#1f0b2e', '#70185a', '#db3888', '#b8e8ff', '#fff8d4', '#ffffff'];

const FX_CATALOG = {
  scytheReap: ['melee/scythe-reap', 0.95, { palette: PAL_SHADOW, seed: 13 }],
  swordSlashIce: ['melee/sword-slash', 0.72, { palette: PAL_ICE, sparks: ['#ffffff', '#bdf7ff', '#62d4ff', '#2b88d8'], seed: 21 }],
  doubleSlashIce: ['melee/double-slash', 0.78, { palette: PAL_ICE, sparks: ['#ffffff', '#c7f8ff', '#65d6ff', '#2b88d8'], seed: 22 }],
  uppercutIce: ['melee/uppercut', 0.75, { palette: PAL_ICE, sparks: ['#ffffff', '#c7f8ff', '#65d6ff', '#2b88d8'], seed: 23 }],
  spinSlashShadow: ['melee/spin-slash', 0.76, { palette: PAL_SHADOW, sparks: ['#fff0b8', '#ff80a8', '#e02868', '#8a1242'], seed: 24 }],
  thrustIce: ['melee/thrust', 0.56, { palette: PAL_ICE, sparks: ['#ffffff', '#b8f6ff', '#58ceff'], seed: 25 }],
  heavyCleaveShadow: ['melee/heavy-cleave', 1.45, { palette: PAL_SHADOW, stone: '#49526b', seed: 26 }],
  spearSweepShadow: ['melee/spear-sweep', 1.05, { palette: PAL_SHADOW, sparks: ['#fff0b8', '#ff709e', '#d62464'], stone: '#4b3b44', seed: 27 }],

  parry: ['impacts/parry', 0.80, { seed: 31 }],
  shieldIce: ['impacts/shield-block', 0.78, { palette: PAL_ICE, sparks: ['#ffffff', '#c2f7ff', '#62d4ff', '#2a7ec4'], seed: 32 }],
  hitSpark: ['impacts/hit-spark', 0.48, { height: 0, seed: 33 }],
  critHit: ['impacts/crit-hit', 0.85, { height: 0, seed: 34 }],
  heavyLanding: ['impacts/heavy-landing', 0.95, { stone: '#4c5268', seed: 35 }],
  groundSlam: ['impacts/ground-slam', 1.75, { palette: PAL_ICE, stone: '#4a3d46', reach: 108, seed: 36 }],
  sheatheSpark: ['impacts/hit-spark', 0.48, { palette: PAL_ICE, height: 0, seed: 40 }],

  frostNova: ['ice/frost-nova', 1.45, { palette: PAL_ICE, reach: 120, seed: 53 }],
  iceSpikes: ['ice/ice-spikes', 2.45, { palette: PAL_ICE, reach: 180, height: 52, seed: 54 }],
  earthSpike: ['nature/earth-spike', 2.45, { glow: PAL_FIRE, height: 68, seed: 55 }],

  lightningCharge: ['lightning/charge-up', 1.45, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 61 }],
  stormCloud: ['lightning/storm-cloud', 2.40, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 62, _cloudOnly: true }],
  lightningStrike: ['lightning/lightning-strike', 1.85, { palette: PAL_VOLT, sparks: PAL_VOLT, seed: 63 }],
  thunderclap: ['lightning/thunderclap', 1.30, { palette: PAL_VOLT, sparks: PAL_VOLT, reach: 96, seed: 64 }],

  fireworkRocket: ['explosions/firework-rocket', 3.00, { palette: PAL_FIREWORK_CORE, tips: PAL_FIREWORK, seed: 81 }],
  fireworkBurst: ['explosions/firework-burst', 2.85, { palette: PAL_FIREWORK, core: PAL_FIREWORK_CORE, seed: 82 }],
  arrow: ['projectiles/arrow', 0.60, { palette: ['#7a1528', '#d92b4b', '#ff8aa3', '#ffffff'], wind: '#ffe2c2', seed: 83 }],

  magicCircleFire: ['arcane/magic-circle-cast', 2.25, { palette: PAL_FIRE, seed: 91, _topFade: 36 }],
  meteor: ['fire/meteor', 2.50, { palette: PAL_FIRE, stone: '#544a58', seed: 92 }],
  flamePillar: ['fire/flame-pillar', 3.05, { palette: PAL_FIRE, stone: '#4c3630', height: 156, seed: 93 }],

  geyser: ['water/geyser', 2.50, { palette: PAL_WATER, height: 128, seed: 101 }],
  waveCrash: ['water/wave-crash', 2.45, { palette: PAL_WATER, seed: 102 }],
  implosionClash: ['explosions/implosion', 1.45, { palette: PAL_CLASH, seed: 103 }],

  eclipse: ['shadow/eclipse', 2.60, { palette: PAL_SHADOW, seed: 111 }],
  eclipseShatter: ['explosions/implosion', 1.45, { palette: PAL_ECLIPSE_SHATTER, seed: 114 }],
  shadowTendrils: ['shadow/shadow-tendrils', 2.25, { palette: PAL_SHADOW, seed: 112 }],
  holyPillar: ['holy/holy-pillar', 2.95, { palette: PAL_HOLY_ICE, seed: 113, _topFade: 32 }],

  // —— 官方 PixelFX 背景活景小元素（喷泉 / 青蛙 / 蝴蝶 / 飞鸟 / 壁挂火把 / 蝙蝠 / 鬼火 / 三脚火盆） ——
  fountain: ['water/fountain', 2.00, { seed: 3, _ambientLoop: true }],
  frog: ['critters/frog', 2.60, { seed: 1, _ambientLoop: true }],
  butterfly: ['critters/butterfly', 3.20, { seed: 5, _ambientLoop: true }],
  butterflyWarm: [
    'critters/butterfly',
    3.20,
    {
      palette: ['#240a06', '#661d0e', '#ad3612', '#e8681c', '#ffa638', '#ffe088', '#fff8d4'],
      spots: ['#1e0c26', '#742882', '#d468c8', '#ffe4ff'],
      seed: 19,
      _ambientLoop: true,
    },
  ],
  bird: ['critters/bird', 2.40, { seed: 1, _ambientLoop: true }],
  torch: ['fire/torch', 2.00, { seed: 7, _ambientLoop: true }],
  bat: ['critters/bat', 2.40, { seed: 9, _ambientLoop: true }],
  wispIce: ['critters/wisp', 3.20, { seed: 11, _ambientLoop: true }],
  wispFire: [
    'critters/wisp',
    3.20,
    {
      palette: ['#280908', '#681a0e', '#b53412', '#f0681e', '#ffa836', '#ffe48a', '#fffbe0'],
      hover: 26,
      seed: 14,
      _ambientLoop: true,
    },
  ],
  brazier: ['fire/brazier', 3.00, { seed: 8, _ambientLoop: true }],
};

const BAKED_FX = {};
const GLOW_PAD = 48;

async function bakeAllEffects(onProgress) {
  const entries = Object.entries(FX_CATALOG);
  let doneCnt = 0;
  const t0 = Date.now();
  const fps = movie.fxFps || 30;
  for (const [key, [id, dur, rawOpts]] of entries) {
    const { _cloudOnly, _topFade, _ambientLoop, ...opts } = rawOpts;
    const mod = FX_MODULES[id];
    if (!mod) throw new Error('Missing PixelFX module: ' + id);
    const meta = mod.meta;
    const [mw, mh] = meta.size;
    const [mox, moy] = meta.origin;
    const pad = key === 'arrow' ? 8 : GLOW_PAD;
    const w = mw + pad * 2;
    const h = mh + pad * 2;
    const ox = mox + pad;
    const oy = moy + pad;

    const n = Math.max(1, Math.ceil(dur * fps));
    const frame = createFrame(w, h);
    const fx = createFx(mod, { x: ox, y: oy, ...opts });
    // 循环背景道具预热一整圈进入稳态（避免第 0 帧喷泉刚出水、火把刚点着）
    if (_ambientLoop || meta.loop) {
      for (let warm = 0; warm < n; warm++) fx.update(1 / fps);
    }
    const frames = new Array(n);
    const needsFull =
      key === 'arrow' ||
      movie.effects.some((e) => e.key === key && Math.abs((e.scale ?? 1) - 1) >= 0.01) ||
      (movie.ambientProps || []).some((p) => p.key === key && Math.abs((p.scale ?? 1) - 1) >= 0.01);

    for (let i = 0; i < n; i++) {
      if (i > 0) fx.update(1 / fps);
      clearFrame(frame);
      fx.draw(frame);

      const light = frame.light;
      const color = frame.color;
      if (_cloudOnly) {
        const cutY = Math.max(0, oy - 86);
        color.fill(0, cutY * w);
        light.fill(0, cutY * w);
      }
      if (_topFade) {
        const yStart = pad;
        const yEnd = Math.min(h, pad + _topFade);
        for (let y = 0; y < yEnd; y++) {
          const k = y <= yStart ? 0 : (y - yStart) / _topFade;
          const rowOff = y * w;
          for (let x = 0; x < w; x++) {
            const p = rowOff + x;
            const c = color[p];
            if ((c >>> 24) > 0) {
              const na = Math.round(((c >>> 24) & 255) * k);
              color[p] = (na << 24) | (c & 0xffffff);
            }
            const l = light[p] & 0xffffff;
            if (l) {
              const lr = Math.round((l & 255) * k);
              const lg = Math.round(((l >>> 8) & 255) * k);
              const lb = Math.round(((l >>> 16) & 255) * k);
              light[p] = (lb << 16) | (lg << 8) | lr;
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
            const k = fy * fxk;
            if (k < 1) {
              const p = y * w + x;
              const l = light[p] & 0xffffff;
              if (l) {
                const lr = Math.round((l & 255) * k);
                const lg = Math.round(((l >>> 8) & 255) * k);
                const lb = Math.round(((l >>> 16) & 255) * k);
                light[p] = (lb << 16) | (lg << 8) | lr;
              }
            }
          }
        }
      }

      let cnt = 0;
      const total = w * h;
      for (let p = 0; p < total; p++) {
        if ((color[p] >>> 24) > 0 || (light[p] & 0xffffff) !== 0) cnt++;
      }
      const idxArr = new Uint32Array(cnt);
      const colArr = new Uint32Array(cnt);
      const lgtArr = new Uint32Array(cnt);
      let k = 0;
      for (let p = 0; p < total; p++) {
        const c = color[p];
        const l = light[p] & 0xffffff;
        if ((c >>> 24) > 0 || l !== 0) {
          idxArr[k] = p;
          colArr[k] = c;
          lgtArr[k] = l;
          k++;
        }
      }
      frames[i] = needsFull
        ? { idx: idxArr, col: colArr, lgt: lgtArr, fullC: new Uint32Array(color), fullL: new Uint32Array(light) }
        : { idx: idxArr, col: colArr, lgt: lgtArr };
    }
    BAKED_FX[key] = { w, h, ox, oy, n, fps, loop: !!meta.loop, frames };
    doneCnt++;
    if (onProgress) onProgress(doneCnt, entries.length);
    if (doneCnt % 4 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  console.log(`已预烘焙 ${Object.keys(BAKED_FX).length} 组防方框留白 PixelFX 特效（耗时 ${((Date.now() - t0) / 1000).toFixed(2)}s）`);
}

// ============================================================
// 换景一：56 块带实景纹理碎冰网格（6.02s 场景 A -> B）
// ============================================================
function buildShatterGrid() {
  const R = new Rng(20261127);
  const Ix = VW * 0.44;
  const Iy = VH * 0.62;
  const NR = 14;
  const RINGS = [0, 22, 54, 102, 175, 290];
  const ang = Array.from({ length: NR }, (_, i) => ((i + R.range(-0.22, 0.22)) / NR) * Math.PI * 2);

  const verts = ang.map((a) =>
    RINGS.map((r, j) => {
      if (j === 0) return [Ix, Iy];
      const rr = r * R.range(0.86, 1.14);
      const aa = a + R.range(-0.06, 0.06);
      return [Ix + Math.cos(aa) * rr, Iy + Math.sin(aa) * rr];
    })
  );

  const crackLines = [];
  for (let i = 0; i < NR; i++) {
    for (let j = 0; j < RINGS.length - 1; j++) {
      const A = verts[i][j];
      const B = verts[i][j + 1];
      const dist = Math.hypot(A[0] - Ix, A[1] - Iy);
      crackLines.push({ ax: A[0], ay: A[1], bx: B[0], by: B[1], t0: dist / 760 });
    }
    const i2 = (i + 1) % NR;
    for (let j = 1; j < RINGS.length - 1; j++) {
      const A = verts[i][j];
      const B = verts[i2][j];
      const dist = Math.hypot(A[0] - Ix, A[1] - Iy);
      crackLines.push({ ax: A[0], ay: A[1], bx: B[0], by: B[1], t0: dist / 620 + 0.04 });
    }
  }

  const shards = [];
  for (let i = 0; i < NR; i++) {
    const i2 = (i + 1) % NR;
    for (let j = 0; j < RINGS.length - 1; j++) {
      const poly =
        j === 0
          ? [verts[i][0], verts[i][1], verts[i2][1]]
          : [verts[i][j], verts[i][j + 1], verts[i2][j + 1], verts[i2][j]];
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
      const speed = 130 + (1 - Math.min(1, d / 240)) * 200 + R.range(-25, 45);
      shards.push({
        poly,
        cx,
        cy,
        minX: Math.max(0, Math.floor(minX)),
        maxX: Math.min(VW - 1, Math.ceil(maxX)),
        minY: Math.max(0, Math.floor(minY)),
        maxY: Math.min(VH - 1, Math.ceil(maxY)),
        vx: (dx / d) * speed + R.range(-30, 30),
        vy: (dy / d) * speed - R.range(40, 120),
        rotV: R.range(-5.2, 5.2),
        delay: (d / 280) * 0.12 + R.range(0, 0.04),
      });
    }
  }

  const pointInPoly = (px, py, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  };
  for (const sh of shards) {
    const xs = [];
    const ys = [];
    const edges = [];
    const maskW = sh.maxX - sh.minX + 1;
    const maskH = sh.maxY - sh.minY + 1;
    const mask = new Uint8Array(maskW * maskH);
    for (let y = sh.minY; y <= sh.maxY; y++) {
      for (let x = sh.minX; x <= sh.maxX; x++) {
        if (!pointInPoly(x + 0.5, y + 0.5, sh.poly)) continue;
        const isEdge =
          !pointInPoly(x - 0.5, y + 0.5, sh.poly) ||
          !pointInPoly(x + 1.5, y + 0.5, sh.poly) ||
          !pointInPoly(x + 0.5, y - 0.5, sh.poly) ||
          !pointInPoly(x + 0.5, y + 1.5, sh.poly);
        xs.push(x);
        ys.push(y);
        edges.push(isEdge ? 1 : 0);
        mask[(y - sh.minY) * maskW + (x - sh.minX)] = isEdge ? 2 : 1;
      }
    }
    sh.pxX = new Int16Array(xs);
    sh.pxY = new Int16Array(ys);
    sh.pxEdge = new Uint8Array(edges);
    sh.maskW = maskW;
    sh.maskH = maskH;
    sh.mask = mask;
  }
  return { Ix, Iy, crackLines, shards };
}
let SHATTER = null;

// ============================================================
// 换景二：有机像素烈焰灼烧场 + 飞散火星（22.55s 场景 B -> C）
// ============================================================
function buildBurnField() {
  const ox = VW * movie.burnTransition.originFrac[0];
  const oy = VH * movie.burnTransition.originFrac[1];
  const maxD = Math.hypot(Math.max(ox, VW - ox), Math.max(oy, VH - oy));
  const field = new Float32Array(VW * VH);
  const hash2 = (ix, iy) => {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 20261127;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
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
      const fbm = vNoise(px, py, 28) * 0.55 + vNoise(px, py, 12) * 0.30 + vNoise(px, py, 5) * 0.15;
      const lift = ((VH - py) / VH) * 0.08;
      field[y * VW + x] = dist * 0.72 + fbm * 0.34 - lift;
    }
  }
  const R = new Rng(20261129);
  const sparks = Array.from({ length: 84 }, () => ({
    x: R.range(12, VW - 12),
    y: R.range(18, VH - 12),
    vx: R.range(-26, 26),
    vy: R.range(-95, -36),
    size: R.range(0, 1) > 0.65 ? 2 : 1,
    phase: R.range(0, 6.28),
  }));
  return { field, sparks };
}
let BURN = null;

// ============================================================
// 升级四：极简 16-bit 像素格斗 HUD（血条 + 迟滞扣血 + 蓄力气槽 + 自动隐身）
// ============================================================
const PIXEL_FONT = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '101', '101', '101'],
  N: ['111', '101', '101', '101', '101'],
  O: ['111', '101', '101', '101', '111'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  W: ['101', '101', '101', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  '!': ['010', '010', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

// 结尾像素印章片名「月影霜镰」16x16 精雕点阵字模（零外部字体依赖）
const CN_TITLE_FONT = {
  月: [
    '................',
    '....111111111...',
    '....11.....11...',
    '....11.....11...',
    '....111111111...',
    '....11.....11...',
    '....11.....11...',
    '....111111111...',
    '....11.....11...',
    '....11.....11...',
    '....1......11...',
    '...11......11...',
    '...11.....111...',
    '...1......11....',
    '................',
    '................',
  ],
  影: [
    '................',
    '...........1....',
    '..111111...11...',
    '..1....1..11....',
    '..111111..1.....',
    '....11...11.....',
    '.111111111..1...',
    '...........11...',
    '..111111..11....',
    '..1....1.11.....',
    '..111111....11..',
    '..1..1.1...11...',
    '..1..1.1..11....',
    '.1..11...11.....',
    '....1...11......',
    '................',
  ],
  霜: [
    '................',
    '...1111111111...',
    '.......1........',
    '.1111111111111..',
    '.1.111.1.111.1..',
    '.......1........',
    '...111.1.111....',
    '....1..111111...',
    '.1111111....1...',
    '...11..111111...',
    '...111.1....1...',
    '..1111.111111...',
    '.11.1..1....1...',
    '.1..1..111111...',
    '...11.......1...',
    '................',
  ],
  镰: [
    '................',
    '..11.....1......',
    '..1...11111111..',
    '.111111.1..1....',
    '.1....11111111..',
    '..111.1.1.1.....',
    '..1...1111111...',
    '..1...1.1.1.1...',
    '.1111111111111..',
    '..1..11.1.1.1...',
    '..1..1.111111...',
    '..1111..1.11....',
    '..11.1.11.111...',
    '..1.11111.1.11..',
    '....1.....1.....',
    '................',
  ],
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smoothStep = (u) => u * u * (3 - 2 * u);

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
      const u = clamp01((t - t0) / Math.max(1e-5, t1 - t0));
      return v0 + (v1 - v0) * u;
    }
  }
  return pts[pts.length - 1][1];
}

function getHudAlpha(t) {
  let a = 1.0;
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
            if (gl[gy][gx] === '1') {
              setPx(cx + gx + 1, y0 + gy + 1, 8, 10, 18, a * 0.85); // 1px 硬黑阴影保证清晰可读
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

  // —— 顶部极简 16-bit 血条（仅占画顶 10px 高度，通透不压迫画面） ——
  const barW = 154;
  const barH = 6;
  const topY = 9;

  // 左侧：霜刃（向中心方向扣血）
  const lx = 14 + shShake;
  const ly = topY;
  fillRect(lx - 1, ly - 1, barW + 2, barH + 2, 10, 14, 24, 0.88);
  fillRect(lx, ly, barW, barH, 24, 30, 48, 0.72);
  const shLagW = Math.round((shLag / 100) * barW);
  const shNowW = Math.round((shNow.val / 100) * barW);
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
  // 外细金属描边
  fillRect(lx - 1, ly - 1, barW + 2, 1, 145, 228, 255, 0.65);
  drawText('SHIMOHA', lx, ly + barH + 3, 212, 246, 255, 0.92);

  // 右侧：幽镰（从右向左靠近中心扣血）
  const rx = VW - 14 - barW + yuShake;
  const ry = topY;
  fillRect(rx - 1, ry - 1, barW + 2, barH + 2, 14, 8, 22, 0.88);
  fillRect(rx, ry, barW, barH, 36, 18, 38, 0.72);
  const yuLagW = Math.round((yuLag / 100) * barW);
  const yuNowW = Math.round((yuNow.val / 100) * barW);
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
  drawText('YUUEN', rx + barW - 20, ry + barH + 3, 255, 206, 226, 0.92);

  // 中央经典街机倒计时框（99 -> 57，KO 后显示 KO）
  const cxBox = VW / 2 - 11;
  fillRect(cxBox, 6, 22, 12, 10, 12, 22, 0.90);
  fillRect(cxBox, 6, 22, 1, 255, 214, 118, 0.80);
  fillRect(cxBox, 17, 22, 1, 255, 214, 118, 0.50);
  if (t >= movie.hud.koAt) {
    const koFlash = 0.65 + 0.35 * Math.sin(t * 26);
    drawText('KO', cxBox + 7, 10, 255, Math.round(230 * koFlash + 25), 96, 1.0);
  } else {
    const secLeft = Math.max(0, 99 - Math.floor(t));
    drawText(String(secLeft).padStart(2, '0'), cxBox + 7, 10, 255, 232, 152, 0.96);
  }

  // —— 底部极细必杀气槽（满格闪烁 MAX，提示即将释放独立大招！） ——
  const mW = 104;
  const mH = 4;
  const mY = VH - 10;
  const shM = clamp01(sampleLinearSeries(movie.hud.meter.shimoha, t) / 100);
  const yuM = clamp01(sampleLinearSeries(movie.hud.meter.yuuen, t) / 100);
  const pulse = 0.55 + 0.45 * Math.sin(t * 22);

  // 左气槽（霜刃）
  fillRect(13, mY - 1, mW + 2, mH + 2, 8, 12, 22, 0.84);
  const shMW = Math.round(shM * mW);
  const shMax = shM >= 0.99;
  fillRect(14, mY, shMW, mH, shMax ? 255 : 88, shMax ? Math.round(220 + 35 * pulse) : 210, shMax ? Math.round(140 + 115 * pulse) : 255, 0.92);
  if (shMax) {
    fillRect(13, mY - 1, mW + 2, 1, 255, 245, 180, 0.92);
    drawText('MAX', 14 + mW + 4, mY - 1, 255, 238, 148, 0.95);
  }

  // 右气槽（幽镰）
  const rmX = VW - 14 - mW;
  fillRect(rmX - 1, mY - 1, mW + 2, mH + 2, 12, 8, 22, 0.84);
  const yuMW = Math.round(yuM * mW);
  const yuMax = yuM >= 0.99;
  fillRect(rmX + (mW - yuMW), mY, yuMW, mH, 255, yuMax ? Math.round(210 + 45 * pulse) : 82, yuMax ? Math.round(125 + 125 * pulse) : 148, 0.92);
  if (yuMax) {
    fillRect(rmX - 1, mY - 1, mW + 2, 1, 255, 240, 175, 0.92);
    drawText('MAX', rmX - 15, mY - 1, 255, 225, 138, 0.95);
  }

  // —— 4 处极简街机像素战报（PARRY! / GUARD! / 2X PARRY! / CLASH! / COUNTER!） ——
  for (const co of movie.callouts || []) {
    if (t < co.t || t > co.t + co.dur) continue;
    const dt = t - co.t;
    const u = dt / co.dur;
    const pop = dt < 0.08 ? smoothStep(dt / 0.08) : u > 0.78 ? 1 - smoothStep((u - 0.78) / 0.22) : 1.0;
    const slide = Math.round((1 - Math.min(1, dt / 0.08)) * 8);
    const tw = co.text.length * 4 - 1;
    const boxW = tw + 8;
    const bx =
      co.side === 'center'
        ? Math.round(VW / 2 - boxW / 2)
        : co.side === 'right'
        ? VW - 14 - boxW + slide
        : 14 - slide;
    const by = co.side === 'center' ? 24 : 26;
    const [cr, cg, cb] = co.color;
    fillRect(bx, by, boxW, 9, 10, 12, 22, 0.82 * pop);
    fillRect(bx, by, boxW, 1, cr, cg, cb, 0.90 * pop);
    fillRect(bx, by + 8, boxW, 1, cr, cg, cb, 0.45 * pop);
    fillRect(bx, by, 2, 9, cr, cg, cb, 0.95 * pop);
    drawText(co.text, bx + 4, by + 2, cr, cg, cb, pop);
  }
}

// ============================================================
// 开场 READY -> FIGHT! · 子弹时间 K.O. 劈屏 · 结尾《月影霜镰》像素印章落款
// ============================================================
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

  const drawScaledAscii = (str, cx, cy, scale, topRgb, botRgb, a, spacing = 1) => {
    const totalW = (str.length * (3 + spacing) - spacing) * scale;
    const totalH = 5 * scale;
    let ox = Math.round(cx - totalW / 2);
    const oy = Math.round(cy - totalH / 2);
    for (const ch of str) {
      const gl = PIXEL_FONT[ch];
      if (gl) {
        for (let gy = 0; gy < 5; gy++) {
          const frac = gy / 4;
          const r = Math.round(topRgb[0] * (1 - frac) + botRgb[0] * frac);
          const g = Math.round(topRgb[1] * (1 - frac) + botRgb[1] * frac);
          const b = Math.round(topRgb[2] * (1 - frac) + botRgb[2] * frac);
          for (let gx = 0; gx < 3; gx++) {
            if (gl[gy][gx] !== '1') continue;
            // 硬黑重影 + 主像素块
            fillBox(ox + gx * scale + Math.max(1, scale >> 1), oy + gy * scale + Math.max(1, scale >> 1), scale, scale, 8, 8, 16, a * 0.9);
            fillBox(ox + gx * scale, oy + gy * scale, scale, scale, r, g, b, a);
          }
        }
      }
      ox += (3 + spacing) * scale;
    }
  };

  const drawPixelBitmap = (bmp, ox0, oy0, topRgb, botRgb, a, sheen = 0) => {
    if (!bmp || a <= 0.01) return;
    const bw = bmp.w;
    const bh = bmp.h;
    const rows = bmp.rows;
    // 1px 实黑 8 邻域描边 + 2px 投影
    for (let y = 0; y < bh; y++) {
      const row = rows[y];
      for (let x = 0; x < bw; x++) {
        if (row[x] !== '1') continue;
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
        if (row[x] === '1') blendPx(ox0 + x, oy0 + y, r, g, b, a);
      }
    }
  };

  // 绘制统一风格的 16-bit 复古 RPG/街机双金边像素对话框（首尾界面严格成套呼应）
  const drawRpgFrame = (x0, y0, w, h, tagText, a) => {
    // 外阴影 + 深邃靛黑内底 + 2px 微扫描线质感
    fillBox(x0 + 3, y0 + 3, w, h, 4, 4, 10, 0.72 * a);
    fillBox(x0, y0, w, h, 10, 13, 28, 0.90 * a);
    for (let y = y0 + 2; y < y0 + h - 2; y += 2) {
      fillBox(x0 + 2, y, w - 4, 1, 22, 28, 52, 0.24 * a);
    }
    // 双层像素金边（外暖金 + 内暗槽 + 亮金角钉）
    fillBox(x0, y0, w, 1, 244, 206, 118, 0.96 * a);
    fillBox(x0, y0 + h - 1, w, 1, 212, 166, 86, 0.92 * a);
    fillBox(x0, y0, 1, h, 244, 206, 118, 0.96 * a);
    fillBox(x0 + w - 1, y0, 1, h, 212, 166, 86, 0.92 * a);
    fillBox(x0 + 2, y0 + 2, w - 4, 1, 96, 128, 176, 0.62 * a);
    fillBox(x0 + 2, y0 + h - 3, w - 4, 1, 96, 128, 176, 0.50 * a);
    fillBox(x0 + 2, y0 + 2, 1, h - 4, 96, 128, 176, 0.62 * a);
    fillBox(x0 + w - 3, y0 + 2, 1, h - 4, 96, 128, 176, 0.50 * a);
    // 四角精雕像素铆钉
    for (const [cx, cy] of [
      [x0 + 2, y0 + 2],
      [x0 + w - 5, y0 + 2],
      [x0 + 2, y0 + h - 5],
      [x0 + w - 5, y0 + h - 5],
    ]) {
      fillBox(cx, cy, 3, 3, 255, 232, 158, 0.96 * a);
      blendPx(cx + 1, cy + 1, 136, 92, 34, 0.92 * a);
    }
    // 顶部像素标签小牌（SYSTEM / CLEAR）
    if (tagText) {
      const tw = tagText.length * 4 - 1;
      const bw = tw + 12;
      const bx = Math.round(x0 + (w - bw) / 2);
      const by = y0 - 5;
      fillBox(bx, by, bw, 11, 14, 18, 36, 0.96 * a);
      fillBox(bx, by, bw, 1, 255, 224, 136, 0.95 * a);
      fillBox(bx, by + 10, bw, 1, 132, 224, 255, 0.80 * a);
      fillBox(bx, by, 1, 11, 255, 224, 136, 0.92 * a);
      fillBox(bx + bw - 1, by, 1, 11, 255, 224, 136, 0.92 * a);
      drawScaledAscii(tagText, bx + bw / 2, by + 5.5, 1, [255, 246, 198], [156, 234, 255], a, 1);
    }
  };

  // 绘制像素风可选菜单按钮（支持未选中 / 高亮选中带跳动 ▶ / 确认闪光三态）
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
      fillBox(bx, by, bw, bh, 14, 18, 34, 0.80 * a);
      fillBox(bx, by, bw, 1, 74, 88, 122, 0.72 * a);
      fillBox(bx, by + bh - 1, bw, 1, 56, 68, 98, 0.72 * a);
      fillBox(bx, by, 1, bh, 68, 82, 114, 0.72 * a);
      fillBox(bx + bw - 1, by, 1, bh, 68, 82, 114, 0.72 * a);
    }
    if (selected) {
      // 经典 5px 宽像素三角箭头 ▶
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

  // 1) 开场 0.06~0.47s：READY（清冷冰金横带，精准对齐 Ready 播报）
  if (t >= 0.06 && t <= 0.47) {
    const dt = t - 0.06;
    const u = dt / 0.41;
    const a = dt < 0.05 ? smoothStep(dt / 0.05) : u > 0.80 ? 1 - smoothStep((u - 0.80) / 0.20) : 1.0;
    const bandW = Math.round(VW * (0.45 + 0.55 * Math.min(1, dt / 0.07)));
    const bx = Math.round((VW - bandW) / 2);
    fillBox(bx, 114, bandW, 24, 8, 12, 22, 0.58 * a);
    fillBox(bx, 114, bandW, 1, 140, 232, 255, 0.85 * a);
    fillBox(bx, 137, bandW, 1, 255, 212, 122, 0.72 * a);
    drawScaledAscii('READY', VW / 2, 126, 2, [242, 252, 255], [132, 226, 255], a, 2);
  }

  // 2) 开场 0.49~0.88s：GO!（炽金红冲击弹出，精准对齐 Go! 播报）
  if (t >= 0.49 && t <= 0.88) {
    const dt = t - 0.49;
    const u = dt / 0.39;
    const a = dt < 0.04 ? dt / 0.04 : u > 0.65 ? 1 - smoothStep((u - 0.65) / 0.35) : 1.0;
    const flash = dt < 0.06 ? 1 - dt / 0.06 : 0;
    fillBox(0, 110, VW, 32, 18, 8, 16, 0.54 * a);
    fillBox(0, 110, VW, 1, 255, 224, 126, 0.92 * a);
    fillBox(0, 141, VW, 1, 255, 92, 108, 0.85 * a);
    drawScaledAscii(
      'GO!',
      VW / 2,
      126,
      3,
      [255, Math.round(248 - 10 * (1 - flash)), Math.round(190 + 65 * flash)],
      [255, 112, 72],
      a,
      2
    );
  }

  // 3) 39.32~39.88s 子弹时间慢镜：斜角黑金电影斩击条 + 巨幅像素 K.O. 劈屏！
  const sm = movie.slowMo;
  if (sm && t >= sm.start && t <= sm.end + 0.08) {
    const dt = t - sm.start;
    const dur = sm.end - sm.start;
    const a = dt < 0.05 ? dt / 0.05 : dt > dur ? 1 - smoothStep((dt - dur) / 0.08) : 1.0;
    const cy = 96;
    const bandH = 34;
    const sweep = Math.min(1, dt / 0.075);
    const xMax = Math.round(VW * sweep);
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
      'K.O.',
      VW / 2,
      cy,
      popScale,
      [255, 252, Math.round(212 + 43 * koGlow)],
      [255, 92, 78],
      a,
      1
    );
  }

  // 4) 片尾 28.62~31.50s：16-bit 游戏通关结算界面 GAME CLEAR（去掉视频标题，保留开源仓库与重播/退出按钮）
  if (t >= 28.62) {
    const dt = t - 28.62;
    const a = smoothStep(clamp01(dt / 0.28));
    // 柔暗熔岩古殿背景 + 细复古扫描线，突出街机结算面板同时透出下方双侠与流动岩浆
    fillBox(0, 0, VW, VH, 6, 5, 14, 0.44 * a);
    for (let y = 0; y < VH; y += 2) {
      fillBox(0, y, VW, 1, 0, 0, 0, 0.10 * a);
    }

    // 顶部经典街机大字「GAME CLEAR」（金白至炽琥珀渐变，无视频标题）
    const titlePop = dt < 0.10 ? smoothStep(dt / 0.10) : 1.0;
    const titleY = Math.round(38 - (1 - titlePop) * 8);
    const sheen = dt < 0.22 ? 1 - dt / 0.22 : 0;
    drawScaledAscii(
      'GAME CLEAR',
      VW / 2,
      titleY,
      3,
      [255, Math.min(255, Math.round(248 + 7 * sheen)), Math.min(255, Math.round(196 + 59 * sheen))],
      [255, 146, 68],
      a,
      1
    );

    // 居中 16-bit 双金边结算对话窗（与片头开始菜单完全同款设计语言）
    const boxA = smoothStep(clamp01((dt - 0.10) / 0.26));
    if (boxA > 0.01) {
      const bx = 56;
      const by = 68;
      const bw = 272;
      const bh = 152;
      drawRpgFrame(bx, by, bw, bh, 'CLEAR', boxA);

      // 第一行：纯代码像素动画 · 源码已开源
      if (BADGES.outroLine1) {
        const b1 = BADGES.outroLine1.bitmap;
        drawPixelBitmap(b1, Math.round((VW - b1.w) / 2), by + 22, [255, 246, 206], [255, 202, 108], boxA);
      }

      // 居中高亮开源仓库奖励槽：Github：xiaxia-motion-library
      const repoA = smoothStep(clamp01((dt - 0.22) / 0.26));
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

      // 细金分隔线 + 菱形中饰
      fillBox(bx + 22, by + 84, bw - 44, 1, 244, 206, 118, 0.48 * boxA);
      for (const [ox, oy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
        blendPx(Math.round(VW / 2) + ox, by + 84 + oy, 255, 224, 136, 0.88 * boxA);
      }

      // 底部镜像游戏菜单按钮：[ ▶ 重播 ]  [   退出 ]
      const btnA = smoothStep(clamp01((dt - 0.34) / 0.24));
      if (btnA > 0.01) {
        const bobX = Math.round(Math.sin(dt * 12) * 1.5);
        drawMenuButton(98, by + 100, 82, 30, BADGES.outroReplay?.bitmap, true, 0, bobX, btnA);
        drawMenuButton(204, by + 100, 82, 30, BADGES.outroQuit?.bitmap, false, 0, 0, btnA);
      }
    }
  }

  // 5) 9 处像素招式字幕带（底部安全区 cy=250，避让底栏气槽与天空主景，严格随配音出现）
  for (const mt of MOVE_TITLES) {
    if (t < mt.t0 || t > mt.t1) continue;
    const dt = t - mt.t0;
    const rem = mt.t1 - t;
    const inDur = 0.075;
    const outDur = 0.10;
    const inK = dt < inDur ? 1 - Math.pow(1 - dt / inDur, 3) : 1.0;
    const outK = rem < outDur ? smoothStep(rem / outDur) : 1.0;
    const a = clamp01(inK * outK);
    if (a <= 0.01) continue;

    const bmp = mt.bitmap;
    const bw = bmp.w;
    const bh = bmp.h;
    const cy = mt.id === '05_archers' ? 262 : 250;
    const ribW = bw + 30;
    const ribH = bh + 8;
    const slideDir = mt.slide === 'left' ? -1 : mt.slide === 'right' ? 1 : 0;
    const shiftX = Math.round(slideDir * (1 - inK) * 18 - slideDir * (1 - outK) * 5);
    const rx0 = Math.round((VW - ribW) / 2) + shiftX;
    const ry0 = cy - (ribH >> 1);
    const [er, eg, eb] = mt.edgeRgb;
    const [bgr, bgg, bgb] = mt.bgRgb;
    const sheen = dt < 0.09 ? 1 - dt / 0.09 : 0;

    // 斜切刀锋半透深色底带 + 上下 1px 元素流光边线
    const expand = mt.slide === 'center' ? 0.35 + 0.65 * inK : 1.0;
    const visHalf = Math.round((ribW * expand) / 2);
    const ribMid = rx0 + (ribW >> 1);
    for (let dy = 0; dy < ribH; dy++) {
      const skew = ((ribH >> 1) - dy) >> 1;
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

    // 左右菱形像素小徽标
    for (const sx of [rx0 + 7, rx0 + ribW - 8]) {
      for (const [ox, oy] of [
        [0, -2], [-1, -1], [0, -1], [1, -1],
        [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
        [-1, 1], [0, 1], [1, 1], [0, 2],
      ]) {
        blendPx(sx + ox, cy + oy, er, eg, eb, 0.94 * a);
      }
    }

    // 1px 实黑 8 邻域描边 + 2px 投影，确保在纯白闪光/熔岩/冰雾上均 100% 锐利可读
    const ox0 = Math.round((VW - bw) / 2) + shiftX;
    const oy0 = cy - (bh >> 1);
    const rows = bmp.rows;
    for (let y = 0; y < bh; y++) {
      const row = rows[y];
      for (let x = 0; x < bw; x++) {
        if (row[x] !== '1') continue;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            blendPx(ox0 + x + dx, oy0 + y + dy, 6, 6, 12, 0.94 * a);
          }
        }
        blendPx(ox0 + x + 2, oy0 + y + 2, 4, 4, 10, 0.68 * a);
      }
    }

    // 纵向双色元素渐变正文 + 登场 4 帧瞬闪高光
    const [tr, tg, tb] = mt.topRgb;
    const [br, bg, bb] = mt.botRgb;
    for (let y = 0; y < bh; y++) {
      const f = y / Math.max(1, bh - 1);
      const r = Math.min(255, Math.round(tr * (1 - f) + br * f + 65 * sheen));
      const g = Math.min(255, Math.round(tg * (1 - f) + bg * f + 65 * sheen));
      const b = Math.min(255, Math.round(tb * (1 - f) + bb * f + 65 * sheen));
      const row = rows[y];
      for (let x = 0; x < bw; x++) {
        if (row[x] === '1') blendPx(ox0 + x, oy0 + y, r, g, b, a);
      }
    }
  }
}

// ============================================================
// 通用工具：插值、相机、震屏、卡肉与特效绘制
// ============================================================
function sampleCamera(t) {
  const ks = movie.camera;
  if (t <= ks[0][0]) return { x: ks[0][1], y: ks[0][2], zoom: ks[0][3] };
  for (let i = 1; i < ks.length; i++) {
    const [t0, x0, y0, z0] = ks[i - 1];
    const [t1, x1, y1, z1, mode] = ks[i];
    if (t <= t1) {
      let u = clamp01((t - t0) / Math.max(1e-5, t1 - t0));
      if (mode === 'out') u = 1 - (1 - u) * (1 - u);
      else if (mode === 'in') u = u * u;
      else u = smoothStep(u);
      return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, zoom: z0 + (z1 - z0) * u };
    }
  }
  const last = ks[ks.length - 1];
  return { x: last[1], y: last[2], zoom: last[3] };
}

// 将现实时间 t 映射为带子弹时间慢镜的逻辑仿真时间 simT（单调确定，随机跳帧逐像素一致）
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

// 查询某角色在当前时刻的受击白闪、微抖与格挡冷光状态
function getHitReaction(who, t) {
  let hitFlash = 0;
  let guardFlash = 0;
  let jitterX = 0;
  for (const hr of movie.hitReactions || []) {
    if (hr.who !== who) continue;
    const dt = t - hr.t;
    if (dt < 0) continue;
    if (hr.kind === 'hit' && dt < 0.085) {
      const k = dt < 0.052 ? 1.0 : 1 - (dt - 0.052) / 0.033;
      hitFlash = Math.max(hitFlash, k);
      jitterX += Math.sin(dt * 240) * 1.6 * (1 - dt / 0.085);
    } else if (hr.kind === 'guard' && dt < 0.12) {
      const k = 1 - dt / 0.12;
      guardFlash = Math.max(guardFlash, k);
    }
  }
  return { hitFlash, guardFlash, jitterX };
}

// 查询 3 次改天换地超必杀暗屏闪星（Super Flash）状态
function getActiveSuperFlash(t) {
  for (const sf of movie.superFlashes || []) {
    if (t >= sf.t && t < sf.t + sf.dur) {
      const dt = t - sf.t;
      const u = dt / sf.dur;
      const env = dt < 0.03 ? dt / 0.03 : dt > sf.dur - 0.07 ? (sf.dur - dt) / 0.07 : 1.0;
      return { ...sf, dt, u, env: clamp01(env) };
    }
  }
  return null;
}

// 绘制格挡成功时脚底向后摩擦甩出的像素滑步火星
function drawGuardSkidSparks(t, fStates) {
  for (const hr of movie.hitReactions || []) {
    if (hr.kind !== 'guard') continue;
    const dt = t - hr.t;
    if (dt < 0 || dt > 0.28) continue;
    const fsData = fStates[hr.who];
    if (!fsData) continue;
    const fx = fsData.track.x;
    const fy = FLOOR_Y + fsData.track.y;
    const backDir = -fsData.track.face;
    const life = 1 - dt / 0.28;
    for (let k = 0; k < 8; k++) {
      const seed = hr.t * 31 + k * 7.3 + (hr.who === 'yuuen' ? 5 : 0);
      const vx = backDir * (26 + (k % 4) * 18) + Math.sin(seed) * 10;
      const vy = -(22 + ((k * 11) % 28));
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

// 绘制超必杀发动瞬间的暗屏速度线、收缩聚能环与十字星芒
function drawSuperFlashOverlay(sf) {
  const { x: cx, y: cy, color, u, env } = sf;
  const [cr, cg, cb] = color;
  // 1) 压暗整幅背景画面（施法者随后以全亮叠加在最前景！）
  const dim = 1 - 0.72 * env;
  for (let i = 0; i < worldC.length; i++) {
    const c = worldC[i];
    worldC[i] =
      (255 << 24) |
      (Math.round(((c >>> 16) & 255) * dim) << 16) |
      (Math.round(((c >>> 8) & 255) * dim) << 8) |
      Math.round((c & 255) * dim);
    worldL[i * 3] *= dim * 0.7;
    worldL[i * 3 + 1] *= dim * 0.7;
    worldL[i * 3 + 2] *= dim * 0.7;
  }

  // 2) 12 条细锐像素放射速度线
  for (let k = 0; k < 12; k++) {
    const ang = (k / 12) * Math.PI * 2 + u * 0.45;
    const r0 = 14 + (k % 3) * 8 + u * 18;
    const r1 = 155 + (k % 2) * 45;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = r0; r < r1; r += 2) {
      const fade = (1 - (r - r0) / (r1 - r0)) * env * 0.75;
      plotWorldBlend(cx + ca * r, cy + sa * r, cr, cg, cb, fade, 0.55);
    }
  }

  // 3) 高速收缩双层主题色聚能光环（柔润不抢人物五官）
  const ringR = Math.max(6, 56 * (1 - smoothStep(u)) + 8);
  const steps = Math.max(24, Math.round(ringR * 6));
  for (let s = 0; s < steps; s++) {
    const a = (s / steps) * Math.PI * 2;
    plotWorldBlend(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, cr, cg, cb, 0.78 * env, 0.45);
    if (ringR > 16) {
      plotWorldBlend(cx + Math.cos(a) * (ringR - 3), cy + Math.sin(a) * (ringR - 3), 255, 255, 255, 0.42 * env, 0.25);
    }
  }

  // 4) 武器尖端璀璨斜菱星芒（避免十字准星压脸感）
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

// 收集活跃强元素动态光源（同步照亮桥面石柱与角色迎光轮廓边！）
function collectDynamicLights(sceneId, simT) {
  const lights = [];
  const MAP = {
    frostNova:       { rgb: [118, 232, 255], radius: 135, strength: 0.28, yOff: -24 },
    lightningStrike: { rgb: [145, 212, 255], radius: 165, strength: 0.36, yOff: -60 },
    thunderclap:     { rgb: [158, 224, 255], radius: 140, strength: 0.32, yOff: -18 },
    iceSpikes:       { rgb: [108, 228, 255], radius: 120, strength: 0.24, yOff: -16 },
    magicCircleFire: { rgb: [255, 168, 58],  radius: 115, strength: 0.26, yOff: -12 },
    meteor:          { rgb: [255, 122, 42],  radius: 175, strength: 0.36, yOff: -45 },
    flamePillar:     { rgb: [255, 124, 38],  radius: 155, strength: 0.34, yOff: -65 },
    geyser:          { rgb: [88, 220, 255],  radius: 125, strength: 0.26, yOff: -40 },
    waveCrash:       { rgb: [92, 224, 255],  radius: 145, strength: 0.32, yOff: -28 },
    implosionClash:  { rgb: [255, 222, 138], radius: 165, strength: 0.40, yOff: 0 },
    eclipse:         { rgb: [235, 76, 175],  radius: 160, strength: 0.22, yOff: 0 },
    shadowTendrils:  { rgb: [228, 66, 162],  radius: 110, strength: 0.24, yOff: -18 },
    holyPillar:      { rgb: [255, 250, 220], radius: 220, strength: 0.44, yOff: -85 },
    critHit:         { rgb: [255, 232, 145], radius: 150, strength: 0.38, yOff: 0 },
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
        strength: Math.min(1, score),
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

const worldC = new Uint32Array(SW * SH);
const worldL = new Float32Array(SW * SH * 3);
const baseStageC = new Uint32Array(SW * SH);
const viewRgba = new Uint8ClampedArray(VW * VH * 4);
const frozenViewA = new Uint8ClampedArray(VW * VH * 4);
const frozenViewB = new Uint8ClampedArray(VW * VH * 4);
let hasFrozenA = false;
let hasFrozenB = false;

function plotWorldBlend(wx, wy, r, g, b, alpha, glowMul = 0) {
  const x = Math.round(wx);
  const y = Math.round(wy);
  if (x < 0 || x >= SW || y < 0 || y >= SH || alpha <= 0.01) return;
  const idx = y * SW + x;
  const dst = worldC[idx];
  const inv = 1 - alpha;
  worldC[idx] =
    (255 << 24) |
    (Math.round(((dst >>> 16) & 255) * inv + b * alpha) << 16) |
    (Math.round(((dst >>> 8) & 255) * inv + g * alpha) << 8) |
    Math.round((dst & 255) * inv + r * alpha);
  if (glowMul > 0) {
    const li = idx * 3;
    worldL[li] += r * alpha * glowMul;
    worldL[li + 1] += g * alpha * glowMul;
    worldL[li + 2] += b * alpha * glowMul;
  }
}

// 绘制三座舞台专属的克制活环境动态（绝不遮挡人物与招式）
function applyLiveEnvironment(sceneId, t) {
  if (sceneId === 'A') {
    // 场景 A：稀疏红/金像素秋枫落叶飘舞
    for (const lf of AMBIENT.leaves) {
      const x = (((lf.x0 + lf.vx * t + Math.sin(t * 2.4 + lf.phase) * 14) % SW) + SW) % SW;
      const y = (((lf.y0 + lf.vy * t) % (FLOOR_Y - 6)) + (FLOOR_Y - 6)) % (FLOOR_Y - 6);
      const [r, g, b] = lf.col;
      plotWorldBlend(x, y, r, g, b, 0.85, 0);
      plotWorldBlend(x + 1, y, r, g, b, 0.80, 0);
      plotWorldBlend(x + (Math.sin(t * 6 + lf.phase) > 0 ? 1 : 0), y + 1, Math.round(r * 0.72), Math.round(g * 0.72), Math.round(b * 0.72), 0.72, 0);
    }
  } else if (sceneId === 'B') {
    // 场景 B：寒月夜空细碎飘雪
    for (const sn of AMBIENT.snow) {
      const x = (((sn.x0 + sn.vx * t + Math.sin(t * 1.9 + sn.phase) * 8) % SW) + SW) % SW;
      const y = (((sn.y0 + sn.vy * t) % (FLOOR_Y - 4)) + (FLOOR_Y - 4)) % (FLOOR_Y - 4);
      plotWorldBlend(x, y, 218, 238, 255, sn.big ? 0.78 : 0.56, 0.08);
      if (sn.big) plotWorldBlend(x + 1, y, 185, 215, 248, 0.42, 0);
    }
  } else if (sceneId === 'C') {
    // 场景 C：1) 三条熔岩瀑布真实向下流动波纹与高光滚落
    const n = LAVA_PIXELS.n;
    const xs = LAVA_PIXELS.x;
    const ys = LAVA_PIXELS.y;
    const rs = LAVA_PIXELS.r;
    const gs = LAVA_PIXELS.g;
    const bs = LAVA_PIXELS.b;
    for (let i = 0; i < n; i++) {
      const x = xs[i];
      const y = ys[i];
      const wave = Math.sin(y * 0.30 - t * 9.8 + Math.sin(x * 0.24) * 1.8) * 0.5 + 0.5;
      const shimmer = Math.sin(y * 0.14 - t * 5.2 + x * 0.11) * 0.5 + 0.5;
      const boost = wave * 0.65 + shimmer * 0.35;
      const nr = Math.min(255, Math.round(rs[i] * (0.86 + 0.26 * boost)));
      const ng = Math.min(255, Math.round(gs[i] * (0.78 + 0.55 * boost)));
      const nb = Math.min(255, Math.round(bs[i] + 58 * Math.pow(boost, 3)));
      const idx = y * SW + x;
      worldC[idx] = (255 << 24) | (nb << 16) | (ng << 8) | nr;
      const li = idx * 3;
      const glow = 0.12 + 0.22 * boost;
      worldL[li] += 255 * glow;
      worldL[li + 1] += 130 * glow;
      worldL[li + 2] += 28 * glow;
    }
    // 2) 左右石灯笼灯芯火苗微颤 + 暖琥珀光晕
    const fl1 = 0.78 + 0.22 * Math.sin(t * 14.5) * Math.cos(t * 6.3);
    const fl2 = 0.78 + 0.22 * Math.sin(t * 13.1 + 1.8) * Math.cos(t * 7.1);
    addPointGlow(102, 299, 26, 255, 148, 44, 0.24 * fl1);
    addPointGlow(474, 299, 26, 255, 148, 44, 0.24 * fl2);
    plotWorldBlend(102, 299, 255, 224, 128, 0.85 * fl1, 0.45);
    plotWorldBlend(474, 299, 255, 224, 128, 0.85 * fl2, 0.45);

    // 3) 熔岩峡谷缓缓升起的稀疏火星
    for (const em of AMBIENT.embers) {
      const x = (((em.x0 + em.vx * t + Math.sin(t * 2.7 + em.phase) * 10) % SW) + SW) % SW;
      const span = FLOOR_Y - 40;
      const y = 40 + ((((em.y0 - 40 + em.vy * t) % span) + span) % span);
      const flick = (0.55 + 0.45 * Math.sin(t * 11 + em.phase)) * em.bright;
      plotWorldBlend(x, y, 255, Math.round(145 + 75 * flick), 48, 0.82 * flick, 0.45);
    }
  }
}

function blitBakedFx(bufC, bufL, bufW, bufH, key, localT, worldX, worldY, flip, scale = 1.0, alphaMul = 1.0, lightMul = 1.0) {
  const fx = BAKED_FX[key];
  if (!fx) return;
  let fi = Math.floor(localT * fx.fps);
  if (fx.loop) fi = ((fi % fx.n) + fx.n) % fx.n;
  else if (fi < 0 || fi >= fx.n) return;

  const fr = fx.frames[fi];
  const { w, h, ox, oy } = fx;
  const cx = Math.round(worldX);
  const cy = Math.round(worldY);
  const isUnit = Math.abs(scale - 1.0) < 0.01;

  if (isUnit) {
    const { idx, col, lgt } = fr;
    for (let i = 0; i < idx.length; i++) {
      const p = idx[i];
      const sx = p % w;
      const sy = (p / w) | 0;
      const dx = cx + (flip ? ox - sx : sx - ox);
      const dy = cy + (sy - oy);
      if (dx < 0 || dx >= bufW || dy < 0 || dy >= bufH) continue;
      const di = dy * bufW + dx;
      const c = col[i];
      const ca = ((c >>> 24) / 255) * alphaMul;
      if (ca > 0.004) {
        const cr = c & 255;
        const cg = (c >>> 8) & 255;
        const cb = (c >>> 16) & 255;
        if (ca >= 0.996) {
          bufC[di] = (255 << 24) | (cb << 16) | (cg << 8) | cr;
        } else {
          const dst = bufC[di];
          const inv = 1 - ca;
          bufC[di] =
            (255 << 24) |
            (Math.round(((dst >>> 16) & 255) * inv + cb * ca) << 16) |
            (Math.round(((dst >>> 8) & 255) * inv + cg * ca) << 8) |
            Math.round((dst & 255) * inv + cr * ca);
        }
      }
      const l = lgt[i];
      if (l) {
        const li = di * 3;
        bufL[li] += (l & 255) * alphaMul * lightMul;
        bufL[li + 1] += ((l >>> 8) & 255) * alphaMul * lightMul;
        bufL[li + 2] += ((l >>> 16) & 255) * alphaMul * lightMul;
      }
    }
    return;
  }

  const { fullC, fullL } = fr;
  if (!fullC) return;
  const invS = 1 / scale;
  const minX = Math.max(0, Math.floor(cx - (flip ? w - ox : ox) * scale));
  const maxX = Math.min(bufW - 1, Math.ceil(cx + (flip ? ox : w - ox) * scale));
  const minY = Math.max(0, Math.floor(cy - oy * scale));
  const maxY = Math.min(bufH - 1, Math.ceil(cy + (h - oy) * scale));
  for (let dy = minY; dy <= maxY; dy++) {
    const sy = Math.floor((dy - cy) * invS + oy);
    if (sy < 0 || sy >= h) continue;
    for (let dx = minX; dx <= maxX; dx++) {
      const lx = (dx - cx) * invS;
      const sx = Math.floor(flip ? ox - lx : lx + ox);
      if (sx < 0 || sx >= w) continue;
      const si = sy * w + sx;
      const c = fullC[si];
      const l = fullL[si] & 0xffffff;
      const ca = ((c >>> 24) / 255) * alphaMul;
      if (ca <= 0.004 && !l) continue;
      const di = dy * bufW + dx;
      if (ca > 0.004) {
        const cr = c & 255;
        const cg = (c >>> 8) & 255;
        const cb = (c >>> 16) & 255;
        if (ca >= 0.996) {
          bufC[di] = (255 << 24) | (cb << 16) | (cg << 8) | cr;
        } else {
          const dst = bufC[di];
          const inv = 1 - ca;
          bufC[di] =
            (255 << 24) |
            (Math.round(((dst >>> 16) & 255) * inv + cb * ca) << 16) |
            (Math.round(((dst >>> 8) & 255) * inv + cg * ca) << 8) |
            Math.round((dst & 255) * inv + cr * ca);
        }
      }
      if (l) {
        const li = di * 3;
        bufL[li] += (l & 255) * alphaMul * lightMul;
        bufL[li + 1] += ((l >>> 8) & 255) * alphaMul * lightMul;
        bufL[li + 2] += ((l >>> 16) & 255) * alphaMul * lightMul;
      }
    }
  }
}

function blitRotatedArrow(bufC, bufL, tipX, tipY, angleRad, localT, alphaMul = 1.0) {
  const fx = BAKED_FX.arrow;
  const fi = ((Math.floor(localT * fx.fps) % fx.n) + fx.n) % fx.n;
  const fr = fx.frames[fi];
  const { w, h, ox, oy } = fx;
  const { fullC, fullL } = fr;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const R = 64;
  const x0 = Math.max(0, Math.floor(tipX - R));
  const x1 = Math.min(SW - 1, Math.ceil(tipX + R));
  const y0 = Math.max(0, Math.floor(tipY - R));
  const y1 = Math.min(SH - 1, Math.ceil(tipY + R));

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
      const l = fullL[si] & 0xffffff;
      const ca = ((c >>> 24) / 255) * alphaMul;
      if (ca <= 0.01 && !l) continue;
      const di = dy * SW + dx;
      if (ca > 0.01) {
        const cr = c & 255;
        const cg = (c >>> 8) & 255;
        const cb = (c >>> 16) & 255;
        if (ca >= 0.99) {
          bufC[di] = (255 << 24) | (cb << 16) | (cg << 8) | cr;
        } else {
          const dst = bufC[di];
          const inv = 1 - ca;
          bufC[di] =
            (255 << 24) |
            (Math.round(((dst >>> 16) & 255) * inv + cb * ca) << 16) |
            (Math.round(((dst >>> 8) & 255) * inv + cg * ca) << 8) |
            Math.round((dst & 255) * inv + cr * ca);
        }
      }
      if (l) {
        const li = di * 3;
        bufL[li] += (l & 255) * alphaMul * 0.7;
        bufL[li + 1] += ((l >>> 8) & 255) * alphaMul * 0.7;
        bufL[li + 2] += ((l >>> 16) & 255) * alphaMul * 0.7;
      }
    }
  }
}

function drawStuckArrow(bufC, x, y, angle, wobble) {
  const ang = angle + wobble;
  const len = 18;
  const cShaft = (255 << 24) | (36 << 16) | (74 << 8) | 120;
  const cFletch = (255 << 24) | (75 << 16) | (42 << 8) | 220;
  const cTip = (255 << 24) | (230 << 16) | (210 << 8) | 190;
  for (let d = 0; d <= len; d += 0.5) {
    const px = Math.round(x - Math.cos(ang) * d);
    const py = Math.round(y - Math.sin(ang) * d);
    if (px < 0 || px >= SW || py < 0 || py >= SH) continue;
    const col = d < 3 ? cTip : d > len - 4 ? cFletch : cShaft;
    bufC[py * SW + px] = col;
    if (d > len - 4 && py - 1 >= 0) bufC[(py - 1) * SW + px] = cFletch;
  }
}

function drawGroundShadow(cx, footY, heightAboveGround, scale = 1.0) {
  const lift = Math.max(0, -heightAboveGround);
  const rx = Math.max(4, Math.round(13 * scale * (1 - lift / 120)));
  const ry = Math.max(2, Math.round(3.5 * scale * (1 - lift / 130)));
  const alpha = Math.max(0.18, 0.52 * (1 - lift / 100));
  const x0 = Math.round(cx);
  const y0 = Math.round(footY) + 1;
  for (let dy = -ry; dy <= ry; dy++) {
    const wy = y0 + dy;
    if (wy < 0 || wy >= SH) continue;
    for (let dx = -rx; dx <= rx; dx++) {
      const wx = x0 + dx;
      if (wx < 0 || wx >= SW) continue;
      const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (d <= 1) {
        const k = 1 - alpha * (1 - d * 0.65);
        const idx = wy * SW + wx;
        const dst = worldC[idx];
        worldC[idx] =
          (255 << 24) |
          (Math.round(((dst >>> 16) & 255) * k) << 16) |
          (Math.round(((dst >>> 8) & 255) * k) << 8) |
          Math.round((dst & 255) * k);
      }
    }
  }
}

function addPointGlow(cx, cy, radius, r, g, b, strength = 1.0) {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const x1 = Math.min(SW - 1, Math.ceil(cx + radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const y1 = Math.min(SH - 1, Math.ceil(cy + radius));
  const r2 = radius * radius;
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r2) continue;
      const fall = 1 - Math.sqrt(d2) / radius;
      const k = fall * fall * strength;
      const li = (y * SW + x) * 3;
      worldL[li] += r * k;
      worldL[li + 1] += g * k;
      worldL[li + 2] += b * k;
    }
  }
}

// ============================================================
// 渲染核心场景到 384x288 视口（sceneId: 'A' | 'B' | 'C'）
// ============================================================
function renderWorldToView(targetRgba, sceneId, t) {
  const simT = toSimTime(t);
  const actT = getEffectiveActionTime(simT);
  const srcStage = STAGES[sceneId];
  const srcPuddle = PUDDLES[sceneId];

  worldL.fill(0);
  for (let p = 0, q = 0; p < SW * SH; p++, q += 4) {
    const u32 = (255 << 24) | (srcStage[q + 2] << 16) | (srcStage[q + 1] << 8) | srcStage[q];
    worldC[p] = u32;
    baseStageC[p] = u32;
  }

  // 活环境动态（流动熔岩、石灯微颤、红枫、飞雪、火星 — 同步受子弹时间影响）
  applyLiveEnvironment(sceneId, simT);

  // 官方 PixelFX 循环背景小元素（喷泉、青蛙、蝴蝶、飞鸟、壁挂火把、蝙蝠、鬼火、三脚火盆）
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
      const spanW = SW + 120;
      px = (((prop.x + vx * simT + 60) % spanW) + spanW) % spanW - 60;
      py = prop.y + vy * ((simT + ph) % 6) + Math.sin(simT * bobFreq + ph) * bobAmp;
      flip = vx < 0;
    }
    if (prop.key === 'fountain' || prop.key === 'brazier') {
      drawGroundShadow(px, py, 0, prop.key === 'fountain' ? 2.1 : 1.15);
    }
    if (prop.glow) {
      const [gr, gg, gb, rad, str] = prop.glow;
      const fl = 0.84 + 0.16 * Math.sin(simT * 13.5 + ph * 4) * Math.cos(simT * 6.8 + ph);
      addPointGlow(px, py - 14, rad, gr, gg, gb, str * fl);
    }
    blitBakedFx(
      worldC,
      worldL,
      SW,
      SH,
      prop.key,
      simT + ph,
      px,
      py,
      flip,
      prop.scale ?? 1.0,
      prop.alpha ?? 1.0,
      prop.light ?? 0.65
    );
  }

  let warmBoost = 0;
  const fw = movie.fireworkLight;
  if (sceneId === 'B' && simT >= fw.t0 && simT <= fw.t1) {
    const u = (simT - fw.t0) / (fw.t1 - fw.t0);
    const g = Math.sin(Math.min(1, u * 4.5) * Math.PI * 0.5) * Math.pow(1 - u, 1.35);
    warmBoost = Math.max(warmBoost, g);
    addPointGlow(fw.x, fw.y + 20, 180, 255, 130, 68, 0.24 * g);
  }
  const ml = movie.meteorLight;
  if (sceneId === 'B' && simT >= ml.t0 && simT <= ml.t1) {
    const u = (simT - ml.t0) / (ml.t1 - ml.t0);
    const g = Math.sin(Math.min(1, u * 5.0) * Math.PI * 0.5) * Math.pow(1 - u, 1.2);
    warmBoost = Math.max(warmBoost, g * 1.15);
    addPointGlow(ml.x, ml.y, 210, 255, 110, 38, 0.32 * g);
  }
  if (sceneId === 'C') {
    const lavaPulse = 0.22 + 0.06 * Math.sin(simT * 4.2);
    warmBoost = Math.max(warmBoost, lavaPulse);
    addPointGlow(210, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
    addPointGlow(372, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
  }

  // 动态强元素环境打光（实时映亮桥栏、石砖与人物轮廓边！）
  const dynLights = collectDynamicLights(sceneId, simT);

  for (const fx of movie.effects) {
    if (fx.scene !== sceneId || fx.layer !== 'sky') continue;
    if (simT >= fx.t && simT < fx.t + fx.dur) {
      const localT = simT - fx.t;
      const fadeIn = fx.fadeIn ? clamp01(localT / fx.fadeIn) : 1.0;
      const fadeOut = fx.dur > 1.5 && simT > fx.t + fx.dur - 0.30 ? clamp01((fx.t + fx.dur - simT) / 0.30) : 1.0;
      blitBakedFx(worldC, worldL, SW, SH, fx.key, localT, fx.x, fx.y, !!fx.flip, fx.scale ?? 1, fadeIn * fadeOut, 1.0);
    }
  }

  const activeArrows = [];
  const stuckArrows = [];
  if (sceneId === 'B') {
    for (let i = 0; i < movie.archers.length; i++) {
      const arch = movie.archers[i];
      const st = resolveArcherState(arch, simT, movie.secondVolleyOffset);
      if (st) {
        drawGroundShadow(st.x, st.y, 0, 0.72);
        drawCharacterToBuffer(
          worldC,
          worldL,
          SW,
          SH,
          'archer',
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
        const flyDur = 0.44 + (i % 2) * 0.04;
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
            localT: simT - fireT,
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
        const localT = (layerName === 'front' ? actT : simT) - fx.t;
        if (localT < 0) continue;
        const fadeOut = fx.dur > 1.1 && simT > fx.t + fx.dur - 0.25 ? clamp01((fx.t + fx.dur - simT) / 0.25) : 1.0;
        blitBakedFx(worldC, worldL, SW, SH, fx.key, localT, fx.x, fx.y, !!fx.flip, fx.scale ?? 1, fadeOut, 0.92);
      }
    }
  };
  drawLayer('back');

  for (const sa of stuckArrows) {
    drawStuckArrow(worldC, sa.x, sa.y, sa.ang, sa.wobble);
    // 钉箭入砖刹那溅出细碎雪屑
    if (sa.age < 0.26) {
      const life = 1 - sa.age / 0.26;
      for (let k = 0; k < 5; k++) {
        const vx = -18 + k * 9;
        const vy = -(18 + (k % 3) * 10);
        plotWorldBlend(sa.x + vx * sa.age, sa.y + vy * sa.age + 110 * sa.age * sa.age, 224, 244, 255, 0.85 * life, 0.2);
      }
    }
  }

  // 3 次改天换地超必杀暗屏闪星（压暗背景，让施法者全亮凸显！）
  const activeSF = getActiveSuperFlash(t);
  if (activeSF) drawSuperFlashOverlay(activeSF);

  const fStates = {};
  for (const who of ['shimoha', 'yuuen']) {
    const track = movie.fighters[who];
    const st = resolveFighterPose(who, track, actT);
    fStates[who] = { track, ...st };
    drawGroundShadow(st.track.x, FLOOR_Y, st.track.y, 1.0);
    if (isInRanges(track.ghostRanges, actT)) {
      const tint = who === 'shimoha' ? [88, 226, 255] : [255, 58, 128];
      for (let g = 2; g >= 1; g--) {
        const gt = Math.max(0, actT - g * 0.036);
        const gst = resolveFighterPose(who, track, gt);
        drawCharacterToBuffer(
          worldC,
          worldL,
          SW,
          SH,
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

  for (const who of ['yuuen', 'shimoha']) {
    const fsData = fStates[who];
    const frozen = isInRanges(fsData.track.frostRanges, actT);
    const react = getHitReaction(who, t);
    const dimMul = activeSF && activeSF.who !== who ? 1 - 0.65 * activeSF.env : 1.0;
    const rimLight = resolveFighterRimLight(fsData.track.x, FLOOR_Y + fsData.track.y, dynLights);
    drawCharacterToBuffer(
      worldC,
      worldL,
      SW,
      SH,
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
        rimLight,
      }
    );
  }

  // 格挡脚底摩擦火星
  drawGuardSkidSparks(t, fStates);

  for (const ar of activeArrows) {
    blitRotatedArrow(worldC, worldL, ar.x, ar.y, ar.ang, ar.localT, 1.0);
  }

  drawLayer('front');

  // 石砖地面克制倒影
  for (let wy = FLOOR_Y + 1; wy < SH; wy++) {
    const dist = wy - FLOOR_Y;
    const srcY = FLOOR_Y - Math.round(dist * 1.15);
    if (srcY < 60 || srcY >= FLOOR_Y) continue;
    const ripple = Math.round(Math.sin(dist * 0.5 + t * 4.5) * 0.7);
    const distFade = Math.max(0.15, 1 - dist / 34);
    for (let wx = 0; wx < SW; wx++) {
      const m = srcPuddle[wy * SW + wx];
      if (m < 28) continue;
      const sx = wx + ripple;
      if (sx < 0 || sx >= SW) continue;
      const si = srcY * SW + sx;
      const di = wy * SW + wx;
      const sCol = worldC[si];
      const slr = worldL[si * 3];
      const slg = worldL[si * 3 + 1];
      const slb = worldL[si * 3 + 2];
      const hasFg = sCol !== baseStageC[si];
      const hasLight = slr + slg + slb > 16;
      if (!hasFg && !hasLight) continue;
      const rk = (m / 255) * 0.34 * distFade;
      if (hasFg) {
        const dst = worldC[di];
        const inv = 1 - rk;
        worldC[di] =
          (255 << 24) |
          (Math.round(((dst >>> 16) & 255) * inv + ((sCol >>> 16) & 255) * rk) << 16) |
          (Math.round(((dst >>> 8) & 255) * inv + ((sCol >>> 8) & 255) * rk) << 8) |
          Math.round((dst & 255) * inv + (sCol & 255) * rk);
      }
      if (hasLight) {
        const lk = (m / 255) * 0.42 * distFade;
        worldL[di * 3] += slr * lk;
        worldL[di * 3 + 1] += slg * lk;
        worldL[di * 3 + 2] += slb * lk;
      }
    }
  }

  // 虚拟镜头采样到 384x288
  const cam = sampleCamera(t);
  const [shX, shY] = getCameraShake(t);
  const halfW = (VW * 0.5) / cam.zoom;
  const halfH = (VH * 0.5) / cam.zoom;
  const cx = Math.max(halfW, Math.min(SW - halfW, cam.x + shX));
  const cy = Math.max(halfH, Math.min(SH - halfH, cam.y + shY));
  const left = cx - halfW;
  const top = cy - halfH;
  const stepX = (halfW * 2) / VW;
  const stepY = (halfH * 2) / VH;

  // 终结一闪干净高对比作画闪帧（仅 4 帧 = 0.067s，自动跟随 movie.hud.koAt）
  const koT = movie.hud.koAt;
  const isFinalFlash = t >= koT && t < koT + 0.067;
  const flashIdx = isFinalFlash ? Math.floor((t - koT) * 60) : -1;

  for (let vy = 0; vy < VH; vy++) {
    const sy = Math.max(0, Math.min(SH - 1, Math.floor(top + (vy + 0.5) * stepY)));
    const sRow = sy * SW;
    for (let vx = 0; vx < VW; vx++) {
      const sx = Math.max(0, Math.min(SW - 1, Math.floor(left + (vx + 0.5) * stepX)));
      const si = sRow + sx;
      const c = worldC[si];
      let r = Math.min(255, (c & 255) + Math.round(worldL[si * 3]));
      let g = Math.min(255, ((c >>> 8) & 255) + Math.round(worldL[si * 3 + 1]));
      let b = Math.min(255, ((c >>> 16) & 255) + Math.round(worldL[si * 3 + 2]));

      if (isFinalFlash) {
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        if (flashIdx < 2) {
          r = g = b = lum > 76 ? 255 : 10;
        } else {
          if (lum > 76) { r = 12; g = 18; b = 36; }
          else { r = 165; g = 246; b = 255; }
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
  const frostU = clamp01((t - st.frostStart) / (st.freezeFull - st.frostStart));
  const maxR = Math.hypot(VW, VH);
  const waveR = frostU * maxR * 1.12;
  const ox = SHATTER.Ix;
  const oy = SHATTER.Iy;

  for (let y = 0; y < VH; y++) {
    for (let x = 0; x < VW; x++) {
      const d = Math.hypot(x - ox, y - oy);
      const jag = Math.sin(Math.atan2(y - oy, x - ox) * 14) * 10 + Math.cos((x + y) * 0.11) * 5;
      const cover = clamp01((waveR - (d + jag)) / 24);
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
    for (const ln of SHATTER.crackLines) {
      if (ct < ln.t0) continue;
      const prog = clamp01((ct - ln.t0) / 0.08);
      const steps = Math.max(2, Math.ceil(Math.hypot(ln.bx - ln.ax, ln.by - ln.ay) * prog));
      for (let s = 0; s <= steps; s++) {
        const u = (s / steps) * prog;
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

// ============================================================
// 片头 0.00~2.50s：独立 16-bit 像素游戏开始菜单界面（本视频由纯代码制作 · 是否选择观看？ -> 选「是」）
// ============================================================
const menuRgba = new Uint8Array(VW * VH * 4);
const menuStageRgba = new Uint8Array(VW * VH * 4);

function renderGameStartMenu(buf, menuT) {
  // 1) 实景暗调落日古寺舞台作活背景（轻微漂浮动态红枫叶 + 复古扫描线）
  const camX = 288 + Math.sin(menuT * 0.7) * 6;
  const camY = 236;
  const left = camX - VW * 0.5;
  const top = camY - VH * 0.5;
  const stageA = STAGES.A;
  for (let vy = 0; vy < VH; vy++) {
    const sy = Math.max(0, Math.min(SH - 1, Math.floor(top + vy)));
    const scan = vy % 2 === 0 ? 0.92 : 1.0;
    for (let vx = 0; vx < VW; vx++) {
      const sx = Math.max(0, Math.min(SW - 1, Math.floor(left + vx)));
      const si = (sy * SW + sx) * 4;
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
    const x = (((lf.x0 + lf.vx * menuT + Math.sin(menuT * 2.2 + lf.phase) * 7) % VW) + VW) % VW;
    const y = (((lf.y0 + lf.vy * menuT) % VH) + VH) % VH;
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
  const drawAscii = (str, cx, cy, scale, topRgb, botRgb, a, spacing = 1) => {
    const totalW = (str.length * (3 + spacing) - spacing) * scale;
    const totalH = 5 * scale;
    let ox = Math.round(cx - totalW / 2);
    const oy = Math.round(cy - totalH / 2);
    for (const ch of str) {
      const gl = PIXEL_FONT[ch];
      if (gl) {
        for (let gy = 0; gy < 5; gy++) {
          const frac = gy / 4;
          const r = Math.round(topRgb[0] * (1 - frac) + botRgb[0] * frac);
          const g = Math.round(topRgb[1] * (1 - frac) + botRgb[1] * frac);
          const b = Math.round(topRgb[2] * (1 - frac) + botRgb[2] * frac);
          for (let gx = 0; gx < 3; gx++) {
            if (gl[gy][gx] !== '1') continue;
            fillBox(ox + gx * scale + 1, oy + gy * scale + 1, scale, scale, 6, 6, 14, a * 0.85);
            fillBox(ox + gx * scale, oy + gy * scale, scale, scale, r, g, b, a);
          }
        }
      }
      ox += (3 + spacing) * scale;
    }
  };
  const drawBmp = (bmp, ox0, oy0, topRgb, botRgb, a, withOutline = true) => {
    if (!bmp || a <= 0.01) return;
    if (withOutline) {
      for (let y = 0; y < bmp.h; y++) {
        const row = bmp.rows[y];
        for (let x = 0; x < bmp.w; x++) {
          if (row[x] !== '1') continue;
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
        if (row[x] === '1') blendPx(ox0 + x, oy0 + y, r, g, b, a);
      }
    }
  };

  // 2) 中央 16-bit 像素 RPG 开始对话窗（第 0 帧即亮，无黑屏）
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
  fillBox(bx + 2, by + bh - 3, bw - 4, 1, 96, 128, 176, 0.50);
  fillBox(bx + 2, by + 2, 1, bh - 4, 96, 128, 176, 0.62);
  fillBox(bx + bw - 3, by + 2, 1, bh - 4, 96, 128, 176, 0.50);
  for (const [cx, cy] of [
    [bx + 2, by + 2],
    [bx + bw - 5, by + 2],
    [bx + 2, by + bh - 5],
    [bx + bw - 5, by + bh - 5],
  ]) {
    fillBox(cx, cy, 3, 3, 255, 232, 158, 0.96);
    blendPx(cx + 1, cy + 1, 136, 92, 34, 0.92);
  }

  // 顶边 SYSTEM 像素铭牌
  {
    const tag = 'SYSTEM';
    const tw = tag.length * 4 - 1;
    const tbw = tw + 12;
    const tbx = Math.round(bx + (bw - tbw) / 2);
    const tby = by - 5;
    fillBox(tbx, tby, tbw, 11, 14, 18, 36, 0.96);
    fillBox(tbx, tby, tbw, 1, 255, 224, 136, 0.96);
    fillBox(tbx, tby + 10, tbw, 1, 132, 224, 255, 0.82);
    fillBox(tbx, tby, 1, 11, 255, 224, 136, 0.92);
    fillBox(tbx + tbw - 1, tby, 1, 11, 255, 224, 136, 0.92);
    drawAscii(tag, tbx + tbw / 2, tby + 5.5, 1, [255, 246, 198], [156, 234, 255], 1.0, 1);
  }

  if (BADGES.menuLine1) {
    const m1 = BADGES.menuLine1.bitmap;
    drawBmp(m1, Math.round((VW - m1.w) / 2), by + 26, [255, 250, 224], [255, 210, 118], 1.0);
  }
  if (BADGES.menuLine2) {
    const m2 = BADGES.menuLine2.bitmap;
    drawBmp(m2, Math.round((VW - m2.w) / 2), by + 54, [238, 250, 255], [148, 226, 255], 1.0);
  }

  fillBox(bx + 22, by + 84, bw - 44, 1, 244, 206, 118, 0.50);
  for (const [ox, oy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
    blendPx(Math.round(VW / 2) + ox, by + 84 + oy, 255, 224, 136, 0.90);
  }

  // 0.00~0.85s 光标停在「否」 -> 0.85s 切至「▶ 是」 -> 1.55~2.05s 确认闪光！
  const selectYes = menuT >= 0.85;
  const confirmed = menuT >= 1.55;
  const confirmBlink = confirmed && Math.floor((menuT - 1.55) * 14) % 2 === 0;
  const bobX = confirmed ? 0 : Math.round(Math.sin(menuT * 14) * 1.5);

  const drawBtn = (x0, y0, w, h, bmp, isSel, isFlash) => {
    if (isFlash) {
      fillBox(x0, y0, w, h, 255, 246, 196, 0.98);
      fillBox(x0, y0, w, 1, 255, 255, 255, 1.0);
      fillBox(x0, y0 + h - 1, w, 1, 255, 212, 112, 1.0);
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
          blendPx(ax + c, ay + dy, isFlash ? 22 : 255, isFlash ? 24 : 230, isFlash ? 44 : 118, 1.0);
        }
      }
    }
    if (bmp) {
      const tx = Math.round(x0 + (w - bmp.w) / 2 + (isSel ? 5 : 0));
      const ty = Math.round(y0 + (h - bmp.h) / 2);
      if (isFlash) drawBmp(bmp, tx, ty, [22, 18, 36], [42, 26, 20], 1.0, false);
      else if (isSel) drawBmp(bmp, tx, ty, [255, 252, 226], [255, 212, 116], 1.0);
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

  const hintA = confirmed ? 0.92 : 0.58 + 0.30 * Math.sin(menuT * 6.5);
  drawAscii(
    confirmed ? 'START...' : 'SELECT',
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
    renderWorldToView(frozenViewA, 'A', st.freezeFull);
    applyFrostAndCracks(frozenViewA, st.freezeFull);
    hasFrozenA = true;
  }
  if (!hasFrozenB && t >= bt.burnStart && t < bt.burnEnd) {
    renderWorldToView(frozenViewB, 'B', bt.burnStart);
    hasFrozenB = true;
  }

  if (t < st.freezeFull) {
    renderWorldToView(viewRgba, 'A', t);
    if (t >= st.frostStart) applyFrostAndCracks(viewRgba, t);
  } else if (t < st.shatterAt) {
    viewRgba.set(frozenViewA);
    applyFrostAndCracks(viewRgba, t);
  } else if (t < st.shatterEnd) {
    renderWorldToView(viewRgba, 'B', t);
    const dtAll = t - st.shatterAt;
    const whitePop = dtAll < 0.045 ? (1 - dtAll / 0.045) * 0.55 : 0;

    for (const sh of SHATTER.shards) {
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
      const life = clamp01(1 - age / 0.72);
      if (life <= 0.02) continue;
      const offX = sh.vx * age;
      const offY = sh.vy * age + 0.5 * 520 * age * age;
      const ang = sh.rotV * age;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const scale = Math.max(0.25, 1 - age * 0.25);
      const invScale = 1 / scale;
      const glint = Math.max(0, Math.sin(ang * 2.5)) * 68;

      let dMinX = 1e9;
      let dMaxX = -1e9;
      let dMinY = 1e9;
      let dMaxY = -1e9;
      for (const [px, py] of sh.poly) {
        const rx = (px - sh.cx) * scale;
        const ry = (py - sh.cy) * scale;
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
          const mv = sh.mask[(sy - sh.minY) * sh.maskW + (sx - sh.minX)];
          if (mv === 0) continue;
          const si = (sy * VW + sx) * 4;
          const di = (dy * VW + dx) * 4;
          const sr = mv === 2 ? 245 : Math.min(255, frozenViewA[si] + glint);
          const sg = mv === 2 ? 252 : Math.min(255, frozenViewA[si + 1] + glint);
          const sb = mv === 2 ? 255 : Math.min(255, frozenViewA[si + 2] + glint * 1.1);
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
    renderWorldToView(viewRgba, 'B', t);
  } else if (t < bt.burnEnd) {
    renderWorldToView(viewRgba, 'C', t);
    const u = clamp01((t - bt.burnStart) / (bt.burnEnd - bt.burnStart));
    const prog = -0.08 + smoothStep(u) * 1.24;
    const fld = BURN.field;
    for (let p = 0; p < VW * VH; p++) {
      const diff = fld[p] - prog;
      if (diff <= 0) continue;
      const oi = p * 4;
      if (diff > 0.115) {
        const heat = diff < 0.19 ? (0.19 - diff) / 0.075 : 0;
        viewRgba[oi] = Math.min(255, Math.round(frozenViewB[oi] + 95 * heat));
        viewRgba[oi + 1] = Math.min(255, Math.round(frozenViewB[oi + 1] + 28 * heat));
        viewRgba[oi + 2] = Math.max(0, Math.round(frozenViewB[oi + 2] * (1 - 0.35 * heat)));
      } else if (diff > 0.082) {
        const k = (diff - 0.082) / 0.033;
        viewRgba[oi] = Math.round(32 + frozenViewB[oi] * 0.24 * k);
        viewRgba[oi + 1] = Math.round(12 + frozenViewB[oi + 1] * 0.14 * k);
        viewRgba[oi + 2] = Math.round(10 + frozenViewB[oi + 2] * 0.12 * k);
      } else if (diff > 0.042) {
        const k = (diff - 0.042) / 0.040;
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
    renderWorldToView(viewRgba, 'C', t);
  }

  // 叠加极简 16-bit 复古街机 HUD 与开合仪式（READY/GO!/KO/招式字幕/GAME CLEAR 结算）
  drawArcadeHud(viewRgba, t);
  drawCeremonyOverlays(viewRgba, t);
}

function renderFrame(frameIndex) {
  const globalT = frameIndex / movie.renderFps;

  // 0.00~2.50s：独立 16-bit 游戏开始菜单 + 2.05~2.50s 双刃水平拉幕无缝进入第一幕古寺
  if (globalT < INTRO_DUR) {
    renderGameStartMenu(menuRgba, globalT);
    if (globalT < 2.05) {
      viewRgba.set(menuRgba);
      return viewRgba;
    }
    renderBattleFrameAt(0.0);
    menuStageRgba.set(viewRgba);
    const u = smoothStep(clamp01((globalT - 2.05) / (INTRO_DUR - 2.05)));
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
    const fade = smoothStep(clamp01((movie.duration - t) / 0.36));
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

function hashView(buf) {
  let h = 2166136261;
  for (let i = 0; i < buf.length; i += 5) h = Math.imul(h ^ buf[i], 16777619);
  return h >>> 0;
}


// ============================================================
// 浏览器互动自由出招模式（支持切换三座活景舞台 + 实时触发 PixelFX 大招与震屏）
// ============================================================
export function renderSandbox(sceneId, simT, bursts) {
  const srcStage = STAGES[sceneId] || STAGES.A;
  const srcPuddle = PUDDLES[sceneId] || PUDDLES.A;

  worldL.fill(0);
  for (let p = 0, q = 0; p < SW * SH; p++, q += 4) {
    const u32 = (255 << 24) | (srcStage[q + 2] << 16) | (srcStage[q + 1] << 8) | srcStage[q];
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
      const spanW = SW + 120;
      px = (((prop.x + vx * simT + 60) % spanW) + spanW) % spanW - 60;
      py = prop.y + vy * ((simT + ph) % 6) + Math.sin(simT * bobFreq + ph) * bobAmp;
      flip = vx < 0;
    }
    if (prop.key === 'fountain' || prop.key === 'brazier') {
      drawGroundShadow(px, py, 0, prop.key === 'fountain' ? 2.1 : 1.15);
    }
    if (prop.glow) {
      const [gr, gg, gb, rad, str] = prop.glow;
      const fl = 0.84 + 0.16 * Math.sin(simT * 13.5 + ph * 4) * Math.cos(simT * 6.8 + ph);
      addPointGlow(px, py - 14, rad, gr, gg, gb, str * fl);
    }
    blitBakedFx(worldC, worldL, SW, SH, prop.key, simT + ph, px, py, flip, prop.scale ?? 1.0, prop.alpha ?? 1.0, prop.light ?? 0.65);
  }

  if (sceneId === 'C') {
    const lavaPulse = 0.22 + 0.06 * Math.sin(simT * 4.2);
    addPointGlow(210, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
    addPointGlow(372, 326, 95, 255, 96, 26, 0.11 * lavaPulse);
  }

  // 绘制双侠战斗待机姿态（带呼吸微动，施放技能时切招式动作）
  const activeCount = bursts ? bursts.length : 0;
  const f1St = resolveFighterPose('shimoha', movie.fighters.shimoha, activeCount > 0 ? 5.65 : 0.35);
  const f2St = resolveFighterPose('yuuen', movie.fighters.yuuen, activeCount > 0 ? 14.85 : 0.35);
  drawGroundShadow(222, FLOOR_Y, 0, 1.0);
  drawGroundShadow(354, FLOOR_Y, 0, 1.0);
  drawCharacterToBuffer(worldC, worldL, SW, SH, 'shimoha', f1St.pose, 222, FLOOR_Y + Math.sin(simT * 3.2) * 0.6, 1, simT, 0, {});
  drawCharacterToBuffer(worldC, worldL, SW, SH, 'yuuen', f2St.pose, 354, FLOOR_Y + Math.sin(simT * 3.2 + 1.4) * 0.6, -1, simT, 0, {});

  let shakeAmp = 0;
  for (const b of bursts || []) {
    const lt = simT - b.startT;
    if (lt < 0 || lt > b.dur) continue;
    const fade = lt > b.dur - 0.35 ? clamp01((b.dur - lt) / 0.35) : 1.0;
    blitBakedFx(worldC, worldL, SW, SH, b.key, lt, b.x, b.y, !!b.flip, b.scale ?? 1.0, fade, 1.0);
    if (lt < 0.45) {
      shakeAmp = Math.max(shakeAmp, (b.shake || 4) * (1 - lt / 0.45));
    }
  }

  // 水面微倒影
  for (let y = FLOOR_Y; y < SH; y++) {
    const mirrorY = FLOOR_Y * 2 - 1 - y;
    if (mirrorY < 0 || mirrorY >= SH) continue;
    const rowOff = y * SW;
    const mOff = mirrorY * SW;
    const distFade = clamp01(1 - (y - FLOOR_Y) / 48);
    for (let x = 0; x < SW; x++) {
      const m = srcPuddle[rowOff + x];
      if (m < 8) continue;
      const sx = Math.max(0, Math.min(SW - 1, x + Math.round(Math.sin(y * 0.38 + simT * 5.2) * 1.4)));
      const si = mOff + sx;
      const di = rowOff + x;
      const sCol = worldC[si];
      if (sCol !== baseStageC[si]) {
        const rk = (m / 255) * 0.36 * distFade;
        const dst = worldC[di];
        const inv = 1 - rk;
        worldC[di] =
          (255 << 24) |
          (Math.round(((dst >>> 16) & 255) * inv + ((sCol >>> 16) & 255) * rk) << 16) |
          (Math.round(((dst >>> 8) & 255) * inv + ((sCol >>> 8) & 255) * rk) << 8) |
          Math.round((dst & 255) * inv + (sCol & 255) * rk);
      }
      const lk = (m / 255) * 0.42 * distFade;
      worldL[di * 3] += worldL[si * 3] * lk;
      worldL[di * 3 + 1] += worldL[si * 3 + 1] * lk;
      worldL[di * 3 + 2] += worldL[si * 3 + 2] * lk;
    }
  }

  const shX = shakeAmp > 0.1 ? Math.sin(simT * 57) * shakeAmp : 0;
  const shY = shakeAmp > 0.1 ? Math.cos(simT * 43) * shakeAmp * 0.7 : 0;
  const left = Math.max(0, Math.min(SW - VW, Math.round((SW - VW) * 0.5 + shX)));
  const top = Math.max(0, Math.min(SH - VH, Math.round(118 + shY)));
  for (let vy = 0; vy < VH; vy++) {
    const sRow = (top + vy) * SW;
    for (let vx = 0; vx < VW; vx++) {
      const si = sRow + left + vx;
      const c = worldC[si];
      const oi = (vy * VW + vx) * 4;
      viewRgba[oi] = Math.min(255, (c & 255) + Math.round(worldL[si * 3]));
      viewRgba[oi + 1] = Math.min(255, ((c >>> 8) & 255) + Math.round(worldL[si * 3 + 1]));
      viewRgba[oi + 2] = Math.min(255, ((c >>> 16) & 255) + Math.round(worldL[si * 3 + 2]));
      viewRgba[oi + 3] = 255;
    }
  }
  return viewRgba;
}

export async function initEngine(cfg) {
  movie = cfg.movie;
  STAGES = cfg.stages;
  PUDDLES = cfg.puddles;
  MOVE_TITLES = cfg.moveTitles || [];
  BADGES = cfg.badges || {};
  TOTAL_DUR = Number((INTRO_DUR + movie.duration).toFixed(3));
  LAVA_PIXELS = computeLavaPixels();
  SHATTER = buildShatterGrid();
  BURN = buildBurnField();
  await loadMovePoses();
  await bakeAllEffects(cfg.onProgress);
}

export { renderFrame };
