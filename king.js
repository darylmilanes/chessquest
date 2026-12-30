// State records both teams' castling rights by rook square.
function state(board=setup,black=false,rights=[0,7,56,63],ep=-1,quiet=0){
 return {board,black,rights,ep,quiet}
}
function checked(s){
 return threatened(s.board,s.board.indexOf(s.black?11:5),!s.black)
}
function advance(s,m){
 const {a,b,promote,castle,pass}=m;
 const p=s.board[a],board=moved(s.board,a,b);
 if(pass)board[pass]=null;
 if(castle!=null){board[(a+b)/2]=board[castle];board[castle]=null}
 if(promote)board[b]=promote+(s.black?6:0);
 const rights=s.rights.filter(n=>n!==a&&n!==b&&(p%6!==5||(n<8)!==s.black));
 return state(board,!s.black,rights,p%6===0&&Math.abs(a-b)===16?(a+b)/2:-1,
 p%6===0||s.board[b]!=null?0:s.quiet+1)
}
function legal(s){
 const list=[],{board,black,ep}=s;
 board.forEach((p,a)=>{
 if(p==null||(p>=6)!==black)return;
 for(const b of moves(board,a)){
 if(p%6===0&&(b<8||b>=56)){
 for(const promote of [4,1,3,2])list.push({a,b,promote})
 }else list.push({a,b})
 }
 if(p%6===0&&ep>=0&&reach(board,a,true).includes(ep)){
 const pass=ep+(black?-8:8),m={a,b:ep,pass};
 if(board[pass]===(black?0:6)&&!threatened(advance(s,m).board,board.indexOf(black?11:5),!black))list.push(m)
 }
 if(p%6!==5||a!==(black?4:60)||checked(s))return;
 for(const d of [-1,1]){
 const castle=a+(d===1?3:-4);
 if(!s.rights.includes(castle)||board[castle] !== (black?7:1))continue;
 if([1,2,...(d===-1?[3]:[])].some(i=>board[a+i*d]!=null))continue;
 const m={a,b:a+2*d,castle};
 if(!threatened(moved(board,a,a+d),a+d,!black)&&!threatened(advance(s,m).board,m.b,!black))list.push(m)
 }
 });
 return list
}
function signature(s,list){
 return [s.board.join(','),s.black,s.rights.join(','),list.some(m=>m.pass)?s.ep:-1].join('|')
}
function ending(s,list,repeat=1){
 if(!list.length)return checked(s)?'Checkmate':'Stalemate';
 const material=indices.filter(n=>s.board[n]!=null&&s.board[n]%6!==5);
 if(material.every(n=>s.board[n]%6===3)&&new Set(material.map(n=>(n+(n>>3))%2)).size<=1 ||
 material.length===1&&s.board[material[0]]%6===2)return 'Insufficient material';
 if(repeat>=5)return 'Fivefold repetition';
 if(s.quiet>=150)return '75-move rule';
 return ''
}
const royalLessons=[
 ['Escape check','The rook attacks your king. Step off its line.',state(position({0:11,4:7,60:5}),false,[]),60,59,'You escaped check. You can also block an attack or capture the attacker.'],
 ['Checkmate','Move the queen to b7. Give check and cover every escape.',state(position({0:11,18:5,17:4}),false,[]),17,9,'Checkmate! The king is attacked and has no legal escape. White wins.'],
 ['Stalemate','Slide the queen to b6 without giving check.',state(position({0:11,18:5,25:4}),false,[]),25,17,'No check, but Black has no legal move. Stalemate is a draw.'],
 ['Castle right','Move your king two squares toward the rook. Both must be unmoved, with the path clear.',state(position({4:11,60:5,63:1}),false,[63]),60,62,'The rook jumps beside you! Never castle out of, through or into check.'],
 ['Castle left','The queen side needs three empty squares between king and rook. Move to c1.',state(position({4:11,60:5,56:1}),false,[56]),60,58,'The king moves two squares and the rook lands on d1.'],
 ['En passant','Black just moved d7 to d5. Capture as if it stopped on d6.',state(position({4:11,60:5,27:6,28:0}),false,[],19),28,19,'The pawn on d5 disappears. This special capture is only possible on the very next move.'],
 ['Promotion','Reach the last rank. Try turning your pawn into a queen.',state(position({7:11,60:5,8:0}),false,[]),8,0,'You may choose a queen, rook, bishop or knight, even if you still have one.'],
 ['Draws','Capture the last rook with your king.',state(position({4:11,60:5,51:7}),false,[]),60,51,'Two kings cannot checkmate. You may also claim a draw after three identical positions or 50 moves each without a capture or pawn move.']
];
function royal(i){
 const [label,tip,s,a,b,why]=royalLessons[i];
 frame(label,0,1);
 const list=legal(s).filter(m=>m.a===a);
 const grid=paint(s.board,n=>{
 const m=list.find(m=>m.b===n);
 attempt("royal"+i,!!m&&n===b);
 if(!m||n!==b){say('Try '+square(b)+'. '+tip);return}
 const next=advance(s,m);
 paint(next.board,()=>{},[b]);
 done('royal'+i,()=>royal(i));if(page===8)return;say(why);
 if(page!==6&&page!==8&&i+1<royalLessons.length)control('Next lesson →',()=>royal(i+1))
 },[],a);
 say(tip);
 control('Hint',()=>{usedHint("royal"+i);grid.children[b].classList.add("mark")},'purple')
}
