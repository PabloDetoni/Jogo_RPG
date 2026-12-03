# Relatório da Parte 66 (03/12/2026)

Para o Pablo e o Claude do chat. **Está no site** (`b64062a`): https://jogo-rpg-six.vercel.app

## O que mudou

**66.2, a Preparação:**
- os heróis desenhados pelo ChatGPT, com a luz do dia ou da noite, estão nos pedestais, nas posições do `posicoes.json`;
- só aparecem os heróis que o jogador tem; pedestal sem herói fica vazio;
- continua igual:
  - "Vai / Fica" embaixo de cada um;
  - quem fica no Reino aparece apagado;
  - o Líder ganha a luz e o pedestal do meio, e segue para a partida e para a Caravana;
  - a carroça abre a mochila.
- Quando um herói troca de lado do portão, o desenho vira para o meio.

**66.3, o Salão:**
- os 3 primeiros do ranking escolhido aparecem desenhados no pódio (o 1º no meio, o 2º à esquerda, o 3º à direita), com o nome e o número em cima;
- **a classe desenhada:**
  - em "Os maiores de cada classe", a própria classe;
  - nas outras abas, a do personagem de maior nível do jogador (lida pela função do SQL 011, a mesma do "Ver a build", sem SQL novo);
- lugar vazio no ranking: o pedestal fica vazio;
- tudo vem do ranking real, nada é editável.

**66.1, a Tela inicial:**
- a clareira limpa, com os 5 heróis sentados em volta da fogueira, de dia e de noite;
- no céu, um texto curto da história, só para ler: "A Igreja patrocina os corajosos pela Guilda dos Aventureiros...";
- a visão não tem a seção 13: escrevi o texto a partir da seção 8 e da sua mensagem;
- o nome do jogo e os botões continuam do React;
- a fogueira tremula e as estrelas piscam à noite;
- no celular, o texto da história sai (as letras ficam grandes demais), e os botões ficam lado a lado.

**66.4, a Caravana:** os heróis sentados do `sprites/64` combinaram melhor e entraram na carroça. Aparecem só os que vão na partida.

## Prints

Em `mensagens-claude/prints-parte-66/`:
- cada cena de dia e de noite (Tela inicial, Preparação, Salão e Caravana);
- no celular: a Tela inicial, o Reino e o Salão.

## Testes

| Teste | Resultado |
|---|---|
| Unitários, lint e build | 1.267, ok |
| Roteiros | telas ilustradas (com o Salão) 18/18, Reino 88/88, botões 62/62, janelas 46/46, celular 259/259 |
| No site | `conferir:site` 11/11 |

O `main` está estável. Até a entrega (hoje, 23h59), só correções que você pedir.
