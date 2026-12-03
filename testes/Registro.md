# Registro dos testes

**15/11/2026 — ARTE-SACERDOTE-CETRO:** inspeção visual em 1× e 8×. Importador do Ateliê e equivalência dos 4.096 pixels RGBA do comando com o PNG conferidos. [Relatório](2026-11-15-sacerdote-64-cetro-antigo.md).

**15/11/2026 — ARTE-SACERDOTE-64-R2:** comparação visual com a referência em 1× e 8×, equivalência dos 4.096 pixels RGBA entre JSON e PNG e importação pelo núcleo do Ateliê. [Relatório](2026-11-15-sacerdote-64-r2.md).

**15/11/2026 — ARTE-SACERDOTE-64:** revisão visual em 1× e 8× sobre fundo claro e escuro. Conferidos os 4.096 pixels RGBA do JSON, do PNG e da composição pelo núcleo do Ateliê. Ampliação 8× conferida pixel a pixel. [Relatório](2026-11-15-sacerdote-64.md).

**15/11/2026 — ARTE-TANQUE-64:** conferidos 4.096 pixels RGBA entre o JSON e o PNG nativo e os blocos de 8 × 8 da prévia. Revisão visual em 1× e 8× sobre fundos claro e escuro. Solas na linha y=62. [Relatório](2026-11-15-tanque-64-perna.md).

**12/11/2026 — Miniaturas 32, rodada 3:** rosto do Tanque 60/60 pixels iguais ao recorte preferido da referência anexada; Mago integralmente idêntico, roupa do Sacerdote e corpo/equipamento do Arqueiro preservados. Dimensões, alpha, alinhamento e igualdade entre folha/individuais conferidos. Inspeções antes/depois dos rostos e elmo. [Relatório](2026-11-12-personagens-32-r3.md). Zero gerações adicionais.

**12/11/2026 — Miniaturas 32 × 32, rodada 2:** 5/5 PNGs e células da folha idênticos, alpha binário, pés na linha 31 e alturas 29/30/31/29/26 (Mago/Guerreiro/Tanque/Sacerdote/Arqueiro). Inspeções ampliadas sucessivas de rostos e equipamentos; nenhum componente solto de um ou dois pixels. Sem integração ou testes do jogo. [Relatório](2026-11-12-personagens-32-r2.md).

**12/11/2026 — Arte das cinco classes:** cinco PNGs 64 × 64 e folha 320 × 64 conferidos, transparência binária, pés alinhados e alturas ordenadas; folha idêntica pixel a pixel aos individuais, sem componentes soltos de um ou dois pixels. Revisão visual concluída. Sem teste do jogo, pois o lote ainda é externo. [Relatório e avaliação visual](2026-11-12-personagens-64.md).

Tudo o que já foi testado: os testes automáticos de cada parte (o Claude roda no fim de cada uma), os problemas achados e o que foi feito, e os testes à mão (o Pablo e o grupo marcam aqui). As situações de teste à mão estão em [Roteiros.md](Roteiros.md).

## 1. Cada parte

