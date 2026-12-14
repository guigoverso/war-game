'use strict';
// ---------- Batalha no tile real do mundo novo (?mundo=1, etapa 8.3 de docs/features/6_plano-mapa-mundi.md) ----------
// Liga o encontro do mapa mundi (STATE.wt.enc, macro/worldturn.js) aos modos de js/local/battle.js: tbStart lê o encontro e os batalhões do tile, monta a geometria do tile
// carregado (BATTLE.geo: coordenadas no mesmo formato do BATTLE_MOD, que só vale para o mapa de teste de 320) e chama o modo (Choque, Defesa ou Ataque). O fim volta ao macro:
// vitória = tbWin (baixas divididas entre os batalhões, o comandante continua no tile); derrota = tbLose (tela de morte narrativa e wtDeath forma 3, ou forma 2 na batalha
// pequena); não há fuga do encontro (a da Defesa contra raid entrega o saque); o Ataque de retomada (8.7) nasce sem encontro e sair dele só pausa. A morte fora de batalha (forma 1) é mundoDie. Números em BATTLE_TILE (battle-modifiers.js); textos em
// worldturn-texts.js / battle-texts.js. Nada daqui roda fora do mundo novo.

// Painel de morte original (index.html): guardado ao primeiro uso para a tela narrativa não estragar as mortes do jogo antigo.
let tbDeadHtml = null;
// Marca de que o tile carregado já teve uma batalha (peças e bandeiras dela ficam no mapa): a próxima entrada recarrega o tile limpo (ui/mundoturno.js).
let tbDirty = false;

