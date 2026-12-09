# Skills do projeto

Instruções reutilizáveis para o Claude Code, versionadas junto com o código.

- `encerrar-sessao/`: ao terminar uma sessão (ou antes de trocar de PC), atualiza `docs/ESTADO.md`, commita e envia. Uso: `/encerrar-sessao`.
- `iniciar-feature/`: para começar uma feature ou correção. Discussão, **um briefing único** com pendências e sugestões, tarefas com modelo/effort/paralelismo e, após uma aprovação, implementação autônoma. Modelos em `iniciar-feature/modelos/` (resumo, briefing, decisões). Uso: `/iniciar-feature`.
- `fechar-tarefa/`: ao fim de cada tarefa, a IA roda os testes e a verificação no navegador, confere os arquivos, atualiza os documentos, commita e segue, sem consultar o usuário. Uso: `/fechar-tarefa`.
- `fechar-feature/`: entrega a V1: lista de decisões tomadas, cenário de testes e roteiro, e depois as correções em lote após o teste do usuário. Uso: `/fechar-feature`.

Fluxo: `/iniciar-feature` (usuário decide uma vez) → implementação autônoma com `/fechar-tarefa` por tarefa → `/fechar-feature` (usuário testa uma vez) → correções em lote → `/encerrar-sessao`.

O Claude Code só carrega skills automaticamente de `.claude/skills/`. Por isso cada skill daqui tem um arquivo "ponteiro" em `.claude/skills/<nome>/SKILL.md` que manda ler a versão de `docs/skills/`. Ao criar uma skill nova, crie os dois.
