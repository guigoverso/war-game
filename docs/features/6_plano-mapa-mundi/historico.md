# Histórico do plano do mapa mundi: etapa 8

O que já foi feito na etapa 8, em ordem e com datas (resumo; o texto original completo do plano está no git: `git show 43fc1f1:docs/features/6_plano-mapa-mundi.md`). O estado atual fica no [`README.md`](README.md); as etapas 0 a 7 estão em [`historico-etapas-0-4.md`](historico-etapas-0-4.md) e [`historico-etapas-5-7.md`](historico-etapas-5-7.md). Detalhe técnico de cada etapa: `docs/MAPA.md`, seção "Etapa 8.N".

## 8.0 Planejamento (sessões 0, 0A e 0B; 2026-11-26)
Levantamento validado em `docs/features/13_etapa-8-migracao-mecanicas.md` (seções A a G, com as notas do usuário) e decisões resumidas na rodada 16 de `5_mapa-mundi.md`. Ordem final 8.1 a 8.12 com tabela de sessões (hoje no `README.md`).

## 8.1 Fundação (G) — doc 13: A1, A3, A4 (parte), E6
**Pedido:** `endRound` e `wtEnd` viram um só fim de rodada (o turno do Comandante passa a ser o turno no mapa mundi; rodada 0 com pool de 4 ações e sem declarar guerra). Grafo, `STATE.wt` e `STATE.bat` salvos; salvar em marcha e dentro do tile. Entrar no tile (botão direito, 1 ação; nasce na estrada de onde veio; sair grátis; tela de carregamento). Relógio único (4 de movimento = 1 parte do dia). Arquivos: `rounds.js`, `save.js`, `state.js`, `worldturn.js`, `mapwin.js`, `mundo3d.js`, `mundoturno.js`.
- **2026-11-26:** código pronto. Limites na época: economia do `endRound` ainda das cidades do mapa carregado (resolvido na 8.4); tile sem cidade sem escritório (8.2); cidade de todo tile nascia sua (8.4).
- **2026-11-27:** ajustes após o 1º teste do usuário.
- **2026-12-03:** testada na tela (confirmado pelo usuário).

## 8.2 Batalhões como duplicados do jogador e turno do Líder (M) — A2, C7, E2, E3
**Pedido:** batalhão = boneco do jogador (só os soldados variam), limite por facção 1/2/3; criar no turno do Líder (1 ponto + 1.000 de ouro, nasce com 10; 1º grátis; sem nenhum, um grátis com 0); doar/dividir em cidade ou vila; recrutamento e mercenário entram no batalhão presente (cidade 25, vila 15, neutro 5; teto 50); mapa mundi em modo Líder no escritório (ver, criar, doar; sem mover). Arquivos: `battalion.js`, `worldturn.js`, `office.js`, `mundoturno.js`, recrutamento.
- **2026-11-27:** código pronto. Limites: soldados do batalhão ainda não apareciam no tile (8.3/8.4); mapa na mesa fica para a 8.11; kit em `b.mun`.
- **2026-12-03:** testada na tela (confirmado pelo usuário).

## 8.3 Encontro vira batalha de verdade e morte (G) — C5, C6, A5
**Pedido:** o encontro abre a batalha real no tile (Choque, Defesa sem fuga, Ataque sem fuga); batalhões somados, baixas divididas; ao vencer continua no tile; "Resolver por número" só no criativo. Morte em três formas + tela de morte narrativa; troca de batalhão ou fim do turno. Arquivos: `battle.js`, `worldturn.js`, `tilewar.js`, `game.js`, `mundoturno.js`.
- **2026-11-27:** código pronto, ajustes do teste e textos da morte aprovados. Limites: NPC contra NPC só por número; dono do tile e baú ao vencer (8.7); fadiga/cerco no fim da batalha real.
- **2026-12-03:** testada na tela (confirmado pelo usuário).

## 8.4 Economia e cidades por tile (G) — B1, B2, B3, B6, D6
**Pedido:** ouro geral único, armazém único da facção (24 slots, pilha 99), renda por tipo de tile no `endRound`, POI deixa de render; vila rank 1 a 3 (armazém no 2+), independência de vila distante; humor/rebelião só nas cidades; nível da facção define ações e batalhões; suprimento ao entrar em cidade/vila sua; ficha da cidade por tile. Atalho criativo anexar/desanexar tile. Arquivos: `econ.js`, `warehouse.js`, `tilestate.js`, `graph.js`, `city.js`, `book.js`.
- **2026-11-27:** código pronto e ajustes pós-teste. Limites: cidade sua fora do mapa carregado rende plano; sem donos NPC (8.10); pool de ações no código 3/4/5/6/8.
- **2026-12-03:** testada na tela (confirmado pelo usuário).

