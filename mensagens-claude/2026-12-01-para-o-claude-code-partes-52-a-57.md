# Para o Claude Code: Partes 52 a 60 (depois da 48 à 51)

**Modelo:** Opus 5.5, esforço **alto**. Faça esta mensagem **depois de terminar a 48 à 51** (o `CLAUDE.md` já manda seguir para o
próximo arquivo). Cada parte pronta e testada vai para o `main` e para o site. Trabalhe sem perguntar.

O Pablo jogou o jogo inteiro e falou de tudo. O que ele disse está organizado em **`documentacao/visao-do-pablo-2026-12-01.md`**
(leia inteiro) e nos prints em `documentacao/referencias-visuais/2026-12-01-pablo/`. **A ideia central é o "grande teatro do RPG"**:
toda tela é um lugar de verdade, e o jogador entende sem ler nada.

A entrega é **03/12 às 23h59**. Esta mensagem tem só o que dá para fazer **em código, sem arte nova**. As telas como cenários
(Mercado, Forja, Guilda e Salão), o Reino em camadas, a noite de verdade e os NPCs grandes dependem da arte do ChatGPT e ficam para
depois, **não comece isso agora**.

## Parte 52: letras e números legíveis
1. Os **números** da fonte pixel são difíceis de ler, principalmente o **5** e o **2**. O **C** parece **O** ("Oriar Oonta" no botão
   Criar conta).
   - Primeiro descubra **em que fonte** isso acontece: a Pixelify Sans dos textos ou outra fonte dos botões e títulos grandes.
   - Faça os **algarismos de 0 a 9** e o **C** legíveis. Pode ser redesenhando os glifos numa fonte própria (subconjunto com
     `unicode-range`) ou trocando a fonte dos números por uma fonte pixel mais legível do Google Fonts. Escolha a que ficar mais
     legível no claro, no escuro e no celular.
   - Faça uma página de conferência só no dev, com todos os números e letras em todos os tamanhos que o jogo usa. Tire o print para
     o Pablo.
2. Nas Configurações, **"Tela" está escrito errado ou estranho**. Confira e corrija todos os títulos de grupo.

## Parte 53: os textos do teatro
1. **Salão da Glória:** as abas ganham nomes de RPG, um ícone pequeno em pixel e uma linha de explicação embaixo do título, para o
   jogador entender. A tabela está na seção 9 da visão:
   - Aventureiros mais experientes;
   - Equipes mais poderosas;
   - Os maiores de cada classe (Guerreiros mais valentes, Magos mais sábios, Tanques mais inabaláveis, Sacerdotes mais santos,
     Arqueiros mais letais);
   - Os mais ricos;
   - Os maiores caçadores;
   - Os maiores sobreviventes.

   Uma transição curta ao trocar de aba. Se der com os dados que já existem, um botão **"Ver a build"** no 1º de cada classe
   (atributos e habilidades dele). Se precisar de SQL, escreva o `011` e avise: o Claude do chat roda.
2. **Criar conta:** um texto de boas-vindas no tom do jogo, como "Bem-vindo ao nosso Reino, aventureiro. Aqui começa uma história
   que pode virar lenda. Crie a sua conta para registrar as suas conquistas".
3. **Esqueci minha senha:** também no tom do jogo, como "Perdeu o caminho de volta? Recupere a sua conta e prove as suas
   conquistas".
4. O "Jogar como convidado" fica igual.

## Parte 54: a Preparação como a escolha de campeão do LoL
Hoje a Preparação é uma lista de botões e confunde. O Pablo quer:
1. **"Quem vai nesta partida?"**: os personagens que o jogador tem aparecem **desenhados, grandes, lado a lado** (com o sprite e a
   animação de 2 quadros), com o nome, o nível e a classe. Clicar marca e desmarca quem vai. Por padrão, todos vão.
2. **"Quem é o Líder?"**: entre os que vão, o jogador escolhe quem ele controla. O escolhido fica em destaque (luz e pedestal) e os
   outros recuam.
