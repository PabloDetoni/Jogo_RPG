# Multiplayer em rede (a partida online)

Este documento cobre a Parte 40 (30/11/2026, o protótipo do passeio em rede), a Parte 45 (01/12/2026, a partida online com combate) e a Parte 47 (01/12/2026: desmaiar, assistir e sair com a parte; os golpes dos mobs animados e os itens do chão para quem entrou; o celular; a sala de no máximo 3 jogadores). A partida online fica no ramo `extra` e só vai para o site com o "pode subir" do Pablo; no cartão, ela tem a etiqueta **"Beta"**.

## 1. O que dá e o que não dá

- **O navegador não procura computadores na rede de casa sozinho**, como a "LAN" do Minecraft. O resultado é o mesmo por dois caminhos:
  - **Procurar partidas**: o jogo lista as partidas abertas **na mesma rede**, ou seja, na mesma internet de casa;
  - **pelo código**: os 5 letras e números que a partida mostra.
- **"Mesma rede"** é o mesmo endereço público de internet. A Edge Function `rede-local` (em `programacao/supabase/functions/rede-local/`, já publicada no Supabase do jogo, só para quem está logado):
  - lê o endereço da requisição e devolve só um **resumo** (HMAC-SHA256 com uma chave que só existe no servidor, trocada todo dia);
  - **nunca devolve nem guarda o IP**, e não dá para descobrir o IP a partir do resumo;
  - no IPv6, conta só o começo do endereço, que é o mesmo para todos os aparelhos de uma casa.

  As partidas se anunciam pelo Presence num canal com esse resumo (`salas-<resumo>`). Quem está noutra rede nem vê o canal.
- **O QR code** ainda não entrou: precisa de uma biblioteca nova (perguntar antes) ou de um gerador escrito à mão. O código e a lista bastam.

## 2. Como funciona para o jogador

1. **No Mapa**, a Floresta abre a escolha do tipo de partida (Parte 44). **"Partida online"** só aparece habilitada para quem tem conta e está logado; o convidado vê o cartão cinza com "Crie uma conta para jogar online".
2. **"Abrir partida (ser o anfitrião)":**
   - o anfitrião escolhe o Líder dele e abre a partida (o bioma é a Floresta, o único do beta);
   - o Líder do anfitrião é o Líder do grupo;
   - a partida aparece na lista da rede e mostra o código.
3. **"Procurar partidas":** a lista mostra o apelido do anfitrião, o bioma, quantos jogadores tem e as classes já ocupadas. Também dá para entrar pelo código.
4. **Pedir para entrar:**
   - o jogador escolhe um herói **do save dele** de uma classe que ninguém da sala escolheu. As ocupadas ficam bloqueadas: ninguém repete classe;
   - ele clica em "Pedir para entrar";
   - **só o anfitrião aceita ou recusa**, num aviso na tela dele com o apelido e a classe;
   - antes de começar, o anfitrião também pode tirar alguém da sala.
5. **De 2 a 3 jogadores** (Parte 47; antes, até 5: a conta da banda na seção 6). O grupo continua com até 5 heróis: os personagens do anfitrião das classes que nenhum jogador pegou entram com a IA.
6. **"Começar":** todos entram na partida juntos, na tela de partida de sempre (o HUD, o mapa, a mochila).
7. **Saídas:**
   - **um convidado sai** (fechou o navegador, a internet caiu por 4 s ou saiu da partida): o herói dele **sai da partida**, porque é do save dele;
   - **o anfitrião sai** (ou fica 6 s sem dar notícia): todos voltam com o **Retorno forçado, sem perder nada**;
   - os prazos só contam depois do tempo de carregar a Floresta (20 s).
8. **No fim** (o anfitrião volta com Q, foge, vence ou o grupo cai), cada um vê o Resumo dele e recebe no **próprio save** a parte dele (seção 8).
9. **Desmaiar** (Parte 47; seção 8b): quem desmaia vê a contagem dos 30 s, pode assistir os outros e pode sair com a parte dele, sem acabar a partida dos outros.

## 3. As mensagens

