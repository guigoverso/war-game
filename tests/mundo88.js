'use strict';
// Verificação da 8.8 T2 (missões: prefeitura, entrega e prazo) no navegador: cd tests && node mundo88.js [abrir|quadro|entrega|prazo|vila|poi]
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
const SCN88 = ['missao-quadro', 'missao-entrega', 'missao-prazo', 'missao-vila', 'missao-fazenda', 'missao-serraria'];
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
  await br.close(); srv.close(); console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK'); process.exit(fails ? 1 : 0);
});
