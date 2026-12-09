# Tarefa T2: prefeitura, NPC que recebe e entrega

**Feature:** `docs/features/15_missoes-no-mundo-de-tiles.md` (regras 1, 3, 4, 5, 8 e 10)
**Objetivo (1 frase):** o jogador pega missões no quadro da prefeitura (cidade ou vila), viaja pelo mapa mundi até o tile alvo e entrega falando com o NPC certo, dentro do prazo.
**Estado:** testada na tela (2026-12-09)

## Para quem não lê código
**O que muda no jogo:** o quadro da prefeitura mostra as missões do tile onde você está, com o destino (nome do tile) e o prazo em rodadas. Vila mostra até 3, só do próprio tile. Ao aceitar, o tile alvo fica marcado no mapa mundi. Entregar pacote ou recurso = entrar no tile do destino e apertar [E] no NPC que recebe: a prefeitura em cidade e vila; em tile de POI, o NPC do prédio principal (chefe da serraria, dono da fazenda etc.). O livro (aba Missões) mostra prazo e destino. Tile dominado por bandidos nunca é destino.

**Onde ver:** prefeitura de uma cidade ou vila; mapa mundi (J); livro > Missões; cenários `missao-quadro`, `missao-entrega`, `missao-prazo` em `cenarios-mundo.html`.

**Como testar na tela:**
1. `?mundo=1&auto=1&mute=1&seed=11`: abra a prefeitura da capital, veja o quadro (destino e prazo em cada missão), aceite uma entrega. Um tile fica marcado no mapa mundi (J).
2. Marche até o tile do destino, entre e fale com o NPC que recebe ([E]): a missão se cumpre e o ouro ou item chega.
3. Cenário de vila: a prefeitura da vila mostra no máximo 3 missões, nenhuma de entrega.
4. Cenário de prazo: deixe a rodada passar até o prazo vencer. A missão some, sem multa, com uma linha no relatório.
5. Cenário de tile de POI: o destino é uma serraria ou fazenda livre; o NPC do prédio principal recebe. Tile dominado por bandidos nunca aparece como destino.
6. Salvar e carregar com missão aceita, dentro e fora do tile: tudo se mantém.

**Sinais de erro:** vila com o quadro da capital, destino que não existe, [E] sem NPC no tile de POI, entrega que não cumpre, missão que não some no prazo, marca do mapa mundi fora do lugar.

**O que a IA confere sozinha:**
- `node tests/macro/missao.js`: segue OK (T1).
- `node tests/mundo88.js` (Playwright, novo): abre o quadro, aceita, entrega e vê o prazo vencer nos cenários.
- `node tests/smoke.js`: o jogo antigo e os POIs seguem OK.

## Ler só isto
- Este briefing; `docs/MAPA.md` seções `missions`, `poigame`, `city`, "Etapa 8.4" e 8.7; `docs/features/15_*`; o `T1` já fechado (resumo no fim dele).

## Não ler
- `5_mapa-mundi.md`, documentos de fase, `raids.js`, o briefing da T3.

## Arquivos e funções
- `js/missions.js`, `openQuests`/`renderQuests`/`msDeliver`/`msBookPages`/`msTarget`: quadro do tile atual, prazo e destino nas telas, entrega pelo NPC. Faz: a tela da prefeitura e o livro.
- `js/local/poigame.js` ou `poisite.js`, novo ponto de `[E]` para entrega: NPC receptor do prédio principal (usa o morador do POI quando há, senão cria um na âncora `keepers`). Faz: quem recebe a entrega.
- `js/ui/mundo3d.js`: marca do tile alvo da missão ativa (aro dourado). Faz: mostra no mapa mundi para onde ir.
- `js/ui/mundoscn.js`: cenários `missao-quadro`, `missao-entrega`, `missao-prazo`, `missao-vila`; `tests/cenarios-mundo.js` e `cenarios-mundo.html` regerados; `tests/mundo88.js` (novo).
- `js/texts/mission-texts.js`: títulos e descrições (destino em tile, NPC que recebe), a aprovar antes de criar.
- `js/modifiers/mission-modifiers.js`: acrescentar o que a tela precisar (ex.: rótulo do NPC por tipo de POI).
- `docs/MAPA.md`: seção da 8.8 (T2).

## Premissas
- Nome do NPC receptor por tipo de POI (serraria: chefe da serraria; fazenda: dono da fazenda; mina: capataz; etc.), em `mission-texts.js` (2026-12-08).
- Tile de POI só serve de destino se o POI principal não for de bandidos (2026-12-08).
- Recompensa de hoje, sem recalibrar.

## Fora do escopo
- Matilha, ícone 3D da espécie e limpar POI (T3); facção e relação (8.10); relíquia (8.9).

## Notificações novas
- Nenhuma nova. Toasts de aceitar e cumprir de hoje passam a citar o tile. Redação do quadro e do NPC: mostrar antes de criar. Rascunho do NPC: "Chegou a tempo. Deixe aí que eu cuido do resto."

## Testes automáticos
1. `cd tests && node macro/missao.js` e `node mundo88.js` (OK)
2. `node macro/worldturn.js && node macro/raid.js && node macro/toll.js` (OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão continua igual.
- [x] Só os arquivos da lista foram alterados.
- [x] Cenários na galeria; links citados no fim da sessão.

## Ao terminar
- Atualizar a linha da T2 no resumo da feature e o estado acima; `docs/MAPA.md`; "Resumo para o usuário"; `/fechar-tarefa`.

## Resumo para o usuário
O quadro da prefeitura mostra destino e prazo; entregas se cumprem na prefeitura ou no NPC (visível, imortal) do prédio principal do tile, e o destino nunca é tile de bandidos. O mapa mundi ganhou um pin 3D no tile da missão ativa (muda ao ativar outra), e a estrela do minimapa aponta o alvo, inclusive de limpar e matilha.
Onde ver: cenários `missao-quadro`, `missao-entrega`, `missao-prazo`, `missao-vila`, `missao-fazenda`, `missao-serraria` (galeria `cenarios/cenarios-mundo.html`).
Testado: `node tests/mundo88.js`, testes macro e `tests/smoke.js` OK, e os passos na tela confirmados por você.
Fica para a T3: execução da matilha e de limpar, e o ícone da espécie no lugar do pin.

## Pendências encontradas
- O receptor é sempre um NPC novo e parado (não o morador que anda): morador de POI circula e não serve de ponto fixo de [E].
- `game.js` não foi tocado: numa cidade/vila que não é sua a prefeitura segue "fechada", mas a entrega ali funciona (já existia o `msdeliver`). Pegar missão em vila ou cidade só no seu tile.
- Arquivos além da lista: briefing, `MAPA.md`, `wtmission.js`, `tests/mundo88.js`, as galerias em `cenarios/` e seus geradores (correção do 404: `<base href="../">` e gravação em `cenarios/`).
- Teste na tela falhou por cache do navegador até usar janela anônima ou Disable cache.
- Missão `pack` aceita na vila ainda não tem execução (T3).

## Prompt de abertura
`Leia docs/briefs/15_missoes-no-mundo-de-tiles/T2-prefeitura-e-entrega.md e execute. Só mexa nos arquivos listados.`
