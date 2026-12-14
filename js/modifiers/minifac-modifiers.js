'use strict';
// ---------- Mini-facções locais e POIs de bandidos que mudam (feature 17, T3; só no mundo novo ?mundo=1) ----------
// Todo tile de terra neutro ou de bandidos tem uma mini-facção local (macro/minifac.js). Estes números valem para o sorteio da ficha e para a troca dos POIs.
const MINIFAC = {
  // Parte dos POIs secundários de um tile que nasce com bandidos: sorteada entre [mín, máx] (%) por tile e a cada troca. Padrão: [30, 70]
  secPct: [30, 70],
  // Chance (0 a 1) de o POI principal de um tile neutro começar com bandidos. Vale também para a fração inicial de tiles dominados (RAID_START_FRAC). Padrão: 0.5
  mainStart: 0.5,
  // Intervalo, em rodadas, entre uma troca dos POIs e a seguinte (sorteado por tile a cada troca): [mín, máx]. Padrão: [2, 5]
  flipEvery: [2, 5],
  // Chance de o POI principal (se neutro ou dos bandidos, nunca de facção) ficar com bandidos em cada troca. Padrão: 0.3
  mainFlip: 0.3,
  // Peso de cada personalidade no sorteio da mini-facção: independente, mercantil, hospitaleira. Padrão: 1, 1, 1
  persWeight: { ind: 1, mer: 1, hos: 1 },
  // Requisito próprio de cada personalidade: independente luta, mercantil paga tributo, hospitaleira pede favores (missões)
  persReq: { ind: 'luta', mer: 'tributo', hos: 'favores' },
  // Chance de a mini-facção pedir o requisito da sua personalidade (os outros dois dividem o resto). Padrão: 0.7 (e 0.15 para cada um dos outros)
  reqOwn: 0.7,
  // Tributo da personalidade mercantil: ouro e quantidade de itens (de um tipo sorteado em tribItems). Padrão: 1000 e 10
  tribGold: 1000, tribQty: 10,
  // Tipos de item que o tributo pode pedir (ids de js/core/data.js)
  tribItems: ['carne', 'couro', 'tora', 'minerio', 'sucata', 'ervas'],
  // Número de missões que uma mini-facção hospitaleira pede (sorteado entre [mín, máx]). Padrão: [1, 3]
  favN: [1, 3],
  // Bandeira da mini-facção (fundo creme, emblema em tom apagado) e dos bandidos (fundo preto, emblema apagado): nenhuma facção usa branco nem preto
  flagMini: { bg: 0xe9dfc2, fg: 0x9a8e6c }, flagBand: { bg: 0x16161c, fg: 0x4c4c58 },
  // ---- T4: conversa, guerra, cartão de anexar e ressentimento ----
  // Cartões de anexar por rodada: annexBase + annexPerLvl por nível da facção acima do 1 (nível 1 = 2, nível 2 = 3...). O excedente espera a rodada seguinte. Padrão: 2 e 1
  annexBase: 2, annexPerLvl: 1,
  // Ações do Líder que "Anexar" gasta no cartão. Padrão: 1
  annexAct: 1,
  // Rodadas de ressentimento de um tile tomado à força quando a mini-facção pedia tributo ou favores. Padrão: 3
  resentRounds: 3,
  // Multiplicador da renda (itens e ouro) do tile ressentido. Padrão: 0.5
  resentIncome: 0.5,
  // Chance (0 a 1) de a reação da mini-facção ao pedido usar a fala de "o requisito foge da personalidade" quando ele foge. Padrão: 1 (sempre que foge)
  offSay: 1,
  // Defensores da mini-facção no Ataque: base + por POI neutro do tile (sem contar o principal); na vila, vilaTroops fixos. Padrão: 14, 2 e 22
  warTroops: 14, warPerPoi: 2, vilaTroops: 22,
  // Cor do uniforme e da bandeira dos defensores da mini-facção no Ataque (creme, como a bandeira dela). Padrão: 0xd9cba0
  uniform: 0xd9cba0,
  // Distância (blocos) para o [E] Falar com o líder, abrir a jaula ou entregar o pacote. Padrão: 4.2
  talkDist: 4.2,
  // Duração (ms) de cada metade do escurecer da tela ao declarar guerra (o jogador reaparece na entrada do tile no meio). Padrão: 700
  fadeMs: 700,
};
// Interações ([E]) da cidade/vila que um tile ressentido recusa (o vendedor fala e não abre a loja); os POIs recusam pousada, loja e taverna. Padrão: as abaixo
const MF_RESENT_SVC = ['shop', 'store', 'tavern', 'clinic', 'recruit', 'barracks'];
// Quantos cartões de anexar cabem por rodada para a facção no nível `lvl`.
const mfAnnexCap = lvl => MINIFAC.annexBase + MINIFAC.annexPerLvl * Math.max(0, (lvl || 1) - 1);
