// 0–5 white, 6–11 black. Index 0 is a8.
const back=[1,2,3,4,5,3,2,1];
const setup=[...back.map(x=>x+6),...Array(8).fill(6),...Array(32).fill(null),...Array(8).fill(0),...back];
const blank=()=>Array(64).fill(null);
const square=n=>'abcdefgh'[n%8]+(8-(n>>3));
const titleOf=p=>(p<6?'White ':'Black ')+friends[p%6][1];
const pick=a=>a[Math.floor(Math.random()*a.length)];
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
function position(entries){
 return Object.assign(blank(),entries)
}
const indices=Array.from({length:64},(_,n)=>n);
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
