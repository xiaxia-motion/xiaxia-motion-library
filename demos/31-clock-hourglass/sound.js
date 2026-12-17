// 本地合成短音。只有主动开启声音才创建音频上下文。
window.clockSound = (() => {
  let ac, master, enabled = false;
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
  // 所有音色均由振荡器生成，音高与各款动作单独对应。
  function hit(id, i) {
    if (!enabled) return;
    const t=ac.currentTime, even=i%2===0;
    const ring=(hz,vol=.24,decay=.22,offset=0) => {
      tone(t+offset,hz,hz*.998,decay,vol,"sine");
      tone(t+offset,hz*2.71,hz*2.70,decay*.48,vol*.32,"sine");
    };
    const tick=(hz,vol=.2) => {
      tone(t,hz,hz*.38,.034,vol,"triangle");
      tone(t+.007,hz*.28,hz*.18,.048,vol*.65,"sine");
    };
    switch (id) {
      case 1: tick(even?1810:1390,.32); break;
      case 2:
        tick(690,.36); tone(t+.027,235,82,.074,.38,"triangle"); break;
      case 3:
        tone(t,1230,2040,.112,.17,"sine");
        tone(t+.09,1650,1190,.158,.14,"sine"); break;
      case 4: ring([523.25,659.25,784,1046.5][i],.22,.32); break;
      case 5:
        tone(t,166,440,.062,.21,"triangle"); ring(1130,.10,.083); break;
      case 6: tick(1360); ring([554,659,831][i],.18,.1); break;
      case 7:
        if (i===0) tone(t,210,664,.19,.14,"sine");
        else {tick(824,.31); ring(783,.2,.29); tone(t,146,69,.12,.37,"sine")}
        break;
      case 8: tick(even?2020:1600,.128); break;
      case 9:
        if (i===2 || i===3) {
          const hz=i===2 ? 784 : 659.25;
          tone(t,hz*1.04,hz,.235,.55,"sine");
          tone(t,hz*2,hz*1.96,.135,.072,"sine");
        } else tick(505,.19);
        break;
      case 10:
        if (i<2) tick(811,.3);
        else { ring(even?1330:1698,.235,.24); tick(1011,.17) }
    }
  }
  return {enable, hit};
})();
