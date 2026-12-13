'use strict';
// ---------- Modificadores: rebelião no mundo novo (?mundo=1; etapa 8.9, js/macro/wtrebel.js). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.
// O humor que dispara a rebelião é RAID_MOOD_MIN (raid-modifiers.js); a capital nunca chega lá.
const REBT = {
  // Rodadas de folga entre o fim de uma rebelião e o começo de outra. Padrão: 2
  cool: 2,
  // Rodadas em que uma cidade retomada não se rebela de novo. Padrão: 5
  noReb: 5,
  // Rebeldes no Ataque: [base, por nível da cidade] mais REBT.supTroop por facção que os apoia (sem teto de 30). Padrão: [30, 8] e 2
  troops: [30, 8],
  supTroop: 2,
  // Chance de uma facção apoiar os rebeldes, pela relação dela com você (guerra, inimiga, desfavorável, neutra, favorável, aliada). Padrão: 0.8, 0.4, 0.3, 0.2, 0, 0
  sup: { war: 0.8, enemy: 0.4, unfav: 0.3, neutral: 0.2, fav: 0, ally: 0 },
  // Chance de uma facção que apoiou os rebeldes anexar a cidade perdida (senão nasce uma facção nova). Padrão: 0.6
  annex: 0.6,
  // Humor das outras cidades suas ao reconhecer a independência (cai tanto), humor da cidade retomada e relação com a facção nova. Padrão: 1, -1, 8
  upsetOthers: 1,
  moodAfterWin: -1,
  relNew: 8,
  // Relação inicial da facção nascida quando você NÃO reconheceu: ninguém foi ao tile (neutra) ou você lutou e perdeu (desfavorável; a escala vai de 0 a 10). Padrão: 0 e 2
  relNobody: 0,
  relLost: 2,
  // Máximo de facções no mundo (você incluída). Padrão: 8
  maxFacs: 8,
  // Ícone do punho no mapa mundi: tamanho e altura sobre o tile, e o tamanho do círculo (fração do quadro). Padrão: 7, 15 e 0.42
  iconSize: 7,
  iconUp: 15,
  iconCircle: 0.42,
  // Ataque à cidade rebelde: a luta começa quando o comandante chega a esta distância (em blocos) da borda da cidade. Padrão: 6
  enter: 6,
  // Os reforços rebeldes saem de 3 pontos DENTRO da cidade, a esta fração da meia-largura dela (mínimo e máximo em blocos). Padrão: 0.4, 20 e 55
  satFrac: 0.4,
  satMin: 20,
  satMax: 55,
  // Ataque à cidade rebelde: se o jogador está a esta distância (blocos) além do anel de entrada e um soldado seu ficou a mais de BATTLE_MOD.teleFar dele, o soldado é levado para perto. Padrão: 12
  teleMargin: 12,
  // Tipos dos soldados rebeldes e o peso de cada um (todos vestem a cor da facção rebelde). Padrão: soldier 85, brute 15
  types: [['soldier', 85], ['brute', 15]]
};
