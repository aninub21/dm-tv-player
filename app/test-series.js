const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('tv/app.js','utf8'),ctx={valid:s=>/^[a-z0-9]+$/i.test(s)};
vm.runInNewContext(src.slice(src.indexOf('function episode('),src.indexOf('var library=')),ctx);
const {episode,groupSeries,matchNext}=ctx;
const v=(id,title,duration=1200,owner='hum')=>({id,title,duration,owner});
const upload=[v('a','Khafa Episode 10'),v('b','Khafa Ep. 2'),v('c','Khafa - FULL Episode #01'),v('d','Khafa Episode 2 Promo'),v('e','Khafa - Episode 2',2410),v('f','Khafa S02E03'),v('g','Khafa Season 2 Episode 4'),v('h','Khafa Episode 3',1200,'other'),v('i','Khafa Episode 1 Highlights'),v('j','Other Episode 3')];
const series=groupSeries(upload,'hum');assert.equal(series.length,3);assert.equal(series[0].list.map(x=>x.id).join(),'c,e,a');assert.equal(series[0].gaps.join(),'3–9');assert.equal(series[0].extras.length,2);assert.equal(series[1].list.length,2);
assert(!episode('Love 2024'));assert(!episode('News roundup'));assert.equal(episode('ڈرامہ قسط ۱۲').n,12);
assert(matchNext(upload[2],upload[4]));assert(!matchNext(upload[2],upload[3]));assert(!matchNext(upload[4],upload[5]));assert(!matchNext(upload[4],upload[7]));assert(matchNext(upload[5],upload[6]));
console.log('Title parsing, Urdu digits, gaps, seasons, episode order and duplicates passed');
const ui={},cache={},pages=[];
function catalog(size,options={}){
 const list=Array.from({length:size},(_,i)=>Object.assign(v('x'+i,'Example Episode '+(i+1)),{created_time:1700000000-Math.floor(i/7)*50}));
 if(options.shuffle)list.reverse();
 return function(q,cb){
  const params=new URLSearchParams(q.slice(q.indexOf('&')+1)),n=+params.get('page');
  const before=Number(params.get('created_before')),after=Number(params.get('created_after'));
  pages.push({n,before,after});assert(n<=20);assert(pages.length<1000);
  if(options.fail&&before){cb(null);return;}
  const subset=list.filter(x=>!before||options.ignore||(options.inclusive?x.created_time>=after&&x.created_time<=before:x.created_time>after&&x.created_time<before)).slice(0,1000);
  cb({has_more:n*50<subset.length,list:subset.slice((n-1)*50,n*50)});
 };
}
Object.assign(ctx,{current:null,heldButton:null,channelView:'series',document:{activeElement:{}},$:id=>ui[id]||(ui[id]={}),channel:v=>v.owner,tabState(){},drawIndex(){},scanStatus(){},setTimeout:f=>f(),get:(k,d)=>cache[k]||d,put:(k,v)=>cache[k]=v});
vm.runInNewContext(src.slice(src.indexOf('function scanIndex('),src.indexOf('function scanStatus(')),ctx);
ctx.syncIndex=()=>{};
let db;
function test(size,options){
 pages.length=0;ctx.api=catalog(size,options);db=ctx.library={id:'hum',items:[],count:0};
 ctx.scanIndex(db,1);
 if(options&&(options.ignore||options.fail)){assert(db.error);assert.equal(db.count,950);return;}
 assert(!db.error);assert.equal(db.next,0);assert.equal(db.count,size);
 assert.equal(cache.series16[0].items.length,size);assert.equal(db.groups[0].list.length,size);
 if(size>=1000)assert(pages.some(p=>p.before>0&&p.n===1));
 console.log('Capped API',size,'uploads,',pages.length,'requests',options||'');
}
test(950);test(1000);test(1001);test(2050,{inclusive:true});test(2050,{shuffle:true});
test(1600,{ignore:true});test(1600,{fail:true});
ctx.api=catalog(1600);ctx.scanIndex(db,db.next);assert.equal(db.count,1600);assert(!db.error);
test(5050);
let requests=0;ctx.api=(q,cb)=>{requests++;cb(null)};ctx.scanIndex(db,1);assert(db.error&&db.next===1&&db.groups[0].list.length===5050);assert.equal(requests,3);
const repeated={list:[v('r1','Other Episode 1')],has_more:true};requests=0;
ctx.api=(q,cb)=>{requests++;cb(repeated)};ctx.scanIndex(db,1);assert.equal(requests,4);assert(db.error&&db.next===2);
ctx.api=(q,cb)=>{assert(q.endsWith('page=2'));cb({list:[v('r2','Other Episode 2')],has_more:false})};
ctx.scanIndex(db,db.next);assert.equal(db.groups[0].list.length,2);assert.equal(db.items.length,2);
let stale;ctx.api=(q,cb)=>{stale=cb};ctx.scanIndex(db,1);ctx.library=null;stale(repeated);assert.equal(cache.series16[0].items.length,2);
console.log('Auto scan passed for 5050 uploads, full cache, retry, duplicate page, resume and channel change');
