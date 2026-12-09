'use strict';
// ---------- Rebelião no mundo novo (etapa 8.9, feature 16; regras 1 a 6). Camada macro: sem Three.js nem DOM ----------
// Cidade SUA (não a capital) com humor de tile em RAID_MOOD_MIN (-4) se rebela no fim da rodada: o tile vira 'rebel' (neutro no mapa mundi), arde (chamas),
// as caravanas e missões dele caem e vem o cartão do turno do Líder. Estado: STATE.wt.reb = {tile, round, stage:'decide'|'wait', choice:null|'fight'|'recognize',
// color, flag (escolhidos pela facção rebelde), sup (facções que os apoiam), win (null = não decidida; true = rebeldes vencem)} e STATE.wt.rebLast (última rodada de fim).
// Lutar = Ataque ao prédio principal do tile (local/tilebattle.js, T3): vencer chama wtRebelWon. Sem luta, os rebeldes vencem no fim da rodada (o sorteio só escolhe facção nova ou anexação; sair do tile no meio do Ataque pausa: r.paused). Perder = wtRebelLeave:
// facção nova (STATE.reb.nfacs, como rebellion.js) ou anexada por quem apoiou; o tile passa a 'f<id>'. Números: REBT (rebel-modifiers.js). Teste: tests/macro/rebelioes.js.
// Cidade NPC não se rebela aqui: ainda não há donos NPC de tile (8.10).

const wtRebel = () => wtX().reb || null;
const wtRebelOn = id => { const r = wtRebel(); return !!r && r.tile === id };
const wtRebelNoUntil = id => { const s = tileStatesAll()[wtKey(id)]; return s && s.noReb ? s.noReb : 0 };
// Facções NPC do mapa carregado (vazio fora do navegador).
const wtRebelFacs = () => (typeof WORLD !== 'undefined' && WORLD.factions) || [];
// Facção de id `id` para o mapa mundi: as nascidas de rebelião (STATE.reb.nfacs) valem em qualquer tile aberto; WORLD.factions é refeita a cada tile carregado
// (ids de facções NPC não são estáveis até a 8.10) e por isso só serve de reserva. null = não existe.
function wtFacById(id) {
  const nf = typeof STATE !== 'undefined' && STATE.reb && STATE.reb.nfacs && STATE.reb.nfacs.find(f => f.id === id);
  return nf || wtRebelFacs().find(f => f.id === id) || null;
}
// A facção `id` é dona de algum tile (STATE.tiles)? Então não está destruída, mesmo sem cidade no mapa local carregado (factions.js, facDestroy).
const wtFacHasTiles = id => Object.keys(tileStatesAll()).some(k => tileOwner(k, null) === 'f' + id);
// Cidade sua, que não é a capital, e livre para se rebelar (o criativo ignora o humor).
const wtRebelGoalOk = (G, id) => { const n = G.nodes[id]; return !!n && n.tema === 'cidade' && !n.home && !wtRebel() && wtOwnerOf(G, id) === 'player' };
// Cidades suas com humor no fundo e fora da folga de uma retomada recente.
const wtRebelCandidates = G => G.nodes.filter(n => wtRebelGoalOk(G, n.id) && wtMood(G, n.id) <= RAID_MOOD_MIN && wtRebelNoUntil(n.id) <= STATE.round).map(n => n.id);

