# Tarefa T4: conversa com o líder, guerra, tributo, missões, cartão e ressentimento

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regras 6 a 10)
**Objetivo:** o jogador anexa tiles de mini-facção pela conversa com o líder (luta, tributo ou favores), recebe o cartão de anexar no turno do Líder seguinte e, se tomar à força quando pediam outra coisa, o tile fica ressentido.
**Estado:** pendente. **Modelo:** opus. **Effort:** alto. **Paralela com:** nenhuma.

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

## Ao terminar
Atualizar a linha da tarefa na feature, `docs/MAPA.md`, decisões (T4-n) em `decisoes.md`, resumo abaixo; `/fechar-tarefa` (commit na branch, sem push nem merge).

## Resumo para o usuário
(preencher)

## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T4-conversa-e-anexacao.md e execute.`
