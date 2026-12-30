// Fetch compressed clips once. Resume the audio context on the first gesture on iOS.
const audioButton=document.querySelector('#sound');
let enabled=localStorage.getItem('cq-sound')!=='off',context,track=null,introPlaying=false,playing=null;
const samples=new Map(),voices=new Set();
function soundIcon(){
 audioButton.setAttribute('aria-label',enabled?'Mute sound':'Turn sound on');
 audioButton.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(enabled?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 9L22 15M22 9L16 15')+'"/></svg>'
}
function sample(name){
 if(!samples.has(name))samples.set(name,fetch(name+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(bytes=>context.decodeAudioData(bytes)).catch(()=>{samples.delete(name);return null}));
 return samples.get(name)
}
function voice(buffer,volume,loop){
 const src=context.createBufferSource(),gain=context.createGain();
 gain.gain.value=volume;src.buffer=buffer;src.loop=loop;
 src.connect(gain);gain.connect(context.destination);
 voices.add(src);src.onended=()=>{voices.delete(src);gain.disconnect()};
 src.start();return src
}
async function syncTrack(){
 const name=ready()?(introPlaying?'intro':track):null;
 if(playing?.name===name)return;
 playing?.source?.stop();playing=null;
 if(!name||context?.state!=='running')return;
 const token=playing={name},buffer=await sample(name);
 if(!buffer||!ready()){if(playing===token)playing=null;return}
 if(playing===token&&buffer)token.source=voice(buffer,name==='intro'?.63:.26,name!=='intro')
}
function music(name){track=name;syncTrack()}
function introAudio(on){introPlaying=on;syncTrack()}
let hidden=false,epoch=0,primed=false;
function ready(){return enabled&&!hidden&&!document.hidden&&context?.state==='running'}
async function effect(name){
 if(!enabled||hidden||document.hidden||!context)return;
 const current=epoch,start=performance.now();
 if(!ready())unlock();
 const buffer=await sample(name);
 if(!ready()&&context.state!=='closed')await context.resume().catch(()=>{});
 if(buffer&&ready()&&epoch===current&&performance.now()-start<500)voice(buffer,.76,false)
}
function silence(){
 epoch++;playing=null;
 for(const src of voices)src.stop();
 voices.clear()
}
function unlock(event){
 if(!enabled||hidden||document.hidden)return;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 if(!context||context.state==='closed'){
 silence();samples.clear();primed=false;
 const ac=context=new AC();
 ac.onstatechange=()=>{
 if(ac!==context)return;
 if(ac.state==='running')syncTrack();
 else{primed=false;silence()}
 };
 // Decode before the first move, even while waiting for a user gesture.
 for(const name of ['intro','move','capture','check','victory','learn','battle'])sample(name)
 }
 if(event?.isTrusted&&!primed){
 const src=context.createBufferSource();
 src.buffer=context.createBuffer(1,1,context.sampleRate);
 src.connect(context.destination);src.start();
 primed=context.state==='running'
 }
 if(context.state!=='running')context.resume().then(syncTrack).catch(()=>{});
 else syncTrack()
}
function pausePage(){hidden=true;primed=false;silence()}
function resumePage(){hidden=false;unlock()}
soundIcon();
audioButton.onclick=e=>{
 enabled=!enabled;localStorage.setItem('cq-sound',enabled?'on':'off');soundIcon();
 if(enabled){unlock(e);effect('move')}else silence()
};
for(const type of ['pointerdown','pointerup','keydown','touchend','click'])document.addEventListener(type,unlock,true);
document.addEventListener('visibilitychange',()=>document.hidden?pausePage():resumePage());
window.addEventListener('pagehide',pausePage);
window.addEventListener('pageshow',resumePage);
window.addEventListener('focus',resumePage);
unlock()
