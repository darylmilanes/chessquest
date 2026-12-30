// 0–5 white, 6–11 black. Index 0 is a8.
const back=[1,2,3,4,5,3,2,1];
const setup=[...back.map(x=>x+6),...Array(8).fill(6),...Array(32).fill(null),...Array(8).fill(0),...back];
const blank=()=>Array(64).fill(null);
const square=n=>'abcdefgh'[n%8]+(8-(n>>3));
const glyph=p=>'♟♜♞♝♛♚'[p%6]+'︎';
const titleOf=p=>(p<6?'White ':'Black ')+friends[p%6][1];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){
 a=[...a];
 for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function academy(){
 main.innerHTML='<small>ChessQuest Academy</small><h1>Meet the Heroes</h1>';
 lesson('names',0,'Who am I?','Match all six pieces',recognize);
 lesson('army',1,'Set up the board','Build both teams, step by step',arrange);
}
function lesson(key,i,label,sub,action){
 const b=document.createElement('button');
 b.className='lesson';
 b.innerHTML=art(i,50)+'<div>'+label+'<small>'+sub+'</small></div>'+(me.wins?.[key]?'✓':'→');
 b.onclick=action;main.append(b)
}
function frame(label,n,total){
 main.innerHTML='<div class="quest"><div class="row"><button id="back">‹ Back</button><small>'+label+'</small><b>'+n+'/'+total+'</b></div><progress value="'+n+'" max="'+total+'"></progress><div id="stage"></div><div class="note" role="status"></div><div id="controls"></div></div>';
 $('#back').onclick=()=>go(page);
}
function say(s){$('.note').textContent=s}
function control(text,fn,css='gold'){
 const b=document.createElement('button');b.textContent=text;b.className=css;b.onclick=fn;$('#controls').append(b);return b
}
function done(key,replay){
 me.wins??={};me.wins[key]=(me.wins[key]||0)+1;save();
 $('progress').value=$('progress').max;
 $('.quest b').textContent='✓';
 say('★ Quest complete! Great work!');
 $('#controls').replaceChildren();control('Play again',replay);control('Back to menu',()=>go(page),'purple')
}
function paint(board,tap,marks=[],origin=-1,items={}){
 const grid=document.createElement('div');grid.className='board';
 board.forEach((p,n)=>{
 const b=document.createElement('button');
 b.className=[(n%8+(n>>3))%2?'dark':'',p!=null&&p<6?'white':'',marks.includes(n)?'mark':'',n===origin?'origin':'',items[n]?'collect':''].join(' ');
 b.innerHTML='<em>'+square(n)+'</em>'+(items[n]??(p==null?'':glyph(p)));
 b.setAttribute('aria-label',square(n)+' '+(items[n]??(p==null?'empty':titleOf(p))));
 b.onclick=()=>{if(grid.isConnected)tap(n,b)};grid.append(b)
 });
 $('#stage').replaceChildren(grid);return grid
}
function recognize(){
 const order=shuffle([0,1,2,3,4,5]);
 function ask(i){
 const id=order[i];
 frame('Who am I?',i,6);
 $('#stage').innerHTML='<div class="piece">'+glyph(id)+'</div><h2>Which hero looks like me?</h2>'+cards(true);
 say('Tap a matching friend.');
 let solved=false;
 main.querySelectorAll('.card').forEach((b,j)=>b.onclick=()=>{
 if(solved)return;
 if(j!==id){say('That’s '+friends[j][0]+'. Look for the '+friends[id][1]+'.');return}
 solved=true;b.setAttribute('aria-pressed','true');
 me.seen=[...new Set([...me.seen,id])];save();
 if(i===5)return done('names',recognize);
 say(friends[id][0]+' the '+friends[id][1]+'! '+friends[id][2]);
 control('Next hero →',()=>ask(i+1))
 })
 }
 ask(0)
}
function arrange(){
 const board=blank();
 const tips=['Fill the row in front of your team.','Start at the corners.','Stand beside the rooks.','Stand beside the knights.','Match the queen to her square color.','Take the last spot beside the queen.'];
 const order=[1,2,3,4,5,0,7,8,9,10,11,6];
 function step(i,count){
 const p=order[i],targets=setup.flatMap((v,n)=>v===p&&board[n]==null?[n]:[]);
 frame('Set up',count,32);
 const grid=paint(board,(n,b)=>{
 if(!targets.includes(n)){say('Try another square. '+tips[p%6]);b.classList.add('bad');return}
 board[n]=p;
 if(count===31){paint(board,()=>{});return done('army',arrange)}
 step(i+(targets.length===1?1:0),count+1)
 });
 say('Place '+titleOf(p)+' '+glyph(p)+'. '+tips[p%6]);
 control('Show me',()=>targets.forEach(n=>grid.children[n].classList.add('mark')),'purple')
 }
 step(0,0)
}
