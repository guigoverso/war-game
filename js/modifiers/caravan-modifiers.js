'use strict';
// ---------- Modificadores: caravanas do mapa mundi (etapa 8.6 de docs/features/6_plano-mapa-mundi.md; camada macro, js/macro/wtcaravan.js) ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo. Valores PROVISÓRIOS: a etapa 11 calibra.
// O custo em ouro é o de sempre (ECON.caravan, com o desconto/acréscimo das reuniões) e o ponto do Líder é ECON.act.caravan (economy-modifiers.js).

const CVN = {
  // Ações de bandidos e caravana juntos no mesmo tile até o saque se completar (tempo de o jogador interceptar). Sem o jogador, o saque sai por número. Padrão: 2
  ambushActions: 2,
  // Quantas caravanas aparecem na estrada ao entrar num tile (as de menor prioridade ficam de fora). Padrão: 2
  localMax: 2,
  // Ponto da estrada onde a carroça para dentro do tile, de 0 (abertura por onde veio) a 1 (abertura por onde vai). Padrão: 0.5
  localAt: 0.5,
  // Guardas da caravana criada pelo jogador (força na emboscada contra um bando; não saem de nenhum batalhão). Padrão: 3
  guards: 3,
  // Altura do ícone das espadas (batalha no tile) acima do tile no mapa mundi, em unidades do mapa (maior = mais alto). Recarregue a página. Padrão: 8
  fightIconUp: 12,
  // Tamanho do ícone das espadas no mapa mundi (lado, em unidades do mapa). Padrão: 7
  fightIconSize: 7
};
// Quanto ouro custa criar uma caravana agora (reuniões mudam o valor base de ECON.caravan).
const cvnGold = () => { try { return meetCaravanCost() } catch (e) { return ECON.caravan } };   // sem o estado das reuniões (teste em Node): o valor base
