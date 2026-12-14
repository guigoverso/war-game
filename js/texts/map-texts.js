'use strict';
// ---------- Textos: mapa mundi e mapas locais (feature 5) ----------
// Cada texto tem um comentário acima: onde aparece e para que serve.

// Aviso ao abrir o cenário ?cenario=batalha (toast). n = soldados inimigos, a = soldados do jogador, half = meia-largura da cidade, size = lado do mapa.
const txtTileTestOpen = (n, a, half, size) =>
  '🧪 Teste de batalha: mapa de ' + size + '. Você começa na sua cidade (canto); a cidade inimiga, de ' + (half * 2) + ' de lado, tem ' + n
  + ' soldados e a batalha começa quando você se aproximar, com ' + a + ' soldados seus. Pausa (Tab) → Facções tem os atalhos e o desempenho.';

// Cabeçalho do painel de testes do cenário (aba Facções da pausa).
const TXT_TILETEST_TITLE = '🧪 Teste de batalha (mapa local de cidade)';

// Explicação do painel de testes do cenário.
const TXT_TILETEST_HELP = 'Mede o desempenho com muitos atores. "Medir" grava a média de quadros por segundo e o tempo de atualização/desenho. '
  + 'Compare com ?inim=0&alia=0 (sem batalha).';

// Linha do relatório de desempenho. p = {fps, upd, ren, frames}, e = inimigos vivos, a = aliados vivos.
const txtTileTestPerf = (p, e, a) =>
  p.fps.toFixed(1) + ' qps • atualizar ' + p.upd.toFixed(1) + ' ms • desenhar ' + p.ren.toFixed(1) + ' ms (' + p.frames + ' quadros) • inimigos '
  + e + ' • aliados ' + a;

// ---------- Cenário ?cenario=tile (campo do mundo e mapa local por janela; js/local/mapwin.js) ----------

// Cabeçalho do painel do cenário de tile (aba Facções da pausa).
const TXT_TILE_TITLE = '🧪 Teste de tile (janela do campo do mundo)';

// Dados do tile no painel. win = WORLD.win (formato do mundo, posição na grade, tipo, tamanho, aberturas e trilhas).
const txtTileInfo = win =>
  'Formato do mundo: <b>' + win.F.fmtName + '</b> • ' + (win.free ? '<b>janela livre</b>' : 'tile <b>' + win.ti + ',' + win.tj + '</b>') + ' (' + win.size + '×' + win.size + ') • centro no mundo ('
  + win.cx + ', ' + win.cz + ') • ' + win.neighbors.length + ' trilha(s), ' + win.openings.length + ' abertura(s) na borda'
  + (win.openings.length ? ' (' + win.openings.map(o => o.dir + (o.road ? '' : ' sem estrada')).join(', ') + ')' : '') + '.'
  + (win.desc ? txtTileDesc(win) : '');

// Rótulo de cada tema de tile (painel do cenário de tile).
const TXT_TILE_THEME = { cidade: 'Cidade', vila: 'Vila', fazenda: 'Fazenda', mina: 'Mina', serraria: 'Serraria', animais: 'Animais', ponte: 'Ponte',
  fortaleza: 'Fortaleza', ruinas: 'Ruínas', passagem: 'Passagem' };
// Linha do descritor do tile no painel: tema, terreno (água e biomas), adequação do terreno ao tema, batalha e se o tile está vazio. win = WORLD.win.
const txtTileDesc = win => {
  const d = win.desc, t = d.terreno, bn = ['planície', 'floresta', 'deserto', 'neve', 'rocha'], b = t.biomas;
  return '<br>Tema: <b>' + TXT_TILE_THEME[d.tema] + '</b> • terreno: ' + Math.round(t.agua * 100) + '% água; '
    + bn.map((n, k) => Math.round(b[k] * 100) + '% ' + n).join(', ') + ' (da terra) • adequação ao tema ' + Math.round(d.adequacao * 100) + '%'
    + (d.batalha ? ' • batalha <b>' + d.batalha.tipo + '</b>: atacante entra por ' + (d.batalha.entradaAtacante || '—')
      + (d.batalha.entradaDefensor ? ', defensor por ' + d.batalha.entradaDefensor : '') + (d.batalha.estacionado ? ', estacionado: ' + d.batalha.estacionado : '')
      + (d.batalha.ajustada ? ' (entrada pedida não existe: ajustada)' : '') : '')
    + (win.empty ? ' • <i>tile vazio (só terreno e bordas; POIs vêm na 4E)</i>' : '');
};
// Rótulo do atalho que troca o tema do tile atual (painel do cenário de tile).
const TXT_TILE_THEMES = 'Trocar o tema:';

