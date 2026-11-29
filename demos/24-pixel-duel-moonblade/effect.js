// 夏夏的AI灵感 · 第 24 期《月影霜镰 · 四象破阵》浏览器实时像素渲染桥接层
// 负责将内嵌无损 PNG 舞台图、水面反射图与时间表送入 PixelDuelCore，并在 Canvas 2D 上以 384×288 锐利像素实时绘制。
(() => {
  const CHAPTERS = [
    { label: "开始菜单", sec: 0.40 },
    { label: "古寺交锋", sec: 2.85 },
    { label: "霜月冰封", sec: 6.45 },
    { label: "九霄引雷", sec: 9.80 },
    { label: "穿云箭雨", sec: 12.80 },
    { label: "赤星陨灭", sec: 17.60 },
    { label: "冰火对撞", sec: 22.80 },
    { label: "破晓圣光", sec: 27.60 },
    { label: "月影一闪", sec: 29.40 },
    { label: "通关结算", sec: 32.30 },
  ];

  const SKILLS = [
    { id: "frost", name: "霜月冰封", keys: ["frostNova", "iceSpikes"], shake: 4.5, yOff: 0, msg: "霜刃发动「霜月冰封！」——玄冰环阵骤然扩散" },
    { id: "thunder", name: "九霄引雷", keys: ["stormCloud", "lightningStrike", "thunderclap"], shake: 5.5, yOff: -12, msg: "幽镰发动「九霄引雷！」——紫电劈落孤城" },
    { id: "firework", name: "穿云烟花", keys: ["fireworkBurst"], shake: 3.5, yOff: -96, msg: "幽镰射出「一支穿云箭！」信号烟花照亮夜空" },
    { id: "meteor", name: "赤星陨灭", keys: ["magicCircleFire", "meteor"], shake: 7.0, yOff: 0, msg: "幽镰召落「赤星陨灭！」——陨火砸穿大地" },
    { id: "clash", name: "冰火对撞", keys: ["waveCrash", "flamePillar", "implosionClash"], shake: 6.5, yOff: -10, msg: "沧溟怒涛 × 焚天烈焰正面硬撼，爆出 CLASH!" },
    { id: "holy", name: "破晓圣光", keys: ["holyPillar", "eclipseShatter"], shake: 6.0, yOff: 0, msg: "霜刃爆发「破晓圣光！」——通天光柱震碎暗月" },
    { id: "eclipse", name: "暗月蚀天", keys: ["eclipse", "shadowTendrils"], shake: 5.0, yOff: -40, msg: "幽镰开启「暗月蚀天！」——暗影触手涌出" },
  ];

  const STAGE_NAMES = {
    A: "暮秋红叶古寺",
    B: "寒月雪山孤城",
    C: "熔岩赤渊古殿",
  };

  function decodeDataUrl(dataUrl, w, h, grayscale) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cvs = document.createElement("canvas");
        cvs.width = w;
        cvs.height = h;
        const c = cvs.getContext("2d", { willReadFrequently: true });
        c.drawImage(img, 0, 0, w, h);
        const rgba = c.getImageData(0, 0, w, h).data;
        if (!grayscale) {
          resolve(new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength));
        } else {
          const out = new Uint8Array(w * h);
          for (let i = 0; i < w * h; i++) out[i] = rgba[i * 4];
          resolve(out);
        }
      };
      img.onerror = () => reject(new Error("舞台像素图解码失败"));
      img.src = dataUrl;
    });
  }

  async function boot(onProgress) {
    const assets = window.PIXEL_DUEL_ASSETS;
    const core = window.PixelDuelCore;
    if (!assets || !core) throw new Error("缺少像素引擎或舞台数据");

    const [sw, sh] = assets.movie.stage;
    onProgress && onProgress(0.08, "正在解码三座 576×432 像素舞台…");
    const [sa, sb, sc, pa, pb, pc] = await Promise.all([
      decodeDataUrl(assets.stages.A, sw, sh, false),
      decodeDataUrl(assets.stages.B, sw, sh, false),
      decodeDataUrl(assets.stages.C, sw, sh, false),
      decodeDataUrl(assets.puddles.A, sw, sh, true),
      decodeDataUrl(assets.puddles.B, sw, sh, true),
      decodeDataUrl(assets.puddles.C, sw, sh, true),
    ]);

    await core.initEngine({
      movie: assets.movie,
      stages: { A: sa, B: sb, C: sc },
      puddles: { A: pa, B: pb, C: pc },
      moveTitles: assets.moveTitles,
      badges: assets.badges,
      onProgress: (done, total) => {
        const ratio = 0.18 + 0.82 * (done / Math.max(1, total));
        onProgress && onProgress(ratio, `正在实时烘焙 PixelFX 粒子特效 (${done}/${total})…`);
      },
    });
    return core;
  }

  window.PixelDuelUI = {
    CHAPTERS,
    SKILLS,
    STAGE_NAMES,
    boot,
  };
})();