| Parte | Data | Testes automáticos (`npm test`) | Lint e build | Roteiro do navegador | Teste à mão | Commit |
|---|---|---|---|---|---|---|
| Etapa 4 (regras) | 05/10 | 231 passando | ok | — | — | (com a Fase 0) |
| Fase 0 (base) | 06/10 | 266 passando | ok | — | — | `d938108` |
| 5a (arena, quadrados) | 06/10 | ok | ok | ok | Pablo aprovou (06/10) | `1143420` |
| Ajustes da 5a + 5b (colisão, IA, desmaio, habilidades) | 06/10 | 411 passando | ok | 116 de 116 | Pablo aprovou (07/10) | `e0c8d93` |
| 5b.1 (IA em três níveis, tremor, linha de tiro) | 07/10 | 449 passando (38 novos) | ok | 133 de 133 | Pablo aprovou (07/10) | `55a6025` |
| 5c (pausa, Q, F, fim com números reais, HUD, M) | 07/10 | 513 passando (64 novos) | ok | 202 de 202 | Pablo aprovou (08/10) | `5dcd43f` |
| 5d (Sacerdote sempre curando; um nível da IA não atrapalha o outro) | 08/10 | 530 passando (17 novos) | ok | 215 de 215 | esperando o fim da Fase 1 | local |
| 5e (DOC-003: ataques, esquiva e cores na documentação) | 08/10 | 530 passando | ok | — (só documentação) | esperando o fim da Fase 1 | local |
| 7a (TASK-079: contratos na Guilda) | 08/10 | 539 passando (9 novos) | ok | 222 de 222 | esperando o fim da Fase 1 | local |
| 7b (TASK-071: pentágono, Seleção, Árvores e HUD do Reino) | 08/10 | 544 passando (5 novos) | ok | 226 de 226 | Pablo aprovou a Fase 1 (08/10) | `a3567b7` |
| 5f (cura do Sacerdote sem pausa) | 08/10 | 544 passando | ok | 225 de 226 (a falha foi do teste, corrigida); aura ligada 100% do tempo | na Fase 2 | local |
| Fase 2, 8a a 9a (contas, sessão única, save na nuvem, ranking e histórico) | 08/10 | 608 passando (64 novos) | ok | 225 de 226 (a falha: dois mobs nascendo encostados, 0 px; intermitente, já registrada na 2e) | — | `c3313d3` (local) |
| Fase 2: configuração conferida e TEST-007 com o Supabase de verdade | 09/10 | 611 passando (3 novos) | ok | `testar:contas`: 51 de 52 na rodada do Pablo (a falha era do teste) e 51 de 51 depois da correção; `conferir:configuracao`: tudo certo | esperando o teste da Fase 2 | `bcda545` |
| Fase 2 publicada na Vercel (`main`) | 09/10 | 611 passando | ok | `conferir:configuracao`: tudo certo no site publicado; checagem no site: ranking carregou do banco, a conta A entrou (Reino com TesteA), a partida mostra só a faixa das teclas, nenhum erro no console | esperando o teste da Fase 2 | `f2afdf2` e seguinte (no GitHub) |
| Fase 3, 3a a 3e (Floresta, câmera, regiões, mobs, minimapa, Ponto de partida) | 09/10 | 653 passando (45 novos) | ok | arena 226 de 226 (as duas intermitentes da Fase 1 corrigidas); `testar:floresta` (novo) 45 de 45 | esperando o teste da Fase 3 | `e78687d` (local, ramo `fase-3`) |
| Fase 3, 3f a 3h (coleta, drops, mochila da partida, Boss e TEST-005) | 09/10 | 660 passando (7 novos) | ok | arena 226 de 226 (3f) e `testar:floresta` 65 de 65; TEST-005: 60 FPS de média em 2 minutos de pior cenário | esperando o teste da Fase 3 | `c6aab73` (ramo `fase-3`) |
| Fase 4, 4a a 4m (catálogo, Mochila, mochila da partida, Tab/E/R, Mercado, Forja, Árvores, missões, conquistas, som, minijogos e TEST-006) | 10/10 | 792 passando (132 novos na fase) | ok | arena 227 de 227 (duas rodadas seguidas); `testar:floresta` 68 de 68 (61 FPS no pior cenário); `testar:reino` (novo, com os 7 casos do TEST-006) 30 de 30 | publicada; o teste à mão do Pablo é em paralelo | `fase-4` juntado no `main` |
| Fim da Fase 3: push do ramo e prévia da Vercel (regra antiga) | 09/10 | — | ok | `conferir:configuracao` na prévia: Supabase, segurança, links de e-mail, contas de teste e o endereço principal ok; **a prévia pede login da Vercel** (Deployment Protection ligada), então o conferidor não consegue olhar dentro dela. `testar:contas`: 12 de 13 (ranking sem login e segurança ok); parou antes do login porque a conta de teste A estava aberta em outra aba ("Conta em uso"), a rodar de novo com ela fechada | esperando o teste da Fase 3 | ramo `fase-3` |
| Fase 3 publicada no endereço principal (regra nova: um endereço só) e correção do quadro do minimapa | 10/10 | 660 passando | ok | arena 226 de 226; `testar:floresta` 3 rodadas seguidas com 65 de 65 antes de publicar e 68 de 68 com a correção do quadro (3 conferências novas: zona segura, domínio do Boss e as telas de 1280×720 e 1920×1080); `testar:contas` 52 de 52 no `npm run dev` e **54 de 54 no endereço principal** (`testar:contas:publicado`); `conferir:configuracao` ok, menos o padrão antigo das prévias no Supabase (com o Pablo) | **Pablo aprovou a Fase 3 (10/10)** no endereço principal | `0f6f062` (Fase 3) e as duas correções do quadro (`e7bbd59` e `f9df987`) |
| Fase 4 publicada no endereço principal | 10/10 | 792 passando | ok | a Vercel publicou o `17f14d9` (deploy "success"); `conferir:configuracao`: tudo certo, com 1 aviso (a senha mínima de 8 no painel do Supabase, com o Pablo), e o endereço principal com o último `main`; `testar:contas:publicado`: **54 de 54** (a Floresta abre no site, sem barra de teste) | o teste à mão do Pablo é em paralelo (RE-01 a RE-16) | `17f14d9` |
| Arte: o jogo pronto para receber as imagens (A1 a A5) | 10/10 | 814 passando (22 novos) | ok (no build, a arte e o som saem como arquivos separados, conferido com uma imagem de teste) | `testar:arte` (novo) 36 de 36, com imagens de teste; arena 227 de 227; `testar:floresta` 68 de 68 (60 FPS no pior cenário); `testar:reino` 30 de 30; `conferir:arte` (novo): 0 de 221 imagens da lista (nenhuma arte ainda) | roteiros AR-01 a AR-05, quando o Pablo quiser (ou quando a arte chegar) | ramo local `arte` |
| Fase 4.5: interface intuitiva (Mochila, Mercado, Forja, Guilda, Preparação, mochila da partida, Salão, Reino, o "?") | 11/10 | 828 passando (14 novos, de `regras/interface.js`; 9 testes de tela atualizados para as telas novas) | ok | `testar:reino` 41 de 41 (11 conferências novas da interface: filtros, trocas, Catálogo, o "?", o aviso de conquista, a comparação da Forja, a receita, a Preparação); `testar:arte` 39 de 39 (3 novas: moldura e quadradinho de teste, o ícone em 64 px nítido, o símbolo de comprar); arena 227 de 227; `testar:floresta` 68 de 68 (60 FPS); prints de antes e depois em `testes-do-navegador/telas/` (claro e escuro) | roteiros UI-01 a UI-16 | ramo local `interface` |
| Fase 4.5 e arte publicadas no endereço principal | 11/10 | 828 passando | ok | a Vercel publicou o `dddd224`; `conferir:configuracao`: tudo certo, com 1 aviso (a senha mínima de 8 no painel do Supabase) e o endereço principal com o último `main`; `conferir:site` (novo, como convidado): **11 de 11** (Reino, Mochila, Mercado, Catálogo, Forja, Guilda e o "?" no ar, sem painel DEV e sem erro no console); `testar:contas:publicado`: parou na entrada, 12 de 13, porque a conta de teste A estava em uso noutra sessão (o save dela foi da versão 59 para a 151 desde a Fase 4: alguém jogando com ela); rodar de novo com ela fechada | o teste à mão do Pablo é em paralelo (UI-01 a UI-16) | `dddd224` |
| Ajustes da versão final, partes 0 a 10 (skills do Claude Code, telas intuitivas, descartar, itens no chão, tela cheia, HUD transparente, minijogos diários, hitbox menor, carregamento, arco que carrega, Tanque) | 14/10 | 884 passando (56 novos: trilha e dica, descarte, itens no chão, tela cheia, rodadas do dia, carregamento, arco, escudo, ferramenta de Agilidade) | ok | arena 235 de 235 (novas: HUD translúcido, hitbox menor, arco rápido x cheio no boneco, puxando anda mais devagar, Arqueiro aliado carrega); `testar:floresta` 72 de 72 (60 FPS no pior cenário; novas: anel e 30 s do drop, natural com a mochila cheia, pisca, corredor estreito, Tanque leva o pisão); `testar:reino` 60 de 60 (novas: trilha, dica, Esc, confirmação, descarte no Reino e na partida, tela cheia com clique de verdade, 1920×1080 com a mira certa, rodadas do dia, falha do download com "Tentar de novo"); `testar:arte` 39 de 39; prints de antes e depois de 36 telas (claro e escuro) | roteiros VF-01 a VF-20 | ramo local `ajustes-finais` |
| Ajustes da versão final publicados no endereço principal | 14/10 | 884 passando | ok | a Vercel publicou o `2425a55` (deploy "success"); `conferir:configuracao`: tudo certo, com 1 aviso (a senha mínima de 8 no painel do Supabase) e o endereço principal com o último `main`; `testar:contas:publicado`: **54 de 54**; `conferir:site` (convidado): **11 de 11** | o teste à mão do Pablo é em paralelo (VF-01 a VF-20) | `2425a55` |
| Ajustes na partida, partes 2, 3, 1 e 4 (teletransporte, passar pelos aliados, mochila estilo Minecraft, escudo contra golpe forte) | 14/10 | 920 passando (36 novos: salto máximo e `limitarPasso`, saída das paredes sem pular, passagem pelos aliados, item na mão, R no aliado que mais precisa, limite do escudo e os limites novos do balanceamento) | ok | `testar:paredes` (novo) 9 de 9 (100 pontos de parede; maior passo do Líder 13,9 px por quadro; nenhum outro corpo saltou); arena 254 de 254 (novas: seção 36, escudo contra golpe forte; seção 37, campo aberto, corredor, canto e fuga pelo grupo); `testar:floresta` 73 de 73 (60 FPS de média no pior cenário; nova: a investida do Boss rompe o escudo do Tanque do começo); `testar:reino` 68 de 68 (novas: grade com item na mão, lixeira, filtro que apaga, a MOCHILA no meio com o Líder parado, caixinha do item, E com o mouse, metade, jogar no chão, fechar devolve); `testar:arte` 39 de 39 | roteiros AP-01 a AP-11 | ramo local `ajustes-partida` |
| Ajustes na partida publicados no endereço principal | 14/10 | 920 passando | ok | a Vercel publicou o `dd76b41` (deploy "success"); `conferir:configuracao`: tudo certo, com 1 aviso (a senha mínima de 8 no painel do Supabase) e o endereço principal com o último `main`; `testar:contas:publicado`: **54 de 54** | o teste à mão do Pablo é em paralelo (AP-01 a AP-11) | `dd76b41` |
| Visual novo, partes A a D (Mago descartado e Guia de Arte refeito; o Reino e o Mapa com as imagens do Pablo e as áreas clicáveis; a identidade visual em todas as telas) | 20/10 | 920 passando | ok | `testar:reino` 84 de 84 (16 novas: as placas e os desenhos do Reino levam ao lugar certo com clique de verdade, o brilho, a legenda e o cursor ao passar o mouse, a área no mesmo lugar da imagem, o Mapa com cadeados, o contorno que acende, a Tundra que não abre, o castelo, a Fazenda e a Floresta, tudo em 1366×768 e em 1920×1080); arena 254 de 254; `testar:floresta` 73 de 73 (60 FPS); `testar:paredes` 9 de 9; `testar:arte` 39 de 39; prints de antes e depois das 36 telas (claro e escuro) | roteiros VN-01 a VN-07 | ramo local `visual-novo` |
| Visual novo publicado no endereço principal | 20/10 | 920 passando | ok | a Vercel publicou o `a7f4b58` (deploy "success"); o projeto do Supabase estava **pausado** (plano grátis, sem uso por alguns dias; o endereço sumia e as contas e o ranking não respondiam, o convidado jogava normal): reativado pela conexão do Supabase; depois, `conferir:configuracao` tudo certo (1 aviso, a senha mínima no painel) com o endereço principal no último `main`, e `testar:contas:publicado` **54 de 54** (a primeira rodada, com o banco recém-acordado, perdeu 3 conferências por lentidão; a segunda pegou a conta A ainda presa) | roteiros VN-01 a VN-07 | `a7f4b58` |
| Camadas do Reino e do Mapa com as peças do Pablo (as geradas e os recortes de 20/10 rejeitados e tirados; as 27 imagens dele no jogo, sem perda, com a Árvore de Habilidades, a frente dela e as nuvens; muralha em duas; animações com as peças dele; botões parados) | 21 e 22/10 | 932 passando (novos: a fumaça do vulcão que sobe e as nuvens que voltam por trás da copa; tirados os testes das animações sem peça) | ok | `testar:camadas` **34 de 34** (clique pelo desenho no meio de cada prédio, da Árvore, de cada bioma e lugar, e nada entre os objetos, em 1366×768, 1920×1080 e tela cheia; contorno, teclado, animações, opção e "reduzir movimento"); `testar:reino` 84 de 84; `testar:botoes` 52 de 52; `testar:floresta` 73 de 73; `testar:paredes` 9 de 9; `testar:arte` 39 de 39; `conferir:arte` acha as 27 peças. `testar:navegador` (arena): 253 de 254 nas últimas rodadas; as falhas variam ("EM RECARGA", o corredor estreito, os mobs no Tanque) e são de tempo. **Comparado com o código de antes destas mudanças:** na partida, o tempo de cada quadro é o mesmo (60 por segundo) e nenhuma animação do cenário continua rodando; o "EM RECARGA" falhou também no código de antes (o segundo aperto chega 0,6 s depois do primeiro) | o Pablo, com as imagens dele lado a lado (CM-01 a CM-09) | (este) |
| Camadas com as peças do Pablo publicadas no endereço principal | 22/10 | 932 passando | ok | a Vercel publicou o `8008ce1` (deploy "success" no GitHub; o código publicado já tem as peças novas); `testar:contas:publicado` **54 de 54**. O `conferir:configuracao` ficou dizendo "ainda não começou" mesmo depois do deploy pronto: descompasso dele com a API do GitHub, a olhar | o Pablo, no site | `8008ce1` |
| Parte 0 (ramo `jogo-dezembro`): tela cheia de mentira no Edge escondido, semente fixa dos mobs nos roteiros, arco da IA conferindo a linha ao soltar, aliados sem atacar o cervo, fila de partidas guardada no navegador, SQL 004, documentação planejada e diagramas 02 e 03 | 21/11 | 939 passando (8 novos) | ok | arena 254 de 254 (pela placa de vídeo: na bateria, o SwiftShader cai para 18 FPS também no `main`); Floresta 73 de 73 (60 FPS, mínimo 50); Reino 84 de 84 (antes parava em 50 de 53); camadas 34 de 34; paredes 9 de 9; botões 52 de 52; arte 39 de 39 | — | (ver o commit da Parte 0) |
| Parte 1 (super velocidade e teletransporte, só no dev) | 22/11 | 946 passando | ok | no commit `81132c4`: arena 254/254, Floresta 77/77 (FPS 60, mínimo 55), Reino 84/84, camadas 34/34, paredes 9/9, botões 52/52, arte 39/39; no site: `conferir:configuracao` tudo certo (com a conferência nova), contas 54/54 | — | `3c4071b` no `main` |
| Parte 2 (bonecos de quadradinho dos 5 personagens) | 22/11 | 959 passando | ok | no commit `bd3859b`: arena 254/254, Floresta 77/77 (FPS 60, mínimo 54), Reino 84/84, camadas 34/34, paredes 9/9, botões 52/52, arte 39/39; no site: tudo certo, contas 54/54 | — | `5cb80b3` no `main` |
| Parte 3 (atributos no combate, aura com dano, imunidade por atacante, simulador) | 22/11 | 974 passando | ok | no commit `be434f8`: arena 254/254, Floresta 77/77 (FPS 60, mínimo 55), Reino 84/84, camadas 34/34, paredes 9/9, botões 52/52, arte 39/39; no site: tudo certo, contas 54/54 | — | `7da5785` no `main` |
| Parte 4 (bonecos e bichos em blocos, aura do Sacerdote aliado com inimigo perto) | 23/11 | 977 passando | ok | arena 254/254, Floresta 77/77 (pior cenário: 56 FPS na Parte 3 → 60 com as poses guardadas em textura; a 1ª versão caía a 35), Reino 84/84, camadas 34/34, paredes 9/9, botões 52/52, arte 39/39; no site: tudo certo, contas 54/54 | — | `4967aa8` no `main` |
| Parte 5 (Floresta grande e fixa: caminho em "S", zonas em polígono, zonas neutras, minimapa com janela e mapa inteiro na pausa, Guardião fora) | 23/11 | 984 passando | ok | arena 254/254, Floresta 78/78 (FPS 60, mínimo 48, 5% piores 56), Reino 84/84, camadas 34/34, paredes 12/12 (amostra de 48 dos 922 pontos da beira da mata), botões 52/52, arte 39/39 (o roteiro cria o Guardião; a grama com imagem segue a forma da zona) | — | `a0782a1` no `main`; site: `conferir:configuracao` tudo certo, `conferir:site` 11/11 (contas: a conta TesteA estava aberta em outro lugar, "Conta em uso"; repetir) |
| Parte 6a (Lobo Alfa e a matilha, animais pacíficos, território pela área, bando que acorda junto) | 23/11 | 990 passando | ok | arena 254/254, Floresta 86/86 (FPS 60, mínimo 53), Reino 84/84, camadas 34/34, paredes 12/12, botões 52/52, arte 39/39 | — | `716ca76` no `main`; site: `conferir:configuracao` tudo certo; contas: entrou e passou de 38 de 39 (a espera do Resumo estourou com o script de fotos rodando junto) |
| Parte 6b (acampamentos goblin: paliçada, fogueira, lanceiro, arqueiro e xamã; bando e território; aliados sem briga com acampamento dormindo e com o xamã primeiro) | 24/11 | 998 passando | ok | Floresta 92/92 (FPS 60, mínimo 49), arte 39/39, paredes 12/12, camadas 34/34, botões 52/52; Reino 84/84, arena 254/254 (na tomada; na bateria, 31 FPS e 252/254 em conferências de tempo). **Roteiros:** o `fechar` das ferramentas não fechava mais o Edge escondido (o msedge.exe repassa para outro processo e sai): dezenas ficaram abertos e as páginas pararam de abrir; agora fecha também pelo perfil temporário | — | `2cd915f` no `main`; site: tudo certo, contas 54/54 |
| Parte 6c (forte goblin com muros, portões e torres; Orc; Aranha-Mãe com a teia que prende) | 24/11 | 1.001 passando | ok | Floresta 98/98 (FPS 60, mínimo 50), arena 254/254, Reino 84/84, camadas 34/34, paredes 12/12, botões 52/52, arte 39/39 (na tomada; nenhum Edge sobrando) | — | `7f9af5b` no `main`; site: tudo certo, contas 54/54 |
| Parte 6d (o Ogro, chefe da Floresta: pancada, investida e arremesso; bônus 600; couro e Cinto do Ogro; missão e conquista do chefe) | 24/11 | 1.002 passando | ok | Floresta 101/101 (FPS 60, mínimo 55), arena 254/254, Reino 84/84 (o roteiro aceitava a missão pelo nome antigo), camadas 34/34, paredes 12/12, botões 52/52, arte 39/39 | — | `2fe63ba` no `main`; site: tudo certo, contas 54/54 |
| Parte 7 (Caravana no lugar do Ponto de partida: início de graça e 4 zonas neutras de 70 a 675 de ouro; o preço sai no fim; se a partida cair, nada é cobrado) | 24/11 | 1.008 passando | ok | Floresta 105/105 (FPS 60, mínimo 57), arena 254/254, Reino 84/84, camadas 34/34, paredes 12/12, botões 52/52, arte 39/39; roteiros passam pela Caravana (`aba.passarPelaCaravana`) | — | `0f433a6` no `main`; site: tudo certo, convidado 11/11, contas 54/54 |
| Parte 8 (números das regiões: faixas Fácil 1–6, Média 7–15, Difícil 16–28, Ogro ~30; mobs mais fortes, dano, XP e velocidade por região; metas como testes do simulador) | 24/11 | 1.024 passando (13 metas) | ok | Floresta 105/105 (FPS 60, mínimo 56; o roteiro dá vida de sobra ao Líder de teste contra o Ogro), arena 254/254 (a conferência de tempo da fuga oscila: 218 de 220 numa rodada), Reino 84/84, camadas 34/34, paredes 12/12, botões 52/52, arte 39/39 | — | `e2fdbe6` no `main`; site: tudo certo, contas 54/54 |
| Parte 9 (NPCs do Reino: Bartolomeu, Gunnar e a Mestra Isolda; apresentação, falas, menu; `npcsConhecidos` no save) | 24/11 | 1.031 passando | ok | Reino 84/84, botões 52/52, camadas 34/34, arte 39/39, paredes 12/12, Floresta 105/105 (FPS 60, mínimo 56), arena 254/254. **Roteiros:** a conferência "fuga com F" exigia 220 px fixos, impossível desde a Parte 3 (o Mago anda 182 px/s × 1,2 s = 218): agora é 90% da velocidade de verdade do Líder; a do xamã olha 6 s em vez de 3 | — | `e38128b` no `main`; site: tudo certo, contas 54/54 |
| Parte 10 (pesca visual no Lago: o Líder em blocos com vara, linha e boia; o "!" ao afundar; a vara sobe e o peixe pula) | 24/11 | 1.031 passando | ok | Reino 84/84, botões 52/52, camadas 34/34, arte 39/39, paredes 12/12, Floresta 105/105 (FPS 61, mínimo 56), arena 254/254 (tudo de primeira, na tomada; nenhum Edge sobrando) | — | `9d0aad2` no `main`; site: tudo certo, contas 54/54, convidado 11/11 (o `conferir:site` passou a passar pelo NPC) |
| Partes 11 e 11b (DPS das classes, forte em 3 partes com os pontos de perigo, Caravana pela partida típica, sem dica no Mercado/Forja/Guilda, mobs para as metas; Fazenda e Mina desenhadas) | 26/11 | 1.044 passando | ok | Reino 86/86 (com a Fazenda e a Mina), botões 52/52, camadas 34/34, arte 39/39, paredes 12/12, Floresta 109/109 (o forte por partes, os perigos no mapa, a Caravana nova; FPS médio 56, mínimo 50), arena 254/254. Na bateria, a medição de FPS, camadas e botões travaram no vigia e o Reino falhou num fade; na tomada, tudo passou. O Reino ganhou uma espera do fade (até 2 s) e a Forja passou a conferir que não há dica | — | `9ace646` no `main`; site: convidado 11/11, contas 54/54 |
| Parte 12 (documentação final: diagramas 02, 04, 05 e o 06 novo; 56 protótipos no claro e no escuro com `npm run prints -- prototipos`; situação real dos RFs e RNFs; matriz completa; Conceito 21.10 e 22 com o PDF pelo Word; os pontos de perigo menores no mapa da pausa) | 26/11 | 1.044 passando | ok | Floresta 109/109 (FPS médio 61, mínimo 56; a única mudança no jogo foi o CSS dos pontos de perigo). O `npm run prints -- prototipos` passou pelas 56 telas nos dois temas | — | `1ca36c8` no `main`; site: convidado 11/11, contas 54/54 |
| Parte 13 (música e efeitos feitos em código; o nome do jogo num lugar só na Tela inicial, na aba e no carregamento; README na raiz; Ogro com 3.000 de ouro e Caravana 3.115; SQL 005; Conceito 16, 17, 21.11 e 22) | 27/11 | 1.058 passando (14 novos: partitura, som, nome do jogo) | ok | arena 254/254, Floresta 109/109, Reino 86/86, paredes 12/12, botões 52/52, camadas 34/34, arte 39/39 e o novo `testar:som` 30/30 (nada antes do clique, M, música de cada tela, efeitos, WAVs sem estourar), todos na tomada. Roteiros à mão novos: SO-01 a SO-07 | — | `d5c3644` no `main`; site: convidado 11/11, contas 54/54 |
| Parte 14 (o jogo no celular e no tablet: toque, Gire o celular, controles da partida, mochila com o dedo, telas sem cortes com letra de 12 px, Modo leve, app instalável) | 28/11 | 1.079 passando (21 novos: toque, ponte, modo leve, manifesto) | ok | o novo `testar:celular` 197/197 (Pixel 7 e iPhone 14 deitados, a tela em pé, o caminho inteiro com o dedo, a Mina, a partida com joystick, mira automática, arco, habilidade, esquiva, mochila, mapa, pausa, mudo e Q; as telas em 640 × 360 e 932 × 430 sem nada cortado; FPS 60 no celular emulado e, com o processador 8× mais lento, 16 FPS e o Modo leve ligando sozinho com o aviso). Computador: Floresta 109/109, Reino 86/86, paredes 12/12, botões 52/52, camadas 34/34, arte 39/39, som 30/30. **Arena: 184 de 191, igual no `main`** (com o Edge 158 o roteiro longo cai para 14 FPS e as conferências de tempo falham; não é da Parte 14). Prints do celular: 56, nada cortado. Roteiros à mão novos: CE-01 a CE-08 | — | ramo `mobile` |
| Partes 15 e 16 (Administração: papéis, Como entrar, modo dev, 8 abas, código de 6 dígitos; Salão com pódio, Configurações com interruptores e volume, botões do canto, teclas novas e o mapa grande) | 28/11 | 1.121 passando (42 novos: administração, balanceamento publicado, metas, criações, zoom do mapa, conquistas com data, volume) | ok (o Ateliê montado fica fora do lint) | Floresta 109/109 (o passo 10 passou a usar um aliado de pé: caído não volta, de propósito), Reino 86/86, paredes 12/12, botões 54/54 (a Administração fica fora: o convidado volta ao Reino), camadas 34/34, arte 39/39, som 30/30 (o mudo pelas Configurações), celular 197/197 (o botão Mapa abre o mapa grande; em 640 × 360 o "?", o Salão e a Mochila da Preparação mudaram de lugar no toque). **Arena: 184 de 191, as mesmas 7 da Parte 14** (Edge lento no roteiro longo). O SQL 006 **ainda não rodado**: a Administração com o banco não foi testada; as abas Balanceamento e Criação conferidas pela sonda. Contas 52/52; no site (`8e6b9da`): contas 54/54 (o roteiro aceita o pódio: com até 3 jogadores não há tabela), celular 168/168, convidado 11/11, configuração ok. Protótipos: 60 prints no claro, escuro e celular. Roteiros à mão novos: AD-01 a AD-09 e TN-01 a TN-06 | — | publicado (`8e6b9da`) |
| Parte 18 (pixel art da Floresta na escala única 1,25: chão, água animada, beiras curvas, árvores, pedras e enfeites; os 5 heróis do Pablo com as mãos e os pés mexidos em código e a arma da classe; mobs, animais, Ogro e NPCs com andar, aviso e ataque) | 28/11 | 1.130 passando (pose do herói, golpe, nomes da arte) | ok | Floresta 109/109 (60 FPS), arte 39/39 (agora espera a pixel art do Ogro, da aranha, do javali e do cervo), Reino 86/86, camadas 34/34, botões 54/54, paredes 12/12, som 30/30, celular 197/197 | — | `b26cc49` no `main` |
| Parte 19 (Floresta em leque: o contorno do desenho do Pablo, 30.400 × 19.950, mar e penhascos, regiões em manchas, dois rios com pontes, matas e pedras gigantes, Campos seguros; população 1,5× e Caravana 0,6 → 0,4) | 28/11 | 1.138 passando (o mapa em leque reescrito) | ok | Floresta 109/109 (60 FPS no pior cenário; o Líder do roteiro fica invencível desde a faixa livre; o mar, o rio e a ponte no lugar das paredes de mata), paredes 5/5 (água e mar contam como parede; nenhum teletransporte), Reino 86/86, botões 54/54, camadas 34/34, celular 197/197. Da entrada ao chefe: ~2 min pela grade, perto de 3 andando | — | `86fcd22` no `main`; site: configuração ok |
| Parte 20 (Tela inicial com a fogueira e os heróis; o dia e a noite pelo tema na Tela inicial, no Reino, no Mapa e na partida) | 28/11 | 1.136 passando (fogo, faíscas, cor da noite) | ok | botões 54/54, camadas 34/34, celular 197/197, Reino 86/86, Floresta 109/109. A noite do Reino conferida pelo brilho do print (61,7 de noite contra 107,5 de dia) | — | `0f8af71` no `main` |
| Parte 21 (mob e NPC criados com o corpo e o comportamento de uma lista pronta entram sozinhos no jogo; SQL 008 a rodar) | 28/11 | 1.143 passando (7 novos das criações) | ok | o novo `testar:criacoes` 11/11 (um mob de cada corpo e de cada comportamento nascendo na região, o bando de 3, o pacífico fugindo, o NPC falando), Floresta 109/109, arte 39/39. **Arena: 185 de 191**, as mesmas de antes (Edge lento no roteiro longo) | — | `d58ca61` no `main` |
| Parte 22 (fechamento: requisitos RF69 a RF72, casos de uso, histórias, matriz, Conceito 21.14 e o PDF de 29 páginas, protótipos refeitos, README com a equipe, lista final da entrega) | 28/11 | 1.143 passando | ok | só documentação; os protótipos saíram do `npm run prints` (claro, escuro e celular). Roteiros à mão novos: PA-01 a PA-08. **Site** (`b0ad8cf`): configuração ok, celular 170/170 (com a conferência nova: o convidado não vê a barra de teste), contas 54/54 na 2ª rodada (na 1ª, o ranking com o título da equipe, certo desde o SQL 006, e um Resumo que demorou e não se repetiu). O `conferir:configuracao` deixou de acusar a barra de teste no código: desde a Parte 15 ela vai de propósito, só para a equipe no modo dev | — | `b0ad8cf` no `main` |
| Antes da 23 (SQL 007 e 008 rodados) | 29/11 | — | — | `conferir:equipe` dono e Lucas ok; `testar:administracao` banco 48/48; com a tela, **61/61** (29/11, 12h35, depois de corrigir duas conferências do roteiro: o `clicar` não devolve nada e o botão das Configurações era procurado por uma classe antiga, por isso o roteiro não saía da conta e a deixava "em uso"); o novo `testar:criacoes:banco` 7/7 (um mob com imagem aprovado de verdade chega ao jogo do convidado; recusado no fim) | — | `357f6ec` |
| Parte 23 (a Floresta recortada do mapa do mundo: montanhas como parede, progressão em diagonal até o mar, três rios, ilhotas, mapa de papel) | 29/11 | 1.164 passando no fim da 28 (o recorte, o espelho, as montanhas, a progressão, as ilhotas fora do alcance) | ok | Floresta 109/109, paredes 6/6 (montanha conta como parede), arte 39/39 | — | `357f6ec` |
| Parte 24 (zoom 2,4; escudo e arco em volta do corpo pela mira; a espada desce; 16 direções e 4 quadros) | 29/11 | (no total acima) | ok | Floresta 109/109 (escudo pela mira com o zoom), botões 56/56 | — | `afcc967` |
| Parte 25 (a Caravana com o cocheiro Seu Tobias, o mapa das paradas com cadeado e a viagem da carroça) | 29/11 | (no total acima) | ok | Floresta 109/109, Reino 88/88, celular 205/205 (a Caravana no toque sem nada encavalado) | — | `1d087ee` |
| Parte 26 (trava de desempenho: 25 mobs ativos, orçamento da busca de caminho, tetos de efeitos e sons, Modo leve automático no computador) | 29/11 | (no total acima) | ok | o novo `testar:desempenho` 7/7: 217 mobs juntos a 52 FPS (antes 2), 9 FPS sem travar com a CPU 4× mais lenta, 56 FPS no celular | — | `32df1fd` |
| Parte 27 (o duelo para 2 jogadores no mesmo aparelho) | 29/11 | 9 novos do duelo (no total acima) | ok | Reino 88/88 (o duelo pelo teclado), celular 205/205 (os dois controles de toque), camadas 34/34, som 30/30, criações 11/11; arena 181/191 (o Edge escondido a 13 FPS no roteiro longo, como desde a Parte 14) | — | `d84e67d` |
| Parte 28 (documentação: RF73 a RF76, RNF17, UC57, HU55, matriz, diagramas 02, 04 e 06, Conceito 21.15 e o PDF, especificação do professor item por item, roteiros PB-01 a PB-09; protótipos refeitos; o mapa grande abre com a Floresta inteira) | 29/11 | 1.164 passando | ok | protótipos: 62 no claro, 62 no escuro e 63 no celular, nada cortado nem pequeno (com o duelo, a viagem da Caravana e o mapa grande com a Floresta inteira). **Site:** configuração ok (o endereço principal com o último main, `c5dad5d`), celular no site 174/174, contas no site 54/54 | — | `c5dad5d` no `main` |
| Parte 29 (a tela é o limite: `ALCANCE_VISAO`, zoom pela largura do mundo, mira e itens menores) | 29/11 | 1.170 passando (`visao.test.js` novo) | ok | `testar:armas` 17/17 (a largura do mundo 740 no computador e no celular, a carga máxima até a borda, a bola do Mago, nenhum mob além do alcance) | — | `d631a16` |
| Parte 30 (as armas espelhadas, o escudo em pé, o arco na frente, a aljava nas costas) | 29/11 | 1.174 passando | ok | `testar:armas` 17/17 (os 5 dos dois lados, o escudo nas 4 posições, o arco para cima) | — | `a69f1c0` |
| Partes 31 e 32 (a justa de ritmo no lugar do duelo; o conversor de arte) | 29/11 | 1.191 passando (`justa.test.js` novo) | ok | `testar:justa` 16/16 (duas teclas juntas, dois dedos juntos, a última escolha, o choque, a vitória, o empate, os sons); `converter:arte -- --testar` 13/13 (os 11 desenhos do Pablo idênticos); Floresta 109/109 (o grupo dentro da tela no Alfa, no acampamento e na Aranha-Mãe), Reino 88, celular 203 sem falhas, botões 58, paredes 6, arte 39, camadas 34, som 30, desempenho 7, criações 11, arena 185/191 (tempo do Edge escondido). protótipos: 63 no claro, 63 no escuro e o celular sem nada cortado (com a justa). **Site:** a justa no ar, celular no site 174/174; contas no site 38/39: o roteiro trava num fim de partida pelo Q com vários Edges escondidos abertos (a aba quase para; jogando à mão no site com a conta C, o Q e o Resumo funcionam; contas no jogo local 52/52) | — | `b8db217`, `69d658f`; `1d01e5b` no `main` |
| Parte 33 (o Jogador 2 da justa ataca com o ponto e defende com a tecla depois dele; a bola do Mago a 65%) | 29/11 | 1.195 passando (4 novos do Jogador 2) | ok | `testar:justa` 19/19 (teclas de verdade do Jogador 2: ponto, ";", "/" do ABNT2 e Ctrl direito; o ataque do J2 no choque; o Atacar e o Defender do lado direito no toque), `testar:armas` 17/17, Floresta 109/109, arena 179/191 (tempo do Edge escondido) | — | no `main` |
| Parte 34 (Fase Extra: aprendizados e as skills desempenho-phaser e pixel-art-do-jogo) | 30/11 | — (só documentação) | — | — | — | `0fc64c4` (local, ramo `extra`) |
| Parte 35 (otimização medida: o chão numa camada, os corpos invisíveis fora da lista de desenho, a busca de obstáculos mais rápida, telas pesadas à parte) | 30/11 | ok (com o teste de equivalência do caminho: 500 caminhos sorteados) | ok | `medir:desempenho` (36 mil → 4,4 mil objetos; todos os mobs 30 → 38 FPS, medianas de 3), arte 39, Floresta 109, armas 17, paredes 6, desempenho 7, celular 203 (depois de corrigir o botão da justa no Mapa) | o Pablo ver | `da5502c` |
| Parte 36 (os NPCs na base humanoide do Pablo; a criação humanoide mexe como os heróis) | 30/11 | ok | ok | criações 11/11, Reino 88/88 | o Pablo ver | `756f6a5` |
| Parte 37 (o Painel visual da Administração; SQL 009) | 30/11 | ok (o registro da partida com o Líder, a região e quem derrubou) | ok | prints do Painel com os dados de EXEMPLO (claro, escuro, celular); `testar:administracao` não rodado (usa a conta do dono e o 009 ainda não rodou) | o Pablo ver | `9cd4fd3` |
| Parte 38 (o Ateliê em página própria e o Banco de Ideias; SQL 010) | 30/11 | 1.196 passando | ok | `testar:ideias` 10/10 (a parte do banco pulada: o 010 ainda não rodou) | o Pablo ver | `157e33b` |
| Parte 39 (a justa mais bonita; N e M do Jogador 2) | 30/11 | 1.201 passando (5 novos: N e M, nenhuma tecla repetida, a base humanoide) | ok | `testar:justa` 22/22 (N e M de verdade, o rodapé, o quadro em 1,8 ms com a CPU 4× mais lenta) | o Pablo ver | `c8b4202` |
| Parte 40 (multiplayer em rede, protótipo só no dev) | 30/11 | 1.222 passando (17 de `rede.test.js`) | ok | `testar:rede` 12/12 (dois navegadores escondidos pelo Supabase Realtime: a sala, os dois andando, suave, a trapaça cortada, a IA voltando, o anfitrião saindo) | o Pablo ver (duas janelas: normal e InPrivate) | `64108ac` |
| Parte 41 (3 propostas de tela inicial, só no dev) | 30/11 | 1.224 passando | ok | `prints:propostas` 11/11 (as opções de sempre nas 3; claro, escuro e celular sem nada cortado) | o Pablo escolher | `e60d4c5` |
| Fim da noite da Fase Extra (conferência geral) | 30/11 | 1.224 passando | ok (pacote principal 229 KB comprimido) | Floresta 109/109 (na 1ª vez, 108/109: o FPS do pior cenário deu 44 com o notebook lento; a medida lado a lado Parte 35 × agora não mostrou piora, 41 × 55 FPS com todos os mobs, e a 2ª vez deu 60 FPS), celular 203/203, Reino 88/88, botões 62/62 | — | — |
| Parte 42 (subida das Partes 34 a 37 aprovadas pelo Pablo; a camada única de janelas: o "Como jogar" por baixo do nome do jogo) | 01/12 | 1.196 passando | ok | `testar:janelas` 46/46 (novo: cada janela em cada tela, claro, escuro e celular, pelo `elementFromPoint`), Floresta 109/109, armas 17/17, celular 203/203, desempenho 7/7, Reino 88/88, botões 58/58, Administração 67/67 (com o SQL 009) | o Pablo ver o "Como jogar" | `main` |
| Parte 43 (rotas /dev com React Router, guarda no banco, Ateliê em tela inteira) | 01/12 | 1.232 passando (6 da guarda) | ok | `testar:rotas` 23/23 (novo), `testar:administracao` 78/78, `testar:ideias` 14/14 | o Pablo ver | `0c64cd3` (extra) |
| Parte 44 (a escolha do tipo de partida) | 01/12 | 1.241 passando | ok | celular 205/205, Reino 88/88, Floresta 109/109, janelas 64/64 | o Pablo ver | `80a65bf` (extra) |
| Parte 45 (a partida online com combate) | 01/12 | 1.240 passando (partidaOnline 5, rede 17) | ok | `testar:rede` 17/17 (3 navegadores: lista da rede, pedir, recusar, aceitar, classe bloqueada, combate, convidado caindo, fim com o save no banco, anfitrião caindo; banda ~1,1 KB/s no anfitrião), Floresta 109/109, desempenho 7/7 | o Pablo testar com 2 janelas | extra |
| Parte 47 (a partida online no fim: desmaiar, assistir, sair com a parte; golpes animados; itens para quem entrou; celular; sala de 3) | 01/12 | 1.248 passando (partidaOnline 12, rede 18) | ok (pacote principal 268 KB comprimido) | `testar:rede` 35/35 (3 navegadores, B num Pixel 7 emulado: joystick e ataque de toque online; o aviso e o bote do lobo e o tiro da aranha na tela do convidado; o item pego por quem entrou e a corrida de dois pelo mesmo item; desmaio com a contagem, levantado, assistir e Tab; sair com a parte com a prévia (30 de ouro, 1% de taxa, 25 de XP) e o save de B no banco, o de C sem mudar; a Pedra e "Assistir até o fim"; o anfitrião desmaiado assiste e sai; C recebe o Resumo e a parte; B e A caindo; banda ~28 mensagens/s contadas com 3), Floresta 109/109, Reino 88/88, janelas 64/64, celular 205/205 (na 1ª vez 203: o "Beta" com letra pequena no celular, corrigido), arena 184/191 (as falhas de tempo de sempre) | o Pablo testar com 2 janelas (PC-14) | extra |
| Parte 48 (o `extra` inteiro no `main` e no site) | 02/12 | 1.248 passando | ok | Floresta 109, Reino 88, armas 17, celular 205, janelas 64, rotas 23, Administração 78, justa 22, rede 35; no site: `testar:rede:publicado` (o online no site com 2 contas: a lista da rede, o pedido, a partida, o Resumo; as rotas `/dev` abertas direto) | o Pablo testar o online pelo site | `5efd305` |
| Parte 49 (o mapa descoberto salvo, as zonas neutras, o rastro) | 02/12 | 1.251 passando | ok | `testar:caravana` 28/28 (cada parada de ponta a ponta, com a cena e pulando; convidado, dono no modo dev e dono jogando normalmente; o mapa, o rastro e as paradas depois de fechar e abrir), Floresta 109/109 | o Pablo ver o rastro no Tab | `04b9085` |
| Partes 50 e 51 (o celular de verdade; o Painel mais funcional) | 02/12 | 1.256 passando | ok | `testar:celular` 280/280 (o dedo em cada lista, o botão de tela cheia; achou a grade da Forja espremida e o painel que segurava o dedo), Administração 78/78; no site: `conferir:site` 11/11, `testar:celular:publicado` 183/183, `testar:rede:publicado` 8/8 (depois do "Abrindo…", `b07fe6a`: na internet lenta a tela online ficava em branco), janelas 64/64 | o Pablo jogar no celular | `55a407c`, `b07fe6a` |

