# Balanceamento: valores e limites

> Este arquivo é **gerado pelo código**: não edite à mão. Para mudar um valor, edite `programacao/src/dados/balanceamento.js` (ou `classes.js` e `taxas.js`) e rode `npm run balanceamento` dentro de `programacao`. Depois rode `npm test`: os testes de limite avisam se algum número ficou absurdo.
>
> **Provisório** = valor de balanceamento ainda a decidir (Conceito §19). **Documentação** = vem do Conceito e dos requisitos.

## Resumo dos limites

| O quê | Valor | Origem |
| --- | --- | --- |
| Nível máximo | 100 | Documentação (RF55) |
| XP para subir do nível 1 ao 2 | 100 | Provisório |
| XP para subir do nível 99 ao 100 | 9.900 | Provisório |
| XP total do nível 1 ao 100 | 495.000 | Provisório |
| Maior valor de um atributo | 100 | Provisório |
| Pontos de atributo ganhos até o nível 100 | 297 | Provisório |
| Atributos de um personagem no nível 100 | 50 iniciais + 297 ganhos, de 500 possíveis | Provisório |
| Maior taxa possível | 55% | Documentação (§12.2) |
| Mochila do grupo com as 5 classes no nível 1 | 96 | Provisório |
| Maior mochila possível (5 personagens com Força no máximo) | 1.000 | Provisório |
| Pontuação base para a Grande Vitória | acima de 1.000 | Provisório |
| Bônus da Grande Vitória | +10% no ouro e na pontuação | Documentação (RF47) |
| Contrato temporário / permanente | 200 / 1.000 de ouro | Provisório |

## XP e níveis

XP para passar do nível n para o n + 1 = **100 × n ^ 1** (provisório). A cada nível o personagem ganha **3 pontos de atributo** e **1 de habilidade**. O XP guardado é o que ele juntou dentro do nível atual; no nível 100, o XP a mais é descartado. XP nunca é taxado (RF50).

| Nível | XP para subir ao próximo | XP total para chegar a este nível |
| --- | --- | --- |
| 1 | 100 | 0 |
| 2 | 200 | 100 |
| 3 | 300 | 300 |
| 4 | 400 | 600 |
| 5 | 500 | 1.000 |
| 10 | 1.000 | 4.500 |
| 20 | 2.000 | 19.000 |
| 30 | 3.000 | 43.500 |
| 40 | 4.000 | 78.000 |
| 50 | 5.000 | 122.500 |
| 60 | 6.000 | 177.000 |
| 70 | 7.000 | 241.500 |
| 80 | 8.000 | 316.000 |
| 90 | 9.000 | 400.500 |
| 99 | 9.900 | 485.100 |
| 100 | — | 495.000 |

### Quantos monstros até o nível 100

Na arena de teste (5c), o mob vermelho dá **20 XP** e o atirador **25 XP** (provisório); os monstros de verdade vêm com a Floresta (TASK-012). A tabela mostra quantos monstros são precisos para ir do nível 1 ao 100, para cada valor possível de XP por monstro. No grupo, o XP de cada monstro é dividido entre os permanentes de pé (RF50): com 5 personagens, cada um recebe um quinto.

| XP por monstro | Monstros (personagem sozinho) | Monstros (grupo de 5, todos chegam ao 100 juntos) |
| --- | --- | --- |
| 10 | 49.500 | 247.500 |
| 25 | 19.800 | 99.000 |
| 50 | 9.900 | 49.500 |
| 100 | 4.950 | 24.750 |
| 250 | 1.980 | 9.900 |
| 500 | 990 | 4.950 |

### Ideia em aberto: limitar o XP por monstro

Anotada em 05/10/2026 para decidir depois: limitar quanto XP dá para ganhar com cada monstro, para o jogador precisar enfrentar todo tipo de monstro. Caminhos possíveis:

- teto de XP por tipo de monstro em cada partida;
- XP que diminui quanto mais vezes o mesmo tipo é derrotado;
- XP que depende da diferença de nível entre o monstro e o grupo.

## Atributos

Maior valor de cada atributo: **100** (provisório). Cada nível dá 3 pontos; do nível 1 ao 100 são **297 pontos**. Cada classe começa com 50 pontos, então um personagem no nível 100 tem até 347 pontos espalhados pelos 5 atributos, de 500 possíveis: dá para levar uns **3 atributos ao máximo**, não todos.

### Atributos iniciais (provisório)

| Classe | Vitalidade | Força | Sabedoria | Inteligência | Agilidade | Soma |
| --- | --- | --- | --- | --- | --- | --- |
| Guerreiro | 12 | 14 | 6 | 5 | 13 | 50 |
| Mago | 8 | 4 | 12 | 18 | 8 | 50 |
| Tanque | 18 | 15 | 6 | 4 | 7 | 50 |
| Sacerdote | 8 | 5 | 18 | 12 | 7 | 50 |
| Arqueiro | 6 | 10 | 6 | 6 | 22 | 50 |

### Quanto um atributo alto vale

O efeito de um atributo (dano, vida, mana...) segue a curva **efeito = 100 × (valor ÷ 100) ^ expoente**. Com expoente 1, o atributo 100 vale o dobro do 50. Com expoente maior, os valores altos valem cada vez mais. O expoente escolhido está marcado como atual (provisório); o combate usa a curva a partir da etapa 5.

| Valor do atributo | expoente 1 | expoente 1,25 | expoente 1,5 (atual) | expoente 2 |
| --- | --- | --- | --- | --- |
| 10 | 10,0 | 5,6 | 3,2 | 1,0 |
| 25 | 25,0 | 17,7 | 12,5 | 6,3 |
| 50 | 50,0 | 42,0 | 35,4 | 25,0 |
| 75 | 75,0 | 69,8 | 65,0 | 56,3 |
| 100 | 100,0 | 100,0 | 100,0 | 100,0 |
| **100 vale quantas vezes o 50** | **2,00×** | **2,38×** | **2,83×** | **4,00×** |

## Taxas (documentação)

A taxa incide só sobre o **ouro ganho na partida** (RF48). Cada perdido paga pela distância em linha reta entre o ponto inicial do bioma e o lugar onde caiu: a taxa cresce em linha reta do início até a borda, e cada valor é truncado (3,5% vira 3%). Fuga e "todos desmaiam" usam uma taxa só, pela posição do Líder, no lugar das dos perdidos. No domínio de Boss somam-se +2 pontos por perdido, +7 na fuga e +15 em "todos desmaiam". Itens e XP nunca são taxados.

| Bioma | Distância até a borda (provisório) |
| --- | --- |
| Floresta | 25.648 px (do ponto inicial até o canto andável mais longe do mapa) |
| Deserto | fora do beta (1.000, sem mapa) |
| Tundra | fora do beta (1.000, sem mapa) |
| Vulcânico | fora do beta (1.000, sem mapa) |

### Sem Boss

| Situação | Início | Meio | Borda |
| --- | --- | --- | --- |
| Cada personagem perdido | 1% | 3% | 6% |
| 2 perdidos | 2% | 6% | 12% |
| 3 perdidos | 3% | 9% | 18% |
| 4 perdidos | 4% | 12% | 24% |
| Fuga | 7% | 18% | 30% |
| Todos desmaiam | 10% | 25% | 40% |

### No domínio de Boss

