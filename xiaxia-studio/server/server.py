#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""夏夏动效组件库 · 本地展示窗口服务
仅使用 Python 标准库，默认监听 127.0.0.1:8765。

组件、目录、说明和提示词直接从上游 xiaxia-motion-library 仓库读取
（catalog.json / notes / zips / source），不复制组件文件。
"""
import argparse
import json
import mimetypes
import os
import shutil
import sys
import threading
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB_DIR = os.path.join(ROOT, "web")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from upstream import Library, TEXT_EXT, _normalize_rel  # noqa: E402

MAX_TEXT_BYTES = 16 * 1024 * 1024
PREVIEW_CHARS = 120000
FULL_TEXT_LIMIT = 360000
MIME = {
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".cjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ttf": "font/ttf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".wasm": "application/wasm",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
}

LIB = None
LIB_MTIME = None
LIB_LOCK = threading.Lock()
_OVERRIDES = {}  # (component_id, rel_path) -> 在线编辑后的临时源码（仅内存，重启即还原）


def current_lib():
    """Return the Library, hot-reloading it when upstream catalog.json changes."""
    global LIB, LIB_MTIME
    if LIB is None:
        return None
    try:
        mt = os.stat(LIB.catalog_path).st_mtime_ns
    except OSError:
        return LIB
    if mt != LIB_MTIME:
        with LIB_LOCK:
            try:
                mt2 = os.stat(LIB.catalog_path).st_mtime_ns
            except OSError:
                return LIB
            if mt2 != LIB_MTIME:
                try:
                    fresh = Library(LIB.repo)
                except Exception:
                    return LIB
                LIB = fresh
                LIB_MTIME = mt2
                sys.stderr.write("检测到上游 catalog.json 更新，已重新加载：%d 组 · %d 期\n" % (
                    len(LIB.catalog), len(LIB.themes())))
    return LIB


def safe_join(base, rel):
    rel = rel.replace("\\", "/").lstrip("/")
    full = os.path.realpath(os.path.join(base, rel))
    base_real = os.path.realpath(base)
    if full != base_real and not full.startswith(base_real + os.sep):
        return None
    return full


def mcp_python_command():
    """Use the exact interpreter running the studio (works on Windows / macOS / Linux).

    A bare `python` command often does not exist on macOS or in GUI apps whose
    PATH differs from the shell, so the generated MCP config must use the full
    interpreter path.
    """
    if sys.executable:
        return os.path.abspath(sys.executable)
    for name in ("python3", "python"):
        found = shutil.which(name)
        if found:
            return found
    return "python3"


def component_extra(lib, cid):
    item = dict(lib.item(cid))
    item.pop("files", None)
    item["files"] = lib.list_files(cid, include_vendor=False)
    item["hasVendor"] = lib.has_vendor(cid)
    readme = lib.read_text(cid, "README.md") or ""
    prompt = (lib.read_text(cid, "提示词.txt") or "").strip()
    if not prompt:
        prompt = (lib.read_text(cid, "interactive/提示词.txt") or "").strip()
    summary = ""
    for block in readme.split("\n\n"):
        s = block.strip()
        if not s or s.startswith("#") or s.startswith(">"):
            continue
        summary = s
        break
    item["readme"] = readme
    item["prompt"] = prompt
    item["summary"] = summary
    item["overrides"] = sorted(p for (c, p) in _OVERRIDES.keys() if c == cid)
    return item


class Handler(BaseHTTPRequestHandler):
    server_version = "XiaxiaStudio/1.1"

    def log_message(self, fmt, *args):
        if os.environ.get("XIAXIA_VERBOSE"):
            sys.stderr.write("[%s] %s\n" % (self.log_date_time_string(), fmt % args))

    # ---------- helpers ----------
    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_text(self, text, status=200, ctype="text/plain; charset=utf-8"):
        body = text.encode("utf-8", errors="replace")
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_bytes(self, data, rel):
        ext = os.path.splitext(rel)[1].lower()
        ctype = MIME.get(ext) or mimetypes.guess_type(rel)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def send_file(self, path):
        if not os.path.isfile(path):
            self.send_text("Not Found", 404)
            return
        size = os.path.getsize(path)
        ext = os.path.splitext(path)[1].lower()
        ctype = MIME.get(ext) or mimetypes.guess_type(path)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(size))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        try:
            with open(path, "rb") as f:
                while True:
                    chunk = f.read(64 * 1024)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    # ---------- routes ----------
    def do_POST(self):
        current_lib()
        parsed = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(parsed.path)
        if path != "/api/override":
            return self.send_json({"error": "not found"}, 404)
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length > 3 * 1024 * 1024:
                return self.send_json({"error": "payload too large"}, 413)
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return self.send_json({"error": "bad json"}, 400)
        cid = body.get("id") or ""
        rel = _normalize_rel(body.get("path") or "")
        if cid not in LIB.by_id:
            return self.send_json({"error": "component not found"}, 404)
        if not rel or not LIB.has_file(cid, rel):
            return self.send_json({"error": "file not found"}, 404)
        if os.path.splitext(rel)[1].lower() not in TEXT_EXT:
            return self.send_json({"error": "only text files can be edited"}, 415)
        key = (cid, rel)
        if body.get("reset"):
            _OVERRIDES.pop(key, None)
            return self.send_json({"ok": True, "reset": True})
        content = body.get("content")
        if not isinstance(content, str):
            return self.send_json({"error": "content must be string"}, 400)
        if len(content) > 2 * 1024 * 1024:
            return self.send_json({"error": "content too large"}, 413)
        _OVERRIDES[key] = content
        return self.send_json({"ok": True, "overridden": True, "bytes": len(content.encode("utf-8"))})

    def do_GET(self):
        current_lib()
        parsed = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(parsed.path)
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            return self.send_json({
                "ok": True,
                "components": len(LIB.catalog),
                "themes": len(LIB.themes()),
                "source": "upstream",
                "repo": LIB.repo,
            })

        if path == "/api/mcp-info":
            mcp_path = os.path.join(ROOT, "server", "mcp_server.py")
            try:
                import mcp_server  # noqa: E402
                tools = [{"name": t["name"], "description": t["description"]} for t in mcp_server.TOOLS]
            except Exception:
                tools = []
            # 从真实监听地址生成配置，换端口后嵌入预览也指向同一台服务。
            lib = LIB
            host, port = self.server.server_address[:2]
            if host == "0.0.0.0":
                host = "127.0.0.1"
            args = [mcp_path, "--repo", lib.repo, "--web-host", host, "--web-port", str(port)]
            python_cmd = mcp_python_command()
            config = {
                "mcpServers": {
                    "xiaxia-motion-library": {
                        "command": python_cmd,
                        "args": args,
                    }
                }
            }
            # 期数、名称、标识和主文件取自同一个组件，更新目录后不会串期。
            latest = max(lib.catalog, key=lambda row: int(row["note"]), default=None)
            example = "列出组件库的全部主题，再帮我挑一个组件。"
            if latest:
                item = lib.item(latest["id"])
                example = "找到第 %s 期的「%s」，给我 %s 的 %s 源码和提示词。" % (
                    item["note"], item["name"], item["id"], item.get("mainFile") or "index.html")
            return self.send_json({
                "name": "xiaxia-motion-library",
                "command": python_cmd,
                "interpreter": python_cmd,
                "platform": sys.platform,
                "args": args,
                "mcpPath": mcp_path,
                "repo": lib.repo,
                "config": config,
                "configText": json.dumps(config, ensure_ascii=False, indent=2),
                "tools": tools,
                "examples": [
                    "用 xiaxia 组件库找一个「按钮」动效，把源码发我，改成青绿色圆角。",
                    example,
                    "从组件库找 3 个可交互的加载动效，对比后选一个给我。",
                ],
            })

        if path == "/api/catalog":
            return self.send_json({
                "count": len(LIB.catalog),
                "themes": LIB.themes(),
                "items": LIB.public_catalog(),
            })

        if path.startswith("/api/component/"):
            cid = path[len("/api/component/"):]
            if cid not in LIB.by_id:
                return self.send_json({"error": "component not found"}, 404)
            return self.send_json(component_extra(LIB, cid))

        if path.startswith("/api/download/"):
            cid = path[len("/api/download/"):]
            if cid not in LIB.by_id:
                return self.send_json({"error": "component not found"}, 404)
            zpath = LIB.zip_path(cid)
            if not zpath:
                return self.send_json({"error": "upstream zip not found: zips/%s.zip" % cid}, 404)
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Content-Disposition", 'attachment; filename="%s.zip"' % cid.replace('"', ""))
            self.send_header("Content-Length", str(os.path.getsize(zpath)))
            self.end_headers()
            try:
                with open(zpath, "rb") as f:
                    shutil.copyfileobj(f, self.wfile, 64 * 1024)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass
            return

        if path == "/api/file":
            cid = (qs.get("id") or [""])[0]
            rel = _normalize_rel((qs.get("path") or [""])[0])
            if cid not in LIB.by_id:
                return self.send_json({"error": "component not found"}, 404)
            if not rel or not LIB.has_file(cid, rel):
                return self.send_json({"error": "file not found"}, 404)
            size = LIB.file_size(cid, rel) or 0
            ext = os.path.splitext(rel)[1].lower()
            if ext not in TEXT_EXT:
                return self.send_json({"error": "binary file", "binary": True, "size": size}, 415)
            if size > MAX_TEXT_BYTES:
                return self.send_json({
                    "path": rel, "size": size, "truncated": True,
                    "content": "", "error": "file too large to preview",
                })
            ov = _OVERRIDES.get((cid, rel))
            raw = (qs.get("raw") or ["0"])[0] == "1"
            if ov is not None:
                if raw:
                    return self.send_text(ov)
                return self.send_json({
                    "path": rel, "size": len(ov.encode("utf-8")),
                    "truncated": False, "content": ov, "overridden": True,
                })
            data = LIB.read_bytes(cid, rel)
            if data is None:
                return self.send_json({"error": "file not found"}, 404)
            content = data.decode("utf-8", errors="replace")
            if raw:
                return self.send_text(content)
            truncated = False
            if size > FULL_TEXT_LIMIT:
                content = content[:PREVIEW_CHARS]
                truncated = True
            return self.send_json({
                "path": rel, "size": size, "truncated": truncated,
                "content": content, "overridden": False,
            })

        # static: web
        if path == "/" or path == "/index.html":
            return self.send_file(os.path.join(WEB_DIR, "index.html"))
        if path.startswith("/web/"):
            full = safe_join(WEB_DIR, path[len("/web/"):])
            if not full:
                return self.send_text("Bad Request", 400)
            return self.send_file(full)

        if path.startswith("/thumbs/"):
            full = safe_join(os.path.join(ROOT, "thumbs"), path[len("/thumbs/"):])
            if not full:
                return self.send_text("Bad Request", 400)
            return self.send_file(full)

        # components served straight out of the upstream zip
        if path.startswith("/components/"):
            tail = path[len("/components/"):]
            if "/" not in tail:
                return self.send_text("Not Found", 404)
            cid, rel_raw = tail.split("/", 1)
            if cid not in LIB.by_id:
                return self.send_text("Not Found", 404)
            want_dir = rel_raw.endswith("/")
            rel = _normalize_rel(rel_raw)
            if rel is None:
                return self.send_text("Bad Request", 400)
            candidates = []
            if rel and LIB.has_file(cid, rel):
                candidates.append(rel)
            if not rel:
                candidates.extend(["index.html", "interactive/index.html"])
            elif want_dir or not candidates:
                candidates.append((rel + "/index.html") if rel else "index.html")
                if rel == "interactive":
                    candidates.append("interactive/index.html")
            chosen = None
            for cand in candidates:
                cand = _normalize_rel(cand)
                if cand and LIB.has_file(cid, cand):
                    chosen = cand
                    break
            if not chosen:
                return self.send_text("Not Found", 404)
            ov = _OVERRIDES.get((cid, chosen))
            if ov is not None:
                ctype = MIME.get(os.path.splitext(chosen)[1].lower()) or "text/plain; charset=utf-8"
                return self.send_text(ov, 200, ctype)
            data = LIB.read_bytes(cid, chosen)
            if data is None:
                return self.send_text("Not Found", 404)
            return self.send_bytes(data, chosen)

        return self.send_text("Not Found", 404)


def main():
    global LIB, LIB_MTIME
    ap = argparse.ArgumentParser(description="夏夏动效组件库本地展示窗口")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--repo", default=None, help="xiaxia-motion-library 仓库根目录（含 catalog.json 与 zips/）")
    ap.add_argument("--no-open", action="store_true")
    args = ap.parse_args()

    try:
        LIB = Library(args.repo)
        LIB_MTIME = os.stat(LIB.catalog_path).st_mtime_ns
    except Exception as e:
        print("启动失败：%s" % e, file=sys.stderr)
        sys.exit(2)

    httpd = ThreadingHTTPServer((args.host, args.port), Handler)
    url = "http://%s:%d/" % (args.host, httpd.server_port)
    print("夏夏动效组件库已启动：%s" % url)
    print("上游仓库：%s（%d 组 · %d 期，直接读取 catalog.json / notes / zips，不复制组件）" % (
        LIB.repo, len(LIB.catalog), len(LIB.themes())))
    print("按 Ctrl+C 结束。")
    if not args.no_open:
        try:
            import webbrowser
            webbrowser.open(url)
        except Exception:
            pass
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")


if __name__ == "__main__":
    main()