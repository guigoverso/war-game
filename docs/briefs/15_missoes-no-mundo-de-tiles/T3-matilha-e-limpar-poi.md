# Tarefa T3: matilha com ícone 3D e limpar POI de bandidos

**Feature:** `docs/features/15_missoes-no-mundo-de-tiles.md` (regras 6 e 7)
**Objetivo (1 frase):** o jogador recebe missões de matilha (ícone 3D da espécie no tile alvo) e de limpar POI tomado por bandidos, e as cumpre dentro do tile.
**Estado:** testada na tela (2026-12-09)

## Para quem não lê código
**O que muda no jogo:** missão de matilha põe no mapa mundi um boneco 3D da espécie sorteada (lobo, urso, aranha, javali ou escorpião) sobre o tile alvo. Entrando no tile, a matilha aparece perto de você; matar todos cumpre. A missão "limpar POI" aponta para um tile dominado por bandidos (no seu território); vencer o Ataque que retoma o tile cumpre. Se não houver tile assim, o jogo toma um POI em silêncio e usa esse. O ícone some ao cumprir, falhar ou vencer o prazo.

**Onde ver:** mapa mundi (J) e o tile alvo; cenários `missao-matilha`, `missao-limpar-poi`, `missao-limpar-sem-poi` em `cenarios-mundo.html`.

**Como testar na tela:**
1. Cenário matilha: veja o ícone da espécie sobre o tile alvo no mapa mundi. Marche e entre. A matilha aparece perto de você.
2. Elimine todos: a missão se cumpre, o ícone some. Repita saindo no meio da luta: a matilha segue lá e o ícone permanece.
3. Cenário limpar POI: aceite, entre no tile dominado e retome pelo Ataque. A missão se cumpre e o tile é seu.
4. Cenário sem POI: aceite a missão sem nenhum tile de bandidos. O jogo cria um sozinho, sem mensagem.
5. Deixe o prazo vencer: a missão some, sem multa, e o ícone também.
6. Salvar e carregar com a matilha ativa: ícone e prazo se mantêm.

**Sinais de erro:** ícone em tile de água, espécie diferente do texto, matilha que não nasce, vitória que não cumpre a missão, ícone que não some, mensagem nova inesperada ao tomar o POI.

**O que a IA confere sozinha:**
- `node tests/macro/missao.js`: segue OK e acrescenta: tile da matilha é de terra; sem tile de bandidos o jogo escolhe um e o domina; cumprir limpa a marca.
- `node tests/mundo88.js`: abre os cenários da T3 sem erro.
- `node tests/macro/raid.js`, `node tests/mundo87.js` e `node tests/smoke.js`: nada quebrou.

## Ler só isto
- Este briefing; `docs/MAPA.md` seções `missions`, `quests`, "Etapa 8.7" (`wtRetakeEnd`, `tbRetakeWin`, `wtDominate`) e `wm3Figure`/`wm3TurnActors`; `docs/features/15_*` regras 6 e 7; o resumo da T1 e da T2.

## Não ler
- `5_mapa-mundi.md`, documentos de fase, o briefing da T1 e da T2 (só o resumo no fim).

## Arquivos e funções
- `js/ui/mundo3d.js`, novo `wm3PackIcon(species)` e a camada de marcas do alvo: boneco em voxels da espécie sobre o tile, no estilo do boneco e da carroça. Faz: o ícone da matilha.
- `js/ui/mundoturno.js`, `wm3TurnActors`: desenha o ícone das missões ativas. Faz: atualiza o mapa mundi.
- `js/missions.js`, `msSpawnPack`/`updateQuests`/`msObjective`: matilha nasce ao entrar no tile alvo; missão `clean` cumpre quando o tile vira seu (`wtRetakeEnd`). Faz: as duas missões.
- `js/quests.js`: ponto livre para a matilha dentro do tile. Faz: onde ela aparece.
- `js/macro/wtmission.js`: escolha do tile e criação silenciosa do POI de bandidos (usa `wtDominate`). Faz: o fallback "toma um".
- `js/macro/wtraid.js`, `wtRetakeEnd`: avisa a missão ao retomar. Faz: liga o fim da batalha à missão.
- `js/ui/mundoscn.js`, `tests/cenarios-mundo.js`, `cenarios-mundo.html`, `tests/mundo88.js`: cenários e teste.
- `js/texts/mission-texts.js` e `mission-modifiers.js`: títulos, descrições e números (distância de nascimento, quantidade da matilha); textos a aprovar.
- `docs/MAPA.md`: seção da 8.8 (T3).

