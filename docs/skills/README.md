# Skills do projeto

Instruções reutilizáveis para o Claude Code, versionadas junto com o código.

- `encerrar-sessao/`: ao terminar uma sessão (ou antes de trocar de PC), atualiza `docs/ESTADO.md`, commita e envia. Uso: `/encerrar-sessao`.
- `iniciar-feature/`: para começar uma feature ou correção. Passa por etapas, com aprovação a cada parada, e gera o resumo da feature, a lista de tarefas e um briefing por tarefa (`docs/briefs/`). Modelos em `iniciar-feature/modelos/`. Uso: `/iniciar-feature`.
- `fechar-tarefa/`: ao terminar uma tarefa do briefing, roda os testes, confere os arquivos alterados, pede o teste na tela, atualiza os documentos e faz o commit. Uso: `/fechar-tarefa`.

O Claude Code só carrega skills automaticamente de `.claude/skills/`. Por isso cada skill daqui tem um arquivo "ponteiro" em `.claude/skills/<nome>/SKILL.md` que manda ler a versão de `docs/skills/`. Ao criar uma skill nova, crie os dois.
