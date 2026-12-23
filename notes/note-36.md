# 10种下拉刷新UI

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=36) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-refresh.zip) · [返回全库首页](../README.md)

向下拉一把，松手就能点亮玻璃灯泡。换成弹弓，松手发射火箭。再试试像素青蛙，看看它怎么接住金币。

解压后双击 **36-pull-refresh/index.html**，断网也能切换十款。用鼠标或手指下拉，看到「松手刷新」后放开。只拉一小段会回弹，拉到一半也能往回推。画面获得焦点后可以按空格或回车操作。声音默认关闭。

下载单款 ZIP 可获取独立网页、源码、接入示例和提示词。每款都支持接入自己的异步刷新函数。

| 编号 | 下拉刷新 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [果冻拉环](#effect-36-pull-jelly) | 下拉蓝色果冻，松手看箭头变成对勾。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-jelly) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-jelly.zip) · [读源码](../source/36-pull-jelly.js) |
| 02 | [小鸭冲浪](#effect-36-pull-duck) | 拖低水面，松手把小鸭弹出浪花。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-duck) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-duck.zip) · [读源码](../source/36-pull-duck.js) |
| 03 | [猫咪钓鱼](#effect-36-pull-cat) | 拉弯鱼竿，松手钓起一条蓝鱼。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-cat) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-cat.zip) · [读源码](../source/36-pull-cat.js) |
| 04 | [拉绳开灯](#effect-36-pull-lamp) | 拉下珠链，松手点亮玻璃灯泡。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-lamp) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-lamp.zip) · [读源码](../source/36-pull-lamp.js) |
| 05 | [扭蛋掉落](#effect-36-pull-capsule) | 拉动旋钮，松手摇出一颗星星。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-capsule) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-capsule.zip) · [读源码](../source/36-pull-capsule.js) |
| 06 | [咖啡萃取](#effect-36-pull-coffee) | 拉下冲煮头，松手看奶泡浮成爱心。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-coffee) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-coffee.zip) · [读源码](../source/36-pull-coffee.js) |
| 07 | [弹弓火箭](#effect-36-pull-rocket) | 拉紧弹弓，松手发射火箭。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-rocket) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-rocket.zip) · [读源码](../source/36-pull-rocket.js) |
| 08 | [雨后彩虹](#effect-36-pull-rainbow) | 拉住雨云，松手让彩虹从云后升起来。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-rainbow) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-rainbow.zip) · [读源码](../source/36-pull-rainbow.js) |
| 09 | [黑胶打碟](#effect-36-pull-vinyl) | 下拉唱臂，松手让黑胶唱片转起来。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-vinyl) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-vinyl.zip) · [读源码](../source/36-pull-vinyl.js) |
| 10 | [青蛙吃币](#effect-36-pull-frog) | 下拉压低青蛙，松手让它跳起来吃金币。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-frog) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-frog.zip) · [读源码](../source/36-pull-frog.js) |

## 原片提示词

时间对应原视频。独立演示只保留本款操作与反馈，省略跨镜衔接和背景音乐。

<a id="effect-36-pull-jelly"></a>

### 01　果冻拉环　·　0.000 至 3.750 秒

第一帧出现片名、相册和蓝色向下箭头。第 28、56、84 帧三次下拉，幅度和胶体拉力逐级增加。第 113 帧主鼓落下，液桥断开，拉环弹起，箭头旋转变成对勾。新相册入列，蓝球落入下一镜水面。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-jelly) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-jelly.zip) · [读源码](../source/36-pull-jelly.js)

<a id="effect-36-pull-duck"></a>

### 02　小鸭冲浪　·　3.750 至 5.633 秒

黄色橡皮鸭被按低，水线随身体起伏。释放时鸭身跃起，翅膀微晃，浪尖和鱼一起跃出，接到下一镜的鱼线。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-duck) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-duck.zip) · [读源码](../source/36-pull-duck.js)

<a id="effect-36-pull-cat"></a>

### 03　猫咪钓鱼　·　5.633 至 7.500 秒

橘猫用靠水一侧的爪子握住鱼竿，竿身弯曲，钓线绷紧。蓝鱼被提起时甩出水滴，金色浮子顺势衔接灯绳。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-cat) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-cat.zip) · [读源码](../source/36-pull-cat.js)

<a id="effect-36-pull-lamp"></a>

### 04　拉绳开灯　·　7.500 至 9.383 秒

深色环境里垂下金属珠链，拉到最低点再松手。灯绳回弹，灯丝先亮，玻璃灯泡随后被暖光填满。珠链仍摆动，玻璃球的弧线接到扭蛋机。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-lamp) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-lamp.zip) · [读源码](../source/36-pull-lamp.js)

<a id="effect-36-pull-capsule"></a>

### 05　扭蛋掉落　·　9.383 至 11.250 秒

透明球仓里装满彩色胶囊，下拉带动旋钮，扭蛋从槽口滑出，落地滚动后打开。带笑脸的星星弹起，接下一款咖啡杯。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-capsule) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-capsule.zip) · [读源码](../source/36-pull-capsule.js)

<a id="effect-36-pull-coffee"></a>

### 06　咖啡萃取　·　11.250 至 13.133 秒

下拉带动金属冲煮头，咖啡形成一束细流，杯中液面上升，奶泡聚成心形。白瓷和咖啡呈现不同反光。火箭从杯口向上冲出。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-coffee) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-coffee.zip) · [读源码](../source/36-pull-coffee.js)

<a id="effect-36-pull-rocket"></a>

### 07　弹弓火箭　·　13.133 至 15.000 秒

下拉托垫，两边皮筋持续连接。释放后火箭与托垫分离，皮筋和托垫留在架上回弹，火箭拖出尾焰，烟团变成云。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-rocket) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-rocket.zip) · [读源码](../source/36-pull-rocket.js)

<a id="effect-36-pull-rainbow"></a>

### 08　雨后彩虹　·　15.000 至 16.883 秒

主云向两侧分开，连续彩色圆弧从云后升起，雨滴随动作落下。保持各色弧线连续，让彩虹弯成唱片的同心纹路。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-rainbow) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-rainbow.zip) · [读源码](../source/36-pull-rainbow.js)

<a id="effect-36-pull-vinyl"></a>

### 09　黑胶打碟　·　16.883 至 18.750 秒

唱针移到黑胶外圈，细密唱纹和金属高光随转动掠过，唱臂以转轴为中心摆动。黑胶缩小成一枚金色像素币。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-vinyl) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-vinyl.zip) · [读源码](../source/36-pull-vinyl.js)

<a id="effect-36-pull-frog"></a>

### 10　青蛙吃币　·　18.750 至 20.633 秒

像素青蛙从荷叶上起跳，舌尖卷住金币再收回，保留眼睛表情。双脚落回叶面，最后一张像素池塘相册随提示音入列。控件缩回总览中的第十格。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-frog) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/36-pull-frog.zip) · [读源码](../source/36-pull-frog.js)
