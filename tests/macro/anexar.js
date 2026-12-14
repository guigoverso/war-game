'use strict';
// Teste em Node da anexação dos tiles de mini-facção (js/macro/mfannex.js, feature 17 T4): fila e limite do cartão, "Deixar" com fronteira, tributo, favores,
// guerra, conquista e ressentimento. Uso (de dentro de tests/): node macro/anexar.js
const { erros, run } = require('./carregar')();
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui mfannex.js)', erros.join(' | '));
run('var P={coins:5000}; resetState(); STATE.round=1; STATE.rd={now:[],lvl:1,actions:3}; STATE.rel={}; STATE.ms={taken:[]}');
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); wtGraphLoad(F); wtApply({}); wtInit(G,true)');
const terra = run('G.nodes.filter(n=>mfLand(n)&&!wtTollTile(G,n.id)&&wtDominable(G,n.id)).map(n=>n.id)');
ok(terra.length > 6, 'há tiles de mini-facção para testar', String(terra.length));
ok(run('G.nodes.filter(n=>n.tema==="vila"&&!n.home).every(n=>mfOf(G,n.id))'), 'vila neutra tem mini-facção (o prefeito é o líder)');
// limite: nível 1 = 2 cartões por rodada; nível 3 = 4
ok(run('mfAnnexCap(1)') === 2 && run('mfAnnexCap(3)') === 4, 'limite 2 por rodada, +1 por nível da facção');
const [a, b, c, d] = terra;
run(`[${a},${b},${c},${d}].forEach(id=>mfCardQueue(G,id,"req",false))`);
ok(run('mfDueCards().length') === 0, 'o cartão só vem no turno do Líder seguinte (mesma rodada: nada)');
run('STATE.round=2');
ok(run('mfDueCards().length') === 2, 'rodada seguinte: 2 cartões (limite cheio), os outros esperam', String(run('mfDueCards().length')));
ok(!run(`mfCardQueue(G,${a},"req",false)`), 'o mesmo tile não entra duas vezes na fila');
run(`mfAnnex(G,${a},"player",false,"luta"); mfCardDone(${a}); mfLeave(G,${b}); mfCardDone(${b})`);
ok(run(`wtOwnerOf(G,${a})`) === 'player', 'Anexar: o tile é seu');
ok(run('mfCardsUsed()') === 1 && run('mfDueCards().length') === 1, 'Deixar não ocupa vaga: 1 anexado, ainda cabe mais 1', String(run('mfCardsUsed()')));
run(`mfAnnex(G,${c},"player",false,"luta"); mfCardDone(${c}); wtDetach(G,${c})`);   // segunda anexação (devolvida a neutro para o resto do teste)
ok(run('mfCardsUsed()') === 2 && run('mfDueCards().length') === 0 && run('mfQueue().length') === 1, 'limite da rodada usado (2 anexações): o excedente fica na fila');
run(`mfCardQueue(G,${c},"req",false)`); run('mfQueue().find(e=>e.tile===' + c + ').r=1');
run('STATE.round=3');
ok(run('mfDueCards().length') === 2, 'na rodada seguinte o excedente aparece');
// Deixar: sem fronteira com facção volta à mini-facção; com fronteira, a facção com mais vizinhos anexa
ok(run(`wtOwnerOf(G,${b})`) === null && !run(`mfOf(G,${b}).card`), 'Deixar sem fronteira: volta à mini-facção, do zero');
const nb = run(`G.adj[${c}].map(x=>x.to).filter(t=>!G.nodes[t].mar&&!G.nodes[t].home)`);
run(`tileOwnerSet(wtKey(${nb[0]}),5)`); if (nb[1] !== undefined) { run(`tileOwnerSet(wtKey(${nb[1]}),5)`) } if (nb[2] !== undefined) run(`tileOwnerSet(wtKey(${nb[2]}),7)`);
ok(run(`mfLeaveTo(G,${c})`) === 5, 'Deixar com fronteira: a facção com mais tiles vizinhos', String(run(`mfLeaveTo(G,${c})`)));
run(`mfLeave(G,${c}); mfCardDone(${c})`); ok(run(`wtOwnerOf(G,${c})`) === 5, 'a facção vizinha anexa o tile');
// POIs neutros guardados passam ao novo dono
run(`tileSt(wtKey(${d})).poi={pois:{1:"free",2:"bandit",3:"player"},x:{}}; mfAnnex(G,${d},"player",false,"luta"); mfCardDone(${d})`);
ok(JSON.stringify(run(`tileSt(wtKey(${d})).poi.pois`)) === '{"1":"player","2":"bandit","3":"player"}', 'ao anexar, os POIs neutros guardados passam junto (bandidos ficam)');
// tributo: ouro do saldo e itens do armazém, sem dívida
const e = terra[4]; run(`var M=mfOf(G,${e}); M.req="tributo"; M.item="tora"; P.coins=500`);
ok(!run(`mfTribPay(G,${e},0)`) && run('P.coins') === 500, 'sem o ouro, o tributo não é pago (sem dívida)');
run('P.coins=1500; STATE.rd.shared={store:[{id:"tora",n:6},null,{id:"tora",n:2}],vault:0}'); let tirou = 0;
ok(run(`mfTribPay(G,${e},5,n=>{globalThis.__b=n})`) && run('P.coins') === 500 && run('mfStoreCount("tora")') === 0 && run('globalThis.__b') === 2, 'tributo pago: ◉1.000, armazém primeiro, o resto da bolsa');
ok(run(`mfCardOf(${e})&&mfCardOf(${e}).kind`) === 'req' && run(`mfOf(G,${e}).card`), 'tributo pago enfileira o cartão');
// favores: plano a partir dos POIs (entrega só com 2+ POIs neutros; nunca em POI dos bandidos)
const f = terra[5]; run(`var MF=mfOf(G,${f}); MF.req="favores"; MF.favN=3`);
const plan = run(`mfFavPlan(G,${f},[{id:1,owner:"free",main:true,name:"Fazenda"},{id:2,owner:"bandit",main:false,name:"Torre"},{id:3,owner:"bandit",main:false,name:"Mina"},{id:4,owner:"free",main:false,name:"Pousada"}])`);
ok(plan.length === 3 && plan.find(p => p.kind === 'deliv').poiId === 4 && plan.filter(p => p.kind !== 'deliv').every(p => p.poiId === 2 || p.poiId === 3), 'plano com limpar, resgate e entrega (entrega no POI neutro)', JSON.stringify(plan));
const plan2 = run(`mfFavPlan(G,${f},[{id:1,owner:"free",main:true,name:"Fazenda"},{id:2,owner:"bandit",main:false,name:"Torre"}])`);
ok(plan2.every(p => p.kind !== 'deliv'), 'com só um POI neutro, a entrega não aparece');
run(`mfFavGiven(G,${f},2)`); ok(!run(`mfFavDone(G,${f})`) && run(`mfFavDone(G,${f})`) && run(`mfCardOf(${f})!==null`), 'a última missão cumprida enfileira o cartão');
// guerra e conquista: mini-facção vencida = cartão com conquista à força; ressentimento só se o requisito não era luta
const g = terra.slice(6).find(id => run(`Object.values(tileProduction(G.nodes[${id}].tema,1)).some(v=>v>0)`)) || terra[6]; run(`mfOf(G,${g}).req="favores"; STATE.bat.list=[]; var bt=batCreate("player",wtKey(${g}),{soldier:10},{},1)`);
ok(!run(`wtRetakeOk(G,${g})`), 'sem guerra, o tile neutro não começa o Ataque');
ok(run(`mfWarStart(G,${g},true)`) && run(`wtRetakeOk(G,${g})`), 'chegar atirando abre a guerra: o Ataque pode começar');
ok(!run(`wtRetakeEnd(G,${g},true,1)`) && run(`wtOwnerOf(G,${g})`) === null && run(`mfCardOf(${g}).forca`) === true, 'vencer: o tile fica neutro e vai ao cartão como conquista à força');
run('STATE.round=5'); run(`mfAnnex(G,${g},"player",true,"favores"); mfCardDone(${g})`);
ok(run(`mfResentLeft(${g})`) === 3 && run(`mfIncomeMul(${g})`) === 0.5, 'anexado à força quando pediam favores: ressentido por 3 rodadas, renda pela metade');
run('STATE.round=7'); ok(run(`mfResentLeft(${g})`) === 1, 'faltam as rodadas certas'); run('STATE.round=8'); ok(!run(`mfResent(${g})`), 'depois de 3 rodadas o ressentimento acaba');
// tile dos bandidos limpo: cartão sem ressentimento; tile seu tomado por raid volta na hora
const h = terra.slice(6).find(id => id !== g); run(`wtDominate(G,${h}); STATE.bat.list=[]; batCreate("player",wtKey(${h}),{soldier:10},{},1)`);
ok(!run(`wtRetakeEnd(G,${h},true,0)`) && run(`mfCardOf(${h}).kind`) === 'band' && run(`mfCardOf(${h}).forca`) === false, 'tile dos bandidos vencido: cartão "band", sem conquista à força');
// renda: wtIncome com o tile ressentido rende metade
run('STATE.round=5'); const inc = run(`wtIncome(G,1).tiles.find(t=>t.id===${g})`);
const full = run(`(function(){const p=tileProduction(G.nodes[${g}].tema,1);return Object.values(p).reduce((s,v)=>s+v,0)})()`);
ok(!inc || Object.values(inc.res || {}).reduce((s, v) => s + v, 0) <= Math.floor(full * 0.5) + 1, 'wtIncome: renda do tile ressentido pela metade', JSON.stringify(inc && inc.res) + ' de ' + full);
// save: fila e fichas no JSON do estado
run('wtApply(JSON.parse(JSON.stringify(STATE.wt)))'); ok(run('wtX().mfq.length') > 0 && run('typeof wtX().mfAnx') === 'object', 'fila do cartão e uso da rodada sobrevivem ao salvar');
process.exit(falhas ? 1 : 0);
