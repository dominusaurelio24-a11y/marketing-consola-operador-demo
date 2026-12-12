'use strict';
const BACKEND_URL=(window.BACKEND_URL||'').replace(/\/$/,'');
let lang='es';
// Respaldo local solo si el backend demo no responde (p. ej. Pages sin BACKEND_URL).
const FALLBACK=[
 {id:'demo-01',demo:true,platform:'TikTok',format:'video corto',topic:'errores comunes',title:'3 errores al publicar (demo)',views:18400,likes:1420,comments:96,shares:210,saves:340},
 {id:'demo-02',demo:true,platform:'Instagram',format:'carrusel',topic:'tutorial paso a paso',title:'Guia en 5 pasos (demo)',views:9200,likes:810,comments:74,shares:130,saves:520},
 {id:'demo-03',demo:true,platform:'YouTube',format:'video corto',topic:'mito o verdad',title:'Mito o verdad (demo)',views:26100,likes:1980,comments:188,shares:260,saves:190},
 {id:'demo-06',demo:true,platform:'Instagram',format:'video corto',topic:'antes y despues',title:'Antes y despues (demo)',views:15800,likes:1610,comments:88,shares:174,saves:402},
 {id:'demo-09',demo:true,platform:'TikTok',format:'video corto',topic:'mito o verdad',title:'Mito rapido (demo)',views:22400,likes:1895,comments:164,shares:301,saves:255},
 {id:'demo-10',demo:true,platform:'Instagram',format:'carrusel',topic:'errores comunes',title:'Errores en carrusel (demo)',views:11100,likes:975,comments:83,shares:141,saves:468},
];
const rate=p=>p.views?Math.round((p.likes+p.comments+p.shares+p.saves)/p.views*10000)/100:0;
function bestBy(posts,key){const m={};for(const p of posts){const k=p[key];m[k]=m[k]||{name:k,views:0,inter:0};m[k].views+=p.views;m[k].inter+=p.likes+p.comments+p.shares+p.saves;}return Object.values(m).map(a=>({...a,engagementRate:Math.round(a.inter/a.views*10000)/100})).sort((a,b)=>b.engagementRate-a.engagementRate)[0];}
function localSummary(posts){const ranking=[...posts].map(p=>({...p,engagementRate:rate(p)})).sort((a,b)=>b.engagementRate-a.engagementRate);const views=posts.reduce((s,p)=>s+p.views,0);const inter=posts.reduce((s,p)=>s+p.likes+p.comments+p.shares+p.saves,0);return{ranking,totals:{count:posts.length,views,engagementRate:Math.round(inter/views*10000)/100},bestFormat:bestBy(posts,'format'),bestTopic:bestBy(posts,'topic'),bestPlatform:bestBy(posts,'platform')};}
function localProposals(s){return[{title:`${s.bestTopic.name} en ${s.bestFormat.name} para ${s.bestPlatform.name} (demo)`,hook:'Derivada de la medicion demo local de respaldo.',rationale:`Mejor tema ${s.bestTopic.engagementRate}%, formato ${s.bestFormat.engagementRate}%, plataforma ${s.bestPlatform.engagementRate}%.`,score:s.bestTopic.engagementRate}];}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(s,props,source){
  document.getElementById('status').textContent=`Fuente: ${source} · ${s.totals.count} publicaciones demo ficticias.`;
  document.getElementById('cards').innerHTML=[
    ['Vistas demo',s.totals.views.toLocaleString('es')],['Interaccion media',s.totals.engagementRate+'%'],
    ['Mejor formato',`${s.bestFormat.name} (${s.bestFormat.engagementRate}%)`],
    ['Mejor tema',`${s.bestTopic.name} (${s.bestTopic.engagementRate}%)`],
    ['Mejor plataforma',`${s.bestPlatform.name} (${s.bestPlatform.engagementRate}%)`],
  ].map(([k,v])=>`<article class="card"><span>${esc(k)}</span><strong>${esc(v)}</strong></article>`).join('');
  document.getElementById('rows').innerHTML=s.ranking.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.title)}</td><td>${esc(p.platform)}</td><td>${esc(p.format)}</td><td>${esc(p.topic)}</td><td>${p.views}</td><td>${p.likes}</td><td>${p.comments}</td><td>${p.shares}</td><td>${p.saves}</td><td>${p.engagementRate}%</td></tr>`).join('');
  document.getElementById('proposals').innerHTML=props.map(p=>`<article class="proposal"><h3>${esc(p.title)}</h3><p>${esc(p.hook||'')}</p><p>${esc(p.rationale)}</p><p><strong>Puntaje demo:</strong> ${esc(p.score)}</p></article>`).join('');
}
async function load(){
  try{
    const [m,p]=await Promise.all([fetch(BACKEND_URL+'/api/metrics'),fetch(BACKEND_URL+'/api/proposals')]);
    if(!m.ok||!p.ok) throw new Error('backend demo no disponible');
    render(await m.json(),(await p.json()).proposals,'backend demo');
  }catch{ const s=localSummary(FALLBACK); render(s,localProposals(s),'respaldo local demo'); }
}
function localAnswer(q){
  const n=q.toLowerCase();
  if(/precio|cuesta|costo|price|cost|how much/.test(n)) return 'En esta demo no hay precios reales; lo paso al operador para que confirme cualquier valor.';
  if(/tema|topic/.test(n)) return 'Temas demo: errores comunes, tutorial paso a paso, mito o verdad, antes y despues y pregunta a la audiencia.';
  if(/formato|format/.test(n)) return 'La consola demo compara formatos por tasa de interaccion; mira la tarjeta de mejor formato.';
  if(/plataforma|platform|tiktok|instagram|youtube|facebook/.test(n)) return 'La medicion demo cubre TikTok, Instagram, YouTube y Facebook con datos ficticios.';
  return 'No lo se con los datos demo disponibles; lo paso al operador para que lo confirme.';
}
async function ask(){
  const q=document.getElementById('question').value.trim();
  const box=document.getElementById('answer');
  if(!q){box.textContent='Escribe una pregunta primero.';return;}
  box.textContent='Consultando base demo...';
  try{
    const r=await fetch(BACKEND_URL+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,lang})});
    if(!r.ok) throw new Error('sin backend');
    const d=await r.json(); box.textContent=d.answer;
  }catch{ box.textContent=localAnswer(q); }
}
document.getElementById('askBtn').addEventListener('click',ask);
document.getElementById('question').addEventListener('keydown',e=>{if(e.key==='Enter')ask();});
document.getElementById('langToggle').addEventListener('click',e=>{
  lang=lang==='es'?'en':'es'; document.documentElement.lang=lang; e.target.textContent=lang==='es'?'EN':'ES';
  document.querySelectorAll('[data-es]').forEach(el=>{el.textContent=el.dataset[lang];});
});
load();