## 8.5 POIs viram sítios, torre nova, ponte e fortaleza (G) — D1, D2, D3, D4, G7, E4
**Pedido:** dono por POI, POI principal define o dono do tile; baú de recompensa por tipo; loja de POI volta na rodada seguinte; santuário por dízimo; Entreposto e Taverna com Comprar/Vender. Torre nova (3 usos por rodada, tile + vizinhos, 50% de falha). Pedágio em ponte e fortaleza (neutro 100, outra facção 150 x relação, bandidos 500) com popup. Arquivos: `pois*.js`, `poigame.js`, `poilego*.js`, `tilecompose.js`, `svcshop.js`, `worldturn.js`, `poi-modifiers.js`.
- **2026-11-27:** código pronto e ajustes pós-teste. **Ficou de fora:** `tcBridge` com ramos (ver README, pendências; vai para a 8.11), portal da dungeon (8.9), marca de dungeon no minimapa/Mapa M (8.11).
- **2026-12-03:** testada na tela (confirmado pelo usuário).

## 8.6 Caravanas (M) — C1
**Pedido:** caravana como ator do grafo, criada no modo Líder (1 ponto, marca a rota), 1 por cidade; supre as cidades da rota; emboscada com 2 ações para saquear; aparece na estrada ao entrar no tile; não paga pedágio. Arquivos: `caravans.js`, `worldturn.js`, `mundo3d.js`/`mundoturno.js`.
- **2026-12-02:** código pronto. Limites: NPC sem caravana de verdade nem comércio (8.10); suprimento só para a cidade do mapa carregado.
- **2026-12-03:** ajustes (ícone de batalha, aviso de ataque, carroça com guardas caídos, botão Enviar com custo), textos aprovados (inclusive o do custo) e ícones Font Awesome. Testada na tela (confirmado pelo usuário).

## 8.7 Raids e bandidos (G) — feature 14
- **2026-12-03:** T1 (bandos soltos com alvo, tiles dominados) e T2 (raids com saque, humor, chamas e aviso único); briefings em `docs/briefs/14_raids-e-bandidos/`.
- **2026-12-08:** T3 (retomar o tile vencendo o Ataque no prédio principal, POI de saída automático, "{tile} foi reconquistado.", cenários 34 a 36). Reforços lentos/presos corrigidos em `battle.js` (`foeFar`). Testada na tela pelo usuário. Pendência: `mundo83 invasao` falha em "vencer conquista o POI principal" (já falhava antes).

## 8.8 Missões (M) — feature 15
- **2026-12-08:** T1 (quadro por tile, prazo em rodadas, destino em tile, `SAVE_VERSION` 33). Testada.
- **2026-12-09:** T2 (prefeitura de cidade e vila, NPC que recebe no POI, entrega, pin do tile alvo) e T3 (matilha com ícone 3D da espécie só da missão ativa, animais tomam um POI secundário com baú e o jogador limpa; limpar POI de bandidos cumpre ao retomar o tile, ou o jogo toma um em silêncio; "Ver no mapa" do livro leva a câmera ao tile). Testada na tela pelo usuário. Briefings em `docs/briefs/15_missoes-no-mundo-de-tiles/`.

## 8.9 Rebelião e dungeons (M) — feature 16
- **2026-12-09:** T1 (rebelião por tile: gatilho humor -4, cartão do Líder, Ataque no tile, facção nova ou anexada, ícone do punho erguido em círculo na cor dos rebeldes), T2 (portal da dungeon no tile marcado pela torre, entrar sem ação, sem fim de turno dentro, marcas no minimapa e no Mapa M) e T3 (Ataque, `SAVE_VERSION` 34, cenários 50 a 54, `mundo89.js`). Briefings em `docs/briefs/16_rebeliao-e-dungeons-no-tile/`. Depois do teste, 6 listas de correção (T4 a T12) e **testada na tela em 2026-12-13**. Fica para a 8.10 a rebelião de cidade NPC (precisa de donos NPC de tile) e para a 8.11 a cidade vizinha além da borda.

## Pendência herdada da etapa 6 (2026-11-26)
No mapa mundi 3D a ponte é reta, com arcos nas pontas (`wm3BridgeBuild`; as bifurcações foram descartadas). O tile local de ponte (`tcBridge`, `tilecompose.js`) ainda tem ponte simples e deve ganhar o mesmo modelo com ramos, um por estrada que chega ao vão. Foi prevista para a 8.5, ficou de fora e agora está na ficha da 8.11.
