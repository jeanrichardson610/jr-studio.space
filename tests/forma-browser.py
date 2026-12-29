"""Run with pip install playwright; use Chromium installed at /usr/bin/chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json, os
ROOT=Path(__file__).resolve().parents[1] / "public" / "projects" / "forma"
URL=os.environ.get("FORMA_TEST_URL",ROOT.joinpath("index.html").as_uri())
OUT=Path(os.environ.get("FORMA_QA_DIR","/tmp/forma-qa")); OUT.mkdir(exist_ok=True,parents=True)
routes=['home','catalog','catalog?category=Lighting','product/globe','product/chair','collections','collection/quiet','room','journal','article/making','search?q=timber','bag','wishlist','signin','support?topic=privacy']
checks=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('FORMA_CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
  ctx=b.new_context(viewport={'width':1440,'height':1000})
  p=ctx.new_page(); errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  def go(route):
    p.goto(URL+'#'+route); p.wait_for_selector('main'); p.evaluate('document.fonts.ready'); p.wait_for_timeout(70)
  def check_layout(width,route):
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'{width} {route}: horizontal overflow'
    bad=p.locator('img').evaluate_all('(els)=>els.filter(x=>!x.complete||!x.naturalWidth).map(x=>x.src)')
    assert not bad,(width,route,bad)
  def shot(name):p.screenshot(path=str(OUT/(name+'.png')),full_page=False)
  for w in [1440,768,390,360]:
    p.set_viewport_size({'width':w,'height':900})
    for route in routes:
      go(route);check_layout(w,route)
      if w in [1440,390] and route in ['home','catalog','product/globe','room','collections','journal']:shot(f'{w}-{route.replace("/","-")}')
    checks.append(f'{w}px: {len(routes)} routes, images loaded and no horizontal overflow')
  p.set_viewport_size({'width':1440,'height':1000});go('catalog')
  p.get_by_role('button',name='Lighting',exact=True).click()
  assert p.get_by_text('4 pieces',exact=True).is_visible()
  p.get_by_label('In stock only',exact=True).check()
  assert p.get_by_text('3 pieces',exact=True).is_visible()
  p.get_by_label('Ceramic & clay',exact=True).check()
  assert p.get_by_text('No pieces found.').is_visible()
  p.get_by_role('button',name='Clear filters',exact=True).click()
  assert p.get_by_text('12 pieces',exact=True).is_visible()
  p.locator('.desktop-sort select').select_option('low')
  assert p.locator('.product-card h4').first.inner_text()=='Low ceramic bowl'
  checks.append('Catalog: category, availability, no-results recovery and sorting')
  go('search?q=globe');assert p.get_by_text('1 result for “globe”').is_visible()
  go('product/globe');p.get_by_role('button',name='View 2',exact=True).click()
  p.get_by_role('button',name='View full image',exact=True).click()
  assert p.locator('dialog[open]').is_visible()
  p.get_by_role('button',name='Next →').click();assert p.get_by_text('3 / 4').is_visible()
  p.keyboard.press('Escape')
  p.get_by_role('button',name='Warm bronze').click()
  assert p.get_by_role('button',name='Currently unavailable').is_disabled()
  p.get_by_role('button',name='Polished steel').click()
  p.locator('.product-info').get_by_role('button',name='Save to wishlist',exact=True).click()
  go('wishlist');assert p.locator('.product-card').count()==1
  go('product/globe');p.get_by_role('button',name='Increase quantity').click()
  assert p.get_by_role('button',name='Add to bag — $720').is_visible()
  p.get_by_role('button',name='Add to bag — $720').click()
  assert p.get_by_role('dialog').is_visible();shot('1440-bag-drawer')
  p.get_by_role('link',name='View bag').click();expect(p.locator('.bag-list .bag-item')).to_have_count(1)
  p.get_by_role('button',name='Decrease quantity').click();assert p.get_by_text('$360',exact=True).count()>=2
  p.get_by_role('link',name='Continue to checkout').click();p.wait_for_selector('#delivery-form')
  assert p.get_by_text('$406.80',exact=True).is_visible();shot('1440-delivery')
  p.get_by_role('radio',name='Express delivery').check()
  assert p.get_by_text('$420.80',exact=True).is_visible()
  p.get_by_role('button',name='Continue to payment').click();p.wait_for_selector('#payment-form')
  p.get_by_role('radio',name='Declined').check()
  p.get_by_role('button',name='Place order — $420.80').click()
  assert p.get_by_role('alert').is_visible();shot('1440-declined')
  p.get_by_role('radio',name='Approved').check()
  p.get_by_role('button',name='Place order — $420.80').click()
  p.wait_for_selector('.confirmation');assert p.get_by_text('Thank you, Alex.').is_visible();shot('1440-confirmation')
  go('bag');assert p.get_by_text('Your bag is empty.').is_visible()
  go('signin');p.get_by_role('button',name='Continue as Alex').click()
  p.wait_for_selector('.account-content');assert p.get_by_text('Hello, Alex.').is_visible()
  go('order');assert p.get_by_text('FRM-1042').is_visible()
  go('account');p.get_by_role('button',name='Demo scenarios').click()
  p.get_by_role('button',name='Add unavailable floor light').click();p.wait_for_selector('.bag-list .bag-item.unavailable')
  assert p.get_by_role('button',name='Continue to checkout').is_disabled()
  p.get_by_role('button',name='Remove',exact=True).click();assert p.get_by_text('Your bag is empty.').is_visible()
  checks.append('Search, gallery, unavailable finish, wishlist, quantity, bag drawer, shipping, decline/retry, order, account and unavailable bag recovery')
  p.set_viewport_size({'width':390,'height':844});go('home');go('catalog')
  p.get_by_role('button',name='Filter & sort',exact=True).click()
  p.get_by_role('dialog').get_by_label('Lighting',exact=True).check()
  p.get_by_role('dialog').get_by_label('In stock only',exact=True).check()
  p.get_by_role('button',name='Show 3 pieces').click()
  assert p.get_by_text('3 pieces',exact=True).is_visible()
  go('product/globe');p.get_by_role('button',name='Add to bag — $360').click()
  p.get_by_role('link',name='View bag').click();expect(p.locator('.bag-list .bag-item')).to_have_count(1);p.get_by_role('link',name='Continue to checkout').click()
  for route in ['bag','delivery','payment','confirmation','account','order','address','profile']:
    go(route);check_layout(390,route);shot('390-'+route)
  checks.append('390px: filter sheet, bag and 8 checkout/account routes')
  assert not errors,errors
  checks.append('No uncaught JavaScript errors')
  b.close()
print(json.dumps(checks,indent=2))
