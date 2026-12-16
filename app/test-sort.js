const vm=require('vm'),assert=require('assert'),fs=require('fs');
const setup=fs.readFileSync('test-remote.js','utf8').split("require('./tv/app.js')")[0];
const app=fs.readFileSync('tv/app.js','utf8');
function boot(old){
 const c={require,console,setTimeout,clearTimeout,clearInterval,setInterval,old};c.global=c;
 vm.runInNewContext(setup+`
 Object.assign(store,old||{});
 Object.values(els).forEach(e=>Object.defineProperty(e,'innerHTML',{set(v){this.children=[];}}));
 const requests=[],open=XMLHttpRequest.prototype.open;
 XMLHttpRequest.prototype.open=function(m,u){requests.push(u);open.call(this,m,u)};
 function press(keyCode){for(const f of ['keydown','keyup'])events[f]({keyCode,preventDefault(){}})}
 `+app,c);return c;
}
const c=boot();
vm.runInNewContext(`
els.query.readOnly=true;els.query.focus();press(39);press(39);assert.equal(document.activeElement.id,'sortBy');
press(13);assert.equal(els.sortTitle.textContent,'Home highlights');press(40);press(10009);
assert(els.sortOverlay.hidden);assert(!store.sort22);
press(13);press(40);press(13);
assert.equal(JSON.parse(store.sort22).home,'recent');assert(requests.some(x=>x.includes('sort=recent&limit=16')));
els.settings.click();els.orderFeed.focus();press(39);assert.equal(document.activeElement.id,'order_home');
press(40);press(40);press(13);press(40);press(40);press(40);press(13);
assert.equal(JSON.parse(store.sort22).query,'visited');
els.orderShows.focus();press(39);press(13);press(40);press(13);
assert.equal(JSON.parse(store.sort22).uploads,'old');
els.order_episodes.click();press(40);press(13);assert.equal(JSON.parse(store.sort22).episodes,'last');
els.captionPref.click();assert.equal(JSON.parse(store.pref9).cc,'');els.captionPref.click();assert.equal(JSON.parse(store.pref9).cc,'en');els.boardMode.click();els.liveMode.click();els.countdown.click();els.picturePref.click();
assert(JSON.parse(store.options15).nativeKeys&&JSON.parse(store.options15).manual);
assert.equal(JSON.parse(store.options15).waitNext,10);assert.equal(JSON.parse(store.pref9).fit,'fill');
els.orderLists.focus();press(39);press(13);press(40);press(13);
store.dmList=JSON.stringify([{id:'b',title:'Beta'},{id:'a',title:'Alpha'}]);
press(10009);press(10009);els.saved.click();
assert.equal(els.results.children[0].video.id,'a');assert.equal(JSON.parse(store.dmList)[0].id,'b');
els.results.children[0].video.owner='tv';els.results.children[0].children[2].onclick({stopPropagation(){}});
assert(requests.some(x=>x.includes('/user/tv/videos?')&&x.includes('sort=old')));
els.seriesTab.click();els.results.children[0].click();
assert.equal(els.results.children[0].video.id,'x4');
els.sortBy.click();press(38);press(13);assert.equal(els.results.children[0].video.id,'x1');
`,c);
const d=boot(vm.runInNewContext('store',c));
vm.runInNewContext(`
assert.equal(els.heading.textContent,'Newest first');assert(els.order_query.textContent.includes('Most viewed'));
els.settings.click();els.sortReset.click();assert.equal(store.sort22,'{}');
assert.equal(JSON.parse(store.options15).waitNext,10);assert.equal(JSON.parse(store.dmList).length,2);
`,d);
console.log('Sort dialog, Back, server orders, episode reversal, library, settings, restart and reset passed');
process.exit(0);
