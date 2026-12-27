// 演示按成片时刻播放。第一次输入直接接手，手动模式可以重复多轮。
(()=>{
 const cfg=window.COLOR_DEMO,kit=window.XiaxiaColor[cfg.key],sound=window.colorSound;
 const $=id=>document.getElementById(id),canvas=$('stage'),slider=$('time');
 // 独立预览使用与影片相同的不透明底板，嵌入方仍可选透明画布。
 canvas.getContext('2d',{alpha:false});
 canvas.dataset.draggable=String(kit.spec.draggable);
 const query=new URLSearchParams(location.search),duration=cfg.end-cfg.start;
 const rate=Math.max(.05,Math.min(4,Number(cfg.speed)||1));
 if(query.get('set')==='1')document.body.classList.add('collection');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame=0,pos=0,prev=null,playing=true,audible=false,revision=0;
 slider.max=String(duration);
 const labels=query.get('embed')==='1'&&query.get('set')!=='1';
 const player=kit.mount(canvas,{
  active:false,labels,
  onActivate(){stopLoop();buttons(true)},
  onPreview(hex,info){
   const tag=$('value'),rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
   tag.value=hex;tag.style.backgroundColor=hex;
   tag.style.color=(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>.179?'#111':'#fff';
   if(tag.title!==hex)tag.title=hex;
   $('gesture').textContent=cfg.id===9?'调节 '+'RGB'[info.channel]+' 通道':cfg.gesture;
  },
  onSound(kind,n){sound.play(cfg.id,kind,n)}
 });
 function buttons(active){
  $('mode').textContent=active?'切回演示':'自己操作';
  $('mode').setAttribute('aria-pressed',String(active));
  $('restart').textContent=active?'复位':'重播';
  $('play').textContent=playing?'暂停':'播放';
  $('play').setAttribute('aria-label',playing?'暂停演示':'播放演示');
  $('timeline').hidden=active;$('actions').hidden=!active;
  $('status').textContent=active?cfg.keyHelp+'。点色号可复制，按 R 复位。':cfg.help;
  $('status').hidden=active&&matchMedia('(pointer:coarse)').matches;
 }
 function draw(){kit.demo(canvas,pos/duration,{labels});slider.value=String(pos);$('readout').value=pos.toFixed(2)+'s'}
 function tick(ms){
  frame=0;
  if(!playing||document.hidden||player.active)return;
  const start=pos;
  if(prev!==null)pos+=Math.min(.08,Math.max(0,ms-prev)/1000)*rate;
  prev=ms;
  if(pos>=duration)pos%=duration;
  for(const [i,t] of cfg.cues.entries()){
   if(start<=pos?t>start&&t<=pos:t>start||t<=pos)sound.play(cfg.id,'land',i+1);
  }
  draw();queue();
 }
 function queue(){if(!frame&&playing&&!player.active&&!document.hidden)frame=requestAnimationFrame(tick)}
 function stopLoop(){cancelAnimationFrame(frame);frame=0;prev=null}
 function demo(){
  player.deactivate();stopLoop();pos=0;playing=true;
  buttons(false);draw();queue();
 }
 let copyTimer;
 $('value').onclick=async()=>{
  const tag=$('value'),v=tag.value;tag.select();
  try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(v);
   else if(!document.execCommand('copy'))throw new Error();
   clearTimeout(copyTimer);const fb=$('feedback');fb.textContent='已复制 '+v;
   copyTimer=setTimeout(()=>{fb.textContent=''},1200);
  }catch{
   tag.focus();tag.select();clearTimeout(copyTimer);$('feedback').textContent='已选中色号，请复制';
   copyTimer=setTimeout(()=>{$('feedback').textContent=''},2100)
  }
 };
 $('mode').onclick=()=>{if(player.active)demo();else{player.activate(true);canvas.focus({preventScroll:true})}};
 $('restart').onclick=()=>{if(player.active)player.reset();else demo()};
 $('play').onclick=()=>{playing=!playing;stopLoop();buttons(false);queue()};
 slider.oninput=()=>{stopLoop();pos=Number(slider.value);playing=false;buttons(false);draw()};
 $('sound').onclick=async()=>{
  const seq=++revision;
  const on=await sound.enable(!audible);
  if(seq!==revision)return;
  audible=!!on;$('sound').setAttribute('aria-pressed',String(audible));
  $('sound').textContent=on===null?'声音不可用':audible?'关闭声音':'开启声音';
  if(on===null)$('sound').disabled=true;
  if(audible)sound.play(cfg.id,'press',1);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else queue()});
 if(query.get('mode')==='live'||(reduced&&query.get('mode')!=='demo'))player.activate();
 else demo();
})();
