# 10种悬浮按钮UI

<a id="fab-top"></a>

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=41) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-floating-buttons.zip) · [返回全库首页](../README.md)

解压后双击 index.html，从第 05 款旋转指盘开始。点圆心展开，按住金色扇区滑向麦克风。再试试第 06 款，拖走导航键，松手看它吸到最近的边。

只取一款，下载对应的 ZIP。每个压缩包里都有独立网页、接入示例和复刻提示词。点击下表的名称可以直接看提示词。

拍照、录音、文件与导航都是界面演示，不调用设备权限。交互拟音默认关闭，源码包不含视频与配乐。

| 编号 | 悬浮按钮 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [弧形速开](#effect-41-fab-arc) | 轻点加号，再点弧线上的工具 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-arc) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-arc.zip) · [源码](../source/41-fab-arc.html) |
| 02 | [逐层上浮](#effect-41-fab-stack) | 展开菜单，点选或上下滑动 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-stack) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-stack.zip) · [源码](../source/41-fab-stack.html) |
| 03 | [伸展新建](#effect-41-fab-extend) | 点笔尖展开，再点新建，收起后可重复 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-extend) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-extend.zip) · [源码](../source/41-fab-extend.html) |
| 04 | [液滴分身](#effect-41-fab-liquid) | 轻点加号，再点相册或相机 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-liquid) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-liquid.zip) · [源码](../source/41-fab-liquid.html) |
| 05 | [旋转指盘](#effect-41-fab-dial) | 展开指盘后沿扇区滑动 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-dial) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-dial.zip) · [源码](../source/41-fab-dial.html) |
| 06 | [靠边吸附](#effect-41-fab-snap) | 拖动后松手吸边，轻点可换边 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-snap) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-snap.zip) · [源码](../source/41-fab-snap.html) |
| 07 | [展开面板](#effect-41-fab-panel) | 点开面板，选择拍照、相册、文件或扫描 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-panel) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-panel.zip) · [源码](../source/41-fab-panel.html) |
| 08 | [长按确认](#effect-41-fab-hold) | 按住约 0.7 秒确认，轻点复位 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-hold) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-hold.zip) · [源码](../source/41-fab-hold.html) |
| 09 | [翻面切换](#effect-41-fab-flip) | 轻点翻面，清单跟着切换 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-flip) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-flip.zip) · [源码](../source/41-fab-flip.html) |
| 10 | [展开工具栏](#effect-41-fab-toolbar) | 点击展开工具栏，滑动或点选工具 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-toolbar) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-toolbar.zip) · [源码](../source/41-fab-toolbar.html) |

## 原片中文提示词

<a id="effect-41-fab-arc"></a>

### 01　弧形速开

以 4∶3 画幅制作「弧形速开」悬浮按钮。底色从 #FEFEFD 过渡到 #ECEEF2。浅灰任务卡略带倾角，左侧三行清单由清晰转淡。黑色圆键的加号压缩并旋成叉号。白色的拍照、相册、书写、录音键沿左下至右上的弧线错峰弹出，落稳时图标各有一点余振。收起弧线，让黑色圆键在空中翻出薄荷绿的一面。

原片落点按每秒 60 帧计算，本段从全片第 0 帧开始。28 帧拍照入位、56 帧相册入位、84 帧书写入位、113 帧录音入位、127 帧回弹、141 帧收起弧线。

独立操作版支持轻点加号，再点弧线上的工具。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-arc) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-arc.zip) · [源码](../source/41-fab-arc.html) · [回到目录](#fab-top)

<a id="effect-41-fab-stack"></a>

### 02　逐层上浮

以 4∶3 画幅制作「逐层上浮」悬浮按钮。底色从 #22292B 过渡到 #11141A。深色底，薄荷绿圆键下沉，拍照、相册、新建三条圆角菜单从它上方逐层拉开。浅绿色高亮沿选中条移动。收回其他选项，只把新建那支笔提起来送到画面中央。

原片落点按每秒 60 帧计算，本段从全片第 169 帧开始。197 帧分层展开、225 帧选中相册、253 帧选择新建。

独立操作版支持展开菜单，点选或上下滑动。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-stack) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-stack.zip) · [源码](../source/41-fab-stack.html) · [回到目录](#fab-top)

<a id="effect-41-fab-extend"></a>

### 03　伸展新建

以 4∶3 画幅制作「伸展新建」悬浮按钮。底色从 #FCFFFD 过渡到 #E3EBE8。深绿笔键从圆形拉出一条横胶囊，笔尖先走，随后露出「新建笔记」。确认后短暂显示「已新建」。笔回撤时留下的下划线与笔身交叉，绿色经过象牙白，收成下一颗杏色加号。

原片落点按每秒 60 帧计算，本段从全片第 281 帧开始。309 帧伸展、338 帧完成新建、366 帧收回笔尖。

独立操作版支持点笔尖展开，再点新建，收起后可重复。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-extend) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-extend.zip) · [源码](../source/41-fab-extend.html) · [回到目录](#fab-top)

<a id="effect-41-fab-liquid"></a>

### 04　液滴分身

以 4∶3 画幅制作「液滴分身」悬浮按钮。底色从 #FDFCF9 过渡到 #EEEAE4。奶白底。香槟杏主键用 #F5BA72，顶部 #FFF0CA，底缘 #D17C3C，深棕图标 #312016。主键先鼓出双肩，再向左右牵出两颗浅杏色水滴。连接部分从宽变细，断开后左相册、右相机各回弹一次。被按的一侧靠向主键，色温变暖，落下的阴影收拢。两颗小键带着图标绕成指盘，相机对齐上方金色扇区。

原片落点按每秒 60 帧计算，本段从全片第 394 帧开始。422 帧两侧分开、450 帧选中相册、478 帧选择相机。

独立操作版支持轻点加号，再点相册或相机。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-liquid) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-liquid.zip) · [源码](../source/41-fab-liquid.html) · [回到目录](#fab-top)

<a id="effect-41-fab-dial"></a>

### 05　旋转指盘

以 4∶3 画幅制作「旋转指盘」悬浮按钮。底色从 #242529 过渡到 #0C0C10。黑色圆盘分成五个扇区，中心为浅色圆键。拍照、相册、书写、录音、导航五个细线图标等距排开。金色选区沿圆弧滑行，停下后略回摆。导航箭头先抬起，再从盘面抽离，在浅色地图上展开。

原片落点按每秒 60 帧计算，本段从全片第 506 帧开始。534 帧指盘展开、563 帧转到书写、591 帧转到录音、619 帧选择导航、647 帧导航抬起。

独立操作版支持展开指盘后沿扇区滑动。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-dial) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-dial.zip) · [源码](../source/41-fab-dial.html) · [回到目录](#fab-top)

<a id="effect-41-fab-snap"></a>

### 06　靠边吸附

以 4∶3 画幅制作「靠边吸附」悬浮按钮。底色从 #FFFEFA 过渡到 #EBE9E4。浅色地图留几条细街道和一条水道。橙色导航键从左缘被拉向右侧，影子与圆钮保持细小间距。松开后它顺惯性贴住右边，短促回弹。地图收折，橙色键飞向中央，亮面转成白色加号。

原片落点按每秒 60 帧计算，本段从全片第 675 帧开始。703 帧按下导航键、731 帧松开浮钮、759 帧停靠右边。

独立操作版支持拖动后松手吸边，轻点可换边。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-snap) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-snap.zip) · [源码](../source/41-fab-snap.html) · [回到目录](#fab-top)

<a id="effect-41-fab-panel"></a>

### 07　展开面板

以 4∶3 画幅制作「展开面板」悬浮按钮。底色从 #1B2842 过渡到 #0B1229。深蓝渐变背景，白色小键撑起圆角玻璃面板，浮出拍照、相册、文件、扫描四格。选中文件，薄荷色亮区跟住指尖。文件图标从面板中浮起，外缘自然长成一圈白色进度槽。

原片落点按每秒 60 帧计算，本段从全片第 788 帧开始。816 帧玻璃面板展开、844 帧选中文件、872 帧文件浮起。

独立操作版支持点开面板，选择拍照、相册、文件或扫描。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-panel) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-panel.zip) · [源码](../source/41-fab-panel.html) · [回到目录](#fab-top)

<a id="effect-41-fab-hold"></a>

### 08　长按确认

以 4∶3 画幅制作「长按确认」悬浮按钮。底色从 #FCFFFE 过渡到 #E0EEE8。浅薄荷底，文件键被按住，进度圆环沿边缘持续填满。松手前让圆环合拢，文件折成白色对勾，发出克制的确认反馈。保留这枚勾，圆键向右下角移动，背后出现清单。

原片落点按每秒 60 帧计算，本段从全片第 900 帧开始。928 帧按住按钮、956 帧保持蓄力、984 帧确认成功。

独立操作版支持按住约 0.7 秒确认，轻点复位。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-hold) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-hold.zip) · [源码](../source/41-fab-hold.html) · [回到目录](#fab-top)

<a id="effect-41-fab-flip"></a>

### 09　翻面切换

以 4∶3 画幅制作「翻面切换」悬浮按钮。底色从 #FFFEFA 过渡到 #EEE9E2。浅米白任务清单，右下方的深色确认键向侧面翻转，露出杏色编辑面。清单留出一个空框再点亮。笔键再翻一次，带出黑色笔键，卡片顺着翻转方向退去。

原片落点按每秒 60 帧计算，本段从全片第 1013 帧开始。1041 帧翻到编辑、1069 帧点选空框、1097 帧勾选完成。

独立操作版支持轻点翻面，清单跟着切换。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-flip) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-flip.zip) · [源码](../source/41-fab-flip.html) · [回到目录](#fab-top)

<a id="effect-41-fab-toolbar"></a>

### 10　展开工具栏

以 4∶3 画幅制作「展开工具栏」悬浮按钮。底色从 #FFFFFF 过渡到 #E9EBEF。黑色笔键横向拉开白色圆角工具栏，依次排出拍照、相册、书写、录音。高亮从笔尖滑向话筒，话筒亮起，右端留黑色收起键。工具栏缩成第十张小卡，按原位置落入总览右下角。

原片落点按每秒 60 帧计算，本段从全片第 1125 帧开始。1153 帧工具排开、1181 帧选择书写、1209 帧启动录音。

独立操作版支持点击展开工具栏，滑动或点选工具。沿用轻压、回弹和阻尼，打开菜单时保持主键的空间位置。只演示界面交互，不读取用户数据，也不接入相机和麦克风。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-toolbar) · [单款 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/41-fab-toolbar.zip) · [源码](../source/41-fab-toolbar.html) · [回到目录](#fab-top)
