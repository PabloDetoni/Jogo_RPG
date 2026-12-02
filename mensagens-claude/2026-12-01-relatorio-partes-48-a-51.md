# Relatório das Partes 48 a 51

Para o Pablo e o Claude do chat (01 e 02/12/2026). **A Fase Extra acabou:** tudo isto já está no site, https://jogo-rpg-six.vercel.app.

## O que está no site agora

| Parte | O que é | Situação |
|---|---|---|
| 48 | O `extra` inteiro no `main`: Ideias e Ateliê (38), a justa nova (39), o online (40, 45 e 47), as rotas `/dev` (43), o tipo de partida (44); as propostas de tela inicial (41) continuam só no dev | no site |
| 49 | A Caravana e o mapa que não salvava | no site |
| 50 | O celular: as listas que não desciam e o botão de tela cheia | no site |
| 51 | O Painel mais funcional e a conta Pitufo nos dois modos | no site |

A regra nova está no `CLAUDE.md` e nas skills `publicar` e `modo-continuo`: cada parte pronta e testada vai para o `main`.

## Parte 48: o online no site

Antes do push, rodei 9 roteiros, e todos passaram:

| Roteiro | Resultado |
|---|---|
| Floresta | 109/109 |
| Reino | 88/88 |
| Armas | 17/17 |
| Celular | 205/205 |
| Janelas | 64/64 |
| Rotas | 23/23 |
| Administração | 78/78 |
| Justa | 22/22 |
| Rede (online) | 35/35 |

Depois do push, conferi o site com um roteiro novo, `npm run testar:rede:publicado`. Ele usa dois navegadores separados e as contas TesteB e TesteC, e só mexe na tela, como você faz:
- a TesteC abriu a partida;
- a TesteB achou a partida na lista da mesma rede (a Edge Function `rede-local` e o Realtime funcionando no endereço publicado), pediu e entrou;
- os dois chegaram na Floresta, e cada um viu o herói do outro no grupo;
- a TesteC voltou com Q, e os dois viram o Resumo;
- `/dev`, `/dev/ideias/12` e `/dev/atelie`, abertos direto pelo endereço (o mesmo que o F5), abrem o jogo e mostram "Página não permitida" para quem não é da equipe.

### Como você testa o online pelo site

1. Abra https://jogo-rpg-six.vercel.app em **dois aparelhos** (o seu computador e o celular) ou em duas janelas separadas: uma normal e uma InPrivate (Ctrl+Shift+N). Duas abas da mesma janela não servem.
2. Entre com **uma conta diferente em cada um** (a sua e a TesteB, por exemplo). O online só funciona com conta.
3. Nos dois: **Jogar → Floresta → "Partida online"** (o cartão "Beta").
4. Num deles: **"Abrir partida"**. No outro: **"Procurar partidas"**.
   - Na mesma internet de casa, a partida aparece na lista.
   - Em outra rede (o celular no 4G, por exemplo), use o **código de 5 letras** que aparece para quem abriu.
5. Escolha um herói de classe livre e **"Pedir para entrar"**. Em quem abriu: **"Aceitar"** e **"Começar"**.
6. Até **3 jogadores** por sala.

## Parte 49: a Caravana e o mapa que não salvava

**O mapa descoberto sumia** (a causa foi encontrada e corrigida):
- o mapa descoberto é guardado como um texto de letras e números, e a Floresta nova (a recortada do mapa do mundo, da Parte 23) precisa de 6.789 caracteres;
- a leitura do save só aceitava até 4.096, e jogava fora o resto **cada vez que o jogo abria**. Dentro da mesma sessão ele ficava, por isso os testes não pegavam;
- agora o limite é 16.384.

**As paradas da Caravana não ficavam liberadas** (outra causa encontrada e corrigida):
- as paradas ficam nas zonas neutras, mas as zonas neutras não entravam nas "regiões descobertas";
- além disso, a leitura do save apagava tudo o que não fosse um dos pontos de partida antigos;
- agora elas entram quando o grupo passa por elas e ficam salvas.

**O grupo aparecendo no começo:** testei a viagem completa em todas as paradas e não consegui reproduzir no código de agora:
- escolher, a cena da viagem (inteira e pulando), a Preparação com o preço, começar, nascer, andar, esperar e terminar;
- no convidado e na conta do dono no modo dev;
- o grupo inteiro nasce na zona da parada e continua lá; o preço sai do ouro só no fim.

A causa mais provável é a de cima: sem as zonas neutras salvas, as paradas trancavam ao abrir o jogo. Se acontecer de novo, me diga em qual parada e em qual modo (normal ou dev).

**O rastro do caminho:**
- no mapa grande (Tab), aparecem pontinhos claros por onde o grupo já passou;
- ele é guardado numa grade de quadrados de 400 px (umas 1.700 letras no save);
- fica salvo junto com o mapa descoberto, no navegador e na conta, e vale para todas as partidas.

**O teste novo, `npm run testar:caravana`, 27/27, mais a parte do dono "jogando normalmente":**
- cada parada de ponta a ponta;
- fechar e abrir o jogo: o mapa (6.789 caracteres), o rastro e as paradas continuam lá;
- o rastro aparece no mapa grande.

## Parte 50: o celular de verdade

**A mochila que não descia:** cada quadradinho da grade não deixava o dedo rolar. Agora:
- o dedo rola na vertical;
- arrastar um item para o lado continua funcionando, e tocar para pegar e tocar para pôr também.

**As listas da Forja e das lojas:** no celular, a grade ficava espremida (47 px, uma fileira só) pelo texto em volta. Agora:
- a grade mostra todos os itens;
- o painel inteiro rola com o dedo.