| Situação | Início | Meio | Borda |
| --- | --- | --- | --- |
| Cada personagem perdido | 3% | 5% | 8% |
| 2 perdidos | 6% | 10% | 16% |
| 3 perdidos | 9% | 15% | 24% |
| 4 perdidos | 12% | 20% | 32% |
| Fuga | 14% | 25% | 37% |
| Todos desmaiam | 25% | 40% | 55% |

### A taxa ao longo do caminho (sem Boss)

| Distância | Perdido | Fuga | Todos desmaiam |
| --- | --- | --- | --- |
| 0% do caminho | 1% | 7% | 10% |
| 10% do caminho | 1% | 9% | 13% |
| 20% do caminho | 2% | 11% | 16% |
| 30% do caminho | 2% | 13% | 19% |
| 40% do caminho | 3% | 16% | 22% |
| 50% do caminho | 3% | 18% | 25% |
| 60% do caminho | 4% | 20% | 28% |
| 70% do caminho | 4% | 23% | 31% |
| 80% do caminho | 5% | 25% | 34% |
| 90% do caminho | 5% | 27% | 37% |
| 100% do caminho | 6% | 30% | 40% |
| 150% do caminho (depois da borda) | 6% | 30% | 40% |

### Exemplos do Conceito, calculados pelo jogo

- Ganha 8.000 de ouro, dois personagens caem no meio, volta com Q: **Vitória**, taxa de 6% = 480 de ouro; recebe 7.520.
- O mesmo, mas foge com F no meio: **Retorno forçado**, taxa de 18% = 1.440 de ouro; recebe 6.560.

## Ouro (moedas)

- A taxa em moedas é **arredondada para baixo**, a favor do jogador. O ouro que o jogador já tinha nunca é taxado.
- Grande Vitória: taxa 0% e **+10%** no ouro (também arredondado para baixo).
- Preços do Mercado e da Forja, do pergaminho e dos contratos: provisórios (seções Guilda e Reino com dados).
- **Teto do ouro: ainda não existe.** O maior número que o jogo guarda com segurança é 9.007.199.254.740.991. Se quiser um teto (por exemplo, 999.999.999), é só decidir.

### Quanto o jogador recebe

| Ouro ganho | Taxa 0% | Taxa 6% | Taxa 18% | Taxa 25% | Taxa 55% |
| --- | --- | --- | --- | --- | --- |
| 100 | 100 | 94 | 82 | 75 | 45 |
| 1.000 | 1.000 | 940 | 820 | 750 | 450 |
| 8.000 | 8.000 | 7.520 | 6.560 | 6.000 | 3.600 |
| 50.000 | 50.000 | 47.000 | 41.000 | 37.500 | 22.500 |

## Guilda: contratos e missões

Contratos (RF29, preços provisórios). O **temporário** custa **200 de ouro**, vem no nível 5, dura **3 partidas** e não pode ser Líder. O **permanente** custa **1.000 de ouro** e cria o personagem no nível 1, que evolui normalmente; se já havia um temporário da mesma classe, ele é substituído.

- O temporário perde uma partida a cada partida terminada (RF52). Partida interrompida (aba fechada, queda) não gasta partida, porque não conta (RF12).
- Um personagem por classe: não dá para contratar uma classe que já tem permanente, nem dois temporários da mesma classe.

Missões (RF28): uma por vez. Ao entregar, o ouro vai para o jogador e o XP é dividido entre todos os permanentes (a sobra vai para o Líder); XP nunca é taxado. Missão de entregar consome os itens da Mochila do Reino. Abandonar custa **10% do ouro da recompensa** (documentação), arredondado para baixo; o ouro do jogador nunca fica negativo.

| Ouro da recompensa | 50 | 100 | 500 | 1.000 | 5.000 |
| --- | --- | --- | --- | --- | --- |
| Multa por abandonar | 5 | 10 | 50 | 100 | 500 |

## Peso (mochila da partida)

Capacidade = soma da Força de todo o grupo que vai, contando os contratados × **2** (provisório). É calculada ao começar a partida e não muda durante ela (RF33). O peso de cada item é um número inteiro por unidade; o que não cabe cai no chão. O peso dos itens ainda não existe (etapa 7).

| Grupo | Força somada | Capacidade |
| --- | --- | --- |
| Guerreiro sozinho (nível 1) | 14 | 28 |
| Mago sozinho (nível 1) | 4 | 8 |
| Tanque sozinho (nível 1) | 15 | 30 |
| Sacerdote sozinho (nível 1) | 5 | 10 |
| Arqueiro sozinho (nível 1) | 10 | 20 |
| As 5 classes juntas (nível 1) | 48 | 96 |
| 5 personagens com Força 50 | 250 | 500 |
| 5 personagens com Força 100 | 500 | 1.000 |

## Pontuação e resultado

Pontuação base = monstros × 10 + ouro ganho × 1 + recursos × 5 + bônus de Boss + segundos ativos × 1 (pesos provisórios). Pontuação final = base × (1 − taxa); na Grande Vitória, +10% (RF49).

- **Grande Vitória:** voltou com Q ou pela pausa, ninguém desmaiou na partida inteira e a base passou de 1.000 (provisório).
- **Vitória:** voltou com Q ou pela pausa nos outros casos.
- **Retorno forçado:** fugiu com F, ou o Líder não foi levantado em 30 s.
- **Derrota:** todos desmaiaram.

| Cenário | Base | Resultado | Taxa | Ouro recebido | Pontuação final |
| --- | --- | --- | --- | --- | --- |
| Partida curta: 5 monstros, 50 de ouro, 2 recursos, 60 s ativos, sem desmaio | 170 | Vitória | 0% | 50 | 170 |
| Boa partida: 50 monstros, 2.000 de ouro, 20 recursos, 600 s, sem desmaio | 3.200 | Grande Vitória | 0% | 2.200 | 3.520 |
| A mesma, mas um personagem caiu na borda | 3.200 | Vitória | 6% | 1.880 | 3.008 |
| A mesma, mas fugiu com F no meio | 3.200 | Retorno forçado | 18% | 1.640 | 2.624 |
| Exemplo do Conceito: base 5.100, todos desmaiam no meio | 5.100 | Derrota | 25% | 3.825 | 3.825 |

## Combate de teste (arena da Fase 1, provisório)

Valores da arena de teste da etapa 5 (TASK-004 e TASK-042). Servem para sentir o combate e vão mudar quando as habilidades de verdade chegarem (TASK-010). Distâncias em pixels da arena (1.600 × 900). Vida máxima = Vitalidade × **10**.

| Classe | Vida (nível 1) | Ataque de teste | Dano | Recarga | Detalhe |
| --- | --- | --- | --- | --- | --- |
| Guerreiro | 120 | Espada: varre um arco na frente | 21 | 0,4 s | arco de 120°, alcance 70 |
| Mago | 80 | Bola mágica: explode em área | 40 | 1,5 s | cresce de 6.5 a 17; explosão de raio 58 |
| Tanque | 180 | Escudo: bloqueia; o clique empurra | 9 | 0,6 s | escudo de 70 px; empurrão até 90; segura golpe de frente até 10 + 1,5 × Força de dano (Força 15: 32,5; 50: 85,0; 100: 160,0); acima, rompe e o Tanque leva o dano inteiro |
| Sacerdote | 80 | Aura: cura quem está dentro | cura 5 por pulso | 3 s | raio 150; pulso a cada 0,65 s por 3 s |
| Arqueiro | 60 | Arco que carrega: segura e solta (ver abaixo) | 30% a 100% de 62 + 1,2 × Força | 60% da carga cheia | 450 a 1.000 px/s, até 130 a 370 px |

