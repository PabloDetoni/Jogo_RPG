# Relatório das Partes 23 a 28 (Floresta do mapa do mundo, escala e armas, Caravana, desempenho, duelo, fechamento)

Escrito para: o Pablo (o técnico) e, na seção 11, o grupo (Uener e Lucas).

## 1. Resumo

As seis partes da mensagem de 29/11 estão feitas e publicadas em https://jogo-rpg-six.vercel.app (último commit no `main`: `c5dad5d`):
- **23, a Floresta:** tem o formato do mapa do mundo, começa ao pé das montanhas e vai em diagonal até o mar. O mapa grande é um papel.
- **24, escala e armas:** o jogo ficou 2,4 vezes mais perto. O escudo e o arco giram com a mira e a espada desce no golpe.
- **25, a Caravana:** tem o cocheiro, o mapa das paradas e a viagem da carroça.
- **26, desempenho:** o jogo não trava mais com todos os monstros juntos (antes 2 FPS, agora 52 FPS).
- **27, o duelo:** dois jogadores no mesmo aparelho. É o extra "Multiplayer local" da especificação.
- **28, a documentação:** fechada, com a lista da especificação do professor item por item.

As pendências da mensagem também foram fechadas:
- **`conferir:equipe`:** o dono e o Lucas certos.
- **Administração no banco:** 48/48. A biblioteca já lista e apaga.
- **Criação aprovada de verdade:** 7/7. Ela nasceu no jogo e depois foi recusada.
- **As 3 imagens de teste de 1 px:** apagadas.

Uma coisa ficou para depois: a parte da tela da Administração deu "Conta em uso" de novo, porque a conta do dono estava aberta em outro lugar.

Página do grupo: https://claude.ai/artifact/LmJnoQih3vqgXXJPjLdQun (privada; para mostrar ao grupo, use o botão Share).

## 2. Onde o projeto está

| Etapa ou parte | Situação |
|---|---|
| Etapas 1 a 9, Fases 4.5 e 5, Partes 0 a 22 | ✔ |
| Parte 23 (Floresta recortada do mapa do mundo) | ✔ publicada |
| Parte 24 (escala e armas) | ✔ publicada |
| Parte 25 (Caravana com o cocheiro) | ✔ publicada |
| Parte 26 (modo leve e trava de desempenho) | ✔ publicada |
| Parte 27 (duelo para 2 jogadores) | ✔ publicada |
| Parte 28 (fechamento) | ✔ publicada |
| Fase 6 (entrega, 03/12) | falta passar a [lista final](../documentacao/Lista_final_da_entrega.md) com o grupo |

## 3. O que mudou

**Parte 23: a Floresta do mapa do mundo**
- **De onde veio o formato:** tirei o contorno da Floresta do próprio `MapaRPG.jpeg`, separando o verde e os penhascos do quadrante de baixo à esquerda. O desenho no mapa, com tudo marcado por cima, está em [floresta-4-recorte-no-jogo.png](../documentacao/referencias-visuais/floresta-4-recorte-no-jogo.png).
- **[floresta.js](../programacao/src/dados/mundo/floresta.js):** tudo nas coordenadas do mapa:
  - o contorno;
  - a cadeia de montanhas como parede;
  - os três rios até as três cachoeiras;
  - as regiões pela sua `floresta-3`: verdes perto das montanhas e à direita, amarelas no meio e em cima à esquerda, vermelhas e o chefe junto ao mar;
  - as zonas seguras;
  - as ilhotas.
- **Para os outros biomas:** [recorteDoBioma.js](../programacao/src/regras/recorteDoBioma.js) amplia o desenho e pode espelhá-lo. A Tundra, o Vulcânico e o Deserto usam o mesmo formato, com outro recorte.
- **O terreno:** ganhou a montanha como tipo novo (parede) e as ilhotas (mata cercada de mar). As pontes crescem quando o rio é torto (antes, numa ponte diagonal, o grupo ficava preso).
- **A floresta densa:** matas fechadas espalhadas pelos Campos dão a cara de floresta cheia, com clareiras e caminhos.
- **A arte nova** sai de [floresta23.py](../documentacao/arte-amostra/gerador/floresta23.py):
  - árvores no estilo do mapa: copas redondas, verde forte, brilho amarelado e tronco curto;
  - a mata;
  - os picos e o chão de pedra das montanhas.
