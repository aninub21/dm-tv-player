const fs=require('fs'),assert=require('assert'),events={},els={},calls=[];
const actions=[],store={},inits=[];
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
global.window=global;global.addEventListener=(k,f)=>events[k]=f;global.scrollTo=()=>{};
function el(tagName,id){
 return {setAttribute(){},contentWindow:{postMessage(d,o){if(d.init)inits.push(d);else if(d.action)actions.push(d);else calls.push([d.key,o])}},tagName:tagName.toUpperCase(),id,children:[],style:{},isConnected:true,style:{},focus(){document.activeElement=this;if(events.focusin)events.focusin({target:this});if(this.onfocus)this.onfocus()},blur(){},addEventListener(){},click(){this.onclick()},appendChild(n){this.children.push(n);n.parentNode=this;if(n.id)els[n.id]=n},removeChild(n){this.children=this.children.filter(x=>x!==n);n.parentNode=null},getContext(){return {fillRect(){}}},getBoundingClientRect(){return {left:this.left||0,top:0,width:50,height:30}},offsetWidth:50,offsetHeight:30}
}
for(const [,tag,id] of fs.readFileSync('tv/index.html','utf8').matchAll(/<(\w+) id="(\w+)"/g))els[id]=el(tag,id);
els.controlrow.children=Array.from({length:10},()=>el('span'));els.history.left=100;
els.prefs.hidden=true;els.exit.hidden=true;els.results.parentNode=els.feed;els.identity.hidden=true;els.discover.parentNode=els.side;els.feed.querySelectorAll=()=>[els.results];
global.Image=class{set src(s){this.onload()}};