- Andar: **220 px/s**, igual na diagonal.
- Esquiva (Espaço): avança **160 px** em 0,15 s, sem levar dano; recarga de **0,8 s**.
- Depois de levar um golpe, **0,5 s** de imunidade (RF36).
- Corpo que colide (ajustes de 14/10): um quadrado no meio do desenho, com lado de **32%** do desenho (um personagem de 40 px colide com 25,6 px); a área que recebe golpes continua do tamanho do desenho.
- Separação: cada corpo (o que colide) tem uma zona de **1 px** além do próprio tamanho; dentro dela, os dois se afastam aos poucos, até **320 px/s** quando um está em cima do outro. O Líder pesa **4** (os aliados saem da frente dele) e os inimigos, **1,5**.
- Nunca teletransportar (ajustes na partida, 14/10): quem entrou numa pedra sai pelo lado em que entrou menos, no máximo **12 px por quadro**; o maior passo de um quadro é **1.200 px/s** × o tempo do quadro + essa correção (a 60 FPS, 32,0 px). O Líder não escorrega de lado nas paredes; os aliados e os mobs seguem a parede a **70%** do passo, e o deslize até um ponto livre anda a **330 px/s**, em linha reta.
- Passar pelos aliados (ajustes na partida, 14/10): o aliado no caminho do Líder começa a sair para o lado a **60 / 90 / 130 px** do encontro (IA básica / média / avançada), a **80 / 95 / 110%** da velocidade de andar; sem **34 px** livres de nenhum lado, está encurralado e o Líder passa por dentro dele; a colisão volta quando os dois se separam por **4 px**. Na fuga e no retorno, o Líder passa por todos.
- Travamento: quem anda sozinho e, em **0,6 s**, anda menos de **25%** do que queria, escorrega para um lado, depois para o outro, dá a volta e, no nível 4, desliza em **0,15 s** até o ponto livre mais próximo. O caminho em volta das pedras usa uma grade de **20 px**.

| Inimigo | Vida | Dano | Velocidade | Persegue a | Desiste a | Recarga | Detalhe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mob vermelho | 60 | 12 | 140 px/s | 300 px | 370 px | 1,2 s | aviso de 0,5 s, bote de 120 px |
| Atirador | 40 | 8 | 110 px/s | 340 px | 370 px | 1,8 s | fica entre 200 e 300 px; tiro de 220 px/s |

Boneco de treino: **300** de vida, recupera tudo depois de **3 s** sem apanhar.

### Arco que carrega (Arqueiro; ajustes de 14/10)

Segurar o clique puxa; soltar atira. Tempo da carga cheia = 0,45 s + (1,1 s − 0,45 s) × (1 − Agilidade/100), nunca abaixo de **0,45 s**. Recarga depois de soltar: **60%** desse tempo. Puxando, anda a **55%** da velocidade. A carga parcial arredonda o dano para baixo (a cheia, para o mais perto).

| Agilidade | Carga cheia | Recarga | Força 10: dano rápido / cheio | Dano por segundo (rápido / cheio) |
| --- | --- | --- | --- | --- |
| 5 | 1,07 s | 0,64 s | 22 / 74 | 34,3 / 43,3 |
| 22 | 0,96 s | 0,57 s | 22 / 74 | 38,3 / 48,3 |
| 50 | 0,78 s | 0,47 s | 22 / 74 | 47,3 / 59,7 |
| 75 | 0,61 s | 0,37 s | 22 / 74 | 59,8 / 75,5 |
| 100 | 0,45 s | 0,27 s | 22 / 74 | 81,5 / 102,8 |

Arqueiro aliado: a avançada carrega o bastante para a distância (com **10%** de folga); a média erra até **15%** da carga para mais ou para menos; a básica, metade das vezes, carrega de 30% a 75% do que precisa e, na outra metade, segura de 0,25 s a 0,7 s além da carga cheia.

## Partida: mana, habilidades, IA e desmaio (Fase 1, parte 5b, provisório)

Mana máxima = **20 + Inteligência × 5**. Ela volta sozinha: **0,5 + Sabedoria × 0,15** por segundo. A vida não volta sozinha (RF38).

| Classe | Mana (nível 1) | Mana por segundo | Habilidade de teste (tecla 1) | Custo | Recarga | O que faz |
| --- | --- | --- | --- | --- | --- | --- |
| Guerreiro | 45 | 1,4 | Giro (provisória) | 20 | 5 s | 35 de dano em volta, raio 100 |
| Mago | 110 | 2,3 | Meteoro (provisória) | 35 | 8 s | 50 de dano, raio 130, até 370 px; cai 0,7 s depois do aviso |
| Tanque | 40 | 1,4 | Provocação (provisória) | 15 | 10 s | mobs a até 300 px vão nele por 4 s; leva 50% do dano |
| Sacerdote | 80 | 3,2 | Ressurreição (da documentação) | 60 | 180 s | levanta os caídos a até 120 px com vida cheia, 2 s imune e +20% de dano por 8 s |
| Arqueiro | 50 | 1,4 | Tiro perfurante (provisória) | 25 | 6 s | 60 de dano, 1.400 px/s, atravessa os inimigos e vai até 370 px (para em pedra) |

As teclas 2 e 3 ficam vazias até as habilidades de verdade (TASK-010). Os números da Ressurreição também são provisórios.

### IA dos aliados

- Lutam com inimigos a até **380 px** do Líder. Se o Líder passar de **420 px**, todos largam a luta e voltam até **160 px** dele.
- Tanque: fica entre o mob e o grupo; mobs a até **260 px** dele vão nele. Guerreiro: o mob mais próximo.
- Arqueiro: ataca de **220 a 320 px**. Mago: de **220 a 320 px**, mirando onde há mais mobs juntos.
- Sacerdote (regra de 08/10): cura **sempre** que alguém do grupo, ele mesmo também, não está com a vida cheia, em combate ou fora dele. Primeiro levanta os caídos (o Líder primeiro), depois cura o mais ferido; diferença de até **5 pontos** de vida conta como empate, e aí vai o Líder. Na avançada, cada inimigo mirando num ferido conta como **10 pontos** a menos de vida, e o Sacerdote cura de trás do ferido, a **55%** do raio da aura.
- Um nível não atrapalha o outro (08/10): a média desvia de quem está parado quando está a **45 px** dele; a avançada, a **140 px**, passando com **10 px** de folga. O Guerreiro avançado só fica ao lado do Tanque se o Tanque estiver a até **90 px** do lugar dele; senão, vai proteger o Líder.

### Níveis da IA dos aliados (5b.1)

A IA de cada aliado vem do nível do próprio personagem; o jogador não escolhe. A cada poucos segundos, cada aliado sorteia se erra "a decisão do momento". Ninguém chega a 0% de erro.

| Nível do personagem | IA | Chance de errar (começo → fim da faixa) |
| --- | --- | --- |
| 1 a 29 | básica | 45% → 30% |
| 30 a 69 | média | 30% → 15% |
| 70 a 100 | avançada | 15% → 5% |

