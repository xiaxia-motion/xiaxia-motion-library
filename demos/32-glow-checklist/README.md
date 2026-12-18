# 待办清单 · 16种浮光UI

逐行勾选今天的待办，完成数会随着最后一笔更新。

解压整个目录，双击 index.html 即可操作。下方有四枚光色按钮，可切换配色、循环演示、复位或开启触音。系统设置为减少动态效果时，默认关闭流动光效并隐藏循环演示。

## 嵌入自己的网页

把 effect.js 放在网页旁边，将以下代码放进网页。舞台负责合成玻璃背光，组件本身支持独立使用。

~~~html
<ag-stage palette="iris" style="width:min(84vw,430px)">
  <ag-checklist style="width:min(100%,360px)" value="1|0|0|0" items="[&quot;整理灵感板&quot;,&quot;画一组图标&quot;,&quot;试录开场&quot;,&quot;给短片配乐&quot;]"></ag-checklist>
</ag-stage>
<script src="./effect.js"></script>
~~~

items 接受 JSON 字符串数组。value 为完成状态数组，add(text) 和 remove(index) 可增删行。

- effect.js 含光照、样式、这枚组件的实现与注册。多枚组合见整套源码中的 afterglow.js。
- viewer.js 负责试玩页联动和循环演示，style.css 控制演示页布局。
- 提示词.txt 可用于调整造型和行为。许可文件见 LICENSE.txt。

[同一期的其他组件](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=32) · [下载整套源码](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/32-afterglow.zip)
