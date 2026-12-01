# Relatório da Parte 47: a partida online no fim

Para o Pablo e o Claude do chat (01/12/2026). Tudo no ramo `extra`, sem push. Página do grupo, com os prints (privada; compartilhe pelo botão Share): https://claude.ai/artifact/Lb8i9NpK4E5v4kRwhuobYA

## Resumo

Quem desmaia na partida online agora tem o que fazer:
- vê a contagem dos 30 s;
- pode assistir os outros jogadores, trocando com Tab ou as setas;
- pode sair com a parte dele, sem acabar a partida dos outros.

Se ninguém levantar, a Pedra de Retorno leva o herói, e ele escolhe entre assistir até o fim e sair.

O que faltava da Parte 45 também entrou:
- os golpes dos monstros aparecem animados na tela de quem entrou;
- quem entrou pega itens do chão;
- o celular foi testado online.

Pela conta da banda, a sala ficou com **no máximo 3 jogadores**. O cartão da partida online ganhou a etiqueta **"Beta"**.

## O que mudou

### 47.1. Desmaiar na partida online

**Quem desmaia vê:**
- a contagem grande: "Esperando alguém te levantar: 23 s";
- **"Assistir"**: a câmera segue outro jogador; **Tab** ou as **setas ← →** trocam, e "Voltar ao meu herói" volta;
- **"Sair com a minha parte"**.

**Depois:**
- **levantado** (alguém fica 5 s do lado, como no jogo sozinho): volta a jogar normal;
- **depois de 30 s**: a janela **"Você foi levado pela Pedra de Retorno"**, com "Assistir até o fim" e "Sair com a minha parte". O herói some do mapa para todos, e a partida continua para os outros.

**"Sair com a minha parte"** mostra antes, numa janela:

> Você sai com X de ouro, Y de XP e estes itens… Taxa de personagem perdido: Z%

Confirmando, acaba **só a partida de quem sai**:
- **o ouro:** o ouro do grupo até aquele momento, dividido pelos jogadores que ainda estão na partida. A parte dele sai do ouro do grupo, e os outros dividem o resto no fim;
- **o XP:** o do herói dele até aquele momento;
- **os itens:** os que ele pegou já estão na mochila da partida dele e vão para a Mochila do Reino;
- **a taxa:** a de personagem perdido, pela distância de onde ele caiu até o começo da Floresta (no domínio do Boss, mais alta). É a mesma saindo nos 30 s ou depois da Pedra;
- **o resultado no Resumo: Retorno forçado.** Veja a decisão abaixo;
- **o save** vai pelas funções do banco, como sempre, e a partida não vale para o ranking.

**Os outros** veem "Fulano saiu da partida com a parte dele", e o herói dele some.

**A decisão do resultado:** usei a regra do Líder não levantado. Na partida online, o herói de cada jogador é o Líder da partida dele. No jogo sozinho, o Líder que a Pedra leva dá **Retorno forçado com a taxa de personagem perdido**, e é exatamente o caso de quem sai. A outra regra, "Vitória com a taxa do perdido", vale para um aliado perdido numa partida que **continua até o fim**. Quem sai não chega ao fim, então ela não cabia. Quem assiste até o fim recebe o resultado da partida (por exemplo, Vitória), com a taxa de perdido.

**O anfitrião:**
- desmaiado, também assiste e também pode ser levado pela Pedra;
- a contagem e a janela avisam: "se sair, a partida acaba para todos";
- saindo, todos vão para o Resumo, cada um com a sua parte, e quem está de pé não paga a taxa de perdido;
- se ele **fechar o navegador**, continua como antes: todos voltam com o Retorno forçado, sem perder nada.

**A partida acaba sozinha** quando a Pedra leva todos os jogadores (Retorno forçado) ou quando todos caem ao mesmo tempo (Derrota, como no jogo sozinho).

**Duas coisas a mais que encontrei e arrumei:**
- **o Q do convidado** acabava a partida dele sem ganhar nada. Agora ele leva a parte dele até ali, sem taxa (voltou de pé). A fuga leva a taxa da fuga;
- **a pausa (Esc) na partida online** congelava o jogo de quem pausou. No anfitrião, isso derrubava todo mundo em 6 s; no convidado, tirava ele da partida em 4 s. Agora a janela da pausa abre, mas o jogo continua: os outros estão jogando.

### 47.2. O que faltava da Parte 45

