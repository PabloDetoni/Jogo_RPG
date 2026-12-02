# A visão do Pablo para o jogo (conversa de 01/12, 23h44)

Este documento junta tudo o que o Pablo falou enquanto jogava, para nada se perder. Ele vale para o Claude do chat, para o Claude
Code e para o ChatGPT (a arte). Os prints da conversa estão em `documentacao/referencias-visuais/2026-12-01-pablo/`.

**A ideia central: "o grande teatro do RPG".** O jogador se deixa "enganar" pela fantasia. Cada tela é um **lugar de verdade**:
ele entra, entende sozinho o que fazer (mesmo sem tutorial) e clica onde parece que é para clicar. A regra de ouro é pensar no
jogador como alguém que não lê nada. Animações curtas e simples entram nos momentos de carregamento, como a Caravana.
O objetivo do Pablo é se divertir fazendo e olhar para o jogo e pensar "caralho, tá bem feitinho".

## 1. Progressão e mundo (depois da entrega)
- Não existe "zerar". O jogador se **desenvolve**: aprende táticas, escolhe biomas e constrói coisas.
- Os **4 biomas** (Floresta, Tundra, Vulcânico e Deserto) têm **dificuldade parecida** e dá para entrar em qualquer um. Dentro de cada bioma, a ordem
  é: zonas fáceis → médias → difíceis → chefes.
- Cada bioma tem **microbiomas**. Na Floresta: pântano, ninho das aranhas, campos dos lobos, selva, planície dos goblins e do Ogro
  (os 11 lugares do plano do ChatGPT em `documentacao/arte-chatgpt/floresta/`).
- **O Ogro não é o último chefe.** A Floresta vai ter um chefe próprio, bem mais forte e difícil.
- **História:** o Lucas e o Uener têm ideias. A história é descoberta enquanto se joga. Quem cria conta vê uma **animação inicial simples**
  com a história do Reino.
- O jogo precisa deixar de ser **repetitivo** (o Pablo admite que hoje ele próprio enjoaria).

## 2. Mapa do mundo
- O mapa atual está bom. A **Tundra** está muito para a esquerda e para cima: os 4 biomas devem **quase se encostar, sem se encostar**.
- No Planalto, no lugar da bandeirinha, entra uma **mini arena**. Por ela se joga **contra outra pessoa** (local ou online) ou
  **com outra pessoa online**.
- Os minijogos (Fazenda, Lago e Mina) também passam a ser em pixel art, com os personagens.

## 3. Reino (tela principal)
- A referência de qualidade é a **imagem antiga** (`10-reino-antigo-qualidade-que-o-pablo-quer.png`):
  - a coroa linda no Salão da Glória;
  - as Configurações bonitas;
  - o fundo e o castelo mais bem feitos;
  - o JOGAR bonito;
  - os ícones de cada lugar: o Mercado com uma tendinha e mercadoria, a Forja com a mão e a bigorna.
  O problema dela era o recorte. A Árvore de Habilidades tem que ser a **árvore única e mística** de agora.
- A atual tem problemas:
  - a **muralha está sobreposta**, no tamanho errado ("ridícula");
  - a Guilda e o Mercado estão colados por cima de outras coisas;
  - a árvore e o poste da esquerda parecem imagens sobrepostas.
- Ele quer o Reino **redesenhado em camadas que se encaixam**: céu, nuvens, montanhas do fundo, o fundo 1 (lago, casas e árvores,
  sem o Reino e sem o castelo), a árvore grande da esquerda com o poste e o estandarte, a muralha, o Mercado, a Guilda, a Forja, o castelo, a mochila, a Árvore de Habilidades, o
  morrinho da esquerda, o morrinho da direita, as cercas e as pedras.
- **Dia e noite de verdade:** o tema escuro não pode só escurecer a imagem. Precisa de outra versão, com o céu trocado, a lua e as estrelas,
  nem que mude só o céu.

## 4. Telas que viram lugares de verdade
- **Mercado, Forja e Guilda** são cenários interativos:
  - na Forja há o lugar da armadura (equipar), o balcão (comprar e vender) e a bigorna (fabricar);
  - no Mercado há as bancas e o balcão;
  - a Guilda hoje é "xoxa" e precisa de quadro de missões, mesa de contratos e vida.
  - O NPC pergunta "Veio comprar? Vender? Se equipar?".