- Parados: cada aliado para em qualquer ponto entre **50 e 130 px** do Líder e só volta a andar quando o Líder passa de **180 px**. Na média e na avançada, para a até **40 px** da vaga do X.
- Tremor: quem vai e volta sem sair do lugar em **0,6 s** fica quieto por **1,2 s**.
- Básica: Arqueiro a **120–180 px** e Mago a **140–200 px** (mais perto da luta). O Tanque da média ainda erra como o da básica; o Sacerdote da média fica atrás em **50%** das decisões.
- Avançada: formação de combate (Tanque a **60 px** do mob, Guerreiro ao lado, Arqueiro e Mago lado a lado a **120 px** um do outro, Sacerdote **70 px** atrás deles). Os aliados não esquivam: recuam andando do golpe avisado em **50%** das vezes.
- Momento de foco (avançada): com o Líder abaixo de **30%** da vida ou alguém caído, por **8 s** o erro cai para **2%** e o recuo sobe para **90%**.

### Desmaio e resgate

- Quem fica sem vida desmaia e tem **30 s** para ser levantado (documentação).
- Ajuda: alguém de pé, parado a até **60 px**, por **5 s** seguidos (documentação), com a **área limpa: nenhum inimigo vivo a menos de 250 px** (decidido em 06/10). Se a área sujar ou o ajudante sair, volta a zero.
- Quem é levantado pela ajuda volta com **10% da vida** (documentação) e fica frágil por **10 s**, levando **+50%** de dano.
- Sem ajuda em 30 s: vira perdido (Pedra de Retorno). Líder não levantado em 30 s: Retorno forçado. Todos caídos: Derrota na hora.

## Partida: em combate, retorno, fuga e ganhos (5c)

- **Em combate** (documentação, RF37): alguém do grupo causou ou recebeu dano nos últimos **5 s**, ou um mob hostil persegue o grupo. Bater no boneco de treino não conta. Em combate não dá para pausar (Esc mostra "Você não pode pausar agora").
- **Retorno com Q ou pela pausa** (documentação, RF45): **15 s**, só começa fora de combate; se o grupo entrar em combate, volta a 15 s e só corre fora dele. Q de novo cancela.
- **Fuga com F** (documentação, RF46): o primeiro F mostra o custo, o segundo confirma; **5 s**, mesmo em combate. Confirmada, não se cancela (decisão de 07/10).
- **Tempo ativo** (documentação, Conceito §12): só o tempo com dano nos últimos 5 s. Ser perseguido sem levar dano não conta. A pausa não conta em nenhum tempo.
- **Taxa por distância na arena** (provisório até a etapa 6): o ponto inicial do bioma é onde o Líder nasce, e a borda fica a **1.400 px** dele. Exemplo, a fuga: 7% no início, 18% no meio e 30% na borda.
- O nível ganho na partida aparece na hora ("subiu de nível"), mas só vale a partir da partida seguinte: o progresso não muda durante a partida (RF12). É também quando a IA do personagem muda.

### Monstros da arena de teste (provisório)

| Monstro | Vida | XP | Ouro |
| --- | --- | --- | --- |
| Mob vermelho | 60 | 20 | 12 |
| Atirador | 40 | 25 | 15 |

### Crítico (provisório, aprovado em 07/10)

Chance = **5% + 0,5% por ponto de Agilidade**; o golpe crítico causa **1,5×** o dano. Vale para o Líder e os aliados. Com Agilidade 100: 55%.

| Classe | Agilidade inicial | Chance de crítico no começo |
| --- | --- | --- |
| Guerreiro | 13 | 11,5% |
| Mago | 8 | 9,0% |
| Tanque | 7 | 8,5% |
| Sacerdote | 7 | 8,5% |
| Arqueiro | 22 | 16,0% |

### HUD e botões de teste

- Mensagens curtas do HUD (crítico, nível, desmaio, perdido, retorno...): ficam **2,5 s**, no máximo **3** juntas.
- Botão "+300 de ouro" (só no npm run dev): soma ao ouro ganho na partida, para chegar à Grande Vitória (pontuação base acima de 1.000) sem jogar horas.
- Botão "Testar foco": IA avançada para todos, Líder com **25%** da vida por **20 s** e **3 mobs** a 260 px.

## Mundo da Floresta (Fase 3, provisório)

Layout em `src/dados/mundo/floresta.js` (PROVISÓRIO – substituir pelo do grupo, TASK-013): mapa de **43.680 × 24.640 px**, fixo (o mesmo toda partida), com o caminho em "S": três faixas (ida, volta, ida) ligadas por curvas, da zona segura (perto do Reino) ao domínio do chefe no fim. Cada região e cada zona neutra é um polígono de bordas onduladas; as zonas neutras ficam entre as regiões (as paradas da Caravana e os animais pacíficos). Fora delas é mata fechada (parede, pela grade do terreno de 80 px). Na velocidade de um personagem do começo (~190 px/s), atravessar leva cerca de 3 minutos. Medidas da tabela: a caixa em volta de cada polígono.

| Região | Tamanho (px) | Vida dos mobs | Dano | Cura do xamã | XP | Velocidade | XP da 1ª descoberta de cada área | Mobs por partida |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Zona segura | 1.262 × 1.084 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 0 | nenhum |
| Clareira da Entrada | 1.082 × 1.008 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 10 | 3 cervo, 4 coelho |
| Vau do Riacho | 998 × 926 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 10 | 3 cervo, 4 coelho |
| Campo dos Cervos | 1.120 × 1.005 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 10 | 3 cervo, 3 coelho |
| Pouso do Caçador | 1.169 × 984 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 10 | 3 cervo, 3 coelho |
| Fácil | 20.258 × 14.695 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | no máximo 165 px/s | 30 | 20 lobo, 5 loboAlfa, 10 aranha |
| Média | 22.776 × 10.276 | ×2,2 | ×1,2 | ×1,1 | ×7,7 | no mínimo 205 px/s | 50 | 12 lobo, 16 aranha, 4 aranhaMae, 12 javali, Acampamento do Riacho (3 goblinLanceiro, 2 goblinArqueiro, 1 goblinXama), Acampamento da Pedra (4 goblinLanceiro, 3 goblinArqueiro, 1 goblinXama) |
| Difícil | 18.083 × 8.874 | ×6,5 | ×3,0 | ×1,4 | ×26,0 | no mínimo 220 px/s | 80 | 12 lobo, 16 aranha, 4 aranhaMae, 20 javali, 4 orc, Forte Goblin, em 3 partes que acordam uma de cada vez (Portão: 3 goblinLanceiro; Pátio: 2 goblinLanceiro, 2 goblinArqueiro, 1 goblinXama; Torre: 1 orc; e 4 goblinArqueiro nas torres, 2 do Portão e 2 da Torre) |
| Domínio do Boss | 2.438 × 2.522 | ×6,5 | ×3,0 | ×1,4 | ×26,0 | no mínimo 220 px/s | 120 | 4 lobo |
| Campos da Floresta | 36.960 × 22.288 | ×1,0 | ×1,0 | ×1,0 | ×1,0 | — | 10 | 18 cervo, 22 coelho |

### Mobs (TASK-012, provisório)

