'use strict';
// ---------- Aba 🛡 Batalhões do Livro (feature 17 T1; só no mundo novo): criar, renomear, transferir soldados e localizar ----------
// Esquerda: "Novo batalhão" (abre a lista das suas cidades para escolher onde nasce) e um card por batalhão. Direita: o selecionado (LB.bat).
// As regras (custo, teto, onde pode) ficam em macro/worldturn.js (wtCreateCheck, wtDonateCheck); textos em texts/battalion-texts.js.
const batWhy = w => TXT_BAT_WHY[w] || '';
const batMyList = () => batList('player');
const batSel = () => { const L = batMyList(); return L.find(b => b.id === LB.bat) || L[0] || null };
const batTileName = (G2, b) => wtName(G2, wtNode(b.tile));
// Botão apagado não recebe o mouse: o motivo vai no título de um invólucro (span.batw), que sim recebe (ver CSS .batw).
const batBtn = (attrs, label, why) => '<span class="batw"' + (why ? ' title="' + batWhy(why) + '"' : '') + '><button ' + attrs + (why ? ' disabled' : '') + '>' + label + '</button></span>';
const batWrap = (btn, why) => { const s = document.createElement('span'); s.className = 'batw'; if (why) s.title = batWhy(why); s.appendChild(btn); return s };
function batBookPages() {
  const G2 = wtGraph(), L = batMyList(), sel = batSel();
  if (!G2) return ['<p>' + TXT_BAT_NONE + '</p>', ''];
  let l = '<h3>' + TXT_BAT_TAB + '</h3>';
  if (LB.batNew) {   // escolha da cidade onde o novo batalhão nasce
    l += '<h4>' + TXT_BAT_PICK_CITY + '</h4>';
    const cities = G2.nodes.filter(n => wtMine(G2, n.id));
    l += cities.map(n => { const c = wtCreateCheck(G2, n.id);
      return batBtn('class="ldcity" data-a="bk-newat" data-id="' + n.id + '"', '<span>' + (n.home ? '🏛 ' : '') + wtName(G2, n.id) + '</span><em>'
        + (c.cost || c.pt ? txtBatCost(c.pt ? ECON.act.battalion : 0, c.cost) : '') + '</em>', c.why) }).join('');
    l += '<button data-a="bk-newno">Voltar</button>';
    return [l, batDetail(G2, sel)];
  }
  const any = G2.nodes.filter(n => wtMine(G2, n.id)).map(n => wtCreateCheck(G2, n.id));
  const first = any.find(c => !c.why), why = first ? '' : (any[0] ? any[0].why : 'cidade'), c0 = first || any[0] || { cost: 0, pt: false };
  l += batBtn('class="gold" data-a="bk-new"', TXT_BAT_NEW + ' ' + (c0.cost || c0.pt ? txtBatCost(c0.pt ? ECON.act.battalion : 0, c0.cost) : ''), why);
  l += L.length ? L.map((b, i) => '<button class="ldcity' + (sel && b.id === sel.id ? ' sel' : '') + '" data-a="bk-sel" data-id="' + b.id + '"><span>' + txtBatCard(i + 1, b, batTotal(b))
    + '</span><small>' + batTileName(G2, b) + '</small></button>').join('') : '<p>' + TXT_BAT_NONE + '</p>';
  return [l, batDetail(G2, sel)];
}
// Lado direito: nome, soldados (com Transferir) e localização (com Ver no mapa).
function batDetail(G2, b) {
  if (!b) return '';
  const others = batMyList().filter(x => x !== b);
  let why = ''; if (!others.length) why = 'sem_outro';
  else { const cs = others.map(o => wtDonateCheck(G2, b.id, o.id).why); if (cs.every(x => x)) why = cs[0] }
  return '<h3>' + b.nome + ' <button class="ldmini" data-a="bk-ren" data-id="' + b.id + '">' + TXT_BAT_RENAME + '</button></h3>'
    + '<h4>Soldados</h4><p>' + txtBatSoldiers(batTotal(b)) + '</p>' + batBtn('data-a="bk-tr" data-id="' + b.id + '"', TXT_BAT_TRANSFER + ' '
    + txtBatCost(WT.donateCost, 0), why)
    + '<h4>Localização</h4><p>' + txtBatWhere(batTileName(G2, b)) + '</p><button data-a="bk-see" data-id="' + b.id + '">' + TXT_BAT_SEE_MAP + '</button>';
}
// Cliques da aba (chamado por bookClick quando data-a começa com "bk-"). Devolve para renderBook rodar depois.
function batBookClick(t) {
  const G2 = wtGraph(), a = t.dataset.a, b = batGet(+t.dataset.id);
  if (a === 'bk-sel') LB.bat = +t.dataset.id;
  else if (a === 'bk-new') LB.batNew = true;
  else if (a === 'bk-newno') LB.batNew = false;
  else if (a === 'bk-newat') { const r = wtCreate(G2, +t.dataset.id); if (r.ok) { LB.bat = r.b.id; LB.batNew = false } }
  else if (a === 'bk-ren' && b) { batAskName(b); return false }
  else if (a === 'bk-tr' && b) { batTransferWin(G2, b); return false }
  else if (a === 'bk-see' && b) { closePanel(); wm3CaravanGoto(wtNode(b.tile)); return false }
  return true;
}
// Janela para renomear.
function batAskName(b) {
  const w = UI.window({ title: TXT_BAT_RENAME_ASK, width: 340, z: 60 }), inp = document.createElement('input');
  inp.type = 'text'; inp.maxLength = BAT_NAME_MAX; inp.value = b.nome; inp.style.width = '100%'; w.body.appendChild(inp);
  const ok = () => { const v = inp.value.trim().slice(0, BAT_NAME_MAX); if (v) b.nome = v; w.close(); w.el.remove(); renderBook() };
  w.foot.append(UI.button('OK', 'gold', ok), UI.button('Cancelar', 'alt', () => { w.close(); w.el.remove() }));
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') ok() }; w.open(); inp.focus(); inp.select();
}
// Popup de transferência: escolhe qualquer outro batalhão seu (botões) e a quantidade na barra deslizante. onDone: o que atualizar depois (padrão: o Livro).
function batTransferWin(G2, from, onDone) {
  const others = batMyList().filter(x => x !== from); if (!others.length) return;
  const w = UI.window({ title: txtBatTransferTitle(from.nome), width: 380, z: 60 });
  let to = others.find(o => !wtDonateCheck(G2, from.id, o.id).why) || others[0];
  const box = document.createElement('div'); w.body.appendChild(box);
  const draw = () => {
    const c = wtDonateCheck(G2, from.id, to.id); box.innerHTML = '';
    for (const o of others) { const bt = UI.button(txtBatTransferTo(o.nome) + ' (' + batTotal(o) + ')', o === to ? 'gold' : 'alt', () => { to = o; draw() });
      const why = wtDonateCheck(G2, from.id, o.id).why; bt.style.display = 'block'; bt.style.margin = '3px 0'; box.appendChild(batWrap(bt, why)) }
    const lab = document.createElement('p'), r = document.createElement('input');
    r.type = 'range'; r.min = 1; r.max = Math.max(1, c.max); r.value = Math.max(1, Math.ceil(c.max / 2)); r.style.width = '100%'; r.disabled = !!c.why;
    lab.textContent = c.why ? batWhy(c.why) : txtBatTransferN(+r.value); r.oninput = () => { lab.textContent = txtBatTransferN(+r.value) };
    box.append(lab, r); box.dataset.r = ''; box._r = r; ok.disabled = !!c.why; okBox.title = c.why ? batWhy(c.why) : '';
  };
  const ok = UI.button(TXT_BAT_TRANSFER_OK + ' ' + txtBatCost(WT.donateCost, 0), 'gold', () => {
    wtDonate(G2, from.id, to.id, +box._r.value); w.close(); w.el.remove(); if (onDone) onDone(); else renderBook() });
  const okBox = batWrap(ok, '');
  w.foot.append(okBox, UI.button('Cancelar', 'alt', () => { w.close(); w.el.remove() }));
  draw(); w.open();
}
