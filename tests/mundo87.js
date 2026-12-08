'use strict';
// Verificação da 8.7 (raids e bandidos) no navegador: cd tests && node mundo87.js [abrir|retomar|fugir|raid|defesa]  (cenários da 8.7 em MUNDO_SCN, js/ui/mundoscn.js)
// abrir = todos os cenários da 8.7 (T1 a T3) carregam sem erro; retomar = entra no tile dos bandidos, chega ao prédio principal, o Ataque começa e a vitória dá o tile;
// fugir = sair do tile no meio do Ataque só pausa (tile segue dos bandidos, sem encontro); raid = o tile seu tomado por raid se retoma do mesmo jeito.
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
const SCN87 = ['bandidos-inicio', 'bandidos-dominar', 'raid-a-caminho', 'raid-saque', 'raid-defesa', 'tile-dominado', 'reconquista', 'raid-tile-tomado'];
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
  // Entra no tile dos bandidos ao lado (cenário sitio=...) e chega perto do prédio principal: devolve o estado do Ataque.
  const enterAndAttack = async page => {
    const t = await page.evaluate(() => { const G2 = wtGraph(); return G2.adj[wtNode(wtActive().tile)].map(x => x.to).find(id => wtOwnerOf(G2, id) === 'bandit') });
    await page.evaluate(id => { const r = wtMove(wtGraph(), id); wm3TurnSync(); return r.ok }, t); await page.waitForTimeout(800);
    await page.evaluate(() => wm3TurnClick('enter'));
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && wtX().inTile !== null && WORLD.win && typeof WORLD.win.node === 'number',
      null, { timeout: T });
    await page.waitForTimeout(2500);
    await page.evaluate(() => { closePanel(); const m = tbMainPoint(); P.x = m.x + m.half + 8; P.z = m.z; P.y = tH(P.x, P.z) + 0.1 });
    await page.waitForFunction(() => BATTLE.on && BATTLE.real && BATTLE.real.retake, null, { timeout: 20000 }).catch(() => {});
    return page.evaluate(id => ({ tile: id, on: !!BATTLE.on, retake: !!(BATTLE.real && BATTLE.real.retake), enc: !!wtX().enc,
      own: wtOwnerOf(wtGraph(), id), base: BATTLE.base, mine: (WORLD.pois || []).filter(p => p.owner === 'player' && !p.show).map(p => [p.cx, p.cz]),
      used: BATTLE.real ? BATTLE.real.used.length : -1, sec: (WORLD.pois || []).filter(p => p.owner === 'bandit' && !p.show && !p.main).length }), t);
  };

  if (want('abrir')) for (const id of SCN87) {
    const q = qOf(id); if (!q) { ok(false, 'abrir: ' + id + ' está em MUNDO_SCN'); continue }
    const n0 = errs.length, page = await open(q); ok(errs.length === n0, 'abrir: ' + id + ' carrega sem erro', errs.slice(n0).join(' | '));
    await page.close();
  }
  if (want('retomar')) {
    const n0 = errs.length, page = await open(qOf('tile-dominado')), a = await enterAndAttack(page);
    const nearMine = a.base && a.mine.some(([x, z]) => Math.hypot(x - a.base.x, z - a.base.z) < 1);
    ok(a.on && a.retake && !a.enc && a.own === 'bandit', 'retomar: chegar ao prédio principal começa o Ataque (sem encontro)', JSON.stringify(a));
    ok(nearMine, 'retomar: os soldados saem de um POI seu (tomado sozinho)', JSON.stringify({ base: a.base, mine: a.mine }));
    await page.evaluate(() => { const T = BATTLE.target; if (!T.captured) battleAnnex(T);
      for (const e of BATTLE.area.enemies) { e.alive = false; e.hp = 0 } BATTLE.area.aliveEnemies = 0; for (const g of BATTLE.gens) if (g.side === 'enemy') g.reserve = 0 });
    await page.waitForFunction(() => BATTLE.over, null, { timeout: 20000 }).catch(() => {});
    const w = await page.evaluate(id => ({ own: wtOwnerOf(wtGraph(), id), log: wtX().log.join('|'), sec: (WORLD.pois || []).filter(p => p.owner === 'bandit' && !p.show && !p.main).length,
      used: BATTLE.real.used.filter(p => p.owner === 'player').length }), a.tile);
    ok(w.own === 'player' && /reconquistado/.test(w.log), 'retomar: vencer dá o tile e o texto de reconquista', JSON.stringify(w));
    ok(w.sec === a.sec - a.used && w.used === a.used, 'retomar: os POIs que mandaram reforços ficam seus; os outros secundários seguem com bandidos', JSON.stringify({ antes: a, depois: w }));
    await page.evaluate(() => mundoLeaveTile()); await page.waitForTimeout(800);
    ok(await page.evaluate(() => wtX().inTile === null && !BATTLE.real), 'retomar: sair do tile depois da vitória volta ao mapa mundi');
    ok(errs.length === n0, 'retomar: sem erros', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('fugir')) {
    const n0 = errs.length, page = await open(qOf('reconquista')), a = await enterAndAttack(page);
    ok(a.on && a.retake, 'fugir: o Ataque começou (com POI seu no tile)', JSON.stringify(a));
    const s0 = await page.evaluate(() => batTotal(wtActive()));
    await page.evaluate(() => { const al = ALLIES.find(x => x.alive); if (al) al.alive = false; mundoLeaveTile() }); await page.waitForTimeout(800);
    const f = await page.evaluate(id => ({ own: wtOwnerOf(wtGraph(), id), enc: !!wtX().enc, in: wtX().inTile, real: !!BATTLE.real, dead: P.dead, s: batTotal(wtActive()),
      panel: G.panel }), a.tile);
    ok(f.own === 'bandit' && !f.enc && f.in === null && !f.real && !f.dead && f.panel !== 'dead', 'fugir: sair do tile só pausa (tile dos bandidos, sem derrota)', JSON.stringify(f));
    ok(f.s === s0 - 1, 'fugir: só os mortos contam', s0 + ' -> ' + f.s);
    ok(errs.length === n0, 'fugir: sem erros', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('raid')) {
    const n0 = errs.length, page = await open(qOf('raid-tile-tomado'));
    const r = await page.evaluate(() => ({ log: wtX().log.join('|') }));
    ok(/dominaram/.test(r.log), 'raid: o tile seu foi tomado pela raid (texto no diário)', JSON.stringify(r));
    const a = await enterAndAttack(page);
    ok(a.on && a.retake && a.own === 'bandit', 'raid: o tile tomado se retoma pelo prédio principal', JSON.stringify(a));
    ok(errs.length === n0, 'raid: sem erros', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('defesa')) {   // fuga da Defesa contra raid (pendência da T2): sem tela de morte, a raid vence e o humor cai 1
    const n0 = errs.length, page = await open(qOf('raid-defesa'));
    await page.evaluate(() => { wtSkip(wtGraph()); wm3TurnSync() }); await page.waitForTimeout(500);
    const e = await page.evaluate(() => wtX().enc && wtX().enc.layout); ok(e === 'defesa', 'defesa: a raid chega com o batalhão na capital', e);
    await page.evaluate(() => wm3Fight());
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && BATTLE.on && BATTLE.mode === 'defesa', null, { timeout: T }); await page.waitForTimeout(1500);
    await page.evaluate(() => { P.dead = true; battleDefeat('defesaFuga') }); await page.waitForTimeout(1000);
    const f = await page.evaluate(() => ({ panel: G.panel, dead: P.dead, enc: !!wtX().enc, raid: wtX().actors.filter(a => a.raid).length, humor: wtMood(wtGraph(), wtGraph().inicio.id),
      bats: batList('player').length }));
    ok(f.panel !== 'dead' && !f.dead && !f.enc && f.raid === 0 && f.humor === -1 && f.bats === 1, 'defesa: fugir do raio entrega o saque, sem tela de morte', JSON.stringify(f));
    ok(errs.length === n0, 'defesa: sem erros', errs.slice(n0).join(' | ')); await page.close();
  }
  await br.close(); srv.close();
  console.log(fails ? fails + ' FALHA(S)' : 'todos OK'); process.exit(fails ? 1 : 0);
});
