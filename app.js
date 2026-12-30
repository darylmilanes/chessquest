const friends=[
 ['Pip','Pawn','I start in front of my friends. Find my seven pawn buddies!','#ffdfa0','#efb147','M35 58Q10 17 50 13Q90 17 65 58Z'],
 ['Rocky','Rook','My castle towers stand in the corners.','#bedfff','#81b8ec','M26 60L19 15H32V26H43V15H57V26H68V15H81L74 60Z'],
 ['Niko','Knight','Look for my horse ears next to the rook.','#ffcacc','#ee919c','M23 57L18 42L37 23L35 8L51 17L64 8Q83 35 73 64H41L45 51Z'],
 ['Benny','Bishop','I wear a pointed hat with a little cut in it.','#bfead3','#73c69f','M32 61Q11 36 50 9L61 19L49 34L66 24Q83 46 67 61Z'],
 ['Bella','Queen','My crown has many points. I start on my own color.','#e2ccff','#b38de5','M28 60L15 13L36 27L50 6L64 27L85 13L72 60Z'],
 ['Leo','King','Look for the cross on my crown. Keep me safe!','#ffcfac','#f59868','M31 61L20 26H45V19H37V10H45V3H55V10H63V19H55V26H80L69 61Z']
];
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), player=$('#player');
const key='chessquest:1';
let data=JSON.parse(localStorage.getItem(key)||'null')||{players:[{name:'Explorer',avatar:0,seen:[]}],active:0};
let me=data.players[data.active],page=0;
let lastSaved=localStorage.getItem(key);
function save(){const json=JSON.stringify(data);if(json!==lastSaved){localStorage.setItem(key,json);lastSaved=json}}
function art(i,size=80){
 const f=friends[i];
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 100 100">
 <ellipse cx="50" cy="89" rx="38" ry="6" fill="#32144822"/>
 <g stroke="#38214a" stroke-linejoin="round" stroke-width="3.5" fill="#fff9e7">
 <path d="M37 51L28 77Q17 79 20 87H80Q83 79 72 77L63 51Z"/>
 <path d="${f[5]}"/><rect x="26" y="57" width="48" height="10" rx="5" fill="${f[4]}"/>
 <path d="M46 48Q50 53 54 48" fill="none" stroke-linecap="round"/></g>
 <path d="M39 39v3M61 39v3" stroke="#38214a" stroke-width="6" stroke-linecap="round"/>
 <path d="M32 48h4M64 48h4" stroke="#ff9984" stroke-width="5" stroke-linecap="round"/></svg>`
}
function cards(choose=false){
 return '<div class="grid">'+friends.map(([name,type,,bg,edge],i)=>`<button type="button" class="card" style="--bg:${bg};--edge:${edge}" data-id="${i}">${art(i)}${name}<small>${type}</small>${!choose&&me.seen.includes(i)?'<i>✓</i>':''}</button>`).join('')+'</div>'
}
function show(html){
 modal.innerHTML=html+'<button type="button" id="close">Close</button>';
 $('#close').onclick=()=>modal.close();
 if(!modal.open)modal.showModal();
}
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()};
modal.addEventListener('pointerdown',e=>{
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
player.onclick=()=>{
 show('<small>ChessQuest · v2.2</small><h2>Who’s playing?</h2><section></section><button class="purple" id="add">+ New player</button><button id="edit">Edit my profile</button><button id="parents">Parent dashboard</button><p>Profiles stay on this device.</p>');
 data.players.forEach((p,i)=>{
 const b=document.createElement('button');
 b.innerHTML=art(p.avatar,36)+'<b></b>'+(p===me?' ✓':'');
 b.querySelector('b').textContent=p.name;
 b.onclick=()=>{me=p;data.active=i;save();modal.close();go(0)};
 $('section').append(b)
 });
 $('#add').onclick=()=>profile(false);
 $('#edit').onclick=()=>profile(true);
 $("#parents").onclick=()=>{modal.close();go(9)};
};
function profile(edit){
 let avatar=edit?me.avatar:0;
 show(`<form><h2>Pick your hero</h2>${cards(true)}<input aria-label="Nickname" placeholder="Your nickname" required maxlength="18" autocomplete="off"><button class="purple">Save profile</button></form>`);
 const input=$('input');
 if(edit)input.value=me.name;
 const choose=i=>{avatar=i;modal.querySelectorAll('.card').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
 modal.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>choose(i));
 choose(avatar);
 $('form').noValidate=true;
 $('form').onsubmit=e=>{
 e.preventDefault();
 const name=input.value.trim();
 if(!name){input.placeholder='Add a nickname first';input.value='';input.focus();return}
 if(edit)Object.assign(me,{name,avatar});
 else{me={name,avatar,seen:[]};data.active=data.players.push(me)-1}
 save();modal.close();go(0)
 }
}
function meet(i){
 if(!me.seen.includes(i)){me.seen.push(i);save();render()}
 const [name,type,line]=friends[i];
 show(`${art(i,132)}<h2>Hi, I’m ${name} the ${type}!</h2><p>${line}</p><button class="gold" id="find">Find me on the board</button>`);
 $('#find').onclick=()=>{modal.close();go(1,i)}
}
const paths=['M3 11L12 3L21 11V21H15V14H9V21H3Z','M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21','M4 21V17L8 14L9 11C1 5 9 2 12 2S23 5 15 11L16 14L20 17V21ZM7 14H17M4 17H20','M3 4H9L12 6L15 4H21V19H15L12 21L9 19H3Z M12 6V21','M6 6H18Q21 6 22 19L17 16H7L2 19Q3 6 6 6ZM6 11H12M9 8V14M16 10H18M16 13H18'];
function go(n,target){
 page=n;render(target);window.scrollTo(0,0)
}
function render(target){
 stopComputer();
 player.innerHTML=art(me.avatar,32)+'<b></b>⌄';player.querySelector('b').textContent=me.name;
 $('nav').innerHTML=['Home','Board','Friends','Learn','Play'].map((label,i)=>`<button aria-current="${page===i}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${paths[i]}"/></svg>${label}</button>`).join('');
 document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>go(i));
 if(page===7)return kingdom();
 if(page===8)return dailyPage();
 if(page===9)return parents();
 if(page===11)return championship();
 if(page===10)return tactics();
 if(page===6)return adventure();
 if(page===5)return battle();
 if(page===1)return board(target);
 if(page===3)return academy();
 if(page===4)return arcade();
 main.innerHTML=(page===0?`<div class="hero"><img src="icon-512.png" alt=""><small>✦ ChessQuest</small><h1>Welcome to<br>the Kingdom</h1><button class="gold" id="start">Start learning →</button></div>`:'<h1>Kingdom friends</h1><p>Tap a friend to discover their chess piece.</p>')+
 `<div class="row"><h2>Meet the heroes</h2><small>${me.seen.length} of 6 met</small></div>${cards()}<div class="note">${art(me.avatar,50)}${me.seen.length===6?'You met everyone! Can you find all six kinds of pieces on the board?':'Tap a hero to say hello. Then try to find them on the board!'}</div>`;
 if($('#start')){$('#start').onclick=()=>go(3);lesson('arcade',2,'Play and Discover',games.filter((_,i)=>me.wins?.['game'+i]).length+' of 12 games completed',()=>go(4))}
 if(page===0){
 const shortcuts=document.createElement("div");shortcuts.className="shortcuts";
 shortcuts.innerHTML="<button id=journey>⚑ Adventure</button><button id=realm>♛ My Kingdom</button>";
 $(".hero").after(shortcuts);$("#journey").onclick=()=>go(6);$("#realm").onclick=()=>go(7)
 const daily=document.createElement("button");daily.className="lesson";daily.innerHTML=art(0,40)+"<div>Daily adventure<small>"+(me.day?.date===dayKey()?me.day.finished.length:0)+" of 3 complete</small></div>→";daily.onclick=()=>go(8);shortcuts.after(daily);
 }
 if(page===0)battleLink();
 main.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>meet(i))
}
function board(target){
 main.innerHTML='<small>Board explorer</small><h1>Explore the board</h1><div role="status" class="note"></div><div class="board"></div><div class="row"><button id="flip">↻ Flip board</button><button class="purple" id="reset">Show all pieces</button></div>';
 let flipped=false;
 const hint=$('.note'),grid=$('.board');
 function draw(){
 grid.replaceChildren();
 hint.innerHTML=target==null?'Tap any square to see its name. Can you find a king?':art(target,48)+'Find '+friends[target][0]+' the '+friends[target][1]+'!';
 for(let k=0;k<64;k++){
 const n=flipped?63-k:k,x=n%8,y=Math.floor(n/8),pos='abcdefgh'[x]+(8-y);
 const id=y===0||y===7?[1,2,3,4,5,3,2,1][x]:y===1||y===6?0:null;
 const label=id==null?'Empty square':(y<2?'Black ':'White ')+friends[id][1];
 const b=document.createElement('button');
 b.className=((x+y)%2?'dark ':'')+(y>5?'white':'');
 b.setAttribute('aria-label',pos+' '+label);
 b.innerHTML='<em>'+pos+'</em>'+(id==null?'':'♟♜♞♝♛♚'[id]);
 b.onclick=()=>{
 grid.querySelector('.selected')?.classList.remove('selected');b.classList.add('selected');
 let message=label+' on '+pos+'.';
 if(target!=null){
 if(target===id){message='You found '+friends[id][0]+'! '+message;target=null}
 else message+=' Try the '+friends[target][1].toLowerCase()+'.'
 }
 hint.innerHTML=art(target??id??me.avatar,44)+message;
 };
 grid.append(b)
 }
 }
 $('#flip').onclick=()=>{flipped=!flipped;draw()};
 $('#reset').textContent='Find a hero';
 $('#reset').onclick=()=>{target=Math.floor(Math.random()*6);draw()};
 draw()
}
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js');
