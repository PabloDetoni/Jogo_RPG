# Multiplayer em rede ("Abrir sala")

Parte 40 (30/11/2026, Fase Extra). Este documento traz o desenho completo do multiplayer em rede e o que o protótipo já faz. O protótipo fica no ramo `extra` e aparece só no `npm run dev`.

## 1. O que dá e o que não dá

- **O navegador não procura computadores na rede de casa sozinho**, como faz a "LAN" do Minecraft, porque não tem acesso direto à rede. O resultado é o mesmo com uma **sala com código**:
  - um jogador **abre a sala** e o jogo mostra um código de 5 letras;
  - os outros **entram com o código**.
- Cada computador continua rodando o jogo inteiro. Os jogadores trocam só mensagens pequenas pelo **Supabase Realtime**, que o projeto já usa:
  - o *Broadcast* leva as mensagens;
  - o *Presence* diz quem está na sala.
- **A lista "Salas abertas perto de você"** não entra no protótipo. Para saber quem é "perto", o servidor teria que comparar o endereço de internet (IP) dos jogadores. Isso exige uma função no servidor (uma Edge Function que guarde só um resumo do IP, nunca o IP), e o IP é dado pessoal (LGPD). Fica para depois, só se o grupo quiser; o código já resolve.
- **O QR code** também fica para depois. Ele precisa de uma biblioteca nova (perguntar antes) ou de um gerador escrito à mão. O código de 5 letras e o endereço bastam para o protótipo.

## 2. Como funciona

1. **Abrir a sala.** Quem abre é o **anfitrião**: o jogo roda "de verdade" no computador dele. O código usa 5 letras e números, sem I, O, 0 e 1, que se confundem; são 28 milhões de códigos possíveis.
2. **Entrar na sala.** O convidado digita o código. Maiúsculas, minúsculas, espaços e traços não importam. Ele diz "olá" com o herói dele (o Líder do save dele), e a sala responde com a lista de quem está nela.
3. **Começar.** O anfitrião monta o grupo e manda para todos. Cada jogador fica com um herói:
   - o anfitrião fica com o Líder dele;
   - cada convidado pega o herói da classe dele, se o grupo do anfitrião tem um livre; senão, o primeiro aliado livre; senão, o herói do convidado entra no grupo;
   - o grupo tem até 5 heróis. Quem não cabe assiste.
   - **Decisão:** na rede, a classe pode repetir. Dois convidados novos, os dois com o Guerreiro, jogam juntos. "Um personagem por classe" continua valendo dentro de cada save.
4. **Jogar.** Cada um anda com o próprio herói na própria tela, e ele responde na hora, sem esperar a rede. Os outros aparecem andando suave (veja a seção 7). Os aliados que ninguém controla continuam com a IA, que roda só no anfitrião.
5. **Sair.**
   - Saiu um convidado, ou ele ficou 4 segundos sem dar notícia: **a IA volta a controlar o herói dele**. Se a internet dele voltar, ele retoma o herói.
   - Saiu o anfitrião, ou ele ficou 6 segundos sem dar notícia: **a partida acaba para todos com o "Retorno forçado", sem perder nada**.
   - Esses prazos só começam a contar depois do tempo de carregar a Floresta (20 s), porque um computador pode demorar mais que o outro para abrir o mapa.

## 3. As mensagens

Todas passam por um canal por sala (`sala-<código>`), no evento `m`. Toda mensagem leva `tipo` e `de`, que é o número de quem mandou naquela sala (um número sorteado, não a conta).

| Tipo | Quem manda | Quando | O que leva |
|---|---|---|---|
| `ola` | convidado | ao entrar, a cada 1 s até aparecer na lista | o nome e o herói dele |
| `sala` | anfitrião | a cada 1,5 s esperando; ao começar (5 vezes) | se está esperando ou jogando, a lista de jogadores (com o herói de cada um) e, jogando, o grupo |
| `eu` | convidado | andando: até 15 por segundo; parado: 2 por segundo | o número do herói dele, onde está, a mira e se anda |
| `grupo` | anfitrião | andando: até 12,5 por segundo; parado: 2 por segundo | de cada herói: número, onde está, mira, vida (de 0 a 1), caído e se anda |
| `tchau` | qualquer um | ao sair | nada |