A ficha de cada mob na Fácil, na Média e na Difícil (Parte 8: a vida e o ouro pela força da região, o dano pelo dano da região, o XP pela força e pelo XP da região, e a velocidade presa na região). O raio de detecção é a distância em que o mob percebe o grupo; o território, até onde ele persegue (contando de onde nasceu): fora dele, desiste e volta para casa.

| Mob | Jeito | Vida (fácil / média / difícil) | Dano | XP | Velocidade (px/s) | Ouro (fácil / difícil) | Detecção | Território | Drop |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lobo | corpo a corpo | 185 / 407 / 1203 | 30 / 36 / 90 | 25 / 193 / 650 | 150 / 205 / 220 | 10 / 65 | 300 px | 650 px | peleDeLobo (60%) |
| aranha | atira de longe | 130 / 286 / 845 | 18 / 22 / 54 | 22 / 169 / 572 | 105 / 205 / 220 | 12 / 78 | 340 px | 800 px | teiaDeAranha (70%) |
| javali | corpo a corpo | 380 / 836 / 2470 | 40 / 48 / 120 | 35 / 270 / 910 | 125 / 205 / 220 | 18 / 117 | 280 px | 600 px | presaDeJavali (50%) |
| loboAlfa | corpo a corpo | 440 / 968 / 2860 | 32 / 38 / 96 | 45 / 347 / 1170 | 150 / 205 / 220 | 25 / 163 | 320 px | 700 px | peleDeLobo (100%), pelagemDoAlfa (35%) |
| goblinLanceiro | corpo a corpo | 280 / 616 / 1820 | 24 / 29 / 72 | 26 / 200 / 676 | 165 / 205 / 220 | 14 / 91 | 300 px | 900 px | orelhaDeGoblin (60%) |
| goblinArqueiro | atira de longe | 200 / 440 / 1300 | 20 / 24 / 60 | 24 / 185 / 624 | 150 / 205 / 220 | 14 / 91 | 340 px | 900 px | orelhaDeGoblin (60%) |
| goblinXama | atira de longe e cura 8 a cada 2.2 s | 360 / 792 / 2340 | 18 / 22 / 54 | 40 / 308 / 1040 | 140 / 205 / 220 | 22 / 143 | 340 px | 900 px | orelhaDeGoblin (100%), totemDoXama (30%) |
| orc | corpo a corpo | 600 / 1320 / 3900 | 45 / 54 / 135 | 90 / 693 / 2340 | 150 / 205 / 220 | 50 / 325 | 300 px | 800 px | presaDeOrc (60%), orelhaDeGoblin (50%) |
| aranhaMae | atira teia que prende por 1.3 s | 450 / 990 / 2925 | 26 / 31 / 78 | 60 / 462 / 1560 | 110 / 205 / 220 | 30 / 195 | 340 px | 800 px | teiaDeAranha (100%), sedaDaMae (35%) |
| cervo | pacífico (nunca ataca, foge) | 45 / 99 / 293 | 1 / 1 / 1 | 1 / 8 / 26 | 175 / 175 / 175 | 1 / 7 | foge a 260 px | 900 px | chifreDeCervo (40%) |
| coelho | pacífico (nunca ataca, foge) | 18 / 40 / 117 | 1 / 1 / 1 | 1 / 8 / 26 | 200 / 200 / 200 | 1 / 7 | foge a 220 px | 700 px | peDeCoelho (50%) |

### Chefe da Floresta: o Ogro (Parte 6d, provisório)

- **Ogro**: 14.000 de vida, 6000 XP, 3000 de ouro e **+600 na pontuação** (bônus de Boss, RF49). Território de 760 px no domínio dele.
- Pancada (perto): área de 200 px em volta, aviso de 1 s, 90 de dano.
- Investida (média distância): faixa de 440 × 90 px até o alvo, aviso de 1 s, 110 de dano.
- Arremesso (até 370 px): a marca de 120 px onde o alvo está, aviso de 1 s, 70 de dano.
- Um ataque a cada 2 s no máximo. Drop: couroDoOgro sempre e **8%** de chance do equipamento especial (cintoDoOgro, RF39; no npm run dev dá para forçar 100%).

### O Guardião da Floresta (fora do beta desde a Parte 5; fica no código)

- **Guardião da Floresta**: 2.400 de vida, 400 XP, 250 de ouro e **+500 na pontuação** (bônus de Boss, RF49). Território de 720 px no domínio dele.
- Pisão (perto): área de 190 px em volta, aviso de 1 s, 26 de dano.
- Investida (média distância): faixa de 440 × 80 px até o alvo, aviso de 1 s, 40 de dano.
- Espinhos (longe): leque de 5 tiros, aviso de 1 s, 12 de dano cada.
- Um ataque a cada 2 s no máximo. Drop: cascaAntiga sempre e **8%** de chance do equipamento especial (coroaDeRaizes, RF39; no npm run dev dá para forçar 100%).

### A Caravana (RF56, Partes 7 e 11, provisório)

- Preço de cada parada (Parte 11, decisão do Pablo de 26/11): perto do ouro de uma partida inteira típica na região perto dela. Partida típica (provisório): o grupo derruba **40%** dos mobs da região (os soltos, as matilhas, os acampamentos e o forte, pelo ouro das fichas de hoje) e, no domínio do chefe, o chefe inteiro. Arredondado de 5 em 5; o início é de graça; uma parada mais longe nunca custa menos que a de antes. Sai do ouro no fim da partida.
- Início do bioma (a zona segura ao pé das montanhas): **0 de ouro**.
- Clareira da Entrada (perto das regiões fáceis): **220 de ouro** (partida típica: 218 de ouro).
- Vau do Riacho (perto das regiões médias): **755 de ouro** (partida típica: 757 de ouro).
- Campo dos Cervos (perto das regiões difíceis): **3165 de ouro** (partida típica: 3.167 de ouro).
- Pouso do Caçador (perto do domínio do chefe): **3165 de ouro** (partida típica: 3.104 de ouro).

### Coleta, minimapa e outros

- Coleta com E até **80 px** do Líder. Item natural (os recursos do mapa): fica até alguém pegar e volta a cada partida. Item dropado (drop de mob e o que o jogador descarta): some **30 s** depois de cair, com um anel do tempo, piscando nos últimos **5 s**; descartado de novo, cai com o tempo novo. O que não coube na mochila fica como estava.
- Minimapa: células de **200 px**; o grupo revela tudo a até **450 px** do Líder.
- Mobs nascem a pelo menos **700 px** do início de cada região (o grupo nunca nasce com mob perto), a **140 px** uns dos outros e com **24 px** livres em volta.
- Mob que desiste volta para casa sem olhar para o grupo por **4 s**; atacado, persegue mesmo fora do território por **5 s**.
- Longe do Líder (mais de **1.500 px**), os mobs dormem (não pensam nem andam), para manter os 60 FPS.
- Aliado fora da tela e a mais de **1.100 px** do Líder (ou preso) por **3 s**: reaparece logo além da borda da tela (70 px) e entra andando.
- Árvores e pedras: uma casa a cada **300 px**, com pelo menos **90 px** livres entre dois obstáculos (sempre há passagem).

## Reino com dados (Fase 4, provisório)

Catálogo, Mercado, Forja, habilidades, missões, conquistas e minijogos, todos PROVISÓRIOS até o conteúdo do grupo (TASK-010, TASK-014, TASK-015 e TASK-016). Para trocar, mude os arquivos de `src/dados/` e rode `npm run balanceamento`.

