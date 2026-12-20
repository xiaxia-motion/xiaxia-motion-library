// 十种材质使用不同的起音和余响。音频仅在用户开启后创建，离线可用。
window.knobSound=(()=>{
  let ac, bus, enabled=false, last=-1;
  const base=[0,803,224,1490,352,420,560,218,196,315,1335];
  async function enable(on){
    try{
      if(on&&!ac){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return null;
        ac=new Context(); bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
      }
      if(on&&ac.state!=='running')await ac.resume();
      if(bus)bus.gain.setTargetAtTime(on ? .52 : 0,ac.currentTime,.005);
      enabled=on;
    }catch{enabled=false;return null}
    return enabled;
  }
  function tone(start,pitch,finish,duration,gain,type='sine',pan=0){
    const o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(pitch,start);
    o.frequency.exponentialRampToValueAtTime(Math.max(32,finish),start+duration*.74);
    g.gain.setValueAtTime(.0001,start);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),start+.003);
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);
    o.connect(g);
    if(pan&&ac.createStereoPanner){
      const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);
    }else g.connect(bus);
    o.start(start);o.stop(start+duration+.004);
  }
  function play(n,kind,value,weight=.8,direction=0){
    if(!enabled||!ac||ac.state!=='running')return;
    const t=ac.currentTime;
    if(kind==='step'&&t-last<.032)return;
    last=t;
    const v=Math.min(1,Math.max(0,value)),p=base[n]*(.89+.25*v);
    const g=.20*Math.max(.05,Math.min(1,weight));
    const click=(f,len=.048)=>{tone(t,f,f*.42,len,g*.73,'triangle');tone(t+.002,f*2.43,f*1.69,len*.63,g*.28)};
    if(kind==='press'){tone(t,p*.77,82,.054,g*.49,'triangle');return}
    if(kind==='lock'){click(782);tone(t+.012,104,65,.119,g*.8);return}
    if(n===1){click(1140);tone(t+.005,443,320,.072,g*.58)}
    if(n===2){if(kind==='step'){tone(t,p,p*1.2,.073,g*.45);return}tone(t,p*.56,p*2.28,.119,g);tone(t+.055,p*2.2,p*.88,.18,g*.61)}
    if(n===3){click(p,.029);tone(t+.009,734,394,.051,g*.32,'triangle')}
    if(n===4){click(p,.055);tone(t+.008,101,62,.12,g*.91,'triangle')}
    if(n===5){
      if(kind==='bounce'||kind==='cue'&&direction>=2){tone(t,469,145,.087,g);tone(t+.018,947,754,.069,g*.57)}
      else{click(477,.052);tone(t+.015,198,244,.09,g*.54)}
    }
    if(n===6){tone(t,p*.75,p*(.67+v*.93),.109,g*.94);tone(t+.021,p*1.5,p*(1.34+v*1.86),.08,g*.25)}
    if(n===7){for(const r of [1,1.5,2])tone(t,182*r,178*r,.24,g*(.18+.81*v)/r,'triangle')}
    if(n===8){tone(t,243,96,.097,g*.53,'triangle');tone(t+.009,740,440,.045,g*.23)}
    if(n===9){
      const back=kind==='cue'?direction%2===0:direction<0;
      for(const r of [1,1.03,1.5])tone(t,back?586*r:142*r,back?106*r:749*r,.10,g*.32,'triangle')
    }
    if(n===10){click(p,.034);if(kind==='cue'&&direction%7===6)tone(t+.009,461,206,.068,g*.55)}
  }
  return {enable,play};
})();
