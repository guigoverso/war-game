---
name: iniciar-feature
description: Conduz uma feature ou correção neste projeto do pedido até a V1 pronta. Discute com o usuário, apresenta um briefing único com todas as pendências já com sugestões, organiza em tarefas (modelo, effort, paralelismo) e então implementa sozinha, sem pedir decisões. Use quando o usuário disser que vai começar, planejar ou corrigir algo, ou pedir /iniciar-feature.
---

# Iniciar feature ou correção

Objetivo: o usuário gasta tempo só em **dois momentos**: a discussão/briefing no começo e o teste da V1 no fim. Entre os dois, a IA trabalha sozinha. O usuário **não lê código**: tudo que ele valida está em linguagem de jogo.

Modelos ficam em `docs/skills/iniciar-feature/modelos/` (`resumo.md`, `briefing.md`, `decisoes.md`).

## Regras gerais
- **Só há uma aprovação antes de implementar** (a Parada única da etapa 3). Depois dela, não pergunte nada, salvo nos casos da seção "Quando parar".
- **Não faça perguntas antes de ler a descrição.** O usuário descreve livremente; a discussão vem depois da checagem.
- **Toda dúvida vai com sugestão.** Nunca pergunte sem dizer o que você faria. O que o usuário não comentar vale como aprovado.
- **Correção de bug** segue o mesmo caminho, enxuto: resumo de uma página e uma ou duas tarefas.
- Antes de começar, rode `git pull` na branch de trabalho. Se houver alterações não commitadas, avise e pare.
- Regras de estilo do `CLAUDE.md` valem (modificadores, textos, LF, `SAVE_VERSION`, cenário por mecânica).

## Etapa 1: receber a descrição e checar
1. O usuário descreve o pedido. Se vier vazio, peça só: "Me descreva o que você quer."
2. Leia em silêncio: `CLAUDE.md`, o início de `docs/ESTADO.md`, as seções relevantes de `docs/MAPA.md`. Não leia documentos de fase inteiros sem necessidade.
3. Procure **conflitos com regras fechadas** (`CLAUDE.md`, `docs/fase-*.md`, `docs/features/*.md`, `docs/ESTADO.md`).
4. Mapeie para você: arquivos e funções que mudam, números (para `js/modifiers/`), textos (para `js/texts/`), riscos para o jogo atual e para o mundo novo (`?mundo=1`).
5. Se a feature for grande e a direção de design for arriscada, marque para propor uma **fatia mínima jogável** como ponto de checagem (ver etapa 4).

## Etapa 2: discussão
Converse com o usuário sobre como cada coisa funciona, até ele sentir que o desenho está certo. Aqui as perguntas são livres, mas curtas, e sempre com a sua recomendação. Termina quando o usuário disser que pode montar o briefing (ou quando não restarem pontos abertos).

## Etapa 3: briefing único (a única parada)
Apresente **tudo de uma vez**, em linguagem de jogo:
1. **Entendimento** em até 5 linhas.
2. **Conflitos com regras fechadas**, se houver (e o que mudaria). Conflito exige resposta do usuário.
3. **Pendências com sugestão:** tabela `# | pendência | minha sugestão (padrão)`. O que o usuário não alterar vale como aprovado.
4. **Notificações e textos novos:** para cada aviso, o **gatilho** e a **mensagem** (tom imersivo, como manda o `CLAUDE.md`). O que for aprovado aqui está liberado; o que não for listado fica silencioso.
5. **Fora do escopo** e **riscos**.
6. **Tarefas propostas:** tabela com `# | tarefa | depende de | modelo | effort | paralela com | tamanho | sessão`.

Regras para a tabela de tarefas (os campos **modelo**, **effort** e **paralela com** são obrigatórios):
- **Modelo e effort padrão:** Sonnet, effort médio. Opus ou effort alto para design pesado, balanceamento, refatoração grande ou depuração difícil. Haiku para docs e edições mecânicas. Diga o motivo em uma frase quando fugir do padrão.
- **Paralela com:** só se não tocar nos mesmos arquivos e não depender do resultado da outra. Tarefas paralelas rodam cada uma em seu **worktree** próprio e são mescladas no fim. Na dúvida, sequencial: este código é global e compartilhado.
- **Sessão:** nova (contexto limpo, passo grande) ou mesma (passo curto que usa o que acabou de ser lido).
- Cada tarefa cabe em uma sessão e tem critério verificável. Prefira **poucas tarefas grandes** (fatias completas) a muitas pequenas.

**Parada única:** "Aprovado como está, ou me diga o que mudar. Com o aprovado, começo a implementar sozinha."
Mudanças pedidas: ajuste só o que foi pedido e confirme em uma linha, sem nova rodada de perguntas.

## Etapa 4: documentos e execução autônoma
Com a aprovação:
1. Crie `docs/features/<N>_<slug>.md` (modelo `resumo.md`; `<N>` é o próximo número livre) e `docs/briefs/<N>_<slug>/T<n>-<nome>.md` por tarefa (modelo `briefing.md`, com modelo, effort e paralelismo preenchidos). Crie `docs/briefs/<N>_<slug>/decisoes.md` (modelo `decisoes.md`).
2. Crie a branch da feature (ou use a atual, se o usuário disse) e faça commit dos documentos.
3. Execute as tarefas na ordem da tabela, sem pedir aprovação:
   - Tarefas paralelas: uma por subagente/sessão em worktree próprio, com o modelo e o effort do briefing.
   - A cada tarefa, siga o briefing e rode `/fechar-tarefa` (que verifica sozinha, commita e segue).
   - **Registre cada decisão** no `decisoes.md` **na hora** em que a tomar (o que decidiu, por quê, alternativa descartada). Decisão que mude uma regra do jogo também vai no resumo da feature.
4. **Ponto de checagem opcional:** se marcou na etapa 1, entregue a fatia mínima jogável com cenário e passos de teste, e espere o usuário. É o único caso de pausa no meio.
5. Ao terminar todas as tarefas, rode `/fechar-feature`.

## Quando parar (e só então)
Pare e pergunte apenas se:
- uma **regra fechada** do jogo ou do `CLAUDE.md` seria quebrada;
- a ação é **destrutiva ou irreversível** (apagar dados, reescrever histórico, mexer no formato de save de forma incompatível);
- a ambiguidade **muda o design de verdade** e uma escolha errada custaria uma tarefa inteira refeita.

Qualquer outra dúvida: escolha o padrão mais razoável, siga e registre em `decisoes.md`.

## Prompts de abertura de sessão nova
Se uma tarefa pedir sessão nova, use: `Leia docs/briefs/<N>_<slug>/T<n>-<nome>.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/<N>_<slug>/decisoes.md.`
