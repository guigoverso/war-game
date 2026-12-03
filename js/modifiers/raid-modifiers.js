'use strict';
// ---------- Modificadores: raids ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.
// Este arquivo carrega cedo: funções daqui só podem usar globais de outros arquivos DENTRO do corpo (na hora da chamada).

// Intervalo entre as ondas de raid (raids.js)
// Segundos de pausa entre uma onda de raid vencida e a próxima, para o jogador se curar e recrutar. Menor = mais rápido para testar. Padrão: 30
const RAID_GAP=30;

// ---------- Mundo novo (?mundo=1): bandos soltos e tiles dominados (etapa 8.7, js/macro/wtraid.js). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Fração dos tiles livres COM prédio principal (sem cidade, vila, passagem, ponte nem a capital) que começa dominada por bandidos no começo do mundo. Padrão: 0.6
const RAID_START_FRAC=0.6;
// Chance, a cada rodada, de nascer um bando novo num tile neutro (sem dono). Padrão: 0.15
const RAID_RESPAWN_NEUTRAL=0.15;
// Chance, a cada rodada, de nascer um bando novo num tile já anexado por você (menor que o neutro). Padrão: 0.05
const RAID_RESPAWN_OWNED=0.05;
// Teto de bandos soltos andando ao mesmo tempo (os nascidos no começo e os reaparecidos), para o passo dos NPCs não pesar. Padrão: 8
const RAID_BANDS_MAX=8;
// Prioridade do alvo de um bando solto quando mais de um está à mesma distância: menor número vence (caravana, vila, cidade). Padrão: 0, 1, 2
const RAID_TARGET_PRIO={caravan:0,vila:1,cidade:2};
