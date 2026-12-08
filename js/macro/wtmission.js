'use strict';
// ---------- Regras puras das missões no mundo de tiles (etapa 8.8, feature 15). Camada macro: sem Three.js nem DOM ----------
// O quadro de cada cidade e vila é por tile; a missão aponta para um tile do grafo (destTile) e tem prazo em rodadas (due). Números: MS_* (mission-modifiers.js).
// Teste em Node: tests/macro/missao.js.

// Ids dos tiles dominados por bandidos (destino de entrega nunca é um deles).
const wtMsBandTiles = G => G.nodes.filter(n => wtOwnerOf(G, n.id) === 'bandit').map(n => n.id);
// Tile com prédio principal que serve de destino: cidade, vila ou tile com POI principal (terra, fora passagem e ponte).
const wtMsPoiTile = (G, id) => { const n = G.nodes[id]; return !!n && !n.mar && !n.ponteNode && n.tema !== 'passagem' && n.tema !== 'ponte' };
// Escolhe o tile de destino de uma entrega saindo de `from`: alcançável por terra, com prédio principal, não dominado por bandidos e diferente da origem. null se não há.
function wtMsDest(G, from, rg) {
  const h = wgHops(G, [from]), band = new Set(wtMsBandTiles(G));
  const opt = G.nodes.filter(n => n.id !== from && h[n.id] < Infinity && wtMsPoiTile(G, n.id) && !band.has(n.id)).map(n => n.id);
  return opt.length ? rg.pick(opt) : null;
}
// Prazo (em rodadas) de uma missão entre `from` e `to`: distância em tiles x MS_DEADLINE_PER_TILE, no mínimo MS_DEADLINE_MIN.
function wtMsDeadline(G, from, to) {
  const d = wgHops(G, [from])[to];
  return Math.max(MS_DEADLINE_MIN, Math.ceil((d < Infinity ? d : 0) * MS_DEADLINE_PER_TILE));
}
// Tile de terra (nunca mar nem ponte) onde a matilha de uma missão aparece, a MS_PACK_RANGE tiles de `from`. null se não há.
function wtMsPackTile(G, from, rg) {
  const h = wgHops(G, [from]), [a, b] = MS_PACK_RANGE;
  const opt = G.nodes.filter(n => !n.mar && !n.ponteNode && h[n.id] >= a && h[n.id] <= b).map(n => n.id);
  return opt.length ? rg.pick(opt) : null;
}
// A missão passou do prazo? (vale até a rodada `due`, inclusive)
const wtMsExpired = (m, round) => m.due !== undefined && m.due !== null && round > m.due;
