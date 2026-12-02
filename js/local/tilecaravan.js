'use strict';
// ---------- Caravana no Campo (etapa 8.6; rodada 16 de docs/features/5_mapa-mundi.md) ----------
// Ao entrar num tile onde há caravana (ator do mapa mundi, macro/wtcaravan.js), uma carroça com guardas aparece parada na ESTRADA do tile, entre a abertura por onde ela
// veio e a por onde vai, virada para onde vai (a mesma carroça do jogo antigo, makeCaravan em caravans.js). Decoração: a do jogador é amiga (sem saque nem crime);
// a das NPC também fica só de enfeite até a 8.10. Tile de cidade ou vila não mostra (a carroça está "dentro" dela). Números em CVN (caravan-modifiers.js).

// Cidade "de mentirinha" que a carroça e os guardas pedem (dono do jogador: atirar nos guardas não gera crime nem rota). Os guardas são NPCs reais dela.
const tileCaravanHome = () => ({ id: 0, name: 'Caravana', owner: 'player', biome: BIO_PLAINS, npcs: [], cx: 0, cz: 0, half: 0 });
// Abertura do tile que leva ao tile vizinho `t` (ou null).
const tileCaravanOpening = (win, t) => (win.openings || []).find(k => k.para && k.para[0] === t) || null;
// Põe no tile as caravanas que estão nele (no máximo CVN.localMax). Chamada por mundoAfterStart (ui/mundoturno.js); só quando o comandante está dentro do tile.
function tileCaravansSpawn() {
  const w = wtX(), win = WORLD.win, G2 = wtGraph();
  if (!mapMundoOn() || !G2 || !win || typeof win.node !== 'number' || w.inTile !== win.node || WORLD.tileCars) return;
  const n = G2.nodes[win.node]; if (n.tema === 'cidade' || n.tema === 'vila') return;
  WORLD.tileCars = [];
  for (const a of wtCaravanList().filter(c => c.tile === win.node).slice(0, CVN.localMax)) {
    const nx = a.route[a.ri + a.dir] !== undefined ? a.route[a.ri + a.dir] : a.route[a.ri - a.dir], pv = a.route[a.ri - a.dir] !== undefined && nx !== a.route[a.ri - a.dir] ? a.route[a.ri - a.dir] : nx;
    const A = tileCaravanOpening(win, pv), B = tileCaravanOpening(win, nx), C = win.size / 2;
    if (!A && !B) continue;
    let ax = A ? A.x : C, az = A ? A.z : C, bx = B ? B.x : C, bz = B ? B.z : C, t = CVN.localAt;
    if (w.enc && w.enc.tile === a.tile && typeof tbFieldCenter === 'function') { const F = tbFieldCenter(); ax = bx = F.x; az = bz = F.z; t = 0 }   // em batalha: o ponto da estrada mais perto de onde ela acontece
    const s = roadSpot(ax, az, bx, bz, t);
    const car = makeCaravan(tileCaravanHome(), s.x, s.z, s.yaw); car.tileActor = a.id;
    if (wtHostileAt(a.tile) || (w.enc && w.enc.tile === a.tile)) tileCaravanFallen(car);   // sob ataque: só um guarda de pé
    WORLD.tileCars.push(car);
  }
}
// Caravana em batalha: os guardas (menos um) caídos ao lado da carroça, e `ambush` impede que levantem sozinhos (updateCaravanGuards, caravans.js) e que a carroça seja saqueada pelo jogo antigo.
function tileCaravanFallen(car) {
  car.ambush = true;
  car.guards.slice(0, Math.max(0, car.guards.length - 1)).forEach(g => { g.alive = false; g.hp = 0; g.deadT = 1 });
}
