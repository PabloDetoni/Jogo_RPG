# Para o Claude Code: Partes 42 a 46 (30/11, noite)

**Modelo:** Opus 5.5, esforço **alto** (**máximo** no desenho da Parte 45, o combate em rede).

Escrito pelo Claude do chat depois que o Pablo testou a Fase Extra no `npm run dev`. Os SQL **007, 008, 009 e 010 já foram
rodados** no banco (conferido: as 6 tabelas e as 12 funções novas existem). As regras do `CLAUDE.md` continuam valendo, inclusive a
da **Fase Extra: nada sobe sem o "pode subir" do Pablo**. Ele deu esse "pode subir" para algumas partes (Parte 42). Trabalhe a
noite toda sem perguntar; decida pelo mais sensato e anote.

**Lembrete importante:** a entrega é o código no GitHub até **03/12 às 23h59**. O `main` precisa estar **sempre estável**. Nada
experimental vai para o `main`.

Ordem: **42 → 43 → 44 → 45 → 46.**

---

## Parte 42: subir o que o Pablo aprovou e corrigir o bug do "Como jogar"

**O "pode subir" do Pablo vale para:**
- 34 (aprendizados e skills);
- 35 (otimização);
- 36 (NPCs: "não dá para fazer muita coisa agora, pode deixar passar");
- 37 (Painel da Administração: "está simples, mas bom; pode subir").

Faça assim:
1. Leve para o `main` **só** os commits `ac514fe`, `0fc64c4`, `da5502c`, `756f6a5` e `9cd4fd3`, com `cherry-pick` em cima do
   `main` atual, e também a correção do item 3 abaixo.
   - Se algum depender de algo das Partes 38 a 41 (por exemplo `dados/baseHumanoide.js` da 39), leve só o pedaço necessário.
   - As **Partes 38, 39, 40 e 41 NÃO sobem** agora.
   - O `ede7aa5` (o `.gitignore` do ChatGPT) pode ir junto.
2. Antes de publicar, rode todos os testes, o lint, o build e os roteiros principais: floresta, armas, celular, desempenho,
   reino, botoes e o de administração, que agora tem o SQL 009.
   Depois do push, rode `conferir:site` e `testar:celular:publicado`.
3. **Bug do "Como jogar" (o print do Pablo está em `documentacao/referencias-visuais/2026-11-30-pablo/como-jogar-por-baixo.png`):**
   ao abrir o "Como jogar", aparecem **por cima da janela** o título "JOGO RPG", a faixa "Um RPG de Fantasia...", o botão
   "INICIAR JOGO" e o "Como jogar". O Pablo diz que acontece **toda vez** que entra no jogo, e o print é da proposta 1.
   - Conserte na tela inicial **atual** (a da fogueira) e nas **3 propostas**.
   - A causa provável é o `z-index` ou o contexto de empilhamento (o título animado ou com `transform` cria uma camada acima do modal).
   - A regra é: **toda janela (modal) fica acima de tudo**, com o fundo escurecido e sem nada da tela vazando por cima.
     Faça o modal abrir num portal no `body`, com uma camada única de janelas.
   - Confira também as outras janelas do jogo: Configurações, a confirmação de fuga, a mochila, o Salão da Glória, o mapa grande
     e as janelas da Administração.
   - Faça um roteiro novo, `testar:janelas`: abre cada janela em cada tela, no claro, no escuro e no celular, e confere que o
     elemento no centro do modal é do próprio modal (`elementFromPoint`).
4. No `extra`, aplique a mesma correção (com `rebase` do `extra` sobre o `main` novo, ou com `merge`). Os dois ramos ficam iguais
   no que é comum.

## Parte 43: as páginas da equipe com rotas de verdade (o Ateliê numa página própria)

O Pablo testou o Ateliê da Parte 38 e não era isso. Ele quer **páginas de verdade, com rotas, como no React Router**, e não um
parâmetro na URL nem uma janela por cima:

