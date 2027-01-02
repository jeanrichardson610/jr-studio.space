"""Production-preview integration checks for FORMA and the existing Figma gallery.
Run npm run build && npm run preview, then python tests/forma-integration.py.
Optional: FORMA_BASE_URL, FORMA_CHROMIUM_PATH, FORMA_QA_DIR.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get("FORMA_BASE_URL","http://127.0.0.1:4173")
OUT=Path(os.environ.get("FORMA_QA_DIR","/tmp/forma-integration"));OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("FORMA_CHROMIUM_PATH"),headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":960},device_scale_factor=1)
    errors=[];local_bad=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    # Vercel's existing deployment-only analytics endpoints do not exist on a local static server.
    analytics={BASE+"/_vercel/insights/script.js",BASE+"/_vercel/speed-insights/script.js"}
    page.on("response",lambda r:local_bad.append((r.status,r.url)) if r.url.startswith(BASE) and r.status>=400 and r.url not in analytics else None)
    def open_gallery():
        page.goto(BASE+"/")
        page.locator('#dock [data-app-id="figma"]').click()
        expect(page.get_by_role("heading",name="Design projects",exact=True)).to_be_visible()
    def btn(name,where=page): return where.get_by_role("button",name=name,exact=True)
    def capture(name):
        page.evaluate("document.fonts.ready");page.screenshot(path=str(OUT/(name+".png")))
    open_gallery()
    for title in ["Prism Design System","NEXUS","Synapse","Aura","FORMA","VECTOR"]:
        expect(page.get_by_role("heading",name=title,exact=True)).to_be_visible()
    expect(page.get_by_role("button",name="All files 7",exact=False)).to_be_visible()
    page.get_by_role("searchbox",name="Search design files").fill("forma")
    expect(page.locator(".figma-project-card")).to_have_count(1)
    capture("gallery-search")
    page.get_by_role("searchbox",name="Search design files").fill("")
    capture("gallery")
    for project in ["Prism Design System","NEXUS","Synapse","Aura"]:
        btn("View "+project+" case study").click()
        expect(btn("Live experience")).to_be_visible()
        btn("All projects").click()
    print("PASS 7 project cards, gallery search and original 4 case-study destinations")
    btn("View FORMA case study").click()
    expect(page.get_by_role("heading",name="FORMA",exact=True)).to_be_visible()
    expect(page.get_by_text("Spaces worth living in.",exact=True)).to_be_visible()
    expect(page.get_by_role("link",name="Figma case study",exact=False)).to_have_attribute("href","https://www.figma.com/design/OnWRHEJpMDI3NIoWQYaNDH/Forma?node-id=57-2")
    expect(page.get_by_role("link",name="Figma prototype",exact=False)).to_have_attribute("href","https://www.figma.com/proto/OnWRHEJpMDI3NIoWQYaNDH/Forma?node-id=44-3018")
    capture("case-study")
    # Verify all original, locally hosted case-study images.
    figures=page.locator("#figma .forma-project figure img")
    for i in range(figures.count()):
        figures.nth(i).scroll_into_view_if_needed()
        expect(figures.nth(i)).to_be_visible()
        figures.nth(i).evaluate("(i)=>i.decode()")
    assert figures.evaluate_all("es=>es.every(i=>i.naturalWidth>0)")
    print("PASS FORMA case study, Figma links and",figures.count(),"loaded evidence images")
    btn("Live experience").click()
    frame=page.frame_locator('iframe[title="FORMA live storefront"]')
    expect(frame.get_by_role("heading",name="Spaces worth living in.",exact=True)).to_be_visible()
    expect(page.get_by_role("link",name="Open in new tab")).to_have_attribute("href","/projects/forma/index.html")
    capture("embedded")
    frame.get_by_role("link",name="Explore the collection",exact=True).click()
    expect(frame.get_by_role("heading",name="Objects of intention.",exact=True)).to_be_visible()
    frame.get_by_role("link",name="Globe table light",exact=True).first.click()
    expect(frame.get_by_role("heading",name="Globe table light",exact=True)).to_be_visible()
    btn("Add to bag — $360",frame).click()
    expect(frame.get_by_role("dialog")).to_be_visible()
    frame.get_by_role("link",name="View bag").click()
    expect(frame.get_by_role("heading",name="Your bag.")).to_be_visible()
    frame.get_by_role("link",name="Continue to checkout").click()
    expect(frame.get_by_role("heading",name="Delivery.")).to_be_visible()
    capture("embedded-checkout")
    btn("Case study").click()
    expect(page.locator('iframe[title="FORMA live storefront"]')).to_have_count(0)
    btn("All projects").click()
    print("PASS same-origin embedded storefront, catalog, detail, bag, checkout and return")
    # Mobile portfolio navigation and in-frame responsive controls.
    page.set_viewport_size({"width":390,"height":844})
    open_gallery();btn("View FORMA case study").click();capture("mobile-case-study")
    btn("Live experience").click()
    expect(frame.get_by_role("heading",name="Spaces worth living in.",exact=True)).to_be_visible()
    expect(frame.get_by_role("button",name="Open menu")).to_be_visible()
    capture("mobile-embedded")
    btn("Open menu",frame).click()
    frame.get_by_role("dialog").get_by_role("link",name="Lighting",exact=True).click()
    expect(frame.get_by_text("4 pieces",exact=True)).to_be_visible()
    btn("Filter & sort (1)",frame).click()
    frame.get_by_role("dialog").get_by_label("In stock only",exact=True).check()
    btn("Show 3 pieces",frame).click()
    expect(frame.get_by_text("3 pieces",exact=True)).to_be_visible()
    capture("mobile-filtered")
    assert frame.locator("html").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    print("PASS mobile embedded navigation and filters")
    page.goto(BASE+"/projects/forma/index.html")
    expect(page.get_by_role("heading",name="Spaces worth living in.",exact=True)).to_be_visible()
    # Cart was created through the embedded experience in this same browser.
    expect(page.get_by_role("link",name="Bag (1)",exact=True)).to_be_visible()
    print("PASS direct URL, same-origin cart persistence")
    assert not errors,errors
    assert not local_bad,local_bad
    print("PASS no uncaught page errors or failed local application/asset HTTP responses (Vercel-only analytics excluded)")
    browser.close()
