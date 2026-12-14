'use strict';
// ---------- Anexação dos tiles de mini-facção (feature 17, T4; só no mundo novo ?mundo=1). Camada macro: sem Three.js nem DOM ----------
// O jogador anexa um tile neutro pela conversa com o líder da mini-facção (luta, tributo ou favores) ou limpando o tile dos bandidos; o requisito cumprido (ou a vitória
// no Ataque) põe o tile na fila do cartão de anexar, que aparece no turno do Líder seguinte (até mfAnnexCap cartões por rodada; o resto espera). Tomar à força
// quando a mini-facção pedia tributo ou favores deixa o tile ressentido por MINIFAC.resentRounds rodadas (renda pela metade, comércio fechado).
// Estado: na ficha mf do tile (macro/minifac.js) card (cartão na fila), paid (tributo pago), fav/favLeft (missões dadas e as que faltam), favOk, war (rodada da guerra
// aberta: declarada na conversa ou por tiros), shot; STATE.wt.mfq = fila [{tile, kind:'req'|'band', r, forca, why}]; STATE.wt.mfAnx = {r, n} cartões decididos na rodada;
// STATE.tiles[chave].ress = {until, why}; STATE.tiles[chave].raidOf = 'player' (tile seu tomado por raid: retomá-lo devolve na hora, sem cartão).
// Números em MINIFAC (minifac-modifiers.js); textos em minifac-texts.js. Teste em Node: tests/macro/anexar.js.

const mfQueue = () => { const w = wtX(); return w.mfq || (w.mfq = []) };
// Ficha da mini-facção do tile `id` se ela está de pé e conversa (tile neutro, nem seu, nem de facção, nem dos bandidos); senão null.
function mfTalkable(G, id) {
  const m = mfOf(G, id); if (!m) return null;
  const o = tileOwner(wtKey(id), null); return o === null || o === undefined ? m : null;
}
// Guerra aberta com a mini-facção NESTA rodada (declarada na conversa ou por tiros): o Ataque começa ao chegar ao prédio principal.
const mfWarOn = (G, id) => { const m = mfTalkable(G, id); return !!m && m.war === STATE.round };
// Abre a guerra (shot = começou atirando, sem conversa). Devolve true se abriu agora.
function mfWarStart(G, id, shot) {
  const m = mfTalkable(G, id); if (!m || m.war === STATE.round || m.card) return false;
  m.war = STATE.round; if (shot) m.shot = true; return true;
}

// ---- fila do cartão de anexar ----
// Põe o tile na fila (uma vez só). kind 'req' (mini-facção: requisito cumprido ou vencida no Ataque) ou 'band' (tile dos bandidos limpo). forca = tomado à força.
function mfCardQueue(G, id, kind, forca) {
  const q = mfQueue(), m = mfOf(G, id); if (!m || q.some(e => e.tile === id)) return false;
  q.push({ tile: id, kind, r: STATE.round, forca: !!forca, why: m.req }); m.card = true; return true;
}
const mfCardsUsed = () => { const a = wtX().mfAnx; return a && a.r === STATE.round ? a.n : 0 };
const mfCardsCap = () => mfAnnexCap(STATE.rd && STATE.rd.lvl);
// Cartões devidos neste turno do Líder: os enfileirados em rodadas anteriores, até o limite da rodada (o resto espera a seguinte, sem se perder).
function mfDueCards() {
  const left = Math.max(0, mfCardsCap() - mfCardsUsed());
  return mfQueue().filter(e => e.r < STATE.round).slice(0, left);
}
const mfCardOf = id => mfQueue().find(e => e.tile === id) || null;
// O cartão do tile foi decidido (Anexar ou Deixar): sai da fila. Só Anexar (o tile ficou seu) conta no limite da rodada; Deixar não ocupa vaga (C2-10).
function mfCardDone(id) {
  const w = wtX(), q = mfQueue(), i = q.findIndex(e => e.tile === id); if (i >= 0) q.splice(i, 1);
  if (!w.mfAnx || w.mfAnx.r !== STATE.round) w.mfAnx = { r: STATE.round, n: 0 };
  if (tileOwner(wtKey(id), null) === 'player') w.mfAnx.n++;
}

