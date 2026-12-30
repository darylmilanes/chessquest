function dayKey(d=new Date()){
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
function metrics(k){
 me.skills??={};
 return me.skills[k]??={right:0,tries:0,hints:0,recent:[]}
}
function attempt(k,ok){
 const v=metrics(k);
 v.tries++;v.right+=Number(ok);v.recent=[...v.recent.slice(-9),Number(ok)];save()
}
function usedHint(k){metrics(k).hints++;save()}
function recordWin(k){
 const d=getDay();
 if(!d||d.date!==dayKey()||!d.plan.includes(k)||d.finished.includes(k))return;
 d.finished.push(k);
 if(d.finished.length===3)me.dailyWins=(me.dailyWins||0)+1
}
function topics(){
 const items=[['names','Meet the heroes',recognize],['army','Set up both teams',arrange]];
 [1,3,4,2,5,0].forEach(i=>items.push(['move'+i,friends[i][1]+' moves',()=>practice(i)]));
 royalLessons.forEach(([name],i)=>items.push(['royal'+i,name,()=>royal(i)]));
 games.forEach(([,name],i)=>items.push(['game'+i,name,()=>game(i)]));
 drills.forEach(([name],i)=>items.push(["tactic"+i,name,()=>solve(i)]));
 return items
}
function accuracy(v){return v.recent.reduce((a,b)=>a+b,0)/v.recent.length}
function planFor(date){
 const all=topics(),seed=Math.floor(Date.parse(date.split('-').map(n=>n.padStart(2,'0')).join('-'))/86400000);
 const weak=all.filter(([k])=>me.skills?.[k]?.tries&&accuracy(me.skills[k])<.8)
 .sort(([a],[b])=>accuracy(me.skills[a])-accuracy(me.skills[b]));
 const curriculum=all.filter(([k])=>!k.startsWith('game')&&(!k.startsWith('tactic')||me.wins?.royal1));
 const pool=all.filter(([k])=>k.startsWith('game'));
 const next=curriculum.filter(([k])=>!me.wins?.[k]);
 const first=weak[0]||next[0]||curriculum[seed%curriculum.length];
 const second=next.find(([k])=>k!==first[0])||curriculum.filter(([k])=>k!==first[0])[seed%(curriculum.length-1)];
 const unlocked=pool.filter(([k],i)=>i<3||me.wins?.['move'+games[i][0]]||me.wins?.[k]).filter(([k])=>k!==first[0]);
 return [first[0],second[0],unlocked[seed%unlocked.length][0]]
}
function getDay(){
 const date=dayKey();
 if(me.day?.date!==date){me.day={date,plan:planFor(date),finished:[]};save()}
 return me.day
}
function dailyPage(){
 const d=getDay();
 main.innerHTML='<small>Little Grandmaster</small><h1>Daily adventure</h1><progress aria-label="Today" max="3" value="'+d.finished.length+'"></progress><p>'+(d.finished.length===3?'★ All three complete! Come back tomorrow for a new adventure.':'Three short quests. Pick one to begin.')+'</p>';
 d.plan.forEach((key,i)=>{
 const [,label,start]=topics().find(([k])=>k===key);
 lesson('today'+i,[0,2,4][i],label,d.finished.includes(key)?'✓ Finished today':['Pip’s pick','Practice','Mini-game'][i],()=>{window.scrollTo(0,0);start()})
 })
}
function parents(){
 const d=getDay(),x=stats();
 main.innerHTML='<small>Parent dashboard</small><h1></h1><div class="note">'+art(me.avatar,48)+x.worlds+'/6 worlds • '+x.games+'/12 games • '+x.crowns+'/6 opponents beaten</div><h2>Today</h2><p>'+d.finished.length+' of 3 activities • '+(me.dailyWins||0)+' daily adventures completed overall</p>';
 $('main h1').textContent=me.name;
 const [,name,start]=topics().find(([k])=>k===(d.plan.find(k=>!d.finished.includes(k))||planFor(dayKey())[0]));
 lesson('focus',0,name,'Recommended practice',start);
 main.insertAdjacentHTML('beforeend','<h2>Practice record</h2><p>Accuracy uses up to 10 recent answers per skill. Attempts and hints count from v2.0 onward.</p>');
 for(const [k,label] of topics()){
 const v=me.skills?.[k];
 if(!v&&!me.wins?.[k])continue;
 main.insertAdjacentHTML('beforeend','<div class="record"><div class="row"><b>'+label+'</b><strong>'+(v?.tries?Math.round(100*accuracy(v))+'%':'—')+'</strong></div><small>'+(v?.tries||0)+' tries • '+(v?.hints||0)+' hints • '+(me.wins?.[k]||0)+' completed</small></div>')
 }
}
