# Feature N: nome curto

> Modelo de `docs/features/<N>_<slug>.md`. Uma página. Sem histórico de conversa.

**Status:** planejada (AAAA-MM-DD) | em andamento | concluída (AAAA-MM-DD)
**Branch:** `<branch>`
**Tipo:** feature | correção

## Objetivo
Uma ou duas frases: o que o jogador ganha ou o que deixa de dar problema.

## Critério de sucesso
- [ ] Item verificável 1
- [ ] Item verificável 2

## Regras
1. Regra em uma frase, sem justificativa longa.
2. ...

## Decisões tomadas
- AAAA-MM-DD: decisão e motivo curto.

## Fora do escopo
- O que não entra nesta feature, para a IA não mexer.

## Riscos
- Risco: o que pode quebrar e como saber.

## Arquivos previstos
- `arquivo.js`: o que muda (função, se souber)

## Tarefas

| # | Tarefa | Depende de | Modelo | Effort | Paralela com | Sessão | Tamanho | Briefing | Estado |
|---|---|---|---|---|---|---|---|---|---|
| T1 | nome | - | sonnet | médio | - | nova | P | `docs/briefs/<N>_<slug>/T1-nome.md` | pendente |
| T2 | nome | T1 | opus (design pesado) | alto | - | nova | M | `docs/briefs/<N>_<slug>/T2-nome.md` | pendente |

Modelo, effort e paralela com são obrigatórios. Paralela só com arquivos disjuntos (worktree próprio). Sessão: **nova** (contexto limpo) ou **mesma** (passo curto). Estado: pendente | em andamento | feita e verificada | testada (só após o teste do usuário).

Decisões durante a implementação: `docs/briefs/<N>_<slug>/decisoes.md`.
