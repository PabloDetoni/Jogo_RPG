# Para o Claude Code: Partes 29 a 32 (29/11, tarde)

**Modelo:** Opus 5.5, esforço **alto**.

Escrito pelo Claude do chat, a partir do que o Pablo testou no site depois das Partes 23 a 28.
As regras do `CLAUDE.md` continuam valendo: não pare até terminar (ou até o limite de uso); antes de cada teste longo,
avise numa linha o que roda, quanto demora, a hora de início e a hora prevista de fim; publique cada parte no endereço
principal; atualize a página do grupo com prints de antes e depois.

**Prints do Pablo** (olhe todos antes de começar): `documentacao/referencias-visuais/2026-11-29-pablo/`
1 a 3: o escudo do Tanque de ponta-cabeça. 4: o arco some quando aponta para cima. 5: a aljava de lado.
6: todos olhando para a esquerda. 7: o Guerreiro para a direita, que está **certo**. 8: o Guerreiro para a esquerda, com a espada errada.
9: a tela inteira com o Arqueiro, que é a referência para a Parte 29.

Ordem de prioridade: **29, 30, 31, 32**. A 32 é ferramenta para depois da entrega; faça só se sobrar tempo.

---

## Parte 29: a visão de verdade (e não só o zoom)

O que o Pablo disse: na Parte 24 você só **aproximou a câmera**. O mundo inteiro ficou maior, mas o alcance das coisas
continuou o mesmo. Por isso a flecha e a magia passam da borda da tela e ele acerta coisas que nem vê.
Ele quer que a **tela seja o limite do jogo**.

1. **Personagens 10% menores** do que estão agora (só 10%, não mais). Mantenha a animação de 2 quadros.
2. **O alcance máximo é o tamanho da tela.** Defina uma "visão de referência" com largura fixa em unidades do mundo,
   igual à do print 9 depois de diminuir 10%. O **raio máximo** de qualquer ataque à distância é **metade da largura
   visível**, medido a partir do personagem. É um **círculo**: atirando para os lados, a flecha para exatamente na
   borda da tela; para cima ou para baixo pode passar um pouco da borda (a tela é mais larga que alta), e está tudo bem.
   - Arqueiro: a carga máxima leva a flecha até esse raio, e as cargas menores ficam proporcionalmente mais curtas.
   - Mago: toda magia termina nesse raio (projéteis somem ou explodem no limite; magias de área só podem ser lançadas
     dentro dele).
   - Sacerdote e qualquer outro poder à distância: a mesma regra.
   - Use **uma única constante** (por exemplo `ALCANCE_VISAO`) em `dados/` e faça tudo ler dela. Nada de números soltos.
3. **Os inimigos enxergam o mesmo tanto que o jogador.** O raio de visão e de perseguição dos mobs e os tiros dos
   mobs atiradores não podem passar do `ALCANCE_VISAO`. Nenhum monstro ataca de fora da tela.
4. **Tela de outro formato (celular, monitor ultralargo):** a largura do mundo visível continua a mesma; o que muda
   é só a altura. Ninguém ganha alcance por ter uma tela maior. No celular deitado deve ficar igual ao computador.
5. **A mira (o triângulo) está "comicamente grande":** diminua mais ou menos pela metade, fina e discreta, colada perto
   do personagem.
6. **Itens coletáveis (ervas medicinais, pedras, objetos do chão) estão enormes.** Eles têm que ficar **pequenininhos**,
   em proporção com os personagens: uma erva tem mais ou menos 1/3 da altura de um personagem. Revise também os
   baús, as fogueiras e os objetos do Reino para manter a proporção. As árvores podem continuar grandes.
7. **Confira com print:** a tela inteira (como o print 9) com o Arqueiro em carga máxima atirando para a direita e
   a flecha parando na borda; o Mago soltando magia; um mob atirador perto da borda.

## Parte 30: as armas espelham em vez de virar de ponta-cabeça

A regra geral: **quando o personagem olha para a esquerda, a arma é o espelho (flipX) do desenho de quando ele
olha para a direita.** Ela nunca gira 180° e nunca fica de ponta-cabeça. A ponta, a lâmina, a gema e a parte mais
alta da arma sempre apontam **para onde o personagem está olhando** (veja os prints 7 e 8).
As armas **trocam de mão** ao virar (o Pablo gostou, fica dinâmico); só que trocam espelhadas.

1. **Guerreiro:** ao virar para a esquerda, a espada passa para a outra mão **espelhada**, com a ponta da lâmina para
   a esquerda. Suba a espada um pouquinho (2 a 3 pixels do desenho) na mão. O golpe para baixo continua igual, espelhado.
