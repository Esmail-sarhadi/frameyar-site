import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1440,"height":900})
        errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('frameyar-site-lang','fa')}catch(e){}")
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(800)
        # scroll_all replica
        await pg.evaluate("""async () => {
          const h = document.body.scrollHeight;
          for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise(r=>setTimeout(r,60)); }
          window.scrollTo(0, 0);
          await new Promise(r=>setTimeout(r,400));
        }""")
        await pg.click(".hero .btn-primary")
        await pg.wait_for_timeout(1000)
        print("open count:", await pg.evaluate("()=>document.querySelector('.tour-count')?.textContent"))
        for i in range(3):
            await pg.click(".tour-btn.solid")
            await pg.wait_for_timeout(150)
            print("click", i, "->", await pg.evaluate("()=>document.querySelector('.tour-count')?.textContent"))
        print("errs:", errs[:3])
        await b.close()
asyncio.run(main())
