# Correções da V1 da feature 17 (lista do usuário, 2026-12-13)

Duas sessões em paralelo, com arquivos separados. Registre decisões em `decisoes.md` (C1-n, C2-n). Ao terminar: `/fechar-tarefa` (testes, navegador, commit na própria branch, sem push nem merge).

## C1: Livro, batalhões, cartão e textos (Sonnet, médio)
**Arquivos seus:** `js/ui/bookbat.js`, `js/ui/book.js`, `index.html` (CSS das abas), `js/texts/battalion-texts.js`, `js/macro/worldturn.js` (`wtDonate`/`wtDonateCheck`), `js/macro/battalion.js`, `js/ui/mundoturno.js`, `js/ui/mftalk.js`, `js/texts/minifac-texts.js`, `js/modifiers/minifac-modifiers.js`, `js/modifiers/worldturn-modifiers.js`, testes `tests/macro/worldturn.js`, `tests/macro/anexar.js`. **Não toque** em `mundo3d.js`, `poisite.js`, `poigame.js`, `minifac.js`, `mfannex.js`, `mflocal.js`, `tilecompose.js`, `missions.js` (são da C2).
1. **Abas do Livro:** volte as abas originais ao tamanho de antes e ponha as abas novas (a ⚔ Batalhões e as futuras) numa **fileira na parte de baixo do Livro**.
2. **Textos menos explícitos:** tire os parênteses ("5 soldados (com o comandante)" -> "5 soldados") e revise todos os textos da feature (aba Batalhões, cartão, conversa) cortando explicação de mecânica. Os efeitos das opções do cartão ("O tile passa a ser seu. Gasta 1 ação do Líder.") saem. O "?" do ressentimento (`minifac-texts.js`) continua explicando (pedido do usuário).
3. **Nome do batalhão em todo lugar:** o nome renomeado aparece também no mapa mundi (menu do botão direito, caixa do batalhão) e no modo Líder, no lugar de "Nº". Hoje renomear e clicar com o botão direito mostra o nome antigo.
4. **Transferir entre tiles diferentes:** os batalhões não precisam estar no mesmo tile nem numa cidade/vila; a ação gasta representa o transporte. Continua: 1 ação (do Líder no turno dele, do Comandante no dele), não durante encontro pendente nem com o comandante dentro de um tile (Campo). O popup lista todos os seus outros batalhões. Isso muda a regra fechada da rodada 16 ("doar só dentro de cidade ou vila") por pedido do usuário: anote no `decisoes.md` e em `docs/features/17_batalhoes-passagens-minifaccoes.md` (regra 1).
5. **Motivo do botão apagado não aparece no hover:** botão `disabled` não dispara eventos de mouse; ponha o `title` num invólucro (span) ou use um tooltip próprio. Confira no navegador.
6. **Cartão de anexar não gasta ação do Líder** (remova `MINIFAC.annexAct` do uso): funciona como qualquer cartão de política.

## C2: mundo, POIs e mini-facções (Opus, alto)
**Arquivos seus:** `js/local/poisite.js`, `js/local/poigame.js`, `js/local/pois.js`, `js/local/mflocal.js`, `js/local/tilecompose.js` e o que for preciso da ponte do tile, `js/macro/minifac.js`, `js/macro/mfannex.js`, `js/macro/wtraid.js`, `js/missions.js`, `js/macro/wtmission.js`, `js/ui/mundo3d.js`, `js/ui/minifacflag.js`, `js/texts/poi-texts.js`, `js/texts/map-texts.js`, `js/ui/mundoscn.js`, `js/core/save.js`/`state.js` se precisar, `rounds.js` ou `game.js` só para o bug do turno, testes `tests/macro/minifac.js`, `raid.js`, `missao.js`. **Não toque** nos arquivos da C1 (sobretudo `minifac-texts.js`, `mftalk.js`, `worldturn.js`; se precisar de texto novo, ponha em `poi-texts.js` ou `map-texts.js`).
1. **BUG grave: "Encerrar turno" no cenário 56 (`?mundo=1&auto=1&mute=1&seed=11&bandidos=inicio&bats=3&soldados=20&cofre=5000`) não leva à sala do Líder.** Também impediu testar o cenário 59 (`sitio=fazenda&ped=bandido&ouro=1000`). Ache a causa (erro no console? `mfRound`, fila `mfq`, `facDueList`, cartão `mfanexar`?) e confirme que no jogo normal (`?mundo=1` sem cenário) o fim do turno também funciona.
2. **Lugares com facção "Neutro"** (ex.: São Martinho do Despenhadeiro, semente 11): se for vila ou tile de terra, mostre a mini-facção; se for cidade neutra (facções NPC no mapa só na 8.11), documente como esperado e mostre algo coerente.
3. **Hover do POI:** "Domínio: {nome da mini-facção ou do bando}". "Domínio: neutro (limpo)" só para o POI que o **jogador** limpou.
4. **POI sem bandidos não tem baú** (o baú de recompensa é só de POI dos bandidos).
5. **POIs neutros sem NPC** no cenário 58 (`sitio=fazenda&ped=neutro&ouro=1000`): a T4 disse ter dado moradores aos POIs `'free'`; confira e conserte.
6. **Colisão na ponte** do tile Curral de Santa Helena (cenário 58, semente 11), em `X 6.4 Y 11.0 Z 290.7`.
7. **POIs da cidade:** na cidade do jogador todos os POIs vieram com bandidos. Aplique a mesma regra (30% a 70% com bandidos) aos POIs das cidades. **Regra nova do usuário:** em cidades de facção (sua ou NPC) os bandidos **não retomam** POI (sem troca; o que você limpa fica limpo).
8. **Modo criativo:** a caixa de informações do tile no mapa mundi mostra a personalidade (e o requisito) da mini-facção.
9. **Favores com prazo** (ajuste do usuário: valem **só na rodada em que foram dados**, `FAVOR_ROUNDS = 1`; C2-11): se o jogador não cumprir as missões de favor em 3 rodadas, elas somem e a próxima conversa dá favores novos; o prazo aparece como nas outras missões. Número em arquivo novo `js/modifiers/favor-modifiers.js` (`FAVOR_ROUNDS`, com comentário; era 3, ficou 1) e a linha `<script>` no `index.html` junto dos outros modificadores (a única linha de `index.html` que a C2 toca).
Cenários: ajuste os existentes se preciso; a galeria é regerada pela sessão pai na junção.

