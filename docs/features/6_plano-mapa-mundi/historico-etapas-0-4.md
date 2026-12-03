# Histórico do plano do mapa mundi: etapas 0 a 4C

Texto original do plano (`6_plano-mapa-mundi.md` até 2026-12-03), movido sem cortes. Continua em [`historico-etapas-5-7.md`](historico-etapas-5-7.md); a etapa 8 está em [`historico.md`](historico.md); o estado atual, no [`README.md`](README.md). Onde o texto diz "este arquivo", leia "o plano antigo".

## Resumo do estado (2026-12-03)
- **Feitas:** etapa 2 (camadas), 4 (tiles, vilas, cidades enormes; 4A a 4G), 4B (POIs lego, L0 a L5), 4C (batalha no tile, passos 1 a 12; ver `12_batalha-no-tile.md`).
- **Código pronto, sem teste na tela confirmado:** 0 (cenário 30 x 10), 1A, 1B (passos 1 a 3; passo 4 pendente), 1C, 3.
- **Lembrete da etapa 4 (documentar como as cidades são feitas hoje):** cumprido em `10_como-as-cidades-sao-feitas-hoje.md`.

## Princípios
- **Cada etapa deixa o jogo jogável** e termina com: `node tests/smoke.js` OK, teste na tela pelo usuário, `docs/MAPA.md` e `docs/ESTADO.md` atualizados, commit.
- **O mundo novo nasce atrás de um parâmetro de URL** (`?mundo=1`) e o jogo atual continua o padrão até a etapa 8 chegar à paridade; só então o padrão vira o mundo novo (com `SAVE_VERSION` novo e migração).
- **Números e textos novos** vão para `js/modifiers/` e `js/texts/` (categoria `map-`, `army-`...), como pede o `CLAUDE.md`.
- Tamanho relativo: **P** (uma sessão curta), **M** (uma sessão), **G** (várias sessões).

## Etapa 0: feito
Decisões das rodadas 1 a 14, cenário `?cenario=batalha` (mapa de 320, 30 inimigos x 10 soldados), `docs/MAPA.md` atualizado. **Falta** o usuário jogar o cenário e dizer se 30 x 10 está bom.

## Etapa 1: melhorias locais independentes do mapa mundi (testáveis no jogo atual e em `?cenario=batalha`)
Arquivos que não se sobrepõem entre si; uma sessão para cada (1A e 1C podem ir juntas).
- **1A. Ordem de movimento dos soldados (P).** O jogador clica num ponto do chão e os soldados vão até lá, formam em volta e atacam o que estiver ao alcance; uma tecla cancela e eles voltam a seguir o jogador.
  - Arquivos: `js/allies.js` (novo estado de ordem em `updateAlly`, destino por slot, `navMove`), `js/game.js` (tecla e clique; ponto pelo raio da câmera, `rayWorld`), marcador visual do destino, `js/modifiers/army-modifiers.js` (tecla, raio de formação, distância máxima de perseguição) e `js/texts/army-texts.js` (avisos).
  - Cuidados: coexistir com o estado `assault` (seguir o jogador), orçamento de caminhos por quadro (`NAV.budget`), ordem não salva (temporária).
  - Teste: `?cenario=batalha`, mandar os 10 soldados para o outro lado da cidade inimiga.
- **1B. Cidades em blocos e com formatos variados (G).** Hoje a cidade é um quadrado de meia-largura `half` com muitos lotes vazios.
  - Passo 0: ler `city.js` (1229 linhas) e levantar os usos de `c.half`, muro (`cityWall*`), portões (`c.gates`, `raidSidePos`), `c.walk` e `c.keepers`.
  - Forma da cidade: máscara de pegada (quadrado, L, T, cruz, oval, irregular por ruído), sempre contida na caixa `half` (que continua valendo como raio máximo, para não quebrar o resto).
  - Montagem em blocos: malha de ruas que acompanha a pegada, quarteirões preenchidos com casas coladas (menos lotes vazios), praças e prédios de serviço nos pontos certos; muro e portões seguindo a pegada.
  - Tamanhos novos (cidade de 200 de lado) são o caso principal. Teste: `?cenario=batalha`, `?cenario=pois` e partida normal; conferir moradores, nav e raid.