global.document={body:{contains:()=>true},getElementById:id=>els[id],createElement:el,querySelectorAll:q=>q==='button,input'?[els.search,els.history]:[],addEventListener:(k,f)=>events[k]=f};
global.XMLHttpRequest=class{open(m,u){this.url=u}send(){this.status=200;this.responseText=JSON.stringify(this.url.endsWith('/pair')?{matrix:['1'],key:'a'}:this.url.endsWith('/poll')?{session:'b',name:'User'}:{list:[{id:'x1',thumbnail_1080_url:'https://s2.dmcdn.net/k/1080.jpg',thumbnail_480_url:'https://s2.dmcdn.net/k/480.jpg','owner.screenname':'Channel One',filmstrip_60_url:'https://s2.dmcdn.net/k/demo',title:'Jaan Nisar Episode 44',owner:'tv'},{id:'x2',thumbnail_480_url:'https://s1.dmcdn.net/example',title:'Jaan Nisar Episode 45',owner:'other'},{id:'x3',title:'Jaan Nisar Episode 45 Promo',owner:'tv'},{id:'x4',title:'Jaan Nisar Episode 45',owner:'tv'}]});this.onload()}};
global.dailymotion={createPlayer:async()=>({getState:async()=>({videoTime:30,videoDuration:90,playerIsPlaying:true}),pause:()=>calls.push('pause'),play:()=>calls.push('play'),seek:t=>calls.push(t),destroy:()=>calls.push('destroy')})};
require('./tv/app.js');
const key=async keyCode=>{events.keydown({keyCode,preventDefault(){}});events.keyup({keyCode,preventDefault(){}});await new Promise(r=>setImmediate(r))};
(async()=>{
 assert.equal(els.categories.children.length,19);
 els.query.readOnly=true;els.query.focus();await key(39);assert.equal(document.activeElement.id,'browse');await key(37);assert.equal(document.activeElement.id,'query');
 els.discover.focus();await key(10009);assert.equal(els.exit.hidden,false);assert.equal(document.activeElement.id,'stay');
 await key(39);assert.equal(document.activeElement.id,'quit');await key(37);await key(13);assert(els.exit.hidden);assert.equal(document.activeElement.id,'discover');
 await key(39);assert.equal(document.activeElement,els.results.children[0]);assert.equal(document.activeElement.children[2].textContent,'Channel One  ›');
await new Promise(r=>setTimeout(r,950));assert.equal(document.activeElement.children[0].children[1].style.opacity,'1');
 assert(document.activeElement.children[0].children[1].style.backgroundImage.includes('1080.jpg'));
 const tile=els.results.children[0];tile.focus();await key(13);assert.equal(els.watch.hidden,false);
 const origin='https://aninub21.github.io';
 function active(){return els.stage.children.at(-1).children[0]}
 function msg(type,value){events.message({origin,source:active().contentWindow,data:{dm7:type,value}})}
 assert.equal(active().src,origin+'/dm-tv-player/#x1');
 msg('ready','x1');msg('v8','x1');msg('progress',{time:76,duration:3600});msg('quality','720');
 msg('v9','x1');msg('state9',{speed:1,speeds:[1,1.25],tracks:['en','ur'],time:76,duration:3600});await key(38);assert.equal(els.watch.className,'split');await key(40);await key(40);await key(13);await key(40);await key(13);assert.equal(els.watch.className,'');assert.deepStrictEqual(actions.at(-1),{action:'speed',value:1.25});await key(38);await key(40);await key(39);await key(40);await key(13);assert.deepStrictEqual(actions.at(-1),{action:'cc',value:'en'});
 await key(40);assert.equal(els.controlrow.children[3].className,'active');await key(40);assert.equal(els.hud.className,'suggesting');await key(38);await key(39);await key(39);await key(39);await key(13);assert.equal(els.panel.hidden,false);await key(13);
for(const code of [13,39,37,415,10009])await key(code);
 assert.deepStrictEqual(calls.map(c=>c[0]),[13,39,37,415]);assert.equal(document.activeElement,tile);
 els.resume.click();els.results.children.at(-1).click();msg('v8','x1');assert.equal(inits.at(-1).resume,76);assert.equal(inits.at(-1).quality,'720');
 msg('end','x1');assert(els.message.textContent.includes('Next in 8s'));
 await new Promise(r=>setTimeout(r,8100));assert.equal(active().src,origin+'/dm-tv-player/#x4');await key(10009);
  els.signin.click();els.pair.click();els.server.value='https://test.example';els.save.click();els.pair.click();assert(!els.qr.hidden);
 await new Promise(r=>setTimeout(r,2800));assert.equal(els.signin.textContent,'Account');els.unlink.click();assert.equal(els.signin.textContent,'Sign in');
 await key(10009);els.settings.parentNode=els.side;els.newsNav.parentNode=els.side;
 els.settings.focus();assert.equal(els.side.className,'wide');await key(38);assert.equal(document.activeElement.id,'newsNav');await key(40);await key(13);
 assert.equal(document.activeElement.id,'playback');assert.equal(els.side.className,'');
 await key(40);await key(39);assert.equal(document.activeElement.id,'resolution');
 await key(13);assert.equal(JSON.parse(store.dmQ),'480');await key(40);const oldRate=els.rate.textContent;await key(13);assert.notEqual(els.rate.textContent,oldRate);assert(els.rate.textContent.includes(JSON.parse(store.pref9).speed+'×'));
 await key(37);await key(40);await key(13);assert.equal(document.activeElement.id,'sleep');
 let expire;const normalTimer=global.setTimeout;
 global.setTimeout=(fn,ms,...rest)=>ms===900000?(expire=fn,0):normalTimer(fn,ms,...rest);
 await key(13);global.setTimeout=normalTimer;assert(els.sleep.textContent.includes('15 min'));
 await key(37);await key(40);await key(39);await key(40);await key(13);assert.equal(JSON.parse(store.options15).delay,1000);
 await key(37);await key(40);await key(39);await key(13);assert.equal(document.body.className,'still');
 await key(37);await key(40);await key(39);await key(13);assert(JSON.parse(store.options15).paused);
 await key(40);await key(13);assert(JSON.parse(store.options15).hide);
 const original=store['dm-history'];await key(40);await key(13);assert.equal(store['dm-history'],original);
 await key(10009);assert.equal(document.activeElement.id,'privacy');await key(10009);assert(els.prefs.hidden);
 tile.click();msg('v8','x1');msg('progress',{time:164,duration:3600});assert.equal(store['dm-history'],original);
 expire();assert(els.watch.hidden&&els.exit.hidden);assert(els.keep.hidden);
 console.log('Expanded sidebar, settings navigation, defaults, timer expiry, preview delay, motion and paused history passed');
 els.settings.click();els.host.value='192.168.1.20';els.apply.click();tile.click();
 const frame=els.stage.children.at(-1).children[0];
 assert.equal(frame.src,'http://192.168.1.20:8787/player.html#x1');
 events.message({origin:'http://192.168.1.20:8787',source:frame.contentWindow,data:{dm7:'ready'}});
 await key(39);assert.deepStrictEqual(calls.at(-1),[39,'http://192.168.1.20:8787']);
 await key(40);await key(40);await key(10009);events.tizenhwkey({keyName:'back',preventDefault(){}});assert(els.watch.hidden&&els.exit.hidden);assert.equal(document.activeElement,tile);
 els.github.click();tile.click();assert.equal(active().src,'https://aninub21.github.io/dm-tv-player/#x1');
 await new Promise(r=>setTimeout(r,350));await key(10009);
 tile.focus();events.keydown({keyCode:13,preventDefault(){}});await new Promise(r=>setTimeout(r,730));events.keyup({keyCode:13,preventDefault(){}});
 assert.equal(els.identity.hidden,false);assert.equal(els.heading.textContent,'Latest uploads');
 assert.equal(els.results.className,'row uploads');
 const grid=els.results;
 Object.defineProperty(grid,'innerHTML',{set(){this.children=[];}});
 els.uploadsTab.focus();await key(39);assert.equal(document.activeElement.id,'seriesTab');await key(13);
 assert.equal(els.heading.textContent,'Series  ·  1');assert.equal(grid.children[0].seriesId,'jaannisar:1');
 await key(40);await key(13);assert.deepEqual(grid.children.slice(0,-1).map(b=>b.video.id),['x1','x4']);
 assert(!els.extrasTab.hidden);els.extrasTab.click();assert.equal(grid.children[0].video.id,'x3');
 await key(10009);assert.equal(grid.children[0].video.id,'x1');assert.equal(document.activeElement.video.id,'x4');await key(37);assert.equal(document.activeElement.video.id,'x1');
 await key(13);assert(!els.watch.hidden);msg('v8','x1');msg('end','x1');assert(els.message.textContent.includes('Jaan Nisar Episode 45'));
 await key(10009);assert.equal(document.activeElement.video.id,'x1');
 await key(10009);assert.equal(document.activeElement.seriesId,'jaannisar:1');
 await key(10009);assert.equal(els.heading.textContent,'Latest uploads');
 console.log('Series tab, channel isolation, extras, indexed autoplay and Back passed');
 grid.children=Array.from({length:10},()=>Object.assign(el('button'),{className:'tile',parentNode:grid}));
 grid.appendChild(els.more);els.more.hidden=false;
 grid.children[2].focus();await key(40);assert.equal(document.activeElement,grid.children[6]);
 await key(38);assert.equal(document.activeElement,grid.children[2]);
 await key(39);await key(39);assert.equal(document.activeElement,grid.children[3]);
 await key(40);await key(40);assert.equal(document.activeElement,grid.children[9]);
 await key(40);assert.equal(document.activeElement,els.more);
 await key(38);assert.equal(document.activeElement,grid.children[9]);
 await key(38);await key(38);await key(38);assert.equal(document.activeElement,els.uploadsTab);
 els.discover.click();assert.equal(els.results.className,'row');
 await new Promise(r=>setTimeout(r,510));await key(10009);assert(!els.exit.hidden);
 let quits=0;global.tizen={application:{getCurrentApplication:()=>({exit:()=>quits++})}};await key(39);await key(13);assert.equal(quits,1);
 console.log('HD focus, Search Right, player Back, duplicate Back, Cancel and Exit passed');
 console.log('Grid, partial row, pagination and Home passed');
 console.log('Remote, focus restoration and pairing simulation passed');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
