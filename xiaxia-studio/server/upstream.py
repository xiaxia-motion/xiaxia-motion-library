#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Read the xiaxia-motion-library repository directly (catalog.json / notes / zips / source).

No component files are copied into xiaxia-studio: every request resolves against
the upstream repository checkout, so adding a new note/video/component upstream is
picked up automatically on the next start (or catalog request).
"""
import json
import os
import re
import zipfile

TEXT_EXT = {
    ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".html", ".htm", ".css",
    ".json", ".md", ".txt", ".svg", ".xml", ".py", ".cpp", ".hpp", ".h",
    ".c", ".glsl", ".frag", ".vert", ".toml", ".yml", ".yaml", ".csv",
}

STUDIO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_STUDIO_ROOT = STUDIO_ROOT


def _clean_zip_name(name):
    return name.replace("\\", "/").lstrip("./")


def _normalize_rel(rel):
    rel = (rel or "").replace("\\", "/")
    rel = re.sub(r"/+", "/", rel).strip()
    if rel.startswith("/"):
        rel = rel.lstrip("/")
    parts = [p for p in rel.split("/") if p not in ("", ".")]
    if any(p == ".." for p in parts):
        return None
    return "/".join(parts)


def resolve_repo_root(explicit=None, studio_root=None):
    """Find the xiaxia-motion-library checkout containing catalog.json and zips/."""
    studio_root = os.path.abspath(studio_root or STUDIO_ROOT)
    candidates = []
    if explicit:
        candidates.append(explicit)
    env = os.environ.get("XIAXIA_REPO")
    if env:
        candidates.append(env)
    candidates.append(os.getcwd())
    candidates.append(os.path.dirname(studio_root))
    candidates.append(studio_root)
    candidates.append(os.path.join(os.path.dirname(studio_root), "xiaxia-motion-library"))
    seen = set()
    for cand in candidates:
        full = os.path.realpath(os.path.abspath(os.path.expanduser(cand)))
        if full in seen:
            continue
        seen.add(full)
        if os.path.isfile(os.path.join(full, "catalog.json")) and os.path.isdir(os.path.join(full, "zips")):
            return full
    raise RuntimeError(
        "找不到上游仓库：需要包含 catalog.json 和 zips/ 的 xiaxia-motion-library 目录。\n"
        "请把 xiaxia-studio 放在仓库根目录下运行，或设置环境变量 XIAXIA_REPO / 传 --repo <仓库路径>。\n"
        "已尝试：\n  " + "\n  ".join(candidates)
    )


class Package:
    """Metadata for one component package (backed by an upstream zip on demand)."""

    def __init__(self, cid, zip_path=None, source_path=None):
        self.id = cid
        self.zip_path = zip_path if zip_path and os.path.isfile(zip_path) else None
        self.source_path = source_path if source_path and os.path.isfile(source_path) else None
        self.zip_prefix = ""
        self.entries = {}   # logical rel path -> actual zip member name
        self.files = {}     # logical rel path -> size
        self.from_fallback = False
        if self.zip_path:
            try:
                with zipfile.ZipFile(self.zip_path) as z:
                    pairs = []
                    for info in z.infolist():
                        if info.is_dir():
                            continue
                        raw = _clean_zip_name(info.filename)
                        if not raw or "__MACOSX/" in raw or raw.endswith("/.DS_Store") or raw == ".DS_Store":
                            continue
                        pairs.append((raw, info.file_size, info.filename))
                    prefix = ""
                    if pairs and all("/" in raw for raw, _, _ in pairs):
                        firsts = {raw.split("/", 1)[0] for raw, _, _ in pairs}
                        if len(firsts) == 1:
                            prefix = next(iter(firsts)) + "/"
                    self.zip_prefix = prefix
                    for raw, size, member in pairs:
                        rel = raw[len(prefix):] if prefix else raw
                        rel = _normalize_rel(rel)
                        if not rel:
                            continue
                        self.entries[rel] = member
                        self.files[rel] = size
            except (zipfile.BadZipFile, OSError):
                self.zip_path = None
                self.entries = {}
                self.files = {}
        if not self.files and self.source_path:
            self.from_fallback = True
            self.files["effect.js"] = os.path.getsize(self.source_path)
            self.entries["effect.js"] = "__source__"

    @property
    def exists(self):
        return bool(self.files)

    def has(self, rel):
        rel = _normalize_rel(rel)
        return bool(rel and rel in self.files)

    def read_bytes(self, rel):
        rel = _normalize_rel(rel)
        if not rel or rel not in self.files:
            return None
        if self.entries.get(rel) == "__source__" and self.source_path:
            try:
                with open(self.source_path, "rb") as f:
                    return f.read()
            except OSError:
                return None
        if not self.zip_path:
            return None
        member = self.entries.get(rel)
        if not member:
            return None
        try:
            with zipfile.ZipFile(self.zip_path) as z:
                return z.read(member)
        except (KeyError, zipfile.BadZipFile, OSError):
            return None

    def read_text(self, rel):
        if os.path.splitext(rel or "")[1].lower() not in TEXT_EXT:
            return None
        data = self.read_bytes(rel)
        if data is None:
            return None
        return data.decode("utf-8", errors="replace")


class Library:
    """Dynamic view over an upstream xiaxia-motion-library checkout."""

    def __init__(self, repo_root=None, studio_root=None):
        self.studio_root = os.path.abspath(studio_root or STUDIO_ROOT)
        self.repo = resolve_repo_root(repo_root, self.studio_root)
        self.catalog_path = os.path.join(self.repo, "catalog.json")
        with open(self.catalog_path, encoding="utf-8") as f:
            raw = json.load(f)
        if isinstance(raw, dict):
            raw = raw.get("items") or raw.get("components") or []
        self.catalog = [x for x in raw if isinstance(x, dict) and x.get("id")]
        self.by_id = {x["id"]: x for x in self.catalog}
        self._theme_cache = {}
        self._packages = {}
        self._enriched = {}
        self._load_packages()

    # ---------- metadata ----------
    def _note_theme(self, note):
        note = int(note)
        if note in self._theme_cache:
            return self._theme_cache[note]
        theme = "第 %d 期" % note
        for rel in ("notes/note-%02d.md" % note, "notes/note-%d.md" % note):
            fp = os.path.join(self.repo, *rel.split("/"))
            if not os.path.isfile(fp):
                continue
            try:
                with open(fp, encoding="utf-8", errors="replace") as f:
                    for line in f:
                        s = line.strip()
                        if s.startswith("# "):
                            theme = s[2:].strip() or theme
                            break
            except OSError:
                pass
            break
        self._theme_cache[note] = theme
        return theme

    def _source_path(self, x):
        rel = x.get("onlineSource") or ("source/%s.js" % x["id"])
        rel = _normalize_rel(rel)
        if not rel:
            return None
        fp = os.path.realpath(os.path.join(self.repo, *rel.split("/")))
        base = os.path.realpath(self.repo)
        if fp != base and not fp.startswith(base + os.sep):
            return None
        return fp

    def _zip_path(self, x):
        rel = x.get("zip") or ("zips/%s.zip" % x["id"])
        rel = _normalize_rel(rel)
        if not rel:
            return None
        fp = os.path.realpath(os.path.join(self.repo, *rel.split("/")))
        base = os.path.realpath(self.repo)
        if fp != base and not fp.startswith(base + os.sep):
            return None
        return fp

    def _load_packages(self):
        for x in self.catalog:
            cid = x["id"]
            pkg = Package(cid, self._zip_path(x), self._source_path(x))
            self._packages[cid] = pkg
            files = pkg.files
            main = "effect.js" if "effect.js" in files else ""
            if not main:
                src_name = os.path.basename(x.get("sourceFile") or "")
                if src_name and src_name in files:
                    main = src_name
            if not main:
                for cand in sorted(files):
                    if cand.endswith((".js", ".html", ".htm")):
                        main = cand
                        break
            if not main and files:
                main = sorted(files)[0]
            if not main:
                main = "index.html"
            has_prompt = ("提示词.txt" in files) or ("interactive/提示词.txt" in files)
            has_interactive = bool(x.get("hasInteractiveSubpage")) or ("interactive/index.html" in files)
            item = dict(x)
            item["theme"] = self._note_theme(x.get("note", 0))
            item["mainFile"] = main
            item["hasPrompt"] = has_prompt
            item["hasInteractive"] = has_interactive
            item["totalBytes"] = sum(files.values())
            self._enriched[cid] = item

    def item(self, cid):
        return self._enriched.get(cid)

    def package(self, cid):
        return self._packages.get(cid)

    def public_item(self, x):
        cid = x["id"] if isinstance(x, dict) else x
        it = self._enriched.get(cid) or {}
        return {k: it.get(k) for k in (
            "id", "name", "note", "theme", "interaction", "durationSeconds",
            "tools", "implementation", "mainFile", "hasInteractive", "hasPrompt",
            "totalBytes",
        )}

    def public_catalog(self):
        return [self.public_item(x) for x in self._enriched.values()]

    def themes(self):
        seen = {}
        for x in self.catalog:
            it = self._enriched[x["id"]]
            seen[(int(x["note"]), it["theme"])] = True
        return [{"note": n, "theme": t} for n, t in sorted(seen)]

    def note_range(self):
        notes = [int(x["note"]) for x in self.catalog if str(x.get("note", "")).strip().isdigit()]
        return (min(notes), max(notes)) if notes else (0, 0)

    # ---------- files / preview ----------
    def list_files(self, cid, include_vendor=False):
        pkg = self._packages.get(cid)
        if not pkg:
            return []
        out = []
        for rel in sorted(pkg.files):
            if not include_vendor and rel.startswith("vendor/"):
                continue
            out.append({"path": rel, "size": pkg.files[rel]})
        return out

    def has_file(self, cid, rel):
        pkg = self._packages.get(cid)
        return bool(pkg and pkg.has(rel))

    def read_text(self, cid, rel):
        pkg = self._packages.get(cid)
        if not pkg:
            return None
        return pkg.read_text(rel)

    def read_bytes(self, cid, rel):
        pkg = self._packages.get(cid)
        if not pkg:
            return None
        return pkg.read_bytes(rel)

    def file_size(self, cid, rel):
        pkg = self._packages.get(cid)
        if not pkg:
            return None
        rel = _normalize_rel(rel)
        return pkg.files.get(rel) if rel else None

    def has_vendor(self, cid):
        pkg = self._packages.get(cid)
        return bool(pkg and any(p.startswith("vendor/") for p in pkg.files))

    def zip_path(self, cid):
        pkg = self._packages.get(cid)
        return pkg.zip_path if pkg and pkg.zip_path else None