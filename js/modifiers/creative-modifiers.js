// Modo criativo (pausa, aba Geral): "Matar com um tiro". Dano que o tiro do jogador causa em inimigos quando a opção (G.oneShot) está ligada.
// Padrão: 1e6 (mata qualquer um; a blindagem de guerra ainda segura). Só vale no modo criativo; não afeta o dano recebido.
const ONE_SHOT_DMG = 1e6;
// Dano final do tiro do jogador contra um inimigo (G.oneShot só liga no criativo).
const oneShotDmg = dmg => (G.creative && G.oneShot) ? Math.max(dmg, ONE_SHOT_DMG) : dmg;
