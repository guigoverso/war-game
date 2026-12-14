# Plano do mapa mundi: painel de status (feature 6)

**Leia isto primeiro.** Diz em que pé está cada etapa da migração para o mundo novo (etapa 8) e onde está o detalhe.
**Branch:** `mapa-mundi-update`. **Mecânicas (fonte da verdade):** `docs/features/5_mapa-mundi.md` (rodada 16) e `docs/features/13_etapa-8-migracao-mecanicas.md`; não repita as regras aqui, aponte para elas.
**O que já foi feito, com datas:** [`historico.md`](historico.md) (etapa 8; etapas 0 a 7 em `historico-etapas-0-4.md` e `historico-etapas-5-7.md`).

## Como usar
1. Ache a próxima linha "pendente" na tabela abaixo e abra a **ficha** dela (`fichas/`).
2. Rode **`/iniciar-feature`** com a ficha: ele gera o briefing em `docs/briefs/6_plano-mapa-mundi/` (com as paradas de aprovação) e você troca a coluna "Briefing ou ficha" para o caminho do briefing.
3. Implemente pelo briefing; ao terminar, **`/fechar-tarefa`** (atualiza a linha desta tabela); no fim da sessão, **`/encerrar-sessao`**.
4. Ao fechar uma etapa, mova o resumo dela para o `historico.md` (o painel fica curto).

## Regras de todas as sessões da etapa 8
- Tudo atrás de `?mundo=1` até a 8.13; o jogo padrão continua o mundo antigo e não pode quebrar (`node tests/smoke.js` OK em toda sessão).
- Mudou o estado salvo: +1 em `SAVE_VERSION` e passo `if(d.v<N)` em `migrateSave`. A 8.13 fecha o save e troca o padrão.
- Números novos em `js/modifiers/`, textos em `js/texts/`; **textos e avisos novos são listados e aprovados na sessão antes de criar**.
- Regra da camada `macro` ganha teste em Node (`tests/macro/`); cada etapa cria seus **cenários** em `MUNDO_SCN` e regera `cenarios-mundo.html`.
- Toda etapa termina com teste na tela pelo usuário, `docs/MAPA.md` e `docs/ESTADO.md` atualizados e commit.
- Atalhos criativos aprovados: anexar/desanexar tile (8.4, feito) e **bandidos dominam o tile (8.7)**. Os outros da rodada 16 ([PROPOSTA]) são oferecidos na sessão em que fazem sentido.

## Etapa 8: status
Estado: pendente | em andamento | feita | testada. Tamanho: P (sessão curta), M (uma sessão), G (várias).

| Etapa | Nome | Depende de | Sessão | Paralela com | Tam. | Briefing ou ficha | Estado |
|---|---|---|---|---|---|---|---|
| 8.1 | Fundação: rodada única, entrar/sair do tile, relógio, grafo salvo | - | nova | - | G | histórico | testada |
| 8.2 | Batalhões como duplicados do jogador e turno do Líder | 8.1 | nova | - | M | histórico | testada |
| 8.3 | Encontro vira batalha de verdade e morte | 8.1, 8.2 | nova | - | G | histórico | testada |
| 8.4 | Economia e cidades por tile | 8.3 | nova | - | G | histórico | testada |
| 8.5 | POIs viram sítios, torre nova, ponte e fortaleza | 8.4 | nova | - | G | histórico | testada |
| 8.6 | Caravanas | 8.4, 8.5 | nova | - | M | histórico | testada |
| 8.7 | Raids e bandidos | 8.3, 8.5, 8.6 | nova | - | G | [ficha](fichas/8.7-raids-e-bandidos.md) (briefings: `docs/briefs/14_raids-e-bandidos/`) | testada (2026-12-08) |
| 8.8 | Missões | 8.7 | nova | 8.9 | M | [ficha](fichas/8.8-missoes.md) (briefings: `docs/briefs/15_missoes-no-mundo-de-tiles/`) | testada (2026-12-09) |
| 8.9 | Rebelião e dungeons | 8.5, 8.7 | nova | 8.8 | M | [ficha](fichas/8.9-rebeliao-e-dungeons.md) (briefings: `docs/briefs/16_rebeliao-e-dungeons-no-tile/`) | testada na tela (2026-12-13) |
| 8.10 | Batalhões no Livro, fim das passagens, POIs de bandidos que mudam e mini-facções | 8.7, 8.8, 8.9 | nova | - | G | feature 17 (`docs/features/17_batalhoes-passagens-minifaccoes.md`; briefings em `docs/briefs/17_batalhoes-passagens-minifaccoes/`) | V1 entregue (2026-12-13), aguardando teste |
| 8.11 | Facções NPC no mapa e o livro | 8.6 a 8.10 | nova | - | G | [ficha](fichas/8.11-faccoes-npc-e-livro.md) | pendente |
| 8.12 | Mapas, UI e acabamento | 8.11 | nova | - | M | [ficha](fichas/8.12-mapas-ui-acabamento.md) | pendente |
| 8.13 | Salvar completo, cenários, smoke e troca do padrão | todas | nova, sozinha | - | M | [ficha](fichas/8.13-save-final-e-padrao.md) | pendente |

**Renumeração (2026-12-13):** entrou uma 8.10 nova a pedido do usuário; as antigas 8.10, 8.11 e 8.12 viraram 8.11, 8.12 e 8.13 (docs anteriores a essa data usam a numeração antiga).

Ordem: 8.7, 8.8 e 8.9 (feitas) -> **8.10 -> 8.11 -> 8.12 -> 8.13.** Etapas que mexem nos mesmos arquivos não rodam em paralelo (o porquê de cada "nova" está na ficha).

**Prompt de abertura da próxima:** a 8.10 está em discussão (`/iniciar-feature`, 2026-12-13); depois dela, `/iniciar-feature` com "Etapa 8.11 do plano do mapa mundi: leia docs/features/6_plano-mapa-mundi/README.md e a ficha fichas/8.11-faccoes-npc-e-livro.md".

## Fora da etapa 8
- **Etapas 0 a 7:** feitas ou com código pronto; detalhes e o que ficou sem teste na tela em [`historico-etapas-0-4.md`](historico-etapas-0-4.md) e [`historico-etapas-5-7.md`](historico-etapas-5-7.md).
- **Etapa 9, mar (M a G):** aluguel de navio (início 100, grátis com cidade de porto), embarque onde há trilha ao mar, arena naval, piratas. Só depois do teste 30 x 10 aprovado.
- **Etapa 10, guerra no mundo novo (G):** retomar `docs/features/3_*` e `4_*` (batalhões pela trilha até a cidade alvo, cabo de guerra, fadiga, espiões, aliados, paz). A guerra segue **pausada** até aqui.
- **Etapa 11, revisão geral (M):** percorrer todas as mecânicas (tabela em `5_mapa-mundi.md`) e calibrar números (`ECON`, `POIX`, `REB`, `FEV`, pool de ações, preço do navio).

## Pendências soltas
- **Ponte do tile com ramos** (`tcBridge`, um ramo por estrada que chega ao vão, como no mapa mundi): ficou fora da 8.5; está na ficha da 8.12.
- **Tabela de baús por POI** (proposta da rodada 16): aplicada na 8.5 como proposta; o `ESTADO.md` pedia confirmação do usuário (conferir se já foi dada; senão, recalibrar na etapa 11).
