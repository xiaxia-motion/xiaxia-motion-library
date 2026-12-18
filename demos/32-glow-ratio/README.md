# 比例选择 · 16种浮光UI

在三种比例间切换，让浮起的选中块滑到 4∶3。

解压整个目录，双击 index.html 即可操作。下方有四枚光色按钮，可切换配色、循环演示、复位或开启触音。系统设置为减少动态效果时，默认关闭流动光效并隐藏循环演示。

## 嵌入自己的网页

把 effect.js 放在网页旁边，将以下代码放进网页。舞台负责合成玻璃背光，组件本身支持独立使用。

~~~html
<ag-stage palette="rose" style="width:min(84vw,480px)">
  <ag-segment style="width:min(100%,360px)" options="1:1|4:3|16:9" value="4:3"></ag-segment>
</ag-stage>
<script src="./effect.js"></script>
~~~

选项由 options 指定，监听 change 后用 value 更新壁纸比例。完整组件库另支持 3∶4 竖图。

- effect.js 含光照、样式、这枚组件的实现与注册。多枚组合见整套源码中的 afterglow.js。
- viewer.js 负责试玩页联动和循环演示，style.css 控制演示页布局。
- 提示词.txt 可用于调整造型和行为。许可文件见 LICENSE.txt。

[同一期的其他组件](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=32) · [下载整套源码](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/32-afterglow.zip)
