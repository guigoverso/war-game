'use strict';
// ---------- Bandos soltos e tiles dominados (etapa 8.7, feature 14; regras 1 a 4). Camada macro: sem Three.js nem DOM ----------
// No começo do mundo a maioria dos tiles livres COM prédio principal vira dos bandidos (dono 'bandit' na ficha do tile; a guarnição nasce do dono, 8.5); e
// ponte nunca têm dono. Os bandos que andam (STATE.wt.actors, kind 'bandit') vão ao alvo mais perto: caravana, vila ou cidade (empate: nesta ordem, depois sorteio);
// um passo por ação. Ao chegar ao lado de uma vila ou cidade o bando espera (a raid e o saque são da T2). Reaparecem de vez em quando, em silêncio.
// Números: RAID_* (raid-modifiers.js). Teste em Node: tests/macro/raid.js.

// Tile com prédio principal que um bando pode dominar: terra, fora cidade, vila, ponte e a capital.
const wtDominable = (G, id) => {
  const n = G.nodes[id];
  return !!n && !n.mar && !n.ponteNode && !n.home && n.tema !== 'ponte' && n.tema !== 'cidade' && n.tema !== 'vila';
};
// Entrega o tile aos bandidos (atalho criativo e começo do mundo). Falha se não tem prédio principal dominável.
const wtDominate = (G, id) => wtDominable(G, id) && wtAnnex(G, id, 'bandit');
// Começo do mundo: domina RAID_START_FRAC dos tiles dominaveis sem dono (sorteio da semente); fortaleza (pedágio) fica de fora, pois os bandos já a tomam sozinhos (toll.js). Devolve os ids dominados.
function wtBanditsDominate(G, rg) {
  const free = rg.shuffle(G.nodes.filter(n => wtDominable(G, n.id) && !wtTollTile(G, n.id) && wtOwnerOf(G, n.id) === null).map(n => n.id));
  const out = free.slice(0, Math.round(free.length * RAID_START_FRAC));
  for (const id of out) wtDominate(G, id);
  return out;
}

// Alvo do bando em `from`: busca em largura por terra (cidade e vila só como destino). Devolve null se não há alvo; senão {next, goal, kind, dist}, com next = -1 quando o
// bando já está ao lado de vila/cidade (espera lá: a raid é da T2). Caravana em tile de cidade ou vila não conta (já conta a cidade).
function wtBandTarget(G, from, rg) {
  const car = wtCaravanTiles(G);
  const kindOf = id => car.has(id) ? 'caravan' : (G.nodes[id].tema === 'vila' || G.nodes[id].tema === 'cidade') && wtOwnerOf(G, id) !== 'bandit' ? G.nodes[id].tema : null;
  const prev = new Map([[from, -1]]), dist = new Map([[from, 0]]); let fr = [from], cands = [];
  for (let d = 1; fr.length && !cands.length; d++) {
    const nx = [];
    for (const u of fr) for (const x of wgLandAdj(G, u)) {
      if (prev.has(x.to)) continue; prev.set(x.to, u); dist.set(x.to, d);
      const k = kindOf(x.to), m = G.nodes[x.to];
      if (k) { cands.push({ goal: x.to, kind: k }); continue }
      if (m.mar || m.tema === 'cidade' || m.tema === 'vila') continue;
      nx.push(x.to);
    }
    fr = nx;
  }
  if (!cands.length) return null;
  const top = Math.min(...cands.map(c => RAID_TARGET_PRIO[c.kind]));
  cands = cands.filter(c => RAID_TARGET_PRIO[c.kind] === top); const best = cands.length > 1 ? rg.pick(cands) : cands[0];
  let v = best.goal; while (prev.get(v) !== from) v = prev.get(v);
  return { next: v === best.goal && best.kind !== 'caravan' ? -1 : v, goal: best.goal, kind: best.kind, dist: dist.get(best.goal) };
}

