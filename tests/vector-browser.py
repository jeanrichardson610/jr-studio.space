"""Production browser regression. Run npm run build && npm run preview, then
VECTOR_CHROMIUM_PATH=/path/to/chromium python tests/vector-browser.py .
Python playwright and its Chromium are dev-only test prerequisites."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get('VECTOR_BASE_URL','http://127.0.0.1:4173')
OUT=Path(os.environ.get('VECTOR_QA_DIR','/tmp/vector-qa'))
OUT.mkdir(parents=True,exist_ok=True)
def button(scope,name,exact=True): return scope.get_by_role('button',name=name,exact=exact)
def click(scope,name,exact=True): button(scope,name,exact).click()
def heading(scope,name): expect(scope.get_by_role('heading',name=name,exact=True)).to_be_visible()
def center_tab(p,t): click(p.get_by_role('navigation',name='Center display destinations'),t)
def phone_tab(p,t): click(p.get_by_role('navigation',name='Mobile companion destinations'),t)
def stage(p,action): click(p.locator('.v-journey-top'),action,False)
def shot(p,name): 
    p.evaluate('document.fonts.ready');p.screenshot(path=str(OUT/(name+'.png')),full_page=True)
def text(scope,value): expect(scope.get_by_text(value,exact=True).first).to_be_visible()
def vehicle(p): return p.get_by_role('region',name='Mobile companion')
def center(p): return p.get_by_role('region',name='Center infotainment')

with sync_playwright() as pw:
    launch={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('VECTOR_CHROMIUM_PATH'): launch['executable_path']=os.environ['VECTOR_CHROMIUM_PATH']
    b=pw.chromium.launch(**launch)
    p=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
    errors=[];local_bad=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r:local_bad.append((r.status,r.url)) if r.url.startswith(BASE) and r.status>=400 and '/_vercel/' not in r.url else None)
    p.goto(BASE+'/vector.html')
    heading(p,'Prepare route');heading(vehicle(p),'Your Vector')
    shot(p,'initial-final')
    # Command authorization, pending, confirmed + reversal.
    click(vehicle(p),'Unlock vehicle');heading(vehicle(p),'Unlock vehicle?');click(vehicle(p),'Authorize unlock')
    heading(vehicle(p),'Unlock requested');text(vehicle(p),'LOCKED');expect(button(vehicle(p),'Request pending')).to_be_disabled()
    shot(p,'unlock-pending')
    heading(vehicle(p),'Vehicle unlocked');text(vehicle(p),'UNLOCKED')
    click(vehicle(p),'Lock vehicle');click(vehicle(p),'Authorize lock');text(vehicle(p),'UNLOCKED')
    heading(vehicle(p),'Vehicle locked');text(vehicle(p),'LOCKED')
    print('PASS lock/unlock authorization, pending, confirmed state')
    # A failed request cannot change verified state; offline interruption and retry.
    click(p,'Fail acknowledgements');click(vehicle(p),'Unlock vehicle');click(vehicle(p),'Authorize unlock')
    expect(vehicle(p).get_by_text('Request not confirmed',exact=True)).to_be_visible(timeout=5000);text(vehicle(p),'LOCKED')
    click(p,'Acknowledgement failure on');click(vehicle(p),'Unlock vehicle');click(vehicle(p),'Authorize unlock');click(p,'Offline')
    heading(vehicle(p),'Connection unavailable');text(vehicle(p),'LOCKED');expect(button(vehicle(p),'Remote controls unavailable')).to_be_disabled()
    shot(p,'offline')
    click(p,'Reconnect');click(vehicle(p),'Unlock vehicle');click(vehicle(p),'Authorize unlock');heading(vehicle(p),'Vehicle unlocked')
    print('PASS failure, disconnect before ack, reconnect and retry')
    # Climate and schedule; direct temperature shared across center.
    phone_tab(p,'Climate');click(vehicle(p),'Increase requested temperature');click(vehicle(p),'Start climate')
    heading(vehicle(p),'Climate requested');text(vehicle(p),'OFF');heading(vehicle(p),'Cabin climate');text(vehicle(p),'ON')
    expect(p.locator('.v-footer-temp .v-display')).to_have_text('73°')
    phone_tab(p,'Charge');vehicle(p).get_by_label('Requested charge start').fill('21:30')
    click(vehicle(p),'Save schedule');heading(vehicle(p),'Schedule requested')
    heading(vehicle(p),'Charge overview');text(vehicle(p),'Confirmed: 21:30')
    print('PASS shared climate, charge schedule acknowledgement')
    # Full guided journey. Start from clean baseline.
    click(p,'Reset');stage(p,'Review route on phone');heading(vehicle(p),'Review route');click(vehicle(p),'Send to vehicle')
    heading(p,'Transfer pending');text(vehicle(p),'NOT SYNCED');heading(p,'Synchronized');heading(vehicle(p),'Route synchronized')
    stage(p,'Start guidance');heading(p,'Navigate')
    for surface in [p.get_by_role('region',name='Digital instrument cluster'),p.get_by_role('region',name='Head-up display'),center(p)]: text(surface,'0.8 mi')
    shot(p,'guidance-final')
    center_tab(p,'Vehicle');expect(center(p).get_by_role('button',name='Sport',exact=False)).to_be_disabled();expect(center(p).get_by_role('switch',name='Auto hold',exact=False)).to_be_disabled()
    text(center(p),'Parked-only controls locked');shot(p,'motion-restriction')
    center_tab(p,'Climate');click(center(p),'Increase Driver zone');expect(p.locator('.v-footer-temp .v-display')).to_have_text('73°')
    center_tab(p,'Media');expect(button(center(p),'Browse library')).to_be_disabled();click(center(p),'Pause');expect(button(center(p),'Play')).to_be_enabled()
    center_tab(p,'Navigation')
    click(p,'Switch to Day mode');expect(p.locator('.vector-app')).to_have_attribute('data-theme','day');shot(p,'guidance-day-final')
    click(p,'Speed advisory');expect(p.locator('.v-speed > strong')).to_have_text('65');expect(p.locator('.v-hud-speed > strong')).to_have_text('65');click(p,'Clear advisory')
    click(p,'Critical warning');text(center(p),'Brake system warning');text(p.get_by_role('region',name='Head-up display'),'Brake system warning');heading(vehicle(p),'Vehicle warning');shot(p,'critical')
    click(p,'Clear critical')
    stage(p,'Simulate low charge');heading(p,'Low charge');heading(center(p),'Desert Loop Station');heading(vehicle(p),'Charge stop ahead');text(vehicle(p),'10%');shot(p,'low-day')
    stage(p,'Confirm charge stop');heading(p,'Confirm stop')
    stage(p,'Simulate arrival & charging');heading(p.locator('.v-journey-top'),'Charging');heading(center(p),'Charging in progress');heading(vehicle(p),'Charging');text(p.get_by_role('region',name='Head-up display'),'Connector connected')
    click(vehicle(p),'Pause charging');heading(vehicle(p),'Pause charging requested');heading(vehicle(p),'Charging paused');heading(center(p),'Charging paused')
    expect(button(p.locator('.v-journey-top'),'Complete charging & trip',False)).to_be_disabled()
    click(vehicle(p),'Resume charging');heading(vehicle(p),'Charging');heading(center(p),'Charging in progress')
    shot(p,'charging')
    stage(p,'Complete charging & trip');heading(p,'Complete');heading(vehicle(p),'Trip complete');text(vehicle(p),'100%')
    shot(p,'complete');print('PASS eight-step journey, motion restriction, direct controls, Day, speed and critical, charge pause/resume & completion')
    # Browser reflow: all five center destinations, both themes, six widths.
    checks=0
    click(p,'Reset')
    for width in (320,390,768,1024,1440,1920):
        p.set_viewport_size({'width':width,'height':844 if width<768 else 960})
        for theme in ('night','day'):
            if p.locator('.vector-app').get_attribute('data-theme')!=theme: click(p,'Switch to '+('Day' if theme=='day' else 'Night')+' mode')
            for t in ('Navigation','Energy','Climate','Vehicle','Media'):
                center_tab(p,t)
                assert p.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,theme,t)
                assert p.locator('.v-center').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,theme,t,'center')
                checks+=1
            for t in ('Vehicle','Climate','Charge','Trips'):
                phone_tab(p,t)
                assert p.locator('.v-phone').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,theme,t,'phone')
                assert p.locator('.v-phone nav').evaluate('e=>e.getBoundingClientRect().bottom<=e.closest(".v-phone").getBoundingClientRect().bottom'),(width,theme,t,'clipped nav')
                checks+=1
        if width==390: shot(p,'mobile-final')
    print('PASS',checks,'viewport/theme/surface checks')
    # Gallery integration like other projects; local iframe avoids external embedding.
    p.set_viewport_size({'width':1440,'height':960});p.goto(BASE+'/')
    p.locator('#dock [data-app-id="figma"]').click();heading(p,'Design projects')
    expect(p.locator('.figma-project-card')).to_have_count(7)
    for name in ('Prism Design System','NEXUS','Synapse','Aura','FORMA','VECTOR'):
        expect(p.get_by_role('heading',name=name,exact=True)).to_be_visible()
    p.get_by_role('searchbox',name='Search design files').fill('vector')
    expect(p.locator('.figma-project-card')).to_have_count(1);click(p,'View VECTOR case study')
    heading(p,'VECTOR');text(p,'A calmer cockpit. A clearer drive.')
    figures=p.locator('#figma .vector-project figure img')
    for i in range(figures.count()):
        figures.nth(i).scroll_into_view_if_needed();figures.nth(i).evaluate('e=>e.decode()')
    assert figures.count()==13,figures.count()
    assert figures.evaluate_all('es=>es.every(i=>i.naturalWidth===1920&&i.naturalHeight===1080)')
    p.locator('#figma .nexus-study').evaluate('e=>e.scrollTop=0')
    p.screenshot(path=str(OUT/'portfolio-case-study.png'))
    click(p,'Live experience');f=p.frame_locator('iframe[title="Vector interactive cockpit simulator"]')
    heading(f,'Prepare route');expect(p.get_by_role('link',name='Open in new tab')).to_have_attribute('href','/vector.html')
    stage(f,'Review route on phone');click(f.get_by_role('region',name='Mobile companion'),'Send to vehicle');heading(f,'Synchronized')
    p.screenshot(path=str(OUT/'embedded.png'));click(p,'Case study');expect(p.locator('iframe[title="Vector interactive cockpit simulator"]')).to_have_count(0)
    click(p,'All projects');p.get_by_role('searchbox',name='Search design files').fill('');expect(p.locator('.figma-project-card')).to_have_count(7)
    print('PASS seven-project gallery, search, all 13 Figma boards, live embedded simulator and return')
    for width in (390,):
        p.set_viewport_size({'width':width,'height':844});p.goto(BASE+'/');p.locator('#dock [data-app-id="figma"]').click();heading(p,'Design projects');click(p,'View VECTOR case study');click(p,'Live experience')
        heading(f,'Prepare route');assert f.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        p.screenshot(path=str(OUT/'embedded-mobile.png'));click(p,'Case study');click(p,'All projects')
    print('PASS narrow embedded portfolio navigation')
    assert not errors,errors
    assert not local_bad,local_bad
    print('PASS no uncaught errors or failed local assets (deployment-only Vercel analytics excluded)')
    b.close()
