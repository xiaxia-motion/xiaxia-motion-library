# 运行与复刻规范

## 独立预览

每一个 ZIP 都能单独解压。双击 index.html，保留脚本、样式、图片和 vendor 的相对路径。预览面向电脑端现代浏览器。Three.js 组件需要支持 WebGL2 并启用硬件加速。部分材质和屏幕像素密度在不同 GPU 上会略有差别。打开低动态偏好的设备会从暂停状态开始，点击播放即可。

## 时间和操作

settings.js 中 start、end 使用秒，fps 为取样频率，speed 为播放倍率。默认按 60 帧/秒取样，浏览器实际显示速度由设备决定。原版组件保留原工程的时间原点。原片分镜用过的素材只随对应动作提供；压缩包入口显示该组动作。window.singleEffect.seek(秒数) 接受从当前组件起点算起的时间，pause() 与 play() 控制播放器。

教程类的 28 项同时提供 interactive/index.html，可以真实点按、拖动或使用键盘。八组拟物设备操作直接放在各自的 index.html。其余示范以可定位的时间线播放。每包说明列出原片工具、当前预览实际运行的依赖、适用的调参位置和素材更换办法。

## 主要实现

- React 与 SVG 组件复用原版绘制函数。浏览器入口按当前帧输入绘制，预览所需 React 运行库已随包提供。
- Three.js 包含原场景用到的几何、着色器、材质、相机或刚体采样，按组件附上本地运行库。粒子和点精灵的线宽、点径会随预览分辨率调整。
- 多光标内置纸面示例，可以脱网运行。原片使用 Swarm Rebuild 演示网站重绘。公开示例的重绘任务为独立编写，保留原工程的对话、火花与品牌落款。项目可在 [Swarm Rebuild](https://github.com/DhvanilPatel/swarm-cursors) 查看。
- VibeCoding 的程序纹理保留原 TSL 节点，可与浏览器兼容预览对照。乐谱跟拍沿用《跳动音符》开源方法，使用重新绘制的简谱图形和独立合成音色。FFmpeg 包内可实际执行剪切与拼接。[TSL Textures](https://github.com/boytchev/tsl-textures) · [跳动音符](https://github.com/SyanChen7/dancing-notes)
- 橡皮管角色使用 C++17 与 Cairo 绘制。网页里的 24 帧/秒图集由同一份代码生成。需要更高分辨率时，用包内 render.py 从原函数导出指定时间和尺寸的 PNG。
- 字体采用浏览器和系统回退。独立程序山景、月亮和乐谱替代了部分视频展示素材。每项具体调整写在其笔记页和包内说明。

## 15种几何风UI

15 个包均含按原帧播放和真实输入两个入口。使用 2D Canvas，只需现代浏览器。录制工程的 GSAP 时间线已换成随包附带的浏览器帧钟。播放器使用原频带采样做静音可视化。每个组件的起止帧、交互与裁取范围见包内 README.md。[15 组独立源码](notes/note-16.md)

## 16种冰蓝拟物UI与14种黑白极简UI

两期以 SVG 直接绘制，按原片动作时间播放。每个 ZIP 可断网观看，也可用鼠标、触摸或键盘实际操作，字体按设备回退。原片采用 GSAP 3.14.2 排时、Chromium 取帧、FFmpeg 封装。独立示例使用浏览器原生帧钟。播放器默认静音；表单和结果使用本地状态。每个包均附逻辑坐标、动作时段和用法。[冰蓝拟物的 16 组](notes/note-17.md) · [黑白极简的 14 组](notes/note-18.md)

## 14种新拟物UI

材质与动作优化版的 14 个控件均以 SVG 原函数绘制。分段模式键保留压入后的内缘与投影，日期滚轮按小数日驱动两行数字，音频控制台提供静音波形和可拖动进度。每组有演示与真实输入两个入口，内附 60 帧时间定位及离线说明。[14 组独立源码](notes/note-19.md)

## 新粗野主义UI教程

37 组取自 4:3 的知识讲解定稿。正文与片尾按 30 单位/秒的原工程逻辑时钟，在每秒 60 帧下逐帧取样。23 组正文、7 步选场和居中票根的收尾按片中时间排列。另 6 款控件在展板中出现，提供单独的真实操作。网页牌面使用独立绘制的示例界面，建筑摄影按包内 CC BY-SA 署名再分发。Three.js 0.180.0 随需要的压缩包离线提供。[全部源码与提示词](notes/note-20.md)

## 9种弥散光UI

9 款组件分别提供定稿的三维演示和正面操作模式，使用 Canvas 2D 绘制面板、Three.js r180 绘制金属侧边和运动光球。颜色、反射、封面和时间轨迹均可脱网使用。原版由 Remotion 4.0.539 与 React 19.2.3 编排，场间飞行由 cannon-es 0.20.0 预计算。波形播放器可读取访客选定的本机音频；验证码用 Web Audio 合成六音高音钢琴，保持定稿音高和入点。[9 款组件、源码与原片提示词](notes/note-21.md)

## 5种键盘UI

5 款创意键盘均以纯 HTML5 Canvas 2D 绘制，零第三方库依赖、双击即可断网运行。每包在同一页面提供定稿 60 帧/秒回放与真实互动模式，支持点击屏幕 32 枚键帽或直接使用电脑实体键盘输入；内置纯浏览器 Web Audio 离线合成打字机车铃、猫爪、水滴、E♭ 大调三角钢琴与激光音效。[5 款键盘源码与原片提示词](notes/note-22.md)

## 6种卡片UI

6 款卡片交互组件按 42.00 秒原生 4K60 定稿顺序拆分，零第三方框架依赖，使用原生 HTML/CSS 3D 变换与 JavaScript 帧钟驱动，并在同页提供定稿 60 帧/秒演示与自由拖拽/点按/悬停/主题反相操作，附带纯浏览器 Web Audio 离线微拟音（不含商用背景配乐）。第 03 组聚光人像轮播开源包内使用原创程序生成编辑风艺术画作，可按包内说明自由替换为任意图片；字体 `Outfit` 随包按 SIL OFL 1.1 附带。[6 款卡片源码与原片提示词](notes/note-23.md)

## 像素打斗动画

35.50 秒原生 4K60 像素打斗全片完整移植为浏览器零依赖实时像素渲染引擎：在 384×288 像素缓冲区按 60 帧/秒逐像素绘制三座活景舞台、双侠与弓手、45 组防方框留白 PixelFX（MIT）环境与招式特效及 16-bit 街机 HUD（非视频回放）。页面支持 10 处章节快跳、零版权原创编曲与三角色离线 AI 音色配音开关，以及自由切换三座舞台、实时释放七大招式的互动模式，并随附视频制作全部提示词。[完整像素引擎源码与全部提示词](notes/note-24.md)

## 8款前端动效工具

8 款开源动效神器的交互示范组件按 2026-12-04 发布、70.80 秒原生 4K60 定稿顺序拆分（Motion、Lenis、GSAP、Rive、Spline、Paper Shaders、NumberFlow、Sonner + Vaul），全部采用零框架依赖的纯 HTML5 Canvas 2D 与原生 JavaScript 实现，同页提供原片 60 帧/秒回放与真实鼠标、滚轮、拖拽、键盘互动，并附带纯 Web Audio 离线微拟音与可直接丢给 AI 的中文速查提示词；字体 `Outfit-Bold.ttf` 随包附 SIL OFL 1.1 许可，3 张画廊示范图为原创定制摄影底材。[8 神器交互源码与 AI 指令表](notes/note-25.md)

## 10种开关UI

10 款开关均以纯 HTML5 Canvas 2D 与原片同源的连续线性叠加弹簧物理绘制，零第三方框架、零外部图片与字体依赖、每包仅约 17 KB 双击即可断网运行。同页提供 128 BPM 三连卡点 60 帧/秒演示与真实按压蓄力、松手回弹、下拉珠链（拉绳台灯）及键盘操作，内置纯浏览器 Web Audio 按 10 种材质分别合成的离线拟音（不含商用配乐）。[10 款开关源码与原片提示词](notes/note-26.md)

## 10种进度条UI

10 款实体物理进度条（液态玻璃管、引信爆燃、金属拉链、宣纸水墨、乐高像素积木、激光灼刻、多米诺翻牌、熔岩能量舱、果冻糖霜、全息霓虹过载）均采用与 25.00 秒原生 4K60 定稿同源的纯 HTML5 Canvas 2D 确定性渲染与程序化材质纹理，零第三方框架、零外部图片与字体依赖、每包仅约 15–16 KB 双击即可断网运行。同页提供原片 128 BPM 60 帧/秒充能演示与直接左右拖拽进度条、滚轮调节、一键冲满 100% 触发满格大招及纯 Web Audio 10 材质离线微拟音。[10 款进度条源码与原片提示词](notes/note-27.md)

## 10种音量UI

10 款高定低饱和声学美学音量控件（振膜低音炮、博朗静音键、频谱声柱墙、粗野爆音筒、拨弦声波轨、玻璃声波杯、复古分贝针表、建筑百叶调音板、电动控台推子、建筑音叉共鸣箱）均采用与 25.25 秒原生 4K60 定稿同源的纯 HTML5 Canvas 2D 确定性渲染，零第三方框架、零外部图片与字体依赖、每包仅约 16–17 KB 双击即可断网运行。同页提供原片 128 BPM 60 帧/秒演示与按组件定制的横向/竖向拖拽、实体静音反差、松手物理拨弦、0.0 dB 伺服锁定、18K 香槟金音叉敲击共鸣及纯 Web Audio 10 种声学材质离线微拟音。[10 款音量控件源码与原片提示词](notes/note-28.md)

## 10种按钮UI

10 组独立按钮复用定稿的 Canvas 2D 绘制逻辑，使用 Pointer Events 接收鼠标与触屏输入，支持键盘操作。演示模式按 128 BPM 原片节奏推进，手动模式由按压时间、连击次数或拖动位移控制。声音由 Web Audio 实时合成，不包含配乐或录音。[试玩、下载与原片提示词](notes/note-29.md)

## 10种加载UI

每款独立包都提供可直接引用的 effect.js。调用 drawLoading(canvas, position, options) 即可按位置绘制，position 从 0 到 1，最后四分之一是完成动作。传入 { labels: false, transparent: true } 可单独绘制控件。原片节奏为 128 BPM，每款四拍。鼠标与触屏使用 Pointer Events，键盘支持逐拍操作，音效由 Web Audio 实时合成。[试玩、下载与原片提示词](notes/note-30.md)

## 10种时钟UI

每款提供独立的 effect.js。调用 drawClock(canvas, position, options) 即可绘制，position 从 0 到 1 表示动画进度，读数随演示变化。传入 { labels: false, transparent: true } 可只绘制控件。鼠标与触屏使用 Pointer Events，键盘支持空格或回车，音效由 Web Audio 合成。[试玩、下载与原片提示词](notes/note-31.md)

## 许可

夏夏的AI灵感的原创代码采用 MIT。可以修改、分享和商用。再分发需保留版权及许可文本。第三方代码保留各自许可；独立素材的交付范围见各组件说明。

## 第 32 期 · 16种浮光UI

使用原生 Web Components。每个组件的 effect.js 内含可独立加载的自定义元素、样式和渲染代码。用一层 ag-stage 统一控制舞台上的光色、亮度和触音。玻璃由 WebGL 绘制，光丝与山峦使用 Canvas 2D。无 WebGL 时回落为 CSS 渐变。播放音乐和导出壁纸都在浏览器里完成。

单个组件可从 index.html 直接操作。完整的 afterglow.js 和模块源码在[整套下载](zips/32-afterglow.zip)中，接入参数和每组提示词见[第 32 期](notes/note-32.md)。

## 第 33 期 · 10种滑块UI

每款的 effect.js 都能单独加载。用 XiaxiaSliders.wave.mount(canvas, { value: 0.72 }) 接入音浪滑块，双头款改用 XiaxiaSliders.range 和 [0.2, 0.8]。支持触屏、鼠标、方向键、Home 和 End。每款 README.md 都有可复制的接入示例。演示和交互共用 Canvas 2D 绘制，操作声由 Web Audio 合成。

[单款源码和提示词](notes/note-33.md) · [整套下载](zips/33-sliders.zip)

## 第 34 期 · 10种旋钮UI

只需引入对应的 effect.js。用 XiaxiaKnobs.detent.mount(canvas, { value: 6 / 9 }) 显示 7 档的磁吸旋钮。画布使用 4∶3 最合适。接口支持圆周拖动、轴心拖动、轻点与键盘。可用 onInput 接收 0 到 1 的数值，卸载时调用返回对象的 destroy()。演示与手势共用 Canvas 2D 材质，浏览器合成操作音。

[十款源码、参数与提示词](notes/note-34.md) · [整套下载](zips/34-knobs.zip)

## 第 35 期 · 10种点赞UI

引入单款 effect.js 后，用 XiaxiaLikes.neon.mount(canvas) 绑定霓虹通电。建议使用 4∶3 画布。支持点按、连按、按住蓄力和松手续按，每一款均可单独运行。用 onChange 读取计数，卸载时调用返回对象的 destroy()。

[十款源码、用法与提示词](notes/note-35.md) · [整套下载](zips/35-likes.zip)

## 第 36 期 · 10种下拉刷新UI

引入单款 effect.js 后，用 XiaxiaPull.lamp.mount(canvas, { onRefresh }) 绑定拉绳开灯。推荐 4∶3 画布。支持鼠标、触屏、键盘、短拉取消与重复刷新。onRefresh 可返回 Promise，卸载时调用返回对象的 destroy()。

[十款源码、用法与提示词](notes/note-36.md) · [整套下载](zips/36-pull-refresh.zip)

## 第 37 期 · 10种底部导航UI

引入单款 effect.js 后，用 XiaxiaNav.bookmark.mount(canvas, { onChange }) 绑定抽屉书签。onChange(index, item) 返回选中的页面索引和名称，重复点按触发 onReselect。完整画布为 1440×1080，也可用 1440×600 搭配 compact 和 transparent。卸载时调用返回对象的 destroy()。

[十款源码、用法与提示词](notes/note-37.md) · [整套下载](zips/37-bottom-nav.zip)

## 第 38 期 · 10种计数UI

引入单款 effect.js 后，用 XiaxiaCount.flip.mount(canvas, { initial: 7, onChange }) 绑定机械翻页。onChange(value, info) 返回数量、前值和操作来源。用返回对象的 setValue 更新数量，reset 复位。完整画布为 1440×1080，也可用 1440×680 搭配 compact 和 transparent。卸载时调用返回对象的 destroy()。

[十款源码、用法与提示词](notes/note-38.md) · [整套下载](zips/38-counters.zip)

## 第 39 期 · 10种选色UI

单独引入 effect.js。使用 XiaxiaColor.fan.mount(canvas, { initial: 4, onChange }) 绑定纸扇选色器。onChange(hex, info) 返回目标色、选值、前值和操作来源，onPreview 可跟随过渡色。用 player.setValue(2) 选中第三张卡，player.reset() 复位，player.destroy() 卸载。色相、取样坐标、明暗和 RGB 的输入格式分别见单款 README。

[十款源码、用法与提示词](notes/note-39.md) · [整套下载](zips/39-color-pickers.zip)

## 第 40 期 · 北欧极简 UI

每件均为独立的 HTML 文件，样式、交互脚本与 MIT 许可已内嵌。以波形播放器为例，下载单件并解压，在同级目录的网页中用以下方式嵌入。去掉 stage=card 可显示单页工具栏。拟音默认关闭，播放器只演示进度变化。

~~~html
<iframe src="40-nordic-46-soundscape-player/index.html?stage=card&theme=dark&sound=off" title="波形播放器" style="border:0;width:100%;height:360px"></iframe>
~~~

[72 件源码、用法与提示词](notes/note-40.md) · [整套下载](zips/40-nordic.zip)

## 第 41 期 · 10种悬浮按钮UI

每款都是单文件。第 05 款解压后，把目录和网页放在一起，插入下方代码即可手动拨动指盘。参数 mode=demo 切换到自动演示，画布事件 fabchange 提供状态。拍照、录音、文件与导航都是界面演示，不调用设备权限。交互拟音默认关闭，源码包不含视频与配乐。

~~~html
<iframe title="旋转指盘" src="./41-fab-dial/index.html?mode=live" style="width:100%;height:540px;border:0"></iframe>
~~~

[十款与提示词](notes/note-41.md) · [整套下载](zips/41-floating-buttons.zip)
