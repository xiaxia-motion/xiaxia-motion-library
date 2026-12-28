# 56 · 双栏清单移选器

在左栏勾选两件物品，按中间箭头移到右栏，再选择其中一件退回。

解压后双击 index.html。HTML 文件内含样式、脚本和授权说明，可以单独拷贝。右上角可换配色和开关拟音。演示数据只用于体验交互，请使用虚构示例。

## 在网页中使用

将单页改名为 40-nordic-56-transfer-list.html，放在自己网页的同一目录，然后插入下方代码。

~~~html
<iframe title="双栏清单移选器" src="./40-nordic-56-transfer-list.html?stage=card&theme=light&sound=off"
        style="display:block;border:0;width:100%;height:420px"></iframe>
~~~

去掉 stage=card 可显示页眉和页脚。theme 可选 light 和 dark。sound 可选 off 和 on。修改 CSS 开头的 --sage 与 --canvas 可替换强调色和背景色。提示词.txt 包含这款组件的动作、布局和配色。

MIT · 夏夏的AI灵感。分发时保留版权和许可声明。