Todas passam por um canal por partida (`sala-<código>`, no evento `m`). Toda mensagem leva `tipo` e `de`, que é o número de quem mandou naquela partida (um número sorteado, não a conta). **Tudo o que chega passa por `lerMensagem`** (`regras/rede.js`): o tipo precisa ser conhecido e os números, números de verdade dentro do possível; o resto é ignorado.

| Tipo | Quem manda | Quando | O que leva |
|---|---|---|---|
| `pedido` | quem quer entrar | a cada 1,5 s até a resposta | o apelido, a classe e o herói (do save dele) |
| `resposta` | anfitrião | ao aceitar, recusar ou tirar da sala | para quem, aceito ou não, e o motivo |
| `sala` | anfitrião | a cada 1,5 s esperando; ao começar (5 vezes) | os jogadores (com o herói de cada um), as classes ocupadas e, ao começar, o grupo |
| `eu` | convidado | andando: até 10 por segundo (Parte 47; antes, 15); parado: 2 por segundo | onde está o herói dele, a mira e se anda |
| `acao` | convidado | a cada ataque ou habilidade | o herói, o que fez (ataque ou habilidade 1 a 3), o ângulo e o ponto |
| `grupo` | anfitrião | até 10 por segundo (2 parado) | cada herói (lugar, mira, vida de 0 a 1, caído, se anda); os **mobs perto de algum jogador** (até 30: id, tipo, região, lugar, vida, se está atacando); os mobs que morreram. Parte 47: `fora` (os heróis que saíram: levados pela Pedra ou que saíram com a parte), `g` (os golpes dos mobs desde o último estado: o mob, o golpe, o herói alvo, o tipo), `p` (uma vez por segundo: o ouro do grupo, quantos jogadores ainda estão, o XP de cada classe) e `c` (os itens do chão perto dos jogadores, até 40, só quando a lista muda ou a cada 2 s) |
| `sairComParte` | convidado | ao sair com a parte (a cada 1 s até a resposta) | o herói e como sai (o Q, a fuga ou caído) |
| `parte` | anfitrião | em resposta | o ouro, o XP do herói dele e os monstros |
| `saiu` | anfitrião | quando alguém sai com a parte (2 vezes) | o apelido e o herói (o aviso para os outros) |
| `pegar` | convidado | E perto de um item que veio do anfitrião | o herói, o item e quanto cabe na mochila dele |
| `pegou` | anfitrião | em resposta | levou ou não (o motivo), o item e a quantidade |
| `fim` | anfitrião | no fim (3 vezes) | a parte de cada jogador (ouro, XP por classe, monstros) e como acabou |
| `tchau` | qualquer um | ao sair | nada |

**O anúncio na lista da rede** (Presence no canal `salas-<resumo>`) muda só quando entra ou sai alguém. O Realtime **fecha o canal** de quem atualiza o Presence demais ("ClientPresenceRateLimitReached"; achado no teste, nos registros do Supabase).

## 4. Quem manda em quê

| O quê | Quem decide | Os outros |
|---|---|---|
| Onde está o herói de cada jogador | o próprio jogador (responde na hora) | o anfitrião **confere cada passo** e corta o que for rápido demais |
| O ataque e as habilidades do convidado | o anfitrião executa, com as regras de sempre (recarga, mana, alcance) | o convidado vê o golpe na hora, mas o dano é do anfitrião |
| Os aliados da IA (do anfitrião) | o anfitrião | veem pela rede |
| Os mobs, o dano, a vida, quem cai e quem levanta | o anfitrião | veem pela rede (os mobs não pensam na tela do convidado) |
| Os itens no chão | o anfitrião (quem pediu primeiro leva; o herói precisa estar de pé e perto) | o convidado vê os itens perto dos jogadores e pede para pegar; o item vai para a mochila da partida dele |
| O ouro, o XP, os drops | o anfitrião | recebem só a parte deles no fim (ou ao sair com a parte) |
| O save de cada um | cada jogador, pelas funções do banco | um convidado nunca escreve no save do outro |

