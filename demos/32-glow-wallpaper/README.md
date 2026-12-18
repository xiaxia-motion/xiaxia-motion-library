# 壁纸导出 · 16种浮光UI

点「保存壁纸」，导出一张没有按钮和文字的蝶翼壁纸。

解压整个目录，双击 index.html 即可操作。下方有四枚光色按钮，可切换配色、循环演示、复位或开启触音。系统设置为减少动态效果时，默认关闭流动光效并隐藏循环演示。

## 嵌入自己的网页

把 effect.js 放在网页旁边，将以下代码放进网页。舞台负责合成玻璃背光，组件本身支持独立使用。

~~~html
<ag-stage palette="gold" style="width:min(84vw,317px)">
  <ag-export style="width:min(100%,238px)" motif="butterfly" ratio="4:3"></ag-export>
</ag-stage>
<script src="./effect.js"></script>
~~~

motif 指定光丝图案，ratio 指定比例。示例导出 2880 × 2160 横图。自定义保存逻辑可设置 action。

- effect.js 含光照、样式、这枚组件的实现与注册。多枚组合见整套源码中的 afterglow.js。
- viewer.js 负责试玩页联动和循环演示，style.css 控制演示页布局。
- 提示词.txt 可用于调整造型和行为。许可文件见 LICENSE.txt。

[同一期的其他组件](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=32) · [下载整套源码](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/32-afterglow.zip)
