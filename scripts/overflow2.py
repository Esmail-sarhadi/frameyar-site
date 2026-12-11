import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":390,"height":844})
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(500)
        suspects = [".chip-b", ".chip-c", ".chip-a", ".hero-bg", ".marquee", ".code-line", ".band-facts", ".hero-stage", ".proof"]
        for sel in suspects:
            sw = await pg.evaluate(f"""()=>{{
              const el=document.querySelector('{sel}');
              if(!el) return null;
              const d=el.style.display; el.style.display='none';
              const sw=document.documentElement.scrollWidth; el.style.display=d;
              return sw;
            }}""")
            print(sel, "->", sw)
        await b.close()
asyncio.run(main())
