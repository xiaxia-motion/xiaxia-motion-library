# 10种计数UI

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=38) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-counters.zip) · [返回全库首页](../README.md)

试试第 03 款「机械翻页」。从 07 连按三次加号，看个位和十位如何接力。再去第 09 款减到零，看整条计数器缩成一个加号。

解压后双击 **38-counters/index.html**，断网也能操作十款。可以点按画面中的按键，也可以选中计数器后用方向键加减，按 R 复位。04 和 10 支持横拖，05 支持长按。声音默认关闭。

下载任意一款 ZIP，可获得独立网页、源码、接入示例和提示词。把 onChange 接到自己的页面，就能用它更新数量。

| 编号 | 计数 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [回弹滚字](#effect-38-count-roll) | 点按瓷白按键，数字滚过窗口再轻轻回弹。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-roll) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-roll.zip) · [读源码](../source/38-count-roll.js) |
| 02 | [液滴汇入](#effect-38-count-drop) | 点加号，看一颗橙色液滴飞进读数。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drop) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-drop.zip) · [读源码](../source/38-count-drop.js) |
| 03 | [机械翻页](#effect-38-count-flip) | 从 07 连按三次加号，看 09 翻到 10。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-flip) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-flip.zip) · [读源码](../source/38-count-flip.js) |
| 04 | [拉动加减](#effect-38-count-drag) | 按住蓝色把手向左或向右拉，过线后松手改一格。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drag) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-drag.zip) · [读源码](../source/38-count-drag.js) |
| 05 | [长按加速](#effect-38-count-hold) | 按住减号不放，观察数字越跳越快。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-hold) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-hold.zip) · [读源码](../source/38-count-hold.js) |
| 06 | [侧边跷板](#effect-38-count-rocker) | 按右侧翘板的上半部加一，按下半部减一。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-rocker) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-rocker.zip) · [读源码](../source/38-count-rocker.js) |
| 07 | [层叠计数](#effect-38-count-stack) | 点加号摞一张卡片，点减号抽走顶层。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-stack) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-stack.zip) · [读源码](../source/38-count-stack.js) |
| 08 | [点阵跳字](#effect-38-count-matrix) | 连点减号，让灯点逐行跳到下一个数。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-matrix) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-matrix.zip) · [读源码](../source/38-count-matrix.js) |
| 09 | [伸缩胶囊](#effect-38-count-capsule) | 减到零收起胶囊，再点中间的加号把它展开。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-capsule) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-capsule.zip) · [读源码](../source/38-count-capsule.js) |
| 10 | [玻璃游标](#effect-38-count-glass) | 拖动放大镜看刻度，松手选定数字，也能直接点刻度。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-glass) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-glass.zip) · [读源码](../source/38-count-glass.js) |

## 原片提示词

下面列出每款的读数变化和原片提示词。每段末尾的转场描述供剪辑参考，独立演示保留本款动作，省略跨镜转场与配乐。

<a id="effect-38-count-roll"></a>

### 01　回弹滚字　·　0.000 至 2.817 秒

1 → 2 → 3 → 4 → 5 → 4

拇指按压的位置表现为键面与细环的短暂下陷，数字滚向减小的方向再稳住。瓷托向内收，橙色从 4 中间化开，分成三颗液滴。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-roll) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-roll.zip) · [读源码](../source/38-count-roll.js)

<a id="effect-38-count-drop"></a>

### 02　液滴汇入　·　2.817 至 4.683 秒

4 → 5 → 6 → 7

右键牵出一滴，沿弧线飞进中心。7 随橙滴挪入个位，十位翻板在左边展开。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drop) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-drop.zip) · [读源码](../source/38-count-drop.js)

<a id="effect-38-count-flip"></a>

### 03　机械翻页　·　4.683 至 6.567 秒

07 → 08 → 09 → 10

先翻个位，越过铰链后十位再接力，09 变成 10，两面同时扣稳。铰链处闪过极细暖光。两片 10 收进把手，铰链顺势展开为量尺。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-flip) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-flip.zip) · [读源码](../source/38-count-flip.js)

<a id="effect-38-count-drag"></a>

### 04　拉动加减　·　6.567 至 8.433 秒

10 → 9 → 10 → 9

蓝色把手向一侧拉出，越过刻度才改数，回程逐渐卸力，松开后轻弹回中。刻度转过九十度，归入九格灯条。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drag) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-drag.zip) · [读源码](../source/38-count-drag.js)

<a id="effect-38-count-hold"></a>

### 05　长按加速　·　8.433 至 10.317 秒

9 → 8 → 7 → 6 → 5 → 4 → 3 → 2

减号长按，从整拍过渡到半拍、四分之一拍。正号向上收，负号绕过 2 合入右下方。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-hold) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-hold.zip) · [读源码](../source/38-count-hold.js)

<a id="effect-38-count-rocker"></a>

### 06　侧边跷板　·　10.317 至 12.183 秒

2 → 3 → 2 → 3

两端交替抬起，指示灯跟随亮灭。背板向前分成三片，两个键回到各自一侧。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-rocker) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-rocker.zip) · [读源码](../source/38-count-rocker.js)

<a id="effect-38-count-stack"></a>

### 07　层叠计数　·　12.183 至 14.067 秒

3 → 4 → 3 → 4

加号触发一张新薄片从右上方飞入，落下时整摞受压。点减号抽走顶片，再加回一层。三次动作配纸片擦过、软塑料叩击和卡片落座声。四层叠回显示窗，白色 4 由灯珠接替。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-stack) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-stack.zip) · [读源码](../source/38-count-stack.js)

<a id="effect-38-count-matrix"></a>

### 08　点阵跳字　·　14.067 至 15.933 秒

04 → 03 → 02 → 01

灯点分行切换。左侧零收进减号，右侧的 1 落在胶囊中心。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-matrix) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-matrix.zip) · [读源码](../source/38-count-matrix.js)

<a id="effect-38-count-capsule"></a>

### 09　伸缩胶囊　·　15.933 至 18.750 秒

1 → 2 → 1 → 0 → 1 → 2

减到零，先收起读数和减号，只留加号。再次按下时按键与读数连贯滑出，2 滑进同值的镜片，周围长出刻度。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-capsule) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-capsule.zip) · [读源码](../source/38-count-capsule.js)

<a id="effect-38-count-glass"></a>

### 10　玻璃游标　·　18.750 至 20.633 秒

2 → 3 → 4 → 3

玻璃游标平移时，让镜片内外共用一排刻度，镜下的同一数字局部放大并随曲率偏折。最后把 3 和深蓝底板一起送到右下角的卡片。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-glass) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/38-count-glass.zip) · [读源码](../source/38-count-glass.js)