## 2. Problemas achados na parte 5c e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| O relógio do Phaser continuava correndo na pausa: os 30 s do desmaio e as recargas andavam com o jogo pausado. Vinha das partes 5a e 5b. | Lendo o código para a 5c | A partida ganhou um relógio próprio, que para na pausa e com a aba escondida. O roteiro confere que ele não anda na pausa. |
| 6 testes automáticos falharam depois da mudança no fim da partida. | `npm test` | Esperado: eles usavam o formato antigo (resultado sem números). Foram reescritos com os números reais. |
| O "Foco!" aparecia no HUD mesmo com a IA básica, quando alguém caía; só que o foco só existe na avançada. | Print do roteiro | Agora o "Foco!" e a contagem do foco só valem com algum aliado na IA avançada. |
| O texto "Fuga (F): 21%" do HUD saía partido em pedaços, com espaços sobrando. | Roteiro do navegador (198 de 200) | O texto virou um pedaço só no HUD. |
| O teste da fuga esperava uma taxa e veio outra: durante os 5 s, o Sacerdote ressuscitou o Líder (que andou) e os aliados derrotaram mobs (mais ouro). O jogo seguiu as regras; o teste é que estava mal montado. | Roteiro do navegador (198 de 200) | O teste agora tira os mobs, desliga a ajuda e a Ressurreição antes de derrubar o Líder. |
| O Balanceamento.md mostrava alguns tempos errados: a recarga da Ressurreição com 18 s (é 180 s), a da Provocação com 1 s (é 10 s) e a fragilidade com 1 s (é 10 s). Só o documento estava errado: o jogo usava os valores certos. | Lendo o documento gerado | O gerador do documento foi corrigido. |
| O script que escreve no Conceito (Word) não achava o parágrafo novo no fim do documento. Nada foi salvo nas tentativas que falharam. | Atualizando o Conceito | O script passou a achar o parágrafo pelo número dele. |

