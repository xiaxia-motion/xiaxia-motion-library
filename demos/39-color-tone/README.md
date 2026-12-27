# 07　明暗方盘 · 10种选色UI

在左侧方盘调明暗和饱和度，再沿竖条换色相。 解压后双击 index.html。点画面即可接手，也可选择「自己操作」。点击色号复制，按 R 或点「复位」回到初始值。演示的动作时间见 settings.js。

## 接入自己的网页

把下面内容存成 HTML，与 effect.js 放在同一目录。选色后，色号和下方色块会一起更新。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>明暗方盘</title>
<canvas id="picker" width="1440" height="1080" style="display:block;width:min(100%,620px);height:auto">在左侧方盘调明暗和饱和度，再沿竖条换色相。</canvas>
<p>选中色 <output id="hex"></output></p>
<div id="swatch" style="height:56px;width:min(100%,620px);border-radius:12px"></div>
<script src="effect.js"></script>
<script>
const effect = window.XiaxiaColor.tone;
function apply(hex) {
  document.getElementById('hex').value = hex;
  document.getElementById('swatch').style.backgroundColor = hex;
}
const player = effect.mount(document.getElementById('picker'), {
  initial: [0.29,0.94,0.74],
  onChange(hex, info) { apply(hex); }
});
apply(player.color);
</script>
</html>
~~~

- 初始值为 [0.29,0.94,0.74]。本款使用 选色值 [饱和度,明度,色相]，每项 0 到 1。左右调饱和度，上下调明度，Shift 加左右键换色相。所有序号从 0 起算。
- player.color 返回目标色号，player.value 返回当前选值。可调用 player.setValue([0.29,0.94,0.74]) 指定新值，player.reset() 恢复初始值。拖动途中按 Esc 或触发系统取消可撤回。
- onChange(hex, info) 在选值改变时触发。info.value、info.previous 和 info.source 分别是选值、上次选值和输入来源。若想跟随动画中每一次颜色变化，请用 onPreview(hex, info)。
- 单页可创建多个互不干扰的实例。传入 transparent 为 true 可使用透明画布，reducedMotion 默认跟随系统。player.deactivate() 暂停操作，effect.demo(canvas, 0.5) 可绘制演示中点，player.activate(true) 从演示选值接手。页面卸载时调用 player.destroy()。
- effect.js 单独使用时没有声音。预览页的短音由 sound.js 在本机即时合成，默认关闭。

夏夏的AI灵感 · MIT · 再分发请保留 LICENSE.txt。
