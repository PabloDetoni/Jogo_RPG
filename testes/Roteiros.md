# Roteiros de teste à mão

## ARTE-SACERDOTE-CETRO — Cetro da referência original

1. No Ateliê, abra **IA → Mais opções → Colar ou abrir**. Abra `sacerdote-selecao-cetro-antigo.json` e clique em **Criar desenho com isto**.
2. Confira a grade transparente de 64 × 64, o rosto e a túnica da pose aprovada, a haste que passa atrás da mão e as pontas assimétricas do cetro.

## ARTE-SACERDOTE-64-R2 — Meia-lua, boina e olhos

1. Em **IA → Mais opções → Colar ou abrir**, abra `sacerdote-selecao-r2.json` e selecione **Criar desenho com isto**.
2. Confira a ponta dourada acima da cruz de núcleo azul-claro, as duas pontas da meia-lua e as aberturas entre elas e a haste.
3. Confira o friso sob a boina branca e a pele junto aos olhos em 1× e ampliado.

## ARTE-SACERDOTE-64 — Cobertura e cajado

1. Abra **IA → Mais opções → Colar ou abrir** e selecione `sacerdote-selecao.json`.
2. Clique em **Criar desenho com isto**. Confira a grade de 64 × 64 e o fundo transparente.
3. Em 1× e ampliado, confira a curva baixa da cobertura branca, o friso dourado acima do cabelo e a haste do cajado acima e abaixo da mão.

## ARTE-TANQUE-64 — Perna posterior do Tanque

1. No Ateliê, abra **IA → Mais opções → Colar ou abrir** e selecione `tanque-selecao.json`.
2. Clique em **Criar desenho com isto**. O quadro deve ter 64 × 64 pixels e fundo transparente.
3. Compare o desenho em 1× e ampliado. A canela deve surgir da sombra junto ao escudo, afunilar no tornozelo e chegar à bota virada para a direita. As solas devem terminar na linha 62 (contagem a partir de zero).

## ARTE-32-R3 — Rostos e elmo (12/11/2026)

Abrir `programacao/arte-original/classes-pablo-32-r3-2026-11-12/finais/previa-8x.png`. Conferir rosto do Tanque contra `../referencia-rosto-tanque.png`, padrão de olhos pequenos no Sacerdote/Arqueiro, elmo sem furo amplo e dobras do Tanque. Comparar Mago e roupa do Sacerdote à rodada 2: devem permanecer iguais. [Relatório](2026-11-12-personagens-32-r3.md).

## ARTE-32-R2 — Cinco miniaturas (12/11/2026)

Abrir `programacao/arte-original/classes-pablo-32-r2-2026-11-12/finais/previa-8x.png` e `cinco-personagens.png`. Comparar à referência do reino: conferir olhos escuros em L sem branco, elmo fechado, contornos, capuz branco/cabelo/faixa azul do Sacerdote, cajados e arco aberto sem corda/flecha armada. Avaliar cada classe e registrar quais devem ficar congeladas, sem alterações posteriores. Resultado ainda externo ao jogo; [relatório](2026-11-12-personagens-32-r2.md).

## ARTE-64 — Avaliar cinco sprites externos (12/11/2026)

Abrir `programacao/arte-original/classes-pablo-64-final-2026-11-12/previa-5x.png` e a referência própria do Pablo. Conferir chapéu/cajado do Mago, elmo fechado/espada do Guerreiro, escudo do Tanque, capuz branco/cruz do Sacerdote e capuz verde/arco/aljava do Arqueiro. Conferir rostos sem boca ou bochechas, pés alinhados e Tanque maior que Guerreiro, seguido de Mago/Sacerdote e Arqueiro. Abrir também `cinco-personagens.png` em tamanho real. São imagens externas ainda não integradas; não usar o site público para este teste. Registrar aprovação ou ajustes no [relatório](2026-11-12-personagens-64.md).

Situações para testar o jogo, passo a passo. Cada uma tem um código para anotar o resultado no [Registro.md](Registro.md).
Atualizado em 21/10/2026, nas camadas do Reino e do Mapa com as peças do Pablo (seção CM). A cada parte nova, o Claude acrescenta as situações dela aqui.

## Antes de começar (vale para todas)

