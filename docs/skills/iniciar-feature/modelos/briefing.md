# Tarefa Tn: nome

> Modelo de `docs/briefs/<N>_<slug>/Tn-nome.md`. Deve ser autossuficiente: a IA não precisa ler o resumo inteiro.

**Feature:** `docs/features/<N>_<slug>.md`
**Objetivo (1 frase):** o que fica pronto ao final desta tarefa.
**Estado:** pendente | em andamento | feita (AAAA-MM-DD) | testada na tela

## Ler só isto
- Este briefing.
- `docs/MAPA.md`, seção "<nome da seção>".
- (opcional) `docs/features/<N>_<slug>.md`, só as regras 1 a N.

## Não ler
- Documentos de fase inteiros, `5_mapa-mundi.md` e outros briefings.
- Arquivos fora da lista abaixo, salvo se um teste falhar por causa deles.

## Arquivos e funções
- `arquivo.js`: função `nome` (linha aprox. N). O que muda, em uma frase.
- `js/modifiers/<categoria>-modifiers.js`: constante `NOME` (novo), valor padrão X.
- `js/texts/<categoria>-texts.js`: textos novos, a aprovar antes de criar.

## Fora do escopo
- O que NÃO mexer nesta tarefa, mesmo se parecer errado. Se achar algo, anote em "Pendências encontradas" e não corrija.

## Notificações novas
- Nenhuma. (Ou: gatilho e mensagem, aguardando aprovação.)

## Testes
Automáticos (rodar nesta ordem):
1. `node tests/...` (esperado: saída X)
2. `node tests/smoke.js` (esperado: OK)

Na tela (com `?mundo=1` ou o cenário indicado):
1. Passo, e o que deve acontecer.
2. Passo, e o que deve acontecer.

## Critério de pronto
- [ ] Testes automáticos passam.
- [ ] Passos na tela passam (confirmados pelo usuário).
- [ ] Jogo padrão (sem o parâmetro) continua igual.
- [ ] Sem arquivos inteiros alterados no `git diff --stat`.

## Ao terminar
- Atualizar a linha desta tarefa no resumo da feature e o estado acima.
- Atualizar `docs/MAPA.md` só nas seções que mudaram.
- Rodar `/fechar-tarefa` (ele faz o commit após a confirmação do usuário).

## Pendências encontradas
- (preenchido durante a execução, sem corrigir fora do escopo)

## Prompt de abertura
`Leia docs/briefs/<N>_<slug>/Tn-nome.md e execute. Só mexa nos arquivos listados.`