// Tiles onde pode nascer um bando: terra, sem cidade, vila, capital, batalhão seu, bando nem caravana, e que não sejam dos bandidos. `owned` = true: os anexados por você;
// false: os neutros (sem dono; inclui passagem). Nunca o prédio principal da cidade ou da vila.
function wtRespawnTiles(G, owned) {
  const mine = new Set(batList('player').map(b => wtNode(b.tile)));
  return G.nodes.filter(n => {
    if (n.mar || n.ponteNode || n.home || n.tema === 'cidade' || n.tema === 'vila' || mine.has(n.id) || wtActorsAt(n.id).length) return false;
    return wtOwnerOf(G, n.id) === (owned ? 'player' : null);
  }).map(n => n.id);
}
// Uma vez por rodada (fim do turno do Comandante): sorteia o nascimento de um bando em tile neutro (RAID_RESPAWN_NEUTRAL) e outro, mais raro, em tile seu
// (RAID_RESPAWN_OWNED). Em silêncio (sem diário nem aviso). Respeita o teto RAID_BANDS_MAX. Devolve os ids dos tiles onde nasceu.
function wtBanditsRespawn(G) {
  const w = wtX(), rg = wtRng(G), out = [];
  for (const [owned, p] of [[false, RAID_RESPAWN_NEUTRAL], [true, RAID_RESPAWN_OWNED]]) {
    if (w.actors.filter(a => a.kind === 'bandit' && !a.raid).length >= RAID_BANDS_MAX || !rg.chance(p)) continue;
    const opt = wtRespawnTiles(G, owned); if (!opt.length) continue;
    const id = rg.pick(opt); w.actors.push({ id: ++w.seq, kind: 'bandit', tile: id, str: rg.int(WT.str[0], WT.str[1]), stay: 0 }); out.push(id);
  }
  return out;
}

// ---------- Raids (etapa 8.7, T2; feature 14, regras 5 a 10 e 12) ----------
// A raid é um bando (ator 'bandit') com `raid: {goal, st:'march'|'siege', left, warn, def}`: marcha um tile por ação até o alvo (cidade, vila ou tile), fica RAID_STAY ações
// (`a.stay` espelha o que falta: com ele > 0 o jogador que chega faz o Ataque) e então saqueia (cidade sua) ou toma (vila e tile seus). Cidade/vila de NPC só pega fogo.
// Nasce de um bando solto que chega ao lado de cidade/vila (força que tem), da política, do sorteio do fim da rodada ou do modo criativo. Números: RAID_* (raid-modifiers.js).

