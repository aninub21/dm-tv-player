const vm=require('vm'),assert=require('assert'),fs=require('fs');
const setup=fs.readFileSync('test-remote.js','utf8').split("require('./tv/app.js')")[0];
const app=fs.readFileSync('tv/app.js','utf8');
const ctx={require,console,setTimeout,clearTimeout,clearInterval,setInterval};ctx.global=ctx;
vm.runInNewContext(setup+ `
Object.values(els).forEach(e=>Object.defineProperty(e,'innerHTML',{set(v){this.children=[];}}));
const queue=[];
global.XMLHttpRequest=class{open(m,u){this.url=u}send(){queue.push(this)}abort(){this.aborted=true}};
function finish(x,obj){x.status=200;x.responseText=JSON.stringify(obj);x.onload()}
function press(keyCode){for(const f of ['keydown','keyup'])events[f]({keyCode,preventDefault(){}})}
`+app+`

els.query.readOnly=true;
const hum={id:'xhum',username:'humtv',screenname:'HUM TV',verified:true};
const fan={id:'xcopy',username:'hum_tv_fan',screenname:'HUM TV'};
for(const q of ['hum tv','HUM    TV','humtv','Hum-TV','hum.tv','hum_tv','HUM TV Official']){
 queue.length=0;els.query.value=q;els.search.click();
 const batch=queue.splice(0);
 const req=batch.find(x=>x.url.includes('/user/humtv?'));
 assert(req,q);finish(req,hum);
 for(const x of batch)if(x!==req)finish(x,{list:x.url.includes('/users?')?[fan]:[]});
 assert.equal(els.exactBox.hidden,false);assert.equal(els.exactRow.children.length,1);
 assert.equal(els.exactRow.children[0].user.id,'xhum');if(q==='hum tv')assert.equal(els.people.children[0].user.id,'xcopy');
}
queue.length=0;els.query.value='Drama';els.search.click();
const batch21=queue.splice(0),copy={id:'copy',username:'drama',screenname:'Drama',followers_total:999999};
const real={id:'real',username:'drama_tv',screenname:'Drama TV',verified:true,followers_total:40};
const real2={id:'real2',username:'dramanews',screenname:'Drama',verified:true};
finish(batch21.find(x=>x.url.includes('/user/drama?')),copy);
assert(els.exactBox.hidden);els.sources.children[0].focus();
finish(batch21.find(x=>x.url.includes('/users?')),{list:[copy,real,real2]});
assert.equal(els.exactRow.children.map(b=>b.user.id).join(),'real2,real');
assert.equal(els.sources.children[0].user.id,'copy');assert.equal(document.activeElement.user.id,'copy');
assert(els.exactRow.children.every(b=>b.user.verified===true));
for(const x of batch21.filter(x=>x.url.includes('/videos?')))finish(x,{list:[]});
assert.equal(els.exactRow.children.length,2);
queue.length=0;els.query.value='@drama';els.search.click();finish(queue.shift(),copy);
assert.equal(els.profileName.textContent,'Drama');
console.log('Verified partial matches beat exact unverified and popular accounts, focus and direct lookup passed');
queue.length=0;els.query.value='@humtv';els.search.click();finish(queue.shift(),hum);
assert.equal(els.profileName.textContent,'HUM TV ✓');
els.query.focus();press(13);assert(!els.keypad.hidden);press(38);press(38);assert.equal(document.activeElement.textContent,'Clear');press(13);assert.equal(els.query.value,'');
const key=label=>els.keypad.children.flatMap(r=>r.children).find(n=>n.textContent===label).click();
for(const c of ['h','u','m','Space','t','v','z','⌫'])key(c);
assert.equal(els.query.value,'hum tv');queue.length=0;key('Done');assert(els.keypad.hidden);assert(!els.eraseQuery.hidden);
const requests=queue.splice(0);finish(requests.find(x=>x.url.includes('/user/humtv?')),{});
const fallback=queue.shift();assert(fallback.url.includes('fields=id,username,screenname'));finish(fallback,hum);
assert.equal(els.exactRow.children[0].user.id,'xhum');
press(39);assert.equal(document.activeElement.id,'browse');press(37);press(37);assert.equal(document.activeElement.id,'eraseQuery');press(13);
assert.equal(els.query.value,'');assert(els.eraseQuery.hidden);assert(els.exactBox.hidden);assert.equal(document.activeElement.id,'query');
for(const req of requests)finish(req,{list:[hum]});assert(els.exactBox.hidden);
press(13);key('TV keys');assert(els.keypad.hidden);assert(!els.query.readOnly);els.query.readOnly=true;
els.query.value='ARY Digital';queue.length=0;els.search.click();assert(queue.some(x=>x.url.includes('/user/arydigitalofficial?')));
console.log('Exact channel variants, direct handles, fallback, keyboard Clear, Backspace, header Clear, stale requests and TV keys passed');
function video(id,owner,handle,title,duration=2000){return {id,owner,'owner.screenname':'ARY Digital','owner.username':handle,title,duration}}
queue.length=0;
els.query.value='Ishq Murshid';els.search.click();const stale=queue.splice(0);
els.query.value='Kabhi Main Kabhi Tum';els.search.click();
const title=els.query.value,source={id:'ary',username:'arydigitalofficial',screenname:'ARY Digital',verified:true};
const first=video('a1','ary',source.username,title+' Episode 1'),second=video('a2','ary',source.username,title+' Episode 2');
const third=video('x1','fan','arydigitalofficial2',title+' Episode 1');
const verified=video('v1','news','newsdesk',title+' Episode 2');verified['owner.verified']=true;
for(const x of queue.splice(0).reverse()){
 if(x.url.includes('/user/arydigitalofficial/videos'))finish(x,{list:[second,first,video('clip','ary',source.username,title+' Episode 1 Promo'),video('dup','ary',source.username,title+' Episode 1',10)]});
 else if(x.url.includes('/user/arydigitalofficial?'))finish(x,source);
 else if(x.url.includes('/videos?'))finish(x,{list:[third,verified,first],has_more:true});
 else finish(x,{list:[]});
}
for(const req of stale)finish(req,{list:[video('late','hum','humtv','Ishq Murshid Episode 2')]});
assert.equal(els.exactRow.children.map(b=>b.user.id).join(),'ary,news');
assert.equal(els.quickSeries.children.length,4);
assert.equal(els.publisherVideos.children.map(n=>n.video.id).join(),'a1,a2,clip');
assert.equal(els.verifiedVideos.children[0].video.id,'v1');
assert.equal(els.results.children[0].video.id,'x1');
els.more.focus();els.more.click();finish(queue.pop(),{list:[third,video('x2','fan','arydigitalofficial2',title+' Episode 2')]});
assert.equal(els.results.children.length,3);
assert.equal(document.activeElement.video.id,'x2');
els.quickSeries.children[1].click();assert(!els.watch.hidden);assert(els.title.textContent.includes('Episode 1'));
press(10009);assert.equal(document.activeElement.video.id,'a1');press(10009);assert.equal(els.query.value,title);assert(els.identity.hidden);
console.log('Broadcaster first, handle impersonation, verified tier, stale responses, duplicate episodes, pagination, Play all and Back passed');
`,ctx);
process.exit(0);
