'use strict';
// Teste em Node da mini-facção local e da troca dos POIs de bandidos (js/macro/minifac.js, feature 17 T3). Uso (de dentro de tests/): node macro/minifac.js
const { erros, run } = require('./carregar')();
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui minifac.js)', erros.join(' | '));
run('var P={coins:1000}; resetState(); STATE.round=1; STATE.rd={now:[],lvl:1}; STATE.rel={}');
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); wtGraphLoad(F); wtApply({}); wtInit(G)');
const terra = run('G.nodes.filter(mfLand).map(n=>n.id)');
ok(terra.length > 20, 'há tiles de terra com mini-facção', String(terra.length));
ok(run('G.nodes.filter(mfLand).every(n=>mfOf(G,n.id))'), 'todo tile de terra (fora cidade, vila e capital) tem ficha');
ok(run('G.nodes.filter(n=>!mfLand(n)).every(n=>mfOf(G,n.id)===null)'), 'mar, cidade e capital não têm (a vila tem desde a T4)');
const nomes = run('G.nodes.filter(mfLand).map(n=>mfInfo(G,n.id).nome)'), bandos = run('G.nodes.filter(mfLand).map(n=>mfInfo(G,n.id).band)');
ok(new Set(nomes).size === nomes.length && new Set(bandos).size === bandos.length, 'nomes de mini-facção e de bando não se repetem no mundo');
const pers = run('G.nodes.filter(mfLand).map(n=>mfOf(G,n.id).pers)'), reqs = run('G.nodes.filter(mfLand).map(n=>mfOf(G,n.id).req)');
ok(pers.every(p => ['ind', 'mer', 'hos'].includes(p)) && new Set(pers).size === 3, 'três personalidades sorteadas', JSON.stringify([...new Set(pers)]));
ok(reqs.every(r => ['luta', 'tributo', 'favores'].includes(r)), 'requisito válido');
const own = pers.filter((p, i) => reqs[i] === run('MINIFAC.persReq')[p]).length / pers.length;
ok(own > 0.5 && own < 0.9, 'a maioria pede o requisito da própria personalidade (~70%)', (own * 100).toFixed(0) + '%');
ok(run('G.nodes.filter(mfLand).every(n=>{const m=mfOf(G,n.id);return m.pct>=30&&m.pct<=70&&m.nx>=2&&m.nx<=5&&m.favN>=1&&m.favN<=3})'), 'pct 30-70, troca em 2-5 rodadas, 1-3 favores');
// determinismo: mesmo mundo, mesmas fichas
const a = run('JSON.stringify(G.nodes.filter(mfLand).map(n=>mfOf(G,n.id)))');
run('resetState(); STATE.round=1; STATE.rd={now:[],lvl:1}; STATE.rel={}; wtApply({}); wtInit(G)');
ok(a === run('JSON.stringify(G.nodes.filter(mfLand).map(n=>mfOf(G,n.id)))'), 'mesma semente, mesmas mini-facções');
// POIs secundários: 30 a 70% com bandidos (média sobre muitos POIs)
const t0 = terra[0], k0 = run('wtKey(' + t0 + ')');
let b = 0; for (let i = 0; i < 400; i++) if (run('mfSecBandit("' + k0 + '",' + i + ')')) b++;
ok(b / 400 >= 0.2 && b / 400 <= 0.8, 'sorteio de POI com bandidos fica na faixa do tile', (b / 4).toFixed(0) + '% (pct ' + run('mfOf(G,' + t0 + ').pct') + ')');
// cidade (sem ficha): também 30 a 70% com bandidos, não todos (C2-7)
const cid = run('(G.nodes.find(n=>n.tema==="cidade")||{}).id');
if (cid !== undefined) {
  const kc = run('wtKey(' + cid + ')'); let bc = 0; for (let i = 0; i < 400; i++) if (run('mfSecBandit("' + kc + '",' + i + ')')) bc++;
  ok(bc / 400 >= 0.2 && bc / 400 <= 0.8, 'cidade: POIs com bandidos na faixa de 30 a 70%', (bc / 4).toFixed(0) + '%');
}
// troca: só tile neutro ou de bandidos; nx conta rodadas; troca muda rr e pode virar o principal
const dom = run('G.nodes.filter(n=>wtDominable(G,n.id)&&!wtTollTile(G,n.id)).map(n=>n.id)'), d0 = dom[0];
run('var M=mfOf(G,' + d0 + '); M.nx=2; wtX().local=-1');
const tr1 = run('mfRound(G).includes(' + d0 + ')'), tr2 = run('mfRound(G).includes(' + d0 + ')');
ok(!tr1 && tr2, 'a troca vem quando a contagem chega a zero (2 rodadas)', tr1 + ',' + tr2);
ok(run('M.rr===1&&M.nx>=2&&M.nx<=5'), 'depois da troca: rr 1 e nova espera 2 a 5');
// tile de facção nunca troca; tile com o jogador nele espera
run('tileOwnerSet(wtKey(' + d0 + '),"player"); mfOf(G,' + d0 + ').nx=1'); ok(!run('mfRound(G).includes(' + d0 + ')') && run('mfOf(G,' + d0 + ').rr===1'), 'tile do jogador (ou de facção) não troca');
run('tileOwnerSet(wtKey(' + d0 + '),null); mfOf(G,' + d0 + ').nx=1; wtX().local=' + d0);
ok(!run('mfRound(G).includes(' + d0 + ')') && run('mfOf(G,' + d0 + ').nx===1'), 'com o mapa local do tile carregado não troca (tenta de novo na rodada seguinte)');
run('wtX().local=-1; STATE.ms={taken:[{markTile:' + d0 + '}]}');
ok(!run('mfRound(G).includes(' + d0 + ')'), 'missão ativa apontando para o tile segura a troca');
run('STATE.ms={taken:[]}');
ok(run('mfRound(G).includes(' + d0 + ')'), 'liberado, o tile troca');
// o principal vira (alterna) com mainFlip: em muitas trocas, o dono do tile muda algumas vezes
let mud = 0; run('tileOwnerSet(wtKey(' + d0 + '),null)');
for (let i = 0; i < 300; i++) { const antes = run('tileOwner(wtKey(' + d0 + '),null)'); run('mfOf(G,' + d0 + ').nx=1; mfRound(G)'); if (run('tileOwner(wtKey(' + d0 + '),null)') !== antes) mud++ }
ok(mud > 50 && mud < 140, 'o principal vira em ~30% das trocas', mud + '/300');
// POIs 'free'/'bandit' guardados voltam ao sorteio; os do jogador ficam
run('tileSt(wtKey(' + d0 + ')).poi={pois:{1:"free",2:"bandit",3:"player",4:7},x:{}}; mfFlip(G,' + d0 + ')');
ok(JSON.stringify(run('tileSt(wtKey(' + d0 + ')).poi.pois')) === '{"3":"player","4":7}', 'a troca só solta os POIs neutros/de bandidos guardados');
// save: STATE.tiles leva a ficha
ok(run('JSON.parse(JSON.stringify(STATE.tiles))["w' + t0 + '"].mf.nx>0'), 'a ficha vai no JSON do estado (STATE.tiles)');
process.exit(falhas ? 1 : 0);
