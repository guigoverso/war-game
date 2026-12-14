'use strict';
// ---------- Mini-facção no mapa local (feature 17, T4; só no mundo novo ?mundo=1) ----------
// O líder da mini-facção fica no POI principal do tile neutro (na vila neutra, o prefeito): [E] Falar abre a conversa (ui/mftalk.js). Aqui também: a jaula do resgate e quem
// recebe a entrega das missões de favor, a recusa dos vendedores de um tile ressentido, os tiros na gente da mini-facção (abrem a guerra) e o escurecer da tela ao
// declarar guerra (o jogador reaparece na entrada do tile, com os soldados ao lado; o Ataque começa só se ele voltar ao prédio principal: tbRetakeTick).
// Regras (fila do cartão, tributo, favores, ressentimento) na camada macro (macro/mfannex.js); números em MINIFAC; textos em minifac-texts.js.

// Tile carregado no mundo novo (fora da dungeon): {G2, id}; null fora dele.
function mfHere() {
  if (!mapMundoOn() || !WORLD.win || typeof WORLD.win.node !== 'number' || G.dg || typeof wtGraph !== 'function') return null;
  const G2 = wtGraph(); return G2 ? { G2, id: WORLD.win.node } : null;
}
// Rótulo do topo da tela na cidade do mapa carregado (game.js, cityinfo). Mundo novo, tile que não é seu: a vila neutra mostra a mini-facção; a cidade de uma facção
// mostra a facção; a cidade sem dono (facções NPC no mapa só na 8.11), "cidade livre" (C2-2). Fora disso, "(sua cidade)".
function mfCityTag(c) {
  const h = mfHere(); if (!h || c.owner === 'player' || tileOwner(wtKey(h.id), null) === 'player') return TXT_CITY_TAG.sua;
  const m = mfInfo(h.G2, h.id), n = h.G2.nodes[h.id], f = !m && typeof wm3OwnerName === 'function' ? wm3OwnerName(n) : null;
  return m ? txtCityTagMf(m.bandido ? m.band : m.nome) : f ? txtCityTagFac(f) : TXT_CITY_TAG.livre;
}
// Dono de uma cidade do tile carregado no hover do Mapa M (bookmap.js): a sua facção, a mini-facção ou o bando, a facção do tile ou "Neutro". null fora do
// mundo novo (vale a facção da cidade). A vila neutra tem fid 0, que facOf leria como a sua facção (C4-6).
function mfCityOwnerName(c) {
  const h = mfHere(); if (!h) return null;
  if (c.owner === 'player' || tileOwner(wtKey(h.id), null) === 'player') return facOf(0).name;
  const m = mfInfo(h.G2, h.id), f = !m && typeof wm3OwnerName === 'function' ? wm3OwnerName(h.G2.nodes[h.id]) : null;
  return m ? (m.bandido ? m.band : m.nome) : f || TXT_POI_DOM.neutro;
}
// Uniforme dos guardas da vila neutra do tile carregado (spawnNpc, entities.js): creme da mini-facção; null nos outros casos (C4-7).
const mfGuardUniform = c => { const h = c && c.home && c.owner === 'neutral' ? mfHere() : null; return h && mfInfo(h.G2, h.id) ? MINIFAC.uniform : null };
// Domínio do POI `p` de dono `o` no tile carregado (poiOwnerName, pois.js; hover do Mapa M): o bando (bandidos) ou a mini-facção (neutro); "neutro (limpo)" só no
// POI que o jogador limpou (poiX().conq; mfFlip apaga ao sortear de novo). null fora do mundo novo ou para outros donos (C2-3).
function mfPoiDomain(p, o) {
  if (o !== 'free' && o !== 'bandit') return null;
  const h = mfHere(); if (!h) return null;
  if (o === 'free' && poiX().conq[p.id] !== undefined) return TXT_POI_DOM.limpo;
  const m = mfInfo(h.G2, h.id); return m ? (o === 'bandit' ? m.band : m.nome) : o === 'free' ? TXT_POI_DOM.neutro : null;
}
// O comandante pode conversar agora: turno do Comandante, dentro do tile, sem batalha.
const mfCanTalk = h => !!h && STATE.phase === 'commander' && wtX().inTile === h.id && !BATTLE.on && !P.dead;
const mfMainPoi = () => (WORLD.pois || []).find(p => p.main && !p.show) || null;
// A vila neutra do tile carregado (a cidade dele), ou null.
const mfVila = h => { const c = WORLD.home; return h && c && c.half > 1 && h.G2.nodes[h.id].tema === 'vila' && c.owner === 'neutral' ? c : null };
// Moradores próprios de um POI para NPCs da mini-facção (líder, refém, quem recebe), quando o POI ainda não tem os dele.
const mfCivOf = (p, k) => p.civ || p[k] || (p[k] = { id: 2600 + p.id, biome: p.biome, owner: 'enemy', npcs: [], kind: 'poiciv', cx: p.cx, cz: p.cz, half: 12,
  enemies: [], state: 'idle', walk: [] });

