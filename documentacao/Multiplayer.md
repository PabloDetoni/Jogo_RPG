# Multiplayer em rede (a partida online)

Este documento cobre a Parte 40 (30/11/2026, o protótipo do passeio em rede) e a Parte 45 (01/12/2026, a partida online com combate). A partida online fica no ramo `extra` e só vai para o site com o "pode subir" do Pablo.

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
5. **De 2 a 5 jogadores.** Os personagens do anfitrião das classes que nenhum jogador pegou entram com a IA.
6. **"Começar":** todos entram na partida juntos, na tela de partida de sempre (o HUD, o mapa, a mochila).
7. **Saídas:**
   - **um convidado sai** (fechou o navegador, a internet caiu por 4 s ou saiu da partida): o herói dele **sai da partida**, porque é do save dele;
   - **o anfitrião sai** (ou fica 6 s sem dar notícia): todos voltam com o **Retorno forçado, sem perder nada**;
   - os prazos só contam depois do tempo de carregar a Floresta (20 s).
8. **No fim** (o anfitrião volta com Q, foge, vence ou o grupo cai), cada um vê o Resumo dele e recebe no **próprio save** a parte dele (seção 8).

## 3. As mensagens

Todas passam por um canal por partida (`sala-<código>`, no evento `m`). Toda mensagem leva `tipo` e `de`, que é o número de quem mandou naquela partida (um número sorteado, não a conta). **Tudo o que chega passa por `lerMensagem`** (`regras/rede.js`): o tipo precisa ser conhecido e os números, números de verdade dentro do possível; o resto é ignorado.

| Tipo | Quem manda | Quando | O que leva |
|---|---|---|---|
| `pedido` | quem quer entrar | a cada 1,5 s até a resposta | o apelido, a classe e o herói (do save dele) |
| `resposta` | anfitrião | ao aceitar, recusar ou tirar da sala | para quem, aceito ou não, e o motivo |
| `sala` | anfitrião | a cada 1,5 s esperando; ao começar (5 vezes) | os jogadores (com o herói de cada um), as classes ocupadas e, ao começar, o grupo |
| `eu` | convidado | andando: até 15 por segundo; parado: 2 por segundo | onde está o herói dele, a mira e se anda |
| `acao` | convidado | a cada ataque ou habilidade | o herói, o que fez (ataque ou habilidade 1 a 3), o ângulo e o ponto |
| `grupo` | anfitrião | até 12,5 por segundo (2 parado) | cada herói (lugar, mira, vida de 0 a 1, caído, se anda); os **mobs perto de algum jogador** (até 30: id, tipo, região, lugar, vida); os mobs que morreram |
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
| Os itens no chão, o ouro, o XP, os drops | o anfitrião | recebem só a parte deles no fim |
| O save de cada um | cada jogador, pelas funções do banco | um convidado nunca escreve no save do outro |

Na tela do convidado, a partida é um **espelho** (`partida.espelho`):
- ele não cria mobs nem itens no chão;
- o golpe dele num mob só faz o mob piscar (a vida vem do anfitrião);
- os mobs que chegam pela rede não pensam nem esbarram;
- quem cai e quem levanta, e o fim, vêm do anfitrião.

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

**Medido no roteiro** (`testar:rede`, 3 jogadores, combate):

| Quem | Banda |
|---|---|
| Anfitrião | ~1 KB por segundo, em ~4 mensagens por segundo |
| Cada convidado | ~0,3 KB por segundo |

Quando todos andam o tempo todo, o pior caso é o anfitrião a 12,5 mensagens por segundo e cada convidado a 15.

**As contas:**
- **Sala de 2 ou 3:** cabe com folga.
- **Sala de 5:** são 12,5 + 4 × 15 = 72,5 mensagens por segundo no pior caso, ou mais contando cada entrega. **Passa do limite** do projeto se houver outra sala ao mesmo tempo. A saída para 5 é baixar o ritmo, ou usar o WebRTC: o Realtime só apresenta, e a partida vai direto entre os navegadores, sem contar no Supabase.
- **Por mês:** 3 jogadores jogando 1 hora gastam umas 60 mil mensagens. Para a apresentação e os testes, sobra.

## 7. Andar suave: a interpolação

Os estados chegam umas 12 vezes por segundo e a tela desenha 60. Por isso, os heróis e os mobs que vêm pela rede aparecem **150 ms no passado**, entre os dois lugares da trilha em volta daquele instante (`lugarNaTrilha`). Se a próxima mensagem atrasa e ele andava, continua no rumo por até 120 ms e para; parado, fica onde está. Uma diferença maior que 160 px aparece direto no lugar.

