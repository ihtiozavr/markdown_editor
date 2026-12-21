const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf','.md':'text/markdown'}
http.createServer((req,res)=>{
 let file
 try{file=path.resolve(__dirname,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))}catch{return res.writeHead(400).end()}
 if(file===__dirname)file+='/index.html'
 const type=types[path.extname(file)]
 if(!file.startsWith(__dirname+'/')||!type)return res.writeHead(404).end()
 fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type}).end(data))
}).listen(5177,'127.0.0.1')