// ---- líder ----
// Lugar do líder: ao lado de onde fica quem recebe as entregas (portão do POI principal), um pouco para o lado.
function mfLeaderSpot(p) {
  const q = poiMsSpot(p), f = freeSpot(q[0] + 2.2, q[1] + 1.2, 0.4, 1.8, 0.45);
  return Math.abs(tH(f[0], f[1]) - tH(q[0], q[1])) < 1.2 ? f : q;
}
// NPC do líder no tile carregado (cria no POI principal neutro na primeira vez; na vila é o prefeito, que já está na prefeitura). null se não há.
function mfLeader(h) {
  if (!h || !mfTalkable(h.G2, h.id)) return null;
  const v = mfVila(h);
  if (v) return NPCS.find(n => n.city === v && n.role === 'leader' && n.alive && !n.gone) || null;
  const p = mfMainPoi(); if (!p || p.owner !== 'free' || !POI_READY) return null;
  if (p.mfLeader && p.mfLeader.alive && !p.mfLeader.gone) return p.mfLeader;
  const q = mfLeaderSpot(p);
  p.mfLeader = spawnNpc(mfCivOf(p, 'mfCiv'), { role: 'leader', x: q[0], z: q[1], y: tH(q[0], q[1]), yaw: Math.atan2(p.cx - q[0], p.cz - q[1]) + Math.PI, stationary: true });
  p.mfLeader.mfLead = true; return p.mfLeader;
}

