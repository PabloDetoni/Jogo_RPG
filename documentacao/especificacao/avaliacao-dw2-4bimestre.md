# Avaliação 4 Bimestre 2026

Este documento complementa a Especificação do Projeto de Análise e Projeto de Sistemas. As equipes desenvolverão o mesmo jogo nas duas disciplinas: APS define as funcionalidades e regras do jogo; DW2 define requisitos técnicos para implementá-lo com os conteúdos estudados na disciplina.

## Objetivo

Aplicar os principais conceitos de Desenvolvimento Web 2 na implementação do jogo especificado em APS, com React, navegação por rotas, formulários, autenticação e persistência de pontuações no Supabase.

Os requisitos deste complemento não devem criar novas mecânicas, modos de jogo ou regras de pontuação. A persistência remota e a autenticação são a contribuição técnica de DW2 para as funcionalidades já previstas em APS.

## Requisitos obrigatórios de DW2

### 1. Implementação em React

- Implementar a aplicação com React.
- Organizar as telas e partes recorrentes em componentes com responsabilidades compreensíveis.
- Utilizar composição e props para compartilhar dados e comportamentos entre componentes quando necessário.
- Manter a interface e as regras de gameplay definidas no projeto de APS.

O uso de estado React é esperado como fundamento da implementação, mas não será tratado como funcionalidade adicional do jogo.

### 2. Navegação por rotas

- Utilizar React Router para separar as áreas principais da aplicação, como menu, jogo, ranking, cadastro e login.
- Permitir navegação sem recarregar toda a aplicação.
- Tratar endereços inválidos com uma página ou mensagem de não encontrado.
- Preservar o acesso às páginas públicas previstas em APS. A autenticação não deve impedir que a pessoa conheça o jogo ou consulte o ranking.

### 3. Autenticação com Supabase

- Implementar uma página de cadastro para que cada jogador crie a própria conta no Supabase Auth, informando e-mail, senha e nome de exibição para o ranking.
- Implementar páginas de login e logout utilizando Supabase Auth.
- Manter a sessão autenticada ao recarregar a aplicação.
- Permitir que a pessoa jogue sem estar autenticada.
- Exigir autenticação para registrar uma pontuação no ranking compartilhado. Se a pessoa terminar uma partida sem sessão, a aplicação deverá oferecer o acesso ao login ou cadastro e manter a pontuação pendente em memória durante esse fluxo, sem gravá-la localmente.
- Associar a pontuação à conta autenticada e a um nome de exibição escolhido para o ranking. Não exibir o e-mail da conta como identificação pública.
- Disponibilizar uma área protegida simples para demonstrar a sessão autenticada e oferecer logout.

### 4. Persistência e ranking no Supabase

- Persistir as pontuações no banco de dados do Supabase. Pontuações e ranking não podem depender de `localStorage` ou de outros meios de armazenamento local.
- Registrar a pontuação ao final da partida, associando-a ao usuário autenticado.
- Consultar os dados persistidos para exibir o ranking ordenado pelas regras de APS.
- Considerar a pontuação mais alta de cada jogador como seu recorde. Ao concluir uma nova partida, criar o registro do jogador ou atualizar seu recorde caso a nova pontuação seja maior.
- Manter as consultas e gravações ao Supabase em um módulo de serviço, separado dos componentes de interface.
- Preparar as tabelas e políticas de acesso necessárias no Supabase. O ranking poderá ser consultado publicamente; a gravação e a atualização do recorde devem estar vinculadas ao usuário autenticado correspondente.
- Utilizar políticas de segurança no banco para proteger os registros. Não incluir chave administrativa ou segredo no código executado pelo navegador.

O estado de sessão pode ser mantido pelo cliente de autenticação do Supabase. A exigência de persistência remota refere-se às pontuações e aos dados do ranking.

### 5. Context API

- Utilizar Context API para compartilhar o estado de autenticação e sessão entre as páginas e os componentes que precisam dessas informações.
- Manter em contexto a pontuação pendente enquanto a pessoa segue para cadastro ou login, para então concluir o registro sem persistir esse dado no navegador.
- Utilizar contexto para outros dados do jogo somente quando forem compartilhados por diferentes áreas da aplicação; evitar centralizar estado que pertença a uma única tela.

### 6. Formulários e validação

- Implementar formulários de cadastro e login com campos controlados e validação antes do envio.
- Exibir mensagens de validação compreensíveis junto aos campos correspondentes.
- Utilizar Zod para declarar e executar as regras de validação dos formulários.

### 7. Repositório, configuração e publicação

