# Relatório das Partes 18 a 22 (pixel art, Floresta em leque, fogueira e noite, criações, fechamento)

Escrito para: o Pablo (o técnico) e, na seção 11, o grupo (Uener e Lucas).

## 1. Resumo

As cinco partes da mensagem de 28/11 estão feitas e publicadas em https://jogo-rpg-six.vercel.app (último commit no `main`: `b0ad8cf`).

O que entrou no jogo:
- **Pixel art:** a Floresta, os seus 5 heróis, os mobs e os NPCs.
- **Floresta em leque:** o mapa ficou um leque em mundo aberto, com mar, penhascos, rios e pontes.
- **Fogueira e noite:** a Tela inicial ganhou a fogueira, e o tema escuro virou noite em todas as telas.
- **Criações:** o mob e o NPC criados na Administração entram no jogo sozinhos.
- **Fechamento:** a documentação, o README com o papel de cada um e a lista final do que conferir antes de entregar.

Faltam dois SQL, que o Claude do chat roda:
- o **007**, para a biblioteca de imagens da Administração;
- o **008**, para o mob e o NPC aprovados chegarem ao jogo de todo mundo.

Páginas do grupo:
- Parte 18 (pixel art): https://claude.ai/artifact/FHxoyG2cAtw9dPMtiz86Kd
- Parte 19 (Floresta em leque): https://claude.ai/artifact/VPPQYxU8wQfYMxgy6VxjEJ
- Parte 20 (fogueira e noite): https://claude.ai/artifact/C3vmjShRFsQ5UDK1ihvYBP
- Parte 21 (criações): https://claude.ai/artifact/VN6B74B8pqm31ZH6K9wd9a
- Parte 22 (fechamento): https://claude.ai/artifact/ECf9vKBmbDV5Le5qkFcqMf

As páginas são privadas; para mostrar ao grupo, use o botão Share de cada uma.

## 2. Onde o projeto está

| Etapa ou parte | Situação |
|---|---|
| Etapas 1 a 9, Fase 4.5, visual novo, Reino e Mapa em camadas | ✔ |
| Partes 0 a 17 | ✔ publicadas |
| Parte 18 (pixel art da Floresta, heróis, mobs e NPCs) | ✔ publicada (`b26cc49`) |
| Parte 19 (Floresta em leque) | ✔ publicada (`86fcd22`) |
| Parte 20 (Tela inicial com a fogueira; dia e noite pelo tema) | ✔ publicada (`0f8af71`) |
| Parte 21 (mob e NPC criados entram sozinhos) | ✔ publicada (`d58ca61`); **falta o SQL 008** (Claude do chat) |
| Parte 22 (documentação, protótipos, README, lista final) | ✔ publicada (`b0ad8cf`) |
| Fase 5 (testes, protótipos, DOC-006) | ✔ protótipos refeitos com a arte nova (claro, escuro e celular) |
| Fase 6 (entrega, 03/12) | falta só passar a lista final: [Lista_final_da_entrega.md](../documentacao/Lista_final_da_entrega.md) |

## 3. O que mudou

**Parte 18: a pixel art**
- [rodada2.py](../documentacao/arte-amostra/gerador/rodada2.py) gera o chão, a água (com 4 quadros), as beiras curvas, as árvores, as pedras e os enfeites. A saída vai para `programacao/src/assets/arte/floresta`.
- [bichos.py](../documentacao/arte-amostra/gerador/bichos.py) gera os mobs, os animais, o Ogro e os NPCs, cada um com andar, aviso e ataque. A saída vai para `assets/arte/bichos`.
- [arte.js](../programacao/src/dados/arte.js): a escala única 1,25 (cada pixel do desenho vira 1,25 px na tela) e o tamanho de cada bicho.
- Os seus heróis, sem mudar nenhum pixel:
  - [herois.js](../programacao/src/dados/herois.js) diz onde ficam as mãos, os pés e a arma;
  - [heroi.js](../programacao/src/regras/heroi.js) calcula a pose e o golpe;
  - [desenhoDoHeroi.js](../programacao/src/jogo/desenhoDoHeroi.js) desenha o herói.

**Parte 19: a Floresta em leque**
- [floresta.js](../programacao/src/dados/mundo/floresta.js) desenha o mapa:
  - o contorno do seu desenho, aumentado 1,9 vezes;
  - as regiões em manchas, com as espécies de cada mancha;
  - os Campos seguros, os dois rios com quatro pontes cada, as matas e as pedras gigantes.