1. Instale o **React Router** e crie as rotas da equipe:
   - `/dev`: a Administração;
   - `/dev/painel`, `/dev/ideias`, `/dev/ideias/:id`, `/dev/atelie` e `/dev/atelie/:ideia`: o Ateliê **em tela inteira**,
     ocupando a página toda;
   - e as outras abas que já existem: `/dev/jogadores`, `/dev/balanceamento`, `/dev/criacoes`, `/dev/registro` e as demais.
   O jogo continua em `/`.
2. **Navegar entre as páginas:**
   - clicar em "Ateliê" (ou "Abrir no Ateliê" numa ideia) **muda a página** na mesma aba, com o histórico do navegador;
   - o botão **Voltar do navegador** volta para a página anterior;
   - em toda página da equipe tem um botão **"← Voltar para a Administração"** e um **"Voltar ao jogo"**.
   Use a mesma aba porque o jogo trava "uma conta por aba".
3. **A sessão não pode se perder** entre as páginas: a conta continua logada, o modo dev continua ligado e o desenho aberto
   continua aberto. Se houver mudança não salva no Ateliê, pergunte antes de sair.
4. **Guarda em todas as rotas da equipe** (um componente que envolve todas):
   - quem **não é da equipe** (convidado, jogador comum ou sem login) e tenta abrir qualquer `/dev...` vê a mensagem
     **"Página não permitida"** por uns 2 segundos, e o jogo **troca a URL** (`replace`, sem deixar a página no histórico) e
     manda para a tela principal do jogo (`/`);
   - a conferência é feita **no banco** (`eh_adm`), e não só no navegador;
   - quem é ADM mas entrou em "Jogar normalmente" vê "Entre como dev para abrir esta página" e vai para `/`.
5. **Rotas que não existem** (`/qualquer-coisa`, `/admin`) continuam levando para `/`, como hoje. Mantenha a regra "sem endereço
   óbvio": não existe `/admin`, só `/dev`, que é protegido.
6. O `vercel.json` já manda tudo para o `index.html`. Confira se o `/dev/...` funciona ao recarregar a página (F5) e ao abrir o link direto.
7. Tire o `/?atelie=` antigo e o Ateliê no iframe pequeno (ou deixe que só redirecionem para a rota nova).
8. Testes: o roteiro `testar:administracao` passa pelas rotas, e um roteiro novo, `testar:rotas`, entra em cada `/dev...` como
   convidado, como jogador comum, como ADM em "Jogar normalmente" e como ADM no dev, e confere o bloqueio, a mensagem e o
   redirecionamento. Também testa o Voltar do navegador e o F5.

Quando o Pablo aprovar, a 43 sobe junto com a 38 (o Banco de Ideias).

## Parte 44: a escolha do tipo de partida

Antes da preparação da partida (depois do mapa), entra uma escolha com 3 cartões grandes:
- **Partida normal:** só você e os seus personagens (os aliados com a IA), como é hoje;
- **Partida com NPCs:** o mesmo que hoje, com os contratados da Guilda (se for igual à normal no código, junte as duas e
  diga no relatório o que fez);
- **Partida online:** com outros jogadores (a Parte 45).

A **partida online só aparece habilitada para quem tem conta e está logado**. O convidado vê o cartão cinza com
"Crie uma conta para jogar online".

## Parte 45: o multiplayer online de verdade (no `extra`; só sobe se ficar sólido)

O Pablo quer, sim, o combate em rede, porque acha que "não é tão absurdo assim". Faça com cuidado, no ramo `extra`. Ele só
sobe com o "pode subir".

