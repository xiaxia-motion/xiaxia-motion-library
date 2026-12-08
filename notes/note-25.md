# 一颗开关的 10 种性格（10 种开关 UI 动效）· 可交互源码合集

> [✨ 在线展馆试玩本期](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=25) · [← 返回全库首页](../README.md)

夏夏的AI灵感 · 2026 年 12 月 08 日更新源码。按 25.10 秒原生 4K60 定稿顺序收录全部 **10 款纯 HTML5 Canvas 2D 零依赖可交互开关组件**（极简苹果、果冻弹跳、昼夜穹顶、液态玻璃、金属拨杆、拉绳台灯、粗野积木、像素掌机、机械翻牌、全息赛博），每款均可单独在线试玩与离线下载。

解压后双击 `index.html` 即可断网运行：默认循环回放原片 128 BPM 三连卡点 60 fps 动作；**直接点击画面开关**或点「自己操作」即可真实按压蓄力、松手回弹（拉绳台灯支持下拉珠链）及触发 128 BPM 三连卡点；点击「开启声音」可听纯浏览器 Web Audio 按 10 种材质分别合成的离线拟音（零外部版权配乐依赖）。

| 顺序 | 组件 | 原片入点 | 可以尝试 |
| --- | --- | --- | --- |
| 01 | [极简苹果开关](#effect-25-switch-apple) | 00:01.98 | 点击/按住蓄力微拉伸、高阻尼弹簧往返开合、柔绿环境光随态呼吸 |
| 02 | [果冻弹跳开关](#effect-25-switch-jelly) | 00:03.54 | 粉桃与薄荷水润果冻撞壁体积守恒压扁、内嵌气泡惯性延迟与水珠飞溅 |
| 03 | [昼夜穹顶开关](#effect-25-switch-sky) | 00:05.41 | 晴空暖阳/流云夕照/深蓝月夜丝滑切换、层云下沉、繁星垂落与流星划过 |
| 04 | [液态玻璃开关](#effect-25-switch-glass) | 00:07.29 | 深空极光背景上的逐像素实时光学折射、RGB 彩虹棱镜色散与游走焦散高光 |
| 05 | [金属拨杆开关](#effect-25-switch-metal) | 00:09.16 | 按住触发卡槽蓄力微颤、铬钢拨杆高速切档高频回振与红色玻璃指示灯浪涌点亮 |
| 06 | [拉绳台灯开关](#effect-25-switch-lamp) | 00:11.04 | 下拉黄铜珠链拉绳、灯罩物理耦合摆动与全屏暖金光锥/漂浮光尘瞬时开合 |
| 07 | [粗野积木开关](#effect-25-switch-brutal) | 00:12.91 | 波普网点舞台粗黑硬影条纹积木连击切换、漫画放射速度线与利落对勾弹出 |
| 08 | [像素掌机开关](#effect-25-switch-pixel) | 00:14.79 | 180×135 低分最近邻放大像素画布、离散量化切档、CRT 扫描线与十字星屑 |
| 09 | [机械翻牌开关](#effect-25-switch-flap) | 00:16.66 | 机场机械翻页钟风格 3D 透视单向翻滚、金属厚边投影与扫光掠过 ON/OFF 牌面 |
| 10 | [全息赛博开关](#effect-25-switch-cyber) | 00:18.54 | 六边形能量网格波动、霓虹青/品红倒角核心爆裂同心冲击波与 RGB 色差微裂 |

<a id="effect-25-switch-apple"></a>

## 01　极简苹果开关（Minimalist Apple）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-apple) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-apple.zip) · [在线读主源码](../source/25-switch-apple.js)

点击或按住开关感受按压微拉伸与高阻尼翠绿弹簧回弹，按空格键可连续拨动。

drawSw_apple() 结合线性叠加弹簧 evalSpringPos() 与按压微拉伸计算胶囊球钮的阻尼回弹、漫反射光晕与立体投影。

**原片提示词**

温润棚拍白底搭配翠绿胶囊滑轨与浮光纯白球钮，按压微拉伸后以高阻尼弹簧丝滑完成「开 → 关 → 开」三次精准回弹，伴随柔绿漫反射环境光呼吸。

<a id="effect-25-switch-jelly"></a>

## 02　果冻弹跳开关（Squishy Jelly）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-jelly) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-jelly.zip) · [在线读主源码](../source/25-switch-jelly.js)

点击或连点开关看粉桃/薄荷水润果冻撞壁压扁、内嵌气泡延迟与水珠飞溅。

drawSw_jelly() 通过速度耦合形变与体积守恒挤压模拟果冻球撞击槽壁时的 Q 弹晃动、外框微震与水珠粒子。

**原片提示词**

粉桃与薄荷绿半透水润果冻球在柔光珍珠槽内往返弹射，每次撞击左右槽壁均触发真实体积守恒压扁、内嵌气泡惯性延迟、水珠飞溅与外壳微震回弹。

<a id="effect-25-switch-sky"></a>

## 03　昼夜穹顶开关（Day / Night Sky）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-sky) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-sky.zip) · [在线读主源码](../source/25-switch-sky.js)

点击切换晴空暖阳与深蓝月夜，看层云下沉、繁星垂落、陨石坑滚入与流星划过。

drawBg_sky() 与 drawSw_sky() 联动平滑昼夜状态，在胶囊内微缩渲染层云、日出暖辉、繁星、月球陨石坑与夜空流星。

**原片提示词**

胶囊框内微缩整片天空与星河：随鼓点极速在晴空暖阳、流云夕照与深蓝月夜之间反复切换，日落层云下沉、繁星垂落、月球陨石坑滚入，终拍一道流星划过夜空。

<a id="effect-25-switch-glass"></a>

## 04　液态玻璃开关（Liquid Glass）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-glass) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-glass.zip) · [在线读主源码](../source/25-switch-glass.js)

点击拨动水晶透镜胶囊，观察逐像素实时光学折射扭曲底图与彩虹色散高光。

renderGlassBackdropTo() + drawSw_glass() 用圆角矩形有向距离场 sdRoundedBox() 与双线性采样实现逐像素真实透镜折射与 RGB 色散。

**原片提示词**

深空极光条纹与「LIQUID」背景之上，逐像素真实光学折射＋彩虹棱镜色散的液态玻璃胶囊随开关拨动实时扭曲底图、游走焦散高光，质感通透如真实水晶透镜。

<a id="effect-25-switch-metal"></a>

## 05　金属拨杆开关（CNC Brushed Metal）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-metal) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-metal.zip) · [在线读主源码](../source/25-switch-metal.js)

按住感受卡槽蓄力微颤，松手听 CNC 铬钢拨杆清脆切换并点亮红灯。

metalCanvas 程序烘焙阳极氧化拉丝铝纹理，drawSw_metal() 绘制四角十字螺钉、六角螺母、拨杆高频回振与红色玻璃指示灯。

**原片提示词**

拉丝阳极氧化铝面板配四角十字螺钉、六角螺母与精密车削铬钢拨杆；拨动前先做卡槽蓄力微颤，随后清脆切向另一侧并高频回振，右侧红色玻璃指示灯同步浪涌点亮。

<a id="effect-25-switch-lamp"></a>

## 06　拉绳台灯开关（Pull-Cord Lamp）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-lamp) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-lamp.zip) · [在线读主源码](../source/25-switch-lamp.js)

向下拖拽或点击拉动黄铜珠链拉绳，松手看灯罩耦合轻摆并瞬间爆开暖金光锥。

computeLampMotion() 耦合计算珠链伸长、灯罩沉降与阻尼单摆倾角，联动 drawBg_lamp() 同步倾斜全屏暖金光锥。

**原片提示词**

暗调房间内哑光黑穹顶吊灯配黄铜珠链拉绳与实心车削拉坠；每次下拉拉绳都会带动灯罩物理耦合轻摆，全屏随之爆开暖金光锥与漂浮光尘，复拉秒灭再瞬间重燃。

<a id="effect-25-switch-brutal"></a>

## 07　粗野积木开关（Neo-Brutalist Pop）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-brutal) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-brutal.zip) · [在线读主源码](../source/25-switch-brutal.js)

快速连点触发硬核漫画震屏、放射速度线与粗黑硬影积木切换！

drawBg_brutal() 与 drawSw_brutal() 组合波普半调网点、斜纹滑块、粗黑硬偏移投影与落位放射速度线。

**原片提示词**

电光黄与薄荷绿波普网点舞台上，粗黑描边硬阴影紫色条纹方块以 8 分音符极速连击往返切换，方钮落位瞬间炸开黑白漫画放射速度线并亮出利落对勾。

<a id="effect-25-switch-pixel"></a>

## 08　像素掌机开关（8-Bit Handheld）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-pixel) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-pixel.zip) · [在线读主源码](../source/25-switch-pixel.js)

点击切档体验低分锐利像素步进、CRT 扫描线、十字星屑与 8-bit 脉冲音！

drawSwitchPixelCore() 在 180×135 离屏像素缓冲上离散量化绘帧，再经关闭抗锯齿最近邻放大至 1440×1080 并叠加 CRT 扫描线。

**原片提示词**

低分锐利像素画布叠加 CRT 扫描线，复古翡翠绿与酒红配色按离散量化步进咔哒切档，落位闪烁像素十字星屑与掌机边框指示灯。

<a id="effect-25-switch-flap"></a>

## 09　机械翻牌开关（Split-Flap Display）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-flap) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-flap.zip) · [在线读主源码](../source/25-switch-flap.js)

点击或连点看炭黑金属框内黄铜转轴驱动 3D 透视单向翻牌（OFF ⇄ ON）。

drawSw_flap() 用针孔透视投影 proj() 计算翻转牌面四角坐标、立体厚边与高光扫面，正背面无缝切换深灰 OFF 与朱红 ON。

**原片提示词**

机场机械翻页钟风格的炭黑金属机框与黄铜转轴，在鼓点留白段连续完成三次 3D 透视单向翻滚，金属亮片与高光扫过朱红「ON」与深灰「OFF」牌面。

<a id="effect-25-switch-cyber"></a>

## 10　全息赛博开关（Holographic Cyber）

[在线试玩](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=25-switch-cyber) · [下载源码 ZIP](https://github.com/xiaxia-motion/xiaxia-motion-library/raw/refs/heads/main/zips/25-switch-cyber.zip) · [在线读主源码](../source/25-switch-cyber.js)

点击引爆六边形能量网格同心冲击波、RGB 色差微裂与双层反向光环！

drawHexGrid() + drawSw_cyber() 驱动六边形网格涟漪、倒角能量核心、双层反向旋转全息环、放射射线与 RGB 三通道色差微裂。

**原片提示词**

六边形能量网格背景中，霓虹青与品红倒角核心随重拍双次爆裂出同心冲击波、RGB 色差微裂、双层反向旋转光环与放射能量射线。

---

## 全片完整制作提示词

<details>
<summary>点击展开《一颗开关的 10 种性格》原片完整提示词（含片头、10 颗开关、物理转场与十格展墙片尾）</summary>

```text
VibeCoding审美提升｜一颗开关的 10 种性格（10 种开关 UI 动效）

片头
纯白画廊底面上居中悬停一颗黑白高对比双字开关（黑底落于「开」侧），在无配乐的纯粹干声机械拨动声中左右加速摇摆三次（幅度逐次拉满），第三次蓄力回弹瞬间以甩鞭形变直接卡入 128 BPM 主歌第一拍重鼓，无痕变为第 01 号极简苹果开关。

正文（10 颗开关随 128 BPM 鼓点反复开合卡点）
01　极简苹果（Minimalist Apple）
温润棚拍白底搭配翠绿胶囊滑轨与浮光纯白球钮，按压微拉伸后以高阻尼弹簧丝滑完成「开 → 关 → 开」三次精准回弹，伴随柔绿漫反射环境光呼吸。

02　果冻弹跳（Squishy Jelly）
粉桃与薄荷绿半透水润果冻球在柔光珍珠槽内往返弹射，每次撞击左右槽壁均触发真实体积守恒压扁、内嵌气泡惯性延迟、水珠飞溅与外壳微震回弹。

03　昼夜穹顶（Day / Night Sky）
胶囊框内微缩整片天空与星河：随鼓点极速在晴空暖阳、流云夕照与深蓝月夜之间反复切换，日落层云下沉、繁星垂落、月球陨石坑滚入，终拍一道流星划过夜空。

04　液态玻璃（Liquid Glass）
深空极光条纹与「LIQUID」背景之上，逐像素真实光学折射＋彩虹棱镜色散的液态玻璃胶囊随开关拨动实时扭曲底图、游走焦散高光，质感通透如真实水晶透镜。

05　金属拨杆（CNC Brushed Metal）
拉丝阳极氧化铝面板配四角十字螺钉、六角螺母与精密车削铬钢拨杆；拨动前先做卡槽蓄力微颤，随后清脆切向另一侧并高频回振，右侧红色玻璃指示灯同步浪涌点亮。

06　拉绳台灯（Pull-Cord Lamp）
暗调房间内哑光黑穹顶吊灯配黄铜珠链拉绳与实心车削拉坠；每次下拉拉绳都会带动灯罩物理耦合轻摆，全屏随之爆开暖金光锥与漂浮光尘，复拉秒灭再瞬间重燃。

07　粗野积木（Neo-Brutalist Pop）
电光黄与薄荷绿波普网点舞台上，粗黑描边硬阴影紫色条纹方块以 8 分音符极速连击往返切换，方钮落位瞬间炸开黑白漫画放射速度线并亮出利落对勾。

08　像素掌机（8-Bit Handheld）
低分锐利像素画布叠加 CRT 扫描线，复古翡翠绿与酒红配色按离散量化步进咔哒切档，落位闪烁像素十字星屑与掌机边框指示灯。

09　机械翻牌（Split-Flap Display）
机场机械翻页钟风格的炭黑金属机框与黄铜转轴，在鼓点留白段连续完成三次 3D 透视单向翻滚，金属亮片与高光扫过朱红「ON」与深灰「OFF」牌面。

10　全息赛博（Holographic Cyber）
六边形能量网格背景中，霓虹青与品红倒角核心随重拍双次爆裂出同心冲击波、RGB 色差微裂、双层反向旋转光环与放射能量射线。

物理转场与节奏编排
全片 25.10 秒（1,506 帧，v8b 整拍丝滑定稿）严格锁定 128.00 BPM 整拍网格，10 颗开关全员采用 1 小节（1.875 秒）标准节拍槽位、消除中段半拍停顿与转场碰撞；相邻开关分别以丝滑着色器液态扫过（去回滑单程过渡）、3D 翻转、重力升降、硬光砸落与高速甩镜无缝衔接，果冻撞壁柔压起手、昼夜穹顶暮色渐隐过渡自然丝滑。

片尾
10 号全息赛博开关平滑回拉入位，整面 2×5 十格实时开关展墙于深空舞台铺开，伴随不断乐的 16 分音符律动依次完成十连多米诺瀑布拨动；展墙柔隐退入曜石暗台后，极简落款开关卡准反拍清脆点亮「夏夏的AI灵感」与磨砂玻璃开源仓库胶囊「xiaxia-motion-library」，背景音乐持续律动至片尾自然收尾。

声音与封面
背景音乐采用 128 BPM Funk / Bass-House 强律动原曲（全程不断乐，仅片尾最后 170ms 做防爆音柔收），叠加逐帧零偏移对齐的实录多材质开／关双音色机械微动拟音（右偏脆亮开声＋左偏沉稳关声），母带响度 −14.3 LUFS、真峰值 −2.1 dBFS 无削波；双比例封面采用暖白美术纸极简海报构图，居中大字「10 种开关 UI」配静谧暖光吊灯与自然垂落黄铜拉绳。
```

</details>

---

## 许可

- 全部 10 组原创 Canvas 2D 开关渲染、弹簧物理与 Web Audio 材质拟音源码采用 [MIT 许可](../LICENSE)，零外部图片/字体/第三方库依赖，可自由二创与商用。
