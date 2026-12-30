// Explicit fills avoid platform emoji and text color substitutions.
const shapes=[
 'M14 40Q21 36 21 26C9 20 14 5 25 5S41 20 29 26Q29 36 36 40Z',
 'M12 40L16 20L10 16V5H17V11H22V5H28V11H33V5H40V16L34 20L38 40ZM16 20H34',
 'M12 40Q12 31 25 23L13 28L7 21L17 9L16 4L26 8Q41 9 38 40ZM18 16H20',
 'M12 40Q22 34 16 28Q6 18 25 5L30 10L24 19L33 13Q40 22 33 28Q27 34 38 40ZM16 29H33',
 'M13 40L7 14Q5 5 13 9L18 19Q19 5 25 5T32 19L37 9Q45 5 43 14L37 40ZM13 32H37',
 'M14 40L8 22Q8 12 22 19V13H16V7H22V2H28V7H34V13H28V19Q42 12 42 22L36 40ZM14 33H36'
];
function pieceSVG(p){
 return `<svg aria-hidden="true" viewBox="0 0 50 50"><g stroke="#24183e" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="${p<6?'#fff':'#342551'}"><path d="${shapes[p%6]}"/><path d="M9 45Q9 39 14 39H36Q41 39 41 45Z"/></g></svg>`
}
function pathFrames(x,y,knight){
 const end={transform:'translate('+x+'px,'+y+'px)'};
 if(!knight)return [{transform:'none'},end];
 const bend=Math.abs(x)>Math.abs(y)?x+'px,0':'0,'+y+'px';
 return [{transform:'none'},{transform:'translate('+bend+')',offset:.62},{transform:'translate('+bend+')',offset:.72},end]
}
// A board owns its pointer and animations. Leaving the screen cancels callbacks.
function chessBoard(board,list,onMove,tip,last=[],danger=-1,practice=null){
 const grid=$('.board');
 grid.replaceChildren();
 grid.ondragstart=e=>e.preventDefault();
 const drawPiece=grid.classList.contains("sculpted")?sculpt:pieceSVG;
 const cells=board.map((p,n)=>{
 const b=document.createElement('button');
 b.className=[((n>>3)+n)%2?'dark':'',last.includes(n)?'last':'',danger===n?'danger':''].join(' ');
 b.setAttribute('aria-label',square(n)+' '+(p==null?'empty':titleOf(p)));
 if(p!=null)b.innerHTML=drawPiece(p);
 grid.append(b);return b
 });
 let from=-1,drag=null,busy=false;
 function cursors(){
 const origins=new Set(list.map(m=>m.a));
 cells.forEach((cell,n)=>cell.classList.toggle('movable',origins.has(n)))
 }
 cursors();
 const alive=()=>cells[0].isConnected;
 const allowed=a=>list.some(m=>m.a===a);
 function select(a){
 from=a;
 const targets=practice&&!practice.hints?[]:list.filter(m=>m.a===a).map(m=>m.b);
 cells.forEach((b,n)=>{
 b.classList.toggle('selected',a===n);b.classList.toggle('target',targets.includes(n))
 });
 if(!practice&&list.length)tip(a<0?'Pick another piece.':titleOf(board[a])+' • Move to a green spot.')
 }
 function offset(a,b){
 const r=cells[a].getBoundingClientRect(),t=cells[b].getBoundingClientRect();
 return [t.left-r.left,t.top-r.top]
 }
 async function glide(a,b,release){
 const svg=cells[a].querySelector('svg'),[x,y]=offset(a,b);
 const knight=board[a]%6===2;
 const frames=release?[{transform:release},{transform:'translate('+x+'px,'+y+'px)'}]:pathFrames(x,y,knight);
 cells[a].classList.add('moving');
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?90:release?(a===b?250:105):knight?620:390;
 const animation=svg.animate(frames,{duration,easing:release?'ease-out':'ease-in-out',fill:'forwards'});
 try{await animation.finished}catch{}
 }
 async function slide(m,release){
 if(!m||busy||drag||!alive())return false;
 busy=true;
 const jobs=[glide(m.a,m.b,release)];
 const victim=m.pass??m.b;
 if(board[victim]!=null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const target=cells[victim].querySelector('svg');
 if(document.querySelector('.arena'))jobs.push(collectPiece(board[victim],cells[victim],Number(board[m.a]>=6),release?0:board[m.a]%6===2?475:240));
 const delay=release?0:board[m.a]%6===2?475:240;
 cells[victim].style.setProperty("--impact",delay+"ms");
 const vanish=target.animate([
 {transform:'scale(1)',opacity:1},
 {transform:'translateY(-14%) scale(1.1)',opacity:1,offset:.33},
 {transform:'translateY(-32%) scale(.12)',opacity:0}
 ],{delay,duration:190,easing:'ease-out',fill:'forwards'});
 cells[victim].classList.add('taken');
 jobs.push(vanish.finished.catch(()=>{}))
 }
 if(m.castle!=null)jobs.push(glide(m.castle,(m.a+m.b)/2));
 await Promise.all(jobs);
 if(alive()){effect(board[victim]!=null?"capture":"move");onMove(m)}
 }
 function warn(n,source=from){
 const text=practice?.retry||tapAdvice(board,list,source,n,danger);
 tip(text);
 const note=$('.note');
 note.classList.remove('warn');void note.offsetWidth;note.classList.add('warn');
 if(n>=0)cells[n].animate([{opacity:1},{opacity:.45},{opacity:1}],{duration:340})
 }
 function tap(n){
 if(busy||drag)return;
 const move=list.find(m=>m.a===from&&m.b===n);
 if(move)return slide(move);
 if(practice&&from>=0&&n!==from){
  const [x,y]=offset(from,n);
  const svg=cells[from].querySelector('svg');
  busy=true;warn(n);
  const anim=svg.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],
   {duration:matchMedia('(prefers-reduced-motion: reduce)').matches?80:460,easing:'ease-in-out'});
  anim.finished.catch(()=>{}).then(()=>{busy=false});
  return
 }
 if(allowed(n))select(n===from&&!practice?-1:n);
 else if(list.length){
 const old=from;
 if(board[n]!=null&&(board[n]>=6)===(board[list[0].a]>=6))select(-1);
 warn(n,old)
 }
 }
 cells.forEach((cell,n)=>{
 cell.onclick=e=>{if(e.detail===0)tap(n)};
 });
 function hit(e){
 const el=document.elementFromPoint(e.clientX,e.clientY);
 return cells.indexOf(el?.closest('button'))
 }
 grid.onpointerdown=e=>{
 if(busy||drag||!e.isPrimary||e.button!==0||!list.length)return;
 const a=hit(e);if(a<0)return;
 e.preventDefault();grid.setPointerCapture(e.pointerId);
 drag={a,x:e.clientX,y:e.clientY,id:e.pointerId,mouse:e.pointerType==='mouse',
 start:cells[0].getBoundingClientRect(),end:cells[63].getBoundingClientRect()}
 };
 grid.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||!allowed(drag.a))return;
 const {a,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y;
 if(!drag.transform&&Math.hypot(dx,dy)<(drag.mouse?3:6))return;
 if(!drag.transform){if(from!==a)select(a);grid.classList.add('dragging');cells[a].classList.add('moving');drag.svg=cells[a].querySelector('svg')}
 if(!practice||practice.hints){
 // Reuse geometry while dragging to avoid layout reads on every pointer event.
 const {start,end}=drag;
 const col=Math.floor(8*(e.clientX-start.left)/(end.right-start.left));
 const row=Math.floor(8*(e.clientY-start.top)/(end.bottom-start.top));
 const over=col>=0&&col<8&&row>=0&&row<8?row*8+col:-1;
 if(over!==drag.over){
 cells[drag.over]?.classList.remove('over');
 if(cells[over]?.classList.contains('target'))cells[over].classList.add('over');
 drag.over=over
 }
 }
 drag.transform='translate3d('+dx+'px,'+dy+'px,0)';
 drag.svg.style.transform=drag.transform;
 };
 async function release(e,cancel){
 if(!drag||drag.id!==e.pointerId)return;
 const {a,transform,over}=drag;drag=null;
 grid.classList.remove('dragging');
 const b=cancel?-1:hit(e);
 cells[over]?.classList.remove('over');
 if(!transform){if(!cancel&&(a===b||!allowed(a)))tap(a);return}
 const m=list.find(m=>m.a===a&&m.b===b);
 if(m)return slide(m,transform);
 busy=true;await glide(a,a,transform);
 cells[a].classList.remove('moving');busy=false;
 const svg=cells[a].querySelector('svg');
 svg.getAnimations().forEach(x=>x.cancel());svg.style.transform='';
 if(alive()&&!cancel)warn(b,a)
 }
 grid.onpointerup=e=>release(e,false);
 grid.onlostpointercapture=grid.onpointercancel=e=>release(e,true);
 // Keep the same squares and pointer listeners between practice moves.
 function resume(next,choices,origin,hints){
 if(!alive())return;
 next.forEach((p,n)=>{
 if(board[n]!==p||cells[n].classList.contains('moving')){
 cells[n].classList.remove('moving');cells[n].classList.remove('taken');
 cells[n].innerHTML=p==null?'':drawPiece(p);
 cells[n].setAttribute('aria-label',square(n)+' '+(p==null?'empty':titleOf(p)))
 }
 });
 board=next;list=choices;cursors();practice.hints=hints;busy=false;select(origin)
 }
 return {slide,select,resume,available:()=>!busy&&!drag}
}

