'use strict';
function num(v){ const n=Number(v); return Number.isFinite(n)&&n>0?n:0; }
function interactions(p){ return num(p.likes)+num(p.comments)+num(p.shares)+num(p.saves); }
function engagementRate(p){ const v=num(p.views); return v===0?0:(interactions(p)/v)*100; }
function round2(n){ return Math.round(n*100)/100; }
function withMetrics(p){ return {...p, interactions:interactions(p), engagementRate:round2(engagementRate(p))}; }
function ranking(posts){ return [...posts].map(withMetrics).sort((a,b)=> b.engagementRate-a.engagementRate || b.interactions-a.interactions || b.views-a.views || String(a.id).localeCompare(String(b.id))); }
function aggregate(posts,key){
  const map=new Map();
  for(const p of posts){
    const k=p[key]||'sin dato';
    if(!map.has(k)) map.set(k,{name:k,count:0,views:0,likes:0,comments:0,shares:0,saves:0,interactions:0});
    const a=map.get(k); a.count++; a.views+=num(p.views); a.likes+=num(p.likes); a.comments+=num(p.comments); a.shares+=num(p.shares); a.saves+=num(p.saves); a.interactions+=interactions(p);
  }
  return [...map.values()].map(a=>({...a, engagementRate:a.views?round2(a.interactions/a.views*100):0, avgViews:round2(a.views/a.count)}))
    .sort((a,b)=>b.engagementRate-a.engagementRate||b.views-a.views||a.name.localeCompare(b.name));
}
function best(posts,key){ const a=aggregate(posts,key); return a.length?a[0]:null; }
function totals(posts){
  const t={count:posts.length,views:0,likes:0,comments:0,shares:0,saves:0,interactions:0};
  for(const p of posts){ t.views+=num(p.views); t.likes+=num(p.likes); t.comments+=num(p.comments); t.shares+=num(p.shares); t.saves+=num(p.saves); t.interactions+=interactions(p); }
  t.engagementRate=t.views?round2(t.interactions/t.views*100):0;
  t.avgViews=t.count?round2(t.views/t.count):0;
  return t;
}
function summarize(posts){
  const ranked=ranking(posts);
  return {
    demo:true, label:'demo ficticia', totals:totals(posts), ranking:ranked,
    byPlatform:aggregate(posts,'platform'), byFormat:aggregate(posts,'format'), byTopic:aggregate(posts,'topic'),
    bestPlatform:best(posts,'platform'), bestFormat:best(posts,'format'), bestTopic:best(posts,'topic'),
    topPost:ranked[0]||null, bottomPost:ranked[ranked.length-1]||null,
  };
}
module.exports={interactions,engagementRate,withMetrics,ranking,aggregate,best,totals,summarize,round2};
