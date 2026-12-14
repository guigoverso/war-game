'use strict';
// ---------- Cenários do mundo novo (?mundo=1): partidas já montadas para testar uma mecânica sem jogar até ela ----------
// Cada cenário é só uma URL (a lista MUNDO_SCN alimenta a galeria cenarios-mundo.html, gerada por `cd tests && node cenarios-mundo.js`). Sessões novas da etapa 8
// acrescentam os seus aqui. Parâmetros desta sessão (8.3, encontro e morte), todos com ?mundo=1&auto=1&mute=1&seed=11:
//   enc=campo|defesa|invasao  encontro pronto no mapa mundi (campo = no tile vizinho; defesa = o bando entra na sua cidade; invasao = bando estacionado no vizinho)
//   soldados=N  soldados do batalhão 1 (padrão 10); soldados2=N  um 2º batalhão no mesmo tile (as forças se somam); mix=1  tipos de soldado variados
//   inim=N      força do bando (padrão 14); explorar=1  sem encontro: o comandante já está dentro do tile da capital
//   meu=1       no Ataque, o POI mais perto do alvo já é seu (a reposição dos soldados nasce nele)
//   mortal=1    desliga o modo deus (o criativo é invencível; sem isto não dá para morrer); morrer=S  o comandante cai S segundos depois de estar jogando no tile
// Parâmetros da 8.4 (economia por tile), também com ?mundo=1&auto=1&mute=1&seed=11:
//   terras=N    anexa os N tiles de terra mais perto da capital (recursos, vilas, cidades...); vila=1  anexa uma vila SEM tile seu vizinho (a mais longe da capital)
//   cidade=1    anexa a cidade NPC mais perto (para entrar nela: o suprimento sai do armazém); indep=1  a chance de independência vira 100%
//   armazem=1   o armazém único começa com madeira, minério e comida; armazem=cheio  todos os 24 slots cheios (a renda que sobra se perde em silêncio)
//   ouro=N      saldo de ouro (padrão: o do modo criativo); nivel=N  nível da facção (pool de ações e batalhões)
// Parâmetros da 8.8 (missões por tile): missao=quadro|entrega|prazo|vila|poi  começa dentro de um tile no turno do Comandante, rodada 1, perto da prefeitura (ou de quem recebe); entrega = pacote aceito para a capital;
//   prazo = vale só nesta rodada; poi = entrega aceita para o tile carregado (use com tile=fazenda|serraria|... com dono=player, para o POI principal nascer seu); vila usa tile=vila (a vila passa a ser sua).
//   (T3) missao=matilha  matilha aceita num tile vizinho da capital; especie=wolf|bear|spider|boar|scorpion (padrão wolf); missao=matilha-aqui  o alvo é o tile carregado (use com tile=...)
//   dupla=1  uma 2ª matilha (urso) no mesmo tile, aceita depois (a ativa segue a 1ª)
//   missao=limpar  junto de sitio=fazenda&ped=bandido: a missão de limpar a fazenda dos bandidos já aceita; missao=limpar-sem  sem tile de bandidos, o quadro da capital traz uma missão de limpar
//   (feature 17 T3) mftroca=1  todo tile neutro ou de bandidos troca os POIs na próxima rodada (junto de bandidos=inicio); mini-facções: ver minifac.js
//   (feature 17 T1) bats=N  N batalhões (de 2 a 6; padrão 3) parados na capital, com soldados diferentes, para a aba Batalhões do Livro
// Parâmetros da 8.9 (rebelião e dungeons): reb=gatilho|carta|ataque|sorteio (soldados=N) e dung=portal; ver mundoScnRebel.
// (feature 17 T4) mini=fala|cartao|deixar|ress: ver mundoScnMini. fala = dentro do tile (tile=fazenda|vila...) ao lado do líder, com pers=ind|mer|hos e req=luta|tributo|favores;
//   armazem=trib  o armazém tem os 10 itens do tributo; cartao = turno do Líder com n=N tiles prontos para anexar (nivel=N); deixar = um tile pronto com fronteira de facção;
//   ress = o tile carregado já é seu e está ressentido (tomado à força quando pediam tributo).
// Só vale numa partida nova (um save, ou a página recarregada ao entrar num tile, já traz o estado e o cenário não refaz nada).
const MUNDO_SCN = [
  { id: 'campo', t: 'Encontro no campo (Choque)', d: '10 soldados seus contra um bando de 14 num tile vizinho à capital. Botão Lutar no mapa mundi.', q: 'enc=campo&soldados=10&inim=14&mix=1' },
  { id: 'campo-grande', t: 'Encontro no campo, 30 x 10', d: '50 soldados contra 40 (campo: no máximo 30 inimigos e 10 soldados vivos ao mesmo tempo; o resto vem como reserva).', q: 'enc=campo&soldados=50&inim=40&mix=1' },
  { id: 'campo-dois', t: 'Dois batalhões no mesmo tile', d: 'Dois batalhões de 30 somam 60 contra 40; as baixas se dividem igualmente entre eles ao vencer.', q: 'enc=campo&soldados=30&soldados2=30&inim=40&mix=1' },
  { id: 'defesa', t: 'Defesa da cidade', d: 'Um bando de 25 cai sobre a capital com o seu batalhão dentro. Sem fuga: sair do raio azul é perder.', q: 'enc=defesa&soldados=20&inim=25&mix=1' },
  { id: 'invasao', t: 'Invasão (Ataque)', d: 'Um bando estacionado no tile vizinho; conquiste o ponto principal (a guarnição vem da batalha; vencer conquista o POI). Não se sai do tile em combate.', q: 'enc=invasao&soldados=30&inim=30&mix=1' },
  { id: 'invasao-poi', t: 'Invasão com POI seu perto', d: 'Como a invasão, mas um POI do tile já é seu: os soldados de reposição nascem nele. Vencer passa todos os POIs inimigos do tile para você.', q: 'enc=invasao&soldados=30&inim=30&mix=1&meu=1' },
  { id: 'morte-batalha', t: 'Morte em batalha grande (batalhão se desfaz)', d: 'Bando forte e comandante mortal: ele cai 40 s depois de começar a luta, e o batalhão se desfaz.', q: 'enc=campo&soldados=10&inim=60&mortal=1&morrer=40' },
  { id: 'morte-sozinho', t: 'Morte com o batalhão vazio', d: 'Comandante sem soldados contra um bando: cai e o batalhão (só ele) se desfaz.', q: 'enc=campo&soldados=0&inim=20&mortal=1&morrer=40' },
  { id: 'morte-campo', t: 'Morte fora de batalha (tile explorado)', d: 'O comandante já está dentro do tile, sem encontro, e cai 20 s depois: perde ouro, parte da munição e dos itens, (a ação da exploração já foi gasta; nenhuma a mais).', q: 'explorar=1&soldados=10&mortal=1&morrer=20' },
  { id: 'renda', t: 'Renda dos tiles e armazém', d: 'Seis tiles seus ao redor da capital. Encerre o turno: a tabela de renda aparece no livro (Resumo) e os recursos entram no armazém (livro > Cidades).', q: 'terras=6&armazem=1&nivel=3' },
  { id: 'vila-longe', t: 'Vila distante fica independente', d: 'Uma vila sua sem nenhum tile seu por perto, com a independência garantida: ao encerrar o turno ela se declara independente e o mapa mundi perde a bandeira.', q: 'vila=1&indep=1&nivel=3' },
  { id: 'armazem-cheio', t: 'Armazém cheio (excedente se perde)', d: 'Os 24 slots do armazém já estão cheios: a renda dos tiles não cabe e some em silêncio (a tabela mostra o que rendeu).', q: 'terras=6&armazem=cheio&nivel=3' },
  { id: 'ponte-neutra', t: 'Ponte neutra (pedágio 100)', d: 'O batalhão está ao lado de um tile de ponte sem dono. Marche para o outro lado: o aviso pede ◉100 (pagar, recusar, não mostrar de novo).', q: 'sitio=ponte&ped=neutro&ouro=1000' },
  { id: 'ponte-aliada', t: 'Ponte de facção aliada (de graça)', d: 'Ponte de uma facção Aliada: cobra 150 x 0 = nada. Troque rel= (fav 105, neutral 150, unfav 225, enemy 300) na URL para ver os outros preços.', q: 'sitio=ponte&ped=faccao&rel=ally&ouro=1000' },
  { id: 'ponte-inimiga', t: 'Ponte de facção inimiga (300)', d: 'Pedágio de 150 x 2. Recuse e volte (não paga), ou pague e atravesse; o ouro pode ficar negativo (dívida).', q: 'sitio=ponte&ped=faccao&rel=enemy&ouro=100' },
  { id: 'ponte-meu', t: 'Ponte sua (grátis)', d: 'Atravessar o seu próprio tile não cobra nada. (NPCs que passarem pagam a você; eles só andam de verdade na 8.10.)', q: 'sitio=ponte&ped=meu&ouro=1000' },
  { id: 'ponte-bandidos', t: 'Ponte tomada por bandidos (500)', d: 'Bandidos seguram a ponte: o encontro oferece lutar ou pagar ◉500 e passar.', q: 'sitio=ponte&ped=bandido&bando=1&ouro=1000' },
  { id: 'fortaleza-neutra', t: 'Fortaleza neutra (pedágio 100)', d: 'Mesmo pedágio, no tile de fortaleza. Encerre ações várias vezes: bandidos soltos podem tomar a passagem (diário do turno).', q: 'sitio=fortaleza&ped=neutro&ouro=1000' },
  { id: 'torre', t: 'Torre de vigia nova', d: 'Dentro do tile, ao lado de uma torre sua. [E] na base ou no binóculo: 3 usos por rodada, 50% de falha; a dungeon achada aparece como cristal roxo no mapa mundi (J) só nesta rodada.', q: 'poi=tower&dono=player' },
  { id: 'sem-passagem', t: 'Mapa mundi sem tile de passagem', d: 'Partida normal de semente 11: abra o mapa mundi (J) e passe o mouse pelos tiles. Todo tile de terra tem um tema e um prédio principal (fazenda, mina, serraria, curral, ruína, forte, vila ou cidade); nenhum chama "Passo".', q: '' },
  { id: 'bandidos-inicio', t: 'Bandidos: começo do mundo', d: 'Partida normal da semente 11: a maioria dos tiles com prédio principal e sem dono é dos bandidos (cor deles no mapa mundi, J); só os tiles neutros (fortaleza de pedágio, ponte) ficam sem dono e poucos bandos andam. Encerre ações e veja-os indo atrás de caravana, vila e cidade.', q: 'bandidos=inicio' },
  { id: 'bandidos-dominar', t: 'Bandidos dominam o tile (teste)', d: 'Uma fazenda dos bandidos ao lado do batalhão. No modo criativo, clique no tile neutro e use "Bandidos dominam o tile" para fazer o mesmo em outro.', q: 'sitio=fazenda&ped=bandido&ouro=1000' },
  { id: 'bau-fazenda', t: 'Baú de recompensa (fazenda de bandidos)', d: 'Fazenda com guarnição de bandidos e o baú trancado. Limpe os bandidos: o POI vira seu na hora e o baú abre (comida).', q: 'poi=farm&dono=bandit' },
  { id: 'bau-torre', t: 'Baú de recompensa (torre de bandidos)', d: 'Torre dominada por bandidos; o baú guarda munição. Se os bandidos a retomarem, o baú enche de novo.', q: 'poi=tower&dono=bandit' },
  { id: 'santuario', t: 'Santuário: dízimo no altar', d: 'Santuário seu e vida pela metade: [E] no altar cura uma parte pelo dízimo (sem buffs nem debuffs no preço).', q: 'poi=sanctuary&dono=player&vida=40' },
  { id: 'entreposto', t: 'Entreposto: Comprar / Vender', d: 'Entreposto seu: o menu pergunta Comprar ou Vender; ele só paga até o ouro que tem na rodada.', q: 'poi=post&dono=player&ouro=1000' },
  { id: 'taverna', t: 'Taverna: Comprar / Vender e cura', d: 'Taverna sua: menu com Comprar (comida e remédios), Vender itens e o quarto.', q: 'poi=tavern&dono=player&ouro=1000' },
  { id: 'caravana-rota', t: 'Caravana sua pronta (rota e suprimento)', d: 'Uma caravana sua já anda entre a capital e a cidade mais perto, por estrada (uma ação = um tile). Encerre o turno: a capital não passa falta de suprimento. Clique nela no mapa mundi para ver a rota.', q: 'caravana=1&ouro=3000' },
  { id: 'caravana-sem', t: 'Sem caravana (compare a falta)', d: 'Mesma partida, sem caravana: ao encerrar o turno a capital passa falta de suprimento (livro). Depois, no escritório (M), marque a rota de uma caravana: selecione a capital > Marcar rota > clique na cidade de destino > Mandar a caravana.', q: 'caravana=sem&ouro=3000' },
  { id: 'caravana-emboscada', t: 'Emboscada à caravana', d: 'Um bando de 10 está com a caravana no tile ao lado do seu batalhão. Marche para lá e lute (a caravana espera), ou encerre ações e veja o saque sair em 2 ações (diário no livro).', q: 'caravana=emb&ouro=3000' },
  { id: 'caravana-no-tile', t: 'Carroça na estrada ao entrar no tile', d: 'O batalhão está no mesmo tile da caravana. Botão direito no tile > Entrar: a carroça com guardas fica parada na estrada, virada para onde vai.', q: 'caravana=junto&ouro=3000' },
  { id: 'raid-a-caminho', t: 'Raid a caminho da capital', d: 'Um bando de 20 a 50 vem rumo à capital e chega em 3 a 5 ações (um tile por ação; use Pular ação). Seu batalhão está num tile vizinho. Na chegada o aviso "Bandidos atacam" sai uma vez, com o botão que leva ao local.', q: 'raid=caminho&ouro=1000' },
  { id: 'raid-saque', t: 'Raid saqueando a capital (sem defesa)', d: 'A raid já está na capital e seu batalhão está fora. Deixe 2 a 3 ações passarem: ela perde de 15% a 30% do ouro e do armazém, o humor cai e a cidade fica em chamas por 2 rodadas (relatório da rodada). Ouro 0 ou negativo: nada sai (troque ouro=0 na URL).', q: 'raid=saque&ouro=1000&armazem=1' },
  { id: 'raid-defesa', t: 'Raid contra a capital com batalhão seu (Defesa)', d: 'Seu batalhão de 20 está na capital e a raid está a um tile. Uma ação e ela chega: Defesa. Vença e o humor sobe; fuja saindo do raio e a raid vence (humor -1).', q: 'raid=defesa&ouro=1000' },
  { id: 'tile-dominado', t: 'Retomar um tile dos bandidos (Ataque)', d: 'Fazenda dos bandidos ao lado do seu batalhão de 30. Botão direito no tile > Entrar e vá ao prédio principal: o Ataque começa ao chegar perto. Sem POI seu no tile, os soldados saem de um que o jogo toma sozinho. Vença: o tile fica neutro e o cartão de anexar vem no próximo turno do Líder (feature 17 T4). Saia do tile no meio para só pausar.', q: 'sitio=fazenda&ped=bandido&soldados=30&ouro=1000' },
  { id: 'reconquista', t: 'Retomar um tile com POI seu perto', d: 'Como o anterior, mas o POI dos bandidos mais perto do prédio principal já é seu: a reposição dos soldados nasce nele. Os POIs secundários longe seguem com bandidos e não começam a batalha.', q: 'sitio=fazenda&ped=bandido&soldados=30&meu=1&ouro=1000' },
  { id: 'raid-tile-tomado', t: 'Tile seu tomado por uma raid', d: 'A fazenda ao lado do batalhão era sua e uma raid a tomou (relatório: "Os bandidos dominaram"). Entre e retome-a pelo prédio principal, como num tile dos bandidos.', q: 'sitio=fazenda&ped=raid&soldados=30&ouro=1000' },
  { id: 'cidade-2', t: 'Entrar numa segunda cidade sua', d: 'A cidade NPC mais perto já é sua, com o armazém abastecido: ao entrar, os suprimentos dela saem do armazém único. Botão direito no tile > Entrar.', q: 'cidade=1&armazem=1&nivel=5' },
  { id: 'missao-quadro', t: 'Missões: quadro da prefeitura', d: 'Na prefeitura da capital: o quadro mostra as missões deste tile com destino (nome do tile) e prazo, inclusive matilhas. Aceite uma entrega e abra o mapa mundi (J): o tile do destino ganha o pin; aceite uma matilha e o tile ganha o bicho da espécie.', q: 'missao=quadro&ouro=500' },
  { id: 'missao-entrega', t: 'Missões: entregar na prefeitura', d: 'Uma entrega aceita que termina na capital: [E] na prefeitura e o botão Entregar cumpre a missão (o ouro chega). O destino aparece no livro (aba Missões) com o prazo.', q: 'missao=entrega&ouro=500' },
  { id: 'missao-prazo', t: 'Missões: prazo vencendo', d: 'Uma entrega que vale só até esta rodada. Encerre o turno do comandante e deixe a rodada passar: a missão some, sem multa, com uma linha no relatório.', q: 'missao=prazo&ouro=500' },
  { id: 'missao-vila', t: 'Missões: prefeitura da vila', d: 'Vila sua: o quadro mostra no máximo 3 missões, todas só deste tile, nenhuma de entrega.', q: 'missao=vila&tile=vila&ouro=500' },
  { id: 'missao-fazenda', t: 'Missões: entrega na fazenda', d: 'Dentro de uma fazenda (livre) com uma entrega que termina aqui: [E] no dono da fazenda cumpre a missão.', q: 'missao=poi&tile=fazenda&dono=player&ouro=500' },
  { id: 'missao-matilha', t: 'Missões: matilha num tile vizinho', d: 'Uma matilha de lobos aceita. Abra o mapa mundi (J): o lobo de voxels gira sobre o tile alvo. Marche e entre: os lobos tomaram um POI que não é o principal (a estrela do minimapa aponta para ele). Mate todos para cumprir: o POI vira seu e o ícone some. Saia no meio da luta: eles seguem lá e o ícone fica.', q: 'missao=matilha&ouro=500' },
  { id: 'missao-matilha-urso', t: 'Missões: matilha de ursos (outros ícones)', d: 'Como a anterior, com ursos. Troque especie= na URL por spider, boar ou scorpion para ver os outros ícones.', q: 'missao=matilha&especie=bear&ouro=500' },
  { id: 'missao-matilha-dupla', t: 'Missões: duas matilhas no mesmo tile', d: 'Lobos (ativa) e ursos no mesmo tile vizinho. No mapa mundi (J) só aparece o lobo; no livro (aba Missões), ative a dos ursos e o ícone vira urso. Missão de outro tipo ativa = só o pin.', q: 'missao=matilha&dupla=1&ouro=500' },
  { id: 'missao-matilha-aqui', t: 'Missões: matilha no tile em que você está', d: 'O alvo é a fazenda em que você começa: os lobos tomaram um dos POIs secundários (os bandidos de lá sumiram); siga a estrela do minimapa. Elimine todos: a missão se cumpre e o POI vira seu.', q: 'missao=matilha-aqui&tile=fazenda&dono=player&ouro=500' },
  { id: 'missao-limpar-poi', t: 'Missões: limpar POI dos bandidos', d: 'A fazenda ao lado é dos bandidos e a missão de limpá-la já está aceita (pin no mapa mundi). Entre com o batalhão de 30, vá ao prédio principal e vença o Ataque: o tile vira seu e a missão se cumpre.', q: 'missao=limpar&sitio=fazenda&ped=bandido&soldados=30&ouro=1000' },
  { id: 'missao-limpar-sem-poi', t: 'Missões: limpar sem tile de bandidos', d: 'Nenhum tile é dos bandidos. Na prefeitura, aceite a missão de limpar: o jogo entrega um tile perto aos bandidos, sem aviso, e o pin aponta para ele (bandeira dos bandidos no mapa mundi).', q: 'missao=limpar-sem&ouro=500' },
  { id: 'missao-serraria', t: 'Missões: entrega na serraria', d: 'Como a anterior, numa serraria: quem recebe é o chefe da serraria.', q: 'missao=poi&tile=serraria&dono=player&ouro=500' },
  { id: 'rebeliao-gatilho', t: 'Rebelião: o humor chega ao fundo', d: 'A cidade NPC mais perto já é sua, com humor -4 (Rebelião). Encerre o turno do comandante: ela se rebela (relatório "a fome virou punhal"), o ícone do punho aparece no mapa mundi (J) e o cartão vem no turno do Líder.', q: 'reb=gatilho' },
  { id: 'rebeliao-carta', t: 'Rebelião: o cartão do Líder', d: 'A rebelião acabou de começar na cidade sua mais perto: tile rebelde, chamas e o ícone do punho (círculo na cor que os rebeldes escolheram). O cartão abre sozinho (e pelo botão "Rebelião" do Líder, M). A) Lutar ou B) Reconhecer a independência.', q: 'reb=carta' },
  { id: 'rebeliao-ataque', t: 'Rebelião: retomar a cidade (Ataque)', d: 'Rebelião em curso e seu batalhão de 30 no tile vizinho. Botão direito no tile > Entrar e vá à borda da cidade: o Ataque começa (rebeldes de uniforme na cor deles, passam de 30; reforços saem de dentro da cidade). Vencer devolve a cidade (humor -1): some o placar, os soldados vão embora e o tile volta à sua cor no mapa mundi.', q: 'reb=ataque&soldados=30' },
  { id: 'rebeliao-sorteio', t: 'Rebelião: ninguém vai lutar', d: 'A rebelião está em curso e você não vai ao tile. Encerre o turno duas vezes: "Ninguém foi a ... Os rebeldes decidiram sozinhos." e a cidade sai de você: facção nova ou anexada (cor no mapa mundi).', q: 'reb=sorteio' },
  { id: 'dungeon-portal', t: 'Dungeon: portal no tile', d: 'A torre achou uma dungeon no tile em que você está (marca válida só nesta rodada). Procure o portal roxo numa clareira: [E] entra, sem gastar ação. Dentro, tentar encerrar o turno avisa que não dá. A marca roxa aparece no minimapa e no Mapa M.', q: 'dung=portal' },
  { id: 'feature-17', t: 'Etapa 8.10 inteira (batalhões, sem passagens, mini-facções)', d: 'Partida da semente 11 com 3 batalhões na capital e ouro sobrando. Livro (B) > Batalhões; no mapa mundi (J) nenhum tile de passagem e cada tile neutro ou de bandidos mostra a mini-facção ou o bando. Entre num tile neutro, fale com o líder ([E]) e siga a conversa; encerre rodadas para ver os POIs de bandidos trocarem e o cartão de anexar no turno do Líder.', q: 'bandidos=inicio&bats=3&soldados=20&cofre=5000' },
  { id: 'mini-mapa', t: 'Mini-facções no mapa mundi', d: 'Partida normal: clique nos tiles neutros e de bandidos. A caixa de informações mostra a bandeira (creme = mini-facção local, preta = bando) e o nome; metade dos tiles com prédio principal começa dos bandidos.', q: 'bandidos=inicio' },
  { id: 'mini-neutro', t: 'Tile neutro: POIs com e sem bandidos', d: 'Fazenda neutra ao lado do batalhão. Entre: o principal nasce neutro e 30% a 70% dos POIs secundários têm bandidos (guarnição); o resto está livre, com moradores da mini-facção. Só os POIs com bandidos têm baú; passe o mouse num POI no Mapa M (M): "Domínio" mostra o bando ou a mini-facção.', q: 'sitio=fazenda&ped=neutro&ouro=1000' },
  { id: 'mini-bandidos', t: 'Tile de bandidos: limpar o POI', d: 'Fazenda dos bandidos. Limpe a guarnição de um POI secundário: ele fica livre (nunca seu, pois o tile não é seu). Se limpar o principal, o tile deixa de ser dos bandidos (fica neutro).', q: 'sitio=fazenda&ped=bandido&ouro=1000' },
  { id: 'mini-troca', t: 'POIs de bandidos que mudam (troca na próxima rodada)', d: 'Todo tile neutro ou de bandidos troca os POIs já na próxima rodada. Veja o tile de bandidos antes e depois de encerrar o turno do Comandante (o principal vira em 30% das trocas; tile com batalhão seu não troca).', q: 'bandidos=inicio&mftroca=1' },
  { id: 'batalhoes', t: 'Aba Batalhões do Livro', d: 'Três batalhões parados na capital (20, 10 e 5 soldados). Abra o Livro (B) > 🛡 Batalhões (fileira de baixo): renomear, Transferir (barra deslizante, gasta 1 ação), Ver no mapa e Novo batalhão.', q: 'bats=3&soldados=20' },
  { id: 'mf-independentes', t: 'Mini-facção: líder Independente (luta)', d: 'Dentro de uma fazenda neutra, ao lado do líder. [E] Falar: saudação, pedido, reação e condição de luta. Opções: guerra ou Outro dia.', q: 'mini=fala&tile=fazenda&pers=ind&req=luta&soldados=20' },
  { id: 'mf-mercantis', t: 'Mini-facção: líder Mercantil (tributo, com dinheiro)', d: 'Líder Mercantil pedindo ◉1.000 + 10 toras. Você tem o ouro e as toras no armazém: "Trouxe algo para vocês" paga (o ouro e as toras somem). O cartão vem no próximo turno do Líder.', q: 'mini=fala&tile=fazenda&pers=mer&req=tributo&ouro=2000&armazem=trib' },
  { id: 'mf-mercantis-pobre', t: 'Mini-facção: tributo sem dinheiro', d: 'O mesmo líder, mas você só tem ◉300: o tributo não sai ("Gesto pequeno, conversa pequena").', q: 'mini=fala&tile=fazenda&pers=mer&req=tributo&ouro=300' },
  { id: 'mf-hospitaleiras', t: 'Mini-facção: Hospitaleiras (favores)', d: 'Líder Hospitaleira pedindo 3 favores. "Do que vocês precisam?" dá as missões (livro > Missões > Favores): limpar um POI dos bandidos, resgatar alguém da jaula noutro POI dos bandidos e entregar um pacote num POI neutro. Faça na ordem que quiser; a última enfileira o cartão.', q: 'mini=fala&tile=fazenda&pers=hos&req=favores&soldados=20' },
  { id: 'mf-fora-da-pers', t: 'Mini-facção: requisito que foge da personalidade', d: 'Independentes que pedem tributo: a reação muda ("Normalmente não negociamos...") e a opção de tributo aparece. Troque pers= e req= na URL para ver as outras variações.', q: 'mini=fala&tile=fazenda&pers=ind&req=tributo&ouro=2000&armazem=trib' },
  { id: 'mf-guerra', t: 'Mini-facção: guerra declarada', d: '"Então que seja do outro jeito": as duas falas, a tela escurece e você reaparece na entrada do tile com os soldados. Sem caixa de escolha: volte ao prédio principal para o Ataque (defensores de creme) ou vá embora sem punição. Vencer leva ao cartão.', q: 'mini=fala&tile=fazenda&pers=ind&req=luta&soldados=30' },
  { id: 'mf-atirando', t: 'Mini-facção: chegar atirando', d: 'Mercantis que pediam tributo. Atire num guarda ou morador de um POI neutro: a guerra abre e o Ataque começa ao chegar ao prédio principal. Vencer à força deixa o tile ressentido quando você o anexar.', q: 'mini=fala&tile=fazenda&pers=mer&req=tributo&soldados=30' },
  { id: 'mf-vila', t: 'Vila neutra: o prefeito é o líder', d: 'Dentro de uma vila neutra, ao lado do prefeito (prefeitura). [E] Falar abre a mesma conversa; a guerra contra a vila começa na borda dela.', q: 'mini=fala&tile=vila&pers=mer&req=tributo&ouro=2000&armazem=trib&soldados=30' },
  { id: 'mf-cartao-limite', t: 'Cartão de anexar: limite da rodada cheio', d: 'Turno do Líder com 4 tiles prontos para anexar e a facção no nível 1: só 2 cartões aparecem (Anexar gasta 1 ação). Os outros 2 vêm na rodada seguinte.', q: 'mini=cartao&n=4&nivel=1' },
  { id: 'mf-cartao-deixar', t: 'Cartão de anexar: Deixar com fronteira', d: 'Um tile pronto para anexar que faz fronteira com tiles de uma facção NPC. "Deixar": a facção vizinha o anexa (cor dela no mapa mundi, J).', q: 'mini=deixar' },
  { id: 'mf-ressentido', t: 'Tile ressentido', d: 'Fazenda sua tomada à força quando pediam tributo. Os vendedores ficam no lugar mas recusam negociar (fala sorteada). No mapa mundi (J), a caixa do tile mostra "Ressentidos" e o "?" explica no hover.', q: 'mini=ress&tile=fazenda' },
  { id: 'mf-pois-servicos', t: 'POIs neutros com moradores e serviços', d: 'Fazenda neutra: os POIs livres (não os de bandidos) têm moradores e os serviços abertos (pousada, loja...), como os de dono.', q: 'mini=fala&tile=fazenda&pers=mer&req=tributo' },
  { id: 'mf-ataque-cartao', t: 'Ataque a tile dos bandidos gera o cartão', d: 'Fazenda dos bandidos ao lado do batalhão de 30. Vença o Ataque: o tile não vira seu na hora, fica neutro e o cartão "As fogueiras dos ... se apagaram" vem no próximo turno do Líder.', q: 'sitio=fazenda&ped=bandido&soldados=30&ouro=1000' },
];
const MUNDO_SCN_BASE = 'mundo=1&auto=1&mute=1&seed=11&';
// Parâmetros da 8.5 (POIs viram sítios), também com ?mundo=1&auto=1&mute=1&seed=11:
//   sitio=ponte|fortaleza  o tile de pedágio mais perto da capital; o batalhão começa num vizinho de terra dele (clique no outro lado para atravessar)
//   ped=neutro|faccao|bandido|meu  dono desse tile (neutro cobra 100, facção 150 x relação, bandidos 500, o seu é de graça); rel=ally|fav|neutral|unfav|enemy  relação com a facção
//   bando=1  um bando de bandidos parado no tile de pedágio (encontro com o botão de pagar a passagem)
//   (8.7 T3) ped=raid  o tile era seu e uma raid o tomou (vira dos bandidos, com o texto no relatório); soldados=N  soldados do batalhão (padrão 10);
//   meu=1  ao começar o Ataque de retomada, o POI dos bandidos mais perto do prédio principal já é seu (mundoScnPois)
//   tile=<tema|id>  a partida já começa dentro desse tile (o mais perto da capital do tema); poi=<tipo>  põe um POI desse tipo ao lado do jogador (tower, sanctuary, farm,
//   mine, sawmill, hunters, post, tavern, fort, inn, lodge, bridge); dono=player|bandit  dono do POI (bandit = guarnição e baú trancado); vida=N  vida do jogador
function mundoScnTile(G, q) {
  const t = q.get('tile'); if (!t) return null;
  if (/^[0-9]+$/.test(t)) return G.nodes[+t] && !G.nodes[+t].mar ? +t : null;
  const H = G.inicio, d = n => Math.hypot(n.x - H.x, n.z - H.z);
  const c = G.nodes.filter(n => n.tema === t && !n.mar).sort((a, b) => d(a) - d(b))[0]; return c ? c.id : null;
}
// Põe um POI do tipo `type` perto do começo do jogador (fora da cidade) e o monta como se tivesse nascido com o tile. Devolve o POI ou null.
function mundoScnPoi(type, dono) {
  const d = POI_DEFS[type], hm = WORLD.home; if (!d || !hm) return null;
  const taken = (WORLD.pois || []).map(p => ({ x: p.cx, z: p.cz, r: poiR(p) })), base = (hm.half > 1 ? hm.half * 1.45 : 0) + d.r + 8;
  for (let dd = base; dd < base + 160; dd += 8) for (let k = 0; k < 24; k++) {
    const a = k / 24 * 6.2832, x = Math.round(hm.cx + Math.cos(a) * dd), z = Math.round(hm.cz + Math.sin(a) * dd), y = spotOK(x, z, d.r + 2, taken, 8, 4, 0);
    if (y === null) continue;
    const p = { id: 900, type, cx: x, cz: z, y, biome: B[z * W + x], owner: dono, tile: true, cityId: 0 };
    flattenArea(x, z, d.r, y, POI_BIG[type] ? 4 : 3); poiBuild(p); WORLD.pois.push(p);
    poiX().since[p.id] = -9;   // os moradores já estão lá (o serviço funciona)
    poiApply(); return p;
  }
  return null;
}
// Cenários da 8.5 (parâmetros acima).
function mundoScnSite(q) {
  if (!['sitio', 'poi'].some(k => q.has(k)) || wtX().init) return false;
  const G2 = wtGraph(), home = G2.inicio.id, w = wtX(); poiX().since = poiX().since || {};
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions();
  if (q.has('ouro')) P.coins = +q.get('ouro');
  if (q.has('vida')) P.hp = +q.get('vida');
  wtInit(G2, true); w.actors = []; w.turn = 'leader'; wtCommanderBegin(G2);
  const b = wtEnsureBat(G2), ns = q.has('soldados') ? +q.get('soldados') : 10; BAT.kinds.forEach((kd, i) => batGain(b, kd, i === 0 ? ns : 0));
  if (q.has('sitio')) {
    const H = G2.nodes[home], t = G2.nodes.filter(n => n.tema === q.get('sitio') && !n.mar).sort((x, y) => Math.hypot(x.x - H.x, x.z - H.z) - Math.hypot(y.x - H.x, y.z - H.z))[0];
    if (!t) return false;
    const nb = G2.adj[t.id].map(x => x.to).find(id => !G2.nodes[id].mar); b.tile = wtKey(nb); b.de = -1;
    const ped = q.get('ped') || 'neutro';
    if (ped === 'faccao') wtAnnex(G2, t.id, 3); else if (ped === 'bandido') wtAnnex(G2, t.id, 'bandit'); else if (ped === 'meu') wtAnnex(G2, t.id, 'player');
    if (ped === 'raid' && wtAnnex(G2, t.id, 'player')) { const rg = wtRng(G2), a = wtRaidSpawn(G2, t.id, rg); if (a) wtRaidResolve(G2, a, rg) }
    const rel = { ally: [10, true], fav: [9, false], neutral: [5, false], unfav: [2, false], enemy: [0, false] }[q.get('rel')];
    if (rel) Object.assign(relOf(3), { v: rel[0], ally: rel[1] });
    if (q.get('bando') === '1') w.actors.push({ id: ++w.seq, kind: 'bandit', tile: t.id, str: 8, stay: 0 });
    return true;
  }
  w.inTile = w.local; w.owed = 1; w.left = Math.max(0, w.left - 1); b.tile = wtKey(w.local); b.de = home;   // dentro do tile, sem encontro
  const p = mundoScnPoi(q.get('poi'), q.get('dono') === 'bandit' ? 'bandit' : 'player');
  if (p) {
    const s = p.vigilPos || p.altar || (p.svcSpec && p.svcSpec[0]) || { x: p.cx + poiR(p) * 0.5, z: p.cz };
    P.x = s.x + 1.5; P.z = s.z; P.y = tH(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; P.camY = P.y;
  }
  return true;
}

// Cenários da 8.8 (missao=...; parâmetros no topo do arquivo). Monta o turno do Comandante dentro do tile carregado e põe o jogador perto de quem vai atender.
function mundoScnMissao(q) {
  const k = q.get('missao'); if (!k || wtX().init) return false;
  if (k === 'limpar') return mundoScnLimpar(q);
  const G2 = wtGraph(), w = wtX(), home = G2.inicio.id;
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions();
  if (q.has('ouro')) P.coins = +q.get('ouro');
  wtInit(G2, true); w.actors = []; w.turn = 'leader'; wtCommanderBegin(G2);
  const b = wtEnsureBat(G2); BAT.kinds.forEach((kd, i) => batGain(b, kd, i === 0 ? 10 : 0));
  w.inTile = w.local; w.owed = 1; w.left = Math.max(0, w.left - 1); b.tile = wtKey(w.local); b.de = home;
  const here = w.local, dest = k === 'poi' ? here : home, due = STATE.round + (k === 'prazo' ? 0 : 3);
  if (k === 'entrega' || k === 'prazo' || k === 'poi') {
    const m = msBase('city', { type: 'delivery', cityId: 0, tile: k === 'poi' ? home : G2.adj[home].map(x => x.to).find(id => !G2.nodes[id].mar), destTile: dest, due,
      tier: 1, gang: GANGS[0], cargo: CARGO[0], dist: MS_TILE_METERS * 2, reward: { gold: 150 } });
    msAdd(m);
  }
  if (k === 'matilha' || k === 'matilha-aqui') {   // T3: matilha aceita; o alvo é um vizinho de terra da capital (fora cidade/vila/ponte) ou o próprio tile
    const wild = id => !G2.nodes[id].mar && !G2.nodes[id].ponteNode && !['cidade', 'vila', 'ponte'].includes(G2.nodes[id].tema);
    const tgt = k === 'matilha-aqui' ? here : G2.adj[home].map(x => x.to).find(wild);
    const m = msBase('city', { type: 'pack', cityId: 0, tile: home, markTile: tgt, species: q.get('especie') || 'wolf', due: STATE.round + 3, tier: 1, gang: GANGS[0],
      cargo: CARGO[0], reward: { gold: 150 } });
    if (tgt !== undefined && msPrepare(m)) msAdd(m);
    if (tgt !== undefined && q.get('dupla') === '1') { const { id, state, ...rest } = m, m2 = msBase('city', Object.assign(rest, { species: 'bear', spawned: false }));
      if (msPrepare(m2)) msAdd(m2) }
  }
  const c = msTileCity();
  if (c && k === 'limpar-sem') {   // T3: o quadro da capital ganha uma missão de limpar; sem tile de bandidos, o tile marcado é tomado ao aceitar
    const cl = wtMsBandNear(G2, home), L = msBoard(c);
    if (cl) L.unshift(msBase('city', { type: 'clean', cityId: c.id, tile: home, markTile: cl.id, markDom: cl.dom, due: STATE.round + wtMsDeadline(G2, home, cl.id), tier: 1,
      gang: GANGS[0], cargo: CARGO[0], reward: { gold: 200 } }));
  }
  if (c && k === 'quadro') {   // o quadro da capital sempre traz uma entrega (o sorteio pode não trazer; a matilha entrou no quadro da cidade na T3)
    const L = msBoard(c), d = wtMsDest(G2, here, wtRng(G2)), i = L.findIndex(m => m.type === 'clean');
    if (d !== null && !L.some(m => m.type === 'delivery')) L[i >= 0 ? i : L.length - 1] = msBase('city', { type: 'delivery', cityId: c.id, tile: here, destTile: d,
      dist: wgHops(G2, [here])[d] * MS_TILE_METERS, due: STATE.round + wtMsDeadline(G2, here, d), tier: 1, gang: GANGS[0], cargo: CARGO[0], reward: { gold: 150 } });
  }
  if (c && k === 'vila') { c.owner = 'player'; wtAnnex(G2, here) }   // a vila do tile é sua (quadro e prefeitura abertos)
  const n = k === 'poi' ? poiMsReceiver() : null, at = c && c.hall ? c.hall : n;
  if (at) { const f = freeSpot(at.x + 2, at.z + 2, 0.5, 1.8, 0.45); P.x = f[0]; P.z = f[1]; P.y = (c ? cityYat(c, P.x, P.z) : tH(P.x, P.z)) + 0.1; P.vx = P.vz = P.vy = 0; P.camY = P.y;
    P.yaw = Math.atan2(at.x - P.x, at.z - P.z) }
  return true;
}

// Cenário missao=limpar (T3): o tile dos bandidos do sitio=... (mundoScnSite) e a missão de limpá-lo já aceita, como se viesse da prefeitura da capital.
function mundoScnLimpar(q) {
  if (!mundoScnSite(q)) return false;
  const G2 = wtGraph(), home = G2.inicio.id, cl = wtMsBandNear(G2, home); if (!cl || cl.dom) return true;
  const m = msBase('city', { type: 'clean', cityId: 0, tile: home, markTile: cl.id, due: STATE.round + 3, tier: 1, gang: GANGS[0], cargo: CARGO[0], reward: { gold: 200 } });
  if (msPrepare(m)) msAdd(m); return true;
}
// Gancho de scenarioApply (scenario.js). Devolve true se montou um cenário (a partida nova pula o livro do Líder e já abre o turno do Comandante).
function mundoScenario() {
  const q = new URLSearchParams(location.search); if (!mapMundoOn()) return false;
  if (q.get('mftroca') === '1' && !wtX().init) { const G0 = wtGraph(); mfEnsureAll(G0); for (const n of G0.nodes) if (mfLand(n)) mfOf(G0, n.id).nx = 1 }   // feature 17 T3: a troca dos POIs vem já na 1ª rodada
  if (mundoScnMini(q) || mundoScnMissao(q) || mundoScnSite(q) || mundoScnRaid(q) || mundoScnEcon(q) || mundoScnRebel(q)) return true;   // site primeiro: os dois aceitam ouro=
  if (q.get('mortal') === '1') setGod(false);   // vale também depois de recarregar o tile (o criativo religa o modo deus a cada partida)
  if (q.get('bandidos') === 'inicio' && !wtX().init) {   // 8.7: partida normal (tiles dominados e bandos soltos), já no turno do Comandante com o mapa mundi
    G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions();
    const G3 = wtGraph(); wtInit(G3); wtX().turn = 'leader'; wtCommanderBegin(G3);
    if (q.has('cofre')) P.coins = +q.get('cofre');   // cofre=N: ouro da partida normal (ouro= abre o cenário de economia, mundoScnEcon)
    if (q.get('bats')) {   // feature 17 (cenário feature-17): bats=N junto da partida normal, batalhões de 20, 10, 5... na capital
      const h = wtKey(G3.inicio.id); batGain(wtEnsureBat(G3), BAT.kinds[0], q.has('soldados') ? +q.get('soldados') : 10);
      for (let i = 1; i < Math.min(+q.get('bats'), 6); i++) batGain(batCreate('player', h, {}, {}, 3), BAT.kinds[0], Math.max(1, 20 >> i));
    }
    return true;
  }
  const kind = q.get('enc') || (q.get('explorar') ? 'explorar' : '') || (q.get('bats') ? 'bats' : ''); mundoScnDie(+q.get('morrer') || 0);
  if (!kind || wtX().init) return false;
  const G2 = wtGraph(), n = q.has('soldados') ? +q.get('soldados') : 10, n2 = +q.get('soldados2') || 0, foe = q.has('inim') ? +q.get('inim') : 14;
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions();
  wtInit(G2, true); wtX().actors = []; wtX().turn = 'leader'; wtCommanderBegin(G2);   // sem bandos soltos nem caravanas: só o do cenário
  const b = wtEnsureBat(G2), home = G2.inicio.id, w = wtX();
  const fill = (bt, k) => { const mix = q.get('mix') === '1' ? [0.6, 0.15, 0.1, 0.15] : [1, 0, 0, 0]; let left = k;
    BAT.kinds.forEach((kd, i) => { const c = i === BAT.kinds.length - 1 ? left : Math.round(k * mix[i]); left -= batGain(bt, kd, c) }) };
  fill(b, n);
  if (kind === 'bats') {   // bats=N: N batalhões (20, 10, 5... soldados) parados na capital, no turno do Comandante (aba Batalhões do Livro)
    for (let i = 1; i < Math.min(+q.get('bats') || 3, 6); i++) fill(batCreate('player', wtKey(home), {}, {}, 3), Math.max(1, 20 >> i));
    return true;
  }
  const next = kind === 'defesa' || kind === 'explorar' ? home : G2.adj[home].map(x => x.to).find(t => !G2.nodes[t].mar && G2.nodes[t].tema !== 'cidade' && G2.nodes[t].tema !== 'vila');
  if (next === undefined) return false;
  b.tile = wtKey(next); b.de = home;
  if (n2 > 0) fill(batCreate('player', wtKey(next), {}, {}, 3), n2);
  if (kind === 'explorar') { w.inTile = home; w.owed = 1; w.left = Math.max(0, w.left - 1); return true }
  const a = { id: ++w.seq, kind: 'bandit', tile: next, str: foe, stay: kind === 'invasao' ? 3 : 0 }; w.actors.push(a);
  wtSetEnc(G2, a, b, kind === 'defesa' ? 'npc' : 'player'); return true;
}
// meu=1 (Ataque no tile real): o POI inimigo mais perto do alvo já é seu (a reposição dos soldados nasce nele). Chamada por tbPoiOpts (local/tilebattle.js).
function mundoScnPois() {
  if (new URLSearchParams(location.search).get('meu') !== '1') return;
  const S = WORLD.tileS, main = S && S.main && S.main.poi; if (!main) return;
  const c = (WORLD.pois || []).filter(p => p !== main && !p.show && !p.war && (p.owner === 'bandit' || typeof p.owner === 'number'))
    .sort((a, b) => Math.hypot(a.cx - main.cx, a.cz - main.cz) - Math.hypot(b.cx - main.cx, b.cz - main.cz))[0];
  if (c) poiSetOwner(c, 'player');
}
// morrer=S: depois de S segundos jogando dentro de um tile (mapa mundi fechado, sem painel), o comandante cai (die(), como se os inimigos o tivessem derrubado).
function mundoScnDie(secs) {
  if (!secs) return;
  let t0 = 0;
  const id = setInterval(() => {
    if (!G.running || P.dead || WM.open || G.panel || wtX().inTile === null) { t0 = 0; return }
    if (!t0) { t0 = performance.now(); return }
    if (performance.now() - t0 >= secs * 1000) { clearInterval(id); P.hp = 0; die() }
  }, 500);
}

// Cenários da 8.7 T2 (raid=caminho|saque|defesa): a capital é o alvo de uma raid pronta; caminho = a 3 a 5 tiles, batalhão fora; saque = já sitiando, batalhão fora (deixe as ações passarem);
// defesa = a 1 tile, batalhão de 20 dentro da capital. ouro=N e armazem=1 valem (o armazém começa com recursos para ver o saque).
function mundoScnRaid(q) {
  const m = q.get('raid'); if (!m || wtX().init) return false;
  const G2 = wtGraph(), home = G2.inicio.id, w = wtX();
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions();
  P.coins = q.has('ouro') ? +q.get('ouro') : 1000;
  if (q.get('armazem')) for (const [id, n] of [['tora', 60], ['minerio', 40], ['carne', 50]]) storeAddTo(shOf(), id, n);
  wtInit(G2, true); w.actors = []; w.turn = 'leader'; wtCommanderBegin(G2);
  const b = wtEnsureBat(G2); BAT.kinds.forEach((kd, i) => batGain(b, kd, i === 0 ? 20 : 0));
  const rg = wtRng(G2), a = wtRaidSpawn(G2, home, rg, q.has('inim') ? { str: +q.get('inim') } : null); if (!a) return false;
  const nb = G2.adj[home].map(x => x.to).find(t => !G2.nodes[t].mar && G2.nodes[t].tema !== 'cidade' && G2.nodes[t].tema !== 'vila');
  if (m !== 'defesa' && nb !== undefined) { b.tile = wtKey(nb); b.de = home }   // o batalhão sai da capital
  if (m === 'defesa' && nb !== undefined) a.tile = nb;
  if (m === 'saque') { a.tile = home; wtRaidArrive(G2, a, rg) }
  return true;
}

// Cenários da 8.9 (reb=gatilho|carta|ataque|sorteio e dung=portal; soldados=N): a cidade NPC mais perto da capital vira sua; o batalhão de 30 fica num tile de terra vizinho dela
// (b.de = a cidade). gatilho = humor -4 sem rebelião (encerre o turno); carta = rebelião nova no turno do Líder, com o cartão aberto; ataque e sorteio = rebelião em curso e já
// escolhida (lutar), no turno do Comandante. dung=portal: o comandante já está no tile da capital e a torre marcou esse tile nesta rodada (o portal nasce ao abrir o tile).
function mundoScnRebel(q) {
  const m = q.get('reb'), d = q.get('dung'); if ((!m && !d) || wtX().init) return false;
  const G2 = wtGraph(), home = G2.inicio.id, H = G2.nodes[home], w = wtX();
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = 3; STATE.rd.actions = maxActions(); P.coins = q.has('ouro') ? +q.get('ouro') : 1000;
  wtInit(G2, true); w.actors = []; w.turn = 'leader'; wtCommanderBegin(G2);
  const b = wtEnsureBat(G2); BAT.kinds.forEach((kd, i) => batGain(b, kd, i === 0 ? (q.has('soldados') ? +q.get('soldados') : 20) : 0));
  if (d) { w.dung = [{ tile: home, r: STATE.round }]; w.inTile = home; w.owed = 1; w.left = Math.max(0, w.left - 1); return true }
  const city = G2.nodes.filter(n => n.tema === 'cidade' && !n.home).sort((a, c) => Math.hypot(a.x - H.x, a.z - H.z) - Math.hypot(c.x - H.x, c.z - H.z))[0]; if (!city) return false;
  wtAnnex(G2, city.id); tileSt(wtKey(city.id)).humor = RAID_MOOD_MIN;
  if (m === 'gatilho') return true;
  wtRebelStart(G2, city.id); w.log = [];
  if (m === 'carta') { w.turn = 'leader'; STATE.phase = 'leader'; setTimeout(() => { if (typeof wm3RebelCard === 'function') wm3RebelCard() }, 2200); return true }
  wtRebelChoose(G2, 'fight');
  const nb = G2.adj[city.id].map(x => x.to).find(t => !G2.nodes[t].mar && G2.nodes[t].tema !== 'cidade' && G2.nodes[t].tema !== 'vila');
  if (m === 'ataque' && nb !== undefined) { b.tile = wtKey(nb); b.de = city.id }
  return true;
}

// Cenários da economia por tile (8.4; parâmetros no topo do arquivo). Monta a partida no turno do Comandante, rodada 1, com os tiles anexados e o armazém pedidos.
function mundoScnEcon(q) {
  if (!['terras', 'vila', 'cidade', 'armazem', 'ouro', 'nivel', 'indep', 'caravana'].some(k => q.has(k)) || wtX().init) return false;
  const G2 = wtGraph(), home = G2.inicio.id, H = G2.nodes[home], land = G2.nodes.filter(n => !n.mar && !n.home);
  const dist = n => Math.hypot(n.x - H.x, n.z - H.z);
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = +q.get('nivel') || 1; STATE.rd.actions = maxActions();
  if (q.has('ouro')) P.coins = +q.get('ouro');
  if (q.get('indep') === '1') TILE_ECON.indepChance = 1;
  for (const n of land.slice().sort((a, b) => dist(a) - dist(b)).slice(0, +q.get('terras') || 0)) wtAnnex(G2, n.id);
  if (q.get('cidade') === '1') { const c = land.filter(n => n.tema === 'cidade').sort((a, b) => dist(a) - dist(b))[0]; if (c) wtAnnex(G2, c.id) }
  if (q.get('vila') === '1') {   // a vila mais longe da capital cujos vizinhos não são seus
    const v = land.filter(n => n.tema === 'vila' && wtOwnedNear(G2, n.id) === 0).sort((a, b) => dist(b) - dist(a))[0]; if (v) wtAnnex(G2, v.id);
  }
  const sh = shOf(), arm = q.get('armazem');
  if (arm === 'cheio') for (let i = 0; i < WH_SLOTS; i++) sh.store[i] = { id: 'tora', n: TILE_ECON.storeStack };
  else if (arm) for (const [id, n] of [['tora', 30], ['minerio', 20], ['carne', 25], ['couro', 10]]) storeAddTo(sh, id, n);
  wtInit(G2, true); wtX().actors = []; wtX().turn = 'leader'; wtCommanderBegin(G2); const b = wtEnsureBat(G2);
  if (q.has('caravana')) mundoScnCaravan(G2, q.get('caravana'), home, dist, b);
  return true;
}
// Cenários da 8.6 (caravana=...): a cidade de estrada mais perto da capital vira o destino de uma caravana sua já criada (pula o custo). caravana=1 só a rota pronta;
// emb = um bando de 10 no mesmo tile que a caravana, a um passo do batalhão (interceptar ou deixar saquear); junto = o batalhão já está no tile da carroça (para entrar e ver
// a carroça na estrada); sem = nenhuma caravana (para comparar a falta de suprimento ao encerrar o turno).
function mundoScnCaravan(G2, mode, home, dist, b) {
  if (mode === 'sem') return;
  const dst = G2.nodes.filter(n => n.tema === 'cidade' && n.id !== home && wtPath(G2, home, n.id, 'road')).sort((a, c) => dist(a) - dist(c))[0]; if (!dst) return;
  const rt = wtPath(G2, home, dst.id, 'road'), w = wtX(), mid = rt.nodes[1];
  const a = { id: ++w.seq, kind: 'caravan', own: 'player', city: home, tile: home, route: rt.nodes, ri: 0, dir: 1, stay: 0, str: CVN.guards, cargo: 'food', amb: 0 };
  w.actors.push(a);
  if (mode === 'emb' || mode === 'junto') { a.tile = mid; a.ri = 1 }
  if (mode === 'emb') w.actors.push({ id: ++w.seq, kind: 'bandit', tile: mid, str: 10, stay: 0 });
  if (mode === 'junto') { b.tile = wtKey(mid); b.de = home }
}

// Cenários da feature 17 T4 (mini=fala|cartao|deixar|ress; parâmetros no topo do arquivo). fala e ress começam dentro do tile carregado (tile=...), no turno do Comandante;
// cartao e deixar começam no turno do Líder, com os cartões de anexar já na fila (o cartão abre sozinho).
function mundoScnMini(q) {
  const k = q.get('mini'); if (!k || wtX().init) return false;
  const G2 = wtGraph(), w = wtX(), home = G2.inicio.id, H = G2.nodes[home], dist = n => Math.hypot(n.x - H.x, n.z - H.z);
  G.introBook = false; STATE.phase = 'commander'; STATE.round = 1; STATE.rd.lvl = +q.get('nivel') || 1; STATE.rd.actions = maxActions();
  P.coins = q.has('ouro') ? +q.get('ouro') : 1000;
  wtInit(G2, true); w.actors = []; w.turn = 'leader'; wtCommanderBegin(G2);
  const b = wtEnsureBat(G2); BAT.kinds.forEach((kd, i) => batGain(b, kd, i === 0 ? (q.has('soldados') ? +q.get('soldados') : 10) : 0));
  if (k === 'cartao' || k === 'deixar') return mundoScnMiniCard(q, k, G2, dist);
  w.inTile = w.local; w.owed = 1; w.left = Math.max(0, w.left - 1); b.tile = wtKey(w.local); b.de = home;
  const id = w.local, m = mfOf(G2, id); if (!m) return true;
  if (q.has('pers')) m.pers = q.get('pers');
  if (q.has('req')) m.req = q.get('req');
  if (m.req === 'favores') { m.favN = 3; mundoScnMiniPois() }
  if (q.get('armazem') === 'trib') storeAddTo(shOf(), m.item, MINIFAC.tribQty);
  if (k === 'ress') {
    mfAnnex(G2, id, 'player', true, 'tributo');
    for (const p of WORLD.pois || []) if (!p.show && p.owner === 'player') { poiX().since[p.id] = -9; poiGarrisonSync(p) }   // vendedores já no lugar
    const p = (WORLD.pois || []).find(x => x.owner === 'player' && x.svcSpec && x.svcSpec.length), s = p && p.svcSpec[0];
    if (s) mundoScnMiniAt(s.x + 1.6, s.z, s);
    return true;
  }
  const v = WORLD.home && WORLD.home.half > 1 && WORLD.home.leader, mp = (WORLD.pois || []).find(p => p.main && !p.show);
  if (v) mundoScnMiniAt(v.x + 1.8, v.z + 1.2, v, v.y);
  else if (mp) { const s = mfLeaderSpot(mp); mundoScnMiniAt(s[0] + 2.4, s[1] + 2.4, { x: s[0], z: s[1] }) }
  return true;
}
// Põe o jogador em (x,z) olhando para `at` (y = altura do chão, se já conhecida).
function mundoScnMiniAt(x, z, at, y) {
  const f = y === undefined ? freeSpot(x, z, 0.5, 1.8, 0.45) : [x, z];
  P.x = f[0]; P.z = f[1]; P.y = (y === undefined ? tH(P.x, P.z) : y) + 0.1; P.vx = P.vz = P.vy = 0; P.camY = P.y; P.yaw = Math.atan2(-(at.x - P.x), -(at.z - P.z));
}
// Favores: garante 2 POIs secundários dos bandidos e 1 neutro (para os três tipos de missão aparecerem).
function mundoScnMiniPois() {
  const sec = (WORLD.pois || []).filter(p => !p.main && !p.show && !p.war && p.type !== 'ruins').sort((a, b) => a.id - b.id);
  const band = sec.filter(p => p.owner === 'bandit'), free = sec.filter(p => p.owner === 'free');
  for (const p of free.slice(1)) { if (band.length >= 2) break; poiSetOwner(p, 'bandit'); band.push(p) }
  if (!free.length && band.length > 2) poiSetOwner(band[band.length - 1], 'free');
}
// cartao/deixar: tiles de terra neutros perto da capital já na fila do cartão (rodada anterior); o cartão abre sozinho no turno do Líder.
function mundoScnMiniCard(q, k, G2, dist) {
  const w = wtX(), land = G2.nodes.filter(n => mfLand(n) && tileOwner(wtKey(n.id), null) == null).sort((a, b) => dist(a) - dist(b));
  let ids = land.slice(0, Math.max(1, +q.get('n') || 4)).map(n => n.id);
  if (k === 'deixar') {   // um tile neutro com dois vizinhos de terra que passam à facção 3
    const t = land.find(n => G2.adj[n.id].filter(a => mfLand(G2.nodes[a.to])).length >= 2); if (!t) return true;
    G2.adj[t.id].map(a => a.to).filter(x => mfLand(G2.nodes[x]) && x !== t.id).slice(0, 2).forEach(x => wtAnnex(G2, x, 3)); ids = [t.id];
  }
  for (const id of ids) mfCardQueue(G2, id, 'req', false);
  for (const e of mfQueue()) e.r = 1;
  STATE.round = 2; w.turn = 'leader'; STATE.phase = 'leader'; STATE.rd.actions = maxActions();
  setTimeout(() => { rollPolicy(); if (STATE.pol.pending) showPolicy() }, 2200);
  return true;
}
