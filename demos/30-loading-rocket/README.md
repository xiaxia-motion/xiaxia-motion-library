# 火箭发射 · 一个加载的 10 种耐心

按住画面蓄力，满格自动发射。

双击 index.html 即可离线播放。触碰画面或选「自己操作」进入互动，完成后再触碰可重新开始。也可以用 Tab 聚焦画面，用空格或回车逐拍推进。选「切回演示」恢复循环，暂停后可拖动时间轴。

## 在自己的页面里用

只需一张 4∶3 画布和 effect.js。下面的例子循环播放一次完整动作，也可以把 drawLoading 的第二个参数换成自己控制的动画位置。三个节拍依次落在 0.25、0.50、0.75，最后四分之一播放完成反馈。这个数值表示动画播放位置，画面中的进度按设计分段变化。

~~~html
<canvas id="demo" width="960" height="720" style="width:100%"></canvas>
<script src="./effect.js"></script>
<script>
  const canvas = document.querySelector("#demo")
  function frame(ms) {
    drawLoading(canvas, (ms % 1875) / 1875)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
</script>
~~~

- 只用控件本体时，传入第三个参数 { labels: false, transparent: true }。同页使用多款时，请用各自的 iframe 或将全局函数分别改名。
- 在 settings.js 中把 speed 改成 0.5 可以半速播放。viewer.js 管理触摸、鼠标、键盘与循环演示。
- sound.js 由浏览器合成节拍反馈，默认静音。提示词.txt 保留原片对应段落，独立版省略片头、跨镜转场和背景音乐。

夏夏的AI灵感 · MIT 许可，详见 LICENSE.txt。
