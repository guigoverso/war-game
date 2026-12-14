'use strict';
// ---------- Textos das mini-facções locais (feature 17, T3; só no mundo novo ?mundo=1) ----------
// Nomes montados por partes: 12 x 24 = 288 nomes de mini-facção e 12 x 16 = 192 de bando. O sorteio (macro/minifac.js) não repete nome no mesmo mundo até a lista acabar.
// Os textos de conversa, missões, cartão e ressentimento (T4) estão no fim do arquivo (aprovados em docs/briefs/17_batalhoes-passagens-minifaccoes/textos.md).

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

// ======== T4: conversa com o líder, guerra, favores, cartão e ressentimento (aprovados em docs/briefs/17_batalhoes-passagens-minifaccoes/textos.md) ========
// Prompt do [E] perto do líder da mini-facção (no POI principal) ou do prefeito da vila neutra.
const TXT_MF_TALK_PROMPT = '[E] Falar';
// Título da caixa de diálogo: nome da mini-facção (quem fala é o líder dela).
const txtMfTalkTitle = nome => nome;
// Quem fala em cada linha da caixa de diálogo: o líder (na vila, o prefeito) e o jogador.
const TXT_MF_WHO = { lider: 'Líder', prefeito: 'Prefeito', voce: 'Você' };
// Saudação do líder, por personalidade (primeira linha da conversa).
const TXT_MF_HELLO = {
  ind: 'Hm. Mais um estandarte subindo a estrada.',
  mer: 'Visita de gente importante. Sente-se, a conversa costuma render.',
  hos: 'Chegue perto do fogo. Andam poucos por aqui ultimamente.',
};
// Opção do jogador para pedir a terra (botão) e a fala dele na caixa ao escolher.
const TXT_MF_ASK_BTN = 'Quero esta terra sob o meu estandarte.';
const TXT_MF_ASK_SAY = 'Vim propor que esta terra passe a responder a mim.';
// Reação do líder ao pedido, por personalidade (requisito da própria personalidade).
const TXT_MF_REACT = {
  ind: '(ele sorri sem alegria) Então você é desses.',
  mer: 'Hm. Isso se discute. Tudo se discute.',
  hos: '(olha para as casas) Ah. Era isso que eu temia. E que esperava.',
};
// Reação quando o requisito foge da personalidade: chave = personalidade + requisito pedido.
const TXT_MF_REACT_OFF = {
  indtributo: 'Normalmente não negociamos. Hoje acordei de bom humor.',
  indfavores: 'Provar valor também serve. Raramente.',
  merluta: 'Dinheiro eu aceito. Mas desta vez o preço não é dinheiro.',
  merfavores: 'Moeda sobra. Mãos, não.',
  hosluta: 'Pedimos paz a vida inteira. A paz também tem um preço de sangue.',
  hostributo: 'Boa vontade não enche a despensa. Hoje precisamos de mais.',
};
// Condições do líder, por requisito (depois da reação).
const TXT_MF_COND = {
  luta: 'Meu avô enterrou três senhores que vieram com a mesma conversa.',
  tributo: 'Os tempos andam magros. Um gesto de boa vontade abriria muitas portas.',
  favores: 'Palavras eu ouço todo dia. Quero ver o que você faz quando ninguém está olhando.',
};
// Botões de escolha do jogador depois das condições.
const TXT_MF_OPT = { guerra: 'Então que seja do outro jeito', tributo: 'Trouxe algo para vocês', favores: 'Do que vocês precisam?', depois: 'Outro dia' };
// Preço do tributo mostrado no botão (ouro + itens do tipo pedido).
const txtMfTribPrice = (gold, qty, item) => '◉' + gold.toLocaleString('pt-BR') + ' + ' + qty + ' ' + item;
// Respostas do líder: tributo sem ter o suficiente, tributo pago, ao ver os favores, favores pela metade, favores cumpridos, já deram a palavra e "Outro dia".
const TXT_MF_SAY = {
  tribPouco: 'Gesto pequeno, conversa pequena.',
  tribPago: 'Hm. Vou falar com os meus.',
  favVer: 'Tem coisas que andam tirando o sono da vila.',
  favMeio: 'Ainda ouço reclamação lá fora.',
  favFeito: 'O povo fala de você nas casas. Isso não se compra.',
  palavra: 'Já mandei recado ao seu senhor.',
  depois: 'A porta fica aberta. Ela costuma ficar.',
};
// Guerra declarada: fala do jogador e do líder antes de a tela escurecer (o jogador reaparece na entrada do tile).
const TXT_MF_WAR_YOU = 'Vim pelo jeito educado. Não volto por ele.';
const TXT_MF_WAR_LEADER = 'A estrada que te trouxe é a mesma que leva embora.';
// Botão para fechar a caixa de diálogo ao fim da conversa.
const TXT_MF_CLOSE = 'Sair';

