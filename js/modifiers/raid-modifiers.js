'use strict';
// ---------- Modificadores: raids ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.
// Este arquivo carrega cedo: funções daqui só podem usar globais de outros arquivos DENTRO do corpo (na hora da chamada).

// Intervalo entre as ondas de raid (raids.js)
// Segundos de pausa entre uma onda de raid vencida e a próxima, para o jogador se curar e recrutar. Menor = mais rápido para testar. Padrão: 30
const RAID_GAP=30;

// ---------- Mundo novo (?mundo=1): bandos soltos e tiles dominados (etapa 8.7, js/macro/wtraid.js). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Fração dos tiles livres COM prédio principal (sem cidade, vila, passagem, ponte nem a capital) que começa dominada por bandidos no começo do mundo. Padrão: 0.5 (a chance de o principal começar com bandidos, MINIFAC.mainStart, feature 17)
const RAID_START_FRAC=0.5;
// Chance, a cada rodada, de nascer um bando novo num tile neutro (sem dono). Padrão: 0.15
const RAID_RESPAWN_NEUTRAL=0.15;
// Chance, a cada rodada, de nascer um bando novo num tile já anexado por você (menor que o neutro). Padrão: 0.05
const RAID_RESPAWN_OWNED=0.05;
// Teto de bandos soltos andando ao mesmo tempo (os nascidos no começo e os reaparecidos), para o passo dos NPCs não pesar. Padrão: 8
const RAID_BANDS_MAX=8;
// Prioridade do alvo de um bando solto quando mais de um está à mesma distância: menor número vence (caravana, vila, cidade). Padrão: 0, 1, 2
const RAID_TARGET_PRIO={caravan:0,vila:1,cidade:2};

// ---------- Mundo novo (?mundo=1): raids (etapa 8.7, T2; js/macro/wtraid.js). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Tamanho de uma raid nascida da política, do sorteio ou do modo criativo: [mínimo, máximo] de bandidos. (O bando solto que vira raid ao chegar usa a força que já tem.) Padrão: [20, 50]
const RAID_SIZE=[20,50];
// Ações (passos dos NPCs) que a raid leva para chegar ao alvo, e a distância em tiles em que ela nasce (a mesma). [mínimo, máximo]. Padrão: [3, 5]
const RAID_ARRIVE=[3,5];
// Ações que a raid fica no alvo antes de concluir o saque ou a tomada: [mínimo, máximo]. Padrão: [2, 3]
const RAID_STAY=[2,3];
// Parte do ouro e dos recursos do armazém que o saque leva: [mínimo, máximo] (sorteio; ouro 0 ou negativo não perde nada). Padrão: [0.15, 0.30]
const RAID_LOSS=[0.15,0.30];
// Humor da cidade (escala -4 a 1: Próspero 1, Estável 0, Descontente -1 a -3, Rebelião -4). Quanto muda: saque com batalhão seu tentando defender (inclui fuga) -1;
// saque sem batalhão seu -2; vencer a Defesa +1; Choque, vila, tile e caravana 0. Padrão: def -1, sem -2, vence +1
const RAID_MOOD={def:-1,sem:-2,vence:1};
// Limites do humor: máximo (Próspero), mínimo (Rebelião) e mínimo da capital, que nunca se rebela (para em -3). Padrão: 1, -4, -3
const RAID_MOOD_MAX=1, RAID_MOOD_MIN=-4, RAID_MOOD_MIN_CAPITAL=-3;
// Chance, a cada rodada (fim do turno do Comandante), de nascer uma raid sorteada contra uma cidade, vila ou tile seu. Padrão: 0.35
const RAID_CHANCE_ROUND=0.35;
// Rodadas que a cidade saqueada fica em chamas (visual no mapa mundi; sem efeito numérico). Padrão: 2
const RAID_BURN_ROUNDS=2;
