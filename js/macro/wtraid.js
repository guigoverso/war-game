'use strict';
// ---------- Bandos soltos e tiles dominados (etapa 8.7, feature 14; regras 1 a 4). Camada macro: sem Three.js nem DOM ----------
// No começo do mundo a maioria dos tiles livres COM prédio principal vira dos bandidos (dono 'bandit' na ficha do tile; a guarnição nasce do dono, 8.5); passagem e
// ponte nunca têm dono. Os bandos que andam (STATE.wt.actors, kind 'bandit') vão ao alvo mais perto: caravana, vila ou cidade (empate: nesta ordem, depois sorteio);
// um passo por ação. Ao chegar ao lado de uma vila ou cidade o bando espera (a raid e o saque são da T2). Reaparecem de vez em quando, em silêncio.
// Números: RAID_* (raid-modifiers.js). Teste em Node: tests/macro/raid.js.

// Tile com prédio principal que um bando pode dominar: terra, fora cidade, vila, passagem, ponte e a capital.
const wtDominable = (G, id) => {
  const n = G.nodes[id];
  return !!n && !n.mar && !n.ponteNode && !n.home && n.tema !== 'passagem' && n.tema !== 'ponte' && n.tema !== 'cidade' && n.tema !== 'vila';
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
    if (w.actors.filter(a => a.kind === 'bandit').length >= RAID_BANDS_MAX || !rg.chance(p)) continue;
    const opt = wtRespawnTiles(G, owned); if (!opt.length) continue;
    const id = rg.pick(opt); w.actors.push({ id: ++w.seq, kind: 'bandit', tile: id, str: rg.int(WT.str[0], WT.str[1]), stay: 0 }); out.push(id);
  }
  return out;
}
