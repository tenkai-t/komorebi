"""Playwright smoke and v2 migration check. Runs in a disposable browser profile."""

import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]



class Pages(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.startswith("/komorebi/"):
            path = path[len("/komorebi"):]
        return super().translate_path(path)

    def log_message(self, *args):
        pass


def check(page, base):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
    # Step the animation clock deterministically, render real WebGL frames at checkpoints.
    page.add_init_script("""
      let pending=[], t=performance.now();
      performance.now=()=>t;
      requestAnimationFrame=f=>pending.push(f);
      window.advance=n=>{while(n-->0){t+=33;pending.splice(0).forEach(f=>f(t))}};
      window.readSave=()=>JSON.parse(localStorage.getItem('hillside.patisserie.save'+(localStorage.getItem('hillside.patisserie.slot')==='2'?':2':'')));
      window.clickId=id=>document.getElementById(id).click();
      window.interact=()=>{
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));advance(1);
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));advance(8);
      };
    """)
    run = page.evaluate

    def ready():
        page.wait_for_function("window.__dbg||window.__err", polling=100, timeout=90000)
        assert not run("window.__err"), run("window.__err")
        run("""()=>{
          const d=window.d=__dbg; advance(1);
          window.render=d.renderer.render.bind(d.renderer);
          d.renderer.render=()=>{};
          window.goShop=()=>{const p=d.shop();d.teleport(p.x+1.2,p.y+.04,p.z+.6);advance(70)};
          advance(12);
        }""")

    page.goto(base + "komorebi/")
    ready()
    run("clickId('guide');interact()")
    assert run("d.hero.carrying && readSave().cake")
    # Changing clothes mid-delivery must preserve the parcel and the saved look until accepted.
    first = run("readSave().appearance")
    run("""()=>{
      const select=(id,value)=>{
        const node=document.getElementById(id);
        node.value=value;
        node.dispatchEvent(new Event("change",{bubbles:true}));
      };
      clickId('menuBtn');advance(3);
      select('charSelect','original');select('genderSelect','boy');
      for (const style of ['short','spiky','bob']) {
        select('styleSelect',style);
        for(const outfit of ['casual','blazer','forest','yukata','festival','pajama']) {
          select('outfitSelect',outfit);
          const {look,head,detailed}=d.hero.model;
          if(look.gender!=='boy'||look.hairstyle!==style||look.outfit!==outfit||
          head.scale.x!==0.86||!detailed.geometry.attributes.position.array.every(Number.isFinite))
            throw Error(style+' / '+outfit);
        }
      }
      select('styleSelect','short');select('outfitSelect','blazer');select('accSelect','glasses');
    }""")
    assert run("readSave().appearance") == first
    run("clickId('keepLook');advance(5)")
    assert run("d.hero.carrying && readSave().cake && readSave().appearance.gender==='boy'")
    run("goShop();interact();advance(64)")
    assert run("readSave().quest===1")
    run("""()=>{
      for(let i=0;i<5;i++){
        const f=d.town.flowers.find(o=>!o.picked);
        d.teleport(f.x,d.town.coll.groundAt(f.x,f.z,45,90)+.04,f.z);
        advance(8);interact()
      }
    }""")
    assert run("readSave().quest===2 && d.hero.motion.parcel==='花かご'")
    run("goShop();interact();advance(65)")
    assert run("readSave().quest===3 && !d.hero.carrying")
    # Simulate a version 2 save made before the new story and photo fields existed.
    old = run("readSave()")
    for key in ("companions", "stories", "fulfilled", "quickTalk", "guide"):
        old.pop(key, None)
    old.update(requests={"そら": 2}, friends={"そら": 1}, bagVeg=2, bagFish=["アユ"])
    run("s=>localStorage.setItem('hillside.patisserie.save:2',JSON.stringify(s))", old)
    with page.expect_navigation():
        run("document.querySelector('[data-slot=\"2\"]').click()")
    ready()
    assert run("d.hero.model.look") == old["appearance"]
    assert run("d.actors[1].model.ribbon.visible")
    run("""()=>{
      const p=d.actors[1].model.root.parent.position;
      d.teleport(p.x,p.y+.04,p.z+1); advance(12);d.social.open('そら');
      window.reply=label=>{
        const b=[...document.querySelectorAll('#answers button')].find(b=>b.textContent.startsWith(label));
        if(!b) throw Error(label); b.click();return b;
      };
      reply('プレゼント');reply('かぼちゃ');reply('やめる');
    }""")
    assert run("readSave().bagVeg===2")
    run("reply('プレゼント');reply('かぼちゃ');advance(10);reply('渡す').click();advance(3)")
    assert run("readSave().bagVeg===1 && readSave().friends.そら===2")
    run("""reply('戻る');reply('後日談');reply('続き');reply('一緒に撮る');
        advance(22);d.renderer.render=render;advance(1);clickId('shutterBtn');clickId('photoExitBtn')""")
    assert run("readSave().companions[0]==='そら' && readSave().album[0].startsWith('data:image/')")
    assert run("JSON.parse(localStorage.getItem('hillside.patisserie.save:2')).stories.そら===1")
    assert run("JSON.parse(localStorage.getItem('hillside.patisserie.save')).friends.そら===undefined")
    assert not errors, errors
    print("OK: boy wardrobe, three-step delivery, v2 slot, gift guard, epilogue, photo")


if __name__ == "__main__":
    handler = partial(Pages, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(
            headless=True, executable_path=os.getenv("KOMOREBI_CHROMIUM"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        try:
            check(browser.new_page(viewport={"width":390,"height":770},has_touch=True,is_mobile=True),
                  f"http://127.0.0.1:{server.server_port}/")
        finally:
            browser.close()
            server.shutdown()
