# 10种旋钮UI

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=34) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knobs.zip) · [返回全库首页](../README.md)

拧动黄铜旋钮看表针跳动，拨一下金属飞轮让它靠惯性滑行，或在扭蛋机上转一圈试试。

十款都能用鼠标、触屏和键盘操作。沿着圆周转动，或从轴心向右、向上拖动来增大数值。按方向键可以微调。

下载合集后解压，双击 **34-knobs/index.html** 即可离线切换十款。只想用其中一款，可以直接下载下表的单件 ZIP。每款都有独立源码、调用示例和提示词。点「开启声音」可听到浏览器合成的操作声。

| 编号 | 旋钮 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [磁吸换挡](#effect-34-knob-detent) | 沿金色刻度拧动，松手吸入最近一档。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-detent) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-detent.zip) · [读源码](../source/34-knob-detent.js) |
| 02 | [果冻回弹](#effect-34-knob-jelly) | 扭一扭果冻，松开看它弹回原位。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-jelly) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-jelly.zip) · [读源码](../source/34-knob-jelly.js) |
| 03 | [光圈收放](#effect-34-knob-aperture) | 逆时针收小光圈，顺时针放大。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-aperture) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-aperture.zip) · [读源码](../source/34-knob-aperture.js) |
| 04 | [齿轮卡位](#effect-34-knob-gear) | 转过四个卡位，碰到末端会弹出「到顶」。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-gear) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-gear.zip) · [读源码](../source/34-knob-gear.js) |
| 05 | [扭蛋机](#effect-34-knob-capsule) | 顺时针转满一圈，或轻点手柄掉出扭蛋。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-capsule) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-capsule.zip) · [读源码](../source/34-knob-capsule.js) |
| 06 | [冷暖调温](#effect-34-knob-temperature) | 从 16°C 拧到 30°C，看雪花变成太阳。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-temperature) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-temperature.zip) · [读源码](../source/34-knob-temperature.js) |
| 07 | [复古音响](#effect-34-knob-amplifier) | 拧动黄铜旋钮，观察表针和两侧声波。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-amplifier) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-amplifier.zip) · [读源码](../source/34-knob-amplifier.js) |
| 08 | [惯性飞轮](#effect-34-knob-flywheel) | 快速拨动后松手，让飞轮靠惯性滑行。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-flywheel) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-flywheel.zip) · [读源码](../source/34-knob-flywheel.js) |
| 09 | [黑胶搓盘](#effect-34-knob-vinyl) | 来回搓动，松手恢复顺转。轻点播放或停转。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-vinyl) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-vinyl.zip) · [读源码](../source/34-knob-vinyl.js) |
| 10 | [发条上弦](#effect-34-knob-windup) | 点三次上满发条，再点一次复位。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-windup) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-windup.zip) · [读源码](../source/34-knob-windup.js) |

## 原片提示词

下方时间对应原视频。独立演示保留单款动作，省略跨镜转场和背景音乐。

<a id="effect-34-knob-detent"></a>

### 01　磁吸换挡　·　0.000 至 1.875 秒

深石墨底，中央是磨砂黑色圆盘，黄铜齿圈内收，金色光点沿外弧移动。开场 2 档，拨到 5 档、9 档，再到 10 档，随后回拨至 7 档。经过中段时转得快，最后几度迅速吸到槽口。手上刚发力时听见轴心摩擦，落档时给短而干的金属声。让最后一颗暖色灯珠向镜头鼓起，接住下一款的软胶高光。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-detent) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-detent.zip) · [读源码](../source/34-knob-detent.js)

<a id="effect-34-knob-jelly"></a>

### 02　果冻回弹　·　1.875 至 3.750 秒

浅桃色底。半透明橙红果冻包着气泡和小表情，压在一圈白色刻度里。按顺、逆、顺三个方向扭转，第一次蓄力，第二次拧得更远，第三次轻轻拨回。指示珠先动，表情和内部气泡慢半拍跟上，松手时软胶边缘抖动逐渐减弱。声音先拉紧，释放时带一点有弹性的尾音。让光圈叶片从外围合拢。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-jelly) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-jelly.zip) · [读源码](../source/34-knob-jelly.js)

<a id="effect-34-knob-aperture"></a>

### 03　光圈收放　·　3.750 至 5.625 秒

深蓝底，镜头金属外圈刻着光圈数值。九枚叶片互相压住，边缘有细微的亮度差。转动外圈，孔径从中等收到很小，再开大，读数与孔径相符。小孔里保留一颗蓝紫镜面反光。每次开合用叶片轻擦和调焦短音确认。开孔时向内推近，露出下一款的齿形。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-aperture) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-aperture.zip) · [读源码](../source/34-knob-aperture.js)

<a id="effect-34-knob-gear"></a>

### 04　齿轮卡位　·　5.625 至 7.500 秒

切到明黄色底和黑线勾边的方形金属底板。白色轮心、红色指针、黄色齿轮，螺丝与挡片都能看清。做四次有明确止点的转动，碰到限位后略微弹回。每次停下给短脆的咔嗒声。上下底板撤开，外圈先退，红点跟着转到下一颗手柄的同一端，方向连续，接镜时红点不穿过轴心。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-gear) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-gear.zip) · [读源码](../source/34-knob-gear.js)

<a id="effect-34-knob-capsule"></a>

### 05　扭蛋机　·　7.500 至 9.844 秒

亮青色底。透明仓内堆着不同颜色的球，橙红机身左边是米白手柄，右边是暗色出货口。红点带动手柄分两段转完一周。转动时能看到球之间的碰撞，手柄到位后单颗扭蛋滑下，碰到托盘，再轻跳一下。区分内部转轴、滚珠、落底和回弹四种声响。让蓝白蛋壳从出货口出来，变成下一镜的圆形温控表盘。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-capsule) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-capsule.zip) · [读源码](../source/34-knob-capsule.js)