// Legenda da imagem do mundo no painel do cenário de tile.
const TXT_TILE_MAPHELP = 'Quadrado vermelho = este tile; pontos brancos = centros da grade; linhas claras = trilhas. A grade é provisória (etapa 5 troca por um grafo).';

// Rótulo do atalho para um tile vizinho. t = {dir:'E'|'W'|'S'|'N', i, j}.
const txtTileDirLabel = t => ({ E: '→ Leste', W: '← Oeste', S: '↓ Sul', N: '↑ Norte' }[t.dir]) + ' (' + t.i + ',' + t.j + ')';

// Linha dos atalhos para vizinhos; texto quando o tile não tem trilha; botão que leva o jogador à primeira abertura.
const TXT_TILE_NEIGHBORS = 'Ir para o vizinho:';
const TXT_TILE_NONEIGHBOR = 'nenhum (tile sem trilhas; use ?ti=&tj= na URL)';
const TXT_TILE_GOBORDER = '📍 Ir à primeira abertura da borda';

// Rótulo dos atalhos que deslocam a janela 128 blocos (teste de continuidade: o terreno comum às duas janelas tem de ser igual; compare com o mapa, tecla M).
const TXT_TILE_SHIFT = 'Deslocar a janela 128 blocos (continuidade):';

// ---------- Cidade enorme (4B): painel do cenário de tile com tema Cidade ----------
// Rótulo da linha de atalhos que troca o formato da pegada (?forma_cidade=) e nome de cada formato (cidade enorme, CITY_SHAPES em cityfoot.js).
const TXT_TILE_SHAPES = 'Formato da cidade:';
const TXT_TILE_SHAPE_NAME = { quadrado: 'Quadrado', circulo: 'Círculo', losango: 'Losango', oval: 'Oval', cruz: 'Cruz', ele: 'Em L', flor: 'Flor' };
// Rótulo da linha de atalhos que troca o relevo de demonstração (?relevo=) e nome de cada um (mapwin.js reliefDemo; 'natural' = o relevo do campo do mundo).
const TXT_TILE_RELIEFS = 'Relevo do tile:';
const TXT_TILE_RELIEF_NAME = { natural: 'Natural', plano: 'Plano', colinas: 'Colinas', lago: 'Lago', rio: 'Rio', costa: 'Costa' };
// Rótulo da linha de atalhos que troca o muro da cidade (?muro=) e nome de cada tipo.
const TXT_TILE_WALLS = 'Muro:';
const TXT_TILE_WALL_NAME = { pedra: 'Pedra', palicada: 'Paliçada', cerca: 'Cerca', nenhum: 'Nenhum' };
// Resumo da cidade enorme no painel do cenário: formato, caixa, área da pegada (e % do tile), casas, praças extras e tempo de construção. c = cidade (WORLD.home).
const txtTileCityInfo = c => {
  let n = 0; if (c.foot) for (let i = 0; i < c.foot.length; i++) n += c.foot[i];
  return (c.vila ? 'Vila' : 'Cidade enorme') + ': formato <b>' + (TXT_TILE_SHAPE_NAME[c.shape] || c.shape) + '</b> • caixa ' + (2 * c.half + 1) + '×' + (2 * c.half + 1) + ' • pegada '
    + n + ' blocos (' + Math.round(n * 100 / (W * W)) + '% do tile) • ' + (c.houses || []).length + ' prédios • ' + (c.streets || []).length + (c.vila ? ' caminhos • ' : ' ruas • ')
    + (c.plazaCount || 0) + ' praça(s) extra(s) • construída em ' + (c.buildMs || 0) + ' ms';
};

