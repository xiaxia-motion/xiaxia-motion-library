# 一个加载的 10 种耐心（10 种加载 UI）

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=30) · [← 返回全库首页](../README.md)

> [在线试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=30) · [返回全库首页](../README.md)

**哪款加载最解压？** 点三下喂饱果冻，向上拖动给玻璃球注水，或者按住画面，等最后一枚火箭升空。

点画面就能接手操作。下载任意一款，解压后双击 index.html 即可离线使用。用 Tab 聚焦画面后，空格或回车也能逐拍推进。声音默认关闭。

| 顺序 | 加载 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [弹跳三点](#effect-30-loading-dots) | 连点三下，让玻璃珠依次弹起。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-dots) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-dots.zip) · [读源码](../source/30-loading-dots.js) |
| 02 | [流光圆环](#effect-30-loading-ring) | 顺时针转一圈，点亮整个圆环。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-ring) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-ring.zip) · [读源码](../source/30-loading-ring.js) |
| 03 | [果冻吞球](#effect-30-loading-jelly) | 点一下，喂果冻一颗小球。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-jelly) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-jelly.zip) · [读源码](../source/30-loading-jelly.js) |
| 04 | [磁带缓冲](#effect-30-loading-tape) | 向右拖动，转动磁带卷轴。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-tape) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-tape.zip) · [读源码](../source/30-loading-tape.js) |
| 05 | [机械翻页](#effect-30-loading-flip) | 点一下，翻到下一组数字。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-flip) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-flip.zip) · [读源码](../source/30-loading-flip.js) |
| 06 | [水滴注满](#effect-30-loading-water) | 向上拖动，滴水注满玻璃球。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-water) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-water.zip) · [读源码](../source/30-loading-water.js) |
| 07 | [积木拼合](#effect-30-loading-blocks) | 点一下，扣紧一块积木。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-blocks) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-blocks.zip) · [读源码](../source/30-loading-blocks.js) |
| 08 | [雷达扫描](#effect-30-loading-radar) | 按住画面，扫出三个目标。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-radar) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-radar.zip) · [读源码](../source/30-loading-radar.js) |
| 09 | [花瓣绽放](#effect-30-loading-petals) | 向右拖动，让花瓣依次展开。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-petals) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-petals.zip) · [读源码](../source/30-loading-petals.js) |
| 10 | [火箭发射](#effect-30-loading-rocket) | 按住画面蓄力，满格自动发射。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-rocket) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-rocket.zip) · [读源码](../source/30-loading-rocket.js) |

## 原片提示词

以下时间对应视频。每个独立包保留其中四拍的加载动作，附画布调用示例和提示词。片头、转场与背景音乐仅在原片中出现。

<a id="effect-30-loading-dots"></a>

### 01　弹跳三点　·　0 至 3.375 秒

暖白浅蓝底。蓝、紫、橙三珠依次从瓷槽弹起，落下时轻微压扁。1.5 秒起乐后，蓝珠依次落位变绿。白色槽的两端向中心收回，合成带勾的绿色小圆钮。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-dots) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-dots.zip) · [读源码](../source/30-loading-dots.js)

<a id="effect-30-loading-ring"></a>

### 02　流光圆环　·　3.375 至 5.250 秒

沿用圆钮中心，换成深色背景的细刻度光环。明亮的橙金光点沿外圈跑过三段，中心数字走到百分之百。光圈扩大，顶端的亮点变成下一款的糖珠。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-ring) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-ring.zip) · [读源码](../source/30-loading-ring.js)

<a id="effect-30-loading-jelly"></a>

### 03　果冻吞球　·　5.250 至 7.125 秒

奶油黄背景，半透橘红果冻张嘴吞下三颗彩色糖珠。接球一刻挤压、鼓起、回弹，每次体积稍大。最后闭眼微笑，身体压扁成带状，两点撑为下一个控件的卷盘。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-jelly) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-jelly.zip) · [读源码](../source/30-loading-jelly.js)

<a id="effect-30-loading-tape"></a>

### 04　磁带缓冲　·　7.125 至 9.000 秒

浮出一盒米白色复古磁带。两轮有收有放，底部缓冲线推进，完成时中央弹出橙色播放标志。沿两轮的水平轴翻下去，压成窄缝再翻开。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-tape) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-tape.zip) · [读源码](../source/30-loading-tape.js)

<a id="effect-30-loading-flip"></a>

### 05　机械翻页　·　9.000 至 10.875 秒

暖橙背景，石墨黑翻板、金属铰链和白色大字。读数经过 000%、033%、067%、100%。每次翻面都让上下半片有受光差，铰链落位有短促扣声。最后把数位化成三滴水，深蓝水面从下方接住画面。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-flip) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-flip.zip) · [读源码](../source/30-loading-flip.js)

<a id="effect-30-loading-water"></a>

### 06　水滴注满　·　10.875 至 12.750 秒

三滴水分别落在玻璃球的不同位置，水位阶梯上升。波纹从实际落点传播，气泡上浮。百分数放在水线前，满格换成勾。三滴水的颜色和轮廓变成三块积木。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-water) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-water.zip) · [读源码](../source/30-loading-water.js)

<a id="effect-30-loading-blocks"></a>

### 07　积木拼合　·　12.750 至 14.625 秒

明黄底，三块不同颜色的积木依次转正卡入插槽。撞击瞬间有短促的反弹。最后一块落定，弹出完成标记，保留勾的形状接下一镜。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-blocks) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-blocks.zip) · [读源码](../source/30-loading-blocks.js)

<a id="effect-30-loading-radar"></a>

### 08　雷达扫描　·　14.625 至 16.500 秒

暗绿玻璃表盘，扫描线依次发现三个回波。每处有小光圈和一声提示，三个点连成勾。用扫描扇面揭出浅色背景。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-radar) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-radar.zip) · [读源码](../source/30-loading-radar.js)

<a id="effect-30-loading-petals"></a>

### 09　花瓣绽放　·　16.500 至 18.375 秒

十二片半透明花瓣分三组依次盛开。色相沿圆周流转，花心报进度。花朵向中心收拢，圆形花心在原位变成蓝色舷窗。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-petals) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-petals.zip) · [读源码](../source/30-loading-petals.js)

<a id="effect-30-loading-rocket"></a>

### 10　火箭发射　·　18.375 至 20.250 秒

深色星空中，白色机身从舷窗后方出现。三格进度灯依次点亮，随后点火、短暂蓄势、加速升空。尾焰与烟团让位给展开的卡片。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-rocket) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/30-loading-rocket.zip) · [读源码](../source/30-loading-rocket.js)
