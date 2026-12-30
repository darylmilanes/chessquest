// Pip compares immediate captures and legal replies, not long-term evaluations.
const points=[1,5,3,3,9,0];
function gain(s,m){
 return (m.pass?1:points[s.board[m.b]%6]||0)+(m.promote?points[m.promote]-1:0)
}
function coachRead(s,m){
 const next=advance(s,m),replies=legal(next),end=ending(next,replies);
 const piece=titleOf(s.board[m.a]);
 if(end==='Checkmate')return {m,score:1000,why:'Checkmate! The king cannot escape.'};
 if(end)return {m,score:0,why:end+' ends the game in a draw.'};
 const danger=replies.filter(r=>gain(next,r)>gain(s,m)).sort((a,b)=>gain(next,b)-gain(next,a))[0];
 let warning='';
 if(danger){
 const victim=danger.pass||danger.b;
 warning=danger.promote?'The pawn on '+square(danger.a)+' could promote next.':
 titleOf(next.board[danger.a])+' on '+square(danger.a)+' can take your '+friends[next.board[victim]%6][1].toLowerCase()+' on '+square(victim)+'.'
 }
 const center=[27,28,35,36].includes(m.b);
 const why=m.promote?'Promote to a '+friends[m.promote][1]+'.':checked(s)?'This gets your king out of check.':
 m.castle!=null?'Castle to tuck your king away from the center.':gain(s,m)?'Capture a piece worth '+gain(s,m)+' points.':
 checked(next)?'Give check. Your opponent must protect the king.':center?'Take a central square.':s.board[m.a]%6===2||s.board[m.a]%6===3?'Bring a helper into play.':'Try a different square for your '+piece.split(' ')[1]+'.';
 const risk=Math.max(0,...replies.map(r=>gain(next,r)));
 return {m,warning,why,score:10*(gain(s,m)-risk)+(m.castle!=null?5:0)+(center?2:0)+(checked(next)?3:0)}
}
function hintFor(s,list,draw){
 const best=list.map(m=>coachRead(s,m)).sort((a,b)=>b.score-a.score)[0];
 const {a,b}=best.m;
 draw(a);
 $('#stage').children[0].children[b].classList.add('suggested');
 say('Pip • '+square(a)+' → '+square(b)+'. '+best.why+(best.warning?' Watch out! '+best.warning:''))
}
function coachedMove(s,m){
 if(!me.coaching)return playMove(m);
 const {warning}=coachRead(s,m);
 if(!warning)return playMove(m);
 show(art(0,76)+'<h2>One more look!</h2><p>'+warning+'</p><button class="gold" id="retryMove">Let me try again</button><button id="commitMove">Play it anyway</button>');
 $('#retryMove').onclick=()=>modal.close();
 $('#commitMove').onclick=()=>{modal.close();playMove(m)}
}
function explainTap(s,from,n){
 if(from<0)return checked(s)?'Your king is in check. Tap a defender or your king.':'Tap a piece on your team first.';
 const p=s.board[from],target=s.board[n];
 if(target!=null&&(target>=6)===s.black)return 'A teammate is on '+square(n)+'. Pick another square.';
 if(reach(s.board,from).includes(n))return 'Your king would be in danger there. Try a green square.';
 if(p%6===0)return 'Pawns walk forward into empty squares and capture diagonally.';
 return rules[p%6]+([1,3,4].includes(p%6)?' You cannot jump over pieces.':'')
}
function coachingSwitch(){
 const b=document.createElement('button');b.className='lesson';
 function update(){
 b.innerHTML=art(0,38)+'<div>Pip’s Coaching Academy<small>'+(me.coaching?'Warnings on • Tap to turn off':'Tap for warnings before risky moves')+'</small></div>';
 b.setAttribute('aria-pressed',!!me.coaching)
 }
 b.onclick=()=>{me.coaching=!me.coaching;save();update()};update();main.append(b)
}
