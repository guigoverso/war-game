# Tarefa T2: raids, saque, humor e aviso

**Feature:** `docs/features/14_raids-e-bandidos.md` (regras 5 a 10 e 12, atalho "invocar raid")
**Objetivo (1 frase):** raids de 20 a 50 bandidos nascem, chegam, saqueiam ou tomam o alvo, e o jogador é avisado uma vez, com botão para ver o local.
**Estado:** testada na tela (2026-12-03)

## Para quem não lê código
**O que muda no jogo:** um bando solto que chega a uma cidade ou vila vira raid; a política "Raid de bandidos" e o modo criativo também geram raids (20 a 50 bandidos a 3 a 5 tiles do alvo). Eles chegam em 3 a 5 ações e ficam 2 a 3 ações. Se você não defende, a cidade é saqueada: perde de 15% a 30% do ouro e dos recursos do armazém (nada se o ouro é 0 ou negativo), o humor cai e ela fica em chamas por 2 rodadas. Vila e tile passam aos bandidos. Caravana segue a emboscada atual. Com batalhão seu parado no alvo é Defesa; encontro fora do alvo é Choque; chegar quando já saqueiam é Ataque. Fugir da Defesa (sair do raio) dá a vitória ao bando. Você vê um aviso único "Bandidos atacam {lugar}!", com botão que leva a câmera ao local.

**Onde ver:** `?mundo=1&auto=1&mute=1&seed=11`; cenários `raid-a-caminho`, `raid-saque`, `raid-defesa`; no criativo, menu do tile > "Invocar raid".

**Como testar na tela:**
1. Cenário "raid a caminho": um bando de 20 a 50 vem rumo à capital. A cada ação ele dá um passo; ao chegar fica de 2 a 3 ações. O aviso aparece uma vez, com o botão; as ações seguintes não repetem o aviso.
2. Deixe o saque acontecer (sem batalhão): o ouro cai de 15% a 30%, o humor cai 2 níveis, a cidade fica em chamas por 2 rodadas e o relatório traz "{cidade} foi saqueada. O povo ainda apaga as chamas e conta o que sumiu."
3. Refaça com batalhão parado na cidade: o bando chega, a Defesa começa. Vença: sem perdas, humor +1. Refaça e fuja saindo do raio: a raid vence, humor -1.
4. Raid contra uma vila sua: ao concluir, a vila vira dos bandidos ("{vila} caiu. As bandeiras dos bandidos são erguidas na praça.") sem mudar humor. Com ouro 0 ou negativo, o saque não retira nada.
5. Capital com humor -3: segue sem rebelar. Outra cidade em -3 saqueada vai a Rebelião (-4).

**Sinais de erro:** aviso repetido a cada ação, ouro indo abaixo de zero por saque, raid sem fim, tile tomado sem texto, cidade NPC perdendo ouro, humor passando de -4, queda de desempenho.

**O que a IA confere sozinha:**
- `node tests/macro/raid.js` (parte de raids): tamanho 20 a 50, chegada 3 a 5, permanência 2 a 3, perda de 15% a 30% (nunca com ouro <= 0), tabela de humor, limites -4 e capital -3, vila e tile mudando de dono, aviso único por ataque.
- `node tests/macro/worldturn.js`, `caravana.js`, `toll.js`, `tileecon.js`: o resto não quebrou.
- `node tests/smoke.js`: o jogo abre sem erro.

## Ler só isto
- Este briefing; `docs/MAPA.md` seções "Etapa 8.6" e a da T1; `docs/features/14_*`, regras 5 a 12.
- `policies.js`, só o gatilho da política "Raid de bandidos".

## Não ler
- `5_mapa-mundi.md`, documentos de fase inteiros, `raids.js` (mundo antigo: não mexer).

