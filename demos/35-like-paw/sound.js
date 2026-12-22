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
  if(kind==='press'){
   tone('triangle',235+id*32,86+id*4,.06,.13);
   if(id===8)tone('sine',140,447,.39,.115);
   return;
  }
  if(kind==='release'){tone('triangle',1140,175,.139,.108);return}
  const pitch=2**((n-1)/12);
  switch(id){
   case 1:
    tone('sine',205*pitch,664*pitch,.19,.29);
    if(n===4){tone('triangle',1320,1568,.24,.16,.052);tone('sine',143,50,.26,.25)}
    break;
   case 2:
    tone('square',396*pitch,396*pitch,.079,.075);
    tone('square',792*pitch,792*pitch,.097,.056,.051);break;
   case 3:
    tone('sine',n===1?292:253,66,.142,.36);tone('triangle',750,261,.061,.12);break;
   case 4:
    tone('sawtooth',129,177,.073,.061);
    tone('sine',[523,659,784][(n-1)%3],1046,.28,.19,.017);break;
   case 5:
    for(let i=0;i<(n===3?5:2);i++)tone('triangle',1446-70*i,231,.05,.18,.018*i);break;
   case 6:
    tone('sine',339*pitch,1350*pitch,.137,.24);tone('sine',601,978,.116,.11,.063);break;
   case 7:
    tone('triangle',95,612*pitch,.217,.24);tone('sine',528,211,.106,.148,.071);break;
   case 8:
    tone('triangle',365,65,.117,.29);tone('sine',784,788,.34,.15);break;
   case 9:
    for(let i=0;i<4;i++)tone('sine',1090+i*111,818+i*141,.084,.106,.018*i);break;
   case 10:
    tone('sine',320*pitch,520*pitch,.085,.21);
    if(n===15)tone('triangle',1046,1568,.281,.17,.06);
  }
 }
 window.likeSound={enable,play};
})();
