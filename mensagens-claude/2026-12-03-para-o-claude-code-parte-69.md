# Para o Claude Code: Parte 69, os bugs da partida e a revisão final (03/12, 22h20)

**Modelo:** Opus 5.5, esforço **alto**. Trabalhe a noite toda, sem perguntar. Se a Parte 68 (o Reino HD e os heróis da Caravana) ainda não
estiver feita, faça junto com a 69.1. Prints do Pablo em `documentacao/referencias-visuais/2026-12-03-pablo/`.

**Prazo e site:** a entrega é **hoje às 23h59** e a apresentação é **amanhã**, pelo site. Até 23h55, suba **só as correções de bug**
(69.1), cada uma assim que estiver testada. Depois da meia-noite, continue subindo para o `main` o que estiver **pronto e testado**,
porque o site é o que vai ser apresentado. Nunca deixe o `main` quebrado. Se algo grande não ficar estável, deixe num ramo.

## 69.1. Bugs da partida (prioridade máxima)
1. **O jogo trava às vezes no dash**, na partida normal e na online, no computador e no celular. Ache a causa com o profiler e com
   testes (por exemplo um laço de colisão, a busca de caminho ou o "andar encostado" recalculando no dash) e corrija. Teste com 200
   dashes seguidos em cada região, encostado em parede e no meio de mobs, sem queda de quadro acima de 50 ms.
2. **No celular, o dash não funciona direito:** às vezes o toque não dispara. Confira o botão de esquiva do toque (o tamanho da área,
   o multitouch junto com o joystick e o `pointerdown`) e corrija.
3. **Os personagens se teleportam quando o Pablo clica no mapa.** Descubra o que é:
   - se for a opção de dev de "teleportar ao clicar no mapa", ela **nunca** pode ser ligada sem querer: deixe-a **desligada por
     padrão**, com um botão explícito na barra de dev e um aviso na tela quando estiver ligada;
   - se for outra coisa (um clique no mapa grande ou no minimapa que move o grupo), corrija: clicar no mapa **só olha**, não move ninguém.
4. **Na partida online, os jogadores se teleportam enquanto andam** e um parece puxar o outro. Cada jogador tem que andar de forma
   **independente e suave**:
   - confira a interpolação (o buffer de uns 100 a 150 ms), a correção do anfitrião (que só deve corrigir quando o erro for grande,
     e suavemente) e se a posição de um jogador não está sendo aplicada no herói de outro;
   - confira também se a IA dos aliados não está puxando o herói de um convidado;
   - teste com 2 navegadores e latência simulada de 150 ms.

## 69.2. Telas (rápidas)
1. **Mapa do mundo:** as letras dos nomes (Lago, Fazenda, Mina, Voltar ao Reino, Arena, Floresta, Deserto...) estão **grandes demais**.
   Diminua uns 30%.
2. **Texto ilegível por cima das telas** (print 1, a Guilda): as janelas de Missões e Contratos aparecem **transparentes por cima do
   cenário**, e o texto some. Toda janela de conteúdo tem que ter um **painel opaco** (pergaminho claro ou madeira escura) com contraste
   bom. Confira **todas as telas** onde isso acontece: Guilda, Mercado, Forja, Salão e Preparação.
3. **Dentro de uma seção** (por exemplo Missões ou Contratos na Guilda, Comprar na Forja): embaixo aparece **só "Voltar"**, que volta
   para a tela do lugar. "Voltar ao Reino" e "Falar com a Mestra Isolda" só aparecem na tela do lugar, sem seção aberta. O mesmo vale
   no Mercado e na Forja.
4. **Conversa com o NPC** (print 2): em vez de "Ir embora", o botão é **"Próxima fala"**. Cada NPC (Bartolomeu, Gunnar, Isolda e Seu
   Tobias) tem uma **lista de umas 10 a 15 falas** no jeito dele: o Bartolomeu é vendedor animado, o Gunnar é velho ranzinza que odeia
   monstros, a Isolda é séria e honrada, o Tobias é cocheiro falador. As falas dão dicas do jogo e da história (a Igreja que
   patrocina o Sacerdote, as regiões, os chefes). O botão passa para a próxima, em ciclo. Para sair, o "Voltar" de sempre.
5. **Salão da Glória** (print 5): a tabela do ranking está **mal formatada**: ocupa só metade da largura, sobra espaço à direita e
   o texto fica pequeno. Faça a tabela usar a **largura toda** do painel, com colunas proporcionais, as linhas alternando de cor, o
   destaque na linha "você" e números alinhados à direita. O pódio em cima e a tabela embaixo tem que caber sem rolar, no computador
   e no celular.
6. **Minijogos (Fazenda, Lago e Mina)** (prints 3 e 4) ainda estão no visual antigo (o boneco roxo e as formas lisas), sem combinar com o
   resto. Refaça o desenho deles em **pixel art no estilo das telas novas**:
   - o fundo em pixel (a horta com cerca e terra arada; o lago com píer e juncos; a mina com trilhos, lanterna e pedra), usando as peças
     da Floresta (`documentacao/arte-chatgpt/floresta/pecas/`) quando servirem;
   - o herói Líder com o sprite dos heróis do ChatGPT (`documentacao/arte-chatgpt/herois-e-cenas/sprites/64`), segurando a ferramenta;
   - as plantas, o peixe e as pedras em pixel;
   - o fundo bege da tela vira o cenário inteiro, como nas outras telas.
   As regras do minijogo não mudam.

## 69.3. Revisão geral do projeto (depois da 69.1 e da 69.2)
O Pablo pediu uma **visão geral** e o projeto **terminado** esta noite:
1. **Celular 100%:** passe o jogo inteiro no celular emulado (Pixel 7 e iPhone 14, deitado): todas as telas, uma partida completa com
   dash e habilidades, a mochila, a Caravana, a justa a dois e o online. Corrija tudo o que falhar.
2. **Mais leve:** meça de novo (o tamanho do site, o tempo até a primeira tela e o FPS na Floresta e no Reino) e otimize o que der:
   - as imagens das telas em WebP com qualidade boa;
   - carregar só a imagem do tema atual (dia ou noite);
   - fontes e áudios com cache;
   - nada pesado no carregamento inicial.

   Coloque a tabela de antes e depois no relatório.
3. **Tirar o desnecessário:**
   - código morto, telas e componentes que não são mais usados, imagens antigas e roteiros de teste que perderam o sentido;
   - **nada** de apagar documentação nem os arquivos de arte em `documentacao/`.

   Liste no relatório o que saiu.
4. **Conferência final:** todos os testes, o lint, o build e os roteiros; o site publicado (conferir:site, celular e online); e o
   README e a lista da entrega atualizados.
5. A **Floresta com a arte do ChatGPT** (Parte 67.2) continua no ramo dela. Só leve para o `main` se estiver estável **e** depois de
   tudo acima.

Relatório: `mensagens-claude/2026-12-04-relatorio-parte-69.md`, curto, com o que subiu, os horários dos envios (antes e depois de
23h59), e o que o Pablo precisa conferir antes da apresentação.
