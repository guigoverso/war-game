'use strict';
// ---------- Conversa com o líder da mini-facção e cartão de anexar (feature 17, T4; só no mundo novo ?mundo=1) ----------
// Caixa de diálogo (UI.window): saudação (por personalidade) -> o jogador pede a terra -> reação (com a variação quando o requisito foge da personalidade) -> condições
// (por requisito) -> opções (guerra sempre; tributo e favores só se pedidos; "Outro dia") -> reação. As regras ficam em macro/mfannex.js; o lado local em local/mflocal.js.
// Cartão do Líder "Anexação" (política sem sorteio, como o antigo "Terras livres"): vem da fila mfDueCards, no turno do Líder seguinte ao requisito cumprido.

let MFT = null;   // conversa aberta: {win, h, n, log}
const mfTalkWho = (h, k) => k === 'voce' ? TXT_MF_WHO.voce : mfVila(h) ? TXT_MF_WHO.prefeito : TXT_MF_WHO.lider;
// Uma fala na caixa (quem fala em negrito).
function mfTalkLine(k, txt) {
  const p = document.createElement('p'); p.style.cssText = 'margin:6px 0;line-height:1.45' + (k === 'voce' ? ';color:#9ad0ff' : '');
  const b = document.createElement('b'); b.textContent = mfTalkWho(MFT.h, k) + ': '; p.append(b, document.createTextNode(txt));
  MFT.log.appendChild(p); MFT.log.scrollTop = MFT.log.scrollHeight;
  if (k !== 'voce' && MFT.n) npcSay(MFT.n, txt);
}
// Troca os botões do rodapé: [{label, fn, cls, dis, sub}] (sub = texto pequeno embaixo, como o preço do tributo).
function mfTalkButtons(list) {
  const f = MFT.win.foot; f.innerHTML = '';
  for (const o of list) {
    const b = UI.button(o.label, o.cls || 'gold', o.fn); b.style.cssText = 'display:block;width:100%;margin:5px 0;text-align:left';
    if (o.sub) { const s = document.createElement('small'); s.style.cssText = 'display:block;opacity:.85'; s.textContent = o.sub; b.appendChild(s) }
    f.appendChild(b);
  }
}
const mfTalkClose = () => { if (MFT) { MFT.win.close(); MFT.win.el.remove(); MFT = null } };
const mfTalkEnd = () => mfTalkButtons([{ label: TXT_MF_CLOSE, cls: 'alt', fn: mfTalkClose }]);
// Abre a conversa com o líder `n` (NPC) do tile carregado.
function mfTalkOpen(n) {
  const h = mfHere(), f = h && mfInfo(h.G2, h.id), m = h && mfTalkable(h.G2, h.id); if (!f || !m || MFT) return;
  const win = UI.window({ title: txtMfTalkTitle(f.nome), width: 520, z: 60 }), log = document.createElement('div');
  log.style.cssText = 'max-height:46vh;overflow:auto;text-align:left;font-size:16px'; win.body.appendChild(log);
  MFT = { win, h, n, log }; win.open();
  if (m.card) { mfTalkLine('lider', m.favOk ? TXT_MF_SAY.favFeito : TXT_MF_SAY.palavra); return mfTalkEnd() }
  if (m.war === STATE.round) { mfTalkLine('lider', TXT_MF_WAR_LEADER); return mfTalkEnd() }
  mfTalkLine('lider', TXT_MF_HELLO[m.pers]);
  mfTalkButtons([{ label: TXT_MF_ASK_BTN, fn: mfTalkAsk }, { label: TXT_MF_OPT.depois, cls: 'alt', fn: mfTalkLater }]);
}
// Reação ao pedido: a da personalidade ou, quando o requisito foge dela, a variação (MINIFAC.offSay).
const mfTalkReact = m => (m.req !== MINIFAC.persReq[m.pers] && Math.random() < MINIFAC.offSay && TXT_MF_REACT_OFF[m.pers + m.req]) || TXT_MF_REACT[m.pers];
function mfTalkAsk() {
  const { h } = MFT, m = mfTalkable(h.G2, h.id); if (!m) return mfTalkClose();
  mfTalkLine('voce', TXT_MF_ASK_SAY);
  if (m.favLeft > 0 && !mfMsHere(h).length) mfFavGiven(h.G2, h.id, 0);   // as missões foram abandonadas no livro: os favores voltam a ser pedidos
  if (m.favLeft > 0) { mfTalkLine('lider', TXT_MF_SAY.favMeio); return mfTalkOptions(m, true) }   // favores pela metade: só guerra ou outro dia
  mfTalkLine('lider', mfTalkReact(m)); mfTalkLine('lider', TXT_MF_COND[m.req]); mfTalkOptions(m, false);
}
function mfTalkOptions(m, onlyWar) {
  const L = [{ label: TXT_MF_OPT.guerra, cls: 'red', fn: mfTalkWar }];
  if (!onlyWar && m.req === 'tributo' && !m.paid) {
    L.push({ label: TXT_MF_OPT.tributo, fn: mfTalkTrib, sub: txtMfTribPrice(MINIFAC.tribGold, MINIFAC.tribQty, itemDef(m.item).name.toLowerCase()) });
  }
  if (!onlyWar && m.req === 'favores' && !(m.fav > 0)) L.push({ label: TXT_MF_OPT.favores, fn: mfTalkFav });
  L.push({ label: TXT_MF_OPT.depois, cls: 'alt', fn: mfTalkLater });
  mfTalkButtons(L);
}
function mfTalkLater() { mfTalkLine('voce', TXT_MF_OPT.depois); mfTalkLine('lider', TXT_MF_SAY.depois); mfTalkEnd() }
function mfTalkWar() {
  mfTalkLine('voce', TXT_MF_WAR_YOU); mfTalkLine('lider', TXT_MF_WAR_LEADER);
  mfTalkButtons([]); setTimeout(() => { mfTalkClose(); mfWarDeclare() }, 1600);
}
function mfTalkTrib() {
  const { h } = MFT, m = mfTalkable(h.G2, h.id); if (!m) return mfTalkClose();
  mfTalkLine('voce', TXT_MF_OPT.tributo);
  const ok = mfTribPay(h.G2, h.id, invCount(m.item), n => invRemove(m.item, n));
  if (ok) sfx('coin', 0);
  mfTalkLine('lider', ok ? TXT_MF_SAY.tribPago : TXT_MF_SAY.tribPouco); mfTalkEnd();
}
function mfTalkFav() {
  const { h } = MFT; mfTalkLine('voce', TXT_MF_OPT.favores);
  mfTalkLine('lider', mfFavGive(h) ? TXT_MF_SAY.favVer : TXT_MF_SAY.favMeio); mfTalkEnd();
}

