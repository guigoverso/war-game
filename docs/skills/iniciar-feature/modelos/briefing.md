# Tarefa Tn: nome

> Modelo de `docs/briefs/<N>_<slug>/Tn-nome.md`. Deve ser autossuficiente: a IA não precisa ler o resumo inteiro.

**Feature:** `docs/features/<N>_<slug>.md`
**Objetivo (1 frase):** o que fica pronto ao final desta tarefa, em linguagem de jogo.
**Estado:** pendente | em andamento | feita e verificada (AAAA-MM-DD) | testada na tela (só após o teste do usuário)
**Modelo:** sonnet | opus | haiku (motivo, se não for o padrão)
**Effort:** baixo | médio | alto
**Paralela com:** nenhuma | T<n> (arquivos disjuntos; roda em worktree próprio)

## Para quem não lê código
**O que muda no jogo:** descrição em palavras de jogo, sem nomes de função.

**Onde ver:** menu, tecla, lugar do mapa ou cenário (ex.: `?cenario=batalha`).

**Como testar na tela:**
1. Ação (o que apertar ou clicar). Resultado esperado.
2. Ação. Resultado esperado.
3. Ação. Resultado esperado.

**Sinais de erro:** o que o usuário veria se algo estivesse errado (ex.: "o soldado some", "o ouro não desconta").

**O que a IA confere sozinha:**
- `node tests/...`: confere que <frase em português>.
- `node tests/smoke.js`: confere que o jogo abre sem erro e que os sistemas principais carregam.

## Ler só isto
- Este briefing.
- `docs/MAPA.md`, seção "<nome da seção>".
- (opcional) `docs/features/<N>_<slug>.md`, só as regras 1 a N.

## Não ler
- Documentos de fase inteiros, `5_mapa-mundi.md` e outros briefings.
- Arquivos fora da lista abaixo, salvo se um teste falhar por causa deles.

## Arquivos e funções
Cada linha tem o arquivo, a função (com linha aproximada) e o que ela faz no jogo, em linguagem simples.
- `arquivo.js`, função `nome` (linha aprox. N): o que muda. Faz: <o que ela faz no jogo>.
- `js/modifiers/<categoria>-modifiers.js`: constante `NOME` (nova), valor padrão X. Controla: <o que controla no jogo>.
- `js/texts/<categoria>-texts.js`: textos novos, a aprovar antes de criar.

## Premissas
- Decisões já aprovadas no briefing, com a data. Decisões novas durante a execução vão para `docs/briefs/<N>_<slug>/decisoes.md`, na hora em que forem tomadas.

## Fora do escopo
- O que NÃO mexer nesta tarefa, mesmo se parecer errado. Se achar algo, anote em "Pendências encontradas" e não corrija.

## Notificações novas
- Nenhuma. (Ou: gatilho e mensagem, já aprovados no briefing único. Fora desta lista, a ação fica silenciosa.)

## Testes automáticos
Rodar nesta ordem. A saída esperada está entre parênteses.
1. `node tests/...` (saída esperada: X)
2. `node tests/smoke.js` (saída esperada: OK)

## Passos de verificação (a IA roda no navegador)
1. Cenário/URL, ação e resultado esperado, conferido no navegador pela IA.
(O que só dá para julgar jogando fica no teste do usuário, em `/fechar-feature`.)

## Critério de pronto
- [ ] Testes automáticos passam.
- [ ] Passos de verificação passam (conferidos pela IA).
- [ ] Passos "Como testar na tela" prontos para o teste do usuário (feito uma vez, na entrega da V1).
- [ ] Jogo padrão (sem o parâmetro de teste) continua igual.
- [ ] Só os arquivos da lista acima foram alterados.

## Ao terminar
- Atualizar a linha desta tarefa no resumo da feature e o estado acima.
- Atualizar `docs/MAPA.md` só nas seções que mudaram.
- Escrever o "Resumo para o usuário" abaixo, em linguagem de jogo.
- Rodar `/fechar-tarefa` (verifica sozinha, commita e segue para a próxima tarefa).

## Resumo para o usuário
(preenchido ao terminar: o que mudou no jogo, onde ver, o que foi testado e como, o que ficou pendente)

## Pendências encontradas
- (preenchido durante a execução, sem corrigir fora do escopo)

## Prompt de abertura
`Leia docs/briefs/<N>_<slug>/Tn-nome.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/<N>_<slug>/decisoes.md.`