## 8. Recompensas e ranking (decisões)

- **Cada um ganha no próprio save** (`partesDoFim`), calculado pelo anfitrião:
  - **o ouro do grupo é dividido igual entre os jogadores** que estavam na partida no fim (quem saiu no meio não entra). Cada um paga a taxa dele no próprio fim, como sempre;
  - **o XP de cada classe vai para o dono do herói daquela classe.** O anfitrião fica com o XP dos heróis da IA, que são dele;
  - cada um grava pelas mesmas funções do banco de sempre (o save com versão, a sessão única), e o XP nunca é taxado.
- **A partida online não vale para o ranking** (a decisão de 30/11). A sala mostra "Partida online: não vale para o ranking". As conquistas e as missões contam normalmente, pelo save de cada um.
- **O anfitrião caiu:** retorno forçado sem perda, ou seja, nada ganho e nada perdido.

## 9. O que está feito e o que falta

**Feito** (no ramo `extra`; `testar:rede` com 3 navegadores):
- abrir partida;
- a lista da mesma rede e o código;
- pedir, recusar, aceitar e tirar da sala;
- a classe bloqueada;
- começar todos juntos;
- o combate com os mobs (o anfitrião manda em tudo);
- o convidado caindo e o anfitrião caindo;
- o fim com a parte de cada um no save;
- a banda medida.

**Falta:**
1. o QR code;
2. entrar no meio da partida (hoje, só antes de começar);
3. os itens do chão para o convidado (hoje, só o anfitrião pega);
4. a animação do ataque dos mobs na tela do convidado (o dano chega, o golpe do mob não aparece);
5. o celular, que ainda não foi testado online;
6. WebRTC para salas de 4 e 5;
7. reconectar depois de cair.

## 10. Como abrir e testar

1. `npm run dev` em `programacao/`.
2. Duas ou três janelas que não dividem o save: uma normal e uma InPrivate (Ctrl+Shift+N), ou navegadores diferentes. Duas abas da mesma janela não servem: o jogo trava uma conta por aba.
3. Em cada uma, entre com uma conta diferente (a partida online só funciona com conta). Vá em Jogar, clique na Floresta e escolha "Partida online".
4. Numa janela, "Abrir partida". Na outra, "Procurar partidas": a partida aparece na lista. Escolha um herói de classe livre e "Pedir para entrar".
5. Na primeira, "Aceitar" e depois "Começar". Andem, ataquem os mobs e voltem com Q.
6. O roteiro automático é `npm run testar:rede` (cerca de 10 min). Ele usa o dono, a TesteB e a TesteC do `.env.local`; a TesteC ganha as outras classes pelo painel DEV.

**SQL:** nenhum. **Edge Function:** `rede-local`, já publicada; se precisar publicar de novo, o código está em `programacao/supabase/functions/rede-local/index.ts`.

## Onde fica no código

- `src/dados/rede.js`: os números (ritmos, prazos, limites, mobs no estado).
- `src/regras/rede.js` e `src/regras/partidaOnline.js`, com testes: a conferência das mensagens, a trilha, o passo, quando mandar, as classes ocupadas, o grupo, os mobs perto e as partes do fim.
- `src/rede/sessao.js`: abrir, procurar, pedir, aceitar, recusar, tirar da sala e começar (o Realtime).
- `src/jogo/redeNaCena.js`: a partida (o anfitrião manda, o convidado é espelho), ligada pela `CenaArena`.
- `src/telas/partida/TipoDePartida.jsx`, `PartidaOnline.jsx` e `Partida.jsx` (o grupo da sala).
- `scripts/testarRede.mjs`: o roteiro.

## Fontes

- [Supabase: limites do Realtime](https://supabase.com/docs/guides/realtime/limits)
- [Supabase: Broadcast](https://supabase.com/docs/guides/realtime/broadcast) e [Presence](https://supabase.com/docs/guides/realtime/presence)
- [Supabase: Edge Functions](https://supabase.com/docs/guides/functions)
- [Gabriel Gambetta: arquitetura cliente-servidor](https://gabrielgambetta.com/client-server-game-architecture.html)
- [Gabriel Gambetta: interpolação de entidades](https://gabrielgambetta.com/entity-interpolation.html)
