# Decisões da feature 16: rebelião e dungeons no tile

| # | Data | Tarefa | Decisão | Por quê | Alternativa descartada | Como mudar |
|---|---|---|---|---|---|---|
| 1 | 2026-12-09 | T1 | Ícone da rebelião = punho erguido (Font Awesome) em círculo preenchido com a cor da facção rebelde, chamas por baixo | Pedido do usuário | Bandeira, tocha, caveira | `rebel-modifiers.js` (tamanho) e função do ícone |
| 2 | 2026-12-09 | geral | T1, T2 e T3 rodam em sequência na mesma sessão, sem worktrees | Código global compartilhado (`rounds.js`, `mundoturno.js`); o ganho da paralelização não paga a mescla | Worktrees paralelos | — |
| 3 | 2026-12-09 | T1 | A rebelião do mundo novo é um estado próprio (`STATE.wt.reb`), não reaproveita `STATE.reb`/`rebmine.js`/o cartão de política | Aqueles dependem de `WORLD.cities[id]`, só existe a cidade do tile carregado; a do grafo precisa funcionar com qualquer tile | Adaptar `rebmStart` | — |
| 4 | 2026-12-09 | T1 | Cartão do Líder é uma janela própria (`wm3RebelCard`), abre ao começar o turno do Líder e pelo botão "Rebelião" no modo Líder enquanto não escolher | O sistema de políticas é por cidade carregada | Política `rebmine` | `mundoturno.js` |
| 5 | 2026-12-09 | T1 | Gatilho: humor do tile em -4 (já existente) **ou** o caminho antigo de suprimento da cidade carregada (`rebelCity`); mais o botão criativo "Rebelar a cidade" | O humor numérico só cai por raid; o suprimento continua valendo para a cidade carregada | Só humor | `REBT`, `RAID_MOOD_MIN` |
| 6 | 2026-12-09 | T1 | Sorteio sem luta: 50% + 10 por facção apoiadora (entre 10% e 90%); reconhecer não precisa de sorteio | Mesmos números do jogo antigo (`REB.base`/`buffSup`) (revisar) | — | `REBT.pWin`, `REBT.pSup` |
| 7 | 2026-12-09 | T1 | Rebeldes do Ataque: 20 + 8 por nível + 2 por facção que apoia (sem teto de 30); vila/cidade sem nível usa 1 (revisar) | O mapa não guarda o nível da cidade fora do tile carregado | Ler `cityLvl` | `REBT.troops`, `REBT.supTroop` |
| 8 | 2026-12-09 | T1 | O tile de facção nascida ou anexada vira dono `'f<id>'` (cor e nome da facção no mapa mundi) | Ainda não há donos NPC (8.10); é o menor gancho que não quebra `wtOwnerOf` | Deixar neutro | `wm3OwnerIdx`/`wm3OwnerName` |
| 9 | 2026-12-09 | T1 | Ícone: círculo cheio com a cor `r.color` escolhida na rebelião + punho (`hand-fist`, ) creme com contorno; chamas por baixo; vale até a rebelião acabar | Pedido do usuário | — | `REBT.iconSize/iconUp/iconCircle`, `FA_GLYPH.punho` |
| 10 | 2026-12-09 | T1 | Visual dentro do tile rebelde (fumaça, corpos) fica para a T3, junto ao Ataque | Depende do tile carregado e do Ataque | Fazer já | — |
