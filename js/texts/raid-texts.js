'use strict';
// ---------- Textos: raids e bandidos no mapa mundi (etapa 8.7). Um arquivo por categoria; o restante do código só chama estes nomes ----------

// Modo criativo, mapa mundi: botão do menu do tile que o entrega aos bandidos (para testar o domínio, a guarnição e o Choque). Só aparece para quem testa.
const TXT_RAID_DOMINATE = '☠ Bandidos dominam o tile (teste)';

// Relatório da rodada: a cidade sua foi saqueada pela raid (ouro e armazém, humor e chamas). Tom de gente do povo, sem números.
const txtRaidSacked = nome => nome + ' foi saqueada. O povo ainda apaga as chamas e conta o que sumiu.';
// Relatório da rodada: a vila sua caiu nas mãos dos bandidos (a raid a tomou).
const txtRaidVilaFell = nome => nome + ' caiu. As bandeiras dos bandidos são erguidas na praça.';
// Relatório da rodada: a raid tomou um tile seu (que não é cidade nem vila).
const txtRaidTileTaken = nome => 'Os bandidos dominaram ' + nome + '.';
// Mapa mundi, aviso único do primeiro contato da raid com algo seu (cidade, vila ou tile).
const txtRaidAlert = lugar => 'Bandidos atacam ' + lugar + '!';
// Botão do aviso de raid: leva a câmera do mapa mundi ao local.
const TXT_RAID_GOTO = 'Ver o local';
// Modo criativo, mapa mundi: botão do menu do tile que invoca uma raid contra ele (para testar a chegada, o saque e a Defesa). Só aparece para quem testa.
const TXT_RAID_INVOKE = '⚔ Invocar raid (teste)';
// Relatório da rodada: o jogador venceu o Ataque no prédio principal e o tile dos bandidos voltou a ser dele.
const txtRaidRetaken = nome => nome + ' foi reconquistado.';