**Como funciona para o jogador:**
1. Em "Partida online" há duas opções: **"Abrir partida (ser o anfitrião)"** e **"Procurar partidas"**.
2. **O anfitrião** escolhe o bioma e o Líder dele e abre a sala. Ele é o Líder do grupo.
3. **"Procurar partidas"** mostra uma **lista das salas abertas na mesma rede**, como a LAN do Minecraft:
   - "mesma rede" = o mesmo endereço público de internet. Descubra isso numa **Edge Function do Supabase** que lê o IP da
     requisição e devolve só um **hash** (nunca o IP);
   - as salas se anunciam com esse hash pelo Realtime (Presence num canal "salas"), e a lista mostra o apelido do anfitrião,
     o bioma, quantos jogadores tem e as classes já ocupadas;
   - se a Edge Function não puder ser publicada daqui, deixe ela escrita em `programacao/supabase/functions/` e avise no
     relatório: o Claude do chat publica pelo MCP. Enquanto isso, deixe o **código de 5 letras** funcionando como hoje.
4. **Pedir para entrar:** o jogador escolhe uma classe **que ninguém da sala escolheu** (as ocupadas ficam bloqueadas;
   ninguém repete classe, ao contrário do protótipo) e clica em "Pedir para entrar".
   **Só o anfitrião aceita ou recusa**, num aviso na tela dele com o apelido e a classe. Ele também pode expulsar alguém da
   sala antes de começar.
5. De 2 a 5 jogadores. Os personagens que nenhum jogador controla entram com a IA, se forem do anfitrião.
6. O anfitrião clica em "Começar" e todos entram na partida juntos.

**Como funciona por dentro** (siga o `documentacao/Multiplayer.md` que você escreveu, e atualize-o):
- o **anfitrião manda em tudo**: só ele simula os mobs, o dano, os drops, o XP e o ouro;
- os convidados mandam só os comandos (o movimento, a mira, o ataque e as habilidades), umas 20 vezes por segundo;
- o anfitrião manda o estado (posições, vida e mobs perto de cada jogador) umas 10 a 15 vezes por segundo, e os convidados interpolam;
- respeite os limites do Realtime no plano grátis, que você já pesquisou: mande só o que mudou e só os mobs perto de cada um;
- se um convidado cai, o herói dele volta para a IA do anfitrião (ou sai da partida, se não for do anfitrião). Se o anfitrião cai,
  todos voltam com o **Retorno forçado sem perda**;
- **recompensa:** cada jogador recebe no **próprio save** o XP e o ouro do herói dele, com as mesmas taxas. O save continua
  passando pelas funções do banco, e um convidado nunca escreve no save do outro;
- **o ranking não conta** nas partidas online (a decisão de ontem). Mostre "Partida online: não vale para o ranking" na sala;
- **segurança:** o anfitrião confere cada comando (velocidade, recarga, alcance) e ignora o impossível, e nenhum valor de
  ouro ou XP vem do convidado. Escreva no `Multiplayer.md` o que ainda dá para trapacear e por que não importa sem ranking;
- o chat de texto não é necessário.

**Testes:** `testar:rede` com 2 e com 3 navegadores separados (contas TesteB e TesteC e a do dono, todas no `.env.local`):
abrir, achar na lista, pedir, recusar, aceitar, classe bloqueada, combate com mobs, um convidado caindo, o anfitrião caindo,
o fim da partida e o save de cada um. Meça a banda usada por segundo.

**No relatório:** diga com sinceridade se está **sólido para a apresentação** ou não. Se não estiver, a partida online fica
escondida no `main` e só aparece no dev.

## Parte 46: a tela inicial (sem trocar)

O Pablo ainda não escolheu entre as 3 propostas. Só corrija o bug da Parte 42 nas três e deixe-as prontas para a escolha.

---

## No fim

- Relatório em `mensagens-claude/2026-12-01-relatorio-partes-42-a-46.md`, curto, com:
  - o que **subiu** para o site (só a Parte 42);
  - o que está no `extra` e **precisa do Pablo ver** (43, 44 e 45, com o passo a passo para testar a 45 com 2 navegadores);
  - os SQL ou Edge Functions novos para o Claude do chat rodar.
- Página do grupo com os prints: o modal certo, as rotas, a página "não permitida", a escolha do tipo de partida e a lista de salas.
