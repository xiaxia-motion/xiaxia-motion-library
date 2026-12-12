# 一格音量的 10 种响法（10 种音量 UI）· 可交互源码合集

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=28) · [← 返回全库首页](../README.md)

夏夏的AI灵感 · 2026 年 12 月 12 日更新源码。按 25.25 秒原生 4K60 定稿顺序收录全部 **10 款高定低饱和声学美学纯 HTML5 Canvas 2D 零依赖可交互音量组件**（振膜低音炮、博朗静音键、频谱声柱墙、粗野爆音筒、拨弦声波轨、玻璃声波杯、复古分贝针表、建筑百叶调音板、电动控台推子、建筑音叉共鸣箱），每款均可单独在线试玩与离线下载。

解压后双击 `index.html` 即可断网运行：默认循环回放原片 128 BPM 60 fps 动效；**直接在画布上拖动或点击**或点「自己操作」即可实时控量、体验实体静音反差、拨响拉丝琴弦、伺服锁定 `0.0 dB` 推子与敲响 18K 香槟金音叉共鸣；点击「开启声音」可听纯浏览器 Web Audio 按 10 种声学材质分别合成的离线拟音（零外部版权配乐依赖）。

| 顺序 | 组件 | 原片入点 | 可以尝试 |
| --- | --- | --- | --- |
| 01 | [振膜低音炮音量](#effect-28-volume-subwoofer) | 00:01.88 | 左右拖动调节低音炮声压、触发碳纤维振膜泵动与 18K 香槟金相位锥呼吸光环 |
| 02 | [博朗静音键音量](#effect-28-volume-braun) | 00:03.75 | 滑动博朗陶红横向槽与实体下沉陶瓷静音键，感受一键静音与瞬间回涌的极爽反差 |
| 03 | [频谱声柱墙音量](#effect-28-volume-spectrum) | 00:05.63 | 上下拖拽右侧铂银主推子，驱动 10 列×12 段象牙白→香槟金→暗朱砂 LED 频谱与峰值游标 |
| 04 | [粗野爆音筒音量](#effect-28-volume-brutal) | 00:07.50 | 拖动切换 6 格粗野音量块与陶红声波块，冲顶满格弹性弹出包豪斯「LOUD!」印章 |
| 05 | [拨弦声波轨音量](#effect-28-volume-string) | 00:09.38 | 左右滑动磁吸弦码并松手物理拨弦，观察拉丝铂银琴弦阻尼正弦驻波与多层泛音残影 |
| 06 | [玻璃声波杯音量](#effect-28-volume-glass) | 00:11.25 | 上下拖拽控制博物馆双壁硼硅玻璃杯液位，体验速度耦合双谐波晃动与上升微气泡 |
| 07 | [复古分贝针表音量](#effect-28-volume-dbmeter) | 00:13.13 | 拖动香槟金增益滑槽驱动模拟 dB SPL 指针弹簧摆动，推入红区实时点亮暗绯红 PEAK 指示灯 |
| 08 | [建筑百叶调音板音量](#effect-28-volume-louvers) | 00:15.00 | 上下滑动波浪式逐片翻开 11 片拉丝银铝百叶片，直观控制深暖香槟金共鸣腔开度与投影 |
| 09 | [电动控台推子音量](#effect-28-volume-fader) | 00:16.88 | 上下推拉 Neve/SSL 级电动推子帽联动双侧 16 段立体声电平条，一键伺服锁死 0.0 dB |
| 10 | [建筑音叉共鸣箱音量](#effect-28-volume-fork) | 00:18.75 | 点击挥动黄铜毛毡音槌敲响 18K 香槟金雕塑音叉，触发双股高频微颤、涟漪与 523Hz 纯净共鸣 |

<a id="effect-28-volume-subwoofer"></a>

## 01　振膜低音炮音量（Subwoofer Cone）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-subwoofer) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-subwoofer.zip) · [在线读主源码](../source/28-volume-subwoofer.js)

左右拖动或滚轮调节声压，观察碳纤维凹盆活塞泵动与 360° 悬浮香槟金声压环！

drawVL01_SubwooferCone() 结合程序化碳纤维编织纹理、6 枚内六角螺钉盆架与 128 BPM 活塞冲程计算真实低音炮振膜伸缩。

**原片提示词**

暗曜石舞台上悬浮 B&O 级阳极黑钛低音炮盆架、6 枚内六角螺钉、碳纤维编织凹盆振膜与 18K 香槟金球面漫反射相位锥，外围 360° 呼吸声压环随 128 BPM 重低音真实活塞泵动。

<a id="effect-28-volume-braun"></a>

## 02　博朗静音键音量（Braun Ceramic Mute）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-braun) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-braun.zip) · [在线读主源码](../source/28-volume-braun.js)

左右拖动博朗陶红音量槽，按 M 键或点「静音 / 恢复」体验陶瓷静音键实体下沉与静音反差！

drawVL02_BraunMute() 以 Dieter Rams 极简几何构成亚光暖白瓷砖、圆形冲孔扬声器阵、陶红滑槽与物理下沉静音键。

**原片提示词**

暖白瓷背景上陈列 Dieter Rams / Braun SK-4 亚光暖白瓷音箱砖、圆形冲孔扬声器阵、博朗陶红横向音量槽与实体下沉陶瓷静音键，按下 MUTE 瞬间归零，松手弹起满血回涌。

<a id="effect-28-volume-spectrum"></a>

## 03　频谱声柱墙音量（Studio Spectrum Wall）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-spectrum) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-spectrum.zip) · [在线读主源码](../source/28-volume-spectrum.js)

上下拖动右侧拉丝铂银主推子或滚轮微调，实时点亮 10 列×12 段录音室高定香槟金/暗朱砂 LED 声柱墙！

drawVL03_SpectrumWall() 依据主推子音量实时计算 10 列动态频带分布、12 段微光 LED 块与暗朱砂峰值保持游标。

**原片提示词**

暗曜石录音室面板内嵌 10 列×12 段象牙白→18K 香槟金→暗朱砂峰值保持游标 LED 声柱墙，配合右侧拉丝铂银主推子实时律动。

<a id="effect-28-volume-brutal"></a>

## 04　粗野爆音筒音量（Neo-Brutalist Horn）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-brutal) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-brutal.zip) · [在线读主源码](../source/28-volume-brutal.js)

左右拖动或连点切档，推至满格触发包豪斯粗野大喇叭弹性膨胀并炸出「LOUD!」印章！

drawVL04_BrutalHorn() 用鼠尾草绿油墨卡面、粗黑硬影芥末黄喇叭与弹簧冲击方程 springHit() 驱动满格 LOUD! 印章。

**原片提示词**

暖石纸底采用包豪斯出版级油墨新粗野美学：鼠尾草绿卡面、芥末黄大喇叭、陶红声波块与底部 6 格音量块，满格弹性膨胀弹出醒目「LOUD!」印章。

<a id="effect-28-volume-string"></a>

## 05　拨弦声波轨音量（Plucked Acoustic String）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-string) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-string.zip) · [在线读主源码](../source/28-volume-string.js)

左右拖动磁吸弦码改变音量与音高，松手或点「物理拨响琴弦」爆发真实阻尼驻波泛音残影！

drawVL05_PluckedString() 在双 CNC 香槟金弦轴之间按滑动弦码位置分段求解阻尼高频驻波包络与泛音残影。

**原片提示词**

暗枪铁面板左右两枚 CNC 香槟金弦轴间绷紧拉丝铂银琴弦与磁吸滑动弦码，滑移并拨响琴弦时爆发真实阻尼高频驻波与多层泛音残影。

<a id="effect-28-volume-glass"></a>

## 06　玻璃声波杯音量（Glass Acoustic Vessel）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-glass) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-glass.zip) · [在线读主源码](../source/28-volume-glass.js)

在玻璃杯上上下拖动实时控制淡茶琥珀液位，拖动速度直接带动双谐波涟漪晃动与 14 枚上升气泡！

drawVL06_GlassVessel() 将液位高度与拖动速度映射为淡茶琥珀声波液体的双谐波表面晃动、杯壁折射与上升微气泡。

**原片提示词**

暖白瓷展台上矗立博物馆级双壁无色硼硅玻璃杯与香槟古铜基座，内部盛满淡茶琥珀声波液体，随音量起伏泛起真实双谐波涟漪与 14 枚上升微气泡。

<a id="effect-28-volume-dbmeter"></a>

## 07　复古分贝针表音量（Analog dB SPL Meter）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-dbmeter) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-dbmeter.zip) · [在线读主源码](../source/28-volume-dbmeter.js)

左右拖动底部香槟金增益滑槽，看发烧模拟分贝指针弹性过冲扫入 +5dB 红区点亮暗绯红 PEAK 珠宝灯！

drawVL07_AnalogDBMeter() 在烟熏胡桃木发烧表盘内以二阶惯性计算 dB 指针过冲微颤并联动右上角 PEAK 珠宝灯。

**原片提示词**

暗胡桃木发烧级模拟 dB SPL 分贝指针表（-40→+6 dB）配黑钛表框、右上角暗绯红 PEAK 珠宝指示灯与香槟金增益滑槽，大音量冲入红区微颤爆灯。

<a id="effect-28-volume-louvers"></a>

## 08　建筑百叶调音板音量（Acoustic Aluminum Louvers）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-louvers) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-louvers.zip) · [在线读主源码](../source/28-volume-louvers.js)

上下拖动如钢琴琶音波浪依次翻转 11 片拉丝银铝百叶，露出深暖香槟金共鸣腔与立体光影！

drawVL08_AcousticLouvers() 为 11 片立体铝百叶分别计算滞后开合角度、受光渐变与共鸣腔锐利层叠投影。

**原片提示词**

极简北欧建筑暖石膏立板内嵌 11 片拉丝银铝立体翻转百叶片，随音量自下而上如钢琴琶音波浪依次翻开，露出深暖香槟金共鸣腔与锐利投影。

<a id="effect-28-volume-fader"></a>

## 09　电动控台推子音量（Motorized Console Fader）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-fader) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-fader.zip) · [在线读主源码](../source/28-volume-fader.js)

上下拖动 CNC 凹面拉丝铂银电动推子帽，点「0.0 dB 伺服精准锁定」自动平滑回位至录音室基准线！

drawVL09_MotorizedFader() 渲染暗钛录音室单通道激光分贝刻度、双侧 16 段立体声电平条与 CNC 凹面电动推子帽。

**原片提示词**

Neve/SSL 级暗钛录音室单通道模块配激光分贝刻度、双侧 16 段立体声电平条与 CNC 凹面拉丝铂银电动推子帽，支持丝滑伺服滑行与 0.0 dB 精准锁定。

<a id="effect-28-volume-fork"></a>

## 10　建筑音叉共鸣箱音量（Architectural Tuning Fork）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-fork) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/28-volume-fork.zip) · [在线读主源码](../source/28-volume-fork.js)

直接点击音叉或点「全力敲响」挥动黄铜毛毡音槌，看 18K 香槟金音叉高频微颤并绽放双环声波涟漪！

drawVL10_TuningFork() 耦合计算音槌回摆角、音叉双股高频阻尼颤振、5 层声波弧尺与双环香槟金扩散涟漪。

**原片提示词**

暖石灰展馆台面陈列烟熏深胡桃木椭圆共鸣箱、18K 香槟金雕塑音叉、左右 5 层声波弧尺与右侧毛毡黄铜音槌；音槌敲响瞬间音叉双股高频微颤并绽放双环香槟金声波涟漪。

---

## 全片完整制作提示词

<details>
<summary>点击展开《一格音量的 10 种响法》原片完整提示词（含静音破界片头、10 款声学音量 UI 与十格展墙片尾）</summary>

```text
# 《一格音量的 10 种响法》（封面主标：10 种音量 UI）完整提示词与制作规范（v2 定稿）

## 一、核心创意定位
- **系列定位**：《VibeCoding · 交互动效》高颜值平面真实 UI × 趣味物理交互连作系列（承接《10 种开关 UI》《10 种进度条 UI》《10 种按钮 UI》《10 种滑块 UI》《10 种时钟 UI》《10 种旋钮 UI》同系列视觉与节奏语法）
- **画幅与规格**：`4:3` 原生 **4K60**（`3840×2880 @ 60fps`）、`25.25s`（`1,515` 帧）、`h264_videotoolbox`（`-profile:v high -g 60 -bf 0` 无 B 帧硬解零卡顿）、BT.709 `yuv420p`、全程**无鼠标指针、无口播纯视觉**＋同步立体声声学微拟音与实声静音反差
- **统一节拍与起乐结构**：`128.00 BPM`（`1 拍 = 0.46875s`，`1 小节 = 1.875s`），采用系列锁定 Funky Electro-Rock 原曲；**`0.000–1.560s` 纯干声震断静音斜杠悬念片头 → `1.560–1.875s` 鼓滚推起 → `1.875s` 声压破壳满能量起乐**；`02 博朗静音键` 于 `4.425s–4.950s` 按下实体静音键真实抽空配乐至 `-24 dB` 再猛冲回拍；`20.625s` 整拍敲响瑞士 18K 香槟金音叉**「叮嗡——」**切入十格展墙，紧凑收尾至 `25.25s`（末 `190ms` 防爆音柔收）。

---

## 二、可直接复用的视频生成提示词

请用单页离线 HTML5 Canvas 2D（严禁使用 `Math.random()` 与实时时钟，所有碳纤维编织、驻波琴弦、液态涟漪、11 片翻转铝百叶、香槟金音叉颤振、运镜与微纸纹均用纯确定性数学函数 `renderFrame(t)` 计算，支持任意乱序 `window.__seek(t)` 与原生 DPR `2K / 4K` 矢量缩放）制作一条 `25.25s`、`4:3`（逻辑画布 `1440×1080`）、`60fps`、`128.00 BPM` 的高级展馆／B&O／博朗声学级平面 UI 交互动效短片《一格音量的 10 种响法》：

1. **片头纯干声静音破界（`0.000–1.875s`，无鼠标指针、无底部字幕）**
   - 极简暖白画布 `#F6F4EE` 正中放置极简炭黑喇叭与暗红静音斜杠 `MUTE`；
   - `0.38s` 一击震断静音斜杠点亮 1 道声波 `VOL 30` → `0.85s` 声波暴涨 2 道 `VOL 70` 画布沉入深曜石暗底 → `1.32s` 满格 `MAX!` 过载颤振迸裂 9 道香槟金与暖琥珀声压裂纹；
   - `1.875s` 整拍破壳炸出 24 枚金属倒角碎片与双金环冲击波，唤醒首款低音炮振膜与完整 128 BPM 主歌律动。

2. **10 款严格明暗交替、全程无鼠标、全片高定低饱和声学配色的音量 UI（`1.875–20.625s`）**
   - **01 振膜低音炮（`1.875–3.750s` · 暗曜石）**：B&O 级阳极黑钛盆架＋6 枚内六角螺钉＋碳纤维编织凹盆振膜＋18K 香槟金球面漫反射相位锥＋360° 悬浮呼吸声压环，随 128 BPM 真实活塞式泵动 `40%→72%→100%→82%`；转场 `01→02` 圆环展平化作暖白博朗瓷砖。
   - **02 博朗静音键（`3.750–5.625s` · 暖白瓷）**：Dieter Rams / Braun SK-4 亚光暖白瓷音箱砖＋圆形冲孔扬声器阵＋博朗陶红横向音量槽＋实体下沉陶瓷静音键；推升 `78%` → 第 2 拍咔哒按下 `MUTE`（音频真实同步抽空 `525ms` 极爽静音反差！）→ 弹起回涌 `86%`；转场 `02→03` 冲孔面板 3D 翻亮 10 列频谱柱。
   - **03 频谱声柱墙（`5.625–7.500s` · 暗曜石）**：10 列×12 段录音室高定象牙白→18K 香槟金→暗朱砂峰值保持游标 LED 柱阵＋右侧拉丝铂银主推子；转场 `03→04` 声柱收拢倾斜化作粗野大喇叭。
   - **04 粗野爆音筒（`7.500–9.375s` · 暖石纸）**：包豪斯出版级油墨 Neo-Brutalism（鼠尾草绿卡面＋芥末黄大喇叭＋陶红声波块＋底部 6 格音量块），第 3 拍满格弹性膨胀弹出 **`LOUD!`** 印章；转场 `04→05` 喇叭收束拉直成暗夜水平琴弦。
   - **05 拨弦声波轨（`9.375–11.250s` · 暗枪铁）**：左右两枚 CNC 香槟金弦轴间绷紧拉丝铂银琴弦＋磁吸滑动弦码；弦码右滑并 3 次物理拨响琴弦，爆发真实阻尼驻波泛音残影（`80%→46%→92%`）；转场 `05→06` 驻波化成清澈玻璃液面。
   - **06 玻璃声波杯（`11.250–13.125s` · 暖白瓷）**：博物馆双壁无色硼硅玻璃杯＋香槟古铜基座＋淡茶琥珀声波液体（真实双谐波涟漪与 14 枚上升微气泡 `30%→78%→54%→88%`）；转场 `06→07` **垂直中轴 3D 翻面＋香槟古铜金属脊线**无缝翻出胡桃木分贝针表。
   - **07 复古分贝针表（`13.125–15.000s` · 暗胡桃木）**：烟熏胡桃木＋黑钛发烧模拟 **dB SPL 分贝指针表**（`-40→+6 dB`）＋右上角暗绯红 `PEAK` 珠宝指示灯＋香槟金增益滑槽，冲入 `+5dB` 红区微颤爆灯再稳落 `-3dB`；转场 `07→08` 分贝黑针满幅右扫如雨刷揭开建筑百叶板。
   - **08 建筑百叶调音板（`15.000–16.875s` · 暖石膏）**：极简北欧/日式建筑石膏立板内嵌 11 片拉丝银铝立体翻转百叶片，自下而上如钢琴琶音波浪依次翻开露出深暖香槟金共鸣腔与锐利投影（`14%→92%→34%→84%`）；转场 `08→09` 百叶收拢压成暗夜电动控台推子。
   - **09 电动控台推子（`16.875–18.750s` · 暗曜石）**：Neve/SSL 级暗钛录音室单通道模块＋激光分贝刻度＋双侧 16 段立体声电平条＋CNC 凹面拉丝铂银电动推子帽，自动伺服滑行 `+6dB → -30dB → 0.0 dB` 精准锁死；转场 `09→10` 推子帽旋跃拉出黄铜槌杆化作瑞士音叉音槌。
   - **10 建筑音叉共鸣箱（`18.750–20.625s` · 暖石灰展馆）**：烟熏深胡桃木椭圆共鸣箱＋正中 18K 香槟金雕塑音叉＋左右 5 层声波弧尺＋右侧毛毡黄铜音槌；前两级优雅试音轻敲（双股肉眼高频微颤），第 4 拍大幅后撤蓄力，卡死 **`20.625s` 整拍精准敲响纯净「叮嗡——」共鸣**，双环香槟金声波涟漪绽开宏观拉镜归位十格展墙右下 10 号格。

3. **紧凑十格展墙与不断乐落款（`20.625–25.250s`）**
   - `20.625–23.250s`：居中无顶标展开 **2×5 十座音量 UI 陈列墙**，10 款组件同频往返律动；
   - `23.250–25.250s`：紧凑不断乐柔推「夏夏的AI灵感」＋对称 GitHub 胶囊 `xiaxia-motion-library`＋高定暖金铂银声波条，末 `190ms` 柔收。

---

## 三、声景与拟音配方（128.00 BPM）
- **实声静音反差＋真实声学物理拟音**：`4.425s–4.950s` 博朗实体静音键按下同步平滑抽空配乐至 `-24 dB`，松键满血弹回；低音炮胸腔重低音、Karplus-Strong 真实物理拨弦、玻璃水滴泡、11 片铝百叶钢琴琶音、录音室电动推子伺服滑行声、**`20.625s` 整拍 523Hz/1046Hz 纯净香槟金音叉「叮嗡——」**；`loudnorm` 精控 `-14.5 LUFS` / 真峰 `-2.0 dBTP`，`25.06s–25.25s` 防爆音柔收。

---

## 四、同系列封面规范（A 系暖白纸底 · 第 1 组 UI「振膜低音炮」无鼠标）
- **尺寸**：4∶3 横版 `1920×1440` ＋ 3∶4 竖版 `1440×1920`
- **视觉语言**：暖白美术馆纸底（`#F8F6F1 → #F1EFE9 → #E6E3DB`）＋ 确定性纸纹微粒；居中炭黑半粗混排短主标 **`10 种音量 UI`** ＋淡灰副标 **`VibeCoding · 交互动效`**；单主角悬浮第 1 组「振膜低音炮」（双层落地影＋拉丝暗钛 6 螺栓盆架＋82% 香槟金刻度弧＋碳纤维编织凹盆＋18K 香槟金球面漫反射相位锥＋左右 3 道对称香槟金声压弧）。
```

</details>

---

## 许可

- 全部 10 组原创 Canvas 2D 音量控件渲染、物理交互与 Web Audio 声学拟音源码采用 [MIT 许可](../LICENSE)，零外部图片/字体/第三方库依赖，可自由二创与商用。
