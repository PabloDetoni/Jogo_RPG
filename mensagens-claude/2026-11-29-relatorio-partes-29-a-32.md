# Relatório das Partes 29 a 32 (a tela como limite, as armas espelhadas, a justa e o conversor de arte)

Escrito para: o Pablo (a parte técnica) e, na seção 11, o grupo (Uener e Lucas).

## 1. Resumo

As quatro partes da mensagem de 29/11 (tarde) estão feitas. As três do jogo já estão no site https://jogo-rpg-six.vercel.app (no `main`: `1d01e5b`):

| Parte | O que mudou |
|---|---|
| **29, a tela é o limite** | O alcance de todo ataque à distância vai até a borda da tela (metade da largura). Os monstros enxergam e atiram só até lá. Os personagens ficaram 10% menores, a mira ficou fina e os itens do chão ficaram pequenos. |
| **30, as armas espelham** | Para a esquerda, a arma é o espelho da direita. O escudo fica sempre em pé, o arco fica na frente do corpo e a aljava vai nas costas. |
| **31, a justa** | Uma justa de ritmo para 2 jogadores ficou no lugar do duelo. O duelo continua guardado no código, sem botão. |
| **32, o conversor de arte** | `npm run converter:arte` transforma uma imagem do ChatGPT em pixel art de verdade para o Ateliê. É uma ferramenta para depois da entrega. |

Página do grupo, com os prints de antes e depois: https://claude.ai/artifact/UZSZGApwzG5MKjgFFX4t1e. Ela é privada: para o grupo abrir, use o botão Share.

## 2. Onde o projeto está

| Etapa ou parte | Situação |
|---|---|
| Etapas 1 a 9, Fases 4.5 e 5, Partes 0 a 28 | ✔ |
| Parte 29 (a tela é o limite) | ✔ publicada |
| Parte 30 (as armas espelhadas) | ✔ publicada |
| Parte 31 (a justa) | ✔ publicada |
| Parte 32 (o conversor de arte) | ✔ (ferramenta, fora do site) |
| Fase 6 (entrega, 03/12) | falta passar a lista final com o grupo |

## 3. O que mudou (os arquivos principais)

**Parte 29, a tela é o limite:**
- [balanceamento.js](programacao/src/dados/balanceamento.js):
  - `visao.larguraDoMundo` (740 px do mundo na largura da tela);
  - `ALCANCE_VISAO` (a metade, 370), que todos os alcances leem: o arco, a flecha, a bola do Mago, o Meteoro, o Tiro perfurante, os tiros e a visão dos mobs e os ataques dos chefes.
- [visao.js](programacao/src/regras/visao.js), com o teste ao lado:
  - `zoomDaVisao`: o zoom sai da largura do mundo (1600 ÷ 740 ≈ 2,16);
  - `fichaNaVisao`: a trava dos mobs, usada no `Inimigo` e no arqueiro da torre.
- [arte.js](programacao/src/dados/arte.js): a mira (`miraDoLider`), os itens do chão (`tamanhoDoItemNoChao`, `itemNoChao`) e a fogueira.

**Parte 30, as armas espelhadas:**
- [heroi.js](programacao/src/regras/heroi.js): a pose da esquerda é a da direita com a mira espelhada, e tudo é espelhado depois.
- [desenhoDoHeroi.js](programacao/src/jogo/desenhoDoHeroi.js): a arma é desenhada com escala -1 em volta da mão.
- [herois.js](programacao/src/dados/herois.js): a inclinação máxima do escudo (20°), a aljava sem girar e a espada 2,5 px mais alta.

**Parte 31, a justa:**
- [justa.js](programacao/src/regras/justa.js): as regras puras, com 14 testes.
- [justa.js](programacao/src/dados/justa.js): os números (vida 26, notas, janelas do acerto).
- [Justa.jsx](programacao/src/telas/partida/Justa.jsx): a tela em canvas 8-bit, o teclado e o toque.
- [justa.css](programacao/src/estilo/justa.css): o estilo.
- O estandarte no [Mapa.jsx](programacao/src/telas/partida/Mapa.jsx) e os três sons novos em [sons.js](programacao/src/dados/sons.js).

**Parte 32, o conversor de arte:**
- [conversorDeArte.mjs](programacao/scripts/conversorDeArte.mjs) e [converterArte.mjs](programacao/scripts/converterArte.mjs): o conversor.
- [COMO-CONVERTER.md](documentacao/arte-personagens/COMO-CONVERTER.md): o passo a passo.

**Roteiros novos:**
- [testarArmas.mjs](programacao/scripts/testarArmas.mjs) (`testar:armas`);
- [testarJusta.mjs](programacao/scripts/testarJusta.mjs) (`testar:justa`).

