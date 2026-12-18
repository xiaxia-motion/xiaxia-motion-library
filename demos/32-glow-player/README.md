# 光丝播放器 · 16种浮光UI

按播放听一段短曲。向右切歌，花瓣会换成星环、涟漪和蝶翼。

解压整个目录，双击 index.html 即可操作。下方有四枚光色按钮，可切换配色、循环演示、复位或开启触音。系统设置为减少动态效果时，默认关闭流动光效并隐藏循环演示。

## 嵌入自己的网页

把 effect.js 放在网页旁边，将以下代码放进网页。舞台负责合成玻璃背光，组件本身支持独立使用。

~~~html
<ag-stage palette="rose" style="width:min(84vw,396px)">
  <ag-player style="width:min(100%,370px)" value="flower"></ag-player>
</ag-stage>
<script src="./effect.js"></script>
~~~

调用 play() 和 pause()，读写 currentTime 进行定位。播放需由用户触发。曲目来自网页端本地合成，不含短视频配乐。

- effect.js 含光照、样式、这枚组件的实现与注册。多枚组合见整套源码中的 afterglow.js。
- viewer.js 负责试玩页联动和循环演示，style.css 控制演示页布局。
- 提示词.txt 可用于调整造型和行为。许可文件见 LICENSE.txt。

[同一期的其他组件](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=32) · [下载整套源码](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/32-afterglow.zip)
