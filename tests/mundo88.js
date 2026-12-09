'use strict';
// Verificação da 8.8 T2 e T3 (missões: prefeitura, entrega, prazo, matilha e limpar) no navegador: cd tests && node mundo88.js [abrir|quadro|entrega|prazo|vila|poi|matilha|matilha-aqui|dupla|limpar|limpar-sem]
// (T3) matilha = ícone da espécie no tile alvo; matilha-aqui = a matilha toma um POI secundário e matar todos cumpre (o POI vira seu);
// dupla = duas matilhas no mesmo tile: só o ícone da ativa; limpar = retomar o tile cumpre; limpar-sem = aceitar toma um tile em silêncio.
// marca = limpar e matilha têm tile marcado e marcador; abrir = cenários missao-* carregam sem erro; quadro = prefeitura da capital lista missões com destino e prazo e aceitar põe o aro no mapa mundi; entrega = [E] na prefeitura
// cumpre a missão; prazo = a missão vencida some sem multa; vila = quadro de vila (até 3, sem entrega); poi = [E] no NPC do prédio principal cumpre a entrega (fazenda e serraria).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end() }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d);
  });
});
let fails = 0; const ok = (c, n, w) => { if (!c) fails++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
const only = process.argv.slice(2), want = id => !only.length || only.includes(id), T = 240000;
const SCN88 = ['missao-quadro', 'missao-entrega', 'missao-prazo', 'missao-vila', 'missao-fazenda', 'missao-serraria', 'missao-matilha', 'missao-matilha-urso',
  'missao-matilha-aqui', 'missao-matilha-dupla', 'missao-limpar-poi', 'missao-limpar-sem-poi'];
const src = fs.readFileSync(path.join(ROOT, 'js/ui/mundoscn.js'), 'utf8');
const qOf = id => { const m = src.match(new RegExp("id: '" + id + "'[^\\n]*q: '([^']*)'")); return m ? m[1] : null };
srv.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + srv.address().port, br = await chromium.launch(), errs = [];
  const open = async q => {
    const page = await br.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => errs.push(q + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(q + ': ' + m.text()) });
    await page.goto(base + '/index.html?mundo=1&auto=1&mute=1&seed=11&' + q);
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && (WM.open || wtX().inTile !== null), null, { timeout: T });
    await page.waitForTimeout(1500); return page;
  };
  if (want('abrir')) for (const id of SCN88) {
    const q = qOf(id); if (!q) { ok(false, 'abrir: ' + id + ' está em MUNDO_SCN'); continue }
    const n0 = errs.length, page = await open(q); ok(errs.length === n0, 'abrir: ' + id + ' carrega sem erro', errs.slice(n0).join(' | '));
    await page.close();
  }
  if (want('quadro')) {
    const page = await open(qOf('missao-quadro')), n0 = errs.length;
    const r = await page.evaluate(() => { const c = msTileCity(), l = msBoard(c); openQuests(c);
      return { n: l.length, due: l.every(m => m.due !== undefined), html: document.getElementById('qbody').innerHTML, dest: l.filter(m => m.type === 'delivery').length } });
    ok(r.n >= 2 && r.due, 'quadro: capital lista missões com prazo', JSON.stringify({ n: r.n, due: r.due }));
    ok(/Prazo: até a rodada/.test(r.html) && (r.dest === 0 || /Destino:/.test(r.html)), 'quadro: cartão mostra prazo e destino', r.html.slice(0, 200));
    const a = await page.evaluate(() => { const c = msTileCity(), m = msBoard(c).find(x => x.type === 'delivery'); if (!m) return null; msTakeCity(c, m); closePanel();
      wm3Open && 0; return { dest: m.destTile, act: STATE.ms.active === m.id } });
    ok(a && a.act, 'quadro: aceitar uma entrega a torna ativa', JSON.stringify(a));
    if (a) {
      const vis = await page.evaluate(() => { try { wm3Open(); } catch (e) { } return new Promise(res => setTimeout(() => { const B = WM.built; res(B ? { v: B.missPin.visible, id: msActive().destTile } : null) }, 1500)) });
      ok(vis && vis.v, 'quadro: o tile do destino ganha o pin no mapa mundi', JSON.stringify(vis));
      const mv = await page.evaluate(() => { const B = WM.built, a = B.missPin.position.x, m2 = STATE.ms.taken[0], c = msTileCity(); const other = Object.assign({}, m2, { id: 99, destTile: wtGraph().inicio.id === m2.destTile ? m2.tile : wtGraph().inicio.id });
        STATE.ms.taken.push(other); msSetActive(99); const b = B.missPin.position.x; STATE.ms.taken.pop(); msFixActive(); return { a, b } });
      ok(mv.a !== mv.b, 'quadro: ativar outra missão muda o pin de lugar', JSON.stringify(mv));
    }
    ok(errs.length === n0, 'quadro: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('entrega')) {
    const page = await open(qOf('missao-entrega')), n0 = errs.length, c0 = await (async () => 0)();
    const r = await page.evaluate(() => { const c = msTileCity(), m = STATE.ms.taken[0], coins = P.coins, here = msDeliverFor(c) === m, hid = msHallId(m) === c.id;
      msDeliver(m); return { here, hid, left: STATE.ms.taken.length, gain: P.coins - coins, done: STATE.ms.done } });
    ok(r.here && r.hid, 'entrega: a prefeitura do destino reconhece a entrega', JSON.stringify(r));
    ok(r.left === 0 && r.gain > 0 && r.done === 1, 'entrega: cumpre a missão e paga', JSON.stringify(r));
    ok(errs.length === n0, 'entrega: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('marca')) for (const q of ['missao=quadro&ouro=500', 'missao=vila&tile=vila&ouro=500']) {
    const page = await open(q), n0 = errs.length;
    const r = await page.evaluate(() => { const c = msTileCity(), out = []; for (const m of msBoard(c)) { if (m.type !== 'clean' && m.type !== 'pack') continue;
      out.push({ type: m.type, mark: m.markTile, due: m.due, t: !!msTarget(m) }) } return out });
    ok(r.length > 0 && r.every(x => x.mark !== undefined && x.t), 'marca: ' + q.split('&')[0] + ': limpar e matilha têm tile marcado e marcador no mapa', JSON.stringify(r));
    ok(errs.length === n0, 'marca: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('prazo')) {
    const page = await open(qOf('missao-prazo')), n0 = errs.length;
    const r = await page.evaluate(() => { const before = STATE.ms.taken.length, coins = P.coins; STATE.round += 1; msRoundEnd();
      return { before, after: STATE.ms.taken.length, coins: P.coins - coins, line: (STATE.rd.now || []).join('|') } });
    ok(r.before === 1 && r.after === 0 && r.coins === 0, 'prazo: a missão vencida some sem multa', JSON.stringify(r));
    ok(/prazo/i.test(r.line), 'prazo: uma linha no relatório', r.line);
    ok(errs.length === n0, 'prazo: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('vila')) {
    const page = await open(qOf('missao-vila')), n0 = errs.length;
    const r = await page.evaluate(() => { const c = msTileCity(), l = msBoard(c); return { n: l.length, ent: l.filter(m => m.type === 'delivery').length, tema: wtGraph().nodes[WORLD.win.node].tema, cap: msBoardCap(c) } });
    const own = await page.evaluate(() => msTileCity().owner); ok(own === 'player', 'vila: a vila é sua', own);
    ok(r.tema === 'vila' && r.n > 0 && r.n <= 3 && r.ent === 0 && r.cap === 3, 'vila: no máximo 3 missões, nenhuma de entrega', JSON.stringify(r));
    ok(errs.length === n0, 'vila: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('poi')) for (const id of ['missao-fazenda', 'missao-serraria']) {
    const page = await open(qOf(id)), n0 = errs.length;
    const r = await page.evaluate(() => { const n = poiMsReceiver(), m = msTileDelivery(); if (!n || !m) return { npc: !!n, m: !!m };
      P.x = n.x + 1.2; P.z = n.z; P.y = n.y + 0.1; const lines = []; G.target = null; poiScan(lines);
      const t = G.target && G.target.type, coins = P.coins; if (t === 'poimsrecv') poiAct(G.target);
      return { npc: true, t, lines: lines.join('|'), left: STATE.ms.taken.length, gain: P.coins - coins } });
    const far = await page.evaluate(() => { const n = WORLD.pois.find(p => p.main).msNpc, ch = WORLD.chests.filter(c => c && !c.opened).map(c => Math.hypot(c.x - n.x, c.z - n.z)); return { own: WORLD.pois.find(p => p.main).owner, chest: Math.min(...ch, 99), hp: n.role } });
    ok(far.own === 'player' && far.chest >= 3, id + ': POI é seu e o receptor está longe do baú', JSON.stringify(far));
    ok(r.npc && r.t === 'poimsrecv', id + ': [E] aparece perto de quem recebe', JSON.stringify(r));
    ok(r.left === 0 && r.gain > 0, id + ': entregar cumpre a missão', JSON.stringify(r));
    ok(errs.length === n0, id + ': sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('matilha')) for (const id of ['missao-matilha', 'missao-matilha-urso']) {
    const page = await open(qOf(id)), n0 = errs.length;
    const r = await page.evaluate(() => new Promise(res => { const m = STATE.ms.taken[0]; try { wm3Open() } catch (e) { }
      setTimeout(() => { const B = WM.built, G2 = wtGraph(), ic = wm3TurnState.packs || [];
        res({ type: m && m.type, sp: m && m.species, tile: m && m.markTile, mar: m && G2.nodes[m.markTile].mar, icons: ic.length, pin: B.missPin.visible,
          near: ic[0] ? Math.hypot(ic[0].position.x - B.T.pos[m.markTile].x, ic[0].position.z - B.T.pos[m.markTile].z) : -1, title: msTitle(m) }) }, 1500) }));
    ok(r.type === 'pack' && !r.mar && r.icons === 1 && r.near < 1 && !r.pin, id + ': ícone da espécie sobre o tile alvo (sem o pin)', JSON.stringify(r));
    const v = await page.evaluate(() => new Promise(res => { WM.dist = 150; WM.tx = WM.tz = 0; openBook('book', 'missoes');
      setTimeout(() => { const b = document.querySelector('[data-a=msmap]'); if (b) b.click(); const m = STATE.ms.taken[0], p = WM.built.T.pos[m.markTile];
        setTimeout(() => res({ btn: !!b, panel: G.panel, dist: WM.dist, ok: Math.round(WM.tx) === Math.round(p.x) && Math.round(WM.tz) === Math.round(p.z) }), 800) }, 500) }));
    ok(v.btn && v.panel === 'mundo3d' && v.dist <= 55 && v.ok, id + ': "Ver no mapa" do livro leva a câmera ao tile alvo e aproxima', JSON.stringify(v));
    const g = await page.evaluate(() => { const m = STATE.ms.taken[0]; msDrop(m); return wm3TurnState.packs.length });
    ok(g === 0, id + ': o ícone some quando a missão sai', g);
    ok(errs.length === n0, id + ': sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('matilha-aqui')) {
    const page = await open(qOf('missao-matilha-aqui')), n0 = errs.length;
    const r = await page.evaluate(() => { updateQuests(0.016); const m = STATE.ms.taken[0], a = m && MS_RT.packs[m.id];   // o teste abre pausado: um passo do laço
      const p = m && WORLD.pois.find(x => x.id === m.poiId);
      return { sp: m && m.species, n: a ? a.enemies.length : 0, kind: a && a.species, poi: p ? p.type : null, main: p && !!p.main, gar: p && !!p.gar,
        d: a && p ? Math.round(Math.hypot(a.ax - p.cx, a.az - p.cz)) : -1 } });
    ok(r.n > 0 && r.kind === r.sp, 'matilha-aqui: a matilha da espécie nasce', JSON.stringify(r));
    ok(r.poi && !r.main && !r.gar && r.d <= 2, 'matilha-aqui: ela toma um POI secundário (sem os bandidos dele)', JSON.stringify(r));
    const lk = await page.evaluate(() => { const m = STATE.ms.taken[0], p = WORLD.pois.find(x => x.id === m.poiId), ch = p && p.rewChest;
      const a = MS_RT.packs[m.id], min = MS_PACK_POI_COUNT[m.species][0];
      return { tem: !!ch, cena: !!(ch && ch.g && ch.g.parent), preso: !!ch && ch.lockedBy === a, n: a.enemies.length, min } });
    ok(lk.tem && lk.cena && lk.preso, 'matilha-aqui: o POI tomado tem baú, visível e trancado pela matilha', JSON.stringify(lk));
    ok(lk.n >= lk.min, 'matilha-aqui: matilha maior ao tomar o POI', JSON.stringify(lk));
    const k = await page.evaluate(() => new Promise(res => { const m = STATE.ms.taken[0], coins = P.coins; const a = MS_RT.packs[m.id]; if (!a) return res(null);
      for (const e of a.enemies) e.alive = false; updateQuests(0.016); setTimeout(() => res({ left: STATE.ms.taken.length, gain: P.coins - coins }), 300) }));
    ok(k.left === 0 && k.gain > 0, 'matilha-aqui: matar todos cumpre a missão', JSON.stringify(k));
    const own = await page.evaluate(() => { return WORLD.pois.filter(x => !x.main && x.owner === 'player').map(x => x.type + ':' + !!x.gar) });
    ok(own.length === 1 && /false$/.test(own[0]), 'matilha-aqui: o POI limpo vira seu, sem guarnição', JSON.stringify(own));
    const ab = await page.evaluate(() => { const p = WORLD.pois.find(x => !x.main && x.owner === 'player'), ch = p && p.rewChest; if (!ch) return { tem: false };
      const c0 = P.coins; openChest(ch); return { tem: true, aberto: ch.opened, ouro: P.coins - c0 } });
    ok(ab.tem && ab.aberto, 'matilha-aqui: com a matilha morta, o baú do POI abre', JSON.stringify(ab));
    ok(errs.length === n0, 'matilha-aqui: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('dupla')) {
    const page = await open(qOf('missao-matilha-dupla')), n0 = errs.length;
    const r = await page.evaluate(() => new Promise(res => { try { wm3Open() } catch (e) { }
      setTimeout(() => { const t = STATE.ms.taken, a = wm3TurnState.packs.length, s1 = msActive().species; msSetActive(t[1].id);
        const b = wm3TurnState.packs.length, s2 = msActive().species; res({ n: t.length, same: t[0].markTile === t[1].markTile, a, b, s1, s2 }) }, 1500) }));
    ok(r.n === 2 && r.same && r.a === 1 && r.b === 1 && r.s1 === 'wolf' && r.s2 === 'bear', 'dupla: só o ícone da ativa (muda ao ativar a outra)', JSON.stringify(r));
    ok(errs.length === n0, 'dupla: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('limpar')) {
    const page = await open(qOf('missao-limpar-poi')), n0 = errs.length;
    const r = await page.evaluate(() => { const m = STATE.ms.taken[0], G2 = wtGraph(); if (!m) return null; const own = wtOwnerOf(G2, m.markTile), coins = P.coins;
      wtRetakeEnd(G2, m.markTile, true, 0); return { type: m.type, own, after: wtOwnerOf(G2, m.markTile), left: STATE.ms.taken.length, gain: P.coins - coins } });
    ok(r && r.type === 'clean' && r.own === 'bandit', 'limpar: a missão aponta para o tile dos bandidos', JSON.stringify(r));
    ok(r && r.after === 'player' && r.left === 0 && r.gain > 0, 'limpar: retomar o tile cumpre a missão', JSON.stringify(r));
    ok(errs.length === n0, 'limpar: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('limpar-sem')) {
    const page = await open(qOf('missao-limpar-sem-poi')), n0 = errs.length;
    const r = await page.evaluate(() => { const c = msTileCity(), G2 = wtGraph(), m = msBoard(c).find(x => x.type === 'clean'); if (!m) return null;
      const before = wtMsBandTiles(G2).length, toasts = [], t0 = window.toast; window.toast = (x, d) => { toasts.push(x); t0(x, d) };
      const ok1 = msTakeCity(c, m); window.toast = t0;
      return { before, ok1, own: wtOwnerOf(G2, m.markTile), dom: m.markDom, toasts } });
    ok(r && r.before === 0 && r.ok1 && r.own === 'bandit' && r.dom === false, 'limpar-sem: aceitar entrega um tile aos bandidos', JSON.stringify(r));
    ok(r && r.toasts.length === 1 && /aceita/.test(r.toasts[0]), 'limpar-sem: nenhuma mensagem além do "missão aceita"', JSON.stringify(r && r.toasts));
    ok(errs.length === n0, 'limpar-sem: sem erro', errs.slice(n0).join(' | ')); await page.close();
  }
  await br.close(); srv.close(); console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK'); process.exit(fails ? 1 : 0);
});
