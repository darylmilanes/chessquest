const cups=['Village Cup','Royal Cup'];
function cupLink(){lesson('cup',5,'Royal Championship','Three rounds • Two cups • Certificates',()=>go(11))}
function standings(tier){return me.cups?.[tier]||[]}
function scoreOf(rounds){return rounds.reduce((sum,r)=>sum+r.points,0)}
function storeMatch(g,winner){
 const entry={names:g.names,result:g.result,log:g.log,date:dayKey()};
 if(g.log.length)me.replays=[entry,...(me.replays||[])].slice(0,12);
 if(g.cup==null)return;
 const tier=g.cup;
 me.cups??={};
 const rounds=me.cups[tier]??=[];
 if(rounds.length>=3||g.bot!==tier*3+rounds.length)return;
 rounds.push({...entry,points:winner==null?0.5:winner===0?1:0});
 if(rounds.length===3){
 const award={name:g.names[0],tier,date:dayKey(),score:scoreOf(rounds)};
 me.awards=[award,...(me.awards||[])]
 }
}
function championship(){
 main.innerHTML='<small>Royal Championship</small><h1>Choose your cup</h1><p>Play White against three opponents. Earn 1 point for a win or ½ for a draw. Finish all rounds for a certificate. Score 2½ or more to be champion.</p>';
 cups.forEach((name,tier)=>{
 const rounds=standings(tier);
 main.insertAdjacentHTML('beforeend','<div class="row"><h2>'+name+'</h2><b>'+scoreOf(rounds)+' / 3</b></div>');
 for(let i=0;i<3;i++){
 const bot=tier*3+i,id=ranks[bot],opponent=friends[id][0],entry=rounds[i];
 const resume=me.match?.cup===tier&&!me.match.result;
 lesson('round'+bot,id,(i+1)+'. '+opponent,entry?['Loss','Draw','Win'][entry.points*2]+(entry.log.length?' • Replay':''):i>rounds.length?'Locked':resume?'Resume round':'Play round',()=>{
 if(entry)return review(entry,championship);
 if(resume){page=5;return table()}
 startGame([me.name,opponent],false,bot,tier)
 });
 main.lastElementChild.disabled=i>rounds.length||!!entry&&!entry.log.length
 }
 if(rounds.length===3){
 lesson('again',0,'Play this cup again','Your certificate stays in the trophy room',()=>{
 show('<h2>Start a new cup?</h2><p>This resets the three round scores.</p><button id="restart" class="purple">Restart cup</button>');
 $('#restart').onclick=()=>{modal.close();me.cups[tier]=[];save();go(11)}
 })
 }
 });
 if(me.awards?.length)main.insertAdjacentHTML('beforeend','<h2>Trophy room</h2>');
 for(const a of me.awards||[])lesson('award',5,cups[a.tier]+' • '+a.score+'/3',a.date+' • View certificate',()=>certificate(a))
}
function archive(){
 main.innerHTML='<button id="return">‹ Battle</button><h2>Recent replays</h2>';
 $('#return').onclick=battle;
 for(const g of me.replays||[]){
 const b=document.createElement('button');b.className='lesson';b.textContent=g.names.join(' vs ')+' • '+g.result+' • '+g.date;
 b.onclick=()=>review(g,archive);main.append(b)
 }
}
function framesFor(log){
 let s=state();
 const frames=[{s}];
 for(const raw of log){
 const text=raw.replace(/[+#]$/,'');
 const coord=str=>(8-Number(str[1]))*8+'abcdefgh'.indexOf(str[0]);
 const m=legal(s).find(m=>text.startsWith('O')?m.castle!=null&&((m.b>m.a)===(text==='O-O')):
 m.a===coord(text)&&m.b===coord(text.slice(3))&&(!m.promote||text.endsWith(glyph(m.promote))));
 if(!m)return null;
 s=advance(s,m);frames.push({s,m})
 }
 return frames
}
function review(g,backTo){
 const frames=framesFor(g.log);
 if(!frames)return show('<h2>Replay unavailable</h2><p>The saved moves could not be read.</p>');
 let step=0;
 function drawFrame(){
 const {s,m}=frames[step];
 frame('Replay',step,g.log.length);
 $('#back').onclick=backTo;
 paint(s.board,()=>{},m?[m.b]:[],m?.a);
 const prev=control('‹ Previous',()=>{step--;drawFrame()},'');
 const next=control('Next ›',()=>{step++;drawFrame()},'purple');
 prev.disabled=step===0;next.disabled=step===g.log.length;
 $('#controls').className='row';
 const slider=document.createElement('input');
 slider.type='range';slider.min=0;slider.max=g.log.length;slider.value=step;
 slider.setAttribute('aria-label','Replay position');
 slider.onchange=()=>{step=Number(slider.value);drawFrame()};
 $('.quest').append(slider);
 if(!m){say(g.names.join(" vs ")+" • "+g.result);matchSummary(g);return}
 const before=frames[step-1].s;
 const read=coachRead(before,m);
 const prefix=(before.black?'Black':'White')+' '+g.log[step-1]+' • ';
 say(prefix+(read.warning||read.why)+(step===g.log.length?' • '+g.result:''));
 const compare=document.createElement('button');compare.className='lesson';compare.textContent='Compare with Pip’s suggestion';
 compare.onclick=()=>{
 const best=legal(before).map(move=>coachRead(before,move)).sort((a,b)=>b.score-a.score)[0];
 paint(before.board,()=>{},[best.m.b],best.m.a);
 say('Before this turn, Pip suggests '+square(best.m.a)+' → '+square(best.m.b)+'. '+best.why+(best.warning?' '+best.warning:''));
 compare.textContent='Return to played move';compare.onclick=drawFrame
 };
 $('.quest').append(compare)
 }
 window.scrollTo(0,0);drawFrame()
}
function awardSvg(a){
 const safe=a.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const title=a.score>=2.5?'Champion':'Tournament finisher';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 680" width="960" height="680">
 <rect width="960" height="680" fill="#fffbeb"/>
 <rect x="22" y="22" width="916" height="636" rx="22" fill="none" stroke="#462275" stroke-width="12"/>
 <rect x="41" y="41" width="878" height="598" rx="14" fill="none" stroke="#d09b38" stroke-width="3"/>
 <path d="M410 90L450 124L480 72L510 124L550 90L535 155H425Z" fill="#f8bf34" stroke="#aa6923" stroke-width="4"/>
 <g font-family="Georgia,serif" fill="#39205d" text-anchor="middle">
 <text x="480" y="210" font-size="36" font-weight="bold">ChessQuest</text>
 <text x="480" y="280" font-size="53">${cups[a.tier]} • ${title}</text>
 <text x="480" y="345" font-size="28">Awarded to</text>
 <text x="480" y="435" font-size="${Math.min(70,Math.floor(780/a.name.length))}" font-weight="bold">${safe}</text>
 <path d="M160 465H800" stroke="#c99741" stroke-width="3"/>
 <text x="480" y="525" font-size="30">Three rounds completed • ${a.score} of 3 points</text>
 <text x="480" y="590" font-size="24">Royal Championship • ${a.date}</text></g></svg>`
}
function certificate(a){
 const svg=awardSvg(a);
 show('<div class="certificate">'+svg+'</div><a class="download" download="ChessQuest-'+a.date+'.svg" href="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'">Download certificate</a>')
}
function matchSummary(g){
 for(const side of [0,1]){
 const moves=g.log.filter((_,i)=>i%2===side);
 const captures=moves.filter(m=>m.includes('×')).length;
 const checks=moves.filter(m=>/[+#]$/.test(m)).length;
 const item=document.createElement('div');
 item.className='record';
 item.textContent=(side?'Black':'White')+' • '+moves.length+' moves • '+captures+' captures • '+checks+' checks';
 $('.quest').append(item)
 }
}
