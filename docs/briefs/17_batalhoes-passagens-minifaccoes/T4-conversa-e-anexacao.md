# Tarefa T4: conversa com o líder, guerra, tributo, missões, cartão e ressentimento

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regras 6 a 10)
**Objetivo:** o jogador anexa tiles de mini-facção pela conversa com o líder (luta, tributo ou favores), recebe o cartão de anexar no turno do Líder seguinte e, se tomar à força quando pediam outra coisa, o tile fica ressentido.
**Estado:** feita e verificada (2026-12-13). **Modelo:** opus. **Effort:** alto. **Paralela com:** nenhuma.

## O que já existe (T1 a T3 na branch)
- Ficha da mini-facção: `STATE.tiles['w'+id].mf`, lida por `mfOf(G,id)`/`mfInfo(G,id)` (`js/macro/minifac.js`): `pers` (ind|mer|hos), `req` (luta|tributo|favores), `item` do tributo, `favN` (1 a 3), nomes `kn`/`bn`, bandeira. Números em `MINIFAC` (`js/modifiers/minifac-modifiers.js`), nomes em `js/texts/minifac-texts.js`.
- Limpar POI de bandidos entrega o POI ao dono do tile (`mundoClearOwner`, `poisite.js`; `'free'` = neutro da mini-facção). `SAVE_VERSION` 36 (esta tarefa sobe para 37 se mudar o estado).

## O que fazer
1. **Ajustes herdados da T3 (aprovados pelo usuário em 2026-12-13):**
   - POIs `'free'` (da mini-facção) **têm moradores e serviços abertos** (lojas, pousada etc.), como POI de dono. "Sem negociação" era só diplomacia.
   - **Vila neutra também tem mini-facção** (hoje `mfLand` exclui vila): o **prefeito** é o líder. Cidade neutra e capital continuam sem (viram facções NPC na 8.11).
   - O Ataque ao tile de bandidos/neutro (`battleAnnex`, `tbRetakeWin`) **não entrega mais o tile**: gera o cartão de anexar. Retomar tile SEU tomado por raid continua devolvendo na hora (8.7).
   - Ao anexar, todos os POIs `'free'` do tile (inclusive os guardados em `STATE.tiles[chave].poi.pois`) passam ao novo dono.
2. **Líder da mini-facção:** NPC no POI principal (na vila, o prefeito) com `[E] Falar`. Caixa de diálogo na ordem: saudação (por personalidade) -> jogador escolhe "Quero esta terra sob o meu estandarte." -> reação (por personalidade, com variação quando o requisito foge dela) -> condições (por requisito) -> opções -> reação. Opções: guerra (sempre), tributo (só se `req` = tributo; botão mostra ◉1.000 + 10 do item; paga do saldo e do armazém, sem dívida), favores (só se `req` = favores), "Outro dia".
3. **Guerra declarada:** fala do jogador, fala do líder, fade e o jogador reaparece **fora da cidade/POI principal, na entrada do tile, com os soldados ao lado**. **Sem caixa de escolha:** se ele entrar e atacar, começa o Ataque (reaproveite `tbRetakeStart`/`tbRetakeTick` e o começo pela borda da rebelião, `REBT.enter`); se for a outros POIs ou sair do tile, nada acontece (sem punição). Os defensores da mini-facção usam uniforme creme (como `BATTLE.geo.rebel` veste os rebeldes).
4. **Chegar atirando:** atacar a gente da mini-facção sem conversar também abre o Ataque. Vencer conta como conquista à força.
5. **Favores (Hospitaleiras):** `favN` missões no quadro do tile (reaproveite `missions.js`/`wtmission.js` da 8.8), **todas disponíveis de uma vez, em qualquer ordem**: limpar um POI de bandidos do tile; resgatar um cidadão (jaula num POI de bandidos; motivos sorteados em `textos.md`); entregar algo num POI do tile. Entrega **nunca** em POI de bandidos; se o tile não tiver 2+ POIs neutros, a missão de entrega não aparece; se a troca levar o POI para os bandidos, a missão espera (não falha).
6. **Cartão de anexar** (como `poianexar`, `poigame.js`), no turno do Líder seguinte ao requisito cumprido ou à vitória no Ataque: **Anexar** (gasta 1 ação do Líder) / **Deixar**. Limite **2 por rodada, +1 por nível da facção** (modificador); o excedente espera a rodada seguinte, sem se perder. "Deixar": se o tile faz fronteira (aresta do grafo) com tile de outra facção, essa facção o anexa (mais vizinhos vence; empate sorteia); sem fronteira, volta à mini-facção.
7. **Ressentimento** (conquista à força quando `req` != luta, com ou sem guerra declarada): ficha do tile por 3 rodadas (modificador): renda do tile pela metade (`wtIncome`/`tileCityFlat`) e vendedores dos POIs do tile **no lugar, mas recusando negociar**, com uma fala sorteada. A caixa de informações do tile no mapa mundi mostra "Ressentidos" e um "?" com hover (motivo, efeitos, rodadas restantes).
8. **Cenários** em `MUNDO_SCN` (`js/ui/mundoscn.js`) e galeria (`cd tests && node cenarios-mundo.js`): líder de cada personalidade/requisito, tributo com e sem dinheiro, favores com missões, guerra declarada, cartão com limite cheio, tile ressentido, vila neutra.

