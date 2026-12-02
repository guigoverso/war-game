'use strict';
// Teste em Node das caravanas do mapa mundi (js/macro/wtcaravan.js, etapa 8.6). Uso (de dentro de tests/): node macro/caravana.js
const { erros, run } = require('./carregar')();
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui wtcaravan.js)', erros.join(' | '));
run('var P={coins:5000}; resetState(); STATE.round=1; STATE.rd.now=[]; STATE.phase="leader"; STATE.rd.actions=5; STATE.rd.lvl=3');
run('TOLL.neutral=0');
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); var H=G.inicio.id; wtInit(G); wtX().actors=[]; wtX().turn="leader"');
// uma cidade que se alcança por estrada a partir da capital
const dest = run('(()=>{const c=G.nodes.filter(n=>n.tema==="cidade"&&n.id!==H&&wtPath(G,H,n.id,"road")).sort((a,b)=>wtPath(G,H,a.id,"road").acoes-wtPath(G,H,b.id,"road").acoes)[0];return c?c.id:-1})()');
const H = run('H');
ok(dest >= 0, 'existe outra cidade ligada à capital por estrada', 'destino ' + dest);
const nSea = run('G.edges.filter(e=>e.kind==="estrada").length');
ok(run(`wtPath(G,H,${dest},"road").ids.every(i=>G.edges[i].kind==="estrada")`), 'wtPath "road" só usa estrada', nSea + ' estradas no grafo');

// criação: regras e custos
run('wtX().turn="commander"'); ok(run(`wtCaravanCheck(G,H,${dest}).why`) === 'turno', 'só no turno do Líder'); run('wtX().turn="leader"');
ok(run(`wtCaravanCheck(G,${dest},${dest}).why`) === 'cidade', 'a origem tem de ser cidade sua');
ok(run(`wtCaravanCheck(G,H,H).why`) === 'destino' && run('wtCaravanCheck(G,H,-1).why') === 'destino', 'destino: outra cidade');
run('STATE.rd.actions=0'); ok(run(`wtCaravanCheck(G,H,${dest}).why`) === 'ponto', 'sem ponto de Líder: recusa'); run('STATE.rd.actions=5');
run('Ledger.set("gold",10)'); ok(run(`wtCaravanCreate(G,H,${dest}).why`) === 'ouro' && run('Ledger.get("gold")') === 10 && run('STATE.rd.actions') === 5, 'sem ouro: recusa sem mexer no saldo nem no ponto');
run('Ledger.set("gold",5000)');
ok(run(`wtCaravanCheck(G,H,${dest}).why`) === '' && run('wtX().actors.length') === 0, 'wtCaravanCheck não cria nada');
const r = run(`(()=>{const x=wtCaravanCreate(G,H,${dest});return JSON.stringify({ok:x.ok,r:x.a.route})})()`), rt = JSON.parse(r);
ok(rt.ok && rt.r[0] === H && rt.r[rt.r.length - 1] === dest, 'cria a caravana com a rota capital -> destino', rt.r.join('>'));
ok(run('Ledger.get("gold")') === 5000 - run('cvnGold()') && run('STATE.rd.actions') === 4, 'gasta o ouro e 1 ponto do Líder');
ok(run(`wtCaravanCheck(G,H,${dest}).why`) === 'uma', 'cada cidade só tem 1 caravana');
ok(run('wtLoad=0;wtX().log.length') >= 1, 'entra no diário do turno');

// suprimento: enquanto existir, as cidades da rota são supridas
ok(run(`wtCaravanFeeds(${dest})`) && run(`wtCaravanFeeds(H)`), 'as cidades da rota são supridas');
ok(!run('wtCaravanFeeds(-5)') && run(`wtCaravanCities(G,wtCaravanOf(H)).includes(${dest})`), 'cidade fora da rota não é suprida');

// andar: 1 tile por passo, só por estrada, volta nas pontas
run('wtX().turn="commander"; wtX().left=9');
const a = run('wtCaravanOf(H)'), n = a.route.length; let ok1 = true, vis = [a.tile];
for (let i = 0; i < n * 2; i++) { run('wtMoveLog=[]; wtNpcStep(G)'); vis.push(run('wtCaravanOf(H).tile')) }
ok(vis.every((t, i) => i === 0 || t !== vis[i - 1]) && vis.slice(1, n).join() === a.route.slice(1).join(), 'anda 1 tile por ação pela rota', vis.join('>'));
ok(vis[n * 2 - 1] === a.route[1] || vis.includes(H), 'volta ao chegar na ponta');
for (let i = 1; i < vis.length; i++) if (!run(`wgEdgeOf(G,${vis[i - 1]},${vis[i]}).kind==="estrada"`)) ok1 = false;
ok(ok1, 'só usa arestas de estrada');
run('wtCaravanOf(H).tile=wtCaravanOf(H).route[1]; wtCaravanOf(H).ri=1; wtCaravanOf(H).dir=1');