- Manter o código-fonte no GitHub e registrar a evolução do projeto com commits compreensíveis, conforme as orientações de APS.
- Criar e manter um arquivo `README.md` na raiz do repositório. Ele deverá apresentar o projeto e incluir instruções para instalar e executar a aplicação.
- Documentar as variáveis de ambiente necessárias em um arquivo de exemplo sem credenciais reais.
- Incluir no `README.md` as variáveis de ambiente necessárias, as instruções para preparar tabelas e políticas do Supabase e o endereço da aplicação publicada.
- Publicar a aplicação em um ambiente acessível para demonstração.

## Conteúdos opcionais

- Consumo de uma API REST pública relacionada ao jogo, usando `fetch`, quando essa integração se encaixar naturalmente na ideia escolhida.
- Bibliotecas de componentes e outros recursos de interface trabalhados na disciplina, quando contribuírem para a solução.

A equipe não deve acrescentar uma API externa apenas para cumprir uma exigência técnica se isso obrigar a alterar a proposta ou as regras do jogo.

## Entregas e demonstração

As entregas e os prazos gerais continuam sendo os definidos no enunciado de APS. Para a avaliação de DW2, o repositório deverá incluir:

- aplicação React integrada ao Supabase Auth e ao banco de dados;
- endereço da aplicação publicada;
- arquivo `README.md` na raiz do repositório, com apresentação do projeto e instruções de configuração e execução;
- arquivo de exemplo para variáveis de ambiente, sem credenciais;
- instruções ou scripts SQL necessários para preparar tabelas e políticas, referenciados no `README.md`;
- demonstração do fluxo de jogo, autenticação, registro de pontuação e consulta do ranking.

Na demonstração, a equipe deverá evidenciar que:

1. é possível navegar pelas páginas principais e tratar uma URL inexistente;
2. uma pessoa pode jogar sem conta, mas precisa autenticar-se para registrar a pontuação;
3. o recorde fica salvo no Supabase e continua disponível após atualizar a página ou acessar a aplicação em outro navegador;
4. o ranking apresenta os dados persistidos e ordenados;
5. uma pontuação inferior não substitui o recorde existente, enquanto uma pontuação superior o atualiza;
6. o estado de autenticação compartilhado é utilizado nas páginas que dependem dele.

## Critérios de avaliação de DW2

### Distribuição da avaliação

A rubrica totaliza **100 pontos**. Os oito primeiros critérios avaliam o produto da equipe (90 pontos); o último avalia individualmente cada integrante (10 pontos). A participação semanal continua sendo acompanhada conforme o enunciado de APS.

| Critério | Evidências consideradas | Peso |
| --- | --- | --- |
| Integração com APS e implementação React | O jogo preserva as funcionalidades e regras de APS; interface organizada em componentes e composição coerentes | 10 |
| Rotas e navegação | Rotas principais, navegação SPA e tratamento de endereço inexistente | 10 |
| Autenticação com Supabase | Cadastro, login, logout, continuidade da sessão e fluxo de registro da pontuação autenticada | 15 |
| Persistência remota e ranking | Pontuações no Supabase, recorde individual atualizado corretamente e ranking consultado e ordenado | 20 |
| Proteção dos dados | Políticas do banco limitam gravação e atualização ao usuário autenticado correspondente; chaves e configuração são tratadas com segurança | 10 |
| Context API | Estado de sessão e pontuação pendente compartilhados adequadamente entre as páginas que precisam deles | 10 |
| Formulários e validação | Cadastro e login validados com Zod, com mensagens de campo compreensíveis | 10 |
| Repositório, README e publicação | `README.md` na raiz com apresentação, configuração, execução e instruções do Supabase; commits; aplicação publicada | 5 |
| Demonstração e compreensão individual | Cada estudante explica e demonstra sua contribuição | 10 |
| **Total** |  | **100** |

### Níveis de desempenho

Cada critério será avaliada segundo a descrição a seguir. O nível corresponde à fração do peso do critério: **Nível 1 = 25%**, **Nível 2 = 50%**, **Nível 3 = 75%** e **Nível 4 = 100%**. Quando não houver evidência para avaliar um critério, ele recebe zero ponto.

- **Nível 1 — Insuficiente:** a evidência esperada está ausente, não funciona ou depende de intervenção frequente para ser demonstrada.
- **Nível 2 — Básico:** a solução funciona parcialmente, com lacunas ou inconsistências relevantes e necessidade de apoio.
- **Nível 3 — Adequado:** atende ao requisito de forma funcional e coerente, com autonomia nas situações previstas.
- **Nível 4 — Avançado:** atende ao requisito com consistência, boa organização e capacidade de explicar decisões e limites da solução.