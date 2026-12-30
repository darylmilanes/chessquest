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
 tacticsLink();
 lesson('names',0,'Who am I?','Match all six pieces',recognize);
 lesson('army',1,'Set up the board','Build both teams, step by step',arrange);
 main.insertAdjacentHTML("beforeend","<h2>Let’s Move</h2>");
 [1,3,4,2,5,0].forEach(i=>lesson("move"+i,i,friends[i][1],rules[i],()=>practice(i)));
 main.insertAdjacentHTML("beforeend","<h2>Protect the King</h2>");
 royalLessons.forEach(([label,tip],i)=>lesson("royal"+i,5,label,tip,()=>royal(i)));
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
 recordWin(key);
 const before=starsEarned();
 me.wins??={};me.wins[key]=(me.wins[key]||0)+1;save();
 if(page===8){dailyPage();window.scrollTo(0,0);return}
 if(page===6&&missionComplete(key)){rewardNotice(before,key);return}
 $('progress').value=$('progress').max;
 $('.quest b').textContent='✓';
 say('★ Quest complete! Great work!');
 $('#controls').replaceChildren();control('Play again',replay);control('Back to menu',()=>go(page),'purple')
 rewardNotice(before,key);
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
 if(j!==id){attempt("names",false);say('That’s '+friends[j][0]+'. Look for the '+friends[id][1]+'.');return}
 attempt("names",true);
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
 attempt("army",targets.includes(n));
 if(!targets.includes(n)){say('Try another square. '+tips[p%6]);b.classList.add('bad');return}
 board[n]=p;
 if(count===31){paint(board,()=>{});return done('army',arrange)}
 step(i+(targets.length===1?1:0),count+1)
 });
 say('Place '+titleOf(p)+' '+glyph(p)+'. '+tips[p%6]);
 control('Show me',()=>{usedHint("army");targets.forEach(n=>grid.children[n].classList.add("mark"))},'purple')
 }
 step(0,0)
}
// Separate attack maps from destinations: pawns guard empty diagonals.
function reach(board,from,attacks=false){
 const p=board[from];if(p==null)return [];
 const id=p%6,black=p>=6,dx=from%8,dy=from>>3,out=[];
 const at=(x,y)=>x<0||x>7||y<0||y>7?-1:y*8+x;
 const enemy=n=>board[n]!=null&&(board[n]>=6)!==black;
 if(!id){
 const step=black?1:-1;
 for(const x of [-1,1]){
 const n=at(dx+x,dy+step);if(n>=0&&(attacks||enemy(n)))out.push(n)
 }
 const n=at(dx,dy+step);
 if(!attacks&&n>=0&&board[n]==null){
 out.push(n);
 if(dy===(black?1:6)&&board[n+step*8]==null)out.push(n+step*8)
 }
 return out
 }
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
 if(id===2?Math.abs(x*y)!==2:Math.max(Math.abs(x),Math.abs(y))!==1)continue;
 if(id===1&&x*y||id===3&&! (x*y))continue;
 for(let d=1;d<=7;d++){
 const n=at(dx+d*x,dy+d*y);if(n<0)break;
 if(attacks||board[n]==null||enemy(n))out.push(n);
 if(board[n]!=null||id===2||id===5)break
 }
 }
 return out
}
function threatened(board,n,byBlack=true){
 return board.some((p,i)=>p!=null&&(p>=6)===byBlack&&reach(board,i,true).includes(n))
}
function moved(board,a,b){
 const next=board.slice();next[b]=board[a];next[a]=null;return next
}
function moves(board,a){
 const black=board[a]>=6;
 return reach(board,a).filter(n=>{
 if(board[n]!=null&&board[n]%6===5)return false;
 const next=moved(board,a,n),king=next.indexOf(black?11:5);
 return king<0||!threatened(next,king,!black)
 })
}
const rules=['Walk forward. Capture one step diagonally.','Slide straight across or up and down.','Jump two squares, then one sideways.','Slide diagonally on the same color.','Slide straight or diagonally.','Step once in any safe direction.'];
function position(entries){
 return Object.assign(blank(),entries)
}
function practice(id){
 const rounds=id===0?[
 [52,44,{},'Walk forward one square.'],[52,36,{},'From the start, you may walk two clear squares.'],
 [44,35,{36:6,35:7},'Capture diagonally, never straight ahead.'],
 [10,26,{},'Black pawns walk toward rank 1.']
 ]:[
 [35,[0,11,18,14,3,27][id],{},rules[id]],
 [35,[0,38,20,21,8,26][id],{[ [0,38,20,21,8,26][id] ]:6,34:0,27:0},'Capture the black pawn.'],
 [35,[0,51,45,49,56,36][id],id===5?{19:7}:{27:0,36:0},id===2?'Knights can jump over friends.':id===5?'Stay out of the rook’s path.':'Your friends block the way.']
 ];
 function round(i){
 const [a,b,extras,tip]=rounds[i],board=position({...extras,[a]:i===3?6:id});
 frame(friends[id][1],i,rounds.length);
 let demo=true;
 function draw(){
 const grid=paint(board,n=>{
 if(demo)return;
 attempt("move"+id,n===b);
 if(n!==b){say(moves(board,a).includes(n)?'Good move! Now try '+square(b)+'.':tip+' Try '+square(b)+'.');return}
 paint(moved(board,a,b),()=>{},[b]);$('#controls').replaceChildren();
 if(i+1===rounds.length)return done('move'+id,()=>practice(id));
 say('Great move! '+square(a)+' → '+square(b));control('Next →',()=>round(i+1))
 },demo?moves(board,a):[],a);
 grid.children[b].classList.add('flash');
 $('#controls').replaceChildren();
 if(demo){
 say(tip+' Green shows your moves.');
 control('Watch the move',()=>{
 const piece=grid.children[a],dest=grid.children[b];
 const x=dest.offsetLeft-piece.offsetLeft,y=dest.offsetTop-piece.offsetTop;
 piece.querySelector('em').style.visibility='hidden';
 piece.style.zIndex=1;
 const path=id===2?[{}, {transform:'translate(0,'+y+'px) scale(1.2)'},{transform:'translate('+x+'px,'+y+'px)'}]:[{}, {transform:'translate('+x+'px,'+y+'px)'}];
 piece.animate(path,{duration:1100,easing:'ease-in-out'}).onfinish=()=>{
 if(grid.isConnected){paint(moved(board,a,b),()=>{},[b]);say(tip)}
 }
 });
 control('My turn',()=>{demo=false;draw()},'purple')
 }else{
 say('Move '+titleOf(board[a])+' from '+square(a)+' to '+square(b)+'. Tap the destination.');
 grid.children[b].classList.add('mark');
 control('Show moves',()=>{demo=true;draw()},'purple')
 }
 }
 draw()
 }
 round(0)
}
const games=[
 [1,'Rook’s Apple Hunt','Gather three apples in straight lines.'],
 [2,'Knight’s Treasure Hunt','Jump to three treasure stars.'],
 [3,'Bishop’s Crystal Quest','Collect three crystals diagonally.'],
 [4,'Queen’s Rescue','Reach all three hearts.'],
 [5,'Protect the King','Escape a rook’s attack.'],
 [0,'Pawn’s Big Dream','Reach the last rank and promote.'],
 [2,'Capture Quest','Catch an enemy piece.'],
 [1,'Danger Detector','Spot the squares under attack.'],
 [3,'Fix the Kingdom','Put missing pieces back.'],
 [4,'Checkmate Hero','Trap the king in one move.'],
 [0,'Smart Exchange','Choose the most valuable capture.'],
 [5,'Chess Detective','Spot the impossible move.']
];
function arcade(){
 main.innerHTML='<small>ChessQuest Arcade</small><h1>Play and Discover</h1>';
 battleLink();
 cupLink();
 tacticsLink();
 adventureLink();
 games.forEach(([i,name,sub],j)=>lesson('game'+j,i,name,sub,()=>game(j)))
}
const indices=Array.from({length:64},(_,n)=>n);
function mate(board){
 const king=board.indexOf(11);
 return king>=0&&threatened(board,king,false)&&!board.some((p,n)=>p>=6&&moves(board,n).length)
}
function puzzle(j,r){
 let a=pick([26,27,28,34,35,36]),id=games[j][0],board=position({[a]:id});
 let choices=[],answers=[],prompt='',items={},explain='',move=true;
 if(j<4){
 const path=[a];
 for(let k=0;k<3;k++){
 const n=pick(moves(position({[path[k]]:id}),path[k]).filter(s=>!path.includes(s)));
 path.push(n);items[n]=['🍎','★','♦','♥'][j]
 }
 return {a,board,items,prompt:games[j][2]+' '+rules[id],move}
 }
 if(j===4){
 board[a-24]=7;answers=moves(board,a);prompt='The rook gives check! Tap a safe step.';explain='The rook attacks along its file.'
 }
 if(j===5){
 a=24+pick([1,2,3,4,5,6]);board=position({[a]:0,[a-8]:6,[a-7]:7});
 return {a,board,items,prompt:'Capture diagonally, then walk to rank 8.',move}
 }
 if(j===6){
 id=[2,1,3][r];board[a]=id;
 const [good,bad]=[pick(moves(board,a)),pick(indices.filter(n=>n!==a&&!moves(board,a).includes(n)))];
 board[good]=6;board[bad]=6;answers=[good];prompt='Which pawn can the '+friends[id][1]+' capture?';explain=rules[id]
 }
 if(j===7||j===11){
 id=(j===7?[1,3,2]:[4,2,5])[r];board[a]=id+(j===7?6:0);
 const legal=moves(board,a),other=indices.filter(n=>n!==a&&!legal.includes(n));
 const odd=pick(j===7?legal:other);
 choices=shuffle([odd,...shuffle(j===7?other:legal).slice(0,2)]);
 answers=[odd];move=false;
 prompt=j===7?'Which dot does the black '+friends[id][1]+' attack?':'Which dot can the '+friends[id][1]+' NOT reach in one move?';
 explain=rules[id]
 }
 if(j===8){
 board=setup.slice();choices=shuffle([0,1,2,3,4,8,56,57,58,59,60,48]).slice(0,3);
 choices.forEach(n=>board[n]=null);answers=[pick(choices)];a=-1;move=false;
 prompt='Where does the '+titleOf(setup[answers[0]])+' belong?';explain=friends[setup[answers[0]]%6][2]
 }
 if(j===9){
 const flip=n=>n^(r===0?0:r===1?7:56);
 a=flip(17);board=position({[flip(0)]:11,[flip(18)]:5,[a]:4});
 answers=moves(board,a).filter(n=>mate(moved(board,a,n)));
 prompt='Move the queen to checkmate. Leave no safe escape!';explain='Put the queen beside the black king where your king protects her.'
 }
 if(j===10){
 id=[0,2,3][r];board[a]=id;
 const x=pick(reach(board,a,true)),y=pick(reach(board,a,true).filter(n=>n!==x&&!reach(position({[x]:[9,7,9][r]}),x,true).includes(n)&&!reach(position({[n]:6}),n,true).includes(x)));board[x]=[9,7,9][r];board[y]=6;
 answers=[x];prompt='Both captures are safe. Which wins more points?';explain='Pawn 1 • Bishop 3 • Rook 5 • Queen 9'
 }
 choices.forEach(n=>items[n]='●');
 return {a,board,answers,prompt,move,items,explain}
}
function game(j){
 const long=j<4||j===5;
 function start(r){
 const q=puzzle(j,r);
 function draw(count){
 frame(games[j][1],count,3);
 const legal=long?moves(q.board,q.a):[];
 const options=long?legal:q.answers;
 const grid=paint(q.board,(n,b)=>{
 attempt("game"+j,options.includes(n));
 if(!options.includes(n)){
 b.classList.add('bad');say(long?(j===5?'Walk straight into empty squares. Capture diagonally.':rules[games[j][0]]):q.explain);return
 }
 if(q.move){q.board=moved(q.board,q.a,n);q.a=n}
 if(j===8)q.board[n]=setup[n];
 if(long){
 if(q.items[n]||j===5)count++;
 delete q.items[n];
 if(count<3)return draw(count)
 }else q.items={};
 $('#controls').replaceChildren();
 paint(q.board,()=>{},[n]);
 const finish=()=>done('game'+j,()=>game(j));
 if(j===5){
 say('You made it! Choose your new piece.');
 const row=document.createElement('div');row.className='row';
 for(const id of [4,1,3,2]){
 const choice=document.createElement('button');choice.textContent=glyph(id);choice.style.fontSize='28px';choice.setAttribute('aria-label',titleOf(id));
 choice.onclick=()=>{q.board[n]=id;paint(q.board,()=>{},[n]);finish()};row.append(choice)
 }
 $('#controls').append(row);return
 }
 if(long||r===2)return finish();
 say(j===9?'Checkmate! The queen is protected.':j===10?q.explain:'That’s right! '+(q.explain||''));
 control('Next challenge →',()=>start(r+1))
 },[],q.a,q.items);
 say(q.prompt+(j===10?' '+q.explain:''));
 control('Hint',()=>{
 usedHint("game"+j);
 options.forEach(n=>grid.children[n].classList.add('mark'));
 say(long?'Green squares show where you can move.':q.explain)
 },'purple')
 }
 draw(r)
 }
 start(0)
}
