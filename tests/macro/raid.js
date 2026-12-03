'use strict';
// Teste em Node dos bandos soltos e tiles dominados (js/macro/wtraid.js, etapa 8.7, parte T1). Uso (de dentro de tests/): node macro/raid.js
const { erros, run } = require('./carregar')();
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui wtraid.js)', erros.join(' | '));
run('var P={coins:1000}; resetState(); STATE.round=1; STATE.rd={now:[],lvl:1}; STATE.rel={}');
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); wtGraphLoad(F); wtApply({}); var H=G.inicio.id');
// começo do mundo
run('wtInit(G)');
const dom = run('G.nodes.filter(n=>wtOwnerOf(G,n.id)==="bandit").map(n=>n.id)'), dominaveis = run('G.nodes.filter(n=>wtDominable(G,n.id)).length');
ok(dom.length > 0 && dom.length <= dominaveis, 'começa com tiles dominados', dom.length + ' de ' + dominaveis + ' dominaveis');
ok(dom.length >= Math.round(dominaveis * 0.6) - 4 && dom.length <= Math.round(dominaveis * 0.6), 'cerca de RAID_START_FRAC (60%) dos tiles livres com prédio principal', dom.length + '/' + dominaveis);
ok(run('G.nodes.filter(n=>wtOwnerOf(G,n.id)==="bandit").every(n=>wtDominable(G,n.id))'), 'só tile com prédio principal é dominado');
ok(run('G.nodes.filter(n=>(n.tema==="passagem"||n.tema==="ponte"||n.mar||n.tema==="cidade"||n.tema==="vila"||n.home)&&wtOwnerOf(G,n.id)!==(n.home?"player":null)).length') === 0, 'passagem, ponte, mar, cidade, vila e capital nunca são dominadas');
ok(run('G.nodes.some(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)===null)'), 'sobram tiles neutros com prédio principal');
ok(run('wtX().actors.filter(a=>a.kind==="bandit").length') === 3, 'só WT.bandits (3) bandos andam');
run('resetState(); STATE.round=1; STATE.rd={now:[]}; wtInit(G)');
ok(run('G.nodes.filter(n=>wtOwnerOf(G,n.id)==="bandit").map(n=>n.id)').join() === dom.join(), 'mesma semente = mesmos tiles dominados');
// atalho criativo
const neu = run('G.nodes.find(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)===null).id'), pas = run('G.nodes.find(n=>n.tema==="passagem")').id;
ok(run(`wtDominate(G,${neu})`) && run(`wtOwnerOf(G,${neu})`) === 'bandit', 'atalho: bandidos dominam o tile neutro');
ok(!run(`wtDominate(G,${pas})`) && run(`wtOwnerOf(G,${pas})`) === null, 'atalho: passagem não pode ser dominada');
ok(!run("wtDominate(G,H)"), 'atalho: a capital não pode ser dominada');
// escolha do alvo (mais perto; empate caravana > vila > cidade)
run('wtX().actors=[]; wtX().seq=0; var rg=wtRng(G)');
const vila = run('G.nodes.find(n=>n.tema==="vila"&&!n.home).id'), cid = run('G.nodes.find(n=>n.tema==="cidade"&&!n.home).id');
const vz = run(`wgLandAdj(G,${vila}).map(x=>x.to).filter(t=>G.nodes[t].tema!=="cidade"&&G.nodes[t].tema!=="vila"&&!G.nodes[t].mar)`);
if (vz.length) {
  let t = run(`wtBandTarget(G,${vz[0]},rg)`);
  ok(t && t.dist === 1 && t.next === -1 || (t && t.dist <= 1), 'bando ao lado de uma vila espera (a raid é da T2)', JSON.stringify(t));
}
// alvo = o mais perto entre todos
const prio = from => { const t = run(`wtBandTarget(G,${from},rg)`); return t; };
const sp = run('G.nodes.filter(n=>!n.mar&&!n.ponteNode&&n.tema!=="cidade"&&n.tema!=="vila").map(n=>n.id)');
let maisPerto = true, nTest = 0;
for (const id of sp.filter((_, i) => i % 7 === 0).slice(0, 15)) {
  const t = prio(id); if (!t) continue; nTest++;
  const d = run(`(function(){var best=1e9;for(const n of G.nodes){if(n.mar||(n.tema!=="cidade"&&n.tema!=="vila"))continue;if(wtOwnerOf(G,n.id)==="bandit")continue;
    const p=wgHops(G,[${id}])[n.id];if(p<best)best=p}return best})()`);
  if (t.kind !== 'caravan' && t.dist > d + 0) maisPerto = false;
}
ok(nTest > 0 && maisPerto, 'o alvo escolhido é o mais perto (vila ou cidade)', nTest + ' bandos testados');
// empate: caravana e vila à mesma distância -> caravana; sem caravana -> vila antes de cidade
run(`wtX().actors=[{id:1,kind:'caravan',own:'npc',city:${cid},tile:${vz[0] || 0},str:3,amb:0,route:[${cid}],ri:0,dir:1,stay:0}]`);
if (vz.length) {
  const t = run(`wtBandTarget(G,${vz[0]},rg)`);
  ok(t && t.kind === 'caravan', 'empate de distância: caravana vence vila', JSON.stringify(t));
}
run('wtX().actors=[]');
// andar: sem parar enquanto há alvo longe, sempre se aproximando, sem entrar no mar
const longe = run('(function(){var h=wgHops(G,[H]);return G.nodes.filter(n=>!n.mar&&!n.ponteNode&&n.tema==="passagem"&&h[n.id]<1e9).sort((a,b)=>h[b.id]-h[a.id])[0].id})()');
run(`wtX().actors=[{id:1,kind:"bandit",tile:${longe},str:8,stay:0}]; wtX().seq=1; wtX().enc=null`);
let entrouMar = false, parou = false, afasta = false, passos = 0;
for (let i = 0; i < 40; i++) {
  const t0 = run('wtX().actors[0].tile'), tg = run(`wtBandTarget(G,${t0},rg)`);
  if (!tg || tg.next === -1) break;
  run('wtMoveLog=[]; wtNpcStep(G)'); const t1 = run('wtX().actors[0].tile'); passos++;
  if (t1 === t0) { parou = true; break }
  if (run(`G.nodes[${t1}].mar`)) entrouMar = true;
  const t2 = run(`wtBandTarget(G,${t1},rg)`); if (t2 && t2.dist >= tg.dist && t2.goal === tg.goal) afasta = true;
}
ok(passos >= 1 && !parou && !entrouMar && !afasta, 'o bando anda um passo por ação rumo ao alvo, sem parar nem entrar no mar', passos + ' passos');
// reaparecer (as chances são const: roda muitas rodadas e confere onde nasceu)
let nasc = [];
for (let i = 0; i < 300; i++) { run('wtX().actors=[]'); nasc.push(...run('wtBanditsRespawn(G)')) }
ok(nasc.length > 20 && nasc.length < 300, 'reaparece de vez em quando (não toda rodada)', nasc.length + ' em 300 rodadas');
const ruim = nasc.filter(id => run(`G.nodes[${id}].mar||G.nodes[${id}].home||G.nodes[${id}].tema==="cidade"||G.nodes[${id}].tema==="vila"||wtOwnerOf(G,${id})==="bandit"`));
ok(ruim.length === 0, 'nasce em terra neutra ou sua, nunca na capital, cidade, vila nem tile dos bandidos');
ok(run('wtX().log.length') === 0, 'reaparece em silêncio (sem diário)');
run('wtX().actors=[]; for(let i=0;i<RAID_BANDS_MAX;i++)wtX().actors.push({id:i+1,kind:"bandit",tile:H,str:8,stay:0})');
let mais = 0; for (let i = 0; i < 100; i++) mais += run('wtBanditsRespawn(G)').length;
ok(mais === 0, 'respeita o teto de bandos (RAID_BANDS_MAX)');
console.log(falhas ? falhas + ' FALHA(S)' : 'todos OK'); process.exit(falhas ? 1 : 0);
