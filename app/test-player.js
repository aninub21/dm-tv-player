const assert=require('assert'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('player.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
let messages=[],actions=[],listeners={},tick,handler;
const state={videoSubtitlesList:["en","ur"],videoTime:1,videoDuration:1000,videoId:'x1',playerIsPlaying:true,videoQualitiesList:['720','480']};
const sdk={createPlayer:async()=>({on:(event,fn)=>listeners[event]=fn,setScaleMode:async v=>state.fit=v,setPlaybackSpeed:async v=>state.playerPlaybackSpeed=v,setSubtitles:async v=>state.videoSubtitles=v,getState:async()=>state,seek:async t=>actions.push(t),setQuality:async q=>actions.push(q),pause:()=>actions.push('pause')}),events:{PLAYER_ERROR:'error',VIDEO_END:'end'}};
const parent={postMessage:m=>messages.push(m)};
const globals={setTimeout,window:{addEventListener:(k,h)=>handler=h},location:{hash:'#x1'},parent,document:{createElement:()=>({}),head:{appendChild:s=>s.onload()},getElementById:()=>({style:{}})},dailymotion:sdk,setInterval:f=>tick=f};
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
vm.runInNewContext(src,globals);await flush();assert(messages.some(m=>m.dm7==='v8'));
handler({source:parent,data:{init:true,resume:60}});await flush();assert.deepStrictEqual(actions,[60]);
state.videoTime=64;tick();await flush();assert.equal(messages.at(-1).value.time,64);
for(let k of [38,38,38,13,39]){handler({source:parent,data:{key:k}});await flush()}
assert.deepStrictEqual(actions,[60,'720','480','default','pause',74]);async function command(action,value){handler({source:parent,data:{action,value}});await new Promise(r=>setTimeout(r,action==='cc'?500:15))}
await command('speed',1.75);assert.equal(state.playerPlaybackSpeed,1.75);
await command('cc','ur');assert.equal(state.videoSubtitles,'ur');
await command('cc','');assert.equal(state.videoSubtitles,'');
await command('fit','fill');assert.equal(state.fit,'fill');
await command('seek',0);assert.equal(actions.at(-1),0);
listeners.end();listeners.end();assert.equal(messages.filter(m=>m.dm7==='end').length,1);
console.log('Player simulation passed');
})().catch(e=>{console.error(e);process.exit(1)})