// Ponto de terra firme e plana perto de (x,z): espiral de anéis até BATTLE_TILE.landMax. Sem achar, devolve o próprio ponto.
function tbLand(x, z) {
  const K = BATTLE_TILE, m = v => clamp(v, K.edge, W - K.edge); x = m(x); z = m(z);
  const dry = (px, pz) => tH(px, pz) >= SEA + K.dry && Math.abs(tH(px + 4, pz) - tH(px, pz)) < K.slope && Math.abs(tH(px, pz + 4) - tH(px, pz)) < K.slope;
  for (let r = 0; r <= K.landMax; r += K.landStep) {
    for (let k = 0, n = r ? Math.max(8, Math.round(r / 4)) : 1; k < n; k++) {
      const a = k / n * 6.283 + r, px = m(x + Math.cos(a) * r), pz = m(z + Math.sin(a) * r);
      if (dry(px, pz)) return { x: px, z: pz };
    }
  }
  return { x, z };
}
// Onde o comandante chegou: a abertura da estrada do tile de onde veio (de = ponto do grafo), 14 blocos para dentro (como tilePlaceAt); sem abertura, a borda oeste.
function tbEntry(de) {
  const ops = (WORLD.win && WORLD.win.openings) || [], o = ops.find(k => k.para && k.para[0] === de) || ops[0];
  if (!o) return { x: W * 0.15, z: W / 2, ix: 1, iz: 0 };
  return { x: clamp(o.x + o.ix * BATTLE_TILE.enter, 2, W - 3), z: clamp(o.z + o.iz * BATTLE_TILE.enter, 2, W - 3), ix: o.ix, iz: o.iz };
}
// Centro do campo de batalha do Choque: o do tile, mas longe da cidade (para as peças de cobertura e os postos não caírem sobre prédios).
function tbFieldCenter() {
  const C = W / 2, h = WORLD.home, city = h && h.half > 1 ? h : null; if (!city) return tbLand(C, C);
  let best = null;
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * 6.283, p = tbLand(C + Math.cos(a) * BATTLE_TILE.fieldRing, C + Math.sin(a) * BATTLE_TILE.fieldRing), d = Math.hypot(p.x - city.cx, p.z - city.cz);
    if (!best || d > best.d) best = { x: p.x, z: p.z, d };
  }
  return best && best.d > city.half + BATTLE_TILE.cityGap ? best : tbLand(C, C);
}
// Alvo do Ataque e posição defendida na Defesa: o POI principal do tile (macro: win.mainPlan) ou a cidade.
function tbMainPoint() {
  const win = WORLD.win, h = WORLD.home, m = win && win.mainPlan, S = WORLD.tileS, mp = S && S.main && S.main.poi;
  if (h && h.half > 1) return { x: h.cx, z: h.cz, half: h.half };
  if (mp) return { x: mp.cx, z: mp.cz, half: Math.max(10, poiR(mp)) };   // o POI de verdade (posição exata), não o ponto do plano
  return m ? { x: m.x, z: m.z, half: 10 } : Object.assign({ half: 10 }, tbLand(W / 2, W / 2));
}
// POIs reais do tile que entram na batalha (Ataque e Pequena): o principal (alvo) e os outros POIs inimigos (satélites; passam junto ao conquistar). Os bandidos
// DESSES POIs saem do mapa: quem defende é a guarnição e os reforços da batalha (senão ficariam parados ali, atirando nos seus soldados e sem contar para a vitória).
function tbPoiOpts() {
  if (typeof mundoScnPois === 'function') mundoScnPois();   // cenário: um POI já seu perto do alvo
  const S = WORLD.tileS, main = S && S.main && S.main.poi || null, foe = p => !p.show && !p.war && (p.owner === 'bandit' || typeof p.owner === 'number');
  const pois = (WORLD.pois || []).filter(p => p !== main && foe(p));
  for (const p of (main ? [main] : []).concat(pois)) if (p.type !== 'ruins' && p.gar) poiGarrisonRemove(p);
  return { poi: main && foe(main) ? main : null, pois };
}
// De onde vêm os soldados de reposição do Ataque: de um POI SEU perto do alvo (até BATTLE_TILE.supplyRange); sem ele, null (vêm da entrada do tile).
function tbSupply(main) {
  let best = null, bd = BATTLE_TILE.supplyRange;
  for (const p of WORLD.pois || []) {
    const d = Math.hypot(p.cx - main.x, p.cz - main.z);
    if (p.owner === 'player' && !p.show && !p.war && d > 1 && d <= bd) { bd = d; best = { x: p.cx, z: p.cz } }
  }
  return best;
}
// Coordenadas do tile para os quatro modos (mesmo formato de BATTLE_MOD). entry = tbEntry; enemyAng = direção de onde vem o inimigo (rad).
function tbGeo(entry) {
  const K = BATTLE_TILE, M = BATTLE_MOD, C = tbFieldCenter(), main = tbMainPoint();
  let ux = C.x - entry.x, uz = C.z - entry.z; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;   // do jogador para o centro: os dele atrás, os do inimigo à frente
  const px = -uz, pz = ux, at = (k, s) => tbLand(C.x + ux * k + px * s, C.z + uz * k + pz * s);
  const choque = Object.assign({}, M.choque, { center: { x: C.x, z: C.z }, playerStart: { x: entry.x, z: entry.z },
    playerPosts: K.postSpread.map(s => at(-K.postDist, s)), enemyPosts: K.postSpread.map(s => at(K.postDist, s)) });
  const toEnemy = Math.atan2(main.z - entry.z, main.x - entry.x) * 180 / Math.PI;   // na Defesa o inimigo chega do lado oposto ao da sua entrada
  const defesa = Object.assign({}, M.defesa, { center: { x: main.x, z: main.z }, footprint: Math.max(K.defFoot, main.half * 2 * K.defCover),
    postAngles: K.defAngles.map(a => a + toEnemy + 180) });   // footprint: só a maior parte da cidade fica dentro do raio (defCover)
  const ataque = Object.assign({}, M.ataque, { center: { x: main.x, z: main.z }, start: { x: entry.x, z: entry.z }, base: tbSupply(main) });
  const pequena = Object.assign({}, M.pequena, { center: { x: main.x, z: main.z }, start: { x: entry.x, z: entry.z } });
  return { choque, defesa, ataque, pequena };
}
// Soldados do encontro: tipos em fila (os BAT.elite primeiros são elites, os outros a reposição; ver battalion.js) e inimigos = força do bando.
function tbForces(enc) {
  const bats = wtForces(enc), flat = [];
  for (const k of BAT.kinds) for (const b of bats) for (let i = 0; i < (b.sold[k] || 0); i++) flat.push(k);
  const el = Math.min(BATTLE_MOD.allyLiveCap, flat.length);   // já nascem em campo junto do comandante tantos quantos cabem (a cota de vivos); o resto é a reposição
  return { elites: el, reserve: flat.length - el, kinds: flat.slice(0, el), queue: flat.slice(el), enemies: Math.max(1, enc.n | 0), total: flat.length };
}
// Começa a batalha do encontro pendente no tile carregado (o comandante já está dentro dele: wtBattleBegin). Chamada ao abrir o tile (mundoAfterStart) ou direto
// quando o tile do encontro já é o carregado (wm3Fight). mode = o do layout (WT.layoutMode).
function tbStart() {
  const w = wtX(), e = w.enc, b = e && batGet(e.bat); if (!e || !b || battleOn()) return false;
  const F = tbForces(e), mode = WT.layoutMode[e.layout] || 'choque', opts = mode === 'ataque' || mode === 'pequena' ? tbPoiOpts() : {}, geo = tbGeo(tbEntry(typeof b.de === 'number' ? b.de : null));
  Object.assign(geo, F, { real: { enc: e.id || 0, layout: e.layout, mode } });
  tbDirty = true; BATTLE.geo = geo; G.introBook = false; if (G.panel) closePanel();
  ({ choque: battleStartChoque, defesa: battleStartDefesa, ataque: battleStartAtaque, pequena: battleStartPequena })[mode](opts);
  return true;
}

