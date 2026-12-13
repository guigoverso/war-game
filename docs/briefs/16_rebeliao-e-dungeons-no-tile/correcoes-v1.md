# Correções da V1 (lista do usuário, 2026-12-09)

Regras: cada tarefa roda em sessão nova; registrar decisões em `decisoes.md`; fechar com `/fechar-tarefa`; não mexer em arquivos de outra tarefa. Textos: só os listados; o que não foi pedido fica silencioso.

## Lista do usuário
1. O cartão de rebelião aparece sozinho ao começar o turno do Líder; deve aparecer no Livro, como os outros.
2. A cidade rebelde tem dois ícones; deixar só o punho com o fundo da cor, centralizado no tile.
3. O raio onde os soldados do jogador aparecem é grande; reduzir para perto da cidade.
4. Aparece "... defenda a posição", sem sentido no contexto.
5. A mensagem de vitória não faz sentido.
6. Soldados rebeldes com as cores da facção rebelde e variedade de inimigos (se já estiver planejado para a 8.10, ignorar).
7. Ao reconhecer a facção, o ícone de fogo continua.
8. Clicar em "sair do tile" perde a rebelião.
9. Bandeira vermelha no centro, dentro da decoração; a cor não faz sentido.
10. Guardas do jogador parados na cidade: mortos no chão ou retirados.
11. Soldados vermelhos no chão com a facção do jogador azul.
12. Bandeiras vermelhas perto da cidade; se surgirem, que seja de dentro da cidade.
13. Depois de vencer, o indicador da batalha não sai e os soldados não vão embora.
14. No sorteio a rebelião não vence sozinha: sem batalhão enviado, os rebeldes vencem.
15. Ao reconquistar, o tile não volta para a cor do jogador.
16. O portal mostra a recompensa; quero só "[E] entrar".
17. Não pode sair do tile enquanto estiver na dungeon.
18. Sem mensagem depois que o portal se desfaz.
19. O marcador de dungeon no Mapa M está grande demais.

## Tarefas
| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T4 Fluxo da rebelião (Livro, ícone, sorteio, reconhecer, sair do tile) | 1, 2, 7, 8, 14 | Sonnet | médio | sim, com T6 |
| T5 Batalha e visual do tile rebelde | 3, 4, 5, 6, 9, 10, 11, 12, 13, 15 | Opus | alto | não: depois da T4 (mesmos arquivos de tile/rebelião) |
| T6 Dungeon | 16, 17, 18, 19 | Sonnet | médio | sim, com T4 (arquivos disjuntos; worktree próprio) |

Arquivos: T4 `macro/wtrebel.js`, `ui/mundoturno.js`, `texts/rebel-texts.js`, `macro/wtraid.js` (saída do tile). T5 `local/tilebattle.js`, `rebellion.js`, `battle.js`, `ui/mundoscn.js`. T6 `local/dungeon.js`, `core/game.js`, `local/poisite.js`, `texts/dungeon-texts.js`, `rounds.js` (só o guarda da dungeon).

# Segunda lista do usuário (2026-12-09, depois de testar a V1 corrigida)
1. Não apareceu a notificação no canto da tela de nova política (cartão da rebelião).
2. Depois de decidir, não dá para rever o cartão.
3. Perto da borda do anel da cidade com o exército ainda não chegado: teleportá-lo.
4. As bandeiras verdes são pontos de surgimento dos rebeldes? Se sim, tirar o marcador delas no mapa.
5. Tirar a bandeira do centro da praça.
6. Por que uma cidade "sem facção" está em rebelião? Não era para ela ser do jogador?

| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T7 Cartão da rebelião: aviso no canto, rever o cartão, dono/rótulo da cidade | 1, 2, 6 | Sonnet | médio | sim, com T8 |
| T8 Ataque: teleportar o exército, marcadores de surgimento, bandeira da praça | 3, 4, 5 | Sonnet | alto | sim, com T7 (worktree) |

# Terceira lista do usuário (2026-12-09)
1. A cidade rebelde aparece como "Facção Azul" em vez da facção do jogador (se for implementação futura, ignorar).
2. Ao vencer a rebelião, as cidades somem da aba Cidades do Livro.
3. Ao morrer na rebelião, a mensagem não condiz com o contexto.
4. Rebelião vitoriosa depois de o jogador morrer: a cidade aparece como "Facção extinta" e com as cores do jogador (se for implementação futura, ignorar).

| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T9 Rótulos de dono, aba Cidades e mensagem de morte (feito, ver decisoes.md T9-1 a T9-4) | 1, 2, 3, 4 | Sonnet | alto | não (única) |

# Quarta lista do usuário (2026-12-09)
1. A facção nascida sem o jogador ter enviado soldados nasce "favorável"; só deve nascer favorável quando o jogador reconhece a independência.
2. Configuração no modo criativo para o jogador matar inimigos com um tiro só.

| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T10 Relação inicial da facção rebelde e "um tiro" no criativo | 1, 2 | Sonnet | médio | não (única) |

# Quinta lista do usuário (2026-12-09): o problema das cidades continua
1. Aba Cidades do Livro: a cidade reconquistada NÃO aparece depois de vencer a rebelião.
2. Aba Cidades do Livro: ao PERDER a rebelião somem TODAS as cidades.
3. Depois de morrer na luta da rebelião e começar um novo turno, o batalhão desapareceu; nesse ponto a rebelião já devia ter acabado e a nova facção estar formada.

| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T11 Cidades no Livro, fim da rebelião após a morte e batalhão (reproduzir de ponta a ponta) | 1, 2, 3 | Opus | alto | não (única) |

# Sexta lista do usuário (2026-12-13): decisões
1. Batalhão de resgate confirmado, mas com 1 soldado (o próprio jogador). Quando todos os batalhões morrem o turno do Comandante termina; o novo batalhão só é criado no próximo turno.
2. Item 15 (cor do tile) não foi visto: encerrado.
3. O batalhão que renasce estava com 0 soldados; o jogador conta como soldado, então o mínimo é 1.

| Tarefa | Itens | Modelo | Effort | Paralelo |
|---|---|---|---|---|
| T12 Batalhão de resgate com 1 soldado, criado no próximo turno | 1, 3 | Sonnet | médio | não (única) |