**Documentação:**
- os requisitos: RF74 e RF76 reescritos, RF77 novo;
- a HU55, a matriz e o diagrama de casos de uso (UC57 agora é a justa);
- o Conceito: a seção 21.16 e o PDF, agora com 30 páginas;
- o README, a especificação do professor, a lista final, a Arquitetura e o CLAUDE.md;
- os roteiros manuais PC-01 a PC-06.

## 4. Testes rodados

| Teste | Resultado |
|---|---|
| Unitários (`npm test`) | 1.191 passando (27 novos: a visão, o espelho das armas e a justa) |
| Lint e build | ok |
| `testar:armas` (novo) | 17/17 |
| `testar:justa` (novo) | 16/16 |
| Floresta | 109/109 |
| Reino | 88/88 |
| Celular | 203, sem falhas |
| Botões | 58/58 |
| Paredes | 6/6 |
| Arte | 39/39 |
| Camadas | 34/34 |
| Som | 30/30 |
| Desempenho | 7/7 |
| Criações | 11/11 |
| Arena | 185/191 (antes 181/191) |
| Conversor (`converter:arte -- --testar`) | 13/13: os dois exemplos voltam ao desenho e os 11 desenhos do Pablo saem idênticos |
| **Site:** endereço principal | com a justa no ar |
| **Site:** celular | 174/174 |
| **Site:** contas | o roteiro chega a 38/39 (ver o fim da seção); com uma conta de verdade, o fim da partida funciona |
| Contas no jogo local (o mesmo banco) | 52/52 |
| Protótipos refeitos | 63 no claro, 63 no escuro e o celular sem nada cortado nem pequeno (com a justa e a partida no tamanho novo) |

**Os roteiros que eu precisei ajustar:**
- **Floresta:** a primeira rodada deu 106/109. Três testes punham o grupo mais longe que a borda da tela: o Alfa atacado a 750 px, a entrada do acampamento longe dos goblins e a Aranha-Mãe a 350 px. Com o grupo dentro da tela, deu 109/109.
- **Arena:** o boneco, o atirador e a fila do Tiro perfurante estavam além de 370 px. Também foram ajustados.
- **Falhas da arena que sobraram:** as mesmas de tempo de sempre (o navegador escondido fica lento): o andar, a mira, a IA parada no canto e o HUD da fuga. Isso não afeta o site.

**Contas no site:**
- O roteiro trava num dos fins de partida pelo Q: a aba dele quase para (o relógio do jogo fica em 12 a 14 s), mesmo visível e com foco, sem erro no console. Às vezes é na 1ª partida, às vezes na 2ª.
- Para ver se era o jogo, joguei no site uma partida com a conta de teste C e apertei o Q. O relógio andou normal e o Resumo abriu. Como convidado também. No jogo local, com o mesmo banco, o roteiro passa 52/52.
- Então o problema é do roteiro: ele abre vários Edges escondidos ao mesmo tempo, e a aba dele fica lenta. O jogo não tem nada de errado.
- Deixei no roteiro um diagnóstico (se a aba está visível, com foco e os erros do console) para a próxima vez.

## 5. Teste visual para o Pablo (no site)

1. **O alcance:**
   - Entre na Floresta de Arqueiro, segure o clique com o mouse bem à direita até encher e solte. A linha e a flecha devem parar na borda da tela.
   - Troque para o Mago e atire. A bola deve explodir no limite.
   - Repare nos personagens um pouco menores, no triângulo da mira pequeno e nas ervas do chão pequenininhas.
2. **Os monstros:**
   - Chegue devagar perto de uma aranha. Ela só deve perceber e atirar quando já aparece na tela.
   - Fuja para fora da tela: ela desiste.
3. **As armas:**
   - Encha o grupo (no modo dev) e ande para a esquerda. Cada arma deve ser o espelho da direita: a espada aponta para a esquerda e nada fica de ponta-cabeça.
   - De Tanque, gire o mouse em volta dele. O escudo deve ficar sempre em pé.
   - De Arqueiro, mire para cima. O arco deve ficar na frente do rosto e a aljava, nas costas na diagonal.
4. **A justa:**
   - No Mapa, clique no estandarte do Planalto ("Justa — 2 jogadores"). As teclas aparecem; clique em Começar.
   - Joguem a dois: W A S D com E e R; as setas com o Ctrl e o Shift da direita.
   - Deve aparecer a contagem, as notas caindo, "escolhido ✓", o choque no meio com a escolha revelada e, no fim, "Jogar de novo" e "Voltar".
5. **A justa no celular:** a tela dividida, com as pistas e os botões Atacar e Defender de cada lado. Os dois tocam ao mesmo tempo.

## 6. Decisões tomadas por conta própria

