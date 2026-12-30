function battleLink(){
 lesson('battle',5,'Ready for Battle',me.match?'Resume or start a match':'Play a friend or a royal opponent',()=>go(5))
}
function battle(){
 stopComputer();
 main.innerHTML='<small>Ready for Battle</small><h1>Chess table</h1>';
 if(me.match)lesson('resume',1,me.match.result?'View last game':'Resume game',me.match.log.length+' moves played',table);
 cupLink();
 if(me.replays?.length)lesson("library",3,"Match replays","Review the last 12 saved matches",archive);
 coachingSwitch();
 lesson('local',2,'Two players','Pass the device after each turn',localSetup);
 opponentMenu();
 if(me.history?.length){
 const title=document.createElement('h2');title.textContent='Recent games';main.append(title);
 for(const entry of me.history){
 const row=document.createElement('div');row.className='note';row.textContent=entry;main.append(row)
 }
 }
}
function localSetup(){
 show('<h2>Two players</h2><label>White<input maxlength="18" id="light"></label><label>Black<input maxlength="18" id="dark" placeholder="Friend"></label><button id="rotate" aria-pressed="false">Auto-flip off</button><button class="gold" id="begin">Start game</button>');
 $('#light').value=me.name;
 let auto=false;
 $('#rotate').onclick=e=>{auto=!auto;e.target.textContent='Auto-flip '+(auto?'on':'off');e.target.setAttribute('aria-pressed',auto)};
 $('#begin').onclick=()=>startGame([$('#light').value.trim()||'White',$('#dark').value.trim()||'Black'],auto)
}
function startGame(names,auto=false,bot=null,cup=null){
 if(me.match&&!me.match.result&&me.match.log.length){
 show('<h2>Replace your game?</h2><p>Your unfinished match will be lost.</p><button class="purple" id="replace">Start new game</button>');
 $('#replace').onclick=()=>newMatch(names,auto,bot,cup)
 }else newMatch(names,auto,bot,cup)
}
function newMatch(names,auto,bot,cup){
 if(cup!=null)page=5;
 modal.close();
 const s=state();
 me.match={names,auto,bot,cup,s,flip:false,log:[],keys:[signature(s,legal(s))]};
 save();table()
}
function result(g,reason,winner){
 if(g.result)return;
 if(g.bot!=null&&winner===0){me.crowns??={};me.crowns[g.bot]=(me.crowns[g.bot]||0)+1}
 g.result=winner==null?'Draw • '+reason:g.names[winner]+' wins • '+reason;
 me.history=[g.names.join(' vs ')+' — '+g.result,...(me.history||[])].slice(0,12);
 storeMatch(g,winner);
 save()
}
function playMove(m){
 const g=me.match,s=g.s,next=advance(s,m);
 const capture=s.board[m.b]!=null||m.pass;
 const notation=m.castle!=null?(m.b>m.a?'O-O':'O-O-O'):
 square(m.a)+(capture?'×':'–')+square(m.b)+(m.promote?'='+glyph(m.promote):m.pass?' e.p.':'');
 const list=legal(next),key=signature(next,list);
 g.keys.push(key);
 const end=ending(next,list,g.keys.filter(k=>k===key).length);
 g.log.push(notation+(end==='Checkmate'?'#':checked(next)?'+':''));
 g.last=[m.a,m.b];g.s=next;
 if(g.auto)g.flip=next.black;
 if(end)result(g,end,end==='Checkmate'?Number(s.black):null);
 save();table()
}
function table(){
 stopComputer();
 const g=me.match,s=g.s,side=Number(s.black),list=legal(s);
 const thinking=g.bot!=null&&s.black&&!g.result;
 const turn=g.names[side]+' • '+(side?'Black':'White');
 const check=checked(s);
 const status=g.result||turn+(check?' • Check!':' to move');
 main.innerHTML='<div class="quest match"><div class="row"><button id="leave">‹ Battle</button><b></b><button id="turn">Flip ↻</button></div><div id="stage"></div><div class="note" role="status"></div><div id="controls" class="row"></div><details><summary></summary><p></p></details></div>';
 $('.match b').textContent=turn;
 $('#leave').onclick=battle;
 $('#turn').onclick=()=>{g.flip=!g.flip;save();table()};
 $('summary').textContent=g.log.length?'Last move • '+g.log.at(-1):'Move history';
 $('details p').textContent=g.log.map((m,i)=>(i%2?'':(i/2+1)+'. ')+m).join(' ')||'White moves first.';
 let claiming=false;
 function draw(from=-1){
 const options=list.filter(m=>m.a===from);
 const grid=paint(s.board,n=>{
 if(g.result||thinking)return;
 if(n===from)return draw();
 const optionsHere=options.filter(m=>m.b===n);
 if(claiming&&optionsHere.length){
 const next=advance(s,optionsHere[0]),key=signature(next,legal(next));
 if(next.quiet>=100||g.keys.filter(k=>k===key).length>=2){result(g,next.quiet>=100?"50-move rule":"Threefold repetition",null);table()}else say("That move does not qualify for a draw. Try another or cancel.");
 return
 }
 if(optionsHere.length>1){
 show('<h2>Promote your pawn</h2><section></section>');
 optionsHere.forEach(m=>{
 const b=document.createElement('button');b.innerHTML=art(m.promote,36)+friends[m.promote][1];
 b.onclick=()=>{modal.close();coachedMove(s,m)};$('section').append(b)
 });return
 }
 if(optionsHere.length)return coachedMove(s,optionsHere[0]);
 if(list.some(m=>m.a===n))return draw(n);
 say(explainTap(s,from,n))
 },options.map(m=>m.b),from);
 for(const n of g.last||[])grid.children[n].classList.add('previous');
 if(check)grid.children[s.board.indexOf(side?11:5)].classList.add('bad');
 if(g.flip)grid.classList.add('flipped');
 say(from<0?status:titleOf(s.board[from])+' on '+square(from)+' • Tap a green square.')
 }
 draw();
 if(g.result){control(g.cup!=null?"Cup standings":"New game",g.cup!=null?()=>go(11):battle);if(g.log.length)control("Replay",()=>review(g,table),"purple");if(g.bot!=null&&g.cup==null)control("Rematch",()=>newMatch(g.names,false,g.bot),"");return}
 if(thinking){computerTurn(g,list);return}
 function confirmEnd(label,reason,winner){
 show('<h2>'+label+'</h2><p></p><button id="yes" class="purple">Confirm</button>');
 $('dialog p').textContent=winner==null?'Both players must agree.':g.names[side]+' will give up this game.';
 $('#yes').onclick=()=>{modal.close();result(g,reason,winner);table()}
 }
 const claim=s.quiet>=100?'50-move rule':g.keys.filter(k=>k===g.keys.at(-1)).length>=3?'Threefold repetition':'';
 control("Pip’s hint",()=>hintFor(s,list,draw),"purple");
 coachingSwitch();
 if(claim||g.bot==null)control(claim?'Claim draw':'Draw',()=>claim?(result(g,claim,null),table()):confirmEnd('Agree to a draw?','Agreement',null),'');
 control('Resign',()=>confirmEnd('Resign?','Resignation',1-side),'')
 if(!claim&&(s.quiet===99||new Set(g.keys).size<g.keys.length)){
 const request=document.createElement("button");request.className="lesson";request.textContent="Claim draw with next move";request.onclick=()=>{claiming=!claiming;request.textContent=claiming?"Cancel claim":"Claim draw with next move";draw();if(claiming)say("Select your intended move to check your claim.")};main.append(request)
 }
}
const ranks=[0,1,3,2,4,5];
const strengths=['Beginner • Moves for fun','Easy • Spots captures','Developing • Looks for danger','Intermediate • Plans a reply','Advanced • Searches for tactics','Champion • Thinks further ahead'];
function opponentMenu(){
 const next=ranks.findIndex((_,i)=>!me.crowns?.[i]);
 const heading=document.createElement('h2');
 heading.textContent=next<0?'All six crowns earned!':'Royal Opponents';
 main.append(heading);
 ranks.forEach((id,i)=>{
 const name=friends[id][0],wins=me.crowns?.[i];
 const badge=wins?'♛ '+wins+' · ':i===next?'Next · ':'';
 lesson('bot'+i,id,badge+name,strengths[i],()=>{
 show(art(id,100)+'<h2>Challenge '+name+'</h2><p>'+strengths[i]+'</p><p>You play White. Make the first move!</p><button id="duel" class="gold">Play</button>');
 $('#duel').onclick=()=>startGame([me.name,name],false,i)
 })
 })
}
var opponentWorker;
function stopComputer(){
 opponentWorker?.terminate();opponentWorker=null
}
function computerTurn(g,list){
 say(g.names[1]+' is thinking…');
 const boardEl=$('.board');
 function finish(move){
 if(!boardEl.isConnected||me.match!==g||page!==5)return;
 stopComputer();playMove(move)
 }
 function failed(){
 if(!boardEl.isConnected)return;
 stopComputer();say('Could not load the opponent. Try again or return to Battle.');
 control('Try again',table)
 }
 try{
 const worker=new Worker('opponent.js');opponentWorker=worker;
 worker.onmessage=e=>{
 if(worker!==opponentWorker)return;
 const m=list.find(x=>x.a===e.data.a&&x.b===e.data.b&&x.promote===e.data.promote);
 if(m)setTimeout(()=>finish(m),320);else failed()
 };
 worker.onerror=()=>{if(worker===opponentWorker)failed()};
 worker.postMessage({s:g.s,level:g.bot})
 }catch{failed()}
}
