'use strict'
const patterns={
 down:['Quarter notes','↓ · ↓ · ↓ · ↓ ·'],
 pop:['Pop strum','↓ · ↓ ↑ · ↑ ↓ ↑'],
 eighths:['Eighth notes','↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑'],
 pick4:['Simple picking','P i m a'],
 pick8:['Flowing picking','P i m i a i m i'],
 triplets:['12/8 ballad','↓ · · ↓ · · ↓ · · ↓ · ·']
}
let ctx,beatInterval,beatToken=0,timer,lastTick,changeStart,changeTimer
const audioContext=()=>ctx||(ctx=new AudioContext())
function beatPanel(id,tempo,pattern,pair){
 const seq=pair||songs[id].loop
 return `<section class="panel"><div class="between"><h2>Metronome</h2><button id="clicker" class="outline">${icon('play')} Start click</button></div>
 <div class="row beatControls"><button id="minus" aria-label="Reduce BPM by five">−</button><label><input id="bpm" type="number" min="30" max="220" value="${tempo}"> BPM</label><button id="plus" aria-label="Increase BPM by five">+</button>
 <select id="pattern" aria-label="Pattern">${options(Object.entries(patterns).map(([k,[v]])=>[k,v]),pattern)}</select></div>
 <div class="beatChords">${seq.map(x=>`<b>${x}</b>`).join('')}</div><div id="pulses"></div>
 <small id="beatHelp"></small></section>`
}
function drawPattern(){
 const pat=$('#pattern').value,marks=patterns[pat][1].split(' '),n=marks.length/4
 $('#pulses').innerHTML=marks.map((x,i)=>`<div><small>${i%n===0?1+i/n:n===2?'&':i%n===1?'la':'li'}</small><b>${x}</b></div>`).join('')
 $('#beatHelp').textContent='One chord per bar for this drill. '+(pat.startsWith('pick')?'P = bass, i = string 3, m = 2, a = 1.':'Keep moving through each silent dot.')
}
function stopBeat(){
 beatToken++;clearInterval(beatInterval);beatInterval=null
 if($('#clicker')){
  $('#clicker').innerHTML=icon('play')+' Start click'
  main.querySelectorAll('.lit').forEach(x=>x.classList.remove('lit'))
 }
}
async function startBeat(){
 stopBeat()
 const token=beatToken
 try{
  const ac=audioContext()
  await ac.resume()
  if(token!==beatToken)return
  const nodes=[...main.querySelectorAll('#pulses div')],chords=[...main.querySelectorAll('.beatChords b')]
  const sub=nodes.length/4
  let when=ac.currentTime+.07,tick=0
  const schedule=()=>{
   if(when<ac.currentTime)when=ac.currentTime+.04
   while(when<ac.currentTime+.12){
    const index=tick%nodes.length,bar=Math.floor(tick/nodes.length)%chords.length
    if(index%sub===0){
     const o=ac.createOscillator(),g=ac.createGain()
     o.frequency.value=index?790:1180
     g.gain.setValueAtTime(.19,when);g.gain.exponentialRampToValueAtTime(.0001,when+.047)
     o.connect(g).connect(ac.destination);o.start(when);o.stop(when+.05)
    }
    setTimeout(()=>{
     if(beatToken!==token)return
     nodes.forEach((x,i)=>x.classList.toggle('lit',i===index))
     chords.forEach((x,i)=>x.classList.toggle('lit',i===bar))
    },(when-ac.currentTime)*1000)
    tick++;when+=60/(getBpm()*sub)
   }
  }
  schedule();beatInterval=setInterval(schedule,30)
  $('#clicker').textContent='Stop click'
 }catch{stopBeat();toast('Audio unavailable. Check browser audio settings.')}
}
const getBpm=()=>Math.min(220,Math.max(30,Math.round(Number($('#bpm').value)||60)))
function setupBeat(){
 drawPattern()
 $('#clicker').onclick=()=>beatInterval?stopBeat():startBeat()
 $('#pattern').onchange=()=>{drawPattern();if(beatInterval)startBeat()}
 const update=n=>{
   $('#bpm').value=getBpm()+n;$('#bpm').value=getBpm()
   if(page==='practice'){state.draft.bpm=getBpm();save()}
 }
 $('#bpm').onchange=()=>update(0);$('#minus').onclick=()=>update(-5);$('#plus').onclick=()=>update(5)
 if($('#notes'))$('#notes').oninput=e=>{state.draft.notes=e.target.value;save()}
 if($('#score'))$('#score').onchange=e=>{state.draft.count=e.target.value;save()}
}
const steps=d=>d.quick?[0,1,4]:[0,1,2,3,4,5]
const duration=d=>60*(d.quick?(d.i===4?3:1):times[d.i])
function practice(){
 const d=state.draft,w=current(),s=songs[currentSong()],i=d.i,seq=steps(d)
 const title=taskTitles()[i]
 return `<div class="heading">${btn(icon('back')+' Today','home','ghost')}${btn('Finish & log','finish','outline')}</div>
 <div class="columns">
 <div><section class="panel timer">
 <div class="eyebrow">${d.quick?'Quick practice':'Week '+(state.week+1)} · Step ${seq.indexOf(i)+1} of ${seq.length}</div>
 <h1>${esc(title)}</h1><p>${esc(w.tasks[i])}</p>
 ${i===0?link('https://guitartuna.com/online-guitar-tuner','Open GuitarTuna','tune'):''}
 <div id="time">${fmt(d.left)}</div><progress max="${duration(d)}" value="${duration(d)-d.left}"></progress>
 <div class="row">${btn('Resume','toggle','primary')}${btn('Done '+icon('arrow'),'next','outline')}${btn('Reset timer','reset','text')}</div>
 ${i===1?`<div class="row">${btn('1-minute test','test','outline')}<label>Clean changes <input id="score" type="number" min="0" max="300" value="${esc(d.count)}"></label></div>`:''}
 ${i===5?`<label>Reflection<textarea id="notes" placeholder="What changed since last time?">${esc(d.notes)}</textarea></label>`:''}
 </section>${beatPanel(currentSong(),d.bpm,w.pattern,i===1?w.pair:null)}
 </div><aside><section class="panel"><h2>Practice material</h2>${songLine(currentSong())}
 <p>${s.tips}</p><strong>My capo · ${pref(currentSong()).capo}</strong>
 ${diagrams(i===1?w.pair:s.chords)}${songLinks(s)}
 <div class="row"><button class="outline" data-go="studio">${icon('mic')} Open studio</button></div>
 </section><section class="panel"><h2>Watch & learn</h2>${lessonList(w)}</section></aside></div>`
}
function showTime(){
 const d=state.draft
 $('#time').textContent=fmt(d.left);$('progress').value=duration(d)-d.left
 $('[data-action="toggle"]').textContent=timer?'Pause':d.left?'Resume':'Repeat step'
}
function pauseTimer(){
 clearInterval(timer);timer=null
 clearInterval(changeTimer);changeTimer=null
 if(page==='practice'&&state.draft&&$('#time')){
  if($('[data-action="test"]'))$('[data-action="test"]').textContent='1-minute test'
  showTime();save()
 }
}
function startTimer(){
 const d=state.draft
 if(!d.left){d.left=duration(d);d.completed=d.completed.filter(x=>x!==d.i)}
 lastTick=Date.now()
 timer=setInterval(()=>{
   const elapsed=Math.floor((Date.now()-lastTick)/1000)
   if(elapsed<=0)return
   lastTick+=elapsed*1000
   d.elapsed+=Math.min(d.left,elapsed);d.left=Math.max(0,d.left-elapsed)
   showTime();save()
   if(!d.left){
    pauseTimer();stopBeat()
    toast('Time’s up. Choose Done or repeat this step.')
   }
 },180)
 showTime()
}
function practiceAction(a,i){
 let d=state.draft
 function go(n){
  pauseTimer()
  if(n!==d.i){d.i=n;d.left=duration(d)}
  save();navigate('practice');startTimer()
 }
 switch(a){
 case 'home':navigate('today');break
 case 'begin':case 'quick':case 'step':
  if(!d){
   d=state.draft={i:0,quick:a==='quick',elapsed:0,completed:[],bpm:state.prefs[currentSong()]?.bpm||current().bpm}
   d.left=duration(d)
  }
  if(a==='step'&&!steps(d).includes(i))d.quick=false
  go(a==='step'?i:d.i);break
 case 'toggle':timer?pauseTimer():startTimer();break
 case 'reset':pauseTimer();d.left=duration(d);showTime();save();break
 case 'next':{
   pauseTimer();stopBeat()
   if(!d.completed.includes(d.i))d.completed.push(d.i)
   save()
   const n=steps(d).find(x=>x>d.i&&!d.completed.includes(x))??steps(d).find(x=>!d.completed.includes(x))
   if(n===undefined)logSession(true);else go(n)
   break
 }
 case 'test':{
  if(changeTimer)return
  if(d.left<60){pauseTimer();d.left=60}
  if(!timer)startTimer()
  changeStart=Date.now()
  const el=$('[data-action="test"]');el.textContent='60 s'
  changeTimer=setInterval(()=>{
   const n=60-Math.floor((Date.now()-changeStart)/1000)
   el.textContent=n+' s'
   if(n<=0){clearInterval(changeTimer);changeTimer=null;el.textContent='Repeat test';toast('Enter your clean change count.')}
  },200)
  break
 }
 default:studioAction(a,i)
 }
}
