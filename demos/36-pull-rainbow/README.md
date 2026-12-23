# 08　雨后彩虹 · 10种下拉刷新UI

拉住雨云，松手让彩虹从云后升起来。 打开 index.html 即可演示，直接在画面上往下拉就能接手。拉到「松手刷新」再放开，每完成一轮都会插入新相册。拉到一半可往回推，或者按 Esc 取消。画面获得焦点后，空格、回车或方向下键都会触发完整刷新，R 可复位。

## 放进自己的网页

把下面的 HTML 和 effect.js 存在同一目录，双击 HTML 就能试。把 onRefresh 换成你自己的取数函数即可等到数据返回后再插入新相册。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>雨后彩虹</title>
<canvas id="feed" width="960" height="720" style="display:block;width:min(100%,640px);height:auto">拉住雨云，松手让彩虹从云后升起来。</canvas>
<output id="info" aria-live="polite">向下拉动</output>
<script src="effect.js"></script>
<script>
const effect = window.XiaxiaPull.rainbow;
const canvas = document.getElementById('feed');
const output = document.getElementById('info');
const player = effect.mount(canvas, {
  onRefresh({ index, signal }) {
    // 可返回 Promise。示例使用本地演示数据，无需网络。
    return Promise.resolve(index);
  },
  onState(s) { output.value = s.hint + ' · ' + s.count + ' 次'; },
  onError() { output.value = '刷新失败，请重试'; }
});
</script>
</html>
~~~

- 读取 player.state 可查看 phase、progress、armed、busy、count 和 hint。进度范围 0 至 1，达到 0.79 可刷新。示例画布显示内置相册插图，业务数据由接入方自行渲染。
- player.pull(0.9) 可从外部驱动手势，player.release() 松手，player.cancel() 取消拖动。player.refresh() 完整执行一次，刷新时会忽略重复输入。
- onRefresh 在有效松手后调用一次。可用 signal 取消自己的请求。若返回的 Promise 拒绝，触发 onError 并保留原相册。onComplete(count) 在新相册入列并复位后触发。
- player.reset() 重置计数和画面。player.deactivate() 暂停交互，effect.demo(canvas, 0.5) 绘制演示中点，effect.draw(canvas, 0.5) 隐藏示意触点。第三个参数可传 { labels: true } 显示编号与名称，或传 { transparent: true } 隐藏外层背景。player.activate() 恢复操作，player.destroy() 停止动画并解绑。
- 独立使用 effect.js 不会自动出声。示例页的 sound.js 用浏览器合成提示音，默认关闭。修改 settings.js 内的 speed 可调整演示速度。提示词见同目录的 提示词.txt。

夏夏的AI灵感 · MIT 许可，分发时请保留 LICENSE.txt。