// O alvo é algo do jogador (cidade, vila ou tile dele)? Só então há perdas e aviso.
const wtRaidMine = (G, id) => wtOwnerOf(G, id) === 'player';
// Alvos possíveis de uma raid: cidade e vila de terra (de qualquer dono, menos dos bandidos) e tile do jogador.
const wtRaidGoalOk = (G, id) => { const n = G.nodes[id]; return !!n && !n.mar && !n.ponteNode && wtOwnerOf(G, id) !== 'bandit' && (n.tema === 'cidade' || n.tema === 'vila' || wtRaidMine(G, id)) };
// Próximo tile do caminho por terra de `from` até `goal` (cidade e vila só como destino); -1 se já está lá ou não há caminho.
function wtRaidNext(G, from, goal) {
  if (from === goal) return -1;
  const prev = new Map([[from, -1]]); let fr = [from];
  while (fr.length) {
    const nx = [];
    for (const u of fr) for (const x of wgLandAdj(G, u)) {
      if (prev.has(x.to)) continue; const m = G.nodes[x.to]; if (m.mar) continue;
      prev.set(x.to, u); if (x.to === goal) { let v = goal; while (prev.get(v) !== from) v = prev.get(v); return v }
      if (m.tema !== 'cidade' && m.tema !== 'vila') nx.push(x.to);
    }
    fr = nx;
  }
  return -1;
}
// Tiles de terra a exatamente `d` saltos do alvo (sem cidade nem vila no caminho); se não há, o mais longe que existe até d.
function wtRaidRing(G, goal, d) {
  const dist = new Map([[goal, 0]]); let fr = [goal], best = [];
  for (let k = 1; k <= d && fr.length; k++) {
    const nx = [];
    for (const u of fr) for (const x of wgLandAdj(G, u)) {
      if (dist.has(x.to)) continue; const m = G.nodes[x.to]; if (m.mar) continue;
      dist.set(x.to, k); if (m.tema !== 'cidade' && m.tema !== 'vila') nx.push(x.to);
    }
    fr = nx; if (nx.length) best = nx;
  }
  return best;
}
// Cria uma raid contra `goal`: nasce a RAID_ARRIVE saltos do alvo (chega em tantas ações) com RAID_SIZE bandidos (opts.str troca). Devolve o ator ou null (sem alvo ou sem lugar).
function wtRaidSpawn(G, goal, rg, opts) {
  opts = opts || {}; if (!wtRaidGoalOk(G, goal)) return null;
  const ring = wtRaidRing(G, goal, rg.int(RAID_ARRIVE[0], RAID_ARRIVE[1])); if (!ring.length) return null;
  const w = wtX(), a = { id: ++w.seq, kind: 'bandit', tile: rg.pick(ring), str: opts.str || rg.int(RAID_SIZE[0], RAID_SIZE[1]), stay: 0, raid: { goal, st: 'march', left: 0, warn: 0, def: false } };
  w.actors.push(a); return a;
}
// A raid chegou ao alvo: passa a sitiar (fica RAID_STAY ações) e, se o alvo é seu, o aviso único sai (warn 1; a interface mostra e põe 2).
function wtRaidArrive(G, a, rg) {
  const r = a.raid; r.st = 'siege'; r.left = a.stay = rg.int(RAID_STAY[0], RAID_STAY[1]);
  if (wtRaidMine(G, r.goal)) r.warn = 1;
}
// Um passo da raid em marcha (chamado por wtNpcStep). Devolve true se houve encontro com batalhão seu (o do alvo é Defesa; fora dele, Choque).
function wtRaidAct(G, a, rg, mine) {
  const w = wtX(), r = a.raid;
  if (r.st !== 'march') return false;
  if (a.tile === r.goal) { wtRaidArrive(G, a, rg); return false }
  const nx = wtRaidNext(G, a.tile, r.goal);
  if (nx < 0) { delete a.raid; return false }   // sem caminho: vira bando solto
  wtMoveLog.push({ id: a.id, from: a.tile, to: nx, e: wgEdgeOf(G, a.tile, nx).id }); a.tile = nx;
  const bat = mine.find(b => wtNode(b.tile) === nx);
  if (bat && !w.enc) { if (nx === r.goal) r.def = true; wtSetEnc(G, a, bat, 'npc'); return true }
  if (nx === r.goal) wtRaidArrive(G, a, rg);
  return false;
}
// Contagem do sítio (início de cada passo dos NPCs): a raid parada no alvo gasta uma ação; ao zerar, conclui. Espera quem tem batalhão seu no tile, o encontro pendente
// ou o comandante dentro dele (a luta vem antes).
function wtRaidTick(G, rg) {
  const w = wtX();
  for (const a of w.actors.slice()) {
    const r = a.raid; if (!r || r.st !== 'siege' || !w.actors.includes(a)) continue;
    if ((w.enc && a.id === w.enc.actor) || w.inTile === a.tile || batAt(wtKey(a.tile)).some(b => b.dono === 'player')) continue;
    if (--r.left > 0) { a.stay = r.left; continue }
    wtRaidResolve(G, a, rg);
  }
}
// Conclui a raid (o ator some). Cidade sua: perde RAID_LOSS do ouro (só se > 0) e dos recursos do armazém, o humor cai (RAID_MOOD: def se um batalhão seu tentou
// defender, sem se não) e ela fica RAID_BURN_ROUNDS rodadas em chamas; vila e tile seus passam aos bandidos; cidade/vila de NPC só pega fogo. Devolve {kind, gold, items, mood}.
function wtRaidResolve(G, a, rg) {
  const w = wtX(), r = a.raid, id = r.goal, n = G.nodes[id], out = { kind: 'nada', gold: 0, items: 0, mood: 0 };
  const i = w.actors.indexOf(a); if (i >= 0) w.actors.splice(i, 1);
  const mine = wtRaidMine(G, id), nome = wtName(G, id);
  if (n.tema === 'cidade' || n.home) {
    wtFireSet(id); out.kind = 'cidade';
    if (mine) {
      const f = () => RAID_LOSS[0] + (RAID_LOSS[1] - RAID_LOSS[0]) * rg.next(), gold = Ledger.get('gold');
      if (gold > 0) { out.gold = Math.floor(gold * f()); if (out.gold) Ledger.add('gold', -out.gold) }
      out.items = wtRaidStoreLoss(f());
      out.mood = wtMoodShift(G, id, r.def ? RAID_MOOD.def : RAID_MOOD.sem); wtLog(txtRaidSacked(nome));
    }
  } else if (mine) {
    wtAnnex(G, id, 'bandit'); tileSt(wtKey(id)).raidOf = 'player'; out.kind = n.tema === 'vila' ? 'vila' : 'tile';   // raidOf: retomar devolve na hora (feature 17 T4)
    wtLog(n.tema === 'vila' ? txtRaidVilaFell(nome) : txtRaidTileTaken(nome));
  } else if (n.tema === 'vila') { wtFireSet(id); out.kind = 'vila' }
  return out;
}
// Tira a fração `f` de cada pilha do armazém único (STATE.rd.shared.store). Devolve quantas unidades sumiram.
function wtRaidStoreLoss(f) {
  const sh = STATE.rd && STATE.rd.shared; let lost = 0; if (!sh || !Array.isArray(sh.store)) return 0;
  for (let i = 0; i < sh.store.length; i++) {
    const s = sh.store[i]; if (!s) continue;
    const l = Math.floor(s.n * f); s.n -= l; lost += l; if (s.n <= 0) sh.store[i] = null;
  }
  return lost;
}
// ---- chamas (visual do mapa mundi; só a rodada conta) ----
const wtFireOn = id => { const s = tileStatesAll()[wtKey(id)]; return !!s && s.fogo > 0 };
const wtFireSet = id => { tileSt(wtKey(id)).fogo = RAID_BURN_ROUNDS };
// Fim de cada rodada: as chamas baixam uma rodada.
function wtFireTick() { const T = tileStatesAll(); for (const k in T) if (T[k].fogo > 0) T[k].fogo-- }
// Cidades e vilas em chamas agora (ids), para o mapa mundi.
const wtFireList = G => G.nodes.filter(n => wtFireOn(n.id)).map(n => n.id);

