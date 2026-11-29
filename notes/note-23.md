# 6 种卡片 UI 动效 · 可交互源码合集

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=23) · [← 返回全库首页](../README.md)

夏夏的AI灵感 · 2026 年 11 月 30 日更新源码。按 42.00 秒原生 4K60 定稿顺序收录 6 款零依赖可交互卡片组件（弧形焦点画廊、环形滑廊、聚光人像轮播、堆叠换卡、液态玻璃定价卡、科技悬停卡），每款均可单独下载。

解压后双击 `index.html` 即可断网运行，默认播放定稿 60 fps 动作，点击「自己操作」可拖拽、点按、悬停与切换主题，点击「开启声音」可体验纯浏览器离线合成微拟音（不含商用背景配乐；第 03 组演示图采用原创程序生成编辑风艺术画作，可按包内 README 替换为自定义照片）。

| 顺序 | 组件 | 原片入点 | 可以尝试 |
| --- | --- | --- | --- |
| 01 | [弧形焦点画廊](#effect-23-card-arc) | 00:04.70 | 左右拖拽弧线滑行、点击任意封面或底部指示点回中、触发弧距弹性呼吸 |
| 02 | [环形滑廊](#effect-23-card-ring) | 00:11.03 | 水平拖拽 360° 透视圆环、点击卡片对齐正面、一键切换 25° 高俯角景深 |
| 03 | [聚光人像轮播](#effect-23-card-spotlight) | 00:16.70 | 点击侧边作品平滑滑入聚光画框、三卡连滑回中防闪字、点击按钮触发互动回执 |
| 04 | [堆叠换卡](#effect-23-card-swap) | 00:22.40 | 点击最前双边折射玻璃卡触发不透明 C² 弧线绕尾入栈、支持快速连点队列与退回 |
| 05 | [液态玻璃定价卡](#effect-23-card-pricing) | 00:28.15 | 鼠标滑过追踪液态玻璃径向折射高光、点击切换月付/年付 −20% 触发双槽垂直滚轮变价 |
| 06 | [科技悬停卡](#effect-23-card-tech) | 00:34.05 | 悬停抬起卡面并触发四角准星与往返橙光激光扫描线、底部一键无闪切黑白主题反相 |

<a id="effect-23-card-arc"></a>

## 01　弧形焦点画廊（Arc Focus Carousel）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-arc) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-arc.zip) · [在线读主源码](../source/23-card-arc.js)

左右拖拽卡片、点击侧边封面或按 ←/→ 方向键沿圆弧滑行。

CARDS 定义 9 张抽象封面，paint() 按圆弧半径与速度耦合计算每张卡片的旋转、缩放与玻璃扫光。

**原片提示词**

把封面沿圆弧排开并循环满布，样条指针带动整列完成四段五次平滑连续弧线滑行，附带速度耦合轻倾与弧距弹性呼吸。到达弧顶的封面放大回正并掠过玻璃高光，标题和底部指示点同步切换。

<a id="effect-23-card-ring"></a>

## 02　环形滑廊（Circular Slider）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-ring) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-ring.zip) · [在线读主源码](../source/23-card-ring.js)

水平拖拽 360° 旋环，点击卡片或按 ←/→ 切卡，也可切换 25° 高俯角景深。

CARDS 交错排布 10 张艺术与语录磨砂卡，paint() 通过 perspective + rotateX/rotateY + translateZ 实现真 3D 圆环遮挡与正背面切换。

**原片提示词**

把十张建筑陶土半透磨砂玻璃卡（艺术卡与语录卡交错）围成 3D 透视圆环，水平拖拽完成三段大行程惯性连续旋环（累计旋转 252°、跨越 7 格），联动 16.5°→25.0°→16.8° 动态高俯角景深与轻柔呼吸漂移，正面卡片清晰聚焦，底部编号随之更新。

<a id="effect-23-card-spotlight"></a>

## 03　聚光人像轮播（Spotlight Carousel）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-spotlight) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-spotlight.zip) · [在线读主源码](../source/23-card-spotlight.js)

点击任意侧边作品滑入中央聚光画框，或左右拖拽 / 按 ←/→ 切换。

CARDS 定义 6 组展示画作（开源版附原创程序生成编辑风艺术图，可替换为任意照片），paint() 联动焦距放大、白画框、暗角字幕与高速滑过柔隐。

**原片提示词**

画廊灰白舞台配合左右柔雾边缘，六张肖像横向循环排布。选中侧边人像后三连丝滑滑到中央，放大、提亮并套上白色画框浮出标题与胶囊按钮，随后三卡连续长滑顺畅回中（高速掠过中自动柔隐中卡文字按钮防止闪字）。

<a id="effect-23-card-swap"></a>

## 04　堆叠换卡（Card Swap）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-swap) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-swap.zip) · [在线读主源码](../source/23-card-swap.js)

直接点击最前卡片（或按空格 / 方向键）看前卡 100% 不透明物理绕尾入栈。

computeCardPose() 计算单条 C² 连续左摆绕尾轨迹，在 u=0.463 脱离牌堆左缘瞬间无痕切至背层 zIndex=80，全程 alpha=1.0 零渐变偷换。

**原片提示词**

深空曜石舞台上，五张厚实折射玻璃双边框卡片向右上错开叠放。点击最前一张，前卡保持 100% 不透明沿单条 C² 连续弧线向左下物理绕过牌堆左缘，脱离遮挡瞬间无痕切入背层并缩放变暗滑回栈尾，后排卡片依次顺滑补位。

<a id="effect-23-card-pricing"></a>

## 05　液态玻璃定价卡（Pricing — Liquid Glass）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-pricing) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-pricing.zip) · [在线读主源码](../source/23-card-pricing.js)

移动鼠标追踪三档液态玻璃高光，点击顶部胶囊切换月付 / 年付 −20% 双槽滚价。

TIERS 配置三档价格与权益，paint() 根据指针相对坐标计算径向玻璃折射光斑，并同步驱动月付/年付双槽垂直滚轮位移动画。

**原片提示词**

电光钴蓝舞台上并排三张液态玻璃定价卡，连续样条指针流畅掠过卡面并牵引折射高光追踪。点击顶部开关切换月付和年付 −20%，滑块顺滑移动，三档价格以双槽垂直滚轮同步更新（$12/$29/$79 → $10/$23/$63）。

<a id="effect-23-card-tech"></a>

## 06　科技悬停卡（Card — Tech）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=23-card-tech) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/23-card-tech.zip) · [在线读主源码](../source/23-card-tech.js)

悬停或点击任意科技卡触发封图放大与橙光扫描线，点击底部开关平滑黑白反相。

paint() 通过 mixHex() 对卡片背景、边框、文字与按钮做全连续色彩插值实现无闪切黑白反相，并由余弦函数驱动连续往返激光扫描线。

**原片提示词**

瑞士冷灰舞台上三张高对比黑白卡片并排。连续样条指针悬停时卡面微抬、封图放大、亮出四角准星与往返平滑橙光激光扫描线，其余卡片柔暗退后；点击底部开关完成无闪切平滑黑白主题反相。

---

## 致谢与许可

- 原创代码与程序纹理采用 [MIT 许可](../LICENSE)，字体 `Outfit` 采用包内 SIL OFL 1.1 许可。
- 6 款卡片交互方向致谢原作者 Tobi 公开展示帖（`https://x.com/tobiadonadon_/status/2123093888172798444`），全部几何、物理曲线与离线交互均在本地独立重写。
