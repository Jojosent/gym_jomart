const icons={
 gym:'<g transform="rotate(-40 12 12)"><path d="M7 12h10M2 10v4m20-4v4"/><rect x="4" y="6" width="3.5" height="12" rx="1"/><rect x="16.5" y="6" width="3.5" height="12" rx="1"/></g>',
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-7"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 list:'<path d="m3 6 2 2 3-4m2 3h10M3 13l2 2 3-4m2 3h10M4 20h3m3 0h10"/>',play:'<path fill="currentColor" stroke="none" d="M6 3.5v17l14-8.5z"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',check:'<path d="m4 12 5 5L20 6"/>',leaf:'<path d="M4 17C2 6 12 8 20 3c1 12-5 17-13 14m-4 4L15 9"/>',
 history:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2"/>',edit:'<path d="m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4"/>',trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',plus:'<path d="M12 4v16M4 12h16"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>'}
const $=s=>document.querySelector(s), main=$('#main'),modal=$('#modal');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parse=k=>new Date(k+'T12:00:00'),shift=(k,n)=>{let d=parse(k);d.setDate(d.getDate()+n);return key(d)},today=()=>key(new Date());
const fmt=(k,opt)=>parse(k).toLocaleDateString('ru-RU',opt),wday=k=>(parse(k).getDay()+6)%7, monday=k=>shift(k,-wday(k));
const shortDate=k=>fmt(k,{day:'numeric',month:'short'}), cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const titles=['Грудь + Трицепс','Спина + Бицепс','Ноги + Пресс','Плечи + Трицепс','Спина + Грудь','Ноги + Бицепс','День отдыха'];
const groups=['грудь|трицепс','спину|бицепс','ноги|пресс','плечи|трицепс','спину|грудь','ноги|бицепс'];
const exercises=[['Жим гантелей','Разгибание рук на блоке'],['Тяга верхнего блока','Сгибание рук с гантелями'],['Приседания','Скручивания'],['Жим над головой','Разгибание рук на блоке'],['Тяга верхнего блока','Жим гантелей'],['Приседания','Сгибание рук с гантелями'],['Лёгкая прогулка']];
function tasks(k){return wday(k)===6?['Восстановление','Лёгкая прогулка','Отдых']:['Разминка',...groups[wday(k)].split('|').map(g=>'Упражнения на '+g),'Заминка']}
const store='gym.tracker.v1';
function read(){try{return JSON.parse(localStorage.getItem(store))||{tasks:{},logs:[]}}catch{return {tasks:{},logs:[]}}}
let db=read(),selected=today(),month=selected.slice(0,7),period='week',comparison=today();
const count=k=>(db.tasks[k]||[]).filter(Boolean).length,sessions=(a,b)=>Object.keys(db.tasks).filter(k=>k>=a&&k<=b&&wday(k)!==6&&count(k)===tasks(k).length);
function save(){try{localStorage.setItem(store,JSON.stringify(db));return true}catch{toast('Не удалось сохранить данные в браузере');return false}}
let timer;function toast(msg){$('#toast').textContent=msg;$('#toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('#toast').style.display='none',2800)}
const routes={dashboard:['dashboard','Dashboard'],calendar:['calendar','Календарь'],stats:['chart','Статистика']};
function title(ic,name){return '<h2 class="section-title"><span class="tileicon">'+icon(ic)+'</span>'+name+'</h2>'}
function btn(action,label,ic='',soft=false){return '<button type="button" data-act="'+action+'" class="btn '+(soft?'soft':'')+'">'+(ic?icon(ic):'')+label+'</button>'}
function square(action,label,ic){return '<button type="button" class="square" title="'+label+'" aria-label="'+label+'" data-act="'+action+'">'+icon(ic)+'</button>'}
function heading(name,sub,extra=''){return '<div class="heading"><div><h1>'+name+'</h1><p>'+sub+'</p></div>'+extra+'</div>'}
function dateBadge(k){return '<div class="date">'+icon('calendar')+cap(fmt(k,{weekday:'long',day:'numeric',month:'long',year:'numeric'})).replace(' г.','')+'</div>'}
function state(k){if(count(k)===tasks(k).length)return ['green','Выполнено'];if(wday(k)===6)return ['rest','Отдых'];if(k<today())return ['missed','Пропущено'];return ['','Запланировано']}
function legend(){return '<div class="legend">'+[['green','Выполнено'],['','Запланировано'],['missed','Пропущено'],['rest','Отдых']].map(x=>'<span><i class="dot '+x[0]+'"></i>'+x[1]+'</span>').join('')+'</div>'}
function tasklist(k){return '<div class="tasks">'+tasks(k).map((v,i)=>{let on=!!db.tasks[k]?.[i];return '<button class="task '+(on?'checked':'')+'" role="checkbox" aria-checked="'+on+'" data-task="'+i+'" data-date="'+k+'"><span class="check">'+(on?icon('check'):'')+'</span><span class="taskname">'+v+'</span></button>'}).join('')+'</div>'}
function history(limit) {
  const dates = Object.keys(db.tasks).filter(k => count(k) > 0).sort().reverse();
  const rows = dates.slice(0, limit).map(k => {
    const label = fmt(k, {day:'numeric', month:'long', year:'numeric'});
    return '<div class="historyitem"><div><b>'+titles[wday(k)]+'</b><small>'+label+' · '+count(k)+' / '+tasks(k).length+' задач</small></div>'+square('day:'+k,'Открыть задачи','arrow')+'</div>';
  });
  return '<section class="card history"><div class="row">'+title('history','История отметок')+'</div>'+(rows.join('')||'<div class="empty">Отметьте первую задачу, и день появится в истории.</div>')+'</section>';
}
function dashboard(){const k=today(),n=tasks(k).length,c=count(k),pct=Math.round(c/n*100),start=monday(k),num=sessions(start,shift(start,6)).length;
return heading('Dashboard','Добро пожаловать, Жомарт! Вот ваш тренировочный план.',dateBadge(k))+'<div class="grid"><section class="hero"><div class="label">'+icon('gym')+'ТРЕНИРОВКА НА СЕГОДНЯ</div><h2>'+titles[wday(k)]+'</h2><div class="meta"><span>'+icon('clock')+(wday(k)===6?'20':'60')+' мин</span><span>'+icon('list')+n+' задачи</span></div><div class="herofoot">'+btn('day:'+k,'Открыть задачи','list')+'</div></section><section class="card">'+title('target','Прогресс дня')+'<div class="progressbody"><div class="ring" style="--deg:'+pct*3.6+'deg"><strong>'+pct+'%</strong></div><div><div class="big">'+c+' <span class="muted">/ '+n+'</span></div><p class="muted">задач выполнено</p></div></div><div class="divider"><div class="row"><span class="minor">'+icon('gym')+'Тренировки за неделю</span><b>'+num+' <span class="muted">/ 6</span></b></div><div class="track"><i style="width:'+Math.min(100,num/6*100)+'%"></i></div></div></section><section class="card"><div class="row">'+title('calendar','План на неделю')+'<a class="link" href="#calendar">Календарь '+icon('arrow')+'</a></div><p class="subhead">'+shortDate(start)+' — '+shortDate(shift(start,6))+'</p><div class="weekdays">'+days.map((d,i)=>{let day=shift(start,i),st=state(day);return '<button class="day status-'+st[0]+' '+(day===k?'current':'')+'" title="'+titles[i]+' · '+st[1]+'" data-act="day:'+day+'"><small>'+d+'</small><strong>'+parse(day).getDate()+'</strong>'+icon(st[0]==='green'?'check':i===6?'leaf':'gym')+'</button>'}).join('')+'</div>'+legend()+'</section><section class="card"><div class="row">'+title('list','Задачи на сегодня')+'<span class="pill">'+c+' / '+n+'</span></div>'+tasklist(k)+'</section></div>'+history(3)}
function calendar(){let first=month+'-01',d=parse(first),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return heading('Календарь','Ваши тренировки и задачи по дням.')+'<div class="grid"><section class="card"><div class="row"><h2>'+cap(fmt(first,{month:'long',year:'numeric'}))+'</h2><div class="links">'+square('prev','Предыдущий месяц','back')+square('next','Следующий месяц','arrow')+'</div></div><div class="calgrid">'+days.map(v=>'<div class="weekday">'+v+'</div>').join('')+'<span></span>'.repeat(wday(first))+Array.from({length:last},(_,i)=>{let k=shift(first,i),s=state(k);return '<button class="cell '+(k===today()?'current ':'')+(selected===k?'selected':'')+'" title="'+titles[wday(k)]+' · '+s[1]+'" data-act="day:'+k+'"><b>'+(i+1)+'</b><i class="dot '+s[0]+'"></i><small>'+titles[wday(k)]+'</small></button>'}).join('')+'</div>'+legend()+'</section><section class="card" style="align-self:start"><p class="label">'+cap(fmt(selected,{weekday:'long',day:'numeric',month:'long'}))+'</p><h2 class="space">'+titles[wday(selected)]+'</h2><p class="subhead">'+state(selected)[1]+' · '+count(selected)+' / '+tasks(selected).length+' задач</p>'+tasklist(selected)+'<p class="subhead">Упражнения</p><p>'+exercises[wday(selected)].join(' · ')+'</p></section></div>'}
function bounds(k,unit){let d=parse(k);return unit==='week'?[monday(k),shift(monday(k),6)]:[k.slice(0,7)+'-01',key(new Date(d.getFullYear(),d.getMonth()+1,0))]}
function compareBox(k) {
  const [start,end] = bounds(k,period);
  const total = Object.keys(db.tasks).filter(date => date >= start && date <= end).reduce((sum,date) => sum+count(date),0);
  return '<div><small>'+shortDate(start)+' — '+shortDate(end)+'</small><p>Тренировок: <b>'+sessions(start,end).length+'</b></p><p class="muted">Выполнено задач: '+total+'</p></div>';
}
function stats(){const k=today(),monthRange=bounds(k,'month'),previous=period==='week'?shift(comparison,-7):shift(comparison.slice(0,7)+'-01',-1);return heading('Статистика','История занятий и динамика ваших результатов.')+'<div class="stack"><div class="statgrid">'+[['За неделю',sessions(...bounds(k,'week')).length],['За месяц',sessions(...monthRange).length],['Выполнено задач',Object.keys(db.tasks).reduce((s,k)=>s+count(k),0)]].map(([label,val])=>'<div class="card"><span class="muted">'+label+'</span><div class="big">'+val+'</div></div>').join('')+'</div><div class="grid"><section class="card">'+title('calendar','Активность за месяц')+'<p class="subhead">'+cap(fmt(k,{month:'long',year:'numeric'}))+'</p><div class="activity">'+days.map(d=>'<small>'+d+'</small>').join('')+'<span></span>'.repeat(wday(monthRange[0]))+Array.from({length:parse(monthRange[1]).getDate()},(_,i)=>{let d=shift(monthRange[0],i),s=state(d);return '<button class="'+(s[0]==='green'?'on':'')+'" data-act="day:'+d+'" title="'+shortDate(d)+' · '+s[1]+'">'+(i+1)+'</button>'}).join('')+'</div></section><section class="card">'+title('chart','Сравнение периодов')+'<div class="formgrid space"><label class="field">Период<select id="period"><option value="week">Неделя</option><option value="month" '+(period==='month'?'selected':'')+'>Месяц</option></select></label><label class="field">Дата периода<input id="compareDate" type="date" value="'+comparison+'"></label></div><div class="formgrid space">'+compareBox(previous)+compareBox(comparison)+'</div></section></div></div>'+history()}
function route(){let r=location.hash.slice(1);return Object.hasOwn(routes,r)?r:'dashboard'}
function render(){let r=route();$('#brand-icon').innerHTML=icon('gym');$('#nav').innerHTML=Object.entries(routes).map(([key,[ic,label]])=>'<a href="#'+key+'" class="'+(key===r?'active':'')+'" '+(key===r?'aria-current="page"':'')+'>'+icon(ic)+label+'</a>').join('');main.innerHTML=({dashboard,calendar,stats})[r]()}
function go(r){if(route()===r)render();else location.hash=r}
document.addEventListener('click',ev=>{
let t=ev.target.closest('button');if(!t)return;
if(t.hasAttribute('data-task')){let k=t.dataset.date,i=Number(t.dataset.task);db.tasks[k]??=[];db.tasks[k][i]=!db.tasks[k][i];save();render();return}
if(!t.dataset.act)return;let [action,a]=t.dataset.act.split(':');
switch(action){
case 'day':selected=a;month=a.slice(0,7);go('calendar');break;
case 'prev':case 'next':{let d=parse(month+'-01');d.setMonth(d.getMonth()+(action==='next'?1:-1));month=key(d).slice(0,7);selected=month+'-01';render();break}
}});
main.addEventListener('change',ev=>{if(ev.target.id==='period')period=ev.target.value;else if(ev.target.id==='compareDate'&&ev.target.value)comparison=ev.target.value;else return;render()});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});window.addEventListener('storage',e=>{if(e.key===store){db=read();render()}});render();