- **O mapa grande e o minimapa:** viraram um papel. O formato, as montanhas e o mar aparecem sempre; o interior, só onde o grupo passou.

**Parte 24: escala e armas**
- **O zoom:** a câmera ficou 2,4 vezes mais perto. É um número escolhido para cada pixel do desenho virar exatamente 3 pixels da tela, sem pixel torto. Os números de dano e as barras de vida ficaram do tamanho de antes.
- **As armas:**
  - **o escudo do Tanque** gira em volta dele seguindo o mouse, na frente da mão, com o arco defendido transparente (os 100° da regra do escudo, que já existia);
  - **o arco** gira em volta do corpo apontando para o mouse; mirando para cima, fica atrás do corpo;
  - **a espada** desce no golpe;
  - tudo "travadinho": a mira em 16 direções e o golpe em 4 quadros.
- **Desenhos novos de uma classe:** para trocar o Arqueiro e o Sacerdote virados para a direita, basta trocar o arquivo; se as mãos mudarem de lugar, o ajuste fica em `ajustesDaClasse` ([herois.js](../programacao/src/dados/herois.js)).

**Parte 25: a Caravana com o cocheiro**
- **O cocheiro:** Seu Tobias, em pixel art com o chicote. As falas estão marcadas como PROVISÓRIAS, para o Uener revisar.
- **O mapa:** o mapa de papel com as paradas. As que o grupo ainda não conhece ficam com cadeado ("Você ainda não esteve lá"), e cada uma mostra o preço.
- **A viagem:** a carroça leva o grupo pela estrada (3 s até o início, 4 s até uma parada paga; um clique pula) e o grupo desce.
- **O botão "Itens de teste" do painel DEV:** agora também descobre o mapa, para liberar as paradas nos testes.

**Parte 26: a trava de desempenho**
- **A causa do travamento:** com todos os mobs juntos, cada um calculava o caminho de volta para casa a cada quadro. Era um cálculo enorme (milhares de pixels), e a física comparava todos os mobs entre si.
- **A solução:**
  - só os 25 mobs mais perto agem; os outros esperam a vez parados e fora da física;
  - a busca de caminho tem um limite por quadro e um alcance máximo;
  - há um teto de tiros, partículas, números e sons ao mesmo tempo;
  - o Modo leve liga sozinho também no computador e tira as sombras, os enfeites do chão e a animação da água.
- **O roteiro novo [testarDesempenho.mjs](../programacao/scripts/testarDesempenho.mjs)** junta todos os 217 mobs da Floresta num ponto e mede.

**Parte 27: o duelo**
- **Os arquivos:**
  - [duelo.js](../programacao/src/regras/duelo.js) tem as regras, com 9 testes;
  - [dados/duelo.js](../programacao/src/dados/duelo.js) tem os números, que são PROVISÓRIOS;
  - [Duelo.jsx](../programacao/src/telas/partida/Duelo.jsx) é a tela, um canvas 8-bit de lado com o placar.
- **No Mapa:** as espadas cruzadas no gramado do Planalto.

**Parte 28: o fechamento**
- **Requisitos e casos de uso:** RF73 a RF76 e o RNF17; o caso de uso UC57, com o ator "Segundo jogador"; a história HU55; a matriz.
- **Os diagramas:** de casos de uso, da Partida e da Caravana.
- **O Conceito:** a alteração 21.15, e as seções 1, 4.2, 16, 17 e 22. O multiplayer local passou de "fora do escopo" para "adotado"; o PDF tem 29 páginas.
- **Os outros documentos:** [Especificacao_do_professor.md](../documentacao/Especificacao_do_professor.md), item por item; o README com os prints novos; a lista final; o CLAUDE.md; a Arquitetura; os roteiros manuais PB-01 a PB-09.
- **Os protótipos:** refeitos no claro, no escuro e no celular, agora com o duelo e a viagem da Caravana.

