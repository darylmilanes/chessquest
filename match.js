// Saved position signatures also let v2.7 games recover their move history.
const opponents=[0,1,3,2,4,5];
const difficulties=['Beginner','Easy','Developing','Intermediate','Advanced','Champion'];
const computerName=g=>friends[opponents[g.level||0]][0];
function pickLevel(){
 show('<h2>Pick an opponent</h2><section></section>');
 opponents.forEach((id,level)=>{
 const b=document.createElement('button');
 b.innerHTML=art(id,40)+friends[id][0]+' • '+difficulties[level];
 b.onclick=()=>startBasic(true,level);$('section').append(b)
 })
}
function pickFriend(){
 show('<h2>Who plays Black?</h2><input id="friend" aria-label="Second player name" placeholder="Friend" maxlength="18"><button id="local" class="purple">Start game</button>');
 $('#local').onclick=()=>startBasic(false,0,$('#friend').value.trim()||'Friend')
}
function restoreHistory(g){
 if(g.history)return;
 g.history=[];
 let s=state();
 if(g.keys[0]!==signature(s,legal(s)))return;
 for(const key of g.keys.slice(1)){
 const m=legal(s).find(x=>advance(s,x).board.join(',')===key.split('|')[0]);
 if(!m){g.history=[];return}
 g.history.push(m);s=advance(s,m)
 }
}
function rewind(g){
 if(!g.history.length)return;
 g.history.pop();
 if(g.pip&&g.history.length%2)g.history.pop();
 g.keys.length=g.history.length+1;
 g.s=g.history.reduce(advance,state());
 const last=g.history.at(-1);g.last=last?[last.a,last.b]:[];
 delete g.end
}
const pieceValue=[1,5,3,3,9,0];
function material(g){
 const taken=[[],[]];
 let s=state();
 for(const m of g.history){
 const victim=s.board[m.pass??m.b];
 if(victim!=null)taken[Number(s.black)].push(victim);
 s=advance(s,m)
 }
 const balance=g.s.board.reduce((v,p)=>p==null?v:v+(p<6?1:-1)*pieceValue[p%6],0);
 return {taken,balance}
}
function seats(g){
 const {taken,balance}=material(g);
 const board=$('.board'),wrap=document.createElement('div');
 wrap.className='arena';board.before(wrap);wrap.append(board);
 for(const i of [1,0]){
 const el=document.createElement('div'),active=!g.end&&Number(g.s.black)===i;
 const advantage=i?-balance:balance;
 const avatar=i?(g.pip?art(opponents[g.level||0],34):portrait({guard:me.guard===2?0:2},32)):portrait(me,32);
 el.className='seat'+(active?' turn':'');
 el.innerHTML=avatar+'<b></b><small>'+(i?'Black':'White')+(active?' • Turn':'')+'</small><div class="loot" id="loot'+i+'">'+taken[i].map(pieceSVG).join('')+'</div><strong>'+(advantage>0?'+'+advantage:'')+'</strong>';
 el.querySelector('b').textContent=i?(g.pip?computerName(g):g.friend||'Friend'):me.name;
 el.querySelector('.loot').setAttribute('aria-label','Captured: '+(taken[i].map(titleOf).join(', ')||'none'));
 if(active)el.setAttribute('aria-current','true');
 if(i)wrap.prepend(el);else wrap.append(el)
 }
}
function collectPiece(p,source,side,delay){
 const rack=document.querySelector('#loot'+side);
 if(!rack)return;
 const a=source.getBoundingClientRect(),b=rack.getBoundingClientRect();
 const ghost=document.createElement('div');
 ghost.className='flying';ghost.innerHTML=pieceSVG(p);
 ghost.style.cssText='left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';
 document.body.append(ghost);
 const dx=b.left+Math.min(b.width-6,rack.children.length*15+8)-a.left-a.width/2;
 const dy=b.top+b.height/2-a.top-a.height/2;
 const flight=ghost.animate([{opacity:0,transform:'none'},{opacity:1,transform:'translateY(-8px) scale(1.08)',offset:.2},{opacity:1,transform:'translate('+dx+'px,'+dy+'px) scale(.4)'}],{duration:360,delay,fill:'both',easing:'ease-out'});
 return flight.finished.catch(()=>{}).finally(()=>ghost.remove())
}
let cpu,turnTimer;
function stopBot(){
 cpu?.terminate();cpu=null;clearTimeout(turnTimer)
}
function botTurn(g,list,ui,delay){
 const current=$('.board'),s=g.s;
 function live(){return current.isConnected&&me.basic===g&&g.s===s&&!g.end}
 function move(m){
 if(!live())return;
 if(modal.open||document.hidden){turnTimer=setTimeout(()=>move(m),250);return}
 ui.slide(m)
 }
 if(!g.level){turnTimer=setTimeout(()=>move(pick(list)),delay);return}
 function failed(){
 if(!live())return;
 stopBot();message('Could not load the opponent. Tap to retry.');
 action('Retry',matchBoard)
 }
 try{
 const worker=cpu=new Worker('opponent.js');
 worker.onerror=failed;
 worker.onmessage=e=>{
 if(!live()||worker!==cpu)return;
 const m=list.find(x=>x.a===e.data.a&&x.b===e.data.b&&x.promote===e.data.promote);
 if(!m)return failed();
 stopBot();turnTimer=setTimeout(()=>move(m),delay)
 };
 worker.postMessage({s,level:g.level})
 }catch{failed()}
}
function matchControls(g,ui,bot){
 function undo(){
 if(!bot&&!ui.available())return;
 stopBot();rewind(g);save();matchBoard()
 }
 if(g.history.length)action('Undo',undo);
 if(g.end)return;
 action('More',()=>{
 if(!ui.available())return;
 show('<h2>Game options</h2><button id="restart">Restart</button>'+(bot?'':'<button id="resign">Resign</button>'));
 function confirm(label,fn){
 show('<h2>'+label+'</h2><button id="confirm" class="purple">Yes</button>');
 $('#confirm').onclick=()=>{modal.close();fn()}
 }
 $('#restart').onclick=()=>confirm('Start this game over?',()=>startBasic(g.pip,g.level,g.friend,true));
 if(!bot)$('#resign').onclick=()=>confirm((g.s.black?'Black':'White')+' resigns?',()=>{
 g.end=(g.s.black?'White':'Black')+' wins by resignation.';save();matchBoard()
 })
 })
}
const goals=[
 ['Protect the king','Keep your king safe. Move the king away from the rook’s path.',{0:11,4:7,60:5},60,59,'Your king must never step into danger.'],
 ['Check','The rook is attacking your king. Block it with your bishop.',{0:11,4:7,60:5,61:3},61,52,'Check means your king is under attack. Move, block or take the attacker.'],
 ['Take the attacker','Your king is in check. Take the unguarded rook.',{0:11,52:7,60:5,8:6},60,52,'Safe! You took the piece giving check.'],
 ['Checkmate','Slide the queen up one square. Your king will protect her.',{0:11,18:5,17:4},17,9,'You win! The king is in check with no escape. The game ends before anyone can take a king.'],
 ['Stalemate','Move the queen up one square. Is the king in check?',{0:11,18:5,25:4},25,17,'No check and no legal move. That’s a draw. To win, give checkmate!']
];
function goal(i){
 const [name,prompt,pieces,a,b,why]=goals[i];
 const s=state(position(pieces),false,[]);
 boardPage(name,learn,5);
 const ui=chessBoard(s.board,legal(s).filter(m=>m.a===a&&m.b===b),m=>{
 const next=advance(s,m);
 chessBoard(next.board,[],()=>{},message,[b],checked(next)?0:-1);
 message(why);$('.actions').replaceChildren();
 action('Again',()=>goal(i));action(i===4?'Done':'Next →',()=>i===4?learn():goal(i+1),'purple');
 if(i===3)effect('victory')
 },message,[],checked(s)?60:-1,{hints:true,retry:prompt});
 ui.select(a);message(prompt);action('Show me',()=>ui.slide(legal(s).find(m=>m.a===a&&m.b===b)),'purple')
}
async function refreshApp(){
 const indicator=document.createElement('div');indicator.className='updating';
 indicator.textContent='Loading updates…';indicator.setAttribute('role','status');
 modal.close();document.body.append(indicator);
 try{
 const refresh=async()=>{
 const reg=await navigator.serviceWorker.getRegistration();
 if(!reg)throw Error();
 await reg.update();
 const worker=reg.installing||reg.waiting;
 if(worker&&worker.state!=='activated')await new Promise((resolve,reject)=>{
 worker.onstatechange=()=>{if(worker.state==='activated')resolve();if(worker.state==='redundant')reject()}
 });
 const channel=new MessageChannel();
 await new Promise((resolve,reject)=>{
 channel.port1.onmessage=e=>e.data?resolve():reject();
 reg.active.postMessage('refresh',[channel.port2])
 })
 };
 await Promise.race([refresh(),new Promise((_,reject)=>setTimeout(reject,20000))]);
 location.reload()
 }catch{
 indicator.remove();show('<h2>Couldn’t update</h2><p>Check your connection and try again. Your saved game is still here.</p>')
 }
}
