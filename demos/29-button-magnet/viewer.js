// 第 29 期。一套播放器兼顾演示与手动操作，离线和在线版使用同一入口。
(() => {
  'use strict';
  const config = window.BUTTON, n = config.id;
  const $ = id => document.getElementById(id);
  const stage = $('stageWrap'), canvas = $('stage'), slider = $('time');
  const duration = config.end - config.start;
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(hi,x));
  const now = () => performance.now();
  const sound = event => ButtonSound.play(n,event);
  let live = false, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pointer = null, p = 0, elapsed = 0, last = now(), tween, count, day, finished;
  let anchor, recoil, input, repaint = true;

  function report(text) {
    if ($('status').textContent !== text) $('status').textContent = text;
  }
  function reset() {
    p = n===10 ? .10 : n===3 ? .06 : 0;
    tween = recoil = anchor = pointer = null;
    input = {x:720, y:564, r:0};
    count = 0; day = finished = false;
    stage.style.cursor = '';
    repaint = true;
    report(live ? '可以直接在画面上操作' : config.help);
  }
  function playState(on) {
    playing = on;
    $('play').textContent = on ? '暂停' : '播放';
    last = now();
  }
  function mode(on) {
    live = on;
    reset();
    $('mode').setAttribute('aria-pressed',String(on));
    $('mode').textContent = on ? '切回演示' : '自己操作';
    $('timeline').hidden = on;
    $('actions').hidden = !on;
    $('restart').textContent = on ? '重置' : '重播';
    elapsed = 0;
    playState(!on);
  }
  function paintDemo(t, withSound=false) {
    const prev = elapsed / duration;
    elapsed = clamp(t,0,duration);
    p = elapsed / duration;
    if (withSound) config.sounds.forEach((k,i,events) => {
      if ((prev <= k && p > k) || (prev > p && p > k))
        sound(i===events.length-1 ? 'success' : 'press');
    });
    slider.value = elapsed;
    $('readout').textContent = elapsed.toFixed(2)+' / '+duration.toFixed(2)+' s';
    window.drawButton(p);
  }
  slider.max = duration;
  slider.oninput = () => {playState(false); paintDemo(+slider.value)};
  $('mode').onclick = () => mode(!live);
  $('play').onclick = () => playState(!playing);
  $('restart').onclick = () => { if(live)reset(); else mode(false) };
  $('sound').onclick = () => {
    const btn=$('sound');
    const on=ButtonSound.enable(btn.getAttribute('aria-pressed')!=='true');
    btn.setAttribute('aria-pressed',String(on));
    btn.textContent = on ? '关闭声音' : '开启声音';
    if (on) sound('press');
  };

  // 用原片的归一化进度衔接各个动作。按住、松开、连击均可改变下一段目标。
  function go(to, ms, done) {
    tween = {from:p, to, ms, done, start:now()};
    repaint=true;
  }
  function finish(text) {
    finished = true;
    report(text+' · 再按一次重玩');
    sound('success');
  }
  function moveMagnet(x,y) {
    input.x=clamp(x,245,1195); input.y=clamp(y,250,878);
    p = Math.hypot(input.x-720,input.y-564)>175 ? .55 : .31;
    repaint=true;
  }
  function down(pos) {
    if (!live) mode(true);
    if (finished) reset();
    if (n===2 && count && !pos.key) {
      const center = count===1 ? 493 : 949;
      if (Math.abs(pos.x-center)>300 || Math.abs(pos.y-564)>130) {
        report(count===1 ? '往左追，点白色按钮' : '往右追，点白色按钮');
        return false;
      }
    }
    if (([4,10].includes(n) && tween) || ([2,6].includes(n) && count===3) ||
        (n===5 && count===2)) return false;
    sound('press');
    switch(n) {
      case 1:
        if (p>=.50) break;
        p=Math.max(.12,p);
        report('继续按住，蓄满后自动起飞');
        go(.50,700*(.50-p)/.38,()=>{
          sound('success'); report('纸飞机起飞了');
          go(1,850,()=>{finished=true;report('已发送 · 再按一次重玩')});
        });
        break;
      case 2:
        p=Math.max(p,[.195,.422,.65][count]);
        count++;
        go([.38,.60,.94][count-1],305,()=>{
          if (count===3) finish('追到了');
          else report(count===1 ? '它躲到左边了' : '这次在右边');
        });
        break;
      case 3:
        go(.56,310,()=>report('按住查看折角和文件横线'));
        break;
      case 4:
        p=.16;
        report('正在粉碎纸张');
        go(1,1370,()=>finish('草稿已粉碎'));
        break;
      case 5:
        if (!count) {
          count=1; p=.12;
          go(.52,390,()=>report('点右侧爱心，或按空格收藏'));
        } else if (!pos.key && (pos.x<876 || pos.x>1190 || Math.abs(pos.y-564)>155)) {
          count=2;
          go(0,335,()=>{count=0;report('已收起，可以重新展开')});
        } else {
          count=2;
          go(1,760,()=>finish('已收藏'));
        }
        break;
      case 6:
        p=Math.max(p,[.117,.31,.509][count]);
        count++;
        if (count<3) {
          go(count===1 ? .28 : .48,245);
          report(count===1 ? '充气 1 / 3' : '充气 2 / 3');
        } else {
          go(.682,295,()=>{
            sound('success');report('气球爆开了');
            go(1,742,()=>{finished=true;report('已完成 · 再按一次重玩')});
          });
        }
        break;
      case 7:
        day=!day;
        if(day) p=Math.max(.237,p);
        go(day ? .77 : .22,525,()=>{
          sound('success');report(day ? '白天 · 再按切回夜晚' : '夜晚 · 再按点亮白天');
        });
        break;
      case 8:
        p=.235;
        go(.415,117);
        report('松手让键帽弹起来');
        break;
      case 9:
        recoil=null; input.r=0;
        anchor={x:pos.x, y:pos.y, startX:input.x, startY:input.y};
        moveMagnet(pos.key ? 1000 : input.x,pos.key ? 525 : input.y);
        report('继续拖动，松开回弹');
        break;
      case 10:
        input={x:pos.x,y:pos.y,r:0};
        p=.185; stage.style.cursor='none';
        report('光标正在被吸走');
        go(.47,740,()=>{sound('success');go(1,1490,()=>{
          stage.style.cursor='';finished=true;report('光标回来了 · 再按一次重玩');
        })});
    }
    return true;
  }
  function up() {
    if (pointer===null) return;
    pointer=null;
    if (!live) return;
    if (n===1 && p<.5) {
      if (tween && tween.to===.5 && now()-tween.start>=tween.ms) {
        const done=tween.done; tween=null; p=.5; done(); return;
      }
      sound('release');go(0,185);report('已取消 · 再按久一点试试');
    } else if (n===3) {
      sound('release');
      go(.06,Math.max(95,450*p),()=>report('镜片已复位'));
    } else if (n===8) {
      sound('release'); p=.44;
      go(.91,595,()=>finish('搞定收工'));
    } else if (n===9) {
      anchor=null;
      if(Math.hypot(input.x-720,input.y-564)<20)moveMagnet(845,527);
      recoil={x:input.x-720,y:input.y-564,start:now()};
      sound('release');report('松开，回到原位');
    }
  }
  function position(e) {
    const b=canvas.getBoundingClientRect();
    return {x:(e.clientX-b.left)*1440/b.width,y:(e.clientY-b.top)*1080/b.height};
  }
  stage.onpointerdown = e=>{
    if (pointer!==null || !e.isPrimary || e.button!==0) return;
    e.preventDefault();
    stage.focus({preventScroll:true});
    if (down(position(e))) {
      pointer=e.pointerId;
      stage.setPointerCapture(e.pointerId);
    }
  };
  stage.onpointermove = e=>{
    if (!live || n!==9 || recoil) return;
    const pt=position(e);
    if (anchor && pointer===e.pointerId)
      moveMagnet(anchor.startX+pt.x-anchor.x,anchor.startY+pt.y-anchor.y);
    else if (!anchor && e.pointerType==='mouse') {
      const dx=pt.x-720,dy=pt.y-564,force=clamp(1-Math.hypot(dx,dy)/750);
      moveMagnet(720+dx*force*.65,564+dy*force*.65);
      if(force<.2) p=0;
    }
  };
  stage.onpointerleave=()=>{
    if(live && n===9 && !anchor && !recoil) {moveMagnet(720,564);p=0}
  };
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
    if (e.pointerId===pointer) up();
  };
  stage.onkeydown=e=>{
    if (e.code==='Enter'||e.code==='Space') {
      e.preventDefault();
      if(!e.repeat && pointer===null && down({x:840,y:596,key:true})) pointer=e.code;
    } else if(n===9 && e.code.startsWith('Arrow')) {
      e.preventDefault();
      if (!live) mode(true);
      if(pointer===null){down({x:720,y:564});pointer=e.code}
      const [dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
      moveMagnet(input.x+100*dx,input.y+100*dy);
    }
  };
  stage.onkeyup=e=>{if(e.code===pointer)up()};
  stage.onblur=up;
  window.addEventListener('blur',up);
  stage.addEventListener('contextmenu',e=>e.preventDefault());

  function frame(t) {
    if (live) {
      if (tween) {
        const f=clamp((t-tween.start)/tween.ms);
        p=tween.from+(tween.to-tween.from)*f;
        repaint=true;
        if (f>=1) {
          const done=tween.done;
          p=tween.to; tween=null;
          if(done)done();
        }
      }
      // 磁吸键的回弹幅度由松手时的位移决定，不限制拖动方向。
      if(recoil) {
        const u=clamp((t-recoil.start)/1000);
        const gain=Math.exp(-6.9*u)*Math.cos(19*u);
        input.x=720+recoil.x*gain; input.y=564+recoil.y*gain;
        input.r=Math.sin(19*u)*Math.exp(-6*u);
        p=.72; repaint=true;
        if(u>.83){recoil=null;input={x:720,y:564,r:0};p=0}
      }
      if(repaint) {window.drawButton(p,input);repaint=false}
    } else if (playing) {
      const dt=Math.max(0,t-last)/1000;
      paintDemo((elapsed+dt*config.speed)%duration,true);
    }
    last=t;
    requestAnimationFrame(frame);
  }
  window.singleEffect={
    seek(seconds){if(live)mode(false);playState(false);paintDemo(seconds)},
    pause(){playState(false)},
    play(){if(live)mode(false);playState(true)}
  };
  document.addEventListener('visibilitychange',()=>{last=now();if(document.hidden)up()});
  playState(playing);
  paintDemo(0);
  requestAnimationFrame(frame);
})();
