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
