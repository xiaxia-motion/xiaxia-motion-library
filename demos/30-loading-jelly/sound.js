// 本地合成短音。只有主动开启声音才创建音频上下文。
window.loadingSound = (() => {
  let ac, master, enabled = false;
  const pitches = [420, 540, 255, 120, 148, 516, 262, 764, 523, 138];
  function enable(on) {
    if (on && !ac) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      ac = new Context();
      master = ac.createGain();
      master.connect(ac.destination);
    }
    if (on) ac.resume().catch(() => {});
    if (master) master.gain.setTargetAtTime(on ? 0.46 : 0, ac.currentTime, 0.003);
    enabled = on;
    return enabled;
  }
  function tone(t, pitch, end, length, peak, shape) {
    const voice = ac.createOscillator(), volume = ac.createGain();
    voice.type = shape;
    voice.frequency.setValueAtTime(pitch, t);
    voice.frequency.exponentialRampToValueAtTime(end, t + length * 0.66);
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
    voice.connect(volume).connect(master);
    voice.start(t); voice.stop(t + length + 0.01);
  }
  function hit(id, step) {
    if (!enabled) return;
    const t = ac.currentTime, p = pitches[id - 1] * [1, 1.25, 1.5][step - 1];
    if ([4, 5, 7].includes(id)) {
      tone(t, p*1.8, p*0.72, 0.08, 0.47, "triangle");
      tone(t+0.018, 1910, 830, 0.046, 0.14, "triangle");
    } else if ([1, 3, 6].includes(id)) {
      tone(t, p*0.6, p*2, 0.14, 0.48, "sine");
      tone(t, 200, 64, 0.09, 0.31, "sine");
    } else if (id === 10) {
      tone(t, p*2, p*0.5, 0.23, 0.45, "triangle");
      if (step===3) tone(t+0.1, 91, 1420, 0.52, 0.45, "sine");
    } else {
      tone(t, p, p*1.02, 0.21, 0.35, "sine");
      tone(t+0.035, p*2, p*2, 0.16, 0.105, "sine");
    }
    if (step === 3 && id !== 10) tone(t+0.075, 1046, 1046, 0.23, 0.16, "sine");
  }
  return {enable, hit};
})();
