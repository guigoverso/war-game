'use strict';
// Verificação da 8.6 (caravanas) no navegador: cd tests && node mundo86.js [rota|criar|emboscada|tile]  (cenários caravana=... de MUNDO_SCN em js/ui/mundoscn.js)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end() } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d) });
});
let fails = 0; const ok = (c, n, w) => { if (!c) fails++; console.log((c ? 'OK    ' : 'FALHA ') + n + (w ? ' — ' + w : '')) };
const only = process.argv.slice(2), want = id => !only.length || only.includes(id), T = 240000;
srv.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + srv.address().port, br = await chromium.launch(), errs = [];
  const open = async q => {
    const page = await br.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => errs.push(q + ': ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(q + ': ' + m.text()) });
    await page.goto(base + '/index.html?mundo=1&auto=1&mute=1&seed=11&' + q);
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && (WM.open || wtX().inTile !== null), null, { timeout: T });
    await page.waitForTimeout(1500); return page;
  };
  const endTurn = async page => { await page.evaluate(() => wm3TurnEnd()); await page.waitForFunction(() => STATE.round === 2 && STATE.phase === 'leader', null, { timeout: 120000 }); await page.waitForTimeout(500) };

  if (want('rota')) {
    const sem = await open('caravana=sem&ouro=3000'); await endTurn(sem);
    const d0 = await sem.evaluate(() => Object.keys(STATE.rd.debuff || {}).length); await sem.close();
    const page = await open('caravana=1&ouro=3000');
    const a = await page.evaluate(() => { const c = wtCaravanList('player')[0]; return { n: wtCaravanList('player').length, rt: c && c.route.length, feeds: c && wtCaravanFeeds(wtGraph().inicio.id), mesh: !!(c && wm3TurnState.mesh[c.id]),
      info: c ? wm3EntInfo({ k: 'caravan', a: c }, 1).includes('Guardas') : false } });
    ok(a.n === 1 && a.rt >= 2 && a.feeds && a.mesh && a.info, 'rota: caravana sua no mapa mundi, com carroça e painel (guardas e cidades que abastece)', JSON.stringify(a));
    const t0 = await page.evaluate(() => wtCaravanList('player')[0].tile); await endTurn(page);
    const b = await page.evaluate(() => ({ t: wtCaravanList('player')[0].tile, deb: Object.keys(STATE.rd.debuff || {}).length }));
    ok(b.t !== t0, 'rota: anda quando o turno acaba (as ações viram passos)', t0 + ' -> ' + b.t);
    ok(d0 > 0 && b.deb === 0, 'rota: com a caravana a capital não passa falta de suprimento (sem ela passa)', 'sem=' + d0 + ' com=' + b.deb);
    await page.close();
  }
  if (want('criar')) {
    const page = await open('caravana=sem&ouro=3000'); await endTurn(page);
    await page.evaluate(() => wm3Open()); await page.waitForTimeout(800);
    const c = await page.evaluate(() => {
      const G2 = wtGraph(), h = G2.inicio.id, dst = G2.nodes.find(n => n.tema === 'cidade' && n.id !== h && wtPath(G2, h, n.id, 'road')).id, g0 = P.coins, ac = STATE.rd.actions;
      wm3Select(h); const btn = /data-a="cvstart"/.test(WM.turnEl.innerHTML); wm3TurnClick('cvstart'); wm3CaravanPick(dst);
      const go = /data-a="cvgo"/.test(WM.turnEl.innerHTML); wm3TurnClick('cvgo');
      return { btn, go, n: wtCaravanList('player').length, gold: g0 - P.coins, pt: ac - STATE.rd.actions, del: /data-a="cvdel:/.test(WM.turnEl.innerHTML), again: wtCaravanCheck(G2, h, dst).why };
    });
    ok(c.btn && c.go && c.n === 1 && c.gold === 300 && c.pt === 1 && c.del && c.again === 'uma', 'criar: no modo Líder marca a rota, confirma (300 de ouro + 1 ponto) e fica 1 por cidade', JSON.stringify(c));
    const d = await page.evaluate(() => { wm3TurnClick('cvdel:' + wtCaravanList('player')[0].id); return wtCaravanList('player').length });
    ok(d === 0, 'criar: recolher a caravana pelo botão');
    await page.close();
  }
  if (want('emboscada')) {
    const page = await open('caravana=emb&ouro=3000');
    const r = await page.evaluate(() => { const G2 = wtGraph(); wtSkip(G2); const a = wtCaravanList('player').length; wtSkip(G2); return { a, b: wtCaravanList('player').length, log: wtX().log.join('|') } });
    const p0 = await open('caravana=emb&ouro=3000');
    const al = await p0.evaluate(() => { const G2 = wtGraph(); const ic0 = wtFightTiles().size; wtSkip(G2); wm3TurnSync(); const w = wtCaravanList('player')[0];
      return { ic0, warn: w.warn, pop: (document.getElementById('wm3alert') || {}).style && document.getElementById('wm3alert').style.display, txt: (document.getElementById('wm3alert') || {}).innerText, al: wtCaravanAlerts().length, book: STATE.rd.now.some(t => t.includes('cvview')), tile: w.tile } });
    ok(al.ic0 === 1 && al.warn === 2 && al.pop === 'block' && /Bandidos/.test(al.txt) && al.al === 1 && al.book, 'emboscada: ícone de batalha no tile, aviso na ação seguinte (tela e livro) com botão', JSON.stringify(al));
    const go = await p0.evaluate(t => { wm3CaravanGoto(t); return WM.sel }, al.tile); ok(go === al.tile, 'emboscada: o botão leva a câmera e seleciona o tile'); await p0.close();
    ok(r.a === 1 && r.b === 0 && /bandidos/.test(r.log), 'emboscada: a 1ª ação ainda não saqueia, a 2ª sim (diário do turno)', JSON.stringify(r));
    await page.close();
    const p2 = await open('caravana=emb&ouro=3000');
    const m = await p2.evaluate(() => { const G2 = wtGraph(), c = wtCaravanList('player')[0]; const r = wtMove(G2, c.tile); return { ok: r.ok, enc: !!wtX().enc, c: wtCaravanList('player').length } });
    ok(m.ok && m.enc && m.c === 1, 'emboscada: o jogador chega ao tile e o encontro começa (a caravana espera a luta)', JSON.stringify(m));
    await p2.close();
  }
  if (want('tile')) {
    const page = await open('caravana=junto&ouro=3000');
    await page.evaluate(() => wm3TurnClick('enter'));
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && wtX().inTile !== null && WORLD.win && typeof WORLD.win.node === 'number', null, { timeout: T }); await page.waitForTimeout(2500);
    const t = await page.evaluate(() => ({ tc: (WORLD.tileCars || []).length, cv: CARAVANS.length, g: CARAVANS[0] ? CARAVANS[0].guards.length : 0, near: CARAVANS[0] ? Math.round(Math.hypot(CARAVANS[0].x - P.x, CARAVANS[0].z - P.z)) : -1 }));
    ok(t.tc === 1 && t.cv >= 1 && t.g > 0, 'tile: ao entrar, a carroça com guardas aparece na estrada do tile', JSON.stringify(t));
    await page.close();
    const p2 = await open('caravana=emb&ouro=3000');
    await p2.evaluate(() => { wtMove(wtGraph(), wtCaravanList('player')[0].tile); wm3Fight() });
    await p2.waitForFunction(() => typeof G !== 'undefined' && G.running && wtX().inTile !== null && WORLD.win && typeof WORLD.win.node === 'number', null, { timeout: T }); await p2.waitForTimeout(3000);
    const f = await p2.evaluate(() => ({ tc: (WORLD.tileCars || []).length, dead: CARAVANS[0] ? CARAVANS[0].guards.filter(g => !g.alive).length : -1, enc: !!wtX().enc, bat: typeof BATTLE !== 'undefined' && !!BATTLE.mode }));
    ok(f.tc === 1 && f.dead >= 1 && f.enc, 'batalha: a carroça com guardas caídos aparece no tile da batalha', JSON.stringify(f));
    await p2.close(); const page2 = null;
    await page.close();
  }
  console.log(errs.length ? 'ERROS NO CONSOLE:\n' + errs.slice(0, 8).join('\n') : 'sem erros no console');
  ok(errs.length === 0, 'sem erros no console');
  await br.close(); srv.close(); console.log(fails ? '\n' + fails + ' falha(s)' : '\nTudo OK'); process.exit(fails ? 1 : 0);
});
