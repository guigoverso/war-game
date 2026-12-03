'use strict';
// ---------- Caravanas do jogador no mapa mundi (etapa 8.6; rodada 16 de docs/features/5_mapa-mundi.md). Camada macro: sem Three.js nem DOM ----------
// A caravana é um ATOR do grafo (STATE.wt.actors, kind 'caravan'): {id, kind, own:'player'|'npc', city (tile de origem), tile, route:[tiles], ri, dir, str, cargo, amb}.
// Anda UM tile por ação do jogador, só por aresta de ESTRADA, e volta ao chegar numa ponta. O jogador a cria no turno do Líder (1 ponto + ouro, `wtCaravanCreate`),
// 1 por cidade; enquanto existir, as cidades da rota são supridas (`wtCaravanFeeds`, usado por econ.js/rounds.js). Bandidos no mesmo tile levam CVN.ambushActions ações
// para saquear (`wtAmbushTick`): o jogador pode interceptar (encontro normal); sem ele sai por número. Não paga pedágio (toll.js só cobra batalhões). Números em CVN.
// Teste em Node: tests/macro/caravana.js.

const wtCaravanList = own => wtX().actors.filter(a => a.kind === 'caravan' && (own === undefined || (own === 'player') === (a.own === 'player')));
// A caravana do jogador que sai da cidade `id` (ou null): cada cidade só pode ter uma.
const wtCaravanOf = id => wtX().actors.find(a => a.kind === 'caravan' && a.own === 'player' && a.city === id) || null;
// Tiles onde há caravana (fora de cidade e vila, onde bandido não chega): alvos dos bandidos que as veem.
const wtCaravanTiles = G => new Set(wtCaravanList().map(a => a.tile).filter(t => G.nodes[t].tema !== 'cidade' && G.nodes[t].tema !== 'vila'));
// A cidade `node` está na rota de alguma caravana do jogador viva? Então ela é suprida (sem falta de suprimento enquanto a caravana existir).
const wtCaravanFeeds = node => wtCaravanList('player').some(a => a.route.includes(node));
// A cidade `c` do mapa local carregado é suprida por uma caravana sua? (mundo novo; o tile carregado é WORLD.win.node)
const cityFed = c => mapMundoOn() && typeof WORLD !== 'undefined' && !!WORLD.win && typeof WORLD.win.node === 'number' && !!wtX() && wtCaravanFeeds(WORLD.win.node);
// Cidades (tiles de tema 'cidade') que a caravana abastece: as da rota.
const wtCaravanCities = (G, a) => a.route.filter(t => G.nodes[t].tema === 'cidade');

