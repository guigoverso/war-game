'use strict';
// ---------- Mini-facção local de cada tile neutro ou de bandidos (feature 17, T3; só no mundo novo). Camada macro: sem Three.js nem DOM ----------
// Todo tile de terra (fora cidade e capital; a vila entrou na T4) tem na ficha STATE.tiles['w'+id].mf: nome da mini-facção, nome do bando, personalidade (ind|mer|hos), requisito de
// anexação (luta|tributo|favores), bandeira, e o sorteio dos POIs de bandidos (sd = semente do tile, rr = quantas vezes já trocou, pct = % de POIs secundários com
// bandidos, nx = rodadas até a próxima troca). A ficha vale enquanto o tile é neutro ou dos bandidos;
// a conversa, a guerra, o tributo, as missões e o cartão de anexar (T4) leem esta ficha. Números em MINIFAC (minifac-modifiers.js), nomes em minifac-texts.js.
// Teste em Node: tests/macro/minifac.js.

// Tile que pode ter mini-facção: terra, fora cidade e capital. A vila neutra também tem (T4: o prefeito é o líder); cidade neutra e capital não (facções NPC na 8.11).
const mfLand = n => !!n && !n.mar && !n.ponteNode && !n.home && n.tema !== 'cidade';
// Dono do tile que mantém a mini-facção ativa: neutro (null) ou bandidos.
const mfActiveOwner = o => o === null || o === undefined || o === 'bandit';
const mfFlagCount = () => (typeof FAC_FLAGS !== 'undefined' ? FAC_FLAGS.length : 20);

// Sorteia um índice de nome que ainda não foi usado (a lista que acabar recomeça).
function mfPickName(rg, total, used) {
  if (used.size >= total) used.clear();
  let k = rg.int(0, total - 1); while (used.has(k)) k = (k + 1) % total;
  used.add(k); return k;
}
// Requisito: a personalidade pede o próprio com MINIFAC.reqOwn; o resto se divide igual entre os outros dois.
function mfPickReq(rg, pers) {
  const own = MINIFAC.persReq[pers];
  if (rg.next() < MINIFAC.reqOwn) return own;
  const others = Object.values(MINIFAC.persReq).filter(r => r !== own);
  return others[rg.int(0, others.length - 1)];
}
function mfPickPers(rg) {
  const W = MINIFAC.persWeight, ks = Object.keys(W), tot = ks.reduce((s, k) => s + W[k], 0);
  let r = rg.next() * tot; for (const k of ks) { r -= W[k]; if (r < 0) return k }
  return ks[ks.length - 1];
}
// Ficha nova da mini-facção do tile `id` (nomes ainda não usados em `usedN`/`usedB`, conjuntos de índices).
function mfCreate(G, id, usedN, usedB) {
  const rg = new RNG((G.seed * 7919 + id * 104729 + 211) >>> 0), pers = mfPickPers(rg), nf = mfFlagCount();
  return {
    kn: mfPickName(rg, MF_NAME_TOTAL, usedN), bn: mfPickName(rg, MF_BAND_TOTAL, usedB), pers, req: mfPickReq(rg, pers),
    fl: rg.int(0, nf - 1), fb: rg.int(0, nf - 1), item: MINIFAC.tribItems[rg.int(0, MINIFAC.tribItems.length - 1)],
    favN: rg.int(MINIFAC.favN[0], MINIFAC.favN[1]), sd: rg.int(1, 1e9), rr: 0, pct: rg.int(MINIFAC.secPct[0], MINIFAC.secPct[1]),
    nx: rg.int(MINIFAC.flipEvery[0], MINIFAC.flipEvery[1]),
  };
}
// Garante a ficha de TODO tile de terra que ainda não tem (ordem do id: o resultado de um mundo novo é sempre o mesmo). Nomes não se repetem no mundo.
function mfEnsureAll(G) {
  const T = tileStatesAll(), usedN = new Set(), usedB = new Set(), falta = [];
  for (const n of G.nodes) {
    if (!mfLand(n)) continue;
    const m = (T[wtKey(n.id)] || {}).mf;
    if (m) { usedN.add(m.kn); usedB.add(m.bn) } else falta.push(n.id);
  }
  for (const id of falta) tileSt(wtKey(id)).mf = mfCreate(G, id, usedN, usedB);
  return falta.length;
}
// Ficha da mini-facção do tile `id` (cria todas se faltam) ou null se o tile não tem (mar, cidade, vila, capital).
function mfOf(G, id) {
  const n = G && G.nodes[id]; if (!mfLand(n)) return null;
  const t = tileStatesAll()[wtKey(id)];
  if (!t || !t.mf) mfEnsureAll(G);
  return tileSt(wtKey(id)).mf;
}
// Ficha pronta para exibir: {nome, band, pers, req, ...ficha}; null se o tile não tem mini-facção.
function mfInfo(G, id) {
  const m = mfOf(G, id); if (!m) return null;
  return Object.assign({ id, nome: txtMfName(m.kn), band: txtMfBand(m.bn), bandido: tileOwner(wtKey(id), null) === 'bandit' }, m);
}