// Facções que apoiam os rebeldes, pela relação delas com você (REBT.sup).
function wtRebelSupport(rg) {
  const out = [];
  for (const f of wtRebelFacs()) {
    if (typeof facCities === 'function' && !facCities(f.id).length) continue;
    const st = typeof relStatus === 'function' ? relStatus(f.id) : 'neutral';
    if (rg.chance(REBT.sup[st] || 0)) out.push(f.id);
  }
  return out;
}
// Cor e bandeira livres que a facção rebelde escolhe (nenhuma em uso pelo jogador nem por outra facção).
function wtRebelPalette(rg) {
  const me = (typeof facOf === 'function' && facOf(0)) || STATE.fac || {}, facs = wtRebelFacs();
  const nc = typeof FAC_COLORS !== 'undefined' ? FAC_COLORS.length : 12, nf = typeof FAC_FLAGS !== 'undefined' ? FAC_FLAGS.length : 12;
  const uc = new Set([me.color].concat(facs.map(f => f.color))), uf = new Set([me.flag].concat(facs.map(f => f.flag)));
  const fc = [...Array(nc).keys()].filter(i => !uc.has(i)), ff = [...Array(nf).keys()].filter(i => !uf.has(i));
  return { color: fc.length ? rg.pick(fc) : 0, flag: ff.length ? rg.pick(ff) : 0 };
}
// Começa a rebelião em `id`: tile rebelde, chamas, caravanas e missões do tile caem. Falha se já há outra ou se a cidade não é sua.
function wtRebelStart(G, id) {
  const w = wtX(); if (!wtRebelGoalOk(G, id)) return false;
  const rg = wtRng(G), pal = wtRebelPalette(rg);
  w.reb = { tile: id, round: STATE.round, stage: 'decide', choice: null, sup: wtRebelSupport(rg), color: pal.color, flag: pal.flag, win: null };
  wtAnnex(G, id, 'rebel'); wtFireSet(id); tileSt(wtKey(id)).humor = RAID_MOOD_MIN;
  w.actors = w.actors.filter(a => !(a.kind === 'caravan' && a.own === 'player' && (a.city === id || a.route.includes(id))));
  if (typeof STATE.ms !== 'undefined' && STATE.ms && STATE.ms.taken && typeof msDrop === 'function')
    for (const m of STATE.ms.taken.slice()) if (m.tile === id || m.destTile === id) msDrop(m);
  wtLog(txtRebelStart(wtName(G, id)));
  return true;
}
// Fim de rodada sem rebelião em curso: sorteia a cidade mais descontente (a folga entre rebeliões vale). Devolve o tile ou -1.
function wtRebelCheck(G) {
  const w = wtX(); if (w.reb || STATE.round - (w.rebLast === undefined ? -99 : w.rebLast) < REBT.cool) return -1;
  const c = wtRebelCandidates(G).sort((a, b) => wtMood(G, a) - wtMood(G, b) || a - b); if (!c.length) return -1;
  return wtRebelStart(G, c[0]) ? c[0] : -1;
}
// A escolha do cartão: 'fight' (vai lutar no tile) ou 'recognize' (a cidade sai na hora e as outras ficam mais descontentes).
// Retrato da decisão (para rever o cartão no Livro, só leitura): vale enquanto a rebelião existir e até o fim da rodada em que acabou.
const wtRebelDecided = () => { const d = wtX().rebDec; return d && (wtRebel() || d.round === STATE.round) ? d : null };
function wtRebelChoose(G, choice) {
  const r = wtRebel(); if (!r || r.stage !== 'decide') return false;
  if (choice === 'fight' || choice === 'recognize') wtX().rebDec = { tile: r.tile, round: STATE.round, choice, nome: wtName(G, r.tile), sup: r.sup.slice() };
  if (choice === 'fight') { r.choice = 'fight'; r.stage = 'wait'; return true }
  if (choice !== 'recognize') return false;
  r.choice = 'recognize'; wtRebelLeave(G, REBT.relNew);
  for (const n of G.nodes) if (n.tema === 'cidade' && wtOwnerOf(G, n.id) === 'player') wtMoodShift(G, n.id, -REBT.upsetOthers);
  return true;
}
// Fecha a rebelião (qualquer fim): limpa o estado e marca a rodada para a folga.
function wtRebelEnd() { const w = wtX(); w.reb = null; w.rebLast = STATE.round }
// Os rebeldes foram vencidos (batalha ou sorteio): o tile é seu de novo, humor REBT.moodAfterWin e REBT.noReb rodadas sem rebelião.
function wtRebelWon(G) {
  const r = wtRebel(); if (!r) return false;
  const id = r.tile, k = wtKey(id); wtAnnex(G, id, 'player'); tileSt(k).humor = REBT.moodAfterWin; tileSt(k).noReb = STATE.round + REBT.noReb; tileSt(k).fogo = 0;   // a cidade retomada deixa de arder
  wtLog(txtRebelWon(wtName(G, id))); wtRebelEnd(); return true;
}
// Facção nova com a cor e a bandeira que os rebeldes escolheram (guardada em STATE.reb.nfacs, que rebApply devolve ao carregar).
function wtRebelNewFaction(G, r, rg, rel) {
  const facs = wtRebelFacs(), id = Math.max(0, ...facs.map(f => f.id), ...(STATE.deadFacs || [])) + 1;
  const f = { id, name: typeof rebName === 'function' ? rebName() : 'Rebeldes de ' + wtName(G, r.tile), color: r.color, flag: r.flag,
    temper: rg.pick(['pacifica', 'neutra', 'neutra', 'agressiva']), seed: r.tile, rebel: true };
  const S = STATE.reb || (STATE.reb = { cur: null, nfacs: [], cfid: {}, last: -9 }); S.nfacs.push(Object.assign({}, f));
  if (typeof WORLD !== 'undefined' && WORLD.factions) WORLD.factions.push(f);
  if (typeof relOf === 'function') relOf(id).v = rel;
  return f;
}
// A cidade deixa de ser sua: uma facção que apoiou os rebeldes a anexa (REBT.annex) ou nasce uma facção nova; no teto de facções, outra anexa. O tile passa a 'f<id>'.
function wtRebelLeave(G, rel = REBT.relLost) {
  const r = wtRebel(); if (!r) return false;
  const rg = wtRng(G), id = r.tile, nome = wtName(G, id), facs = wtRebelFacs(), cap = facs.length + 1 >= REBT.maxFacs;
  const sup = r.sup.filter(i => facs.find(f => f.id === i));
  let fid = -1, nova = false;
  if (sup.length && (cap || rg.chance(REBT.annex))) fid = rg.pick(sup);
  else if (!cap) { fid = wtRebelNewFaction(G, r, rg, rel).id; nova = true }
  else if (facs.length) fid = rg.pick(facs).id;
  const f = facs.find(x => x.id === fid), fnome = f ? f.name : 'os rebeldes';
  tileOwnerSet(wtKey(id), fid >= 0 ? 'f' + fid : null); tileSt(wtKey(id)).humor = 0; tileSt(wtKey(id)).fogo = 0;   // a cidade deixa de arder
  wtLog(nova ? txtRebelLostNew(nome, fnome) : txtRebelLostAnnex(nome, fnome)); wtRebelEnd(); return true;
}
// Fim de rodada (rounds.js, depois da economia): resolve a rebelião em curso (sem batalha decidida, sorteio) ou vê se outra começa. Chamar uma vez por rodada.
function wtRebelRound(G) {
  const r = wtRebel(); if (!r) return wtRebelCheck(G);
  if (r.win !== true && r.round >= STATE.round) return -1;   // começou nesta mesma rodada (economia do fim da rodada ou criativo): só resolve na seguinte (a derrota na luta já está decidida: resolve já)
  if (r.paused && r.win !== true) { r.paused = false; return -1 }   // o Ataque foi interrompido (saiu do tile): a rebelião segue pendente por mais uma rodada
  if (r.win === null) { wtLog(txtRebelUnattended(wtName(G, r.tile))); r.win = true; r.nobody = true }   // sem batalhão no tile os rebeldes vencem; o sorteio é só facção nova x anexação (wtRebelLeave)
  if (r.win) wtRebelLeave(G, r.nobody ? REBT.relNobody : REBT.relLost); else wtRebelWon(G);
  return -1;
}
// O comandante caiu no Ataque à cidade rebelde (local/tilebattle.js, tbRetakeLose): lutou e perdeu, os rebeldes vencem na virada da rodada (wtRebelRound), com a relação de quem lutou.
function wtRebelLost() { const r = wtRebel(); if (!r) return false; r.choice = 'fight'; r.stage = 'wait'; r.win = true; r.nobody = false; r.paused = false; return true }
// Rebeldes do Ataque (T3): base + por nível + por facção que apoia; sem teto de 30.
const wtRebelTroops = (G, id) => { const r = wtRebel(); return REBT.troops[0] + REBT.troops[1] * Math.max(1, G.nodes[id].rank || 1) + REBT.supTroop * (r ? r.sup.length : 0) };