Depois das correções: 513 testes automáticos passando, lint e build ok, roteiro do navegador com 202 de 202 (rodado mais de uma vez).

## 2b. Problemas achados na parte 5d e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| O Sacerdote só curava em combate e quem estivesse abaixo de 70%; na IA básica, ficava parado e não ia até quem precisava. | Pablo, jogando a 5c | Regra nova: cura sempre que alguém não está com a vida cheia (caídos, o mais ferido, empate → Líder). |
| Com alguém ferido o tempo todo, a aura ficou ligada só 50% do tempo (3 s ligada, 3 s esperando a recarga de 6 s). | Medição no roteiro do navegador | Proposta de ajuste mandada ao Pablo no fim da Fase 1 (ele pediu para perguntar antes de mudar). |
| O teste do Guerreiro avançado falhou: os outros aliados derrotavam o mob em meio segundo e todo mundo voltava a "seguir" antes da conferência. O jogo estava certo. | Roteiro do navegador (213 de 215) | O mob do teste ganhou muita vida, e a conferência lê o plano assim que ele muda. |

## 2c. Problemas achados na parte 7a e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| Uma rodada do roteiro ficou parada por 6 horas na seção 2 (o computador dormiu no meio). | Roteiro do navegador | Vigia novo: se ficar 4 minutos sem nenhuma conferência, o roteiro para sozinho, avisa e fecha o navegador e o Vite. |
| "IA avançada no canto: ninguém treme" falhou (alguém andou 32 px). A seção anterior deixava gente ferida, e o Sacerdote agora vai curar fora de combate: andar para curar não é tremor. | Roteiro do navegador | O teste enche as vidas antes de medir e diz quem se mexeu. O desvio também ficou mais firme: o lado escolhido para contornar alguém não troca de um quadro para o outro. |
| "Todos caem durante a fuga" não virava Derrota: com o computador lento, o Sacerdote usava a Ressurreição num caído entre um clique e outro. | Roteiro do navegador | O teste desliga a ajuda e põe a Ressurreição em recarga antes de derrubar todo mundo. |

