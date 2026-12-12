'use strict';
const test=require('node:test'); const assert=require('node:assert/strict');
const {posts}=require('../src/seed-data');
const {proposals}=require('../src/proposals');
const {summarize}=require('../src/metrics');
const props=proposals(posts);
const formats=new Set(posts.map(p=>p.format)), topics=new Set(posts.map(p=>p.topic)), platforms=new Set(posts.map(p=>p.platform));

test('genera 6 propuestas por defecto',()=>assert.equal(props.length,6));
test('respeta el limite pedido',()=>assert.equal(proposals(posts,3).length,3));
test('sin datos no propone nada',()=>assert.deepEqual(proposals([]),[]));
test('propuestas ordenadas por puntaje descendente',()=>{
  for(let i=1;i<props.length;i++) assert.ok(props[i-1].score>=props[i].score);
});
test('la primera usa el mejor formato o tema medido',()=>{
  const s=summarize(posts);
  assert.ok(props[0].format===s.bestFormat.name||props[0].topic===s.bestTopic.name);
});
for(const p of props){
  test(`${p.id} marcada demo`,()=>assert.equal(p.demo,true));
  test(`${p.id} titulo etiquetado demo`,()=>assert.match(p.title,/\(demo\)$/));
  test(`${p.id} formato existe en la medicion`,()=>assert.ok(formats.has(p.format)));
  test(`${p.id} tema existe en la medicion`,()=>assert.ok(topics.has(p.topic)));
  test(`${p.id} plataforma existe en la medicion`,()=>assert.ok(platforms.has(p.platform)));
  test(`${p.id} puntaje es promedio de tasas de evidencia`,()=>{
    const avg=Math.round(((p.evidence.formatRate+p.evidence.topicRate+p.evidence.platformRate)/3)*100)/100;
    assert.equal(p.score,avg);
  });
  test(`${p.id} razon cita la medicion demo y porcentajes`,()=>{
    assert.match(p.rationale,/medicion demo/); assert.match(p.rationale,/%/);
  });
  test(`${p.id} gancho no vacio y sin precios`,()=>{
    assert.ok(p.hook.length>20); assert.doesNotMatch(p.hook,/\$|USD|precio/i);
  });
  test(`${p.id} evidencia con conteos positivos`,()=>{
    assert.ok(p.evidence.formatCount>0&&p.evidence.topicCount>0&&p.evidence.platformCount>0);
  });
}
test('deriva de los datos: cambiar la semilla cambia la propuesta',()=>{
  const fake=[{id:'x',demo:true,platform:'RedX',format:'formatoX',topic:'temaX',title:'x (demo)',views:100,likes:50,comments:0,shares:0,saves:0}];
  const p=proposals(fake,1)[0];
  assert.equal(p.format,'formatoX'); assert.equal(p.topic,'temaX'); assert.equal(p.platform,'RedX');
});