3. **A mochila da partida com explicação clara:** "Clique num item da sua Mochila para levar. Na partida, você usa com a tecla
   ` ou I". Mostre o peso como uma barra com um ícone.
4. **Recomendações** do jogo, numa faixa pequena: "Recomendado: leve um Sacerdote para curar", "Recomendado: leve poções",
   "A região média pede nível 7 ou mais".
5. O botão "Começar partida" só fica ativo quando estiver tudo certo, e diz o que falta.
Funciona no celular e na partida online (onde cada jogador escolhe só o seu).

## Parte 55: o Sacerdote e a cura
1. **Cura mais lenta:** a cura do Sacerdote fica um pouco mais lenta (uns 20 a 30% a menos por segundo). Ajuste nos números e
   no simulador, e confira se o grupo ainda se mantém nas regiões certas.
2. **Ninguém cura melhor que o Sacerdote:** o **Xamã Goblin** hoje se cura rápido demais. **Todo ser que se cura** (mobs, chefes
   e qualquer habilidade) tem que curar, por segundo, **bem menos que o Sacerdote** do mesmo nível. Coloque essa regra como **teste
   automático** que percorre todos os que curam.
3. **Quem começa com o Sacerdote** (na escolha da primeira classe) ganha um **NPC com contrato temporário** de graça para as
   primeiras partidas. Diga no jogo por quê: "O Sacerdote não ataca. Por ser tão valioso, a Igreja e a Guilda mandam um protetor
   para as suas primeiras aventuras". Use o Guerreiro ou o Tanque por 5 partidas, com o contrato temporário que já existe.
4. **O Sacerdote não ataca. O dano da aura vai a ZERO** (decisão do Pablo em 02/12). No futuro, a cura dele vai causar **dano
   necrótico só em mortos-vivos** ("curar um morto é matá-lo"), e os mortos-vivos vão levar dano de magia, mas não dano físico.
   Hoje não existe morto-vivo no jogo: deixe a regra preparada, mas desligada, e anote no Conceito.
5. **Em troca, o Sacerdote vira um suporte forte.** Confira o que o kit dele tem hoje e garanta que ele é **o único que dá buffs**:
   - cura (o que já existe);
   - **Bênção da Força**: +dano dos aliados por alguns segundos;
   - **Bênção da Pressa**: +velocidade dos aliados por alguns segundos;
   - um **escudo** ou proteção que absorve dano.

   Use os espaços de habilidade que ele já tem e as recargas que fizerem sentido. A IA dele usa os buffs quando o grupo entra em
   combate. Acerte no simulador: um grupo com Sacerdote tem que render mais que um sem ele.
   Se o grupo for **só ele** (ou ele com o protetor), o jogo tem que continuar jogável: ele foge e espera o protetor matar.
6. **O protetor do Sacerdote é um Guerreiro**, com contrato temporário de **5 partidas** (o padrão dos contratos é 3). Na
   história, o Sacerdote é patrocinado pela Igreja, que paga a Guilda para mandar o protetor. A IA dele é especial:
   - fica perto do Sacerdote e **entra na frente** dos monstros que vão até ele;
   - puxa a briga para o lado, sem se afastar demais;
   - nunca deixa o Sacerdote sozinho.

## Parte 56: a Árvore de Habilidades mais clara
1. Mostre o **personagem desenhado** ao lado da árvore.
2. Ao passar o mouse (ou tocar) num atributo ou numa habilidade, mostre o **antes e depois**: "Dano: 26 → 29", "Vida: 140 → 152",
   "Recarga: 8 s → 7 s".
3. Deixe a árvore mais **mística**, no tom da árvore de runas do Reino: o fundo escuro, as linhas de runa brilhando entre os nós
   comprados e os nós disponíveis piscando de leve. Tudo em código, sem arte nova.
4. Avise que ela existe: na primeira vez que houver pontos para gastar, a árvore do Reino brilha e aparece "Você tem pontos para
   gastar".

## Parte 57: coisas pequenas
1. **No Mapa do mundo**, troque a bandeirinha do Planalto (a da justa) por um **ícone de arena** pequeno em pixel, que você mesmo
   desenha: um círculo de arquibancada com duas lanças cruzadas.
2. **A qualidade nas Configurações:** **Leve** (quase estático: sem as animações do cenário e menos partículas), **Detalhado**
   (tudo ligado) e **Automático** (começa no Detalhado e cai para o Leve abaixo de 40 FPS, como já existe). Explique cada opção em uma linha.
3. **Cena da Caravana:** deixe-a um pouco mais bonita, só em código: as nuvens passando, as árvores em 2 ou 3 camadas com
   velocidades diferentes, o cavalo com 2 quadros, poeira e os 5 heróis (com a base humanoide) na carroça.

## Parte 58: os monstros voltam para casa (bug de exploração)
O Pablo achou um jeito de trapacear: muitos mobs param na borda da área deles, e dá para ficar logo fora e bater neles
**para sempre** sem que eles reajam.
1. Cada mob tem uma **casa** (onde nasceu) e um **limite de perseguição**, maior que a área dele.
2. Quando o jogador entra no alcance, o mob **persegue** até esse limite.
3. Se o jogador passa do limite, ou se o mob não consegue alcançar quem está batendo nele por uns 4 segundos (por exemplo um
   arqueiro atirando de um lugar onde ele não chega), o mob **volta para casa**:
   - ele anda de volta para casa sem levar dano, com um aviso pequeno ("Voltando");
   - chegando em casa, ele **se recupera** e esquece quem estava atacando.

   Essa recuperação é o "reset" padrão dos RPGs, **não é cura**: não conta para a regra de que ninguém cura melhor que o
   Sacerdote. Anote isso no Conceito.
4. Vale para todos os mobs, os bandos (a matilha, o acampamento e o forte) e os chefes. O chefe volta para o centro da arena.
5. Teste automático: ficar fora do alcance batendo num mob não pode tirar a vida dele até o fim.

## Parte 59: a distância da câmera (opção do jogador)
1. Nas Configurações, em "Jogo": **Câmera: Perto, Normal, Longe, Muito longe**. O padrão é o Normal de hoje.
2. **O alcance dos ataques e a visão dos monstros NÃO mudam** com a câmera. Eles continuam no `ALCANCE_VISAO` (a largura da tela no
   Normal). Em Longe e Muito longe, mostre no chão um **círculo fraquinho** com o alcance máximo, para o jogador entender que vê
   mais longe do que alcança. Em Perto, o alcance passa da tela, e está tudo bem.
3. **Câmera do chefe:** ao entrar na arena de um chefe, a câmera afasta sozinha devagar (o chefe parece maior e os heróis menores) e
   volta ao sair. Prepare isso para o chefe novo da Floresta (ver a seção 1 da visão) e use já no Ogro.
4. Confira o desempenho em Muito longe, que mostra mais coisas na tela, no computador e no celular.

## Parte 60: o Reino com a imagem NOVA aprovada pelo Pablo
O ChatGPT fez uma imagem nova do Reino, e o Pablo aprovou: **`documentacao/arte-chatgpt/telas/reino-dia-FINAL.png`**. É a imagem
antiga melhorada, com a muralha certa, a árvore mística e as placas com ícone e texto já desenhadas.
1. Ela tem uma **borda escura em volta** (veio de um print). Recorte só a borda, sem cortar a imagem. Se o Pablo colocar na pasta
   uma versão sem borda (`reino-dia-FINAL-original.png` ou parecida), use essa.
2. Use a imagem inteira como fundo do Reino. As **placas da imagem já têm o texto e o ícone**, então tire os botões do React que
   ficariam duplicados (Salão da Glória, Configurações, Mochila, Mercado, Guilda, Forja, Árvores de Habilidades e JOGAR).
   - Cada placa e cada prédio (a Guilda, as bancas do Mercado, a Forja, a mochila e a árvore mística) vira uma **área de clique
     em polígono** sobre o desenho, com contorno dourado brilhando ao passar o mouse e com o foco do teclado.
   - O castelo não tem clique.
   - O "?" de ajuda e a barra de cima (Líder, Ouro e Missão) continuam do React, num canto que não cubra as placas.
3. A tela tem que se ajustar ao tamanho da janela **sem esticar** (`cover`, com as áreas de clique acompanhando) e funcionar no celular.
4. A **noite de verdade** vem depois (o ChatGPT está fazendo `reino-noite`). Até lá, o tema escuro escurece a imagem como hoje.
   Deixe o código pronto para trocar de imagem pelo tema, quando a da noite chegar.
5. Tire a imagem velha e as peças antigas do Reino que não forem mais usadas, os testes de camada que não fizerem mais sentido, e
   ajuste o `testar:camadas`, o `testar:reino` e o celular.
6. Prints no claro, no escuro e no celular.

## No fim
Um relatório só, curto, para a 48 à 60: `mensagens-claude/2026-12-02-relatorio-partes-48-a-60.md`, com o que está no site, os prints
e o que o Pablo precisa testar.
