import asyncio
from playwright.async_api import async_playwright

SECTIONS = ["#why", "#features", "#how", ".tour-teaser", "#templates", "#open", "#join"]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.add_init_script("try{localStorage.setItem('frameyar-site-lang','fa')}catch(e){}")
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(800)
        # kill smooth scroll, then step through
        await pg.evaluate("()=>{document.documentElement.style.scrollBehavior='auto'}")
        for sel in SECTIONS:
            await pg.eval_on_selector(sel, "el=>el.scrollIntoView({block:'start'})")
            await pg.wait_for_timeout(1200)
            vis = await pg.evaluate(f"""()=>{{
              const el=document.querySelector('{sel}');
              const reveals=[...el.querySelectorAll('.reveal')];
              return {{id:'{sel}', inCount:reveals.filter(r=>r.classList.contains('is-in')).length, total:reveals.length}};
            }}""")
            print(vis)
            await pg.screenshot(path=f"shots/sec-{sel.strip('#.')}.png")
        await b.close()
asyncio.run(main())
