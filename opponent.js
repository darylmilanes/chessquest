// Dedicated worker. The same move generator drives local play and search.
importScripts('rules.js');
function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
const values=[100,500,320,330,900,0];
function priority(s,m){
 const captured=s.board[m.b];
 return (m.promote?values[m.promote]:0)+(m.pass?100:captured!=null?values[captured%6]-values[s.board[m.a]%6]/30:0)+(m.castle!=null?60:0)
}
function evaluate(s){
 let score=0;
 s.board.forEach((p,n)=>{
 if(p==null)return;
 const type=p%6,black=p>=6,x=n%8,y=n>>3;
 const center=7-Math.abs(3.5-x)-Math.abs(3.5-y);
 let bonus=type===5?-center*3:center*(type===2?7:3);
 if(type===0)bonus+=(black?y:7-y)*7;
 if(type===5&&(x===6||x===2)&&(y===0||y===7))bonus+=35;
 score+=(black===s.black?1:-1)*(values[type]+bonus)
 });
 return score
}
function choose(s,level){
 const root=shuffle(legal(s));
 if(level===0)return pick(root);
 if(level===1)return root.sort((a,b)=>priority(s,b)-priority(s,a))[0];
 if(level===2){
 function safety(m){
 const next=advance(s,m);
 return priority(s,m)+(checked(next)?35:0)-(threatened(next.board,m.b,next.black)?values[next.board[m.b]%6]:0)
 }
 return root.sort((a,b)=>safety(b)-safety(a))[0]
 }
 const deadline=performance.now()+[0,0,0,300,900,2000][level];
 const timeout={};
 function search(node,depth,alpha,beta,ply){
 if(performance.now()>deadline)throw timeout;
 if(depth===0&&!checked(node))return evaluate(node);
 const options=legal(node);
 const end=ending(node,options);
 if(end)return end==='Checkmate'?-100000+ply:0;
 if(depth===0)return evaluate(node)-25;
 options.sort((a,b)=>priority(node,b)-priority(node,a));
 for(const move of options){
 const score=-search(advance(node,move),depth-1,-beta,-alpha,ply+1);
 if(score>=beta)return beta;
 alpha=Math.max(alpha,score)
 }
 return alpha
 }
 root.sort((a,b)=>priority(s,b)-priority(s,a));
 let best=root[0];
 for(let depth=1;depth<=level-1;depth++){
 let high=-Infinity,leader=best;
 try{
 for(const m of root){
 const score=-search(advance(s,m),depth-1,-Infinity,-high,1);
 if(score>high){high=score;leader=m}
 }
 }catch(e){if(e===timeout)break;throw e}
 best=leader;
 if(high>99000)break;
 root.splice(root.indexOf(best),1);root.unshift(best)
 }
 return best
}
self.onmessage=e=>self.postMessage(choose(e.data.s,e.data.level));
