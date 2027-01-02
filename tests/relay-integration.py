"""Verify Relay's Finder, design-library and recruiter links against Vite preview.
External link destinations are intercepted locally for deterministic testing.
The deployed Relay editor was verified separately in a live browser.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
BASE = os.getenv("RELAY_PORTFOLIO_BASE_URL", "http://127.0.0.1:4184")
LIVE = "https://relay-blond-delta.vercel.app/"
GIT = "https://github.com/jeanrichardson610/relay"
FIGMA = "https://www.figma.com/design/zinnjfgGfsigPM3ygMfRWT"
OUT = Path(os.getenv("RELAY_PORTFOLIO_QA_DIR", "/tmp/jr-relay-qa"))
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("RELAY_PORTFOLIO_CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 1440, "height": 960}, device_scale_factor=1)
    requested = []
    def route_request(route):
        url = route.request.url
        if url.startswith(BASE):
            return route.continue_()
        if url in (LIVE, GIT, FIGMA):
            requested.append(url)
            return route.fulfill(status=200, content_type="text/html", body="<h1>External destination verified by test interception</h1>")
        return route.abort()
    ctx.route("**/*", route_request)
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors, bad = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: bad.append((r.status, r.url)) if r.url.startswith(BASE) and r.status >= 400 and "/_vercel/" not in r.url else None)
    def check(label): print("PASS", label, flush=True)
    def close(window): page.locator(window).get_by_role("button", name="Close window", exact=True).click()
    def capture(name): page.evaluate("document.fonts.ready"); page.screenshot(path=str(OUT / (name + ".png")))
    def file(name): return page.locator("#finder .content li").filter(has=page.get_by_text(name, exact=True))
    def external_click(locator, url):
        with page.expect_popup() as popup:
            locator.click()
        child = popup.value
        child.wait_for_load_state("domcontentloaded")
        expect(child).to_have_url(url)
        assert url in requested, (url, requested)
        child.close()
    def loaded_images(locator):
        for image in locator.all():
            image.scroll_into_view_if_needed()
            image.evaluate("i=>i.decode()")
            assert image.evaluate("i=>i.naturalWidth>0")

    page.goto(BASE)
    home = page.locator("#home li").filter(has=page.get_by_text("Relay", exact=True))
    expect(home).to_be_visible()
    expect(page.get_by_text("Three Worlds Dashboard", exact=True)).to_have_count(0)
    page.evaluate("document.fonts.ready")
    page.locator("#home img").evaluate_all("imgs=>Promise.all(imgs.map(i=>i.decode()))")
    page.wait_for_timeout(650)
    home.click()
    expect(page.locator("#finder")).to_be_visible()
    expect(page.locator("#finder .content li")).to_have_count(5)
    for name in ("Relay.txt", "Relay.png", "Relay.com", "Relay.github", "Relay.fig"):
        expect(file(name)).to_be_visible()
    page.wait_for_timeout(450)
    capture("finder-relay")
    box = page.locator("#finder .content").bounding_box()
    items = page.locator("#finder .content li").all()
    boxes = [l.bounding_box() for l in items]
    assert all(b["x"] >= box["x"]-2 and b["x"]+b["width"] <= box["x"]+box["width"]+2 and b["y"]+b["height"] <= box["y"]+box["height"]+2 for b in boxes), (box, boxes)
    assert all(not (a["x"] < b["x"]+b["width"]-1 and a["x"]+a["width"] > b["x"]+1 and a["y"] < b["y"]+b["height"]-1 and a["y"]+a["height"] > b["y"]+1) for i,a in enumerate(boxes) for b in boxes[i+1:]), boxes
    check("Desktop Relay folder opens with five distinct visible, non-overlapping files")
    file("Relay.txt").click()
    expect(page.locator("#txtfile")).to_contain_text("Relay — Visual Automation Studio")
    expect(page.locator("#txtfile")).to_contain_text("All automation runs locally")
    close("#txtfile")
    file("Relay.png").click()
    expect(page.locator("#imgfile img[alt='Relay.png']")).to_be_visible()
    loaded_images(page.locator("#imgfile img[alt='Relay.png']"))
    close("#imgfile")
    check("Description and actual preview open in native portfolio windows")
    external_click(file("Relay.com"), LIVE)
    external_click(file("Relay.github"), GIT)
    external_click(file("Relay.fig"), FIGMA)
    check("Finder live, GitHub and Figma shortcuts open the exact destinations")
    close("#finder")

    page.locator("#dock [data-app-id='finder']").click()
    expect(page.locator("#finder")).to_be_visible()
    page.locator("#finder .sidebar li").filter(has=page.get_by_text("Relay", exact=True)).click()
    expect(file("Relay.txt")).to_be_visible()
    close("#finder")
    check("Finder Dock and project sidebar retain Relay navigation")

    page.locator("#dock [data-app-id='figma']").click()
    expect(page.get_by_role("heading", name="Design projects", exact=True)).to_be_visible()
    expect(page.locator("#figma .figma-project-card")).to_have_count(7)
    page.get_by_role("button", name="Design engineering 1", exact=False).click()
    expect(page.locator("#figma .figma-project-card")).to_have_count(1)
    expect(page.get_by_role("heading", name="Relay", exact=True)).to_be_visible()
    page.get_by_role("button", name="View Relay case study", exact=True).click()
    expect(page.locator("#figma .relay-project")).to_be_visible()
    expect(page.locator("#figma .relay-project h3")).to_have_text("relay.")
    loaded_images(page.locator("#figma .relay-project figure img"))
    page.locator("#figma .nexus-study").evaluate("e=>e.scrollTop=0")
    capture("relay-case-study")
    expect(page.get_by_role("link", name="Launch Relay", exact=False)).to_have_attribute("href", LIVE)
    expect(page.get_by_role("link", name="GitHub source", exact=False)).to_have_attribute("href", GIT)
    expect(page.get_by_role("link", name="Figma design", exact=False)).to_have_attribute("href", FIGMA)
    page.get_by_role("button", name="All projects", exact=True).click()
    expect(page.get_by_role("heading", name="Design projects", exact=True)).to_be_visible()
    page.get_by_role("button", name="All files 7", exact=False).click()
    expect(page.locator("#figma .figma-project-card")).to_have_count(7)
    check("Figma Dock, category filter, seven design projects, case study and navigation")

    for width in (1440, 768, 390):
        page.set_viewport_size({"width": width, "height": 900 if width > 390 else 844})
        page.goto(BASE + "/?project=relay")
        expect(page.locator("#figma .relay-project")).to_be_visible()
        assert page.locator("#figma .nexus-study").evaluate("e=>e.scrollWidth<=e.clientWidth+2")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
        loaded_images(page.locator("#figma .relay-project figure img"))
        page.locator("#figma .nexus-study").evaluate("e=>e.scrollTop=0")
        capture(f"relay-case-study-{width}")
        page.goto(BASE+"/recruiter.html")
        card=page.locator(".project-card").filter(has=page.get_by_role("heading", name="Relay", exact=True))
        expect(card).to_be_visible()
        expect(card.get_by_role("link",name="Case study",exact=False).last).to_have_attribute("href","/?project=relay")
        expect(card.get_by_role("link",name="Open Relay live demo (new tab)")).to_have_attribute("href",LIVE)
        expect(card.get_by_role("link",name="Open Relay GitHub source (new tab)")).to_have_attribute("href",GIT)
        expect(card.get_by_role("link",name="Open Relay native Figma file (new tab)")).to_have_attribute("href",FIGMA)
        loaded_images(card.locator("img"))
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
        card.scroll_into_view_if_needed()
        capture(f"recruiter-relay-{width}")
    check("Direct project link and recruiter card: desktop, tablet and 390px mobile")
    assert not errors, errors
    assert not bad,bad
    check("No uncaught JS errors or failed local HTTP responses")
    browser.close()