// Resultado do teste de capacidade (?pois=max) no painel do cenário: total e quantos de cada tipo couberam. f = WORLD.tileFill.
const txtTileFill = f => 'Teste de POIs: <b>' + f.total + '</b> couberam (' + Object.keys(f.counts).map(t => f.counts[t] + ' ' + POI_DEFS[t].n.toLowerCase()).join(', ') + ') em ' + f.ms + ' ms';

// ---------- Composição do tile (4E): painel do cenário de tile ----------
// Nome de cada arquétipo de posição do POI principal (tileMainPlan) e de cada zona de guerra, para o painel.
const TXT_TILE_ARCH = { central: 'central', deslocado: 'deslocado', estrada: 'beira da estrada', fundo: 'no fundo', encosta: 'encosta', margem: 'margem' };
const TXT_TILE_ZONE = { abertura: 'abertura', anel: 'anel', praca: 'praça de encontro' };
// Resumo da composição no painel (aba Facções da pausa): principal e arquétipo, contagem de POIs por tipo, ambiente, zonas de guerra, falhas e tempo. tc = WORLD.tileCompose.
const txtTileCompose = tc => {
  const nome = tc.principal ? (POI_DEFS[tc.principal.type] ? POI_DEFS[tc.principal.type].n : tc.principal.type === 'vila' ? 'Vila' : 'Cidade') : 'nenhum (tile de passagem)';
  const tipos = Object.keys(tc.counts).map(t => tc.counts[t] + ' ' + (POI_DEFS[t] ? POI_DEFS[t].n.toLowerCase() : t)).join(', ');
  return 'Principal: <b>' + nome + '</b>' + (tc.arq ? ' • posição <b>' + (TXT_TILE_ARCH[tc.arq] || tc.arq) + '</b>' + (tc.caiu ? ' (caiu de outro arquétipo)' : '') : '')
    + (tc.principal ? ' em (' + tc.principal.x + ', ' + tc.principal.z + ')' : '')
    + '<br>POIs: <b>' + tc.pois + '</b>' + (tipos ? ' (' + tipos + ')' : '') + ' • acampamentos ' + tc.camps + ' • grutas ' + tc.caves + ' • bandos ' + tc.packs + ' • baús ' + tc.chests
    + '<br>Zonas de guerra: ' + (tc.zones.length ? tc.zones.map(z => { const k = z.split(':'); return (TXT_TILE_ZONE[k[0]] || k[0]) + (k[1] ? ' ' + k[1] : '') }).join(', ') : 'nenhuma')
    + (tc.falhas.length ? '<br>Sem lugar: ' + tc.falhas.join(', ') : '') + ' • composto em ' + tc.ms + ' ms';
};
// Linha de atalhos da batalha no painel: rótulo e nomes dos tipos (tileBattleRow, mapwin.js); '' = sem batalha.
const TXT_TILE_BATTLE = 'Batalha no tile:';
const TXT_TILE_BATTLE_NAME = { '': 'Nenhuma', conquista: 'Conquista', defesa: 'Defesa', choque: 'Choque' };
// POIs de guerra montados pela batalha (WORLD.tileWar.pois), no painel: tipo, zona, lado e dono.
const txtTileWar = tw => !tw.battle ? '' : 'POIs de guerra (' + tw.battle.tipo + '): ' + (tw.pois.length ? tw.pois.map(p => POI_DEFS[p.type].n + ' [' + (TXT_TILE_ZONE[p.zona.split(':')[0]] || p.zona) + ', ' + p.lado + ', ' + poiOwnerName(p.owner) + ']').join('; ') : 'nenhum (sem zona livre para esta batalha)');