- [terreno.js](../programacao/src/regras/terreno.js) ganhou a água e o mar, que não deixam passar, e as regiões com várias manchas.
- [mapaDaPartida.js](../programacao/src/regras/mapaDaPartida.js) monta as pontes e as pedras gigantes, longe do rio e das pontes. Os mobs nascem na mancha da sua espécie.

**Parte 20: a fogueira e a noite**
- [CenaDaFogueira.jsx](../programacao/src/componentes/cenario/CenaDaFogueira.jsx) desenha a Tela inicial: os heróis em volta do fogo, as faíscas, as estrelas, as nuvens e o Reino ao longe.
- A noite no Reino e no Mapa:
  - [Noite.jsx](../programacao/src/componentes/cenario/Noite.jsx) põe o véu escuro e as luzes por cima das suas peças, sem mexer nelas;
  - [noite.js](../programacao/src/dados/noite.js) guarda onde ficam as luzes e a força do véu.
- Na partida, a cena escurece e acende uma luz em volta do Líder.

**Parte 21: as criações que entram sozinhas**
- [criacoes.js](../programacao/src/regras/criacoes.js) traz as listas prontas:
  - o corpo: humanoide, quadrúpede ou amorfo;
  - o comportamento: como o lobo, atirador, bando, pacífico ou tanque lento; o NPC fica parado com fala.
- [criacoesAprovadas.js](../programacao/src/conta/criacoesAprovadas.js) põe o mob aprovado na região escolhida e o NPC perto da entrada.
- [desenhoDaCriacao.js](../programacao/src/jogo/desenhoDaCriacao.js) mexe o desenho do Ateliê conforme o corpo.
- [008_mobs_e_npcs_criados.sql](../programacao/supabase/008_mobs_e_npcs_criados.sql) faz a lista das criações aprovadas trazer também o mob e o NPC. **Ainda não foi rodado.**
- [testarCriacoes.mjs](../programacao/scripts/testarCriacoes.mjs) é o roteiro novo `npm run testar:criacoes`.

**Parte 22: o fechamento**
- Requisitos RF69 a RF72, a matriz, os casos de uso (UC14, UC27 e UC55) e as histórias, em [docAdicional/](../documentacao/docAdicional/).
- O Conceito ganhou a alteração 21.14 e as seções 4.2, 15, 22 e 23 ajustadas; o PDF tem 29 páginas.
- Os protótipos foram refeitos com a arte nova (claro, escuro e celular).
- O [README da raiz](../README.md) traz:
  - a Tela inicial de noite e o mapa grande;
  - as teclas novas e o celular;
  - a equipe com o papel de cada um.
- [Lista_final_da_entrega.md](../documentacao/Lista_final_da_entrega.md) é o que conferir antes de mandar o trabalho.
- [PLANO.md](../PLANO.md) ganhou a seção "Para depois da entrega" (o Reino pela imagem antiga, o duelo 8-bit e a Caravana com o cocheiro).
- O [CLAUDE.md](../CLAUDE.md), o [Registro](../testes/Registro.md) e os [Roteiros](../testes/Roteiros.md) foram atualizados (PA-01 a PA-08).
- Os dois roteiros do site foram ajustados, porque estavam desatualizados desde a Parte 15:
  - **o que estava errado:** o `conferir:configuracao` reclamava que a barra de teste estava no código do site. Desde a Parte 15, ela vai lá de propósito, para a equipe usar no modo dev;
  - **o que mudou:** ele agora confere só o painel DEV;
  - **a conferência nova:** o `testar:celular:publicado` confere que o convidado não vê a barra na partida.

## 4. Testes rodados e resultado

| Teste | Resultado |
|---|---|
| Unitários (`npm test`) | 1.143 passando |
| Lint e build | ok |
| Floresta | 109/109, 60 FPS no pior cenário |
| Paredes | 5/5 (o Líder nunca é teletransportado; a água e o mar contam como parede) |
| Reino | 86/86 |
| Camadas | 34/34 |
| Botões | 54/54 |
| Celular | 197/197 |
| Som | 30/30 |
| Arte | 39/39 |
| Criações (novo) | 11/11 |
| Arena | 185 de 191, as mesmas de antes (o Edge fica lento no roteiro longo; não é destas partes) |
| Site: configuração | tudo certo, com o `b0ad8cf` |
| Site: celular e contas | celular 170/170 e contas 54/54 (seção 4b) |

