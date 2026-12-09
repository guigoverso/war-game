---
name: fechar-tarefa
description: Fecha uma tarefa de uma feature ou correção deste projeto de forma autônoma. Roda os testes automáticos e o jogo no navegador, confere os arquivos alterados, atualiza briefing, resumo e MAPA, e commita, sem pedir confirmação ao usuário. Use quando uma tarefa do briefing estiver implementada, ou pedir /fechar-tarefa.
---

# Fechar tarefa

Objetivo: só dar uma tarefa como pronta quando o critério foi **verificado de verdade pela IA**. O usuário não é consultado aqui; o teste dele acontece uma vez, no fim da feature (`/fechar-feature`).

Argumento opcional: caminho do briefing (ex.: `docs/briefs/3_nome/T2-nome.md`). Sem argumento, use a tarefa "em andamento" no resumo da feature mais recente em `docs/features/`.

## Passos

### 1. Ler o briefing
Leia o briefing inteiro e a linha da tarefa no resumo. Não leia outros briefings.

### 2. Testes automáticos
Rode, em ordem, os comandos da seção "Testes automáticos" do briefing, mais `node tests/smoke.js` e, se a tarefa mexeu em `js/macro`, `node tests/macro/run.js`. Registre o resultado **real**. Se algo falhar: corrija (dentro do escopo da tarefa) e rode de novo. Só pare se não conseguir corrigir; nesse caso, registre em "Pendências encontradas" e na lista de decisões, e siga para o que não depende disso.

### 3. Verificação no jogo (feita pela IA)
Rode os "Passos de verificação" do briefing no navegador (Playwright ou o painel do navegador, no cenário indicado), com o que a IA consegue conferir: o jogo abre sem erro no console, a mecânica dispara, os números mudam como esperado, o jogo padrão continua igual. Registre o que foi conferido. O que só dá para julgar jogando (sensação, equilíbrio, visual) fica para o teste do usuário em `/fechar-feature`; anote isso no briefing.

### 4. Conferir a alteração
- `git status` e `git diff --stat`: só os arquivos da seção "Arquivos e funções" do briefing (mais briefing, resumo, `decisoes.md`, `MAPA.md`).
- Arquivo fora da lista, ou arquivo inteiro alterado (fim de linha trocado; o projeto usa LF): corrija. Se for legítimo, registre a razão em `decisoes.md`.
- Nenhum item de "Fora do escopo" tocado.
- Estado salvo mudou: `SAVE_VERSION` e `migrateSave` atualizados.
- Regra nova: descrita na seção da fase em `docs/fase-4-testes.md` (regra e como testar).
- Números novos em `js/modifiers/`, textos novos em `js/texts/`, só as notificações aprovadas no briefing.

### 5. Atualizar documentos
- **Briefing:** `Estado` vira "feita e verificada (AAAA-MM-DD)"; marque o critério de pronto; preencha "Pendências encontradas".
- **Resumo da feature:** a linha da tarefa vira "feita" (a de "testada" é só depois do teste do usuário).
- **`decisoes.md`:** confirme que toda decisão desta tarefa está registrada.
- **`docs/MAPA.md`:** só as seções dos arquivos que mudaram.

### 6. Commit
- Adicione os arquivos pelo nome, nunca `git add -A`.
- Mensagem em português, curta: o que mudou e por quê, com o prefixo da feature/etapa.
- Sem push aqui (é do `/encerrar-sessao`, ou do `/fechar-feature`). Informe o hash.

### 7. Seguir
Siga para a próxima tarefa da tabela, respeitando dependências, **sem esperar o usuário**. Se era a última, rode `/fechar-feature`.

## Regras
- Não marque "testada" (isso é do usuário, em `/fechar-feature`); marque "feita e verificada".
- Não corrija fora do escopo: registre em "Pendências encontradas".
- Não faça push para outra branch nem crie pull request sem pedido.
- Se o usuário quiser encerrar sem terminar a tarefa, não use esta skill: deixe "em andamento" e use `/encerrar-sessao`.