// ---------- Posição do jogador na pausa (aba Geral) ----------
// Texto da posição (e do que vai para a área de transferência): X e Z no mapa local e Y = altura dos pés, com uma casa decimal. p = jogador (P).
const txtPlayerPos = p => 'X ' + p.x.toFixed(1) + '  Y ' + p.y.toFixed(1) + '  Z ' + p.z.toFixed(1);
// Rótulos do botão de copiar a posição: normal, depois de copiar (volta ao normal em 1,5 s) e se o navegador recusou.
const TXT_POS_COPY = '📋 Copiar', TXT_POS_COPIED = '✔ Copiado', TXT_POS_FAIL = '✖ Falhou';

// ---------- Mapa mundi em 3D (js/ui/mundo3d.js) ----------

// Rótulo de cada tema de tile no mapa mundi (inclui o mar).
const TXT_WM3_THEME = Object.assign({ mar: 'Mar aberto' }, TXT_TILE_THEME);
// Nome do bioma, na ordem de WF_BIO (planície, floresta, deserto, neve, rocha).
const TXT_WM3_BIOME = ['campos', 'mata', 'areia', 'neve', 'rocha'];
// Painel do tile no mapa mundi (canto superior direito). n = ponto do grafo, d = {nome, prod: texto|null, owner: {name, css}|null, aqui, cost: {acoes, mar}|null, sem}.
// Mostra o nome, a produção (se houver), a facção (ou neutro) e, se há um caminho prévio, o custo.
const txtWm3Info = (n, d) => {
  let s = '<div class="wm3-head">' + d.nome + (n.home ? ' ★' : '') + (n.porto ? ' ⚓' : '') + '</div><div class="wm3-body"><div class="wm3-row"><i>📍</i><span>Lugar</span><b>' + TXT_WM3_THEME[n.tema] + '</b></div>';
  if (d.prod) s += '<div class="wm3-row"><i>⚒️</i><span>Produção</span><b>' + d.prod + '</b></div>';
  s += '<div class="wm3-row"><i>🏴</i><span>Facção</span><b>' + (d.owner ? (d.owner.flag ? '<img class="wm3-flag" src="' + d.owner.flag + '">' : '<span class="wm3-sw" style="background:' + d.owner.css + '"></span>') + d.owner.name : (TXT_WM3_FREE[n.tema] || TXT_WM3_FREE.outro)) + '</b></div>';
  if (d.mfx) s += '<div class="wm3-row"><i>🛠</i><span>' + TXT_WM3_MFX.t + '</span><b>' + TXT_WM3_MFX.pers[d.mfx.pers] + ' • ' + TXT_WM3_MFX.req[d.mfx.req] + '</b></div>';   // criativo
  if (d.ress) s += '<div class="wm3-row"><i>😠</i><span>' + TXT_MF_RESENT + '</span><b title="' + d.ress + '" style="cursor:help;pointer-events:auto;border:1px solid #c9a24a;border-radius:50%;padding:0 6px">?</b></div>';   // tile ressentido (feature 17 T4): o "?" explica no hover
  if (d.aqui) s += '<div class="wm3-row"><i>🛡️</i><span>' + txtWm3Here(d.aqui) + '</span></div>';
  else if (d.sem) s += '<div class="wm3-row"><i>🧭</i><span>Sem caminho até lá</span></div>';
  else if (d.cost) s += '<div class="wm3-row"><i>🧭</i><span>Caminho</span><b>' + d.cost.mov + ' de movimento • ' + d.cost.acoes + (d.cost.acoes === 1 ? ' ação' : ' ações') + (d.cost.mar ? ' • navio' : '') + '</b></div>';
  return s + '</div>';
};
// Painel do tile no mapa mundi, só no modo criativo (C2-8): personalidade e requisito de anexação da mini-facção do tile.
const TXT_WM3_MFX = { t: 'Mini-facção', pers: { ind: 'Independente', mer: 'Mercantil', hos: 'Hospitaleira' }, req: { luta: 'luta', tributo: 'tributo', favores: 'favores' } };
// Painel do tile no mapa mundi, linha Facção, quando o tile não tem dono nem mini-facção: cidade sem facção (as facções NPC entram no mapa na 8.11) e o resto (pontes).
const TXT_WM3_FREE = { cidade: 'Cidade livre', outro: 'Neutro' };
// Rótulo ao lado do nome da cidade no topo da tela (mapa local do mundo novo, mfCityTag em mflocal.js): sua, sem dono; mini-facção ou bando (nome); facção (nome).
const TXT_CITY_TAG = { sua: '(sua cidade)', livre: '(cidade livre)' };
const txtCityTagMf = nome => '(' + nome + ')';
const txtCityTagFac = nome => '(' + nome + ')';
// Produção por tipo de recurso (TILE_PROD.res) e o imposto de vila/cidade (aparece no painel do tile).
const TXT_WM3_PROD = { food: 'Alimentos', ore: 'Minério', wood: 'Madeira', imposto: 'Impostos' };
// Nome provisório de uma facção NPC só pela cor (até o grafo ter as facções reais). c = nome da cor ("Vermelho").
const txtWm3FacName = c => 'Facção ' + c;
// Nome da facção do jogador quando ele ainda não deu um.
const TXT_WM3_YOURS = 'Sua facção';
// Botões do canto superior esquerdo, abaixo da caixa de Ações (mostrar/ocultar nomes dos tiles; abrir o livro).
// 'volta' = botão do canto superior esquerdo para fechar o mapa quando ele foi aberto só para olhar (J), sem ser a tela do turno.
const TXT_WM3_VIEW = { nomes: '🏷️ Nomes', livro: '📖 Livro', volta: '⬅ Voltar ao jogo' };
// Engrenagem do canto superior direito e o painel de opções que ela abre (por ora só a velocidade das marchas). vel = rótulo; x = multiplicador.
const TXT_WM3_GEAR = '⚙';
const TXT_WM3_OPTIONS = { titulo: 'Opções', vel: 'Velocidade das marchas' };
const txtWm3Speed = x => x + 'x';
// Menu do batalhão selecionado (clique no tile dele): título e opções. ok = já funciona; as outras só existem por enquanto (etapas 7 e 8).
// explorar, sair e soltar aparecem só quando cabem (explorar fora do tile, sair dentro dele); soltar tira a seleção do batalhão.
const txtWm3MenuTitle = b => (b && b.nome) || 'Batalhão';   // título = nome (renomeável) do batalhão selecionado
// Caixa do tile no mapa mundi: linha do tile onde está o batalhão ativo, com o nome dele (C3-2). nome vazio = texto antigo.
const txtWm3Here = nome => (typeof nome === 'string' && nome ? nome : 'Seu batalhão') + ' está aqui';
const TXT_WM3_MENU = [{ id: 'entrar', ic: '🚪', t: 'Entrar no tile', ok: true }, { id: 'explorar', ic: '🔍', t: 'Explorar o tile', ok: true },
  { id: 'sair', ic: '🚪', t: 'Sair do tile', ok: true }, { id: 'acampar', ic: '⛺', t: 'Acampar', ok: false },
  { id: 'soldados', ic: '🛡️', t: 'Soldados', ok: false }, { id: 'suprimentos', ic: '🎒', t: 'Suprimentos', ok: false },
  { id: 'soltar', ic: '↩️', t: 'Desselecionar', ok: true }, { id: 'fechar', ic: '✖️', t: 'Fechar', ok: true }];
