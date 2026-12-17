const assert=require('assert'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('player.html','utf8');
assert.equal(src,fs.readFileSync('github/index.html','utf8'));
const flush=()=>new Promise(r=>setImmediate(r));
async function session(resume,failures=0){
 let tick,handle;const actions=[],messages=[],state={videoId:'x1',videoQualitiesList:['480'],videoQuality:'480',videoDuration:1800,videoTime:0,playerIsPlaying:true};
 const player={getState:async()=>state,seek:async t=>{actions.push(t);if(failures-->0)throw Error('Not ready')},setQuality:async v=>actions.push(v)};
 const parent={postMessage:m=>messages.push(m)};
 vm.runInNewContext(src.split('<script>')[1].split('</script>')[0],{setTimeout,window:{addEventListener:(_,f)=>handle=f},location:{hash:'#x1'},parent,document:{createElement:()=>({}),getElementById:()=>({style:{}}),head:{appendChild:s=>s.onload()}},dailymotion:{createPlayer:async()=>player},setInterval:f=>tick=f});
 await flush();handle({source:parent,data:{init:true,resume,quality:'1080'}});await flush();
 return {state,actions,messages,step:async()=>{tick();await flush()},send:async data=>{handle({source:parent,data});await flush()}};
}
(async()=>{
 const a=await session(0);assert(!a.actions.length);
 a.state.videoQualitiesList=['480','1080','1440','2160'];await a.step();await a.step();
 assert.deepStrictEqual(a.actions,['1080']);const summary=a.messages.filter(x=>x.dm7==='state9').pop().value;
 assert(summary.qualities.includes('2160'));assert.equal(summary.actual,'480');
 assert(!a.messages.some(m=>m.dm7==='quality'));
 const b=await session(130,1);
 b.state.videoQualitiesList=['480','1080'];await b.step();await b.step();
 assert.deepStrictEqual(b.actions,[130,130]);assert(!b.messages.some(m=>m.dm7==='progress'));
 b.state.videoTime=131;await b.step();assert.deepStrictEqual(b.actions,[130,130,'1080']);
 const c=await session(250,3);await c.step();await c.step();await c.step();
 assert(c.messages.some(m=>m.value==='RESUME_SEEK_FAILED'));assert(!c.messages.some(m=>m.dm7==='progress'));
 const d=await session(0);await d.send({action:'quality',value:'480'});d.state.videoQualitiesList.push('1080');await d.step();assert.deepStrictEqual(d.actions,['480']);
 console.log('Delayed HD/4K, actual quality, manual override, retry and resume protection passed');
})().catch(e=>{console.error(e);process.exit(1)});
