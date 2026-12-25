// 演示按成片时刻播放。第一次输入直接接手，手动模式可以重复多轮。
(()=>{
 const cfg=window.NAV_DEMO,kit=window.XiaxiaNav[cfg.key],sound=window.navSound;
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
  onState(s){
   if(!s.active)return;
   $('value').value=s.name;
   $('gesture').textContent=kit.spec.draggable?'点按或横拖切换':'点按图标切换';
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
  $('status').textContent=active?'选中导航后按方向键或数字 1–5 切换，按 R 复位。':cfg.help;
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
   if(start<=pos?t>start&&t<=pos:t>start||t<=pos)sound.play(cfg.id,'land',cfg.sequence[i+1]);
  }
  draw();queue();
 }
 function queue(){if(!frame&&playing&&!player.active&&!document.hidden)frame=requestAnimationFrame(tick)}
 function stopLoop(){cancelAnimationFrame(frame);frame=0;prev=null}
 function demo(){
  player.deactivate();stopLoop();pos=0;playing=true;
  buttons(false);draw();queue();
 }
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
  if(audible)sound.play(cfg.id,'press',player.index);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else queue()});
 if(query.get('mode')==='live'||(reduced&&query.get('mode')!=='demo'))player.activate();
 else demo();
})();
