# Feature 17: batalhões no Livro, fim das passagens e mini-facções (etapa 8.10)

**Status:** V1 entregue (2026-12-13), aguardando teste. Cenário da feature inteira: nº 56 de `cenarios-mundo.html` (`bandidos=inicio&bats=3&soldados=20&cofre=5000`); por mecânica: 20 e 57 a 74.
**Branch:** `etapa-8-10`
**Tipo:** feature (atrás de `?mundo=1`)

## Objetivo
O jogador gerencia batalhões numa aba do Livro; os tiles de passagem somem; todo tile neutro ou de bandidos tem uma mini-facção local (nome, bandeira, personalidade) que dita como o tile pode ser anexado; os POIs de bandidos mudam com o tempo.

## Critério de sucesso
- [ ] Aba **Batalhões** no Livro: criar, renomear, transferir (barra deslizante), ver no mapa.
- [ ] Nenhum tile `passagem` no mundo novo (nem em saves antigos ao carregar).
- [ ] Todo tile neutro/de bandidos tem mini-facção com nome e bandeira; POI conquistado segue a regra de posse abaixo.
- [ ] POIs de bandidos: 30% a 70% por tile, troca a cada 2 a 5 rodadas.
- [ ] Anexar por guerra, tributo ou favores; cartão do Líder; ressentimento ao "chegar atirando".

## Regras
1. **Batalhões (aba do Livro):** esquerda = botão "Novo batalhão" + lista de cards (nº à esquerda, nome, soldados contando o líder); direita = nome (+ editar), soldados (+ transferir), localização (+ ver no mapa). Criar: turno do Líder, 1 ação + ◉1.000, escolhe a cidade de nascimento. Transferir: barra deslizante, entre quaisquer dois batalhões seus (**sem exigir mesmo tile nem cidade/vila**: a ação gasta é o transporte; mudado em 2026-12-13 por pedido do usuário, antes era só dentro de cidade ou vila), **gasta 1 ação** (do Líder no turno do Líder, do Comandante no turno dele). Nome padrão "1º Batalhão"...
2. **Passagem some:** os tiles de passagem ganham tema (recurso, ruína ou fortaleza, conforme o terreno); sai a opção de proporção na criação do mundo; saves antigos convertem ao carregar.
3. **Mini-facção local:** todo tile neutro ou de bandidos (mesmo sem POI principal). Sem negociação, caravana ou relação. Nome próprio e bandeira (fundo creme para mini-facção, preto para bandidos; nenhuma facção usa essas cores). Nomes de listas grandes (~60 de cada), sem repetir no mesmo mundo até acabar.
4. **Posse do POI segue o tile:** conquistar POI de tile neutro/seu/de outra facção -> o POI fica com o dono do tile; conquistar POI de tile de **bandidos** -> fica com a mini-facção local.
5. **POIs de bandidos** (também nos POIs das cidades e da capital, 30% a 70%; em cidade, sua ou de facção, os bandidos **não retomam**: o que se limpa fica limpo; C2-7): cada tile sorteia 30% a 70% dos POIs secundários com bandidos; o POI principal começa com bandidos com 50% de chance. A cada 2 a 5 rodadas (sorteio por tile) o sorteio se repete; o principal, se neutro/bandidos, vira com 30% de chance; se conquistado por facção, nunca é sorteado. Só tiles neutros ou de bandidos; não troca com o jogador no tile nem em POI alvo de missão ativa.
6. **Personalidades:** Independentes (só conflito direto no POI principal: chegar atirando ou **declarar guerra** ao líder: diálogo, fade, o jogador reaparece fora da cidade com os soldados; **sem caixa de escolha**: se quiser atacar entra na cidade, senão vai a outros POIs ou deixa o tile, sem punição), Mercantis (◉1.000 + 10 itens de um tipo sorteado), **Hospitaleiras** (1 a 3 missões no tile, em qualquer ordem, todas disponíveis de uma vez). Cada uma tem 70% de pedir o requisito próprio e 15% de pedir cada um dos outros.
7. **Missões das Hospitaleiras** (valem só na rodada em que foram dadas, `FAVOR_ROUNDS`; vencidas somem e a próxima conversa dá favores novos; C2-11): limpar POI de bandidos, resgatar cidadão (jaula), entregar algo. Entrega **nunca** em POI de bandidos; precisa de 2+ POIs neutros no tile, senão a missão de entrega não aparece; se a troca levar o POI para os bandidos, a missão espera. Motivos variados (não só lenha) nos textos de resgate.
8. **Cartão de anexar** (como era o de POI) no próximo turno do Líder após cumprir o requisito: Anexar / Deixar. Limite **2 anexações por rodada, +1 por nível da facção** (só Anexar ocupa vaga; Deixar não conta, C2-10); o que passar espera a rodada seguinte. Anexar gasta 1 ação do Líder. Tile de bandidos limpo também gera o cartão. "Deixar": se faz fronteira com tile de outra facção, essa o anexa (mais vizinhos vence; empate sorteia); sem fronteira, fica com a mini-facção.
9. **Chegar atirando** (quando o requisito não era luta): **ressentimento** no tile por 3 rodadas: renda pela metade e vendedores dos POIs no lugar, mas se recusam a negociar, com fala. A caixa de informações do tile mostra "Ressentidos" com um "?" (hover: motivo, efeitos, rodadas restantes). Sem a regra de vizinhos exigirem guerra.
10. **Conversa com o líder** (caixa de diálogo): saudação -> jogador escolhe anexar -> líder reage -> líder fala das condições -> jogador escolhe -> líder reage. Textos: `js/texts/minifac-texts.js` (placeholders até a aprovação).

