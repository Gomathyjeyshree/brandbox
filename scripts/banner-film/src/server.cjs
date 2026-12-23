const http=require("http"),fs=require("fs"),path=require("path");const R=path.resolve(__dirname,"..");
http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split("?")[0]);if(q.method==="POST"){const p=path.join(R,"out",path.basename(path.dirname(u)),path.basename(u));fs.mkdirSync(path.dirname(p),{recursive:true});const c=[];q.on("data",d=>c.push(d)).on("end",()=>{fs.writeFileSync(p,Buffer.concat(c));s.end("ok")});return}
if(u.startsWith("/ls/")){const p=path.join(R,u.slice(4));return s.end(JSON.stringify(fs.existsSync(p)?fs.readdirSync(p):[]))}
const p=path.join(R,u);if(!p.startsWith(R)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.statusCode=404;return s.end()}
s.setHeader("Content-Type",{".html":"text/html",".js":"text/javascript",".json":"application/json",".jpg":"image/jpeg",".png":"image/png"}[path.extname(p)]||"application/octet-stream");fs.createReadStream(p).pipe(s)}).listen(8123,"127.0.0.1");