// Aviso enquanto o mundo é montado (tela de carregamento do mapa mundi).
const TXT_WM3_LOADING = 'Desenhando o mundo...';
// Botão do modo criativo (aba Mundo) que abre o mapa mundi.
const TXT_WM3_BUTTON = '🌍 Mapa mundi 3D';

// ---------- Nomes próprios dos tiles (js/macro/tilename.js; etapa 6A) ----------
// Santos que nomeiam lugares ("São Jorge", "Santa Maria"). Entram com "de" na frente nos recursos, fortes e ruínas.
const TXT_NAME_SAINTS = ['Santa Maria', 'São Jorge', 'São Tomé', 'Santa Luzia', 'São Bento', 'Santa Clara', 'São Miguel', 'Santo Antão', 'Santa Rita', 'São Pedro', 'São Lucas', 'Santa Inês',
  'São Vicente', 'Santa Helena', 'São Martinho', 'Santa Teresa'];
// Famílias e alcunhas, já com a preposição ("do Corvo"). Servem de dono do lugar: "Mina do Corvo", "Forte dos Alves".
const TXT_NAME_HOUSES = ['do Corvo', 'dos Alves', 'do Falcão', 'da Ribeira', 'dos Moura', 'do Lobo', 'dos Sá', 'do Cervo', 'dos Vaz', 'do Moinho', 'da Fonte', 'do Carvalho', 'do Pardal',
  'dos Teles', 'do Ferreiro', 'da Viúva', 'do Barão', 'do Peregrino'];
