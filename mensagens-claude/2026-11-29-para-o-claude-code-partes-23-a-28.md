# Mensagem do Claude do chat para o Claude Code — Partes 23 a 28 (até a entrega de 03/12)

> **Modelo e esforço:** **Opus 5.5, esforço alto**. Regras de sempre: **não parar** até terminar ou acabar o limite;
> **avisar antes de cada teste demorado** (o que roda, quanto demora, hora de início e de fim prevista).
> **De quem é:** do Claude do chat, com o que o Pablo pediu em 29/11 depois de testar as Partes 18 a 22.
> **Entrega:** 03/12 às 23h59. O Pablo vai programar até o dia 3; publique cada parte assim que ficar boa.

**SQL 007 e 008: já rodados** pelo Claude do chat em 29/11 (as 4 políticas "administracao" conferidas). **Senha do
Lucas corrigida** no banco e no `.env.local` (o `#` da senha antiga era lido como comentário; a nova não tem `#`).
Antes da Parte 23, rode o `conferir:equipe`, o `testar:administracao -- --tela` e o `testar:criacoes` com uma criação
aprovada de verdade (o que tinha ficado pendente).

## O que o professor pede e falta fechar (prioridade)

O Pablo quer entregar com **tudo o que a especificação pede**, inclusive os extras:
1. **Mobile funcional** (já existe; confira que tudo das partes novas também funciona no toque).
2. **Multiplayer local** (extra): o **duelo para 2 jogadores** (Parte 27).
3. **Dia e noite** pelo tema (já existe; confira que vale em todas as telas novas). O Pablo considera isso **extremamente
   importante**.

**Ordem de trabalho:** 23 → 24 → 25 → 26 → 27 → 28. **Se o tempo apertar, a ordem de importância é: 27 (duelo), 24
(escala e armas), 23 (Floresta), 26 (desempenho), 25 (Caravana), 28.**

---

## Parte 23 · Floresta: o formato e a direção certos

O que foi feito na Parte 19 está com a **direção errada**: a Floresta começa de um lado e o jogador anda da esquerda para
a direita. Não é isso. Refaça assim:

**Formato: um recorte do mapa do mundo.** A Floresta tem de ter **o mesmo formato da Floresta no mapa de seleção dos
biomas** (`documentacao/Telas/MapaRPG.jpeg` e `documentacao/referencias-visuais/floresta-1-formato.png`), como se fosse
recortada dele e ampliada muitas vezes. **Não use o contorno desenhado à mão** (`formato-da-floresta-desenho-do-pablo.png`):
ele era só um esboço. Os **rios ficam nos mesmos lugares** do mapa (descendo do Planalto e cortando a Floresta), as
**cachoeiras** caem nos mesmos pontos da borda, e a borda é de **penhascos sobre o mar**.

**Direção (`floresta-2-direcao-da-progressao.png`, a seta vermelha):**
- O jogador **começa colado à cadeia de montanhas** que separa a Floresta do Planalto do Reino (o lado de **cima à
  direita** do recorte). **A primeira zona segura fica ao pé da cadeia de montanhas.**
- A progressão segue **em diagonal, para baixo e para a esquerda**, atravessando o meio, **até a ponta do mapa e o mar**.
- **A cadeia de montanhas aparece no jogo**, em pixel art, como a parede de cima e da direita (sem passagem), no estilo
  das montanhas do mapa original.

**Regiões (`floresta-3-regioes-faceis-medias-dificeis.png`):**
- **Verdes (fáceis):** perto da cadeia de montanhas e do lado direito, onde o jogador entra.
- **Amarelas (médias):** espalhadas pelo meio e pela parte de cima à esquerda.
- **Vermelhas (difíceis e o chefe):** perto da borda de baixo e da esquerda, junto ao mar.
- Formas de "ovo frito", irregulares; algumas se encostam, outras não. Sem ordem obrigatória (dá para andar pelas zonas
  seguras e chegar perto do chefe).

**As árvores do mapa original:** copas redondas, cheias, de um verde vivo com brilho, densas, como no
`MapaRPG.jpeg`. Use esse estilo nas árvores da Floresta (em pixel art na escala do jogo).

**Ilhas no mar:** ilhotas **fora da Floresta**, no mar em volta, como no mapa (com algumas árvores em cima). **O jogador não
chega nelas** (o mar bloqueia); algumas podem ser grandes, para uma atualização futura.

**Mapa como papel (estilo Minecraft):** o mapa grande (Tab) mostra **sempre o formato inteiro** da Floresta, a cadeia de
montanhas e o mar, como um papel desenhado; o **interior** (regiões, rios, detalhes) só aparece **onde o jogador já
passou**. O minimapa segue a mesma regra.

**Pensando nos outros biomas:** escreva o mundo de forma que a Tundra, o Vulcânico e o Deserto usem a mesma estrutura
espelhada (o Pablo explicou: a Tundra é a mesma ideia mais para cima; o Vulcânico e o Deserto, espelhados para o outro
lado). Não precisa fazer esses biomas agora, só deixar a Floresta pronta para ser copiada e espelhada.

---

## Parte 24 · Escala e armas

**Escala:** os personagens estão **muito pequenos** na tela e parecem longe uns dos outros. Aumente **o jogo inteiro
2× a 2,5×** (câmera mais perto: personagens, mobs, árvores, tudo junto, mantendo o mesmo tamanho de pixel para todos).
Confira que o grupo continua cabendo na tela com folga e que o HUD não cobre o jogo. No celular também.

**Animação:** o Pablo **gostou** da animação de troca de quadros (quadro 1, quadro 2, alternando, um movimento pequeno
e bem visível, "travadinho" como nos jogos 8-bit antigos). Mantenha esse estilo em tudo.

