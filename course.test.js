// Run node course.test.js to check local data integrity without network access.
const assert = require('node:assert/strict')
global.window=global
require('./course.js')
const {weeks,songs,resources,shapes}=course
assert.equal(weeks.length,16)
assert.equal(songs.length,11)
const links=new Set()
function url(value){
  const u=new URL(value)
  assert.equal(u.protocol,'https:')
  if(u.searchParams.has('v'))assert.match(u.searchParams.get('v'),/^[\w-]{11}$/)
  links.add(value)
}
function shape(name){assert.match(shapes[name],/^[0-4x]{6}$/,name)}
for(const [i,w] of weeks.entries()){
  assert.equal(w.tasks.length,6)
  assert.ok(w.title&&w.goal&&w.test&&w.tasks.every(Boolean))
  assert.ok(['down','pop','eighths','pick4','pick8','triplets'].includes(w.pattern))
  assert.ok(w.bpm>=30&&w.bpm<=220)
  assert.equal(w.pair.length,2)
  w.pair.forEach(shape)
  assert.ok(w.lessons.length)
  for(const [title,href] of w.lessons){assert.ok(title);url(href)}
  assert.ok(songs[Math.floor(i/2)])
}
for(const s of songs){
  assert.ok(s.title&&s.artist&&s.tips)
  assert.equal(s.loop.length,4)
  assert.ok(Number.isInteger(s.capo))
  s.chords.forEach(shape)
  s.loop.forEach(shape)
  url(s.chart)
  if(s.video)url(s.video)
}
resources.forEach(([,title,u])=>{assert.ok(title);url(u)})
console.log(weeks.length+' weeks, '+songs.length+' songs, '+links.size+' unique links checked for formatting.')
