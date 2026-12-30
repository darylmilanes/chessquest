// Fetch compressed clips once. Resume the audio context on the first gesture on iOS.
const audioButton=document.querySelector('#sound');
let enabled=localStorage.getItem('cq-sound')!=='off',context,track=null,introPlaying=false,playing=null;
const samples=new Map(),voices=new Set();
function soundIcon(){
 audioButton.setAttribute('aria-label',enabled?'Mute sound':'Turn sound on');
 audioButton.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(enabled?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 9L22 15M22 9L16 15')+'"/></svg>'
}
function sample(name){
 if(!samples.has(name))samples.set(name,fetch(name+'.mp3').then(r=>r.arrayBuffer()).then(bytes=>context.decodeAudioData(bytes)).catch(()=>{samples.delete(name);return null}));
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
 const name=enabled&&!document.hidden?(introPlaying?'intro':track):null;
 if(playing?.name===name)return;
 playing?.source?.stop();playing=null;
 if(!name||context?.state!=='running')return;
 const token=playing={name},buffer=await sample(name);
 if(!buffer&&playing===token)playing=null;
 if(playing===token&&buffer)token.source=voice(buffer,name==='intro'?.63:.26,name!=='intro')
}
function music(name){track=name;syncTrack()}
function introAudio(on){introPlaying=on;syncTrack()}
async function effect(name){
 if(!enabled||document.hidden||context?.state!=='running')return;
 const buffer=await sample(name);
 if(buffer&&enabled&&!document.hidden)voice(buffer,.76,false)
}
function unlock(){
 if(!enabled)return;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 context??=new AC();
 if(context.state!=='running')context.resume().then(syncTrack).catch(()=>{});
 else syncTrack()
}
function silence(){
 playing=null;
 for(const src of voices)src.stop()
}
soundIcon();
audioButton.onclick=()=>{
 enabled=!enabled;localStorage.setItem('cq-sound',enabled?'on':'off');soundIcon();
 if(enabled){unlock();context?.resume().then(()=>effect('move')).catch(()=>{})}else silence()
};
for(const type of ['pointerdown','keydown','touchend','click'])document.addEventListener(type,unlock,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else unlock()});
window.addEventListener('pagehide',silence);
unlock()