### Catálogo de itens (TASK-070)

Quem vende (no Mercado, ou equipamento na Forja) recebe **50%** do preço, para baixo. Os testes barram troca ou receita que dê lucro (ouro infinito).

| Item | Tipo | Raridade | Peso | Preço | Venda | Função |
| --- | --- | --- | --- | --- | --- | --- |
| Cogumelo | recurso | Comum | 1 | 3 | 1 | Recurso: vende no Mercado e entra em receitas e trocas. |
| Erva medicinal | recurso | Comum | 1 | 4 | 2 | Recurso: vende no Mercado e entra em receitas e trocas. |
| Madeira | recurso | Comum | 3 | 2 | 1 | Recurso: vende no Mercado e entra em receitas e trocas. |
| Trigo | recurso | Comum | 1 | 3 | 1 | Recurso: vende no Mercado e entra em receitas e trocas. |
| Peixe | recurso | Comum | 1 | 6 | 3 | Recurso: vende no Mercado e entra em receitas e trocas. |
| Cristal | material | Raro | 1 | 40 | 20 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Pérola do lago | material | Raro | 1 | 50 | 25 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Pele de lobo | material | Comum | 2 | 8 | 4 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Teia de aranha | material | Comum | 1 | 6 | 3 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Presa de javali | material | Incomum | 2 | 15 | 7 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Chifre de cervo | material | Incomum | 3 | 18 | 9 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Pelagem do Alfa | material | Raro | 3 | 45 | 22 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Pé de coelho | material | Comum | 1 | 3 | 1 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Orelha de goblin | material | Comum | 1 | 10 | 5 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Presa de orc | material | Incomum | 2 | 28 | 14 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Seda da Aranha-Mãe | material | Raro | 1 | 50 | 25 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Totem do xamã | material | Raro | 2 | 55 | 27 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Couro do Ogro | material | Raro | 4 | 70 | 35 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Casca antiga | material | Raro | 4 | 60 | 30 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Minério de ferro | material | Comum | 3 | 12 | 6 | Material: entra nas receitas da Forja e nas trocas do Mercado. |
| Poção de vida | consumivel | Comum | 1 | 25 | 12 | Recupera 40% da vida. Não levanta quem desmaiou. Na partida: Tab, depois E (Líder) ou R (aliado). |
| Poção grande de vida | consumivel | Incomum | 2 | 60 | 30 | Recupera 75% da vida. Não levanta quem desmaiou. Na partida: Tab, depois E (Líder) ou R (aliado). |
| Poção de mana | consumivel | Comum | 1 | 30 | 15 | Recupera 50% da mana. Na partida: Tab, depois E (Líder) ou R (aliado). |
| Tônico ligeiro | consumivel | Incomum | 1 | 40 | 20 | Anda 25% mais rápido por 20 s. Na partida: Tab, depois E ou R. |
| Elixir do foco | consumivel | Incomum | 1 | 50 | 25 | Recargas 30% mais rápidas por 20 s. Na partida: Tab, depois E ou R. |
| Pergaminho de redefinição | utilitario | Raro | 1 | 300 | 150 | Devolve os pontos de atributo de um personagem (nas Árvores). Habilidades não mudam. |
| Espada curta | equipamento | Comum | 3 | 120 | 60 | Arma · Força +3 · só Guerreiro |
| Lâmina de presa | equipamento | Incomum | 3 | 260 | 130 | Arma · Força +6 · Agilidade +2 · só Guerreiro |
| Arco de caça | equipamento | Comum | 2 | 120 | 60 | Arma · Agilidade +3 · só Arqueiro |
| Arco de teia | equipamento | Incomum | 2 | 260 | 130 | Arma · Agilidade +6 · Força +2 · só Arqueiro |
| Cajado de carvalho | equipamento | Comum | 3 | 120 | 60 | Arma · Inteligência +3 · só Mago |
| Cajado de chifre | equipamento | Incomum | 3 | 260 | 130 | Arma · Inteligência +6 · Sabedoria +2 · só Mago |
| Martelo de guerra | equipamento | Comum | 5 | 120 | 60 | Arma · Força +2 · Vitalidade +1 · só Tanque |
| Cetro da aurora | equipamento | Comum | 2 | 120 | 60 | Arma · Sabedoria +3 · só Sacerdote |
| Cetro de ervas | equipamento | Incomum | 2 | 260 | 130 | Arma · Sabedoria +6 · Vitalidade +2 · só Sacerdote |
| Escudo de madeira | equipamento | Comum | 4 | 100 | 50 | Escudo · Vitalidade +2 · Defesa 3 · só Tanque |
| Escudo de casca antiga | equipamento | Raro | 5 | 420 | 210 | Escudo · Vitalidade +5 · Força +2 · Defesa 7 · só Tanque |
| Capuz de couro | equipamento | Comum | 1 | 60 | 30 | Capacete · Agilidade +1 · Defesa 1 · todas as classes |
| Colete de couro | equipamento | Comum | 3 | 90 | 45 | Peitoral · Vitalidade +2 · Defesa 2 · todas as classes |
| Calças de couro | equipamento | Comum | 2 | 70 | 35 | Calças · Agilidade +1 · Defesa 1 · todas as classes |
| Botas de couro | equipamento | Comum | 1 | 60 | 30 | Botas · Agilidade +1 · todas as classes |
| Luvas de couro | equipamento | Comum | 1 | 60 | 30 | Manoplas · Força +1 · todas as classes |
| Elmo de ferro | equipamento | Incomum | 3 | 180 | 90 | Capacete · Vitalidade +2 · Defesa 3 · todas as classes |
| Peitoral de ferro | equipamento | Incomum | 6 | 260 | 130 | Peitoral · Vitalidade +4 · Defesa 5 · todas as classes |
| Grevas de ferro | equipamento | Incomum | 4 | 200 | 100 | Calças · Vitalidade +2 · Força +1 · Defesa 3 · todas as classes |
| Botas de vento | equipamento | Incomum | 1 | 220 | 110 | Botas · Agilidade +3 · Recarga −5% · todas as classes |
| Manoplas de ferro | equipamento | Incomum | 3 | 180 | 90 | Manoplas · Força +3 · Defesa 2 · todas as classes |
| Cinto do Ogro | equipamento | Especial | 3 | 520 | 260 | Peitoral · Força +6 · Vitalidade +4 · Defesa 4 · todas as classes |
| Coroa de raízes | equipamento | Especial | 2 | 500 | 250 | Capacete · Vitalidade +6 · Sabedoria +4 · Defesa 4 · todas as classes |
| Capacete de teste | equipamento | Teste | 2 | 10 | 5 | Capacete · Vitalidade +1 · todas as classes |
| Peitoral de teste | equipamento | Teste | 4 | 10 | 5 | Peitoral · Vitalidade +2 · todas as classes |
| Calças de teste | equipamento | Teste | 3 | 10 | 5 | Calças · Agilidade +1 · todas as classes |
| Botas de teste | equipamento | Teste | 2 | 10 | 5 | Botas · Agilidade +1 · todas as classes |
| Manoplas de teste | equipamento | Teste | 2 | 10 | 5 | Manoplas · Força +1 · todas as classes |
| Espada de teste | equipamento | Teste | 3 | 10 | 5 | Arma · Força +2 · só Guerreiro |
| Escudo de teste | equipamento | Teste | 4 | 10 | 5 | Escudo · Vitalidade +2 · só Tanque |

