import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.add_init_script("try{localStorage.setItem('frameyar-site-lang','fa')}catch(e){}")
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(800)
        await pg.click(".hero .btn-primary")
        await pg.wait_for_timeout(800)
        print("buttons:", await pg.evaluate("()=>[...document.querySelectorAll('.tour-btn')].map(b=>({t:b.textContent,cls:b.className,dis:b.disabled}))"))
        await pg.click(".tour-btn.solid")
        await pg.wait_for_timeout(300)
        print("after 1 click:", await pg.evaluate("()=>document.querySelector('.tour-count')?.textContent"))
        await pg.click(".tour-btn.solid")
        await pg.wait_for_timeout(300)
        print("after 2 clicks:", await pg.evaluate("()=>document.querySelector('.tour-count')?.textContent"))
        # is scroll-locking page? try evaluate click
        await pg.evaluate("()=>document.querySelector('.tour-btn.solid').click()")
        await pg.wait_for_timeout(300)
        print("after eval click:", await pg.evaluate("()=>document.querySelector('.tour-count')?.textContent"))
        await b.close()
asyncio.run(main())
