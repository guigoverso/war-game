# Tarefa T1: aba Batalhões no Livro

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regra 1)
**Objetivo:** o jogador cria, renomeia, transfere soldados e localiza batalhões numa aba do Livro.
**Estado:** feita (2026-12-13)
**Modelo:** sonnet. **Effort:** médio. **Paralela com:** T2 (worktree próprio; T2 não toca no Livro).

## O que muda no jogo
Nova aba **⚔ Batalhões** em `LSUBS` (`js/ui/book.js`). Esquerda: botão "Novo batalhão" e cards (número, nome, soldados contando o líder). Direita: nome + botão editar; soldados + botão Transferir (popup com seus outros batalhões no mesmo tile e **barra deslizante** `input type=range`); localização (nome do tile) + "Ver no mapa" (abre o mapa mundi centrado no tile). "Novo batalhão" abre a lista das suas cidades para escolher onde nasce (custo atual: 1 ação do Líder + ◉1.000; o primeiro é grátis, como hoje em `wtCreate`).
- Transferir vale no turno do Líder **e** do Comandante e **gasta 1 ação** (hoje `wtDonate` só no Líder e sem custo: ajustar na definição original, sem sobrescrever em outro arquivo). Só entre batalhões do jogador no mesmo tile, em cidade/vila sua.
- Botões apagados mostram o motivo (hover/título). Textos provisórios em `js/texts/battalion-texts.js` (novo; fica para o usuário ajustar): "Novo batalhão", "Transferir", "Ver no mapa"; motivos "Só numa cidade ou vila sua", "Nenhum outro batalhão aqui", "Sem ações", "Só no turno do Líder".
- Nome: campo novo `nome` no batalhão (padrão "1º Batalhão", "2º Batalhão"...); `SAVE_VERSION` 35 + `if(d.v<35)` em `migrateSave` (nome padrão para os existentes). Use o nome onde o batalhão já aparece (mapa mundi, modo Líder) se for simples.

## Ler só isto
Este briefing; `docs/MAPA.md` (Etapa 8.2, Caderno/`book.js`, `wtCreate`/`wtDonate`); `js/macro/worldturn.js` (`wtCreate`, `wtDonate`, `batList`, `batGet`); `js/ui/book.js`; `js/ui/mundoturno.js` (como o modo Líder cria/doa hoje).

## Não ler
Documentos de fase inteiros e outros briefings. Não mexer em `graph.js`, POIs nem missões (T2/T3).

## Notificações novas
Nenhuma (nada de toast; só a aba).

## Testes
`node tests/macro/worldturn.js`, `node tests/smoke.js`; novo teste Node para transferir com custo de ação e nome padrão. Verificar no navegador (`?mundo=1&auto=1&mute=1`). Cenário novo em `MUNDO_SCN` (`js/ui/mundoscn.js`): 3 batalhões no mesmo tile numa cidade sua; regere `cenarios-mundo.html` (`cd tests && node cenarios-mundo.js`).

## Critério de pronto
- [x] Testes passam; jogo padrão igual; só arquivos necessários alterados; LF; `docs/MAPA.md` e linha da tarefa atualizados; `/fechar-tarefa`.
- [x] Decisões em `decisoes.md`. Resumo para o usuário no fim deste arquivo.

## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T1-batalhoes-no-livro.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/17_batalhoes-passagens-minifaccoes/decisoes.md.`

## Resumo para o usuário
Nova aba **⚔ Batalhões** no Livro (só no mundo novo): cards à esquerda, nome (renomear), soldados com **Transferir** (popup com barra deslizante, 1 ação, vale nos turnos do Líder e do Comandante, só entre batalhões seus no mesmo tile em cidade/vila sua) e **Ver no mapa**. "Novo batalhão" pede a cidade onde nasce. Botões apagados mostram o motivo ao passar o mouse. Cenário: `?mundo=1&auto=1&mute=1&seed=11&bats=3&soldados=20` (galeria `cenarios-mundo.html`, cenário `batalhoes`). Textos provisórios em `js/texts/battalion-texts.js`. Decisões em `decisoes.md`.
