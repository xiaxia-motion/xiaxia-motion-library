# 01　伸缩标签 · 10种底部导航UI

点按图标，让黑色标签展开，给名字腾出位置。 解压后双击 index.html 即可播放。直接点按画面中的入口就能接手。点按时按图标的可见位置选中入口，指针移出控件后松手可以取消。 选中画布后可用方向键或数字 1–5，按回车或空格再次点按，Esc 取消拖动，R 复位。

## 接入自己的网页

把下面的 HTML 和 effect.js 放在同一目录。这个例子先选中首页，切换时更新页面标题。将 onChange 里的逻辑换成自己的页面切换函数即可。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>伸缩标签</title>
<h1 id="page" aria-live="polite">首页</h1>
<canvas id="nav" width="1440" height="600" style="display:block;width:min(100%,620px);height:auto">点按图标，让黑色标签展开，给名字腾出位置。</canvas>
<script src="effect.js"></script>
<script>
const effect = window.XiaxiaNav.label;
const canvas = document.getElementById('nav');
const player = effect.mount(canvas, {
  initial: 0, compact: true, transparent: true,
  onChange(index, item) { document.getElementById('page').textContent = item.name; },
  onReselect() { window.scrollTo(0, 0); }
});
</script>
</html>
~~~

- 首页、发现、消息、收藏、我的对应索引 0 到 4。player.select(2) 切到消息，player.index 和 player.name 可读取当前项。player.reset() 回到初始项。
- onChange 只在选项实际改变时触发。item 包含 index、previous、name 和 source。重复点按触发 onReselect。业务路由和页面内容交给接入方。
- 使用 1440×1080 画布，去掉 compact 和 transparent 即可恢复完整背景。reducedMotion 可手动关闭切换动画，默认跟随系统的减少动态效果设置。
- player.deactivate() 停止当前动画，effect.demo(canvas, 0.5) 绘制原片本款中间时刻。第三个参数传 { labels: true } 可显示款名。player.activate() 恢复，player.destroy() 移除事件和动画。
- 单独使用 effect.js 不会播放声音。独立页面的 sound.js 在本地合成短音效，默认关闭。演示按照 首页 → 发现 → 消息 → 收藏 → 我的 → 消息 切换，各落点见 settings.js。

夏夏的AI灵感 · MIT · 再分发请保留 LICENSE.txt。