Na tela do convidado, a partida é um **espelho** (`partida.espelho`):
- ele não cria mobs nem itens no chão (os itens que ele vê vêm do anfitrião; os que ele descarta ficam só na tela dele);
- o golpe dele num mob só faz o mob piscar (a vida vem do anfitrião);
- os mobs que chegam pela rede não pensam nem esbarram; **os golpes deles são repetidos só pela animação** (Parte 47: o aviso e o bote do lobo, a mira e o tiro da aranha, a marca no chão e o golpe do Ogro). Ninguém leva dano na tela do convidado: a vida vem do anfitrião, e a vida que cai pisca e treme a tela;
- quem cai e quem levanta, quem a Pedra leva e o fim vêm do anfitrião.
- **A esquiva do convidado não protege no anfitrião** (o anfitrião não sabe da esquiva): é o que sobra da Parte 47.

## 5. Segurança

- **Nenhum valor de ouro ou XP vem do convidado.** O anfitrião calcula tudo e manda só a parte de cada um no fim, também conferida ao chegar. Uma mensagem "ganhei 1000 de ouro" não existe para o jogo.
- **O herói que o convidado traz é limpo** (`limitarMembro`): só uma classe conhecida, e a vida, a mana, a velocidade e o nível dentro dos limites. Ninguém entra com 99999 de vida.
- **O passo é conferido** (`passoPlausivel`): no máximo a velocidade do herói × o tempo × 1,6, e nunca mais que 420 px/s. Um teletransporte vira um passo normal.
- **As ações passam pelas regras da cena:** ataque sem recarga, habilidade sem mana, habilidade que o herói não tem ou fora do alcance não acontecem.
- **Só o dono mexe no herói dele**, e o convidado só aceita o estado, o fim e o tchau de quem abriu a partida.
- **Ninguém repete classe**, e o anfitrião confere de novo a cada pedido (classe ocupada, sala cheia, herói de outra classe: recusado na hora).
- **O que ainda dá para trapacear, e por que não importa:**
  - **O anfitrião é um navegador como os outros.** Mexendo nele, dá para inventar o resultado (por exemplo, dar mais ouro para todos). Isso já vale hoje na partida sozinho, porque o save é calculado no navegador; a proteção de verdade seria um servidor rodando a partida.
  - **O convidado pode mentir onde está**, mas só dentro da velocidade do herói, e as ações dele passam pelas regras do anfitrião.
  - Por isso, **a partida online não vale para o ranking** (seção 8). Sem ranking, trapacear só "rouba" do próprio save, como já dá para fazer sozinho. O registro da partida (`partidas`) não recebe as partidas online.
- **A sala não grava nada** no banco, nem endereço de internet. A Edge Function devolve só o resumo do dia.

## 6. Os limites do Supabase Realtime no plano grátis