## 4. Testes rodados e resultado

| Teste | Resultado |
|---|---|
| Unitários (`npm test`) | 1.164 passando (antes 1.143: o mapa recortado, as armas, o duelo, a Caravana) |
| Lint e build | ok |
| Floresta | 109/109 |
| Paredes | 6/6 (as montanhas contam como parede) |
| Desempenho (novo) | 7/7: 217 mobs juntos a 52 FPS (antes 2), 9 FPS sem travar com a CPU 4× mais lenta, 56 FPS no celular emulado |
| Reino | 88/88 (com o duelo pelo teclado) |
| Celular | 205/205 (com o duelo e a Caravana no toque) |
| Botões | 56/56 |
| Camadas | 34/34 |
| Arte | 39/39 |
| Som | 30/30 |
| Criações | 11/11 (e 7/7 com o banco) |
| Arena | 181/191: o Edge escondido roda a 13 FPS no roteiro longo e as conferências de tempo falham, como desde a Parte 14 |
| Protótipos | 62 no claro, 62 no escuro e 63 no celular, nada cortado nem pequeno (com o duelo, a viagem da Caravana e o mapa grande com a Floresta inteira) |
| Site | configuração ok (o endereço principal com o último main, `c5dad5d`), celular no site 174/174, contas no site 54/54 |

## 5. Teste visual para o Pablo

Abra https://jogo-rpg-six.vercel.app.

1. **A Floresta.**
   - Faça: Jogar › Floresta › "Começar no início" › "Começar partida". Aperte Tab.
   - Deve aparecer: o mapa em papel com o formato da Floresta do mapa do mundo, as montanhas em cinza em cima à direita, o mar em volta e você ao pé das montanhas.
   - Ande para baixo e para a esquerda: os rios, as pontes e, no fim, os penhascos e as cachoeiras sobre o mar.
2. **A escala.**
   - Deve aparecer: tudo maior, com os pixels nítidos, e o grupo inteiro na tela.
   - Jogue de Tanque e mexa o mouse em volta: o escudo gira, com a fatia transparente na frente.
   - De Arqueiro, o arco aponta para o mouse. De Guerreiro, a espada desce no golpe.
3. **A Caravana.**
   - Com um convidado novo, o cocheiro se apresenta, e as paradas pagas aparecem com cadeado.
   - "Começar no início" mostra a carroça na estrada; um clique pula.
4. **O duelo.**
   - Faça: no Mapa, clique nas espadas cruzadas do Planalto. Duas pessoas no mesmo teclado: A, D, W, S e F contra as setas e L.
   - Deve aparecer: o dash com dois toques, a defesa segurando para trás e o poder carregado segurando o F ou o L.
   - No celular deitado: um joystick e um botão de poder de cada lado.
   - No tema escuro: a noite com as estrelas.
5. **Desempenho:** não dá para ver no site. O teste de juntar todos os mobs usa o teletransporte do modo dev; o roteiro `npm run testar:desempenho` faz isso.

## 6. Decisões tomadas por conta própria

- **O zoom é 2,4** (a mensagem pedia de 2 a 2,5), para cada pixel do desenho virar 3 pixels inteiros da tela. Com 2 ou 2,5, os pixels saem tortos.
- **O tamanho da Floresta:** as posições do mapa crescem 56 vezes e as manchas 40 vezes. Da entrada ao chefe são perto de 2 a 3 minutos com os desvios, como antes.
- **A população:** subiu 1,3 vez, porque as regiões ganharam mais manchas.
- **As ilhotas:** são mata fechada cercada de mar. Assim ganham o penhasco e a espuma sozinhas, sem desenho à parte.
- **O cocheiro:** não tem menu, porque as paradas ficam sempre ao lado dele. A lista de paradas continua na tela, por isso os testes antigos da Caravana valem.
- **A viagem:** passa também no "Começar no início" (3 s), porque a carroça leva o grupo até a entrada.
- **O duelo:** não tem ataque de perto. O dash para a frente que encosta no outro machuca (7), e o poder normal tira 10 e o carregado 22. Os números são PROVISÓRIOS.
- **Não ficou pronto:** a "resolução interna menor no celular", da Parte 26. O Modo leve já tira as sombras, os enfeites e as partículas, e no celular emulado o jogo ficou a 56 FPS com todos os mobs juntos.
- **O mapa grande (Tab) abre com a Floresta inteira** (antes abria aproximado em você). "Onde estou" e a roda do mouse aproximam. Na arena de teste continua abrindo aproximado.
- **O conferidor da Floresta:** os aliados ficam longe durante a conferência do forte, porque a Provocação do Tanque aliado puxava a Torre junto.

