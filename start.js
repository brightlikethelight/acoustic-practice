document.addEventListener('click',e=>{
 const el=e.target.closest('[data-go],[data-action]')
 if(!el)return
 if(el.dataset.go){navigate(el.dataset.go);return}
 const [a,i]=el.dataset.action.split(':')
 appAction(a,Number(i))
})
window.addEventListener('pagehide',()=>{pauseTimer();stopBeat();if(recording?.state==='recording')recording.stop()})
window.addEventListener('beforeunload',e=>{if(recording){e.preventDefault();e.returnValue=true}})
render()