- **1C. Pistola inquebrável e munição em dívida (P).** Pistola sem desgaste; só a munição da pistola pode ser comprada em dívida até **-9999** (exceção ao bloqueio de `Ledger.anyDebt()` em `store.js`); morte nunca gera dívida; kit do comandante novo (pistola, munição, cura) fica para a etapa 7. Números em `economy-modifiers.js`/`army-modifiers.js`.

## Etapa 2: arquitetura em camadas, sem mudar o jogo (G; sessão própria) — FEITA em 2026-11-23 (ver `docs/MAPA.md`, seção Camadas; faltou separar os arquivos mistos da raiz de `js/`, que acontece nas etapas 5 a 8)
Objetivo: preparar o terreno. Conflita com quase tudo, então **nada em paralelo**.
1. Pastas `js/core`, `js/macro`, `js/local`, `js/ui`, mantendo scripts globais e a ordem de carga em `index.html`; regra: `macro` não usa Three.js nem DOM.
2. `WORLD` e `W` passam a ser "o mapa local ativo" (`MAP`), com alias temporário; `W` deixa de ser `const` (tamanho por tile); `scene` passa a ser trocável (cena do mapa local e cena do mapa mundi).
3. `genWorld` dividido em etapas chamáveis (relevo, rios, biomas, cidades, estradas, natureza), cada uma recebendo parâmetros.
4. Ferramenta de teste em Node para a camada `macro` (rodadas, economia, facções sem navegador).
- Pronto quando: smoke igual ao de antes, partida normal idêntica, `docs/MAPA.md` reescrito por camada.

## Etapa 3: campo do mundo e mapa local por janela (G) — CÓDIGO PRONTO em 2026-11-23, falta o teste na tela (roteiro em `docs/etapa-3-testes.md`; resumo em `docs/MAPA.md`, seção Etapa 3)
- Mundo como **função de posição** (altura, água, bioma, rios) e os 4 formatos: continentes, pangeia, arquipélagos, grande lago (`landMask` em escala de mundo).
- Gerador local recebe uma janela do campo (tile de 320 de cidade, 256 de natureza), com borda orgânica fechada por árvores e aberturas só onde há trilha para um vizinho.
- Estrada local a partir das aberturas (hash da aresta); costa, baía, ilha e rios vindos do campo.
- Cenário `?cenario=tile&...` para ver um tile qualquer e conferir continuidade com o vizinho. Atrás de `?mundo=1`.

## Etapa 4: tiles ricos, vilas e cidades maiores (G; **primeiro só especificação, depois implementação**)
**Ainda não foi discutida.** Esta etapa tem **duas fases e a segunda só começa depois da primeira aprovada pelo usuário**:
1. **Especificação (conversa e documento, sem código de jogo):** decidir tudo abaixo e escrever em `docs/features/` (um arquivo novo, ex.: `8_tiles-e-vilas.md`) e atualizar `5_mapa-mundi.md`.
2. **Implementação:** só depois da aprovação, quebrada em sessões (cidades maiores; tipos de tile; vilas; lógica do mundo de tile).

> **Andamento (2026-11-23):** especificação em `8_tiles-e-vilas.md` (tile 384, cidades enormes 5 a 7, vilas até 10%, temas de tile, POIs pousada e alojamento); plano da fase de implementação em `9_plano-implementacao-tiles.md` (sessões 4.0 a 4G).

> **Andamento (2026-11-24):** 4A a 4G **feitas** (4G = revisão após o lego; resultado em `9_plano-implementacao-tiles.md`). Falta só a conferência visual no jogo e `5_mapa-mundi.md`.

Assuntos da etapa:
- **Cidades maiores e de tamanhos variados.** Inclui o "passo 4 da 1B" (cidades de 200 de lado e calibragem, hoje raio de 36 a 45) e a relação com o tile de 320 da etapa 3. Medir tempo de geração e ajustar `CITY_FOOT`/`CITY_MULTI`.
- **Novos tipos de tile** (fazenda, mineradora, serraria e outros): quais existem, onde nascem no grafo da etapa 5, o que cada um produz/consome e como se relacionam com os POIs atuais (`POI_DEFS`).
- **Especificação do que vai dentro de cada tile:** tamanho do mapa local, o que é fixo e o que é sorteado, prédios, NPCs, recursos, bordas e aberturas, o que o jogador pode fazer ali.
- **Vilas em tiles (antigas cidades):** no sistema novo as cidades atuais passam a ser **vilas**, cada uma ocupando um tile; definir o que é "cidade" (maior, em vários tiles ou tamanho próprio) e o que muda para facções, economia, muro e raids.
- **Lógica de mundo de tile:** como um tile guarda estado (dono, produção, população, construções), o que acontece quando o jogador não está nele (simulação resumida) e como tiles se ligam (estradas, rodadas, economia por tile).

