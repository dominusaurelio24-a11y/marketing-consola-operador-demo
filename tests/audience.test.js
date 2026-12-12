'use strict';
const test=require('node:test'); const assert=require('node:assert/strict');
const a=require('../src/audience');

const faqCases=[
 ['¿Cual es el horario de publicacion?','horario'],
 ['¿Que temas miden en la consola?','temas'],
 ['¿Que formato funciona mejor?','formato'],
 ['¿En que plataforma publican?','plataforma'],
 ['¿Guardar cuenta como interaccion?','guardar'],
 ['¿Como responden los comentarios?','comentarios'],
 ['¿Son datos reales o demo?','datos'],
 ['¿Como es el contacto con el operador?','contacto'],
 ['¿Que propuesta de contenido sigue?','propuesta'],
 ['¿Como calculan la medicion?','medicion'],
];
for(const [q,id] of faqCases){
  test(`FAQ ES responde ${id}`,()=>{const r=a.answer(q,'es');assert.equal(r.matched,true);assert.equal(r.id,id);assert.equal(r.source,'faq-demo');});
  test(`FAQ EN responde ${id}`,()=>{const r=a.answer(q,'en');assert.equal(r.matched,true);assert.equal(r.id,id);assert.equal(r.lang,'en');assert.ok(r.answer.length>20);});
}
test('cada entrada FAQ tiene ES y EN',()=>{for(const e of a.faq){assert.ok(e.es.length>20&&e.en.length>20&&e.keywords.length>=3);}});
test('detectLang ingles',()=>assert.equal(a.detectLang('What topics do you post?'),'en'));
test('detectLang espanol',()=>assert.equal(a.detectLang('¿Que temas publican?'),'es'));
test('normalize quita acentos y mayusculas',()=>assert.equal(a.normalize('  MEDICIÓN Ágil '),'medicion agil'));
test('pregunta con acentos igual empareja',()=>assert.equal(a.answer('¿Cuál es la medición?','es').id,'medicion'));

const priceQs=['¿Cuanto cuesta?','¿Cual es el precio?','precio del servicio','¿Que tarifa cobran?','how much does it cost?','what is the price?','cost of the service','¿cuanto vale esto?','precios por favor','price list please'];
for(const q of priceQs){
  test(`sin inventar precio: ${q}`,()=>{
    const r=a.answer(q);
    assert.equal(r.matched,false);
    assert.doesNotMatch(r.answer,/\$|USD|EUR|\d/);
    assert.match(r.answer,/operador|operator/);
  });
}
const unknownQs=['¿Cual es la capital de Francia?','receta de pasta con tomate','¿quien gano el partido ayer?','cuentame un chiste','¿que tiempo hara manana?','traduce esta frase al aleman','¿cuantos kilometros hay a la luna?','historia del imperio romano','¿como se hace pan casero?','resultado de la loteria'];
for(const q of unknownQs){
  test(`fallback limpio: ${q}`,()=>{
    const r=a.answer(q,'es');
    assert.equal(r.matched,false); assert.equal(r.answer,a.FALLBACK_ES); assert.match(r.answer,/lo paso al operador/);
  });
}
test('fallback EN',()=>assert.equal(a.answer('who won the game yesterday','en').answer,a.FALLBACK_EN));
test('pregunta vacia cae al fallback',()=>assert.equal(a.answer('','es').answer,a.FALLBACK_ES));
test('pregunta solo espacios cae al fallback',()=>assert.equal(a.answer('   ','es').matched,false));
test('ninguna respuesta FAQ contiene precios ni moneda',()=>{
  for(const e of a.faq){assert.doesNotMatch(e.es+' '+e.en,/\$|USD|EUR/);}
});
test('isPriceQuestion detecta y descarta',()=>{
  assert.equal(a.isPriceQuestion('¿cuanto cuesta?'),true);
  assert.equal(a.isPriceQuestion('¿que temas miden?'),false);
});