2. **Mago:** o cajado espelha da mesma forma, com a gema apontando para o lado em que ele olha.
3. **Sacerdote:** o cetro é simétrico, então está bom como está.
4. **Tanque (escudo), prints 1 a 3:** o escudo continua orbitando e seguindo a mira, que ficou bonito, mas **não
   gira mais junto**. Ele fica **sempre em pé**: a parte larga em cima e a ponta fina para baixo, como no desenho
   original (`documentacao/arte-personagens/arma-escudo-tanque.png`).
   - Do lado direito do Tanque, o desenho normal. Do lado esquerdo, o espelho.
   - Em cima da cabeça e embaixo dos pés, ele continua em pé, e a escolha entre o normal e o espelho segue o lado
     para onde a mira está (com uma pequena margem para não ficar piscando quando a mira está bem no meio).
   - Pode inclinar no máximo uns 20° acompanhando a órbita, para não parecer duro. Nunca mais que isso.
   - O arco transparente da defesa continua como está.
5. **Arqueiro, print 4:** o arco **some quando aponta para cima**, porque fica atrás do corpo. O arco tem que ficar
   **sempre na frente do corpo** (desenhado depois do personagem), em qualquer ângulo. Se cobrir o rosto, tudo bem.
   A mão continua segurando o arco.
6. **Arqueiro, print 5 (aljava, o "negócio que guarda as flechas"):** ela está reta de lado e está feia. Ela tem que
   ficar **na diagonal, nas costas**, inclinada uns 35 a 45°, com as penas das flechas aparecendo por cima do ombro.
   Pode passar um pouco do contorno do corpo. Ela espelha junto quando ele vira e fica **atrás** do corpo.
   Use o desenho `arma-flechas-arqueiro.png` girado e redesenhado em pixel (sem borrar: girar pixel art gera pixels
   tortos, então redesenhe o resultado no grid de 1 pixel).
7. **Print de conferência:** os 5 personagens olhando para a direita e depois para a esquerda (igual ao print 6), o
   escudo nas 4 posições (direita, esquerda, cima, baixo) e o arco apontando para cima.

## Parte 31: o minijogo para 2 jogadores vira uma justa de ritmo

O Pablo testou o duelo e achou que ele **não combina com o resto do jogo** (dois caras soltando magia e anulando a magia
do outro). Ele quer **trocar** o duelo por isto. **Mantenha o código do duelo antigo** guardado (sem botão), não apague.

**A ideia:** uma **justa medieval**. Dois cavaleiros com lança e escudo, um em cada ponta da arena (no Planalto,
com a mesma pixel art e as mesmas cores do jogo, de lado, no estilo 8-bit). A cada rodada, **teclas caem no ritmo**,
como num jogo de ritmo simples. Cada acerto soma **força**. No fim da rodada, os cavaleiros **correm um contra o
outro, se chocam** e voltam para as pontas.

**Controles no computador:**
- Jogador 1: o ritmo cai em **4 pistas: W A S D**. **E = atacar**, **R = defender**.
- Jogador 2: o ritmo cai em **4 pistas: as 4 setas**. **Ctrl direito = atacar**, **Shift direito = defender**
  (ficam ao lado das setas na maioria dos notebooks). Aceite também o **1 e o 2 do teclado numérico**.
  Mostre as teclas na tela antes de começar.

**Uma rodada:**
1. Contagem 3, 2, 1. As notas caem por ~8 segundos nas pistas de cada jogador (cada um tem as suas, lado a lado na tela).
2. Acertar no tempo dá +1 de força (um acerto "perfeito", bem no centro, pode dar +1,5). Errar ou apertar fora do
   tempo não tira força, só quebra a sequência.
3. Durante a rodada, cada um aperta **atacar ou defender quantas vezes quiser**. **Vale a última tecla apertada.**
   Nunca as duas ao mesmo tempo. Se a pessoa não apertar nenhuma, vale **defender**.
   A escolha fica **escondida** até o choque (só aparece "escolhido ✓", sem dizer qual).
4. No choque, a escolha é revelada:
   - **Ataque contra ataque:** os dois levam dano cheio, cada um igual à força do **outro**.
   - **Defesa contra defesa:** ninguém leva dano (os escudos batem, faísca, os dois voltam).
   - **Ataque contra defesa:** se a força do atacante for **maior**, ele **quebra a defesa** e causa dano igual à
     diferença mais um bônus pequeno (ajuste para ficar justo). Se for **menor ou igual**, a defesa segura e
     ninguém leva dano.
   - O empate exato só existe se as forças forem idênticas, o que é raro com os acertos "perfeitos" valendo 1,5.