// Cicatriz do tile (micros de guerra no mapa da próxima vez); as baixas e o dono do tile ficam com o macro (wtBattleEnd).
function tbRecord(res) {
  const key = typeof mundoTileKey === 'function' ? mundoTileKey() : null;
  if (key && typeof tileScarAdd === 'function') tileScarAdd(key, BATTLE.mode, !BATTLE.small);
  batSnapDrop();
}
// Vitória (battleWin): contas no macro. O comandante continua no tile; os soldados que sobraram patrulham onde a batalha terminou.
function tbWin() {
  const c = battleCounts(); if (BATTLE.real.retake) { tbRetakeWin(c.p.d); return }
  BATTLE.real.out = wtBattleEnd(wtGraph(), true, c.p.d);
}
// Tira os soldados, geradores, anéis e inimigos da batalha do mapa (ao sair do tile): o tile só se reabre limpo, recarregando (tbDirty).
function tbEnd() {
  const r = BATTLE.real;   // Ataque de retomada interrompido (o comandante saiu do tile): só pausa, perdem-se os mortos
  if (r && r.retake && !BATTLE.over) wtRetakeEnd(wtGraph(), r.tile, false, battleCounts().p.d);
  for (const a of ALLIES) { a.alive = false; a.gone = true; if (a.group) scene.remove(a.group) }
  for (const g of BATTLE.gens) for (const o of [g.group, g.ring, g.leashRing]) if (o) scene.remove(o);
  if (BATTLE.area) { for (const e of BATTLE.area.enemies) { e.alive = false; e.gone = true; if (e.group) scene.remove(e.group) } WORLD.areas = WORLD.areas.filter(a => a !== BATTLE.area) }
  battleWarn(false); if (BATTLE.hud) { BATTLE.hud.remove(); BATTLE.hud = null }
  BATTLE.on = false; BATTLE.over = true; BATTLE.real = null; BATTLE.geo = null;
}

