// Each chapter has a story, four playable stops and an ending.
const worlds=[
 ['Sunrise Village',0,'Pip has lost the parade map. Gather the heroes and help everyone find their starting squares.','The parade is ready! Rocky opens the forest gate.',
 ['names','Meet the parade'],['army','Line up both teams'],['game8','Find the missing guards'],['move1','Open the gate']],
 ['Crystal Woods',3,'The forest paths are tangled. Rocky needs apples for the trip and Benny needs crystals to light the way.','The crystals shine on a trail of hoofprints.',
 ['game0','Fill the apple basket'],['move3','Follow Benny'],['game2','Light the trail'],['move4','Meet the queen']],
 ['Skybridge Peaks',2,'A storm split the bridge. Niko can leap across and Bella can guide the lost travelers home.','The bridge is open. A bell rings at the castle!',
 ['move2','Learn the leap'],['game1','Recover the treasure'],['game3','Rescue the travelers'],['move5','Walk with Leo']],
 ['Watchtower Bay',5,'A rook is watching the shoreline. Help Leo spot the danger and reach the shelter of his tower.','Leo is safe! Pip spots a secret path by the river.',
 ['game7','Scout the shore'],['royal0','Escape the rook'],['game4','Find safe steps'],['royal3','Enter the tower']],
 ['Moonlit River',0,'Pip dreams of joining the royal guard. Cross the river and discover what a little pawn can become.','Pip earns a place in the royal guard. The tournament begins!',
 ['move0','March with Pip'],['royal5','Take the secret passage'],['royal6','Discover promotion'],['game5','Earn a new role']],
 ['Crown Citadel',4,'Bella has one final test. Learn when a king is trapped, when the game is drawn and how to win the crown.','The six banners fly together! You and Pip have reunited the kingdom.',
 ['game10','Choose a clever trade'],['royal2','Discover stalemate'],['royal1','Learn checkmate'],['game9','Win the crown']]
];
const route=worlds.flatMap(w=>w.slice(4));
let activeStop=-1;
function adventureLink(){
 const n=me.journey||0;
 lesson('journey',0,'Adventure Awaits',n===route.length?'All six worlds complete':worlds[Math.floor(n/4)][0]+' • '+n+' of '+route.length,()=>go(6))
}
function adventure(){
 activeStop=-1;
 const n=me.journey||0;
 main.innerHTML='<small>Adventure Awaits</small><h1>Six enchanted worlds</h1><progress aria-label="Completed quests" value="'+n+'" max="'+route.length+'"></progress>';
 if(n<route.length)lesson('continue',worlds[n>>2][1],'Continue • '+route[n][1],'Quest '+(n+1)+' of '+route.length,()=>chapter(n>>2));
 else main.insertAdjacentHTML('beforeend','<div class="note">★ '+worlds[5][3]+'</div>');
 worlds.forEach(([name,id],i)=>{
 const open=n>=4*i;
 lesson('world'+i,id,(i+1)+'. '+name,open?Math.min(4,n-4*i)+' of 4 complete':'Finish '+worlds[i-1][0]+' first',()=>chapter(i));
 main.lastElementChild.disabled=!open
 })
}
function chapter(i){
 const n=me.journey||0;
 if(i*4>n)return;
 const [name,id,story,endingText,...steps]=worlds[i];
 main.innerHTML='<button id="map">‹ Worlds</button><h2>'+name+'</h2><div class="note">'+art(id,64)+story+'</div>';
 $('#map').onclick=()=>go(6);
 steps.forEach(([key,label],j)=>{
 const index=i*4+j;
 lesson('stop'+index,id,label,index<n?'★ Replay':index===n?'Start quest':'Locked',()=>launchStop(index));
 main.lastElementChild.disabled=index>n
 });
 if(n>=i*4+4)main.insertAdjacentHTML('beforeend','<p>'+endingText+'</p>')
}
function launchStop(index){
 if(index>(me.journey||0))return;
 activeStop=index;
 const key=route[index][0],id=Number(key.replace(/\D/g,''));
 window.scrollTo(0,0);
 if(key==='names')return recognize();
 if(key==='army')return arrange();
 if(key.startsWith('game'))return game(id);
 if(key.startsWith('move'))return practice(id);
 royal(id)
}
function missionComplete(key){
 if(route[activeStop]?.[0]!==key)return false;
 const index=activeStop;
 if(index===(me.journey||0)){me.journey=index+1;save()}
 $('progress').value=$('progress').max;
 $('.quest b').textContent='✓';
 $('#controls').replaceChildren();
 if(index%4===3)$('#controls').insertAdjacentHTML('beforeend','<p>'+worlds[index>>2][3]+'</p>');
 if(index===route.length-1)control("Visit My Kingdom",()=>go(7));
 if(index+1<route.length)control(index%4===3?'Next world →':'Next quest →',()=>index%4===3?chapter((index+1)>>2):launchStop(index+1));
 control('World map',()=>go(6),'purple');
 say('★ '+route[index][1]+' complete!');
 return true
}
