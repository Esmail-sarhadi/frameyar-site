import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        reqs = []
        pg.on("requestfailed", lambda r: reqs.append(("FAIL", r.url[-80:], r.failure)))
        pg.on("response", lambda r: reqs.append((r.status, r.url[-80:], None)) if r.status >= 400 else None)
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.add_style_tag(content="""
          .reveal{opacity:1 !important; transform:none !important;}
        """)
        await pg.wait_for_timeout(800)
        n = await pg.evaluate("()=>[...document.querySelectorAll('.tour-shot, .hero-shot, .teaser-frame img')].map(i=>({src:i.src.split('/').slice(-3).join('/'), w:i.naturalWidth, h:i.naturalHeight, cls:i.className}))")
        for x in n: print(x)
        print("bad:", reqs[:6])
        await b.close()
asyncio.run(main())