## Textos
Todos em `docs/briefs/17_batalhoes-passagens-minifaccoes/textos.md` (aprovados pelo usuário). Vão para `js/texts/minifac-texts.js`. Nenhum toast novo.

## Ler só isto
Este briefing; `textos.md`; a feature 17 (regras 6 a 10); `docs/MAPA.md` (Etapa 8.5, 8.7, 8.8, 8.9 e a linha da T3); os arquivos citados.

## Fora do escopo
Doar/Vender tile e facções NPC conquistando tiles (8.11); mini-facção exigindo guerra por vingança.

## Testes
`node tests/macro/minifac.js`, `raid.js`, `missao.js`, `tileecon.js`, `toll.js`, `worldturn.js`; teste Node novo da anexação (limite, "Deixar" com fronteira, ressentimento); navegador `?mundo=1&auto=1&mute=1` pelos cenários. `tile.js` (2) e `tilewar.js` (1) já falham na base; `grafo.js` estoura o tempo nesta máquina.

## Pendências encontradas
- Testes: `minifac`, `raid`, `missao`, `tileecon`, `toll`, `worldturn`, `run`, `anexar` (novo) sem falha; `tile.js` (2) e `tilewar.js` (1) falham como na base; `grafo.js` e `smoke.js` não rodaram (tempo/Playwright não instalado neste worktree).
- Navegador (semente 11, sem erro no console): conversa e as três condições, favores (as 3 missões, jaula, entrega), tributo na vila (prefeito), guerra declarada (fade, entrada, Ataque creme, vitória -> cartão sem ressentimento), chegar atirando (vitória -> anexar -> ressentido 3 rodadas, renda x0,5), vendedor recusando, caixa "Ressentidos ?", cartões (limite 2 no nível 1, Anexar gasta a ação, Deixar com e sem fronteira). O Ataque a tile dos bandidos -> cartão foi conferido no teste macro (`anexar.js`), não na tela.
- Fora do escopo: numa vila neutra carregada o HUD diz "(sua cidade)" (`cityinfo` em `game.js`, anterior à T4; decisão T4-12).
- Para o teste do usuário: ritmo das falas, leitura da caixa de diálogo, quantidade de defensores creme.

## Ao terminar
Atualizar a linha da tarefa na feature, `docs/MAPA.md`, decisões (T4-n) em `decisoes.md`, resumo abaixo; `/fechar-tarefa` (commit na branch, sem push nem merge).

## Resumo para o usuário
Agora dá para entrar num tile neutro e **falar com o líder** da mini-facção ([E] Falar; na vila neutra é o prefeito). A conversa tem saudação, o seu pedido, a reação do líder (que muda quando o pedido foge da personalidade dele) e a condição: lutar, pagar tributo (◉1.000 + 10 de um item, do armazém e da bolsa) ou fazer favores (missões de limpar um POI dos bandidos, resgatar alguém de uma jaula e entregar um pacote, no Livro > Missões > Favores). Também dá para declarar guerra: a tela escurece, você volta à entrada do tile com os soldados e o Ataque começa ao chegar ao prédio principal (na vila, na borda), contra defensores de uniforme creme. Atirar num morador ou guarda dos POIs neutros também abre a guerra.
Cumprida a condição ou vencido o Ataque, no turno do Líder seguinte chega o cartão **Anexação**: Anexar (gasta 1 ação) ou Deixar (a facção vizinha com mais fronteira fica com ele, ou o tile volta à mini-facção). São 2 cartões por rodada no nível 1 (+1 por nível); o resto espera. Tile tomado à força quando pediam tributo ou favores fica **ressentido** por 3 rodadas: renda pela metade e vendedores que recusam negociar; no mapa mundi a caixa do tile mostra "Ressentidos" com um "?". POIs neutros agora têm moradores e serviços, e o Ataque a tile dos bandidos também passa pelo cartão (retomar um tile seu tomado por raid continua devolvendo na hora).
Cenários: `cenarios/cenarios-mundo.html`, cartões `mf-*` (13).

## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T4-conversa-e-anexacao.md e execute.`
