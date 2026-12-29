from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os, tempfile
BASE=os.environ.get("AURA_BASE_URL","http://127.0.0.1:4173")
OUT=Path(os.environ.get("AURA_SCREENSHOTS",tempfile.mkdtemp(prefix="aura-qa-")))
OUT.mkdir(parents=True,exist_ok=True)
def click(p,name): p.get_by_role("button",name=name,exact=True).click()
def tab(p,name): p.get_by_role("navigation",name="Aura main navigation").get_by_role("button",name=name,exact=True).click()
def back(p):click(p,"Back")
def heading(p,name):expect(p.get_by_role("heading",name=name,exact=True)).to_be_visible()
def shot(p,name):
    p.evaluate("document.fonts.ready");p.screenshot(path=str(OUT/name))
def profile(p):click(p,"Profile")
def row(p,name):p.get_by_role("button",name=name,exact=False).first.click()
def goto_theme(p,value):
    profile(p);row(p,"Preferences");row(p,"Appearance");p.get_by_role("button",name=value,exact=False).click();click(p,"Done");back(p);back(p)
with sync_playwright() as pw:
    opts={"headless":True,"args":["--no-sandbox"]}
    if "CHROMIUM_EXECUTABLE" in os.environ:opts["executable_path"]=os.environ["CHROMIUM_EXECUTABLE"]
    b=pw.chromium.launch(**opts)
    p=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1)
    errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(BASE+"/aura.html");heading(p,"Money, in a better light.");shot(p,"welcome.png")
    click(p,"Get started");expect(p.get_by_role("button",name="Continue",exact=True)).to_be_disabled()
    p.get_by_label("I understand the demo scope").check();click(p,"Continue");click(p,"Continue to review")
    expect(p.get_by_role("button",name="Confirm demo connection")).to_be_disabled();p.get_by_label("Allow simulated read-only access").check();click(p,"Confirm demo connection");heading(p,"Connection ready");click(p,"Go to Today");heading(p,"Your money today");expect(p.get_by_text("$12,480.56",exact=True)).to_be_visible();shot(p,"today.png")
    print("PASS explicit onboarding consent")
    tab(p,"Activity");shot(p,"activity.png");p.get_by_label("Search activity").fill("Blue Bottle");expect(p.get_by_role("button",name="Blue Bottle",exact=False)).to_be_visible();expect(p.get_by_role("button",name="Whole Foods",exact=False)).to_have_count(0);row(p,"Blue Bottle");row(p,"Category");row(p,"Shopping");click(p,"Save category");expect(p.get_by_text("Shopping",exact=True)).to_be_visible();click(p,"Done");p.get_by_label("Search activity").fill("");click(p,"Filter by type");row(p,"Income");click(p,"Apply filters");expect(p.get_by_role("button",name="Payroll",exact=False)).to_be_visible();expect(p.get_by_role("button",name="Whole Foods",exact=False)).to_have_count(0);click(p,"Clear filters");print("PASS search, category update, filter")
    tab(p,"Plan");shot(p,"plan.png");click(p,"Edit");p.get_by_label("Monthly limit").fill("-50");expect(p.get_by_text("Enter an amount greater than $0.",exact=True)).to_be_visible();shot(p,"invalid-budget.png");click(p,"Use sample amount");click(p,"Save budget");heading(p,"Budget saved");click(p,"Back to Plan");expect(p.get_by_role("button",name="Dining",exact=False)).to_contain_text("$650");print("PASS budget validation and correction")
    profile(p);row(p,"Demo scenarios");p.get_by_label("Fail next budget save",exact=False).check();click(p,"Done");back(p);click(p,"Edit");p.get_by_label("Monthly limit").fill("700");click(p,"Save budget");expect(p.get_by_text("Couldn't save budget",exact=True)).to_be_visible();click(p,"Retry save");click(p,"Back to Plan");expect(p.get_by_role("button",name="Dining",exact=False)).to_contain_text("$700");print("PASS failure retry")
    profile(p);row(p,"Demo scenarios");p.get_by_label("Offline snapshot",exact=False).check();click(p,"View Today");expect(p.get_by_text("You're offline",exact=True)).to_be_visible();shot(p,"offline.png");row(p,"Refresh when online");expect(p.get_by_text("You're offline",exact=True)).to_have_count(0);print("PASS offline snapshot")
    row(p,"Next bill");row(p,"Electricity",);click(p,"Save reminder");click(p,"Back to bills");expect(p.get_by_text("Electricity · Dec 30 · Reminder Dec 29",exact=True)).to_be_visible();back(p);row(p,"Next bill");expect(p.get_by_text("Electricity · Dec 30 · Reminder Dec 29",exact=True)).to_be_visible();back(p);print("PASS persisted reminder")
    tab(p,"Goals");shot(p,"goals.png");click(p,"Create a goal");p.get_by_label("Target amount").fill("0");expect(p.get_by_role("button",name="Review goal")).to_be_disabled();click(p,"Use sample details");p.get_by_label("Goal name").fill("Studio fund");click(p,"Review goal");click(p,"Save goal");click(p,"Back to Goals");row(p,"Studio fund");click(p,"Record contribution");click(p,"Review contribution");click(p,"Record contribution");click(p,"Back to Goals");expect(p.get_by_role("button",name="Studio fund",exact=False)).to_contain_text("$250 of $1,200");row(p,"Studio fund");click(p,"Pause goal");click(p,"Pause goal");expect(p.get_by_role("button",name="Resume goal")).to_be_visible();click(p,"Resume goal");back(p);print("PASS create, validate, contribute, pause and resume goal")
    goto_theme(p,"Dark");expect(p.locator(".aura-app")).to_have_attribute("data-theme","dark");tab(p,"Today");shot(p,"dark-today.png");tab(p,"Goals");shot(p,"dark-goals.png")
    profile(p);row(p,"Privacy & security");p.get_by_label("Hide cash balance on launch").check();back(p);back(p);tab(p,"Today");expect(p.get_by_text("••••••",exact=True)).to_be_visible();p.reload();expect(p.locator(".aura-app")).to_have_attribute("data-theme","dark");expect(p.get_by_text("••••••",exact=True)).to_be_visible();profile(p);row(p,"Privacy & security");p.get_by_label("Hide cash balance on launch").uncheck();back(p);back(p);print("PASS persistent theme and balance visibility")
    # Revoke via account management and verify all affected entry paths.
    click(p,"View accounts");row(p,"Everyday checking");row(p,"Manage connection");click(p,"Remove account");click(p,"Remove account");click(p,"View Activity");heading(p,"Your activity is private.");expect(p.get_by_role("button",name="Whole Foods",exact=False)).to_have_count(0);shot(p,"privacy-dark.png");tab(p,"Today");expect(p.get_by_text("$7,660.00",exact=True)).to_be_visible();expect(p.get_by_role("button",name="Payroll",exact=False)).to_have_count(0);tab(p,"Plan");row(p,"Dining");expect(p.get_by_role("button",name="Blue Bottle",exact=False)).to_have_count(0);back(p);print("PASS privacy across Activity, Today, and Plan")
    # Reconnect using simulated consent with no credentials.
    profile(p);row(p,"Linked accounts");click(p,"Add demo account");p.get_by_label("I understand the demo scope").check();click(p,"Continue");click(p,"Continue to review");p.get_by_label("Allow simulated read-only access").check();click(p,"Confirm demo connection");click(p,"Go to Today");expect(p.get_by_text("$12,480.56",exact=True)).to_be_visible();print("PASS reconnect")
    profile(p);row(p,"Demo scenarios");p.get_by_label("Fail next connection",exact=False).check();click(p,"Done");row(p,"Linked accounts");click(p,"Add demo account");p.get_by_label("I understand the demo scope").check();click(p,"Continue");click(p,"Continue to review");p.get_by_label("Allow simulated read-only access").check();click(p,"Confirm demo connection");expect(p.get_by_text("Couldn't connect",exact=True)).to_be_visible();click(p,"Try again");click(p,"Confirm demo connection");click(p,"Go to Today");print("PASS simulated connection failure and retry")
    row(p,"Next bill");expect(p.get_by_text("Electricity · Dec 30 · Reminder Dec 29",exact=True)).to_be_visible();back(p);print("PASS reminder survives reload and reconnection")
    count=0
    for width in (320,360,390,430,768,1440):
        p.set_viewport_size({"width":width,"height":844 if width<500 else 960})
        for theme in ("Light","Dark"):
            if p.locator(".aura-app").get_attribute("data-theme")!=theme.lower():goto_theme(p,theme)
            for t in ("Today","Activity","Plan","Goals"):
                tab(p,t)
                size=p.locator(".au-content").evaluate("(e)=>[e.clientWidth,e.scrollWidth]")
                assert size[1]<=size[0]+2,(width,theme,t,size)
                assert p.locator(".au-tabbar button").count()==4
                count+=1
    print("PASS",count,"responsive/theme root checks")
    p.set_viewport_size({"width":320,"height":740});tab(p,"Today");shot(p,"narrow.png");p.evaluate("document.documentElement.style.fontSize='200%'");tab(p,"Plan");size=p.locator(".au-content").evaluate("(e)=>[e.clientWidth,e.scrollWidth]");assert size[1]<=size[0]+2,size;shot(p,"large-text.png");assert p.locator(".au-tabbar > div").evaluate("(e)=>getComputedStyle(e).gridTemplateColumns.split(' ').length")==2;p.evaluate("document.documentElement.style.fontSize=''")
    p.set_viewport_size({"width":1440,"height":960});p.goto(BASE+"/");p.wait_for_timeout(1600);p.locator('#dock [data-app-id="figma"]').click();heading(p,"Design projects")
    for name in ("Prism Design System","NEXUS","Synapse","Aura"):
        expect(p.get_by_role("heading",name=name,exact=True)).to_be_visible()
    click(p,"View Aura case study");expect(p.get_by_text("Money, in a better light.",exact=True)).to_be_visible();shot(p,"case-study.png");click(p,"Live experience");expect(p.locator("#figma .aura-app")).to_be_visible(timeout=6000);heading(p,"Your money today");shot(p,"embedded.png");print("PASS JR Studio gallery and embedded experience")
    # Mobile gallery remains navigable; verify standalone is linked and real.
    p.set_viewport_size({"width":390,"height":844});p.goto(BASE+"/");p.wait_for_timeout(1200);p.locator('#dock [data-app-id="figma"]').click();heading(p,"Design projects");click(p,"View Aura case study");click(p,"Live experience");expect(p.locator("#figma .aura-app")).to_be_visible();expect(p.get_by_role("link",name="Open in new tab")).to_have_attribute("href","/aura.html");tab(p,"Goals");heading(p,"Your savings goals");shot(p,"embedded-mobile.png");print("PASS mobile gallery and live nav")
    p.goto(BASE+"/aura.html");profile(p);row(p,"Help & support");click(p,"Reset demo data");click(p,"Cancel");heading(p,"Demo data");click(p,"Reset demo data");click(p,"Reset demo data");heading(p,"Money, in a better light.");click(p,"Explore demo");heading(p,"Your money today");print("PASS reset confirmation and sample exploration")
    assert not errors,errors
    print("Screenshots",OUT);b.close()