5. **Vida:** calibre para que um jogador aguente mais ou menos **3 choques de ataque contra ataque** numa rodada média
   (um jogador muito bom pode derrubar em 2). Barra de vida em cima de cada cavaleiro e o número da força
   aparecendo grande no choque.
6. **A cada rodada as notas caem mais rápido** e mais seguidas. Comece fácil.
7. Quem zerar a vida do outro vence. Tela de vitória com "Jogar de novo" e "Voltar". Sem XP, sem ouro, sem ranking
   (igual ao duelo antigo). Se os dois zerarem juntos, empate.
8. **Sons:** um bipe por acerto, o tum do choque e o crec da defesa quebrando, respeitando o botão de mudo.

**No celular (os dois no mesmo aparelho, deitado):** a tela se divide em duas metades, uma para cada jogador.
Cada metade tem as 4 pistas embaixo, para tocar, e os botões Atacar e Defender. Toques simultâneos dos dois
lados precisam funcionar (multitouch).

**Onde fica:** troque as espadas cruzadas do Planalto por um **estandarte de justa** (ou por duas lanças cruzadas)
com a placa "Justa — 2 jogadores". Atualize o texto das instruções, o README, a lista da entrega e o Conceito
(o "multiplayer local" da especificação continua atendido, agora pela justa).

**Testes:** acertos contando, a última tecla valendo, as 3 resoluções do choque, a velocidade subindo, a vitória,
o empate, os dois jogadores ao mesmo tempo no teclado e no celular (dois toques juntos).

## Parte 32 (só se sobrar tempo): converter imagem do ChatGPT para o Ateliê

Depois da entrega, o Pablo vai pedir artes ao ChatGPT. Essas imagens vêm "falsas": pixels de tamanhos diferentes,
bordas borradas, fundo e tamanho errado. Ele vai mandar a imagem e dizer "gostei desta". O trabalho é transformá-la
em pixel art **de verdade** no Ateliê.

Crie o comando `npm run converter:arte -- <imagem> --tamanho 32 --nome <nome>` que:
1. **Remove o fundo** (cor sólida ou xadrez falso de transparência).
2. **Descobre o tamanho do "pixel grande"** da imagem (pelo espaçamento das bordas de cor) e coloca o desenho no
   **grid real** do tamanho pedido (32 × 32 para personagens, 16 × 16 para itens, 64 × 64 para chefes).
3. **Cada célula do grid vira um pixel de uma cor só.** Não existe pixel maior nem menor que outro. Quando um "pixel"
   da imagem é bem maior que os outros, ele vira **vários pixels inteiros** (2 × 2, por exemplo). Quando há uma curva
   ou um detalhe menor que uma célula, decida pela cor que ocupa mais da célula, nunca por meio pixel.
4. **Reduz a paleta** para no máximo 16 a 24 cores e aproxima das cores que o jogo já usa, quando estiverem perto.
5. Remove os pixels soltos (ruído) e fecha o contorno escuro quando o desenho tiver contorno.
6. Gera `<nome>.atelie.json`, `<nome>.png` e `<nome>_previa-8x.png` em `documentacao/arte-personagens/` (ou em
   `documentacao/arte-itens/`), mais uma imagem lado a lado: o original do ChatGPT e o resultado.
7. Escreva em `documentacao/arte-personagens/COMO-CONVERTER.md` o passo a passo, para o Claude do chat ou o próprio
   Claude Code usar: converter, mostrar o lado a lado ao Pablo e perguntar o que ele quer mudar
   (cor, um pedaço vazio, a proporção), ajustar no `.atelie.json` e repetir.
8. Teste com 2 ou 3 imagens de exemplo que você mesmo gera (um quadrado com pixels de tamanhos misturados, uma
   imagem borrada) e com os desenhos do Pablo que já existem (eles têm que sair idênticos).

---

## No fim

- Relatório em `mensagens-claude/2026-11-XX-relatorio-partes-29-a-32.md`, no formato de sempre, curto, com o que o Pablo
  precisa **testar com os olhos** no site (Parte 29 e 30 principalmente) e o que ficou para depois.
- Página do grupo atualizada com os prints de antes e depois (o escudo nas 4 posições, os 5 personagens dos dois lados,
  o Arqueiro atirando até a borda, a justa no computador e no celular).
- Todos os testes, o lint e o build passando antes de publicar.
- **Não mexa em nada da Administração nem do banco.** Se achar que precisa de SQL, escreva o arquivo `009_...sql` e avise
  no relatório; o Claude do chat roda.