**A tela cheia:**
- no celular, fora da tela cheia, aparece sempre um botão pequeno **⛶** na borda direita, no meio da altura (o único lugar livre em todas as telas e na partida). Um toque volta para a tela cheia;
- no iPhone, onde a página não entra em tela cheia, o mesmo botão explica como **"Adicionar à Tela de Início"**. De lá, o jogo abre como um app, sem a barra do navegador.

**O `testar:celular` ganhou duas conferências:**
- **em cada tela e janela**, nos dois celulares e em 640 × 360 e 932 × 430, ele encosta o dedo em cada lista que tem mais do que cabe, arrasta e confere que ela desceu (a mochila, o Mercado, a Forja, a Guilda, as Árvores, o Salão e as Configurações);
- **o botão de tela cheia:** some na tela cheia, volta ao sair e um toque entra de novo.

A Administração e as Ideias não entram nesse roteiro porque precisam de uma conta da equipe. Elas usam as mesmas regras de rolagem.

## Parte 51: o Painel mais funcional

**A pesquisa** (rápida, em material da GameAnalytics, da Unity e da PlayFab):
- os números de todo dia ficam no topo;
- cada gráfico tem de levar a uma decisão;
- o funil mostra onde o jogador novo desiste;
- o "onde se morre" mostra onde o jogo está difícil demais.

**O que mudou:**
- **alertas no topo**, em "O que olhar agora", cada um com o botão que leva à aba certa:
  - as criações esperando aprovação;
  - um monstro com 40% ou mais das quedas;
  - uma região com 50% ou mais das quedas;
  - 35% ou mais das partidas em Derrota;
  - menos da metade dos novos jogando a 1ª partida;
- **uma frase em cada gráfico**, por exemplo "A maioria cai em Média: 55% das quedas" ou "Em média, 1,8 partida por dia; o melhor dia foi 24/11 (14)";
- **clicável:**
  - um dia no gráfico de partidas mostra as partidas e o ouro daquele dia;
  - um monstro ou uma região mostra quantas partidas e o botão "Abrir o Balanceamento";
  - na linha do tempo, quem fez (e o jogador punido ou corrigido) abre na aba Jogadores;
- **atualiza sozinho a cada minuto**, sem recarregar a página, e mostra "Atualizado às 02:18".

As regras ficam em `regras/painel.js`, com testes.

**Limite:** a lista das partidas de um dia precisaria de uma função nova no banco (SQL). Para não depender de SQL rodado às pressas antes da entrega, o detalhe do dia mostra o número de partidas e o ouro.

**O dono jogando** (a conta Pitufo), nos dois modos:
- **no modo dev:** a partida, a Caravana (a viagem com a cena inteira), o online (o `testar:rede` usa o dono no modo dev) e o save;
- **em "Jogar normalmente":** o Reino sem as ferramentas de teste, a Caravana com as paradas, a Preparação e a partida abrindo. O roteiro sai sem terminar a partida, para não registrar uma partida falsa no seu ranking.

## Testes

| Teste | Resultado |
|---|---|
| Unitários | 1.256 passando (novos: o save da névoa grande, o rastro, as zonas neutras, o botão de tela cheia, as frases e os alertas do Painel) |
| Lint e build | ok |
| Antes do push da 48 | Floresta 109, Reino 88, armas 17, celular 205, janelas 64, rotas 23, Administração 78, justa 22, rede 35 |
| Parte 49 | `testar:caravana` 28/28 (com o dono jogando normalmente), Floresta 109/109 |
| Partes 50 e 51 | `testar:celular` 280/280 (com o dedo em cada lista e o botão de tela cheia), Administração 78/78 |
| No site, depois do push | `conferir:site` 11/11, `testar:celular:publicado` 183/183, `testar:rede:publicado` 8/8 (o online no site com 2 contas e as rotas `/dev`) |

**O que os testes acharam e eu corrigi:**
- a grade da Forja com uma fileira só no celular;
- o painel do meio da Forja segurava o dedo (não deixava a tela rolar);
- o botão de tela cheia encostando no "Falar com Gunnar";
- **na internet lenta, a tela da partida online ficava em branco por uns segundos** enquanto a parte do jogo dela chegava (aparecia no site, com as imagens levando 5 s cada). Agora aparece "Abrindo…" no meio da tela.

## Decisões minhas

- **O resultado da Caravana:** não achei o "voltar para o começo" no código de agora; corrigi as duas causas de save que encontrei (acima).
- **O botão de tela cheia** é só o ícone ⛶, na borda direita, porque um botão com texto encostava em outros botões nas lojas.
- **No celular, as grades não rolam por dentro:** a tela ou o painel em volta é que rola.
- **O detalhe de um dia no Painel** não mostra a lista das partidas (precisaria de SQL novo).

## Para o grupo

A página com os prints: https://claude.ai/artifact/7e8po6JiTJaBe1Xs43VG7X (privada; compartilhe pelo botão Share).

## Commits no `main` (com push)

- `d7e4f9c`: o fim da Fase Extra (as regras novas no `CLAUDE.md` e nas skills);
- `5efd305`: a Parte 48 (o merge do `extra`);
- `04b9085`: a Parte 49;
- `55a407c`: as Partes 50 e 51;
- `bc0231d`: **um erro meu, corrigido.** No commit das Partes 50 e 51 entraram por engano dois arquivos temporários da raiz (`zi0gRODb` e `zikFxLfv`, zips de 13,9 MB criados às 09h20 por algum programa). Tirei os dois do git; eles continuam no seu disco, e você pode apagar se não forem seus. Também entraram as artes novas do Claude do chat em `documentacao/arte-chatgpt/` (já autorizadas) e uma linha nova no `.gitignore` (`*.zip`), que não foi minha;
- `b07fe6a`: o "Abrindo…" das telas que demoram e o registro;
- o último commit, com o resultado do online no site.
