'use strict';
// ---------- Turno no mapa mundi 3D (etapa 7): painel de ações/batalhões, atores no diorama e encontro (js/ui/mundo3d.js + js/macro/worldturn.js) ----------
// Só interface: as regras estão em worldturn.js (STATE.wt). Caixa de Ações no alto à esquerda; o resto sai dos cliques no mapa (ver wm3EntMenu). Atores = bandidos (vermelho) e caravanas (carroça); outros batalhões seus = bandeira da facção.
// Sem toast nem nota: recusas ficam em silêncio (o contador de ações basta); o resumo do turno vai para o livro (rdNow) em wtEnd.
const wm3TurnState = { grp: null };
const wm3TurnTile = n => tileName(WM.built.G, WM.built.G.nodes[n]);

// Ao abrir o mapa: garante o mundo (atores), começa o turno do Comandante se ainda era o do Líder (no jogo, só fora do escritório) e põe o boneco no batalhão ativo.
function wm3TurnOpen(B) {
  const w = wtX(); WM.cv = null; wtInit(B.G); wm3SpeedSet(+localStorage.getItem('wm3speed') || WT.speedDefault);
  if (w.turn === 'leader' && (WM.standalone || typeof STATE.phase === 'undefined' || STATE.phase !== 'leader')) wtCommanderBegin(B.G);
  const b = wtEnsureBat(B.G); WM.at = b ? wtNode(b.tile) : B.G.inicio.id;
  B.token.visible = !!b; wm3TokenPlace(WM.at); wm3TurnActors(); wm3TurnHud();
}
// Posição da vaga s (0 = a do batalhão ativo) de um tile: as vagas se enfileiram ao lado da âncora.
function wm3TurnPos(tile, s) { const a = wm3Anchor(tile); return { x: a.x - s * WORLD3D.slotGap, y: a.y, z: a.z } }
// Cor de um dono de batalhão: facção (FAC_COLORS), bandidos (WORLD3D.banditColor); o jogador usa a da facção dele.
const wm3TurnColor = dono => dono === 'bandit' ? WORLD3D.banditColor : dono === 'player' ? FAC_COLORS[(STATE.fac && STATE.fac.color) || 0].c : (facColor(dono) || WORLD3D.banditColor);
// Carroça (caravana) da altura do batalhão (WORLD3D.caravanScale), com a cor da facção da cidade de origem (col), com o comprimento ao longo de +z (a direção em que o boneco olha ao andar): lona, caixa, rodas dos lados e cavalo.
function wm3Cart(col) {
  const m = new THREE.Group();
  wmBox(m, -0.7, 0.5, -1.5, 1.4, 0.7, 2.4, 0x8a5a2a); wmBox(m, -0.8, 1.2, -1.5, 1.6, 0.9, 2.4, col); wmBox(m, -0.5, 2.1, -1.4, 1, 0.2, 2.1, 0xe8dcc0);
  wmBox(m, 0.78, 1.2, -2.2, 0.06, 1.9, 0.06, 0x4a3a2a); wmBox(m, 0.78, 2.4, -2.2, 0.05, 0.6, 0.8, col);   // bandeira da facção de origem
  for (const sx of [-0.95, 0.65]) for (const z of [-2, -0.5]) wmBox(m, sx, 0, z, 0.3, 0.9, 0.9, 0x3a2a1a);
  wmBox(m, -0.35, 0.6, 1.2, 0.7, 0.9, 1.1, 0x6a4a2a); wmBox(m, -0.2, 1.4, 1.9, 0.4, 0.5, 0.5, 0x6a4a2a); wmBox(m, -0.05, 0.1, 1.2, 0.1, 0.5, 0.1, 0x3a2a1a);   // cavalo
  m.scale.setScalar(WORLD3D.heroScale * WORLD3D.caravanScale); return { g: m, h: null };
}
// Marcadores dos atores e dos batalhões que não são o ativo. Bandido, facção e jogador usam o mesmo boneco do batalhão (wm3Figure), cada um com a sua cor;
// caravana é uma carroça. wm3TurnState.mesh[id] guarda o boneco de cada ator para a animação. Em cada tile só cabem WORLD3D.tileSlots (o seu batalhão ativo
// ocupa a vaga 0); quem passa disso e tem menos prioridade fica escondido.
function wm3TurnActors() {
  const B = WM.built, w = wtX(), sc = B.scene; if (wm3TurnState.grp) sc.remove(wm3TurnState.grp);
  const g = new THREE.Group(), by = {}; wm3TurnState.mesh = {};
  const add = (tile, pri, mk, id) => (by[tile] || (by[tile] = [])).push({ pri, mk, id });
  for (const a of w.actors) add(a.tile, a.kind === 'bandit' ? 2 : 3, () => a.kind === 'bandit' ? wm3Figure(wm3TurnColor('bandit'), true) : wm3Cart(a.own === 'player' ? wm3TurnColor('player') : wm3FlagColor(B.G.nodes[a.route[0]])), a.id);
  for (const b of batList()) if (b.id !== w.act) add(wtNode(b.tile), b.dono === 'player' ? 1 : 2, () => wm3Figure(wm3TurnColor(b.dono), b.dono === 'bandit'), 0);
  for (const t of Object.keys(by)) {
    const L = by[t].sort((x, y) => x.pri - y.pri), tok = WM.at === +t && wtActive() ? 1 : 0;
    L.forEach((e, i) => {
      const o = e.mk(), s = tok + i, p = wm3TurnPos(+t, s); o.g.position.set(p.x, p.y, p.z); o.g.visible = s < WORLD3D.tileSlots; g.add(o.g);
      if (e.id) wm3TurnState.mesh[e.id] = o;
    });
  }
  for (const t of wtFightTiles()) {   // batalha no tile (encontro ou saque de caravana): duas espadas cruzadas sobre os bonecos
    const s = wm3Sprite(128, 128, (c, w, h) => { c.font = FA_FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#2a0a06'; c.fillStyle = '#ffe9c0';
      c.strokeText(FA_GLYPH.espadas, w / 2, h / 2); c.fillText(FA_GLYPH.espadas, w / 2, h / 2) }), p = wm3Anchor(t);
    s.scale.set(CVN.fightIconSize, CVN.fightIconSize, 1); s.renderOrder = 41; s.position.set(p.x, p.y + CVN.fightIconUp, p.z); g.add(s);
  }
  for (const t of wtFireList(B.G)) {   // cidade em chamas depois do saque da raid (etapa 8.7); a cidade rebelde só mostra o punho (8.9)
    if (wtRebelOn(t)) continue;
    const s = wm3Sprite(128, 128, (c, w, h) => { c.font = '88px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔥', w / 2, h / 2) }), p = wm3Anchor(t);
    s.scale.set(CVN.fightIconSize, CVN.fightIconSize, 1); s.renderOrder = 41; s.position.set(p.x, p.y + CVN.fightIconUp * 0.8, p.z); g.add(s);
  }
  const rb = wtRebel();   // rebelião (8.9): punho erguido num círculo com a cor que a facção rebelde escolheu (é o único ícone do tile)
  if (rb && B.T.pos[rb.tile]) {
    const col = '#' + FAC_COLORS[rb.color].c.toString(16).padStart(6, '0'), p = wm3Anchor(rb.tile);
    const s = wm3Sprite(128, 128, (c, w, h) => {
      c.beginPath(); c.arc(w / 2, h / 2, w * REBT.iconCircle, 0, 6.2832); c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = '#fff4d8'; c.stroke();
      c.font = '900 64px "FA Pro"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#1a0a06'; c.fillStyle = '#fff4d8';
      c.strokeText(FA_GLYPH.punho, w / 2, h / 2 + 2); c.fillText(FA_GLYPH.punho, w / 2, h / 2 + 2) });
    s.scale.set(REBT.iconSize, REBT.iconSize, 1); s.renderOrder = 42; s.position.set(p.x, p.y + REBT.iconUp, p.z); g.add(s);
  }
  wm3TurnState.packs = [];
  const am = STATE.ms && typeof msActive === 'function' ? msActive() : null;   // só a missão ativa (8.8 T3): se for matilha, o boneco da espécie sobre o tile alvo
  if (am && am.type === 'pack' && am.markTile !== undefined && B.T.pos[am.markTile]) {
    const o = wm3PackIcon(am.species), p = B.T.pos[am.markTile]; o.userData.y = B.nodeY[am.markTile] + MS_PACK_ICON_UP;
    o.position.set(p.x, o.userData.y, p.z); g.add(o); wm3TurnState.packs.push(o);
  }
  sc.add(g); wm3TurnState.grp = g;
  if ((wtFightTiles().size || wtRebel()) && !wm3TurnState.fa) { wm3TurnState.fa = true; document.fonts.load(FA_FONT).then(() => { if (WM.open && WM.built) wm3TurnActors() }) }   // a fonte dos ícones pode chegar depois: redesenha uma vez
}
// Aviso de caravana atacada (etapa 8.6): na ação seguinte ao contato, uma caixa diz qual caravana e onde, com o botão que leva a câmera até o tile. Cada caravana avisa uma vez (warn 1 -> 2).
function wm3CaravanAlert() {
  const G2 = WM.built && WM.built.G, L = wtCaravanList('player').filter(a => a.warn === 1), R = wtRaidAlerts(); if (!G2 || !WM.open || !(L.length || R.length)) return;
  wm3TurnHudMake(); let el = document.getElementById('wm3alert');
  if (!el) {
    el = document.createElement('div'); el.id = 'wm3alert'; WM.hud.el.appendChild(el);
    el.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);pointer-events:auto;background:rgba(40,16,10,.97);border:2px solid #c0502a;border-radius:10px;padding:10px 14px;z-index:45;font:14px Georgia,serif;color:#f4ecd8;max-width:420px;text-align:center';
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; el.style.display = 'none'; if (b.dataset.t) wm3CaravanGoto(+b.dataset.t) });
  }
  const bs = 'margin:6px 4px 0;cursor:pointer;padding:5px 12px;border:2px solid #c9a24a;border-radius:8px;background:#3a2810;color:#f4ecd8;font:bold 13px Georgia,serif';
  el.innerHTML = L.map(a => '<div>' + txtCaravanAlert(wm3TurnTile(a.city), wm3TurnTile(a.tile)) + '</div><button style="' + bs + '" data-t="' + a.tile + '">' + TXT_CARAVAN_GOTO + '</button>').join('')
    + R.map(a => '<div>' + txtRaidAlert(wm3TurnTile(a.tile)) + '</div><button style="' + bs + '" data-t="' + a.tile + '">' + TXT_RAID_GOTO + '</button>').join('')   // raid (etapa 8.7): um aviso por ataque
    + '<button style="' + bs + '">' + TXT_CARAVAN_ALERT_OK + '</button>';
  el.style.display = 'block'; for (const a of L) a.warn = 2; for (const x of R) wtX().actors.find(a => a.id === x.id).raid.warn = 2;
}
// Leva a câmera do mapa mundi até o tile (abre o mapa mundi se estiver fechado, como no livro) e o seleciona.
function wm3CaravanGoto(tile) {
  if (G.panel && G.panel !== 'mundo3d') closePanel();   // vindo do livro
  if (!WM.open) wm3Open();
  const B = WM.built, p = B.T.pos[tile]; WM.follow = false; WM.tx = p.x; WM.tz = p.z; WM.dist = Math.min(WM.dist, 70); wm3Select(tile);
}
// "Ver no mapa" de uma missão no livro (8.8 T3): abre o mapa mundi (se preciso), leva a câmera ao tile alvo e aproxima (MS_MAP_ZOOM).
function wm3MissGoto(tile) { wm3CaravanGoto(tile); WM.dist = Math.min(WM.dist, MS_MAP_ZOOM) }
// ---- marcha em sequência: um passo do batalhão (uma ação) e logo os NPCs dão o deles, tudo andando na tela ----
// WM.seq = {steps:[{from,node,edge,npc:[{id,from,to,e}]}], i, tw}. Chamado por wm3Go (e por "Encerrar ações", que só tem passos de NPC).
function wm3SeqNext() {
  const q = WM.seq; if (!q) return;
  if (++q.i >= q.steps.length) { WM.seq = null; wm3TurnAfter(); return }
  const st = q.steps[q.i], B = WM.built;
  if (st.pay) wm3CoinFx(st.pay);   // pagou o pedágio ao partir do tile: -◉ sobe da cabeça do boneco
  if (st.node === undefined) { wm3SeqNpc(); return }   // passo só de NPCs (fim do turno)
  const p = wm3PathPts({ ids: [st.edge], from: [st.from] }), t = B.token.position, a = wm3Anchor(st.node);
  WM.walk = { pts: [{ x: t.x, y: t.y, z: t.z }].concat(p, [{ x: a.x, y: a.y, z: a.z }]), k: 0, f: 0, dest: st.node };
}
// Depois do passo do batalhão: os NPCs do passo andam juntos (cada um pela trilha da aresta).
function wm3SeqNpc() {
  const q = WM.seq, st = q.steps[q.i], B = WM.built, tw = [];
  for (const m of st.npc) {
    const o = wm3TurnState.mesh[m.id]; if (!o) continue;
    const e = B.G.edges[m.e], pts = B.edgePts[m.e], seq = e.a === m.from ? pts : pts.slice().reverse(), end = wm3TurnPos(m.to, WM.at === m.to ? 1 : 0);
    const path = [{ x: o.g.position.x, y: o.g.position.y, z: o.g.position.z }].concat(seq.filter(x => !x.skip).map(x => ({ x: x.x, y: x.y, z: x.z })), [end]);
    o.g.visible = true; tw.push({ o, pts: path, k: 0, f: 0 });
  }
  if (!tw.length) { wm3SeqNext(); return }
  q.tw = tw;
}
function wm3TurnAnim(dt) {
  wm3FxAnim(dt);
  const q = WM.seq; if (!q || !q.tw) return;
  let live = 0;
  for (const t of q.tw) {
    let left = WORLD3D.walkSpeed * WM.speed * dt; const g = t.o.g, P = t.pts;
    if (t.k >= P.length - 1) continue;
    while (left > 0 && t.k < P.length - 1) {
      const a = P[t.k], b = P[t.k + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 0.001, rem = l * (1 - t.f);
      if (left >= rem) { left -= rem; t.k++; t.f = 0; continue }
      t.f += left / l; left = 0;
    }
    const a = P[t.k], b = P[Math.min(t.k + 1, P.length - 1)];
    g.position.set(a.x + (b.x - a.x) * t.f, a.y + (b.y - a.y) * t.f + Math.abs(Math.sin(performance.now() / 90)) * 0.3, a.z + (b.z - a.z) * t.f);
    if (b !== a) g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    if (t.o.h) { const sw = Math.sin(performance.now() / 70) * 0.6; t.o.h.legs[0].rotation.x = sw; t.o.h.legs[1].rotation.x = -sw }
    if (t.k < P.length - 1) live++;
  }
  if (!live) { for (const t of q.tw) if (t.o.h) t.o.h.legs.forEach(l => { l.rotation.x = 0 }); q.tw = null; wm3SeqNext() }
}
// Marcha só de NPCs (sair do tile, pular ação; não a do fim do turno): um clique no mapa a termina na hora, com cada NPC já no destino, para o
// clique valer (antes ele era ignorado até o último NPC chegar, e depois de sair de um tile o batalhão parecia não selecionar mais; C3-4).
function wm3SeqFlush() {
  const q = WM.seq; if (!q || WM.endRound || WM.walk || q.steps.some(st => st.node !== undefined)) return false;
  for (let n = 0; WM.seq && n < 200; n++) wm3TurnAnim(1e4);
  return !WM.seq;
}
// Depois de a marcha acabar: marcadores, caixa de Ações e anel do batalhão selecionado.
function wm3TurnAfter() {
  wm3TurnActors(); wm3TurnHud(); wm3ArmRing(); wm3TurnRoundGo(); wm3TollNext();
  if (wm3RoundOn() && !WM.endRound && wtX().left <= 0 && wm3CanEnd() && !document.getElementById('wm3toll')) wm3AutoEndAsk();   // acabaram as ações: o turno termina sozinho, depois do popup
}
// Começa uma marcha só de passos de NPC (encerrar ações, sair do tile, luta): devolve true se havia passos para andar.
function wm3TurnSeqStart(steps) {
  if (!steps || !steps.length) return false;
  WM.seq = { steps, i: -1, tw: null }; wm3SeqNext(); return true;
}

// ---------- pedágio (etapa 8.5; macro/toll.js, textos txtToll* em poi-texts.js) ----------
// O batalhão para no tile de ponte/fortaleza que cobra ao atravessar (wtMove devolve `toll`); o popup oferece pagar ou recusar (recusar deixa o batalhão parado ali:
// dá para voltar ou tentar de novo). "Não mostrar novamente" paga sempre sozinho; a opção das configurações (pausa > Geral) volta a mostrar o aviso.
const mundoTollShow = () => { try { return localStorage.getItem('fc_toll_ask') !== '0' } catch (e) { return true } };
function mundoTollSet(on) { try { localStorage.setItem('fc_toll_ask', on ? '1' : '0') } catch (e) { /* sem armazenamento: o aviso fica ligado */ } }
const wm3FacName = fid => (typeof facOf === 'function' && facOf(fid) && facOf(fid).name) || 'uma facção';
// Efeito do pagamento: "-◉N" sobe e some sobre a cabeça do boneco do batalhão, com o som de moedas.
function wm3CoinFx(n) {
  const B = WM.built, s = wm3Sprite(256, 96, (c, w, h) => {
    c.font = 'bold 56px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#3a1a08'; c.fillStyle = '#ffd24a';
    c.strokeText('-◉' + n, w / 2, h / 2); c.fillText('-◉' + n, w / 2, h / 2);
  });
  s.scale.set(12, 4.5, 1); s.renderOrder = 40; s.position.copy(B.token.position); s.position.y += 7; B.scene.add(s);
  (WM.fx || (WM.fx = [])).push({ s, t: 0 }); sfx('coin', 0); setTimeout(() => sfx('coin', 0), 140);
}
function wm3FxAnim(dt) {
  for (const f of WM.fx || []) { f.t += dt; f.s.position.y += dt * 4; f.s.material.opacity = Math.max(0, 1 - f.t / 1.6); if (f.t > 1.6) { WM.built.scene.remove(f.s); f.dead = true } }
  if (WM.fx) WM.fx = WM.fx.filter(f => !f.dead);
}
// Opções de wtMove para o pedágio: paga sozinho com o aviso desligado; `pay` = o pedágio aceito agora.
const wm3TollOpts = pay => ({ auto: !mundoTollShow(), pay, facName: wm3FacName });
// Depois da marcha: se ela parou num pedágio, pergunta (uma vez por parada).
function wm3TollNext() {
  const t = WM.tollPend; WM.tollPend = null;
  if (t && !wtX().enc && !WM.endRound && !WM.walk && !WM.seq) wm3TollAsk(t.toll, t.dest);
}
function wm3TollAsk(toll, dest) {
  const nome = tileName(WM.built.G, WM.built.G.nodes[toll.tile]);
  let el = document.getElementById('wm3toll'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'wm3toll';
  el.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.55);pointer-events:auto';
  el.innerHTML = '<div style="width:420px;background:rgba(30,21,11,.98);border:2px solid #c9a24a;border-radius:12px;color:#f4ecd8;font:15px Georgia,serif;padding:16px 18px">'
    + '<div style="font-size:19px;color:#fff;margin-bottom:8px">' + txtTollTitle(nome) + '</div><div style="line-height:1.45">' + txtTollAsk(toll.dono, toll.price) + '</div>'
    + '<label style="display:block;margin:10px 0 4px;font-size:13px;color:#d8c8a0"><input type="checkbox" id="wm3tollno"> ' + TXT_TOLL_NOMORE + '</label>'
    + '<div style="display:flex;gap:8px;margin-top:8px"><button data-a="pay" class="gold" style="flex:1">' + txtTollPay(toll.price) + '</button><button data-a="no" class="alt" style="flex:1">' + TXT_TOLL_REFUSE + '</button></div></div>';
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const never = el.querySelector('#wm3tollno').checked; el.remove();
    if (b.dataset.a === 'pay') { if (never) mundoTollSet(false); wm3Go(dest, { tile: toll.tile, to: toll.to }) }
  });
  document.body.appendChild(el);
}
// Caixa de Ações (canto superior esquerdo, sempre no topo da coluna): contador de ações e, quando vale, o encontro ou o aviso de dentro do tile.
function wm3TurnHudMake() {
  if (WM.turnEl) return;
  const css = document.createElement('style');
  css.textContent = `#wm3turn { width: 270px; box-sizing: border-box; pointer-events: auto; background: rgba(30,21,11,.96); border: 2px solid #c9a24a;
      border-radius: 12px; color: #f4ecd8; font: 14px Georgia, serif; padding: 10px 12px; display: none; }
    #wm3turn b { color: #fff; } #wm3turn .wm3-sub { color: #d8c8a0; margin: 4px 0; font-size: 13px; }
    #wm3turn button { display: block; width: 100%; margin-top: 6px; text-align: left; pointer-events: auto; cursor: pointer; padding: 7px 10px; border: 2px solid #c9a24a;
      border-radius: 10px; font: bold 13px Georgia, serif; background: #3a2810; color: #f4ecd8; }
    #wm3turn button:hover { background: #5a3d1a; } #wm3turn button:disabled { opacity: .4; cursor: default; background: #3a2810; } #wm3turn .wm3-warn { color: #ff9a8a; margin-top: 6px; font-size: 13px; }`;
  document.head.appendChild(css);
  const el = WM.turnEl = WM.hud.el.querySelector('#wm3turn');
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) wm3TurnClick(b.dataset.a) });
}
function wm3TurnHud() {
  wm3TurnHudMake(); if (!WM.seq && !WM.walk) wm3CaravanAlert();
  const el = WM.turnEl, w = wtX(); if (w.turn === 'leader') { wm3LeadHud(); return }
  let h = '<div>' + txtWtActions(w.left, w.pool) + '</div>';
  if (w.enc) {   // encontro: lutar de verdade no tile (jogo do mundo novo); o atalho por número só no modo criativo (ou no mapa mundi solto)
    h += '<div class="wm3-warn">⚔ ' + txtWtEncTitle(w.enc.layout, w.enc.n) + '</div>';
    if (wm3RoundOn()) h += '<button data-a="fight">' + TXT_WT_ENC_FIGHT + '</button>';
    if (wm3RoundOn() && wtEncCanPay(WM.built.G)) h += '<button data-a="encpay">' + txtTollEncPay(TOLL.bandit) + '</button>';
    if (wm3RoundOn() && wtEncCanBack(WM.built.G)) h += '<button data-a="encback">' + TXT_TOLL_BACK + '</button>';   // bandidos que tomaram a passagem: passar sem lutar
    if (G.creative || !wm3RoundOn()) h += '<button data-a="auto">' + TXT_WT_ENC_AUTO + '</button>';
  }
  else if (w.inTile !== null) h += '<div class="wm3-sub">' + txtWtInTile(wm3TurnTile(w.inTile)) + '</div><button data-a="leave">' + TXT_WT_LEAVE + '</button>';
  h += wm3CaravanLocked(WM.built.G, WM.sel) + wm3AnnexBtn(WM.built.G, WM.sel);
  el.innerHTML = h; el.style.display = 'block';
}
// ---- modo Líder (etapa 8.2): o mapa mundi no turno do Líder (escritório) só mostra, cria e doa batalhões; nada anda ----
// A caixa lista os batalhões e, com uma cidade ou vila sua selecionada, oferece criar um batalhão ali e doar soldados entre os que estão lá.
function wm3LeadHud() {
  const el = WM.turnEl, G2 = WM.built.G, L = batList('player'), sel = WM.sel;
  let h = '<div><b>' + txtWtLeadTitle(L.length, batCountMax(wtLvl())) + '</b></div>';
  L.forEach((b, i) => { h += '<div class="wm3-sub">' + txtWtLeadRow(b.nome, batTotal(b), wm3TurnTile(wtNode(b.tile))) + '</div>' });
  if (wtRebel() && wtRebel().stage === 'decide') h += '<button data-a="rebcard">' + TXT_REBEL_TILE + '</button>';   // reabre o cartão da rebelião (8.9)
  h += wm3CaravanHud(G2, sel) + wm3AnnexBtn(G2, sel);
  if (sel >= 0 && wtMine(G2, sel)) {
    const c = wtCreateCheck(G2, sel);
    h += '<button data-a="lcreate"' + (c.why ? ' disabled' : '') + '>' + txtWtLeadCreate(c.cost, c.pt ? ECON.act.battalion : 0) + '</button>';
  }
  if (L.length > 1) for (const b of L) h += '<button data-a="ltr:' + b.id + '">' + txtWtLeadDonate(b.nome) + '</button>';   // passar soldados entre quaisquer batalhões
  el.innerHTML = h; el.style.display = 'block';
}
// Caravanas no modo Líder (etapa 8.6): lista as suas (com recolher) e, com uma cidade sua sem caravana selecionada, "Marcar rota": o próximo clique numa cidade
// escolhe o destino (a estrada aparece em dourado) e o botão confirma (1 ponto + ouro). WM.cv = {from, to}.
function wm3CaravanHud(G2, sel) {
  const L = wtCaravanList('player'), cv = WM.cv, can = sel >= 0 && G2.nodes[sel].tema === 'cidade' && wtMine(G2, sel) && !wtCaravanOf(sel);
  if (!L.length && !cv && !can) return '';
  let h = '<div style="margin-top:6px"><b>' + txtCaravanTitle(L.length) + '</b></div>';
  for (const a of L) h += '<div class="wm3-sub">' + txtCaravanRow(wm3TurnTile(a.city), wm3TurnTile(a.route[a.route.length - 1])) + '</div><button data-a="cvdel:' + a.id + '">' + txtCaravanDel(wm3TurnTile(a.city)) + '</button>';
  if (cv) {
    if (cv.to < 0) h += '<div class="wm3-sub">' + TXT_CARAVAN_PICK + '</div>';
    else { const c = wtCaravanCheck(G2, cv.from, cv.to); h += '<div class="wm3-sub">' + txtCaravanCost(c.gold, ECON.act.caravan) + '</div>' + (c.why ? '<div class="wm3-sub">' + TXT_CARAVAN_WHY[c.why] + '</div>' : '<button data-a="cvgo">' + TXT_CARAVAN_SEND + '</button>') }
    h += '<button data-a="cvno">' + TXT_CARAVAN_CANCEL + '</button>';
  } else if (can) h += '<button data-a="cvstart">' + TXT_CARAVAN_START + '</button>';
  return h;
}
// Fora do turno do Líder, "Marcar rota" aparece desabilitado numa cidade sua sem caravana e, ao passar o mouse, diz de quem é a ação.
function wm3CaravanLocked(G2, sel) {
  if (!wm3RoundOn() || sel < 0 || G2.nodes[sel].tema !== 'cidade' || !wtMine(G2, sel) || wtCaravanOf(sel)) return '';
  return '<button disabled title="' + TXT_CARAVAN_WHY.turno + '">' + TXT_CARAVAN_START + '</button>';
}
// Clique no tile durante a marcação da rota: escolhe o destino e mostra a estrada.
function wm3CaravanPick(id) {
  const B = WM.built, cv = WM.cv; if (!cv || id < 0 || id === cv.from) return;
  cv.to = id; wm3Select(id); wm3ShowPath(wtPath(B.G, cv.from, id, 'road'));
}
// Botões da caixa de caravanas: cvstart, cvno, cvgo, cvdel:<id>.
function wm3CaravanAct(a) {
  const G2 = WM.built.G;
  if (a === 'cvstart') WM.cv = { from: WM.sel, to: -1 };
  else if (a === 'cvno') { WM.cv = null; wm3ShowPath(null) }
  else if (a === 'cvgo') { const cv = WM.cv; WM.cv = null; wm3ShowPath(null); if (cv) wtCaravanCreate(G2, cv.from, cv.to); wm3TurnSync() }
  else { wtCaravanDisband(G2, +a.slice(6)); wm3TurnSync() }
  wm3Select(WM.sel >= 0 ? WM.sel : -1);
}
// Clique de um botão do modo Líder: criar no tile selecionado ou abrir a janela de passar soldados.
function wm3LeadAct(a) {
  const G2 = WM.built.G;
  if (a === 'lcreate') { if (WM.sel >= 0) wtCreate(G2, WM.sel) }
  else if (a.indexOf('ltr:') === 0) { const b = batGet(+a.slice(4)); if (b) batTransferWin(G2, b, () => { wm3TurnSync(); wm3Select(WM.sel) }) }
  wm3TurnSync(); wm3Select(WM.sel);
}
// Cartão da rebelião (etapa 8.9, turno do Líder): lutar (o Ataque no tile) ou reconhecer a independência. Reabre pelo botão "Rebelião" do modo Líder enquanto não escolhe.
let wm3RebelWin = null;
function wm3RebelCard() {
  const r = wtRebel(), G2 = wtGraph(), dec = wtRebelDecided(), ro = !(r && r.stage === 'decide');   // ro: já decidida, só leitura
  if (!G2 || (ro && !dec)) return;
  const src = ro ? dec : r, nome = ro ? dec.nome : wtName(G2, r.tile), apoio = src.sup.length ? src.sup.map(i => facOf(i).name).join(', ') : '';
  if (!wm3RebelWin) wm3RebelWin = UI.window({ title: txtRebelCardTitle(nome), width: 480, z: 70 });
  wm3RebelWin.body.innerHTML = '<p style="line-height:1.5">' + txtRebelCardBody(nome, apoio) + '</p>'
    + '<p><b>A.</b> ' + TXT_REBEL_FIGHT + '<br><span class="ldsm">' + TXT_REBEL_FIGHT_HINT + '</span></p>'
    + '<p><b>B.</b> ' + TXT_REBEL_RECOGNIZE + '<br><span class="ldsm">' + TXT_REBEL_RECOGNIZE_HINT + '</span></p>';
  if (ro) {   // revisão: a escolha feita em destaque, sem botões de decisão
    const hl = k => dec.choice === k ? 'border:3px solid #ffd24a;background:rgba(255,210,74,.12);padding:6px' : 'opacity:.45;padding:6px';
    wm3RebelWin.body.innerHTML = '<p style="line-height:1.5">' + txtRebelCardBody(nome, apoio) + '</p>'
      + '<div style="' + hl('fight') + '"><b>A.</b> ' + TXT_REBEL_FIGHT + '<br><span class="ldsm">' + TXT_REBEL_FIGHT_HINT + '</span></div>'
      + '<div style="margin-top:6px;' + hl('recognize') + '"><b>B.</b> ' + TXT_REBEL_RECOGNIZE + '<br><span class="ldsm">' + TXT_REBEL_RECOGNIZE_HINT + '</span></div>';
    wm3RebelWin.foot.innerHTML = ''; wm3RebelWin.foot.append(UI.button('Fechar', 'alt', () => wm3RebelWin.close())); wm3RebelWin.open(); return;
  }
  const done = c => { wtRebelChoose(G2, c); wm3RebelWin.close(); if (WM.open && WM.built) { WM.key = null; const s = WM.sel; wm3Close(); wm3Open(); wm3Select(s) } };
  wm3RebelWin.foot.innerHTML = ''; wm3RebelWin.foot.append(UI.button('B. ' + TXT_REBEL_RECOGNIZE, 'alt', () => done('recognize')), UI.button('A. ' + TXT_REBEL_FIGHT, 'gold', () => done('fight')));
  wm3RebelWin.open(); for (const ms of [60, 200, 500]) setTimeout(() => { if (wm3RebelWin.isOpen() && document.pointerLockElement) document.exitPointerLock() }, ms);
}
// (O cartão não abre sozinho: fica no Livro, junto das políticas — polBookHtml, policies.js — e no botão "Rebelião" do modo Líder.)
// Atalho criativo (8.4): anexa ou desanexa o tile selecionado do jogador (modo criativo, jogo do mundo novo). O botão aparece na caixa de Ações e na do Líder.
function wm3AnnexBtn(G2, sel) {
  if (!G.creative || !wm3RoundOn() || sel < 0 || G2.nodes[sel].mar || G2.nodes[sel].home) return '';
  const dom = (wtDominable(G2, sel) && wtOwnerOf(G2, sel) !== 'bandit' ? '<button data-a="banddom">' + TXT_RAID_DOMINATE + '</button>' : '')
    + (wtRaidGoalOk(G2, sel) ? '<button data-a="raidinv">' + TXT_RAID_INVOKE + '</button>' : '')   // etapa 8.7
    + (wtRebelGoalOk(G2, sel) ? '<button data-a="rebinv">' + TXT_REBEL_INVOKE + '</button>' : '');   // etapa 8.9
  return '<button data-a="' + (wtOwnerOf(G2, sel) === 'player' ? 'detach' : 'annex') + '">' + (wtOwnerOf(G2, sel) === 'player' ? TXT_WT_DETACH : TXT_WT_ANNEX) + '</button>' + dom;
}
// Anexa/desanexa o tile selecionado e refaz o mapa mundi para as bandeiras mudarem. O mapa local carregado segue como está até a próxima entrada.
function wm3Annex(on, bandidos) {
  const G2 = WM.built.G, id = WM.sel; if (id < 0) return;
  if (bandidos) wtDominate(G2, id); else if (on) wtAnnex(G2, id); else wtDetach(G2, id);
  WM.key = null; wm3Close(); wm3Open(); wm3Select(id);
}
// Ações do turno (caixa de Ações e menus): enter (entrar no tile), leave, auto, skip (pula uma ação), end (encerra o turno). Recusas ficam em silêncio
// (o contador de ações basta).
function wm3TurnClick(a) {
  const G2 = WM.built.G; if (WM.walk || WM.seq) return;
  if (a === 'lcreate' || (a && a.startsWith('ltr:'))) { wm3LeadAct(a); return }
  if (a && /^cv(start|no|go|del:)/.test(a)) { wm3CaravanAct(a); return }
  if (a === 'raidinv') { wtRaidSpawn(G2, WM.sel, wtRng(G2)); wm3TurnSync(); wm3Select(WM.sel); return }   // etapa 8.7: invocar raid (criativo)
  if (a === 'rebinv') { if (wtRebelStart(G2, WM.sel)) { const id = WM.sel; WM.key = null; wm3Close(); wm3Open(); wm3Select(id); wm3RebelCard() } return }   // etapa 8.9: rebelar a cidade (criativo)
  if (a === 'rebcard') { wm3RebelCard(); return }
  if (a === 'annex' || a === 'detach' || a === 'banddom') { wm3Annex(a === 'annex', a === 'banddom'); return }
  if (a === 'enter') { wm3EnterTile(); return }
  else if (a === 'fight') { wm3Fight(); return }
  else if (a === 'encpay') { wtEncPay(G2); wm3TurnSync(); return }
  else if (a === 'encback') { const r = wtEncBack(G2); if (r) { WM.at = r.to; wm3TokenPlace(r.to); wm3Select(-1) } wm3TurnSync(); return }   // volta ao tile anterior
  else if (a === 'leave') { if (mundoInCombat()) return;
    if (G.dg) return; const r = wtLeave(G2); if (wm3TurnSeqStart(r && r.steps)) return }
  else if (a === 'auto') { const r = wtAutoBattle(G2); if (r && r.fim) { wm3TurnEnd(); return } else if (r && wm3TurnSeqStart(r.steps)) return }
  else if (a === 'skip') {   // o tempo passa como numa marcha
    const r = wtSkip(G2); if (r.ok) wm3ClockSpend(WT.clock.skipMv); if (r.ok && wm3TurnSeqStart(r.steps)) return;
  }
  else if (a === 'end') { wm3TurnEnd(); return }
  wm3TurnSync();
}
// Encerrar o turno do Comandante. No jogo do mundo novo (?mundo=1) é o fim ÚNICO da rodada: wtEnd (sem passar o diário ao livro; endRound o leva para o
// relatório da rodada que fecha), os NPCs andam na tela e, ao fim da marcha, o mapa fecha e a rodada fecha (endRound, rounds.js) indo ao turno do Líder.
function wm3TurnEnd() {
  const G2 = WM.built.G, full = wm3RoundOn();
  if (full && G.dg) { toast(TXT_DG_NO_END, 3500); return }   // 8.9: não se encerra o turno dentro de uma dungeon
  if (full && (STATE.phase === 'leader' || G.office || P.dead || (typeof rebPending === 'function' && rebPending()))) { wm3Close(); roundEnd(); return }
  const r = wtEnd(G2, full); if (full && r.ok) WM.endRound = true;
  if (wm3TurnSeqStart(r.steps)) return;
  wm3TurnSync(); wm3TurnRoundGo();
}
// O jogo no mundo novo: o fim do turno no mapa mundi fecha a rodada.
const wm3RoundOn = () => mapMundoOn() && G.running && !WM.standalone && !!wtGraph();
// Depois da marcha do fim do turno: fecha o mapa e a rodada (endRound leva ao escritório do Líder).
function wm3TurnRoundGo() { if (!WM.endRound) return; WM.endRound = false; wm3Close(); endRound() }
// Pode encerrar as ações / explorar o tile agora? (turno do Comandante, sem encontro e fora do tile; explorar ainda pede uma ação.)
const wm3CanEnd = () => { const w = wtX(); return w.turn === 'commander' && !w.enc && w.inTile === null };
const wm3CanExplore = () => wm3CanEnd() && wtX().left >= WT.enterCost && !!wtActive();
// Reposiciona o boneco no batalhão ativo e refaz marcadores e painel (depois de trocar de batalhão, lutar ou encerrar).
function wm3TurnSync() {
  const b = wtActive(); if (b) { WM.at = wtNode(b.tile); wm3TokenPlace(WM.at) }
  WM.built.token.visible = !!b; wm3TurnActors(); wm3TurnHud(); wm3ArmRing();
}

