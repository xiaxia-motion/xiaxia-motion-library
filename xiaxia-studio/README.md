# 夏夏动效库 · 本地工作台 + MCP

把 [xiaxia-motion/xiaxia-motion-library](https://github.com/xiaxia-motion/xiaxia-motion-library)（MIT 协议，组件和期数跟随仓库目录更新）做成了一个**本地展示窗口**和一个 **MCP 服务**：

- **不复制组件**：`catalog.json`、`source/`、`zips/`、`notes/` 全部直接读取上游仓库，组件预览和源码按需从 `zips/<id>.zip` 内存解包，不落地解压文件。
- **自动同步**：上游以后更新第 39 期、只要新增 `catalog.json` 条目、`notes/note-39.md` 和 `zips/39-xxx.zip`，本工具就会自动识别新期数、主题名、组件、提示词和文件清单（服务检测到 `catalog.json` 变化会热重载，网页刷新即可，不改代码；MCP 进程也会自动重载）。
- **展示窗口**：极光渐变背景 + 液态玻璃界面、精选组件主视觉；搜索 / 按期数筛选 / 看实时预览 / 看源码 / 一键复制源码 / 复制提示词 / 在线编辑即时预览。
- **MCP 服务**：让 Claude Desktop、Cursor、Trae、VS Code、Codex 等 AI 工具直接搜索组件、读取源码与提示词。

整个程序只依赖 Python 3.9+ 标准库，不需要安装任何第三方包。

## 预览

![展示窗口首页](preview.png)

| 组件详情 | 手机宽预览 |
| --- | --- |
| ![组件详情](preview_detail.png) | ![手机宽预览](preview_narrow.png) |
| **在线编辑即时预览** | **MCP 接入面板** |
| ![在线编辑](preview_edit.png) | ![MCP 接入](preview_mcp.png) |

---

## 一、启动展示窗口

`xiaxia-studio` 放在 `xiaxia-motion-library` 仓库根目录下即可，默认会自动读取上一级目录的上游仓库：

```
xiaxia-motion-library/
├─ catalog.json
├─ notes/
├─ source/
├─ zips/
└─ xiaxia-studio/
```

### Windows

1. 克隆上游仓库（或包含本目录的 Fork）。
2. 双击 `xiaxia-studio/start.bat`。
3. 浏览器会自动打开 `http://127.0.0.1:8765/`，没有自动打开就手动访问这个地址。

> 需要本机有 Python 3。安装时勾选「Add python.exe to PATH」。

### macOS / Linux

```bash
cd xiaxia-studio
bash start.sh
```

也可以直接：

```bash
python3 server/server.py --port 8765
```

如果 `xiaxia-studio` 没放在仓库根目录，用 `--repo` 指定上游仓库路径（或设置环境变量 `XIAXIA_REPO`）：

```bash
python3 server/server.py --repo /path/to/xiaxia-motion-library --port 8765
```

常用参数：

```bash
python3 server/server.py --port 8766   # 换端口
python3 server/server.py --host 0.0.0.0  # 允许局域网访问（默认只监听本机）
python3 server/server.py --repo /path/to/xiaxia-motion-library
```

### 页面怎么用

- 左侧按期数筛选，顶部可按「可交互 / 纯动画 / 带提示词 / 收藏」筛选
- 搜索框可搜：`按钮`、`加载`、`粒子`、`时钟`、`第 38 期`、`38`
- 点卡片右下角的星标可收藏；左侧有「我的收藏」「最近查看」
- 点任意卡片打开详情：
  - 左侧实时预览，可切换「标准版 / 互动版」，支持刷新、新窗口打开、**复制 iframe 嵌入代码**
  - **手机宽**：把预览区切换成 390px 窄屏，检查组件在手机宽度下的效果；再点「铺满」还原
  - **同系列**：详情里直接列出同一期的其他组件，点一下即可切换
  - 顶部 **复制核心源码**（默认 `effect.js`），也可切到「提示词」「说明」标签查看并复制
  - 右侧可切换包内其他源码文件，单独复制；**复制全部核心**会把 effect.js、index.html 等核心文件按文件名拼接复制
  - **编辑 / 应用并预览**：直接在页面里改代码（支持 `effect.js`、`settings.js`、`style.css`、`index.html` 等文本文件，≤250KB），点「应用并预览」立刻刷新左侧效果；`Ctrl/Cmd + Enter` 也可应用；「还原」恢复原始源码。修改只保存在本地服务内存，重启服务即还原
  - **下载整包**：直接下载上游仓库 `zips/` 里对应的原始 ZIP，不再重新打包
  - 顶部的左右箭头或键盘 `←` `→` 切换上一个/下一个；`F` 收藏；`Esc` 关闭；`/` 聚焦搜索
- 顶部 **MCP 接入**：自动生成本机可用的 MCP 配置 JSON（自动填入当前 Python 解释器的完整路径、`mcp_server.py` 实际路径和 `--repo` 上游仓库路径，Windows / macOS 通用），一键复制，并列出 8 个 MCP 工具与示例话术
- 支持 `#id=38-count-roll` 这样的地址直接打开指定组件

> 缩略图：`thumbs/` 里保存组件的静态预览图。如果上游新增组件还没有缩略图，卡片会自动显示首字渐变占位，不影响预览与下载；可用 `tools/make_thumbs.py` 按需补图。

---

## 二、接入 MCP

MCP 服务入口：`server/mcp_server.py`，走 stdio，不需要先启动网页服务。

### 推荐：让页面自动生成配置（Windows / macOS 通用）

1. 启动展示窗口（Windows 双击 `start.bat`，macOS / Linux 运行 `bash start.sh`）。
2. 点击右上角 **MCP 接入**，点「复制配置」。
3. 粘贴到 AI 客户端的 MCP 设置里并重启客户端。

生成的配置里，`command` 会自动写成**运行当前服务的 Python 解释器完整路径**（不是写死的 `python`）：

- Windows：例如 `C:\Users\你\AppData\Local\Programs\Python\Python313\python.exe`
- macOS：例如 `/opt/homebrew/bin/python3`、`/usr/local/bin/python3` 或 `/usr/bin/python3`
- 配置中的 mcp_server.py 和 --repo 会填入本机绝对路径，嵌入预览使用当前服务的地址和端口。
- 更换展示窗口的端口后，请重新复制配置并重启 MCP 客户端。手动配置时可在 args 末尾追加 "--web-port", "8766"（将 8766 换成实际端口，默认 8765）。
- 使用 iframe 预览时请保持展示窗口服务运行。仅搜索和读取本地源码时无需启动网页服务。

> 这样做的原因：macOS 很多环境里没有 `python` 这个命令，且 Claude Desktop 等 GUI 应用的 PATH 往往和你终端里的不一样；写死 `python` 会启动失败，用当前解释器完整路径最稳。

### 手动配置模板

如果手动写配置，请把下面三个占位路径换成你电脑上的实际绝对路径：

```json
{
  "mcpServers": {
    "xiaxia-motion-library": {
      "command": "/absolute/path/to/python",
      "args": [
        "/absolute/path/to/xiaxia-motion-library/xiaxia-studio/server/mcp_server.py",
        "--repo",
        "/absolute/path/to/xiaxia-motion-library"
      ]
    }
  }
}
```

查询当前 Python 解释器完整路径：

- macOS / Linux：`python3 -c "import sys; print(sys.executable)"`（或 `which python3`）
- Windows PowerShell：`python -c "import sys; print(sys.executable)"`（或 `where.exe python`；若用 `py -3`，则运行 `py -3 -c "import sys; print(sys.executable)"`）

> 如果 `xiaxia-studio` 就在上游仓库根目录下，`--repo` 也可以省略，服务会自动读取上一级目录。
> 仓库里的 `mcp-config.example.json` 只是占位模板（`REPLACE_WITH_...` 需要替换），直接复制网页「MCP 接入」里生成的 JSON 更省事。

### Claude Desktop

打开配置目录：

- Windows：`%APPDATA%\Claude\claude_desktop_config.json`
- macOS：`~/Library/Application Support/Claude/claude_desktop_config.json`

把自动生成或手动填好的 `mcpServers` 合并进去，保存后**完全退出并重启** Claude Desktop。

### Cursor

项目根目录新建 `.cursor/mcp.json`（或 Cursor 设置 → MCP → Add new MCP server），粘贴配置，重启 Cursor 后在 MCP 面板确认 `xiaxia-motion-library` 为绿点。

### Trae / VS Code（支持 MCP 的客户端）

在 MCP 设置里选择「导入 JSON」直接粘贴自动生成的配置；手动添加 stdio 服务时，命令填当前 Python 解释器的完整路径，参数填 `.../server/mcp_server.py --repo .../xiaxia-motion-library`。

### MCP 提供的 8 个工具

| 工具 | 作用 |
| --- | --- |
| `search_components` | 按关键词、期数、是否可交互搜索；支持中英文同义词（loading→加载、button→按钮、switch→开关） |
| `list_themes` | 列出全部期数主题和每期数量（动态读取上游 `notes/`） |
| `get_theme_components` | 列出某一期的全部组件 |
| `get_component` | 获取组件信息、文件清单、README、复刻提示词 |
| `get_component_prompt` | 只取 AI 复刻/二创提示词 |
| `get_component_code` | 读取单个源码文件（默认 `effect.js`，可指定其他文件） |
| `get_component_bundle` | 一次取回全部核心源码 `{文件路径: 内容}`，适合直接落地到项目 |
| `get_embed_code` | 生成 iframe 嵌入代码 |

> 网页顶部的「MCP 接入」按钮会自动生成对应本机路径的配置 JSON，直接复制即可。

### 对话示例

> 用 xiaxia 组件库找一个「按钮」动效，把源码发我，改成青绿色圆角。

> 搜索第 38 期的计数组件，给我 `38-count-roll` 的 effect.js 源码和提示词。

> 从组件库里找 3 个可交互的加载动效，对比后再选一个给我。

---

## 三、目录结构

```
xiaxia-studio/
├─ start.bat / start.sh        # 一键启动展示窗口
├─ mcp-config.example.json     # MCP 配置模板
├─ LICENSE                     # 上游 MIT 许可
├─ web/index.html              # 展示窗口前端（单文件）
├─ server/
│  ├─ upstream.py              # 上游仓库读取层（catalog / notes / zips / source，按需解包）
│  ├─ server.py                # 本地 HTTP 服务
│  └─ mcp_server.py            # MCP stdio 服务
├─ thumbs/<id>.jpg             # 预览缩略图（展示缓存；新组件可临时缺图）
├─ tools/make_thumbs.py        # 可选：重新批量生成缩略图
└─ preview*.png                # README / 预览截图
```

组件本体、源码、说明、提示词、ZIP 都留在上游仓库里，本目录不含 `components/` 与 `data/catalog.json` 副本。

---

## 四、许可与署名

- 组件源码来自 **夏夏的AI灵感 / xiaxia-motion-library**，采用 **MIT License**，Copyright (c) 2026 夏夏的AI灵感。
- MIT 协议允许使用、修改、商用、二次分发与闭源；**再分发时请保留原版权声明和 `LICENSE`**。
- 部分组件随包附带第三方素材（React、Three.js、字体、摄影图等），遵循各包 `vendor/` 与 README 中的单独许可。
- 本工具只是本地浏览与读取封装，不修改上游源码；在线编辑只保存在本地内存。
- 上游版本：`a590b582de05919e67b2dfc776f3226585b7d307`（2026-12-26）。

## 五、常见问题

**双击 index.html 能打开吗？**
不能，页面需要读取 `/api/catalog`。请用 `start.bat` 或 `python server/server.py` 启动。

**启动提示「找不到上游仓库」？**
把 `xiaxia-studio` 放回 `xiaxia-motion-library` 仓库根目录，或者启动时加 `--repo <上游仓库路径>` / 设置环境变量 `XIAXIA_REPO`。仓库目录里需要同时有 `catalog.json` 和 `zips/`。

**上游更新了第 39 期，要改代码吗？**
不用。拉取上游最新代码后刷新网页即可（服务发现 `catalog.json` 变了会自动重载；MCP 服务同理）：主题名从 `notes/note-39.md` 第一行 `# ...` 读取，组件信息从 `catalog.json` 读取，文件清单和源码从 `zips/*.zip` 按需读取。

**提示端口被占用？**
换端口启动：`python server/server.py --port 8766`，然后访问 `http://127.0.0.1:8766/`。

**MCP 连上后没有工具？**
确认配置里的 `command` 是当前 Python 解释器的**完整路径**、`mcp_server.py` 实际路径正确、`--repo` 指向含 `catalog.json` 与 `zips/` 的上游仓库；在终端先手动运行一次（Windows 把 `python3` 换成 `python` 或 `python.exe` 的完整路径）：
`python3 server/mcp_server.py --repo <仓库路径>`，不报错即可。然后重启 AI 客户端。

**想给新组件补缩略图？**
需要安装 Playwright 和 Chromium（`pip install playwright && playwright install chromium`）。先启动网页服务，再运行 `python tools/make_thumbs.py`（默认读取 `--repo` 同级的仓库，或用 `XIAXIA_REPO` 指定）。