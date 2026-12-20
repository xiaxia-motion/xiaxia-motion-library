# 06　冷暖调温 · 10种旋钮UI

从 16°C 拧到 30°C，看雪花变成太阳。

解压后双击 index.html。沿圆周拖动旋钮，或从轴心向右、向上拖动来增大数值。点「自己操作」可以接住当前画面。按 Tab 聚焦旋钮后可用方向键、Home 和 End。点「切回演示」回看原片动作，也可以暂停或拖动时间轴。默认静音，点「开启声音」听合成音效。可用空格键模拟轻点。

## 接入自己的页面

只需同目录下的 effect.js。另存下面的示例为 demo.html，双击就能使用。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>冷暖调温</title>
<canvas id="knob" width="1200" height="900" style="display:block;width:min(100%,720px);height:auto"></canvas>
<output id="value"></output>
<script src="./effect.js"></script>
<script>
  const effect = XiaxiaKnobs.temperature
  const value = document.querySelector("#value")
  const knob = effect.mount(document.querySelector("#knob"), {
    value: 0.5714285714285714,
    labels: false,
    onInput(v) { value.textContent = effect.caption(v) }
  })
  value.textContent = knob.description
</script>
</html>
~~~

- 数值使用 0 到 1 的比例。按 1°C 一格吸附到 16 至 30°C。可以用 Math.round(16 + 14 * v) 换算。
- 用 knob.value 读取或设置位置。onInput 随用户输入更新，onChange 在输入提交或回弹停稳时触发。需要卸载时调用 knob.destroy()。
- 用 effect.draw(canvas, 0.5714285714285714) 绘制单帧。用 effect.demo(canvas, 0.5) 绘制原片动作的中间帧。第三个参数支持 { labels: false, transparent: true }，仅保留组件画面。
- settings.js 中的 speed 调整演示倍率。viewer.js 控制演示和操作面板，sound.js 用 Web Audio 合成短音。只引入 effect.js 时保持静音。
- 提示词.txt 保留原片该段的创作提示。独立演示省略跨镜转场、片头大标题和背景音乐。

夏夏的AI灵感 · MIT 许可，详见 LICENSE.txt。
