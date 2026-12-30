// White plays the odd plies. Each line supplies one illustrative defense.
const drills=[
 ['Knight fork','Attack the king and rook together.','Ke1 Nb5 ke8 ra8','b5c7 e8d8 c7a8','A check buys time to take the rook.'],
 ['Absolute pin','Slide the bishop to pin the knight against its king.','Ke1 Bf1 nc6 ke8','f1b5','The knight cannot move because it would expose its king.'],
 ['Skewer','Check along the row with the queen behind the king.','Ke1 Ra1 kd5 qh5','a1a5 d5d6 a5h5','The king steps aside and the queen is lost.'],
 ['Double check','Uncover the rook while giving a bishop check.','Kg1 Re1 Be2 ke8','e2b5','Two pieces give check. Only a king move can escape.'],
 ['Control the center','Move the white pawn two squares to control two central squares.','Ke1 Pe2 ke8 pd7','e2e4','The pawn covers two diagonals and gives your pieces room.'],
 ['Knight outpost','Place the knight in the center under the protection of your pawn.','Kg1 Nf3 Pd4 kg8 pa7 ph7','f3e5','Enemy pawns cannot chase your knight from this square.'],
 ['Open file','Move the rook to the open file between your two pawns.','Kg1 Ra1 Pc2 Pe2 kg8 pc7 pe7','a1d1','An open file lets the rook look deep into enemy territory.'],
 ['Passed pawn','Push the pawn that no enemy pawn can stop. Then promote.','Kg1 Pb6 Ph3 kg8 ph6','b6b7 g8f7 b7b8q','A passed pawn has no enemy pawns ahead on its own or neighboring files.'],
 ['Remove the defender','Capture the knight guarding the queen, then take the queen.','Kh1 Bc4 Ra1 ke8 nb5 qa7','c4b5 e8d8 a1a7','The knight you took was guarding the queen.'],
 ['Ladder mate','Use the highlighted rook to cut off the seventh rank. Then checkmate.','Ke1 Ra1 Rb2 ke8','b2b7 e8d8 a1a8','One rook seals the escape row. The other delivers checkmate.']
];
function tacticLine(i,mirror){
 const [, ,layout,line]=drills[i];
 const index=s=>(8-Number(s[1]))*8+('abcdefgh'.indexOf(s[0])^(mirror?7:0));
 const board=blank();
 for(const piece of layout.split(' '))board[index(piece.slice(1))]='PRNBQKprnbqk'.indexOf(piece[0]);
 return {s:state(board,false,[]),steps:line.split(' ').map(x=>[index(x),index(x.slice(2)),x[4]?4:undefined])}
}
function tacticsLink(){lesson('strategy',2,'Think Ahead','Forks, pins and strategy puzzles',()=>go(10))}
function tactics(){
 main.innerHTML='<small>Think Ahead</small><h1>Chess workshop</h1><p>Play White. Try each puzzle again from the other side of the board.</p>';
 drills.forEach(([name,goal],i)=>lesson('tactic'+i,[2,3,1,3,0,2,1,0,3,1][i],name,goal,()=>solve(i)))
}
function solutionMove(s,[a,b,promote]){
 return legal(s).find(m=>m.a===a&&m.b===b&&m.promote===promote)
}
function solve(i){
 const [name,goal,,,why]=drills[i],key='tactic'+i;
 const {s,steps}=tacticLine(i,(me.wins?.[key]||0)%2);
 window.scrollTo(0,0);
 function turn(pos,k){
 const [a,b]=steps[k],m=solutionMove(pos,steps[k]);
 frame(name,k/2,Math.ceil(steps.length/2));
 const grid=paint(pos.board,n=>{
 const correct=n===b;attempt(key,correct);
 if(!correct){
 say(legal(pos).some(x=>x.a===a&&x.b===n)?'That move is legal. Try the puzzle idea. '+goal:rules[pos.board[a]%6]);
 return
 }
 const next=advance(pos,m);
 paint(next.board,()=>{},[b]);$('#controls').replaceChildren();
 if(k+1===steps.length){
 done(key,()=>solve(i));
 if(page!==8){say('★ '+why);if(i+1<drills.length)control('Next puzzle →',()=>solve(i+1))}
 return
 }
 const reply=solutionMove(next,steps[k+1]);
 say('Good move! Watch one possible reply.');
 control('Black plays '+square(reply.a)+' → '+square(reply.b),()=>turn(advance(next,reply),k+2))
 },[],a);
 say((k?'Finish the plan. ':goal+' ')+'Tap the destination for '+square(a)+'.');
 control('Hint',()=>{usedHint(key);grid.children[b].classList.add('mark');say('Try '+square(b)+(m.promote?' and promote to a queen.':'.'))},'purple')
 }
 turn(s,0)
}
