# 10种选色UI

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=39) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-pickers.zip) · [返回全库首页](../README.md)

试试第 03 款「纸扇色卡」，快速从红色点到蓝色。再打开第 06 款「壁纸取色」，拖着取景圈找一个喜欢的颜色。

解压后双击 **39-color-pickers/index.html**，断网也能操作十款。点选、拖动或按方向键改色，点击色号即可复制。按 R 复位，声音默认关闭。

下载任意一款 ZIP，可获得独立网页、源码、接入示例和提示词。把 onChange 接到自己的页面，就能用它更新颜色。

| 编号 | 选色器 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [浮起色珠](#effect-39-color-beads) | 沿着七颗色珠滑动，看白勾跟着下一颗色珠浮起。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-beads) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-beads.zip) · [读源码](../source/39-color-beads.js) |
| 02 | [光谱滴管](#effect-39-color-spectrum) | 拖动光谱上的白环，观察气泡里的色号和指尖一起移动。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-spectrum) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-spectrum.zip) · [读源码](../source/39-color-spectrum.js) |
| 03 | [纸扇色卡](#effect-39-color-fan) | 点开最左侧的红色纸卡，再点右侧蓝色，看整把纸扇绕同一颗铆钉让位。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-fan) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-fan.zip) · [读源码](../source/39-color-fan.js) |
| 04 | [色相圆环](#effect-39-color-wheel) | 沿着圆环划圈，越过顶部的红色，选圈会顺着手指跨过去。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-wheel) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-wheel.zip) · [读源码](../source/39-color-wheel.js) |
| 05 | [方格浮选](#effect-39-color-grid) | 手指斜着划过四排色格，让选中的色块抬起来。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-grid) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-grid.zip) · [读源码](../source/39-color-grid.js) |
| 06 | [壁纸取色](#effect-39-color-loupe) | 拖动取景圈，从壁纸上的浅黄滑到粉色，镜片会放大当前像素。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-loupe) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-loupe.zip) · [读源码](../source/39-color-loupe.js) |
| 07 | [明暗方盘](#effect-39-color-tone) | 在左侧方盘调明暗和饱和度，再沿竖条换色相。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-tone) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-tone.zip) · [读源码](../source/39-color-tone.js) |
| 08 | [色条开合](#effect-39-color-strips) | 轮流点开几条色带，选中的一条展开，其他色带一起收拢。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-strips) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-strips.zip) · [读源码](../source/39-color-strips.js) |
| 09 | [三色推子](#effect-39-color-rgb) | 分别拖动红、绿、蓝三条滑轨，观察左边的混色结果。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-rgb) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-rgb.zip) · [读源码](../source/39-color-rgb.js) |
| 10 | [折页色本](#effect-39-color-book) | 点书页左右两侧来回翻色，也可以点下方页签直接跳到喜欢的颜色。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-book) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-book.zip) · [读源码](../source/39-color-book.js) |

## 原片提示词

下面列出每款的选色顺序和原片提示词。每段末尾的转场描述供剪辑参考，独立演示保留本款动作，省略跨镜转场与配乐。

<a id="effect-39-color-beads"></a>

### 01　浮起色珠　·　0.000 至 2.817 秒

橙色 → 黄色 → 绿色 → 青蓝 → 余振 → 靛蓝

背景从 #FEFEFD 过渡到 #EFF0F2。同一枚放大色样逐拍长大，白勾和底部色珠同向移动。动作依次为橙色、黄色、绿色、青蓝、余振、靛蓝。七颗色珠铺成光谱，靛蓝白圈滑进光谱。出口与下款入口同为 #354CF2。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-beads) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-beads.zip) · [读源码](../source/39-color-beads.js)

<a id="effect-39-color-spectrum"></a>

### 02　光谱滴管　·　2.817 至 4.683 秒

金橙 → 翠绿 → 紫色

背景从 #22252B 过渡到 #101218。带色样的读数牌有一点跟随时差，松手时对准游标。动作依次为金橙、翠绿、紫色。紫色游标跟住最外侧纸卡，七张卡围绕铆钉展开。出口与下款入口同为 #C135F2。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-spectrum) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-spectrum.zip) · [读源码](../source/39-color-spectrum.js)

<a id="effect-39-color-fan"></a>

### 03　纸扇色卡　·　4.683 至 6.567 秒

选橙 → 选蓝 → 选红

背景从 #FFFDFA 过渡到 #ECEBE7。一张活动色纸绕固定铆钉摆动，旁边的卡片让出空间。动作依次为选橙、选蓝、选红。红色卡的选中标记落在色相环上。出口与下款入口同为 #F2354E。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-fan) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-fan.zip) · [读源码](../source/39-color-fan.js)

<a id="effect-39-color-wheel"></a>

### 04　色相圆环　·　6.567 至 8.433 秒

湖绿 → 暖黄 → 靛紫

背景从 #23252B 过渡到 #0E1015。沿最近的圆弧转动，内盘和外圈共享色相。动作依次为湖绿、暖黄、靛紫。圆环排成四行色阶，紫色白圈落入方格。出口与下款入口同为 #8535F2。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-wheel) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-wheel.zip) · [读源码](../source/39-color-wheel.js)

<a id="effect-39-color-grid"></a>

### 05　方格浮选　·　8.433 至 10.317 秒

薄荷绿 → 转到橙色 → 转到深蓝

背景从 #FBFCFE 过渡到 #E7EAF0。浮选方格掠过邻格，经过的格子轻轻避让。动作依次为薄荷绿、转到橙色、转到深蓝。方格逐列翻到背面，靛色方块变圆并放大壁纸。出口与下款入口同为 #413895。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-grid) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-grid.zip) · [读源码](../source/39-color-grid.js)

<a id="effect-39-color-loupe"></a>

### 06　壁纸取色　·　10.317 至 13.133 秒

桃橙色带 → 淡黄色带 → 藕粉色带 → 紫色暗部

背景从 #20242E 过渡到 #0D111B。镜心沿弧线采样，移动时实色跟随，停稳后再读色号。动作依次为桃橙色带、淡黄色带、藕粉色带、紫色暗部。最后选到的紫色从镜片铺进明暗盘。出口与下款入口同为 #6C3DAE。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-loupe) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-loupe.zip) · [读源码](../source/39-color-loupe.js)

<a id="effect-39-color-tone"></a>

### 07　明暗方盘　·　13.133 至 15.000 秒

提亮 → 加深 → 降饱和

背景从 #FAFBFE 过渡到 #E9ECF4。明暗、饱和度、白圈和五级色阶同步变化。动作依次为提亮、加深、降饱和。右侧紫色色样抽出五条相邻色带。出口与下款入口同为 #9B64E8。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-tone) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-tone.zip) · [读源码](../source/39-color-tone.js)

<a id="effect-39-color-strips"></a>

### 08　色条开合　·　15.000 至 16.883 秒

金色展开 → 红色展开 → 青色展开

背景从 #FEFDFA 过渡到 #EEECE8。色条共享固定总宽，白色选钮在移动中始终可见。动作依次为金色展开、红色展开、青色展开。青色条保留为混色预览，邻近色带转成 RGB 轨道。出口与下款入口同为 #167E89。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-strips) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-strips.zip) · [读源码](../source/39-color-strips.js)

<a id="effect-39-color-rgb"></a>

### 09　三色推子　·　16.883 至 18.750 秒

红色改变 → 绿色改变 → 蓝色改变

背景从 #21252D 过渡到 #111319。每次只推一个通道，左侧只留纯色。动作依次为红色改变、绿色改变、蓝色改变。金橙色滑到书的右页，三颗滑钮下落成为页签。出口与下款入口同为 #EDAE2E。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-rgb) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-rgb.zip) · [读源码](../source/39-color-rgb.js)

<a id="effect-39-color-book"></a>

### 10　折页色本　·　18.750 至 20.633 秒

翻到湖蓝 → 往回翻 → 展开末张

背景从 #FDFBF7 过渡到 #EDE9E3。书页按正背两面弯曲翻转，页签跟随落点。动作依次为翻到湖蓝、往回翻、展开末张。整本色卡沿弧线缩入总览第十格。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-book) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/39-color-book.zip) · [读源码](../source/39-color-book.js)
