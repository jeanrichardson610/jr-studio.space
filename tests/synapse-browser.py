from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os, tempfile
ROOT=Path(__file__).resolve().parent.parent
ASSETS=Path(tempfile.mkdtemp(prefix='synapse-qa-'))
BASE=os.environ.get('SYNAPSE_BASE_URL','http://127.0.0.1:4173')
def click(p,name,exact=True): p.get_by_role('button',name=name,exact=exact).click()
def nav(p,label):
    if p.viewport_size['width']<768:
        click(p,'More');p.get_by_role('dialog').get_by_role('button',name=label,exact=True).click()
    else: p.locator('.sy-rail').get_by_role('button',name=label,exact=True).click()
def screenshot(p,name):
    p.evaluate('document.fonts.ready');p.wait_for_timeout(300);p.screenshot(path=str(ASSETS/name))
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True, **({'executable_path':os.environ['CHROMIUM_EXECUTABLE']} if 'CHROMIUM_EXECUTABLE' in os.environ else {}))
 p=b.new_page(viewport={'width':1440,'height':960},device_scale_factor=1)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(BASE+'/synapse.html');expect(p.get_by_role('heading',name='Good morning, Maya.')).to_be_visible()
 click(p,'Resume project');expect(p.get_by_role('heading',name='Project Atlas',exact=True)).to_be_visible()
 nav(p,'Conversations');screenshot(p,'conversation.png')
 click(p,'Manage context');expect(p.get_by_role('dialog').get_by_role('checkbox').last).to_be_disabled();p.get_by_role('dialog').get_by_role('checkbox').nth(2).uncheck();click(p,'Apply context');expect(p.get_by_text('2 included sources',exact=False).first).to_be_visible();print('PASS context restriction')
 click(p,'New thread');click(p,'Start conversation');click(p,'Use sample prompt');p.get_by_label('Simulate next generation failure').check();click(p,'Generate');expect(p.get_by_text('Generation interrupted',exact=True).last).to_be_visible(timeout=6000);click(p,'Retry');expect(p.get_by_role('button',name='Create artifact')).to_be_visible(timeout=6000)
 click(p,'Inspect source');expect(p.get_by_role('dialog')).to_contain_text('We want to show why we made the decision.');p.keyboard.press('Escape');expect(p.get_by_role('dialog')).not_to_be_visible();print('PASS failure retry & inspector keyboard')
 click(p,'Create artifact');p.get_by_role('dialog').get_by_label('Artifact title').fill('Atlas test draft');click(p,'Create private artifact');expect(p.get_by_role('heading',name='Atlas test draft').first).to_be_visible();expect(p.get_by_text('Document Studio · Draft v1',exact=False)).to_be_visible();click(p,'Generate rewrite');click(p,'Dismiss');expect(p.get_by_text('Document Studio · Draft v1',exact=False)).to_be_visible();click(p,'Generate rewrite');click(p,'Apply rewrite');expect(p.get_by_text('Document Studio · Draft v2',exact=False)).to_be_visible();click(p,'History');click(p,'Restore version 1');expect(p.get_by_text('Document Studio · Draft v3',exact=False)).to_be_visible()
 nav(p,'Library');expect(p.get_by_role('heading',name='Atlas test draft')).to_be_visible();print('PASS artifact promotion & revision/restore')
 nav(p,'Documents');p.get_by_role('button',name='Open artifact').first.click();screenshot(p,'document.png')
 nav(p,'Canvas');click(p,'AI propose');click(p,'Dismiss');expect(p.get_by_text('5 saved nodes',exact=False)).to_be_visible();click(p,'AI propose');click(p,'Accept node');expect(p.get_by_text('6 saved nodes',exact=False)).to_be_visible();print('PASS Canvas stage/review')
 nav(p,'Research');click(p,'Inspect conflict');click(p,'Keep conflict open');expect(p.get_by_text('OPEN / REVIEWED')).to_be_visible();click(p,'Switch to Paper theme');screenshot(p,'research.png');click(p,'Draft synthesis');expect(p.get_by_role('heading',name='Pilot evidence synthesis').first).to_be_visible();print('PASS synthesis & Paper theme')
 nav(p,'Agents');p.get_by_label('Simulate next run failure').check();click(p,'Test run');expect(p.get_by_text('Step failed',exact=False).first).to_be_visible(timeout=8000);click(p,'Retry checkpoint');expect(p.get_by_role('heading',name='Approval required')).to_be_visible(timeout=8000);click(p,'Reject');expect(p.get_by_text('0 simulated effects logged',exact=False)).to_be_visible();click(p,'Start new test run');expect(p.get_by_role('heading',name='Approval required')).to_be_visible(timeout=8000);click(p,'Approve share');expect(p.get_by_text('1 simulated effects logged',exact=False)).to_be_visible(timeout=6000);print('PASS agent failure and reject/approve simulation')
 nav(p,'Conversations');p.get_by_label('Ask a question or refine this artifact').fill('Compare the pilot evidence again');click(p,'Generate');click(p,'Stop',exact=True);expect(p.get_by_text('Generation stopped',exact=True).last).to_be_visible();print('PASS explicit stop')
 p.reload();expect(p.locator('.synapse-app')).to_have_attribute('data-theme','paper');expect(p.get_by_label('Ask a question or refine this artifact')).to_have_value('Compare the pilot evidence again');print('PASS reload persistence')
 # responsive checks on 8 destinations, both themes, reference and edge widths
 count=0
 for width in [320,360,390,767,768,1024,1199,1200,1440]:
  p.set_viewport_size({'width':width,'height':844 if width<768 else 960})
  for theme in ['paper','ink']:
   if p.locator('.synapse-app').get_attribute('data-theme')!=theme: click(p,'Switch to '+('Paper' if theme=='paper' else 'Ink')+' theme')
   for label in ['Home','Overview','Conversations','Research','Documents','Canvas','Agents','Library']:
    nav(p,label)
    size=p.locator('.sy-scroll').evaluate('(e)=>[e.clientWidth,e.scrollWidth]')
    if size[1]>size[0]+2: raise AssertionError((width,theme,label,size))
    count+=1
 print('PASS',count,'responsive navigation/overflow checks')
 p.set_viewport_size({'width':390,'height':844});click(p,'Demo settings');click(p,'Reset demo data');nav(p,'Conversations');p.locator('.sy-scroll').evaluate('(el)=>el.scrollTop=0');screenshot(p,'mobile.png')
 # Gallery test in same context (keeps state, verify original projects).
 p.set_viewport_size({'width':1440,'height':960});p.goto(BASE+'/');p.wait_for_timeout(1600)
 p.locator('#dock [data-app-id="figma"]').click();expect(p.get_by_role('heading',name='Design projects')).to_be_visible(timeout=6000)
 expect(p.get_by_role('heading',name='Prism Design System')).to_be_visible();expect(p.get_by_role('heading',name='NEXUS',exact=True)).to_be_visible()
 click(p,'View Synapse case study');expect(p.get_by_text('From thought to trusted outcome.')).to_be_visible();click(p,'Live experience');expect(p.locator('#figma .synapse-app')).to_be_visible(timeout=6000);expect(p.locator('#figma .sy-page-head h1')).to_be_visible();print('PASS JR Studio gallery and embedded live experience')
 print('PAGE ERRORS',errors)
 p.screenshot(path=str(ASSETS/'synapse-embedded.png'))
 print('Screenshots:',ASSETS)
 assert not errors,errors
 b.close()