1. Dentro de `programacao`, rode `npm run dev` e abra o endereço que aparecer (normalmente http://localhost:5173).
2. **Iniciar jogo → Jogar como convidado.** Na primeira vez, aparece a narrativa: **Continuar** e escolha uma classe.
3. Para entrar na arena: **Jogar → Floresta → Início do bioma → Começar partida**.
4. **Barra de teste:** a faixa de baixo, com o selo TESTE. Ela troca a classe do Líder, cria mobs, derruba gente, força a IA...
5. **Painel DEV:** o botão **</> DEV** no canto de baixo à esquerda (só existe no `npm run dev`). Em "Personagens do save" ele mexe nos personagens, mas só fora da partida.
6. **Teclas:**
   - WASD anda, o mouse mira e o clique ataca;
   - 1 usa a habilidade e Espaço esquiva;
   - Q volta ao Reino e F foge;
   - Esc pausa e M muta.
7. **Para começar do zero:** no painel DEV, **Apagar progresso do convidado**.

Legenda: **Fazer** = o que você faz. **Deve acontecer** = o que o jogo tem que mostrar. Se for diferente, anote como **falhou**.

---

## CE. O jogo no celular (Parte 14, 11/2026)

Num celular de verdade (Android ou iPhone), no endereço principal `https://jogo-rpg-six.vercel.app`. Roteiro automático
(celular emulado no Edge): `npm run testar:celular` (e `npm run testar:celular:publicado` no site publicado).

**CE-01 · Gire o celular**
- Fazer: abra o site com o celular em pé; depois deite o celular.
- Deve acontecer: em pé, a tela "Gire o celular" com o desenho do celular girando; deitado, a Tela inicial (com o nome do jogo e o botão Iniciar jogo).

**CE-02 · Entrar e as telas**
- Fazer: toque em Iniciar jogo (o jogo entra em tela cheia no Android), Jogar como convidado, Continuar, escolha uma classe; no Reino, toque em cada placa (Mercado, Forja, Guilda, Mochila, Árvores, Salão da Glória, Configurações).
- Deve acontecer: cada tela cabe na tela do celular, sem nada cortado e com letra legível; o que não cabe (listas, cartas, a Caravana) rola com o dedo. As dicas falam em "toque".

**CE-03 · Mapa e minijogo**
- Fazer: toque em Jogar; no Mapa, toque na Mina e jogue uma rodada tocando nas pedras.
- Deve acontecer: no Mapa, os nomes de todos os lugares aparecem (sem passar o mouse); cada toque na pedra é um golpe, e a pedra quebra no terceiro.

**CE-04 · Andar, atacar e as habilidades**
- Fazer: comece uma partida na Floresta. Encoste o polegar esquerdo na metade de baixo à esquerda e arraste; perto de um lobo, toque no botão grande de ataque; depois arraste a partir dele para um lado; toque numa habilidade e na esquiva (»).
- Deve acontecer: o joystick aparece onde o polegar encostou e o Líder anda para onde o polegar vai; o ataque acerta o inimigo mais perto sem mirar; arrastando a partir do ataque, mira para o lado do arraste (aparece uma seta); a habilidade e a esquiva saem, com a recarga desenhada em volta do botão. Com o Arqueiro: segure o ataque (o botão enche) e solte para atirar.

**CE-05 · Pegar, mochila e mapa**
- Fazer: perto de um item no chão, toque em "Pegar"; toque em Mochila; toque numa poção, depois em "Usar no Líder"; segure meio segundo numa pilha; arraste uma pilha para fora da janela; toque em Fechar a mochila; toque em Mapa e em Fechar o mapa.
- Deve acontecer: "Pegar" só aparece com um item perto; tocar pega a pilha (ela segue o dedo) e "Usar no Líder" usa; segurar pega a metade; arrastar para fora joga no chão; o mapa inteiro aparece sem pausar.

**CE-06 · Pausa, mudo e voltar ao Reino**
- Fazer: fora de combate, toque em Pausa e em Continuar; toque em Mais › Mudo; toque em Mais › Voltar ao Reino (Q) e, de novo, em Mais › Cancelar a volta; depois volte de vez.
- Deve acontecer: a pausa para o jogo; o mudo cala a música; a contagem da volta aparece e some ao cancelar; voltando, o Resumo.

**CE-07 · Instalar como app**
- Fazer: no Android (Chrome), menu ⋮ › "Adicionar à tela inicial" (ou "Instalar app"); no iPhone (Safari), Compartilhar › "Adicionar à Tela de Início". Abra pelo ícone novo.
- Deve acontecer: o ícone com as espadas cruzadas na tela inicial; o jogo abre deitado, sem a barra do navegador, e abre rápido na segunda vez.

**CE-08 · Modo leve**
- Fazer: nas Configurações, toque em "Modo leve" até ficar "ligado"; jogue um pouco; volte para "automático".
- Deve acontecer: com o modo leve, menos faíscas nos golpes; no automático, se o celular ficar lento por alguns segundos, aparece "Modo leve ligado: o jogo estava lento".

---

## SO. Música e efeitos feitos em código (Parte 13, 11/2026)

Use fone ou caixa de som com volume normal. Roteiro automático: `npm run testar:som`.

**SO-01 · Nada antes do clique**
- Fazer: abra o site numa aba nova e espere 5 s sem clicar.
- Deve acontecer: silêncio. No primeiro clique (em qualquer lugar), começa a música calma da Tela inicial, baixinha.

**SO-02 · Uma música para cada lugar**
- Fazer: entre como convidado, vá ao Reino, depois em Jogar (Mapa), num minijogo, de volta ao Mapa, na Floresta (Caravana e Preparação) e comece a partida.
- Deve acontecer: calma no Reino; aventura (com tambor de marcha) no Mapa, na Caravana e na Preparação, sem recomeçar entre elas; leve (sininhos) no minijogo; na partida, a de exploração (harpa e flauta).

**SO-03 · Combate e chefe**
- Fazer: na partida, chegue perto de um lobo até ele atacar; depois afaste-se e espere uns 5 s sem apanhar. No `npm run dev`, teletransporte para perto do Ogro.
- Deve acontecer: em combate, a música troca devagar para uma mais rápida e tensa; fora de combate, volta devagar para a de exploração. Perto do Ogro, a mais tensa de todas.

**SO-04 · Fanfarras**
- Fazer: termine uma partida com Vitória (Q fora de combate); em outra, deixe todos desmaiarem.
- Deve acontecer: no Resumo da vitória, uma fanfarra curta, uma vez só (depois, silêncio). Na Derrota, uma música curta e triste na cutscene.

**SO-05 · Efeitos**
- Fazer: clique em botões; compre e venda no Mercado; fabrique na Forja; na partida, ataque com cada classe (o Arqueiro segura e solta), aperte Espaço, pegue um item com E, abra a mochila com Tab, apanhe de um mob; nos minijogos, colha, bata na pedra e fisgue.
- Deve acontecer: cada um tem o seu som (clique; moeda; bigorna; espada, puxar e soltar o arco, bola mágica, empurrão do escudo, aura; esquiva; item; mochila; dano; colher, picareta, fisgar). Nos minijogos, a jogada não toca o clique de botão junto.

**SO-06 · Mudo e Configurações**
- Fazer: aperte M; depois M de novo. Nas Configurações, desligue só a Música; depois só o Som.
- Deve acontecer: M deixa tudo mudo e volta na mesma música (sem recomeçar). Só a Música desligada: os efeitos continuam. Só o Som desligado: a música continua.

**SO-07 · O nome do jogo**
- Fazer: abra o site.
- Deve acontecer: o título da aba e a tela de carregamento dizem "Jogo RPG"; a Tela inicial mostra "JOGO RPG" grande, com a frase embaixo, e a dica da primeira visita não cobre o nome.

## AJ. Os ajustes da Parte 11 (11/2026)

**AJ-01 · O forte acorda por partes**
- Fazer: no `npm run dev`, numa partida da Floresta, use o teletransporte (painel </> DEV) até perto do Forte Goblin, na região Difícil. Chegue pelo portão oeste e pare na entrada; depois ande até o meio; depois até o lado leste.
- Deve acontecer: na entrada, só os goblins do Portão (e os arqueiros das duas torres do oeste) vêm atrás de você; os do meio e o Orc ficam parados. No meio, acorda o Pátio; do lado leste, a Torre (o Orc e os arqueiros das torres do leste).

**AJ-02 · Os pontos de perigo no mapa da pausa**
- Fazer: numa partida, fora de combate, aperte Esc.
- Deve acontecer: no mapa inteiro, três bolinhas vermelhas com "!" no Forte Goblin (passe o mouse: "Perigo: Portão do Forte Goblin", "Pátio", "Torre").

**AJ-03 · Os preços novos da Caravana**
- Fazer: Jogar → Floresta. Veja os preços das paradas.
- Deve acontecer: Clareira da Entrada 175, Vau do Riacho 710, Campo dos Cervos 2.815 e Pouso do Caçador 2.815 de ouro. Com os 120 do começo, todas ficam apagadas com "Falta N de ouro"; o início continua de graça.

**AJ-04 · Sem dica no Mercado, na Forja e na Guilda**
- Fazer: com um convidado novo, entre no Mercado, na Forja e na Guilda. Clique no "?".
- Deve acontecer: não aparece a caixa de dica com "Entendi": quem explica é o NPC. O "?" abre o "Como funciona". Nas outras telas (Árvores, Mochila...), a dica da primeira visita continua.

**AJ-05 · O dano das classes**
- Fazer: na arena de teste (npm run dev), bata no boneco de treino com cada classe por 10 s.
- Deve acontecer: o Guerreiro e o Arqueiro (carga cheia) tiram mais ou menos o mesmo por segundo (~55), o Arqueiro com mais números amarelos de crítico; o Mago tira ~28 em cada um dentro da explosão; o Tanque ~15; o Sacerdote ~8 com a aura.

## PE. A pesca visual do Lago (Parte 10, 11/2026)

**PE-02 · A Fazenda desenhada (Parte 11b)**
- Fazer: Jogar → Fazenda → Começar rodada. Espere e olhe os canteiros; clique num maduro e num que não está.
- Deve acontecer: o seu Líder em blocos ao lado de 9 canteiros de terra. Cada um mostra o broto, depois a planta, depois o trigo dourado com um brilho pulsando e, se ninguém colher, a planta murcha (marrom, caída). Clicando, o bonequinho anda até o canteiro; no maduro, o trigo pula para ele e o placar soma 1.

**PE-03 · A Mina desenhada (Parte 11b)**
- Fazer: Jogar → Mina → Começar rodada. Clique na pedra 3 vezes.
- Deve acontecer: a caverna vista de cima, com o seu Líder segurando a picareta ao lado da pedra. A cada clique, a picareta desce, a pedra ganha uma rachadura e saem faíscas amarelas; no terceiro, a pedra se quebra em pedaços, o minério laranja pula até o bonequinho, o placar soma 1 e ele anda até a pedra nova.

**PE-01 · Pescar**
- Fazer: Jogar → Lago → Começar rodada. Espere a boia afundar e clique; depois clique antes da hora.
- Deve acontecer: o seu Líder (na cor e com o chapéu da classe) na margem, com a vara, a linha e a boia balançando na água. Quando a boia afunda, aparece um "!" amarelo: clicando aí, a vara sobe, o peixe pula fora d'água e o placar soma 1. Clicando cedo, a boia treme e aparece "…" (sem ponto). As rodadas do dia e o XP no fim são os de sempre. Com "reduzir movimento" no Windows, a boia fica parada, mas o "!" e o peixe continuam.

## NPC. Os NPCs do Reino (Parte 9, 11/2026)

**NPC-01 · A apresentação na primeira visita**
- Fazer: com um convidado novo, entre no Mercado. Leia o balão e clique em **Continuar** até o fim. Saia com **Ir embora** e entre de novo. Faça o mesmo na Forja e na Guilda.
- Deve acontecer: o comerciante Bartolomeu (chapéu de aba e bigode) se apresenta em 3 partes ("Continuar (1 de 3)"); na segunda visita, ele diz uma fala curta (e não a mesma da vez anterior). Na Forja, o ferreiro Gunnar (barba branca e avental); na Guilda, a Mestra Isolda (chapéu com pena). Recarregar a página não faz ninguém se apresentar de novo.

**NPC-02 · O menu abre a tela**
- Fazer: no Mercado, clique em **Vender**; depois em **Falar com Bartolomeu**. Na Forja, **Fabricar**; na Guilda, **Contratos**.
- Deve acontecer: cada opção abre a tela já na aba dela (Vender, Fabricar, Contrato temporário), com as outras abas ainda ali; "Falar com ..." volta para a conversa; "Ir embora" e "Voltar ao Reino" voltam ao Reino. Escolher uma opção antes de ler a apresentação também conta como conhecer o NPC.

## CM. O Reino e o Mapa em camadas (20/10; com as suas peças desde 21/10)

Os VN-01 a VN-05 abaixo valiam para o Reino e o Mapa de antes (as áreas invisíveis); agora valem estes.

**CM-01 · Os botões não saem do lugar**
- Fazer: na Tela inicial, passe o mouse no "Como jogar", aperte e segure o botão do mouse em cima dele, solte fora; aperte Tab até ele; troque o tema nas Configurações. Repita em outras telas (Guilda, Mercado, Mapa) e no Reino.
- Deve acontecer: nenhum botão se mexe (nem um pixel). Apertado, ele só escurece um pouco por dentro.

**CM-02 · O Reino é montado com as suas peças**
- Fazer: entre no Reino e compare com a `ReinoRPG.png` e com as peças de `documentacao/Telas/reino_pixel_art`.
- Deve acontecer: o seu fundo, com o castelo, a Guilda, o Mercado, a Forja, a mochila, o estandarte, o moinho, a muralha, a Árvore de Habilidades (com a cerca e as pedras na frente) e as nuvens no lugar e no tamanho da imagem principal, com as cores e as formas das suas peças. A muralha da frente passa na frente do Mercado e da Forja; a Guilda fica na frente da muralha de trás. As placas são do jogo.

**CM-03 · Clique pelo desenho no Reino**
- Fazer: clique em qualquer parte da Guilda (uma torre, o portão), das bancas e das casas do Mercado, do telhado da Forja, da mochila e da copa da Árvore de Habilidades. Depois clique no chão entre eles (a praça da fonte, as casas do meio), no castelo, numa torre da muralha, no moinho e nas pedras na frente da Árvore.
- Deve acontecer: cada parte visível dos cinco lugares abre o lugar dela; o chão, as casas do meio, o castelo, a muralha, o moinho e as pedras não abrem nada.

**CM-04 · Mouse em cima no Reino**
- Fazer: passe o mouse devagar sobre cada objeto e cada placa; depois aperte Tab até cada placa.
- Deve acontecer: um contorno dourado brilhante aparece em volta do desenho do objeto (não um retângulo), a placa dele acende, aparece a legenda embaixo da placa e o cursor vira a mãozinha. O objeto não se mexe. Com o Tab, o mesmo; Enter abre.

**CM-05 · Mapa com as suas peças**
- Fazer: compare o Mapa com a `MapaRPG.jpeg`. Passe o mouse e clique em cada bioma, no castelo, na Fazenda, na Mina e no Lago; clique também no mar e nas montanhas cinzas em volta do Planalto.
- Deve acontecer: as suas peças no lugar da imagem principal (o chão do Planalto preenche o anel de montanhas; a fumaça sai da cratera e passa da borda de cima). O contorno dourado acende em volta do desenho e aparece o nome. Floresta: "Jogar", abre a Preparação. Tundra, Vulcânico e Deserto: cores normais; com o mouse em cima, cadeado e "Em breve" (contorno claro), e o clique não abre. Castelo: volta ao Reino. Fazenda, Mina e Lago: "Rodadas hoje" e abrem os minijogos. Mar e montanhas: nada.

**CM-06 · Tamanhos e tela cheia**
- Fazer: repita o CM-03 e o CM-05 com a janela em 1366×768, maximizada em 1920×1080 e em tela cheia (o JOGAR entra nela).
- Deve acontecer: igual em todos; nada fica deslocado, e as peças ficam nítidas (sem serrilhado).

**CM-07 · Animações do cenário**
- Fazer: fique uns 20 s olhando o Reino e o Mapa.
- Deve acontecer: no Reino, as nuvens andam bem devagar (passando atrás das montanhas e da copa do canto), as pás do moinho giram devagar, a lanterna do estandarte pisca de leve, a água do lago e da fonte brilha e sai fumaça da Forja e de três chaminés. No Mapa: a fumaça do vulcão sobe devagar, a lava pulsa, a água das cachoeiras (a do lago e as três da Floresta) desce, neva na Tundra, uma luz fraca de vento passa pela Floresta e o mar vai e volta. Tudo lento; nada pisca forte. Bandeiras e árvores ficam paradas (você anima depois).

**CM-08 · Desligar as animações**
- Fazer: Configurações → "Animações do cenário: ligadas" (vira "desligadas"). Depois ligue de novo e, no Windows, ligue Configurações → Acessibilidade → Efeitos visuais → "Efeitos de animação" desligado (o "reduzir movimento").
- Deve acontecer: desligadas, o cenário fica parado (do jeito das suas peças, com a fumaça do vulcão no lugar). Com o "reduzir movimento" do Windows, também parado, e as Configurações dizem "O computador pede menos movimento: o cenário fica parado."

**CM-09 · Internet lenta**
- Fazer: abra o site numa internet mais lenta (ou no celular roteado) e vá da Tela inicial até o Reino e depois ao Mapa.
- Deve acontecer: as peças aparecem todas juntas (nunca uma a uma por cima do fundo); como elas já começam a carregar nas telas de entrada, o Reino normalmente já abre inteiro.

---

## VN. Visual novo (20/10)

**VN-01 · O Reino igual à imagem**
- Fazer: entre no Reino e compare com a imagem que você mandou.
- Deve acontecer: a tela é a sua imagem, inteira, sem botões cinza por cima. No alto, uma faixa discreta com o apelido, o Líder, o ouro e a missão. O "?" fica ao lado da engrenagem.

**VN-02 · As placas desenhadas clicam**
- Fazer: passe o mouse em cada placa (Salão da Glória, Configurações, Guilda, Mercado, Forja, Mochila, JOGAR, Árvores de Habilidades) e clique em cada uma. Clique também na coroa, na engrenagem, no estandarte da Guilda, na banca do Mercado, na bigorna e na mochila desenhada.
- Deve acontecer: ao passar o mouse, a placa clareia com um brilho dourado, o cursor vira a mãozinha e aparece embaixo para que o lugar serve ("missões e contratos"...). O clique leva ao lugar certo; o desenho em cima da placa também.

**VN-03 · Tela cheia**
- Fazer: clique em JOGAR (o jogo entra em tela cheia) e volte ao Reino. Repita o VN-02 em tela cheia.
- Deve acontecer: as áreas continuam exatamente em cima das placas.

**VN-04 · O Mapa igual à imagem**
- Fazer: abra o Mapa e passe o mouse em cada região.
- Deve acontecer: o contorno da região acende em dourado e aparece o nome. A Floresta diz "Jogar"; a Tundra, o Vulcânico e o Deserto têm cadeado e "Em breve" e não abrem. No Planalto: o castelo volta ao Reino; a Fazenda (campos e moinho), a Mina (entrada na montanha) e o Lago (com a cachoeira) mostram "Rodadas hoje" e abrem os minijogos.

**VN-05 · O clique vale no formato da região**
- Fazer: clique no mar, perto da borda da Floresta, e depois logo dentro dela.
- Deve acontecer: no mar, nada; dentro da Floresta, abre a Preparação.

**VN-06 · A identidade nas outras telas**
- Fazer: passe pela Tela inicial, Login, Seleção, Guilda, Mercado, Forja, Mochila, Árvores, Salão da Glória, Preparação, Resumo, um minijogo, Configurações, Pausa e Como jogar, nos dois temas (Configurações → Tema).
- Deve acontecer: botões em placas escuras com borda dourada; o botão principal de cada tela em vermelho e dourado; o título numa faixa vermelha; painéis de pergaminho (claro) ou madeira escura (escuro); a fonte em pixel. Tudo continua legível, e a trilha, as dicas, os verbos e as confirmações continuam lá.

**VN-07 · Carregamento e partida**
- Fazer: recarregue o site e comece uma partida.
- Deve acontecer: as telas de carregamento ficam na noite azul, com o título na faixa vermelha e a barra dourada; o HUD da partida fica em placas escuras com borda dourada fina.

---

## AP. Ajustes na partida (14/10)

**AP-01 · O Líder nunca é teletransportado (Parte 2)**
- Fazer: na Floresta, ande encostado na mata fechada em volta das regiões, de frente e na diagonal, e entre nas quinas. Os pontos onde o salto acontecia: a parede de cima da região Média (perto de x 2.878 a 4.066, y 513, uns 2 minutos andando para a direita a partir do Reino, subindo até a mata) e as árvores do domínio do Boss (perto de x 5.655, y 1.452 e x 5.686, y 1.748).
- Deve acontecer: empurrando de frente, o Líder para na parede (não escorrega de lado); na diagonal, segue a parede devagar; na quina, para. Ele nunca some e aparece em outro lugar.

**AP-02 · O grupo abre caminho em campo aberto (Parte 3)**
- Fazer: com o grupo cheio e parado num campo aberto, ande com o Líder bem no meio dele.
- Deve acontecer: cada aliado no caminho sai para o lado antes de o Líder encostar, e o grupo se fecha atrás. O Líder não para. Com aliados de nível alto (IA avançada), eles saem mais cedo.

**AP-03 · Passar por quem não tem para onde ir (Parte 3)**
- Fazer: leve o grupo para um corredor estreito entre árvores ou pedras (ou um canto) e ande com o Líder contra eles.
- Deve acontecer: o Líder passa por dentro de quem não tem para onde sair, sem travar e sem empurrar ninguém para dentro da pedra. Depois de passar, eles voltam a colidir. Nenhum aliado fica em cima de outro.

**AP-04 · Fugindo pelo meio do grupo (Parte 3)**
- Fazer: aperte F duas vezes (fuga) e corra pelo meio do grupo. Teste também com Q (voltar ao Reino) fora de combate.
- Deve acontecer: durante a contagem, o Líder passa por todos os aliados sem parar.

**AP-05 · A MOCHILA no meio da tela (Parte 1)**
- Fazer: na partida, com poções na mochila, aperte Tab. Tente andar (WASD) e atacar.
- Deve acontecer: a janela "MOCHILA" abre no meio, com "Peso usado / capacidade" e o mapa um pouco escuro atrás. O tempo do jogo continua correndo (os mobs se mexem), mas o Líder não anda, não ataca e não pega nada do chão.

**AP-06 · Pegar, metade, pôr e trocar (Parte 1)**
- Fazer: com a mochila aberta, passe o mouse numa poção; clique nela; clique num quadradinho vazio; clique com o botão direito numa pilha; clique noutro item com algo na mão.
- Deve acontecer: passar o mouse mostra uma caixinha com o nome e o que o item faz. O clique pega a pilha inteira (ela segue o mouse); clicar no vazio põe lá. O botão direito pega a metade (de 5, pega 3). Com item na mão, clicar noutro item troca os dois de lugar.

**AP-07 · Jogar no chão e fechar com item na mão (Parte 1)**
- Fazer: pegue a metade de uma pilha e clique fora da janela (no mapa escuro). Depois pegue outro item e aperte Tab (ou Esc).
- Deve acontecer: o item cai no chão perto do Líder, com o anel do tempo (some em 30 s), sem pedir confirmação. Ao fechar com item na mão, ele volta para a mochila (nada cai no chão).

**AP-08 · E e R com o mouse no item (Parte 1)**
- Fazer: deixe o Líder e um aliado feridos. Com a mochila aberta, passe o mouse numa poção de vida e aperte E; depois R.
- Deve acontecer: E cura o Líder; R cura o aliado mais ferido (com uma poção de mana, o com menos mana; com um acelerador, o mais perto do Líder).

**AP-09 · Lixeira na Mochila do Reino (Parte 1)**
- Fazer: no Reino, abra a Mochila. Pegue uma pilha com o botão direito e clique na lixeira; clique em Cancelar. Pegue de novo e confirme.
- Deve acontecer: a lixeira fica vermelha com item na mão. Ao soltar nela, o detalhe pergunta "Descartar N …? … somem para sempre". Cancelar devolve o item para a grade; "Sim, descartar" tira do save, com a mensagem "Você descartou …". O filtro por tipo apaga os outros itens sem mudar ninguém de lugar.

**AP-10 · Escudo segura o lobo e rompe com o Boss (Parte 4)**
- Fazer: jogue com o Tanque como Líder (Força do começo, 15, sem equipamento de Força). Fique de frente para um lobo da região Fácil e deixe ele morder. Depois vá ao domínio do Boss, fique de frente para ele e espere a investida (a faixa no chão).
- Deve acontecer: a mordida do lobo é bloqueada ("BLOQUEADO", sem perder vida). A investida do Boss (40) passa do limite (32,5): aparece "Escudo rompido!", o escudo treme e fica avermelhado, e o Tanque perde a vida do golpe inteiro. O pisão (área) continua acertando o Tanque mesmo de frente.

**AP-11 · Escudo com mais Força (Parte 4)**
- Fazer: nas Árvores, ponha pontos em Força no Tanque até pelo menos 20 e repita a investida do Boss.
- Deve acontecer: com Força 20 ou mais, a investida é bloqueada ("BLOQUEADO").

---

## VF. Ajustes da versão final (14/10)

**VF-01 · Trilha no alto**
- Fazer: no Reino, entre na Forja e clique nas abas (Equipar, Comprar...).
- Deve acontecer: no alto aparece "Reino › Forja › Equipar"; o nome da aba muda junto. Clicar em "Reino" na trilha volta ao Reino.

**VF-02 · Esc igual ao Voltar**
- Fazer: entre no Mercado e aperte Esc duas vezes. Depois abra o Mapa, entre na Fazenda e aperte Esc.
- Deve acontecer: o primeiro Esc fecha a dica (se ela estiver aberta); o segundo volta ao Reino. Da Fazenda, o Esc volta ao Mapa. No Reino e na Tela inicial, o Esc não faz nada. Na partida, o Esc continua pausando.

**VF-03 · Dica da primeira visita**
- Fazer: com um convidado novo (painel DEV: Apagar progresso do convidado), passe pelas telas. Feche uma dica com **Entendi**. Volte para a mesma tela. Clique no **?**.
- Deve acontecer: cada tela mostra, na primeira vez, uma frase curta dizendo para que serve. Fechada, ela não volta sozinha; o **?** reabre. **Como funciona** abre a explicação completa.

**VF-04 · Confirmação das ações**
- Fazer: no Mercado, compre 1 Poção de vida; venda 1; na Guilda, aceite uma missão.
- Deve acontecer: embaixo aparece "Você comprou 1 Poção de vida · −25 de ouro", "Você vendeu 1 Poção de vida · +12 de ouro" e "Você aceitou a missão ...".

**VF-05 · Como jogar**
- Fazer: na Tela inicial, clique em **Como jogar**.
- Deve acontecer: à esquerda os controles (WASD, mouse, clique, Espaço, 1 2 3, E, Tab, Q, F, Esc, M) e à direita as regras (objetivo, grupo, voltar com o ouro, itens no chão, entre as partidas).

**VF-06 · Descartar na Mochila do Reino**
- Fazer: na Mochila, escolha um item com 3 ou mais. Clique em **Descartar…**, aperte **+** uma vez e depois **Todas**. Cancele. Repita escolhendo 2 e confirme.
- Deve acontecer: a caixa mostra o item, a quantidade e "Eles somem para sempre". Cancelar não muda nada; confirmar tira só os 2 e mostra "Você descartou 2 ...".

**VF-07 · Descartar na partida (critério do Pablo)**
- Fazer: leve 3 poções na Preparação. Na partida, aperte Tab, escolha a poção, **Descartar…**, **+** (fica 2) e **Sim, descartar 2**.
- Deve acontecer: fica 1 poção na mochila e 2 caem no chão perto do Líder, com um anel amarelo em volta que vai esvaziando. Em 30 s elas somem (piscando nos últimos 5 s). Pegar de volta com E antes disso devolve as 2.

**VF-08 · Item natural e item dropado**
- Fazer: na Floresta, olhe um cogumelo ou uma madeira no chão. Derrote um lobo que deixe uma pele.
- Deve acontecer: o recurso do mapa não tem anel e nunca some. A pele tem o anel do tempo, some em 30 s e pisca no fim. Com a mochila cheia (barra de teste: Encher mochila), apertar E perto da pele avisa que não cabe e o tempo dela continua o mesmo; perto do cogumelo, ele continua lá, sem tempo.

**VF-09 · Tela cheia**
- Fazer: na Tela inicial, clique em **Iniciar jogo**. Depois clique no X discreto do canto de cima à direita. No Reino, clique em **Jogar**. Nas Configurações, desligue **Tela cheia** e clique em Jogar de novo.
- Deve acontecer: o clique em Iniciar jogo já entra em tela cheia (sem F11). O X sai dela. Jogar entra de novo. Desligada nas Configurações, nenhum clique entra mais em tela cheia. Se o navegador recusar, o jogo segue sem erro.

**VF-10 · Esc em tela cheia na partida**
- Fazer: comece uma partida em tela cheia, fora de combate, e aperte Esc. No Firefox, faça o mesmo.
- Deve acontecer: no Chrome e no Edge, o Esc pausa e o jogo continua em tela cheia (segurar o Esc sai dela). No Firefox, o Esc sai da tela cheia, o jogo pausa e aparece **Voltar à tela cheia** no canto.

**VF-11 · Tamanhos de tela**
- Fazer: jogue numa tela de 1366×768 e numa de 1920×1080 (ou mude o zoom do navegador para 80% e 125%), com e sem tela cheia.
- Deve acontecer: nada cortado, o HUD inteiro na tela e a mira exatamente onde está o mouse.

**VF-12 · HUD transparente**
- Fazer: na Floresta, com o grupo cheio (barra de teste: Encher grupo), ande até o alto e o canto do mapa; troque o tema nas Configurações.
- Deve acontecer: sem faixa escura em cima: o Líder e o grupo em cima à esquerda; tempo, pontos, ouro e fuga no meio; Configurações e minimapa à direita; a barra de ações (Clique, Espaço, 1, 2, 3) embaixo no meio, com a recarga em volta de cada ícone. Quem passa embaixo do HUD continua aparecendo. Os avisos aparecem embaixo dos números, no máximo 3.

**VF-13 · Minijogos diários**
- Fazer: no Mapa, veja a linha embaixo da Fazenda. Entre e jogue 3 rodadas (pode sair no meio com Esc).
- Deve acontecer: "Rodadas hoje: 3 de 3 · renova em HH:MM", e o número cai a cada rodada começada. Depois da terceira, a Fazenda fica apagada no Mapa e o botão do minijogo diz quando renova. A Mina e o Lago continuam com as 3 deles. Com conta, mudar o relógio do computador não devolve rodadas.

**VF-14 · Hitbox menor**
- Fazer: na Floresta, com o grupo cheio, ande no meio do grupo parado e passe entre duas árvores próximas.
- Deve acontecer: o Líder passa sem grudar; o grupo inteiro passa pelo vão sem travar. Os desenhos podem se encostar um pouco, mas ninguém fica em cima de ninguém.

**VF-15 · Telas de carregamento**
- Fazer: abra o site com a internet lenta (F12 → Network → Slow 4G). Depois comece uma partida.
- Deve acontecer: na hora, uma tela escura com "Jogo RPG" e uma barra, antes do jogo. Na partida, "Carregando a partida", a barra com a porcentagem, a etapa e uma dica. Desligando a internet na hora de começar a partida, aparece "Não deu para carregar a partida" com **Tentar de novo**.

**VF-16 · Arco que carrega (rápido x cheio, no boneco)**
- Fazer: no `npm run dev`, Jogar → **Arena de teste** → Começar partida, com o Arqueiro. Fique a uns 4 quadrados abaixo do boneco (o X) e dê um clique rápido nele. Depois segure o clique até a barra ficar amarela e brilhar, e solte.
- Deve acontecer: o clique rápido solta uma flecha curta e fraca (cerca de 11 de dano), que não chega longe. Segurando, aparecem a barra em cima do Arqueiro, a linha pontilhada até onde a flecha vai e, na carga cheia, um brilho; a flecha vai até o fim da linha, mais rápida, e tira cerca de 38. Enquanto puxa, o Arqueiro anda mais devagar.

**VF-17 · Arco com Agilidade baixa e alta**
- Fazer: no painel `</> DEV`, em "Personagens do save", clique **Agi 5** no Arqueiro e repita o VF-16; depois **Agi 100** e repita.
- Deve acontecer: com Agi 5, a barra leva cerca de 1 s para encher; com Agi 100, cerca de 0,45 s (nunca menos). Em nenhum caso dá para soltar flechas fortes em sequência: depois de soltar, há uma pausa curta antes de puxar de novo.

**VF-18 · Arqueiro aliado**
- Fazer: com outro Líder e o Arqueiro no grupo (Encher grupo), crie mobs (Criar mob vermelho).
- Deve acontecer: o Arqueiro aliado mostra a barra de carga em cima dele antes de cada flecha; na IA básica às vezes a flecha cai antes do mob.

**VF-19 · Tanque e o pisão do Boss**
- Fazer: na Floresta (Muito difícil), com o Tanque como Líder, mire no Boss (escudo de frente) e fique dentro da marca do pisão.
- Deve acontecer: o pisão tira vida do Tanque mesmo com o escudo de frente. Um bote de lobo ou um tiro vindo de frente continua sendo bloqueado ("Bloqueado").

**VF-20 · Claude Code (Parte 0)**
- Fazer: no Claude Code, digite `/mcp` e autentique **supabase** e **vercel**. Depois `/skill-doctor`.
- Deve acontecer: as duas conexões ficam "connected"; o skill-doctor mostra as skills do projeto (modo-continuo, publicar, verify, relatorio-de-fase, balanceamento, run-jogo-rpg).

---

## A. Arena e combate básico (parte 5a)

**A-01 · Andar e mirar**
- Fazer: ande com WASD, inclusive na diagonal; mexa o mouse em volta do Líder.
- Deve acontecer: o Líder anda na mesma velocidade reto e na diagonal, e o triângulo branco gira para o mouse. Ninguém entra embaixo do HUD (em cima) nem da barra de teste (embaixo).

**A-02 · Ataque de cada classe**
- Fazer: troque o Líder na barra (Guerreiro, Mago, Tanque, Sacerdote, Arqueiro) e clique no boneco de treino (o quadrado marrom com X).
- Deve acontecer:
  - Guerreiro: a espada varre um arco;
  - Mago: a bola cresce e explode;
  - Arqueiro: a flecha é rápida;
  - Sacerdote: a aura amarela cura quem está dentro;
  - Tanque: o escudo empurra.

  O boneco mostra o dano e recupera a vida depois de 3 s sem apanhar.

**A-03 · Esquiva**
- Fazer: aperte Espaço andando e parado.
- Deve acontecer: um avanço curto (na direção do movimento ou, parado, da mira), com recarga curta, sem levar dano durante o avanço.

**A-04 · Mob vermelho**
- Fazer: **Criar mob vermelho** e chegue perto dele. Depois fuja para longe.
- Deve acontecer: aparece "!" e ele persegue; antes de bater, pisca e encolhe (aviso) e dá o bote. Longe, aparece "?" e ele desiste.

**A-05 · Atirador e escudo**
- Fazer: com o Tanque como Líder, **Criar atirador**, chegue perto e vire o escudo para ele.
- Deve acontecer: o atirador mantém distância e atira bolinhas lentas; o escudo mostra "BLOQUEADO" e o Líder não perde vida.

**A-06 · Invencível**
- Fazer: **Invencível: não** → vira "sim"; deixe um mob bater.
- Deve acontecer: o Líder não perde vida (os aliados perdem).

## B. Colisão e travamento (parte 5b)

**B-01 · Encher grupo**
- Fazer: **Encher grupo**.
- Deve acontecer: aparece um aliado de cada classe que falta, em volta do Líder; ninguém nasce em cima de outro nem dentro de uma pedra.

**B-02 · Contornar pedras e o canto do L**
- Fazer: ande para o outro lado de uma pedra. Depois entre no canto de dentro do L (as duas pedras coladas embaixo, à esquerda) e saia.
- Deve acontecer: os aliados contornam as pedras e chegam perto do Líder; ninguém fica preso no canto.

**B-03 · Juntar todos**
- Fazer: **Juntar todos**.
- Deve acontecer: todos vão para o mesmo ponto e se separam aos poucos em menos de 2 s, sem pulo e sem ninguém ir para dentro de uma pedra.

**B-04 · Aperto contra a pedra**
- Fazer: com o grupo cheio, encoste numa pedra e continue andando contra ela.
- Deve acontecer: ninguém entra na pedra nem fica um dentro do outro (as bordas podem se encostar um instante).

**B-05 · Aliado parado na frente**
- Fazer: pare, espere os aliados pararem e ande contra um deles.
- Deve acontecer: ele sai da frente; o Líder nunca fica preso atrás de um aliado.

## C. IA dos aliados (partes 5b e 5b.1)

**C-01 · Ninguém treme (faça nos 3 níveis: botão "IA:" na barra)**
- Fazer: **Encher grupo** e pare em três lugares, um de cada vez:
  - num canto da arena;
  - no canto de dentro do L;
  - encostado numa pedra.
- Deve acontecer: os aliados param em volta, mesmo tortos, e ficam imóveis.

**C-02 · Folga**
- Fazer: com os aliados parados, ande um pouquinho (menos de meia pedra). Depois ande para longe.
- Deve acontecer: com pouco movimento eles não se mexem; com mais, vêm atrás.

**C-03 · Combate em cada nível (Mago como Líder, 3 mobs vermelhos)**
- **IA básica:**
  - o Tanque às vezes fica com o grupo e não avança;
  - o Arqueiro às vezes chega quase encostado no mob;
  - o Mago e o Guerreiro vão para o meio da luta;
  - sem ninguém ferido, o Sacerdote fica onde está; com alguém ferido, vai até ele (e às vezes escolhe o ferido mais perto, não o mais ferido).
- **IA média:**
  - o Arqueiro e o Mago ficam mais longe e se reposicionam para ter linha de tiro;
  - o Tanque ainda às vezes não avança;
  - o Sacerdote às vezes vai para trás do grupo.
- **IA avançada:**
  - o Tanque vai à frente, com o contorno vermelho da Provocação, e o Guerreiro fica ao lado dele;
  - o Arqueiro e o Mago ficam lado a lado, atrás, e o Arqueiro escolhe o mob mais forte;
  - o Sacerdote fica no fundo e, para curar, fica atrás do ferido, longe do mob;
  - quando um mob pisca avisando o golpe, às vezes o aliado recua andando (aliados nunca esquivam).

**C-04 · Linha de tiro**
- Fazer:
  1. Troque o Líder para o **Guerreiro**, para o Mago e o Arqueiro ficarem como aliados.
  2. Fique à esquerda da pedra alta do meio de baixo, com um mob do outro lado, perto dela.
- Deve acontecer: na IA média e na avançada, o Arqueiro e o Mago contornam a pedra até ter linha livre e só então atiram. Na básica, às vezes atiram na pedra (é o erro dela).

## D. Desmaio e resgate (parte 5b)

**D-01 · Aliado levantado pela ajuda**
- Fazer: **Encher grupo**, fique longe dos mobs e clique em **Derrubar aliado**.
- Deve acontecer: ele tomba, fica cinza e mostra a contagem de 30 s. Um aliado vai até ele e, parado perto por 5 s, o levanta com pouca vida, e ele fica "frágil".

**D-02 · Área suja**
- Fazer: derrube um aliado perto de um mob.
- Deve acontecer: a ajuda não anda enquanto houver mob perto ("inimigos perto!"); limpando a área, ela recomeça.

**D-03 · Ressurreição**
- Fazer: com o Sacerdote com mana cheia (**Recarregar habilidades**), derrube um aliado perto dele.
- Deve acontecer: o Sacerdote usa a Ressurreição: o aliado volta com a vida cheia e o contorno dourado (fortalecido).

**D-04 · Perdido**
- Fazer: **Aliados ajudam: sim** → vira "não"; derrube um aliado e espere 30 s.
- Deve acontecer: a Pedra de Retorno o leva (brilho azul, "PERDIDO"), ele some do mapa, e o HUD mostra "Classe: perdido".

**D-05 · Líder caído**
- Fazer: com aliados de pé, **Derrubar Líder**.
- Deve acontecer: abaixo do HUD aparece "O Líder desmaiou: 30 s para ser levantado". Os aliados vão até ele e o levantam; o jogo não acaba.

## E. Habilidades e mana (parte 5b)

**E-01 · Tecla 1 de cada classe**
- Fazer: com cada classe como Líder, aperte 1 perto de mobs.
- Deve acontecer:
  - Guerreiro: Giro (golpe em volta);
  - Arqueiro: Tiro perfurante (atravessa os mobs e o mapa, para em pedra);
  - Mago: Meteoro (aviso no chão onde está o mouse, depois a explosão);
  - Tanque: Provocação (contorno vermelho, mobs vão nele);
  - Sacerdote: Ressurreição (só com alguém caído perto).

  O HUD mostra a mana gasta e a barra da recarga.

**E-02 · Sem mana, em recarga, tecla vazia**
- Fazer: use a tecla 1 duas vezes seguidas; aperte 2; gaste toda a mana e tente de novo.
- Deve acontecer: aparecem "EM RECARGA", "TECLA VAZIA" e "SEM MANA" em cima do Líder, e nada sai.

---

## SA. Sacerdote sempre curando (parte 5d)

**SA-01 · Cura fora de combate**
- Fazer:
  1. **Encher grupo** e afaste-se dos mobs.
  2. Deixe um mob bater num aliado (ou ligue o Invencível e deixe os aliados apanharem) e depois derrote o mob.
  3. Espere o grupo sair de combate.
- Deve acontecer: o Sacerdote vai até quem ficou ferido e solta a aura amarela, mesmo fora de combate, até a vida ficar cheia. Com alguém ferido, a aura não para: assim que uma acaba, outra começa (desde 08/10). Antes, ele só curava em combate e quem estivesse abaixo de 70%.

**SA-02 · O mais ferido primeiro**
- Fazer: com o grupo cheio e dois aliados feridos, um bem mais ferido que o outro e longe um do outro.
- Deve acontecer: na IA média e na avançada, ele vai primeiro no mais ferido. Na básica, às vezes vai no mais perto.

**SA-03 · Básica também vai até quem precisa**
- Fazer: "IA: básica" e um aliado ferido longe do Sacerdote.
- Deve acontecer: o Sacerdote anda até ele e cura (a básica só fica parada quando ninguém precisa de cura).

**SA-04 · Avançada protegida**
- Fazer: "IA: avançada", um mob batendo num aliado.
- Deve acontecer: o Sacerdote se coloca atrás do ferido, do lado longe do mob, e cura de lá.

**SA-05 · Ele mesmo se cura**
- Fazer: deixe um mob bater no Sacerdote e depois afaste o mob.
- Deve acontecer: com só ele ferido, ele solta a aura em si mesmo.

## NV. Um nível da IA não atrapalha o outro (parte 5d)

**NV-01 · Desvio de quem está parado**
- Fazer:
  1. Fora da partida, painel DEV → **Personagens do save** → **Contratar todas as classes**.
  2. Deixe o Sacerdote no nível 70 (avançada) e o Guerreiro no 1 (básica).
  3. Na partida, pare num lugar em que o Guerreiro fique parado entre o Sacerdote e um aliado ferido.
- Deve acontecer: o Sacerdote contorna o Guerreiro de longe, sem encostar e sem travar. Com o Sacerdote na média, ele dá um passo para o lado quando quase encosta.

**NV-02 · O Guerreiro avançado não espera o Tanque**
- Fazer: Guerreiro avançado (nível 70+) e Tanque básico (nível 1); entre em combate várias vezes.
- Deve acontecer: quando o Tanque básico erra e fica com o grupo, o Guerreiro não fica parado ao lado do lugar vazio do Tanque: vai no mob mais perto do Líder. Com o Tanque na frente, fica ao lado dele.

## UI. Interface intuitiva (Fase 4.5)

O padrão está no [Guia de Interface](../documentacao/Guia_de_Interface.md). Em cada tela, a pergunta é: dá para entender o que ela faz só de olhar, sem ler o código? Para ter itens e ouro: no `npm run dev`, painel `</> DEV` → **Itens de teste** (no site, jogue e compre).

**UI-01 · Mochila do Reino**
- Fazer: Reino → Mochila. Clique nos filtros (Consumíveis, Materiais, Equipamentos, Especiais) e num item.
- Deve acontecer: uma grade de quadradinhos, com a quantidade no canto e a borda na cor da raridade (cinza, verde, azul, laranja). O filtro deixa só o tipo dele. À direita aparecem o item grande, os selos (raridade, tipo, para quem serve), a função, a descrição e o peso. Descartar pede confirmação.

**UI-02 · Mercado, Comprar**
- Fazer: Mercado → Comprar. Escolha uma oferta barata e depois o Pergaminho (300) com pouco ouro.
- Deve acontecer: o ouro sempre à vista, o preço embaixo de cada item e o selo "ofertas ★ mudam em N partidas". Com ouro, aparece "Seu ouro: X → Y" e o botão "Comprar por 25 de ouro". Sem ouro, o item fica apagado e o botão diz "Ouro insuficiente…".

**UI-03 · Mercado, Vender**
- Fazer: Mercado → Vender → um item.
- Deve acontecer: a sua Mochila em grade, com "+12" (quanto o Mercado paga) embaixo de cada item. O ouro antes e depois aparece em verde, nos botões "Vender 1 por 12" e "Vender todos (6) por 72". Equipamento não aparece (vende na Forja).

**UI-04 · Mercado, Trocar**
- Fazer: Mercado → Trocar.
- Deve acontecer: cada troca numa linha: "Você dá" (o número no canto é quanto pede; embaixo, "tem N", em vermelho se falta) ⇄ "Você recebe". Quando falta item, o botão Trocar fica apagado e diz o que falta.

**UI-05 · Catálogo**
- Fazer: com um convidado novo, Mercado (ou Forja) → Catálogo. Depois jogue, pegue itens e volte.
- Deve acontecer: tudo o que existe no beta, em grade. O que você nunca teve aparece tracejado com "?", e o detalhe diz "Vem de:" (Mercado, Forja, um monstro, o chão, um minijogo). Os itens que você pegou passam a aparecer normais e continuam assim depois de vender.

**UI-06 · Forja, Equipar**
- Fazer: Forja → Equipar. Clique no espaço Arma do boneco, numa arma de outra classe e depois numa da sua classe.
- Deve acontecer: o boneco no meio, com os 7 espaços em volta (vazios tracejados). Ao lado, a grade do que serve naquele espaço, com a de outra classe apagada. Escolhida uma peça, a lista "antes → depois" mostra o que sobe (verde ▲) e o que desce (vermelho ▼). O botão "Equipar …" fica apagado com "… é só para Guerreiro." quando não serve. Com algo equipado, aparece "Tirar …".

**UI-07 · Forja, Fabricar**
- Fazer: Forja → Fabricar. Escolha uma receita sem os materiais e outra com tudo.
- Deve acontecer: a receita desenhada: os materiais (com "tem N" embaixo, em vermelho o que falta), o ouro, uma seta e o resultado. As receitas que não fecham ficam apagadas na grade. O botão "Fabricar …" só acende com tudo; apagado, diz o que falta.

**UI-08 · Guilda, Missões**
- Fazer: Guilda → Missões. Aceite uma missão. Depois clique em Abandonar….
- Deve acontecer: um quadro de cortiça com um cartaz por missão (o símbolo e a cor do tipo, o objetivo e a recompensa em ouro e XP). A missão aceita aparece em destaque em cima, com a barra de progresso. O botão "Entregar: +80 de ouro e +120 XP" fica apagado até cumprir. Abandonar mostra a multa e o ouro antes e depois antes de confirmar.

**UI-09 · Guilda, Contratos**
- Fazer: Guilda → Contrato temporário → Contratar → Assinar o contrato. Depois Contrato permanente.
- Deve acontecer: uma carta por classe, com retrato (a cor da classe até a arte), papel, pentágono pequeno e preço. O temporário tem borda tracejada azul e o selo "3 partidas · nível 5 · não ganha XP"; o permanente, borda dupla vinho e "para sempre · começa no nível 1". Contratar abre o contrato para assinar, com o ouro antes e depois. Os ativos aparecem embaixo, com as partidas restantes.

**UI-10 · Preparação**
- Fazer: Jogar → Floresta. Clique nas poções da esquerda até encher a mochila.
- Deve acontecer: duas grades com uma seta no meio: à esquerda "Mochila do Reino" ("tem N"), à direita "Vai na partida" ("leva N"). A barra de peso enche e fica vermelha no limite. Quando não cabe, aparece o motivo. Clicar à direita devolve 1.

**UI-11 · Mochila da partida (Tab)**
- Fazer: na partida, aperte Tab.
- Deve acontecer: a janela à direita, com a barra de peso e a grade pequena (ícone de 32 px). Os itens que não se usam na partida ficam apagados. Os botões "Usar no Líder (E)" e "Usar no aliado (R)" são cor-de-rosa.

**UI-12 · Salão da Glória**
- Fazer: Salão da Glória → Melhores pontuações (com uma conta que esteja no ranking).
- Deve acontecer: os 3 primeiros com medalha (ouro, prata e bronze) e fundo colorido; a sua linha com contorno laranja e o selo "você".

**UI-13 · Reino**
- Fazer: olhe o Reino.
- Deve acontecer: cada lugar com o seu símbolo e uma linha embaixo dizendo o que ele é ("missões e contratos", "comprar, vender e trocar"…). As posições continuam as mesmas.

**UI-14 · O "?" de cada tela**
- Fazer: em cada tela do Reino, na Preparação, no Mapa e nos minijogos, clique no "?" ao lado de Configurações; depois aperte Esc.
- Deve acontecer: a janela "Como funciona: …" explica a tela em poucas frases; Esc (ou Entendi) fecha.

**UI-15 · Tema escuro e 1366 × 768**
- Fazer: Configurações → Tema: escuro; passe por todas as telas acima numa tela de 1366 × 768.
- Deve acontecer: tudo legível e nada cortado ou por cima de outra coisa; os cartazes de missão continuam papel claro.

**UI-16 · Aviso de conquista**
- Fazer: conclua uma conquista (por exemplo, a primeira partida).
- Deve acontecer: o aviso aparece no canto de cima, à direita, com ★, sem tapar as abas, e some sozinho depois de alguns segundos (ou no OK).

---

## AR. Arte (o jogo pronto para receber as imagens)

As imagens vão em `programacao/src/assets/arte/` com o nome da [Lista de Arte e Som](../documentacao/Lista_de_Arte_e_Som.md). Depois de pôr ou tirar uma imagem, recarregue a página do `npm run dev` (F5). Para estes testes serve qualquer PNG (até um print renomeado).

**AR-01 · Sem arte, nada muda**
- Fazer: sem nenhuma imagem na pasta, jogue uma partida na Floresta e passe pelo Reino, pela Mochila e pelas Árvores.
- Deve acontecer: tudo igual a antes (quadrados coloridos, telas cinza, losangos no chão).

**AR-02 · Fundo de uma tela**
- Fazer: salve um PNG como `fundo-reino.png` na pasta e abra o Reino; depois apague o arquivo.
- Deve acontecer: o Reino mostra a imagem de fundo, com os botões por cima e o título com sombra; sem o arquivo, volta o cinza.

**AR-03 · Conferir o que chegou**
- Fazer: com uma ou duas imagens na pasta (uma com o nome errado, como `guerrero-andando-baixo.png`), rode `npm run conferir:arte` na pasta `programacao`.
- Deve acontecer: aparece cada arquivo achado e para que serve; o de nome errado aparece com "o jogo não conhece este nome"; no fim, quanto da lista já chegou e o que falta.

**AR-04 · Um boneco animado**
- Fazer: salve uma faixa (por exemplo, 192 × 48 = 4 quadros) como `arqueiro-andando-baixo.png` e outra como `arqueiro-andando-direita.png`. Jogue de Arqueiro e ande para baixo, para a direita e para a esquerda.
- Deve acontecer: o quadrado do Arqueiro vira a imagem, mudando de quadro enquanto anda; para a esquerda, a da direita aparece espelhada; o Líder tem um anel branco no chão. Os outros continuam quadrados.

**AR-05 · Ícone de um item**
- Fazer: salve um PNG quadrado como `item-pocaoDeVida.png` e abra a Mochila, o Mercado e a Preparação; na partida, abra a mochila com Tab.
- Deve acontecer: a Poção de vida aparece com o ícone em todas essas listas e no detalhe; os outros itens continuam só com o nome.

---

## RE. Reino com dados (Fase 4)

Para ter itens, ouro e pontos sem jogar horas: no `npm run dev`, painel `</> DEV` → **Itens de teste, +1000 de ouro e pontos livres** (no site publicado esse botão não existe: lá, jogue e compre).

**RE-01 · Comprar sem ouro (TEST-006, caso 1)**
- Fazer: com pouco ouro, Mercado → Comprar → Pergaminho de redefinição → Comprar 1.
- Deve acontecer: nada é comprado e aparece "Ouro insuficiente: custa 300 e você tem X."

**RE-02 · Vender e recomprar (TEST-006, caso 2)**
- Fazer: Mercado → Vender → Poção de vida → Vender 1; depois Comprar → Poção de vida → Comprar 1.
- Deve acontecer: vender soma 12 de ouro (metade do preço); recomprar desconta 25; a quantidade volta.

**RE-03 · Missão de entrega depois de vender os itens (TEST-006, caso 3)**
- Fazer: Guilda → Missões → Peles para o curtidor → Aceitar (com 4 peles ou mais). Venda as peles no Mercado. Volte e clique em Entregar.
- Deve acontecer: com as peles, a linha mostra 4/4; vendidas, volta a 0/4 e Entregar explica que ainda falta.

**RE-04 · Abandonar com ouro abaixo da multa (TEST-006, caso 4)**
- Fazer: aceite O Ogro da Floresta (multa 40), gaste o ouro até ficar com menos de 40 e clique em Abandonar….
- Deve acontecer: o aviso mostra a multa e diz que o ouro vai ficar em zero; confirmado, o ouro fica 0 e a missão sai.

**RE-05 · Arma de outra classe (TEST-006, caso 5)**
- Fazer: Forja → Equipar → Arma → tente equipar uma Espada curta no Arqueiro (ou um Cajado no Guerreiro).
- Deve acontecer: "Espada curta é só para Guerreiro." e nada muda. A arma da própria classe equipa, e a antiga volta para a Mochila.

**RE-06 · Permanente com o temporário da mesma classe ativo (TEST-006, caso 6)**
- Fazer: Guilda → Contrato temporário de uma classe; depois Contrato permanente da mesma classe.
- Deve acontecer: o permanente avisa que encerra o temporário; contratado, o temporário some.

**RE-07 · Recarregar e conferir (TEST-006, caso 7)**
- Fazer: depois de comprar, equipar, distribuir pontos e aceitar uma missão, recarregue a página (F5) e entre de novo.
- Deve acontecer: ouro, Mochila, equipamento, atributos, habilidades, missão e conquistas continuam iguais.

**RE-08 · Mochila do Reino**
- Fazer: Mochila → escolha um item → Descartar 1 → Sim, descartar.
- Deve acontecer: cada item mostra função, descrição, peso e raridade; descartar pede confirmação e tira só 1.

**RE-09 · Forja: comprar e fabricar**
- Fazer: Forja → Comprar (um item); Fabricar → uma receita sem os materiais; depois uma com os materiais.
- Deve acontecer: sem materiais, "Falta(m) ..." e nada gasto; com eles, materiais e ouro saem e o equipamento aparece na Mochila. Em Equipar, os atributos mostram o bônus ("Agi 23 (+1)") e a defesa.

**RE-10 · Árvores: atributos e pergaminho**
- Fazer: Árvores → um personagem com pontos → + em Força duas vezes → Aplicar. Depois Usar pergaminho → Sim, usar.
- Deve acontecer: o pentágono cresce antes de aplicar; aplicado, fica fixo. O pergaminho devolve os pontos, os atributos voltam aos iniciais e ele some; as habilidades não mudam.

**RE-11 · Árvores: habilidades**
- Fazer: Árvores → Habilidades. Evolua a raiz até o nível 5; aprenda a primeira de um ramo; ponha-a numa tecla.
- Deve acontecer: a do ramo fica bloqueada até a raiz chegar ao 5; as "fora do beta" aparecem tracejadas; na partida, a tecla 2 usa a habilidade nova.

**RE-12 · Mochila da partida (Tab, E e R)**
- Fazer: Preparação → + em Poção de vida duas vezes → Começar partida. Leve um golpe, aperte Tab, depois E. Com o grupo cheio, mire perto de um aliado ferido e aperte R. Esc fecha.
- Deve acontecer: a janela abre do lado direito sem pausar; E cura o Líder, R o aliado mais perto da mira; poção não levanta desmaiado. No fim, sai da Mochila do Reino só o que foi usado.

**RE-13 · Missão de matar**
- Fazer: aceite Caçar lobos e derrote lobos na Floresta.
- Deve acontecer: o HUD avisa "Missão: 1/8 lobo" a cada um; no Reino, a linha da missão mostra o progresso; cumprida, Entregar dá o ouro e o XP.

**RE-14 · Conquistas**
- Fazer: jogue a primeira partida e abra Salão da Glória → Conquistas.
- Deve acontecer: aparece "Conquista: Primeiros passos (+20 de ouro)"; a aba mostra a lista com o progresso de cada uma e as concluídas marcadas.

**RE-15 · Som**
- Fazer: clique em qualquer botão, ataque na partida, aperte M, desligue Som e depois Música nas Configurações.
- Deve acontecer: bipes curtos provisórios nos cliques, ataques, acertos e outros acontecimentos (até os arquivos chegarem); M silencia tudo; Som desligado tira os efeitos. A música só toca quando os arquivos estiverem em `programacao/src/assets/audio/`.

**RE-16 · Minijogos**
- Fazer: Jogar → Fazenda (depois Mina e Lago) → Começar; jogue os 30 s.
- Deve acontecer: Fazenda: clicar nas douradas; Mina: 3 cliques por pedra; Lago: clicar quando a boia afunda (antes, o peixe foge). No fim, os recursos vão para a Mochila e o XP é dividido; não aparece no histórico nem gasta contrato. Voltar ao Mapa no meio não dá nada.

## FL. Floresta (Fase 3)

Antes: **Iniciar jogo → Jogar como convidado** (ou entre na sua conta) → **Jogar → Floresta**. Depois do bioma aparece sempre a **Caravana** (Parte 7): **Começar no início** é de graça e leva à Preparação. No `npm run dev`, a barra de teste (faixa de baixo) tem **Invencível**, **Encher grupo**, **Encher mochila**, **Drop especial do Boss** e **Pior cenário (FPS)**. A Floresta é provisória: o layout, os mobs e o Boss do grupo (TASK-012 e TASK-013) substituem estes.

**FL-01 · Andar até a borda**
- Fazer: ande para a esquerda até o fim (você nasce perto da borda esquerda) e, na zona segura, tente subir e descer até a mata escura.
- Deve acontecer: a câmera para no limite do mapa e o Líder não passa; a mata fechada (verde-escuro, com copas na beira) é parede, em cima e embaixo.

**FL-02 · Câmera e mira**
- Fazer: deixe o mouse parado num ponto da tela e ande com WASD; clique para atacar enquanto anda.
- Deve acontecer: a câmera segue o Líder (ele fica perto do meio da tela); o mundo aparece só entre o HUD e a faixa de baixo; a flecha (ou o ataque) sai na direção do mouse mesmo com a câmera andando.

**FL-03 · Descobrir regiões e ver o minimapa**
- Fazer: ande para a direita, passando pela Fácil e pela Média. Olhe o quadro do minimapa no HUD (em cima, à direita).
- Deve acontecer:
  - o minimapa começa quase todo escuro e acende por onde você passa, com a cor da dificuldade: verde-claro (zona segura), verde (Fácil), amarelo (Média), laranja (Difícil) e vermelho (domínio do Boss);
  - o ponto branco é o Líder, os azuis claros são os aliados e o retângulo é a parte que aparece na tela;
  - embaixo do minimapa, numa linha cada: o nome da região (por exemplo, "Zona segura"; com o mouse em cima, "Região: Zona segura") e "Mochila X/Y", sem nada passar para baixo da faixa do HUD, nem em 1366×768;
  - ao mudar de região, aparece "Região: Fácil" (etc.); na primeira vez em cada área, "Área descoberta: Clareira das Flores (+30 XP)".

**FL-04 · A Caravana (Parte 7) e a taxa**
- Fazer: termine uma partida (volte com Q). Depois, **Jogar → Floresta**. Na Caravana, veja os preços; se faltar ouro, use no painel `</> DEV` **Itens de teste, +1000 de ouro e pontos livres**. Escolha **Vau do Riacho**, comece a partida, volte com Q e veja o Resumo.
- Deve acontecer:
  - o Resumo da primeira partida mostra "Exploração: N áreas novas (+X XP)";
  - a Caravana mostra o Início (de graça) e as 4 zonas neutras, cada vez mais caras, cada uma com o ouro antes → depois; as que custam mais que o seu ouro ficam apagadas com "Falta N de ouro";
  - a Preparação mostra "Caravana: N de ouro (sai no fim da partida)";
  - o grupo nasce no Vau do Riacho (zona neutra, sem mob hostil perto) e o custo da fuga no HUD já começa maior que no início do bioma;
  - o ouro do save só muda no fim: o Resumo mostra "Caravana −N de ouro";
  - (fechar a aba no meio da partida e abrir de novo: aparece o aviso da partida descartada, e o ouro continua o mesmo de antes);
  - o minimapa já começa com o que foi descoberto antes.

**FL-05 · Fugir de um mob até ele desistir**
- Fazer: chegue perto de um lobo (o bicho cinza) até aparecer o "!" em cima dele; depois corra para longe, de volta para a esquerda.
- Deve acontecer: ele persegue; quando você sai do território dele, aparece o "?" e ele volta para casa; uns 5 s depois o HUD troca "Em combate" por "Fora de combate".

**FL-06 · Animais pacíficos (Parte 6a, 11/2026)**
- Fazer: numa zona neutra (por exemplo a Clareira da Entrada, logo depois da zona segura), ache um cervo (bicho marrom-claro com chifrinhos) ou um coelho (pequeno, orelhas compridas) e ande na direção dele. Depois ataque-o uma vez.
- Deve acontecer: ele se afasta de você sem sair da zona neutra e nunca ataca, nem atacado (foge mais longe); os aliados não atacam ele; derrotado, dá só 1 de XP.

**FL-06b · A matilha do Lobo Alfa e o território pela área (Parte 6a)**
- Fazer: na Fácil, ache um Lobo Alfa (lobo maior e mais escuro, com a juba clara) e atire nele de longe. Depois, com um lobo perseguindo, corra de volta para a Clareira da Entrada.
- Deve acontecer: atacado, o Alfa chama a matilha e os lobos em volta dele perseguem juntos; o lobo para na borda da Fácil e não entra na Clareira (ali o grupo fica a salvo).

**FL-06c · Acampamento goblin (Parte 6b)**
- Fazer: na Média, ache o acampamento (círculo de troncos com uma fogueira no meio). Passe por fora, sem chegar perto da paliçada; depois entre por uma entrada. Ataque um goblin e repare no xamã (o de cocar de penas e cajado com a pedra verde). Por fim, corra para longe.
- Deve acontecer: passando por fora, ninguém acorda e os aliados não atacam; entrando, todos os goblins perseguem juntos; o xamã cura os goblins feridos (partículas verdes e "+N"); com a IA média ou avançada, os aliados vão primeiro no xamã; longe, os goblins não saem do acampamento (só um pouco para fora da paliçada).

**FL-06d · Forte goblin e Aranha-Mãe (Parte 6c)**
- Fazer: na Difícil, perto do fim do caminho, ache o forte (muros de pedra com torres de madeira nos cantos). Chegue pelo portão oeste. Depois, na Média ou na Difícil, ache uma Aranha-Mãe (aranha grande e roxa, com uma marca vermelha nas costas) e deixe ela acertar a teia em você.
- Deve acontecer: chegando no portão, o forte inteiro acorda (inclusive os arqueiros das torres, que atiram de longe e não saem do lugar); o Orc (o grande, com machado e presas) bate forte e empurra longe. A teia prende o Líder por pouco mais de 1 s ("PRESO!", a teia aparece em cima e ele não anda nem esquiva); depois solta sozinho.

**FL-07 · Coleta com E**
- Fazer: chegue perto de um losango colorido no chão (cogumelo vermelho, erva verde, madeira marrom) e aperte **E**. Derrote um lobo e pegue o que ele deixar.
- Deve acontecer: perto do item aparece "E: pegar Cogumelo"; com E ele some do chão, aparece "+1 Cogumelo" e o "Mochila X/Y" sobe. No fim da partida, o Resumo lista os itens coletados e eles vão para a Mochila do Reino.

**FL-08 · Mochila cheia com item no chão**
- Fazer: na barra de teste, **Encher mochila**; chegue perto de um item e aperte **E**.
- Deve acontecer: aparece "Mochila cheia: não cabe ..." em vermelho; com E, o item continua no chão com o aviso "ficou no chão (some em 30 s)"; nos últimos segundos ele pisca e depois some.

**FL-09 · Enfrentar o Boss (o Ogro, Parte 6d)**
- Fazer: vá até o domínio do Boss (o fim do caminho, embaixo à direita; ou, na Caravana, o **Pouso do Caçador**, logo antes dele). Deixe o Ogro (o boneco enorme verde-acinzentado, com presas e clava) atacar; tente sair das marcas vermelhas no chão. Para ver o drop especial: **Drop especial do Boss: 100%** antes de derrotá-lo (ligue o **Invencível** se precisar).
- Deve acontecer:
  - ao entrar no domínio: a mensagem "Domínio do Boss: aqui a fuga e os perdidos custam mais", a região em vermelho no HUD e a barra grande do Boss embaixo do HUD;
  - antes de cada golpe, uma marca vermelha no chão (círculo em volta dele, faixa reta até você, ou, de longe, um círculo onde você está: a pedra que ele arremessa); quem sai da marca a tempo não leva dano;
  - derrotado: "+600 pontos", o couro do Ogro no chão e, com 100%, o Cinto do Ogro; o Resumo mostra "Boss: derrotado (+600 pontos)".

**FL-10 · O grupo atravessa a Floresta sem ninguém ficar preso**
- Fazer: com o grupo cheio (**Encher grupo**), atravesse a Floresta inteira, passando entre árvores e pedras e pelos degraus entre as regiões.
- Deve acontecer: ninguém fica preso atrás de pedra nem fora da tela. Se um aliado ficar muito para trás, ele reaparece logo fora da tela e chega correndo (você não deve ver ele sumir nem "pular").

**FL-11 · 60 FPS no pior cenário (TEST-005)**
- Fazer: no `npm run dev`, na Floresta, **Pior cenário (FPS)** e jogue 2 minutos (ligue o **Invencível** para não cair).
- Deve acontecer: o grupo de 5 fica no meio da Difícil, cercado por todos os mobs dela; o número de FPS na barra de teste fica perto de 60 no seu computador.

**FL-12 · A arena de teste só no desenvolvimento**
- Fazer: no `npm run dev`, abra o Mapa; depois, no endereço principal (`https://jogo-rpg-six.vercel.app`), abra o Mapa.
- Deve acontecer: no `npm run dev` existe o botão **Arena de teste** (a arena da Fase 1, para testar o combate); na Vercel, ele não existe.

## CT. Contas e Salão da Glória (Fase 2)

Antes: o SQL rodado e as URLs configuradas no Supabase (`documentacao/Supabase_passo_a_passo.md`, parte 2). Use um e-mail de verdade que você abra (no Gmail, `seunome+algo@gmail.com` chega na sua caixa e conta como outro e-mail). Para ser "outro navegador", use outro programa (Edge e Chrome) ou uma janela anônima (Ctrl+Shift+N): cada um guarda as coisas separado.

**CT-01 · Criar conta e confirmar o e-mail**
- Fazer:
  1. Tela inicial → **Iniciar jogo** → **Criar conta**.
  2. Preencha e-mail, senha (8 ou mais) e um apelido, e clique em **Criar conta**.
  3. Abra o e-mail (veja o spam) e clique no link.
- Deve acontecer:
  - a tela **Confirme seu e-mail** mostra o e-mail usado e tem **Reenviar e-mail**;
  - o link abre o jogo numa aba nova, no Login, com "E-mail confirmado! Agora é só entrar na conta." em verde e o botão **Continuar como seu@email**;
  - **Continuar** (ou e-mail e senha + **Entrar**) leva à narrativa e à escolha da classe; depois, o Reino mostra o seu apelido no HUD.

**CT-02 · Cadastro com problema**
- Fazer: tente criar conta com (a) um apelido que já existe, em maiúsculas diferentes; (b) senha de 5 letras; (c) e-mail sem @; (d) um e-mail que já tem conta.
- Deve acontecer: nada é criado, a mensagem em vermelho diz o que corrigir e o campo com problema fica marcado. Em (d): "Já existe uma conta com este e-mail".

**CT-03 · E-mail não confirmado**
- Fazer: crie uma conta e, sem abrir o link, tente **Entrar** com ela.
- Deve acontecer: "Este e-mail ainda não foi confirmado..." e aparece o botão **Reenviar e-mail de confirmação**, que manda outro e-mail.

**CT-04 · Senha errada**
- Fazer: **Entrar** com a senha errada.
- Deve acontecer: "E-mail ou senha errados..." e nada mais muda.

**CT-05 · Continuar como ...**
- Fazer: entre na conta, aperte **F5** (recarregar) e vá ao Login.
- Deve acontecer: o jogo volta à Tela inicial; no Login aparece **Continuar como seu@email**, que entra sem digitar a senha, com o progresso de antes.

**CT-06 · Esqueci minha senha**
- Fazer:
  1. Login → **Esqueci minha senha** → o e-mail da conta → **Enviar link**.
  2. Abra o e-mail e clique no link.
  3. Escreva a senha nova duas vezes e clique em **Salvar senha nova**.
  4. Entre com a senha nova; depois tente a antiga.
- Deve acontecer: o link abre a tela **Senha nova**; depois de salvar, o jogo volta ao Login com "Senha trocada!"; a nova funciona e a antiga não. Escrever duas senhas diferentes avisa sem trocar nada.

**CT-07 · Dois navegadores na mesma conta**
- Fazer:
  1. Entre na conta no navegador 1.
  2. No navegador 2, tente entrar na mesma conta.
  3. No navegador 1, Configurações → **Sair da conta**; tente de novo no 2.
  4. Repita, mas no passo 3 feche a aba do navegador 1 (sem sair).
- Deve acontecer:
  - no passo 2: "Conta em uso: ela está aberta em outro lugar...";
  - no passo 3: o navegador 1 volta à Tela inicial e o 2 entra na hora;
  - no passo 4: fechar a aba também libera a conta (no máximo uns segundos). Se o navegador fechar de um jeito brusco (travou, acabou a bateria), a conta libera sozinha em cerca de 3 minutos.

**CT-08 · Duas abas do mesmo navegador**
- Fazer: com a conta aberta numa aba, abra o jogo em outra aba do mesmo navegador e tente entrar (ou **Continuar como ...**).
- Deve acontecer: "O jogo já está aberto com uma conta em outra aba deste navegador...". A primeira aba continua normal.

**CT-09 · Convidado virando conta**
- Fazer:
  1. Jogue como convidado, escolha uma classe e ganhe algum ouro numa partida.
  2. Configurações → **Criar conta** (a tela avisa que o progresso vai junto) e confirme o e-mail.
  3. Entre na conta neste mesmo navegador.
- Deve acontecer: o Reino mostra a mesma classe e o mesmo ouro do convidado, com o aviso "O progresso do convidado deste navegador agora é da sua conta..."; em **Jogar como convidado** de novo, o convidado começa do zero.

**CT-10 · Conta antiga não mistura o convidado**
- Fazer: jogue como convidado com outra classe e depois entre numa conta que já tinha progresso.
- Deve acontecer: a conta continua com o progresso dela; o do convidado não entra.

**CT-11 · O progresso segue a conta**
- Fazer: entre na conta no navegador 1, jogue uma partida e saia. Entre no navegador 2 (ou em outro computador).
- Deve acontecer: o navegador 2 tem o mesmo ouro, os mesmos personagens e o mesmo XP.

**CT-12 · Sem internet**
- Fazer:
  1. Entre na conta.
  2. Desligue o Wi-Fi (ou tire o cabo).
  3. Jogue uma partida até o Resumo e volte ao Reino.
  4. Abra Configurações.
  5. Ligue a internet de novo e espere uns segundos.
  6. Saia e entre de novo; olhe **Minhas partidas**.
- Deve acontecer:
  - nada trava: a partida começa, termina e mostra o Resumo;
  - Configurações: "Sem conexão com a nuvem agora: seu progresso está guardado neste navegador...";
  - depois da volta, o progresso e a partida sobem sozinhos: em **Minhas partidas** aparece a partida jogada sem internet.

**CT-13 · Ranking sem login**
- Fazer: Tela inicial → **Salão da Glória**, sem entrar em nada. Clique em cada aba; em **Por classe**, troque a classe.
- Deve acontecer: as 6 abas carregam (a tabela, ou "Ninguém no ranking ainda"); só aparecem contas; não há **Minhas partidas** nem Conquistas; o aviso "Só jogadores com conta aparecem no ranking".

**CT-14 · Ranking e histórico com conta**
- Fazer: com conta, jogue uma partida até o Resumo e abra o **Salão da Glória**.
- Deve acontecer: em **Melhores pontuações**, a sua linha fica em destaque (fundo escuro); em **Minhas partidas**, a partida aparece com data, bioma, resultado, tempo ativo, pontuação e ouro.

**CT-15 · Histórico com mais de 20 partidas**
- Fazer: com conta, termine mais de 20 partidas (no `npm run dev`, os botões de resultado da barra de teste deixam rápido) e abra **Minhas partidas**.
- Deve acontecer: 20 por página, as mais novas primeiro; **Próxima** e **Anterior** trocam de página, e "Página 1 de 2" muda.

**CT-16 · Vercel em outra máquina**
- Fazer: no endereço da Vercel (`documentacao/Vercel_passo_a_passo.md`), noutro computador: crie uma conta, confirme o e-mail e jogue uma partida.
- Deve acontecer: o link do e-mail volta para o endereço da Vercel (não para o localhost); tudo do CT-01 ao CT-14 funciona igual.

**CT-17 · Jogo publicado sem as ferramentas de teste**
- Fazer: no endereço da Vercel, entre numa partida.
- Deve acontecer: não há painel **</> DEV**; a faixa de baixo da partida mostra só as teclas (sem o selo TESTE e sem botões).

## T. Seleção de classe, Reino e Árvores (parte 7b, TASK-071)

**T-01 · Seleção de classe**
- Fazer: com um convidado novo (painel DEV → **Apagar progresso do convidado**), chegue à Seleção de classe e clique em cada classe.
- Deve acontecer: a classe clicada fica marcada e aparecem o pentágono na cor dela, o papel e a descrição. O pentágono muda de forma de uma classe para outra (do Tanque para o Arqueiro, por exemplo). Clicar ainda não escolhe: só **Escolher Classe** confirma e leva ao Reino.

**T-02 · HUD do Reino**
- Fazer: olhe a faixa de cima do Reino antes e depois de uma partida em que ganhou ouro.
- Deve acontecer: "Convidado · Líder: Classe · Ouro: N · Missão: nenhuma", com o ouro do save. Missões chegam na Fase 4.

**T-03 · Árvores de Habilidades**
- Fazer: Reino → **Árvores de Habilidades** e clique em cada aba disponível.
- Deve acontecer: só as classes que você tem como permanente ficam ativas. Cada uma mostra o pentágono dos atributos, o nível, o XP até o próximo nível e os pontos livres.

## G. Guilda: contratos (parte 7a, TASK-079)

**G-01 · Contrato temporário**
- Fazer:
  1. Tenha pelo menos 200 de ouro (jogue uma partida com **+300 de ouro** e volte com Q).
  2. Reino → **Guilda** → **Contrato temporário** → **Contratar** numa classe.
- Deve acontecer:
  - aparece "Classe contratado (temporário).";
  - o ouro cai 200;
  - a classe sai da lista e aparece em "Contratos ativos" com "3 partidas restantes".

**G-02 · O temporário vai junto, mas não é Líder**
- Fazer: Jogar → Floresta → Início do bioma.
- Deve acontecer: a Preparação mostra "Também vão: Classe (temporário, 3 partidas)", e essa classe não aparece entre os botões de Líder. Na partida, ela está no grupo.

**G-03 · Uma partida a menos**
- Fazer: termine uma partida (qualquer resultado) e volte à Guilda.
- Deve acontecer: o contrato mostra "2 partidas restantes". Na última partida, o contrato some.

**G-04 · Contrato permanente**
- Fazer: com 1000 de ouro, **Contrato permanente** → **Contratar** numa classe.
- Deve acontecer: o personagem entra no nível 1, aparece como opção de Líder na Preparação e ganha XP. Se havia temporário da mesma classe, a linha avisa "(encerra o contrato temporário)", e o temporário some.

**G-05 · Sem ouro**
- Fazer: tente contratar sem ouro suficiente.
- Deve acontecer: aparece "Ouro insuficiente para este contrato." em vermelho, e nada muda.

## P. Pausa e "em combate" (parte 5c)

**P-01 · Pausar fora de combate**
- Fazer: longe dos mobs, aperte Esc.
- Deve acontecer: abre a Pausa (Continuar, Configurações, Como jogar, Voltar ao Reino (15 s)) e o jogo congela. Esc de novo fecha.

**P-02 · Tentar pausar em combate**
- Fazer: **Criar mob vermelho** e ande até ele até aparecer "!". Olhe o HUD e aperte Esc.
- Deve acontecer: o HUD mostra "Em combate" (vermelho). A pausa não abre, aparece "Você não pode pausar agora", e o jogo continua.

**P-03 · Configurações em combate**
- Fazer: em combate, clique em **Configurações** e depois aperte Esc.
- Deve acontecer: as Configurações abrem sem pausar, e o Esc as fecha (sem abrir a pausa).

**P-04 · Sair de combate**
- Fazer: derrote o mob (ou fuja até ele desistir) e espere 5 s sem ninguém levar ou causar dano.
- Deve acontecer: o HUD volta para "Fora de combate", e o Esc volta a pausar.

**P-05 · A pausa congela o relógio**
- Fazer:
  1. **Aliados ajudam: sim** → vira "não".
  2. **Encher grupo**, **Derrubar aliado** e anote a contagem dele.
  3. Fora de combate, pause, espere 10 s e volte.
- Deve acontecer: a contagem continua de onde parou; ela não andou durante a pausa. O tempo da partida (HUD) também não andou.

## Q. Retorno com Q (parte 5c)

**Q-01 · Q e Q de novo**
- Fazer: fora de combate, aperte Q; espere uns segundos e aperte Q de novo.
- Deve acontecer: abaixo do HUD aparece "Voltando ao Reino em 15 s · Q cancela", contando. No segundo Q, "Retorno ao Reino cancelado".

**Q-02 · Q em combate**
- Fazer: com um mob perseguindo, aperte Q.
- Deve acontecer: aparece "Em combate: não dá para voltar ao Reino agora", e nada começa.

**Q-03 · O combate interrompe o Q**
- Fazer:
  1. Fique a uns dois passos de onde um mob detecta você e aperte Q.
  2. Perto do fim da contagem, ande até o mob até aparecer "!".
- Deve acontecer: a faixa fica vermelha, "Em combate: o retorno espera (15 s)", com a mensagem "o retorno voltou a 15 s". Depois de sair de combate, a contagem volta a correr a partir de 15.

**Q-04 · Voltar ao Reino pela pausa**
- Fazer: fora de combate, Esc → **Voltar ao Reino (15 s)** e espere.
- Deve acontecer: a pausa fecha, a mesma contagem de 15 s corre com o jogo rodando e, no fim, aparece o Resumo.

## F. Fuga com F (parte 5c)

**F-01 · O custo muda com a distância**
- Fazer: olhe "Fuga (F)" no HUD e ande para a direita da arena.
- Deve acontecer: começa em 7% perto do início e sobe até 30% no canto mais longe. O ouro ao lado é quanto a fuga tiraria do ouro ganho.

**F-02 · Aviso e Esc**
- Fazer: aperte F e depois Esc.
- Deve acontecer: abre um aviso pequeno, sem escurecer a tela e sem pausar, com "Custo agora: X% do ouro ganho (Y de ouro)", o mesmo do HUD. O Esc fecha e nada acontece.

**F-03 · Fugir (F e F)**
- Fazer: aperte F e F de novo (ou clique em **Fugir (F)**).
- Deve acontecer: aparece "Fugindo com a Pedra de Retorno em 5 s", contando. Q não faz nada nesse tempo. No fim, o Resumo mostra **Retorno forçado** (em amarelo) com o motivo "Fuga com a Pedra de Retorno" e a taxa do aviso (se o Líder não se mexeu).

**F-04 · Fugir em combate**
- Fazer: com mobs batendo no grupo, F e F.
- Deve acontecer: a fuga corre normalmente, mesmo em combate.

**F-05 · O Líder cai durante a fuga**
- Fazer: **Encher grupo**, F e F, e logo **Derrubar Líder**.
- Deve acontecer: a fuga continua e termina em Retorno forçado por fuga.

**F-06 · Todos caem durante a fuga**
- Fazer: **Encher grupo**, F e F, quatro vezes **Derrubar aliado** e **Derrubar Líder**, tudo em menos de 5 s.
- Deve acontecer: Cutscene de derrota e Resumo com **Derrota**.

## R. Os 4 resultados e o Resumo (parte 5c)

**R-01 · Grande Vitória**
- Fazer:
  1. Ligue o **Invencível**.
  2. Clique 4 vezes em **+300 de ouro** e derrote um mob.
  3. Espere sair de combate, aperte Q e espere os 15 s.
- Deve acontecer:
  - Resumo com **Grande Vitória**;
  - taxa 0% e ouro recebido com +10%;
  - a pontuação final é a base mais 10%, e a base passa de 1000.

**R-02 · Vitória com um perdido**
- Fazer:
  1. **Encher grupo** e **Aliados ajudam: sim** → "não".
  2. **Derrubar aliado** e espere 30 s (ele vira perdido).
  3. **+300 de ouro**, Q e 15 s.
- Deve acontecer: **Vitória**; uma taxa entre 1% e 6% (maior quanto mais longe do início ele caiu); "Perdidos" com a classe dele.

**R-03 · Retorno forçado pelo Líder não levantado**
- Fazer:
  1. **Encher grupo**, **Aliados ajudam: sim** → "não" e **+300 de ouro**.
  2. **Derrubar Líder** e espere 30 s.
- Deve acontecer: **Retorno forçado** com o motivo "Líder não levantado em 30 s". O Líder aparece em "Perdidos" e paga a taxa pela distância de onde caiu, somada à dos outros perdidos.

**R-04 · Derrota só com o Líder**
- Fazer: numa partida sem encher o grupo (com um personagem só no save), **Derrubar Líder**.
- Deve acontecer: Cutscene de derrota e Resumo com **Derrota**; a taxa é de pelo menos 10% (todos desmaiam, pela posição do Líder).

**R-05 · Derrota com o grupo inteiro**
- Fazer: **Encher grupo**, quatro vezes **Derrubar aliado** e **Derrubar Líder**.
- Deve acontecer: **Derrota**. A taxa é única, pela posição do Líder; os caídos não somam.

**R-06 · O Resumo completo e "Jogar novamente"**
- Fazer: em qualquer Resumo, confira as linhas e clique em **Jogar novamente**.
- Deve acontecer:
  - o Resumo mostra motivo, bioma, ouro ganho, taxa (% e moedas), ouro recebido, pontuação (final e base), monstros, itens, tempo total, tempo ativo, perdidos e o XP de cada personagem;
  - "Jogar novamente" volta ao Mapa sem recarregar a página.

**R-07 · O save recebeu**
- Fazer: anote o ouro do Reino (HUD do Reino) antes de uma partida e veja de novo depois do Resumo.
- Deve acontecer: o ouro subiu exatamente o "Ouro recebido" do Resumo.

**R-08 · Botões de resultado da barra**
- Fazer: numa partida com algum ouro ganho, clique num dos 4 botões (Grande Vitória, Vitória, Retorno forçado, Derrota).
- Deve acontecer: a partida acaba com aquele resultado, os números reais dela e "(botão de teste)" no motivo.

## X. XP, nível e IA mudando (parte 5c)

**X-01 · Monstro dá XP e ouro**
- Fazer: derrote um mob vermelho.
- Deve acontecer: aparece "+12 ouro" amarelo em cima dele; o HUD soma o ouro, e os pontos sobem. No Resumo, o XP aparece para os personagens do save. Quem entrou pelo "Encher grupo" não recebe.

**X-02 · Subir de nível com mobs**
- Fazer: com um personagem só, derrote 5 mobs vermelhos (20 XP cada; o nível 2 pede 100).
- Deve acontecer: aparece "Classe subiu para o nível 2! (vale na próxima partida)" e "NÍVEL 2!" em cima dele. No Resumo, "+100 · subiu para o nível 2!".

**X-03 · A IA muda na partida seguinte (29 → 30)**
- Fazer:
  1. Fora da partida, painel DEV → **Personagens do save** → **Contratar todas as classes**.
  2. No Guerreiro, deixe o nível em 29: **+10**, **+10** e oito vezes **+1**. Depois clique em **Quase subir**.
  3. Comece uma partida e veja a IA do Guerreiro no HUD.
  4. Derrote um mob.
  5. Termine com Q e clique em **Jogar novamente**.
- Deve acontecer:
  - no começo, o HUD mostra "IA básica" no Guerreiro;
  - depois do mob, aparece "Guerreiro subiu para o nível 30!", mas ele continua na básica nesta partida;
  - na partida seguinte, o HUD mostra "IA média".

**X-04 · De 69 para 70 com o botão "Subir nível"**
- Fazer:
  1. Fora da partida, deixe o Guerreiro em 69.
  2. Na partida, clique em **Subir nível**.
  3. Termine e comece outra partida.
- Deve acontecer: aparece "Guerreiro subiu para o nível 70!", e na partida seguinte ele está na "IA avançada".

**X-05 · O painel DEV não mexe no save durante a partida**
- Fazer: durante a partida, abra "Personagens do save".
- Deve acontecer: os botões ficam apagados, com "Só fora da partida".

## K. Momento de foco (parte 5c)

**K-01 · Testar foco**
- Fazer: clique em **Testar foco**.
- Deve acontecer:
  - o seletor vira "IA: avançada", o grupo enche, o Invencível liga, o Líder fica com 25% da vida e aparecem 3 mobs;
  - o HUD mostra "Foco!" e a barra mostra "Foco: X erros em Y decisões", quase sempre com 0 ou 1 erro.

  A vida do Líder fica presa em 25% por 20 s, e o foco acaba uns 8 s depois disso.

**K-02 · Foco com alguém caído**
- Fazer: com "IA: avançada", **Derrubar aliado**.
- Deve acontecer: "Foco!" enquanto ele estiver caído e por mais 8 s.

**K-03 · Sem foco na IA básica**
- Fazer: com "IA: básica", **Derrubar aliado**.
- Deve acontecer: não aparece "Foco!" (o foco é só da avançada).

## M. Tecla M e Configurações (parte 5c)

> Desde a Parte 16 (28/11) a tecla M não é mais o mudo: M-01 e M-03 valem com o botão "Som" do HUD (ver TN-04).

**M-01 · Mudo na partida**
- Fazer: aperte M (também em combate) e abra as Configurações.
- Deve acontecer: o HUD troca "Som (M)" por "Mudo (M)", e as Configurações mostram "Mudo (tecla M): sim". M de novo desliga.

**M-02 · O mudo fica salvo**
- Fazer: ligue o mudo e recarregue a página (F5).
- Deve acontecer: continua mudo. A Música e o Som continuam como estavam.

**M-03 · M digitando**
- Fazer: na tela de Login, digite um e-mail com "m".
- Deve acontecer: o "m" aparece no campo, e o mudo não muda.

## C2. Crítico (parte 5c)

**CR-01 · Crítico**
- Fazer: com o Arqueiro como Líder (16% de chance), ataque o boneco várias vezes.
- Deve acontecer: de vez em quando, aparece "CRÍTICO 27" amarelo e maior (dano 1,5×), e abaixo do HUD aparece "Crítico! 27 de dano". Os críticos dos aliados mostram só o número amarelo.

## S. Salvamento no meio da partida (RF12)

**S-01 · Recarregar no meio não dá ganho**
- Fazer:
  1. Anote o ouro do Reino.
  2. Comece uma partida, clique em **+300 de ouro** e derrote um mob.
  3. Aperte F5 e entre de novo como convidado.
- Deve acontecer: o aviso de que a última partida foi descartada. O ouro, o XP e as partidas jogadas estão iguais a antes dela.

## H. HUD em telas diferentes (parte 5c)

**H-01 · 1366×768**
- Fazer: numa tela (ou janela) de 1366×768, com o grupo cheio, um perdido e o Líder caído.
- Deve acontecer: nada do HUD passa da faixa de cima, nem fica embaixo do botão Configurações. O quadro "Minimapa / Região: —" fica reservado (vazio até a etapa 6).

**H-02 · Janela menor**
- Fazer: diminua a janela do navegador.
- Deve acontecer: o jogo encolhe junto (16:9), o HUD continua cabendo, e a mira continua certa.
`r`nARTE-32-R4: abrir previa-8x.png da rodada 4; comparar olhos do Mago/Tanque, visor T, cabelo e cajado do Sacerdote, arco inclinado. Confirmar roupa inferior do Sacerdote e Tanque preservados. Aprovação estética é do Pablo.

ARTE-32-R5: abrir a prévia da rodada 5 e conferir a leve virada do visor do cavaleiro, continuidade da roupa/cabeça do Sacerdote e cajado dourado junto à mão, arco próximo da mão do Arqueiro. Mago e Tanque devem permanecer idênticos à rodada 4 aprovada.

ARTE-16: abrir previa-16x.png da versão de 15/11. Conferir cabeça/tronco, braços, separação dos pés e equipamentos das cinco classes. Avaliar também os PNGs individuais no tamanho nativo; esta variante não substitui automaticamente os desenhos 32 × 32.

ARTE-16-R2: conferir previa-4x.png e previa-16x.png na rodada 2: rosto e classe reconhecíveis na menor, contornos e separação dos pés na maior. Conferir chapéu, elmo/espada, emblema do escudo, capuz/cajado e arco sem corda.

ARTE-COMANDOS-64: importar um bloco pixel-matrix por vez no Ateliê e comparar com a prévia. Conferir pé, máscara, capuz/cajado, contornos e rosto intacto do Mago. Importação na interface ainda não executada pelo agente.

## DV. Opções de desenvolvedor (Parte 1, 11/2026; só no npm run dev)

**DV-01 · Super velocidade**
- Fazer: no `npm run dev`, entre na Floresta e clique em "Super velocidade" na barra de teste (1× → 3× → 6× → 1×); ande com WASD.
- Deve acontecer: o grupo inteiro anda 3 e 6 vezes mais rápido; de volta a 1×, normal. Ninguém atravessa árvore ou pedra.

**DV-02 · Teletransporte**
- Fazer: clique num ponto do minimapa; depois segure T e clique num ponto do mapa.
- Deve acontecer: o Líder e o grupo vão para o lugar livre mais perto do ponto, com a câmera junto; com o T, o clique não ataca.

**DV-03 · Nada disso no site**
- Fazer: abra https://jogo-rpg-six.vercel.app e entre numa partida.
- Deve acontecer: não há barra de teste, nem "Super velocidade"; clicar no minimapa e T + clique não fazem nada.

## BO. Bonecos de quadradinho (Parte 2, 11/2026)

**BO-01 · As 5 classes**
- Fazer: entre na arena de teste (ou na Floresta) e use "Encher grupo".
- Deve acontecer: cada classe é um boneco com cabeça grande, corpo, a saia na cor da classe, duas pernas e dois braços; Guerreiro com espada e elmo, Mago com chapéu e cajado, Tanque com escudo, Sacerdote com capuz e cetro com orbe, Arqueiro com capuz verde e arco. Parados, respiram de leve.

**BO-02 · Andar, atacar e cair**
- Fazer: ande, ataque com cada classe (troque pela barra de teste) e use "Derrubar aliado".
- Deve acontecer: andando, as pernas alternam e o braço livre balança; a espada varre, o cajado e o cetro inclinam, o escudo empurra, a corda do arco estica com a carga; caído, o boneco tomba, escurece e fecha os olhos.

**BO-03 · Tanque e Arqueiro seguindo a mira**
- Fazer: com o Tanque e depois o Arqueiro de Líder, gire o mouse em volta dele.
- Deve acontecer: o braço e a arma seguem a mira; mirando para cima, a arma vai para trás do corpo; para baixo, para a frente; o corpo vira de lado perto da vertical, sem piscar.

## BA. Atributos no combate e simulador (Parte 3, 11/2026)

**BA-01 · Atributo mudando o dano**
- Fazer: no `npm run dev`, suba o nível de um Guerreiro pelo painel DEV e ponha pontos em Força nas Árvores de Habilidades; jogue na arena.
- Deve acontecer: o número de dano da espada sobe (com a Força inicial, 25 como antes).

**BA-02 · Sacerdote machuca e cercado é perigoso**
- Fazer: jogue de Sacerdote perto de mobs; depois deixe 3 lobos cercarem o Líder.
- Deve acontecer: a aura cura o grupo e tira um pouco de vida dos mobs dentro dela; cercado, cada lobo acerta (a imunidade é só contra o mesmo lobo).

**BA-03 · Simulador**
- Fazer: em `programacao/`, rode `npm run simular -- --nivel 5 --regiao media --classes guerreiro,mago` e `npm run simular -- --tabela`.
- Deve acontecer: aparecem o resultado da luta, quem cai e quando, o dano dado e recebido, quantos mobs dá para enfrentar, o XP e o ouro por minuto e se fugir resolve.

## AD. Administração (Parte 15, 11/2026; depois do SQL 006)

**AD-01 · Conta comum não vê nada**
- Fazer: entre com a TesteB no site e digite /admin e /dev no endereço.
- Deve acontecer: entra direto no Reino, sem a escolha de modo e sem o botão "Administração"; os endereços abrem a Tela inicial, sem aviso.

**AD-02 · Escolher o modo**
- Fazer: entre com a conta do dono (Pitufo).
- Deve acontecer: aparece "Jogar normalmente" ou "Entrar como dev". Jogando normalmente, é o jogo de todo mundo; como dev, o selo "MODO DEV · teste" aparece no alto e o Reino ganha o botão "⚙ Administração".

**AD-03 · O modo dev não conta**
- Fazer: como dev, use "+300 de ouro", jogue uma partida e saia do modo dev pelas Configurações.
- Deve acontecer: o ouro e a partida do modo dev somem; volta o progresso de verdade; o ranking não mudou.

**AD-04 · Painel e Jogadores**
- Fazer: abra a Administração; no Painel, veja os números; em Jogadores, busque "TesteC", corrija o ouro com um motivo.
- Deve acontecer: antes de confirmar aparece o antes → depois; sem motivo, o botão fica desativado dizendo o motivo; a correção aparece na Equipe, no registro.

**AD-05 · Suspender e banir**
- Fazer: suspenda a TesteC por 1 dia; tente entrar com ela; desfaça.
- Deve acontecer: a TesteC vê o motivo e o prazo e não entra; desfeito, entra de novo. Tentar punir o dono não é possível.

**AD-06 · Equipe (só o dono)**
- Fazer: como dono, mude o título de um ADM; entre como ADM e tente o mesmo.
- Deve acontecer: o título novo aparece no ranking com a marca ADM; para o ADM, os botões ficam desativados com o motivo.

**AD-07 · Balanceamento**
- Fazer: mude a vida do lobo e veja as metas; publique; recarregue o jogo com outra conta; volte à versão anterior.
- Deve acontecer: as metas ficam verdes ou vermelhas na hora; depois de publicar, o jogo de todos usa o número novo; voltando, usa o antigo.

**AD-08 · Criação e Pendências**
- Fazer: na Criação, abra o Ateliê, desenhe e baixe o PNG; crie um item com esse PNG e o efeito "cura"; na Pendências, aprove.
- Deve acontecer: o item aparece no Mercado; "Mandar para o Claude" deixa a criação pronta para o `npm run pendencias`.

**AD-09 · Código de 6 dígitos**
- Fazer: na Administração, aba Equipe, "Ligar o código de 6 dígitos" (leia o QR com o Google Authenticator e confirme com o primeiro código); saia e entre como dev.
- Deve acontecer: a Administração só abre depois do código; código errado diz que está errado.

## TN. Teclas e telas novas (Parte 16, 11/2026)

**TN-01 · Tab abre o mapa grande**
- Fazer: na Floresta, aperte Tab; gire a roda do mouse, use + e −, arraste; aperte Tab de novo.
- Deve acontecer: abre o mapa inteiro centrado em "você está aqui", com zoom e arrastar; a partida não pausa; Tab fecha.

**TN-02 · A mochila nas aspas ou no I**
- Fazer: aperte a tecla das aspas (em cima do Tab) e depois I.
- Deve acontecer: as duas abrem e fecham a mochila da partida; Tab não abre mais a mochila.

**TN-03 · As setas andam**
- Fazer: ande com as setas e depois com W A S D.
- Deve acontecer: as duas andam igual.

**TN-04 · O mudo**
- Fazer: aperte M; depois clique em "🔊 Som" no HUD; abra as Configurações.
- Deve acontecer: M não faz nada; o botão troca para "🔇 Mudo" e as Configurações mostram o mudo ligado.

**TN-05 · Salão da Glória**
- Fazer: abra o Salão da Glória com poucos jogadores e depois as Conquistas.
- Deve acontecer: o pódio mostra os 3 primeiros (ou "lugar vago"); a sua linha fica destacada; as Conquistas são cartões com ícone, progresso e a data das concluídas.

**TN-06 · Configurações**
- Fazer: abra as Configurações, mexa nos interruptores e no volume da música.
- Deve acontecer: grupos Som, Tela, Jogo e Conta; o interruptor diz "Ligado"/"Desligado"; o volume muda o som na hora e fica salvo.

## PA. Pixel art, Floresta em leque, dia e noite e criações (Partes 18 a 21, 11/2026)

**PA-01 · A Floresta em pixel art**
- Fazer: comece uma partida na Floresta e ande pelos Campos até a primeira região.
- Deve acontecer: chão com grama e flores, água que mexe, beiras curvas (sem degraus), árvores e pedras em pixel art; os 5 heróis do Pablo mexem as mãos e os pés ao andar e cada um segura a arma da classe.

**PA-02 · Os mobs em pixel art**
- Fazer: chegue perto de um lobo, de uma aranha e de um goblin e deixe que ataquem.
- Deve acontecer: cada um anda com a sua animação, mostra o aviso antes do golpe e ataca com a animação de ataque; o cervo e o coelho fogem.

**PA-03 · O leque**
- Fazer: aperte Tab e olhe o mapa inteiro; depois ande até a beira do mapa.
- Deve acontecer: o mapa tem forma de leque, estreito na entrada e largo no fim, com o mar em volta; na beira, o penhasco não deixa passar (o Líder para, não é teletransportado).

**PA-04 · Rios e pontes**
- Fazer: ande até um rio e tente atravessar pela água; depois procure a ponte.
- Deve acontecer: a água não deixa passar; a ponte deixa; no penhasco o rio vira cachoeira.

**PA-05 · Campos seguros e Caravana**
- Fazer: fique parado nos Campos entre as regiões; depois escolha uma parada mais à frente na Caravana.
- Deve acontecer: nos Campos só há animais pacíficos; a Caravana deixa o grupo numa zona segura, longe dos mobs.

**PA-06 · A fogueira e o dia e a noite**
- Fazer: abra a Tela inicial; nas Configurações, troque o tema para escuro e depois para claro; repita no Reino, no Mapa e na partida.
- Deve acontecer: na Tela inicial, os 5 heróis em volta da fogueira, o fogo e as faíscas mexendo; escuro = noite (céu estrelado, véu escuro, luzes acesas no Reino e no Mapa, luz em volta do Líder na partida); claro = dia; troca na hora, sem recarregar.

**PA-07 · Mob criado entra sozinho (depois do SQL 008)**
- Fazer: com a conta da equipe, em "Entrar como dev" › Administração › Criação, crie um mob (corpo quadrúpede, comportamento "como o lobo", região Fácil) com um desenho do Ateliê; aprove nas Pendências; comece uma partida.
- Deve acontecer: o mob nasce na região escolhida com o desenho, anda quicando como um quadrúpede, persegue e morde com os números do formulário.

**PA-08 · NPC criado fala**
- Fazer: crie um NPC (comportamento "parado com fala") com uma descrição, aprove e comece uma partida.
- Deve acontecer: o NPC fica parado perto da entrada da Floresta e mostra a descrição num balão quando o grupo chega perto.

## PB. A Floresta do mapa do mundo, escala e armas, Caravana, desempenho e o duelo (Partes 23 a 27, 11/2026)

**PB-01 · O formato e a direção da Floresta**
- Fazer: comece uma partida no início da Floresta e aperte Tab.
- Deve acontecer: o mapa em papel tem o mesmo formato da Floresta do mapa de seleção; a cadeia de montanhas em cinza em cima à direita; o mar em volta; o "você está aqui" colado às montanhas. O interior só aparece onde o grupo passou.

**PB-02 · As montanhas são parede**
- Fazer: ande para cima e para a direita a partir do começo.
- Deve acontecer: os picos das montanhas em pixel art; o Líder para na encosta, sem atravessar e sem ser teletransportado.

**PB-03 · Rios, pontes e cachoeiras**
- Fazer: ande em diagonal para baixo e para a esquerda até um rio; procure a ponte; siga o rio até a borda.
- Deve acontecer: a água não deixa passar; a ponte (mesmo num rio torto) deixa; na borda, o rio cai em cachoeira no mar; no mar, ilhotas com árvores.

**PB-04 · O jogo mais perto (escala) e o grupo na tela**
- Fazer: encha o grupo e ande pela Floresta.
- Deve acontecer: tudo 2,4 vezes maior que antes (personagens, árvores, mobs), com os pixels nítidos; o grupo inteiro cabe na tela; o HUD não cobre o grupo; os números de dano e as barras de vida do tamanho de antes.

**PB-05 · As armas**
- Fazer: jogue de Tanque e mexa o mouse em volta dele; troque para o Arqueiro e para o Guerreiro e ataque.
- Deve acontecer: o escudo gira em volta do Tanque seguindo o mouse, na frente da mão, com uma fatia transparente na frente (o arco defendido); o arco do Arqueiro aponta para o mouse em volta do corpo (mirando para cima, fica atrás); a espada do Guerreiro desce no golpe; tudo em passos "travadinhos".

**PB-06 · A Caravana com o cocheiro**
- Fazer: com um convidado novo, abra a Floresta; leia o cocheiro; tente uma parada paga; jogue até descobrir a Clareira da Entrada e volte à Caravana.
- Deve acontecer: Seu Tobias se apresenta na primeira vez; o mapa mostra as paradas, com cadeado nas que o grupo ainda não conhece ("Você ainda não esteve lá"); depois de passar pela Clareira, ela fica liberada (com o preço); escolhida, a carroça leva o grupo pela estrada (um clique pula) e o grupo desce.

**PB-07 · Todos os mobs juntos (dev)**
- Fazer: no `npm run dev`, junte todos os mobs perto do grupo (o roteiro `npm run testar:desempenho` faz isso).
- Deve acontecer: o jogo não trava (o FPS pode cair, a tela continua respondendo); só os mais perto atacam; com o jogo lento por alguns segundos, o Modo leve liga sozinho (sem sombras, sem enfeites no chão, água parada).

**PB-08 · O duelo no teclado**
- Fazer: no Mapa, clique nas espadas cruzadas do Planalto. Jogador 1: A, D, W, S e F; Jogador 2: as setas e L. Faça dois toques para um lado, segure para trás, segure o poder e solte.
- Deve acontecer: a contagem e a luta 8-bit, de lado; o dash; a defesa segura o poder normal; o poder carregado quebra a defesa e atordoa; dois poderes que se encontram somem; quem zera a vida perde a rodada; quem ganha 2 vence, com "Jogar de novo" e "Voltar ao Mapa". Não dá XP nem ouro.

**PB-09 · O duelo no celular e de noite**
- Fazer: no celular deitado, abra o duelo com outra pessoa; depois troque o tema para escuro.
- Deve acontecer: um joystick e um botão de poder de cada lado, cada jogador com o seu; de noite, o céu estrelado e a lua.

## PC. A tela como limite, as armas espelhadas, a justa e o conversor de arte (Partes 29 a 32, 29/11)

Os PB-08 e PB-09 (o duelo) ficaram só para o código guardado: o duelo não tem mais botão no Mapa.

**PC-01 · O alcance até a borda da tela**
- Fazer: de Arqueiro, segure o clique com o mouse bem à direita até a carga encher; solte. Troque para o Mago e atire para o lado.
- Deve acontecer: a linha do alcance e a flecha param na borda da tela (para cima e para baixo podem passar um pouco); a carga pela metade vai mais perto; a bola do Mago explode no limite. Os personagens estão um pouco menores que antes; o triângulo da mira é pequeno e fino; as ervas e os itens do chão são pequenos.

**PC-02 · Os monstros não atacam de fora da tela**
- Fazer: ande devagar em direção a uma aranha ou a um goblin arqueiro.
- Deve acontecer: eles só percebem o grupo e atiram quando já aparecem na tela; fugindo para fora da tela, eles desistem (o bando chamado ainda vem correndo, mas só ataca de perto).

**PC-03 · As armas para a esquerda**
- Fazer: com o grupo cheio, ande para a esquerda e para a direita; de Tanque, gire o mouse em volta dele; de Arqueiro, mire para cima.
- Deve acontecer: para a esquerda, cada arma é o espelho da direita (a ponta da espada e a pedra do cajado para a esquerda), nunca de ponta-cabeça; o escudo gira em volta do Tanque sempre em pé (só inclina um pouco); o arco fica na frente do corpo mesmo mirando para cima; a aljava vai nas costas, na diagonal, com as penas por cima do ombro.

**PC-04 · A justa no teclado**
- Fazer: no Mapa, clique no estandarte "Justa — 2 jogadores" do Planalto; leia as teclas e clique em "Começar a justa". Jogador 1: W A S D, E e R; Jogador 2: as setas, o ponto (ataca) e a tecla depois dele (defende: ";" no ABNT2, "/" no americano); também o Ctrl e o Shift da direita e o 1 e o 2 do teclado numérico. Joguem algumas rodadas.
- Deve acontecer: a contagem 3, 2, 1; as notas caem nas 4 pistas de cada um e acertar na linha soma força (bem no meio, soma mais); "escolhido ✓" sem dizer o quê; no fim da rodada, os cavaleiros correm, se chocam e a escolha aparece; ataque contra ataque tira dos dois; defesa contra defesa não tira; o ataque mais forte quebra a defesa (com o "crec"); a cada rodada as notas caem mais rápido; quem zera a vida vence, com "Jogar de novo" e "Voltar". Não dá XP nem ouro.

**PC-05 · A justa no celular**
- Fazer: no celular deitado, abra a justa com outra pessoa; cada um toca as pistas da sua metade e o Atacar ou o Defender, ao mesmo tempo.
- Deve acontecer: os toques dos dois contam juntos; o "Voltar ao Mapa" fica no canto, longe das pistas; de noite (tema escuro), a arena com estrelas.

**PC-06 · O conversor de arte (para depois da entrega)**
- Fazer: em `programacao/`, rode `npm run converter:arte -- --testar`; depois `npm run converter:arte -- <uma imagem do ChatGPT>.png --tamanho 32 --nome teste`.
- Deve acontecer: o teste diz "tudo certo" (os dois exemplos voltam ao desenho e os 11 desenhos do Pablo saem idênticos); a imagem vira `teste.atelie.json`, `teste.png`, a prévia 8× e o lado a lado em `documentacao/arte-personagens/`, e o `.atelie.json` abre no Ateliê.

**PC-07 · O Jogador 2 ataca num notebook (Parte 33)**
- Fazer: num notebook sem Ctrl direito nem teclado numérico, abra a justa; o Jogador 2 aperta o ponto (.) durante a rodada; na rodada seguinte, a tecla depois do ponto (";" no teclado brasileiro).
- Deve acontecer: "escolhido ✓" do lado do Jogador 2; no choque, "Atacou" com o ponto e "Defendeu" com a tecla depois dele.

**PC-08 · A justa nova: N e M e o visual (Parte 39)**
- Fazer: `npm run dev`, entre como convidado, Jogar, o estandarte da justa no Planalto. Comece; o Jogador 1 aperta E e o Jogador 2 aperta N numa rodada e M na seguinte; acerte algumas notas.
- Deve acontecer: as teclas da tela de começo e o rodapé dizem "atacar N · defender M" para o Jogador 2; o número de força de cada um, grande e em pixel, em cima do cavaleiro, pula a cada acerto (branco no perfeito); na carga sobe poeira; no choque a tela treme, saem faíscas, a lança parte (ataque contra ataque) ou o escudo racha e solta pedaços (defesa quebrada) e o dano sobe em vermelho; quem perde cai do cavalo. O ponto e o ";" continuam funcionando. No tema escuro, a noite com estrelas, lua e as tochas do camarote.

**PC-09 · Passeio em rede com dois jogadores (Parte 40)**
- Fazer: `npm run dev`; abra o jogo numa janela normal e numa InPrivate (Ctrl+Shift+N). Nas duas, entre como convidado (escolha classes diferentes ou iguais) e vá em Jogar; no Mapa, "Sala em rede (protótipo)" no canto de baixo. Numa, "Abrir sala"; na outra, digite o código e "Entrar na sala". Na primeira, "Começar o passeio na Floresta"; ande com W A S D nas duas.
- Deve acontecer: o código de 5 letras aparece; os dois nomes aparecem na lista das duas janelas; os dois entram na Floresta sem mobs, cada um com o seu herói (a barra de cima diz qual); o herói do outro anda suave e para no mesmo lugar; "Sair da sala" no convidado devolve o herói dele para a IA na tela do anfitrião; "Sair da sala" no anfitrião manda o convidado de volta para a sala com o aviso "Quem abriu a sala saiu... sem perder nada". O save não muda.

**PC-10 · As janelas por cima de tudo (Parte 42)**
- Fazer: na Tela inicial, clique em "Como jogar"; depois em "Configurações". No Reino, no Mapa e na partida, abra as Configurações, o "?" (e o "Como funciona" da dica), a pausa (Esc), o mapa grande (Tab), a mochila (I) e a fuga (F). Repita no tema escuro e no celular deitado.
- Deve acontecer: a janela fica inteira por cima, com o fundo escurecido; nada da tela (o nome do jogo, a frase, "Iniciar jogo", os botões dos cantos, o HUD) aparece por cima da janela.

**PC-11 · As páginas da equipe com endereço (Parte 43)**
- Fazer: entre com a conta da equipe e "Entrar como dev"; no Reino, "⚙ Administração". Troque de aba, abra uma ideia e "Abrir no Ateliê". Use o Voltar do navegador, aperte F5 e cole `/dev/registro` na barra. Mexa no desenho do Ateliê e clique em "Voltar ao jogo". Depois, como convidado (ou numa janela InPrivate), abra `/dev`.
- Deve acontecer: a Administração é a página `/dev`, cada aba tem o seu endereço (`/dev/ideias`, `/dev/equipe`...), a ideia é `/dev/ideias/<número>` e o Ateliê ocupa a tela toda em `/dev/atelie/<número>`, com "← Voltar para a Administração" e "Voltar ao jogo". O Voltar do navegador volta para a página anterior; o F5 e o endereço colado continuam na mesma página. Com o desenho mexido, sair pergunta antes. Quem não é da equipe vê "Página não permitida" por 2 segundos e volta para o jogo; o ADM em "Jogar normalmente" vê "Entre como dev para abrir esta página". `/admin` volta para o jogo.

**PC-12 · A escolha do tipo de partida (Parte 44)**
- Fazer: no Mapa, clique na Floresta. Veja os três cartões; como convidado, sem ninguém contratado; depois contrate um NPC temporário na Guilda e volte; depois entre com uma conta.
- Deve acontecer: "Partida normal" sempre pode (os contratados ficam no Reino e o contrato não gasta); "Partida com NPCs" fica cinza com "Contrate um NPC na Guilda primeiro" até haver um contratado, e então leva ele junto (o contrato gasta uma partida); "Partida online" fica cinza com "Crie uma conta para jogar online" para o convidado e abre a Partida online para quem tem conta. Depois de normal ou com NPCs, vem a Caravana como sempre.

**PC-13 · A partida online com 2 ou 3 computadores (Parte 45)**
- Fazer: `npm run dev`; duas janelas (uma normal e uma InPrivate) ou dois computadores na mesma internet, cada um com uma conta diferente. Em cada um: Jogar → Floresta → "Partida online". Num, "Abrir partida". No outro, "Procurar partidas", escolha a partida na lista, um herói de classe livre e "Pedir para entrar". No primeiro, "Recusar"; peça de novo e "Aceitar"; "Começar". Andem, ataquem os monstros, deixem o convidado cair, voltem com Q.
- Deve acontecer: a partida aparece na lista da rede com o apelido, a Floresta, os jogadores e as classes ocupadas (bloqueadas na escolha); o pedido aparece na tela do anfitrião com o apelido e a classe; recusado, o convidado vê o motivo; aceito, aparece na lista. Na partida, cada um anda com o seu herói e vê o outro andando suave; os monstros aparecem nas duas telas e morrem nas duas; a vida do herói do convidado é a do anfitrião. No fim, cada um vê o seu Resumo (o ouro dividido entre os jogadores, o XP do herói de cada um). Se o anfitrião fechar a janela, o convidado volta com o retorno forçado, sem perder nada. A sala diz "Partida online: não vale para o ranking".

**PC-14 · Desmaiar, assistir e sair com a minha parte na partida online (Parte 47)**
- Fazer: como no PC-13, com 2 janelas (uma normal e uma InPrivate) e duas contas. Comecem a partida online; na janela do anfitrião, no `npm run dev`, o botão de derrubar da barra de teste derruba o herói (ou deixe o convidado apanhar dos monstros até cair). No convidado caído: clique em "Assistir", aperte Tab; depois "Sair com a minha parte", leia a prévia e confirme. Numa segunda partida, deixe o convidado caído por 30 s e escolha "Assistir até o fim"; depois derrube o anfitrião, clique em "Assistir" e em "Sair com a minha parte". Num celular deitado (ou no Edge com a emulação de celular), repita o desmaio e os botões.
- Deve acontecer: caído, aparece "Esperando alguém te levantar: N s", com "Assistir" e "Sair com a minha parte". "Assistir" leva a câmera para o outro jogador; Tab ou as setas trocam; "Voltar ao meu herói" volta. Ficando do lado do caído por 5 s, ele levanta e a contagem some. "Sair com a minha parte" mostra o ouro (a parte dele, já com a taxa), o XP, os itens que ele pegou e a taxa de personagem perdido; confirmando, só ele volta (Resumo: Retorno forçado) e o outro vê "Fulano saiu da partida com a parte dele". Depois de 30 s caído, aparece a janela "Você foi levado pela Pedra de Retorno"; "Assistir até o fim" mantém a partida na tela; no fim, ele recebe o Resumo. O anfitrião caído vê o aviso de que, se sair, a partida acaba para todos; saindo, todos vão para o Resumo. Os monstros piscam e dão o bote também na tela do convidado; o convidado pega itens do chão com E. A lista mostra "1/3 jogadores" e o cartão tem a etiqueta "Beta".
