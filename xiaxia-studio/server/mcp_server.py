#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""夏夏动效组件库 · MCP 服务（stdio，零依赖）

让 Claude Desktop / Cursor / Trae / VS Code 等支持 MCP 的 AI 工具，
直接搜索组件、读取说明与提示词、拉取可复制的源码。

所有数据从上游 xiaxia-motion-library 仓库动态读取
（catalog.json / notes / zips / source），不复制组件文件。
"""
import argparse
import html
import ipaddress
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from upstream import Library, TEXT_EXT  # noqa: E402

MAX_CODE_CHARS = 180000
CORE_TEXT_EXT = TEXT_EXT | {".txt", ".md"}

_LIB = None
_LIB_MTIME = None
WEB_ORIGIN = "http://127.0.0.1:8765"

# 中文/英文需求词 → 期数（用于搜索扩展；新期数也可按主题名/关键词直接搜索）
SYNONYMS = {
    "loading": 30, "load": 30, "loader": 30, "加载": 30,
    "button": 29, "按钮": 29,
    "counter": 38, "计数": 38, "计数器": 38,
    "refresh": 36, "下拉刷新": 36,
    "nav": 37, "导航": 37, "底部导航": 37,
    "like": 35, "点赞": 35,
    "clock": 31, "时钟": 31,
    "knob": 34, "旋钮": 34,
    "slider": 33, "滑块": 33, "滑杆": 7,
    "switch": 26, "开关": 26,
    "progress": 27, "进度条": 27,
    "volume": 28, "音量": 28,
    "keyboard": 22, "键盘": 22,
    "card": 23, "卡片": 23, "标签": 6,
    "particle": 2, "粒子": [2, 13], "烟花": 12,
    "cursor": 1, "光标": 1, "鼠标": 1, "指针": 1,
    "番茄钟": 4, "健身": 5, "打卡": 5, "通知": 8, "消息": 8,
    "像素": 24, "打斗": 24, "game": 24,
    "拟物": [10, 19], "冰蓝": 17, "黑白": 18, "极简": 18,
    "新拟物": 19, "新粗野主义": 20, "粗野": 20, "几何": 16,
    "弥散光": 21, "浮光": 32, "冰蓝拟物": 17,
    "AI工具": [14, 25], "工具": 25, "协作": 9,
}


def get_lib(repo=None):
    global _LIB, _LIB_MTIME
    if _LIB is None:
        _LIB = Library(repo)
        try:
            _LIB_MTIME = os.stat(_LIB.catalog_path).st_mtime_ns
        except OSError:
            _LIB_MTIME = None
        return _LIB
    if repo and os.path.realpath(repo) != _LIB.repo:
        _LIB = Library(repo)
        try:
            _LIB_MTIME = os.stat(_LIB.catalog_path).st_mtime_ns
        except OSError:
            _LIB_MTIME = None
        return _LIB
    try:
        mt = os.stat(_LIB.catalog_path).st_mtime_ns
    except OSError:
        return _LIB
    if mt != _LIB_MTIME:
        try:
            fresh = Library(_LIB.repo)
        except Exception:
            return _LIB
        _LIB = fresh
        _LIB_MTIME = mt
    return _LIB


def public(lib, x):
    return lib.public_item(x)


def tool_search(args):
    lib = get_lib()
    q = (args.get("query") or "").strip().lower()
    note = args.get("note")
    interactive_only = bool(args.get("interactive_only"))
    limit = args.get("limit") or 10
    try:
        limit = max(1, min(int(limit), 40))
    except Exception:
        limit = 10
    tokens = [t for t in q.split() if t]
    syn_notes = set()
    for t in tokens:
        v = SYNONYMS.get(t)
        if v is not None:
            syn_notes.update(v if isinstance(v, (list, tuple, set)) else [v])

    items = [lib.item(x["id"]) for x in lib.catalog]

    def score(x):
        if note is not None and str(x.get("note")) != str(note):
            return -1
        if interactive_only and not x.get("interaction"):
            return -1
        if not tokens:
            return 1
        name = (x.get("name") or "").lower()
        hay = " ".join([
            x.get("id", ""), name, x.get("theme", ""), "第%s期" % x.get("note"),
            "note%s" % x.get("note"), x.get("tools") or "", x.get("implementation") or "",
            "交互 可交互" if x.get("interaction") else "纯动画",
        ]).lower()
        s = 0
        for t in tokens:
            in_hay = t in hay
            in_syn = SYNONYMS.get(t) is not None and int(x.get("note", -1)) in syn_notes
            if not in_hay and not in_syn:
                return -1
            if in_hay and t in name:
                s += 5
            if in_hay and name.startswith(t):
                s += 3
            s += 1
            if in_syn and not in_hay:
                s += 4
        return s

    scored = [(score(x), i, x) for i, x in enumerate(items)]
    hits = [x for s, i, x in sorted(
        [(s, i, x) for s, i, x in scored if s >= 0], key=lambda z: (-z[0], z[1])
    )][:limit]
    return {"count": len(hits), "items": [public(lib, x) for x in hits]}


def tool_themes(_args):
    lib = get_lib()
    counts = {}
    for x in lib.catalog:
        n = int(x["note"])
        counts[n] = counts.get(n, 0) + 1
    themes = lib.themes()
    return {"themes": [
        {"note": t["note"], "theme": t["theme"], "count": counts.get(t["note"], 0)}
        for t in themes
    ]}


def tool_component(args):
    lib = get_lib()
    cid = args.get("id") or ""
    x = lib.item(cid)
    if not x:
        return {"error": "未找到组件：%s。请先用 search_components 搜索。" % cid}
    files = [f["path"] for f in lib.list_files(cid, include_vendor=False)]
    readme = lib.read_text(cid, "README.md") or ""
    prompt = (lib.read_text(cid, "提示词.txt") or "").strip()
    if not prompt:
        prompt = (lib.read_text(cid, "interactive/提示词.txt") or "").strip()
    return {
        "id": cid,
        "name": x["name"],
        "note": x["note"],
        "theme": x["theme"],
        "durationSeconds": x.get("durationSeconds"),
        "interaction": x.get("interaction"),
        "hasInteractive": x.get("hasInteractive"),
        "mainFile": x.get("mainFile") or "effect.js",
        "tools": x.get("tools"),
        "implementation": x.get("implementation"),
        "files": files,
        "hasVendorLibs": lib.has_vendor(cid),
        "prompt": prompt,
        "readme": readme[:6000],
        "usage": "调用 get_component_code(id='%s') 获取主源码；需要其他文件时传 file 参数。" % cid,
        "license": "MIT（夏夏的AI灵感 / xiaxia-motion-library）。使用时保留版权与许可声明；随包第三方库遵循各自许可。",
    }


def tool_code(args):
    lib = get_lib()
    cid = args.get("id") or ""
    x = lib.item(cid)
    if not x:
        return {"error": "未找到组件：%s。请先用 search_components 搜索。" % cid}
    files = [f["path"] for f in lib.list_files(cid, include_vendor=False)]
    rel = args.get("file") or x.get("mainFile") or "index.html"
    rel = rel.replace("\\", "/").lstrip("/")
    if rel not in files:
        return {"error": "文件 %s 不存在。可用文件：%s" % (rel, ", ".join(files[:30]))}
    content = lib.read_text(cid, rel)
    if content is None:
        return {"error": "该文件为二进制或无法读取：%s" % rel}
    truncated = False
    if len(content) > MAX_CODE_CHARS:
        content = content[:MAX_CODE_CHARS]
        truncated = True
    return {
        "id": cid,
        "name": x["name"],
        "file": rel,
        "size": len(content),
        "truncated": truncated,
        "license": "MIT · 夏夏的AI灵感 · 保留版权与许可声明",
        "hint": "把 content 直接复制到项目对应文件；组件目录内其他文件（如 style.css、player.js、vendor）可用 file 参数逐个读取，或到上游仓库 zips/%s.zip / 网页端下载整包。" % cid,
        "content": content,
    }


def tool_theme_components(args):
    lib = get_lib()
    lo, hi = lib.note_range()
    try:
        note = int(args.get("note"))
    except Exception:
        return {"error": "note 需要是 %d-%d 的整数" % (lo, hi)}
    items = [lib.public_item(x) for x in lib.catalog if int(x["note"]) == note]
    if not items:
        return {"error": "没有第 %s 期，当前期数范围 %d-%d" % (note, lo, hi)}
    return {"note": note, "theme": items[0]["theme"], "count": len(items), "items": items}


def tool_prompt(args):
    lib = get_lib()
    cid = args.get("id") or ""
    x = lib.item(cid)
    if not x:
        return {"error": "未找到组件：%s" % cid}
    prompt = (lib.read_text(cid, "提示词.txt") or "").strip()
    if not prompt:
        prompt = (lib.read_text(cid, "interactive/提示词.txt") or "").strip()
    if not prompt:
        return {"id": cid, "name": x["name"], "prompt": "", "note": "该组件包内没有单独的提示词.txt，可参考 README 的「复刻提示词」段落。"}
    return {"id": cid, "name": x["name"], "prompt": prompt}


def tool_bundle(args):
    lib = get_lib()
    cid = args.get("id") or ""
    x = lib.item(cid)
    if not x:
        return {"error": "未找到组件：%s" % cid}
    want = args.get("files")
    all_files = lib.list_files(cid, include_vendor=False)
    skip_names = {"LICENSE.txt", "README.md", "提示词.txt"}
    if want:
        wanted = set(want)
        chosen = [f for f in all_files if f["path"] in wanted]
    else:
        chosen = []
        for f in all_files:
            if f["path"] in skip_names or f["path"].startswith("interactive/"):
                continue
            if os.path.splitext(f["path"])[1].lower() in CORE_TEXT_EXT and f["size"] <= 400000:
                chosen.append(f)
        chosen.sort(key=lambda f: 0 if f["path"] == (x.get("mainFile") or "effect.js") else 1)
        chosen = chosen[:12]
    contents = {}
    total = 0
    skipped = []
    for f in chosen:
        if total > 450000:
            skipped.append({"path": f["path"], "reason": "total limit"})
            continue
        text = lib.read_text(cid, f["path"])
        if text is None:
            skipped.append({"path": f["path"], "reason": "binary or unreadable"})
            continue
        if len(text) > 200000:
            text = text[:200000]
            skipped.append({"path": f["path"], "reason": "truncated to 200k chars"})
        contents[f["path"]] = text
        total += len(text)
    return {
        "id": cid,
        "name": x["name"],
        "files": contents,
        "skipped": skipped,
        "hint": "files 里的每个键是包内相对路径，值是该文件完整源码；直接按路径写进项目即可。vendor 运行库与二进制素材未包含，可到上游仓库 zips/%s.zip 或网页端下载整包。" % cid,
        "license": "MIT · 夏夏的AI灵感 · 保留版权与许可声明",
    }


def tool_embed(args):
    lib = get_lib()
    cid = args.get("id") or ""
    x = lib.item(cid)
    if not x:
        return {"error": "未找到组件：%s" % cid}
    height = args.get("height", 640)
    if type(height) is not int or height < 1:
        return {"error": "嵌入高度必须是正整数"}
    interactive = bool(args.get("interactive"))
    entry = "interactive/index.html" if interactive and x.get("hasInteractive") else "index.html"
    url = "%s/components/%s/%s" % (WEB_ORIGIN, cid, entry)
    code = '<iframe src="%s" title="%s" loading="lazy" style="width:100%%;height:%spx;border:0"></iframe>' % (html.escape(url), html.escape(x["name"]), height)
    return {"id": cid, "name": x["name"], "url": url, "height": height, "embedCode": code}


TOOLS = [
    {
        "name": "search_components",
        "description": "搜索夏夏动效组件库（MIT 开源 UI 动效）。支持中文关键词（如 按钮、加载、粒子、时钟、底部导航）、期数 note 和只看可交互；支持中英文同义词（loading→加载、button→按钮、switch→开关）。先搜到组件 id，再用 get_component / get_component_code 取详情和源码。",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "中文/英文关键词，空格分隔多个词"},
                "note": {"type": "integer", "description": "期数（以 list_themes 返回的期数为准）"},
                "interactive_only": {"type": "boolean", "description": "只返回可交互组件"},
                "limit": {"type": "integer", "description": "返回条数，默认 10，最大 40"},
            },
        },
    },
    {
        "name": "list_themes",
        "description": "列出全部期数主题及每期组件数量（从上游 notes/ 与 catalog.json 动态读取）。",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "get_theme_components",
        "description": "列出某一期的全部组件（例如第 38 期=10种计数UI）。",
        "inputSchema": {
            "type": "object",
            "properties": {"note": {"type": "integer", "description": "期数（以 list_themes 返回的期数为准）"}},
            "required": ["note"],
        },
    },
    {
        "name": "get_component",
        "description": "获取单个组件的元信息、文件清单、README 说明、AI 复刻提示词与 MIT 许可说明。",
        "inputSchema": {
            "type": "object",
            "properties": {"id": {"type": "string", "description": "组件 id，如 38-count-roll"}},
            "required": ["id"],
        },
    },
    {
        "name": "get_component_prompt",
        "description": "只取组件的 AI 复刻/二创提示词，适合直接粘给 AI 重新实现或改配色改交互。",
        "inputSchema": {
            "type": "object",
            "properties": {"id": {"type": "string", "description": "组件 id"}},
            "required": ["id"],
        },
    },
    {
        "name": "get_component_code",
        "description": "读取组件单个源码文件内容（默认主源码 effect.js，可指定 index.html、style.css、interactive/index.html 等）。返回内容可直接复制到用户项目中使用。",
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "组件 id"},
                "file": {"type": "string", "description": "可选，包内相对路径；不传则返回主源码"},
            },
            "required": ["id"],
        },
    },
    {
        "name": "get_component_bundle",
        "description": "一次取回组件的全部核心源码（effect.js、index.html、settings.js、player.js、style.css 等，不含 vendor 和二进制），返回 {文件路径: 内容}，适合直接落地到项目。",
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "组件 id"},
                "files": {"type": "array", "items": {"type": "string"}, "description": "可选，指定要读取的文件路径列表"},
            },
            "required": ["id"],
        },
    },
    {
        "name": "get_embed_code",
        "description": "生成本地预览的 iframe 嵌入代码，使用时需保持本地展示窗口服务运行。",
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "组件 id"},
                "height": {"type": "integer", "minimum": 1, "description": "iframe 高度，默认 640"},
                "interactive": {"type": "boolean", "description": "是否使用互动版入口（若存在）"},
            },
            "required": ["id"],
        },
    },
]


def call_tool(name, args):
    args = args or {}
    if name == "search_components":
        return tool_search(args)
    if name == "list_themes":
        return tool_themes(args)
    if name == "get_component":
        return tool_component(args)
    if name == "get_component_code":
        return tool_code(args)
    if name == "get_theme_components":
        return tool_theme_components(args)
    if name == "get_component_prompt":
        return tool_prompt(args)
    if name == "get_component_bundle":
        return tool_bundle(args)
    if name == "get_embed_code":
        return tool_embed(args)
    return {"error": "未知工具：%s" % name}


def write_msg(obj):
    data = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    sys.stdout.buffer.write(data + b"\n")
    sys.stdout.buffer.flush()


def read_msg():
    """兼容换行分隔 JSON 与 Content-Length 两种 MCP stdio 帧格式。"""
    line = sys.stdin.buffer.readline()
    if line == b"":
        raise EOFError
    if line.lower().startswith(b"content-length:"):
        try:
            n = int(line.split(b":", 1)[1].strip())
        except Exception:
            return None
        while True:
            h = sys.stdin.buffer.readline()
            if h in (b"\r\n", b"\n", b""):
                break
        body = sys.stdin.buffer.read(n)
        try:
            return json.loads(body.decode("utf-8"))
        except Exception:
            return None
    line = line.strip()
    if not line:
        return read_msg()
    try:
        return json.loads(line.decode("utf-8"))
    except Exception:
        return None


def handle(req):
    if not isinstance(req, dict):
        return None
    method = req.get("method")
    rid = req.get("id")
    params = req.get("params") or {}
    is_notification = "id" not in req

    if method == "initialize":
        try:
            lib = get_lib()
            lo, hi = lib.note_range()
            summary = "%d 组 MIT 开源 UI 动效、%d 期主题（第 %d-%d 期，动态读取上游仓库）。" % (
                len(lib.catalog), len(lib.themes()), lo, hi)
        except Exception as e:  # noqa: BLE001
            summary = "动态读取上游仓库（%s）。" % e
        result = {
            "protocolVersion": params.get("protocolVersion") or "2024-11-05",
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": "xiaxia-motion-library", "version": "1.1.0"},
            "instructions": "夏夏动效组件库 MCP：%s用 search_components 找组件（支持中英文关键词与期数），用 get_theme_components 看某一期全部组件，用 get_component 看说明和提示词，用 get_component_code 取单个文件，用 get_component_bundle 一次取全部核心源码，用 get_embed_code 生成 iframe 嵌入代码。" % summary,
        }
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": result}
    if method in ("notifications/initialized", "initialized"):
        return None
    if method == "ping":
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": {}}
    if method == "tools/list":
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": {"tools": TOOLS}}
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments") or {}
        try:
            out = call_tool(name, args)
            text = json.dumps(out, ensure_ascii=False, indent=2)
            result = {"content": [{"type": "text", "text": text}], "isError": bool(out.get("error")) if isinstance(out, dict) else False}
        except Exception as e:  # noqa: BLE001
            result = {"content": [{"type": "text", "text": "工具执行失败：%s" % e}], "isError": True}
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": result}
    if method in ("resources/list",):
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": {"resources": []}}
    if method in ("prompts/list",):
        return None if is_notification else {"jsonrpc": "2.0", "id": rid, "result": {"prompts": []}}
    if is_notification:
        return None
    return {"jsonrpc": "2.0", "id": rid, "error": {"code": -32601, "message": "Method not found: %s" % method}}


def main():
    global WEB_ORIGIN
    ap = argparse.ArgumentParser(description="夏夏动效组件库 MCP 服务（stdio）")
    ap.add_argument("--repo", default=None, help="xiaxia-motion-library 仓库根目录（含 catalog.json 与 zips/）")
    ap.add_argument("--web-host", type=ipaddress.IPv4Address, default="127.0.0.1", help="本地展示窗口的 IPv4 地址")
    ap.add_argument("--web-port", type=int, default=8765, help="本地展示窗口端口")
    args = ap.parse_args()
    if not 1 <= args.web_port <= 65535:
        ap.error("--web-port 必须介于 1 和 65535 之间")
    WEB_ORIGIN = "http://%s:%d" % (args.web_host, args.web_port)
    try:
        get_lib(args.repo)
    except Exception as e:  # noqa: BLE001
        sys.stderr.write("MCP 启动失败：%s\n" % e)
        sys.exit(2)
    while True:
        try:
            msg = read_msg()
        except EOFError:
            break
        except KeyboardInterrupt:
            break
        if msg is None:
            continue
        try:
            resp = handle(msg)
        except Exception as e:  # noqa: BLE001
            data = msg if isinstance(msg, dict) else {}
            resp = {"jsonrpc": "2.0", "id": data.get("id"), "error": {"code": -32603, "message": str(e)}}
        if resp is not None:
            write_msg(resp)


if __name__ == "__main__":
    main()