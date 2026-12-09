'use strict';
// ---------- Regras puras das missões no mundo de tiles (etapa 8.8, feature 15). Camada macro: sem Three.js nem DOM ----------
// O quadro de cada cidade e vila é por tile; a missão aponta para um tile do grafo (destTile) e tem prazo em rodadas (due). Números: MS_* (mission-modifiers.js).
// Teste em Node: tests/macro/missao.js.

// Ids dos tiles dominados por bandidos (destino de entrega nunca é um deles).
const wtMsBandTiles = G => G.nodes.filter(n => wtOwnerOf(G, n.id) === 'bandit').map(n => n.id);
// Tile com prédio principal que serve de destino: cidade, vila ou tile com POI principal (terra, fora passagem e ponte).
const wtMsPoiTile = (G, id) => { const n = G.nodes[id]; return !!n && !n.mar && !n.ponteNode && n.tema !== 'passagem' && n.tema !== 'ponte' };
// Tile liberado para receber entrega: cidade ou vila, ou tile de POI de dono explícito (jogador ou facção). Tile sem dono nasce com o POI nas mãos dos bandidos, então fica de fora.
const wtMsFree = (G, id) => { const o = wtOwnerOf(G, id); return G.nodes[id].tema === 'cidade' || G.nodes[id].tema === 'vila' || o === 'player' || typeof o === 'number' };
// Escolhe o tile de destino de uma entrega saindo de `from`: alcançável por terra, com prédio principal, liberado (sem bandidos), e diferente da origem. null se não há.
function wtMsDest(G, from, rg) {
  const h = wgHops(G, [from]), band = new Set(wtMsBandTiles(G));
  const opt = G.nodes.filter(n => n.id !== from && h[n.id] < Infinity && wtMsPoiTile(G, n.id) && !band.has(n.id) && wtMsFree(G, n.id)).map(n => n.id);
  return opt.length ? rg.pick(opt) : null;
}
// Tile dominado por bandidos mais perto de `from` por terra (alvo de uma missão de limpar); null se não há nenhum alcançável.
// Sem nenhum, escolhe o tile livre dominável mais perto: {id, dom: true} (os bandidos o tomam quando a missão é aceita, em silêncio; msPrepare). {id, dom: false} = já é deles.
function wtMsBandNear(G, from) {
  const h = wgHops(G, [from]), near = ids => ids.filter(id => h[id] < Infinity).sort((a, b) => h[a] - h[b] || a - b);
  const band = near(wtMsBandTiles(G)); if (band.length) return { id: band[0], dom: false };
  if (typeof wtDominable !== 'function') return null;
  const free = near(G.nodes.filter(n => wtDominable(G, n.id) && wtOwnerOf(G, n.id) === null && !(typeof wtTollTile === 'function' && wtTollTile(G, n.id))).map(n => n.id));
  return free.length ? { id: free[0], dom: true } : null;
}
// Prazo (em rodadas) de uma missão entre `from` e `to`: distância em tiles x MS_DEADLINE_PER_TILE, no mínimo MS_DEADLINE_MIN.
function wtMsDeadline(G, from, to) {
  const d = wgHops(G, [from])[to];
  return Math.max(MS_DEADLINE_MIN, Math.ceil((d < Infinity ? d : 0) * MS_DEADLINE_PER_TILE));
}
// Tile de terra (nunca mar, ponte, cidade nem vila) onde a matilha de uma missão aparece, a MS_PACK_RANGE tiles de `from`. null se não há.
function wtMsPackTile(G, from, rg) {
  const h = wgHops(G, [from]), [a, b] = MS_PACK_RANGE, wild = n => !n.mar && !n.ponteNode && n.tema !== 'cidade' && n.tema !== 'vila';
  const opt = G.nodes.filter(n => wild(n) && h[n.id] >= a && h[n.id] <= b).map(n => n.id);
  return opt.length ? rg.pick(opt) : null;
}
// A missão passou do prazo? (vale até a rodada `due`, inclusive)
const wtMsExpired = (m, round) => m.due !== undefined && m.due !== null && round > m.due;
// Ao aceitar uma missão de limpar (T3): garante que o tile marcado é dos bandidos. Sem tile deles (markDom), ou se o marcado já não é deles,
// escolhe de novo o mais perto de m.tile e, se for um livre, os bandidos o tomam em silêncio (wtDominate). Devolve o tile ou null.
function wtMsCleanPrep(G, m) {
  if (!m.markDom && m.markTile !== undefined && wtOwnerOf(G, m.markTile) === 'bandit') return m.markTile;
  const cl = m.markDom && m.markTile !== undefined && wtOwnerOf(G, m.markTile) === null ? { id: m.markTile, dom: true } : wtMsBandNear(G, m.tile);
  m.markDom = false; if (!cl) return null;
  if (cl.dom && !wtDominate(G, cl.id)) return null;
  m.markTile = cl.id; return cl.id;
}
// Tile retomado dos bandidos: as missões de limpar que apontam para ele. Puro (a lista vem de STATE.ms.taken).
const wtMsCleanOf = (taken, id) => taken.filter(m => m.type === 'clean' && m.markTile === id && !m.ready);
