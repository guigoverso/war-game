---
name: iniciar-feature
description: Conduz o início de uma feature ou correção neste projeto em etapas, com aprovação do usuário a cada passo. Gera o resumo da feature, a lista de tarefas e um briefing por tarefa, para a IA implementar depois com contexto curto. Use quando o usuário disser que vai começar, planejar ou corrigir algo, ou pedir /iniciar-feature.
---

# Iniciar feature ou correção

Objetivo: transformar um pedido em documentos prontos para implementação, sem escrever código de jogo. Cada etapa termina com uma **parada**: você apresenta o resultado e espera a aprovação do usuário antes de seguir. Sem aprovação explícita, não avance.

Modelos dos documentos ficam em `docs/skills/iniciar-feature/modelos/` (`resumo.md` e `briefing.md`). Use-os como base.

## Regras gerais
- **Não edite código** durante esta skill. Só leitura e escrita de documentos.
- **Não crie documentos antes da etapa que os gera.**
- **Perguntas em lote:** no máximo 5 por parada, com a recomendação marcada.
- **Feature ou correção:** correção de bug segue o mesmo caminho, mas com resumo de uma página e uma ou duas tarefas. Pule a etapa 4 se só houver uma tarefa.
- Antes de começar, rode `git pull` na branch de trabalho. Se houver alterações não commitadas, avise e pare.

## Etapa 1: entender o pedido
1. Leia `CLAUDE.md`, o início de `docs/ESTADO.md` e a seção relevante de `docs/MAPA.md`. Não leia documentos inteiros de fase sem necessidade.
2. Peça ou confirme, em uma mensagem:
   - **O que o jogador vê ou sente** (o resultado visível).
   - **Regra principal** (quando acontece, o que muda).
   - **O que não muda.**
   - **Como você quer testar** (cenário, passos na tela).
   - **Prioridade e urgência**, se houver.
3. Resuma o entendimento em 5 linhas e faça as perguntas que faltarem.

**Parada 1:** "Entendi assim: ... Confirma, ou corrija?"

## Etapa 2: checagem contra as regras e o código (sem editar)
1. Procure conflitos com regras já fechadas: `CLAUDE.md`, `docs/fase-*.md`, `docs/features/*.md` e o `ESTADO.md`.
2. Pelo `MAPA.md`, liste os arquivos e funções que devem mudar, e os que não devem ser tocados.
3. Liste os números que vão para `js/modifiers/` e os textos para `js/texts/`, com o arquivo de categoria.
4. Liste as **notificações novas** (gatilho e mensagem), para aprovação, como manda o `CLAUDE.md`.
5. Estime o risco: o que pode quebrar no jogo atual e no mundo novo (`?mundo=1`), se houver.
6. Se houver conflito com uma regra já fechada, avise qual regra seria quebrada e pergunte se o usuário quer continuar.

**Parada 2:** apresente a lista de arquivos, os conflitos, os textos e as notificações, e pergunte as decisões pendentes.

## Etapa 3: resumo da feature
Crie `docs/features/<N>_<slug>.md` usando `modelos/resumo.md`. `<N>` é o próximo número livre em `docs/features/`. Conteúdo: objetivo, critério de sucesso, regras numeradas, decisões com data, fora do escopo, riscos e a lista de tarefas (ainda sem detalhes).

**Parada 3:** mostre o caminho do arquivo e um resumo de 5 linhas. Peça aprovação.

## Etapa 4: quebrar em tarefas
Cada tarefa deve:
- caber em **uma sessão** (se não couber, divida);
- ter **um critério verificável** (teste automático ou passos na tela);
- mexer em **poucos arquivos** que não se cruzam com outras tarefas em paralelo.

Acrescente ao resumo uma tabela com: número, nome, dependências, sessão (**nova** ou **mesma**, com o motivo), se roda em paralelo, e estimativa de tamanho (P, M ou G).

**Parada 4:** mostre a tabela e pergunte se a divisão e a ordem estão boas.

## Etapa 5: briefings por tarefa
Para cada tarefa, crie `docs/briefs/<N>_<slug>/T<n>-<nome>.md` usando `modelos/briefing.md`. Preencha:
- objetivo em 1 frase;
- **ler só isto** (o briefing e a seção exata do `MAPA.md`);
- **não ler** (documentos grandes e arquivos que não interessam);
- arquivos e funções, com linha aproximada;
- fora do escopo;
- testes automáticos (comandos exatos) e passos na tela;
- critério de pronto em checklist;
- o prompt de abertura da sessão.

**Parada 5:** liste os briefings criados e pergunte se algum precisa de ajuste.

## Etapa 6: entrega
1. Atualize a tabela de sessões no resumo com os caminhos dos briefings.
2. Entregue os prompts de abertura de cada tarefa, na ordem. Cada um começa com: `Leia docs/briefs/<N>_<slug>/T<n>-<nome>.md e execute.`
3. Lembre o fluxo: ao terminar cada tarefa, rodar `/fechar-tarefa`; ao fim da sessão, `/encerrar-sessao`.
4. Não faça commit nesta skill. Pergunte se o usuário quer commitar os documentos agora.

**Parada final:** "Documentos prontos. Quer commitar os documentos e começar pela tarefa 1?"

## Formato das paradas
Cada parada termina com uma pergunta objetiva, ou com "Aprovado? Se sim, sigo para a etapa N". Não avance sem resposta explícita. Se o usuário pedir mudanças, refaça só o que foi pedido e repita a parada.