// ---- menu do tile (clique direito): o que há no tile (batalhões, bandos, caravanas) e as informações de quem for escolhido ----
function wm3Ents(id) {
  const w = wtX(), out = [];
  for (const b of batAt(wtKey(id))) out.push({ k: 'bat', b });
  for (const a of w.actors) if (a.tile === id) out.push({ k: a.kind, a });
  return out;
}
// Facção de um dono de batalhão: nome e cor. Jogador = a dele; bandidos = WORLD3D.banditColor; número = facção (facOf), senão só a cor.
function wm3EntOwner(dono) {
  const css = c => '#' + c.toString(16).padStart(6, '0');
  if (dono === 'bandit') return { name: TXT_WT_BANDITS, css: css(WORLD3D.banditColor) };
  if (dono === 'player') return { name: (STATE.fac && STATE.fac.name) || TXT_WM3_YOURS, css: css(wm3TurnColor('player')) };
  const f = typeof facOf === 'function' ? facOf(dono) : null;
  return { name: f && f.name || String(dono), css: css(wm3TurnColor(dono)) };
}
// Dono de uma caravana: o jogador (a que ele criou) ou a facção da cidade de onde ela saiu (provisório, como os donos do mapa; 8.10 dá donos às NPC).
function wm3CaravanOwner(a) {
  if (a.own === 'player') return wm3EntOwner('player');
  const n = WM.built.G.nodes[a.route[0]], i = wm3OwnerIdx(n);
  return { name: wm3OwnerName(n) || TXT_WM3_YOURS, css: '#' + wm3FlagColor(n).toString(16).padStart(6, '0'), i };
}
const wm3EntLabel = (e, i) => e.k === 'bat' ? (e.b.dono === 'player' ? txtWtMenuMine(e.b, batTotal(e.b)) : txtWtMenuBat(wm3EntOwner(e.b.dono).name))
  : e.k === 'bandit' ? txtWtMenuBand(e.a.str) : txtWtMenuCaravan(wm3CaravanOwner(e.a).name);
