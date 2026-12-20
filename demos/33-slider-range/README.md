# 09　双头滑块 · 10种滑块UI

分别拖动两个银环，设定价格区间。

解压后双击 index.html。直接在画面上拖动，或点「自己操作」。按 Tab 聚焦滑块后可用方向键、Home 和 End。点「切回演示」回看原片动作，也可以暂停或拖动时间轴。默认静音，点「开启声音」听合成音效。

## 接入自己的页面

只需同目录下的 effect.js。另存下面的示例为 demo.html，双击就能使用。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>双头滑块</title>
<canvas id="slider" width="1200" height="900" style="display:block;width:min(100%,720px);height:auto"></canvas>
<output id="value"></output>
<script src="./effect.js"></script>
<script>
  const effect = XiaxiaSliders.range
  const value = document.querySelector("#value")
  const slider = effect.mount(document.querySelector("#slider"), {
    value: [0.2, 0.8],
    labels: false,
    onInput(v) { value.textContent = effect.caption(v) }
  })
  value.textContent = slider.description
</script>
</html>
~~~

- 数值使用 0 到 1 的比例。传入 [下限, 上限]，两个值均为 0 至 1。对应 100 至 900 元，每次调整 10 元，最小间距为 130 元。按 Tab 在两个银环之间切换。
- 用 slider.value 读取或设置位置。onInput 随用户输入更新，onChange 在松手或按键调整后触发。需要卸载时调用 slider.destroy()。
- 用 effect.draw(canvas, [0.2, 0.8]) 绘制单帧。用 effect.demo(canvas, 0.5) 绘制原片动作的中间帧。第三个参数支持 { labels: false, transparent: true }，仅保留组件画面。
- settings.js 中的 speed 调整演示倍率。viewer.js 控制演示和操作面板，sound.js 用 Web Audio 合成短音。只引入 effect.js 时保持静音。
- 提示词.txt 保留原片该段的创作提示。独立演示省略跨镜转场、片头大标题和背景音乐。

夏夏的AI灵感 · MIT 许可，详见 LICENSE.txt。