## 2d. Problema achado na parte 7b e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| No canto, com a IA média e a avançada, o Guerreiro e o Arqueiro ficavam rodando (uns 30 px por segundo) sem parar: o desvio da 5d os fazia contornar quem estava parado para chegar à vaga exata, e no canto não havia espaço. | Roteiro do navegador (224 de 226) | Perto do Líder ("seguir"), não há desvio: qualquer ponto da zona confortável serve. O desvio continua para ir lutar, curar ou voltar quando está longe. |

## 2e. Testes que dependiam da velocidade do computador (parte 5f)

| O que aconteceu | O que foi feito |
|---|---|
| Numa rodada, 4 conferências antigas falharam sem nada ter mudado no jogo: dois mobs "encostados" por 0,04 px, um corpo 2 px dentro da pedra no aperto (risco já conhecido, de até cerca de 6 px), um pulo de 127 px contra o limite de 120 e o tremor no canto (IA média). Na rodada seguinte, todas passaram. | O tremor ganhou um relatório completo (plano, parado, voltando, desvio, distância e velocidade de cada aliado) para a próxima vez dizer a causa. As outras ficam de olho: se voltarem, o limite ou o jogo é revisto. |
| A seção 27 esperava 300 de ouro e veio 312: os aliados derrotaram um mob entre a "foto" e o fim. A taxa bateu (4%). | O teste tira os mobs antes. |

## 2f. Fase 2 (contas): o que foi achado e o que falta

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| Com o banco ainda sem o SQL, o Login e o ranking mostravam "Algo deu errado (PGRST202)". | Olhada nas telas novas com o Supabase de verdade | O erro de "tabela ou função que não existe" virou "As contas estão indisponíveis agora. Dá para jogar como convidado." (com teste). |
| Abrir o link de senha nova numa aba que já estava no jogo só mudava o `#` do endereço e não recarregava a página. Com o e-mail isso não acontece (o link abre do zero), mas o roteiro precisava abrir do zero. | Olhada nas telas novas | O roteiro das contas abre uma página em branco antes de cada endereço. |
| Revendo o SQL: alguém poderia gravar um número gigante no próprio save (ouro = 10^30, por exemplo) e derrubar o ranking de todos. | Revisão antes de mandar o SQL ao Pablo | A função que salva recusa números fora de limites folgados (ouro e monstros até 10^12, nível até 1000, até 10 personagens). |
| O lint barrou o estado do jogo sendo lido de dentro do caminho das contas na hora de desenhar. | `npm run lint` | O caminho das contas recebe a fila de partidas como parâmetro; ele não lê o estado sozinho. |

**TEST-007 com o Supabase de verdade (09/10).** Depois de o Pablo configurar o Supabase e a Vercel, o `npm run conferir:configuracao` deu "tudo certo" e o `npm run testar:contas` rodou duas vezes:

| Rodada | Resultado | O que aconteceu |
|---|---|---|
| Pablo, 09/10 | 51 de 52 | "A aba Por classe tem a escolha da classe" falhou por erro do teste: ele procurava os botões de classe depois de já ter ido para a última aba. Todo o resto passou, inclusive a passagem do convidado para a conta B (que só dá para testar enquanto a conta é nova). |
| Claude, 09/10 | 51 de 51 | Com o teste corrigido e duas conferências novas: trocar a classe no ranking "Por classe" e fechar a aba sem sair liberando a conta na hora. A passagem do convidado foi pulada (a conta B já tem save). |

Também apareceu e foi arrumado: na tela Senha nova sem um link válido, a mensagem era "Algo deu errado (Auth session missing!)". Agora diz para abrir o link do e-mail ou pedir outro em "Esqueci minha senha" (com teste). E o "token vencido" (jwt expired) era tratado como link expirado; agora pede para entrar de novo.

O que o TEST-007 conferiu: ranking sem login (6 abas), dois navegadores na mesma conta ("Conta em uso"), duas abas do mesmo navegador, save no banco ao começar e terminar a partida, histórico e destaque no ranking, save antigo recusado (pelo banco e pelo jogo, que carrega o mais novo com aviso), conta A tentando ler, criar, alterar e apagar coisas da B (tudo barrado), queda de internet (nada trava; tudo sobe quando volta), Sair e fechar a aba liberando a conta na hora, convidado virando conta, link expirado, senha nova sem link, Supabase fora do ar (o convidado continua) e nenhum erro no console.

**Publicação (09/10):** a pedido do Pablo, a Fase 2 foi para o `main` antes do teste visual, e a Vercel publicou em `https://jogo-rpg-six.vercel.app`. Na primeira conferência do site publicado, o conferidor acusou "chave secreta no código": era alarme falso (a biblioteca do Supabase só tem o começo `sb_secret_`, para conferir o tipo da chave). O conferidor passou a procurar uma chave de verdade (`sb_secret_` seguido da chave, ou uma chave antiga com o papel service_role).

**Ainda falta:** o teste à mão (CT-01 a CT-17).