// Itens da bolsa perdidos na morte (formas 1 e 2): cada pilha da bolsa tem WT.deathItems de chance de ir; armas, atalhos e equipamento ficam.
function tbLoseItems() {
  const sl = STATE.inv && STATE.inv.slots; if (!sl) return;
  for (const s of sl.slice()) if (s && Math.random() < WT.deathItems) invRemove(s.id, s.n);
}
// Tela de morte narrativa (sem listar o que se perdeu): título, texto e o botão Continuar, que chama onGo.
function tbDeathScreen(titulo, texto, onGo) {
  const el = $('dead'); if (tbDeadHtml === null) tbDeadHtml = el.innerHTML;
  el.innerHTML = '<div class="panel"><h1 style="color:#ff6a6a">' + titulo + '</h1><p>' + texto + '</p><button id="tbgo" class="red">' + TXT_WT_DEATH.botao + '</button></div>';
  $('tbgo').onclick = () => { el.innerHTML = tbDeadHtml; onGo() };
  openPanel('dead');
}
// Volta do comandante ao mapa mundi depois da morte: revive, abre o mapa e segue (outro batalhão assume, o turno acaba ou os NPCs andam o que deviam).
function tbBackToMap(res) {
  P.dead = false; P.hp = P.maxhp; P.armor = 0; P.crouch = false; P.regen = null; G.fireHeld = false; closePanel();
  if (BATTLE.real || BATTLE.on) tbEnd();
  tbDirty = true; wm3Open();
  if (res && res.fim) { wm3TurnEnd(); return }
  if (!wm3TurnSeqStart(res && res.steps)) wm3TurnSync();
}
// Derrota na batalha (battleDefeat): batalha pequena = forma 2 (perde 10 soldados, o batalhão fica); as demais = forma 3 (o batalhão se desfaz). Pequena sem soldados vira a
// forma 3 "atacou sozinho". key = chave do texto (defesaFuga, quando o comandante sai do raio da Defesa).
function tbLose(key) {
  const w = wtX(), e = w.enc, small = BATTLE.small, form = small ? 2 : 3;
  if (BATTLE.real.retake) { tbRetakeLose(key); return }
  const ra = e && w.actors.find(a => a.id === e.actor);
  if (key === 'defesaFuga' && ra && ra.raid) {   // fuga da Defesa contra raid (8.7): sem tela de morte; a raid vence e perdem-se só os mortos
    tbBackToMap(wtBattleEnd(wtGraph(), false, battleCounts().p.d, form, true)); return;
  }
  const b = e && batGet(e.bat), alone = !!b && batTotal(b) === 0;   // alone: foi sem um soldado sequer
  const txt = alone ? (small ? TXT_WT_DEATH.sozinho : TXT_WT_DEATH.sozinhoBatalha) : small ? TXT_WT_DEATH.poi : TXT_BATTLE_LOSE[key || BATTLE.mode] || TXT_BATTLE_LOSE.nucleo;
  tbDeathScreen(small && !alone ? TXT_WT_DEATH.titulo : TXT_BATTLE_LOSE.titulo, txt, () => {
    const res = wtBattleEnd(wtGraph(), false, 0, form); if (res.form === 2) tbLoseItems();
    tbBackToMap(res);
  });
}
// ---------- Retomada de tile dos bandidos (etapa 8.7, T3; feature 14, regras 7 e 11) ----------
// Sem encontro no mapa mundi: com o comandante dentro de um tile dos bandidos (wtRetakeOk) e chegando ao prédio principal (raio de alerta do Ataque), começa o
// Ataque. Os soldados saem de um POI seu no tile; sem ele, o jogo toma em silêncio o POI dos bandidos mais perto (wtRetakeExit). Os POIs dos bandidos ao
// alcance dos reforços (satRange) mandam os reforços e ficam limpos (seus) ao vencer; os outros seguem com bandidos. Sair do tile só pausa (tbEnd).

