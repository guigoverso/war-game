# Histórico do plano do mapa mundi: etapas 5 a 7

Texto original do plano (`6_plano-mapa-mundi.md` até 2026-12-03), movido sem cortes. Começa em [`historico-etapas-0-4.md`](historico-etapas-0-4.md); a etapa 8 está em [`historico.md`](historico.md); o estado atual, no [`README.md`](README.md).

## Resumo do estado (2026-12-03)
- **Código pronto, sem teste na tela confirmado à parte:** 5 (grafo), 6 (mapa mundi 3D), 6A (nomes dos tiles), 7 (turno no mapa mundi). Foram exercitadas nos testes da etapa 8.

## Etapa 5: camada macro, o grafo (M a G) — CÓDIGO PRONTO em 2026-11-26 (`js/macro/graph.js`, teste `tests/macro/grafo.js`; decisões na rodada 15 de `5_mapa-mundi.md`; faltam salvar no `STATE`, ligar ao mapa local e a conferência visual)
- Pontos com distância mínima (~256 a 300), vizinhança por triangulação, trilhas, **cidades**, **estradas** (e tiles de ponte onde a estrada cruza água), classificação dos tiles (terreno x água x papel), conectividade garantida.
- **Tema de cada tile (acrescentado em 2026-11-24, a pedido do usuário: fazenda em montanha não faz sentido):** o grafo passa a atribuir o tema (`TILE_THEMES`) por **adequação ao terreno** (`tileFit`, `macro/tile.js`; tabela `TILE_THEME_BIOMES`), respeitando a proporção do mundo (`TILE_THEME_WEIGHT`, `?temas=N`, rodada 6 de `8_tiles-e-vilas.md`: 5 a 7 cidades, 7 a 9 vilas, ~10 de recurso, 2 a 3 fortalezas, 2 a 3 pontes, 1 a 2 ruínas); ponte onde a estrada cruza água estreita; fortaleza em gargalo e entre territórios; tile sem tema (passagem) fora das rotas de caravana. Hoje (`tileThemeFor`) o tema sai de um sorteio por semente que ignora o terreno.
  **(Decidido em 2026-11-26: limite 0,5; o mundo tem no mínimo 1 tile de cada tema, forçado no de maior adequação; vizinho do mesmo tema perde peso, não é proibido; distância mínima 384.)** **A decidir ANTES da etapa 5 (o usuário aprovou definir a regra antes e calibrar durante):** (1) limite mínimo de adequação ao terreno para um tema valer; (2) o que fazer quando o mundo não tem tile bom para um tema (ex.: sem floresta para serraria): tema não nasce, nasce com adequação menor ou troca por outro?; (3) se o mesmo tema pode se repetir em tiles vizinhos. Números (pesos, limites) ficam em `map-modifiers.js` e se calibram com o grafo pronto.
- Mar: tiles de mar entre ilhas; **ilha inicial** conferida e, se pequena, a cidade inicial vira **porto**.
- Estrutura salva do grafo (rascunho do `SAVE_VERSION`), testes em Node.

## Etapa 6: mapa mundi em 3D (G) — CÓDIGO PRONTO em 2026-11-26 (`js/ui/mundo3d.js`; abre com J ou `?cenario=mundo3d`; falta o usuário olhar na tela; ver `docs/MAPA.md`)
- (Feito em 2026-11-26, com várias rodadas de ajuste visual do usuário: ilha limpa em degraus, linhas translúcidas, placa sob o modelo, dia e noite, ondas, câmera livre, herói que anda; **tiles de ponte** passaram a nascer no meio do vão de água, no grafo, e o formato continentes sorteia de 2 a 5 massas.)
- Diorama em voxels (terreno em colunas, penhascos laterais, mar, estrada clara, trilha tracejada), modelos por tipo de tile, bonecos (batalhão com cor da facção), câmera inclinada com giro e zoom limitados, clique por raio, prévia do caminho com o custo em ações.
- Só visual e seleção; sem atores ainda. Abre pelo livro/atalho e sai para o mapa local.