<a id="effect-34-knob-temperature"></a>

### 06　冷暖调温　·　9.844 至 11.719 秒

中央用明亮的白色表盘，外沿蓝色冷刻度和橙色热刻度随温度变化。16°C 转到 30°C，回到 18°C，再拨到 27°C。冷端显示雪花，暖端亮起太阳。背景跟着转角从冰蓝过渡到暖橙，中心数字持续清晰。转动声在到位前变轻。让暖光缩进复古音响上方的表窗。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-temperature) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-temperature.zip) · [读源码](../source/34-knob-temperature.js)

<a id="effect-34-knob-amplifier"></a>

### 07　复古音响　·　11.719 至 13.594 秒

胡桃木纹底、暖色模拟电平表、下方一颗放射拉丝的黄铜旋钮。拧动时音乐的响度、电平表针和两侧声波一起响应。表针受惯性影响，回落比起跳略慢。金属旋钮外圈留细小刻痕，转过光源时出现集中的亮带。镜头靠近旋钮，铜芯脱扣，接到宽大的飞轮。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-amplifier) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-amplifier.zip) · [读源码](../source/34-knob-amplifier.js)

<a id="effect-34-knob-flywheel"></a>

### 08　惯性飞轮　·　13.594 至 15.469 秒

淡蓝斜纹底，银色飞轮与橘色指窝。迅速拨起，放手后靠惯性滑行三圈，后段明显减速，角度数字跟着轮盘变化。轻微轴承声逐渐变低，吸停时指窝回到正上方。轮心保持稳定，盘面的拉丝纹由里向外变成唱片沟槽。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-flywheel) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-flywheel.zip) · [读源码](../source/34-knob-flywheel.js)

<a id="effect-34-knob-vinyl"></a>

### 09　黑胶搓盘　·　15.469 至 17.344 秒

深紫底，黑胶唱片中央有黄铜圆心，橙色标记供观众判断转向，盘下标出转速。先正常播放，再回拉、正推、回拉，恢复顺转。15.994 至 16.256 秒回拉，16.256 至 16.481 秒正推，16.481 至 16.706 秒再回拉。用唱片实际位移重新采样同一段配乐，让耳朵和眼睛一起感到正反方向。内圈铜轴接住下一镜的发条中心。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-vinyl) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-vinyl.zip) · [读源码](../source/34-knob-vinyl.js)

<a id="effect-34-knob-windup"></a>

### 10　发条上弦　·　17.344 至 19.750 秒

暖象牙底、深色方框、金属齿轮和可见的黑色螺旋发条。分三次上弦，读数从 10% 推至 40%、71%、100%。每段给七次轻短的越齿声，最后一齿稍重。到顶后锁止，读数变绿。机构顺着弧线缩回总览右下角，其他九款从四周入位。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-windup) · [下载 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/34-knob-windup.zip) · [读源码](../source/34-knob-windup.js)
