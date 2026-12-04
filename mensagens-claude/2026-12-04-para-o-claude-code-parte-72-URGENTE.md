# Para o Claude Code: Parte 72, URGENTE antes da apresentação (04/12, 07h50)

**Modelo:** Opus 5.5, esforço **alto**. Faça **junto com a 71 (o nome Fractum)** e suba cada item assim que estiver testado. A
apresentação é hoje cedo.

## 72.1. Conferir a escolha da dificuldade (a mais urgente)
O "nível de dificuldade selecionável" é um extra da especificação. No Fractum, ele é **escolher a região onde começar**: o jogador clica
no lugar, no mapa das paradas da Caravana (fácil, média, difícil ou perto do chefe).
1. Confira no **site**, com uma conta que já descobriu as regiões: Jogar → Floresta → a Caravana mostra o **mapa com as paradas**. Ao
   **clicar no lugar**, ele é escolhido (com o preço), e a partida começa **naquele lugar**. As paradas ainda não descobertas aparecem com
   cadeado.
2. Se faltar algo para isso funcionar de forma clara (por exemplo o clique direto no mapa, o destaque da parada escolhida ou o nome
   da dificuldade escrito, como "Fácil", "Média", "Difícil" e "Chefe"), **corrija agora**. Deixe **escrito na tela** que é a escolha da
   dificuldade: "Escolha onde começar: quanto mais longe, mais difícil (e mais caro)".
3. Teste a viagem completa em cada parada, no computador e no celular.

## 72.2. Liberar o mapa inteiro na conta do Pablo (pablodetoni1@gmail.com, Pitufo)
O Pablo vai apresentar com essa conta e quer **a Floresta inteira descoberta**: toda a névoa do mapa (`mapasDescobertos.floresta.nevoa`), todas as
áreas, todas as regiões (`regioesDescobertas`) e **todas as paradas da Caravana liberadas**, no modo **"Jogar normalmente"** (o
progresso real, não só o modo dev).
- Faça um script (`npm run liberar:mapa`) que entra com a conta do dono do `.env.local` (`EQUIPE_DONO_*`) e grava o save **pelo caminho
  normal do jogo** (as mesmas funções e a mesma versão do save), usando as regras do jogo para montar a névoa toda descoberta e as
  paradas. **Não mexa no resto do save** (ouro, personagens, itens).
- Antes, **avise e espere uns segundos**, porque a conta não pode estar aberta em outro lugar (a sessão única). Se estiver em uso, o script
  diz isso.
- Confira depois, entrando no site com a conta: o Tab mostra a Floresta toda e a Caravana mostra todas as paradas abertas.
- Se o jogo também guardar isso no `localStorage`, explique no relatório que o Pablo precisa sair e entrar de novo.

## 72.3. README: a explicação para qualquer pessoa e a colinha
O README já tem a tabela "Requisitos de DW2: onde está cada um" com os arquivos. Melhore assim:
1. O topo com o nome **Fractum** e um parágrafo simples, para **qualquer pessoa** (o professor inclusive): o que é o jogo, o objetivo, as
   classes, o Reino, a Floresta e o que o deixa especial (dia e noite, online, justa, Administração).
2. Na tabela de DW2, uma coluna nova, **"Onde usar no site"**, com o caminho de cliques para mostrar cada requisito ao vivo. Por exemplo:
   - rotas: digitar `/ranking`, `/conta` e `/castelo-secreto`;
   - Zod: Iniciar jogo → Criar conta → enviar vazio;
   - pontuação pendente: jogar como convidado → Q → Resumo → Entrar;
   - recorde: `/conta`;
   - RLS: o arquivo `012_recordes.sql`.
3. Uma seção **"Colinha da apresentação"** curtinha (de 10 a 15 linhas): cada requisito de APS e de DW2 em uma linha, com **onde mostrar**.
4. Troque o nome para Fractum em todo o README e tire a frase "O nome do jogo ainda vai ser escolhido".

## 72.4. O guia da apresentação: o DW2 em detalhe
Em `documentacao/guia-da-apresentacao.md`, na Parte 2 (DW2), coloque em cada critério um bloco **"Como funciona por dentro"**, com 4 a 8
linhas e **trechos curtos do código de verdade**, para o Pablo entender e saber explicar:
- como o React Router escolhe a tela e o 404;
- como o `AuthContext` guarda a sessão (`getSession` e `onAuthStateChange`) e a pontuação pendente;
- como o Zod valida (o esquema e o `safeParse`);
- como o `servico.js` chama o `registrar_recorde`;
- o que a política RLS do `recordes` diz, linha por linha;
- por que a chave publicável pode ficar no site.

Some também um bloco **"Local de uso"**: onde clicar no site para mostrar cada critério. Pode repetir a coluna do README.

Relatório de 5 linhas em `mensagens-claude/2026-12-04-relatorio-parte-72.md`, dizendo se a escolha da dificuldade estava ok e se o mapa da
conta foi liberado.
