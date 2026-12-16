# 一颗按钮的 10 种手感（10 种按钮 UI）

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=29) · [← 返回全库首页](../README.md)

**你最想按哪颗？** 先追一追写着「点我领奖」的白色按钮。要是追上了，再试试最后那颗「这次真别点」。

点画布就能接手操作。下载任意一款后，解压并双击 `index.html`，断网也能玩。键盘用户可以按 Tab 聚焦画布，再用空格或回车操作。音效默认关闭，点击「开启声音」可听到浏览器实时合成的按键声。

| 顺序 | 按钮 | 试试这样按 | 入口 |
| --- | --- | --- | --- |
| 01 | [弥散纸飞机](#effect-29-button-plane) | 长按约 0.7 秒放飞纸飞机，提前松开可取消。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-plane) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-plane.zip) · [读源码](../source/29-button-plane.js) |
| 02 | [傲娇躲猫猫](#effect-29-button-dodge) | 追着领奖键点三次，它会先躲左边，再躲右边。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-dodge) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-dodge.zip) · [读源码](../source/29-button-dodge.js) |
| 03 | [液态玻璃](#effect-29-button-glass) | 按住玻璃放大红色折角，松开让镜片回弹。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-glass) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-glass.zip) · [读源码](../source/29-button-glass.js) |
| 04 | [碎纸机删除](#effect-29-button-shred) | 点击删除草稿，看纸张从槽口变成碎条。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-shred) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-shred.zip) · [读源码](../source/29-button-shred.js) |
| 05 | [水银分身](#effect-29-button-mercury) | 点击分享，再点右侧爱心收藏。点其他圆珠可收起。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-mercury) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-mercury.zip) · [读源码](../source/29-button-mercury.js) |
| 06 | [气球连击](#effect-29-button-balloon) | 连点三次充气，第三下会爆开彩纸。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-balloon) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-balloon.zip) · [读源码](../source/29-button-balloon.js) |
| 07 | [一键昼夜](#effect-29-button-daynight) | 点击让白昼铺开，再点一次切回夜晚。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-daynight) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-daynight.zip) · [读源码](../source/29-button-daynight.js) |
| 08 | [重力回弹](#effect-29-button-slam) | 按住黄色键帽压平投影，松手看它弹起。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-slam) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-slam.zip) · [读源码](../source/29-button-slam.js) |
| 09 | [弹力磁吸](#effect-29-button-magnet) | 按住蓝色按钮向任意方向拖动，松手让它弹回。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-magnet) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-magnet.zip) · [读源码](../source/29-button-magnet.js) |
| 10 | [黑洞吞噬](#effect-29-button-blackhole) | 点一下「这次真别点」，看光标和文字被吸走。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-blackhole) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-blackhole.zip) · [读源码](../source/29-button-blackhole.js) |

## 原片提示词

按成片顺序保留各段设计描述。离线包和展馆只演示单颗按钮，省略跨镜转场和背景音乐。发送、删除、领奖和分享均为画布模拟。

<a id="effect-29-button-plane"></a>

### 01　弥散纸飞机　·　1.875 秒

深色按钮内的纸飞机从进度提示中蓄能。蓄满后由小图标变成立体感折纸，朝镜头扑来。白色机翼掠过整个画面，下一颗领奖按钮从白色中露出。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-plane) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-plane.zip) · [读源码](../source/29-button-plane.js)

<a id="effect-29-button-dodge"></a>

### 02　傲娇躲猫猫　·　3.750 秒

光标越靠近，领奖键越要躲，躲两次后在右侧被抓住。点中时才跳出绿色确认反馈。一道窄高光从一端擦掉旧字，按钮仍留在原位，质感已变成透明镜片。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-dodge) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-dodge.zip) · [读源码](../source/29-button-dodge.js)

<a id="effect-29-button-glass"></a>

### 03　液态玻璃　·　6.094 秒

有红色折角的小文件从彩带上进入。玻璃按键压住文件时，里面的折角和横线一同放大。松手回缩，让文件从折射区靠近镜头。保持同一枚折角和同一组横线朝向进纸口。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-glass) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-glass.zip) · [读源码](../source/29-button-glass.js)

<a id="effect-29-button-shred"></a>

### 04　碎纸机删除　·　7.500 秒

纸张被按键的细槽吃进去。滚轴转动，下面吐出红白相间的纸条。让整屏沿十五条平行纸缝顺次揭开，切换到分享键的暗色空间。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-shred) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-shred.zip) · [读源码](../source/29-button-shred.js)

<a id="effect-29-button-mercury"></a>

### 05　水银分身　·　9.375 秒

把一个分享按钮拉成三个有表面张力的圆珠。颈部由粗变细，断开后各自回圆。点中收藏，爱心发亮并回到中心。让红心向两侧撑满，成为下一枚气囊。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-mercury) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-mercury.zip) · [读源码](../source/29-button-mercury.js)

<a id="effect-29-button-balloon"></a>

### 06　气球连击　·　11.250 秒

每点一次，气囊更饱满，高光也随着鼓起的表面移动。约 12.85 秒脆响一声，彩纸从中心散开。背景压暗，漂浮的彩点变成夜空里的星星。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-balloon) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-balloon.zip) · [读源码](../source/29-button-balloon.js)

<a id="effect-29-button-daynight"></a>

### 07　一键昼夜　·　13.594 秒

点击月亮，白昼从图标所在的位置径向铺开。亮度和颜色一起变化，太阳的暖黄色从背景收回，成为下一颗按键的表面。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-daynight) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-daynight.zip) · [读源码](../source/29-button-daynight.js)

<a id="effect-29-button-slam"></a>

### 08　重力回弹　·　15.000 秒

硬壳按键被按下，键帽和投影之间的距离迅速变窄。松手后带着重量抬起，第一次回弹大，第二次小。阴影拉成磁场，键面顺势翻转。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-slam) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-slam.zip) · [读源码](../source/29-button-slam.js)

<a id="effect-29-button-magnet"></a>

### 09　弹力磁吸　·　16.406 秒

光标尚未抵达时就感受到吸力。蓝色按键先向光标倾斜，在重拍上吸附。拖动时胶体被拉长，放手后收回。蓝色轮廓缩成一个黑点，露出片头那双眼睛。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-magnet) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-magnet.zip) · [读源码](../source/29-button-magnet.js)

<a id="effect-29-button-blackhole"></a>

### 10　黑洞吞噬　·　18.750 秒

先让观众读到「这次真别点」，只显示编号，先别揭晓名字。再按一次，光标被拽进金色吸积盘，随后揭晓「黑洞吞噬」。文字也逐字被吸走，音乐收紧，中心剩下一个小亮点。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-blackhole) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/29-button-blackhole.zip) · [读源码](../source/29-button-blackhole.js)