// ---- anexar e deixar ----
// A mini-facção volta ao começo (nada pago, nenhum favor, sem guerra nem cartão).
function mfReset(G, id) {
  const m = mfOf(G, id); if (!m) return;
  m.card = false; m.paid = false; m.fav = 0; m.favLeft = 0; m.favOk = false; m.war = 0; m.shot = false;
}
// O tile passa a `dono` ('player' ou número de facção): os POIs neutros guardados na ficha passam junto; as missões de favor do tile caem; tomado à força quando o
// requisito não era luta, o tile seu fica ressentido. O lado local (POIs do tile carregado) segue por mfAnnexLocal (local/mflocal.js).
function mfAnnex(G, id, dono, forca, why) {
  const key = wtKey(id), t = tileSt(key); tileOwnerSet(key, dono);
  const P0 = t.poi && t.poi.pois; if (P0) for (const k in P0) if (P0[k] === 'free') P0[k] = dono;
  mfReset(G, id); delete t.raidOf;
  if (dono === 'player' && forca && why && why !== 'luta') t.ress = { until: STATE.round + MINIFAC.resentRounds - 1, why };
  if (STATE.ms && Array.isArray(STATE.ms.taken)) STATE.ms.taken = STATE.ms.taken.filter(m => !(m.src === 'mf' && m.tile === id));
  if (typeof mfAnnexLocal === 'function') mfAnnexLocal(id, dono);
  if (typeof WM !== 'undefined') WM.key = null;   // o mapa mundi refaz as bandeiras
  return true;
}
// Quem fica com o tile se o jogador o deixa: a facção NPC com mais tiles colados a ele (aresta do grafo; empate = sorteio pela semente e pela rodada); null sem fronteira.
function mfLeaveTo(G, id) {
  const cnt = {};
  for (const a of G.adj[id]) { const o = wtOwnerOf(G, a.to); if (typeof o === 'number' && o !== 0) cnt[o] = (cnt[o] || 0) + 1 }
  const ks = Object.keys(cnt).map(Number); if (!ks.length) return null;
  const top = Math.max(...ks.map(k => cnt[k])), best = ks.filter(k => cnt[k] === top).sort((a, b) => a - b);
  return best[new RNG((G.seed * 131 + id * 7919 + STATE.round * 17 + 3) >>> 0).int(0, best.length - 1)];
}
// "Deixar" no cartão: a facção vizinha anexa (mfLeaveTo) ou o tile volta à mini-facção, do zero. Devolve o id da facção ou null.
function mfLeave(G, id) {
  const f = mfLeaveTo(G, id);
  if (f !== null) mfAnnex(G, id, f); else mfReset(G, id);
  return f;
}

// ---- tributo (Mercantis) ----
// Itens do armazém único (STATE.rd.shared.store; warehouse.js) de um tipo, e tirar n deles. Devolve quantos tirou.
const mfStore = () => (STATE.rd && STATE.rd.shared && Array.isArray(STATE.rd.shared.store) ? STATE.rd.shared.store : []);
const mfStoreCount = id => mfStore().reduce((s, x) => s + (x && x.id === id ? x.n : 0), 0);
function mfStoreTake(id, n) {
  const S = mfStore(); let left = n;
  for (let i = 0; i < S.length && left > 0; i++) {
    const s = S[i]; if (!s || s.id !== id) continue;
    const k = Math.min(left, s.n); s.n -= k; left -= k; if (s.n <= 0) S[i] = null;
  }
  return n - left;
}
// Dá para pagar o tributo? Ouro do saldo (sem dívida) e os itens do armazém mais `bag` (os da bolsa, contados pelo lado local).
const mfTribOk = (m, bag) => Ledger.get('gold') >= MINIFAC.tribGold && mfStoreCount(m.item) + (bag || 0) >= MINIFAC.tribQty;
// Paga o tributo: ouro do saldo, itens do armazém primeiro e o que faltar da bolsa (takeBag(n) tira da bolsa). Enfileira o cartão. Devolve true se pagou.
function mfTribPay(G, id, bag, takeBag) {
  const m = mfTalkable(G, id); if (!m || m.req !== 'tributo' || m.paid || !mfTribOk(m, bag)) return false;
  Ledger.add('gold', -MINIFAC.tribGold);
  const rest = MINIFAC.tribQty - mfStoreTake(m.item, MINIFAC.tribQty); if (rest > 0 && takeBag) takeBag(rest);
  m.paid = true; mfCardQueue(G, id, 'req', false); return true;
}