function wm3EntInfo(e, i) {
  const G2 = WM.built.G, nm = n => wm3TurnTile(n);
  if (e.k === 'bat') {
    const mine = e.b.dono === 'player', ow = wm3EntOwner(e.b.dono);
    return txtWtEntInfo({ titulo: mine ? txtWtEntMine(e.b, e.b.id === wtX().act) : 'Batalhão', dono: ow, linhas: [['🪖', 'Soldados', batTotal(e.b)], ['📍', 'Em', nm(wtNode(e.b.tile))]] });
  }
  if (e.k === 'bandit') return txtWtEntInfo({ titulo: 'Bando de bandidos', dono: wm3EntOwner('bandit'), linhas: [['🪖', 'Homens', e.a.str], ['📍', 'Em', nm(e.a.tile)]] });
  const a = e.a, r = a.route, from = a.dir > 0 ? r[0] : r[r.length - 1], to = a.dir > 0 ? r[r.length - 1] : r[0];
  return txtWtEntInfo({ titulo: 'Caravana', dono: wm3CaravanOwner(a), linhas: [['🏙️', 'Saiu de', nm(from)], ['🧭', 'Rumo a', nm(to)], ['📦', 'Levando', TXT_WT_CARGO[a.cargo] || '—']]
    .concat(a.own === 'player' ? [[faI('escudo'), TXT_CARAVAN_GUARDS, a.str], ['🏙️', TXT_CARAVAN_FEEDS, wtCaravanCities(G2, a).map(nm).join(', ')]] : []) });
}
// Caixa pequena de escolhas ao lado do mouse. items = [{t: texto, on: função}]; escolher um item executa e fecha a caixa.
function wm3Pop(mx, my, items) {
  wm3TurnHudMake(); let el = WM.pickEl;
  if (!el) {
    el = WM.pickEl = document.createElement('div'); el.id = 'wm3pick';
    el.style.cssText = 'position:fixed;pointer-events:auto;background:rgba(30,21,11,.97);border:2px solid #c9a24a;border-radius:10px;padding:6px;z-index:40;font:13px Georgia,serif;color:#f4ecd8';
    WM.hud.el.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'), it = b && WM.popItems[+b.dataset.i]; if (!it) return; wm3EntClose(); it.on() });
  }
  WM.popItems = items;
  el.innerHTML = items.map((it, i) => '<button data-i="' + i + '" style="display:block;width:100%;margin:2px 0;cursor:pointer;padding:6px 10px;border:2px solid #c9a24a;border-radius:8px;'
    + 'background:#3a2810;color:#f4ecd8;font:bold 13px Georgia,serif;text-align:left">' + it.t + '</button>').join('');
  el.style.left = Math.min(mx + 8, innerWidth - 260) + 'px'; el.style.top = Math.min(my + 8, innerHeight - 40 - items.length * 36) + 'px'; el.style.display = 'block';
}
const wm3EntClose = () => { if (WM.pickEl) WM.pickEl.style.display = 'none' };
// Botão direito sem nada selecionado e sem nada a listar: oferece encerrar UMA ação (o jogador não age e os NPCs dão um passo); sem ações sobrando, encerrar o turno.
function wm3EndMenu(mx, my) {
  if (WM.armed || !wm3CanEnd()) return;
  const skip = wtX().left > 0; wm3Pop(mx, my, [{ t: skip ? TXT_WT_SKIP : TXT_WT_END, on: () => wm3TurnClick(skip ? 'skip' : 'end') }]);
}
// Botão direito num tile: lista o que há nele (com um só item, abre direto). Sem nada no tile e sem batalhão selecionado, oferece encerrar as ações.
function wm3EntMenu(mx, my, tile) {
  const L = wm3Ents(tile), enter = tile === WM.at && wm3CanExplore(); wm3EntClose();   // enter: o batalhão ativo está aqui e pode entrar no tile
  if (!L.length) { wm3EndMenu(mx, my); return }
  wm3Select(tile);
  const mine = e => 1 + batList('player').findIndex(x => e.b && x.id === e.b.id);
  if (L.length === 1 && !enter) { wm3EntPick(tile, L[0], mine(L[0])); return }
  const items = L.map(e => ({ t: wm3EntLabel(e, mine(e)), on: () => wm3EntPick(tile, e, mine(e)) }));
  if (enter) items.unshift({ t: TXT_WT_ENTER, on: () => wm3TurnClick('enter') });
  wm3Pop(mx, my, items);
}
// Escolha de uma entrada do tile: batalhão seu = seleciona (o já selecionado abre o menu dele); o resto mostra a informação sob a do tile.
function wm3EntPick(tile, E, i) {
  if (E.k === 'bat' && E.b.dono === 'player' && wtX().turn !== 'leader') {   // no turno do Líder o batalhão não se arma (nada anda)
    if (E.b.id === wtX().act && WM.armed) { wm3MenuOpen(); return }
    if (E.b.id !== wtX().act && !(wtSwitch(E.b.id) && (wm3TurnSync(), true))) return;
    WM.armed = true; wm3ArmRing();
  }
  wm3Select(tile); WM.hud.info.innerHTML += wm3EntInfo(E, i);
}