**Tamanho.** Uma mensagem `grupo` com 5 heróis tem uns 250 bytes, muito abaixo do limite de 256 KB do Broadcast. Os números vão arredondados (uma casa) e o grupo vai numa lista, sem nomes de campos.

**Mandar só quando muda.** Parado, cada um manda só 2 mensagens por segundo, para os outros saberem que continua na sala. Andando, manda no máximo no ritmo da tabela.

No combate em rede (o próximo passo, seção 9), entram mais duas mensagens:
- `acao`, do convidado: atacou com a mira X, usou a habilidade 1, 2 ou 3, esquivou;
- `fatos`, do anfitrião: o dano, quem caiu, os mobs, os itens no chão e o resumo do fim.

## 4. Quem manda em quê

| O quê | Quem decide | Os outros |
|---|---|---|
| Onde está o herói de cada jogador | o próprio jogador (responde na hora) | o anfitrião **confere cada passo** e corta o que for rápido demais |
| Os aliados da IA | o anfitrião | veem pela rede |
| Os mobs, o dano, a vida, quem cai | o anfitrião (no combate em rede) | veem pela rede |
| Os itens no chão, o ouro, o XP, os drops | o anfitrião | recebem só o resultado |
| O fim da partida e o Resumo | o anfitrião | recebem o Resumo de cada um |
| O save de cada um | cada jogador, pelas funções do banco | — |

## 5. Segurança: ninguém trapaceia mandando "ganhei 1000 de ouro"

- **Tudo o que chega é conferido** (`lerMensagem` em `regras/rede.js`). O tipo precisa ser conhecido e os números precisam ser números de verdade, dentro do possível. O que não é do jeito certo é ignorado. Uma mensagem "ganhei 1000 de ouro" não existe para o jogo.
- **O herói que o convidado traz é limpo** (`limitarMembro`): só uma classe conhecida, e a vida, a mana, a velocidade e o nível dentro dos limites do jogo. Ninguém entra com 99999 de vida.
- **O passo é conferido** (`passoPlausivel`). O anfitrião aceita no máximo a velocidade do herói × o tempo × uma folga de 60%, e nunca mais que 420 px/s, nem com o Tônico ligeiro. Um teletransporte de 900 px vira um passo normal (o roteiro `testar:rede` confere).
- **Só o dono mexe no herói dele.** O anfitrião ignora um `eu` para o herói de outro jogador.
- **Só o anfitrião fala pela sala.** O convidado só aceita `sala`, `grupo` e `tchau` de quem abriu a sala.
- **O ouro, o XP e os drops são sempre calculados pelo anfitrião.** O convidado recebe no fim só o Resumo dele e grava no próprio save pelas mesmas funções do banco de sempre (o save com versão, a sessão única), como numa partida sozinho.
- **O que o protótipo ainda não protege:**
  - O anfitrião é um jogador como os outros: um anfitrião que mexe no próprio navegador pode inventar o resultado. Isso já vale hoje para a partida sozinho, porque o save é calculado no navegador.
  - A proteção de verdade seria um servidor rodando a partida, o que não cabe no plano grátis nem no prazo. Por isso as partidas em rede ficam fora do ranking (seção 8).
- **A sala não grava nada** no banco, nem endereço de internet. Ela existe só enquanto alguém está nela. Quem não tem o código não acha a sala; mesmo assim, são canais públicos, então nada secreto passa por eles.

## 6. Os limites do Supabase Realtime no plano grátis

