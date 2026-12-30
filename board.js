// Explicit fills avoid platform emoji and text color substitutions.
const shapes=[
 'M14 40Q21 36 21 26C9 20 14 5 25 5S41 20 29 26Q29 36 36 40Z',
 'M12 40L16 20L10 16V5H17V11H22V5H28V11H33V5H40V16L34 20L38 40ZM16 20H34',
 'M12 40Q12 31 25 23L13 28L7 21L17 9L16 4L26 8Q41 9 38 40ZM18 16H20',
 'M12 40Q22 34 16 28Q6 18 25 5L30 10L24 19L33 13Q40 22 33 28Q27 34 38 40ZM16 29H33',
 'M13 40L7 10L18 21L25 5L32 21L43 10L37 40ZM13 32H37',
 'M14 40L8 22Q8 12 24 18V11H18V7H24V3H27V7H33V11H27V18Q42 12 42 22L36 40ZM14 33H36'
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
function chessBoard(board,list,onMove,tip,last=[],danger=-1){
 const grid=$('.board');
 grid.replaceChildren();
 const cells=board.map((p,n)=>{
 const b=document.createElement('button');
 b.className=[((n>>3)+n)%2?'dark':'',last.includes(n)?'last':'',danger===n?'danger':''].join(' ');
 b.setAttribute('aria-label',square(n)+' '+(p==null?'empty':titleOf(p)));
 if(p!=null)b.innerHTML=pieceSVG(p);
 grid.append(b);return b
 });
 let from=-1,drag=null,busy=false;
 const alive=()=>cells[0].isConnected;
 const allowed=a=>list.some(m=>m.a===a);
 function select(a){
 from=a;
 const targets=list.filter(m=>m.a===a).map(m=>m.b);
 cells.forEach((b,n)=>{
 b.classList.toggle('selected',a===n);b.classList.toggle('target',targets.includes(n))
 });
 if(a>=0)tip(friends[board[a]%6][1]+' • Move to a green spot.')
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
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?120:release?220:knight?1050:680;
 const animation=svg.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'});
 try{await animation.finished}catch{}
 }
 async function slide(m,release){
 if(!m||busy||drag||!alive())return false;
 busy=true;
 const jobs=[glide(m.a,m.b,release)];
 if(m.castle!=null)jobs.push(glide(m.castle,(m.a+m.b)/2));
 await Promise.all(jobs);
 if(alive())onMove(m)
 }
 function tap(n){
 if(busy||drag)return;
 const move=list.find(m=>m.a===from&&m.b===n);
 if(move)return slide(move);
 if(allowed(n))select(n===from?-1:n);
 else if(list.length)tip(from<0?'Choose a piece that can move.':'Try a green spot.')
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
 drag={a,x:e.clientX,y:e.clientY,id:e.pointerId}
 };
 grid.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||!allowed(drag.a))return;
 const {a,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y;
 if(!drag.transform&&Math.hypot(dx,dy)<6)return;
 if(!drag.transform){select(a);cells[a].classList.add('moving')}
 drag.transform='translate('+dx+'px,'+dy+'px)';
 cells[a].querySelector('svg').style.transform=drag.transform;
 const over=hit(e);
 cells.forEach((cell,n)=>cell.classList.toggle('over',n===over&&cell.classList.contains('target')))
 };
 async function release(e,cancel){
 if(!drag||drag.id!==e.pointerId)return;
 const {a,transform}=drag;drag=null;
 const b=cancel?-1:hit(e);
 cells.forEach(cell=>cell.classList.remove('over'));
 if(!transform){if(a===b)tap(a);return}
 const m=list.find(m=>m.a===a&&m.b===b);
 if(m)return slide(m,transform);
 busy=true;await glide(a,a,transform);
 cells[a].classList.remove('moving');busy=false;
 const svg=cells[a].querySelector('svg');
 svg.getAnimations().forEach(x=>x.cancel());svg.style.transform='';
 if(alive())tip('Try a green spot.')
 }
 grid.onpointerup=e=>release(e,false);
 grid.onlostpointercapture=grid.onpointercancel=e=>release(e,true);
 return {slide,select,available:()=>!busy&&!drag}
}
