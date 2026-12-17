// Waldarena NAS-Server: liefert das Spiel aus und ersetzt Claudes Datenbank + Mehrspieler-Raum.
const http=require('http'),fs=require('fs'),path=require('path');const {WebSocketServer}=require('ws');
const PORT=+process.env.PORT||8080,DATA=process.env.DATA_DIR||path.join(__dirname,'data'),PUB=path.join(__dirname,'public');
fs.mkdirSync(DATA,{recursive:true});const DBF=path.join(DATA,'db.json');
let db={};try{db=JSON.parse(fs.readFileSync(DBF,'utf8'))}catch(e){db={}}
let saveT=null;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{const tmp=DBF+'.tmp';fs.writeFile(tmp,JSON.stringify(db),e=>{if(!e)fs.rename(tmp,DBF,()=>{})})},500)}
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function deepMerge(a,b){const o=isObj(a)?Object.assign({},a):{};for(const k in b){o[k]=isObj(b[k])&&isObj(o[k])?deepMerge(o[k],b[k]):b[k]}return o}
function split(p){const s=String(p).split('/').filter(Boolean);if(s.length<2)return null;return{coll:s.slice(0,-1).join('/'),id:s[s.length-1]}}
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent((req.url||'/').split('?')[0]);if(u==='/')u='/index.html';const f=path.join(PUB,path.normalize(u).replace(/^(\.\.[\/\\])+/,''));if(!f.startsWith(PUB)){res.writeHead(403);return res.end()}fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end('Nicht gefunden')}res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(d)})});
const wss=new WebSocketServer({server,path:'/ws'});let nextId=1;const clients=new Map();
function snap(coll){const c=db[coll]||{};return Object.keys(c).map(id=>[id,c[id]])}
function pushColl(coll){for(const [ws,cl] of clients)for(const [sid,c] of cl.subs)if(c===coll)send(ws,{t:'snap',id:sid,docs:snap(coll)})}
function send(ws,m){if(ws.readyState===1)ws.send(JSON.stringify(m))}
function peers(){return [...clients.values()].map(c=>({peer:c.peer,presence:c.presence}))}
let peerT=null;function pushPeers(){if(peerT)return;peerT=setTimeout(()=>{peerT=null;const p=peers();for(const [ws] of clients)send(ws,{t:'peers',peers:p})},50)}
wss.on('connection',ws=>{const cl={peer:'p'+(nextId++).toString(36)+Math.random().toString(36).slice(2,6),presence:null,subs:new Map()};clients.set(ws,cl);send(ws,{t:'hello',peer:cl.peer});pushPeers();
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}
  if(m.t==='sub'){cl.subs.set(m.id,String(m.coll));send(ws,{t:'snap',id:m.id,docs:snap(String(m.coll))})}
  else if(m.t==='unsub')cl.subs.delete(m.id);
  else if(m.t==='get'){send(ws,{t:'res',rid:m.rid,ok:true,docs:snap(String(m.coll))})}
  else if(m.t==='getdoc'){const s=split(m.path);send(ws,{t:'res',rid:m.rid,ok:true,doc:s&&db[s.coll]?db[s.coll][s.id]:undefined})}
  else if(m.t==='set'||m.t==='update'||m.t==='del'){const s=split(m.path);if(!s){send(ws,{t:'res',rid:m.rid,ok:false});return}const c=db[s.coll]=db[s.coll]||{};
   if(m.t==='set')c[s.id]=m.data;else if(m.t==='update'){if(!(s.id in c)){send(ws,{t:'res',rid:m.rid,ok:false,code:'not_found'});return}c[s.id]=deepMerge(c[s.id],m.data||{})}else delete c[s.id];save();send(ws,{t:'res',rid:m.rid,ok:true});pushColl(s.coll)}
  else if(m.t==='pres'){cl.presence=m.data;pushPeers()}
  else if(m.t==='emit'){for(const [o] of clients)send(o,{t:'msg',topic:String(m.topic),data:m.data,peer:cl.peer,self:o===ws})}});
 ws.on('close',()=>{clients.delete(ws);pushPeers()})});
server.listen(PORT,()=>console.log('Waldarena läuft auf Port '+PORT));
