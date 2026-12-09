'use strict';
// ---------- Textos: rebelião no mundo novo (etapa 8.9; js/macro/wtrebel.js, js/ui/mundoturno.js). Rascunhos aprovados no briefing da feature 16 ----------
// Cada texto diz onde aparece. O tom é de quem narra, não de manual.

// Relatório da rodada: a rebelião começa numa cidade sua.
const txtRebelStart = nome => 'Em ' + nome + ', a fome virou punhal. A prefeitura arde e os rebeldes ergueram a bandeira deles.';
// Relatório da rodada: o jogador retomou a cidade.
const txtRebelWon = nome => nome + ' voltou às suas mãos. O povo baixou as armas.';
// Relatório da rodada: ninguém foi à cidade e os rebeldes decidiram sozinhos (vem antes da linha do resultado).
const txtRebelUnattended = nome => 'Ninguém foi a ' + nome + '. Os rebeldes decidiram sozinhos.';
// Relatório da rodada: a cidade se perdeu e nasceu uma facção nova.
const txtRebelLostNew = (nome, fac) => nome + ' se foi. Nasceu ' + fac + ', e o povo não responde mais a você.';
// Relatório da rodada: a cidade se perdeu e uma facção a tomou para si.
const txtRebelLostAnnex = (nome, fac) => fac + ' tomou ' + nome + ' para si.';
// Cartão do turno do Líder: título, texto, apoio externo e opções.
const txtRebelCardTitle = nome => 'Rebelião em ' + nome;
const txtRebelCardBody = (nome, apoio) => 'Sem pão, os moradores de ' + nome + ' se levantaram contra você. A guarnição foi expulsa, a cidade arde e uma bandeira nova foi hasteada.'
  + (apoio ? ' Há quem os apoie de fora: ' + apoio + '.' : '');
const TXT_REBEL_FIGHT = 'Lutar contra os rebeldes';
const TXT_REBEL_FIGHT_HINT = 'Entre no tile e retome a prefeitura.';
const TXT_REBEL_RECOGNIZE = 'Reconhecer a independência';
const TXT_REBEL_RECOGNIZE_HINT = 'A cidade deixa de ser sua; as outras cidades ficam mais descontentes.';
// Mapa mundi: legenda do ícone do punho sobre o tile rebelde e botão do modo criativo.
const TXT_REBEL_TILE = 'Rebelião';
// Nome do dono do tile no Mapa mundi (painel e etiqueta) enquanto a rebelião dura: a cidade é dos rebeldes, nunca "sem facção".
const TXT_REBEL_OWNER = 'Rebeldes · em rebelião';
const TXT_REBEL_INVOKE = 'Rebelar a cidade';
// Notificação ao tomar a prefeitura rebelde enquanto ainda há rebeldes nas ruas (substitui o aviso da tomada comum no Ataque à cidade rebelde).
const txtRebelPrefeitura = nome => 'A prefeitura de ' + nome + ' caiu, mas ainda se ouve tiro nas ruas.';
// Notificação de vitória do Ataque à cidade rebelde (no lugar da vitória de território conquistado).
const TXT_REBEL_WIN = 'Os últimos rebeldes baixaram as armas. A bandeira volta ao mastro e a cidade respira.';
// Tela de morte (Ataque à cidade rebelde; local/tilebattle.js, tbRetakeLose): o comandante cai diante dos rebeldes e a cidade fica com eles.
const TXT_REBEL_LOSE = 'O comandante caiu nas ruas de {cidade}, e o povo que ele queria reaver passou por cima do seu corpo. Sem ninguém para dar ordens, os soldados baixaram as armas, e a bandeira dos rebeldes seguiu no mastro.';
