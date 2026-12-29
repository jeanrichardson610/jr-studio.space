/* global __dirname, URLSearchParams, console */
/* Dependency-free route and storefront state checks. Run: node tests/logic.test.cjs */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public/projects/forma');
const handlers={},storage=new Map(),dummy={innerHTML:'',open:false,className:'',classList:{add(){},remove(){}},addEventListener(){},setAttribute(){},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return null}};
const document={querySelector(){return dummy},querySelectorAll(){return []},addEventListener(type,fn){handlers[type]=fn},activeElement:dummy,title:''};
const location={hash:'#home'};
const window={scrollTo(){},scrollY:0,addEventListener(){},FORMA_IMAGE_DATA:null};
const ctx=vm.createContext({document,window,location,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},URLSearchParams,Intl,setTimeout:()=>1,clearTimeout(){},console,FormData:class{constructor(f){this.data=f.data}*[Symbol.iterator](){yield*Object.entries(this.data)}}});
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'app.js'),'utf8'),ctx);
const run=x=>vm.runInContext(x,ctx);
const ok=(condition,msg)=>assert.ok(condition,msg);
const eq=(x,y)=>assert.equal(x,y);
let checks=[];
eq(run('P.length'),12);eq(run('Object.keys(PHOTOS).length'),25);
const files=run('Object.values(PHOTOS)');
files.forEach(f=>ok(fs.statSync(path.join(root,'assets/images',f+'.png')).size>1000,f));
checks.push('12 fictional products and 25 local photography files verified');
const routes=['home','catalog','catalog?category=Lighting','product/globe','product/chair','product/floor','collections','collection/quiet','collection/living','room','journal','article/making','article/linen','article/gathering','search?q=timber','search?q=unknown','bag','wishlist','signin','support?topic=privacy'];
for(const r of routes){location.hash='#'+r;run('render()');ok(dummy.innerHTML.includes('<main id="main"'),'route '+r);ok(!dummy.innerHTML.includes('undefined'),'no undefined '+r);ok(!dummy.innerHTML.includes('NaN'),'no NaN '+r);for(const m of dummy.innerHTML.matchAll(/src="(assets\/images\/[^"]+)"/g))ok(fs.existsSync(path.join(root,m[1])),'missing '+m[1])}
checks.push(routes.length+' public route renders, valid local image references');
run('state.filters={category:["Lighting"],material:[],price:[],stock:false}');eq(run('filterProducts().length'),4);
run('state.filters.stock=true');eq(run('filterProducts().length'),3);
run('state.filters.material=["Ceramic & clay"]');eq(run('filterProducts().length'),0);
run('state.filters={category:[],material:[],price:[],stock:false};state.sort="low"');eq(run('filterProducts()[0].id'),'bowl');
run('state.sort="high"');eq(run('filterProducts()[0].id'),'round');
checks.push('Catalog filter intersection, empty result and both price orders verified');
run('state.finish="bronze"');ok(run('detail(product("globe")).includes("Currently unavailable")'));
run('state.finish="steel";state.qty=2');ok(run('detail(product("globe")).includes("Add to bag — $720")'));
eq(run('galleryKeys(product("globe")).length'),4);run('state.wishlist=["globe"]');ok(run('wishlist().includes("Globe table light")'));
checks.push('Product gallery, unavailable finish, quantity pricing and wishlist verified');
run('state.bag=[{id:"globe",qty:1,finish:"steel"}];state.shipping="standard"');eq(run('total()'),406.8);
run('state.shipping="express"');eq(run('total()'),420.8);
location.hash='#delivery';run('render()');ok(dummy.innerHTML.includes('delivery-form'));location.hash='#payment';run('render()');ok(dummy.innerHTML.includes('payment-form'));
run('state.decline=true');handlers.submit({target:{id:'payment-form',data:{}},preventDefault(){}});
ok(run('state.paymentError'));eq(run('bagCount()'),1);
run('state.decline=false');handlers.submit({target:{id:'payment-form',data:{}},preventDefault(){}});
eq(run('bagCount()'),0);eq(run('state.order.total'),420.8);eq(location.hash,'#confirmation');
run('render()');ok(dummy.innerHTML.includes('FRM-1042'));ok(dummy.innerHTML.includes('Thank you, Alex.'));
run('state.bag=[{id:"floor",qty:1,finish:"default"}]');ok(run('blocked()'));ok(run('bag().includes("disabled>Continue to checkout")'));
run('state.bag=[]');ok(run('bag().includes("Your bag is empty.")'));
checks.push('Standard/express totals, simulated decline retaining bag, approved order clearing bag, confirmation and unavailable-item block verified');
run('state.account=true');for(const r of ['account','order','address','profile']){location.hash='#'+r;run('render()');ok(dummy.innerHTML.includes('account-content'));ok(!dummy.innerHTML.includes('undefined'))}
run('save()');ok(storage.has('forma8-order'));ok(!storage.has('forma8-delivery'));checks.push('4 account/order routes; storage excludes delivery information');
console.log(checks.map(x=>'PASS: '+x).join('\n'));