**Os personagens 10% menores:**
- Afastei a câmera 10% em vez de diminuir só o desenho. Assim, a "visão de referência" do print 9 fica 10% mais larga, como a mensagem pedia.
- Com isso, os monstros e as árvores também ficaram 10% menores na tela.
- Cada pixel do desenho virou 2,7 px da tela (antes eram 3). Não dá para ser inteiro com "só 10%".

**O bando chamado:**
- A visão e a perseguição de cada monstro vão até a borda da tela.
- Mas o monstro chamado pelo bando (a matilha do Alfa, o acampamento, o forte) pode vir de um pouco mais longe: até a borda mais o raio do alerta, e só por 5 s.
- Sem isso, a matilha e o acampamento não acordavam mais juntos. Ninguém ataca de fora da tela: o bote e o tiro continuam só até a borda.

**A aljava sem girar:** o desenho dela já é diagonal (45°). Por isso só mudei o lugar dela, sem girar. Nenhum pixel fica torto.

**A justa:**
- A vida é 26, calibrada no teste: um jogador médio (acerta 70% das notas, 1 em 4 perfeita) cai no 3º choque de ataque contra ataque; um muito bom derruba em 2.
- O bônus da defesa quebrada é 2.
- As duas metades recebem as mesmas notas (é justo).
- Na tela, as pistas do Jogador 1 ficam na ordem A W S D, e as do Jogador 2 em ← ↑ ↓ →, que é a ordem das teclas no teclado.
- Enter também começa a justa.

**Os outros minijogos:** o duelo continua registrado no código, só sem botão. A tela da justa usa a música de combate.

**O conversor:**
- É feito em Node puro, sem biblioteca nova. Por isso só lê PNG; se a imagem vier em JPG, é só salvar como PNG no Paint.
- Uma imagem que já tem o tamanho do grid é tratada como pronta, e sai igual.

## 7. Pendências

- **Comigo:** fazer o roteiro das contas no site esperar melhor o fim pelo Q (ele trava com vários Edges escondidos abertos).
- **Com o Pablo:**
  - testar com os olhos a seção 5;
  - dizer se a justa ficou justa (vida 26, bônus 2).
- **Com o grupo:**
  - o Uener revisar as falas do cocheiro (ainda provisórias);
  - passar a [lista final](documentacao/Lista_final_da_entrega.md) antes de 03/12.

## 8. Problemas conhecidos e riscos

- Dois roteiros que mexem com o tempo do navegador escondido continuam instáveis: a arena e as contas no site. As falhas não são do jogo.
- Defesa contra defesa nunca tira vida. Se os dois só defenderem, a justa não acaba (eles podem sair pelo "Voltar"). Foi assim que a mensagem pediu; se o grupo quiser, dá para pôr um limite de rodadas.
- Com a visão menor, os monstros desistem mais cedo quando o grupo foge para fora da tela. A partida fica um pouco mais fácil de fugir. As metas do simulador continuam passando.

## 9. Próximo passo

Só correções do que o Pablo e o grupo acharem no site, até 03/12.

## 10. Commits

| Commit | O que tem |
|---|---|
| `d631a16` | Parte 29 |
| `a69f1c0` | Parte 30 |
| `b8db217` | Partes 31 e 32 e a documentação |
| `69d658f` | Os roteiros com o alcance novo e os roteiros manuais |
| `1d01e5b` | A junção no `main` (publicada) |
| (o último) | Os protótipos refeitos, o Registro, o PLANO, o relatório e o diagnóstico do roteiro das contas |

## 11. Para o grupo (Uener e Lucas)

O Pablo testou o site e pediu quatro coisas; as três do jogo já estão lá.

1. **A tela é o limite:**
   - nenhuma flecha ou magia vai além da borda da tela;
   - os monstros só enxergam e atiram dentro dela;
   - os personagens ficaram um pouco menores, a mira ficou fininha e as ervas do chão, pequenas.
2. **As armas:** olhando para a esquerda, cada arma é o espelho do lado direito, nunca de ponta-cabeça. O escudo do Tanque fica sempre em pé e o arco não some mais atrás do corpo.
3. **A justa:**
   - no lugar do duelo, dois cavaleiros correm um contra o outro;
   - antes do choque, cada um junta força acertando notas que caem no ritmo e escolhe atacar ou defender, sem o outro ver;
   - funciona no mesmo teclado e no celular, com a tela dividida.
4. **Para depois da entrega:** uma ferramenta que transforma as imagens do ChatGPT em pixel art de verdade, para o Ateliê.

**O que vocês precisam fazer:**
- testar a justa a dois e dizer se a força e a vida estão justas;
- jogar a Floresta e ver se algum monstro ataca de fora da tela;
- o Uener revisar as falas do cocheiro;
- passar a lista final da entrega juntos.

Os prints de antes e depois estão na página: https://claude.ai/artifact/UZSZGApwzG5MKjgFFX4t1e
