'use strict';
// ---------- Modificadores: ícones (fonte Font Awesome, assets/fa/fa-solid-900.woff2, família "FA Pro" declarada no <style> do index.html) ----------
// FA_GLYPH liga um nome ao caractere da fonte (códigos do Font Awesome: fontawesome.com/icons). Troque o código para mudar o ícone em todo o jogo.
// faI(nome) devolve o HTML do ícone (cabe em texto de interface); FA_FONT é a fonte para desenhar em canvas (mapa mundi 3D).
// Hoje só a etapa 8.6 usa: espadas (batalha no tile), caveira (ataque/saque), carroça (caravana), escudo (guardas); a 8.9 acrescenta punho (rebelião).
const FA_GLYPH = { espadas: '', caveira: '', carroca: '', escudo: '', punho: '' };
const FA_FONT = '900 96px "FA Pro"';
const faI = n => '<i class="fai">' + FA_GLYPH[n] + '</i>';