// ---------- Entrar e sair do tile (etapa 8.1) ----------
// Entrar (botão direito no tile do batalhão ou menu do batalhão): gasta WT.enterCost ações (wtEnter) e abre o mapa local do tile. Se o tile já é o mapa
// carregado, só fecha o mapa mundi e põe o jogador na estrada de onde veio; senão grava tudo na sessão do navegador e recarrega a página gerando o tile
// novo (mundoGo). Sair é o botão "Sair do tile" da caixa de Ações (wtLeave, grátis): os NPCs andam o que ficaram devendo.
// Fora do jogo do mundo novo (mapa mundi aberto no jogo antigo ou ?cenario=mundo3d) entrar só marca o batalhão como dentro do tile (como era o "Explorar").
function wm3EnterTile() {
  const G2 = WM.built.G; if (!wm3CanExplore()) return;
  const r = wtEnter(G2); if (!r.ok) return;
  if (!wm3RoundOn()) { wm3TurnSync(); return }
  wm3ClockEnter(); wm3Disarm();
  if (r.tile === (WORLD.win && WORLD.win.node) && !tbDirty) { wm3Close(); mundoPlaceEntry(r.de); return }   // tile que já teve batalha recarrega limpo (tbDirty)
  mundoGo(r.tile, r.de, tileName(G2, G2.nodes[r.tile]));
}
// Lutar (botão do encontro, etapa 8.3): o comandante entra no tile do encontro sem gastar ação (wtBattleBegin) e a batalha começa lá (local/tilebattle.js). Se o tile do
// encontro é o carregado e está limpo, abre direto; senão recarrega o tile (mundoGo) e mundoAfterStart começa a batalha.
function wm3Fight() {
  const G2 = WM.built.G, r = wtBattleBegin(G2); if (!r.ok) return;
  wm3ClockEnter(); wm3Disarm();
  if (r.tile === (WORLD.win && WORLD.win.node) && !tbDirty) { wm3Close(); tbStart(); return }
  mundoGo(r.tile, r.de, tileName(G2, G2.nodes[r.tile]));
}
// Troca o mapa local: as marcas do tile atual vão para a ficha dele (collectSave), o tile novo vira STATE.wt.local e o jogador nasce na abertura da
// estrada de `de` (STATE.wt.spawn/entry). Só o Comandante entra: os soldados que o seguiam não vão junto (allies = 0).
function mundoGo(tile, de, nome) {
  const w = wtX(); mundoMarksSave(); mundoCityStash(); mundoPoiStash(); w.local = tile; w.spawn = true; w.entry = typeof de === 'number' ? de : -1;
  const d = collectSave(); d.allies = 0;
  try { sessionStorage.setItem('fc_enter', JSON.stringify({ d, nome, col: (STATE.fac && STATE.fac.color) || 0 })) } catch (e) { console.error(e); return }
  mundoLoadShow(nome, (STATE.fac && STATE.fac.color) || 0); setTimeout(() => location.reload(), 30);
}
// Começo da página depois de mundoGo (game.js): devolve {d, nome} guardado na sessão (e o apaga) ou null.
function mundoEnterTake() {
  let j = null; try { j = JSON.parse(sessionStorage.getItem('fc_enter') || 'null'); sessionStorage.removeItem('fc_enter') } catch (e) { j = null }
  return j && j.d ? j : null;
}
// Fim de startGame no jogo do mundo novo: nasce na estrada certa (entrada num tile novo) e, se o turno do Comandante está no mapa mundi (fora de um tile),
// abre o mapa mundi. Devolve true se tomou a tela (sem a pausa de "mundo pronto").
function mundoAfterStart(entering) {
  if (!mapMundoOn()) return false;
  const w = wtX(); if (w.spawn) { w.spawn = false; mundoPlaceEntry(w.entry >= 0 ? w.entry : null) }
  if (WORLD.home && !WORLD.home.vila) whSupplyFromStore(WORLD.home);   // entrou na cidade sua: os suprimentos saem do armazém único (tileeconomy.js)
  if (WORLD.home && typeof rebTileSync === 'function') rebTileSync(WORLD.home);   // cidade em rebelião (8.9)
  if (typeof tilePortalEnsure === 'function') tilePortalEnsure();   // dungeon achada pela torre neste tile: o portal (8.9)
  tileCaravansSpawn();   // caravana do mapa mundi que está no tile: carroça na estrada (local/tilecaravan.js)
  mundoLoadHide();
  if (w.enc && w.inTile !== null && w.inTile === (WORLD.win && WORLD.win.node)) { closePanel(); tbStart(); return true }   // encontro pendente com o comandante no tile: a luta começa (também ao carregar um save)
  const map = STATE.phase === 'commander' && w.turn === 'commander' && w.inTile === null && !!wtGraph();
  if (map || entering) closePanel();   // tira a tela inicial (a pausa de "mundo pronto" não abre)
  if (map) wm3Open();
  return map || !!entering;
}
// Começo do turno do Comandante no mundo novo (finishLeaderTurn, rounds.js): pool de ações (rodada 0 = WT.prepPool) e o mapa mundi aberto.
function mundoCommanderStart() { const G2 = wtGraph(); if (!G2) return; wtCommanderBegin(G2); wm3Open() }
// O mapa mundi do mundo novo, fora de um tile no turno do Comandante, é a tela principal: Esc/J abrem a pausa em vez de voltar ao Campo.
const wm3Locked = () => wm3RoundOn() && STATE.phase === 'commander' && wtX().turn === 'commander' && wtX().inTile === null;

