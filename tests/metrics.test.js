'use strict';
const test=require('node:test'); const assert=require('node:assert/strict');
const {posts}=require('../src/seed-data');
const m=require('../src/metrics');

const rateCases=[
 [{views:100,likes:10,comments:0,shares:0,saves:0},10],
 [{views:200,likes:10,comments:5,shares:3,saves:2},10],
 [{views:1000,likes:50,comments:10,shares:5,saves:5},7],
 [{views:0,likes:50,comments:10,shares:5,saves:5},0],
 [{views:50,likes:0,comments:0,shares:0,saves:0},0],
 [{views:400,likes:20,comments:20,shares:20,saves:20},20],
 [{views:800,likes:16,comments:8,shares:8,saves:8},5],
 [{views:300,likes:9,comments:3,shares:0,saves:0},4],
 [{views:10000,likes:123,comments:45,shares:67,saves:89},3.24],
 [{views:7,likes:1,comments:0,shares:0,saves:0},100/7],
 [{views:-5,likes:10,comments:0,shares:0,saves:0},0],
 [{views:'100',likes:'5',comments:0,shares:0,saves:0},5],
 [{},0],
 [{views:1000,likes:-10,comments:0,shares:0,saves:0},0],
 [{views:250,likes:25,comments:25,shares:0,saves:0},20],
];
rateCases.forEach(([post,expected],i)=>test(`engagementRate caso ${i+1}`,()=>{
  assert.ok(Math.abs(m.engagementRate(post)-expected)<1e-9);
}));

const interCases=[
 [{likes:1,comments:2,shares:3,saves:4},10],[{},0],[{likes:5},5],
 [{likes:0,comments:0,shares:0,saves:0},0],[{likes:'3',comments:'4'},7],
 [{likes:-2,comments:5},5],[{likes:100,comments:20,shares:5,saves:1},126],
 [{saves:9},9],[{shares:8},8],[{comments:7},7],
];
interCases.forEach(([post,expected],i)=>test(`interactions caso ${i+1}`,()=>assert.equal(m.interactions(post),expected)));

for(const p of posts){
  test(`withMetrics ${p.id} tasa coherente`,()=>{
    const w=m.withMetrics(p);
    assert.equal(w.interactions,p.likes+p.comments+p.shares+p.saves);
    assert.equal(w.engagementRate,m.round2(w.interactions/p.views*100));
  });
}
test('ranking ordena por tasa descendente',()=>{
  const r=m.ranking(posts);
  for(let i=1;i<r.length;i++) assert.ok(r[i-1].engagementRate>=r[i].engagementRate);
});
test('ranking conserva todas las publicaciones',()=>assert.equal(m.ranking(posts).length,posts.length));
test('ranking no muta la entrada',()=>{const before=posts.map(p=>p.id);m.ranking(posts);assert.deepEqual(posts.map(p=>p.id),before);});
test('ranking vacio',()=>assert.deepEqual(m.ranking([]),[]));
test('ranking desempata por interacciones',()=>{
  const r=m.ranking([{id:'a',views:100,likes:10,comments:0,shares:0,saves:0},{id:'b',views:200,likes:20,comments:0,shares:0,saves:0}]);
  assert.equal(r[0].id,'b');
});

for(const key of ['platform','format','topic']){
  test(`aggregate ${key} suma conteos`,()=>{
    assert.equal(m.aggregate(posts,key).reduce((s,a)=>s+a.count,0),posts.length);
  });
  test(`aggregate ${key} suma vistas`,()=>{
    assert.equal(m.aggregate(posts,key).reduce((s,a)=>s+a.views,0),posts.reduce((s,p)=>s+p.views,0));
  });
  test(`aggregate ${key} ordenado por tasa`,()=>{
    const a=m.aggregate(posts,key);
    for(let i=1;i<a.length;i++) assert.ok(a[i-1].engagementRate>=a[i].engagementRate);
  });
  test(`best ${key} es el primero del agregado`,()=>assert.equal(m.best(posts,key).name,m.aggregate(posts,key)[0].name));
  for(const a of m.aggregate(posts,key)){
    test(`aggregate ${key}=${a.name} tasa = interacciones/vistas`,()=>{
      assert.equal(a.engagementRate,m.round2(a.interactions/a.views*100));
    });
  }
}
test('best vacio es null',()=>assert.equal(m.best([],'platform'),null));

const t=m.totals(posts);
for(const field of ['views','likes','comments','shares','saves']){
  test(`totals.${field} suma la semilla`,()=>assert.equal(t[field],posts.reduce((s,p)=>s+p[field],0)));
}
test('totals.count',()=>assert.equal(t.count,posts.length));
test('totals.engagementRate coherente',()=>assert.equal(t.engagementRate,m.round2(t.interactions/t.views*100)));
test('totals vacio',()=>assert.deepEqual(m.totals([]),{count:0,views:0,likes:0,comments:0,shares:0,saves:0,interactions:0,engagementRate:0,avgViews:0}));

const s=m.summarize(posts);
test('summarize marca demo',()=>{assert.equal(s.demo,true);assert.match(s.label,/demo/);});
test('summarize topPost es el primero del ranking',()=>assert.equal(s.topPost.id,s.ranking[0].id));
test('summarize bottomPost es el ultimo del ranking',()=>assert.equal(s.bottomPost.id,s.ranking[s.ranking.length-1].id));
test('summarize mejores presentes',()=>{assert.ok(s.bestPlatform&&s.bestFormat&&s.bestTopic);});
test('summarize vacio no rompe',()=>{const e=m.summarize([]);assert.equal(e.topPost,null);assert.equal(e.bestFormat,null);});