**4b. No site publicado** (`b0ad8cf`):
- **`testar:celular:publicado`: 170/170.** Inclui a conferência nova: o convidado não vê a barra de teste.
- **`testar:contas:publicado`: 54/54 na segunda rodada.** A primeira deu 2 falhas:
  - **O ranking público:** o roteiro esperava só posição, apelido e números. Desde o SQL 006, a linha traz também o título e a marca ADM da equipe, de propósito. O roteiro foi ajustado.
  - **A partida sem internet não chegou ao Resumo em 30 s:** não se repetiu na segunda rodada. Agora o roteiro tira um print se acontecer de novo.

O que não deu para testar:
- **A Administração com o banco depois do 007 e do 008:** os SQL ainda não rodaram.
- **O `testar:administracao` com a tela:** deu "Conta em uso" porque você estava jogando com a conta do dono.
- **O Lucas no `conferir:equipe`:** a senha dele no `.env.local` tem 5 letras, então está errada.

## 5. Teste visual para o Pablo

Abra https://jogo-rpg-six.vercel.app (de preferência numa aba anônima, para começar como convidado).

1. **A fogueira.**
   - Abra a Tela inicial.
   - Deve aparecer: os 5 heróis em volta do fogo, o fogo e as faíscas mexendo e o Reino ao longe.
2. **O dia e a noite.**
   - Faça: Configurações › Tema escuro; depois volte ao claro.
   - Deve aparecer, no escuro: o céu estrelado e o véu escuro, com as luzes acesas no Reino e no Mapa.
   - Deve aparecer, no claro: o dia de volta, na hora.
3. **A Floresta em pixel art.**
   - Faça: Jogar › Floresta › Caravana › "Começar no início" › "Começar partida".
   - Deve aparecer: o chão com grama e flores, a água mexendo e as beiras curvas.
   - Os seus heróis mexem as mãos e os pés ao andar e seguram a arma da classe.
4. **O leque.**
   - Aperte Tab.
   - Deve aparecer: o mapa em forma de leque, com o mar em volta.
   - Ande até um rio: a água não deixa passar e a ponte deixa.
   - Na beira, o penhasco segura o grupo.
5. **Os mobs.**
   - Chegue perto de um lobo e de uma aranha.
   - Deve aparecer: cada um anda, mostra o aviso e ataca com a sua animação; o cervo e o coelho fogem.
6. **A noite na partida.**
   - Com o tema escuro, comece uma partida.
   - Deve aparecer: a Floresta escurecida e uma luz em volta do Líder.
7. **As criações** (só depois do SQL 008).
   - Faça: com a conta do dono, "Entrar como dev" › Administração › Criação. Crie um mob (quadrúpede, "como o lobo", Fácil), aprove nas Pendências e comece uma partida.
   - Deve aparecer: o mob nasce na região Fácil com o desenho e persegue o grupo.
   - Sem o 008, você pode ver antes no `npm run dev`, pelo roteiro `npm run testar:criacoes`.

## 6. Decisões tomadas por conta própria

- **O mapa ficou 1,9 vezes maior que o desenho.**
  - Por quê: no tamanho do desenho, chegar ao chefe levava 68 s, e a mensagem pedia uns 3 min.
  - Como ficou: perto de 2 min pela grade, perto de 3 andando de verdade.
  - Para compensar o tamanho, as manchas cresceram 1,35 vezes, a população 1,5 vezes e a parte dos mobs que conta no preço da Caravana caiu de 0,6 para 0,4.
- **O Líder do roteiro da Floresta fica invencível** depois de achar a faixa livre. Sozinho, ele morria antes de chegar ao Ogro. Só o roteiro muda; o jogo não.
- **O mob criado usa a ficha de um mob que já existe** (lobo, aranha, javali ou cervo, conforme o comportamento), com os números do formulário por cima. É o que deixa ele entrar no jogo sem programar.
- **O NPC criado fica perto da entrada da Floresta.** Ali todo grupo passa.
- **A noite escurece a cena e acende as luzes, sem pintar por cima das suas peças.** As peças do Reino e do Mapa ficam iguais.
- **Os dois roteiros do site foram ajustados para a regra da Parte 15** (seção 3).

## 7. Pendências

**Comigo:**
- Depois do 007 e do 008:
  - rodar `npm run testar:administracao -- --tela`;
  - rodar o `testar:criacoes` com uma criação de verdade no banco.
- Corrigir o que vocês acharem no site até 03/12.