## 7. Pendências

**Comigo:**
- Repetir o `testar:administracao -- --tela` quando a conta do dono estiver livre.

**Com você (Pablo):**
1. Deixar a conta do dono fechada por uns minutos, para eu repetir o teste da tela da Administração.
2. Passar a [lista final](../documentacao/Lista_final_da_entrega.md) com o grupo.
3. Se quiser, trocar os desenhos do Arqueiro e do Sacerdote (virados para a direita): é só substituir os arquivos em `programacao/src/assets/arte/herois`.

**Com o grupo:**
- Ver a página das Partes 23 a 28.
- O Uener revisar as falas do cocheiro (`dados/npcs.js`).

## 8. Problemas conhecidos e riscos

- **A arena (só no dev):** o roteiro longo cai para 13 FPS no Edge escondido, e as conferências de tempo falham. Não mexe no jogo publicado.
- **O mapa maior:** pesa mais no celular fraco. O Modo leve liga sozinho, e a trava de desempenho segura os mobs.
- **O duelo:** precisa de dois jogadores de verdade para sentir o equilíbrio; os números são provisórios.

## 9. Próximo passo

1. A entrega em 03/12: o grupo passa a lista final.
2. Eu corrijo o que vocês acharem no site.
3. Para depois da entrega, ficam anotados no PLANO: o Reino pela imagem antiga e a aposta de item no duelo.

## 10. Commits

| Commit | O que fez |
|---|---|
| `357f6ec` | Parte 23 |
| `afcc967` | Parte 24 |
| `d84e67d` | Parte 27 |
| `32df1fd` | Parte 26 |
| `1d087ee` | Parte 25 |
| `608aa17` e os seguintes | Parte 28 (documentação, protótipos, README e este relatório) |

## 11. Para o grupo (Uener e Lucas)

**O que mudou no jogo:**
- **A Floresta tem o formato do mapa do mundo.** O grupo começa ao pé das montanhas que separam a Floresta do Reino e vai descendo até o mar. Fica mais difícil quanto mais perto do mar, e o chefe está lá no fundo. O mapa (Tab) é como um papel: o formato aparece todo, e o resto aparece onde o grupo passou.
- **O jogo ficou mais perto.** Os personagens estão maiores na tela, e as armas se mexem melhor: o escudo do Tanque gira para defender, o arco aponta para o mouse e a espada desce no golpe.
- **A Caravana tem um cocheiro**, o Seu Tobias, que explica as regras. Ele só leva aonde o grupo já foi, e a carroça aparece andando na estrada.
- **O jogo não trava mais com muitos monstros juntos**, nem em computador ou celular fraco.
- **Há um duelo para 2 jogadores no mesmo aparelho** (as espadas no Planalto). É o "multiplayer local" que a especificação pedia como extra.

**A especificação do professor, item por item:** o documento "A especificação do professor" diz onde cada item está no jogo e como conferir, inclusive os extras e o celular.

**O que vocês precisam fazer:**
1. Ver a página (o Pablo compartilha): https://claude.ai/artifact/LmJnoQih3vqgXXJPjLdQun.
2. Uener: revisar as falas do cocheiro (estão marcadas como provisórias).
3. Antes de 03/12, passar juntos a lista "O que conferir antes de entregar".
