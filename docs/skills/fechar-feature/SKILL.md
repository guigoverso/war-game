---
name: fechar-feature
description: Entrega a V1 de uma feature ao usuário. Lista todas as decisões tomadas durante a implementação, cria o cenário de testes (MUNDO_SCN e galeria) com o roteiro de como testar, e conduz as rodadas de correção em lote depois do teste do usuário. Use quando todas as tarefas da feature estiverem feitas e verificadas, ou pedir /fechar-feature.
---

# Fechar feature (entrega da V1 e correções)

Objetivo: o usuário recebe a V1 pronta, entende o que foi decidido por ele e testa **a feature inteira de uma vez**, em vez de peça por peça.

## Parte A: entrega da V1

1. **Conferir.** Todas as tarefas em "feita e verificada". Rode `node tests/smoke.js` e os testes da feature uma última vez e registre o resultado real.
2. **Cenário de testes.** Siga a regra do `CLAUDE.md` (cenários por mecânica): linha(s) em `MUNDO_SCN` (`js/ui/mundoscn.js`) montando o estado por parâmetros de URL e cartão na galeria `cenarios-mundo.html` (`cd tests && node cenarios-mundo.js`). **Um cenário que cubra a feature inteira**, mais cenários de borda só se forem necessários. Sem fotos.
3. **Lista de decisões.** A partir de `docs/briefs/<N>_<slug>/decisoes.md`, escreva para o usuário, em linguagem de jogo, **todas as decisões tomadas** durante a implementação (as que ele não aprovou no briefing): o que ficou decidido, por quê, e como mudar se ele não gostar. Marque as mais prováveis de ele querer revisar.
4. **Roteiro de teste.** Passo a passo da feature inteira, agrupado por assunto: o que apertar/clicar, o que deve acontecer, **sinais de erro**. Inclua o que a IA já conferiu sozinha (uma frase cada) e o que **só ele** consegue julgar (sensação, equilíbrio, visual).
5. **Documentos.** Resumo da feature: status "V1 entregue (AAAA-MM-DD), aguardando teste"; decisões relevantes incorporadas; `docs/MAPA.md` e `docs/fase-4-testes.md` em dia. Commit e push na branch de trabalho.
6. **Mensagem final ao usuário**, nesta ordem: (a) o que a V1 faz em 4 a 6 linhas; (b) links dos cenários (galeria e URLs); (c) lista de decisões; (d) roteiro de teste; (e) pendências conhecidas. Termine com: "Teste e me mande tudo o que achar de uma vez (bugs, ajustes, coisas que não gostou)."

## Parte B: correções em lote

1. O usuário joga e manda **uma lista única**. Não responda item por item no meio do caminho: leia tudo.
2. Classifique cada item: bug, ajuste de balanceamento/número, ajuste de regra ou texto, ideia nova (vai para pendências ou outra feature, sem implementar).
3. Se um item **quebra regra fechada** ou muda o design de verdade, pergunte só sobre ele, com sugestão, e siga com o resto.
4. Corrija o lote inteiro (como tarefa(s) do mesmo fluxo: `/fechar-tarefa` ao fim de cada), registre decisões em `decisoes.md`, rode os testes automáticos e o cenário.
5. Entregue de novo: o que foi corrigido (linguagem de jogo), o que mudou nos passos de teste, e o que ficou de fora e por quê. Repita até o usuário dizer que passou.

## Parte C: concluir

Quando o usuário confirmar que passou:
- Tarefas e resumo viram "testada na tela (AAAA-MM-DD)"; a feature vira "concluída (AAAA-MM-DD)".
- Atualize `docs/ESTADO.md` com uma linha e peça (ou rode) `/encerrar-sessao`.
- Não apague briefings; só mantenha.
