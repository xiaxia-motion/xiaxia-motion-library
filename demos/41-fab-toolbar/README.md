# 10　展开工具栏

点击展开工具栏，滑动或点选工具。点「切回演示」可播放该款在片中的独立动作，拖动进度条可查看细节。在画布上按空格或方向键可操作，按 R 复位。

## 如何使用

双击 index.html 即可离线试玩。样式、脚本和 MIT 许可均已内嵌，可单独复制这份文件。把整个目录放在网页旁边，再插入以下代码。

~~~html
<iframe title="展开工具栏" src="./41-fab-toolbar/index.html?mode=live"
        style="border:0;width:100%;height:540px"></iframe>
~~~

如需修改交互，在 index.html 中搜索 mapGesture 和 stepLive，在 show(10, 这一行可以找到绘制入口。将下列代码放到这个文件的末尾、结束 body 之前，可以接收状态变化。

~~~html
<script>
document.getElementById('stage').addEventListener('fabchange', event => {
  console.log(event.detail.name, event.detail.state)
})
</script>
~~~

切回演示可将地址参数改成 mode=demo。页面也提供 FloatingButton.live()、FloatingButton.demo(秒数)、FloatingButton.reset() 和 FloatingButton.state，方便在自己的页面接入。demo 只定位到本款的指定时刻，自动播放可使用重播按钮。

拍照、录音、文件与导航都是界面演示，不调用设备权限。交互拟音默认关闭，源码包不含视频与配乐。

MIT · 夏夏的AI灵感。分发时保留版权和许可声明。
