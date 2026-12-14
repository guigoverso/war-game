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
ok(dom.length >= Math.round(dominaveis * 0.5) - 4 && dom.length <= Math.round(dominaveis * 0.5), 'cerca de RAID_START_FRAC (50%) dos tiles livres com prédio principal', dom.length + '/' + dominaveis);
ok(run('G.nodes.filter(n=>wtOwnerOf(G,n.id)==="bandit").every(n=>wtDominable(G,n.id))'), 'só tile com prédio principal é dominado');
ok(run('G.nodes.filter(n=>(n.tema==="ponte"||n.mar||n.tema==="cidade"||n.tema==="vila"||n.home)&&wtOwnerOf(G,n.id)!==(n.home?"player":null)).length') === 0, 'ponte, mar, cidade, vila e capital nunca são dominadas');
ok(run('G.nodes.some(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)===null)'), 'sobram tiles neutros com prédio principal');
ok(run('wtX().actors.filter(a=>a.kind==="bandit").length') === 3, 'só WT.bandits (3) bandos andam');
run('resetState(); STATE.round=1; STATE.rd={now:[]}; wtInit(G)');
ok(run('G.nodes.filter(n=>wtOwnerOf(G,n.id)==="bandit").map(n=>n.id)').join() === dom.join(), 'mesma semente = mesmos tiles dominados');
// atalho criativo
const neu = run('G.nodes.find(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)===null).id'), pas = run('G.nodes.find(n=>n.tema==="ponte")').id;
ok(run(`wtDominate(G,${neu})`) && run(`wtOwnerOf(G,${neu})`) === 'bandit', 'atalho: bandidos dominam o tile neutro');
ok(!run(`wtDominate(G,${pas})`) && run(`wtOwnerOf(G,${pas})`) === null, 'atalho: ponte não pode ser dominada');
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
const longe = run('(function(){var h=wgHops(G,[H]);return G.nodes.filter(n=>!n.mar&&!n.ponteNode&&n.tema!=="cidade"&&n.tema!=="vila"&&wtOwnerOf(G,n.id)!=="bandit"&&h[n.id]<1e9).sort((a,b)=>h[b.id]-h[a.id]).find(n=>{var t=wtBandTarget(G,n.id,rg);return t&&t.next!==-1&&t.dist>=2})})()').id;   // o mais longe que ainda tem alvo a andar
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
// ---------- T2: raids, saque, humor e aviso ----------
run('resetState(); STATE.round=2; STATE.rd={now:[],lvl:1,shared:{store:new Array(24).fill(null),vault:0}}; STATE.rel={}; wtApply({}); wtInit(G,true); wtX().actors=[]; wtX().log=[]; STATE.rd.shared.store[0]={id:"tora",n:100}');
const rg2 = 'var rg2=wtRng(G)'; run(rg2);
ok(run('RAID_SIZE[0]') === 20 && run('RAID_SIZE[1]') === 50 && run('RAID_ARRIVE.join()') === '3,5' && run('RAID_STAY.join()') === '2,3', 'modificadores de raid (20-50, chega 3-5, fica 2-3)');
const capital = run('H'), cidN = run('G.nodes.find(n=>n.tema==="cidade"&&!n.home).id');
// nascimento: tamanho, distância e chegada
let tam = true, dist = true, chega = true, st = [];
for (let i = 0; i < 25; i++) {
  run('wtX().actors=[]'); const a = run(`wtRaidSpawn(G,H,rg2)`); if (!a) { dist = false; continue }
  if (a.str < 20 || a.str > 50) tam = false;
  let n = 0; while (run(`wtX().actors[0].tile`) !== capital && n < 9) { run('wtMoveLog=[]; wtNpcStep(G)'); n++ }
  if (n < 3 || n > 5) chega = false; st.push(n);
}
ok(tam, 'raid nasce com 20 a 50 bandidos'); ok(dist && chega, 'chega ao alvo em 3 a 5 ações (um tile por ação)', st.join());
// permanência 2 a 3 e saque
run('wtX().actors=[]; wtX().log=[]; Ledger.set?0:0; P.coins=1000; wtX().seq=0'); run('wtRaidSpawn(G,H,rg2)');
let steps = 0; while (run('wtX().actors[0]&&wtX().actors[0].raid.st')==='march' && steps < 9) { run('wtNpcStep(G)'); steps++ }
ok(run('wtX().actors[0].raid.warn') === 1 && run('wtRaidAlerts().length') === 1, 'o aviso único aparece na chegada', '');
run('wtX().actors[0].raid.warn=2'); let fica = 0;
while (run('wtX().actors.length') && fica < 9) { run('wtNpcStep(G)'); fica++ }
ok(fica >= 2 && fica <= 3, 'fica de 2 a 3 ações no alvo e então conclui', fica + '');
ok(run('wtRaidAlerts().length') === 0, 'as ações seguintes não repetem o aviso');
const ouro = run('P.coins'); ok(ouro < 1000 && ouro >= 700 && ouro >= Math.floor(1000 * 0.7) - 1 && ouro <= 850, 'saque tira de 15% a 30% do ouro', '1000 -> ' + ouro);
const resto = run('STATE.rd.shared.store[0].n'); ok(resto >= 70 && resto <= 85, 'e de 15% a 30% do armazém', '100 -> ' + resto);
ok(run('wtFireOn(H)') && run('wtMood(G,H)') === -2, 'cidade em chamas e humor -2 (sem batalhão)', run('wtMood(G,H)'));
ok(run('wtX().log.some(t=>t.includes("foi saqueada"))'), 'o relatório traz o saque');
// ouro zero ou negativo
for (const g of [0, -50]) { run(`P.coins=${g}; wtX().actors=[]; wtRaidSpawn(G,H,rg2); wtX().actors[0].raid.st="siege"; wtX().actors[0].raid.left=1; wtX().actors[0].tile=H; wtNpcStep(G)`); ok(run('P.coins') === g, 'ouro ' + g + ': o saque não retira nada'); }
// fogo baixa em 2 rodadas
run('wtFireSet(H)'); run('wtFireTick()'); const f1 = run('wtFireOn(H)'); run('wtFireTick()'); ok(f1 && !run('wtFireOn(H)'), 'chamas duram 2 rodadas');
// humor: limites e capital
run('tileSt(wtKey(H)).humor=0'); run('wtMoodShift(G,H,-9)'); ok(run('wtMood(G,H)') === -3, 'capital para em -3');
run('wtMoodShift(G,H,9)'); ok(run('wtMood(G,H)') === 1, 'humor máximo 1');
run(`tileSt(wtKey(${cidN})).humor=-3`); run(`wtMoodShift(G,${cidN},-1)`); ok(run(`wtMood(G,${cidN})`) === -4, 'outra cidade em -3 saqueada vai a -4');
run(`wtMoodShift(G,${cidN},-5)`); ok(run(`wtMood(G,${cidN})`) === -4, 'nunca abaixo de -4');
// humor com defesa tentada (-1) e vitória (+1)
run('tileSt(wtKey(H)).humor=0; wtX().actors=[]; wtX().log=[]; var ra=wtRaidSpawn(G,H,rg2); ra.raid.def=true; wtRaidResolve(G,ra,rg2)'); ok(run('wtMood(G,H)') === -1, 'saque com defesa tentada: -1');
run('tileSt(wtKey(H)).humor=0'); run('wtRaidAfterFight(G,{layout:"defesa",tile:H},{raid:{goal:H,st:"siege"}},true)'); ok(run('wtMood(G,H)') === 1, 'vencer a Defesa: +1');
run('tileSt(wtKey(H)).humor=0'); run('wtRaidAfterFight(G,{layout:"campo",tile:H},{raid:{goal:H,st:"siege"}},true)'); ok(run('wtMood(G,H)') === 0, 'vencer o Choque: humor igual');
// vila e tile mudam de dono
const vl = run('G.nodes.find(n=>n.tema==="vila"&&!n.home&&wtRaidRing(G,n.id,3).length).id'); run(`wtAnnex(G,${vl},"player"); wtX().log=[]; STATE.tiles["w${vl}"]&&0`);
run(`var rv=wtRaidSpawn(G,${vl},rg2); wtRaidResolve(G,rv,rg2)`); ok(run(`wtOwnerOf(G,${vl})`) === 'bandit' && run('wtX().log[0].includes("caiu")'), 'vila sua cai aos bandidos, com texto');
const tl = run('G.nodes.find(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)===null).id'); run(`wtAnnex(G,${tl},"player"); wtX().log=[]; var rt=wtRaidSpawn(G,${tl},rg2); wtRaidResolve(G,rt,rg2)`);
ok(run(`wtOwnerOf(G,${tl})`) === 'bandit' && run('wtX().log[0].includes("dominaram")'), 'tile seu passa aos bandidos, com texto');
ok(run(`wtMood(G,${vl})`) === 0 && run(`wtMood(G,${tl})`) === 0, 'vila e tile não mexem no humor');
// cidade NPC: só chamas
run(`P.coins=500; wtX().log=[]; var rn=wtRaidSpawn(G,${cidN},rg2); wtRaidResolve(G,rn,rg2)`);
ok(run('P.coins') === 500 && run(`wtFireOn(${cidN})`) && run('wtX().log.length') === 0, 'cidade NPC: só chamas, sem perdas nem texto');
// bando solto ao lado de vila/cidade vira raid
run('wtX().actors=[]; wtX().seq=0; wtX().enc=null');
const vz2 = run(`wgLandAdj(G,${cidN}).map(x=>x.to).filter(t=>G.nodes[t].tema!=="cidade"&&G.nodes[t].tema!=="vila"&&!G.nodes[t].mar&&!wtTollTile(G,t))`);
if (vz2.length) { run(`wtX().actors=[{id:1,kind:"bandit",tile:${vz2[0]},str:9,stay:0}]; wtX().seq=1; wtNpcStep(G)`); ok(run('!!wtX().actors[0].raid') && run('wtX().actors[0].str') === 9, 'bando solto que chega a cidade vira raid com a força que tem'); }
// fuga da Defesa: a raid vence na hora
run('wtX().actors=[]; wtX().log=[]; tileSt(wtKey(H)).humor=0; P.coins=1000; var rf=wtRaidSpawn(G,H,rg2); rf.tile=H; rf.raid.st="siege"; rf.raid.left=2');
run('var bF=batCreate("player",wtKey(H),{soldier:10},{},1); wtX().enc={actor:rf.id,bat:bF.id,tile:H,mover:"npc",layout:"defesa",n:30,pend:false}; wtX().turn="commander"; wtX().inTile=H');
const fr = run('wtBattleEnd(G,false,2,3,true)'); ok(fr.fuga && run('wtX().actors.length') === 0 && run('wtMood(G,H)') === -1 && run('P.coins') < 1000, 'fugir da Defesa: a raid vence, humor -1, saque');
// política e cancelamento
run('wtX().actors=[]'); const pid = run('wtRaidPolicy(G,H)'); ok(pid > 0 && run('wtX().actors.length') === 1, 'a política cria a raid'); ok(run(`wtRaidCancel(${pid})`) && run('wtX().actors.length') === 0, 'pagar o tributo cancela a raid');
// raids não contam no teto dos bandos soltos
run('wtX().actors=[]; for(let i=0;i<RAID_BANDS_MAX;i++)wtX().actors.push({id:i+1,kind:"bandit",tile:H,str:8,stay:0,raid:{goal:H,st:"march"}})'); let n2 = 0; for (let i = 0; i < 200; i++) n2 += run('wtBanditsRespawn(G)').length;
ok(n2 > 0, 'raids não ocupam o teto de bandos soltos');
// sorteio calmo
run('wtX().actors=[]; wtX().calm=true'); let roll = 0; for (let i = 0; i < 50; i++) if (run('wtRaidRoll(G)')) roll++; ok(roll === 0, 'cenário calmo não sorteia raid');
run('wtX().calm=false'); roll = 0; for (let i = 0; i < 60; i++) { run('wtX().actors=[]'); if (run('wtRaidRoll(G)')) roll++ } ok(roll > 5 && roll < 40, 'sorteio de raid por rodada (~35%)', roll + '/60');
// retomada do tile (T3): dono muda ao vencer, fuga só pausa, POI de saída automático, secundários intactos
run('wtX().actors=[]; wtX().enc=null; wtX().log=[]');
const rt3 = run('G.nodes.find(n=>wtDominable(G,n.id)&&wtOwnerOf(G,n.id)!=="player").id'); run(`wtDominate(G,${rt3}); tileSt(wtKey(${rt3})).raidOf="player"; STATE.bat.list=[]; var bR=batCreate("player",wtKey(${rt3}),{soldier:12},{},1)`);
ok(run(`wtRetakeOk(G,${rt3})`), 'retomada possível: tile dos bandidos com soldados seus');
ok(!run(`(function(){var k=bR.sold;bR.sold={};var r=wtRetakeOk(G,${rt3});bR.sold=k;return r})()`), 'batalhão sem soldados no tile: sem retomada');
ok(!run(`wtRetakeEnd(G,${rt3},false,3)`) && run(`wtOwnerOf(G,${rt3})`) === 'bandit' && run('batTotal(bR)') === 9 && run('wtX().log.length') === 0, 'fuga só pausa: tile dos bandidos, perdem-se os mortos, sem texto');
ok(run(`wtRetakeEnd(G,${rt3},true,2)`) && run(`wtOwnerOf(G,${rt3})`) === 'player' && run('batTotal(bR)') === 7 && run('wtX().log[0].includes("reconquistado")'), 'vencer (tile seu tomado por raid): tile seu na hora, baixas e texto de reconquista');
ok(!run(`wtRetakeOk(G,${rt3})`), 'tile retomado não começa outro Ataque');
const ps = '[{cx:0,cz:50,owner:"bandit"},{cx:0,cz:20,owner:"bandit"},{cx:0,cz:300,owner:"player"}]';
let ex = run(`wtRetakeExit(${ps},0,0,160)`); ok(ex && ex.auto && ex.poi.cz === 20, 'sem POI seu perto: o dos bandidos mais perto vira o de saída (auto)', JSON.stringify(ex));
ex = run(`wtRetakeExit(${ps}.concat([{cx:0,cz:90,owner:"player"}]),0,0,160)`); ok(ex && !ex.auto && ex.poi.cz === 90, 'POI seu ao alcance: os soldados saem dele');
ok(run('wtRetakeExit([],0,0,160)') === null, 'sem POI nenhum: saem de onde o comandante está');
const sec = run(`(function(){var L=${ps};wtRetakeExit(L,0,0,160);return L.filter(p=>p.owner==="bandit").length})()`);
ok(sec === 2, 'escolher o POI de saída não mexe nos secundários (quem o toma é o tile)');
console.log(falhas ? falhas + ' FALHA(S)' : 'todos OK'); process.exit(falhas ? 1 : 0);
