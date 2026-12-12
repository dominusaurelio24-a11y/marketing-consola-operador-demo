'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {posts}=require('./src/seed-data');
const {summarize}=require('./src/metrics');
const {proposals}=require('./src/proposals');
const {answer,isPriceQuestion}=require('./src/audience');
const MODEL='gemini-flash-lite-latest';
const PUBLIC_DIR=path.join(__dirname,'public');
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
function sendJson(res,status,obj){ const body=JSON.stringify(obj); res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); res.end(body); }
async function geminiAnswer(question,rule){
  const key=process.env.GEMINI_API_KEY;
  if(!key||isPriceQuestion(question)) return null;
  try{
    const url=`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
    const prompt=`Eres la consola del operador de Marketing en modo demo ficticia. Responde breve en el idioma de la pregunta, solo con esta base demo: ${rule.answer} Si la base no alcanza, di que lo pasas al operador. Nunca inventes precios, enlaces, testimonios ni datos reales. Pregunta: ${question}`;
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
    if(!r.ok) return null;
    const data=await r.json();
    const text=data&&data.candidates&&data.candidates[0]&&data.candidates[0].content&&data.candidates[0].content.parts&&data.candidates[0].content.parts.map(p=>p.text||'').join('').trim();
    return text||null;
  }catch{ return null; }
}
function readBody(req){ return new Promise((resolve)=>{ let b=''; req.on('data',c=>{b+=c; if(b.length>65536) req.destroy();}); req.on('end',()=>resolve(b)); req.on('error',()=>resolve('')); }); }
function createServer(){
  return http.createServer(async (req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(req.method==='OPTIONS'){ sendJson(res,204,{}); return; }
    if(url.pathname==='/health'){ sendJson(res,200,{ok:true,gemini:Boolean(process.env.GEMINI_API_KEY),model:MODEL,demo:true}); return; }
    if(url.pathname==='/api/metrics'&&req.method==='GET'){ sendJson(res,200,summarize(posts)); return; }
    if(url.pathname==='/api/proposals'&&req.method==='GET'){ sendJson(res,200,{demo:true,label:'demo ficticia',proposals:proposals(posts)}); return; }
    if(url.pathname==='/api/ask'&&req.method==='POST'){
      let payload={}; try{ payload=JSON.parse(await readBody(req)||'{}'); }catch{ payload={}; }
      const question=String(payload.question||'');
      const rule=answer(question,payload.lang);
      const ai=rule.matched?await geminiAnswer(question,rule):null;
      sendJson(res,200,{...rule,answer:ai||rule.answer,source:ai?'gemini-con-base-demo':rule.source,gemini:Boolean(ai),model:MODEL});
      return;
    }
    if(url.pathname.startsWith('/api/')){ sendJson(res,404,{ok:false,error:'ruta no encontrada',demo:true}); return; }
    const rel=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\/+/,'');
    const file=path.normalize(path.join(PUBLIC_DIR,rel));
    if(!file.startsWith(PUBLIC_DIR)){ res.writeHead(403); res.end('Forbidden'); return; }
    fs.readFile(file,(err,data)=>{
      if(err){ res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}); res.end('No encontrado'); return; }
      res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'application/octet-stream'}); res.end(data);
    });
  });
}
if(require.main===module){
  const port=Number(process.env.PORT||3000);
  createServer().listen(port,()=>console.log(`Consola del operador (demo) en http://localhost:${port}`));
}
module.exports={createServer,MODEL};
