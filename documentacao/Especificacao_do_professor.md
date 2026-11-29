# A especificação do professor, item por item (entrega de 03/12/2026)

Cada exigência da especificação (a mesma lista da seção 16 do Conceito), onde ela está no jogo e como conferir no site
(https://jogo-rpg-six.vercel.app). Os extras adotados estão no fim, inclusive o multiplayer local e o celular.

| # | Exigência da especificação | Onde está no jogo | Como conferir |
|---|---|---|---|
| 1 | Tela inicial com o nome, instruções, Iniciar jogo e Ranking | **Tela inicial** com o nome do jogo, a fogueira com os 5 heróis, "Iniciar jogo", "Como jogar" (as instruções), "Salão da Glória" (o ranking) e "Configurações". | Abrir o site. |
| 2 | Mecânica principal e sistema de pontuação | **A partida na Floresta**: combate e exploração em tempo real, com o grupo de até 5 heróis; a pontuação da partida (os mobs, o chefe, as áreas descobertas e o tempo) aparece no HUD e no Resumo. | Jogar → Floresta → Caravana → Preparação → "Começar partida". |
| 3 | Estado de jogo em andamento | A partida, do "Começar partida" ao Resumo, com o HUD (vida, mana, tempo, pontos, ouro, região, minimapa). | Durante a partida. |
| 4 | Estado de pausa (recomendado) | **Esc** pausa fora de combate (a janela de pausa com o mapa inteiro); no celular, o botão de pausa. | Na partida, longe dos mobs, apertar Esc. |
| 5 | Estados de vitória e derrota | Os 4 resultados: **Grande Vitória**, **Vitória**, **Retorno forçado** (amarelo) e **Derrota** (com a cutscene). | Derrotar o Ogro, voltar com Q, fugir com F ou ter o grupo todo caído. |
| 6 | Salvar a pontuação localmente e a tela de ranking | O progresso fica salvo no navegador (convidado) e no banco (conta); o **Salão da Glória** tem o ranking (com pódio), o histórico das partidas e as conquistas. | Salão da Glória, no canto de cima. |
| 7 | Feedback ao usuário | HUD com vida, mana, pontuação, tempo, ouro e mensagens; números de dano, avisos ("Em combate", "Escudo rompido"), sons; o **Resumo** da partida com o que mudou. | Durante e no fim da partida. |
| 8 | Jogar de novo sem recarregar e voltar ao menu | No Resumo, **"Jogar novamente"** e **"Voltar ao Reino"**; em qualquer tela, o caminho em cima e Esc voltam. | No fim de uma partida. |
| 9 | Funcionar em desktop e, se possível, em mobile | **Computador** com teclado e mouse (1366×768 a 1920×1080) e **celular e tablet deitados**, com joystick, ataque com mira automática, habilidades e botões na tela; dá para instalar como app. O duelo também funciona no celular (um joystick de cada lado). | Abrir o site no celular, deitado. |

## Os extras da especificação (todos adotados)

| Extra | Onde está no jogo | Como conferir |
|---|---|---|
| **Níveis de dificuldade selecionáveis** | A **Caravana**: começar no início (de graça) ou nas paradas perto das regiões Fácil, Média, Difícil e do chefe; mais longe, mais difícil e mais caro. Na Floresta, as regiões fáceis ficam perto do começo (ao pé das montanhas) e as difíceis e o chefe junto ao mar. | Jogar → Floresta: o mapa da Caravana com as paradas. |
| **Efeitos sonoros e música, com mudo** | Música para cada momento (Reino, Mapa, exploração, combate, chefe, minijogos, vitória e derrota) e efeitos dos golpes, da magia, do escudo, da moeda e dos minijogos, feitos pelo próprio jogo; o mudo no botão "Som" do HUD e nas Configurações, com o volume. | Configurações › Som. |
| **Sistema de conquistas** | **Conquistas** no Salão da Glória, em cartões com o progresso, a recompensa e a data. | Salão da Glória › Conquistas. |
| **Modo escuro e temas** | O tema **claro é o dia** e o **escuro é a noite**: na Tela inicial (o céu estrelado e a fogueira), no Reino e no Mapa (as luzes acesas), na partida (o véu escuro e a luz em volta do Líder) e no duelo (as estrelas e a lua). Troca na hora. | Configurações › Tema. |
| **Multiplayer local** | A **Justa para 2 jogadores** no mesmo aparelho (Parte 31; o estandarte no Planalto, no Mapa): notas no ritmo nas 4 pistas de cada um (W A S D e as setas) somam força; atacar ou defender (E e R; o ponto e a tecla depois dele, ou o Ctrl e o Shift da direita, ou o 1 e o 2 do teclado numérico), escondido até o choque dos cavaleiros. No celular, a tela em duas metades com as pistas e os botões Atacar e Defender (multitoque). O duelo da Parte 27 ficou guardado no código, sem botão. | Jogar → o estandarte no Planalto. |

## Além da especificação

- Contas com e-mail e senha (Supabase), ranking online, convidado que vira conta sem perder o progresso, sessão única.
- O Reino (Guilda, Mercado, Forja, Mochila, Árvores), os NPCs, os minijogos do Planalto (Fazenda, Mina, Lago), a
  Caravana com o cocheiro.
- A Administração da equipe (papéis, punições, balanceamento publicado, criações que entram sozinhas no jogo).
- A pixel art: os heróis desenhados pelo Pablo e a Floresta, os mobs e os NPCs no mesmo estilo.
- A trava de segurança do desempenho e o Modo leve (o jogo não trava nem com todos os monstros juntos).