// Confere se dá para mandar uma caravana de `from` a `to` sem criar nada. Devolve {why: '' | turno|cidade|uma|destino|rota|ponto|ouro, gold, route}.
function wtCaravanCheck(G, from, to) {
  const o = { why: '', gold: cvnGold(), route: null }, w = wtX(), A = G.nodes[from], B = to >= 0 ? G.nodes[to] : null;
  if (w.turn !== 'leader') o.why = 'turno';
  else if (!A || A.tema !== 'cidade' || !wtMine(G, from)) o.why = 'cidade';
  else if (wtCaravanOf(from)) o.why = 'uma';
  else if (!B || to === from || B.tema !== 'cidade' || wtOwnerOf(G, to) === 'bandit') o.why = 'destino';
  else if (!(o.route = wtPath(G, from, to, 'road'))) o.why = 'rota';
  else if (!canAct('caravan')) o.why = 'ponto';
  else if (!Ledger.canAfford({ gold: o.gold })) o.why = 'ouro';
  return o;
}
// Cria a caravana (turno do Líder): gasta o ponto e o ouro (nunca dívida); nasce na cidade de origem com CVN.guards guardas. Devolve {ok, a} ou {ok:false, why}.
function wtCaravanCreate(G, from, to) {
  const c = wtCaravanCheck(G, from, to); if (c.why) return { ok: false, why: c.why };
  spendAct('caravan'); if (c.gold) Ledger.spend({ gold: c.gold });
  const rg = wtRng(G), w = wtX(), a = { id: ++w.seq, kind: 'caravan', own: 'player', city: from, tile: from, route: c.route.nodes, ri: 0, dir: 1, stay: 0,
    str: CVN.guards, cargo: rg.pick(WT.cargo), amb: 0 };
  w.actors.push(a); wtLog(txtCaravanBorn(wtName(G, from), wtName(G, to))); return { ok: true, a };
}
// Recolhe a caravana do jogador `id` (turno do Líder, de graça; o ouro não volta). Devolve true se existia.
function wtCaravanDisband(G, id) {
  const w = wtX(), i = w.actors.findIndex(a => a.id === id && a.kind === 'caravan' && a.own === 'player');
  if (i < 0 || w.turn !== 'leader') return false;
  const a = w.actors[i]; w.actors.splice(i, 1); wtLog(txtCaravanDisband(wtName(G, a.city))); return true;
}
// Um passo da caravana (chamado por wtNpcStep): anda um tile pela rota e volta nas pontas; parada enquanto bandidos estão no tile (emboscada). Devolve o passo {id, from, to, e} ou null.
function wtCaravanStep(G, a) {
  if (wtHostileAt(a.tile)) return null;
  const r = a.route; if (a.ri + a.dir < 0 || a.ri + a.dir >= r.length) a.dir = -a.dir;
  const f0 = a.tile; a.ri += a.dir; a.tile = r[a.ri]; a.amb = 0; a.warn = 0;
  return { id: a.id, from: f0, to: a.tile, e: wgEdgeOf(G, f0, a.tile).id };
}
// Tiles em batalha (para o ícone das espadas no mapa mundi): o do encontro pendente e os com bandidos sobre uma caravana.
function wtFightTiles() {
  const w = wtX(), s = new Set(); if (w.enc) s.add(w.enc.tile);
  for (const a of wtCaravanList()) if (wtHostileAt(a.tile)) s.add(a.tile);
  for (const t of wtRaidSieges()) s.add(t);   // raid sitiando cidade, vila ou tile (macro/wtraid.js)
  return s;
}
// Caravanas suas sob ataque agora (bandidos no tile e a ação de contato já passou): [{id, tile, city, warn}]. O livro e o aviso do mapa mundi usam.
const wtCaravanAlerts = () => wtCaravanList('player').filter(a => a.amb >= 1 && wtHostileAt(a.tile)).map(a => ({ id: a.id, tile: a.tile, city: a.city, warn: a.warn }));
// Início de cada passo dos NPCs: as caravanas com bandidos no tile contam uma ação de emboscada; ao completar CVN.ambushActions o saque se resolve por número
// (bando contra os guardas, com o acaso de WT.autoNoise): o bando leva a caravana ou é rechaçado. Quem está no encontro pendente ou com o comandante dentro espera a luta.
function wtAmbushTick(G, rg) {
  const w = wtX();
  for (const a of wtCaravanList()) {
    if ((w.enc && a.tile === w.enc.tile) || w.inTile === a.tile) continue;
    const h = wtHostileAt(a.tile); if (!h) { a.amb = 0; a.warn = 0; continue }
    a.amb = (a.amb || 0) + 1;
    if (a.amb === 1 && a.own === 'player') { a.warn = 1; rdNow(txtCaravanAlertBook(wtName(G, a.city), wtName(G, a.tile), a.tile)) }   // também no relatório da rodada atual (com o botão)   // aviso para o jogador na ação seguinte ao contato (a interface mostra e põe 2)
    if (a.amb < CVN.ambushActions) continue;
    const nome = wtName(G, a.tile), de = wtName(G, a.city), mine = a.own === 'player';
    if (h.str * (1 + (rg.next() - 0.5) * 2 * WT.autoNoise) >= a.str) {
      w.actors.splice(w.actors.indexOf(a), 1); wtLog(mine ? txtCaravanSacked(de, nome) : txtWtCaravanLost(nome));
    } else {
      w.actors.splice(w.actors.indexOf(h), 1); a.amb = 0; a.warn = 0; if (mine) wtLog(txtCaravanSaved(de, nome));
    }
  }
}
