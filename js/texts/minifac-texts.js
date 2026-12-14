'use strict';
// ---------- Textos das mini-facções locais (feature 17, T3; só no mundo novo ?mundo=1) ----------
// Nomes montados por partes: 12 x 24 = 288 nomes de mini-facção e 12 x 16 = 192 de bando. O sorteio (macro/minifac.js) não repete nome no mesmo mundo até a lista acabar.
// Os textos de conversa, missões e cartão (T4) entram neste mesmo arquivo depois (rascunho em docs/briefs/17_batalhoes-passagens-minifaccoes/textos.md).

// Aparece na caixa de informações do tile (mapa mundi), no cartão do Líder e na conversa: primeira parte do nome da mini-facção (como o povo se chama).
const MF_NAME_HEAD = ['Povo', 'Gente', 'Clã', 'Aldeões', 'Filhos', 'Irmandade', 'Moradores', 'Famílias', 'Pastores', 'Colonos', 'Herdeiros', 'Vizinhos'];
// Segunda parte do nome da mini-facção (o lugar ou o símbolo a que a gente se apega), já com a preposição.
const MF_NAME_TAIL = ['do Vale', 'da Colina', 'do Rio Manso', 'do Carvalho', 'da Névoa', 'do Moinho', 'da Ribeira', 'do Salgueiro',
  'da Campina', 'do Poço Velho', 'da Estrada Alta', 'do Marco Cinza', 'da Fonte', 'do Alto Pinheiro', 'do Cais', 'da Clareira',
  'do Pedregal', 'da Charneca', 'da Lagoa', 'do Beco Torto', 'do Trigal', 'da Ponte Velha', 'do Corvo Branco', 'da Brasa'];
// Primeira parte do nome do bando de bandidos do tile (o bicho ou o ofício que ele ostenta), no plural.
const MF_BAND_HEAD = ['Lobos', 'Corvos', 'Chacais', 'Víboras', 'Urubus', 'Javalis', 'Gaviões', 'Ratos', 'Escorpiões', 'Abutres', 'Cães', 'Sombras'];
// Segunda parte do nome do bando (um adjetivo no plural).
const MF_BAND_TAIL = ['Cinzentos', 'Rubros', 'Famintos', 'Sem Lei', 'da Estrada', 'do Pântano', 'de Ferro', 'Silenciosos',
  'Negros', 'de Cinza', 'do Desfiladeiro', 'Errantes', 'Esfarrapados', 'da Noite', 'de Brasa', 'do Mato'];
// Monta o nome de uma mini-facção a partir do índice sorteado (0 a MF_NAME_HEAD.length*MF_NAME_TAIL.length - 1).
const txtMfName = k => MF_NAME_HEAD[k % MF_NAME_HEAD.length] + ' ' + MF_NAME_TAIL[Math.floor(k / MF_NAME_HEAD.length) % MF_NAME_TAIL.length];
// Monta o nome de um bando de bandidos a partir do índice sorteado.
const txtMfBand = k => MF_BAND_HEAD[k % MF_BAND_HEAD.length] + ' ' + MF_BAND_TAIL[Math.floor(k / MF_BAND_HEAD.length) % MF_BAND_TAIL.length];
// Quantidade de nomes possíveis de cada lista.
const MF_NAME_TOTAL = MF_NAME_HEAD.length * MF_NAME_TAIL.length, MF_BAND_TOTAL = MF_BAND_HEAD.length * MF_BAND_TAIL.length;
// Caixa de informações do tile no mapa mundi (linha "Facção"): nome do dono quando o tile é de bandidos ou neutro com mini-facção local.
const txtMfOwnerBand = ficha => ficha.band;
const txtMfOwnerMini = ficha => ficha.nome;
