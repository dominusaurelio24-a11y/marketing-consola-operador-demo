'use strict';
const {summarize,aggregate}=require('./metrics');
function proposals(posts, limit=6){
  if(!posts.length) return [];
  const s=summarize(posts);
  const formats=s.byFormat, topics=s.byTopic, platforms=s.byPlatform;
  const out=[];
  const combos=[
    [formats[0],topics[0],platforms[0]],
    [formats[0],topics[1]||topics[0],platforms[1]||platforms[0]],
    [formats[1]||formats[0],topics[0],platforms[0]],
    [formats[1]||formats[0],topics[1]||topics[0],platforms[2]||platforms[0]],
    [formats[2]||formats[0],topics[2]||topics[0],platforms[1]||platforms[0]],
    [formats[0],topics[2]||topics[0],platforms[2]||platforms[0]],
  ];
  const hooks=[
    (t)=>`Empieza con el error mas caro de ${t} y muestra la correccion en los primeros segundos.`,
    (t)=>`Abre con una pregunta directa sobre ${t} e invita a responder en comentarios.`,
    (t)=>`Muestra el antes y el despues de ${t} sin rodeos.`,
    (t)=>`Enumera tres pasos guardables sobre ${t}.`,
    (t)=>`Desmiente un mito frecuente sobre ${t} con un ejemplo demo.`,
    (t)=>`Cierra ${t} con una lista breve para guardar y compartir.`,
  ];
  combos.slice(0,limit).forEach(([f,t,p],i)=>{
    const score=Math.round(((f.engagementRate+t.engagementRate+p.engagementRate)/3)*100)/100;
    out.push({
      id:`propuesta-demo-${i+1}`, demo:true,
      title:`${t.name} en ${f.name} para ${p.name} (demo)`,
      format:f.name, topic:t.name, platform:p.name, hook:hooks[i%hooks.length](t.name),
      score,
      rationale:`Derivada de la medicion demo: formato ${f.name} ${f.engagementRate}% de interaccion, tema ${t.name} ${t.engagementRate}% y plataforma ${p.name} ${p.engagementRate}% (promedio ${score}%).`,
      evidence:{formatRate:f.engagementRate,topicRate:t.engagementRate,platformRate:p.engagementRate,formatCount:f.count,topicCount:t.count,platformCount:p.count},
    });
  });
  return out.sort((a,b)=>b.score-a.score);
}
module.exports={proposals};