// ---------- cartão de anexar (turno do Líder) ----------
// Cartões devidos para facDueList (factions.js): um por tile da fila, até o limite da rodada.
const mfDueList = () => (mapMundoOn() && wtGraph() ? mfDueCards().map(e => ({ pid: 'mfanexar', city: -1, round: STATE.round, data: { tile: e.tile } })) : []);
const mfCardTile = data => wtName(wtGraph(), data.tile);
function mfCardText(data) {
  const e = mfCardOf(data.tile), f = mfInfo(wtGraph(), data.tile); if (!f) return '';
  return e && e.kind === 'band' ? txtMfCardBand(f.band) : txtMfCardReq(f.nome);
}
// "Ver no mapa" do cartão: fecha a janela (o cartão segue pendente) e abre o mapa mundi no tile dele.
function mfCardSee(tile) { if (typeof polWin !== 'undefined' && polWin) polWin.close(); wm3CaravanGoto(tile) }
definePolicy({ id: 'mfanexar', name: TXT_MF_CARD_NAME, city: false, noRoll: true, cool: 0, flex: true,
  cond: () => mfDueList().length > 0,
  title: (c, data) => mfCardTile(data),
  listLabel: (c, data) => mfCardTile(data),
  text: (c, data) => mfCardText(data),
  extra: (c, data) => '<button onclick="mfCardSee(' + data.tile + ')">' + TXT_MF_CARD_SEE + '</button>',
  options: [
    { k: 'A', label: TXT_MF_CARD_OPT.anexar, type: 'buff', eff: () => '',
      apply: x => {
        const id = x.data.tile, e = mfCardOf(id);
        mfAnnex(wtGraph(), id, 'player', e && e.forca, e && e.why); mfCardDone(id); if (typeof msFixActive === 'function') msFixActive();
      } },
    { k: 'B', label: TXT_MF_CARD_OPT.deixar, type: 'neutral', eff: () => '',
      apply: x => { const id = x.data.tile; mfLeave(wtGraph(), id); mfCardDone(id); if (typeof msFixActive === 'function') msFixActive() } },
  ] });