Números da documentação do Supabase, conferidos em dezembro de 2026. Confira [a página de limites](https://supabase.com/docs/guides/realtime/limits) antes de confiar neles.

| O quê | Limite no plano grátis |
|---|---|
| Conexões ao mesmo tempo | 200 |
| Mensagens por segundo (o projeto inteiro) | 100 |
| Entradas em canal por segundo | 100 |
| Mensagens do Presence por segundo | 20 |
| Tamanho de uma mensagem do Broadcast | 256 KB |
| Mensagens por mês | 2 milhões |

**As contas.** As médias abaixo são de quem está andando o tempo todo, no pior caso; parado, cai para 2 por segundo por jogador.

- **Sala de 2:** o anfitrião manda 12,5 e o convidado 15 mensagens por segundo, **27,5 por segundo**. Contando também cada entrega (a conta mais cuidadosa), dá 55. **Cabe com folga.** O roteiro mediu uns 6 por segundo de cada lado, com pausas paradas no meio.
- **Sala de 5:** são 12,5 + 4 × 15 = **72,5 por segundo**, ou mais de 200 contando cada entrega. **Passa do limite.** Para 5 jogadores:
  1. baixar o ritmo (8 por segundo de cada um, com a interpolação maior);
  2. ou usar o **WebRTC**: o Realtime só apresenta os jogadores e a partida vai direto de um navegador para o outro. Assim não conta no Supabase e fica mais rápido, principalmente na mesma rede de casa.
- **Por mês:** 2 jogadores andando 1 hora gastam 27,5 × 3600 ≈ 100 mil mensagens. Cabem umas 20 horas de passeio de 2 por mês. Para a apresentação e os testes, sobra; para um jogo aberto ao público, não.
- **Quando passa do limite,** o Supabase desconecta e o cliente reconecta sozinho. O jogo mostra "A conexão com a sala caiu; tentando de novo...". Abuso constante pode suspender o projeto.

## 7. Andar suave: a interpolação

Os estados chegam umas 12 vezes por segundo, e a tela desenha 60. Se o herói dos outros pulasse para cada lugar novo, andaria aos trancos. Por isso:

- cada um guarda os últimos lugares que chegaram de cada herói, com a hora em que chegaram (a **trilha**);
- os heróis dos outros aparecem **150 ms no passado**, entre os dois lugares da trilha em volta daquele instante. Assim andam suave, mesmo com a internet atrasando uma mensagem ou outra;
- se a próxima mensagem atrasa demais e o herói ainda andava, ele continua no mesmo rumo por até 120 ms e para. Se tinha parado, fica onde está: não passa do ponto;
- uma diferença maior que 160 px aparece direto no lugar (nasceu, voltou ou foi corrigido).

O roteiro mede: na tela do anfitrião, o Mago do convidado anda uns 9 px a cada 50 ms (182 px/s), sem passos para trás, e para no mesmo lugar nas duas telas (diferença de 0 px).

O custo: o herói dos outros aparece uns 150 ms mais a viagem da mensagem "atrasado" (uns 200 a 300 ms no total). Para andar juntos, não se nota. No combate em rede, o anfitrião vai considerar esse atraso para decidir quem acertou quem (a "compensação de atraso"), senão o convidado erraria golpes que na tela dele acertaram.

## 8. Recompensas e ranking (decisões)

- **Cada um ganha a sua parte no próprio save.** No fim, o anfitrião calcula o Resumo de cada jogador do mesmo jeito da partida sozinho:
  - o XP de cada herói;
  - o ouro dividido pelo grupo e taxado como sempre;
  - os itens que cada um pegou.

  Cada um grava o seu pelas funções do banco. O convidado ganha XP no herói que controlou: se é o herói dele (veio do save dele), entra no save dele; se é um herói do anfitrião, o XP entra no save do anfitrião e o convidado ganha só o ouro e os itens.
- **Partidas em rede não contam para o ranking**, nem para o anfitrião. Os motivos:
  1. o resultado é calculado no navegador do anfitrião e não dá para confirmar no servidor (seção 5);
  2. um jogador forte "carregando" os outros deixaria o ranking injusto;
  3. assim ninguém tem motivo para trapacear no anfitrião.

  As conquistas e as missões contam normalmente, pelo save de cada um.
- **O passeio do protótipo** não dá nem tira nada do save: não há Resumo.

## 9. O que o protótipo faz e o que falta

Feito (no `npm run dev`):
- abrir a sala com o código;
- entrar com o código;
- a lista de quem está na sala;
- começar, com o grupo montado pelo anfitrião;
- andar juntos na Floresta (sem os mobs), cada um com o seu herói, os outros andando suave;
- o passo conferido e as mensagens conferidas;
- a IA volta quando um convidado sai;
- o passeio acaba para todos quando o anfitrião sai.

Falta, na ordem:
1. **Combate em rede:**
   - os mobs da Floresta voltam, só no anfitrião;
   - o anfitrião manda os mobs perto de cada jogador (só os ativos, uns 30, cerca de 1 KB);
   - o convidado manda as `acao`;
   - o anfitrião manda os `fatos` e o Resumo de cada um no fim.
2. **Entrar no meio da partida** (hoje só antes de começar).
3. **O QR code e o endereço com o código** (`/?sala=ABC23`).
4. **O celular** (os controles de toque já existem; falta testar).
5. **WebRTC** para salas de 3 a 5 (seção 6).
6. **Reconectar** depois de cair (hoje a IA assume e o jogador volta pela sala).

## 10. Como abrir e testar

1. Em `programacao/`, rode `npm run dev`.
2. Abra o jogo em duas janelas que não dividem o save: uma normal e uma **InPrivate** (Ctrl+Shift+N no Edge), ou dois navegadores, ou dois computadores na mesma rede (com `npm run dev -- --host`).
   - Duas abas da mesma janela não servem: o convidado só fica em uma aba por navegador (RF01).
3. Nas duas, entre como convidado e vá em Jogar. No Mapa, o botão **"Sala em rede (protótipo)"** fica no canto de baixo, à direita.
4. Numa janela, clique em "Abrir sala" e copie o código. Na outra, digite o código e clique em "Entrar na sala".
5. Na primeira, clique em "Começar o passeio na Floresta". Ande com W A S D nas duas janelas e veja o herói do outro andar.
6. O roteiro automático é `npm run testar:rede`: dois navegadores escondidos, pelo Supabase de verdade.

**SQL:** o protótipo não precisa de nenhum (a sala não grava nada). Um `011_salas.sql` só seria preciso para guardar salas (a lista "perto de você") ou para o servidor conferir os resultados. Nenhum dos dois entrou.

## Onde fica no código

- `src/dados/rede.js`: os números (ritmos, prazos, limites).
- `src/regras/rede.js`: as regras puras, com os testes em `rede.test.js`. São o código, a conferência das mensagens, o grupo da sala, a trilha, o passo e quando mandar.
- `src/rede/sessao.js`: a sala, com o canal do Realtime, o "olá", a lista e quem saiu.
- `src/jogo/redeNaCena.js`: a rede dentro da partida, ligada pela `CenaArena` quando a partida tem `rede`.
- `src/telas/partida/SalaEmRede.jsx` e `PasseioEmRede.jsx`: as telas, carregadas à parte.
- `scripts/testarRede.mjs`: o roteiro.

## Fontes

- [Supabase: limites do Realtime](https://supabase.com/docs/guides/realtime/limits)
- [Supabase: Broadcast](https://supabase.com/docs/guides/realtime/broadcast) e [Presence](https://supabase.com/docs/guides/realtime/presence)
- [Gabriel Gambetta: arquitetura cliente-servidor](https://gabrielgambetta.com/client-server-game-architecture.html)
- [Gabriel Gambetta: interpolação de entidades](https://gabrielgambetta.com/entity-interpolation.html)
- [Gabriel Gambetta: compensação de atraso](https://gabrielgambetta.com/lag-compensation.html)