## 2g. Fase 3 (Floresta): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| Na Floresta, o navegador escondido dava uns 24 FPS e o Líder andava "devagar". A lógica do jogo gastava só 0,2 ms por quadro: o lento era o desenho sem placa de vídeo (SwiftShader), e o Phaser encurta o tempo dos quadros quando a página não tem foco. | Medição no roteiro novo | O desenho da Floresta virou imagens feitas uma vez só, em pedaços escondidos fora da tela, e a mata deixou de ser desenhada por cima do fundo. O roteiro da Floresta passou a usar a placa de vídeo: 60 FPS. |
| A flecha do Arqueiro não acertava mais o boneco de treino (arena). | `testar:navegador` (224 de 226) | A busca rápida de obstáculos incluía o boneco como parede. Os tiros e a linha de tiro voltaram a olhar só pedras e árvores. |
| "Inimigos criados nascem em lugar livre" falhava de vez em quando (0,04 px), desde a Fase 1. | `testar:navegador` | Eles nasciam a 4 px uns dos outros e se encostavam passeando. Agora nascem com 24 px de folga, e a conferência mede sobreposição de verdade (mais de 1 px), não o contato normal da física. |
| "Sem pulo: em 0,1 s nenhum aliado foi longe" falhava de vez em quando (122 a 127 px). | `testar:navegador` | Entre o comando e a medida havia um print, que às vezes deixava passar 0,3 s. A medida passou a ser feita em exatamente 0,1 s do relógio do jogo. |
| O Boss nascia a 590 px da entrada do domínio ("Muito difícil"), dentro do raio em que ele percebe o grupo (620 px): quem nascesse ali já seria visto. | `testar:floresta` | O Boss foi para o fundo do domínio (740 px da entrada), com um teste que garante a distância. |
| No dia da publicação, o `testar:floresta` deu 64 de 65 algumas vezes, cada vez numa conferência diferente (o tiro do clique, a mira parada, a câmera andando, o lobo que desiste). O jogo não tinha mudado: eram conferências que dependiam de sorte. | `testar:floresta` (rodado de novo antes de publicar) | O tiro passou a contar só a flecha nova do Líder (as dos aliados somem no meio); a mira usa a posição real do Líder (um aliado pode empurrá-lo uns pixels); a câmera é conferida pelo quanto andou junto com o Líder, não pela velocidade; o lobo do teste ganhou vida de sobra (os aliados o matavam) e sai do jogo no fim da seção dele. O teste da câmera punha o Líder dentro de uma árvore (o jogo o empurrava para fora) e às vezes um mob da Fácil parava na frente: agora usa uma faixa sem obstáculos e tira os mobs do caminho. No fundo da Floresta, o Líder sozinho às vezes caía para o Boss (Derrota, como deve ser) e a partida acabava no meio do roteiro: o roteiro liga o Invencível nesse passo. |
| O `testar:contas` ainda clicava em "Início do bioma", que desde a Fase 3 só aparece com outra região descoberta, e usava ferramentas que só existem no `npm run dev`. | Revisão antes de rodar no site publicado | O roteiro clica no "Início do bioma" só se a tela aparecer, faz as conferências do banco pelo Node (com a mesma conta) e ganhou o `testar:contas:publicado`, que roda no endereço principal (lá a partida termina com Q) e confere a Floresta, o Mapa sem a arena e a partida sem a barra de teste. |
| No print do jogo publicado (1366×768), "Região: Zona segura" quebrava em duas linhas no quadro estreito do minimapa e empurrava o "Mochila 0/8" para baixo da faixa do HUD, por cima do mapa ("Domínio do Boss" também). | Print do `testar:contas:publicado` | Embaixo do minimapa vai só o nome da região, numa linha (o texto inteiro fica na dica do mouse). |
| Depois disso, o print ainda mostrava as duas linhas cortadas: o quadro não tinha altura para o minimapa e duas linhas, e o navegador espremia o texto (7 px de altura para uma letra de 10 px). A conferência nova não pegava, porque só olhava a faixa do HUD. Acontecia em todas as telas (o HUD muda de tamanho junto com a tela). | Print ampliado e medida em 1280×720, 1366×768, 1600×900 e 1920×1080 | Na Floresta, o quadro ficou mais alto (94% do HUD); as linhas de texto nunca encolhem, e o minimapa encolhe sem distorcer se faltar espaço. O `testar:floresta` confere que o mapa, a região e a mochila ficam inteiros dentro do quadro (nada cortado, nada espremido), em 1366×768, 1280×720 e 1920×1080, na zona segura e no domínio do Boss. |
| Fase 4: na arena, "apertando, ninguém entra mais que 6 px em ninguém" falhou em 2 de 4 rodadas (9,7 e 14,4 px entre dois aliados) e passou nas outras duas, com o mesmo código. Nada da Fase 4 mexe no movimento; é o risco já registrado do aperto contra a pedra (de até uns 6 px). | `testar:navegador` | Fica anotado para a Fase 5 (polimento): rever o limite ou a separação no aperto. Uma rodada da Floresta tinha parado 4 minutos, mas era o jeito como o roteiro foi deixado rodando (preso ao terminal); rodado do jeito certo, foi até o fim. |
| Fase 4: as conquistas dão ouro, e a primeira Grande Vitória da arena concluía "Volta triunfal" (+100): a conta do ouro no save mudou. | `testar:navegador` | A conferência passou a somar a recompensa das conquistas novas daquela partida e ganhou uma conferência própria da conquista. |
| Fase 4: "com inimigo a menos de 250 px, a ajuda não anda" falhou uma vez (53 ms de ajuda contados, contra o limite de 50 ms, quando o mob passa da beira dos 250 px por alguns quadros) e passou nas rodadas seguintes. | `testar:navegador` | Intermitente, sem relação com a Fase 4 (desmaio e ajuda não mudaram). Fica para a Fase 5, junto com o aperto contra a pedra. |
| Fase 4: o Resumo passou a listar só o que foi coletado com E; a madeira do botão de teste "Encher mochila" não aparece mais lá (vai para a Mochila do Reino do mesmo jeito). | `testar:floresta` | A conferência do Resumo foi atualizada; a do save continua conferindo a Mochila do Reino. |
| O `conferir:configuracao` seguia o redirecionamento da prévia protegida e conferia a página de login da Vercel, sem dizer que a prévia estava fechada. | `conferir:configuracao` com `ENDERECO_DA_PREVIA` | Agora ele não segue o redirecionamento: se a prévia mandar para o login da Vercel, aparece "FALTA a prévia pede login da Vercel", com o caminho para desligar a proteção. |
| Conferências do roteiro novo que dependiam de outros mobs por perto (o lobo que desiste, o cervo que não ataca) e de mobs que se mexem depois de nascer. | `testar:floresta` | O roteiro limpa os mobs em volta antes desses testes e confere onde cada mob nasceu (a casa dele), não onde está depois. |

## 2h. Arte (antes das imagens): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| A arena parou na conferência 52 com "Cannot read properties of undefined (reading 'scene')": a página tinha voltado à Tela inicial. | `testar:navegador`, na primeira rodada | Não era do jogo: o `vite.config.js` foi mudado com o roteiro rodando, e o Vite recarregou a página. Na rodada seguinte, sem mexer em nada, 227 de 227. Regra para os próximos testes: não mudar arquivos da pasta `programacao` com um roteiro do navegador rodando. |
| Nas Árvores e na Preparação, a linha passou a começar com um espaço (o ícone, vazio sem arte, vinha antes de um espaço), e o roteiro do Reino não achava "Força" nem "Poção de vida" no começo da linha. | `testar:reino` | O ícone fica colado ao nome (o espaço vem da margem do ícone, só quando a imagem existe). |
| "Com o grupo fora do território, o lobo desiste" falhou (e as duas conferências seguintes): o lobo sorteado tinha nascido perto da beira esquerda da região Fácil, e o roteiro punha o Líder no máximo em x = 1050, ainda dentro do território dele. | `testar:floresta` (intermitente, depende do sorteio dos mobs; não tem relação com a arte) | O roteiro escolhe o lado (esquerda, direita, cima ou baixo) cujo lugar livre fica de verdade fora do território. |
| No build, o Vite embute no código as imagens menores que 4 KB: com mais de 200 ícones, o código que abre o jogo ficaria uns 300 KB maior. | Revisão antes de rodar | `vite.config.js`: tudo o que vem de `src/assets/` sai como arquivo separado (conferido com uma imagem de teste: saiu como `.png` à parte, nada embutido). |

## 2i. Fase 4.5 (interface): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| O aviso de conquista ("Cofre cheio") ficava por cima das abas das telas até alguém clicar em OK. | Prints de antes | O aviso de conquista vai para o canto de cima, à direita, e some sozinho em 6 s. |
| As cartas de contrato ficaram altas e subiam por cima das abas e desciam até o "Voltar ao Reino". | Prints de depois (primeira versão) | O conteúdo da Guilda fica preso logo abaixo das abas, e as cartas ficaram mais baixas. |
| No "Antes e depois" da Forja, o botão Equipar ficava cortado embaixo. | Prints de depois | O item ali aparece compacto (nome, selos e função). |
| Os botões "Usar no Líder" e "Usar no aliado" saíam da janela da mochila da partida. | Prints de depois | Os botões quebram linha. |
| Na Floresta, o símbolo da Guilda (⚜) aparecia como emoji colorido. | Prints de depois | Trocado por ♜. |
| "Todos contornam a pedra e chegam perto do Líder" falhou uma vez (um aliado a 164 px; o limite é 160) e passou na rodada seguinte. Movimento não mudou nesta parte. | `testar:navegador` | A conferência espera até 6 s os aliados chegarem (antes media num instante fixo de 3,5 s). |
| "O retorno com Q mostra a Pedra de Retorno" falhou uma vez: um tiro inimigo ainda no ar deixava o grupo em combate, e o Q não começava. | `testar:arte` | O roteiro espera o grupo sair de combate antes de apertar Q, como o da arena. |
| Os testes do save comparavam o objeto inteiro e não esperavam o campo novo `itensVistos`. | `npm test` | O progresso inicial tem `itensVistos: []`, e o estado só marca os vistos quando a ação mudou o progresso. |

## 2m. Camadas do Reino e do Mapa (20 e 21/10): o que foi achado e o que foi feito

As peças geradas no PixelLab e os recortes de 20/10 foram **rejeitados** pelo Pablo em 21/10 ("ficaram feias") e saíram do jogo; o Reino e o Mapa passaram a ser montados com as peças que ele fez. Ficaram o código das camadas e a correção dos botões.

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| Os botões "desviavam para o lado": o `.botao:active` da identidade trocava o `transform` e apagava o `translate(-50%, -50%)` de quem é posicionado (o botão pulava meio tamanho ao clicar). | Pablo; `testar:botoes` (novo) | Nenhum estado do botão mexe em `transform`; apertado, só a sombra de dentro. A primeira tela espera a fonte em pixel (no máximo 2,5 s). |
| As peças geradas e os recortes da imagem inteira (20/10) ficaram feios. | Pablo (21/10) | Tirados do jogo, com os scripts que os faziam. O Reino e o Mapa usam as peças dele (`documentacao/Telas`), copiadas sem perda (cada pixel conferido). |
| No inventário, o Claude disse que o fundo do Reino tinha o moinho e a Árvore de Habilidades desenhados; não tinha. | Conferência em tamanho real (Claude) | O moinho entrou com as peças 08 e 09 (as pás giram). A Árvore entrou quando a peça dela chegou (abaixo). |
| A Árvore de Habilidades (11), a frente dela (12) e três nuvens chegaram durante o trabalho; a Árvore é outra árvore, e a busca pela imagem principal não achou lugar (bateu no limite da escala). | Pasta do Pablo, antes do commit | A Árvore foi encaixada pelo contorno da árvore da imagem principal (o alto da copa, a base do tronco e o meio); a frente, pelo fundo (diferença 31); as nuvens, no tamanho e na altura das da imagem principal. |
| As nuvens precisam passar atrás das montanhas, mas as encostas azuis têm quase a cor do céu. | Máscara do céu (prints) | Em cada coluna, o céu vai de cima para baixo até o primeiro pixel que não é céu; ao sair pela direita, a nuvem volta escondida atrás da copa do canto. |
| A muralha do Pablo é mais alta e mais grossa que o muro desenhado no fundo: por cima de tudo, escondia a Forja atrás da parede da direita. | Montagem de conferência | A peça foi cortada em duas, sem mudar pixel (as duas juntas dão a original): a de trás fica atrás dos prédios; a da frente, na frente do Mercado e da Forja. |
| Encaixada pela imagem principal, a muralha deixava aparecer uma torre do muro do fundo no canto de baixo à direita. | Montagem de conferência | Encaixada pelo muro do próprio fundo (a diferença caiu de 92 para 74). |
| As pás e o corpo do moinho, encaixados cada um sozinho, saíam em tamanhos diferentes. | Encaixe | Os dois vêm no mesmo quadro de 1254 × 1254: encaixados juntos (o eixo cai na frente do telhado). |
| O chão do Planalto não achava lugar (bateu no limite da escala) e deixava o mar aparecer dentro do anel de montanhas. | Montagem de conferência | Encaixado pelo buraco do anel. |
| A fumaça do vulcão, na imagem principal, sai pela borda de cima. | Encaixe | Presa pela ponta na cratera, como na imagem; na animação, nada dela passa abaixo da cratera. |
| A forma de escalar: a pixelada serrilha as peças grandes reduzidas (castelo, fazenda, mochila). | Prints comparados em 1366×768 e 1920×1080 | A suave em todas as peças das duas telas. |
| O lint não aceita zerar o estado dentro de um efeito (as peças que já chegaram). | `npm run lint` | Guarda os endereços das imagens que chegaram. |
| A arena falhou em conferências de tempo diferentes a cada rodada ("EM RECARGA" em 5 de 6, o corredor estreito em 2, os mobs no Tanque em 1). | `testar:navegador` | Comparado com uma cópia do código de antes: o tempo de cada quadro na partida é igual, nada do cenário roda escondido, e o "EM RECARGA" falhou lá também (1 de 2 rodadas). Fica registrado como intermitente (o texto dura 0,9 s e o segundo aperto às vezes não sai). |
| A regra de cor da lava pegava só a beira dos rios (sem o amarelo do meio), e a da água das cachoeiras só a espuma branca. | Conferência das máscaras (prints) | A lava vai do laranja ao amarelo; a água, do azul claro à espuma. |
| O print de 1920 × 1080 travava o Edge escondido (a janela dele é de 1366 × 768). | Prints do relatório | Os prints grandes saem em pedaços que cabem na janela e são emendados. |
| O ponto de "oceano" do roteiro caía no botão "Arena de teste" (só existe no `npm run dev`), que abria uma partida. | `testar:camadas` | Outro ponto de oceano, longe dos botões. |
| O lugar bloqueado do Mapa passou a ser `aria-disabled` (para receber o foco do teclado), e o roteiro procurava `disabled`. | `testar:reino` | O roteiro confere o `aria-disabled`. |

