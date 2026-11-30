# Histórico da análise estática no SonarCloud

Neste documento registramos como a análise do SonarCloud evoluiu no nosso projeto: o que a ferramenta apontou em cada etapa e o que nossa equipe fez para corrigir. Ele responde ao pedido da issue #2 (ativar a análise e o quality gate) e serve de evidência das nossas correções de análise estática.

Projeto no SonarCloud: [LeMr-X_Discipulus](https://sonarcloud.io/summary/overall?id=LeMr-X_Discipulus). Tiramos os números de cada etapa das telas do SonarCloud no momento da análise e conferimos com o histórico de issues do próprio SonarCloud.

## Resumo das etapas

| Etapa | Data | Problemas em aberto | Segurança | Confiabilidade | Nota de segurança | Cobertura | Duplicação |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1. Primeira análise | 28/11 | 18 | 14 | 4 | E | não medida | 3,7% |
| 2. Análise pelo CI, com cobertura | 28/11 | 1 | 1 | 0 | E | 98,2% | 6,4% |
| 3. Senha de exemplo aceita com justificativa | 28/11 | 0 | 0 | 0 | A | 98,2% | 6,4% |
| 4. Análise ampliada para CI, scripts e demonstração | 28/11 (noite) | 6 | 3 | 3 | B | 98,2% | 4,9% |
| 5. Correções finais | 30/11 | 0 | 0 | 0 | A | 98,2% | 4,9% |

O quality gate (Sonar way) ficou aprovado em todas as etapas. No fim, chegamos a nota A em segurança, confiabilidade e manutenibilidade, sem nenhum problema em aberto e com um item aceito com justificativa (etapa 3).

## Etapa 1: primeira análise (28/11)

Até 23/11 o job do SonarCloud no nosso CI era pulado porque ainda não tínhamos configurado o segredo `SONAR_TOKEN` no repositório, como o professor apontou na issue #2. Depois que configuramos, a primeira análise ainda não recebia o relatório de cobertura e olhava o repositório inteiro.

![Primeira análise: 14 problemas de segurança (E), 4 de confiabilidade (D) e cobertura ainda não configurada](sonar/etapa1.png)

Os 18 problemas apontados:

| Arquivo | Regra | O que o Sonar apontou | Qtd. | Tipo |
|---|---|---|:---:|---|
| `.github/workflows/ci.yml` | S7637 | Ações do GitHub referenciadas por versão (`@v4`) e não pelo SHA do commit | 2 | Segurança (alta) |
| `.github/workflows/ci.yml` | S6505 | `npm ci` e `npx` rodando scripts de instalação dos pacotes | 6 | Segurança (média) |
| `.github/workflows/ci.yml` | S8543 | Pacote instalado sem versão exata | 2 | Segurança (média) |
| `scripts/dev.mjs`, `scripts/instalar.mjs` | S4036 | npm e taskkill chamados pelo nome, dependendo da variável PATH | 3 | Segurança (baixa) |
| `database/03_dados.sql` | S8215 | Hash BCrypt de senha dentro do código | 1 | Segurança (bloqueante) |
| `backend/scripts/criarBanco.ts` | S8786 | Expressão regular que pode ficar lenta (backtracking) | 2 | Confiabilidade |
| `Discipulus-demonstracao.html` | S8786 | Expressão regular que pode ficar lenta (validação de e-mail) | 1 | Confiabilidade |
| `backend/tests/fakesFuncionario.ts` | S2871 | `sort()` sem função de comparação | 1 | Confiabilidade |

## Etapa 2: análise pelo CI, com cobertura (28/11)

Colocamos a análise para rodar no job **SonarCloud** do GitHub Actions, usando o arquivo [`sonar-project.properties`](../sonar-project.properties). Nele indicamos as pastas do sistema (`backend/src`, `frontend/src`, `database`) e o relatório de cobertura gerado pelos nossos testes do back-end (`backend/coverage/lcov.info`). Com isso a cobertura passou a aparecer: **98,2%** em 797 linhas, acima da meta de 75%.

![Análise pelo CI: cobertura de 98,2% e 1 problema de segurança restante](sonar/etapa2.png)

> Nesta etapa ainda não tínhamos corrigido os problemas do CI, dos scripts e da página de demonstração. Eles saíram da contagem porque esses arquivos estavam fora das pastas analisadas. Por isso, na etapa 4, voltamos a incluí-los na análise e corrigimos um por um.

Ficou em aberto apenas o hash BCrypt em `database/03_dados.sql`, que manteve a nota de segurança em E.

## Etapa 3: senha de exemplo aceita com justificativa (28/11)

O hash apontado é o da senha `Senha@123`, que usamos só nas contas de exemplo que o script do banco cria para testar e demonstrar o sistema. Deixamos essa senha documentada no [README](../README.md#contas-de-teste), na seção "Contas de teste". Ela não protege nenhum dado real, e as contas criadas pelo sistema recebem a própria senha.

Por isso marcamos o item como **aceito** no SonarCloud, com o comentário "Senha de demonstração, documentada no README". É o único item aceito no projeto.

![Nenhum problema em aberto, 1 aceito e nota A em segurança, confiabilidade e manutenibilidade](sonar/etapa3.png)

## Etapa 4: análise ampliada para CI, scripts e demonstração (28/11, noite)

Para que a análise também cobrisse os arquivos de apoio que tinham ficado de fora na etapa 2, fizemos três commits:

| Commit | Autor | O que mudou |
|---|---|---|
| `c6a03e0` | Rafael | `ci.yml`: todas as ações fixadas pelo SHA do commit (ex.: `actions/checkout@11d5960…` com o comentário da versão), `npm ci --ignore-scripts` e chamada direta de `tsc` e `playwright` em vez de `npx`. Corrige os 10 problemas do CI. |
| `a8354e2` | Rafael | `sonar-project.properties`: passa a analisar `.github`, `scripts`, `backend/scripts` e `Discipulus-demonstracao.html`, e os testes do front-end. Esses arquivos ficam fora do cálculo de cobertura, porque não são código do sistema. |
| `8978ae5` | Rafael | `fakesFuncionario.ts`: ordenação dos RAs com `localeCompare`. |

![Com a análise ampliada: 6 problemas em aberto, nota de segurança B e duplicação de 4,9%](sonar/etapa4.png)

Os problemas do CI e do `sort()` já entraram corrigidos. Sobraram 6 nos arquivos que tínhamos acabado de incluir: as 3 expressões regulares lentas (S8786) e as 3 chamadas que dependiam do PATH (S4036).

## Etapa 5: correções finais (30/11)

| Commit | Autor | O que mudou |
|---|---|---|
| `b729b09` | Wesley | `criarBanco.ts`: a expressão regular que tirava o comentário do fim da linha SQL foi trocada pela função `tirarComentarioDoFim`, que procura o `--` sem expressão regular. Criamos testes para ela, como o caso de `'2026--01'` dentro de texto, que não pode ser cortado. |
| `a26c000` | Wesley | `dev.mjs` e `instalar.mjs`: o npm passa a ser chamado pelo caminho exato (Node + `npm-cli.js`) e o taskkill pelo caminho completo do Windows, sem depender do PATH. O código comum ficou em `scripts/npm.mjs`. |
| `8896904` | Wesley | `Discipulus-demonstracao.html`: a validação de e-mail deixou de usar expressão regular complexa e passou a conferir a posição do `@` e do ponto. |

![Situação final: nenhum problema em aberto, nota A nos três itens, cobertura de 98,2% e duplicação de 4,9%](sonar/etapa5.png)

## Situação final

| Métrica | Resultado |
|---|---|
| Quality gate | Aprovado |
| Problemas em aberto | 0 |
| Segurança / Confiabilidade / Manutenibilidade | A / A / A |
| Itens aceitos com justificativa | 1 (senha das contas de exemplo) |
| Cobertura (back-end) | 98,2% (meta: 75%) |
| Duplicação | 4,9% |
| Linhas de código analisadas | cerca de 5,2 mil |
| CI no commit `8896904` | Todos os jobs aprovados (back-end, front-end, testes de sistema e SonarCloud) |

Dos 18 problemas apontados na primeira análise, corrigimos 17 no código e aceitamos 1 com justificativa. Não resolvemos nenhum só tirando o arquivo da análise: os que saíram da contagem na etapa 2 voltaram a ser analisados na etapa 4, e aí corrigimos.