## Arquivos e funções
- `js/macro/wtraid.js`: criar raid, chegada e permanência, saque, tomada, humor, aviso único. Faz: toda a vida de uma raid.
- `js/macro/worldturn.js`, `wtNpcStep`/`wtSetEnc`/`wtBattleEnd`: bando que chega a cidade ou vila vira raid; Defesa com fuga = raid vence. Faz: passo e fim dos encontros.
- `js/policies.js`: gatilho da política de raid cria a raid no mundo novo (só com `?mundo=1`). Faz: política de raid.
- `js/macro/econ.js`/`rounds.js`, `joyShift`: queda e subida de humor (escala -4 a 1; capital para em -3). Faz: humor da cidade.
- `js/macro/wtcaravan.js`, `wtCaravanAlerts`: o aviso único passa a servir também a cidade, vila e tile. Faz: aviso de ataque.
- `js/modifiers/raid-modifiers.js`: `RAID_SIZE` [20,50], `RAID_ARRIVE` [3,5], `RAID_STAY` [2,3], `RAID_LOSS` [0.15,0.30], `RAID_MOOD` (tabela de humor), `RAID_CHANCE_ROUND` (0,35), `RAID_BURN_ROUNDS` (2). Controla: tamanho, tempo e dano das raids.
- `js/texts/raid-texts.js` (novo, `<script>` no `index.html`): textos aprovados na feature (saque, vila tomada, tile tomado, aviso).
- `js/ui/mundoturno.js`/`mundo3d.js`: aviso com botão, chamas, menu "Invocar raid". Faz: o que você vê.
- `js/state.js`/`js/save.js`: `SAVE_VERSION` 32 e `migrateSave` (raids, chamas por tile). Faz: salvar e carregar.
- `js/ui/mundoscn.js`: cenários `raid-*`. `tests/macro/raid.js`.

## Premissas
- Humor: com batalhão tentando defender (inclui fuga) -1; sem -2; vencer Defesa +1; Choque, vila, tile e caravana 0 (2026-12-03). Cidade/vila NPC só com chamas.
- Raid vem de bando solto na cidade/vila (com a força que tem), da política, ou do criativo.

## Fora do escopo
- Limpar tile e POI de saída (T3); missões, rebelião em si, facções NPC; `raids.js`.

## Notificações novas
- Aviso "Bandidos atacam {lugar}!" (aprovado), uma vez por ataque, com botão. Demais textos são linhas do relatório da rodada (aprovadas na feature); nada mais novo.

## Testes automáticos
1. `node tests/macro/raid.js` (todos OK)
2. `cd tests && node macro/worldturn.js && node macro/caravana.js && node macro/toll.js && node macro/tileecon.js` (OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão continua igual.
- [x] Só os arquivos da lista foram alterados; `SAVE_VERSION` 32 com `migrateSave`.

## Ao terminar
- Atualizar resumo da feature e estado; `docs/MAPA.md`; resumo para o usuário; `/fechar-tarefa`.

## Resumo para o usuário
Raids de 20 a 50 nascem (bando solto, política, sorteio por rodada, criativo), chegam em 3 a 5 ações, sitiam 2 a 3 e saqueiam (15% a 30% do ouro e do armazém, humor, chamas por 2 rodadas) ou tomam vila e tile. Aviso único com botão. Cenários: `raid-a-caminho`, `raid-saque`, `raid-defesa` em `cenarios-mundo.html`.

## Pendências encontradas
- A fuga da Defesa em campo ainda cai em `tbLose` (`local/tilebattle.js`, fora da lista): ligar `wtBattleEnd(G,false,baixas,form,true)` na T3.
- Humor numérico (`wtMood`) ainda não chega ao `ec(c).mood` da cidade do mapa local carregado.
- Fora da lista, mexi em `state.js`/`save.js` (já previstos), `policies.js`, `worldturn.js`, `wtcaravan.js` (`wtFightTiles`) e `macro/econ.js`.

## Prompt de abertura
`Leia docs/briefs/14_raids-e-bandidos/T2-raids-saque-humor-aviso.md e execute. Só mexa nos arquivos listados.`