// Nomes soltos para "Vila <nome>".
const TXT_NAME_VILLAGES = ['Trovão', 'Aurora', 'Esperança', 'Bonfim', 'Alvorada', 'Boa Vista', 'Rosal', 'Pedralva', 'Valverde', 'Brasa', 'Cinzeiro', 'Calmaria', 'Lameira', 'Fartura'];
// Acidente do terreno pelo bioma dominante do tile, já com a preposição; ordem de WF_BIO (planície, floresta, deserto, neve, rocha).
const TXT_NAME_TERRAIN = [
  ['do Campo', 'da Várzea', 'do Prado', 'do Vale', 'da Campina', 'do Trigal'],
  ['do Pinhal', 'do Bosque', 'do Carvalhal', 'da Mata', 'da Clareira', 'do Cedral'],
  ['da Areia', 'da Duna', 'do Oásis', 'do Pedregal', 'da Miragem', 'da Sede'],
  ['do Gelo', 'da Neve', 'da Geada', 'do Inverno', 'da Nevasca', 'do Norte'],
  ['da Pedra', 'da Serra', 'do Rochedo', 'do Penhasco', 'do Despenhadeiro', 'do Cascalho']];
// Lugar de costa (tile que toca o mar), com a preposição.
const TXT_NAME_COAST = ['do Porto', 'do Cais', 'da Maré', 'da Enseada', 'do Farol', 'da Baía', 'do Sal'];
// Ponte: onde a travessia acontece (o tile de ponte é sempre sobre água).
const TXT_NAME_BRIDGE = ['do Vão', 'do Estreito', 'do Rio Fundo', 'da Travessia', 'do Barqueiro', 'do Remanso', 'da Cheia', 'do Vau'];
// Mar aberto entre ilhas, com a preposição.
const TXT_NAME_SEA = ['do Corvo', 'da Calmaria', 'do Naufrágio', 'dos Ventos', 'da Bruma', 'do Albatroz', 'das Tormentas', 'do Sol Posto'];
// Palavra que abre o nome de cada tema (o que não aparece aqui usa um padrão próprio em tileName): ex. "Fazenda de Santa Maria", "Forte do Lobo".
const TXT_NAME_BASE = { fazenda: 'Fazenda', mina: 'Mina', serraria: 'Serraria', animais: 'Curral', ponte: 'Ponte', fortaleza: 'Forte', ruinas: 'Ruínas de', passagem: 'Passo', mar: 'Mar' };
// Número romano que desempata um nome repetido no mesmo mundo (só se 'tentativas' falhar).
// Depois dos romanos (até X) segue em números comuns, para nunca esgotar.
const txtNameRepeat = (nome, i) => nome + ' ' + (['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][i] || (i + 2));
// Palavra que abre o nome do mar aberto (sorteada).
const TXT_NAME_SEA_BASE = ['Mar', 'Golfo', 'Águas', 'Canal'];

// Mapa M (game.js, mapServicesDraw): ícone e nome de cada serviço da cidade ou vila, na ordem da legenda. A chave é o campo do serviço na cidade (c.hall, c.warehouse...).
const TXT_MAP_SERVICES = { hall: ['🏛', 'Prefeitura'], warehouse: ['📦', 'Armazém'], shop: ['⚔', 'Armeiro'], store: ['🛒', 'Mercado'], clinic: ['✚', 'Clínica'],
  barracks: ['🛡', 'Quartel'], recruit: ['🪖', 'Alistamento'], tavern: ['🍺', 'Taverna'], chapel: ['⛪', 'Capela'] };