## Etapa 6A: gerador de nomes dos tiles — CÓDIGO PRONTO em 2026-11-26 (`js/macro/tilename.js`, `TILE_NAME`, `TXT_NAME_*`, teste `tests/macro/nomes.js`; rótulo e painel do mapa mundi 3D já usam; falta só o usuário olhar na tela) (P; pedido do usuário em 2026-11-26; depois do mapa mundi 3D e antes da etapa 7)
Hoje o rótulo do tile é só o tema ("Fazenda", "Fortaleza"). Passa a ter um **nome próprio**, por exemplo "Fazenda de Santa Maria", "Mina do Corvo", "Serraria do Pinhal", "Ponte do Rio Fundo".
- **Determinístico:** o nome sai da semente do mundo e do id do tile (`RNG` já usado em `graph.js`), então não vai para o save e a mesma semente dá os mesmos nomes; a etapa 8 só grava o nome se o jogador puder renomear.
- **Usa o terreno** (decidido: sim): bioma dominante, costa, altura e água do tile (`n.terr`, `n.costa`, `n.agua` do grafo). Ex.: serraria em floresta -> "do Pinhal/Bosque/Carvalhal"; mina em rocha -> "da Pedra/Serra/Rochedo"; vila de costa -> "do Porto/Cais/Maré"; ponte sobre vão -> "do Vão/Estreito"; deserto -> "da Areia/Oásis"; neve -> "do Gelo/Neve".
- **Padrão por tema** (listas em `js/texts/map-texts.js`, constantes com comentário; nada de string solta na lógica): cidade e vila = nome próprio (santo, sobrenome, sufixo de lugar: "Vila Trovão", "São Jorge do Vale"); recursos = "<Tema> <preposição> <nome do terreno ou santo/família>"; fortaleza = "Forte <nome>"; ruínas = "Ruínas de <nome>"; passagem = "Passo do <acidente>". Nunca repetir nome no mesmo mundo (reroll por tentativa).
- **Onde aparece:** rótulo no mapa mundi 3D (`wm3Label`), painel do tile (`txtWm3Info`), resumo da rodada no livro e, mais tarde, no cabeçalho do mapa local. Integra com os nomes de cidade já existentes (`c.name` das cidades do jogo atual) na etapa 8.
- **Função:** `tileName(G, n)` na camada macro (`js/macro/`, sem Three.js/DOM) + teste em Node (`tests/macro/`: determinismo, unicidade, todos os temas e biomas cobertos).
- **Custo:** uma sessão curta, só texto e uma função; nenhum risco de regressão.

| Passo | Sessão | Por quê |
|---|---|---|
| 6A (gerador de nomes) | **Nova**, com contexto limpo | Só precisa do repositório e deste doc; não depende do que foi lido no mapa mundi 3D. |

> **Pendência da ponte (pedido do usuário, 2026-11-26; fica para depois, junto da etapa 8 / POIs viram sítios):** no mapa mundi 3D a ponte do tile é **reta, com arcos nas pontas** (`wm3BridgeBuild`; as bifurcações foram descartadas por ficarem quebradas). O **tile local** de ponte (`tcBridge`, `tilecompose.js`) ainda tem uma ponte simples: deve ganhar o mesmo modelo com ramos, um por abertura/estrada que chega ao vão.

## Etapa 7: batalhões, ações e turno alternado (G) — CÓDIGO PRONTO em 2026-11-26 (`js/macro/worldturn.js`, `js/ui/mundoturno.js`, teste `tests/macro/worldturn.js`; falta ligar a batalha real no tile e as rodadas do jogo; ver `docs/ESTADO.md`)
- Pool de **ações** por rodada (cresce com o nível da facção), custo por terreno, **até 3 batalhões**, **comandante único** que troca de batalhão de graça, criação de batalhões no **turno do Líder** (primeiro grátis, depois guarnição cheia, com doação de soldados em cidade), morte (perde soldados, ouro, munição; nunca dívida), kit do comandante.
- **Turno alternado:** jogador age -> NPCs dão **um passo** -> ...; atores com ficha comum; encontro no mesmo tile = batalha (sempre jogada para o jogador; por número entre NPCs); **resumo no livro**.
- Layouts de batalha: campo, defesa da cidade, invasão da cidade (reaproveitar a invasão antiga). Tamanho do exército de raid vem do teste 30 x 10.

## Como as sessões eram conduzidas (texto original)
- Uma sessão nova por etapa (a 2 e a 8 em várias), todas na branch `mapa-mundi-update`, com `git pull` no início e `/encerrar-sessao` no fim.
- Prompt de abertura sugerido: "Leia docs/ESTADO.md, docs/features/5_mapa-mundi.md e docs/features/6_plano-mapa-mundi.md e comece a etapa N".
- O `docs/ESTADO.md` precisa citar a branch `mapa-mundi-update`, a guerra pausada e a etapa atual.