// ---- missões das Hospitaleiras (livro, aba Missões, e o marcador) ----
// Limpar um POI de bandidos do tile: título = nome do POI; texto com o nome do bando.
const txtMfMsCleanTitle = poi => poi;
const txtMfMsCleanText = bando => 'Desde que os ' + bando + ' se instalaram lá, ninguém passa por aquela trilha depois do anoitecer.';
// Resgate: quem sumiu (título) e o motivo (o nome do POI entra no lugar de {POI}). Sorteado ao aceitar.
const MF_RESCUE = [
  ['Pastor', 'Levou as ovelhas ao pasto alto, perto de {POI}. As ovelhas voltaram sozinhas.'],
  ['Curandeira', 'Foi colher ervas perto de {POI} antes do orvalho secar. Já faz três noites.'],
  ['Criança', 'Saiu correndo atrás do cachorro, na direção de {POI}. Só o cachorro voltou.'],
  ['Pescador', 'Foi checar as redes ao amanhecer, perto de {POI}. O barco apareceu vazio.'],
  ['Mensageiro', 'Levava uma carta para o outro lado de {POI}. A carta chegou. Ele, não.'],
  ['Lenhador', 'Saiu para buscar lenha perto de {POI} e não voltou.'],
  ['Caçador', 'Foi ver as armadilhas além de {POI}. Os cães voltaram feridos.'],
  ['Ferreiro', 'Foi buscar minério perto de {POI}. A forja esfriou.'],
  ['Peregrino', 'Seguia para o santuário, passando por {POI}. Ninguém mais o viu.'],
  ['Amor perdido', 'Jurou que ia buscar a mulher que amou na juventude, lá perto de {POI}. Ela se casou há vinte anos. Ele não lembra.'],
  ['Amante', "Disse que ia 'colher cogumelos' perto de {POI}. Ninguém colhe cogumelos há tanto tempo."],
  ['Familiar', 'Foi procurar um primo distante perto de {POI}. Ninguém sabe se o primo existe.'],
  ['Poeta', 'Foi buscar inspiração em {POI}. Inspiração é o que não falta aqui, mas ele insistiu.'],
  ['Noivo', 'Saiu para pedir a mão da moça que mora perto de {POI}. Já passou do casamento.'],
  ['Colecionador', 'Ouviu falar de uma pedra rara perto de {POI}. Disse que voltava para o jantar.'],
  ['Cozinheiro', 'Foi atrás de uma erva secreta para a sopa, perto de {POI}. A sopa continua sem graça.'],
  ['Sonâmbulo', 'Costuma passear dormindo. Desta vez a trilha levou até {POI}.'],
  ['Músico', 'Foi tocar para uma plateia perto de {POI}. A plateia não era bem plateia.'],
  ['Avô', 'Jurou que lembrava o caminho para {POI}. Faz dois dias.'],
];
const txtMfMsRescueTitle = k => MF_RESCUE[k % MF_RESCUE.length][0];
const txtMfMsRescueText = (k, poi) => MF_RESCUE[k % MF_RESCUE.length][1].replace('{POI}', poi);
// Fala do cidadão ao sair da jaula.
const TXT_MF_FREED = '...você não é um deles. Graças.';
// Prompts da jaula (perto da grade): trancada com os bandidos vivos, ou aberta para soltar.
const TXT_MF_CAGE_LOCKED = '🔒 Jaula trancada — elimine os bandidos';
const TXT_MF_CAGE_OPEN = '[E] Abrir a jaula';
// Entrega: título com o POI de destino, o texto e a fala de quem recebe.
const txtMfMsDelivTitle = poi => 'Para ' + poi;
const TXT_MF_MS_DELIV = 'Prometemos isto a eles antes do inverno.';
const TXT_MF_DELIV_SAY = 'Achei que tinham esquecido da gente.';
// Quem pediu (livro, aba Missões): a mini-facção.
const txtMfMsWho = nome => nome;
// Título do grupo de missões das mini-facções no livro (aba Missões, página da esquerda).
const TXT_MF_MS_GROUP = 'Favores';

// ---- cartão de anexar (turno do Líder) ----
// Nome do cartão na lista de políticas e no aviso do canto (o título da janela é o nome do tile).
const TXT_MF_CARD_NAME = 'Anexação';
// Texto do cartão: requisito cumprido (ou vitória sobre a mini-facção) e tile de bandidos limpo.
const txtMfCardReq = nome => 'Chegou um mensageiro de ' + nome + '. Dizem que estão prontos para ouvir a sua voz.';
const txtMfCardBand = bando => 'As fogueiras dos ' + bando + ' se apagaram. O povo olha para a estrada, esperando para ver quem chega.';
// Botões do cartão e o efeito resumido de cada um (o cartão do Líder sempre diz o que a opção faz).
const TXT_MF_CARD_OPT = { anexar: 'Anexar', deixar: 'Deixar' };
const TXT_MF_CARD_EFF = { anexar: 'O tile passa a ser seu. Gasta 1 ação do Líder.', deixar: 'Você não toma o tile agora.' };
// Motivo do botão Anexar apagado.
const TXT_MF_CARD_NOACT = 'Sem ações do Líder.';

// ---- ressentimento ----
// Falas dos vendedores de um tile ressentido (sorteadas ao tentar negociar).
const TXT_MF_RESENT_SAY = ['Fechado.', 'Pra você não tem.', '(só olha e balança a cabeça) Meu irmão estava naquela praça.'];
// Caixa de informações do tile no mapa mundi: rótulo e o "?" (hover) com motivo, efeitos e rodadas restantes.
const TXT_MF_RESENT = 'Ressentidos';
const txtMfResentWhy = (pedido, n) => 'Tomado à força quando pediam ' + pedido + '. Renda pela metade e comércio fechado. Faltam ' + n + (n === 1 ? ' rodada.' : ' rodadas.');
const TXT_MF_REQ_NAME = { tributo: 'tributo', favores: 'favores', luta: 'luta' };