> **LEMBRETE (obrigatório antes de implementar as vilas): documentar como as cidades são feitas HOJE para replicar na vila.** Salvar em um arquivo (ex.: `docs/features/8_como-as-cidades-sao-feitas-hoje.md`) o processo atual de ponta a ponta: `genWorld` (`world.js`) -> reserva (`reserve.js`: pegada, faixa plana, montanha, água, laço de verificação) -> `cityfoot.js` (pegada, `cityHeightMap`/níveis da fase 6, `cityLot`, `cityStreetLevels`) -> `buildCity` (`city.js`: ruas, praça, serviços espalhados, casas, muro e portões, decoração) -> `carveRoad`/estradas e pontes -> serviços e NPCs; com os modificadores (`CITY_FOOT`, `RESERVE`, `CITY_MULTI`) e a regra "reservar primeiro, esculpir depois" (`docs/features/7_cidades-por-reserva.md`). A vila nova deve reproduzir isso em escala de tile.

## Etapa 4B: POIs procedurais "lego" e densidade dos tiles (G; decidida em 2026-11-24; vem **logo depois da 4F** e **antes da etapa 5**)
Os tiles da 4E ficaram vazios e cada tipo de POI tem um desenho fixo. Esta etapa troca isso por **receitas** (esqueleto com vagas + peças: âncora, apoio, terreno de trabalho, limite, circulação, enfeite, vivo), a classe de tamanho do POI (micro, pequeno, médio, grande), **micro-POIs** (só cenário, sem dono) e a densidade do tile. Especificação e passos L0 a L5 em `docs/features/11_pois-procedurais-lego.md`; protótipo da fazenda já feito (`?lego=1`). Inclui a nota do L1: POIs de estrada (taverna, pousada, alojamento, fazendas) com a frente virada para a estrada, trilha até a entrada e 30% fora dela (entreposto sempre na estrada).
- **Por que antes da etapa 5:** o grafo só escolhe tema e terreno; não depende das peças. Mas a 4G (revisão do tile: tempo de geração e contagem de POIs) só faz sentido com a densidade final, então a **4G passa a vir depois desta etapa**. A etapa 8 (POIs viram sítios) herda as receitas.
- **Pode andar em paralelo** com o protótipo da batalha (item abaixo), pois mexem em arquivos diferentes.

## Etapa 4C: núcleo da batalha no tile (protótipo; antes da etapa 7)
Os POIs de guerra por zona foram descartados (`8_tiles-e-vilas.md`, Pendente): com batalha num ponto de um mapa aberto o jogador contornaria a resistência. Nova direção em `docs/features/12_batalha-no-tile.md`: POIs/acampamentos **geradores de inimigos** com raio, **contador com reposição** (reserva total x vivos ao mesmo tempo), modos Defesa, Ataque e Choque, **batalhão em três partes** (Comandante, Elites, Comuns) e arredores de defesa (trincheira, barricadas; dependem da 4B). **Atualização (2026-11-25):** decisões 1 a 18 fechadas e ordem revisada (11 passos, com sessão e cenário de teste por passo, galeria `cenarios-batalha.html`; o 11 é o recrutamento com limites por rodada: cidade 50, vila 15) em `12_batalha-no-tile.md`, seções 4B e 5; entra também a IA dos atiradores (cobertura e carregador). Ordem original: protótipo do núcleo no `?cenario=batalha` (pode ser em paralelo com a 4B) -> Defesa -> Ataque -> **especificação fechada e batalhão no estado** (obrigatórios **antes da etapa 7**, que define batalhões e ações) -> Choque -> arredores -> integração com o tile e a etapa 10.

