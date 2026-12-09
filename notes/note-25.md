# VibeCoding 前端动效 8 神器 · 可交互演示与 AI 速查提示词合集

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=25) · [← 返回全库首页](../README.md)

夏夏的AI灵感 · 2026 年 12 月 04 日视频《用 AI 做的网页不好看？试试这 8 种工具》配套开源互动源码合集。按 70.80 秒原生 4K60 定稿顺序收录全部 **8 款主流开源前端动效神器的交互示范组件**（Motion、Lenis、GSAP、Rive、Spline、Paper Shaders、NumberFlow、Sonner + Vaul），每款均可免下载在线试玩，也可下载离线 ZIP 断网打开。

解压后双击 `index.html` 即可运行：默认回放原片 60 fps 展示画面，**直接在画布上点击、拖拽、滚动滚轮或移动鼠标**即可进入真实互动模式上手体验（不含商用背景配乐，内置纯浏览器 Web Audio 离线微拟音）。

| 顺序 | 开源神器 | 交互示范组件 | 直接丢给 AI 对话框的指令词 |
| :---: | :---: | :--- | :--- |
| 01 | [Motion](https://motion.dev) | [Motion 弹簧微交互与共享展开](#effect-25-tool-motion) | `用 Motion 给卡片加上物理弹簧微交互与共享布局展开动画` |
| 02 | [Lenis](https://lenis.darkroom.engineering) | [Lenis 惯性阻尼平滑滚动画廊](#effect-25-tool-lenis) | `接入 Lenis 惯性阻尼平滑滚动，让长图画廊丝滑跟手` |
| 03 | [GSAP](https://gsap.com) | [GSAP ScrollTrigger 电影时间轴](#effect-25-tool-gsap) | `用 GSAP ScrollTrigger 把滚轮绑定成电影时间轴，驱动文字与画面逐帧联动` |
| 04 | [Rive](https://rive.app) | [Rive 矢量状态机大眼精灵](#effect-25-tool-rive) | `嵌入 Rive 矢量状态机交互角色，眼睛与表情实时跟随鼠标位置` |
| 05 | [Spline](https://spline.design) | [Spline 3D 虹彩玻璃环雕塑](#effect-25-tool-spline) | `用 Spline 嵌入可随鼠标实时旋转反光的轻量化 3D 玻璃雕塑` |
| 06 | [Paper Shaders](https://shaders.paper.design) | [Paper Shaders 丝绸流体着色器](#effect-25-tool-shaders) | `用 Paper Shaders 的 MeshGradient 铺满柔和流动的丝绸着色器背景` |
| 07 | [NumberFlow](https://number-flow.barvian.me) | [NumberFlow 机械数字滚轮](#effect-25-tool-numberflow) | `用 NumberFlow 让核心金额与增长率像机械滚轮一样逐位丝滑跳动` |
| 08 | [Sonner + Vaul](https://vaul.emilkowal.ski) | [Sonner 堆叠弹窗 + Vaul 景深抽屉](#effect-25-tool-sonner-vaul) | `用 Sonner 做苹果级堆叠弹窗通知，配 Vaul 拉出带景深缩放的手势抽屉` |

<a id="effect-25-tool-motion"></a>

## 01　Motion 弹簧微交互与共享展开

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-motion) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-motion.zip) · [在线读主源码](../source/25-tool-motion.js) · [开源项目主页](https://motion.dev)

点击任意 4 张卡片体验共享布局弹簧无缝展开，按 1–4 键或按钮可切换高弹性参数。

drawCardsScene() 搭配实时阻尼弹簧数值积分，实现任意卡片共享布局无缝展开为全幅画报与动态阻尼曲线示波器。

**直接丢给 AI 的提示词**

用 Motion 给卡片加上物理弹簧微交互与共享布局展开动画。暖奶油画报舞台排列四张功能卡片，点击任意卡片后按真实弹簧物理无缝插值展开为全幅画报，伴随实时阻尼波形示波器、参数微浮卡与圆环呼吸。

<a id="effect-25-tool-lenis"></a>

## 02　Lenis 惯性阻尼平滑滚动画廊

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-lenis) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-lenis.zip) · [在线读主源码](../source/25-tool-lenis.js) · [开源项目主页](https://lenis.darkroom.engineering)

在画面上滚动鼠标滚轮或上下拖拽，直观对比左栏原生阶跃跳格与右栏 Lenis 丝滑惯性长卷。

renderSplitGallery() 左栏按 180px 量化模拟原生生硬跳格，右栏用指数衰减 lerp 阻尼计算惯性速度，驱动画廊斜切（skew）与视差位移。

**直接丢给 AI 的提示词**

接入 Lenis 惯性阻尼平滑滚动，让长图画廊丝滑跟手。暗黑分屏左侧展示原生滚轮的生硬跳格，右侧展示 Lenis 惯性阻尼摄影长卷画廊，随滚动速度产生细腻斜切形变、画面视差与顶部 LERP 实时读数。

<a id="effect-25-tool-gsap"></a>

## 03　GSAP ScrollTrigger 电影时间轴

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-gsap) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-gsap.zip) · [在线读主源码](../source/25-tool-gsap.js) · [开源项目主页](https://gsap.com)

滚动鼠标滚轮或左右拖拽画布，像剪辑软件一样逐帧推拉快门旋转与 SCROLL/CINEMA 解构排版。

renderTimeline() 把归一化的滚动进度 p（0..1）同时映射至顶部刻度游标、六叶荧光绿快门缩放旋转与 SCROLL / CINEMA 双向解构位移。

**直接丢给 AI 的提示词**

用 GSAP ScrollTrigger 把滚轮绑定成电影时间轴，驱动文字与画面逐帧联动。暗黑舞台顶部配荧光绿 SCRUB 进度与帧号标尺，滚轮前推或回拉时中央六叶机械快门同步缩放旋转，SCROLL 与 CINEMA 巨幕排版双向错位展开。

<a id="effect-25-tool-rive"></a>

## 04　Rive 矢量状态机大眼精灵

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-rive) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-rive.zip) · [在线读主源码](../source/25-tool-rive.js) · [开源项目主页](https://rive.app)

移动鼠标让大眼精灵实时转头追焦，点击画面触发果冻弹跳并切换 TRACK / HAPPY / FOCUS 表情。

renderBot() 依据指针向量实时计算眼球与天线二阶偏移，以平滑权重混溶 TRACK / HAPPY / FOCUS 三组矢量表情并叠加阻尼果冻形变。

**直接丢给 AI 的提示词**

嵌入 Rive 矢量状态机交互角色，眼睛与表情实时跟随鼠标位置。淡蓝画布中央悬浮圆润大眼矢量机器人，眼珠、面庞与顶部红球天线随光标平滑追焦，点击触发果冻弹跳并在 TRACK 眼球追踪、HAPPY 愉悦响应与 FOCUS 惊喜聚焦之间丝滑切换。

<a id="effect-25-tool-spline"></a>

## 05　Spline 3D 虹彩玻璃环雕塑

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-spline) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-spline.zip) · [在线读主源码](../source/25-tool-spline.js) · [开源项目主页](https://spline.design)

按住画布任意方向 360° 惯性拖拽旋转 3D 雕塑，滚动鼠标滚轮可缩放景深。

renderTorus() 以参数化三维扭转圆环网格 + 背面剔除 + 画家深度排序 + 双光源镜面高光实现纯浏览器零依赖 60 fps 3D 玻璃雕塑。

**直接丢给 AI 的提示词**

用 Spline 嵌入可随鼠标实时旋转反光的轻量化 3D 玻璃雕塑。丝绒暗房中央悬浮一颗扭转虹彩玻璃圆环，随鼠标 360° 惯性拖拽实时呈现双光源镜面高光与色相流动，顶部同步显示 ORBIT 经纬角与缩放读数。

<a id="effect-25-tool-shaders"></a>

## 06　Paper Shaders 丝绸流体着色器

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-shaders) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-shaders.zip) · [在线读主源码](../source/25-tool-shaders.js) · [开源项目主页](https://shaders.paper.design)

点击画布中「极光靛青 / 熔岩落日 / 深海极光」丝滑融色，移动鼠标牵引光团与流体丝线。

renderSilk() 使用滤色叠加（screen）多光团径向流场与受指针引力弯曲的正弦等高丝线，并按连续 RGB 插值实现零硬闪三色系融变。

**直接丢给 AI 的提示词**

用 Paper Shaders 的 MeshGradient 铺满柔和流动的丝绸着色器背景。满屏多光团滤色融成柔和丝绸流光并叠加七条流动等高丝线，底部三枚色系胶囊（极光靛青、熔岩落日、深海极光）支持连续 RGB 丝滑融色切换。

<a id="effect-25-tool-numberflow"></a>

## 07　NumberFlow 机械数字滚轮

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-numberflow) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-numberflow.zip) · [在线读主源码](../source/25-tool-numberflow.js) · [开源项目主页](https://number-flow.barvian.me)

点击画面数字或下方按钮，体验 7 位独立裁切机械滚轮跳数、数位平滑伸展与趋势线联动。

drawDrumsScene() 为每位数字建立独立裁切视口与连续滚轮相位，配合动态位宽插值与上下柔边遮罩实现零闪烁机械跳数器。

**直接丢给 AI 的提示词**

用 NumberFlow 让核心金额与增长率像机械滚轮一样逐位丝滑跳动。瑞士网格白底中央呈献 7 位独立裁切机械滚筒，金额递增时高位稳重、低位灵动滚动，位数与逗号宽度平滑伸展，联动绿色增长率胶囊与实时趋势曲线。

<a id="effect-25-tool-sonner-vaul"></a>

## 08　Sonner 堆叠弹窗 + Vaul 景深抽屉

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-tool-sonner-vaul) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-tool-sonner-vaul.zip) · [在线读主源码](../source/25-tool-sonner-vaul.js) · [开源项目主页](https://vaul.emilkowal.ski)

点击「弹出 Sonner 通知」并悬停右下角通知堆自动扇形展开；点击或上下拖拽拉出 Vaul 景深抽屉。

renderComposite() 先在离屏画布渲染主页与弹簧堆叠 Sonner 通知卡，再于 Vaul 抽屉拉出时对整页执行缩放与圆角裁切呈现原生景深层次。

**直接丢给 AI 的提示词**

用 Sonner 做苹果级堆叠弹窗通知，配 Vaul 拉出带景深缩放的手势抽屉。极简家居摄影主页右下角逐条弹簧入场并层叠推挤通知卡片（悬停扇形展开），拉出底部手势抽屉时整张网页背景自动圆角缩远并压暗，复刻原生 iOS 景深手感。

---

## 全片完整制作提示词与 8 神器速查表

<details>
<summary>点击展开《用 AI 做的网页不好看？试试这 8 种工具》完整制作提示词</summary>

```text
《用 AI 做的网页不好看？试试这 8 种工具（VibeCoding 前端动效 8 神器）》完整制作提示词与复现说明
定稿日期：2026-12-01

一、成片技术规格（原生 4K60 正式定稿）
- 分辨率与帧率：3840 × 2880（4:3），60/1（60 fps），共 4248 帧，时长 70.8 秒
- 编码与色彩：H.264 High Level 5.2，yuv420p，BT.709（bt709 / tv）
- 码率控制：平均总码率 9.299 Mbps，1 秒滑动峰值码率 29.483 Mbps（均 <= 40 Mbps）
- 音频规格：48 kHz 双声道 AAC 256 kbps，全片 0 解码错误
- 封面规格：白底简约封面 A（光学字形墨迹居中），4:3（1920 × 1440）与 3:4（1440 × 1920）双比例确定性 Canvas2D 渲染

二、8 款 S1 核实开源神器与 AI 对话框速查指令词
1. Motion（motion.dev）：「用 Motion 给卡片加上物理弹簧微交互与共享布局展开动画」
2. Lenis（lenis.darkroom.engineering）：「接入 Lenis 惯性阻尼平滑滚动，让长图画廊丝滑跟手」
3. GSAP（gsap.com）：「用 GSAP ScrollTrigger 把滚轮绑定成电影时间轴，驱动文字与画面逐帧联动」
4. Rive（rive.app）：「嵌入 Rive 矢量状态机交互角色，眼睛与表情实时跟随鼠标位置」
5. Spline（spline.design）：「用 Spline 嵌入可随鼠标实时旋转反光的轻量化 3D 玻璃雕塑」
6. Paper Shaders（shaders.paper.design）：「用 Paper Shaders 的 MeshGradient 铺满柔和流动的丝绸着色器背景」
7. NumberFlow（number-flow.barvian.me）：「用 NumberFlow 让核心金额与增长率像机械滚轮一样逐位丝滑跳动」
8. Sonner + Vaul（sonner.emilkowal.ski / vaul.emilkowal.ski）：「用 Sonner 做苹果级堆叠弹窗通知，配 Vaul 拉出带景深缩放的手势抽屉」

三、视觉导演结构与 8 处插件专属物理转场
- 核心母题：顶部极简 AI 悬浮输入框（y=24..90，不遮主体、不堆进度槽）贯通全片，每敲入一个开源工具名称按下回车，100% 满屏切换至该工具对应的独立高质感艺术剧场。
- 全片 10 段时间轴（单位秒）：
  - intro（0.000–11.015s）：干巴巴静态网页毛坯 → 划掉手写代码 → 敲词回车，输入框飞升归顶＋奶油圆幕展开
  - 01 Motion（11.015–16.82s）：暖奶油杂志画报弹性卡片无缝展开＋光标点击示波呼吸
  - 02 Lenis（16.82–23.905s）：竖向惯性推屏转场 → 三幅定制建筑/火山/器物画廊摄影丝滑长卷
  - 03 GSAP（23.905–30.23s）：12° 电影斜切转场 → 暗黑荧光绿滚轮时间轴逐帧解构排版
  - 04 Rive（30.23–36.005s）：中心快门圆弧绽放转场 → 满屏矢量大眼精灵眼珠追踪＋连续果冻回弹换表情
  - 05 Spline（36.005–41.97s）：左右双开暗房幕门转场 → 丝绒暗房 3D 虹彩玻璃圆环实时转动
  - 06 Paper Shaders（41.97–48.425s）：中心丝绸径向流光绽放转场 → 满屏连续 RGB 融色流动着色器与实时色带滑块
  - 07 NumberFlow（48.425–54.97s）：6 列机械滚轮阶梯翻页转场 → 瑞士白底 7 位独立裁切机械滚筒连续跳数
  - 08 Sonner + Vaul（54.97–61.615s）：iOS 景深退后＋整页上浮转场 → 真实摄影主页弹簧堆叠通知＋平滑收拢景深手势抽屉
  - outro（61.615–70.8s）：终端面板滑升转场 → 2×4 开源工具 AI 输入框指令墙与柔和焦点扫卡
- 底部字幕：全片无标点符号，单行居中胶囊，严禁与顶部输入框及核心视觉主体互压。

四、完整口播文案（VoxCPM2 v3 本人干脆口播 · 10 段）
写网页时，AI 默认给你的永远是一张干巴巴的静态页面。其实你不用自己写一句动画代码，只要在对话框里把这八个开源神器的名字丢给 AI，页面当场就活了。

第一个，Motion。做弹簧微交互和卡片无缝展开，手感一下就像原生应用。
第二个，Lenis。接管页面滚轮，彻底消灭原生滚动的生硬卡顿，长图画廊瞬间丝滑。
第三个，GSAP。把滚轮变成电影时间轴，滚到哪一帧，字和画面就跟到哪一帧。
第四个，Rive。不用贴死板动图，直接塞进会跟着鼠标转眼睛的矢量交互角色。
第五个，Spline。不用啃复杂三维代码，直接嵌入就能在网页里实时转动的立体雕塑。
第六个，Paper Shaders。零负担跑出丝绸流动的着色器背景，整个网站质感瞬间翻倍。
第七个，NumberFlow。专门治干瘪的静态数字，金额和增长率像机械滚轮一样跳出来。
第八个，Sonner 配 Vaul。一个负责苹果级堆叠弹窗，一个拉出带景深缩放的手势抽屉。

八个全是主流开源现成轮子。下次让 AI 写前端，别再只说做得高级点，直接把名字敲进输入框。

五、声音设计
- 主人声：清晰干脆口播配音（10 段分段同步）
- 背景音乐：轻快现代清爽节奏（开源互动包内改为零版权 Web Audio 离线 UI 微拟音）
- 操作与转场音效：46 处精准数字键击、鼠标、旋钮、确认与物理转场短音效，按分段时间轴动态锚定。

六、定稿封面设计规范（白底简约封面 A）
- 背景：纯净极简白底（#FFFFFF）
- 顶部微标：浅灰圆角胶囊「VibeCoding · 网页优化」
- 主标题两行（思源黑体 Heavy，按真实可见字形墨迹外框光学绝对居中，消除全角问号视觉偏左）：
  - 第一行：「用 AI 做的网页不好看？」
  - 第二行：「试试这 8 种工具」（「8 种工具」底衬高饱和荧光绿 #C6F135 高亮杠）
- 主体图形：纯白细黑边悬浮 AI 对话框胶囊，内置 Motion / Lenis / GSAP / Spline / +4 标签、荧光绿圆形发送箭头按钮与黑色点击光标
- 底部小字：「开源免费 · 直接把名字丢进 AI 对话框」
```

</details>

---

## 许可与说明

- 本期 8 组交互示范原创代码采用 [MIT 许可](../LICENSE)，字体 `Outfit-Bold.ttf` 随包附 SIL OFL 1.1 许可（`assets/Outfit-OFL.txt`），3 张建筑/器物画廊示范图均为原创定制摄影底材。
- 各开源项目均归各自作者与社区所有，请通过上表主页链接查看其官方文档与安装方式。