// ---- missões de favor no tile ----
const mfMsHere = (h, type) => (STATE.ms && STATE.ms.taken || []).filter(m => m.src === 'mf' && m.tile === h.id && (!type || m.type === type));
const mfPoiById = id => (WORLD.pois || []).find(p => p.id === id && !p.show) || null;
// Dá as missões das Hospitaleiras (conversa: "Do que vocês precisam?"). Devolve quantas deu (0 = o tile não permite nenhuma agora).
function mfFavGive(h) {
  const pois = (WORLD.pois || []).filter(p => !p.show && !p.war && p.type !== 'ruins').map(p => ({ id: p.id, owner: p.owner, main: !!p.main, name: POI_DEFS[p.type].n }));
  const plan = mfFavPlan(h.G2, h.id, pois), f = mfInfo(h.G2, h.id); if (!plan.length) return 0;
  for (const s of plan) msAdd(msBase('mf', { type: 'mf' + s.kind, tile: h.id, markTile: h.id, poiId: s.poiId, poiName: s.poiName, who: s.who, mfName: f.nome,
    band: f.band, cityId: 0, reward: {}, due: STATE.round + FAVOR_ROUNDS - 1 }));   // prazo (C2-9): vencido, msRoundEnd tira do livro
  mfFavGiven(h.G2, h.id, plan.length); return plan.length;
}
// Um POI dos bandidos foi limpo (poiGarrisonCleared): cumpre a missão de favor "limpar" dele.
function mfPoiCleared(p) {
  const h = mfHere(); if (!h) return;
  for (const m of mfMsHere(h, 'mfclean')) if (m.poiId === p.id) msComplete(m);
}
// Jaula do resgate: grade de madeira e ferro dentro do POI dos bandidos, com o cidadão preso. Só visual e colisão (some ao recarregar o tile; nasce de novo enquanto a missão vale).
function mfCageBuild(p, m) {
  const r = poiR(p), s = freeSpot(p.cx + r * 0.35, p.cz + r * 0.25, 1.5, 1.8, 0.45), x = s[0], z = s[1], y = tH(x, z), h = 1.1, PH = 2.4;
  const g = new THREE.Group(), door = new THREE.Group(), wood = 0x4a3a2a, iron = 0x3a3a3a;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, GEO_BOX, 0.18, PH, 0.18, wood, sx * h, PH / 2, sz * h);
  part(g, GEO_BOX, 2.4, 0.12, 2.4, wood, 0, PH, 0);
  for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) {
    part(g, GEO_BOX, 0.08, PH - 0.2, 0.08, iron, k * 1.3, PH / 2, -h); part(g, GEO_BOX, 0.08, PH - 0.2, 0.08, iron, -h, PH / 2, k * 1.3);
    part(g, GEO_BOX, 0.08, PH - 0.2, 0.08, iron, h, PH / 2, k * 1.3); part(door, GEO_BOX, 0.08, PH - 0.2, 0.08, iron, k * 1.3, PH / 2, h);
  }
  part(door, GEO_BOX, 2.2, 0.1, 0.1, wood, 0, PH - 0.2, h); part(door, GEO_BOX, 2.2, 0.1, 0.1, wood, 0, 0.15, h);
  g.add(door); g.position.set(x, y, z); scene.add(g);
  const cols = [addCol(x - h, y, z - h - 0.06, x + h, y + PH, z - h + 0.06), addCol(x - h - 0.06, y, z - h, x - h + 0.06, y + PH, z + h),
    addCol(x + h - 0.06, y, z - h, x + h + 0.06, y + PH, z + h)], dcol = addCol(x - h, y, z + h - 0.06, x + h, y + PH, z + h + 0.06);
  const hostage = spawnNpc(mfCivOf(p, 'mfCageCiv'), { role: 'hostage', x, z, y, yaw: 0.0001, stationary: true });
  p.mfCage = { g, door, cols, dcol, x, z, dp: { x, z: z + h + 1.0 }, opened: false, hostage, ms: m.id };
}
function mfCageOpen(p) {
  const cg = p.mfCage; if (!cg || cg.opened || p.owner === 'bandit') return;
  cg.opened = true; cg.door.visible = false; cg.dcol.y0 = -50; cg.dcol.y1 = -49; sfx('coin', 0);
  if (cg.hostage && cg.hostage.alive) npcSay(cg.hostage, TXT_MF_FREED);
  const m = msById(cg.ms); if (m) msComplete(m);
}
// Quem recebe a entrega no POI de destino (fora do portão), só com o POI fora das mãos dos bandidos.
function mfDelivNpc(p) {
  if (p.owner === 'bandit') return null;
  if (p.mfRecv && p.mfRecv.alive && !p.mfRecv.gone) return p.mfRecv;
  const q = poiMsSpot(p); p.mfRecv = spawnNpc(mfCivOf(p, 'mfRecvCiv'), { role: 'clerk', x: q[0], z: q[1], y: tH(q[0], q[1]), yaw: 0.0001, stationary: true });
  return p.mfRecv;
}

// ---- [E]: falar, jaula e entrega (game.js updateInteract) ----
function mfScan(lines) {
  const h = mfHere(); if (!h) return;
  const near = (o, y) => Math.hypot(P.x - o.x, P.z - o.z) < MINIFAC.talkDist && Math.abs(P.y - y) < 2.6;
  if (mfCanTalk(h)) { const n = mfLeader(h); if (n && near(n, n.y)) { G.target = { type: 'mftalk', n }; lines.push(TXT_MF_TALK_PROMPT) } }
  for (const m of mfMsHere(h)) {
    const p = mfPoiById(m.poiId); if (!p) continue;
    if (m.type === 'mfresc') {
      if (!p.mfCage) mfCageBuild(p, m);
      const cg = p.mfCage; if (!cg.opened && near(cg.dp, tH(cg.x, cg.z))) {
        if (p.owner === 'bandit') lines.push(TXT_MF_CAGE_LOCKED); else { G.target = { type: 'mfcage', p }; lines.push(TXT_MF_CAGE_OPEN) }
      }
    } else if (m.type === 'mfdeliv') {
      const n = mfDelivNpc(p);
      if (n && near(n, n.y)) { G.target = { type: 'mfdeliv', p, m }; lines.push('[E] ' + txtMsReceiverPrompt(txtMsReceiverName(p.type), msDeliverTxt(m))) }
    }
  }
}
function mfAct(t) {
  if (t.type === 'mftalk') return mfTalkOpen(t.n);
  if (t.type === 'mfcage') return mfCageOpen(t.p);
  if (t.type === 'mfdeliv') { const n = mfDelivNpc(t.p); if (n) npcSay(n, TXT_MF_DELIV_SAY); if (msById(t.m.id)) msComplete(t.m) }
}

