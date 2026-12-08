'use strict';
// Teste em Node das missões por tile (js/macro/wtmission.js e o quadro de js/missions.js, etapa 8.8 T1). Uso (de dentro de tests/): node macro/missao.js
const { ctx, erros, run } = require('./carregar')();
run('var document={addEventListener(){}}'); // missions.js liga um clique de tela; aqui só interessa o quadro
require('vm').runInContext(require('fs').readFileSync(require('path').resolve(__dirname,'..','..','js/missions.js'),'utf8'),ctx,{filename:'js/missions.js'});
let falhas = 0; const ok = (c, n, w) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
ok(erros.length === 0, 'camada macro carrega (inclui wtmission.js e missions.js)', erros.join(' | '));
run('location.search="?mundo=1"');
// pedaços do navegador que o quadro consulta (só na hora da chamada)
run(`var P={coins:1000}; var GANGS=['Corvos']; var CARGO=['caixas']; var prepOn=()=>false; var cityLvl=c=>c.lvl||1; var qDist=()=>0;
  var rdNow=t=>STATE.rd.now.push(t); var invGive=()=>{}; var sfx=()=>{}; var toast=()=>{}; var WORLD={seed:11,cities:[],win:{node:0}};
  resetState(); STATE.round=1; STATE.rd={now:[],lvl:1}; STATE.rel={}`);
run('var F=wfCreate(11,{format:"pangeia",dominant:"plains"}); var G=wgBuild(F); wtGraphLoad(F); wtApply({}); wtInit(G)');
const cid = run('G.nodes.find(n=>n.tema==="cidade").id'), vila = run('G.nodes.find(n=>n.tema==="vila").id');
const board = (id, lvl) => { run(`WORLD.win.node=${id}; STATE.ms.city={}`); return run(`JSON.stringify(msBoard({id:${id},lvl:${lvl},rank:1,half:40}))`); };
let b = JSON.parse(board(vila, 3));
ok(b.length > 0 && b.length <= 3, 'vila: no máximo 3 missões', b.length);
ok(b.every(m => m.type !== 'delivery'), 'vila: nenhuma entrega');
ok(run(`Object.keys(STATE.ms.city).join()`) === 'w' + vila, 'quadro guardado por tile', run('Object.keys(STATE.ms.city).join()'));
b = JSON.parse(board(cid, 3));
ok(b.length === 6, 'cidade nível 3: 6 missões', b.length);
ok(run('Object.keys(STATE.ms.city).join()') === 'w' + cid, 'quadro da cidade chaveado por tile');
// destino nunca é dominado por bandidos (várias rodadas e sementes de quadro)
let bad = 0, nd = 0, semPrazo = 0;
for (let r = 1; r <= 12; r++) { run(`STATE.round=${r}`); for (const m of JSON.parse(board(cid, 3))) {
  if (m.due === undefined) semPrazo++;
  if (m.type === 'delivery') { nd++; if (run(`wtOwnerOf(G,${m.destTile})`) === 'bandit') bad++ } } }
ok(nd > 0 && bad === 0, 'destino de entrega nunca é tile de bandidos', nd + ' entregas');
ok(semPrazo === 0, 'toda missão tem prazo (due)');
// prazo
const near = run(`G.adj[${cid}].filter(x=>G.edges[x.e].kind!=="mar").map(x=>x.to)[0]`), far = run(`(function(){var h=wgHops(G,[${cid}]),b=${cid};for(const n of G.nodes)if(h[n.id]<Infinity&&h[n.id]>h[b])b=n.id;return b})()`);
ok(run(`wtMsDeadline(G,${cid},${near})`) === MIN(), 'prazo perto = mínimo (2)');
function MIN() { return run('MS_DEADLINE_MIN') }
ok(run(`wtMsDeadline(G,${cid},${far})`) > run(`wtMsDeadline(G,${cid},${near})`), 'prazo cresce com a distância', run(`wtMsDeadline(G,${cid},${far})`));
ok(run(`wtMsDeadline(G,${cid},${cid})`) >= MIN(), 'prazo nunca abaixo do mínimo');
// matilha cai em terra
run('var rg=wtRng(G)');
ok(run(`(function(){for(let i=0;i<60;i++){const t=wtMsPackTile(G,${cid},rg);if(t===null||G.nodes[t].mar||G.nodes[t].ponteNode)return false}return true})()`), 'tile da matilha só em terra');
// vencida some sem multa e gera linha
run(`STATE.round=5; STATE.rel={}; STATE.ms.taken=[{id:90,src:'city',type:'clean',gang:'Corvos',cityId:0,due:5,reward:{gold:1}},{id:91,src:'city',type:'clean',gang:'Corvos',cityId:0,due:6,reward:{gold:1}}]; STATE.ms.active=90; STATE.rd.now=[]`);
run('STATE.round=6; msRoundEnd()');
ok(run('STATE.ms.taken.map(m=>m.id).join()') === '91', 'missão no prazo fica; vencida some');
ok(run('STATE.rd.now.length') === 1 && /prazo/.test(run('STATE.rd.now[0]')), 'uma linha no relatório da rodada', run('STATE.rd.now[0]'));
ok(run('STATE.ms.active') === 91, 'ativa passa para a que sobrou');
// save: estado serializa e normaliza
run('STATE.ms=JSON.parse(JSON.stringify(STATE.ms)); msNormalize()');
ok(run('SAVE_VERSION') === 33, 'SAVE_VERSION 33');
process.exit(falhas ? 1 : 0);
