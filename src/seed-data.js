'use strict';
// Datos ficticios de demostracion. No corresponden a cuentas, personas ni resultados reales.
const DEMO_LABEL = 'demo ficticia';
const posts = [
  { id:'demo-01', demo:true, platform:'TikTok', format:'video corto', topic:'errores comunes', title:'3 errores al publicar (demo)', views:18400, likes:1420, comments:96, shares:210, saves:340, publishedAt:'2026-11-03' },
  { id:'demo-02', demo:true, platform:'Instagram', format:'carrusel', topic:'tutorial paso a paso', title:'Guia en 5 pasos (demo)', views:9200, likes:810, comments:74, shares:130, saves:520, publishedAt:'2026-11-05' },
  { id:'demo-03', demo:true, platform:'YouTube', format:'video corto', topic:'mito o verdad', title:'Mito o verdad (demo)', views:26100, likes:1980, comments:188, shares:260, saves:190, publishedAt:'2026-11-07' },
  { id:'demo-04', demo:true, platform:'Facebook', format:'texto con imagen', topic:'pregunta a la audiencia', title:'Pregunta abierta (demo)', views:5400, likes:310, comments:142, shares:48, saves:22, publishedAt:'2026-11-09' },
  { id:'demo-05', demo:true, platform:'TikTok', format:'tutorial en vivo', topic:'tutorial paso a paso', title:'Tutorial en vivo (demo)', views:12700, likes:940, comments:231, shares:118, saves:286, publishedAt:'2026-11-11' },
  { id:'demo-06', demo:true, platform:'Instagram', format:'video corto', topic:'antes y despues', title:'Antes y despues (demo)', views:15800, likes:1610, comments:88, shares:174, saves:402, publishedAt:'2026-11-13' },
  { id:'demo-07', demo:true, platform:'YouTube', format:'video largo', topic:'tutorial paso a paso', title:'Tutorial completo (demo)', views:8800, likes:620, comments:97, shares:84, saves:310, publishedAt:'2026-11-15' },
  { id:'demo-08', demo:true, platform:'Facebook', format:'video corto', topic:'errores comunes', title:'Error frecuente (demo)', views:7300, likes:455, comments:61, shares:92, saves:74, publishedAt:'2026-11-17' },
  { id:'demo-09', demo:true, platform:'TikTok', format:'video corto', topic:'mito o verdad', title:'Mito rapido (demo)', views:22400, likes:1895, comments:164, shares:301, saves:255, publishedAt:'2026-11-19' },
  { id:'demo-10', demo:true, platform:'Instagram', format:'carrusel', topic:'errores comunes', title:'Errores en carrusel (demo)', views:11100, likes:975, comments:83, shares:141, saves:468, publishedAt:'2026-11-21' },
  { id:'demo-11', demo:true, platform:'YouTube', format:'video corto', topic:'antes y despues', title:'Cambio en 30 segundos (demo)', views:19700, likes:1544, comments:119, shares:228, saves:301, publishedAt:'2026-11-23' },
  { id:'demo-12', demo:true, platform:'Facebook', format:'carrusel', topic:'tutorial paso a paso', title:'Pasos guardables (demo)', views:6900, likes:402, comments:57, shares:76, saves:198, publishedAt:'2026-11-25' },
  { id:'demo-13', demo:true, platform:'TikTok', format:'pregunta y respuesta', topic:'pregunta a la audiencia', title:'Respuestas breves (demo)', views:14300, likes:1022, comments:318, shares:97, saves:143, publishedAt:'2026-11-27' },
  { id:'demo-14', demo:true, platform:'Instagram', format:'historia', topic:'detras de camaras', title:'Detras de camaras (demo)', views:4800, likes:286, comments:34, shares:19, saves:11, publishedAt:'2026-11-29' },
  { id:'demo-15', demo:true, platform:'YouTube', format:'video largo', topic:'detras de camaras', title:'Proceso completo (demo)', views:6100, likes:388, comments:72, shares:41, saves:96, publishedAt:'2026-12-01' },
  { id:'demo-16', demo:true, platform:'Facebook', format:'texto con imagen', topic:'mito o verdad', title:'Mito explicado (demo)', views:5900, likes:344, comments:118, shares:67, saves:45, publishedAt:'2026-12-03' },
];
module.exports = { DEMO_LABEL, posts };
