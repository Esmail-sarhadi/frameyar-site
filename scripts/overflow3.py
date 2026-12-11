import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":390,"height":844})
        await pg.goto("http://localhost:5410/", wait_until="networkidle")
        await pg.wait_for_timeout(500)
        # hide one top-level child at a time and remeasure
        kids = await pg.evaluate("""()=>{
          const sw0=document.documentElement.scrollWidth;
          const out=[['none',sw0]];
          const main=document.querySelector('main');
          const header=document.querySelector('.site-header');
          const footer=document.querySelector('.site-footer');
          for(const [name,el] of [['header',header],['main',main],['footer',footer]]){
            if(!el) continue;
            const d=el.style.display; el.style.display='none';
            out.push([name, document.documentElement.scrollWidth]);
            el.style.display=d;
          }
          // within main, hide sections one by one
          const secs=[...document.querySelectorAll('main > *')];
          secs.forEach((sec,i)=>{
            const d=sec.style.display; sec.style.display='none';
            out.push([`sec${i}:${(sec.className||sec.tagName)}`.slice(0,44), document.documentElement.scrollWidth]);
            sec.style.display=d;
          });
          return out;
        }""")
        for k in kids: print(k)
        await b.close()
asyncio.run(main())
