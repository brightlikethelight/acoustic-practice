const http = require('node:http'), fs = require('node:fs'), path = require('node:path')
const files = ['index.html','pick.svg','landscape.svg','style.css','course.js','analysis.js','app.js','practice.js','studio.js','start.js']
const types = {html:'text/html',js:'text/javascript',svg:'image/svg+xml',css:'text/css'}
http.createServer((req,res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html'
  if(req.headers.host!=='127.0.0.1:48917' || !files.includes(name)) return res.writeHead(404).end()
  fs.readFile(path.join(__dirname,name),(err,data)=>{
    if(err) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-cache','Content-Security-Policy':"default-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"}).end(data)
  })
}).listen(48917,'127.0.0.1',()=>console.log("Acoustic Practice is running on http://127.0.0.1:48917/  •  Press Control-C to stop."))