// emboscada: 2 ações no mesmo tile; sem o jogador, resolve por número
const mid = run('wtCaravanOf(H).tile');
run(`wtX().actors.push({id:++wtX().seq,kind:"bandit",tile:${mid},str:10,stay:0})`);
run('wtNpcStep(G)'); ok(run('!!wtCaravanOf(H)') && run('wtCaravanOf(H).tile') === mid, 'com bandidos no tile a caravana para (a 1ª ação ainda não saqueia)');
run('wtNpcStep(G)');
ok(!run('!!wtCaravanOf(H)'), 'na 2ª ação o bando saqueia a caravana (força 10 contra 3)');
ok(run('wtX().log.some(t=>/bandidos/.test(t))'), 'o saque vai para o diário');
// bando fraco é rechaçado
run('wtX().log=[]; wtX().actors=[]; wtX().turn="leader"; STATE.rd.actions=4; Ledger.set("gold",5000)');
run(`wtCaravanCreate(G,H,${dest})`); run('wtX().turn="commander"');
run(`(()=>{const c=wtCaravanOf(H);c.tile=c.route[1];c.ri=1;wtX().actors.push({id:++wtX().seq,kind:"bandit",tile:c.tile,str:1,stay:0})})()`);
run('wtNpcStep(G); wtNpcStep(G)');
ok(run('!!wtCaravanOf(H)') && !run('wtX().actors.some(a=>a.kind==="bandit")'), 'bando fraco (1 contra 3 guardas) é rechaçado');
// o jogador intercepta: com o encontro pendente a caravana espera a luta
run('wtX().actors=[]; wtX().turn="leader"; STATE.rd.actions=4; Ledger.set("gold",5000)'); run(`wtCaravanCreate(G,H,${dest})`);
run('wtX().turn="commander"; wtX().left=9');
run(`(()=>{const c=wtCaravanOf(H);c.tile=c.route[1];c.ri=1;c.amb=1;wtX().actors.push({id:++wtX().seq,kind:"bandit",tile:c.tile,str:30,stay:0});wtX().enc={actor:wtX().seq,bat:0,tile:c.tile,mover:"player",layout:"campo",n:30,pend:true}})()`);
run('wtNpcStep(G); wtNpcStep(G)'); ok(run('!!wtCaravanOf(H)'), 'com o encontro do jogador pendente no tile, o saque espera a luta');
run('wtX().enc=null');

// bandido à vista caça a caravana
run('wtX().actors=[]; wtX().turn="leader"; STATE.rd.actions=4; Ledger.set("gold",5000)'); run(`wtCaravanCreate(G,H,${dest})`); run('wtX().turn="commander"');
const cT = run('(()=>{const c=wtCaravanOf(H);c.dir=1;return c.route.length>2?c.route[1]:-1})()');
if (cT >= 0) {
  const nb = run(`(()=>{const o=wgLandAdj(G,${cT}).map(x=>x.to).filter(t=>t!==${H}&&G.nodes[t].tema!=="cidade"&&G.nodes[t].tema!=="vila"&&!G.nodes[t].mar&&!wtCaravanOf(${H}).route.includes(t));return o.length?o[0]:-1})()`);
  if (nb >= 0) {
    run(`wtCaravanOf(${H}).tile=${cT}; wtCaravanOf(${H}).ri=1; wtX().actors.push({id:++wtX().seq,kind:"bandit",tile:${nb},str:10,stay:0})`);
    run('wtNpcStep(G)'); ok(run('wtX().actors.find(a=>a.kind==="bandit").tile') === cT, 'bando que vê a caravana vai atrás dela');
  } else console.log('PULOU bandido caça (sem vizinho livre)');
}

// recolher
run('wtX().turn="commander"'); ok(!run(`wtCaravanDisband(G,wtCaravanOf(${H}).id)`), 'recolher só no turno do Líder');
run('wtX().turn="leader"'); ok(run(`wtCaravanDisband(G,wtCaravanOf(${H}).id)`) && !run(`!!wtCaravanOf(${H})`) && !run(`wtCaravanFeeds(${dest})`), 'recolher: some e as cidades deixam de ser supridas');
// save: os campos novos sobrevivem a wtApply
run(`wtX().turn="leader"; STATE.rd.actions=4; Ledger.set("gold",5000); wtCaravanCreate(G,H,${dest}); wtApply(JSON.parse(JSON.stringify(wtX())))`);
ok(run(`wtCaravanOf(${H}).own`) === 'player' && run(`wtCaravanOf(${H}).route.length`) === rt.r.length, 'a caravana sobrevive ao salvar e carregar (wtApply)');
// caravanas NPC do começo: só de cidades que não são suas, por estrada
run('wtX().actors=[]; wtX().init=false; wtInit(G)');
ok(run('wtCaravanList("npc").every(a=>a.own==="npc"&&a.city!==H)') && run('wtCaravanList("player").length') === 0, 'as caravanas do começo são NPC e não saem da sua cidade', run('wtCaravanList().length') + ' caravanas');
console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo OK'); process.exit(falhas ? 1 : 0);