// ---- POIs secundários: quem nasce com bandidos ----
// O POI secundário `poiId` do tile `key` tem bandidos neste sorteio? Cada POI sorteia à parte (hash da semente do tile, da troca e do id) com a chance `pct`.
// Tile sem ficha (cidade, capital, cenário antigo): o mesmo 30-70% com semente fixa do tile (mfCityPct); cidade não troca, então o que se limpa fica limpo (C2-7).
function mfSecBandit(key, poiId) {
  const t = tileStatesAll()[key], m = t && t.mf;
  if (!m) { const sd = mfCitySeed(key); return hash2(poiId, 7, sd) * 100 < mfCityPct(sd) }
  return hash2(poiId, m.rr, m.sd) * 100 < m.pct;
}
// Semente fixa de um tile sem mini-facção (número da chave 'wN' e a semente do mundo) e a % de POIs secundários com bandidos dele (entre MINIFAC.secPct).
const mfCitySeed = key => ((+String(key).replace(/\D/g, '') || 0) * 7919 + ((typeof wtGraph === 'function' && wtGraph() && wtGraph().seed) || 0)) | 0;
const mfCityPct = sd => MINIFAC.secPct[0] + Math.floor(hash2(sd, 3, 11) * (MINIFAC.secPct[1] - MINIFAC.secPct[0] + 1));
// Quem segura o POI principal de um tile neutro ou dos bandidos agora: 'bandit' se o dono do tile é 'bandit', senão neutro ('free').
const mfMainOwner = key => (tileOwner(key, null) === 'bandit' ? 'bandit' : 'free');

// ---- troca dos POIs a cada 2 a 5 rodadas ----
// O tile não troca com o jogador nele (mapa local carregado, dentro, ou batalhão parado nele) nem com missão ativa apontando para ele.
function mfBlocked(G, id) {
  const w = wtX(); if (w.local === id || w.inTile === id || (w.enc && w.enc.tile === id)) return true;
  if (batList('player').some(b => wtNode(b.tile) === id)) return true;
  const M = STATE.ms && STATE.ms.taken || [];
  return M.some(m => m.markTile === id || m.destTile === id);
}
// Sorteia de novo os POIs do tile (já sem o jogador nele): novo sorteio dos secundários e, com MINIFAC.mainFlip, o principal troca de lado (bandidos <-> neutro).
// Os POIs que o jogador tomou (ou de facção) ficam como estão: só os 'free' e 'bandit' guardados na ficha voltam ao sorteio. Devolve true se algo mudou.
function mfFlip(G, id) {
  const key = wtKey(id), m = mfOf(G, id), t = tileSt(key), rg = new RNG((m.sd * 31 + m.rr * 977 + 5) >>> 0);
  m.rr++; m.pct = rg.int(MINIFAC.secPct[0], MINIFAC.secPct[1]);
  const P = t.poi && t.poi.pois;
  const X = t.poi && t.poi.x;   // o "limpo" do jogador (conq/clr) some junto: o POI volta ao sorteio (C2-3)
  if (P) for (const k in P) if (P[k] === 'free' || P[k] === 'bandit') { delete P[k]; if (X && X.conq) delete X.conq[k]; if (X && X.clr) delete X.clr[k]; if (X && X.rew && X.rew[k]) X.rew[k].band = false }
  if (wtDominable(G, id) && !wtTollTile(G, id) && rg.next() < MINIFAC.mainFlip) tileOwnerSet(key, tileOwner(key, null) === 'bandit' ? null : 'bandit');
  m.nx = rg.int(MINIFAC.flipEvery[0], MINIFAC.flipEvery[1]);
  return true;
}
// Uma rodada passou (fim do turno do Comandante, wtEnd): conta as rodadas de cada tile neutro ou dos bandidos e troca os POIs de quem chegou a zero. Tile bloqueado
// (mfBlocked) tenta de novo na rodada seguinte. Silencioso. Devolve os ids dos tiles que trocaram.
function mfRound(G) {
  const out = [];
  for (const n of G.nodes) {
    if (!mfLand(n)) continue;
    const key = wtKey(n.id), o = tileOwner(key, null); if (!mfActiveOwner(o)) continue;
    const m = mfOf(G, n.id); m.nx--; if (m.nx > 0) continue;
    if (mfBlocked(G, n.id)) { m.nx = 1; continue }
    try { mfFlip(G, n.id); out.push(n.id) } catch (e) { m.nx = 1; console.error(e) }   // ficha estranha não trava o fim do turno (C2-1)
  }
  if (out.length && typeof WM !== 'undefined') WM.key = null;   // o mapa mundi refaz as bandeiras
  return out;
}