**Estado da C2:** feita e verificada (2026-12-14). Testes: `node tests/macro/run.js`, `macro/minifac.js` (com caso novo da cidade), `raid.js`, `missao.js`, `anexar.js` e `node tests/smoke.js` OK. Navegador: cenários 56, 58, 59, mf-vila, mf-hospitaleiras e jogo normal `?mundo=1` (3 rodadas). Decisões C2-1 a C2-11 (C2-10 e C2-11: ajustes pedidos depois: só Anexar ocupa vaga no limite da rodada; favores valem só na rodada dada). Pendências: o item 1 não reproduziu como erro por automação (C2-1: blindagem da marcha); a ver jogando: duração da marcha do fim do turno (x2, teto de 12 s) e o nome aleatório da cidade da vila diferente do nome do tile (fora do escopo).

---

# Lote 2 (teste do usuário com BUILD_ID 8.10-C1C2, 2026-12-14)

Capturas do usuário (pode abrir com a ferramenta de leitura de imagem): `C:/Users/guilh/AppData/Local/Temp/claude/f0a271387c4757f4/1334eb43-f4ba-4beb-a6f8-041427c28725/images/1.png` (sala depois de Encerrar turno), `C:/Users/guilh/AppData/Local/Temp/claude/f0a271387c4757f4/1334eb43-f4ba-4beb-a6f8-041427c28725/images/2.webp` (aba Batalhões), `C:/Users/guilh/AppData/Local/Temp/claude/f0a271387c4757f4/1334eb43-f4ba-4beb-a6f8-041427c28725/images/3.png` (menu do botão direito no mapa mundi), `C:/Users/guilh/AppData/Local/Temp/claude/f0a271387c4757f4/1334eb43-f4ba-4beb-a6f8-041427c28725/images/4.png` (Mapa M do Forte do Rochedo). Cenário usado: `?mundo=1&auto=1&mute=1&seed=11&bandidos=inicio&bats=3&soldados=20&cofre=5000` (nº 56). Não mexa no `BUILD_ID` (é da sessão pai).

## C3: fluxo do turno e interface (Opus)
**Arquivos:** `js/core/game.js`, `js/rounds.js`, escritório/sala do Líder (onde estiver), `js/ui/mundoturno.js`, `js/ui/mundo3d.js`, `js/ui/book.js`, `js/ui/bookbat.js`, `index.html` (CSS das abas), `js/texts/map-texts.js`, `js/texts/battalion-texts.js`, `js/texts/worldturn-texts.js`, `js/macro/worldturn.js`, `js/ui/mundoscn.js` se o bug for do cenário. Não toque nos arquivos da C4.
1. **Encerrar turno continua errado:** o usuário clicou em Encerrar turno no cenário 56 e "nasceu" na sala da captura 1: o escritório aparece incompleto/flutuando, a câmera fora do lugar (dica "Chegue perto da mesa e aperte E"). A C2 dizia que o turno chegava ao escritório na automação: compare com o que a captura mostra (sala montada errado, jogador fora dela?) e confira no navegador **com captura de tela**, não só pelo estado. Teste também no jogo normal (`?mundo=1` sem cenário).
2. **Nome do batalhão no menu do botão direito do mapa mundi:** as linhas ainda dizem "Seu batalhão 1 (20)" (captura 3); use o nome (ex.: "Batalhão teste (20)"). Procure todo lugar que ainda mostra "Seu batalhão N"/"Nº".
3. **Aba Batalhões (fileira de baixo):** mesmo tamanho das abas de cima e outro ícone (não ⚔, que é da Guerra; sugestão 🛡).
4. **Depois de entrar num tile e sair, não dá mais para selecionar o batalhão** no mapa mundi. Ache e conserte.

## C4: POIs e mini-facções (Opus)
**Arquivos:** `js/local/poisite.js`, `js/local/poigame.js`, `js/local/pois.js`, `js/local/mflocal.js`, `js/macro/minifac.js`, `js/macro/mfannex.js`, `js/local/battle.js`/`entities.js` só se for a cor dos guardas, `js/ui/bookmap.js` (Mapa M), `js/texts/poi-texts.js`, `js/texts/minifac-texts.js`. Não toque nos arquivos da C3.
5. **"Domínio: você" -> "Domínio: {nome da sua facção}"** (`STATE.fac.name`). Vale também para o "Facção: Minha facção" do Mapa M (captura 4).
6. **POI com o dono errado:** no tile Forte do Rochedo (semente 11), um POI ("Porto Trovão" na captura 4) aparece como da sua facção sem ser. Ache a causa (POI de cidade/capital confundido com o tile? `mundoTileOwnerNow`? id de POI repetido entre tiles em `STATE.pois`?).
7. **Guardas de POI de mini-facção com a cor da sua facção:** devem usar o creme da mini-facção (como os defensores do Ataque).
8. **Moradores aparecem na hora** ao conquistar um POI dos bandidos: devem aparecer só na rodada seguinte (regra antiga `POIX.civDelay`, `STATE.poiX.since`/`conq`; vale para POI limpo que fica com a mini-facção e para o seu).
