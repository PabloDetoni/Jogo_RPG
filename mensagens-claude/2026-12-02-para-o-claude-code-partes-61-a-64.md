# Para o Claude Code: Partes 61 a 64, as telas novas (depois da 52 à 60)

**Modelo:** Opus 5.5, esforço **alto**. Faça **depois** da mensagem 52–60. Cada parte pronta e testada vai para o `main`. Trabalhe sem
perguntar.

O ChatGPT fez **todas as telas do jogo**, de dia e de noite, em 1600 × 900, e o Pablo aprovou. Elas estão em
**`documentacao/arte-chatgpt/telas/`** (veja a montagem em `documentacao/arte-chatgpt/telas-todas-montagem.png`):

| Pasta | O que é |
|---|---|
| `01-reino/dia.png` e `noite.png` | o Reino, com as placas já desenhadas |
| `02-mercado/` | o Mercado: placas COMPRAR, VENDER e TROCAR, com o Bartolomeu |
| `03-forja/` | a Forja: FABRICAR, EQUIPAR, COMPRAR e VENDER, com o Gunnar |
| `04-guilda/` | a Guilda: MISSÕES e CONTRATOS, com a Isolda |
| `05-salao-da-gloria/` | os 6 pedestais com placa e o pódio 1º, 2º e 3º |
| `06-arvore-de-habilidades/` | a grande árvore de runas, com espaço dos lados |
| `07-preparacao/amanhecer.png` e `noite.png` | o portão com os 5 pedestais e a carroça "MOCHILA DA PARTIDA" |
| `09-mapa-do-mundo/planalto-com-arena.png` | o mapa com os biomas juntos e a arena no Planalto |
| `10-caravana/` | a viagem em camadas, com o `caravana.json`, a carroça e o cavalo em 2 quadros, mais os heróis e o Seu Tobias em `personagens/` |
| `11-tela-inicial/dia.png` e `noite.png` | o acampamento com os 5 heróis e a fogueira |

**Regra para todas as telas:**
- **Tema claro usa `dia.png` e tema escuro usa `noite.png`** (na Preparação: claro é `amanhecer`, escuro é `noite`). Essa é a "noite de
  verdade" que o Pablo pediu: não escurecer mais a imagem.
- **A imagem preenche a tela sem esticar** (como `cover`). As áreas de clique são **polígonos sobre o desenho**, que acompanham o
  tamanho; o contorno dourado brilha ao passar o mouse e no foco do teclado.
- **As placas que já estão desenhadas viram o clique**: tire os botões do React que ficariam duplicados. O "Voltar ao Reino", o "?" e
  as "Configurações" continuam do React, nos cantos livres.
- **Comprima as imagens para a web** (WebP ou PNG otimizado, sem perder o pixel), carregue cada tela à parte e mostre uma tela de
  carregamento curta. Meça o tamanho do site antes e depois, e se ficar pesado demais, avise no relatório.
- Funciona no celular, deitado.
- Tire as imagens e as peças antigas que deixarem de ser usadas.

## Parte 61: o Reino, o Mapa e a Tela inicial
1. **Reino:** troque a `reino-dia-FINAL.png` da Parte 60 pela `01-reino/dia.png`, que é a mesma arte sem a borda, e pela `noite.png` no tema
   escuro. Os mesmos polígonos valem para as duas.
2. **Mapa do mundo:** `09-mapa-do-mundo/planalto-com-arena.png`. Refaça os polígonos de clique dos 4 biomas, do Planalto, dos minijogos e
   da **arena** (a justa e o online contra ou com outros jogadores). Os biomas bloqueados continuam com o cadeado por cima. Por
   enquanto ele vale para os dois temas, porque ainda não há noite do mapa.
3. **Tela inicial:** use a `11-tela-inicial/dia.png` e a `noite.png` como fundo da tela da fogueira de hoje. O nome do jogo e os botões
   (Iniciar, Como jogar, Ranking/Salão e Configurações) continuam do React por cima, nos espaços livres.
   - As 3 propostas de tela inicial deixam de existir: tire o código delas.
   - Se ficar bonito, faça a fogueira tremular por cima (2 ou 3 quadros em código) e as estrelas piscarem à noite.

## Parte 62: Mercado, Forja e Guilda como lugares
1. Cada tela usa o seu cenário. **Clicar na placa ou no objeto abre a ação**:
   - no **Mercado**: COMPRAR, VENDER e TROCAR;
   - na **Forja**: FABRICAR, EQUIPAR, COMPRAR e VENDER;
   - na **Guilda**: MISSÕES e CONTRATOS.
   Essas ações abrem as **janelas que já existem hoje**; só o jeito de chegar nelas muda.
2. **O NPC fala**: o balão de fala de hoje fica perto do NPC desenhado no cenário. A primeira fala é a pergunta "O que vai ser hoje?"
   e o "Continuar (1 de 3)" continua igual. O bonequinho de bloco de hoje sai, porque o NPC já está no desenho.
3. O jogador tem que entender sem ler. Na primeira visita, as placas brilham uma vez, em sequência.

## Parte 63: Salão da Glória, Árvore de Habilidades e Preparação
1. **Salão da Glória:** cada **pedestal** é uma aba do ranking (as 6 da Parte 53). Clicar num pedestal mostra a lista dele num painel
   no estilo pergaminho, por cima do salão. Os **3 primeiros** do ranking escolhido aparecem com nome e número **em cima do pódio**
   (1º, 2º, 3º).
2. **Árvore de Habilidades:** o cenário da árvore fica como fundo da tela das Árvores. A árvore de habilidades de cada personagem
   (os nós e as runas da Parte 56) aparece **por cima, nos galhos e nos lados**, com os painéis nos espaços livres.
3. **Preparação:** o cenário do portão é o fundo da Preparação da Parte 54:
   - os **5 pedestais** recebem os heróis desenhados (quem vai fica em cima do pedestal; quem não vai fica apagado);
   - o **Líder** ganha a luz e o pedestal do meio;
   - **a carroça "MOCHILA DA PARTIDA"** abre a mochila da partida;
   - o "Começar partida" fica embaixo.

## Parte 64: a Caravana em camadas
Use `10-caravana/dia` e `noite`. O `caravana.json` diz o tamanho, a origem e a velocidade de cada camada, que se repete na horizontal.
A carroça e o cavalo vêm em 2 quadros, e os heróis e o Seu Tobias estão em `personagens/` (com a prévia em `previa-personagens.png`).
1. Faça a cena da viagem com as 3 camadas andando em velocidades diferentes (paralaxe), o cavalo e a carroça alternando os quadros,
   e os **heróis que estão na partida** sentados na carroça, com o Seu Tobias conduzindo.
2. O "clique para pular" continua.
3. Ela também serve de **tela de carregamento** onde fizer sentido (por exemplo ao entrar na Floresta), como o Pablo pediu: animação
   em vez de tela parada.

## No fim
- Rode todos os roteiros (reino, camadas, botões, janelas, celular e rotas) ajustados às telas novas. Confira o site depois do
  envio.
- Relatório curto, `mensagens-claude/2026-12-03-relatorio-partes-61-a-64.md`, com os prints de cada tela de dia e de noite e no
  celular.
- **A entrega é 03/12 às 23h59.** Se o tempo apertar, faça nesta ordem e suba cada uma assim que estiver pronta: 61 (Reino, Mapa e
  Tela inicial), 62, 63, 64. Nunca deixe o `main` quebrado.
