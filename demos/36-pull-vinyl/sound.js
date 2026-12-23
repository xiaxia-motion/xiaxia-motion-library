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
  if(kind==='press'){tone('sine',220+id*17,110,.061,.148);return}
  if(kind==='arm'){tone('triangle',593,817,.058,.12);return}
  if(kind==='cancel'){tone('sine',236,130,.083,.096);return}
  if(kind==='finish'){tone('sine',734,747,.158,.11);tone('sine',985,993,.172,.099,.045);return}
  const hit=kind==='hit';
  switch(id){
    case 1:tone('sine',hit?263:135,hit?838:422,.154,.23);break;
    case 2:tone('triangle',527,273,.132,.15);tone('sine',646,327,.078,.112,.081);break;
    case 3:tone('sine',hit?313:143,hit?1170:556,.122,.181);tone('triangle',889,623,.061,.09,.076);break;
    case 4:tone('triangle',1430,78,.036,.175);tone('sine',hit?1046:659,hit?1039:656,.26,.159,.021);break;
    case 5:for(let i=0;i<(hit?4:2);i++)tone('triangle',921-81*i,171,.046,.134,.03*i);break;
    case 6:for(let i=0;i<4;i++)tone('sine',220+67*i,620+71*i,.1,.118,i*.05);break;
    case 7:tone('triangle',95,hit?931:397,.248,.23);tone('sine',159,56,.215,.21,.042);break;
    case 8:for(let i=0;i<5;i++)tone('sine',[392,494,587,784,988][i],1180,.153,.117,.033*i);break;
    case 9:tone('sawtooth',hit?381:951,hit?897:155,.088,.033);tone('triangle',287,71,.124,.19,.02);break;
    case 10:tone('square',hit?988:294,hit?988:588,.068,.052);tone('square',hit?1318:587,hit?1318:440,.107,.038,.066);
  }
 }
 window.pullSound={enable,play};
})();
