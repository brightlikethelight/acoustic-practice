'use strict'
const $ = q => document.querySelector(q)
const main = $('#main'), modal = $('#modal')
const {weeks,songs,shapes,resources} = window.course
const navs = {today:'Today', course:'Course', songbook:'Songbook',studio:'Studio',progress:'Progress'}
const paths = {
 today:'M3 10 12 3 21 10V21H15V14H9V21H3Z',course:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 songbook:'M9 17V5L21 2V15M9 9 21 6M9 17a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0',
 studio:'M3 10V14M7 6V18M12 2V22M17 7V17M21 10V14',progress:'M4 20V13M10 20V4M16 20V9M22 20V2',
 clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7V12L15 14',
 play:'M6 3 20 12 6 21Z',check:'M4 12 10 18 21 6',x:'M5 5 19 19M5 19 19 5',
 arrow:'M5 12H20M14 6 20 12 14 18',right:'M9 5 16 12 9 19',back:'M19 12H4M10 6 4 12 10 18',
 link:'M14 3H21V10M21 3 11 13M10 5H4V20H19V14',tune:'M3 7H7M11 7H21M3 17H13M17 17H21M11 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 change:'M3 7H20L16 3M21 17H4L8 21',beat:'M4 21 9 3H14L20 21ZM6 15H18M12 15 21 5',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18V22M8 22H16',
 note:'M14 4H4V21H20V11M10 11 18 3 21 6 13 14 9 15Z',calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21',
 video:'M3 5H21V19H3ZM10 9 15 12 10 15Z',list:'M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4'
}
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]}" fill="${n==='play'?'currentColor':'none'}"/></svg>`
const esc = x=>String(x??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const pad = n=>String(n).padStart(2,'0')
const day = (d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
const fmt = s=>pad(Math.floor(s/60))+':'+pad(s%60)
const pageTitle=(t,sub='')=>`<div class="heading"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div></div>`
const link=(u,t,i='link')=>u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${icon(i)}${esc(t)}</a>`:''
const options=(list,value)=>list.map(([id,title])=>`<option value="${esc(id)}" ${id==value?'selected':''}>${esc(title)}</option>`).join('')
const selectSong = id=>`<label>Song<select id="song">${options(songs.map((s,i)=>[i,s.title+' · '+s.artist]),id)}</select></label>`
const btn=(text,action,style='')=>`<button ${text===icon('x')?'aria-label="Close"':text===icon('arrow')?'aria-label="Open song"':''} class="${style}" data-action="${action}">${text}</button>`
const key='acoustic-v1'
let state={week:0,done:[],history:[],prefs:{},focus:'',draft:null}, storageOk=true
try { Object.assign(state,JSON.parse(localStorage.getItem(key))) } catch { storageOk=false }
let page='today', notice
const current=()=>weeks[state.week], currentSong=()=>Math.floor(state.week/2)
function toast(msg){ clearTimeout(notice); $('#toast').textContent=msg;notice=setTimeout(()=>$('#toast').textContent='',4200) }
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));storageOk=true}
 catch{storageOk=false;toast('Storage unavailable. Export progress before closing.')}
}
function dialog(title,html){
 modal.innerHTML=`<div class="between"><h2 id="dialogTitle">${esc(title)}</h2>${btn(icon('x'),'close','round')}</div>${html}`
 modal.showModal()
}
function pref(id){return state.prefs[id]||{capo:songs[id].capo,status:'Learning',bpm:weeks[id*2]?.bpm||60}}
function setPref(id,values){state.prefs[id]={...pref(id),...values}; save()}
function diagram(name){
 const code=shapes[name]
 if(!code)return esc(name)
 let svg='<path stroke="#8b9690" stroke-width=".85" d="M8 14v48 M18 14v48 M28 14v48 M38 14v48 M48 14v48 M58 14v48 M8 26H58 M8 38H58 M8 50H58 M8 62H58"/><path stroke="currentColor" stroke-width="2.7" d="M7 14H59"/>'
 ;[...code].forEach((f,i)=>{
   const x=8+i*10
   svg+=f==='x'?`<path d="M${x-2.2} 4l4.4 4.4m0-4.4-4.4 4.4" stroke="currentColor" stroke-width="1.2"/>`:
    f==='0'?`<circle cx="${x}" cy="6" r="2.5" stroke="currentColor" fill="none"/>`:
    `<circle cx="${x}" cy="${8+12*Number(f)}" r="4.3" fill="currentColor"/>`
 })
 return `<div class="shape" title="${name} · ${code}"><b>${name}</b><svg role="img" aria-label="${name} ${code}" viewBox="0 0 66 66">${svg}</svg></div>`
}
function diagrams(names){return `<div class="diagrams">${names.map(diagram).join('')}</div>`}
function artwork(id){
 const [bg,ink]=[['#d99160','#693c28'],['#7aadbb','#244759'],['#adb99b','#2c4d44'],['#858fae','#412e51'],['#d89093','#703c50'],['#92a8a1','#24423d'],['#d3ae58','#864527'],['#a89fc8','#37355d'],['#b59379','#534338'],['#c98865','#663521'],['#8899a9','#253648']][id]
 const y=25+id%4*6,x=33+id%3*13
 return `<svg viewBox="0 0 88 88" class="cover" aria-hidden="true"><rect width="88" height="88" fill="${bg}"/><circle cx="${x}" cy="${y}" r="18" fill="#ffecba"/><path fill="${ink}" opacity=".43" d="M0 49Q24 ${14+id*2} 51 53T95 32V90H0Z"/><path fill="${ink}" opacity=".75" d="M0 43Q20 70 46 54T90 45V91H0Z"/><path fill="${ink}" d="M0 68Q23 53 59 67T89 59V90H0Z"/><path d="M14 20q4-3 7 2q2-5 7-5M26 13q3-1 5 2q1-3 5-3" stroke="${ink}" fill="none"/></svg>`
}
const songLine=id=>`<div class="songline">${artwork(id)}<div><h3>${songs[id].title}</h3><p>${songs[id].artist}</p></div></div>`
const songLinks=s=>`<div class="links">${link(s.chart,'Chord sheet','course')}${link(s.video,'Video lesson','video')}</div>`
const times=[2,3,4,8,4,2], stepIcons=['tune','change','beat','songbook','mic','note']
const labels=['Tune & warm up','Chord changes','Rhythm practice','Song practice','Sing & play','Review & reflect']
function weeklyDays(){
 const first=new Date();first.setDate(first.getDate()-(first.getDay()+6)%7)
 return Array.from({length:7},(_,i)=>{const d=new Date(first);d.setDate(d.getDate()+i);return day(d)})
}
function streak(){
 const days=weeklyDays(), played=new Set(state.history.map(x=>x.date))
 return `<div class="between"><h2>This week</h2><span>${days.filter(d=>played.has(d)).length} / 4 days</span></div>
 <div class="days">${days.map((d,i)=>`<div class="${played.has(d)?'played':''} ${d===day()?'now':''}"><small>${'MTWTFSS'[i]}</small><b>${played.has(d)?icon('check'):Number(d.slice(-2))}</b></div>`).join('')}</div>`
}
const taskTitles=()=>[labels[0],current().pair.join(' ↔ ')+' changes',labels[2],songs[currentSong()].title,labels[4],labels[5]]
const rhythmNames={down:'Downstrokes',pop:'Pop strumming',eighths:'Eighth notes',pick4:'Four-note picking',pick8:'Flowing picking',triplets:'Groups of three'}
function today(){
 const w=current(),id=currentSong(),s=songs[id], d=state.draft, titles=taskTitles()
 const active=steps(d||{}), minutes=d?.quick?5:23
 const previews=['GuitarTuna · Check each string','One-minute test · Count clean changes',rhythmNames[w.pattern]+' · '+(d?.bpm||state.prefs[id]?.bpm||w.bpm)+' BPM',s.artist+' · '+(pref(id).capo?'Capo '+pref(id).capo:'No capo'),'Hum, then sing over the chords','Save a take and choose one focus']
 const finished=state.history.some(h=>h.date===day()&&h.week===state.week)
 return `<div class="heading"><h1>Today’s practice</h1><span class="muted">${icon('calendar')}${new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</span></div>
 <section class="hero"><div class="eyebrow">Week ${pad(state.week+1)} of 16 <i></i> ${['Foundations','Fingerstyle','Chords & theory','Musical independence'][state.week>>2]}</div>
 <h2>${w.title}</h2><div class="row">${icon('clock')} ${minutes} min <b>·</b> ${icon('list')} ${active.length} exercises</div>
 <div class="row">${btn(icon('play')+(d?'Resume practice':finished?'Practice again':'Start practice'),'begin','primary')}${d?btn('Finish & log','finish','ghost'):btn('5 min quick practice','quick','ghost')}</div></section>
 ${state.focus?`<p class="focus"><b>Next focus</b>　${esc(state.focus)}</p>`:''}
 <div class="columns">
 <div><section class="panel routine"><div class="between"><h2>Practice plan</h2><span class="muted">${d?.completed.length||0} of ${active.length} done</span></div>
 ${active.map(i=>`<button class="exercise" data-action="step:${i}"><span class="tile c${i}">${icon(d?.completed.includes(i)?'check':stepIcons[i])}</span><span class="grow"><strong>${titles[i]}</strong><small>${previews[i]}</small></span><span class="duration">${d?.quick?(i===4?3:1):times[i]} min</span>${icon('right')}</button>`).join('')}</section>
 <section class="panel"><h2>Week ${state.week+1} lessons</h2>${lessonList(w)}</section></div>
 <aside><section class="panel"><div class="between"><h2>Song of the week</h2>${btn(icon('arrow'),'song:'+id,'round')}</div>${songLine(id)}
 <div class="row muted">${pref(id).capo?'Capo '+pref(id).capo:'No capo'} <b>·</b> ${s.feel} <b>·</b> ${d?.bpm||state.prefs[id]?.bpm||w.bpm} BPM drill</div>
 ${diagrams(s.chords)}${songLinks(s)}</section>
 <section class="panel">${streak()}</section>
 <section class="panel"><h2>Weekly goal</h2><p>${esc(w.test)}</p>${btn('Review week '+(state.week+1)+icon('arrow'),'week:'+state.week,'text')}</section>${weekRhythm()}</aside></div>`
}
function weekRhythm(){
 const total=new Set(state.history.filter(x=>weeklyDays().includes(x.date)).map(x=>x.date)).size
 const sessions=['Technique & new material','Rhythm & chord changes','Singing & fingerstyle','Record & listen back','Free play']
 return `<section class="panel"><h2>Weekly rhythm</h2>
 <p>Four short sessions after a familiar daily cue, like dinner. Use the fifth for a favorite song.</p>
 ${sessions.map((v,i)=>`<div class="between agenda ${Math.min(total,4)===i?'highlight':''}"><strong>${['Mon','Tue','Thu','Sat','Sun'][i]}</strong><span>${v}</span></div>`).join('')}</section>`
}
function lessonList(w){return `<div class="lessons">${w.lessons.map(([t,u])=>link(u,t,'video')).join('')}</div>`}
function weekInfo(i){
 const w=weeks[i]
 dialog('Week '+(i+1)+' · '+w.title,`${songLine(i>>1)}<p>${esc(w.goal)}</p>
 <ol>${w.tasks.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${lessonList(w)}
 <h3>Weekly check</h3><p>${esc(w.test)}</p><div class="row">${btn(i===state.week?'Go to practice':'Make current week','useWeek:'+i,'primary') }${btn(state.done.includes(i)?'Mark incomplete':i===state.week&&i<15?'Complete & advance':'Mark complete','complete:'+i,'outline')}</div>`)
}
function coursePage(){
 return pageTitle('Your course','16 weeks · 8 songs · Move on when the weekly check feels comfortable.')+
 ['Foundations','Fingerstyle & expression','Chords & theory','Musical independence'].map((p,j)=>`<h2 class="sectionTitle">${pad(j+1)}　${p}</h2><div class="grid">${weeks.slice(j*4,j*4+4).map((w,k)=>{
  const i=j*4+k
  return `<button class="panel card ${state.week===i?'selected':''}" data-action="week:${i}"><div class="eyebrow">Week ${pad(i+1)} ${state.done.includes(i)?'✓':''} ${state.week===i?' · Current':''}</div><h3>${esc(w.title)}</h3><p>${songs[i>>1].title}</p>${icon('arrow')}</button>`
 }).join('')}</div>`).join('')+
 `<section class="panel"><h2>Music theory & technique</h2>
 <p>Play the same progression in different keys. Sing the bass notes and listen for the return to I, the home chord. Capitals indicate major, lowercase minor and ° diminished.</p>
 <div class="scroll"><table><tr><th>Key</th><th>I</th><th>ii</th><th>iii</th><th>IV</th><th>V</th><th>vi</th><th>vii°</th></tr>${['G G Am Bm C D Em F♯°','C C Dm Em F G Am B°','D D Em F♯m G A Bm C♯°'].map(str=>'<tr>'+str.split(' ').map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</table></div>
 <p>Try I–V–vi–IV, vi–IV–I–V, I–vi–IV–V, I–V–vi–iii–IV–I–ii–V and IV–V–iii–vi. A capo raises the sound one semitone per fret. Test the lowest verse and highest chorus phrases before saving your capo position in Songbook.</p>
 ${diagrams(['F triad','Fmaj7','F','F barre','B7','Bm','B'])}
 <p>Read from the thickest string on the left. × means mute or skip, ○ means open. Fmaj7 and B7 add color and may change the harmony. Start F on strings 4–2, then add the first string at fret 1 and finally the full barre.</p>
 <p>For picking, P is the thumb on the bass string, i the index on string 3, m the middle on string 2 and a the ring on string 1. Use bass string 6 for G and Em, 5 for C and Am, 4 for D and Dm.</p></section>
 <section class="panel"><h2>Resource library</h2>${[...new Set(resources.map(r=>r[0]))].map(cat=>`<details><summary>${esc(cat)}</summary><div class="lessons">${resources.filter(r=>r[0]===cat).map(([,t,u])=>link(u,t)).join('')}</div></details>`).join('')}</section>`
}

function book(){
 return pageTitle('Songbook','Eight course songs and three bonus tracks. Choose your own capo and tempo.')+
 `<div class="grid book">${songs.map((s,i)=>`<button data-action="song:${i}" class="panel card ${i===currentSong()?'selected':''}"><div class="between"><span class="eyebrow">${i<8?'Weeks '+(i*2+1)+'–'+(i*2+2):'Bonus'}</span><small>${state.prefs[i]?.status||'New'}</small></div>${songLine(i)}<p>${s.chords.join('　')}</p><div class="between"><small>Capo ${pref(i).capo} · ${s.feel}</small>${icon('arrow')}</div></button>`).join('')}</div>`
}
function songInfo(i){
 const s=songs[i],p=pref(i)
 dialog(s.title,`<p>${s.artist} · ${s.feel} · Chart capo ${s.capo}</p>${diagrams(s.chords)}
 <p>${esc(s.tips)}</p>${songLinks(s)}
 <form id="songform"><div class="fields">
 <label>My capo<input type="number" min="0" max="12" required name="capo" value="${p.capo}"></label>
 <label>My BPM<input type="number" min="30" max="220" required name="bpm" value="${p.bpm}"></label>
 <label>Status<select name="status">${options(['Learning','Singing','Ready'].map(x=>[x,x]),p.status)}</select></label></div>
 <label>Arrangement notes<textarea name="notes" placeholder="Favorite key, difficult bars, lesson timestamps…">${esc(p.notes)}</textarea></label>
 <div class="row"><button class="primary">Save song</button><button class="outline" value="studio">Open in studio</button></div></form>`)
 $('#songform').onsubmit=e=>{
   e.preventDefault()
   const v=Object.fromEntries(new FormData(e.target))
   setPref(i,{...v,capo:+v.capo,bpm:+v.bpm})
   modal.close()
   if(e.submitter?.value==='studio')navigate('studio',i)
   else {render();toast('Song saved')}
 }
}
function trends(h){
 const active=h.filter(x=>x.week===state.week)
 const checks=[['pulse','2 minutes in time'],['sing','Verse and chorus sung'],['pick','8 clean fingerpicked bars']]
 return `<section class="panel"><h2>Week ${state.week+1} checkpoints</h2>
 <p>${current().pair.join(' ↔ ')} · Clean changes per minute</p>
 ${active.some(x=>x.count!=null)?active.filter(x=>x.count!=null).slice(-8).map(x=>`<div class="between trend"><small>${x.date.slice(5)}</small><meter min="0" max="${Math.max(45,...active.map(y=>y.count||0))}" value="${x.count}"></meter><b>${x.count}</b></div>`).join(''):'<small>Log a one-minute test to start tracking.</small>'}
 <p>Highest logged tempo · ${Math.max(0,...active.map(x=>x.bpm))||'—'} BPM</p>
 ${checks.map(([k,t])=>`<div class="row">${active.some(x=>x[k])?icon('check'):'○'} ${t}</div>`).join('')}</section>`
}
function progress(){
 const h=state.history,seconds=h.reduce((a,b)=>a+b.seconds,0)
 return pageTitle('Progress','Your practice journal · Saved in this browser')+
 `<div class="grid stats">${[[h.length,'Sessions'],[Math.round(seconds/60),'Minutes played'],[state.done.length+'/16','Weeks complete'],[Object.values(state.prefs).filter(x=>x.status==='Ready').length,'Songs ready']].map(([v,t])=>`<div class="panel"><h1>${v}</h1>${t}</div>`).join('')}</div>
 <div class="columns"><section class="panel"><div class="between"><h2>Session history</h2>${btn('Log practice','log','outline')}</div>
 ${!h.length?'<p>Complete your first session or log a practice you did away from your Mac.</p>':''}
 ${[...h].reverse().map((x,i)=>`<article><div class="between"><strong>${songs[x.song].title}</strong><small>${x.date}</small></div><p>${fmt(x.seconds)} · ${x.bpm} BPM ${x.count!=null?' · '+weeks[x.week].pair.join(' ↔ ')+' · '+x.count+' changes/min':''}</p><div class="note">${esc(x.notes)}</div>${x.focus?`<small>Next · ${esc(x.focus)}</small>`:''}${btn('Delete','remove:'+ (h.length-i-1),'text')}</article>`).join('')}</section>
 <aside><section class="panel">${streak()}</section>${trends(h)}<section class="panel"><h2>Practice backup</h2><p>Export your course, song settings, journal and review notes. Save media separately from Studio. Clearing browser data removes local copies.</p>${btn('Export JSON','export','outline')}</section></aside></div>`
}
function logSession(finish){
 pauseTimer()
 const d=finish?state.draft:null,w=state.week
 dialog('Log practice',`<form id="logform">
 <div class="fields"><label>Date<input name="date" type="date" required max="${day()}" value="${day()}"></label>
 <label>Minutes<input name="min" type="number" min="0.01" max="1440" step="any" required value="${d?Math.max(0.02,Math.round(d.elapsed/60*100)/100):23}"></label></div>
 ${selectSong(currentSong())}
 <div class="fields"><label>Tempo (BPM)<input required type="number" min="30" max="220" name="bpm" value="${d?.bpm||current().bpm}"></label>
 <label>${current().pair.join(' ↔ ')} changes/min<input type="number" name="count" min="0" max="300" value="${d?.count??''}" placeholder="Optional"></label></div>
 <details><summary>Weekly milestones</summary>
 <label><input type="checkbox" name="pulse"> Steady rhythm for 2 minutes</label>
 <label><input type="checkbox" name="sing"> Sang through a verse and chorus</label>
 <label><input type="checkbox" name="pick"> Played 8 clean fingerstyle bars</label></details>
 <label>Session notes<textarea name="notes" placeholder="What sounded better?">${esc(d?.notes)}</textarea></label>
 <label>Focus for next time<input name="focus" value="${esc(state.focus)}" placeholder="One thing to work on"></label>
 <div class="row"><button class="primary">Save practice</button>${finish?'<button type="button" data-action="discard" class="ghost">Discard session</button>':''}</div></form>`)
 $('#logform').onsubmit=e=>{
   e.preventDefault()
   const x=Object.fromEntries(new FormData(e.target))
   state.history.push({date:x.date,week:w,song:+$('#song').value,seconds:Math.round(60*x.min),bpm:+x.bpm,count:x.count===''?null:+x.count,notes:x.notes,focus:x.focus,pulse:!!x.pulse,sing:!!x.sing,pick:!!x.pick})
   state.focus=x.focus
   if(finish)state.draft=null
   save();modal.close();navigate(finish?'today':'progress');toast('Practice logged')
 }
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function render(){
 $('nav').innerHTML=Object.entries(navs).map(([id,title])=>`<button data-go="${id}" class="${(page==='practice'?'today':page)===id?'active':''}">${icon(id)}${title}</button>`).join('')
 main.innerHTML=({today,course:coursePage,songbook:book,studio,practice,progress})[page]()
 if(!storageOk)main.insertAdjacentHTML('afterbegin','<p>Browser storage unavailable. Export your progress before closing.</p>')
 if(page==='studio')setupStudio()
 if(page==='practice'||page==='studio')setupBeat()
}
function navigate(target,id){
 if(recording){toast('Stop recording before leaving Studio.');return}
 pauseTimer();stopBeat();releasePlayers();modal.close();page=target
 if(target==='studio')studioSong=id??currentSong()
 render();window.scrollTo(0,0)
}
function appAction(a,i){
 switch(a){
 case 'close':modal.close();break
 case 'song':songInfo(i);break
 case 'week':weekInfo(i);break
 case 'complete':
 case 'useWeek':{
   const remove=state.done.includes(i), advance=a==='complete'&&!remove&&i===state.week&&i<15
   if(state.draft&&(advance||a==='useWeek'&&i!==state.week)){toast('Finish your open practice first.');modal.close();return}
   if(a==='complete')state.done=remove?state.done.filter(n=>n!==i):[...state.done,i]
   if(advance)state.week++
   if(a==='useWeek')state.week=i
   save();navigate(advance||a==='useWeek'?'today':'course');break
 }
 case 'finish':logSession(true);break
 case 'log':logSession(false);break
 case 'discard':if(confirm('Discard the current session?')){state.draft=null;save();navigate('today')}break
 case 'remove':if(confirm('Delete this journal entry?')){state.history.splice(i,1);save();render()}break
 case 'export':download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'acoustic-'+day()+'.json');break
 default:practiceAction(a,i)
 }
}
