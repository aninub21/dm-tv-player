(function(){'use strict';var $=function(id){return document.getElementById(id);},current=null,term='',page=1,seq=0,last=null,memory={};
function get(k,d){try{var v=localStorage.getItem(k);return v===null?(memory[k]||d):JSON.parse(v);}catch(e){return memory[k]||d;}}
function put(k,v){memory[k]=v;try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function show(n){['home','watch','prefs','account','exit'].forEach(function(x){$(x).hidden=x!==n;});}
function valid(s){return /^[a-z0-9]+$/i.test(s||'');}
function idOf(s){var m=s.match(/^https?:\/\/(?:www\.)?dailymotion\.com\/video\/([a-z0-9]+)(?:[?/#_].*)?$/i)||s.match(/^https?:\/\/dai\.ly\/([a-z0-9]+)(?:[?/#].*)?$/i);return m&&m[1];}
var more=$('more'),atHome=true,previews=get('preview10',true),previewTimer,cycle,activeStrip,feedItems=[],cats=[],activeCat='',lastSide='discover',rows=[],mainQuery='',openList='',busyRows=0;
var catalog=[['','All'],['music','Music'],['sport','Sports'],['news','News'],['tv','TV'],['drama','Dramas'],['shortfilms','Movies'],['fun','Comedy'],['videogames','Gaming'],['tech','Tech'],['travel','Travel'],['lifestyle','Lifestyle'],['school','Education'],['animals','Animals'],['auto','Cars'],['people','Celebrities'],['creation','Creative'],['kids','Kids'],['webcam','Webcam']];
var motion=get('motion14',false),previewSeq=0;
var fields='id,title,owner,owner.screenname,owner.username,thumbnail_480_url,duration,views_total,created_time,filmstrip_60_url';
var hdFields='thumbnail_1080_url,thumbnail_720_url,first_frame_1080_url,first_frame_720_url';
function clock(t){t=Math.floor(t||0);return (t>=3600?Math.floor(t/3600)+':':'')+('0'+Math.floor(t/60)%60).slice(-2)+':'+('0'+t%60).slice(-2);}
function saved(v){return get('dmList',[]).some(function(x){return x.id===v.id;});}
function toggle(v){var h=get('dmList',[]),has=saved(v);h=h.filter(function(x){return x.id!==v.id;});if(!has)h.unshift(v);put('dmList',h.slice(0,100));}
function channel(v){return v['owner.screenname']||v['owner.username']||v.owner||'Dailymotion';}
function stats(v){
 var n=v.views_total,t=Math.floor(Date.now()/1000)-v.created_time,a=[];
 if(typeof n==='number')a.push((n>=1000000?(n/1000000).toFixed(1)+'M':n>=1000?(n/1000).toFixed(1)+'K':n)+' views');
 if(v.created_time){var units=t>=31536000?[31536000,'year']:t>=2592000?[2592000,'month']:t>=86400?[86400,'day']:t>=3600?[3600,'hour']:[60,'minute'];var num=Math.max(1,Math.floor(t/units[0]));a.push(num+' '+units[1]+(num>1?'s':'')+' ago');}
 return a.join('  ·  ');
}
function span(parent,c,s){var el=document.createElement('span');el.className=c;el.textContent=s||'';parent.appendChild(el);return el;}
function freeze(){
 previewSeq++;clearTimeout(previewTimer);clearInterval(cycle);
 if(activeStrip){activeStrip.style.opacity='0';activeStrip.className='strip';activeStrip.style.backgroundImage='none';activeStrip=null;}
}
function sheet(v){var u=v.filmstrip_60_url||'';return /^https:\/\/[a-z0-9.-]+\.dmcdn\.net\/[^"()\s]+$/i.test(u)?u:'';}
function position(el,i){i=Math.min(99,Math.max(0,Math.floor(i)));el.style.backgroundPosition=(i%10)*100/9+'% '+Math.floor(i/10)*100/9+'%';}
function maxPreview(b,v,el,token){
 function live(){return token===previewSeq&&activeStrip===el&&document.activeElement===b&&!current&&!document.hidden;}
 function display(data){
  if(!live())return;
  var list=[data.thumbnail_1080_url,data.thumbnail_720_url,v.thumbnail_480_url],first=[data.first_frame_1080_url,data.first_frame_720_url];
  function loadImage(urls,done){
   if(!live()||!urls.length)return;
   var u=urls.shift();
   if(!/^https:\/\/[a-z0-9.-]+\.dmcdn\.net\/[^"()\s]+$/i.test(u||''))return loadImage(urls,done);
   var img=new Image();
   img.onerror=function(){loadImage(urls,done);};
   img.onload=function(){if(live())done(u);};img.src=u;
  }
  function paint(u){el.className='strip sharp';el.style.backgroundPosition='center';el.style.backgroundImage='url("'+u+'")';el.style.opacity='1';}
  loadImage(list,paint);
  previewTimer=setTimeout(function(){loadImage(first,function(u){
   if(!live())return;
   var base=el.style.backgroundImage;
   paint(u);
   previewTimer=setTimeout(function(){if(live()){if(base&&base!=='none')el.style.backgroundImage=base;else el.style.opacity='0';}},2700);
  });},2000);
 }
 if(v.thumbnail_1080_url||v.thumbnail_720_url)return display(v);
 var req=new XMLHttpRequest();
 req.open('GET','https://api.dailymotion.com/video/'+v.id+'?fields='+hdFields,true);
 req.timeout=4000;req.onerror=req.ontimeout=function(){display(v);};
 req.onload=function(){var d;try{d=JSON.parse(req.responseText);}catch(e){}display(d&&d.thumbnail_1080_url?d:v);};req.send();
}
function preview(b,v,el){
 freeze();var url=sheet(v);if(!previews||document.hidden)return;
 if(!motion||!url){activeStrip=el;var token=previewSeq;previewTimer=setTimeout(function(){if(token===previewSeq)maxPreview(b,v,el,token);},opt.delay||520);return;}
 activeStrip=el;
 previewTimer=setTimeout(function(){
 var image=new Image();
 image.onload=function(){
 if(activeStrip!==el||document.activeElement!==b||current)return;
 el.style.backgroundImage='url("'+url+'")';var i=4;position(el,i);el.style.opacity='1';
 cycle=setInterval(function(){if(current||document.activeElement!==b||document.hidden){freeze();return;}i+=3;if(i>94){freeze();return;}position(el,i);},360);
 };image.src=url;
 },opt.delay||850);
}
function tile(v,target){
 if(!v||!valid(v.id))return;
 var dest=typeof target==='string'?target:'results',row=$(dest),b=document.createElement('button');b.className='tile';b.video=v;
 var cover=span(b,'thumb'),img=document.createElement('img');img.alt='';img.loading='lazy';if(/^https:\/\//.test(v.thumbnail_480_url||''))img.src=v.thumbnail_480_url;cover.appendChild(img);
 var strip=span(cover,'strip');
 if(v.duration||v.resume)span(cover,'badge',v.resume?'Resume '+clock(v.resume):clock(v.duration));
 if(v.resume&&(v.duration||v.lengthSeconds))span(cover,'bar').style.width=Math.min(100,100*v.resume/(v.duration||v.lengthSeconds))+'%';
 span(b,'label',v.title||v.id);var by=span(b,'by',channel(v)+'  ›');by.onclick=function(ev){ev.stopPropagation();openChannel(fromVideo(v));};span(b,'stats',stats(v));
 b.onfocus=function(){preview(b,v,strip);warm(row);};b.onblur=freeze;
 b.onclick=function(){last=b;play(v);};row.appendChild(b);
}
function recent(){
 var h=get('dm-history',[]).filter(function(v){return v.resume>0;});
 $('keep').hidden=opt.hide||!atHome||!h.length;
 $('recent').innerHTML='';sorted(h,'resume').slice(0,12).forEach(function(v){tile(v,'recent');});
}
function side(id){$(lastSide).className='';lastSide=id;$(id).className='active';}
function layout(home){expand(false);
 $('results').className='row';clearLookup();supplement=null;
 freeze();atHome=home;openList='';$('extra').hidden=!home;$('feed').scrollTop=0;$('results').scrollLeft=0;
 recent();more.hidden=true;
}
function api(params,done,light){
 var x=new XMLHttpRequest();
 function fail(){if(!light)api(params,done,1);else if(light===1)api(params,done,2);else done(null);}
 var who=params.match(/^PAGEUSER\/([a-z0-9]+)\&/i);
 var path=who?'user/'+who[1]+'/videos':'videos';
 var real=who?params.slice(who[0].length):params;
 x.open('GET','https://api.dailymotion.com/'+path+'?fields='+(light===2?'id,title,owner,owner.screenname,thumbnail_480_url,duration,created_time':light?fields:fields+','+hdFields)+'&'+real,true);
 x.timeout=12500;x.ontimeout=x.onerror=fail;x.onload=function(){
 var d;try{d=JSON.parse(x.responseText);}catch(e){}
 if(x.status!==200||!d||!Array.isArray(d.list))return fail();
 done(d);
 };x.send();
}
function filter(key){return key==='drama'?'search=Pakistani%20drama%20full%20episode':key?'channel='+key:'sort=trending';}
function warm(row){
 if(!atHome)return;
 var to=Math.min(rows.length,(row._index||0)+4);
 for(var i=0;i<to;i++)if(!rows[i].started)fetchRow(rows[i]);
}
function fetchRow(r){
 r.started=true;
 api(filter(r.code)+'&limit=12',function(d){
 if(!d||!d.list.length){r.started=false;return;}
 d.list.forEach(function(v){tile(v,r.id);});r.box.hidden=false;
 });
}
function makeRows(){
 catalog.slice(1).forEach(function(c,i){
 var box=document.createElement('div'),head=document.createElement('h2'),row=document.createElement('div');
 box.hidden=true;head.textContent=c[1];row.id='row'+i;row.className='row';row._index=i+1;
 box.appendChild(head);box.appendChild(row);$('extra').appendChild(box);
 rows.push({box:box,id:row.id,code:c[0]});
 var btn=document.createElement('button');btn.textContent=c[1];btn.onclick=function(){category(i+1);};$('categories').appendChild(btn);cats.push(btn);
 });
}
function expand(on){$('categories').hidden=!on;$('home').className=on?'expanded':'';}
$('browse').onclick=function(){expand(true);focus(cats[0]);};
function category(i){
 expand(false);
 activeCat=catalog[i][0];cats.forEach(function(b,j){b.className=j===i?'active':'';});side('discover');
 layout(!i);load(filter(activeCat),1,i?catalog[i][1]:'Trending now');if(document.activeElement&&document.activeElement.parentNode===$('categories'))focus($('browse'));if(!i)warm($('results'));
}
function homePage(){category(0);}
function listPage(id,title,h,empty){
 ++seq;side(id);layout(false);openList=id;cats.forEach(function(b){b.className='';});
 $('heading').textContent=title;$('results').innerHTML='';sorted(h,id).forEach(tile);$('status').textContent=h.length?'':empty;
}
function load(params,p,title){
 if(p===1){
  var area=scope(),sorting=order(area);
  if(area==='home'){params='sort='+sorting;title=sorting==='trending'?'Trending now':captions[sorting];}
  if(area==='category'&&sorting!=='normal')params+='&sort='+sorting;
  if(area==='uploads'){params+='&sort='+sorting;title=sorting==='recent'?'Latest uploads':'Uploads · '+captions[sorting];}
 }
 var ticket=++seq;mainQuery=params;page=p;
 if(p===1){$('results').innerHTML='';$('heading').textContent=title;}
 more.hidden=true;$('status').textContent='Loading…';
 api(params+'&limit=16&page='+p,function(d){
 if(ticket!==seq)return;
 if(!d){if(p>1){page--;more.hidden=false;focus(more);}$('status').textContent='Could not load videos. Select the category to retry.';return;}
 if(supplement&&searchMode==='query')supplement(d.list);if(more.parentNode)more.parentNode.removeChild(more);var n=$('results').children.length;d.list.forEach(tile);$('results').appendChild(more);$('status').textContent=d.list.length?'':'No videos found.';
 more.hidden=!d.has_more;
 if(p>1&&!current&&!$('home').hidden)focus(d.list.length?$('results').children[n]:$('results').children[n-1]||$('search'));
 });
}
var typingTimer,lookupToken=0,profileRequests=[],liveValue='',searchMode='',profiles=[],creator=null,previousView=null,holdTimer,held=false,heldButton=null;
var userFields='id,screenname,username,avatar_120_url,followers_total,verified';
function fold(q){return String(q||'').toLowerCase().replace(/[\s_@.-]+/g,'');}
function clearLookup(){resetChannel();ranked=null;playQueue=null;hidePriority();more.textContent='More videos';
 lookupToken++;clearTimeout(typingTimer);
 profileRequests.splice(0).forEach(function(x){try{x.abort();}catch(e){}});
 $('identity').hidden=$('matches').hidden=$('exactBox').hidden=true;$('exactRow').innerHTML='';
 $('people').innerHTML='';$('people').scrollLeft=0;searchMode='';creator=null;profiles=[];
}
function getUsers(path,done,wait){
 var token=lookupToken,x=new XMLHttpRequest();profileRequests.push(x);
 x.open('GET','https://api.dailymotion.com/'+path,true);x.timeout=wait||9000;
 x.onerror=x.ontimeout=function(){if(token===lookupToken)done(null);};
 x.onload=function(){if(token!==lookupToken)return;var data=null;try{if(x.status===200)data=JSON.parse(x.responseText);}catch(e){}done(data);};
 x.send();
}
function fromVideo(v){return {id:v.owner,screenname:channel(v),username:v['owner.username'],avatar_120_url:v['owner.avatar_120_url']};}
function avatar(u,div){
 div.textContent=(u.screenname||u.username||'?').slice(0,1).toUpperCase();
 var url=u.avatar_120_url;
 if(url&&/^https:\/\/[a-z0-9.-]+\.dmcdn\.net\//i.test(url)){
 var im=document.createElement('img');im.alt='';im.onerror=function(){im.hidden=true;};im.src=url;div.appendChild(im);
 }
}
function userLine(u){
 var a=[];if(u.username)a.push('@'+u.username);if(typeof u.followers_total==='number')a.push(u.followers_total.toLocaleString()+' followers');return a.join('  ·  ');
}
function profileCard(u,dest){
 var b=document.createElement('button');b.className='profile';b.user=u;
 avatar(u,span(b,'avatar'));var text=span(b,'channelText');
 span(text,'channelTitle',(u.screenname||u.username||u.id)+(u.verified===true?' ✓':''));
 span(text,'channelMeta',userLine(u));b.onclick=function(){openChannel(u);};$(dest==='sources'||dest==='exactRow'?dest:'people').appendChild(b);
}
function channelHandle(q){
 var raw=String(q||'').trim().toLowerCase().replace(/^@/,'').replace(/\s+/g,'');
 var aliases={humtv:'humtv',humtvofficial:'humtv',arydigital:'arydigitalofficial',arydigitalofficial:'arydigitalofficial',geotv:'geotv',harpalgeo:'geotv'};
 return Object.prototype.hasOwnProperty.call(aliases,fold(raw))?aliases[fold(raw)]:raw;
}
function channelsFor(q,token){
 var key=fold(q),raw=q.replace(/^@/,'').trim(),handle=channelHandle(q),found=Object.create(null),pin=null;
 var usable=/^[a-z0-9_.-]{2,80}$/i.test(handle)&&!/^\.+$/.test(handle);
 function add(u){
  if(!key||!u||!valid(u.id))return;
  var name=fold(u.screenname),user=String(u.username||'').toLowerCase(),tag=fold(user);
  var exact=usable&&user===handle;
  var score=exact?100:tag===key?70:name===key?60:tag.indexOf(key)===0||name.indexOf(key)===0?35:tag.indexOf(key)>=0||name.indexOf(key)>=0?15:0;
  if(!score)return;
  if(u.verified===true)score+=5;
  if(networks.indexOf(user)>=0)score+=8;
  var old=found[u.id];
  if(old){
   u.verified=old.verified===true||u.verified===true;
   score=Math.max(old.score,score);
   if(!u.avatar_120_url)u.avatar_120_url=old.avatar_120_url;
   if(u.followers_total==null)u.followers_total=old.followers_total;
   if(!u.username)u.username=old.username;
  }
  u.score=score;found[u.id]=u;
  if(exact)pin=found[u.id];
 }
 function render(){
  if(token!==lookupToken||!ranked)return;
  var active=document.activeElement,restore=active&&active.user&&active.user.id;
  var pool=Object.create(null),all=[];
  function take(u,priority){
   if(!u||!valid(u.id))return;
   var item=pool[u.id];
   if(!item){item=pool[u.id]={id:u.id,score:0,verified:false};all.push(item);}
   ['screenname','username','avatar_120_url','followers_total'].forEach(function(k){
    if(u[k]!=null&&u[k]!==''&&(!item[k]||u.verified===true))item[k]=u[k];
   });
   if(u.verified===true)item.verified=true;
   item.score=Math.max(item.score,priority);
  }
  Object.keys(found).forEach(function(id){take(found[id],found[id].score);});
  (ranked.sources||[]).forEach(function(u,i){take(u,85-i/100);});
  all.sort(function(a,b){return Number(b.verified)-Number(a.verified)||(order('channels')==='followers'?(b.followers_total||0)-(a.followers_total||0):order('channels')==='az'?alpha(a.screenname||a.username,b.screenname||b.username):0)||b.score-a.score||(b.followers_total||0)-(a.followers_total||0);});
  var verified=[],other=[],preferred=[];
  all.forEach(function(u){
   if(u.verified)verified.push(u);
   else if(u.score>=80||pin&&pin.id===u.id)preferred.push(u);
   else other.push(u);
  });
  var chosen=null;
  function fill(id,box,items){
   var row=$(id);row.innerHTML='';$(box).hidden=!items.length;
   items.forEach(function(u){profileCard(u,id);if(restore===u.id)chosen=row.children[row.children.length-1];});
  }
  fill('exactRow','exactBox',verified);
  fill('sources','sourceBox',preferred);
  $('sourceTitle').textContent=verified.length?'Other channel matches':'Channel matches';
  $('channelStatus').textContent=verified.length||preferred.length?'More channels':'Channels';
  profiles=other.slice(0,12);
  if(restore&&pool[restore]&&profiles.indexOf(pool[restore])<0&&other.indexOf(pool[restore])>=0)profiles.push(pool[restore]);
  fill('people','matches',profiles);
  if(chosen)focus(chosen);
 }
 function users(term){
  getUsers('users?search='+encodeURIComponent(term)+'&fields='+userFields+'&limit=30&sort=relevance',function(d){
   if(d&&Array.isArray(d.list))d.list.forEach(add);render();
  });
 }
 if(usable){
  var path='user/'+encodeURIComponent(handle);
  getUsers(path+'?fields='+userFields,function(u){
   add(u);render();
   if(!pin)getUsers(path+'?fields=id,username,screenname',function(v){
    add(v);render();
    if(!pin)getUsers(path+'/videos?fields=id,owner,owner.username,owner.screenname&limit=1',function(d){
     if(d&&d.list&&d.list[0])add(fromVideo(d.list[0]));render();
    },3500);
   },3500);
  },4000);
 }
 users(raw);
 if(usable&&raw.toLowerCase()!==handle)users(handle);
 return function(list){list.forEach(function(v){var u=fromVideo(v);u.verified=v['owner.verified']===true;add(u);});render();};
}
var supplement=null;
// Search prioritizes publisher handles, never display names or title credits.
var networks=['humtv','arydigitalofficial','geotv'];
var showOwners=Object.assign(Object.create(null),{kabhimainkabhitum:'arydigitalofficial',merehumsafar:'arydigitalofficial',ishqmurshid:'humtv',meemsemohabbat:'humtv',meemsemuhabbat:'humtv',jaannisar:'geotv'});
var ranked=null,playQueue=null;
function normTitle(s){return String(s||'').toLowerCase().replace(/[^a-z0-9\u00c0-\u02ff\u0600-\u06ff\u0900-\u097f]+/g,'');}
function cleanQuery(q){
 var e=episode(q);return (e?e.name:q).replace(/\s+(?:full episodes?|pakistani drama|drama|serial)$/i,'').trim();
}
function rankVideos(list,q){
 var target=normTitle(cleanQuery(q)),wanted=episode(q),known=showOwners[target],seen=Object.create(null),out=[];
 list.forEach(function(v,i){
  if(!v||!valid(v.id)||!valid(v.owner))return;
  var ep=episode(v.title),handle=String(v['owner.username']||'').toLowerCase(),name=normTitle(ep?ep.name:v.title);
  var exact=!!target&&name===target,near=!!target&&(exact||name.indexOf(target)===0||target.length>=5&&name.indexOf(target)>=0);
  var verified=v['owner.verified']===true;
  var publisher=networks.indexOf(handle)>=0||handle==='greenentertainmenttvofficial'&&verified;
  var tier=near&&publisher&&(!known||handle===known)?3:near&&verified?2:1;
  var clip=ep?ep.extra:/\b(?:promo|teaser|clip|highlights?|trailer|recap|ost|shorts?)\b/i.test(v.title);
  var score=(wanted&&ep&&wanted.n===ep.n&&wanted.key===ep.key?400:0)+(exact?100:0)+(near?80:0)+(clip?0:ep?65:25)+(verified?5:0);
  var k=ep&&!clip?v.owner+'|'+ep.key+'|'+ep.n:'id|'+v.id;
  var row={v:v,tier:tier,score:score,i:i,ep:ep};
  if(!seen[k]||tier>seen[k].tier||tier===seen[k].tier&&(v.duration||0)>(seen[k].v.duration||0))seen[k]=row;
 });
 var ids=Object.create(null);
 Object.keys(seen).forEach(function(k){out.push(seen[k]);});
 return out.sort(function(a,b){return b.tier-a.tier||b.score-a.score||(a.ep&&b.ep&&a.ep.key===b.ep.key?a.ep.n-b.ep.n:0)||a.i-b.i;}).filter(function(r){if(ids[r.v.id])return false;ids[r.v.id]=true;return true;});
}
function hidePriority(){
 ['sourceBox','seriesBox','publisherBox','verifiedBox'].forEach(function(id){$(id).hidden=true;});
 ['sources','quickSeries','publisherVideos','verifiedVideos'].forEach(function(id){$(id).innerHTML='';$(id).scrollLeft=0;});
}
function seriesResult(u,g,items,all){
 var b=document.createElement('button');b.className='profile';
 var t=span(b,'channelText');
 span(t,'channelTitle',all?'▶  Play all':g.label);
 span(t,'channelMeta',all?'Start at E'+episode(g.list[0].title).n:channel(g.list[0])+' · '+g.list.length+' found');
 b.onclick=function(){
  openChannel(u,true);
  library={id:u.id,items:items,groups:groupSeries(items,u.id),count:items.length,shown:40,quick:true};
  showGroup(g,false);
  if(all){playQueue=g;drawIndex(g.list[0].id);last=document.activeElement;play(g.list[0]);}
  if(!opt.onSeries)scanIndex(library,1);
 };
 $('quickSeries').appendChild(b);
}
function renderRanked(db,morePage){
 if(db!==ranked||db.token!==lookupToken)return;
 var rows=rankVideos(db.list,db.tag),matched=Object.create(null),other=[],broadcast=[],verified=[],owners=[],active=document.activeElement;
 db.sources=[];var focusId=morePage&&active.video&&active.video.id;
 hidePriority();
 function source(u){
  if(u&&valid(u.id))db.sources.push(u);
 }
 if(db.preferred)source(db.preferred);
 rows.forEach(function(r){
  var v=r.v;
  if(r.tier===1){other.push(v);return;}
  (r.tier===3?broadcast:verified).push(v);
  if(!matched[v.owner]){matched[v.owner]=[];owners.push(v.owner);}
  matched[v.owner].push(v);
 });
 owners.forEach(function(id){
  var a=matched[id],u=fromVideo(a[0]);u.verified=a.some(function(v){return v['owner.verified']===true;});
  source(u);
  groupSeries(a,id).forEach(function(g){
   if($('quickSeries').children.length>=12)return;
   seriesResult(u,g,a,false);seriesResult(u,g,a,true);
  });
 });
 
 $('seriesBox').hidden=!$('quickSeries').children.length;
 $('publisherBox').hidden=!broadcast.length;$('verifiedBox').hidden=!verified.length;
 sorted(broadcast,'query').forEach(function(v){tile(v,'publisherVideos');});
 sorted(verified,'query').forEach(function(v){tile(v,'verifiedVideos');});
 if(supplement)supplement(db.list);
 $('results').innerHTML='';
 $('heading').textContent=owners.length||db.preferred?'Other uploads':'Videos for “'+db.tag+'”';
 sorted(other,'query').forEach(function(v){tile(v);});
 $('status').textContent=db.error?'Some results could not load. Select Retry.':!rows.length?'No videos found.':!other.length&&!db.more?'No other uploads.':'';
 more.textContent=db.error?'Retry':'More videos';more.hidden=!db.more&&!db.error;
 $('results').appendChild(more);
 if(morePage&&!current&&!$('home').hidden){
  var items=Array.prototype.slice.call($('results').children);
  focus(items.filter(function(n){return n.video&&(focusId?n.video.id===focusId:!db.oldIds[n.video.id]);})[0]||(!more.hidden?more:items[0]!==more?items[0]:$('query')));
 }
}
function rankedSearch(tag){
 var db=ranked={tag:tag,token:lookupToken,list:[],page:0,more:false,loading:false};
 $('results').innerHTML='';$('heading').textContent='Videos for “'+tag+'”';$('status').textContent='Searching…';
 supplement=channelsFor(tag,lookupToken);
 fetchRanked(db);
}
function fetchRanked(db){
 if(db!==ranked||db.loading||lookupToken!==db.token)return;
 db.loading=true;var next=db.page+1,first=next===1,term=cleanQuery(db.tag),key=normTitle(term),known=showOwners[key],done=false;
 var columns=fields+',owner.verified,owner.avatar_120_url';
 var extra=first&&key.length>=4&&networks.indexOf(channelHandle(db.tag))<0?(known?[known]:networks):[];
 var pending=1+extra.length+(first&&known?1:0);
 db.oldIds=Object.create(null);db.list.forEach(function(v){db.oldIds[v.id]=1;});
 function complete(){
  if(--pending>0||done||db!==ranked||db.token!==lookupToken)return;
  done=true;db.loading=false;renderRanked(db,!first);
 }
 function videos(path,handle){
  function receive(d){
   if(db!==ranked||db.token!==lookupToken)return;
   if(!handle){db.error=!d||!Array.isArray(d.list);if(!db.error){db.page=next;db.more=!!d.has_more;}}
   if(d&&Array.isArray(d.list))d.list.forEach(function(v){
    if(handle&&(String(v['owner.username']||'').toLowerCase()!==handle||normTitle(v.title).indexOf(key)<0))return;
    db.list.push(v);
   });
   complete();
  }
  getUsers(path+'&fields='+(handle?fields:columns),function(d){
   if(!handle&&(!d||!Array.isArray(d.list)))getUsers(path+'&fields='+fields,receive,4000);else receive(d);
  },handle?3200:5000);
 }
 if(first&&known)getUsers('user/'+known+'?fields='+userFields,function(u){
  if(u&&String(u.username||'').toLowerCase()===known)db.preferred=u;
  complete();
 },3200);
 videos('videos?search='+encodeURIComponent(db.tag)+'&limit=40&page='+next);
 extra.forEach(function(h){videos('user/'+h+'/videos?search='+encodeURIComponent(term)+'&limit=40&page=1',h);});
}

function profileInfo(u){
 $('identity').hidden=false;avatar(u,$('face'));$('profileName').textContent=(u.screenname||u.username||u.id)+(u.verified===true?' ✓':'');$('profileHandle').textContent=userLine(u);
}
function openChannel(u,quick){
 if(!u||!valid(u.id)){info('Channel not available');return;}
 previousView={q:searchMode==='query'?liveValue:'',list:openList,cat:activeCat,atHome:atHome,owner:u.id};
 if(current){returnedAt=Date.now();stop();show('home');}
 layout(false);$('results').className='row uploads';searchMode='channel';creator=u;side('find');cats.forEach(function(b){b.className='';});profileInfo(u);
 focus($('uploadsTab'));if(!quick){load('PAGEUSER/'+u.id,1,'Latest uploads');if(!opt.onSeries)beginIndex(u.id);}
 getUsers('user/'+encodeURIComponent(u.id)+'?fields='+userFields,function(a){if(a&&a.id===u.id){creator=a;profileInfo(a);}});
}
function leaveChannel(){
 var v=previousView;previousView=null;
 if(v&&v.q){$('query').value=v.q;runLookup(v.q);focus($('query'));return;}
 if(v&&v.list){$(v.list).onclick();focus($(v.list));return;}
 var n=0;if(v&&!v.atHome)catalog.forEach(function(c,i){if(c[0]===v.cat)n=i;});category(n);focus($('browse'));
}
$('channelBack').onclick=seriesBack;
function runLookup(q){
 updateClear();
 layout(false);searchMode='query';liveValue=q;side('find');cats.forEach(function(b){b.className='';});
 var link=q.match(/^https?:\/\/(?:www\.)?dailymotion\.com\/(?:user\/)?([a-z0-9_.-]+)\/?(?:[?#].*)?$/i);
 if(link)q=link[1];var tag=q.replace(/^@/,'');
 rankedSearch(tag);
}
var keysOpen=false,keys=[],keyRow=0,keyCol=0;
function updateClear(){
 $('eraseQuery').hidden=!$('query').value;
}
function clearQuery(){
 var input=$('query');input.value='';liveValue='';previousView=null;
 clearTimeout(typingTimer);++seq;updateClear();homePage();
 if(!keysOpen)focus(input);
}
function closeKeys(){
 keysOpen=false;$('keypad').hidden=true;$('query').readOnly=true;focus($('query'));
}
function chooseKey(r,c){
 keyRow=(r+keys.length)%keys.length;
 var row=keys[keyRow];keyCol=(c+row.length)%row.length;row[keyCol].focus();
}
function openKeys(){
 if(opt.nativeKeys){var q=$('query');q.blur();q.readOnly=false;q.focus();return;}
 var input=$('query');input.readOnly=true;keysOpen=true;
 $('keypad').hidden=false;$('feed').scrollTop=0;updateClear();chooseKey(1,0);
}
function typeKey(label){
 var input=$('query');
 if(label==='Clear'){clearQuery();return;}
 if(label==='Done'){closeKeys();search();return;}
 if(label==='TV keys'){closeKeys();input.blur();input.readOnly=false;input.focus();return;}
 var value=input.value||'';
 if(label==='⌫')value=value.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]$|[\s\S]$/,'');
 else if(value.length<240)value+=label==='Space'?' ':label;
 input.value=value;input.scrollLeft=input.scrollWidth;inputChanged();
}
function handleKeys(e){
 var k=e.keyCode;
 if(k===13||k===65376){if(!e.repeat)typeKey(k===65376?'Done':keys[keyRow][keyCol].textContent);return;}
 if(k===37||k===39){chooseKey(keyRow,keyCol+(k===37?-1:1));return;}
 if(k===38||k===40){
  var r=(keyRow+(k===38?-1:1)+keys.length)%keys.length;
  chooseKey(r,Math.floor(keyCol*keys[r].length/keys[keyRow].length));return;
 }
 if(k===8)typeKey('⌫');
 else if(k===46)typeKey('Clear');
 else if(e.key&&e.key.length===1&&!e.ctrlKey&&!e.altKey)typeKey(e.key);
 else if(k>=48&&k<=57)typeKey(String(k-48));
}
['1234567890','qwertyuiop','asdfghjkl@','zxcvbnm.-_',['Clear','Space','⌫','TV keys','Done']].forEach(function(chars,r){
 var row=document.createElement('div');keys.push([]);
 (typeof chars==='string'?chars.split(''):chars).forEach(function(label,c){
  var b=document.createElement('button');b.textContent=label;b.onclick=function(){keyRow=r;keyCol=c;typeKey(label);};
  row.appendChild(b);keys[r].push(b);
 });
 $('keypad').appendChild(row);
});
$('eraseQuery').onclick=clearQuery;updateClear();

function inputChanged(){
 updateClear();
 var q=$('query').value.trim();
 clearTimeout(typingTimer);seq++;lookupToken++;
 if(!q){liveValue='';if(searchMode)homePage();return;}
 if(idOf(q)||opt.manual)return;
 typingTimer=setTimeout(function(){if(!$('home').hidden&&$('query').value.trim()===q)runLookup(q);},opt.queryMs||360);
}
$('query').addEventListener('input',inputChanged);
$('query').addEventListener('compositionend',inputChanged);
$('query').addEventListener('change',function(){if($('query').value.trim()!==liveValue)inputChanged();});
function direct(u){
 if(!u)return;var key=u.replace(/^@/,'').toLowerCase();
 if(!/^[a-z0-9_.-]+$/i.test(key)||/^\.+$/.test(key))return runLookup(u);
 layout(false);++seq;$('heading').textContent='Opening @'+key;$('status').textContent='Loading…';$('results').innerHTML='';
 getUsers('user/'+encodeURIComponent(key)+'?fields='+userFields,function(d){if(d&&valid(d.id)&&String(d.username||'').toLowerCase()===key)openChannel(d);else runLookup(u);});
}

function search(){
 updateClear();clearTimeout(typingTimer);
 var q=$('query').value.trim();if(!q){focus($('query'));return;}
 var id=idOf(q);if(id){last=$('query');play({id:id,title:q});var token=epoch;
 var x=new XMLHttpRequest();x.open('GET','https://api.dailymotion.com/video/'+id+'?fields='+fields,true);
 x.onload=function(){if(token!==epoch||!current)return;try{var v=JSON.parse(x.responseText);if(v.id===id){Object.keys(v).forEach(function(k){current[k]=v[k];});$('title').textContent=v.title;$('author').textContent=channel(v)+(stats(v)?'  ·  '+stats(v):'');}}catch(e){}};x.send();return;}
 var link=q.match(/^https?:\/\/(?:www\.)?dailymotion\.com\/(?:user\/)?([a-z0-9_.-]+)\/?(?:[?#].*)?$/i);
 if(link||q.charAt(0)==='@')return direct(link?link[1]:q);
 if(searchMode!=='query'||liveValue!==q||!ranked||ranked.token!==lookupToken)runLookup(q);
}
$('search').onclick=search;$('find').onclick=function(){focus($('query'));};
more.onclick=function(){
 if(ranked){fetchRanked(ranked);return;}
 if(library&&channelView!=='uploads'){var n=limitShown;limitShown+=40;drawIndex();focus($('results').children[n]||$('seriesTab'));return;}
 load(mainQuery,page+1);
};
$('discover').onclick=homePage;
$('saved').onclick=function(){listPage('saved','My List',get('dmList',[]),'Save a video using ↓ Controls while watching.');};
$('history').onclick=function(){listPage('history','History',get('dm-history',[]),'No recently opened videos.');};
$('clear').onclick=function(){var ok=put('dm-history',[]);recent();if(openList==='history'||openList==='resume')$('results').innerHTML='';$('historyNote').textContent=ok?'Local history cleared.':'Cleared for this session only.';};
$('cancel').onclick=back;
function previewLabel(){$('previews').textContent='Previews · '+(previews?(motion?'Filmstrip':'Max HD'):'Off');}
$('previews').onclick=function(){if(!previews){previews=true;motion=false;}else if(!motion)motion=true;else previews=false;put('motion14',motion);put('preview10',previews);previewLabel();};previewLabel();
function now(){var d=new Date();$('now').textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
now();setInterval(now,30000);
var all=document.createElement('button');all.textContent='All';all.onclick=homePage;$('categories').appendChild(all);cats.push(all);makeRows();
var icons={
 play:'M7 4L20 12L7 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',
 back:'M5 5V19M19 5L8 12L19 19Z',next:'M19 5V19M5 5L16 12L5 19Z',
 cc:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM10 10C6 6 4 18 10 14M18 10C14 6 12 18 18 14',
 speed:'M3 17A10 10 0 1 1 21 17L19 19H5ZM12 14L17 8M11 14A1 1 0 1 0 13 14A1 1 0 1 0 11 14',
 quality:'M2 5H22V19H2ZM6 10V14M10 10V14M6 12H10M14 10V14H16Q20 12 16 10Z',
 list:'M6 3H18V21L12 17L6 21Z',saved:'M6 3H18V21L12 17L6 21Z',
 settings:'M10 2H14L15 5L18 6L21 6L23 10L20 12L21 15L22 17L19 20L16 19L14 22H10L8 19L5 20L2 17L4 14V11L1 9L3 5L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 channel:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21V19Q4 14 12 14T20 19V21Z',
 fit:'M8 4H3V9M16 4H21V9M3 15V20H8M21 15V20H16',
 seek:'M3 4V10H9M3 10A9 9 0 1 1 5 18M12 7V12L15 14',
 auto:'M8 5H16A7 7 0 0 1 16 19H8A7 7 0 0 1 8 5M11 9L16 12L11 15Z',
 repeat:'M3 10V8Q3 5 6 5H20L17 2M20 5L17 8M21 14V16Q21 19 18 19H4L7 16M4 19L7 22',
 info:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 11V16M12 8V8.2'
};
function icon(name){
 return '<svg viewBox="0 0 24 24" fill="'+(['play','pause','next','back','saved'].indexOf(name)>=0?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
}
var rowMode=false,toolIndex=3,seekAt=-1,seekTimer,barTimer,railMode=false,related=[],ri=0,details=false,repeat=false,sub=false,quick=false,statsOn=false;
function refreshTools(){
 var buttons=$('controlrow').children,playing=!!state.playing;
 buttons[3].innerHTML=icon(playing?'pause':'play');
 buttons[5].innerHTML=icon(saved(current)?'saved':'list');
 buttons[6].setAttribute('data-on',state.cc?'yes':'no');
 buttons[7].setAttribute('data-on',state.speed&&state.speed!==1?'yes':'no');
 if(rowMode&&!railMode)$('toolName').textContent=['Channel','Description','Back 10 seconds',playing?'Pause':'Play','Forward 10 seconds',saved(current)?'Remove from My List':'Save to My List','Captions','Speed','Quality','Settings'][toolIndex];
}
function initTools(){
 var buttons=$('controlrow').children;
 ['channel','info','back','play','next','list','cc','speed','quality','settings'].forEach(function(name,i){
 buttons[i].innerHTML=icon(name);buttons[i].onclick=function(){rowMode=true;toolIndex=i;playerKeys(13);};
 });
 refreshTools();
}
function highlight(){
 var buttons=$('controlrow').children;
 for(var i=0;i<buttons.length;i++)buttons[i].className=rowMode&&!railMode&&i===toolIndex?'active':'';
 $('hud').className=railMode?'suggesting':rowMode?'browsing':'';
 if(current)refreshTools();
}
function closeBar(){clearTimeout(barTimer);rowMode=false;railMode=false;highlight();}
function collect(v){
 related=[];ri=0;$('suggestions').innerHTML='';
 var seen={};seen[v.id]=true;
 function take(x){
 if(!x||!valid(x.id)||seen[x.id]||related.length>=14||!/^https:/.test(x.thumbnail_480_url||''))return;
 seen[x.id]=true;related.push(x);
 var b=span($('suggestions'),'option'),img=document.createElement('img');img.alt='';img.src=x.thumbnail_480_url;b.appendChild(img);span(b,'caption',x.title||x.id);
 }
 if(last&&last.parentNode&&last.parentNode.children)Array.prototype.forEach.call(last.parentNode.children,function(b){take(b.video);});
 Array.prototype.forEach.call($('results').children,function(b){take(b.video);});
 var t=epoch;
 if(related.length<5)api((v.owner&&valid(v.owner)?'PAGEUSER/'+v.owner+'&':'sort=trending&')+'limit=12',function(d){if(t===epoch&&d)d.list.forEach(take);});
 $('suggestions').scrollLeft=0;
}
function markRelated(){
 var list=$('suggestions'),nodes=list.children;
 for(var i=0;i<nodes.length;i++)nodes[i].className='option'+(ri===i?' active':'');
 if(!nodes[ri])return;
 var left=nodes[ri].offsetLeft,width=nodes[ri].offsetWidth;
 if(left<list.scrollLeft+10||left+width>list.clientWidth+list.scrollLeft-10)list.scrollLeft=Math.max(0,left-14);
 $('toolName').textContent=channel(related[ri]);
}
function showDescription(){
 details=true;$('description').hidden=false;$('descTitle').textContent=current.title;$('descText').textContent='Loading…';$('descText').scrollTop=0;
 var token=epoch;getUsers('video/'+current.id+'?fields=description',function(v){
 if(token!==epoch||!details)return;
 var text=v&&v.description;
 $('descText').textContent=text?text.replace(/<br\s*\/?>/ig,'\n').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&'):'No description available.';
 });
}
function playerKeys(k){
 if(details){
 if(k===38||k===40)$('descText').scrollTop+=window.innerHeight*(k===38?-.23:.23);
 if(k===13){details=false;$('description').hidden=true;}
 return true;
 }
 if(!$('panel').hidden)return false;
 if(!rowMode&&k===40){rowMode=true;toolIndex=3;tell('state');}
 else if(!rowMode)return false;
 else if(railMode){
 if(k===38)railMode=false;
 else if(k===13){var next=related[ri];if(next)play(next);return true;}
 else if(k===37||k===39)ri=Math.max(0,Math.min(related.length-1,ri+(k===37?-1:1)));
 }else if(k===37||k===39)toolIndex=(toolIndex+(k===37?9:1))%10;
 else if(k===38){closeBar();$('hud').hidden=true;return true;}
 else if(k===40){if(related.length)railMode=true;}
 else if(k===13){
 closeBar();
 if(toolIndex===0)openChannel(fromVideo(current));
 else if(toolIndex===1){$('hud').hidden=true;showDescription();}
 else if(toolIndex<5){var code=[37,13,39][toolIndex-2];peek(code);control(code);}
 else if(toolIndex===5){toggle(current);refreshTools();info(saved(current)?'Saved to My List':'Removed from My List');}
 else openMenu(toolIndex===6?1:toolIndex===7?2:0,toolIndex!==9);
 return true;
 }else return false;
 highlight();if(railMode)markRelated();info('',true);
 clearTimeout(barTimer);barTimer=setTimeout(function(){closeBar();$('hud').hidden=true;},12000);return true;
}
function peek(k){
 if(!current||!state.duration||[37,39,412,417].indexOf(k)<0||!sheet(current)||!previews)return;
 seekAt=Math.max(0,Math.min(state.duration,(seekAt<0?(state.time||0):seekAt)+((k===37||k===412)?-10:10)));
 var box=$('peek'),fraction=seekAt/state.duration;box.hidden=false;box.style.left=(4+78*fraction)+'%';
 box.style.backgroundImage='url("'+sheet(current)+'")';position(box,fraction*100);$('peektime').textContent=clock(seekAt);
 clearTimeout(seekTimer);seekTimer=setTimeout(function(){box.hidden=true;seekAt=-1;},1400);
}
function focus(e){
 if(!e)return;
 if(searchMode==='channel'&&(e.parentNode===$('results')||topTabs().indexOf(e)>=0)){
  var pane=$('feed'),before=pane.scrollTop;
  try{e.focus({preventScroll:true});}catch(err){e.focus();}
  pane.scrollTop=before;
  if(topTabs().indexOf(e)>=0){pane.scrollTop=0;return;}
  var box=e.getBoundingClientRect(),view=pane.getBoundingClientRect(),pad=window.innerWidth*0.015;
  if(box.top<view.top+pad)pane.scrollTop+=box.top-view.top-pad;
  else if(box.bottom>view.bottom-pad)pane.scrollTop+=box.bottom-view.bottom+pad;
  return;
 }
 e.focus();
 var row=e.parentNode;
 if(e.className==='tile'||e.className==='profile'||e===more||row===$('categories')){
 var l=e.offsetLeft-row.offsetLeft,r=l+e.offsetWidth;
 if(r>row.scrollLeft+row.clientWidth-14)row.scrollLeft=r-row.clientWidth+25;
 if(l<row.scrollLeft+14)row.scrollLeft=Math.max(0,l-16);
 if(e.className==='tile'||e.className==='profile'||e===more){
 var feed=$('feed'),top=row.getBoundingClientRect().top-feed.getBoundingClientRect().top,margin=window.innerWidth*.04;
 if(top<margin||top+row.offsetHeight>feed.clientHeight)feed.scrollTop+=top-margin;
 }
 }else if(!$('home').hidden)return;
 else if(!current&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});
}
function nav(dx,dy){
 var a=document.activeElement;
 if(!$('prefs').hidden)return prefMove(a,dx,dy);
 if(!a||a===document.body){focus($('discover'));return;}
 if(!$('home').hidden){
 var sidebar=$('side'),chips=$('categories'),r=a.parentNode;
 if(searchMode==='channel'){
 var bar=topTabs(),slotTab=bar.indexOf(a);
 if(slotTab>=0){
  if(dx)focus(slotTab===0&&dx<0?$(lastSide):bar[slotTab+dx]);
  else if(dy<0)focus($('browse'));
  else if(!more.hidden||$('results').children[0]!==more)focus($('results').children[0]);
  return;
 }
 }
 if(searchMode==='channel'&&r===$('results')){
  var grid=r.children,count=grid.length-(more.parentNode===r?1:0);
  if(a===more){
   if(dy<0)focus(grid[Math.max(0,count-1)]);
   else if(dx<0)focus($(lastSide));
   return;
  }
  var slot=Array.prototype.indexOf.call(grid,a),col=slot%4;
  if(dx<0)focus(col===0?$(lastSide):grid[slot-1]);
  else if(dx>0){if(col<3&&slot+1<count)focus(grid[slot+1]);}
  else if(dy<0)focus(slot<4?$(channelView==='uploads'?'uploadsTab':'seriesTab'):grid[slot-4]);
  else if(dy>0){
   if(slot-col+4<count)focus(grid[Math.min(slot+4,count-1)]);
   else if(!more.hidden)focus(more);
  }
  return;
 }
 var lines=[[$('signin'),$('search'),$('eraseQuery'),$('query'),$('browse'),$('sortBy')].filter(function(n){return !n.hidden;})];if(!$('categories').hidden)lines.push(cats);
 if(!$('identity').hidden)lines.push(topTabs());
 Array.prototype.forEach.call($('feed').querySelectorAll('.row'),function(row){
 if(!row.offsetHeight||row.parentNode.hidden)return;
 if(row===more)lines.push([row]);
 else if(row.children.length){var visible=Array.prototype.slice.call(row.children).filter(function(n){return !n.hidden;});if(visible.length)lines.push(visible);}
 });
 if(a===$('channelBack')&&dy===1){focus($('results').children[0]);return;}
 if(a===$('signin')&&dy>0){focus($('find'));return;}
 if(r===sidebar){var ixSide=rail.indexOf(a.id);if(dx>0)focus(a===$('find')?$('query'):(lines[$('categories').hidden?1:2]||[$('query')])[0]);else if(dy){var dest=rail[ixSide+dy];if(dest)focus($(dest));else if(dy<0)focus($('signin'));}return;}
 for(var j=0;j<lines.length;j++){
 var ix=lines[j].indexOf(a);if(ix<0)continue;
 if(dx){if(ix+dx<0)focus($(lastSide));else focus(lines[j][ix+dx]);return;}
 if(r===chips&&dy!==0){expand(false);focus(dy<0?$('browse'):(lines[j+1]||[$('browse')])[0]);return;}var next=lines[j+dy];if(!next)return;
 var center=a.getBoundingClientRect().left+a.offsetWidth/2,choice=null,best=Infinity;
 next.forEach(function(n){var rect=n.getBoundingClientRect(),score=Math.abs(rect.left+n.offsetWidth/2-center);if(score<best){choice=n;best=score;}});
 focus(choice);return;
 }
 return;
 }
 var rect=a.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,win=null,score=Infinity;
 Array.prototype.forEach.call(document.querySelectorAll('button,input'),function(b){
 if(b===a||!b.offsetWidth||!b.offsetHeight)return;
 var t=b.getBoundingClientRect(),x=t.left+t.width/2-cx,y=t.top+t.height/2-cy,along=x*dx+y*dy,side=Math.abs(x*dy-y*dx);
 if(along>5&&along+side*3<score){score=along+side*3;win=b;}});
 focus(win);
}
var pages='https://aninub21.github.io/dm-tv-player',cloud='https://drama-tv-player-8q4m.shimmeringanchor1.chatgpt.site',nextTimer=null,advanced=false,auto=get('dmAuto',true);
// Local channel index. Keep each season and uploader separate.
function episode(title){
 var t=String(title||'').replace(/[۰-۹٠-٩]/g,function(c){return String(c.charCodeAt(0)%16);});
 t=t.replace(/\b(S\d{1,2})E(?=\d)/ig,'$1 E').replace(/_/g,' ');
 var m=t.match(/^(.+?)[\s|:._–—\-\[\(]*(?:(?:season|s)\s*[-:#.]?\s*(\d{1,2})[\s|:._–—\-]*)?(?:full\s+|last\s+|final\s+|new\s+|complete\s+)*(?:episodes?|episod|\beps?|\be|قسط|एपिसोड|bölüm)\s*(?:no\.?|number|num|نمبر)?[\s.:#_–—\-]*(\d{1,4})(?!\d)/i);
 if(!m||!+m[3])return null;
 var name=m[1].replace(/^(?:(?:full|new|last|final)\s+episode|promo|teaser|highlights?)\s*[|:–—-]+\s*/i,'').replace(/[\s|:._–—\-\[\(]+$/g,'').trim();
 var key=name.toLowerCase().replace(/[^a-z0-9\u00c0-\u02ff\u0600-\u06ff\u0900-\u097f]+/g,'');
 if(!key||/^\d+$/.test(key))return null;
 return {name:name,key:key+':'+Number(m[2]||1),label:name+(m[2]?' · Season '+Number(m[2]):''),n:+m[3],extra:/\b(?:teasers?|promos?|trailers?|preview|highlights?|recap|shorts?|clips?|scenes?|bts|sneak peek|behind the scenes|ost|best moments?|part\s*\d+)\b/i.test(t)};
}
function matchNext(a,b){
 var x=episode(a.title),y=episode(b.title);
 return x&&y&&!x.extra&&!y.extra&&a.owner&&a.owner===b.owner&&x.key===y.key&&x.n+1===y.n&&valid(b.id)&&b.id!==a.id&&(!a.duration||!b.duration||b.duration>a.duration*.5);
}
function groupSeries(videos,owner){
 var map=Object.create(null),groups=[];
 videos.forEach(function(v){
  if(!v||v.owner!==owner||!valid(v.id))return;
  var ep=episode(v.title);if(!ep)return;
  var g=map[ep.key];
  if(!g){map[ep.key]=g={key:ep.key,label:ep.label,byNum:{},list:[],extras:[],gaps:[]};groups.push(g);}
  if(ep.extra){g.extras.push(v);return;}
  var old=g.byNum[ep.n];
  if(!old||(+v.duration||0)>(+old.duration||0))g.byNum[ep.n]=v;
 });
 return groups.filter(function(g){
  var prev=0;
  Object.keys(g.byNum).map(Number).sort(function(a,b){return a-b;}).forEach(function(n){
   if(n>prev+1)g.gaps.push(n===prev+2?String(prev+1):(prev+1)+'–'+(n-1));
   prev=n;g.list.push(g.byNum[n]);
  });
  return g.list.length>0;
 });
}
var library=null,channelView='uploads',group=null,limitShown=40;
function topTabs(){
 return ['uploadsTab','seriesTab','extrasTab','scanTab','channelBack'].map($).filter(function(b){return !b.hidden;});
}
function tabState(){
 $('uploadsTab').className=channelView==='uploads'?'selected':'';
 $('seriesTab').className=channelView==='series'||channelView==='episodes'?'selected':'';
 $('extrasTab').hidden=!group||!group.extras.length;
 $('extrasTab').textContent=channelView==='extras'?'Episodes':'Extras';
 $('scanTab').hidden=channelView!=='series'||!library||library.busy;
 $('scanTab').textContent=library&&library.error?'Retry':'Refresh';
}
function resetChannel(){library=null;group=null;channelView='uploads';limitShown=40;tabState();}
function openUploads(){
 if(!creator)return;
 group=null;channelView='uploads';if(library)library.quick=false;tabState();focus($('uploadsTab'));load('PAGEUSER/'+creator.id,1,'Latest uploads');
}
function seriesBack(){
 if(channelView==='extras'){showGroup(group,false);return;}
 if(library&&library.quick&&!current){leaveChannel();return;}
 if(group){var id=group.key;group=null;channelView='series';limitShown=library.shown;drawIndex(id);return;}
 if(channelView==='series')return openUploads();
 leaveChannel();
}
function scanIndex(db,start){
 if(db!==library||db.busy)return;
 db.busy=true;db.error=false;db.next=start;tabState();
 if(!db.run){
  db.count=0;
  db.run={fresh:[],seen:Object.create(null),old:db.items.slice(),checkpoint:1,step:0,stack:[],window:null};
 }
 var run=db.run;
 function windowFor(lo,hi){
  return {lo:lo,hi:hi,rows:0,times:[],pages:Object.create(null),last:Infinity,ordered:true};
 }
 if(!run.window)run.window=windowFor(0,Math.floor(Date.now()/1000)+86400);
 db.reason='';
 function publish(final){
  var combined=run.fresh;
  if(!final||db.quick)combined=combined.concat(run.old.filter(function(v){return !run.seen[v.id];}));
  db.items=combined;db.groups=groupSeries(combined,db.id);
  if(typeof group!=='undefined'&&group){
   var replacement=db.groups.filter(function(g){return g.key===group.key;})[0];
   if(replacement){
    group=replacement;
    if(playQueue&&playQueue.key===group.key)playQueue=group;
   }
  }
  if(!db.busy&&(final||run.fresh.length)){
   var cache=get('series16',[]).filter(function(c){return c.id!==db.id;}).slice(0,2);
   cache.unshift({id:db.id,items:combined});
   // Shrink only the persistent copy under storage pressure.
   while(put('series16',cache)===false){
    if(cache.length>1)cache.pop();
    else if(cache[0].items.length>1)cache[0]={id:db.id,items:cache[0].items.slice(0,Math.floor(cache[0].items.length/2))};
    else break;
   }
  }
  if(final)db.run=null;
  syncIndex(db);
 }
 function request(p,attempt){
  if(db!==library||db.run!==run)return;
  if(document.hidden){setTimeout(function(){request(p,attempt);},1500);return;}
  var w=run.window;
  var bounds=w.lo?'&created_after='+(w.lo-1)+'&created_before='+(w.hi+1):'';
  api('PAGEUSER/'+db.id+'&sort=recent'+bounds+'&limit=50&page='+p,function(data){
   if(db!==library||db.run!==run)return;
   var bad=!data||!Array.isArray(data.list);
   var signature=bad?'':data.list.map(function(v){return v&&v.id;}).join(',');
   var outside=!bad&&w.lo&&data.list.some(function(v){
    var t=Number(v.created_time);return t>0&&(t<w.lo-1||t>w.hi+1);
   });
   if(bad||outside||data.has_more&&!signature||signature&&w.pages[signature]){
    if(attempt<2){setTimeout(function(){request(p,attempt+1);},1200*(attempt+1));return;}
    db.reason=outside?'Date filter unavailable':bad?'Request failed':'Repeated page';
    db.busy=false;db.error=true;db.next=p;publish(false);return;
   }
   w.pages[signature]=true;w.rows+=data.list.length;run.step++;
   data.list.forEach(function(v){
    var t=Number(v&&v.created_time);
    if(!(t>0)||t>w.last)w.ordered=false;
    if(t>0){w.last=t;w.times.push(t);}
    if(!v||!valid(v.id)||run.seen[v.id]||(v.owner&&v.owner!==db.id))return;
    run.seen[v.id]=true;db.count++;
    if(episode(v.title))run.fresh.push({id:v.id,title:v.title,owner:db.id,'owner.screenname':channel(v),duration:v.duration,thumbnail_480_url:v.thumbnail_480_url,created_time:v.created_time,views_total:v.views_total});
   });
   // A single query cannot page beyond 1,000. Start another window
   // before that boundary, overlapping timestamps to preserve ties.
   var atLimit=w.rows>=1000||(data.has_more&&p>=19);
   if(atLimit){
    var lo=w.lo||1,hi=w.hi;
    if(!w.times.length){
     db.busy=false;db.error=true;db.reason='Upload dates unavailable';db.next=1;db.run=null;publish(false);return;
    }
    if(w.ordered&&w.last<hi&&w.last>=lo){
     run.stack.push(windowFor(lo,w.last));
    }else if(hi-lo>2){
     // Recent order can differ from creation order. Cover both halves.
     w.times.sort(function(a,b){return a-b;});
     var pivot=w.times[Math.floor(w.times.length/2)];
     var mid=pivot>lo+1&&pivot<hi-1?pivot:Math.floor((hi+lo)/2);
     run.stack.push(windowFor(lo,mid),windowFor(mid+1,hi));
    }else{
     db.busy=false;db.error=true;db.reason='Timestamp range full';db.next=1;db.run=null;
     publish(false);return;
    }
   }
   if(atLimit||!data.has_more){
    run.window=run.stack.pop();db.next=run.window?1:0;
   }else db.next=p+1;
   db.busy=!!db.next;
   if(!db.busy||run.step>=run.checkpoint){
    run.checkpoint=run.step+Math.max(1,Math.ceil(run.step/4));
    publish(!db.busy);
   }else if(channelView==='series'&&!current)scanStatus();
   if(db.busy)setTimeout(function(){request(db.next,0);},500);
  },1);
 }
 request(start,0);
}
function syncIndex(db){
 if(db!==library||current||channelView==='uploads')return;
 if(heldButton){setTimeout(function(){syncIndex(db);},250);return;}
 var a=document.activeElement,grid=$('results'),inGrid=a&&a.parentNode===grid;
 var id=inGrid&&(a.seriesId||a.video&&a.video.id);
 if(id){
  var list=displayItems();
  for(var j=0;j<list.length;j++)if((list[j].key||list[j].id)===id){limitShown=Math.max(limitShown,j+1);break;}
 }
 drawIndex(id||null);
 if(inGrid&&a===more)focus(more.hidden?grid.children[0]||$('seriesTab'):more);
}
function scanStatus(){
 var db=library;
 $('status').textContent=(db.busy?'Auto scan · ':db.error?(db.reason||'Scan interrupted')+' · Retry · ':'Scan complete · ')+db.count+' uploads checked'+(!db.groups.length&&!db.busy&&!db.error?' · No numbered episodes found':'');
}
function beginIndex(id){
 var cached=get('series16',[]).filter(function(c){return c.id===id;})[0],items=cached?cached.items:[];
 library={id:id,items:items,groups:groupSeries(items,id),count:0,shown:40};
 scanIndex(library,1);
}
function startIndex(){
 if(!creator)return;
 ++seq;group=null;channelView='series';limitShown=40;
 focus($('seriesTab'));
 if(!library)beginIndex(creator.id);else if(library.quick&&!library.busy&&opt.onSeries)scanIndex(library,1);
 library.quick=false;drawIndex();
}
function drawIndex(focusId){
 if(!library)return;
 tabState();var db=library,r=$('results'),target=null;
 if(focusId){var ordered=displayItems();for(var j=0;j<ordered.length;j++)if((ordered[j].key||ordered[j].id)===focusId){limitShown=Math.max(limitShown,j+1);break;}}
 r.innerHTML='';var hist=get('dm-history',[]);
 if(channelView==='series'){
  db.shown=limitShown;$('heading').textContent='Series  ·  '+db.groups.length;scanStatus();
  displayItems().slice(0,limitShown).forEach(function(g){
   var b=document.createElement('button'),pic=span(b,'thumb'),img=document.createElement('img'),v=g.list[0];
   b.className='tile';b.seriesId=g.key;img.alt='';img.loading='lazy';
   if(/^https:\/\//.test(v.thumbnail_480_url||''))img.src=v.thumbnail_480_url;
   pic.appendChild(img);span(pic,'badge',g.list.length+(g.list.length===1?' episode':' episodes'));
   span(b,'label',g.label);
   var resume=resumeIn(g,hist);
   span(b,'by',resume?'Resume E'+episode(resume.title).n+' · '+clock(resume.resume):g.gaps.length?'Gaps in episode list':'View episodes  ›');
   b.onclick=function(){showGroup(db.groups.filter(function(x){return x.key===g.key;})[0]||g,false);};r.appendChild(b);if(g.key===focusId)target=b;
  });
 }else{
  var extras=channelView==='extras',items=displayItems();
  $('heading').textContent=group.label+'  ·  '+(extras?'Extras':'Episodes');
  $('status').textContent=extras?'Promos, highlights and clips':group.gaps.length?'Not indexed yet · '+group.gaps.slice(0,6).join(', ')+(group.gaps.length>6?' …':''):'';
  if(db.busy||db.error)$('status').textContent=(db.busy?'Auto scan · ':'Scan interrupted · ')+db.count+' uploads checked';
  items.slice(0,limitShown).forEach(function(v){
   var h=hist.filter(function(x){return x.id===v.id;})[0],copy=Object.assign({},v,{resume:h&&h.resume||0});
   tile(copy);var b=r.children[r.children.length-1];
   if(!extras)span(b.children[0],'epNum','E'+episode(v.title).n+(h&&h.watched?'  ✓':''));
   if(v.id===focusId)target=b;
  });
 }
 var size=channelView==='series'?db.groups.length:items.length;
 r.appendChild(more);more.hidden=size<=limitShown;
 if(focusId&&!current)focus(target||(r.children[0]!==more&&r.children[0])||$('seriesTab'));
}
function resumeIn(g,h){
 if(opt.restart)return;
 for(var i=0;i<h.length;i++)if(h[i].resume&&g.list.some(function(v){return v.id===h[i].id;}))return h[i];
}
function showGroup(g,extras){
 group=g;channelView=extras?'extras':'episodes';
 var v=!extras&&resumeIn(g,get('dm-history',[])),list=displayItems();
 if(!v&&!extras&&!opt.restart){
   var history=get('dm-history',[]);
   for(var i=0;i<history.length;i++){
    var h=history[i],ep=episode(h.title);
    if(h.watched&&h.owner===library.id&&ep&&!ep.extra&&ep.key===g.key){v=g.byNum[ep.n+1];break;}
   }
  }
 var pos=v?list.map(function(x){return x.id;}).indexOf(v.id):0;
 limitShown=Math.max(40,Math.ceil((pos+1)/40)*40);drawIndex(v?v.id:list[0].id);
}
$('seriesTab').onclick=startIndex;$('uploadsTab').onclick=openUploads;
$('extrasTab').onclick=function(){showGroup(group,channelView!=='extras');};
$('scanTab').onclick=function(){
 if(!library||library.busy)return;
 focus($('seriesTab'));scanIndex(library,library.next||1);scanStatus();
};
function finished(){
 var v=current,token=epoch,ep=episode(v.title);
 saveTime(0,0);
 if(playQueue){
 var queued=playQueue.list.filter(function(x){return matchNext(v,x);})[0];
 if(queued){info('Next in '+(opt.waitNext||8)+'s · '+queued.title+' · Return cancels',true);nextTimer=setTimeout(function(){if(epoch===token)play(queued);},(opt.waitNext||8)*1000);return;}
 playQueue=null;info('End of continuous episodes · Return to browse',true);return;
 }
 if(!ep||ep.extra||!v.owner||!auto){info('Finished · Return to browse',true);return;}
 if(library&&library.id===v.owner){
 var indexed=library.groups.filter(function(g){return g.key===ep.key;})[0];
 var candidate=indexed&&indexed.byNum[ep.n+1];
 if(candidate&&matchNext(v,candidate)){
  info('Next in '+(opt.waitNext||8)+'s · '+candidate.title+' · Return cancels',true);
  nextTimer=setTimeout(function(){if(epoch===token)play(candidate);},(opt.waitNext||8)*1000);return;
 }
 }
 info('Looking for episode '+(ep.n+1)+'…',true);
 var req=new XMLHttpRequest();
 function missing(){if(epoch===token)info('No matching next episode · Return to browse',true);}
 req.onerror=req.ontimeout=missing;
 req.onload=function(){
 if(token!==epoch)return;
 try{
 var list=JSON.parse(req.responseText).list.filter(function(b){return matchNext(v,b);});
 if(!list.length)return missing();
 var next=list[0];info('Next in '+(opt.waitNext||8)+'s · '+next.title+' · Return cancels',true);
 nextTimer=setTimeout(function(){if(epoch===token)play(next);},(opt.waitNext||8)*1000);
 }catch(e){missing();}
 };
 req.open('GET','https://api.dailymotion.com/videos?fields='+fields+'&limit=24&search='+encodeURIComponent(ep.name+' episode '+(ep.n+1)),true);req.timeout=9000;req.send();
}
function saveTime(t,d){
 if(opt.paused||!current||!isFinite(t)||!isFinite(d)||t<0||d<0||t>d)return;
 var h=get('dm-history',[]);
 h.forEach(function(v){if(current.id===v.id){v.resume=t>=5&&t<d-10?Math.floor(t):0;if(!d||t>=d-10&&t>0)v.watched=true;else if(v.resume)v.watched=false;if(d)v.lengthSeconds=d;}});
 put('dm-history',h);
}
function continueWatching(){listPage('resume','Continue watching',get('dm-history',[]).filter(function(v){return v.resume>0;}),'Start a video to save your place.');}
function autoLabel(){$('auto').textContent='Next episode · '+(auto?'On':'Off');}
$('auto').onclick=function(){auto=!auto;put('dmAuto',auto);autoLabel();};autoLabel();
$('resume').onclick=continueWatching;
$('github').onclick=function(){$('host').value=pages;$('apply').onclick();};
$('cloud').onclick=function(){$('host').value=cloud;$('apply').onclick();};
$('backup').onclick=function(){$('host').value=get('dmHost','');if($('host').value)$('apply').onclick();else $('hoststatus').textContent='Enter your phone IP above and select Save player.';};

var supports=false,state={},index9=0,menu=[],chosen=0;
function tell(action,value){if(frame)frame.contentWindow.postMessage({action:action,value:value},endpoint());}
function language(code){
 var names={en:'English',ur:'Urdu',hi:'Hindi',ar:'Arabic',fr:'French',es:'Spanish',de:'German',tr:'Turkish',bn:'Bengali',pa:'Punjabi',gu:'Gujarati'};
 return names[code]||String(code).toUpperCase();
}
function buildMenu(){
 var tracks=state.tracks||[];
 menu=[
 ['Quality','quality',(state.qualities||['default']).concat(['reload']),state.quality||'default'],
 ['Captions','cc',[''].concat(tracks),state.cc||''],
 ['Speed','speed',state.speeds||[0.25,0.5,0.75,1,1.25,1.5,1.75,2],state.speed||1],
 ['Picture','fit',['fit','fill'],state.fit||'fit'],
 ['Go to','seek',[-60,60,0],-60],
 ['Repeat','repeat',[repeat?'On':'Off']],
 ['Next episode','auto',[(auto&&!repeat)?'On':'Off']],
 ['Playback stats','info',[statsOn?'On':'Off']]
 ];
}
function pretty(m,v){
 switch(m[1]){
 case 'speed':return v===1?'Normal':v+'×';
 case 'cc':return m[2].length===1?'Unavailable':v?language(v):'Off';
 case 'quality':return v==='reload'?'Reload qualities':v==='default'?'Auto':v==='2160'?'2160p · 4K':v+'p';
 case 'seek':return v===0?'Restart':v<0?'−1 minute':'+1 minute';
 case 'fit':return v==='fit'?'Fit to screen':'Fill screen';
 default:return v;
 }
}
function renderMenu(reset){
 buildMenu();var m=menu[index9];$('choices').innerHTML='';
 $('panelTitle').textContent=sub?m[0]:'Settings';
 if(reset)chosen=Math.max(0,m[2].indexOf(m[3]));
 function add(i,name,desc,glyph,end,sel){
 var item=document.createElement('div');item.className=sel?'setting selected':'setting';
 var symbol=span(item,'glyph');symbol.innerHTML=icon(glyph);var label=span(item,'settingbody');
 span(label,'settingTitle',name);if(desc)span(label,'settingValue',desc);
 span(item,'tail',end);$('choices').appendChild(item);
 }
 if(sub)m[2].forEach(function(v,i){add(i,pretty(m,v),'',m[1],v===m[3]?'✓':'',i===chosen);});
 else menu.forEach(function(opt,i){
 var toggle=opt[2].length===1&&i>4;
 add(i,opt[0],toggle||i===4?'':pretty(opt,opt[3])+(i===0&&state.actual&&state.actual!==opt[3]?' · Playing '+state.actual+'p':''),opt[1],toggle?(opt[2][0]==='On'?'✓':'○'):'›',i===index9);
 });
 var node=$('choices').children[sub?chosen:index9];
 if(node){var box=$('choices');if(node.offsetTop<box.scrollTop)box.scrollTop=node.offsetTop;else if(node.offsetTop+node.offsetHeight>box.clientHeight+box.scrollTop)box.scrollTop=node.offsetTop+node.offsetHeight-box.clientHeight;}
}
function openMenu(index,direct){
 closeBar();$('watch').className='split';$('panel').hidden=false;$('hud').hidden=true;index9=index;quick=direct;sub=direct;renderMenu(true);tell('state');
}
function closeMenu(){$('panel').hidden=true;$('watch').className='';sub=false;quick=false;}
function menuBack(){if(sub&&!quick){sub=false;renderMenu(true);}else closeMenu();}
function menuKey(k){
 if($('panel').hidden){
 if(k!==38)return false;
 openMenu(0,false);return true;
 }
 var m=menu[index9];
 if(k===37){menuBack();return true;}
 if(k===38||k===40){
 var dir=k===40?1:-1;
 if(sub)chosen=(chosen+dir+m[2].length)%m[2].length;
 else index9=(index9+dir+menu.length)%menu.length;
 renderMenu(!sub);return true;
 }
 if(k!==13&&k!==39)return false;
 if(!sub){
 if(m[1]==='repeat'){repeat=!repeat;}
 else if(m[1]==='auto'){if(repeat){repeat=false;auto=true;put('dmAuto',auto);autoLabel();}else $('auto').onclick();}
 else if(m[1]==='info'){statsOn=!statsOn;opt.showStats=statsOn;put('options15',opt);showStats();}
 else if(m[1]==='cc'&&m[2].length===1)return true;
 else sub=true;
 renderMenu(true);return true;
 }
 if(m[1]==='cc'&&m[2].length===1){closeMenu();info('No captions on this video');return true;}
 var v=m[2][chosen];
 if(m[1]==='quality'&&v==='reload'){
  var pos=resumePending?current.resume:Math.floor(state.time||current.resume||0);
  play(current,false,pos);return true;
 }
 if(m[1]==='seek'&&v!==0)v=Math.max(0,(state.time||0)+v);
 closeMenu();tell(m[1],v);info('Applying…');return true;
}
function showStats(){
 $('statsBox').hidden=!statsOn;
 if(statsOn&&current)$('statsBox').textContent='ID  '+current.id+'   ·   '+pretty(['','quality'],state.actual||state.quality||'default')+'   ·   '+(state.speed||1)+'×   ·   '+clock(state.time)+' / '+clock(state.duration);
}
function receive9(d){
 if(d.dm7==='v9'&&d.value===current.id){supports=true;tell('state');}
 if(d.dm7==='state9'&&d.value){
 var oldState=state,first=!state.speeds;
 var selected=sub&&menu[index9]?menu[index9][2][chosen]:null;
 state=d.value;
 var changed=['quality','actual','qualities','tracks','cc','speed','speeds','fit'].some(function(k){return String(oldState[k])!==String(state[k]);});
 if(state.playing&&!recoveryTimer)failed=false;refreshTools();showStats();
 $('clock').textContent=clock(state.time);$('duration').textContent=clock(state.duration);
 $('elapsed').style.width=Math.min(100,100*(state.time||0)/(state.duration||1))+'%';
 if(!$('panel').hidden&&(first||changed)){
  buildMenu();
  var keep=selected!==null?menu[index9][2].indexOf(selected):-1;
  if(keep>=0)chosen=keep;
  renderMenu(keep<0);
 }
 }
 if(d.dm7==='applied'&&d.value){
 var a=d.value.action,v=d.value.value;
 if(['cc','speed','fit'].indexOf(a)>=0){var pref=get('pref9',{});pref[a]=v;put('pref9',pref);}
 if(a!=='quality')info(a==='cc'?'Subtitles · '+(v?language(v):'Off'):a==='speed'?'Speed · '+v+'×':a==='seek'?clock(v):'Picture · '+v);
 }
}

var recoveryTimer=null,recovered=false,resumePending=false;
var frame=null,host=get('dmHost11',pages),player,epoch=0,timer,timeout,sdk,scroll=0,failed=false;
function info(msg,hold){
 clearTimeout(timer);$('hud').hidden=false;$('message').textContent=msg;
 if(!hold&&!rowMode)timer=setTimeout(function(){$('hud').hidden=true;},opt.hud||3200);
}
function loader(){
 if(window.dailymotion&&window.dailymotion.createPlayer)return Promise.resolve(window.dailymotion);
 if(!sdk)sdk=new Promise(function(resolve,reject){
  var script=document.createElement('script');
  script.src='https://geo.dailymotion.com/libs/player/x8lr5.js';
  script.onload=function(){if(window.dailymotion)resolve(window.dailymotion);else reject();};
  script.onerror=reject;document.head.appendChild(script);
 });return sdk;
}
function dispose(p){try{if(p)Promise.resolve(p.destroy()).catch(function(){});}catch(e){}}
function stop(){clearTimeout(recoveryTimer);recoveryTimer=null;resumePending=false;details=false;$('description').hidden=true;$('duration').textContent='';freeze();closeBar();clearTimeout(seekTimer);seekAt=-1;$('peek').hidden=true;
 closeMenu();supports=false;state={};$('clock').textContent='';$('elapsed').style.width='0%';
 clearTimeout(nextTimer);advanced=false;frame=null;epoch++;clearTimeout(timeout);clearTimeout(timer);dispose(player);player=null;
 $('stage').innerHTML='';current=null;
}
function endpoint(){if(host===pages)return 'https://aninub21.github.io';
 return host.indexOf('https://')===0?host:'http://'+host+':8787';
}
window.addEventListener('message',function(e){
 if(!frame||e.source!==frame.contentWindow||e.origin!==endpoint()||!e.data)return;
 if(recoveryTimer)return;
 var d=e.data;receive9(d);
 if(d.dm7==='v8'&&d.value===current.id){
 advanced=true;
 frame.contentWindow.postMessage({init:true,prefs:get('pref9',{}),resume:current.resume||0,quality:recovered?'default':get('dmQ','default')},endpoint());
 info(current.resume?(recovered?'Retrying on Auto · ':'Resuming · ')+clock(current.resume):'');
 }
 if(d.dm7==='progress'&&advanced&&d.value){
  if(resumePending&&d.value.time<current.resume-3&&current.resume<d.value.duration-10)return;
  resumePending=false;saveTime(d.value.time,d.value.duration);
 }
 if(d.dm7==='end'&&advanced&&d.value===current.id){closeMenu();closeBar();advanced=false;if(repeat){saveTime(0,0);current.resume=0;play(current);}else finished();}
 if(d.dm7==='quality'&&advanced&&/^(default|[0-9]{3,4})$/.test(d.value)){put('dmQ',d.value);info('Quality · '+(d.value==='default'?'Auto':d.value+'p'));}
 
 if(d.dm7==='ready'){clearTimeout(timeout);failed=false;info('Player connected · OK to play');}
 if(d.dm7==='info'&&!failed)info(String(d.value).slice(0,120));
 if(d.dm7==='error')playbackFailure(d.value);

});
function playbackFailure(value){
 clearTimeout(timeout);
 var code=String(value||'Player unavailable').slice(0,100);
 if(resumePending&&!recovered&&!recoveryTimer&&/RESUME_SEEK_FAILED|TIMEOUT|NETWORK|STREAMING_(MANIFEST|FRAG|LEVEL|SEGMENT)|PLAYER_TIMEOUT|SDK download failed/i.test(code)){
  var token=epoch,video=current;
  info('Resume interrupted · Retrying once on Auto',true);
  recoveryTimer=setTimeout(function(){if(epoch===token&&current===video)play(video,true,video.resume);},1300);
  return;
 }
 failed=true;info('Playback error · '+code+' · OK retries · Back exits',true);
}
function play(v,retry,position){
 if(!valid(v.id))return;
 if(!current)scroll=window.pageYOffset;
 stop();recovered=retry===true;current=Object.assign({},v);v=current;var token=epoch;failed=false;
 var h=get('dm-history',[]).filter(function(x){if(x.id!==v.id)return true;v.resume=x.resume||0;return false;});if(opt.restart||playQueue)v.resume=0;if(position!==undefined)v.resume=position;if(!opt.paused){h.unshift(v);put('dm-history',h.slice(0,100));}
 resumePending=v.resume>4;show('watch');$('watch').focus();$('title').textContent=v.title||v.id;$('author').textContent=channel(v)+(stats(v)?'  ·  '+stats(v):'');
 initTools();showStats();collect(v);var slot=document.createElement('div');slot.id='dm'+token;$('stage').appendChild(slot);
 info('Opening player…',true);
 function fail(e){if(token!==epoch)return;clearTimeout(timeout);failed=true;sdk=null;
 var code=e&&(e.code||(e.playerError&&e.playerError.code))||'';
 info(host?'No player response · Return → Settings → Use phone backup':'Local playback failed '+code+' · Return → Settings → Player host. Embedding may be restricted.',true);}
 if(host){
  frame=document.createElement('iframe');frame.tabIndex=-1;
  frame.setAttribute('allow','autoplay; fullscreen; encrypted-media');
  frame.src=(host===pages?pages+'/?v=23#':endpoint()+(host===cloud?'/v9#':'/player.html#'))+v.id;
  timeout=setTimeout(function(){if(token===epoch)playbackFailure('PLAYER_TIMEOUT');},22000);slot.appendChild(frame);return;
 }
 timeout=setTimeout(fail,18000);
 loader().then(function(dm){
  if(token!==epoch)return;
  return dm.createPlayer(slot.id,{video:v.id,referrerPolicy:'strict-origin-when-cross-origin',params:{autostart:'on'}}).then(function(p){
   if(token!==epoch){dispose(p);return;}
   clearTimeout(timeout);failed=false;player=p;$('watch').focus();info('Press OK if playback has not started.');
   if(p.on&&dm.events&&dm.events.PLAYER_ERROR)p.on(dm.events.PLAYER_ERROR,fail);
  });
 }).catch(fail);
}
function control(k){
 if(failed&&k===13)return play(current);
 if(k===40&&!advanced){$('hud').hidden=true;return;}
 if(frame){frame.contentWindow.postMessage({key:k},endpoint());return;}
 var p=player;if(!p)return;
 Promise.resolve().then(function(){return p.getState();}).then(function(s){
  if(p!==player)return;
  var t=Number(s.videoTime)||0,d=Number(s.videoDuration)||0;
  function clock(x){return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2);}
  if(k===38)return info(clock(t)+(d?' / '+clock(d):''));
  if(k===37||k===39||k===412||k===417){
   t=Math.max(0,Math.min(d||Infinity,t+((k===37||k===412)?-10:10)));info(clock(t));return p.seek(t);
  }
  var pause=k===19||(k!==415&&s.playerIsPlaying);
  info(pause?'Paused':'Play',pause);return pause?p.pause():p.play();
 }).catch(function(){if(p===player)info('Control unavailable for this stream.');});
}
setInterval(function(){if(current&&document.activeElement.tagName==='IFRAME')$('watch').focus();},160);
document.addEventListener('visibilitychange',function(){if(document.hidden){freeze();if(player||frame)control(19);}});
var base=get('pairBase',''),session='',poll,gen=0;
function cancelPair(){gen++;clearTimeout(poll);$('qr').hidden=true;}
function request(path,key,done){
 var x=new XMLHttpRequest(),g=gen;
 function finish(data){if(g===gen)done(data);}
 x.open('POST',base+path);x.timeout=12000;x.onerror=x.ontimeout=function(){finish(null);};
 x.onload=function(){var data=null;try{if(x.status===200)data=JSON.parse(x.responseText);}catch(e){}finish(data);};x.send(key||'');
}
function account(msg){
 cancelPair();show('account');$('pair').hidden=!!session;$('unlink').hidden=!session;
 $('notice').textContent=msg||(!base?'Set your HTTPS pairing server in Settings to enable phone sign-in.':'Scan the QR with your phone. Enter your email, password and any verification code only on Dailymotion.');
 $('pair').textContent=base?'Get QR code':'Open settings';focus($(session?'unlink':'pair'));
}
$('apply').onclick=function(){
 var h=$('host').value.trim().toLowerCase().replace(/\/$/,'');
 var lan=/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(h)&&h.split('.').length===4&&h.split('.').every(function(a){return /^(0|[1-9][0-9]{0,2})$/.test(a)&&Number(a)<256;});
 if(!h)h=cloud; if(h!==pages&&h&&!lan&&!/^https:\/\/[a-z0-9.-]+$/.test(h)){$('hoststatus').textContent='Enter a private IPv4 address or HTTPS origin.';return;}
 host=h;put('dmHost11',host);if(lan)put('dmHost',host);$('hoststatus').textContent=h?'Saved. Return to the video and press OK.':'Using local playback.';
};
function settings(link){$('backup').textContent='Phone backup · '+(get('dmHost','')||'Set IP');$('host').value=host;$('hoststatus').textContent='';cancelPair();show('prefs');$('server').value=base;$('prefstatus').textContent='';focus($(tabs[link===true?7:0]));}
$('settings').onclick=settings;
$('save').onclick=function(){
 var url=$('server').value.trim().replace(/\/$/,'');
 if(url&&!/^https:\/\/[a-z0-9.-]+(:[0-9]+)?$/i.test(url)){$('prefstatus').textContent='Use an HTTPS origin without a path.';return;}
 if(url!==base){logout();base=url;}put('pairBase',base);account();
};
function logout(){if(session)request('/logout',session,function(){});session='';$('signin').textContent='Sign in';}
$('unlink').onclick=function(){logout();account();};
$('signin').onclick=function(){if(!session)return account();account('Checking account…');request('/me',session,function(d){if(!d){session='';$('signin').textContent='Sign in';}account(d?'Linked as '+d.name:'Session expired or server unavailable.');});};
$('pair').onclick=function(){
 if(!base)return settings(true);cancelPair();$('notice').textContent='Creating phone link…';
 request('/pair','',function(d){
  if(!d||!d.matrix)return account('Pairing server unavailable. Check Settings.');
  var c=$('qr'),m=d.matrix,n=m.length;c.width=c.height=8*(n+8);var ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';
  m.forEach(function(row,y){row.split('').forEach(function(bit,x){if(bit==='1')ctx.fillRect(8*(x+4),8*(y+4),8,8);});});c.hidden=false;
  $('notice').textContent='Scan with your phone within 5 minutes. Check your server address, then sign in on Dailymotion. Complete verification there if prompted.';
  focus($('accountback'));
  function check(){request('/poll',d.key,function(r){
   if(!r)return account('Pairing failed or expired. Try again.');
   if(!r.session){poll=setTimeout(check,3000);return;}
   session=r.session;$('signin').textContent='Account';account('Linked as '+r.name+'. Website cookies are separate from this player.');
  });}poll=setTimeout(check,2500);
 });
};
// Saved display orders. Never reorder the playback queue or the history store.
var orders=get('sort22',{}),picker=null,dirtySort=false;
var choices={
 home:['trending','recent','visited'],category:['normal','recent','visited','old'],
 query:['relevance','recent','old','visited','long','short','az'],
 channels:['relevance','followers','az'],
 uploads:['recent','old','visited'],series:['updated','az','za','count','progress'],
 episodes:['first','last','recent','old','visited','unseen'],
 extras:['recent','old','visited','short','long'],
 saved:['added','az','recent','visited','long','short'],
 history:['watched','az','recent','long','short'],
 resume:['watched','az','remaining','progressPct']
};
var scopes={home:'Home highlights',category:'Categories',query:'Search videos',channels:'Channel matches',uploads:'Channel uploads',series:'Series',episodes:'Episodes',extras:'Extras',saved:'My List',history:'History',resume:'Continue watching'};
var captions={trending:'Trending',normal:'Recommended',recent:'Newest first',old:'Oldest first',visited:'Most viewed',long:'Longest first',short:'Shortest first',az:'A–Z',za:'Z–A',followers:'Most followers',relevance:'Relevance',updated:'Recently updated',count:'Most episodes',progress:'In progress first',first:'Episode 1 first',last:'Highest episode first',unseen:'Unwatched first',added:'Recently saved',watched:'Recently watched',remaining:'Least time left',progressPct:'Most progress'};
function order(k){return choices[k].indexOf(orders[k])>=0?orders[k]:choices[k][0];}
function scope(){return searchMode==='channel'?channelView:searchMode==='query'?'query':openList||(atHome?'home':'category');}
function alpha(a,b){return String(a||'').toLowerCase().localeCompare(String(b||'').toLowerCase());}
function sorted(list,k){
 var mode=order(k),watched=Object.create(null);
 if(mode==='unseen'||mode==='progress')get('dm-history',[]).forEach(function(v){watched[v.id]=v;});
 if(['relevance','added','watched','first'].indexOf(mode)>=0)return list.slice();
 if(mode==='last')return list.slice().reverse();
 function metric(v){
  if(mode==='updated')return v.list.reduce(function(max,x){return Math.max(max,Number(x.created_time)||0);},0);
  if(mode==='count')return v.list.length;
  if(mode==='progress')return v.list.some(function(x){return watched[x.id]&&watched[x.id].resume;})?1:0;
  if(mode==='unseen')return watched[v.id]&&watched[v.id].watched?0:1;
  if(mode==='visited')return v.views_total;
  if(mode==='remaining'||mode==='progressPct'){
   var total=Number(v.lengthSeconds||v.duration);if(!total)return null;
   return mode==='remaining'?Math.max(0,total-v.resume):v.resume/total;
  }
  return mode==='short'||mode==='long'?v.duration:v.created_time;
 }
 var asc=['short','old','remaining'].indexOf(mode)>=0;
 return list.map(function(v,i){return {v:v,i:i,n:metric(v)};}).sort(function(a,b){
  if(mode==='az'||mode==='za')return (mode==='az'?1:-1)*alpha(a.v.title||a.v.label,b.v.title||b.v.label)||a.i-b.i;
  if(a.n==null||b.n==null)return (a.n==null?1:0)-(b.n==null?1:0)||a.i-b.i;
  return (asc?a.n-b.n:b.n-a.n)||a.i-b.i;
 }).map(function(x){return x.v;});
}
function displayItems(){return sorted(channelView==='series'?library.groups:channelView==='extras'?group.extras:group.list,channelView);}
function labelSort(){
 var k=scope();$('sortBy').textContent='⇅  Sort by';$('sortBy').setAttribute('aria-label','Sort by · '+captions[order(k)]);
 Object.keys(choices).forEach(function(id){$('order_'+id).textContent=scopes[id]+'   ·   '+captions[order(id)];});
}
function reorder(){
 var k=scope();dirtySort=false;$('feed').scrollTop=0;$('results').scrollLeft=0;
 if(k==='query'){if(ranked&&!ranked.loading)renderRanked(ranked,false);}
 else if(k==='uploads'&&creator)load('PAGEUSER/'+creator.id,1,'Uploads');
 else if(searchMode==='channel'&&library)drawIndex();
 else if(openList)$(openList).onclick();
 else load(filter(activeCat),1,$('heading').textContent);
 labelSort();
}
function dismissPick(apply){
 var p=picker;if(!p)return;picker=null;$('sortOverlay').hidden=true;
 if(apply){orders[p.key]=choices[p.key][p.pos];put('sort22',orders);labelSort();
  if(p.from===$('sortBy'))reorder();else if(p.key===scope()||p.key==='channels'&&ranked)dirtySort=true;
 }
 focus(p.from);
}
function showPick(k,from){
 var opts=choices[k],panel=$('sortChoices');panel.innerHTML='';
 picker={key:k,from:from,pos:opts.indexOf(order(k)),buttons:[]};
 $('sortTitle').textContent=scopes[k];$('sortOverlay').hidden=false;
 $('sortHint').textContent=k==='query'?'Sort loaded videos within each row. Verified channels stay first.':k==='channels'?'Verified channels always appear first.':k==='episodes'?'Autoplay follows episode numbers.':k==='home'?'Applies to the main video row.':'Saved on this TV for this section.';
 opts.forEach(function(v,i){
  var b=document.createElement('button');b.textContent=captions[v]+(v===order(k)?'   ✓':'');
  b.onclick=function(){picker.pos=i;dismissPick(true);};panel.appendChild(b);picker.buttons.push(b);
 });
 focus(picker.buttons[picker.pos]);
}
function pickKey(k){
 if(k===13)return dismissPick(true);
 if(k===37)return dismissPick(false);
 if(k!==38&&k!==40)return;
 var n=picker.buttons.length;picker.pos=(picker.pos+n+(k===38?-1:1))%n;focus(picker.buttons[picker.pos]);
}
$('sortBy').onclick=function(){showPick(scope(),$('sortBy'));};
Object.keys(choices).forEach(function(k){$('order_'+k).onclick=function(){showPick(k,this);};});
$('sortReset').onclick=function(){orders={};put('sort22',orders);dirtySort=true;labelSort();$('sortInfo').textContent='Default orders restored.';};

var rail=["find", "discover", "resume", "saved", "history", "musicNav", "sportsNav", "gamesNav", "dramaNav", "moviesNav", "newsNav", "settings"],tabs=["playback", "defaults", "timerTab", "looks", "effects", "privacy", "connection", "pairingTab", "aboutTab", "orderFeed", "orderShows", "orderLists", "searchPrefs", "seriesPrefs"],panes=[["auto", "countdown"], ["resolution", "rate", "resumeMode", "picturePref", "showStatsPref", "captionPref"], ["sleep"], ["previews", "delay"], ["animations", "hideTime"], ["record", "shelf", "clear"], ["github", "cloud", "backup", "host", "apply"], ["server", "save"], ["cancel"], ["order_home", "order_category", "order_query", "order_channels"], ["order_uploads", "order_series", "order_episodes", "order_extras"], ["order_saved", "order_history", "order_resume", "sortReset"], ["liveMode", "boardMode", "searchDelay"], ["scanWhen", "clearIndex"]],tabWalk=[0,1,2,3,4,5,6,7,9,10,11,12,13,8];
var opt=get('options15',{}),tabIndex=0,armed=false,sleepTimer,sleepEnd=0,sleepMins=0;
function railFocus(a){
 var i=rail.indexOf(a.id),open=i>=0||a===$('signin');
 $('side').className=open?'wide':'';
 $('home').setAttribute('data-menu',open?'open':'closed');
}
document.addEventListener('focusin',function(e){railFocus(e.target);});
[1,2,8,5,6,3].forEach(function(idx,i){
 var key=rail[i+5];
 $(key).onclick=function(){category(idx);side(key);focus($(key));};
});
function prefTab(i){
 tabIndex=i;armed=false;
 tabs.forEach(function(k,j){$('pane'+j).hidden=i!==j;$(k).className=i===j?'chosen':'';});
 $('historyNote').textContent='';refreshPrefs();
 var b=$(tabs[i]),box=$('prefScroll');
 if(b.offsetTop<box.scrollTop)box.scrollTop=b.offsetTop;
 else if(b.offsetTop+b.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=b.offsetTop+b.offsetHeight-box.clientHeight;
}
tabs.forEach(function(id,i){
 $(id).onfocus=function(){prefTab(i);};
 $(id).onclick=function(){prefTab(i);focus($(panes[i][0]));};
});
function prefMove(a,dx,dy){
 var i=tabs.indexOf(a.id),list=panes[tabIndex],n=list.indexOf(a.id);
 if(i>=0){
  if(dx>0)focus($(list[0]));
  else if(dy&&tabs[tabWalk[tabWalk.indexOf(i)+dy]])focus($(tabs[tabWalk[tabWalk.indexOf(i)+dy]]));
  else if(dx<0)back();
 }else if(dx<0||dy<0&&n===0)focus($(tabs[tabIndex]));
 else if(dy&&list[n+dy])focus($(list[n+dy]));
}
function step(list,x){return list[(list.indexOf(x)+1)%list.length];}
function refreshPrefs(){
 labelSort();
 var prefs=get('pref9',{}),q=get('dmQ','default');
 function label(id,name,value){$(id).textContent=name+'     ·     '+value;}
 label('countdown','Next episode delay',(opt.waitNext||8)+' s');
 label('picturePref','Picture',prefs.fit==='fill'?'Fill screen':'Fit to screen');
 label('captionPref','Captions',prefs.cc===undefined?'Player default':prefs.cc===''?'Off':language(prefs.cc));
 label('showStatsPref','Playback stats',statsOn?'On':'Off');
 label('liveMode','Live search',opt.manual?'Off':'On');
 label('boardMode','Keyboard',opt.nativeKeys?'Samsung TV':'DM-tv');
 label('searchDelay','Live search delay',(opt.queryMs||360)+' ms');
 label('scanWhen','Start scanning',opt.onSeries?'On Series tab':'On channel open');
 $('sortReset').textContent='Reset all sort orders';
 $('clearIndex').textContent=indexArmed?'Press OK again to clear cache':'Clear series cache';
 label('resolution','Preferred quality',pretty(['','quality'],q));
 label('rate','Speed',(prefs.speed||1)+'×');
 label('resumeMode','Resume playback',opt.restart?'Off':'On');
 label('sleep','Stop playback',sleepEnd?Math.max(1,Math.ceil((sleepEnd-Date.now())/60000))+' min left':'Off');
 label('delay','Preview delay',((opt.delay||520)/1000)+' s');
 label('animations','Animations',opt.still?'Reduced':'Full');
 label('hideTime','Player messages',((opt.hud||3200)/1000)+' s');
 label('record','Watch history',opt.paused?'Paused':'On');
 label('shelf','Continue watching on Home',opt.hide?'Hidden':'Visible');
 $('clear').textContent=armed?'Press OK again to clear history':'Clear watch history';
 document.body.className=opt.still?'still':'';
}
var indexArmed=false;statsOn=!!opt.showStats;
$('countdown').onclick=function(){opt.waitNext=step([8,10,15,3,5],opt.waitNext||8);saveOptions();};
$('captionPref').onclick=function(){
 var prefs=get('pref9',{}),next=step([undefined,'','en','hi','ur'],prefs.cc);
 if(next===undefined)delete prefs.cc;else prefs.cc=next;
 put('pref9',prefs);refreshPrefs();
};
$('picturePref').onclick=function(){var prefs=get('pref9',{});prefs.fit=prefs.fit==='fill'?'fit':'fill';put('pref9',prefs);refreshPrefs();};
$('showStatsPref').onclick=function(){opt.showStats=statsOn=!statsOn;saveOptions();};
$('searchDelay').onclick=function(){opt.queryMs=step([360,500,750,1000,200],opt.queryMs||360);saveOptions();};
$('clearIndex').onblur=function(){indexArmed=false;refreshPrefs();};
$('clearIndex').onclick=function(){
 if(!indexArmed)indexArmed=true;
 else{indexArmed=false;$('indexNote').textContent=put('series16',[])?'Saved series cache cleared. An active scan can save it again.':'Storage unavailable.';}
 refreshPrefs();
};
function saveOptions(){put('options15',opt);refreshPrefs();}
$('resolution').onclick=function(){put('dmQ',step(['default','2160','1440','1080','720','480','380','240'],get('dmQ','default')));refreshPrefs();};
$('rate').onclick=function(){var p=get('pref9',{});p.speed=step([1,1.25,1.5,1.75,2,0.5,0.75],p.speed||1);put('pref9',p);refreshPrefs();};
$('delay').onclick=function(){opt.delay=step([520,1000,1500,2000],opt.delay||520);saveOptions();};
$('hideTime').onclick=function(){opt.hud=step([3200,5000,8000,2000],opt.hud||3200);saveOptions();};
[['liveMode','manual'],['boardMode','nativeKeys'],['scanWhen','onSeries'],['resumeMode','restart'],['animations','still'],['record','paused'],['shelf','hide']].forEach(function(pair){
 $(pair[0]).onclick=function(){opt[pair[1]]=!opt[pair[1]];saveOptions();if(pair[1]==='hide')recent();};
});
$('sleep').onclick=function(){
 clearTimeout(sleepTimer);sleepMins=step([0,15,30,45,60,90,120],sleepMins);
 sleepEnd=sleepMins?Date.now()+sleepMins*60000:0;
 if(sleepMins)sleepTimer=setTimeout(expireSleep,sleepMins*60000);
 refreshPrefs();
};
function expireSleep(){
 sleepEnd=0;sleepMins=0;refreshPrefs();
 if(current){details=false;closeMenu();back();}
}
document.addEventListener('visibilitychange',function(){if(sleepEnd&&Date.now()>=sleepEnd)expireSleep();});
var clearHistory=$('clear').onclick;
$('clear').onblur=function(){armed=false;refreshPrefs();};
$('clear').onclick=function(){if(armed){armed=false;clearHistory();}else armed=true;refreshPrefs();};
refreshPrefs();

var exitFrom=null,backSource='',backAt=0,returnedAt=0;
function remoteBack(source){
 var t=Date.now();
 if(source!==backSource&&t-backAt<450)return;
 if(source==='hw'&&t-backAt<250)return;
 backSource=source;backAt=t;back();
}
function dismissExit(){
 $('exit').hidden=true;focus(exitFrom&&document.body.contains(exitFrom)?exitFrom:$('discover'));exitFrom=null;
}
function back(){
 if(picker){dismissPick(false);return;}
 if(keysOpen){closeKeys();return;}
 if(!$('exit').hidden){dismissExit();return;}
 var a=document.activeElement;if(a.tagName==='INPUT'&&!a.readOnly){a.readOnly=true;focus($(a.id==='host'?'apply':a.id==='server'?'save':'query'));return;}
 if(!$('prefs').hidden&&tabs.indexOf(a.id)<0){focus($(tabs[tabIndex]));return;}
 cancelPair();
 if(current&&details){details=false;$('description').hidden=true;return;}
 if(current&&!$('panel').hidden){menuBack();return;}
 if(current){playQueue=null;var playedId=current.id;returnedAt=Date.now();stop();show('home');
 if(group){
  var items=displayItems(),idx=items.map(function(v){return v.id;}).indexOf(playedId);
  if(idx>=0)limitShown=Math.max(limitShown,idx+1);
  drawIndex(idx>=0?playedId:last&&last.video?last.video.id:items[0].id);return;
 }
 if(atHome){var wasRecent=last&&last.parentNode===$('recent');recent();if(wasRecent)last=$('recent').children[0]||$('discover');}else if(openList){var old=last&&last.video&&last.video.id;$(openList).onclick();last=Array.prototype.filter.call($('results').children,function(b){return b.video&&b.video.id===old;})[0]||$('results').children[0]||$(openList);}window.scrollTo(0,scroll);focus(last&&document.body.contains(last)?last:$('search'));return;}
 if(!$('home').hidden&&searchMode==='channel'&&$('categories').hidden){seriesBack();return;}
 if(!$('home').hidden&&!$('categories').hidden){expand(false);focus($('browse'));return;}
 if(!$('home').hidden&&!atHome){homePage();focus($('discover'));return;}
 if(!$('home').hidden){if(Date.now()-returnedAt<480)return;freeze();exitFrom=a;$('exit').hidden=false;focus($('stay'));return;}
 var id=!$('prefs').hidden?'settings':!$('account').hidden?'signin':'search';show('home');if(dirtySort)reorder();focus($(id));
}
$('accountback').onclick=back;$('stay').onclick=dismissExit;
$('quit').onclick=function(){try{tizen.application.getCurrentApplication().exit();}catch(e){back();}};
try{['MediaPlay','MediaPause','MediaPlayPause','MediaStop','MediaRewind','MediaFastForward'].forEach(function(key){try{tizen.tvinputdevice.registerKey(key);}catch(e){}});}catch(e){}
document.addEventListener('keydown',function(e){
 var k=e.keyCode,a=document.activeElement;
 if(k===10009||k===27||k===65385||k===413){e.preventDefault();if(!e.repeat&&(k!==413||current))remoteBack('key');return;}
 if(picker){e.preventDefault();if(!e.repeat||k!==13)pickKey(k);return;}
 if(keysOpen){e.preventDefault();handleKeys(e);return;}
 if(!$('exit').hidden){
  e.preventDefault();if(k===37||k===39)focus($(k===37?'stay':'quit'));
  if(k===13&&!e.repeat&&(a===$('stay')||a===$('quit')))a.click();
  return;
 }
 if(current){if([13,37,38,39,40,415,19,10252,412,417].indexOf(k)>=0){e.preventDefault();if((!e.repeat||k===37||k===39)&&!playerKeys(k)&&!menuKey(k)){peek(k);control(k);}}return;}
 if(a.tagName==='INPUT'){
  if(!a.readOnly){if(k===13||k===65376){e.preventDefault();a.readOnly=true;if(a.id==='query'){focus($('query'));search();}else focus($(a.id==='host'?'apply':'save'));}return;}
  if(k===13){e.preventDefault();if(a.id==='query'){if(!e.repeat)openKeys();return;}a.blur();a.readOnly=false;a.focus();return;}
 }
 if(k===13&&a.video){
 e.preventDefault();if(e.repeat||heldButton)return;
 heldButton=a;held=false;holdTimer=setTimeout(function(){if(document.activeElement===a&&heldButton===a){held=true;openChannel(fromVideo(a.video));}},650);return;
 }
 if(k===13&&a.tagName==='BUTTON'){e.preventDefault();if(!e.repeat)a.click();return;}
 var d={37:[-1,0],38:[0,-1],39:[1,0],40:[0,1]}[k];if(d){e.preventDefault();nav(d[0],d[1]);}
},true);
document.addEventListener('keyup',function(e){
 if(e.keyCode!==13||!heldButton)return;
 clearTimeout(holdTimer);var btn=heldButton;heldButton=null;
 if(!held&&btn===document.activeElement&&!current)btn.click();held=false;e.preventDefault();
 },true);
 window.addEventListener('blur',function(){clearTimeout(holdTimer);heldButton=null;});
 document.addEventListener('tizenhwkey',function(e){if(e.keyName==='back'){e.preventDefault();remoteBack('hw');}});
Array.prototype.forEach.call(document.querySelectorAll('input'),function(i){i.readOnly=true;i.onblur=function(){i.readOnly=true;};i.onclick=function(){i.readOnly=false;};});
$('query').onclick=function(){if(this.readOnly)openKeys();};
homePage();focus($('discover'));railFocus($('discover'));
}());
