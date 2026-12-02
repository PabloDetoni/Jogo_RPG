# Para o Claude Code: Partes 48 a 51 (01/12, tarde)

**Modelo:** Opus 5.5, esforço **alto**. Trabalhe direto até terminar, sem perguntar. Quando aparecer uma dúvida, decida pelo mais
sensato e anote no relatório.

## A REGRA MUDOU DE NOVO: acabou a Fase Extra

O Pablo disse: **"esquece essa parte de ramos e versões extras, só implementa e sobe, porque não vai quebrar o jogo"**. Ele
quer jogar o online pelo site (Vercel), e hoje não consegue, porque o site ainda está na versão antiga.

1. **Volte ao modo de antes:** cada parte vai para o `main` e para o site quando terminar, com os testes passando.
2. Atualize o `CLAUDE.md` e as skills `publicar` e `modo-continuo`: **"a Fase Extra acabou em 01/12; cada parte pronta e testada vai
   para o `main`"**. A regra de nunca deixar o `main` quebrado continua valendo.
3. A entrega é **03/12 às 23h59**: o que estiver no `main` nessa hora é o que o professor vê.

## Parte 48: levar o `extra` inteiro para o `main` (primeiro, antes de tudo)

1. Faça o `merge` do `extra` no `main`. Ele traz:
   - 38: Ideias e Ateliê;
   - 39: a justa nova, com N e M;
   - 40 e 45: o online;
   - 41: as propostas de tela inicial, que continuam só no dev até o Pablo escolher;
   - 43: as rotas `/dev`;
   - 44: o tipo de partida;
   - 47: o desmaio online e o resto.
2. Rode tudo antes do push: os testes, o lint, o build e os roteiros (floresta, reino, armas, celular, janelas, rotas, rede,
   administração e justa).
3. Depois do push, confira o site publicado:
   - `conferir:site`;
   - `testar:celular:publicado`;
   - **a partida online no site de verdade**, com 2 navegadores separados e 2 contas, a Edge Function `rede-local` e o Realtime
     funcionando no endereço publicado e não só no localhost;
   - as rotas `/dev` abrindo com F5 no site.
4. Avise no relatório o que o Pablo precisa fazer para testar o online pelo site.

## Parte 49: a Caravana e o mapa que não salva (bugs que o Pablo achou)

1. **A Caravana não funciona:** o Pablo escolhe um lugar, a viagem acontece, e ele **aparece de volta** no começo, em vez de no
   destino.
   - Ache a causa, provavelmente a posição do grupo sendo trocada depois da cena da viagem ou de um "voltar ao ponto inicial".
   - Corrija, e o grupo inteiro tem que aparecer no destino, na zona segura escolhida.
   - O teste tem que fazer a viagem **completa** (escolher, pagar no fim, a cena, chegar e andar) para cada parada, inclusive
     pulando a cena.
2. **O mapa descoberto não fica salvo:** ele fechou o jogo algumas vezes e o que tinha descoberto sumiu.
   - O que foi descoberto da Floresta tem que ficar **salvo de verdade**: no save local e no save da conta no banco, junto com
     o resto. Ele tem que continuar entre partidas e depois de fechar o navegador.
   - Confira também se as paradas da Caravana já visitadas ficam salvas, porque a Caravana depende disso.
   - **Rastro do caminho:** no mapa grande (Tab), mostre **o caminho que o grupo já fez**, como uma trilha pontilhada ou um
     traço mais claro onde ele passou. O rastro fica salvo como o mapa descoberto. Pode ser em baixa resolução: uma grade
     de células visitadas, para não pesar o save. O que foi descoberto e o rastro valem para todas as partidas.
   - Teste: descobre, fecha, abre e continua lá (no convidado e na conta).

## Parte 50: o celular de verdade

O Pablo jogou no celular e achou estes problemas:

1. **A mochila não desce:** não dava para rolar e algumas coisas nem apareciam. Confira **toda tela e toda janela com lista**
   (mochila, Mercado, Forja, Guilda, Árvores, Configurações, Salão, Administração, Ideias): todas precisam rolar com o dedo e
   mostrar tudo em 640 × 360 e em 932 × 430, deitado.
2. **Tela cheia:** se ele sai da tela cheia, não consegue voltar. No celular, deixe **sempre visível** um botão pequeno
   **"Tela cheia"** (num canto que não atrapalhe, em todas as telas e na partida) quando não estiver em tela cheia. No iPhone, onde
   a tela cheia não existe para páginas, mostre a dica de "Adicionar à tela de início" (o app instalável já existe).
3. Revise a responsividade geral no celular: nada cortado, nada fora da tela, botões com tamanho de dedo. O roteiro
   `testar:celular` ganha a rolagem de cada lista e o botão de tela cheia.

## Parte 51: o Painel mais funcional (se der tempo depois da 48 à 50)

O Pablo achou o Painel "bom, mas não dos melhores". Antes de mexer, pesquise rápido (no máximo 20 min) como painéis de jogos
de verdade mostram os dados para a equipe (jogadores ativos, retenção, economia, onde o jogador trava, denúncias). Depois melhore:
- **mais claro:** cada gráfico com uma frase do que ele diz ("A maioria morre no Ninho das Aranhas");
- **clicável:** clicar numa barra ou num jogador abre o detalhe (a lista de partidas daquele dia ou o jogador na aba Jogadores);
- **alertas no topo:** o que a equipe precisa olhar agora, como criações pendentes, punições vencendo ou um mob que derruba
  demais;
- **atualizar sem recarregar a página.**

O Pablo também quer, **como ADM, entrar no jogo e jogar perfeitamente**. Confira que o "Jogar normalmente" e o "Entrar como dev"
funcionam sem nenhum problema na conta Pitufo: a partida, a Caravana, o online e o save.

## No fim

- Relatório curto em `mensagens-claude/2026-12-01-relatorio-partes-48-a-51.md`, com o que está no site e como o Pablo testa o online pelo site.
- A página do grupo com os prints.