## Premissas
- A espécie sorteada define o ícone; começar com o lobo e acrescentar as outras (2026-12-08, pedido do usuário).
- Sair do tile no meio da luta não cancela a missão (2026-12-08).
- Limpar POI só vale em tile dominado por bandidos em território seu; território de facção NPC fica para a 8.10.

## Fora do escopo
- Facção e relação (8.10); relíquia (8.9); mexer na regra do Ataque (8.7).

## Notificações novas
- Nenhuma nova. O toast "uma matilha apareceu" que existe hoje continua e passa a citar a espécie; redação a aprovar antes de criar. Tomar o POI no fallback é silencioso.

## Testes automáticos
1. `cd tests && node macro/missao.js` e `node mundo88.js` (OK)
2. `node macro/raid.js && node mundo87.js` (OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão continua igual.
- [x] Só os arquivos da lista foram alterados (exceções em Pendências, pedidas no teste).
- [x] Cenários na galeria; links citados no fim da sessão.

## Ao terminar
- Atualizar a linha da T3 no resumo da feature e o estado acima; fechar a etapa 8.8 no `docs/features/6_plano-mapa-mundi/README.md` e no `historico.md`; `docs/MAPA.md`; "Resumo para o usuário"; `/fechar-tarefa`.

## Resumo para o usuário
A missão de matilha (agora também no quadro da cidade) põe no mapa mundi o bicho da espécie sobre o tile alvo, só para a missão ativa. Os animais tomam um POI secundário do tile, de preferência um com baú (os bandidos dele saem), em bando maior; matar todos cumpre a missão, abre o baú e o POI vira seu. Limpar POI de bandidos se cumpre ao retomar o tile; sem tile de bandidos, o jogo entrega um a eles em silêncio. "Ver no mapa" no livro leva a câmera do mapa mundi ao tile alvo.
Onde ver: cenários `missao-matilha`, `missao-matilha-urso`, `missao-matilha-dupla`, `missao-matilha-aqui`, `missao-limpar-poi`, `missao-limpar-sem-poi` (galeria `cenarios/cenarios-mundo.html`).
Testado: `node tests/macro/missao.js`, `node tests/mundo88.js`, `macro/raid.js`, `mundo87.js` e `tests/smoke.js` OK; passos na tela e textos confirmados por você.
Fora do escopo: `macro/tile.js` e `macro/tilewar.js` já falhavam antes; `macro/grafo.js` só reprova no tempo de geração.

## Pendências encontradas
- Mudanças pedidas no teste (2026-12-09): ícone só da missão ativa; matilha toma um POI secundário (com baú, se houver) em vez de nascer perto do jogador, bando maior (`MS_PACK_POI_COUNT`); cidade também sorteia matilha (`MS_TYPES_CITY`); "Ver no mapa" leva a câmera do mapa mundi ao tile (`MS_MAP_ZOOM`); baú trancado diz "elimine os inimigos".
- Arquivos além da lista: `js/core/game.js` (texto do baú trancado, vale para todo baú) e `js/local/poigame.js` (POI tomado pela matilha não ganha guarnição); `docs/features/15_*` (regra 6).
- Premissa minha: o POI limpo dos animais vira do jogador (como limpar bandidos). Sem POI secundário no tile, a matilha nasce perto do jogador. Voltar ao tile no meio da luta faz a matilha nascer inteira de novo.
- Testes antigos que já falhavam: `macro/tile.js` (?temas) e `macro/tilewar.js` (resumo do cerco); `macro/grafo.js` reprova só no tempo de geração.

## Prompt de abertura
`Leia docs/briefs/15_missoes-no-mundo-de-tiles/T3-matilha-e-limpar-poi.md e execute. Só mexa nos arquivos listados.`