## 2l. Visual novo (20/10): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| O Mago chibi (estilo escolhido sem consultar o Pablo) foi rejeitado. | Pablo | Descartado com o ramo `arte-mago`; Guia de Arte refeito; teste de estilo aprovado antes de qualquer personagem. |
| A imagem do Reino em PNG tem 2,9 MB; com perda (WEBP), as bordas mudavam até 120 níveis de cor. | Conferência da imagem | WEBP sem perda (2,6 MB, pixel por pixel igual). |
| O driver e os roteiros acham a tela pelo título visível; o Reino escondeu o título. | Driver | O título escondido mantém a classe `titulo` (os roteiros continuam achando "Reino"). |
| O roteiro de prints procurava "Floresta" pelo texto exato, e o botão do mapa dizia "Floresta (Jogar)". | `npm run prints` | O texto escondido de cada lugar é só o nome; o detalhe vai no `title` e na placa. |
| A ligadura "fi" da Pixelify Sans saía como outra letra ("ficam" virava "Acam"). | Prints | Ligaduras desligadas. |
| O quadro de avisos da Guilda ficou com texto branco sobre pergaminho. | Prints | O quadro voltou a ser de madeira (tábuas em CSS). |
| A barra de teste quebrava em mais linhas com a fonte em pixel. | Prints | A barra de teste e o painel DEV ficam na fonte simples. |
| O print do Reino em 1920×1080 (PNG de mais de 4 MB) travou a conversa com o navegador. | `testar:reino` | Nessa seção, os prints saem em JPG. |
| A seção nova fechava a dica da Forja antes da seção que confere a primeira visita. | `testar:reino` | A seção nova não fecha as dicas (elas não cobrem as áreas clicadas). |
| O projeto do Supabase (plano grátis) estava pausado por falta de uso: o endereço sumia e as contas e o ranking não respondiam. | `conferir:configuracao` depois de publicar | Reativado pela conexão do Supabase (sem perder dados). Pode pausar de novo se ficar dias sem uso: aviso ao Pablo. |

## 2k. Ajustes na partida (14/10): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| **O Líder era teletransportado** encostado na mata: quem entrava num bloco de parede era tirado pela saída mais perto; se ela dava em outra parede, ia para a seguinte, do outro lado do bloco. Saltos de até 1.735 px na parede de cima da região Média (perto de x 2.878 a 4.066, y 513) e de 37 a 45 px nas árvores do domínio do Boss (perto de (5.655, 1.452) e (5.686, 1.748)). | `testar:paredes` (roteiro novo: anda encostado em todas as paredes, quinas e bordas, com um monitor de saltos por quadro) | `tirarDasParedes` sai pelo lado em que entrou menos, no máximo 12 px por quadro, e numa quina mais estreita que o corpo usa o outro eixo; o Líder não escorrega de lado; o anti-travamento nunca reposiciona o Líder. Depois: 9 de 9, maior passo do Líder 15,4 px por quadro. |
| Os testes antigos de movimento esperavam que uma chamada só resolvesse tudo (o que permitia o salto). | `npm test` | Passaram a rodar vários quadros (`quadros`), como o jogo. |
| No canto, a conferência "o Líder não para" contava o Líder parado na parede depois de chegar. | `testar:navegador` (seção 36) | A corrida no canto ficou mais curta (650 ms), só até chegar. |
| "Apertando, ninguém entra mais que 6 px em ninguém" contava o Líder passando de propósito por dentro do aliado encurralado. | `testar:navegador` (seção 9) | O par Líder e aliado atravessável não conta. |
| No corredor de 30 px, uma amostra mostrou dois aliados 3,6 px um dentro do outro (a física deixa uns poucos px num quadro e desfaz no seguinte). | `testar:navegador` (seção 36) | A régua de "em cima" ficou a mesma da seção 9 (mais de 6 px). |
| Clique rápido do arco com alcance 281 numa máquina lenta (limite 280). | `testar:navegador` | O limite foi para 315 (ainda bem abaixo dos 360 px do boneco). |
| A FPS da Floresta caiu para 11 a 39 numa rodada: a lógica media uns 4 ms e o desenho uns 5 ms por quadro, e o `main` mediu igual na mesma hora. | `testar:floresta` | Era a máquina ocupada (outro navegador rodando junto), não o código. Os roteiros com FPS rodam sozinhos. |
| No teste à mão, a mochila mostrou "Peso NaN": o item tinha sido posto na mochila pelo console, sem o peso. | Driver (teste à mão do Claude) | Não é defeito do jogo: todo item da mochila da partida vem com o peso. |
| O clique na lixeira não chegava: o painel `</> DEV` (só no `npm run dev`) fica por cima dela, e os prints escondem o painel. | `testar:reino` | O roteiro minimiza o painel enquanto mexe nas grades com o mouse. |
| O clique no último quadradinho caía fora: ele estava na parte da grade que precisa rolar. | `testar:reino` | O clique de verdade (`clicarNoElemento`) rola até o elemento antes de clicar. |
| O E apertado com a mochila aberta ficava guardado e pegava um item do chão ao fechar. | Lendo o código (parte 1) | Com o Líder parado (mochila aberta ou caído), a cena descarta o "acabou de apertar" das teclas. |
| Com a Força do começo (15, limite 32,5), nada da Floresta romperia o escudo do Tanque: a investida do Boss dava 22 (menos que a mordida de um lobo no domínio dele). | Lendo os números (parte 4) | A investida foi para 40 (provisório): rompe o escudo do Tanque do começo e é segurada a partir da Força 20. Conferido no `testar:floresta`. |
| Dois roteiros ao mesmo tempo (um na cópia do código, outro no projeto) disputaram o cache do Vite, e o segundo não abriu a página. | `testar:reino` junto com `testar:navegador` | Os roteiros rodam um de cada vez. |

## 2j. Ajustes da versão final (14/10): o que foi achado e o que foi feito

| O que aconteceu | Onde apareceu | O que foi feito |
|---|---|---|
| Com o escudo virado para o Boss, o Tanque não levava o pisão (ataque em área): todo golpe de inimigo passava pelo bloqueio. | Lendo o código (parte 10) | O escudo só segura golpe e tiro de frente (`escudoBloqueia`); o pisão entra como ataque em área. Conferido no `testar:floresta`. |
| Depois que o download do motor do jogo falha, o navegador guarda a falha: "Tentar de novo" sem recarregar a página não baixava de novo. | `testar:reino` (bloqueando o arquivo de propósito) | Nesse caso, "Tentar de novo" recarrega a página (o progresso continua salvo); quando só demorou, monta o jogo de novo sem recarregar. |
| Com no máximo 3 avisos, vários personagens subindo de nível ao mesmo tempo empurravam o aviso do Guerreiro para fora. | `testar:navegador` | Avisos do mesmo tipo que chegam juntos viram uma linha só. |
| As conferências de "em cima", bordas, pedras e desvios mediam pelo desenho (40 px); com o corpo menor, os desenhos podem se encostar. | `testar:navegador` e `testar:floresta` | Passaram a medir pelo corpo que colide (`entidade.raio`). |
| O roteiro da arena importa `dados/arenaDeTeste.js` direto no Node, onde `import.meta.env` não existe. | `testar:navegador` | `import.meta.env?.DEV`. |
| A conferência da trilha usava `\s` dentro do texto do roteiro, que virava só "s". | `testar:reino` | A conferência junta as linhas sem barra invertida. |
| Duas conferências do HUD mediam com pausa fixa (200 a 250 ms) e às vezes pegavam o quadro anterior. | `testar:navegador` | Esperam até o HUD mostrar (até 2 s). |
| "Logo de novo: aparece EM RECARGA" falhou uma vez (o texto aparece e some rápido) e passou nas outras rodadas. Nada de habilidades mudou. | `testar:navegador` | Registrado como intermitente; a acompanhar. |
| A janela da mochila da partida cobria o minimapa depois do HUD novo. | Prints de depois | Ela abre logo abaixo do grupo de cima à direita. |

## 3. Testes à mão

Marque aqui cada situação dos [Roteiros](Roteiros.md) que você testar: a data, quem testou, **passou** ou **falhou**, e o que viu. As partes 5a, 5b e 5b.1 já foram aprovadas pelo Pablo no teste visual de cada uma; vale testar de novo de vez em quando, porque partes novas podem quebrar coisas antigas.