// ---- chegar atirando ----
// Ferir alguém da mini-facção (moradores de um POI neutro do tile, a gente da vila neutra) abre a guerra: o Ataque começa ao chegar ao prédio principal.
function mfShotNpc(n) {
  const h = mfHere(); if (!h || n.role === 'hostage' || !mfTalkable(h.G2, h.id)) return;
  const c = n.city, v = mfVila(h);
  const ours = (v && c === v) || (WORLD.pois || []).some(p => p.owner === 'free' && (p.civ === c || p.mfCiv === c || p.mfRecvCiv === c));
  if (ours) mfWarStart(h.G2, h.id, true);
}

// ---- ressentimento ----
// O tile carregado está ressentido? O vendedor fala e não negocia (poiAct, doInteract). Devolve true se recusou.
function mfResentRefuse() {
  const h = mfHere(); if (!h || !mfResent(h.id)) return false;
  showSubtitle('— ' + TXT_MF_RESENT_SAY[Math.floor(Math.random() * TXT_MF_RESENT_SAY.length)], 2600); return true;
}

// ---- anexado: o tile carregado acompanha ----
// O cartão anexou o tile `id` a `dono` (macro/mfannex.js mfAnnex): os POIs neutros do tile carregado passam a ele e o líder sai de cena.
function mfAnnexLocal(id, dono) {
  const h = mfHere(); if (!h || h.id !== id) return;
  for (const p of WORLD.pois || []) {
    if (p.mfLeader) { p.mfLeader.alive = false; p.mfLeader.gone = true; scene.remove(p.mfLeader.group); p.mfLeader = null }
    if (p.owner === 'free' && !p.show) poiSetOwner(p, dono);
  }
  const c = WORLD.home; if (c && c.half > 1 && c.owner === 'neutral' && dono === 'player') c.owner = 'player';
}

// ---- guerra declarada: escurece, reaparece na entrada do tile com os soldados ----
function mfWarTeleport() {
  const b = wtActive(), e = tbEntry(b && typeof b.de === 'number' ? b.de : null), f = freeSpot(e.x, e.z, 0.5, 1.8, 0.45), m = tbMainPoint();
  P.x = f[0]; P.z = f[1]; P.y = tH(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; P.camY = P.y; P.yaw = Math.atan2(-(m.x - P.x), -(m.z - P.z)); P.pitch = -0.05;
  let i = 0;
  for (const a of ALLIES) {
    if (!a.alive) continue;
    const q = freeSpot(P.x + (i % 4 - 1.5) * 1.6, P.z + 2 + Math.floor(i / 4) * 1.6, 0.4, 1.8, 0.45); i++;
    a.x = q[0]; a.z = q[1]; a.y = tH(a.x, a.z); a.vy = 0; a.path = null; if (a.group) a.group.position.set(a.x, a.y, a.z);
  }
}
function mfWarFade(after) {
  let el = document.getElementById('mffade');
  if (!el) { el = document.createElement('div'); el.id = 'mffade'; document.body.appendChild(el) }
  el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:90;transition:opacity ' + MINIFAC.fadeMs + 'ms';
  requestAnimationFrame(() => { el.style.opacity = '1' });
  setTimeout(() => { mfWarTeleport(); if (after) after(); el.style.opacity = '0' }, MINIFAC.fadeMs + 60);
}
// A conversa terminou em guerra: leva o jogador para fora e só então abre a guerra nesta rodada
// (aberta antes, o laço do Ataque, tbRetakeTick, dispararia ao lado do prédio principal durante o fade).
function mfWarDeclare() {
  const h = mfHere(); if (!h || mfWarOn(h.G2, h.id)) return;
  mfWarFade(() => mfWarStart(h.G2, h.id, false));
}
