"""Phase 4 recruiter-entry regression. Run Vite preview and then this file.
Set CAREER_BASE_URL, CAREER_CHROMIUM_PATH, CAREER_QA_DIR if needed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv("CAREER_BASE_URL", "http://127.0.0.1:4184")
OUT = Path(os.getenv("CAREER_QA_DIR", "/tmp/jr-career-qa"))
OUT.mkdir(parents=True, exist_ok=True)
PROJECTS = ["prism", "nexus", "synapse", "aura", "forma", "vector", "relay"]
RESUMES = {"master": 2, "product": 1, "systems": 1, "engineering": 1, "uiux": 1}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CAREER_CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox"])
    context = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True, device_scale_factor=1)
    # Local regression avoids reliance on third-party fonts/analytics and does not visit Figma.
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
    desktop = context.new_page()
    errors, failed_local = [], []
    desktop.on("pageerror", lambda error: errors.append(str(error)))
    desktop.on("response", lambda response: failed_local.append((response.status, response.url)) if response.url.startswith(BASE) and response.status >= 400 and "/_vercel/" not in response.url else None)
    desktop.goto(BASE)
    expect(desktop.get_by_text("UI/UX Designer", exact=False).first).to_be_visible()
    expect(desktop.get_by_role("button", name="Figma projects", exact=True)).to_be_visible()
    desktop.screenshot(path=str(OUT / "desktop.png"))
    desktop.get_by_role("button", name="Figma projects", exact=True).click()
    expect(desktop.locator("#figma .figma-project-card")).to_have_count(7)
    expect(desktop.locator("#figma .figma-project-card").first).to_be_visible()
    expect(desktop.locator("#figma .figma-file-link")).to_have_count(7)
    for link in desktop.locator("#figma .figma-file-link").all():
        assert link.get_attribute("href").startswith("https://www.figma.com/design/")
        assert link.get_attribute("target") == "_blank"
    desktop.screenshot(path=str(OUT / "figma-library.png"))
    desktop.locator("#figma .nexus-card-open").first.click()
    expect(desktop.get_by_role("button", name="All projects", exact=True)).to_be_visible()
    desktop.get_by_role("button", name="All projects", exact=True).click()
    expect(desktop.locator("#figma .figma-project-card")).to_have_count(7)
    print("PASS Desktop Figma entry, seven direct source links, case study and back navigation")

    desktop.goto(BASE + "/?view=resume")
    expect(desktop.locator("#resume")).to_be_visible()
    for key, count in RESUMES.items():
        desktop.locator("#resume-version").select_option(key)
        expect(desktop.locator("#resume .react-pdf__Page canvas")).to_have_count(count, timeout=20000)
        # Wait for the PDF canvas render, not just the placeholder.
        expect(desktop.locator("#resume .react-pdf__Page canvas").first).to_be_visible()
        href = desktop.locator("#resume .resume-download").get_attribute("href")
        response = context.request.get(BASE + href)
        assert response.ok and response.body().startswith(b"%PDF"), href
    with desktop.expect_download() as download:
        desktop.locator("#resume .resume-download").click()
    assert download.value.suggested_filename == "Jean Richardson UI UX Designer Resume.pdf"
    desktop.screenshot(path=str(OUT / "resume.png"))
    print("PASS All five PDF previews, download, local worker, correct page counts")

    for key in PROJECTS:
        desktop.goto(BASE + "/?project=" + key)
        expect(desktop.get_by_role("button", name="All projects", exact=True)).to_be_visible(timeout=10000)
        expect(desktop.locator("#figma .nexus-hero h3")).to_be_visible()
    print("PASS All seven direct case-study links")

    desktop.goto(BASE + "/recruiter.html")
    expect(desktop.get_by_role("heading", name="Selected Figma projects")).to_be_visible()
    expect(desktop.locator(".project-card")).to_have_count(7)
    expect(desktop.locator(".resume-list article")).to_have_count(5)
    for image in desktop.locator(".project-cover img").all():
        image.scroll_into_view_if_needed()
        image.evaluate("img => img.decode()")
        assert image.evaluate("img => img.complete && img.naturalWidth > 0")
    for link in desktop.locator(".project-actions a[aria-label*='live demo']").all():
        href = link.get_attribute("href")
        if href.startswith("https://"):
            assert href == "https://relay-blond-delta.vercel.app/"
        else:
            result = context.request.get(BASE + href)
            assert result.ok and "text/html" in result.headers["content-type"]
    desktop.evaluate("window.scrollTo(0, 0)")
    desktop.screenshot(path=str(OUT / "recruiter-desktop.png"), full_page=True)
    print("PASS Recruiter view, seven real thumbnails and all local demo routes")
    assert desktop.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

    mobile = browser.new_page(viewport={"width":390,"height":844}, device_scale_factor=1)
    mobile.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
    mobile.on("pageerror", lambda error: errors.append(str(error)))
    mobile.goto(BASE + "/recruiter.html")
    expect(mobile.locator(".project-card")).to_have_count(7)
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
    mobile.screenshot(path=str(OUT / "recruiter-mobile.png"), full_page=True)
    mobile.goto(BASE)
    expect(mobile.get_by_role("link", name="Recruiter view", exact=True)).to_be_visible()
    mobile.screenshot(path=str(OUT / "desktop-mobile.png"))
    mobile.goto(BASE + "/?view=resume&resume=systems")
    expect(mobile.locator("#resume-version")).to_have_value("systems")
    expect(mobile.locator("#resume .react-pdf__Page canvas")).to_be_visible(timeout=20000)
    mobile.screenshot(path=str(OUT / "resume-mobile.png"))
    print("PASS Mobile recruiter and desktop entry, direct systems resume")
    # Legacy resume URL remains valid and matches the new master.
    old=context.request.get(BASE + "/files/Jean%20Richardson%20Designer%20Resume.pdf").body()
    master=context.request.get(BASE + "/files/resumes/jean-richardson-master.pdf").body()
    assert old == master
    print("PASS Legacy PDF URL points to updated master")
    assert not errors, errors
    assert not failed_local, failed_local
    browser.close()
