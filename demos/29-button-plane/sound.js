// 第 29 期 · 用短促的变调音、滤波噪声与余振表现十种按钮的材质。
(() => {
  'use strict';
  let ctx, bus, noise, enabled = false;
  const last = new Map();

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio();
    // 预制同一小段白噪声，用不同的滤波和包络塑造纸、气流与撞击。
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.5), ctx.sampleRate);
    const samples = noise.getChannelData(0);
    let seed = 29;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }
    // 连击时软限幅，留出余量。所有声部共用一个总音量开关。
    const limiter = ctx.createWaveShaper();
    limiter.curve = Float32Array.from({length: 1025}, (_, i) => 0.7 * Math.tanh((i - 512) / 360));
    bus = ctx.createGain();
    bus.gain.value = 0;
    limiter.connect(bus);
    bus.connect(ctx.destination);
    return limiter;
  }

  let output;
  function enable(on) {
    enabled = false;
    try {
      if (on && (!ctx || ctx.state === 'closed')) {
        output = init();
        last.clear();
      }
      if (!output || ctx.state === 'closed') return false;
      if (on && ctx.state !== 'running') ctx.resume().catch(() => enable(false));
      enabled = !!on;
      bus.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.004);
    } catch {
      enabled = false;
    }
    return enabled;
  }

  function play(id, event) {
    if (!enabled || !output || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    const key = id + '/' + event;
    if (now - (last.get(key) ?? -1) < 0.025) return;
    last.set(key, now);
    const down = event === 'press', done = event === 'success';
    const voice = (start, end, dur, level, delay = 0, type = 'sine') => {
      const t = now + delay;
      const air = type === 'noise';
      const src = air ? ctx.createBufferSource() : ctx.createOscillator();
      const shape = air ? ctx.createBiquadFilter() : src;
      if (air) {
        src.buffer = noise;
        shape.type = 'bandpass';
        shape.Q.value = 0.85;
        src.connect(shape);
      } else {
        src.type = type;
      }
      shape.frequency.setValueAtTime(start, t);
      shape.frequency.exponentialRampToValueAtTime(end, t + dur);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + Math.min(air ? 0.012 : 0.004, dur / 4));
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      shape.connect(env);
      env.connect(output);
      src.start(t);
      src.stop(t + dur + 0.004);
    };
    const puff = (...args) => voice(...args, 'noise');
    switch (+id) {
      case 1: // 纸飞机，蓄力与掠过
        voice(down ? 280 : 550, done ? 1540 : 830, 0.16, 0.105);
        puff(900, done ? 5700 : 2300, done ? 0.34 : 0.12, 0.26, 0.01);
        break;
      case 2: // 躲猫猫，两次闪避后响起领奖和弦
        voice(down ? 530 : 820, done ? 990 : 350, 0.115, 0.15);
        if (done) voice(1320, 1318, 0.25, 0.11, 0.065);
        break;
      case 3: // 玻璃，指尖敲击后残留高频泛音
        [1, 2.31, 3.58].forEach((k, i) => {
          const f = (down ? 740 : done ? 1175 : 988) * k;
          voice(f * 1.03, f, 0.35 - i * 0.08, 0.115 / (i + 1));
        });
        break;
      case 4: // 碎纸机，齿轮啮合与纸条摩擦
        voice(174, done ? 64 : 124, 0.18, 0.13, 0, 'triangle');
        for (let i = 0; i < (done ? 6 : down ? 2 : 3); i++)
          puff(3600 - i * 220, 750, 0.095, 0.31, i * 0.035);
        break;
      case 5: // 水银，液珠分离与回收
        voice(down ? 290 : 510, done ? 1210 : 820, 0.13, 0.16);
        if (done) voice(620, 1560, 0.105, 0.1, 0.055);
        break;
      case 6: // 气球，橡胶拉伸与破裂
        voice(done ? 250 : down ? 176 : 260, done ? 56 : 410, 0.12, 0.19);
        if (done) puff(6600, 220, 0.16, 0.56, 0);
        break;
      case 7: // 昼夜，拨动后钟声上行
        voice(down ? 390 : 523, down ? 255 : 524, 0.16, 0.115);
        if (done) voice(784, 784, 0.29, 0.085, 0.055);
        break;
      case 8: // 重力回弹，厚键帽落底与二次轻碰
        voice(down ? 180 : 138, down ? 52 : 270, 0.145, 0.22, 0, 'triangle');
        puff(1700, 420, 0.072, 0.39, 0);
        if (done) voice(170, 93, 0.095, 0.1, 0.08);
        break;
      case 9: // 磁吸，弹性拉扯与金属吸合
        voice(down ? 480 : 144, done ? 94 : down ? 175 : 490, 0.18, 0.165);
        if (done) voice(1710, 1210, 0.08, 0.085);
        break;
      case 10: // 黑洞，下坠的低音与渐暗气流
        voice(down ? 210 : 135, done ? 38 : 65, done ? 0.45 : 0.2, 0.2);
        puff(2100, 125, done ? 0.46 : 0.21, 0.29, 0);
        break;
    }
  }
  window.ButtonSound = {enable, play};
})();
