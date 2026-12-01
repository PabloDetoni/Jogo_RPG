# Relatório das Partes 42 a 46

Para o Pablo e o Claude do chat (30/11 a 01/12/2026). Página do grupo, com os prints (privada; compartilhe pelo botão Share): https://claude.ai/artifact/YVJGnRsKTN9Tc3LWWn9A6M

## O que subiu para o site (só a Parte 42)

O site é https://jogo-rpg-six.vercel.app; o `main` está no commit `852fa42`. Subiram, com o seu "pode subir":
- **34:** os aprendizados e as skills.
- **35:** a otimização.
- **36:** os NPCs na base humanoide.
- **37:** o Painel da Administração visual.
- **42:** o conserto do "Como jogar".

Foram com `cherry-pick` em cima do `main`; o `ede7aa5` (o `.gitignore`) foi junto.

**O bug do "Como jogar".** A janela não tinha camada própria, e o nome do jogo e os botões da tela inicial (que têm `z-index`) ficavam por cima dela. Agora existe uma **camada única de janelas**, acima de tudo o que as telas desenham:
- toda janela vai para ela, também por portal (a mochila, o mapa grande, o mapa da pausa);
- o fundo fica escurecido e nada da tela vaza por cima;
- ela fica dentro da moldura e não no `body`, porque o tema e o tamanho das letras são da moldura (decisão minha);
- os avisos curtos também ficam por baixo da janela.

O roteiro novo `testar:janelas` abre cada janela em cada tela e confere pelo `elementFromPoint`, no claro, no escuro e no celular.

**Testes antes do push:**
- 1.196 unitários, lint e build;
- janelas 46/46, Floresta 109, armas 17, celular 203, desempenho 7, Reino 88, botões 58;
- Administração 67/67, agora com o SQL 009.

**Depois do push:** `conferir:site` 11/11 e `testar:celular:publicado` 174/174.

A correção também está no `extra`, com `merge` do `main`, e lá ela conserta as **3 propostas de tela inicial** (a Parte 46). O `testar:janelas` passa pelas três: 64/64.

## O que está no `extra` e precisa de você ver

| Parte | O quê | Situação |
|---|---|---|
| 43 | Páginas da equipe com rotas de verdade | pronta; sobe junto com a 38 quando você aprovar |
| 44 | A escolha do tipo de partida | pronta para subir (o cartão "online" pode ficar "Em breve" no `main`) |
| 45 | A partida online com combate | **sólida para a apresentação com 2 ou 3 jogadores** (veja abaixo) |
| 46 | As 3 telas iniciais consertadas | prontas; falta você escolher uma |

### Parte 43: as rotas (`/dev`)

O React Router foi instalado (você autorizou na mensagem).

**Os endereços:**
- o jogo fica em `/`;
- a Administração em `/dev`, `/dev/jogadores`, `/dev/equipe`, `/dev/registro` (abre a Equipe, onde fica o registro), `/dev/balanceamento`, `/dev/criacoes`, `/dev/ideias`, `/dev/ideias/12`, `/dev/pendencias`, `/dev/imagens` e `/dev/testes`;
- o Ateliê **em tela inteira** em `/dev/atelie` e `/dev/atelie/12`.

**Navegar:**
- tudo muda de página na mesma aba, e o Voltar do navegador funciona;
- toda página tem "← Voltar para a Administração" e "Voltar ao jogo";
- a conta, o modo dev e o jogo ficam como estavam, porque o estado do jogo fica em volta das rotas;
- o F5 e o endereço colado na mesma aba continuam abrindo;
- o Ateliê fica aberto enquanto você está nas páginas da equipe;
- com o desenho mexido, sair pergunta antes.

**A guarda confere no banco** (`eh_adm`), não só no navegador:
- o convidado e o jogador comum veem "Página não permitida" por 2 segundos e voltam para `/` com `replace` (a página some do histórico);
- o ADM em "Jogar normalmente" vê "Entre como dev para abrir esta página";
- `/admin` e o resto voltam para `/`;
- o `/?atelie=` antigo vira a rota nova.

**O link direto numa aba nova** pede "Entrar como dev" de novo: o modo dev é por aba, porque o jogo é "uma conta por aba".

**Testes:**
- `testar:rotas` 23/23, com convidado, TesteB, Lucas em "Jogar normalmente" e o dono no dev;
- `testar:administracao` 78/78, passando pelas rotas;
- `testar:ideias` 14/14.

**Custo:** o React Router aumentou o pacote principal de 229 KB para 259 KB (comprimido).

### Parte 44: o tipo de partida

Depois de clicar na Floresta, aparecem três cartões:
- **Partida normal:** só os seus personagens; os contratados ficam no Reino e o contrato não gasta;
- **Partida com NPCs:** com os contratados da Guilda; o contrato gasta, como antes;
- **Partida online:** só com conta logada; o convidado vê o cartão cinza com "Crie uma conta para jogar online".

A normal e a com NPCs **não são iguais no código** (a diferença são os contratados), então ficaram as duas.

**Testes:** celular 205/205 (os cartões cabem), Reino 88, Floresta 109.

### Parte 45: a partida online

**Para o jogador:**
1. Partida online → **Abrir partida**, ou **Procurar partidas**.
2. A lista mostra **as partidas da mesma rede**: o apelido, a Floresta, os jogadores e as classes ocupadas. O código de 5 letras também funciona.
3. O jogador escolhe uma classe **livre** (as ocupadas ficam bloqueadas) e pede para entrar.
4. **Só o anfitrião aceita ou recusa**, e ele pode tirar alguém da sala antes de começar.
5. "Começar" leva todos para a partida juntos.