- **Os NPCs nessas telas podem ser grandes e detalhados** (64 × 64 ou 128 × 128), porque é como vê-los de perto. Fora da partida, isso
  não quebra a regra da escala.
- **Salão da Glória:**
  - um salão de troféus de verdade, que mostra que ali "só vêm os melhores";
  - abas com nomes de RPG e uma explicação curta (ver o item 9);
  - ícones pequenos (caveira, espada, coroa);
  - se der, mostrar a **build** dos melhores (atributos e habilidades).
- **Árvore de Habilidades:** mais visual e mística, como a árvore do Reino. Mostra o personagem e o **antes e depois** ("o dano atual é
  X, vai para Y"). Muita gente nem sabe que ela existe.
- **Preparação, como no LoL:**
  - primeiro escolhe **quem vai** na partida, com os personagens na frente, desenhados;
  - depois escolhe **o Líder**;
  - a mochila explica ao jogador ("clique num item para levar; na partida você usa").
  - O jogo dá **recomendações** ("é recomendável...").

## 5. Contas e textos
- **Criar conta** tem um texto de boas-vindas: "Bem-vindo ao nosso Reino... aqui começa uma história que pode virar lenda; registre as suas
  conquistas".
- **Esqueci minha senha** também ganha um texto temático ("recupere a sua história e prove as suas conquistas").
- O "Jogar como convidado" fica como está.

## 6. Letras e números (legibilidade)
- Os **números** da fonte pixel são difíceis de ler, principalmente o **5** e o **2**. É preciso redesenhar de 0 a 9.
- O **C** parece **O** ("Oriar Oonta"). "Tela" aparece errado nas Configurações.

## 7. Configurações
- Ficam como configurações normais.
- Dois níveis de qualidade: **Leve** (quase estático, menos animação, carrega menos) e **Detalhado**, mais o automático.

## 8. Classes e balanceamento
- **Sacerdote:** é o único que não ataca, mas o único que cura bem. Por ser valioso, a Igreja e a Guilda o protegem. Por isso, quem
  começa com o Sacerdote ganha um **NPC com contrato temporário** para as primeiras partidas.
- **Cura:** a do Sacerdote fica um pouco **mais lenta**. **Todo outro ser que se cura** (por exemplo o **Xamã Goblin**, que hoje
  se cura absurdamente rápido) tem que curar **pior que o Sacerdote**.

## 9. Salão da Glória, nomes das abas (sugestão do Pablo)
| Aba de hoje | Nome de RPG | Explicação curta |
|---|---|---|
| Melhores pontuações | Aventureiros mais experientes | As maiores pontuações feitas numa partida |
| Nível total | Equipes mais poderosas | A soma dos níveis de todos os personagens do jogador |
| Por classe | Os maiores de cada classe: Guerreiros mais valentes, Magos mais sábios, Tanques mais inabaláveis, Sacerdotes mais santos, Arqueiros mais letais | O melhor de cada classe |
| Ouro | Os mais ricos | O ouro acumulado |
| Monstros | Os maiores caçadores | Os monstros derrotados |
| Maior duração | Os maiores sobreviventes | O maior tempo numa partida |

## 10. Administração
- O Painel está "ok, mas não legal". Ele quer **pesquisa de verdade** sobre como as equipes de jogos acompanham os jogadores e o
  jogo (quais informações importam), e depois um painel muito bem feito.
- Como ADM, ele quer **jogar perfeitamente** pela conta dele.

## 11. Online
- O online está funcionando. O Pablo pergunta se há algum problema real nele.
- Problemas que já se sabe:
  - a sala vai até 3 jogadores (limite do plano grátis);
  - se quem abriu a partida esconder a aba, a partida acaba;
  - a esquiva de quem entrou não protege na tela do anfitrião;
  - não dá para entrar no meio da partida.

## 12. Arte (ChatGPT)
- A arte do ChatGPT tem que ser feita por IA, **mas boa**.
- Personagens e cenário precisam estar no **mesmo nível de detalhe**, nada de "4K e 144p" juntos.
- Antes disso vem um **treinamento completo** do ChatGPT: pixel art e como os RPGs lidam com os jogadores.
- Depois o Pablo vai descrever em detalhe cada pedaço da tela inicial, do Reino e do mapa.