Números da [página de limites](https://supabase.com/docs/guides/realtime/limits), conferidos em dezembro de 2026.

| O quê | Limite no plano grátis |
|---|---|
| Conexões ao mesmo tempo | 200 |
| Mensagens por segundo (o projeto inteiro) | 100 |
| Mensagens do Presence por segundo | 20 (e um limite por cliente: atualizar demais fecha o canal) |
| Tamanho de uma mensagem do Broadcast | 256 KB |
| Mensagens por mês | 2 milhões |

**Como o Supabase conta** ([o uso do Realtime](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages)): cada mensagem do Broadcast conta **1 enviada + 1 para cada um que recebe**. Numa sala de N jogadores, cada envio conta N.

**Medido no roteiro** (`testar:rede`, 3 jogadores, combate; os números do último resultado ficam no `testes/Registro.md`):

| Quem | Banda |
|---|---|
| Anfitrião | ~1 KB por segundo, em ~4 mensagens por segundo |
| Cada convidado | ~0,3 KB por segundo, em ~2 mensagens por segundo |

**O pior caso (todos andando em combate), com os ritmos da Parte 47** (o anfitrião manda até 10 estados por segundo; cada convidado, até 10): `mensagensPorSegundoNoPico` em `regras/rede.js`, com teste.

| Jogadores | Mensagens por segundo contadas no pico | Cabe nas 100 do plano grátis? |
|---|---|---|
| 2 | (10 + 10) × 2 = 40 | sim |
| 3 | (10 + 20) × 3 = 90 | sim, sem folga para outra sala no pico |
| 4 | (10 + 30) × 4 = 160 | não |
| 5 | (10 + 40) × 5 = 250 | não |

**A decisão da Parte 47:** a sala vai até **3 jogadores** (`jogadoresNaSala` em `dados/rede.js`), e os ritmos baixaram de 12,5 e 15 para 10 por segundo (a interpolação de 150 ms continua suave). Com 5 jogadores, o pico passa duas vezes e meia do limite do projeto; o Supabase corta mensagens acima dele. Com 5 jogadores de verdade, o caminho é o WebRTC (o Realtime só apresenta, e a partida vai direto entre os navegadores, sem contar no Supabase) ou o plano pago (500 por segundo). Medir 5 jogadores de verdade não deu: a equipe tem 4 contas que entram (a senha de teste do Uener está errada), então a conta acima vale pelo ritmo medido.

**Por mês:** 3 jogadores jogando 1 hora gastam de 90 mil (parados quase sempre) a 320 mil mensagens (andando o tempo todo). Os 2 milhões do mês dão para umas 6 horas de partida com 3 jogadores no pior caso.

## 7. Andar suave: a interpolação

Os estados chegam umas 12 vezes por segundo e a tela desenha 60. Por isso, os heróis e os mobs que vêm pela rede aparecem **150 ms no passado**, entre os dois lugares da trilha em volta daquele instante (`lugarNaTrilha`). Se a próxima mensagem atrasa e ele andava, continua no rumo por até 120 ms e para; parado, fica onde está. Uma diferença maior que 160 px aparece direto no lugar.

## 8. Recompensas e ranking (decisões)

- **Cada um ganha no próprio save** (`partesDoFim`), calculado pelo anfitrião:
  - **o ouro do grupo é dividido igual entre os jogadores** que estavam na partida no fim (quem saiu no meio não entra). Cada um paga a taxa dele no próprio fim, como sempre;
  - **o XP de cada classe vai para o dono do herói daquela classe.** O anfitrião fica com o XP dos heróis da IA, que são dele;
  - cada um grava pelas mesmas funções do banco de sempre (o save com versão, a sessão única), e o XP nunca é taxado.
- **A partida online não vale para o ranking** (a decisão de 30/11). A sala mostra "Partida online: não vale para o ranking". As conquistas e as missões contam normalmente, pelo save de cada um.
- **O anfitrião caiu** (fechou o navegador ou a internet caiu): retorno forçado sem perda, ou seja, nada ganho e nada perdido.

## 8b. Desmaiar, assistir e sair com a parte (Parte 47)

A regra do jogo de sempre continua: quem desmaia tem **30 s** para ser levantado (alguém de pé fica 5 s do lado, com a área limpa, ou a Ressurreição); senão, a **Pedra de Retorno** leva o herói. O que muda na partida online é que a partida **não acaba** para os outros.

**O que quem desmaiou vê:**
1. **Durante os 30 s:** a contagem grande ("Esperando alguém te levantar: 23 s"), com a câmera ainda no seu herói, e dois botões:
   - **"Assistir":** a câmera segue outro jogador; **Tab** ou as **setas** trocam de jogador. "Voltar ao meu herói" volta a câmera;
   - **"Sair com a minha parte".**
2. **Levantado:** volta a jogar normal (a câmera volta para o herói dele).
3. **A Pedra levou:** a janela **"Você foi levado pela Pedra de Retorno"**, com **"Assistir até o fim"** e **"Sair com a minha parte"**. O herói sai do mapa, para todos.

**"Sair com a minha parte"** acaba a partida **só para quem sai**:
- antes de confirmar, a janela mostra o que ele leva: "Você sai com X de ouro, Y de XP e estes itens. Taxa: Z%";
- **o ouro:** o ouro do grupo até agora dividido pelos jogadores que ainda estão na partida (ele incluído). A parte dele sai do ouro do grupo; os outros dividem o resto no fim;
- **o XP:** o do herói dele até agora;
- **os itens:** os que ele mesmo pegou já estão na mochila da partida dele e vão para a Mochila do Reino dele, como no jogo sozinho;
- **a taxa:** a de **personagem perdido** (RF48), pela distância de onde o herói caiu até o começo do bioma (no domínio do Boss, mais alta). Vale a mesma taxa saindo durante os 30 s ou depois da Pedra;
- **o resultado no Resumo: Retorno forçado.** Decisão: na partida online, o herói de cada um é o Líder da partida dele. No jogo sozinho, o Líder não levantado acaba em Retorno forçado com a taxa de perdido (o `como` é `liderNaoLevantado`), e é essa a regra que vale. "Vitória com a taxa" é a regra de um aliado perdido numa partida que continua; quem sai não está mais na partida, então ela não cabe;
- **o save:** pelas funções do banco, como sempre; não vale para o ranking.

**Para os outros:** aparece "Fulano saiu da partida com a parte dele" e o herói dele some.

**O Q e a fuga do convidado** também passam pela parte: o convidado que volta com Q leva a parte dele até ali, sem taxa (está de pé, como o Retorno normal); a fuga leva a taxa da fuga. Antes da Parte 47, o Q do convidado acabava a partida dele sem nada.

**A pausa (Esc) na partida online** abre a janela da pausa, mas o jogo continua (Parte 47): os outros estão jogando. Antes, a pausa congelava a cena de quem pausou; no anfitrião, isso derrubava todos em 6 s e, no convidado, tirava ele da partida em 4 s. A aba escondida ainda para o jogo de quem a escondeu (o navegador para de desenhar): o anfitrião não pode deixar a aba do jogo escondida.

**Assistir até o fim:** quem foi levado pela Pedra vê o mapa e os outros jogadores, sem controlar nada, e pode sair a qualquer hora com "Sair com a minha parte". No fim da partida, recebe a parte dele como quem foi perdido: o ouro dividido, o XP do herói até a Pedra e a taxa de perdido.

**O anfitrião:**
- **desmaiado**, também assiste e também pode ser levado pela Pedra. A partida continua enquanto houver um jogador no mapa;
- **"Sair com a minha parte" acaba a partida para todos** (a contagem e a janela avisam antes). É o fim de sempre: cada um recebe a sua parte; quem está de pé não paga taxa de perdido;
- **fechar o navegador** continua como antes: todos voltam com o Retorno forçado, sem perder nada.

**Quando a partida acaba sozinha:**
- **todos caídos ao mesmo tempo**, a Derrota (como no jogo sozinho);
- **a Pedra levou todos os jogadores** (sobraram só os heróis da IA, ou ninguém): Retorno forçado (`fimDaPartidaOnline` em `regras/partidaOnline.js`).

## 9. O que está feito e o que falta

**Feito** (no ramo `extra`; `testar:rede` com 3 navegadores, um deles um celular emulado):
- abrir partida;
- a lista da mesma rede e o código;
- pedir, recusar, aceitar e tirar da sala;
- a classe bloqueada;
- começar todos juntos;
- o combate com os mobs (o anfitrião manda em tudo);
- o convidado caindo e o anfitrião caindo;
- o fim com a parte de cada um no save;
- a banda medida;
- Parte 47:
  - desmaiar, ser levantado, assistir e trocar de jogador, a Pedra de Retorno e "Assistir até o fim";
  - sair com a parte (a prévia com a taxa, o save de quem sai, os outros sem mudar);
  - o anfitrião desmaiando, assistindo e saindo;
  - os golpes dos mobs animados na tela de quem entrou;
  - os itens do chão para quem entrou (quem pediu primeiro leva);
  - o celular (o joystick e o ataque de toque, a contagem e as janelas no celular);
  - a sala de no máximo 3 jogadores e a etiqueta "Beta".

**Falta (para depois):**
1. **entrar no meio da partida:** hoje, só antes de começar. Fica para depois (pedido do Pablo na Parte 47): o jogador que chega precisaria receber o mapa inteiro (os mobs mortos, os itens pegos, a névoa), e a divisão do ouro teria de contar só a partir da entrada dele;
2. o QR code;
3. a esquiva do convidado valer no anfitrião;
4. WebRTC para salas de 4 e 5 (seção 6);
5. reconectar depois de cair.

## 10. Como abrir e testar

1. `npm run dev` em `programacao/`.
2. Duas ou três janelas que não dividem o save: uma normal e uma InPrivate (Ctrl+Shift+N), ou navegadores diferentes. Duas abas da mesma janela não servem: o jogo trava uma conta por aba.
3. Em cada uma, entre com uma conta diferente (a partida online só funciona com conta). Vá em Jogar, clique na Floresta e escolha "Partida online".
4. Numa janela, "Abrir partida". Na outra, "Procurar partidas": a partida aparece na lista. Escolha um herói de classe livre e "Pedir para entrar".
5. Na primeira, "Aceitar" e depois "Começar". Andem, ataquem os mobs e voltem com Q.
6. Para ver o desmaio: deixe o herói de uma das janelas apanhar até cair (ou, no `npm run dev`, o botão de derrubar da barra de teste do anfitrião). Teste "Assistir" (Tab troca), "Sair com a minha parte" e, esperando 30 s, a janela da Pedra de Retorno.
7. O roteiro automático é `npm run testar:rede` (cerca de 8 min). Ele usa o dono, a TesteB (num celular emulado) e a TesteC do `.env.local`; a TesteC ganha as outras classes pelo painel DEV. Depois de uma rodada, espere uns 3 minutos antes da próxima (o roteiro fecha navegadores de propósito, e a conta fica "em uso" um tempo).

**SQL:** nenhum. **Edge Function:** `rede-local`, já publicada; se precisar publicar de novo, o código está em `programacao/supabase/functions/rede-local/index.ts`.

## Onde fica no código

- `src/dados/rede.js`: os números (ritmos, prazos, limites, mobs no estado).
- `src/regras/rede.js` e `src/regras/partidaOnline.js`, com testes: a conferência das mensagens, a trilha, o passo, quando mandar, as classes ocupadas, o grupo, os mobs perto e as partes do fim.
- `src/rede/sessao.js`: abrir, procurar, pedir, aceitar, recusar, tirar da sala e começar (o Realtime).
- `src/jogo/redeNaCena.js`: a partida (o anfitrião manda, o convidado é espelho), ligada pela `CenaArena`. Parte 47: a parte de quem sai, os itens do chão, os golpes dos mobs e o que o HUD mostra a quem desmaiou (`situacaoParaOHud`).
- `src/jogo/cenas/CenaArena.js`: `perderOLider` (a Pedra leva o herói de quem joga e ele fica escondido), `assistir` e `pararDeAssistir` (a câmera), `sairComAParte`, `receberItem`; os mobs contam os golpes por `contarGolpe` (`jogo/entidades/Inimigo.js`).
- `src/telas/partida/TipoDePartida.jsx`, `PartidaOnline.jsx`, `Partida.jsx` (o grupo da sala) e `DesmaioOnline.jsx` (a contagem, assistir, a Pedra de Retorno e a prévia da parte).
- `scripts/testarRede.mjs`: o roteiro.

## Fontes

- [Supabase: limites do Realtime](https://supabase.com/docs/guides/realtime/limits)
- [Supabase: como as mensagens do Realtime são contadas](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages)
- [Supabase: Broadcast](https://supabase.com/docs/guides/realtime/broadcast) e [Presence](https://supabase.com/docs/guides/realtime/presence)
- [Supabase: Edge Functions](https://supabase.com/docs/guides/functions)
- [Gabriel Gambetta: arquitetura cliente-servidor](https://gabrielgambetta.com/client-server-game-architecture.html)
- [Gabriel Gambetta: interpolação de entidades](https://gabrielgambetta.com/entity-interpolation.html)