### Mercado (TASK-074)

- Sempre à venda: Poção de vida, Poção de mana, Pergaminho de redefinição, Minério de ferro.
- Rotativas (3 de cada vez, mudam a cada **3 partidas** jogadas): Poção grande de vida, Tônico ligeiro, Elixir do foco, Pele de lobo, Teia de aranha, Presa de javali, Chifre de cervo, Erva medicinal.
- Troca: 3 Pele de lobo → 1 Presa de javali.
- Troca: 4 Teia de aranha → 1 Chifre de cervo.
- Troca: 3 Cogumelo + 3 Erva medicinal → 1 Poção de vida.
- Troca: 4 Madeira → 1 Minério de ferro.
- Troca: 5 Presa de javali → 1 Casca antiga.

### Forja (TASK-075)

À venda (o equipamento comum): Espada curta, Arco de caça, Cajado de carvalho, Martelo de guerra, Cetro da aurora, Escudo de madeira, Capuz de couro, Colete de couro, Calças de couro, Botas de couro, Luvas de couro. Na partida, cada ponto de defesa tira **2%** do dano recebido (até **50%**), e a redução de recarga das peças soma até **30%**.

| Receita | Materiais | Ouro |
| --- | --- | --- |
| Capuz de couro | 2 Pele de lobo | 15 |
| Colete de couro | 4 Pele de lobo | 25 |
| Calças de couro | 3 Pele de lobo | 20 |
| Botas de couro | 2 Pele de lobo | 15 |
| Luvas de couro | 2 Pele de lobo | 15 |
| Elmo de ferro | 3 Minério de ferro + 1 Pele de lobo | 80 |
| Peitoral de ferro | 5 Minério de ferro + 2 Pele de lobo | 120 |
| Grevas de ferro | 4 Minério de ferro + 1 Pele de lobo | 90 |
| Botas de vento | 5 Teia de aranha + 2 Pele de lobo | 100 |
| Manoplas de ferro | 3 Minério de ferro + 1 Presa de javali | 80 |
| Lâmina de presa | 3 Presa de javali + 2 Minério de ferro | 120 |
| Arco de teia | 6 Teia de aranha + 3 Madeira | 120 |
| Cajado de chifre | 2 Chifre de cervo + 3 Madeira | 120 |
| Cetro de ervas | 8 Erva medicinal + 2 Madeira | 120 |
| Escudo de casca antiga | 2 Casca antiga + 4 Madeira | 200 |

Equipamento fixo do contrato temporário (RF29): Guerreiro: Espada curta, Colete de couro; Mago: Cajado de carvalho, Colete de couro; Tanque: Martelo de guerra, Escudo de madeira, Colete de couro; Sacerdote: Cetro da aurora, Colete de couro; Arqueiro: Arco de caça, Colete de couro.

### Habilidades da árvore (TASK-077)

Cada nível custa **1 ponto** de habilidade. A cada nível acima do 1: dano e cura **+15%**, bônus de dano **+10%**, proteção **+8%**, duração **+10%** e recarga **−4%** (do valor do nível 1). No beta, 4 por classe (a raiz e a primeira de cada ramo).

| Classe | Habilidade | Tipo | Mana | Recarga (nível 1 → 5) | Efeito (nível 1 → 5) |
| --- | --- | --- | --- | --- | --- |
| Guerreiro | Giro | ativa | 20 | 5,0 s → 4,2 s | dano 35 → 56 |
| Guerreiro | Golpe pesado | ativa | 25 | 7,0 s → 5,9 s | dano 70 → 112 |
| Guerreiro | Fúria | ativa | 30 | 20,0 s → 16,8 s | +30% → +42% de dano |
| Guerreiro | Pele grossa | passiva (vida) | — | — | +4% → +20% |
| Mago | Meteoro | ativa | 35 | 8,0 s → 6,7 s | dano 50 → 80 |
| Mago | Descarga elétrica | ativa | 25 | 5,0 s → 4,2 s | dano 40 → 64 |
| Mago | Explosão de fogo | ativa | 30 | 7,0 s → 5,9 s | dano 45 → 72 |
| Mago | Mente clara | passiva (mana) | — | — | +8% → +40% |
| Tanque | Provocação | ativa | 15 | 10,0 s → 8,4 s | −50% → −66% de dano recebido |
| Tanque | Golpe de escudo | ativa | 15 | 6,0 s → 5,0 s | dano 20 → 32 |
| Tanque | Muralha | ativa | 30 | 25,0 s → 21,0 s | −30% → −40% de dano recebido |
| Tanque | Pele de ferro | passiva (defesa) | — | — | +2 defesa → +10 defesa |
| Sacerdote | Ressurreição | ativa | 60 | 180,0 s → 151,2 s | +20% → +28% de dano |
| Sacerdote | Cura em área | ativa | 30 | 8,0 s → 6,7 s | cura 30 → 48 |
| Sacerdote | Bênção da Força | ativa | 35 | 20,0 s → 16,8 s | +15% → +21% de dano |
| Sacerdote | Escudo sagrado | ativa | 40 | 24,0 s → 20,2 s | −30% → −40% de dano recebido |
| Sacerdote | Bênção da Pressa | ativa | 30 | 22,0 s → 18,5 s | levanta os caídos |
| Sacerdote | Fé | passiva (cura) | — | — | +8% → +40% |
| Arqueiro | Tiro perfurante | ativa | 25 | 6,0 s → 5,0 s | dano 60 → 96 |
| Arqueiro | Chuva de flechas | ativa | 30 | 9,0 s → 7,6 s | dano 40 → 64 |
| Arqueiro | Flecha certeira | ativa | 20 | 4,0 s → 3,4 s | dano 90 → 144 |
| Arqueiro | Olho de águia | passiva (critico) | — | — | +2% → +10% |

### Missões da Guilda (TASK-078)

| Missão | Tipo | Objetivo | Ouro | XP | Multa por abandonar |
| --- | --- | --- | --- | --- | --- |
| Caçar lobos | matar | 8 lobo | 80 | 120 | 8 |
| O alfa da matilha | matar | 1 Lobo Alfa | 120 | 160 | 12 |
| Lanças no acampamento | matar | 6 goblin lanceiro | 140 | 200 | 14 |
| O chefe do forte | matar | 1 orc | 180 | 260 | 18 |
| A mãe das aranhas | matar | 1 Aranha-Mãe | 130 | 190 | 13 |
| O xamã do acampamento | matar | 1 goblin xamã | 120 | 180 | 12 |
| Aranhas no caminho | matar | 6 aranha | 110 | 180 | 11 |
| Javalis bravos | matar | 4 javali | 150 | 240 | 15 |
| O Ogro da Floresta | matar | 1 Ogro | 400 | 600 | 40 |
| Cogumelos para poções | coletar | 6 Cogumelo | 60 | 80 | 6 |
| Lenha para o inverno | coletar | 8 Madeira | 70 | 90 | 7 |
| Peles para o curtidor | entregar | 4 Pele de lobo | 90 | 100 | 9 |
| Fios para a tecelã | entregar | 5 Teia de aranha | 80 | 100 | 8 |
| O coração da mata | explorar | Coração da Mata | 120 | 200 | 12 |
| A clareira do Guardião | explorar | Clareira do Chefe | 150 | 250 | 15 |