1. **Os golpes dos monstros animados.** O anfitrião manda cada golpe no estado, e a tela de quem entrou repete só a animação:
   - o aviso e o bote do lobo;
   - a mira e o tiro da aranha;
   - a marca no chão e o golpe do Ogro.

   O dano continua vindo do anfitrião: na tela do convidado ninguém leva dano. A vida que cai pisca, mostra o número e treme a tela.
2. **Quem entrou pega itens do chão.**
   - Os itens perto dos jogadores aparecem na tela de todos.
   - Com E, o convidado pede o item ao anfitrião e diz quanto cabe na mochila dele.
   - O anfitrião confere: o item ainda existe (quem pediu primeiro leva), o herói está de pé e está perto.
   - O item vai para a mochila da partida daquele jogador.
3. **O celular:** no roteiro, a TesteB joga num celular emulado (Pixel 7 deitado):
   - anda com o joystick;
   - ataca com o botão de toque;
   - vê a contagem e assiste;
   - sai com a parte dela.
4. **Entrar no meio da partida** fica para depois. Está anotado no `Multiplayer.md`, com o que falta para fazer.
5. **A banda com 5 jogadores.** O Supabase conta cada mensagem como 1 enviada + 1 para cada um que recebe. O plano grátis aceita 100 por segundo no projeto inteiro. No pior caso (todos andando em combate):

| Jogadores | Mensagens por segundo no pico | Cabe? |
|---|---|---|
| 2 | 40 | sim |
| 3 | 90 | sim |
| 4 | 160 | não |
| 5 | 250 | não |

**Decisão:** a sala vai até **3 jogadores**. Também baixei o ritmo de 12,5 e 15 para 10 mensagens por segundo, e o movimento continua suave.

Medido com 3 jogadores no roteiro: **~28 mensagens por segundo** contadas (o anfitrião manda ~1 KB/s).

Medir 5 jogadores de verdade não deu: só 4 contas entram (a senha de teste do Uener está errada). Por isso, a tabela vem do ritmo medido. Para 5 jogadores, o caminho é o WebRTC, ou o plano pago (500 por segundo).

### O cartão "Beta"

O cartão "Partida online" tem a etiqueta laranja "Beta". O texto diz "Com até 2 amigos, cada um no seu computador".

## Testes

| Teste | Resultado |
|---|---|
| Unitários | 1.248 passando (novos: a parte de quem sai, a prévia com a taxa, pegar um item, assistir, o fim online, as mensagens novas e a conta da banda) |
| Lint e build | ok (o pacote principal com 268 KB comprimido) |
| `testar:rede` | **35/35** (era 17); 3 navegadores, a TesteB num celular emulado |
| Floresta | 109/109 |
| Reino | 88/88 |
| Janelas | 64/64 |
| Celular | 205/205 (com os cartões e o "Beta" no celular) |
| Arena (`testar:navegador`) | 184/191: as falhas de tempo de sempre do Edge escondido (andar, esquiva, mira), como nas outras rodadas (179 a 185) |

**O que o `testar:rede` confere agora** (além dos 17 de antes):
- **o celular:** o joystick anda e o botão de toque ataca;
- **os golpes:** o aviso e o bote do lobo e o tiro da aranha aparecem na tela do convidado;
- **os itens:** o item que o convidado pega vai para a mochila da partida dele; quando dois pedem o mesmo item, só um leva;
- **desmaiar e levantar:** o desmaio com a contagem, e o anfitrião levantando o convidado depois de 5 s do lado;
- **assistir:** a câmera segue outro jogador, e o Tab troca;
- **sair com a parte:**
  - a prévia: 30 de ouro, 1% de taxa, 25 de XP e o item;
  - o save da TesteB no banco: +30 de ouro, o XP e o item;
  - o save da TesteC não mudou;
  - o aviso para os outros, e a partida continua;
- **a Pedra de Retorno e "Assistir até o fim";**
- **o anfitrião:** desmaia, assiste e sai, com o aviso de que a partida acaba para todos;
- **o fim:** a TesteC, que assistia, recebe o Resumo e a parte dela no save;
- **as quedas:** a TesteB e o anfitrião fechando o navegador.

**Problemas que os testes acharam e eu corrigi:**
- os heróis da IA do anfitrião contavam como jogadores na divisão do ouro de quem sai (a parte ia ser 18 em vez de 30);
- o "Beta" estava com a letra menor que o mínimo do celular.