**Por dentro:**
- o anfitrião manda em tudo: os mobs, o dano, a vida, os drops, o XP e o ouro;
- o convidado manda o lugar dele e as ações (o ataque e as habilidades);
- o anfitrião executa as ações pelas regras de sempre (recarga, mana, alcance) e confere cada passo;
- o anfitrião manda os heróis e os mobs perto dos jogadores umas 12 vezes por segundo, e os convidados interpolam.

**Quando alguém sai:**
- o convidado que cai sai da partida (o herói é do save dele);
- se o anfitrião cai, todos voltam com o **retorno forçado, sem perder nada**.

**No fim, cada um recebe no próprio save:**
- **o ouro dividido igual entre os jogadores**, com a taxa de sempre;
- **o XP do herói de cada um**.

**Não vale para o ranking:** a sala avisa, e o registro das partidas não recebe as partidas online.

**`testar:rede`, com 3 navegadores separados** (o dono no dev, a TesteB e a TesteC): **17/17**. Ele confere:
- abrir a partida e achar na lista da rede;
- pedir, recusar e aceitar;
- a classe bloqueada;
- o mob perto dos convidados aparecer na tela deles;
- o ataque do convidado tirar vida no anfitrião;
- o mob morrer nas duas telas;
- a vida vir do anfitrião;
- o convidado caindo;
- o fim com o ouro dividido (120 / 2 = 60) e o XP no save da TesteC no banco;
- o anfitrião caindo.

**A banda medida:** o anfitrião manda ~1,1 KB por segundo (~4 mensagens por segundo) e cada convidado ~0,3 KB por segundo. Cabe com folga no plano grátis com 2 ou 3 jogadores.

**Está sólido para a apresentação?** Com 2 ou 3 jogadores, sim. Falta ainda:
- o golpe do mob não aparece animado na tela do convidado (o dano chega);
- só o anfitrião pega os itens do chão;
- não dá para entrar no meio da partida;
- o celular ainda não foi testado online;
- com 5 jogadores, pode passar do limite do plano grátis.

Ficou tudo escrito no `documentacao/Multiplayer.md`, inclusive o que ainda dá para trapacear e por que não importa sem ranking. Se você não quiser arriscar, a 44 sobe com o cartão online em "Em breve" (uma linha em `dados/rede.js`).

**Problemas que o teste achou e resolvi:**
- o Realtime fecha o canal de quem atualiza o Presence demais ("ClientPresenceRateLimitReached", nos registros do Supabase);
- a tela da partida fechava a sala no `npm run dev`, porque o React monta duas vezes;
- quem saiu no meio entrava na divisão do ouro.

## Como testar a 45 com 2 navegadores

1. Em `programacao/`, rode `npm run dev`.
2. Abra `http://localhost:5173` numa janela normal e numa **InPrivate** (Ctrl+Shift+N). Duas abas da mesma janela não servem.
3. Entre com uma conta diferente em cada uma (por exemplo, a sua e a TesteB).
4. Nas duas: **Jogar → Floresta → "Partida online"**.
5. Na primeira, **"Abrir partida"**. Aparece o código, e a partida entra na lista da rede.
6. Na segunda, **"Procurar partidas"**: a sua partida aparece na lista. Clique nela, escolha um herói de classe livre e **"Pedir para entrar"**.
7. Na primeira, aparece "fulano quer entrar com o ...": **"Aceitar"** (teste também o "Recusar") e depois **"Começar"**.
8. Andem, ataquem os monstros juntos (os mobs aparecem nas duas telas) e voltem com Q.
9. Cada um vê o seu Resumo. Feche a janela do anfitrião numa segunda partida: o outro volta com o retorno forçado.

## SQL e Edge Functions para o Claude do chat

- **SQL:** nenhum novo. O 007 a 010 já tinham rodado; marquei no `supabase/README.md`.
- **Edge Function:** a `rede-local` já está **publicada** (eu publiquei daqui, pela conexão do Supabase; ela só aceita quem está logado). O código está em `programacao/supabase/functions/rede-local/index.ts`.
  - Ela devolve um resumo do IP: um HMAC com a chave de serviço do próprio Supabase, que só existe no servidor, e com o dia. **Nunca devolve nem guarda o IP.**
  - **Não precisa fazer nada.** Se quiserem publicar de novo, é só subir esse arquivo.

## Avisos

- **A senha do Uener no `.env.local` (`EQUIPE_UENER_SENHA`) está errada.** O Supabase diz "Invalid login credentials". Usei a conta do Lucas nos roteiros.
- **Uma conferência minha pela API saiu da conta do dono (Pitufo) e da do Lucas em todas as sessões.** O padrão do Supabase é sair de todas; nas conferências seguintes já usei "sair só desta". Se você estava logado como Pitufo, precisa entrar de novo.
- **Para o `testar:rede`:**
  - a TesteC ganhou as outras quatro classes, pela ferramenta do painel DEV, e um pouco de XP e de ouro nas partidas de teste. Isso não mudou o save do dono, que estava no modo dev;
  - o roteiro fecha navegadores de propósito, para testar quem cai. Por isso, depois de uma rodada, espere uns 3 minutos antes da próxima, ou a conta fica "em uso".

## Commits

- **No `main`, com push:**
  - os cherry-picks `1e7f843`, `6545ee2`, `20cbb25`, `e53a712`, `250517b` e `d126553`;
  - a Parte 42, `b0ecae1`;
  - o merge, `852fa42`.
- **No `extra`, sem push:**
  - `c71b66b`: o merge do `main`, com a 42 e a 46;
  - `0c64cd3`: a Parte 43;
  - `80a65bf`: a Parte 44;
  - o commit da Parte 45 e o deste relatório.
