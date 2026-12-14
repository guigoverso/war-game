'use strict';
// ---------- Modificadores: favores das mini-facções (feature 17, correção C2-9; só no mundo novo ?mundo=1) ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.

// Prazo das missões de favor que o líder Hospitaleiro dá na conversa, em rodadas (vale até a rodada em que foi dada + FAVOR_ROUNDS, como as outras
// missões de tile). Passou disso, as que sobraram somem do livro e a próxima conversa dá favores novos. Padrão: 3.
const FAVOR_ROUNDS = 3;