### Conquistas (TASK-103)

| Conquista | O que pede | Recompensa |
| --- | --- | --- |
| Primeiros passos | Jogue a primeira partida. | 20 de ouro |
| Caçador | Derrote 50 monstros. | 100 de ouro |
| Exterminador | Derrote 1.000 monstros. | 300 de ouro |
| Lenda da Floresta | Derrote 10.000 monstros. | 1.000 de ouro |
| Queda do chefe | Derrote o chefe da Floresta (o Ogro). | 200 de ouro |
| Volta triunfal | Consiga uma Grande Vitória. | 100 de ouro |
| A serviço da Guilda | Entregue 5 missões na Guilda. | 150 de ouro |
| Explorador | Descubra todas as áreas da Floresta. | 150 de ouro |
| Aventureiro | Leve um personagem ao nível 10. | 100 de ouro |
| Mestre | Leve um personagem ao nível 100. | 2.000 de ouro |
| Grupo completo | Tenha as 5 classes como personagens permanentes. | 300 de ouro |
| Cofre cheio | Tenha 2.000 de ouro de uma vez. | — |

### Minijogos do Planalto (TASK-080 e TASK-081)

Rodada de **30 s**, no máximo 60 pontos; **3 rodadas por dia** em cada minijogo, renovando à meia-noite de Brasília (ajustes de 14/10). Cada ponto dá 1 do recurso e o XP do lugar (dividido entre todos os permanentes); o raro vem com a chance de cada ponto. Não é partida (sem taxa, ranking ou histórico).

| Lugar | Como joga | Recurso | Raro (chance por ponto) | XP por ponto |
| --- | --- | --- | --- | --- |
| Fazenda | Clique nas plantas maduras (douradas) antes que murchem. | Trigo | Erva medicinal (25%) | 4 |
| Mina | Clique 3 vezes em cada pedra para quebrar. Algumas têm cristal. | Minério de ferro | Cristal (15%) | 5 |
| Lago | Quando a boia afundar, clique rápido para fisgar. Antes da hora, o peixe foge. | Peixe | Pérola do lago (10%) | 7 |

## Atributos no combate e simulador (Parte 3, 11/2026, provisório)

O dano da arma (Força: espada, escudo e Giro; Inteligência: bola mágica e Meteoro; Sabedoria: a aura) e a força da cura (Sabedoria) são multiplicados por **fator = (1 + efeito(valor) ÷ 30) ÷ (1 + efeito(valor inicial da classe) ÷ 30)**, com o efeito da curva acima. No valor inicial da classe o fator é 1: o nível 1 continua como era. O Arqueiro continua com a Força no arco (sem fator a mais). A aura do Sacerdote também tira **0 de vida por pulso** dos inimigos dentro dela. A velocidade de andar é **170 + 1,5 × Agilidade** (px/s). A imunidade depois de apanhar (500 ms) vale **só contra o mesmo atacante**.

| Atributo | Fator (referência 14, o Guerreiro) | Velocidade com essa Agilidade (px/s) |
| --- | --- | --- |
| 14 | 1,00× | 191 |
| 25 | 1,21× | 208 |
| 50 | 1,85× | 245 |
| 75 | 2,69× | 283 |
| 100 | 3,69× | 320 |

### Dano por segundo das classes no nível 1 (Parte 11, metas do Pablo de 26/11)

O ataque de clique de cada classe no nível 1, com a média do crítico (o Arqueiro com a carga cheia e +10% de chance de crítico da classe). Metas: Guerreiro e Arqueiro ~55 (o Arqueiro com mais crítico, um alvo); Mago ~28 por alvo, em área; Tanque ~15; Sacerdote ~8 (a aura).

| Classe | Dano por segundo (por alvo) | Alvos por golpe | Chance de crítico |
| --- | --- | --- | --- |
| guerreiro | 55,5 | 2 | 11,5% |
| arqueiro | 54,6 | 1 | 26,0% |
| mago | 27,9 | 3 | 9,0% |
| tanque | 15,6 | 2 | 8,5% |
| sacerdote | 0,0 | todos na aura | 8,5% |

### Simulador (npm run simular)

Modelo simplificado (sem física nem IA; detalhes em src/regras/simulador.js e src/dados/simulador.js). Bando padrão de 3 mobs da região; no Boss, ele sozinho. "Mobs sem cair": o maior bando (até 12) que o grupo vence sem ninguém cair.

| Nível | Grupo | Região | Luta padrão | Mobs sem cair | XP/min | Fugir resolve |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Guerreiro sozinho | facil | perde em 2,5 s | 1 | 95 | sim |
| 1 | Guerreiro sozinho | media | perde em 2,2 s | 0 | 0 | não |
| 1 | Guerreiro sozinho | dificil | perde em 1,0 s | 0 | 0 | não |
| 1 | Guerreiro sozinho | boss | perde em 2,4 s | 0 | 0 | sim |
| 1 | grupo de 5 | facil | vence em 3,8 s | 7 | 645 | sim |
| 1 | grupo de 5 | media | vence em 9,1 s | 3 | 2349 | não |
| 1 | grupo de 5 | dificil | perde em 6,1 s | 0 | 0 | não |
| 1 | grupo de 5 | boss | perde em 5,4 s | 0 | 0 | sim |
| 10 | Guerreiro sozinho | facil | perde em 7,0 s | 2 | 225 | sim |
| 10 | Guerreiro sozinho | media | perde em 4,8 s | 1 | 635 | não |
| 10 | Guerreiro sozinho | dificil | perde em 1,2 s | 0 | 0 | não |
| 10 | Guerreiro sozinho | boss | perde em 3,9 s | 0 | 0 | sim |
| 10 | grupo de 5 | facil | vence em 3,1 s | 12 | 1029 | sim |
| 10 | grupo de 5 | media | vence em 6,5 s | 8 | 4783 | não |
| 10 | grupo de 5 | dificil | perde em 24,6 s | 1 | 2235 | não |
| 10 | grupo de 5 | boss | perde em 14,4 s | 0 | 0 | sim |
| 30 | Guerreiro sozinho | facil | vence em 5,5 s | 6 | 568 | sim |
| 30 | Guerreiro sozinho | media | vence em 12,3 s | 3 | 2039 | sim |
| 30 | Guerreiro sozinho | dificil | perde em 3,5 s | 0 | 0 | não |
| 30 | Guerreiro sozinho | boss | perde em 6,9 s | 0 | 0 | sim |
| 30 | grupo de 5 | facil | vence em 1,9 s | 12 | 1265 | sim |
| 30 | grupo de 5 | media | vence em 3,9 s | 12 | 7618 | não |
| 30 | grupo de 5 | dificil | vence em 10,9 s | 4 | 8312 | não |
| 30 | grupo de 5 | boss | vence em 40,3 s | 0 | 0 | sim |

## Ainda sem valor (a decidir)

Valores do Conceito §19 que ainda não existem no código:

- os mobs, o Boss e o layout definitivos da Floresta (TASK-012 e TASK-013): os valores acima são provisórios;
- as habilidades de verdade (TASK-010): a árvore provisória já tem números por nível;
- o catálogo, as ofertas, as receitas, as missões, as conquistas e os minijogos do grupo (TASK-014, TASK-015 e TASK-016): os provisórios já têm todos os números acima.