// Bandidos de um POI: a guarnição viva ou, sem ela montada, a planejada.
const tbGarN = p => p.gar ? p.gar.enemies.filter(e => e.alive).length : poiGarrisonPlan(p).n;
// POIs dos bandidos no tile (fora o principal) que mandam reforços: até 3, na faixa satRange do Ataque (mesma regra de battleSatSpots).
function tbRetakeUsed(main, m) {
  const R = BATTLE_MOD.ataque.satRange, d = p => Math.hypot(p.cx - m.x, p.cz - m.z);
  const ok = p => p !== main && !p.show && !p.war && p.owner === 'bandit' && d(p) >= R[0] && d(p) <= R[1];
  return (WORLD.pois || []).filter(ok).slice(0, 3);
}
// A cada quadro (game.js): começa o Ataque de retomada quando o comandante chega ao prédio principal de um tile dos bandidos com soldados no batalhão.
function tbRetakeTick() {
  if (!mapMundoOn() || !G.running || BATTLE.on || BATTLE.real || P.dead || G.panel || G.office) return;
  const w = wtX(), G2 = wtGraph(); if (!G2 || w.enc || w.turn !== 'commander' || STATE.phase !== 'commander') return;
  if (w.inTile === null || !WORLD.win || w.inTile !== WORLD.win.node || (typeof WM !== 'undefined' && WM.open)) return;
  const town = wtRebelOn(w.inTile) || (mfWarOn(G2, w.inTile) && WORLD.home && WORLD.home.half > 1);   // cidade rebelde ou vila da mini-facção em guerra (T4): na borda
  const m = tbMainPoint(); if (Math.hypot(P.x - m.x, P.z - m.z) > m.half + (town ? REBT.enter : BATTLE_MOD.ataque.alert)) return;
  if (wtRetakeOk(G2, w.inTile)) tbRetakeStart(m);
}
// Monta e começa o Ataque de retomada (m = tbMainPoint). Inimigos = guarnição do principal (ou WT.siegeStr sem POI principal, vila tomada) + a dos POIs usados.
function tbRetakeStart(m) {
  if (typeof mundoScnPois === 'function') mundoScnPois();   // cenário: um POI já seu perto do alvo
  const id = wtX().inTile, G2 = wtGraph(), mfw = mfWarOn(G2, id), vila = mfw && WORLD.home && WORLD.home.half > 1;   // mini-facção em guerra (T4)
  const S = WORLD.tileS, mp = S && S.main && S.main.poi || null, main = mp && (mp.owner === 'bandit' || (mfw && mp.owner === 'free')) ? mp : null;
  const side = (WORLD.pois || []).filter(p => p !== mp && !p.show && !p.war && p.type !== 'ruins');
  // dono do que se conquista: o jogador ao retomar o que era dele (raid) ou a cidade rebelde; senão o tile fica neutro até o cartão de anexar (mfConquered)
  const t0 = tileStatesAll()[wtKey(id)], annexTo = wtRebelOn(id) || (t0 && t0.raidOf === 'player') ? 'player' : 'free';
  const ex = wtRetakeExit(side.filter(p => !mfw || p.owner !== 'free'), m.x, m.z, BATTLE_TILE.supplyRange);
  if (ex && ex.auto) { poiGarrisonRemove(ex.poi); poiSetOwner(ex.poi, annexTo) }   // POI de saída tomado em silêncio
  const used = mfw ? [] : tbRetakeUsed(main, m);   // contra a mini-facção os bandidos não mandam reforço
  if (wtRebelOn(id)) wtRebelChoose(G2, 'fight');   // entrar para atacar a cidade rebelde vale como escolher lutar (8.9)
  const nFree = (WORLD.pois || []).filter(p => p !== mp && !p.show && p.owner === 'free').length;
  const base = wtRebelOn(id) ? wtRebelTroops(G2, id) : vila ? MINIFAC.vilaTroops : mfw ? MINIFAC.warTroops + MINIFAC.warPerPoi * nFree : main ? tbGarN(main) : WT.siegeStr;
  const n = base + used.reduce((s, p) => s + tbGarN(p), 0);   // rebeldes: sem teto de 30
  for (const p of (main ? [main] : []).concat(used)) if (p.gar) poiGarrisonRemove(p);   // quem defende é a guarnição e os reforços da batalha
  const F = tbForces({ tile: id, n }), geo = tbGeo({ x: P.x, z: P.z, ix: 0, iz: 0 });
  geo.ataque.start = { x: P.x, z: P.z }; geo.ataque.base = ex ? { x: ex.poi.cx, z: ex.poi.cz } : null;
  Object.assign(geo, F, { real: { retake: true, tile: id, used, layout: 'invasao', mode: 'ataque', annexTo } });
  geo.annexTo = annexTo;   // battleAnnex: a quem passa o POI principal
  if (wtRebelOn(id) || vila) {   // cor, nome e ponto de saída dos reforços (dentro da cidade): battle.js usa em uniformes, bandeiras e textos (mf: vila da mini-facção, T4)
    geo.rebel = { color: vila ? MINIFAC.uniform : FAC_COLORS[wtRebel().color].c, name: wtName(G2, id), edgeR: m.half + REBT.enter,
      satR: clamp(m.half * REBT.satFrac, REBT.satMin, REBT.satMax), mf: !!vila };
    if (vila) rebGuardsRemove(WORLD.home);   // os guardas da vila são os defensores da batalha
  } else if (mfw) geo.uniform = MINIFAC.uniform;   // defensores da mini-facção de creme (como a bandeira dela)
  tbDirty = true; BATTLE.geo = geo; G.introBook = false;
  battleStartAtaque({ poi: main, pois: used });
}
// Vitória do Ataque de retomada: o principal já passou ao jogador (battleAnnex); os POIs que mandaram reforços ficam limpos e o tile é seu (wtRetakeEnd).
function tbRetakeWin(mortos) {
  const r = BATTLE.real;
  for (const p of r.used) if (p.owner === 'bandit') { poiX().conq[p.id] = STATE.round; poiSetOwner(p, r.annexTo || 'player') }
  wtRetakeEnd(wtGraph(), r.tile, true, mortos); r.out = { fim: false, steps: [] };
  if (WORLD.home) rebTileSync(WORLD.home);   // rebelião vencida: a cidade carregada perde fumaça e ruínas (rebellion.js)
  if (typeof WM !== 'undefined') WM.key = null;   // o mapa mundi refaz as bandeiras
}
// Vitória sobre os rebeldes: o placar some e os soldados do jogador se dispersam (a cidade volta à rotina); o comandante fica no tile.
function tbRebelDismiss() {
  for (const a of ALLIES) { a.alive = false; a.gone = true; if (a.group) scene.remove(a.group) }
  if (BATTLE.hud) { BATTLE.hud.remove(); BATTLE.hud = null }
}
// Derrota no Ataque de retomada: como no Ataque do encontro (forma 3: o batalhão ativo se desfaz), com a tela de morte narrativa.
function tbRetakeLose(key) {
  const b = wtActive(), alone = !!b && batTotal(b) === 0;
  const reb = wtRebelOn(BATTLE.real.tile);   // cidade rebelde (8.9): texto próprio, não o da invasão
  const txt = reb ? TXT_REBEL_LOSE.replace('{cidade}', wtName(wtGraph(), BATTLE.real.tile))
    : alone ? TXT_WT_DEATH.sozinhoBatalha : TXT_BATTLE_LOSE[key || 'ataque'] || TXT_BATTLE_LOSE.nucleo;
  tbDeathScreen(TXT_BATTLE_LOSE.titulo, txt, () => {
    if (reb) wtRebelLost();   // lutou e perdeu: os rebeldes vencem na virada da rodada que a morte encerra
    tbBackToMap(b ? wtDeath(wtGraph(), b.id, 3) : null);
  });
}

// Morte FORA de batalha (forma 1; game.js die): no tile do mundo novo, no turno do Comandante. Perde ouro, parte da munição e dos itens (a ação da exploração já tinha
// sido gasta ao entrar); volta ao mapa mundi. Devolve true se tratou (die() não abre a tela antiga).
function mundoDie() {
  if (!mapMundoOn() || !G.running || !wtGraph() || STATE.phase !== 'commander' || wtX().turn !== 'commander' || wtX().inTile === null || G.office) return false;
  const b = wtActive(); if (!b) return false;
  tbDeathScreen(TXT_WT_DEATH.titulo, batTotal(b) === 0 ? TXT_WT_DEATH.campoSozinho : TXT_WT_DEATH.campo, () => { const res = wtDeath(wtGraph(), b.id, 1); tbLoseItems(); tbBackToMap(res) });
  return true;
}
