# 地区选择 · 16种浮光UI

沿列表上下拖动，或用方向键让高亮带停在想去的地区。

解压整个目录，双击 index.html 即可操作。下方有四枚光色按钮，可切换配色、循环演示、复位或开启触音。系统设置为减少动态效果时，默认关闭流动光效并隐藏循环演示。

## 嵌入自己的网页

把 effect.js 放在网页旁边，将以下代码放进网页。舞台负责合成玻璃背光，组件本身支持独立使用。

~~~html
<ag-stage palette="rose" style="width:min(84vw,480px)">
  <ag-picker style="width:min(100%,410px)" value="Poland" drag></ag-picker>
</ag-stage>
<script src="./effect.js"></script>
~~~

options 接受用竖线分隔的地区。用 value 读取选项，用 change 监听切换。

- effect.js 含光照、样式、这枚组件的实现与注册。多枚组合见整套源码中的 afterglow.js。
- viewer.js 负责试玩页联动和循环演示，style.css 控制演示页布局。
- 提示词.txt 可用于调整造型和行为。许可文件见 LICENSE.txt。

[同一期的其他组件](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=32) · [下载整套源码](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/32-afterglow.zip)