## Decisões tomadas
- 2026-12-13: guerra declarada sem caixa de escolha (fade e teleporte; o jogador decide andando). POIs da mini-facção têm moradores e serviços; vila neutra tem mini-facção (prefeito = líder); Ataque a tile de bandidos ou de mini-facção gera o cartão (retomar tile seu tomado por raid devolve na hora).
- 2026-12-13: usuário aprovou o briefing com os ajustes A, B, E, F, G; textos de diálogo em revisão (placeholders no código).

## Fora do escopo
- Mini-facção exigindo guerra por vingança; Doar/Vender tile e facções NPC conquistando tiles (8.11).

## Riscos
- Posse do POI pelo tile mexe em código das 8.5, 8.7 e 8.8 (missões "limpar POI"); conferir `node tests/macro/*` e `tests/mundo8*.js`.
- Guerra declarada reaproveita o Ataque (8.7/8.9), começando fora da cidade.

## Arquivos previstos
`js/ui/book.js` (aba), `js/macro/worldturn.js` (`wtDonate`, batalhões), `js/macro/graph.js` (passagem), `js/macro/wtraid.js`, `js/local/poisite.js`, `js/local/poigame.js`, `js/macro/wtmission.js`, `js/missions.js`, `js/ui/mundo3d.js`, `js/ui/mundoturno.js`; novos `js/macro/minifac.js`, `js/modifiers/minifac-modifiers.js`, `js/texts/minifac-texts.js`.

## Tarefas

| # | Tarefa | Depende de | Modelo | Effort | Paralela com | Sessão | Tamanho | Briefing | Estado |
|---|---|---|---|---|---|---|---|---|---|
| T1 | Aba Batalhões no Livro | - | sonnet | médio | T2 | nova (worktree) | M | `docs/briefs/17_batalhoes-passagens-minifaccoes/T1-batalhoes-no-livro.md` | feita (2026-12-13) |
| T2 | Fim das passagens | - | sonnet | médio | T1 | nova (worktree) | M | `docs/briefs/17_batalhoes-passagens-minifaccoes/T2-fim-das-passagens.md` | feita (2026-12-13) |
| T3 | Mini-facção local e POIs de bandidos que mudam | T1, T2 | opus (posse de POI sustenta várias etapas) | alto | - | nova | G | `docs/briefs/17_batalhoes-passagens-minifaccoes/T3-minifaccao-e-pois.md` | feita (2026-12-13) |
| T4 | Conversa, guerra declarada, tributo, missões, cartão e ressentimento | T3 | opus | alto | - | nova | G | `docs/briefs/17_batalhoes-passagens-minifaccoes/T4-conversa-e-anexacao.md` | feita (2026-12-13) |

Decisões durante a implementação: `docs/briefs/17_batalhoes-passagens-minifaccoes/decisoes.md`.
