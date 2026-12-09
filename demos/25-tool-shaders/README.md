# Paper Shaders 丝绸流体着色器

选自「夏夏的AI灵感」第 25 期视频《用 AI 做的网页不好看？试试这 8 种工具（VibeCoding 前端动效 8 神器）》（2026-12-04，原片入点 `00:41.97`）。

- **对应开源神器**：[Paper Shaders](https://shaders.paper.design)
- **直接丢给 AI 的一句话指令**：`用 Paper Shaders 的 MeshGradient 铺满柔和流动的丝绸着色器背景`

## 快速打开

1. 解压本文件夹，直接双击 `index.html` 即可在浏览器断网运行（零第三方框架与外部网络依赖）。
2. 默认循环播放原片 60 fps 动效演示；**直接点击 / 拖拽 / 滚动画面**或点「自己操作」即可真实上手体验：点击三枚模式胶囊触发连续 RGB 丝绸融色、移动鼠标牵引流体光团与等高波纹弯曲。
3. 点击「开启声音」可启用纯浏览器 Web Audio 离线微拟音（不含商用背景配乐）。

## 源码亮点

renderSilk() 使用滤色叠加（screen）多光团径向流场与受指针引力弯曲的正弦等高丝线，并按连续 RGB 插值实现零硬闪三色系融变。

## 许可

- 原创代码采用 MIT 协议（见 `LICENSE.txt`），字体 `Outfit-Bold.ttf` 采用包内 SIL OFL 1.1 许可（见 `assets/Outfit-OFL.txt`）。
