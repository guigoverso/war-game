---
name: fechar-tarefa
description: Fecha uma tarefa de uma feature ou correção deste projeto. Confere o critério de pronto do briefing com testes reais, confirma os testes na tela com o usuário, revisa os arquivos alterados, atualiza o briefing, o resumo da feature e o MAPA, e faz o commit. Use quando uma tarefa do briefing estiver pronta, ou quando o usuário disser que a tarefa passou no teste, ou pedir /fechar-tarefa.
---

# Fechar tarefa

Objetivo: só dar uma tarefa como feita quando o critério de pronto foi verificado de verdade. Não marque nada como feito por suposição.

Argumento opcional: caminho do briefing (ex.: `docs/briefs/3_nome/T2-nome.md`). Sem argumento, use a tarefa marcada como "em andamento" no resumo da feature mais recente em `docs/features/`. Se houver mais de uma, pergunte.

## Passos

### 1. Ler o briefing
Leia o briefing inteiro e a linha da tarefa no resumo da feature. Não leia outros briefings.

### 2. Rodar os testes automáticos
Rode, em ordem, os comandos da seção "Testes" do briefing. Para cada um, registre o resultado **real** (saída resumida ou código de erro). Se algum falhar, pare: a tarefa não está pronta. Mostre a falha e volte para a implementação.

### 3. Conferir a alteração
- `git status` e `git diff --stat`: só devem aparecer os arquivos da seção "Arquivos e funções" do briefing (mais os documentos de controle: briefing, resumo, `MAPA.md`).
- Se apareceu arquivo fora da lista, ou um arquivo inteiro alterado (sinal de fim de linha trocado; o projeto usa LF), **pare e mostre ao usuário**.
- Confirme que nenhum "Fora do escopo" foi tocado.
- Se o estado salvo mudou: `SAVE_VERSION` e `migrateSave` atualizados.
- Se houve regra nova: descrita na seção da fase em `docs/fase-4-testes.md` (regra e como testar).

**Parada 1:** mostre em linguagem de jogo, sem nomes de arquivo nem de função:
- cada teste automático, com a frase "O que a IA conferiu sozinha" do briefing e se passou;
- o que foi alterado no jogo, usando a parte "Faz:" de cada arquivo listado no briefing;
- se algum arquivo fora da lista foi tocado, e por quê.

Pergunte: "Os testes automáticos passaram e as alterações estão dentro do previsto. Pode seguir para os testes na tela?"

### 4. Testes na tela
Só o usuário pode confirmar. Use a seção "Como testar na tela" do briefing, sem reescrever. Para cada passo, peça OK ou falhou, e leve em conta os "Sinais de erro". Se algum falhar, a tarefa volta para "em andamento" e a correção é uma nova rodada de implementação, com um briefing de correção curto (só o que falhou).

Sem confirmação explícita de todos os passos, não vá para o passo 5.

### 5. Atualizar os documentos
- **Briefing:** `Estado` vira "testada na tela (AAAA-MM-DD)"; marque os itens do critério de pronto; preencha "Pendências encontradas" (ou deixe "nenhuma").
- **Resumo da feature:** a linha da tarefa vira "testada" na tabela. Se a tarefa mudou uma regra ou decisão, acrescente em "Decisões tomadas" com data.
- **`docs/MAPA.md`:** só as seções dos arquivos que mudaram. Não reescreva o mapa inteiro.
- **`docs/ESTADO.md`:** só se esta for a última tarefa da feature. Nesse caso, atualize o resumo com uma linha. O restante fica para o `/encerrar-sessao`.
- **Feature concluída:** se todas as tarefas estiverem "testada", mude o status da feature para "concluída (AAAA-MM-DD)" e pergunte se quer arquivar os briefings (não apague; só mantenha).

### 6. Resumo para o usuário (linguagem de jogo)
Escreva em 4 a 6 linhas, sem termos de código, e copie o mesmo texto para a seção "Resumo para o usuário" do briefing:
- o que mudou no jogo;
- onde ver a mudança (cenário ou passo);
- o que foi testado e como;
- o que ficou pendente ou foi notado fora do escopo.

### 7. Commit
- Adicione os arquivos pelo nome, nunca `git add -A`.
- Mensagem em português, curta: o que mudou e por quê, com o prefixo do que foi feito (ex.: "Etapa 8.1: ...").
- Não dê push aqui. O push é feito pelo `/encerrar-sessao` no fim da sessão. Se o usuário pedir o push agora, faça.
- Informe o hash do commit.

### 8. Próximo passo
Diga qual é a próxima tarefa (da tabela do resumo, respeitando dependências), o prompt de abertura dela e se ela pede sessão nova ou a mesma. Se for sessão nova, lembre de rodar `/encerrar-sessao` antes de abrir.

## Regras
- Não marque "testada" sem o teste na tela confirmado pelo usuário.
- Não corrija problemas encontrados fora do escopo: registre em "Pendências encontradas".
- Não faça push para outra branch nem crie pull request sem pedido.
- Se o usuário quiser encerrar sem terminar a tarefa, não use esta skill: deixe o briefing com "em andamento" e use `/encerrar-sessao`.
