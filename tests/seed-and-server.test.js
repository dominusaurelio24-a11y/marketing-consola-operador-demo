'use strict';
const test=require('node:test'); const assert=require('node:assert/strict');
const fs=require('node:fs'); const path=require('node:path'); const http=require('node:http');
const {posts,DEMO_LABEL}=require('../src/seed-data');
const {createServer,MODEL}=require('../server');
const ROOT=path.join(__dirname,'..');

test('etiqueta demo presente',()=>assert.match(DEMO_LABEL,/demo/));
test('semilla con al menos 12 publicaciones',()=>assert.ok(posts.length>=12));
test('ids unicos',()=>assert.equal(new Set(posts.map(p=>p.id)).size,posts.length));
for(const p of posts){
  test(`${p.id} etiquetada demo ficticia`,()=>{
    assert.equal(p.demo,true); assert.match(p.title,/\(demo\)$/);
  });
  test(`${p.id} campos numericos no negativos`,()=>{
    for(const f of ['views','likes','comments','shares','saves']) assert.ok(Number.isFinite(p[f])&&p[f]>=0,f);
    assert.ok(p.views>0);
  });
  test(`${p.id} plataforma/formato/tema presentes`,()=>{
    assert.ok(p.platform&&p.format&&p.topic);
  });
}
test('cubre 4 plataformas demo',()=>assert.equal(new Set(posts.map(p=>p.platform)).size,4));
test('cubre varios formatos y temas',()=>{
  assert.ok(new Set(posts.map(p=>p.format)).size>=5);
  assert.ok(new Set(posts.map(p=>p.topic)).size>=5);
});

function bundleFiles(dir=ROOT){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    if(e.name==='node_modules'||e.name.endsWith('.zip')) return [];
    const full=path.join(dir,e.name);
    return e.isDirectory()?bundleFiles(full):[full];
  });
}
const files=bundleFiles();
const allText=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const forbidden=['asis','tente'].join('');
test('nombre oficial de la consola presente',()=>assert.match(allText,/Empleado digital de Marketing — consola del operador \(demo\)/));
test('termino prohibido ausente en todo el bundle',()=>assert.equal(allText.toLowerCase().includes(forbidden),false));
test('sin canal de mensajeria real en el bundle',()=>assert.equal(allText.toLowerCase().includes(['whats','app'].join('')),false));
test('sin claves tipo Google en el bundle',()=>assert.doesNotMatch(allText,/AIza[0-9A-Za-z_-]{10,}/));
test('sin testimonios en el bundle',()=>assert.equal(allText.toLowerCase().includes(['testimonio',' de '].join('')),false));
test('.env.example sin valor de clave',()=>{
  const env=fs.readFileSync(path.join(ROOT,'.env.example'),'utf8');
  assert.match(env,/^GEMINI_API_KEY=$/m);
});
test('render.yaml usa /health y clave sin sincronizar',()=>{
  const y=fs.readFileSync(path.join(ROOT,'render.yaml'),'utf8');
  assert.match(y,/healthCheckPath: \/health/); assert.match(y,/sync: false/);
});
test('modelo Gemini fijado',()=>assert.equal(MODEL,'gemini-flash-lite-latest'));
for(const rel of ['public/index.html','public/styles.css','public/app.js','src/metrics.js','src/proposals.js','src/audience.js','src/seed-data.js','server.js','README.md','LICENSE','docs/despliegue.md','docs/video-guion.md','render.yaml','.env.example']){
  test(`existe ${rel}`,()=>assert.ok(fs.existsSync(path.join(ROOT,rel))));
}

test('servidor: endpoints demo',async (t)=>{
  delete process.env.GEMINI_API_KEY;
  const server=createServer();
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>server.close());
  const base=`http://127.0.0.1:${server.address().port}`;

  const health=await (await fetch(base+'/health')).json();
  assert.deepEqual({ok:health.ok,gemini:health.gemini,model:health.model,demo:health.demo},
    {ok:true,gemini:false,model:'gemini-flash-lite-latest',demo:true});

  const metrics=await (await fetch(base+'/api/metrics')).json();
  assert.equal(metrics.demo,true); assert.equal(metrics.ranking.length,posts.length);
  assert.ok(metrics.bestFormat&&metrics.bestTopic&&metrics.bestPlatform);

  const props=await (await fetch(base+'/api/proposals')).json();
  assert.equal(props.demo,true); assert.ok(props.proposals.length>=3);
  assert.ok(props.proposals.every(p=>p.rationale&&p.evidence));

  const ask=await (await fetch(base+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'¿Que temas miden?',lang:'es'})})).json();
  assert.equal(ask.matched,true); assert.equal(ask.gemini,false);

  const price=await (await fetch(base+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'¿Cuanto cuesta?',lang:'es'})})).json();
  assert.equal(price.matched,false); assert.doesNotMatch(price.answer,/\$|\d/);

  const unknown=await (await fetch(base+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'capital de Francia',lang:'es'})})).json();
  assert.match(unknown.answer,/lo paso al operador/);

  const bad=await fetch(base+'/api/no-existe');
  assert.equal(bad.status,404);

  const home=await (await fetch(base+'/')).text();
  assert.match(home,/consola del operador \(demo\)/);
  assert.match(home,/Medicion/); assert.match(home,/Propuestas/); assert.match(home,/Preguntas de la audiencia/);

  const traversal=await new Promise((resolve,reject)=>{
    http.get({host:'127.0.0.1',port:server.address().port,path:'/%2e%2e/server.js'},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));}).on('error',reject);
  });
  assert.ok(traversal===403||traversal===404,'no debe servir archivos fuera de public/');
});