**Com o Claude do chat:** rodar os SQL **007** e **008**. Eles estão no [passo a passo](../documentacao/Supabase_passo_a_passo.md), nos Passos K e L.

**Com você (Pablo):**
1. Abrir `programacao/.env.local` e corrigir `EQUIPE_LUCAS_SENHA` com a senha de verdade do Lucas (hoje tem 5 letras).
2. Deixar a conta do dono sem jogar por uns minutos, para eu repetir a parte da tela do `testar:administracao`.
3. Passar a [lista final](../documentacao/Lista_final_da_entrega.md) com o grupo antes de 03/12.
4. Na entrega: apagar a imagem de teste de 1 px na aba Imagens e sons. Ela só some depois do 007, que deixa apagar.

**Com o grupo:**
- Ver as páginas das Partes 18 a 22.
- Conferir o papel de cada um no README.

## 8. Problemas conhecidos e riscos

- **A arena dá 185 de 191:** são as mesmas falhas de antes, de tempo, com o Edge lento no roteiro longo. Não mexe no jogo.
- **Até o SQL 008 rodar,** um mob ou NPC aprovado só aparece no `npm run dev`. No site, a lista do banco ainda não traz esses tipos, mas nada quebra.
- **O mapa maior pesa mais no celular fraco.** No celular emulado deu 60 FPS. Num celular fraco, o Modo leve liga sozinho.

## 9. Próximo passo

1. Esperar os SQL 007 e 008.
2. Rodar os dois testes que dependem deles.
3. Corrigir o que aparecer no site até a entrega (03/12).

As ideias novas ficaram anotadas no PLANO, em "Para depois da entrega".

## 10. Commits

| Commit | O que fez |
|---|---|
| `f76beaf`, `2d1000f` | Parte 18 (chão e heróis; bichos e NPCs); publicada em `b26cc49` |
| `0c83747`, `bdfbca2` | Parte 19 (o leque); publicada em `86fcd22` |
| `3027f83`, `7736ca7` | Parte 20 (protótipos; fogueira e noite); publicada em `0f8af71` |
| `e353c45`, `c9f1217` | Parte 21 e a documentação; publicada em `d58ca61` |
| `b0ad8cf` | Parte 22: README, lista final, Registro, roteiros PA, PLANO e CLAUDE.md |
| (depois deste relatório) | os roteiros do site com a regra da Parte 15 e este relatório |

## 11. Para o grupo (Uener e Lucas)

**O que aconteceu.** O jogo ficou com cara de jogo pronto:
- **A Floresta inteira em pixel art,** com os personagens desenhados pelo Pablo andando e segurando a arma de cada classe.
- **Mobs com animação:** os lobos, as aranhas, os goblins e o Ogro andam, avisam antes do golpe e atacam com a sua animação.
- **Um leque em mundo aberto:** a Floresta saiu do caminho em "S". Ela é estreita na entrada e abre até os penhascos sobre o mar. Rios com pontes, matas fechadas e pedras gigantes separam as regiões, e os campos entre elas são seguros.
- **A fogueira na Tela inicial:** os 5 heróis ficam em volta do fogo.
- **O dia e a noite:** o tema escuro agora é noite no Reino, no Mapa e na partida.
- **Criações sem programar:** na Administração, quem cria um mob ou um NPC escolhe o corpo e o comportamento de uma lista. Depois de aprovado, ele entra no jogo sozinho.

**A documentação está fechada:**
- requisitos, casos de uso, histórias e a matriz;
- o Conceito em PDF (29 páginas);
- os protótipos novos;
- o README com o papel de cada um:
  - **Pablo:** a programação, com o Claude;
  - **Uener:** a documentação, o resumo e o projeto com o Supabase;
  - **Lucas:** a automação com IA e o fluxo do Ateliê.

**O que vocês precisam fazer:**
1. Ver as páginas (o Pablo compartilha):
   - Parte 18: https://claude.ai/artifact/FHxoyG2cAtw9dPMtiz86Kd
   - Parte 19: https://claude.ai/artifact/VPPQYxU8wQfYMxgy6VxjEJ
   - Parte 20: https://claude.ai/artifact/C3vmjShRFsQ5UDK1ihvYBP
   - Parte 21: https://claude.ai/artifact/VN6B74B8pqm31ZH6K9wd9a
   - Fechamento: https://claude.ai/artifact/ECf9vKBmbDV5Le5qkFcqMf
2. Conferir se o seu papel no README está certo.
3. Antes de 03/12, passar juntos a lista "O que conferir antes de entregar" (está na documentação).
