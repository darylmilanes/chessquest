// Stars are permanent milestones. Replays never spend or duplicate them.
const plots=[
 ['Pip’s Cottage',1,69,162,'#db5158'],
 ['Royal Stable',3,280,164,'#935036'],
 ['Crystal Garden',6,112,215,'#00a894'],
 ['Watchtower',10,50,99,'#377dc8'],
 ['Queen’s Palace',15,292,98,'#ab4bad'],
 ['Crown Castle',21,173,124,'#6d44ba']
];
function stats(){
 const wins=Object.keys(me.wins||{}).filter(k=>me.wins[k]);
 return {wins,games:wins.filter(k=>k.startsWith('game')).length,worlds:Math.floor((me.journey||0)/4),crowns:Object.keys(me.crowns||{}).length,built:me.built?.length||0}
}
function starsEarned(){
 const x=stats();
 return x.wins.length+(me.journey||0)+x.crowns
}
function rewardNotice(before,key){
 const now=starsEarned();
 if(now<=before)return;
 const ready=plots.find(p=>before<p[1]&&now>=p[1]);
 const sticker=key.startsWith('game')&&me.wins[key]===1;
 const text='★ +'+(now-before)+(sticker?' • New sticker!':'')+(ready?' • Build '+ready[0]:' • My Kingdom');
 control(text,()=>go(7),'')
}
function structure(i){
 const [name,,x,y,color]=plots[i];
 const flag='<path d="M0 -49V-70" stroke="#603650" stroke-width="2"/><path d="M1 -70l20 5-20 6" fill="#f44a4c"/>';
 const house='<rect x="-21" y="-33" width="42" height="33" rx="3" fill="#fff0c0"/><path d="M-27 -30L0 -54L27 -30Z" fill="'+color+'"/><path d="M-7 0v-13a7 7 0 0 1 14 0V0" fill="#74435e"/><circle cy="-35" r="4" fill="#ffdc48"/>';
 const tower='<path fill="#ffca61" d="M-13 0v-36h26V0Z"/><path fill="'+color+'" d="M-17 -36L0 -60L17 -36Z"/><rect x="-3" y="-30" width="6" height="11" rx="3" fill="#624580"/>';
 const wings=[-1,1].map(d=>'<g transform="translate('+d*25+' 0) scale(.74)">'+tower+'</g>').join('');
 const garden=[-1,0,1].map(d=>'<path transform="translate('+d*14+' 0) rotate('+d*22+')" d="M0 0L-9 -24L0 -39L9 -24Z" fill="#76fff9"/><path transform="translate('+d*14+' 0) rotate('+d*22+')" d="M0 0V-39L9 -24Z" fill="#26b7d3"/>').join('');
 const detail=[house,house+'<text x="-1" y="-6" font-size="25">♞</text>',garden,flag+tower,wings+house,flag+wings+house+'<text x="-9" y="-35" font-size="20" fill="#ffe969">♛</text>'][i];
 return '<g data-plot="'+i+'" transform="translate('+x+' '+y+')" stroke-linejoin="round"><title>'+name+'</title><ellipse rx="34" ry="8" fill="#357b62" opacity=".38"/>'+
 (me.built?.includes(i)?'<g stroke="#673954" stroke-width="1.5">'+detail+'</g>':'<ellipse rx="29" ry="11" fill="#e8efac" stroke="#658e52" stroke-dasharray="4 3"/><text text-anchor="middle" y="4" font-size="12" fill="#465542">'+(starsEarned()>=plots[i][1]?'★':plots[i][1]+' ★')+'</text>')+'</g>'
}
function landscape(){
 return '<svg class="land" viewBox="0 0 344 232" role="img" aria-label="Your kingdom with '+stats().built+' of six buildings"><rect width="344" height="232" fill="#9de0fc"/><circle cx="246" cy="30" r="18" fill="#fff3a4"/><path fill="#95a6dc" d="M0 89L87 12L159 82L203 42L294 89L344 45V150H0Z"/><path fill="#fff" d="M60 36L87 12L111 35L90 30L80 39L76 30Z"/><path fill="#85c878" d="M0 61Q92 102 173 69T344 76V232H0Z"/><path fill="#bada77" d="M0 139Q102 87 208 119T344 99V232H0Z"/><path d="M195 244Q240 181 166 160L173 122M166 160L69 162L50 99M166 160L280 164L292 98M166 160L112 215" fill="none" stroke="#ffe1a2" stroke-width="13" stroke-linejoin="round"/>'+[3,4,5,0,1,2].map(structure).join('')+'</svg>'
}
function kingdom(tab=0){
 const x=stats(),stars=starsEarned();
 main.innerHTML='<div class="row"><h2>My Kingdom</h2><strong>★ '+stars+'</strong></div>'+landscape()+'<div class="row tabs"></div>';
 ['Build','Stickers','Badges'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-current',tab===i);b.onclick=()=>kingdom(i);$('.tabs').append(b)
 });
 if(tab===0){
 main.insertAdjacentHTML('beforeend','<p>'+x.built+'/6 built • Earn stars from new quests, lessons, games and first wins. You keep every star.</p>');
 plots.forEach(([name,cost],i)=>{
 const built=me.built?.includes(i);
 lesson('plot'+i,[0,2,3,1,4,5][i],name,built?'Built ✓':stars>=cost?'Build now':'Unlock at '+cost+' stars',()=>{
 if(starsEarned()<cost||me.built?.includes(i))return;
 me.built??=[];me.built.push(i);save();kingdom();window.scrollTo(0,0)
 });
 const plotButton=main.lastElementChild;
 const plot=main.querySelector('[data-plot="'+i+'"]');
 if(plot&&!built&&stars>=cost){plot.style.cursor='pointer';plot.onclick=()=>plotButton.click()}
 main.lastElementChild.disabled=built||stars<cost
 });
 adventureLink();return
 }
 if(tab===1){
 main.insertAdjacentHTML('beforeend','<p>'+x.games+'/12 collected • Finish each mini-game to earn its sticker.</p><div class="grid album"></div>');
 games.forEach(([id,name],j)=>{
 const won=me.wins?.['game'+j],b=document.createElement('button');
 b.className='card';b.style.setProperty('--bg',won?friends[id][3]:'#ece7da');b.style.setProperty('--edge',won?friends[id][4]:'#ddd6c7');
 b.innerHTML='<div class="sticker">'+(won?['🍎','⭐','💎','💖','🛡️','🌱','🎯','🚨','🏰','👑','🪙','🔎'][j]:'?')+'</div>'+name;
 b.onclick=()=>{go(4);game(j);window.scrollTo(0,0)};
 $('.album').append(b)
 });return
 }
 const badges=[
 ['Royal Welcome','Meet all six friends',me.seen.length===6],
 ['Board Builder','Arrange both teams',me.wins?.army],
 ['Footwork Star','Finish six movement lessons',x.wins.filter(k=>k.startsWith('move')).length===6],
 ['King’s Guard','Finish eight royal lessons',x.wins.filter(k=>k.startsWith('royal')).length===8],
 ['Collector','Earn all twelve stickers',x.games===12],
 ['Royal Champion','Beat all six opponents',x.crowns===6],
 ['Master Builder','Build all six landmarks',x.built===6],
 ...worlds.map(([name],i)=>[name,'Finish world '+(i+1),x.worlds>i])
 ];
 badges.forEach(([name,tip,earned])=>main.insertAdjacentHTML('beforeend','<div class="note">'+(earned?'🏅':'◇')+'<div>'+name+'<br><small>'+tip+'</small></div></div>'))
}
