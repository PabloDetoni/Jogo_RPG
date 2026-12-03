# Para o Claude Code: Parte 66, os heróis nas cenas (03/12, depois da 65)

**Modelo:** Opus 5.5, esforço **alto**. Faça **depois da 65**. Cada parte pronta e testada vai para o `main`. Trabalhe sem perguntar.

O ChatGPT fez os **5 heróis no estilo das telas** (sprites de 64 × 64 e 96 × 96, em pé e sentados) e **3 cenas montadas**, de dia e de noite.
O pacote está em **`documentacao/arte-chatgpt/herois-e-cenas/`**. Leia primeiro o `LEIA-ME-CLAUDE.md` que veio nele. Ele tem:
- `fundos/`: os cenários limpos;
- `camadas/`: cada herói já posicionado, com sombra e luz, no nome `cena-periodo-posicao-classe.png`;
- `posicoes.json`: as coordenadas em 1600 × 900;
- `sprites/64` e `sprites/96`: os heróis soltos, em pé e sentados;
- `previas/`: como fica montado;
- `index.html`, `cenas.js` e `posicoes.js`: a demonstração do ChatGPT, que é só **referência**. Não copie o código dele: integre no jogo do seu
  jeito.

## 66.1. Tela inicial (a Clareira)
- O fundo `fundos/clareira-dia` e `-noite` com os 5 heróis **sentados em volta da fogueira** (as camadas da clareira), no lugar da
  tela inicial da Parte 61.
- O texto de narrativa do ChatGPT é só exemplo. Na tela, use um texto curto da história, que você monta a partir de
  `documentacao/visao-do-pablo-2026-12-01.md`, seção 13 (a Igreja patrocina os corajosos pela Guilda), em **modo de leitura**, sem
  edição. O nome do jogo e os botões continuam do React.
- A fogueira tremulando e as estrelas piscando à noite continuam, se você já fez.

## 66.2. Preparação
- O fundo `fundos/partida-dia` e `-noite` (é o mesmo portão da Parte 63) agora com os **heróis desenhados pelo ChatGPT nos
  pedestais**, no lugar dos que você colocou.
- Mostre **só os heróis que o jogador tem**. Pedestal sem herói fica vazio (ou com uma silhueta apagada e o cadeado).
- A regra da Parte 54 continua: clicar marca quem vai, quem não vai fica apagado, e o Líder ganha a luz. A carroça abre a mochila da
  partida.
- A classe escolhida como Líder segue para a partida e para a cena da Caravana.

## 66.3. Salão da Glória
- No **pódio**, os 3 primeiros do ranking escolhido aparecem **desenhados com a classe deles** (as camadas do salão, ou os sprites de 64 nas
  `posicoes.json`), com o **nome real** por cima e a ordem: o 1º no centro, o 2º à esquerda e o 3º à direita.
- Para cada jogador, use a classe do **Líder ou do personagem de maior nível** dele. No ranking "Os maiores de cada classe", use a própria classe.
  Na aba de equipes, use o nome do jogador e a classe do personagem de maior nível.
- Posição vazia no ranking: o pedestal fica vazio.
- Tudo vem do **ranking real** do banco (o mesmo das abas). Nada editável na versão pública.

## 66.4. Os heróis na Caravana
- Se os heróis do `sprites/64` (sentados) combinarem melhor na carroça do que os que estão lá, troque. Mostre **só os heróis que vão na
  partida**.

## Testes e fim
- Prints de dia, de noite e no celular de cada cena. Rode os roteiros (reino, botões, janelas, celular e salão) e confira o site.
- Relatório curto em `mensagens-claude/2026-12-03-relatorio-parte-66.md`.
- **A entrega é hoje às 23h59.** Se não der tempo de fechar a 66 inteira até umas **21h**, suba o que estiver pronto e estável, na
  ordem 66.2, 66.3, 66.1, 66.4, e pare. Nunca deixe o `main` quebrado.