// ---- avisos ----
// Raids com o aviso único a mostrar (warn 1): [{id, tile}]. A interface mostra o aviso e põe warn 2 (nunca repete na mesma raid).
const wtRaidAlerts = () => wtX().actors.filter(a => a.raid && a.raid.warn === 1).map(a => ({ id: a.id, tile: a.raid.goal }));
// Raids vivas no mapa (ícone de batalha no tile em sítio).
const wtRaidSieges = () => wtX().actors.filter(a => a.raid && a.raid.st === 'siege').map(a => a.tile);

// ---- origens ----
// Política de raid (B): cria a raid contra o tile `goal` (a cidade que a política mira). Devolve o id do ator ou 0.
function wtRaidPolicy(G, goal) { const a = wtRaidSpawn(G, goal, wtRng(G)); return a ? a.id : 0 }
// Política: pagar o tributo cancela a raid (o ator some).
function wtRaidCancel(id) { const w = wtX(), i = w.actors.findIndex(a => a.id === id && a.raid); if (i >= 0) w.actors.splice(i, 1); return i >= 0 }
// Sorteio do fim da rodada: com chance RAID_CHANCE_ROUND nasce uma raid contra uma cidade, vila ou tile seu (em silêncio; o aviso vem na chegada). Cenários calmos não sorteiam.
function wtRaidRoll(G) {
  const w = wtX(); if (w.calm || STATE.round < 1) return null;
  const rg = wtRng(G); if (!rg.chance(RAID_CHANCE_ROUND)) return null;
  const opt = wtOwnedIds(G, 'player').filter(id => wtRaidGoalOk(G, id)); if (!opt.length) return null;
  return wtRaidSpawn(G, rg.pick(opt), rg);
}
// Efeito do fim de um encontro com uma raid (chamado por wtBattleEnd): vencer a Defesa da cidade sua dá +1 de humor; perder (ou lutar sem vencer) marca a defesa
// e a raid segue o sítio. `venceu` false com a raid no alvo: ela passa a sitiar se ainda marchava.
function wtRaidAfterFight(G, e, a, venceu) {
  const r = a && a.raid; if (!r) return;
  if (venceu) { if (e.layout === 'defesa' && wtRaidMine(G, r.goal) && G.nodes[r.goal].tema === 'cidade') wtMoodShift(G, r.goal, RAID_MOOD.vence); return }
  if (e.tile === r.goal) { r.def = true; if (r.st === 'march') wtRaidArrive(G, a, wtRng(G)) }
}
// Fuga da Defesa (sair do raio): a raid vence na hora, perdem-se só os soldados já mortos; sai o saque com humor de defesa tentada. Devolve o resultado do saque ou null.
function wtRaidFlee(G, e) {
  const a = wtX().actors.find(x => x.id === e.actor); if (!a || !a.raid) return null;
  a.raid.def = true; return wtRaidResolve(G, a, wtRng(G));
}

