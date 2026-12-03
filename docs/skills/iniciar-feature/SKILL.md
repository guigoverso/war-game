---
name: iniciar-feature
description: Conduz o início de uma feature ou correção neste projeto em etapas, com aprovação do usuário a cada passo. Gera o resumo da feature, a lista de tarefas e um briefing por tarefa, para a IA implementar depois com contexto curto. Use quando o usuário disser que vai começar, planejar ou corrigir algo, ou pedir /iniciar-feature.
---

# Iniciar feature ou correção

Objetivo: transformar um pedido em documentos prontos para implementação, sem escrever código de jogo. O usuário **não lê código**: tudo que ele precisa validar tem de estar escrito em linguagem de jogo, com passos para testar na tela.

Cada etapa termina com uma **parada**: você apresenta o resultado e espera a aprovação antes de seguir. Sem aprovação explícita, não avance.

Modelos ficam em `docs/skills/iniciar-feature/modelos/` (`resumo.md` e `briefing.md`).

## Regras gerais
- **Não edite código** nesta skill. Só leitura e escrita de documentos.
- **Não faça perguntas antes de ler a descrição.** O usuário descreve livremente; as perguntas vêm depois da checagem (etapa 2), e só sobre o que realmente falta.
- **Perguntas só sobre lacunas reais.** Não pergunte o que já está claro. Se algo puder ser decidido com um padrão razoável, decida, registre como premissa no resumo e diga na parada.
- **Correção de bug** segue o mesmo caminho, com resumo de uma página e uma ou duas tarefas. Se só houver uma tarefa, pule a etapa 4.
- Antes de começar, rode `git pull` na branch de trabalho. Se houver alterações não commitadas, avise e pare.

## Etapa 1: receber a descrição
1. O usuário descreve o pedido com as palavras dele. Se a descrição vier vazia, peça só isso: "Me descreva o que você quer."
2. Leia, em silêncio, `CLAUDE.md`, o início de `docs/ESTADO.md` e as seções relevantes de `docs/MAPA.md`. Não leia documentos de fase inteiros sem necessidade.
3. Não há parada aqui. Passe para a etapa 2.

## Etapa 2: checagem e perguntas
1. **Conflitos com regras já fechadas:** `CLAUDE.md`, `docs/fase-*.md`, `docs/features/*.md` e `docs/ESTADO.md`. Se um pedido quebra uma regra, diga qual regra e o que mudaria.
2. **Lacunas:** compare a descrição com esta lista e marque o que falta:
   - o que o jogador vê ou sente (resultado visível);
   - regra principal (quando acontece, o que muda);
   - o que não muda;
   - como testar na tela (onde, o quê, o que esperar);
   - prioridade, se houver.
3. **Mapa do código (para você, não para o usuário):** pelo `MAPA.md`, liste os arquivos e funções que devem mudar e os que não devem ser tocados. Liste os números (para `js/modifiers/`), os textos (para `js/texts/`) e as notificações novas (gatilho e mensagem), como manda o `CLAUDE.md`.
4. **Riscos:** o que pode quebrar no jogo atual e no mundo novo (`?mundo=1`).

**Parada 1:** apresente, em linguagem de jogo:
- o entendimento em até 5 linhas;
- os conflitos com regras, se houver;
- as lacunas, como perguntas diretas (só as que faltam, com a sua recomendação marcada);
- as notificações e os textos novos que aparecerão, para aprovação;
- as premissas que você adotou sem perguntar, para ele corrigir se quiser.

Se não houver lacunas nem conflitos, diga isso e pergunte: "Aprovado? Se sim, sigo para o resumo."

## Etapa 3: resumo da feature
Crie `docs/features/<N>_<slug>.md` com `modelos/resumo.md`. `<N>` é o próximo número livre em `docs/features/`. Inclua objetivo, critério de sucesso, regras numeradas, decisões com data (e premissas), fora do escopo, riscos e a lista de tarefas, ainda sem detalhes.

**Parada 2:** mostre o caminho do arquivo e um resumo de 5 linhas em linguagem de jogo. Peça aprovação.

## Etapa 4: quebrar em tarefas
Cada tarefa deve:
- caber em **uma sessão** (se não couber, divida);
- ter **um critério verificável**: teste automático e passos na tela;
- mexer em **poucos arquivos**, sem cruzar com tarefas que rodam em paralelo.

Acrescente ao resumo uma tabela: número, nome, dependências, sessão (**nova** ou **mesma**, com motivo), paralela com, tamanho (P, M ou G) e caminho do briefing.

**Parada 3:** mostre a tabela e pergunte se a divisão e a ordem estão boas.

## Etapa 5: briefings por tarefa
Para cada tarefa, crie `docs/briefs/<N>_<slug>/T<n>-<nome>.md` com `modelos/briefing.md`.

Todo briefing precisa de uma seção **"Para quem não lê código"**, com:
- **O que muda no jogo**, em palavras de jogo (sem nome de função).
- **Onde ver**: menu, tecla, local ou cenário.
- **Como testar**: passo a passo, com o que apertar ou clicar e o que deve acontecer.
- **Sinais de erro**: o que o usuário veria se algo estivesse errado.
- **O que a IA conferiu sozinha**: cada teste automático descrito em uma frase.

Além disso, cada arquivo listado no briefing ganha uma linha em linguagem simples: "o que ele faz no jogo". Assim o usuário acompanha o que será tocado sem ler código.

**Parada 4:** liste os briefings criados, com a seção de teste de cada um, e pergunte se algum precisa de ajuste.

## Etapa 6: entrega
1. Atualize a tabela de sessões no resumo com os caminhos dos briefings.
2. Entregue os prompts de abertura de cada tarefa, na ordem: `Leia docs/briefs/<N>_<slug>/T<n>-<nome>.md e execute.`
3. Lembre o fluxo: ao terminar cada tarefa, `/fechar-tarefa`; ao fim da sessão, `/encerrar-sessao`.
4. Não faça commit nesta skill. Pergunte se o usuário quer commitar os documentos agora.

**Parada final:** "Documentos prontos. Quer commitar e começar pela tarefa 1?"

## Formato das paradas
Cada parada termina com uma pergunta objetiva ou com "Aprovado? Se sim, sigo para a etapa N". Se o usuário pedir mudanças, refaça só o que foi pedido e repita a parada.
