'use strict';
// Teste em Node da rebelião no mundo novo (js/macro/wtrebel.js, etapa 8.9). Uso (de dentro de tests/): node macro/rebelioes.js
const { erros, run } = require('./carregar')();
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui wtrebel.js)', erros.join(' | '));
run('var P={coins:1000}; resetState(); STATE.round=3; STATE.rd={now:[],lvl:1}; STATE.rel={}; STATE.fac={color:0,flag:0,name:"Minha"}; var WORLD={factions:[{id:1,name:"A",color:1,flag:1},{id:2,name:"B",color:2,flag:2}]}');
run('var relOf=fid=>STATE.rel[fid]||(STATE.rel[fid]={v:0})');   // stub: factions.js não é da camada macro
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); wtGraphLoad(F); wtApply({}); wtInit(G,true); var H=G.inicio.id');
const cid = run('G.nodes.find(n=>n.tema==="cidade"&&!n.home).id');
run(`wtAnnex(G,${cid})`);
// gatilho
ok(run(`wtRebelCandidates(G).length`) === 0, 'humor 0: ninguém se rebela');
run(`tileSt(wtKey(${cid})).humor=RAID_MOOD_MIN`);
ok(run(`wtRebelCandidates(G).join()`) === String(cid), 'humor -4 numa cidade sua é candidata');
ok(run(`wtRebelCandidates(G).includes(H)`) === false, 'a capital nunca é candidata');
ok(run(`wtRebelStart(G,H)`) === false, 'capital não se rebela nem no criativo');
// começo
ok(run('wtRebelCheck(G)') === cid, 'no fim da rodada a cidade se rebela');
const r = run('JSON.parse(JSON.stringify(wtRebel()))');
ok(r.stage === 'decide' && r.tile === cid && r.win === null, 'estado: cartão em decisão');
ok(run(`wtOwnerOf(G,${cid})`) === 'rebel', 'tile fica rebelde');
ok(run(`wtFireOn(${cid})`), 'cidade arde');
ok(r.color !== 0 && r.color !== 1 && r.color !== 2 && r.flag !== 0, 'cor e bandeira dos rebeldes são livres', r.color + '/' + r.flag);
ok(run('wtX().log.some(t=>t.includes("a fome virou punhal"))'), 'relatório da rodada anuncia a rebelião');
ok(run(`wtRebelStart(G,${cid})`) === false && run('wtRebelCheck(G)') === -1, 'só uma rebelião por vez');
// resolve na mesma rodada que começou? não
run('wtRebelRound(G)');
ok(run('!!wtRebel()'), 'não resolve na rodada em que começou');
// lutar e vencer
ok(run(`wtRebelChoose(G,"fight")`) && run('wtRebel().stage') === 'wait', 'escolha: lutar');
run('STATE.round=4');
ok(run('wtRebelWon(G)') && run('wtRebel()') === null, 'vitória encerra a rebelião');
ok(run(`wtOwnerOf(G,${cid})`) === 'player' && run(`wtMood(G,${cid})`) === -1, 'tile volta ao jogador com humor -1');
ok(run(`wtRebelNoUntil(${cid})`) === 4 + 5, 'ganha folga de rebelião');
run(`tileSt(wtKey(${cid})).humor=RAID_MOOD_MIN`);
ok(run('wtRebelCheck(G)') === -1, 'folga de rebeliões (2 rodadas) segura a próxima');
run('STATE.round=7; wtX().rebLast=-99');
ok(run('wtRebelCheck(G)') === -1, 'cidade retomada fica 5 rodadas sem se rebelar');
run('STATE.round=9');
ok(run('wtRebelCheck(G)') === cid, 'depois da folga se rebela de novo');
// reconhecer a independência
const outra = run(`G.nodes.find(n=>n.tema==="cidade"&&!n.home&&n.id!==${cid}).id`); run(`wtAnnex(G,${outra})`);
ok(run('wtRebelChoose(G,"recognize")') && run('wtRebel()') === null, 'reconhecer: a rebelião acaba na hora');
const dono = run(`wtOwnerOf(G,${cid})`);
ok(/^f\d+$/.test(dono), 'o tile passa a uma facção', dono);
{ const nf = run('STATE.reb.nfacs[STATE.reb.nfacs.length-1]'); ok(!nf || run(`relOf(${nf.id}).v`) === run('REBT.relNew'), 'reconhecer: a facção nova nasce favorável (REBT.relNew)') }
ok(run(`wtMood(G,${outra})`) === -1, 'as outras cidades suas ficam mais descontentes');
// perda por sorteio, facção nova
run('STATE.round=20; wtX().rebLast=-99; STATE.reb={cur:null,nfacs:[],cfid:{},last:-9}; WORLD.factions=[{id:1,name:"A",color:1,flag:1}]; STATE.fac={color:0,flag:0}');
run(`wtAnnex(G,${cid}); tileSt(wtKey(${cid})).humor=RAID_MOOD_MIN; tileSt(wtKey(${cid})).noReb=0; wtRebelCheck(G)`);
run('STATE.round=21; wtRebel().sup=[]; wtRebel().win=true');
run('wtRebelRound(G)');
ok(run('wtRebel()') === null && /^f\d+$/.test(run(`wtOwnerOf(G,${cid})`)), 'sem apoio, os rebeldes vitoriosos criam facção nova');
ok(run('STATE.reb.nfacs.length') === 1 && run('WORLD.factions.length') === 2, 'a facção nova é guardada para o save');
ok(run('relOf(STATE.reb.nfacs[0].id).v') === run('REBT.relLost'), 'facção nascida da derrota (lutou e perdeu): relação REBT.relLost', String(run('relOf(STATE.reb.nfacs[0].id).v')));
// perda com apoio: anexada
run('STATE.round=40; wtX().rebLast=-99; STATE.reb.nfacs=[]; WORLD.factions=[{id:1,name:"A",color:1,flag:1}]');
run(`wtAnnex(G,${cid}); wtRebelStart(G,${cid}); wtRebel().sup=[1]; wtRebel().win=true; REBT.annex=1`);
run('STATE.round=41; wtRebelRound(G)');
ok(run(`wtOwnerOf(G,${cid})`) === 'f1', 'facção que apoiou anexa a cidade (annex=1)');
// sem luta: sorteio, e aviso
run('STATE.round=60; wtX().rebLast=-99; REBT.annex=0.6; WORLD.factions=[]; STATE.deadFacs=[]');
run(`wtAnnex(G,${cid}); wtRebelStart(G,${cid}); wtX().log=[]; STATE.round=62; wtRebelRound(G)`);
ok(run('wtX().log.some(t=>t.startsWith("Ninguém foi a"))'), 'sem luta, o relatório diz que ninguém foi');
ok(run('wtRebel()') === null, 'sem luta, a rebelião resolve na rodada seguinte');
{ const nf = run('(STATE.reb.nfacs[STATE.reb.nfacs.length-1]||{}).id'); if (nf) ok(run(`relOf(${nf}).v`) === run('REBT.relNobody'), 'sem soldados: a facção nova nasce neutra (REBT.relNobody)', String(run(`relOf(${nf}).v`))) }
ok(run(`wtOwnerOf(G,${cid})`) !== 'player' && run(`wtOwnerOf(G,${cid})`) !== 'rebel', 'sem batalhão no tile, os rebeldes sempre vencem');
// sair do tile no meio do Ataque só pausa
run('STATE.round=70; wtX().rebLast=-99; WORLD.factions=[]');
run(`wtAnnex(G,${cid}); wtRebelStart(G,${cid}); wtRebelChoose(G,"fight"); wtRetakeEnd(G,${cid},false,0); STATE.round=71; wtRebelRound(G)`);
ok(run('!!wtRebel()'), 'sair do tile no meio do Ataque não perde a rebelião');
run('STATE.round=72; wtRebelRound(G)');
ok(run('wtRebel()') === null, 'sem voltar ao tile, resolve na rodada seguinte à pausa');
ok(run(`tileSt(wtKey(${cid})).fogo`) === 0, 'ao deixar de ser sua, a cidade deixa de arder');
// caravana e missão do tile caem
run('STATE.round=80; wtX().rebLast=-99; wtX().actors=[{id:90,kind:"caravan",own:"player",city:'+cid+',tile:'+cid+',route:['+cid+'],ri:0}]');
run(`wtAnnex(G,${cid}); wtRebelStart(G,${cid})`);
ok(run('wtX().actors.filter(a=>a.kind==="caravan").length') === 0, 'caravanas do tile caem');
ok(run(`wtRebelTroops(G,${cid})`) > 30, 'rebeldes passam de 30 (nível 1)', String(run(`wtRebelTroops(G,${cid})`)));
// salvar e carregar: a rebelião, a folga e a marca da dungeon sobrevivem
run('wtRebelChoose(G,"fight"); wtX().dung=[{tile:5,r:80,done:true}]; wtX().rebLast=70');
const js = run('JSON.stringify(Object.assign({},wtX()))'); run('resetState()'); run('wtApply(JSON.parse(' + JSON.stringify(js) + '))');
ok(run('JSON.stringify(wtX())') === js, 'a rebelião em curso sobrevive ao salvar/carregar');
ok(run('wtX().dung[0].done') === true, 'a marca de dungeon limpa (done) sobrevive');
// T11: morrer no Ataque (wtRebelLost) resolve já no fim da MESMA rodada em que a rebelião começou, com a relação de quem lutou, e sem o texto de "ninguém foi"
run('wtRebelEnd(); STATE.round=90; wtX().rebLast=-99; wtX().log=[]; STATE.reb={cur:null,nfacs:[],cfid:{},last:-9}');
run(`wtAnnex(G,${cid}); wtRebelStart(G,${cid}); wtRebelChoose(G,"fight"); wtRebel().sup=[]; REBT.maxFacs=99`);
run('wtRebelRound(G)'); ok(run('!!wtRebel()'), 'sem derrota decidida, nada resolve na rodada em que começou');
run('wtRebelLost(); wtRebelRound(G)');
ok(run('wtRebel()') === null && !/Ningu[eé]m foi/.test(run('wtX().log.join("|")')), 'perdeu na luta: resolve na mesma rodada, sem "ninguém foi"', run('wtX().log.join("|")'));
ok(run('relOf(STATE.reb.nfacs[STATE.reb.nfacs.length-1].id).v') === run('REBT.relLost'), 'perdeu na luta: relação REBT.relLost');
console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo OK');
process.exit(falhas ? 1 : 0);