// ---------- relógio único: partes do dia no mapa mundi (macro/worldturn.js wtClockSpend) sobre o relógio do Campo (DN, local/poi.js) ----------
function wm3ClockSet(T) { const dt = T - DN.t; if (!dt) return; DN.days = Math.max(0, DN.days + dt); DN.t = ((T % 1) + 1) % 1 }   // entrar pode voltar umas horas
// Gastou movimento no mapa mundi: a cada WT.clock.mvPerPart passa uma parte do dia.
function wm3ClockSpend(mv) { wm3ClockSet(wtClockSpend(DN.t, mv)) }
// Entrou no tile: o Campo começa no início da parte do dia.
function wm3ClockEnter() { wm3ClockSet(wtEnterTime(DN.t)) }
// Hora com que o mapa mundi desenha a luz (WT.clock.look da parte do dia), perto de WM.time (a luz anda sempre pelo caminho mais curto).
function wm3ClockLook() {
  let t = Math.floor(WM.time) + WT.clock.look[wtBand(DN.t)];
  if (t < WM.time - 0.5) t += 1; else if (t > WM.time + 0.5) t -= 1;
  return t;
}

// ---------- tela de carregamento (entrar num tile): 3 soldados 3D correndo no lugar, com as cores da facção do jogador, e o texto embaixo (txtTileLoading) ----------
// col = índice da cor da facção do jogador (FAC_COLORS; vai na sessão do navegador junto do save, porque a página recarrega). Um renderizador próprio, só
// para esta tela, é criado ao mostrar e descartado ao esconder; os soldados são os mesmos do exército (buildHuman, como spawnAlly em allies.js).
const mundoLoad = { raf: 0, r: null };
function mundoLoadModels(col) {
  const shirt = (FAC_COLORS[col] || FAC_COLORS[0]).c, g = [];
  for (let i = 0; i < 3; i++) {
    const m = buildHuman({ skin: SKINS[(i * 3 + 1) % SKINS.length], shirt, pants: 0x2a2a3a, hairStyle: 'helmet', hat: 0x8a9ab0, gun: { len: 0.75 }, scarf: 0xe0e0e0 });
    m.arms[1].rotation.x = -1.2; m.arms[0].rotation.x = -1.0; m.group.position.x = (i - 1) * 2.1; m.group.rotation.y = 1.15; m.ph = i * 1.7; g.push(m);
  }
  return g;
}
function mundoLoadStart(cv, col) {
  mundoLoadStop();
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, cv.width / cv.height, 0.1, 50);
  r.setSize(cv.width, cv.height, false); cam.position.set(0, 1.0, 6.4); cam.lookAt(0, 0.95, 0);
  sc.add(new THREE.AmbientLight(0xffffff, 0.75)); const dl = new THREE.DirectionalLight(0xffffff, 0.7); dl.position.set(3, 6, 5); sc.add(dl);
  const ms = mundoLoadModels(col); ms.forEach(m => sc.add(m.group)); mundoLoad.r = r;
  const loop = t => {
    mundoLoad.raf = requestAnimationFrame(loop);
    for (const m of ms) { const w = Math.sin(t / 110 + m.ph); m.legs[0].rotation.x = w * 0.8; m.legs[1].rotation.x = -w * 0.8; m.group.position.y = Math.abs(w) * 0.12 }
    r.render(sc, cam);
  };
  mundoLoad.raf = requestAnimationFrame(loop);
}
function mundoLoadStop() { cancelAnimationFrame(mundoLoad.raf); if (mundoLoad.r) { mundoLoad.r.dispose(); mundoLoad.r = null } }
function mundoLoadShow(nome, col) {
  let el = document.getElementById('tileload');
  if (!el) {
    const css = document.createElement('style');
    css.textContent = `#tileload { position: fixed; inset: 0; z-index: 200; background: #1e150b; display: flex; flex-direction: column; align-items: center;
        justify-content: center; gap: 8px; color: #f4ecd8; font: 22px Georgia, serif; }`;
    document.head.appendChild(css);
    el = document.createElement('div'); el.id = 'tileload';
    el.innerHTML = '<canvas width="560" height="220"></canvas><div class="tl-txt"></div>';
    document.body.appendChild(el);
  }
  el.querySelector('.tl-txt').textContent = txtTileLoading(nome || ''); el.style.display = 'flex';
  mundoLoadStart(el.querySelector('canvas'), col | 0);
}
function mundoLoadHide() { const el = document.getElementById('tileload'); if (el) el.style.display = 'none'; mundoLoadStop() }

