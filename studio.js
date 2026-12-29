'use strict'
let studioSong=0,recording=null,dbPromise,urls=[],takes=[],studioToken=0
function openDb(){
 return dbPromise ||= new Promise((resolve,reject)=>{
  const req=indexedDB.open('acoustic-clips',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('takes',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
}
async function mediaStore(method,value){
 const db=await openDb()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('takes',method==='getAll'?'readonly':'readwrite')
  const req=tx.objectStore('takes')[method](value)
  tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
}
function releasePlayers(){
 studioToken++
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[];takes=[]
}
function studio(){
 const id=studioSong,s=songs[id],p=pref(id),bpm=(currentSong()===id?state.draft?.bpm:null)||state.prefs[id]?.bpm||(id===currentSong()?current().bpm:p.bpm)
 return pageTitle('Studio','Record a reference take, then sing over the same progression. Your clips stay in this browser.')+
 `<div class="columns"><div><section class="panel">
 <div class="between"><h2>Record a take</h2><small id="recTime"></small></div>
 ${selectSong(id)}<div class="row"><label>Mode<select id="mode"><option value="audio">Audio only</option><option value="video">Camera + audio</option></select></label>
 <label>Capo<input type="number" id="capo" min="0" max="12" value="${p.capo}"></label></div>
 <video id="preview" autoplay muted playsinline hidden></video>
 <div class="row">${btn('●　Record','record','primary')}<label class="outline upload">Import clip<input type="file" id="upload" accept="audio/*,video/*"></label></div>
 <p id="feedback" role="status">Frame both hands or take a close-up of the first few frets. Use headphones for the click. Recording stops at 6 minutes. Short 20–45 second clips work best for review.</p>
 </section>
 <section class="panel"><h2>Compare & review</h2><div id="players">Loading recordings…</div></section>
 </div><aside>${beatPanel(id,bpm,s.feel==='12/8'?'triplets':currentSong()===id?current().pattern:'down')}
 <section class="panel"><h2>Weekly video review</h2><ol><li>Film the fretting hand and play each string slowly for 20 seconds.</li><li>Turn toward the strumming hand for a 20-second close-up.</li><li>Frame both hands and play a 30-second loop alone.</li><li>Record the same passage with vocals. Compare the first difficult change across takes.</li></ol><p>Use the coaching prompt below a take to request feedback. You choose which media to share.</p></section>
 <section class="panel"><h2>Reference</h2><p>${esc(s.tips)}</p>${diagrams(s.chords)}${songLinks(s)}
 ${state.draft?btn('Return to practice','begin','primary'):''}</section></aside></div>`
}
function setupStudio(){
 $('#song').onchange=e=>navigate('studio',+e.target.value)
 $('#upload').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  if(!/^(audio|video)\//.test(f.type)||f.size>120*1024*1024){toast('Select an audio or video file under 120 MB.');return}
  await storeTake(f,metadata(),studioToken)
 }
 refreshTakes()
}
function metadata(){
 return {id:Date.now(),song:studioSong,capo:Math.max(0,Math.min(12,Math.round(+$('#capo').value||0))),bpm:getBpm(),pattern:$('#pattern').value}
}
async function storeTake(blob,meta,token){
 try{
  if(!blob.size)throw Error()
  await mediaStore('put',{...meta,blob})
  if(token===studioToken){$('#feedback').textContent='Saved locally. Select the take below to review it.';refreshTakes()}
 }catch{
  toast('Clip could not be saved. Check available browser storage.')
  if(blob.size)download(blob,clipName({...meta,blob}))
 }
}
function clipName(t){return 'take-'+t.id+'.'+(t.blob.type.split('/')[1]?.split(';')[0].replace('quicktime','mov')||'webm')}
function stopTracks(stream){stream?.getTracks().forEach(t=>t.stop())}
function lockStudio(lock){
 for(const el of main.querySelectorAll('#song,#mode,#upload,#capo,#pattern,#bpm,#plus,#minus,#players button,#players select'))el.disabled=lock
}
async function record(){
 const button=$('[data-action="record"]'),preview=$('#preview')
 if(recording){if(recording.state==='recording'){recording.stop();button.disabled=true}return}
 let stream,tick
 const finish=()=>{
  clearInterval(tick);stopTracks(stream);recording=null;preview.hidden=true;preview.srcObject=null
  button.textContent='●　Record';button.disabled=false;lockStudio(false);$('#recTime').textContent=''
 }
 try{
  recording={};lockStudio(true);button.disabled=true
  const camera=$('#mode').value==='video'
  $('#feedback').textContent='Waiting for microphone'+(camera?' and camera':'')+' access…'
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:camera?{width:{ideal:1280},height:{ideal:720}}:false})
  if(camera){preview.srcObject=stream;preview.hidden=false}
  const rec=recording=new MediaRecorder(stream,{videoBitsPerSecond:1600000}),meta=metadata(),chunks=[],token=studioToken
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.onstop=()=>{
   const blob=new Blob(chunks,{type:rec.mimeType||chunks[0]?.type||(camera?'video/webm':'audio/webm')})
   finish();stopBeat();storeTake(blob,meta,token)
  }
  rec.onerror=()=>{finish();toast('Recording interrupted.')}
  rec.start()
  $('#feedback').textContent='Recording locally. Play one isolated note for pitch, or 8–16 even strokes for timing.'
  button.textContent='■　Stop recording';button.disabled=false
  tick=setInterval(()=>{
   const n=Math.floor((Date.now()-meta.id)/1000)
   $('#recTime').textContent=fmt(n)
   if(n>=360&&rec.state==='recording')rec.stop()
  },250)
 }catch{
  finish();$('#feedback').textContent='Could not start recording. Check browser and Mac permissions or import a phone recording. Practice still works without camera or microphone access.'
 }
}
async function refreshTakes(){
 releasePlayers()
 const token=studioToken
 try{
  const all=await mediaStore('getAll')
  if(token!==studioToken)return
  takes=all.filter(t=>t.song===studioSong).reverse()
  const choices=takes.map((t,i)=>[i,'Take '+(takes.length-i)+' · '+new Date(t.id).toLocaleString()+' · '+t.bpm+' BPM'])
  $('#players').innerHTML=takes.length?`<label>Review<select id="take">${options(choices,0)}</select></label>
  <div id="a"></div><details><summary>Compare a second take</summary><select id="compare" aria-label="Second take">${options([['none','Select a recording'],...choices],takes.length>1?1:'none')}</select><div id="b"></div></details>
  <div id="tools"></div>`:'<p>No recordings for this song yet. Record or import a take above.</p>'
  if(takes.length){
   $('#take').onchange=()=>loadPlayer('a');$('#compare').onchange=()=>loadPlayer('b')
   loadPlayer('a');loadPlayer('b')
  }
 }catch{if(token===studioToken)$('#players').textContent='Browser storage unavailable. Use a normal browser window to save takes.'}
}
function loadPlayer(pos){
 const first=pos==='a',i=Number($(first?'#take':'#compare').value),t=takes[i],target=$('#'+pos)
 target.innerHTML=''
 if(!t)return
 const tag=t.blob.type.startsWith('video')?'video':'audio'
 const url=urls[i]||=URL.createObjectURL(t.blob)
 target.innerHTML=`<${tag} playsinline controls preload="metadata" src="${url}"></${tag}><small>Capo ${t.capo} · ${patterns[t.pattern][0]} · ${t.bpm} BPM</small>`
 if(!first)return
 const notes=state.reviews?.[t.id]||{}
 $('#tools').innerHTML=`<div class="fields"><label>Start (sec)<input id="from" min="0" type="number" step=".1" value="${notes.from||0}"></label><label>End (sec)<input id="to" type="number" min=".1" step=".1" placeholder="End" value="${notes.to||''}"></label></div>
 <div class="row">${btn('Play section','playclip','outline')}${btn('Download original','download','text')}${btn('Delete','delete','text')}</div>
 <details open><summary>Audio checks</summary>
 <p>Choose 4–20 seconds of guitar alone, one downstroke per click. Timing follows the first stroke, ignoring silence at both ends. Headphones help keep clicks out of the recording.</p>
 ${btn('Check timing','timing','outline')}
 <p>For pitch, select 1–3 seconds containing a single ringing string. Match the fingering and recorded capo.</p>
 <div class="fields"><label>Shape<select id="shape">${options(Object.keys(shapes).map(k=>[k,k]),songs[t.song].chords[0])}</select></label><label>String<select id="string"></select></label></div>
 ${btn('Check note','pitch','outline')}<p role="status" id="result"></p><div id="beatMap"></div></details>
 <label>Review notes<textarea id="review" placeholder="Mark a moment or paste feedback…">${esc(notes.text)}</textarea></label>
 <div class="row">${btn('Add timestamp','stamp','text')}${btn('Coaching prompt','prompt','outline')}</div>
 <label>Next practice focus<input id="focus" value="${esc(state.focus)}"></label>${btn('Save feedback','feedback','primary')}`
 for(const input of [$('#from'),$('#to')])input.oninput=()=>{$('#result').textContent='';$('#beatMap').replaceChildren()}
 const strings=()=>$('#string').innerHTML=options([...shapes[$('#shape').value]].flatMap((v,i)=>v==='x'?[]:[[i,(6-i)+' · fret '+v]]),-1)
 $('#shape').onchange=strings;strings()
}
function range(){
 const from=Math.max(0,+$('#from').value),to=$('#to').value?+$('#to').value:Infinity
 if(to<=from){toast('Choose an end after the start.');return}
 return {from,to}
}
async function checkAudio(t,mode){
 const segment=range(),out=$('#result')
 if(!segment)return
 $('#beatMap').replaceChildren();out.textContent='Listening locally…'
 try{
  const audio=await audioContext().decodeAudioData(await t.blob.arrayBuffer())
  if(!out.isConnected)return
  const rate=audio.sampleRate,{from,to}=segment
  const data=audio.getChannelData(0).subarray(Math.floor(from*rate),Math.floor(Math.min(to,from+30)*rate))
  if(mode==='timing'){
   const r=Analysis.timing(data,rate,t.bpm)
   if(r.ok)timingMap(r,t,from)
   out.textContent=r.ok?`${r.hits} hits · ${r.missed} missed · ${r.extra} extra. Median offset ${Math.round(r.medianMs)} ms (positive is late), typical spread ${Math.round(r.jitterMs)} ms. Tap a beat below to replay it.`:r.reason
  }else{
   const r=Analysis.pitch(data,rate),i=+$('#string').value
   const midi=[40,45,50,55,59,64][i]+Number(shapes[$('#shape').value][i])+t.capo
   const target=440*2**((midi-69)/12)
   const cents=Math.round(1200*Math.log2(r.hz/target))
   out.textContent=r.ok?`Detected ${r.hz.toFixed(1)} Hz · target ${target.toFixed(1)} Hz · ${cents} cents. ${Math.abs(cents)<=20?'Close to target.':'Check capo, tuning and fret, then repeat.'}`:r.reason
  }
  if(Math.min(audio.duration,to)-from>30)out.textContent+=' First 30 seconds only.'
 }catch{out.textContent='Cannot decode this clip. Try importing a short WAV or recording audio only.'}
}
function timingMap(r,t,from){
 const map=$('#beatMap'),player=$('#a').firstElementChild
 const step=60/t.bpm
 const max=Math.max(55,...r.offsets.map(v=>Math.abs(v)))
 map.innerHTML=`<small>Beat number · milliseconds from first-stroke grid</small>
 <div class="offsets">${r.offsets.map((n,i)=>{
  const tag=n==null?'Miss':(n>0?'+':'')+n
  return `<button type="button" data-beat="${i}" aria-label="Replay beat ${i+1}, ${n==null?'missed':tag+' milliseconds'}">
  <b>${i+1}</b><span><i class="${n==null?'missing':''}" style="left:${50+44*(n||0)/max}%"></i></span><small>${tag}</small></button>`
 }).join('')}</div><div class="between"><small>Earlier</small><small>On grid</small><small>Later</small></div>`
 map.onclick=e=>{
  const button=e.target.closest('[data-beat]')
  if(!button)return
  const i=+button.dataset.beat
  const at=from+r.firstMs/1000+i*step+(r.offsets[i]||0)/1000
  player.currentTime=Math.max(0,at-.35*step)
  player.ontimeupdate=()=>{if(player.currentTime>=at+.6*step){player.pause();player.ontimeupdate=null}}
  player.play().catch(()=>toast('Could not replay this beat.'))
 }
}
function studioAction(a){
 if(a==='record'){record();return}
 if(!$('#take')||recording)return
 const t=takes[+$('#take').value],player=$('#a').firstElementChild
 if(a==='download')download(t.blob,clipName(t))
 if(a==='delete'&&confirm('Delete this local recording and its notes?')){
  mediaStore('delete',t.id).then(()=>{if(state.reviews)delete state.reviews[t.id];save();if(page==='studio')refreshTakes()}).catch(()=>toast('Could not delete clip.'))
 }
 if(a==='stamp')$('#review').value+=`\n[${fmt(Math.floor(player.currentTime))}] `
 if(a==='playclip'){
  const r=range();if(!r)return
  player.currentTime=r.from;player.ontimeupdate=()=>{if(player.currentTime>=r.to){player.pause();player.ontimeupdate=null}}
  player.play().catch(()=>toast('Could not play this section.'))
 }
 if(a==='timing'||a==='pitch')checkAudio(t,a)
 if(a==='feedback'||a==='prompt'){
  const r=range();if(!r)return
  state.reviews||={}
  state.reviews[t.id]={from:r.from,to:isFinite(r.to)?r.to:null,text:$('#review').value}
  state.focus=$('#focus').value;save()
  if(a==='feedback'){toast('Feedback saved');return}
  const s=songs[t.song]
  const contextNotes=[$('#review').value&&'My notes · '+$('#review').value,state.focus&&'Focus · '+state.focus,$('#result').textContent&&'Local estimate · '+$('#result').textContent.replace(' Tap a beat below to replay it.','')].filter(Boolean).join('\n')
  const prompt=`Coach me as a returning acoustic player using a steel-string guitar. I’m playing ${s.title} by ${s.artist}, capo ${t.capo}. Expected shapes: ${s.chords.join(', ')}. Drill target: ${t.bpm} BPM, ${patterns[t.pattern].join(' · ')}. Review ${r.from}s to ${isFinite(r.to)?r.to+'s':'the end'}. ${contextNotes} ${[...main.querySelectorAll('[data-beat]')].map(b=>b.getAttribute('aria-label').replace('Replay beat','Beat')).join(', ')}
Identify timestamped observations for chord clarity, fretting, rhythmic consistency, strumming, dynamics and any singing coordination. Separate visible or audible evidence from guesses. State what you cannot verify. Give up to three priorities, one short exercise and a retest for each. Compare with any previous take I attach.`
  dialog('Coaching prompt',`<p>Copy this text and attach your chosen recording in a compatible chat. Nothing is sent automatically. Download original includes the entire clip.</p><textarea id="prompt" rows="10" readonly>${esc(prompt)}</textarea><button class="primary" id="copy">Copy prompt</button>`)
  $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(prompt);$('#copy').textContent='Copied'}catch{$('#prompt').select();$('#copy').textContent='Press ⌘C'}}
 }
}