function tapAdvice(board,list,from,n,danger){
 const black=board[list[0].a]>=6;
 const side=black?'Black':'White';
 const p=board[n];
 if(p!=null&&(p>=6)===black){
 if(danger>=0)return 'Check! That piece can’t save your king. Try another.';
 if(!reach(board,n).length)return 'Your '+friends[p%6][1].toLowerCase()+' is blocked. Pick another piece.';
 return 'Moving that piece would put your king in danger.'
 }
 if(from<0)return p!=null?'That piece belongs to the other team. Pick '+side+'.':'That square is empty. Pick a '+side.toLowerCase()+' piece.';
 if(danger>=0)return 'Check! Block the attack or move your king to safety.';
 if(reach(board,from).includes(n))return 'Your king would be in danger there.';
 if(p!=null)return 'You can’t take that piece from here.';
 return ['Pawns walk forward and take diagonally.','Rooks go straight across or up and down.','Knights jump two squares, then one sideways.','Bishops slide diagonally.','Queens slide straight or diagonally.','Kings take one safe step.'][board[from]%6]
}
let finishId=0;
function sculpt(p){
 const id='glaze'+(++finishId),white=p<6;
 const colors=white?['#fff','#fffdf4','#efe4d6','#a996a7']:['#aaa2d4','#655486','#35294d','#140e25'];
 const base=white?'#9c8492':'#120e20';
 const body=shapes[p%6];
 return `<svg aria-hidden="true" viewBox="0 0 50 50">
 <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".22">
 ${[0,.24,.63,1].map((x,i)=>'<stop offset="'+x+'" stop-color="'+colors[i]+'"/>').join('')}
 </linearGradient></defs>
 <ellipse cx="26" cy="45" rx="20" ry="4" fill="#210d36" opacity=".35"/>
 <g stroke-linejoin="round" stroke-linecap="round" stroke="#261734" stroke-width="1.4">
 <path transform="translate(1 2)" fill="${base}" d="${body}"/>
 <path fill="url(#${id})" d="${body}"/>
 <path fill="${base}" d="M7 42Q8 36 25 36T43 42V45Q25 49 7 45Z"/>
 <ellipse fill="url(#${id})" cx="25" cy="41" rx="18" ry="4"/>
 <path d="M13 37Q25 40 37 37" stroke="#eeb658" stroke-width="2.4" fill="none"/>
 <path d="M10 41Q13 39 19 40" fill="none" stroke="white" opacity=".8"/>
 </g></svg>`
}