## Como testar com 2 navegadores (o desmaio e o "Sair com a minha parte")

1. Em `programacao/`, rode `npm run dev`.
2. Abra `http://localhost:5173` numa janela normal e numa **InPrivate** (Ctrl+Shift+N). Duas abas da mesma janela não servem.
3. Entre com uma conta diferente em cada uma (a sua e a TesteB, por exemplo).
4. Nas duas: **Jogar → Floresta → "Partida online"** (o cartão com "Beta").
5. Na sua: **"Abrir partida"**. Na outra: **"Procurar partidas"**, clique na partida, escolha um herói de classe livre e **"Pedir para entrar"**. Na sua: **"Aceitar"** e **"Começar"**.
6. **Desmaiar o convidado:** na sua janela (a do anfitrião), na barra de teste de baixo, clique em **"Derrubar aliado"**. Ele derruba o herói do outro jogador. Também dá para deixar os monstros baterem nele.
7. **Na janela do convidado** deve aparecer "Esperando alguém te levantar: 30 s", contando, com "Assistir" e "Sair com a minha parte".
   - Clique em **"Assistir"**: a câmera vai para o seu herói, e aparece "Assistindo: (seu apelido)".
   - Aperte **Tab**: a câmera passa para outro herói do grupo.
   - **"Voltar ao meu herói"** volta a câmera.
8. **Levantar:** na sua janela, ande até o herói caído e fique parado do lado dele uns 5 s, sem monstros perto. Ele levanta, e a contagem some da tela dele.
9. **Sair com a parte:**
   - Derrube o convidado de novo.
   - Na janela dele, clique em **"Sair com a minha parte"**. Deve aparecer a janela com o ouro, o XP, os itens que ele pegou e a taxa.
   - Clique em **"Sair com N de ouro"**.
   - Ele vai para o Resumo (Retorno forçado). Na sua janela aparece "(apelido) saiu da partida com a parte dele", o herói dele some, e a partida continua para você.
10. **A Pedra de Retorno e assistir até o fim** (numa partida nova):
    - Derrube o convidado e espere os 30 s.
    - Na janela dele aparece **"Você foi levado pela Pedra de Retorno"**; clique em **"Assistir até o fim"**.
    - Na sua janela, clique em **"Derrubar Líder"**. Você vê a contagem com o aviso de que, se sair, a partida acaba para todos.
    - Clique em **"Sair com a minha parte"** e confirme. As duas janelas vão para o Resumo.

## Decisões minhas

- **O resultado de quem sai é Retorno forçado,** com a taxa de personagem perdido (a explicação está na seção 47.1).
- **O ouro de quem sai** é o ouro do grupo naquele momento dividido pelos jogadores que ainda estão. Os outros dividem o resto no fim; ninguém recebe duas vezes.
- **No máximo 3 jogadores por sala,** e o ritmo de 10 mensagens por segundo (a conta está acima). O grupo continua com até 5 heróis: as classes que nenhum jogador pegou entram com a IA do anfitrião.
- **A pausa na partida online não congela o jogo.**
- **O Q e a fuga do convidado também levam a parte dele.**
- **Os itens que o convidado descarta** ficam só na tela dele (o anfitrião não sabe deles). Só ele pode pegar de volta.

## Problemas conhecidos

- **A esquiva do convidado não protege no anfitrião:** o anfitrião não sabe da esquiva. Fica para depois.
- **A aba do anfitrião escondida** (outra aba na frente, janela minimizada) para o jogo dele. Os convidados voltam em 6 s com o Retorno forçado, sem perda. Vale também para o jogo sozinho: o relógio da partida para com a aba escondida.
- **Entrar no meio da partida, o QR code e reconectar depois de cair** ficam para depois.

## Para subir (quando você disser "pode subir")

O `extra` está pronto para as Partes 38, 43, 44, 45 e 47 irem juntas para o `main`:
- antes, todos os roteiros;
- depois do push, a conferência do site;
- a partida online vai com a etiqueta "Beta".

Nada de SQL novo. A Edge Function `rede-local` já está publicada.

## Commits

Um commit no `extra`, sem push: "Parte 47: a partida online no fim" (o código, os testes, a documentação e este relatório). Antes dele, `d786ce2` (a mensagem e as artes do ChatGPT do Claude do chat, sem mexer).
