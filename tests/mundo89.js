'use strict';
// Verificação da 8.9 (rebelião e dungeons) no navegador: cd tests && node mundo89.js [abrir|gatilho|ataque|sorteio|dungeon]  (cenários da 8.9 em MUNDO_SCN, js/ui/mundoscn.js)
// abrir = os cenários da 8.9 carregam sem erro; gatilho = humor -4 e fim da rodada abrem a rebelião; ataque = entrar no tile rebelde começa o Ataque (rebeldes > 30) e vencer devolve a cidade;
// sorteio = sem luta a rodada seguinte resolve; dungeon = o portal do tile, entrar, não encerrar o turno dentro, sair e a marca no minimapa.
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
const livro = page => page.evaluate(() => { openBook('book', 'cidades'); const l = [...document.querySelectorAll('.ldcity')].map(b => b.innerText.replace(/\s+/g, ' ').trim()); closePanel(); return l });   // a lista da aba Cidades do Livro, lida do DOM
const only = process.argv.slice(2), want = id => !only.length || only.includes(id), T = 240000;
const SCN89 = ['rebeliao-gatilho', 'rebeliao-carta', 'rebeliao-ataque', 'rebeliao-sorteio', 'dungeon-portal'];
const src = fs.readFileSync(path.join(ROOT, 'js/ui/mundoscn.js'), 'utf8');
const qOf = id => { const m = src.match(new RegExp("id: '" + id + "'[^\\n]*q: '([^']*)'")); return m ? m[1] : null };
srv.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + srv.address().port, br = await chromium.launch(), errs = [];
  const open = async q => {
    const page = await br.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => errs.push(q + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(q + ': ' + m.text()) });
    await page.goto(base + '/index.html?mundo=1&auto=1&mute=1&seed=11&' + q);
    await page.waitForFunction(() => typeof G !== 'undefined' && G.running && (WM.open || wtX().inTile !== null || STATE.phase === 'leader'), null, { timeout: T });
    await page.waitForTimeout(1500); return page;
  };
  if (want('abrir')) for (const id of SCN89) {
    const q = qOf(id); if (!q) { ok(false, 'abrir: ' + id + ' está em MUNDO_SCN'); continue }
    const n0 = errs.length, page = await open(q); ok(errs.length === n0, 'abrir: ' + id + ' carrega sem erro', errs.slice(n0).join(' | '));
    await page.close();
  }
  if (want('gatilho')) {
    const n0 = errs.length, page = await open(qOf('rebeliao-gatilho'));
    const a = await page.evaluate(() => ({ none: !wtRebel(), cand: wtRebelCandidates(wtGraph()).length }));
    ok(a.none && a.cand === 1, 'gatilho: a cidade com humor -4 é candidata e não há rebelião ainda', JSON.stringify(a));
    const b = await page.evaluate(() => { wtX().turn = 'commander'; wtEnd(wtGraph(), true); const r = endRound(); const rb = wtRebel();
      return { r, stage: rb && rb.stage, own: rb && wtOwnerOf(wtGraph(), rb.tile), rep: STATE.rd.report.concat(STATE.rd.now).join('|') } });
    ok(b.stage === 'decide' && b.own === 'rebel', 'gatilho: o fim da rodada abre a rebelião (tile rebelde, cartão a decidir)', JSON.stringify(b));
    ok(/fome virou punhal/.test(b.rep), 'gatilho: o relatório da rodada anuncia', b.rep.slice(0, 200));
    ok(errs.length === n0, 'gatilho: sem erro no console', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('ataque')) {
    const n0 = errs.length, page = await open(qOf('rebeliao-ataque'));
    const t = await page.evaluate(() => wtRebel().tile);
    await page.evaluate(() => { const b = wtActive(); const c = wtRebel().tile; wtMove(wtGraph(), c); wm3TurnSync() }); await page.waitForTimeout(800);
    await page.evaluate(() => wm3TurnClick('enter'));
    await page.waitForFunction(id => typeof G !== 'undefined' && G.running && wtX().inTile !== null && WORLD.win && WORLD.win.node === id && !!WORLD.home && WORLD.home.rebel, t, { timeout: T }).catch(() => {});
    await page.waitForTimeout(2500);
    const vis = await page.evaluate(() => ({ reb: !!(WORLD.home && WORLD.home.rebel) }));
    ok(vis.reb, 'ataque: a cidade carregada mostra a rebelião (bandeira dos rebeldes)', JSON.stringify(vis));
    await page.evaluate(() => { closePanel(); const m = tbMainPoint(); P.x = m.x + m.half + 4; P.z = m.z; P.y = tH(P.x, P.z) + 0.1 });
    await page.waitForFunction(() => BATTLE.on && BATTLE.real && BATTLE.real.retake, null, { timeout: 20000 }).catch(() => {});
    const a = await page.evaluate(() => ({ on: !!BATTLE.on, retake: !!(BATTLE.real && BATTLE.real.retake), enc: !!wtX().enc, total: BATTLE.geo ? BATTLE.geo.enemies : -1,
      stage: wtRebel() && wtRebel().choice }));
    ok(a.on && a.retake && !a.enc, 'ataque: chegar à cidade rebelde começa o Ataque (sem encontro)', JSON.stringify(a));
    ok(a.total > 30, 'ataque: os rebeldes passam de 30', String(a.total));
    await page.evaluate(() => { for (const e of BATTLE.area.enemies) { e.alive = false; e.hp = 0 } BATTLE.area.aliveEnemies = 0; for (const g of BATTLE.gens) if (g.side === 'enemy') g.reserve = 0;
      if (BATTLE.target && !BATTLE.target.captured && typeof battleAnnex === 'function') battleAnnex(BATTLE.target) });
    await page.waitForFunction(() => BATTLE.over, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const w = await page.evaluate(id => ({ own: wtOwnerOf(wtGraph(), id), reb: wtRebel(), mood: wtMood(wtGraph(), id), log: wtX().log.join('|'), flag: !!(WORLD.home && WORLD.home.rebel) }), t);
    ok(w.own === 'player' && !w.reb && w.mood === -1, 'ataque: vencer devolve a cidade (humor -1) e encerra a rebelião', JSON.stringify(w));
    ok(/voltou às suas mãos/.test(w.log), 'ataque: relatório da vitória', w.log);
    ok(!w.flag, 'ataque: a cidade perde a bandeira rebelde', String(w.flag));
    const v = await page.evaluate(id => ({ pcs: playerCities().length, own: WORLD.home.owner, nome: wm3OwnerName(wtGraph().nodes[id]), meu: STATE.fac.name }), t);
    ok(v.pcs === 1 && v.own === 'player', 'ataque: a cidade retomada segue na lista do Livro (aba Cidades)', JSON.stringify(v));
    const lv = await livro(page);
    ok(lv.length === 2 && lv.some(x => /Nível|nível/.test(x)) && lv.filter(x => x.includes('🏛')).length === 1, 'ataque: a aba Cidades do Livro lista a retomada e a capital (que está em outro tile), só uma capital', JSON.stringify(lv));
    ok(v.nome === v.meu, 'ataque: no mapa mundi a cidade retomada leva o nome da facção do jogador', JSON.stringify(v));
    ok(errs.length === n0, 'ataque: sem erro no console', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('derrota')) {   // morrer no Ataque: texto próprio; os rebeldes vencem e a facção nova aparece com nome e cor certos (mesmo com WORLD.factions refeita pelo tile)
    const n0 = errs.length, page = await open(qOf('rebeliao-ataque'));
    const t = await page.evaluate(() => wtRebel().tile);
    await page.evaluate(() => { wtMove(wtGraph(), wtRebel().tile); wm3TurnSync() }); await page.waitForTimeout(800);
    await page.evaluate(() => wm3TurnClick('enter'));
    await page.waitForFunction(id => typeof G !== 'undefined' && G.running && wtX().inTile !== null && WORLD.win && WORLD.win.node === id && !!WORLD.home && WORLD.home.rebel, t, { timeout: T }).catch(() => {});
    await page.waitForTimeout(2500);
    await page.evaluate(() => { closePanel(); const m = tbMainPoint(); P.x = m.x + m.half + 4; P.z = m.z; P.y = tH(P.x, P.z) + 0.1 });
    await page.waitForFunction(() => BATTLE.on && BATTLE.real && BATTLE.real.retake, null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => { wtRebel().sup = []; REBT.maxFacs = 99; P.hp = 0; die() }); await page.waitForTimeout(800);
    const d = await page.evaluate(() => $('dead').innerText);
    ok(/rebeldes/.test(d) && !/invas/.test(d), 'derrota: a tela de morte fala da rebelião, não de invasão', d.slice(0, 160));
    const r0 = await page.evaluate(() => STATE.round);
    await page.evaluate(() => $('tbgo').click()); await page.waitForTimeout(1500);
    // a morte encerra a rodada (sem batalhão): na virada do turno os rebeldes JÁ venceram e a facção nova existe
    const r = await page.evaluate(id => { const od = tileOwner(wtKey(id), null), nova = !!(STATE.reb && STATE.reb.nfacs.some(f => 'f' + f.id === od)), n = wtGraph().nodes[id];
      const fid = nova ? +od.slice(1) : -1, rep = STATE.rd.report.concat(STATE.rd.now).join('|'), rel = nova ? relOf(fid).v : null;
      if (nova) WORLD.factions = [];   // facção nova: vale sem WORLD.factions (refeita por tile)
      return { od, nova, round: STATE.round, reb: !!wtRebel(), bats: batList('player').length, sold: batList('player').reduce((s, b) => s + batTotal(b), 0), capital: batList('player').every(b => b.tile === wtKey(wtGraph().inicio.id)), rep, rel, relLost: REBT.relLost, nome: wm3OwnerName(n), idx: wm3OwnerIdx(n), meu: STATE.fac.color } }, t);
    ok(r.round === r0 + 1 && !r.reb, 'derrota: a morte encerra a rodada e a rebelião já acabou no novo turno', JSON.stringify({ r0, round: r.round, reb: r.reb }));
    ok(/^f\d+$/.test(r.od || '') && r.nova && r.nome && !/extinta|Azul/.test(r.nome) && r.idx !== r.meu, 'derrota: a cidade perdida aparece com a facção nova (nome e cor), não "extinta" nem a cor do jogador', JSON.stringify(r));
    ok(r.rel === r.relLost && !/Ningu[eé]m foi/.test(r.rep), 'derrota: relação de quem lutou e perdeu, sem "ninguém foi"', JSON.stringify({ rel: r.rel, rep: r.rep.slice(0, 160) }));
    ok(r.bats === 1 && r.capital && r.sold === 1, 'derrota: o batalhão que caiu se desfaz e no início do turno seguinte nasce um de resgate na capital com 1 soldado', JSON.stringify({ bats: r.bats, capital: r.capital, sold: r.sold }));
    const lv = await livro(page);
    ok(lv.length === 1 && lv[0].includes('🏛'), 'derrota: a aba Cidades do Livro mostra só a capital, sem sumir', JSON.stringify(lv));
    ok(errs.length === n0, 'derrota: sem erro no console', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('sorteio')) {
    const n0 = errs.length, page = await open(qOf('rebeliao-sorteio'));
    const r = await page.evaluate(() => { wtX().turn = 'commander'; wtEnd(wtGraph(), true); endRound(); const still = !!wtRebel();   // 1ª rodada: começou na rodada 1, ainda não resolve
      STATE.phase = 'commander'; G.office = false; wtX().turn = 'commander'; wtEnd(wtGraph(), true); endRound();
      return { still, ended: !wtRebel(), last: wtX().rebLast, rep: STATE.rd.report.join('|') } });
    ok(r.still && r.ended, 'sorteio: não resolve na rodada em que começou e resolve na seguinte', JSON.stringify(r));
    ok(/Ningu[eé]m foi a/.test(r.rep), 'sorteio: o relatório diz que ninguém foi', r.rep.slice(0, 200));
    const lv = await livro(page);
    ok(lv.length >= 1 && lv.some(x => x.includes('🏛')), 'sorteio: a aba Cidades do Livro segue com a capital depois que a cidade rebelde sai', JSON.stringify(lv));
    ok(errs.length === n0, 'sorteio: sem erro no console', errs.slice(n0).join(' | ')); await page.close();
  }
  if (want('dungeon')) {
    const n0 = errs.length, page = await open(qOf('dungeon-portal'));
    const a = await page.evaluate(() => { const p = (STATE.portals || []).find(x => x.tower); return { has: !!p, tile: p && p.tile, here: WORLD.win && WORLD.win.node, meshes: PORTALS.length, marked: markedPortals().length } });
    ok(a.has && a.tile === a.here && a.meshes === 1 && a.marked === 1, 'dungeon: o tile marcado tem um portal, com marca no minimapa e no Mapa M', JSON.stringify(a));
    const b = await page.evaluate(() => { closePanel(); const p = STATE.portals.find(x => x.tower); P.x = p.x + 2; P.z = p.z + 2; P.y = tH(P.x, P.z) + 0.5; return !!portalNear() });
    ok(b, 'dungeon: o portal responde perto dele ([E] entra)');
    const c = await page.evaluate(() => { const act = wtX().left; enterDungeon(portalNear()); const dg = !!G.dg, left = wtX().left; STATE.phase = 'commander'; wtX().turn = 'commander'; G.office = false;
      const r = roundEnd(); return { dg, free: act === left, blocked: r === false && !!G.dg, round: STATE.round } });
    ok(c.dg && c.free, 'dungeon: entrar não gasta ação', JSON.stringify(c));
    ok(c.blocked, 'dungeon: não dá para encerrar o turno lá dentro', JSON.stringify(c));
    const d = await page.evaluate(() => { leaveDungeon(); return { out: !G.dg, still: STATE.portals.some(x => x.tower), marked: markedPortals().length } });
    ok(d.out && d.still, 'dungeon: sair volta ao tile e o portal continua aberto', JSON.stringify(d));
    const e = await page.evaluate(() => { STATE.round++; Hooks.emit('round', STATE.round); return { gone: !STATE.portals.some(x => x.tower), marked: markedPortals().length } });
    ok(e.gone && e.marked === 0, 'dungeon: a rodada seguinte desfaz o portal e a marca', JSON.stringify(e));
    ok(errs.length === n0, 'dungeon: sem erro no console', errs.slice(n0).join(' | ')); await page.close();
  }
  await br.close(); srv.close(); console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTudo OK'); process.exit(fails ? 1 : 0);
});