// Sair do tile pelo livro/bolsa (botão do canto inferior direito, ui/book.js): fecha o livro, abre o mapa mundi e os NPCs andam o que deviam.
// Luta em andamento no tile (Ataque real, ainda sem vencer): não se sai do tile nem se abre o mapa mundi até ela acabar (vitória ou morte).
const mundoInCombat = () => mapMundoOn() && !!BATTLE.real && BATTLE.on && !BATTLE.over;
const mundoCanLeave = () => mapMundoOn() && G.running && !G.dg && !mundoInCombat() && !!wtGraph() && !WM.open && wtX().turn === 'commander' && wtX().inTile !== null && !wtX().enc   // com a luta em andamento (encontro pendente) não se sai do tile
  && STATE.phase === 'commander' && !G.office;
// Popup do fim automático do turno: narra e só então encerra (sem teleportar o jogador direto para o Líder).
function wm3AutoEndAsk() {
  if (document.getElementById('wm3autoend')) return;
  const el = document.createElement('div'); el.id = 'wm3autoend';
  el.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.6);pointer-events:auto';
  el.innerHTML = '<div style="width:440px;background:rgba(30,21,11,.98);border:2px solid #c9a24a;border-radius:12px;color:#f4ecd8;font:16px Georgia,serif;padding:20px 22px;text-align:center">'
    + '<div style="line-height:1.5;font-style:italic">' + TXT_WT_AUTOEND + '</div><button class="gold" style="margin-top:16px;padding:8px 26px">' + TXT_WT_AUTOEND_OK + '</button></div>';
  el.querySelector('button').onclick = () => { el.remove(); wm3TurnEnd() };
  document.body.appendChild(el);
}
// Livro aberto por cima do mapa mundi, no turno do Comandante e fora de um tile: o botão do canto encerra o turno (só no mapa mundi).
const mundoMapEnd = () => mapMundoOn() && G.running && !!wtGraph() && typeof WM !== 'undefined' && WM.open && !G.office && STATE.phase === 'commander' && wm3CanEnd();
function mundoLeaveTile() {
  if (G.dg) return;   // T6: dentro da dungeon não se sai do tile
  if (BATTLE.real) tbEnd();   // depois da vitória: tira os soldados e o que sobrou da batalha
  const r = wtLeave(wtGraph()); closePanel(); wm3Open();
  if (!wm3TurnSeqStart(r && r.steps)) wm3TurnSync();
}
