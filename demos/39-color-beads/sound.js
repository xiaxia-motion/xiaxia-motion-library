// 全部声音由浏览器在本地合成。未主动开启时不创建音频设备。
(()=>{
 let ctx=null,bus=null,enabled=false;
 async function enable(on){
  enabled=!!on;
  if(on){
   try{
    if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     bus=ctx.createGain();bus.gain.value=.67;bus.connect(ctx.destination);
    }
    if(ctx.state!=='running')await ctx.resume();
   }catch{enabled=false;return null}
  }
  if(bus){
   bus.gain.cancelScheduledValues(ctx.currentTime);
   bus.gain.setTargetAtTime(enabled?.66:0,ctx.currentTime,.006);
  }
  return enabled;
 }
 function play(id,kind,n=1){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const now=ctx.currentTime;
  function tone(wave,start,finish,len,volume,offset=0){
   const at=now+offset,source=ctx.createOscillator(),gain=ctx.createGain();
   source.type=wave;
   source.frequency.setValueAtTime(start,at);
   source.frequency.exponentialRampToValueAtTime(finish,at+len*.81);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.003);
   gain.gain.exponentialRampToValueAtTime(.0001,at+len);
   source.connect(gain);gain.connect(bus);source.start(at);source.stop(at+len+.004);
   source.onended=()=>{source.disconnect();gain.disconnect()};
  }
  const base=[0,562,693,481,637,573,799,336,507,390,245][id]||370;
  const hz=base*(1+.018*(n%10));
  if(kind==='press'){tone('sine',hz*.78,hz*.38,.049,.115);return}
  if(kind==='slide'){tone('sine',hz*.7,hz*.84,.05,.057);return}
  // 各款使用不同的接触声与衰减，全部在本机即时生成。
  if(id===3||id===8||id===10){
   tone('triangle',hz*2.9,hz,.033,.124);
   tone('sine',hz,hz*.47,.072,.162,id===10?.026:.009);
   if(id===3&&n%10===0)tone('triangle',hz*2.1,hz*.54,.046,.106,.039);
  }else if(id===6||id===2){
   tone('sine',hz*.64,hz*1.23,.094,.177);
   tone('sine',hz*1.14,hz*.96,.072,.07,.052);
  }else if(id===4||id===5||id===9){
   tone('sine',hz*1.16,hz,.112,.109);
   tone('sine',hz*2,hz*1.76,.064,.038,.008);
  }else{
   tone('sine',hz*1.42,hz*.61,.085,.166);
   tone('triangle',hz*2.52,hz*.64,.038,.05);
  }
 }
 window.colorSound=Object.freeze({enable,play});
})();