// ---- favores (Hospitaleiras) ----
// Plano das missões a partir dos POIs do tile carregado (pois = [{id, owner, main, name}]): limpar um POI dos bandidos, resgatar alguém preso num POI dos bandidos e
// entregar algo num POI neutro (só com 2+ POIs neutros no tile, contando o principal; nunca num POI dos bandidos). Até favN, sem repetir o tipo, sorteados pela semente.
// Devolve [{kind:'clean'|'resc'|'deliv', poiId, poiName, who}] (vazio se o tile não permite nenhuma agora).
function mfFavPlan(G, id, pois) {
  const m = mfOf(G, id); if (!m) return [];
  const rg = new RNG((m.sd * 13 + STATE.round * 101 + 7) >>> 0), byId = (a, b) => a.id - b.id;
  const band = pois.filter(p => !p.main && p.owner === 'bandit').sort(byId), free = pois.filter(p => p.owner === 'free'), sec = free.filter(p => !p.main).sort(byId);
  const kinds = []; if (band.length) kinds.push('clean', 'resc'); if (free.length >= 2 && sec.length) kinds.push('deliv');
  const pick = rg.shuffle(kinds).slice(0, m.favN), b0 = band.length ? rg.int(0, band.length - 1) : 0, out = [];
  for (const k of ['clean', 'resc', 'deliv']) {
    if (!pick.includes(k)) continue;
    const p = k === 'clean' ? band[b0] : k === 'resc' ? band[(b0 + 1) % band.length] : sec[rg.int(0, sec.length - 1)];
    out.push({ kind: k, poiId: p.id, poiName: p.name, who: k === 'resc' ? rg.int(0, 999) : 0 });
  }
  return out;
}
// As missões do plano foram dadas (a conversa as põe no livro): a ficha guarda quantas faltam.
function mfFavGiven(G, id, n) { const m = mfOf(G, id); if (m) { m.fav = n; m.favLeft = n } }
// Uma missão de favor do tile foi cumprida; a última enfileira o cartão. Devolve true se era a última.
function mfFavDone(G, id) {
  const m = mfTalkable(G, id); if (!m || !(m.favLeft > 0)) return false;
  m.favLeft--; if (m.favLeft > 0) return false;
  m.favOk = true; mfCardQueue(G, id, 'req', false); return true;
}

// ---- guerra vencida e tile dos bandidos limpo ----
// Ataque vencido num tile que não era seu (wtRetakeEnd, wtraid.js): mini-facção vencida = cartão com conquista à força (ressentimento se o requisito não era luta);
// tile dos bandidos limpo = cartão sem ressentimento. O tile fica neutro até o cartão.
function mfConquered(G, id) {
  const m = mfOf(G, id); if (!m) return false;
  const band = tileOwner(wtKey(id), null) === 'bandit';
  if (band) tileOwnerSet(wtKey(id), null);
  return mfCardQueue(G, id, band ? 'band' : 'req', !band && m.req !== 'luta');
}

// ---- ressentimento ----
// Ficha do ressentimento do tile `id` se ainda vale nesta rodada: {until, why}; senão null.
const mfResent = id => { const t = tileStatesAll()[wtKey(id)], r = t && t.ress; return r && STATE.round <= r.until ? r : null };
// Rodadas que faltam (contando a atual).
const mfResentLeft = id => { const r = mfResent(id); return r ? r.until - STATE.round + 1 : 0 };
// Multiplicador da renda do tile (wtIncome, wtRoundEconomy).
const mfIncomeMul = id => (mfResent(id) ? MINIFAC.resentIncome : 1);
