# 10　长按连赞 · 10种点赞UI

长按连赞，松手暂停，再按继续。读数为 201 → 216。打开 index.html 看演示，直接按画面进入交互。焦点在画面时，空格或回车等同于按压，R 复位。按「切回演示」可拖动时间条。整套合集默认进入交互模式。

## 放进自己的网页

复制 effect.js，把下方内容另存为同一目录中的 HTML 文件。打开即可操作，不需要服务器和第三方库。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>长按连赞</title>
<canvas id="like" width="960" height="720" style="display:block;width:min(100%,640px);height:auto">长按连赞，松手暂停，再按继续。</canvas>
<output id="count"></output>
<script src="effect.js"></script>
<script>
const effect = window.XiaxiaLikes.hold;
const canvas = document.getElementById('like');
const output = document.getElementById('count');
const button = effect.mount(canvas, {
  onState(state) { output.value = effect.format(state.value); }
});
</script>
</html>
~~~

- button.value 给出当前画面计数，button.state 还可读到 held、busy、step、done。数字用于展示，控件不会向网络发送点赞。
- button.tap() 轻点一次，button.press() 和 button.release() 模拟按住与松手。button.reset() 回到开头，button.destroy() 停止动画并解绑。替换画布前请先卸载。
- 可选回调 onChange(value) 逐次给出增加的数字，onComplete(value) 在一轮结束时触发。onSound(kind, n) 给出按下、命中和松手时机。单独引入 effect.js 不会主动播放声音。
- 静帧可用 effect.draw(canvas, 0.5) 绘制，第二个参数为 0 到 1 的进度。effect.demo(canvas, 0.5) 会保留演示触点。第三个参数可传 { labels: true } 显示名字，或传 { transparent: true } 隐藏底色。先调用 button.deactivate() 暂停交互，再手动绘制。调用 button.activate() 可从头恢复交互。
- 修改 settings.js 内的 speed 调整自动演示速度。操作音由 sound.js 在浏览器合成，默认关闭。原片提示词见 提示词.txt。

夏夏的AI灵感 · MIT 许可，再分发时请保留 LICENSE.txt。