// ---------- Retomar um tile dos bandidos (etapa 8.7, T3; feature 14, regras 7 e 11) ----------
// O tile é dos bandidos (domínio do começo ou raid que tomou vila ou tile seu). Com o comandante dentro e soldados no batalhão, chegar ao prédio principal começa o
// Ataque (local/tilebattle.js). Vencer dá o tile ao jogador; fugir (sair do tile) só pausa: perdem-se os soldados já mortos e o tile segue dos bandidos.

// Dá para começar o Ataque de retomada no tile `id`? Tile dos bandidos e algum batalhão seu nele com soldados.
const wtRetakeOk = (G, id) => (wtOwnerOf(G, id) === 'bandit' || wtRebelOn(id) || mfWarOn(G, id)) && wtForces({ tile: id }).some(b => batTotal(b) > 0);   // rebelde: 8.9; mini-facção em guerra: T4
// POI de onde saem os soldados do Ataque (pois = [{cx, cz, owner}], sem o principal): o seu mais perto do alvo (x, z) até `range`; sem ele, o dos bandidos mais
// perto, que o jogo toma em silêncio (auto). Devolve {poi, auto} ou null (sem POI: saem de onde o comandante está).
function wtRetakeExit(pois, x, z, range) {
  const d = p => Math.hypot(p.cx - x, p.cz - z), near = L => L.sort((a, b) => d(a) - d(b))[0];
  const mine = near(pois.filter(p => p.owner === 'player' && d(p) <= range)); if (mine) return { poi: mine, auto: false };
  const foe = near(pois.filter(p => p.owner === 'bandit')); return foe ? { poi: foe, auto: true } : null;
}
// Fim do Ataque de retomada. venceu: o tile SEU tomado por raid volta na hora (o texto vai ao relatório da rodada); tile dos bandidos ou da mini-facção vai para a
// fila do cartão de anexar (feature 17 T4, mfConquered) e fica neutro até lá; fuga: o tile fica como está. Nos dois casos as baixas se dividem entre os batalhões
// seus no tile. Devolve true se o tile mudou de dono para o jogador.
function wtRetakeEnd(G, id, venceu, baixas) {
  wtLoseSplit(wtForces({ tile: id }), baixas || 0);
  if (wtRebelOn(id)) { if (!venceu) wtRebel().paused = true; return venceu && wtRebelWon(G) }   // rebelião (8.9): vencer devolve a cidade; fugir só pausa (a rebelião segue pendente)
  if (!venceu) return false;
  if (typeof msTileRetaken === 'function') msTileRetaken(id);   // missão de limpar este tile (missions.js, 8.8 T3)
  const t = tileSt(wtKey(id));
  if (t.raidOf !== 'player' && mfOf(G, id)) { mfConquered(G, id); return false }   // conquista: cartão no próximo turno do Líder
  delete t.raidOf; tileOwnerSet(wtKey(id), 'player'); wtLog(txtRaidRetaken(wtName(G, id)));
  return true;
}
