# 机械翻页 · 10种时钟UI

点一下翻一页，从 04:57 翻到 05:00。

解压后双击 index.html，默认循环演示。点「自己操作」或触碰画面进入互动。键盘用户用 Tab 聚焦画面，按空格或回车推进动作。点「切回演示」恢复循环，可暂停或拖动时间轴。声音默认关闭。

## 把这款时钟放进自己的页面

把 effect.js 放到页面旁边，创建一个 4∶3 的画布。下面的例子按照原片的节奏播放这一款动画。画面中的读数跟随动画进度变化，不会读取设备的系统时间。

~~~html
<canvas id="demo" width="960" height="720" style="width:100%"></canvas>
<script src="./effect.js"></script>
<script>
  const canvas = document.querySelector("#demo")
  function frame(ms) {
    drawClock(canvas, (ms % 1875) / 1875)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
</script>
~~~

- 将第二个参数换成 0 到 1 之间的数值，就能用自己的交互控制动画。
- 只需要控件时，给 drawClock 传入第三个参数 { labels: false, transparent: true }。同页使用多款时，可把各自的 index.html 放进不同 iframe。
- 在 settings.js 里把 speed 改成 0.5 可以半速播放。viewer.js 处理交互和循环演示，sound.js 用浏览器合成音效。
- 提示词.txt 保留原片对应段落。独立演示省略片头、跨镜转场和背景音乐。

夏夏的AI灵感 · MIT 许可，详见 LICENSE.txt。
