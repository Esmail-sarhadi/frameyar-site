import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":390,"height":844})
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(600)
        wide = await pg.evaluate("""()=>{
          const vw=document.documentElement.clientWidth; const out=[];
          document.querySelectorAll('*').forEach(el=>{
            const r=el.getBoundingClientRect();
            if(r.right>vw+1||r.left<-1) out.push({tag:el.tagName, cls:String(el.className).slice(0,50), l:Math.round(r.left), r:Math.round(r.right)});
          });
          return out.slice(0,12);
        }""")
        for w in wide: print(w)
        await b.close()
asyncio.run(main())
