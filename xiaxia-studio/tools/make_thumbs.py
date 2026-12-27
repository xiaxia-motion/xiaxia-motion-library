#!/usr/bin/env python3
"""批量生成组件缩略图（可选工具）：python tools/make_thumbs.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THUMBS = os.path.join(ROOT, "thumbs")
CONC = int(os.environ.get("THUMB_CONC", "4"))
sys.path.insert(0, os.path.join(ROOT, "server"))
from upstream import Library  # noqa: E402

async def shot(ctx, item, base):
    cid = item["id"]
    out = os.path.join(THUMBS, cid + ".jpg")
    if os.path.exists(out) and os.path.getsize(out) > 1000:
        return True
    page = await ctx.new_page()
    try:
        await page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith("data:") or route.request.url.startswith("blob:") else route.abort())
        await page.goto(base + "components/" + cid + "/index.html", wait_until="load", timeout=20000)
        await page.wait_for_timeout(1100)
        clip = None
        try:
            box = await page.locator("#stage").first.bounding_box(timeout=500)
            if box and box["width"] > 80 and box["height"] > 60:
                clip = {"x": max(box["x"], 0), "y": max(box["y"], 0),
                        "width": min(box["width"], 640), "height": min(box["height"], 480)}
        except Exception:
            pass
        await page.screenshot(path=out, type="jpeg", quality=72, clip=clip) if clip else await page.screenshot(path=out, type="jpeg", quality=72)
        return True
    except Exception as e:
        print("FAIL", cid, str(e)[:120], flush=True)
        return False
    finally:
        await page.close()

async def main():
    lib = Library()
    cat = lib.public_catalog()
    base = os.environ.get("THUMB_BASE", "http://127.0.0.1:8765/")
    sem = asyncio.Semaphore(CONC)
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get("CHROME_BIN", "/usr/local/bin/chromium"), args=[
            "--no-sandbox", "--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader",
            "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required", "--mute-audio"
        ])
        ctx = await browser.new_context(viewport={"width": 640, "height": 480}, device_scale_factor=1)
        async def run(it):
            async with sem:
                ok = await shot(ctx, it, base)
                if ok: print("OK", it["id"], flush=True)
                return ok
        results = await asyncio.gather(*(run(x) for x in cat))
        await browser.close()
    print("DONE", sum(results), "/", len(results))

if __name__ == "__main__":
    asyncio.run(main())
