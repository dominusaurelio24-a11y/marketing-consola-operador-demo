'use strict';
const FALLBACK_ES='No lo se con los datos demo disponibles; lo paso al operador para que lo confirme.';
const FALLBACK_EN='I do not know from the available demo data; I will pass it to the operator to confirm.';
const PRICE_ES='En esta demo no hay precios reales ni tarifas publicadas; lo paso al operador para que confirme cualquier valor antes de responder.';
const PRICE_EN='This demo has no real prices or published rates; I will pass it to the operator to confirm any amount before replying.';
const faq=[
 {id:'horario', keywords:['horario','hora','cuando publican','schedule','when do you post','posting time'], es:'En la demo, el operador revisa la consola en horario laboral y programa segun la medicion; no hay un horario real publicado aqui.', en:'In the demo, the operator reviews the console during working hours and schedules from the measurement; no real schedule is published here.'},
 {id:'temas', keywords:['tema','temas','topic','topics','de que hablan','what do you post'], es:'Los temas demo medidos incluyen errores comunes, tutorial paso a paso, mito o verdad, antes y despues y pregunta a la audiencia.', en:'Demo topics measured include common mistakes, step-by-step tutorials, myth or truth, before and after, and audience questions.'},
 {id:'formato', keywords:['formato','format','video corto','carrusel','short video','carousel'], es:'La consola demo compara video corto, carrusel, video largo, historia y otros formatos por tasa de interaccion.', en:'The demo console compares short video, carousel, long video, story, and other formats by engagement rate.'},
 {id:'plataforma', keywords:['plataforma','platform','tiktok','instagram','youtube','facebook','red social','social network'], es:'La medicion demo cubre TikTok, Instagram, YouTube y Facebook con datos ficticios etiquetados como demo.', en:'The demo measurement covers TikTok, Instagram, YouTube, and Facebook with fictional data labeled as demo.'},
 {id:'guardar', keywords:['guardar','guardado','saves','save','compartir','share','shares'], es:'Guardar y compartir cuentan como interacciones en la tasa demo, junto con me gusta y comentarios.', en:'Saves and shares count as interactions in the demo rate, together with likes and comments.'},
 {id:'comentarios', keywords:['comentario','comentarios','comment','comments','responder','reply'], es:'Las preguntas de la audiencia se responden solo desde esta base demo; lo que no este aqui pasa al operador.', en:'Audience questions are answered only from this demo base; anything not covered here goes to the operator.'},
 {id:'datos', keywords:['datos reales','real data','ficticio','fictional','demo','ejemplo','example'], es:'Todos los datos de esta consola son ficticios y estan etiquetados como demo; no son resultados de una cuenta real.', en:'All data in this console is fictional and labeled as demo; it is not results from a real account.'},
 {id:'contacto', keywords:['contacto','contact','hablar con','talk to','operador','operator','persona','human'], es:'En esta demo no hay contacto real publicado; el operador confirma el canal oficial antes de responder.', en:'This demo publishes no real contact channel; the operator confirms the official channel before replying.'},
 {id:'propuesta', keywords:['propuesta','propuestas','idea','ideas','proposal','proposals','que publicar','what to post'], es:'Las propuestas demo se derivan del mejor formato, tema y plataforma medidos, con la razon y la evidencia de cada una.', en:'Demo proposals are derived from the best measured format, topic, and platform, with rationale and evidence for each.'},
 {id:'medicion', keywords:['medicion','miden','engagement','interaccion','tasa','measure','measurement','rate'], es:'La tasa demo es (me gusta + comentarios + compartidos + guardados) dividido entre vistas, por cien.', en:'The demo rate is (likes + comments + shares + saves) divided by views, times one hundred.'},
];
function normalize(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
function detectLang(q){ const n=normalize(q); return /\b(what|when|how|where|price|cost|schedule|topic|format|platform|please|the|do you)\b/.test(n)?'en':'es'; }
function isPriceQuestion(q){ return /\b(precio|precios|cuesta|costo|cost|price|tarifa|rate card|cuanto vale|how much)\b/.test(normalize(q)); }
function answer(question, lang){
  const language=lang||detectLang(question);
  const q=normalize(question);
  if(!q) return {demo:true, matched:false, id:null, lang:language, answer:language==='en'?FALLBACK_EN:FALLBACK_ES, source:'fallback'};
  if(isPriceQuestion(q)) return {demo:true, matched:false, id:'precio-sin-dato', lang:language, answer:language==='en'?PRICE_EN:PRICE_ES, source:'sin-precio-demo'};
  let best=null,bestScore=0;
  for(const entry of faq){
    let score=0;
    for(const kw of entry.keywords){ if(q.includes(normalize(kw))) score+=kw.includes(' ')?2:1; }
    if(score>bestScore){bestScore=score;best=entry;}
  }
  if(!best) return {demo:true, matched:false, id:null, lang:language, answer:language==='en'?FALLBACK_EN:FALLBACK_ES, source:'fallback'};
  return {demo:true, matched:true, id:best.id, lang:language, answer:language==='en'?best.en:best.es, source:'faq-demo', score:bestScore};
}
module.exports={faq,answer,normalize,detectLang,isPriceQuestion,FALLBACK_ES,FALLBACK_EN,PRICE_ES,PRICE_EN};