| Código | Situação | Data | Quem | Resultado | Observação |
|---|---|---|---|---|---|
| RE-01 | Comprar sem ouro | | | | |
| RE-02 | Vender e recomprar | | | | |
| RE-03 | Missão de entrega depois de vender | | | | |
| RE-04 | Abandonar com ouro abaixo da multa | | | | |
| RE-05 | Arma de outra classe | | | | |
| RE-06 | Permanente com temporário ativo | | | | |
| RE-07 | Recarregar e conferir | | | | |
| RE-08 | Mochila do Reino | | | | |
| RE-09 | Forja: comprar e fabricar | | | | |
| RE-10 | Árvores: atributos e pergaminho | | | | |
| RE-11 | Árvores: habilidades | | | | |
| RE-12 | Mochila da partida (Tab, E e R) | | | | |
| RE-13 | Missão de matar | | | | |
| RE-14 | Conquistas | | | | |
| RE-15 | Som | | | | |
| RE-16 | Minijogos | | | | |
| AR-01 | Sem arte, nada muda | | | | |
| AR-02 | Fundo de uma tela | | | | |
| AR-03 | Conferir o que chegou | | | | |
| AR-04 | Um boneco animado | | | | |
| AR-05 | Ícone de um item | | | | |
| UI-01 | Mochila do Reino | | | | |
| UI-02 | Mercado, Comprar | | | | |
| UI-03 | Mercado, Vender | | | | |
| UI-04 | Mercado, Trocar | | | | |
| UI-05 | Catálogo | | | | |
| UI-06 | Forja, Equipar | | | | |
| UI-07 | Forja, Fabricar | | | | |
| UI-08 | Guilda, Missões | | | | |
| UI-09 | Guilda, Contratos | | | | |
| UI-10 | Preparação | | | | |
| UI-11 | Mochila da partida (Tab) | | | | |
| UI-12 | Salão da Glória | | | | |
| UI-13 | Reino | | | | |
| UI-14 | O "?" de cada tela | | | | |
| UI-15 | Tema escuro e 1366 × 768 | | | | |
| UI-16 | Aviso de conquista | | | | |
| FL-01 | Andar até a borda | | | | |
| FL-02 | Câmera e mira | | | | |
| FL-03 | Descobrir regiões e ver o minimapa | | | | |
| FL-04 | Nascer numa região descoberta e conferir a taxa | | | | |
| FL-05 | Fugir de um mob até ele desistir | | | | |
| FL-06 | Passar por um mob não hostil | | | | |
| FL-07 | Coleta com E | | | | |
| FL-08 | Mochila cheia com item no chão | | | | |
| FL-09 | Enfrentar o Boss | | | | |
| FL-10 | O grupo atravessa a Floresta sem ninguém ficar preso | | | | |
| FL-11 | 60 FPS no pior cenário (TEST-005) | | | | |
| FL-12 | A arena de teste só no desenvolvimento | | | | |
| CT-01 | Criar conta e confirmar o e-mail | | | | |
| CT-02 | Cadastro com problema (apelido, senha, e-mail) | | | | |
| CT-03 | E-mail não confirmado e Reenviar | | | | |
| CT-04 | Senha errada | | | | |
| CT-05 | Continuar como ... | | | | |
| CT-06 | Esqueci minha senha e Senha nova | | | | |
| CT-07 | Dois navegadores na mesma conta | | | | |
| CT-08 | Duas abas do mesmo navegador | | | | |
| CT-09 | Convidado virando conta | | | | |
| CT-10 | Conta antiga não mistura o convidado | | | | |
| CT-11 | O progresso segue a conta em outro computador | | | | |
| CT-12 | Sem internet | | | | |
| CT-13 | Ranking sem login | | | | |
| CT-14 | Ranking e histórico com conta | | | | |
| CT-15 | Histórico com mais de 20 partidas | | | | |
| CT-16 | Vercel em outra máquina | | | | |
| CT-17 | Jogo publicado sem as ferramentas de teste | | | | |
| T-01 | Seleção de classe com pentágono | | | | |
| T-02 | HUD do Reino | | | | |
| T-03 | Árvores de Habilidades | | | | |
| G-01 | Guilda: contrato temporário | | | | |
| G-02 | O temporário vai junto, mas não é Líder | | | | |
| G-03 | Uma partida a menos no contrato | | | | |
| G-04 | Contrato permanente | | | | |
| G-05 | Contratar sem ouro | | | | |
| SA-01 | Sacerdote: cura fora de combate | | | | |
| SA-02 | Sacerdote: o mais ferido primeiro | | | | |
| SA-03 | Sacerdote básico vai até quem precisa | | | | |
| SA-04 | Sacerdote avançado protegido | | | | |
| SA-05 | Sacerdote se cura | | | | |
| NV-01 | Desvio de quem está parado | | | | |
| NV-02 | Guerreiro avançado não espera o Tanque | | | | |
| A-01 | Andar e mirar | | | | |
| A-02 | Ataque de cada classe | | | | |
| A-03 | Esquiva | | | | |
| A-04 | Mob vermelho | | | | |
| A-05 | Atirador e escudo | | | | |
| A-06 | Invencível | | | | |
| B-01 | Encher grupo | | | | |
| B-02 | Contornar pedras e o canto do L | | | | |
| B-03 | Juntar todos | | | | |
| B-04 | Aperto contra a pedra | | | | |
| B-05 | Aliado parado na frente | | | | |
| C-01 | Ninguém treme (3 níveis) | | | | |
| C-02 | Folga | | | | |
| C-03 | Combate em cada nível da IA | | | | |
| C-04 | Linha de tiro | | | | |
| D-01 | Aliado levantado pela ajuda | | | | |
| D-02 | Área suja | | | | |
| D-03 | Ressurreição | | | | |
| D-04 | Perdido | | | | |
| D-05 | Líder caído | | | | |
| E-01 | Tecla 1 de cada classe | | | | |
| E-02 | Sem mana, em recarga, tecla vazia | | | | |
| P-01 | Pausar fora de combate | | | | |
| P-02 | Tentar pausar em combate | | | | |
| P-03 | Configurações em combate | | | | |
| P-04 | Sair de combate | | | | |
| P-05 | A pausa congela o relógio | | | | |
| Q-01 | Q e Q de novo | | | | |
| Q-02 | Q em combate | | | | |
| Q-03 | O combate interrompe o Q | | | | |
| Q-04 | Voltar ao Reino pela pausa | | | | |
| F-01 | O custo muda com a distância | | | | |
| F-02 | Aviso e Esc | | | | |
| F-03 | Fugir (F e F) | | | | |
| F-04 | Fugir em combate | | | | |
| F-05 | O Líder cai durante a fuga | | | | |
| F-06 | Todos caem durante a fuga | | | | |
| R-01 | Grande Vitória | | | | |
| R-02 | Vitória com um perdido | | | | |
| R-03 | Retorno forçado pelo Líder não levantado | | | | |
| R-04 | Derrota só com o Líder | | | | |
| R-05 | Derrota com o grupo inteiro | | | | |
| R-06 | O Resumo completo e "Jogar novamente" | | | | |
| R-07 | O save recebeu | | | | |
| R-08 | Botões de resultado da barra | | | | |
| X-01 | Monstro dá XP e ouro | | | | |
| X-02 | Subir de nível com mobs | | | | |
| X-03 | A IA muda na partida seguinte (29 → 30) | | | | |
| X-04 | De 69 para 70 com "Subir nível" | | | | |
| X-05 | O painel DEV não mexe no save durante a partida | | | | |
| K-01 | Testar foco | | | | |
| K-02 | Foco com alguém caído | | | | |
| K-03 | Sem foco na IA básica | | | | |
| M-01 | Mudo na partida | | | | |
| M-02 | O mudo fica salvo | | | | |
| M-03 | M digitando | | | | |
| CR-01 | Crítico | | | | |
| S-01 | Recarregar no meio não dá ganho | | | | |
| H-01 | HUD em 1366×768 | | | | |
| H-02 | Janela menor | | | | |

## 4. O que o roteiro automático do navegador confere (parte 5c)

As 202 conferências cobrem as partes 5a a 5c. As novas da 5c:

- **Pausa:** Esc em combate não pausa e mostra o aviso; Esc fecha a janela antes de tudo; na pausa, o relógio da partida não anda.
- **Retorno com Q:**
  - Q em combate não começa;
  - o combate a 1 s do fim faz a contagem voltar a 15 s;
  - fora de combate, ela corre de novo;
  - Q cancela;
  - o "Voltar ao Reino" da pausa usa a mesma contagem.
- **Fuga:** o aviso mostra o custo igual ao do HUD e não pausa; Esc cancela; F e F começam, mesmo em combate; Q não faz nada durante a fuga; o Líder cai e a fuga continua; todos caem e é Derrota.
- **Os 4 resultados**, cada um com a taxa conferida pela mesma conta da etapa 4:
  - Grande Vitória com +10%;
  - Vitória com um perdido;
  - Retorno forçado por fuga e pelo Líder não levantado;
  - Derrota só com o Líder, com o grupo inteiro e durante a fuga.
- **Save:** ouro, XP, monstros e partidas no save depois da partida; recarregar a página no meio não dá ganho nenhum.
- **XP, nível e IA:** subir do 29 para o 30 com um mob, aviso na hora, a IA muda só na partida seguinte (básica → média) e, de 69 para 70 com "Subir nível", média → avançada.
- **Foco:** "Testar foco" mostra o "Foco!" e a contagem, com no máximo 20% de erros (deu 0 de 8).
- **Tecla M:** liga e desliga em combate e fica salva; digitando num campo, não muta.
- **Crítico:** número "CRÍTICO" e mensagem no HUD.
- **HUD:** cabe em 1366×768, com e sem o grupo cheio, e na janela menor.

**14/11/2026 — Miniaturas 32 × 32, rodada 4:** Mago recebeu o padrão facial do Tanque e simplificação de tons; Guerreiro recebeu fenda em T no elmo; Sacerdote recebeu ajuste de cabelo/cobertura e cajado afastado; Arqueiro recebeu arco inclinado. Tanque intacto, roupa inferior do Sacerdote preservada. Arquivos em `programacao/arte-original/classes-pablo-32-r4-2026-11-14/finais/`. Ainda em avaliação, sem integração; zero gerações adicionais. Relatório: `testes/2026-11-14-personagens-32-r4.md`.

**14/11/2026 — Miniaturas, rodada 5:** Mago e Tanque da rodada 4 aprovados pelo Pablo e congelados (arquivos idênticos). Corrigidos somente: frente do elmo com leve orientação à direita; Sacerdote com cabeça anterior restaurada, lateral da roupa fechada e cajado dourado junto à mão; arco do Arqueiro aproximado, corpo e rosto intactos. Saída `programacao/arte-original/classes-pablo-32-r5-2026-11-14/finais/`. Três correções ainda em avaliação; sem integração e sem gerações adicionais. Relatório `testes/2026-11-14-personagens-32-r5.md`.

**15/11/2026 — Teste simplificado 16 × 16:** por pedido do Pablo, cinco miniaturas redesenhadas em grade nativa, com 9–12 cores, divisão marcada entre cabeça, tronco, braços e pés e equipamentos de cada classe. Versões 32 × 32 e aprovações anteriores preservadas. Saída `programacao/arte-original/classes-pablo-16-2026-11-15/finais/`; relatório `testes/2026-11-15-personagens-16.md`. Teste em avaliação, sem integração; zero gerações adicionais.

**15/11/2026 — Refinamento 16 × 16 (rodada 2):** cinco variantes redesenhadas com silhuetas, sombras, rostos e equipamentos mais definidos; 10–13 cores por classe. Chapéu curvo, elmo sombreado, emblema no escudo, capuz branco/cruz dourada e arco sem corda. Saída `programacao/arte-original/classes-pablo-16-r2-2026-11-15/finais/`, relatório `testes/2026-11-15-personagens-16-r2.md`. Arquivos 16/32 anteriores preservados. Avaliação pendente; sem integração, custo zero.

15/11/2026 — Reparo do Mago 64 enviado por Pablo: quatro pixels transparentes do chapéu preenchidos, outros 4092 intactos; PNG e documento .atelie.json conferidos pixel a pixel. Saída programacao/arte-original/mago-64-reparo-2026-11-15. Relatório testes/2026-11-15-mago-64-reparo.md. Zero gerações; sem integração.

**15/11/2026 — Comandos 64 × 64 corrigidos:** matrizes enviadas por Pablo convertidas para cinco comandos completos no mesmo formato pixel-matrix. Pé do Tanque, elmo fechado/dourado vertical, cobertura/cajado do Sacerdote, furos do Arqueiro e contornos externos. Mago preservado em todos os pixels existentes, apenas contorno adicional. Comandos e PNGs conferidos: 4096/4096 pixels iguais por classe. Saída programacao/arte-original/classes-64-comandos-corrigidos-2026-11-15; relatório testes/2026-11-15-comandos-personagens-64.md. Custo zero; sem integração.
| 03/12/2026 | Partes 52 a 64 (as telas ilustradas, o Sacerdote, a volta para casa, a fonte) | Unitários 1.267; camadas 18/18, Reino 88/88, Floresta 109/109, janelas 46/46, botões 62/62, justa 22/22, Caravana 28/28, arte 39/39, rotas 23/23, celular 259/259; no site: conferir:site 11/11, celular publicado 171/171 | Passou |
