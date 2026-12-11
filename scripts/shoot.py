"""Screenshot verification for the Frameyar React site."""
import asyncio, json
from playwright.async_api import async_playwright

BASE = "http://localhost:5410"
OUT = "shots"

# step ids in tour order, from the same tour.json the site ships
import json as _json
with open("src/tour.json", encoding="utf-8") as _f:
    STEP_IDS = [s["id"] for s in _json.load(_f)["steps"]]


async def scroll_all(page):
    """Scroll through the page so IntersectionObserver reveals fire."""
    await page.evaluate(
        """async () => {
          document.documentElement.style.scrollBehavior = 'auto';
          const h = document.body.scrollHeight;
          for (let y = 0; y < h; y += 450) {
            window.scrollTo(0, y);
            await new Promise(r => setTimeout(r, 110));
          }
          window.scrollTo(0, 0);
          await new Promise(r => setTimeout(r, 600));
        }"""
    )
    await page.wait_for_timeout(400)


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()

        # ---------- FA desktop full page ----------
        page = await browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        errs, bad = [], []
        page.on("pageerror", lambda e: errs.append(str(e)[:200]))
        page.on("response", lambda r: bad.append((r.status, r.url[-70:])) if r.status >= 400 else None)
        await page.add_init_script("try{localStorage.setItem('frameyar-site-lang','fa')}catch(e){}")
        await page.goto(BASE, wait_until="networkidle", timeout=60000)
        await page.wait_for_timeout(1200)
        await scroll_all(page)
        info = await page.evaluate(
            """()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,
               h1:document.querySelector('h1')?.innerText.replace(/\\s+/g,' ').slice(0,80),
               overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth})"""
        )
        print("FA:", json.dumps(info, ensure_ascii=False))
        await page.screenshot(path=f"{OUT}/fa-desktop-full.png", full_page=True)

        # ---------- tour steps ----------
        async def tour_goto(idx, name, settle=1400):
            cur = await page.evaluate(
                """()=>{
                  const src=document.querySelector('.tour-shot')?.src||'';
                  const m=src.match(/shots\\/(fa|en)\\/([\\w-]+)\\.png$/);
                  return m ? m[2] : STEP_IDS[0];
                }"""
            )
            cur_idx = STEP_IDS.index(cur)
            while cur_idx < idx:
                await page.click(".tour-btn.solid")
                await page.wait_for_timeout(80)
                cur_idx += 1
            await page.wait_for_timeout(settle)
            st = await page.evaluate(
                """()=>({title:document.querySelector('.tour-title')?.textContent,
                   count:document.querySelector('.tour-count')?.textContent,
                   zoomed:document.querySelector('.tour-shot')?.classList.contains('is-zoomed')||false,
                   shot:document.querySelector('.tour-shot')?.src.split('/').slice(-3).join('/')})"""
            )
            print(f"TOUR[{idx}]:", json.dumps(st, ensure_ascii=False))
            await page.screenshot(path=f"{OUT}/{name}")

        await page.click(".hero .btn-primary")
        await page.wait_for_timeout(1100)
        await tour_goto(0, "fa-tour-step0.png", settle=800)
        await tour_goto(2, "fa-tour-step-project.png")
        await tour_goto(17, "fa-tour-step-timeline.png")
        await tour_goto(19, "fa-tour-step-design.png")

        await page.keyboard.press("Escape")
        await page.wait_for_timeout(500)
        closed = await page.evaluate("()=>!document.querySelector('.tour-overlay')")
        print("ESC closed:", closed)

        # ---------- EN desktop ----------
        page2 = await browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        await page2.add_init_script("try{localStorage.setItem('frameyar-site-lang','en')}catch(e){}")
        await page2.goto(BASE, wait_until="networkidle", timeout=60000)
        await page2.wait_for_timeout(1200)
        await scroll_all(page2)
        info2 = await page2.evaluate(
            """()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,
               h1:document.querySelector('h1')?.innerText.replace(/\\s+/g,' ').slice(0,80),
               overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth})"""
        )
        print("EN:", json.dumps(info2, ensure_ascii=False))
        await page2.screenshot(path=f"{OUT}/en-desktop-full.png", full_page=True)

        # EN tour: project step (rect differs per locale)
        await page2.click(".hero .btn-primary")
        await page2.wait_for_timeout(900)
        for _ in range(2):
            await page2.click(".tour-btn.solid")
            await page2.wait_for_timeout(80)
        await page2.wait_for_timeout(1400)
        st2 = await page2.evaluate(
            """()=>({title:document.querySelector('.tour-title')?.textContent,
               zoomed:document.querySelector('.tour-shot')?.classList.contains('is-zoomed')||false})"""
        )
        print("EN-TOUR[2]:", json.dumps(st2, ensure_ascii=False))
        await page2.screenshot(path=f"{OUT}/en-tour-step-project.png")
        await browser.close()

        # ---------- FA mobile ----------
        browser2 = await p.chromium.launch()
        m = await browser2.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        await m.add_init_script("try{localStorage.setItem('frameyar-site-lang','fa')}catch(e){}")
        await m.goto(BASE, wait_until="networkidle", timeout=60000)
        await m.wait_for_timeout(1200)
        await scroll_all(m)
        mo = await m.evaluate(
            """()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,
               overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth})"""
        )
        print("FA-MOBILE:", json.dumps(mo, ensure_ascii=False))
        await m.screenshot(path=f"{OUT}/fa-mobile-full.png", full_page=True)
        # mobile tour
        await m.click(".tour-pill")
        await m.wait_for_timeout(900)
        await m.click(".tour-btn.solid")
        await m.wait_for_timeout(200)
        await m.click(".tour-btn.solid")
        await m.wait_for_timeout(1400)
        await m.screenshot(path=f"{OUT}/fa-mobile-tour.png")
        await browser2.close()

        print("errors:", errs[:5], "bad:", bad[:5])


asyncio.run(main())
