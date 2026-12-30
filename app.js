const friends=[
 ['Pip','Pawn','I start in front of my friends. Find my seven pawn buddies!','#ffdfa0','#efb147','M35 58Q10 17 50 13Q90 17 65 58Z'],
 ['Rocky','Rook','My castle towers stand in the corners.','#bedfff','#81b8ec','M26 60L19 15H32V26H43V15H57V26H68V15H81L74 60Z'],
 ['Niko','Knight','Look for my horse ears next to the rook.','#ffcacc','#ee919c','M23 57L18 42L37 23L35 8L51 17L64 8Q83 35 73 64H41L45 51Z'],
 ['Benny','Bishop','I wear a pointed hat with a little cut in it.','#bfead3','#73c69f','M32 61Q11 36 50 9L61 19L49 34L66 24Q83 46 67 61Z'],
 ['Bella','Queen','My crown has rounded tips. I start on my own color.','#e2ccff','#b38de5','M28 60L14 20Q12 3 25 13L36 23Q36 4 50 4T64 23L75 13Q88 3 86 20L72 60Z'],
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
 show('<small>ChessQuest · v2.4</small><h2>Who’s playing?</h2><section></section><button class="purple" id="add">+ New player</button><button id="edit">Edit my profile</button><p>Profiles stay on this device.</p>');
 data.players.forEach((p,i)=>{
 const b=document.createElement('button');
 b.innerHTML=art(p.avatar,36)+'<b></b>'+(p===me?' ✓':'');
 b.querySelector('b').textContent=p.name;
 b.onclick=()=>{me=p;data.active=i;save();modal.close();go(0)};
 $('section').append(b)
 });
 $('#add').onclick=()=>profile(false);
 $('#edit').onclick=()=>profile(true);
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
function go(){
 window.scrollTo(0,0);
 player.innerHTML=art(me.avatar,32)+'<b></b>⌄';
 player.querySelector('b').textContent=me.name;
 main.innerHTML='<div class="hero"><img src="icon-512.png" alt=""><small>ChessQuest</small><h1>Let’s play<br>chess!</h1></div><button class="choice gold" id="learn">'+art(0,64)+'<div>Learn<small>See how each piece moves</small></div></button><button class="choice purple" id="play">'+art(2,64)+'<div>Play<small>With Pip or a friend</small></div></button>';
 $('#learn').onclick=learn;
 $('#play').onclick=playMenu
}
function heading(title,back){
 main.innerHTML='<div class="row"><button id="back">‹ Back</button><h2>'+title+'</h2></div>';
 $('#back').onclick=back;
 window.scrollTo(0,0)
}
function learn(){
 heading('Pick a piece',go);
 main.insertAdjacentHTML('beforeend','<p>Watch it move. Then try it yourself!</p>'+cards(true));
 main.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>lessonBoard(i))
 actionMenu("Take a piece","Learn to capture",2,captureMenu)
}
function boardPage(title,back,id){
 heading(title,back);
 main.insertAdjacentHTML('beforeend','<div class="note">'+art(id,48)+'<div id="tip" role="status"></div></div><div class="board"></div><div class="row actions"></div>')
}
function message(text){$('#tip').textContent=text}
function action(text,fn,style=''){
 const b=document.createElement('button');b.className=style;b.textContent=text;b.onclick=fn;
 $('.actions').append(b);return b
}
const basics=['Go forward one square. On your first turn you can go two.','Go straight up, down or across.','Jump two squares, then one to the side.','Slide along a diagonal.','Go straight or diagonally.','Take one safe step in any direction.'];
// Place a named target and a different piece, then verify the capture is legal.
function captureTask(id){
 const a=pick([26,27,28,29,34,35,36,37,42,43,44,45]);
 const board=position({[a]:id});
 const b=pick(reach(board,a,true).filter(n=>n>=8&&n<56));
 const target=pick([6,7,8,9,10]);
 board[b]=target;
 const other=pick([7,8,9,10].filter(p=>p!==target));
 const safe=indices.filter(n=>n!==a&&n!==b&&moves(Object.assign(board.slice(),{[n]:other}),a).includes(b));
 board[pick(safe)]=other;
 return {a,b,board,target}
}
function captureMenu(){
 heading('Take a piece',learn);
 main.insertAdjacentHTML('beforeend','<p>Which piece will you use?</p>'+cards(true));
 main.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>lessonBoard(i,true))
}
function lessonBoard(id,capture=false){
 boardPage(friends[id][1],capture?captureMenu:learn,id);
 const task=capture?captureTask(id):null;
 if(task){const example=$(".note svg");example.outerHTML=pieceSVG(task.target)}
 let a=task?.a??(id===0?52:35),board=task?.board??position({[a]:id});
 me.guided??={};
 const guided=()=>!capture&&(me.guided[id]||0)<3;
 const choices=()=>moves(board,a).filter(n=>!capture||n===task.b).map(b=>({a,b}));
 const prompt=()=>capture?'Take the black '+friends[task.target%6][1].toLowerCase()+' with your '+friends[id][1].toLowerCase()+'.':
 guided()?basics[id]+' '+((me.guided[id]||0)+1)+'/3':'Your turn! Where can the '+friends[id][1].toLowerCase()+' go?';
 const mode={hints:guided(),retry:capture?'Try again. '+prompt():'Try a different square.'};
 let demo=false;
 const ui=chessBoard(board,choices(),arrived,message,[],-1,mode);
 ui.select(a);message(prompt());controls(false);
 function controls(again){
 $('.actions').replaceChildren();
 if(again)action('Again',()=>{if(ui.available()){message(prompt());controls(false)}},'gold');
 if(guided())action('Show me',()=>{
 if(!ui.available())return;
 demo=true;ui.slide(pick(choices()))
 },'purple');
 if(!capture)action('Take a piece',()=>lessonBoard(id,true))
 }
 function arrived(m){
 if(demo){
 demo=false;
 ui.resume(moved(board,a,m.b),[],-1,false);
 $('.actions').replaceChildren();message('Your turn! '+basics[id]);
 action('Try it',()=>{ui.resume(board,choices(),a,true);message(prompt());controls(false)},'gold');
 return
 }
 board=moved(board,a,m.b);a=m.b;
 if(guided()){me.guided[id]=(me.guided[id]||0)+1;save()}
 if(capture||a<8&&id===0){
 ui.resume(board,[],-1,false);
 message(capture?'Well done! You took the '+friends[task.target%6][1].toLowerCase()+'!':'You made it! A pawn can become a queen here.');
 $('.actions').replaceChildren();
 action(capture?'Next capture':'New pawn',()=>lessonBoard(id,capture),'gold');
 action('Pick a piece',capture?captureMenu:learn);
 celebrate(capture?'Captured!':'Promotion!',true);return
 }
 ui.resume(board,choices(),a,guided());
 message(guided()?prompt():'Nice move! Keep going on your own.');
 controls(true)
 }
}
function playMenu(){
 heading('Play chess',go);
 if(me.basic&&!me.basic.end)actionMenu('Keep playing',me.basic.pip?'With Pip':'With a friend',5,matchBoard);
 actionMenu('Play Pip','You play White',0,()=>startBasic(true));
 actionMenu('Two players','Take turns on this board',2,()=>startBasic(false))
}
function actionMenu(title,sub,id,fn){
 const b=document.createElement('button');b.className='choice';b.innerHTML=art(id,54)+'<div>'+title+'<small>'+sub+'</small></div>';b.onclick=fn;main.append(b)
}
function startBasic(pip){
 function begin(){
 modal.close();
 const s=state();
 me.basic={s,pip,keys:[signature(s,legal(s))],last:[]};save();matchBoard()
 }
 if(me.basic&&!me.basic.end&&me.basic.last.length){
 show('<h2>Start a new game?</h2><p>This replaces the game you’re playing.</p><button class="gold" id="begin">Start over</button>');
 $('#begin').onclick=begin
 }else begin()
}
function matchBoard(){
 const game=me.basic,s=game.s,list=legal(s),bot=game.pip&&s.black&&!game.end;
 const side=s.black?'Black':'White',check=checked(s);
 boardPage(game.pip?'Play Pip':'Two players',playMenu,game.pip?0:5);
 function commit(m){
 const next=advance(s,m),options=legal(next),id=signature(next,options);
 game.keys.push(id);
 const count=game.keys.filter(k=>k===id).length;
 const finish=ending(next,options,count);
 game.s=next;game.last=[m.a,m.b];
 if(finish)game.end=finish==='Checkmate'?'Checkmate! '+side+' wins.':'Draw • '+finish;
 save();matchBoard()
 const event=finish||(checked(next)?'Check!':m.promote?'Promotion!':m.castle!=null?'Castled!':m.pass||s.board[m.b]!=null?'Captured!':'');
 if(event)celebrate(event==='Checkmate'?'Checkmate!':event==='Stalemate'?'Stalemate • Draw':finish?'Draw':event,event==='Checkmate'||!finish&&!checked(next))
 }
 function arrived(m){
 if(!m.promote||bot)return commit(m);
 // Keep the pawn on its landing square while choosing the new piece.
 chessBoard(moved(s.board,m.a,m.b),[],()=>{},message,[m.b]);
 message('Pick a new piece!');
 $('.actions').replaceChildren();
 for(const id of [4,1,3,2]){
 const b=action('',()=>commit({...m,promote:id}));
 b.innerHTML=pieceSVG(id+(s.black?6:0));b.setAttribute('aria-label',friends[id][1])
 }
 }
 const ui=chessBoard(s.board,bot||game.end?[]:list,arrived,message,game.last,check?s.board.indexOf(s.black?11:5):-1);
 if(game.end){message(game.end);action('Play again',()=>startBasic(game.pip),'gold');return}
 if(bot){
 message('Watch Pip’s move.');
 const move=pick(list);
 setTimeout(()=>ui.slide(move),check?1250:800);
 return
 }
 message((check?'Check! Protect your king. ':'')+side+' to move. Tap or drag a piece.');
 action('Help me',()=>{
 if(!ui.available())return;const m=pick(list);ui.select(m.a);
 message('Try the '+friends[s.board[m.a]%6][1].toLowerCase()+'. Move it to green.')
 },'purple');
 if(s.quiet>=100||game.keys.filter(x=>x===game.keys.at(-1)).length>=3){
 action('Claim draw',()=>{if(!ui.available())return;game.end='Draw';save();matchBoard();celebrate('Draw')})
 }
}
go();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js');
function celebrate(label,stars=false){
 const board=$('.board');
 const banner=document.createElement('div');
 banner.className='event'+(stars?' stars':'');
 banner.textContent=label;banner.setAttribute('role','status');
 board.append(banner);
 setTimeout(()=>banner.remove(),1450)
}
function intro(){
 const el=$('#intro');
 el.hidden=false;
 el.getAnimations().forEach(a=>{a.currentTime=0;a.play()});
 clearTimeout(intro.timer);
 intro.timer=setTimeout(()=>{el.hidden=true},1450)
}
intro();
window.addEventListener('pageshow',e=>{if(e.persisted)intro()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)intro()});
