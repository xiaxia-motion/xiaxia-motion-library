# 04　拉动加减 · 10种计数UI

按住蓝色把手向左或向右拉，过线后松手改一格。 解压后双击 index.html 看原片动作。直接点画面上的按键即可接手。选择「自己操作」也能从演示的当前读数继续，点「复位」回到 10。

## 接入自己的网页

把下面的 HTML 和 effect.js 放在同一目录。修改 initial 就能换初始值。把 onChange 里的逻辑换成自己的数量更新函数。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>拉动加减</title>
<h1>数量 <output id="quantity">10</output></h1>
<canvas id="counter" width="1440" height="680" style="display:block;width:min(100%,620px);height:auto">按住蓝色把手向左或向右拉，过线后松手改一格。</canvas>
<script src="effect.js"></script>
<script>
const effect = window.XiaxiaCount.drag;
const canvas = document.getElementById('counter');
const player = effect.mount(canvas, {
  initial: 10, compact: true, transparent: true,
  onChange(value, info) { document.getElementById('quantity').value = value; }
});
</script>
</html>
~~~

- 本款支持 0 至 99 的整数。可在这个范围内用 min 和 max 缩小上下限。用 player.value 读取当前数量，player.increment() 加一，player.decrement() 减一，player.setValue(11) 指定新值，player.reset() 复位。
- onChange 只在数量改变时触发，info 包含 previous、source、key。方向键加减，Home 和 End 跳到上下限，Esc 取消拖动，R 复位。
- 使用 1440×1080 画布，去掉 compact 和 transparent 即可恢复完整背景。传入 reducedMotion 设为 true 可减少动态效果，默认跟随系统设置。
- player.deactivate() 停止操作。effect.demo(canvas, 0.5) 绘制原片本款中间时刻。第三个参数传 { labels: true } 可显示款名。player.activate(true) 从演示的读数接手，player.destroy() 移除事件和动画。
- 单独引入 effect.js 没有声音。预览页的 sound.js 在本机合成短音效，默认关闭。演示按 10 → 9 → 10 → 9 变化，各落点见 settings.js。

夏夏的AI灵感 · MIT · 再分发请保留 LICENSE.txt。