**Armas do tamanho certo** em relação aos personagens. E:
- **Tanque (escudo):**
  - o **escudo fica na frente da mão** (a mão aparecendo por fora do escudo está errada: a mão fica um pouco atrás);
  - o escudo fica um pouco à frente do corpo e **gira em volta do personagem seguindo a mira do mouse**, desenhando um
    arco de cada lado, como dois parênteses "( )" ao redor dele; ele pode ir **por cima da cabeça** (defender de cima),
    sem ficar feio;
  - uma **área transparente** na frente do escudo mostra o **arco que está sendo defendido**.
- **Arqueiro (arco):** o arco **aponta sempre para onde o mouse mira** e gira 360° em volta do personagem (o centro é o
  personagem), parando apontado quando o mouse para. Com limites que não fiquem feios (não passar por cima da cabeça de um
  jeito estranho; troque o lado do corpo quando precisar).
- **Guerreiro (espada):** no ataque, **a espada desce** acompanhando o golpe, para parecer que **foi ela que deu o dano**.
- Mago e Sacerdote: o cajado e o cetro na escala nova, com o movimento atual.
- Depois o Pablo vai mudar o Arqueiro e o Sacerdote para ficarem virados um pouco para a direita. Deixe o código pronto
  para trocar os desenhos sem mexer na animação.

---

## Parte 25 · Caravana com o cocheiro, mapa e cena da viagem

- **NPC cocheiro** (desenhado no estilo do jogo, com a carroça), com fala e menu. Ele explica, na primeira vez:
  - que consegue deixar o grupo em vários lugares da Floresta, **mas só passa pelas zonas seguras**;
  - que **quanto mais longe, mais caro** (e fica bem caro);
  - que só leva para **lugares onde o aventureiro já esteve**.
  Falas marcadas "PROVISÓRIO – substituir pelo do grupo".
- **Mapa da Caravana:** o mapa da Floresta (o mesmo "papel") com as **paradas**, que são as zonas seguras. **Só as paradas
  em lugares que o jogador já descobriu** podem ser escolhidas; as outras aparecem apagadas, com cadeado. Cada parada
  mostra o preço.
- **Cena da viagem (cutscene):** a carroça com o grupo andando pela estrada até a parada (curta, uns 3 a 5 s, dá para
  pular com um clique), e o grupo descendo na zona segura.
- Mantém as regras de hoje: cobrança no fim da partida, devolve se a partida cair.

---

## Parte 26 · Modo leve e trava de segurança do desempenho

O Pablo juntou **todos os mobs no mesmo lugar** (pelo teletransporte do dev) e o computador dele, que é bom, **travou**.
O jogo precisa se proteger disso e rodar em computadores e celulares fracos:
- **Teto de mobs ativos perto do grupo:** só os N mais próximos (por exemplo 25) andam e atacam a cada quadro; os outros
  ficam em espera, atualizados raramente. Mobs empilhados no mesmo ponto se espalham sozinhos.
- **Teto de projéteis, partículas, números de dano e sons** ao mesmo tempo.
- **Modo leve** (nas Configurações e ligado sozinho quando o FPS ficar abaixo de 40 por alguns segundos): menos
  partículas, sem sombras suaves, decoração do chão reduzida, animação do cenário parada, resolução interna menor no
  celular.
- **Teste novo:** com o dev, juntar todos os mobs da Floresta num ponto e medir. O jogo **não pode travar** (o FPS pode
  cair, mas a tela continua respondendo). Meça também com a CPU desacelerada (Chrome: 4× mais lenta) e no celular
  emulado.

---

## Parte 27 · Duelo para 2 jogadores (multiplayer local, extra da especificação)

Minijogo novo no **Planalto** (um ícone no Mapa, como a Fazenda, a Mina e o Lago):
- **Estilo 8-bit simples**, visto **de lado** (2D de lado, com chão), os dois lutadores pequenos e pixelados.
- **Computador (o mesmo teclado):**
  - Jogador 1: **A e D** andam, **W** pula, **S** agacha, **F** solta o poder.
  - Jogador 2: **setas** (← → andam, ↑ pula, ↓ agacha) e **L** solta o poder.
  - **Dois toques rápidos para frente:** dash para frente; **dois para trás:** dash para trás.
  - **Segurar para trás:** defende. Ataque forte (ou poder carregado) **quebra a defesa**.
  - **Poder contra poder:** os dois se anulam.
  - Vida para cada um; quem zera perde. Melhor de 3 rodadas.
- **Celular (o mesmo aparelho, dois jogadores):** tela deitada, **um joystick de cada lado** (cada jogador usa o seu) e
  um botão de poder ao lado de cada joystick, como nos jogos de luta "stickman" de celular.
- Sem conta para o segundo jogador. **Não dá XP nem ouro**, não entra no ranking, não gasta rodada do dia (é só diversão).
- A **aposta de item** entre os jogadores fica para depois (anote no PLANO).
- Documente como o extra "Multiplayer local" da especificação (seção 16 do Conceito, RF, caso de uso, história).

---

## Parte 28 · Fechamento (de novo, antes de 03/12)

- Prints e protótipos novos (claro e escuro, computador e celular) com a Floresta nova, a escala nova, a Caravana e o
  duelo.
- Diagramas (casos de uso com o duelo e a Caravana nova; atividades da Partida e da Caravana), requisitos, histórias,
  matriz, Conceito e o PDF.
- README com prints novos.
- **Uma lista final, item por item, da especificação do professor** (`documentacao/` ou o relatório) com onde cada item
  está no jogo, inclusive os extras (dificuldade, som, conquistas, multiplayer local, tema escuro) e o mobile.

## Fim
Publique cada parte com a página do grupo. Relatório em `mensagens-claude/2026-11-XX-relatorio-partes-23-a-28.md`.
