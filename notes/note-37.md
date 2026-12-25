# 10种底部导航UI

> [在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=37) · [下载十款合集](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-bottom-nav.zip) · [返回全库首页](../README.md)

试着在「抽屉书签」上轮流点两张彩卡，再从「墨滴相连」的首页一口气划到我的。都是切换页面，一个像翻找索引，一个像拉开一滴墨。

解压后双击 **37-bottom-nav/index.html**，断网也能操作十款。点按图标即可切换。03、04、08、09、10 还可以横拖，拖回原位再松手就留在原页。选中画布后，用方向键或数字 1–5 切换，按 R 复位。声音默认关闭。

下载任意一款 ZIP，可获得独立网页、源码、接入示例和提示词。把 onChange 接到自己的页面，就能用它切换内容。

| 编号 | 底部导航 | 怎么玩 | 入口 |
| --- | --- | --- | --- |
| 01 | [伸缩标签](#effect-37-nav-label) | 点按图标，让黑色标签展开，给名字腾出位置。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-label) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-label.zip) · [读源码](../source/37-nav-label.js) |
| 02 | [浮岛让位](#effect-37-nav-island) | 点按不同入口，看薄荷色按键浮起，底座随它下凹。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-island) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-island.zip) · [读源码](../source/37-nav-island.js) |
| 03 | [弹线落点](#effect-37-nav-spring) | 沿底栏横拖，松手让红珠落在弹线上。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-spring) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-spring.zip) · [读源码](../source/37-nav-spring.js) |
| 04 | [磨砂透镜](#effect-37-nav-lens) | 横拖磨砂透镜，放大镜下的图标。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-lens) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-lens.zip) · [读源码](../source/37-nav-lens.js) |
| 05 | [翻面选中](#effect-37-nav-flip) | 点按一块瓷片，看看新旧两片怎样对翻。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-flip) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-flip.zip) · [读源码](../source/37-nav-flip.js) |
| 06 | [环轨居中](#effect-37-nav-orbit) | 点按轨道两侧的图标，把它转到正中间。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-orbit) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-orbit.zip) · [读源码](../source/37-nav-orbit.js) |
| 07 | [抽屉书签](#effect-37-nav-bookmark) | 点按彩色书签，把图标和名字一起抽出来。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-bookmark) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-bookmark.zip) · [读源码](../source/37-nav-bookmark.js) |
| 08 | [聚光追踪](#effect-37-nav-spotlight) | 横拖光束，依次照亮深色底栏里的入口。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-spotlight) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-spotlight.zip) · [读源码](../source/37-nav-spotlight.js) |
| 09 | [双岛开合](#effect-37-nav-split) | 横拖蓝色主按钮，让两侧的底座分开再合拢。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-split) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-split.zip) · [读源码](../source/37-nav-split.js) |
| 10 | [墨滴相连](#effect-37-nav-ink) | 从左向右划过图标，看黑色墨滴拉长又收圆。 | [试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-ink) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-ink.zip) · [读源码](../source/37-nav-ink.js) |

## 原片提示词

五个入口分别用屋顶、罗盘、对话框、书签和人像表示。图标先响应，底座和相邻入口稍后让位，接近落点时减速并轻微回弹。以下是每款的选中顺序和分镜，时间对应原视频。单独演示时保留本款动作，省略片头、跨镜转场和配乐。

<a id="effect-37-nav-label"></a>

### 01　伸缩标签　·　0.000 至 2.817 秒

首页 → 发现 → 消息 → 收藏 → 我的 → 消息

五个入口按节拍依次选中，标签从图标右侧展开，两侧图标分摊位置。黑色「消息」标签收圆，与向下凹的底座分开，成为悬浮的薄荷按键。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-label) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-label.zip) · [读源码](../source/37-nav-label.js)

<a id="effect-37-nav-island"></a>

### 02　浮岛让位　·　2.817 至 4.683 秒

消息 → 我的 → 首页 → 收藏

选中图标随边缘凹口移出，旧入口同时落回底座。「收藏」图标留在上方，薄荷色圆面落下变成红珠，弹线向两边展开。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-island) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-island.zip) · [读源码](../source/37-nav-island.js)

<a id="effect-37-nav-spring"></a>

### 03　弹线落点　·　4.683 至 6.567 秒

收藏 → 首页 → 我的 → 发现

小圆点从一个入口跃向另一个，先拉高绳线，再压出凹痕，回中有余震。「发现」下的小珠收线并膨起，包住罗盘，定形成磨砂透镜。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-spring) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-spring.zip) · [读源码](../source/37-nav-spring.js)

<a id="effect-37-nav-lens"></a>

### 04　磨砂透镜　·　6.567 至 8.433 秒

发现 → 收藏 → 首页 → 我的

一块折射透镜掠过磨砂底座，落点图标变大，背后光带跟随。「我的」透镜从圆形变成黄瓷翻片，其他图标旁的瓷片相继翻起。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-lens) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-lens.zip) · [读源码](../source/37-nav-lens.js)

<a id="effect-37-nav-flip"></a>

### 05　翻面选中　·　8.433 至 10.317 秒

我的 → 发现 → 收藏 → 消息

选中与上一个按钮反向翻动，上面一张正面显示图标和文字。中央的「消息」黄瓷片转出半弧，收成紫色滑窗，邻片翻回环轨。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-flip) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-flip.zip) · [读源码](../source/37-nav-flip.js)

<a id="effect-37-nav-orbit"></a>

### 06　环轨居中　·　10.317 至 12.183 秒

消息 → 收藏 → 发现 → 消息

选中的文字与图标始终回到中心，两侧沿弧面收缩变暗。「消息」的紫色滑窗向上抽出纸签，两个侧边长出彩卡，底端合成纸套。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-orbit) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-orbit.zip) · [读源码](../source/37-nav-orbit.js)

<a id="effect-37-nav-bookmark"></a>

### 07　抽屉书签　·　12.183 至 14.067 秒

消息 → 收藏 → 首页 → 我的

彩色索引片从收纳条中滑出，图标带出名字，落下时旁边的纸边稍稍翘起。「我的」纸签拉手变亮，落到深色顶沿，向下投出灯光。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-bookmark) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-bookmark.zip) · [读源码](../source/37-nav-bookmark.js)

<a id="effect-37-nav-spotlight"></a>

### 08　聚光追踪　·　14.067 至 15.933 秒

我的 → 消息 → 收藏 → 发现

顶部一段细灯沿边缘滑动，受光范围随光源改变，落点图标升亮。「发现」的光束聚成蓝色浮钮，底座从光斑下面朝两侧分开。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-spotlight) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-spotlight.zip) · [读源码](../source/37-nav-spotlight.js)

<a id="effect-37-nav-split"></a>

### 09　双岛开合　·　15.933 至 18.750 秒

发现 → 我的 → 发现 → 收藏 → 首页 → 消息

两座导航岛向中间开合。选中时凸出一颗独立按钮，左右入口重组。「消息」蓝钮向两侧伸出短液桥，两个底座闭合，选中层落回黑色墨滴。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-split) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-split.zip) · [读源码](../source/37-nav-split.js)

<a id="effect-37-nav-ink"></a>

### 10　墨滴相连　·　18.750 至 20.633 秒

消息 → 首页 → 我的 → 发现

指示底色从一颗圆拉出墨滴，图标变成镂空白色，光滑收束。选中「发现」不变，整条导航缩入右下第十张卡片。

[试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-ink) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/37-nav-ink.zip) · [读源码](../source/37-nav-ink.js)
