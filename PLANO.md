# Plano até a entrega (dezembro de 2026, sem data fixa)

Atualizado em 08/10/2026: Fase 0 (`d938108`), parte 5a (`1143420`), ajustes da 5a + parte 5b (`e0c8d93`), parte 5b.1 (`55a6025`) e parte 5c (`5dcd43f`) no GitHub. Desde 08/10 o trabalho segue em **modo contínuo** (regras no CLAUDE.md).

## Onde parei

- **Agora (03/12/2026, dia da entrega): Partes 52 a 64** (as mensagens `2026-12-01-para-o-claude-code-partes-52-a-57.md`, que vai até a 60, e `2026-12-02-para-o-claude-code-partes-61-a-64.md`). As duas se cruzam e foram feitas juntas (a 60 é a 61; a Preparação da 54 ganhou o portão da 63; a árvore da 56 ganhou o fundo da 63; a Caravana da 57 é a da 64). Relatório: `mensagens-claude/2026-12-03-relatorio-partes-52-a-64.md`.
  - **No site:** 52 e 53 (`c4dff95`, `bb7001b`; `conferir:site` 11/11).
  - **No site também (`97175fd`, `cbbd357`, `3044a5e`, `2ae4d4f`):** 54 a 64 (as telas ilustradas de dia e de noite, o Sacerdote como suporte e o protetor, os monstros voltam para casa, o antes e depois da Árvore, a Qualidade, a câmera); a 21.18 no Conceito. Site: conferir:site 11/11, celular publicado 171/171. Página do grupo: https://claude.ai/artifact/FptZrk2rykmB3qhgbwK8wc
  - **Parte 65 feita e no site (`88ee700`):** a Caravana v5 (o Seu Tobias sentado). O SQL 011 foi rodado pelo Claude do chat; o "Ver a build" funciona no site nas 5 classes. Relatório: `mensagens-claude/2026-12-03-relatorio-parte-65.md`.
  - **Parte 66 feita e no site (`b64062a`):** os heróis do ChatGPT na Tela inicial (a clareira), na Preparação, no pódio do Salão e na Caravana. Relatório: `mensagens-claude/2026-12-03-relatorio-parte-66.md`.
  - **Parte 68 no site (`f3e37a6`):** o Reino em HD e os heróis da Caravana da altura do Seu Tobias.
  - **Parte 69 inteira no site** (relatório: `mensagens-claude/2026-12-04-relatorio-parte-69.md`):
    - 69.1 (`a133b15`, 22h46): o dash não trava, a esquiva do toque, o teleporte de teste desligado e a esquiva do convidado na rede;
    - 69.2 (`3b4cc92`, 02h03): as placas do Mapa menores, o painel opaco, o Voltar nas seções, a Próxima fala, a tabela do Salão e os minijogos em pixel art;
    - 69.3 (`926a1fb`, `c8bd6ff`): mais leve (1.174 → 1.015 KB iniciais; 1,20 → 0,97 s até a tela inicial), o que não se usa saiu, o celular 259/259 e a lista da entrega.
  - **Próximo passo:** só correções do que o Pablo achar antes da apresentação. A Floresta da 67.2 segue no ramo `floresta-arte` (falta corrigir a ponte do Brejo e o lodo).
  - **Parte 70 (DW2) no site (`9657648`, `a238361`, `ef2aea3`, até 23h21):** Zod, rotas com 404 e `/conta`, AuthContext com a pontuação pendente, o recorde (SQL 012), o README e o roteiro da demonstração; `testar:rotas:jogo` 15/15 no site. **Falta o Claude do chat rodar o `012_recordes.sql`.** Relatório: `mensagens-claude/2026-12-04-relatorio-parte-70.md`.
  - **Parte 67.1 feita e no site (`6015ee0`):** o destaque das áreas de clique bem mais fraco (7% de clareado, foco de 1 px).
  - **Parte 67.2 pronta só no ramo `floresta-arte` (`11cd4be`), fora do `main`:** a Floresta com as peças do ChatGPT (atlas, chão por lugar, árvores, pedras, enfeites, pontes, cachoeira e fogueira animadas). O `testar:floresta` acabou depois das 21h30 e com 1 falha ("Super velocidade 3×"), então o site ficou com a Floresta antiga, como a mensagem pedia. Relatório: `mensagens-claude/2026-12-03-relatorio-parte-67.md` (diz como subir depois).

- **Agora (02/12/2026, madrugada): Partes 48 a 51 FEITAS E NO SITE** (`mensagens-claude/2026-12-01-para-o-claude-code-partes-48-a-51.md`). **A Fase Extra acabou:** cada parte pronta e testada vai para o `main`. Relatório: `mensagens-claude/2026-12-01-relatorio-partes-48-a-51.md`.
  - 48: o `extra` inteiro no `main` (38 a 47) e no site; o online conferido no site com 2 contas (`testar:rede:publicado`).
  - 49: o mapa descoberto salvo de verdade (o limite da névoa), as zonas neutras descobertas (as paradas da Caravana), o rastro no mapa grande; `testar:caravana`.
  - 50: o celular (a grade da mochila e as grades das lojas rolam com o dedo; o botão "Tela cheia" sempre à vista; no iPhone, "Adicionar à Tela de Início"); `testar:celular` arrasta o dedo em cada lista.
  - 51: o Painel com os alertas, a frase de cada gráfico, o clique para o detalhe e a atualização a cada minuto; o dono em "Jogar normalmente" e no modo dev conferido.
  - **Próximo passo:** a mensagem `mensagens-claude/2026-12-01-para-o-claude-code-partes-52-a-57.md`, quando o Pablo pedir. Entrega: 03/12, 23h59.

- **Agora (01/12/2026, tarde): Parte 47 FEITA** (`mensagens-claude/2026-12-01-para-o-claude-code-parte-47.md`), no `extra`, sem push. Relatório: `mensagens-claude/2026-12-01-relatorio-parte-47.md`. Página do grupo: https://claude.ai/artifact/Lb8i9NpK4E5v4kRwhuobYA
  - **Feito:** desmaiar na partida online (a contagem, "Assistir" com Tab e setas, a Pedra de Retorno com "Assistir até o fim", "Sair com a minha parte" com a prévia e a taxa de perdido, o Retorno forçado de quem sai, o aviso para os outros; o anfitrião desmaiado assiste e, saindo, acaba para todos); os golpes dos mobs animados no convidado; os itens do chão para quem entrou; o celular online; a sala com no máximo 3 jogadores (o plano grátis do Realtime); o Q e a fuga do convidado com a parte dele; a pausa online que não congela; o cartão "Beta".
  - **Esperando o Pablo:** testar no `npm run dev` (o relatório diz como, com 2 navegadores) e dizer "pode subir" para 38, 43, 44, 45 e 47.
  - **Próximo passo:** com o "pode subir", juntar o `extra` no `main` (as Partes 38, 43, 44, 45 e 47; a 46 e a 41 só com a escolha da tela inicial), rodar todos os roteiros, push e conferir o site. Entrega: 03/12, 23h59.

- **Agora (01/12/2026): Partes 42 a 46 FEITAS** (`mensagens-claude/2026-11-30-para-o-claude-code-partes-42-a-46.md`). Relatório: `mensagens-claude/2026-12-01-relatorio-partes-42-a-46.md`. Página do grupo: https://claude.ai/artifact/YVJGnRsKTN9Tc3LWWn9A6M
  - **No site (`main`, `852fa42`):** as Partes 34 a 37 e a 42 (a camada única de janelas; `testar:janelas`). Conferido: `conferir:site` 11/11, celular publicado 174/174.
  - **No `extra` (sem push):**
    - 43 as rotas `/dev` com React Router e a guarda no banco (`testar:rotas` 23/23);
    - 44 a escolha do tipo de partida;
    - 45 a partida online com combate (`testar:rede` 17/17, com 3 navegadores; a Edge Function `rede-local` já publicada);
    - 46 as 3 telas iniciais consertadas (`testar:janelas` 64/64).
  - **Esperando o Pablo:** testar 43 a 45 no `npm run dev` (o relatório diz como); dizer "pode subir" (a 43 com a 38); escolher a tela inicial; corrigir `EQUIPE_UENER_SENHA` no `.env.local`.
  - **Próximo passo:** com cada "pode subir", `cherry-pick` ou merge da parte no `main`, os roteiros e a conferência do site. A entrega é até 03/12, às 23h59, e o `main` fica sempre estável.

- **Agora (01/12/2026, manhã): FASE EXTRA, Partes 34 a 41 FEITAS** (`mensagens-claude/2026-11-30-para-o-claude-code-noite-fase-extra.md` e o adendo da base humanoide), no ramo local **`extra`** (saído do `entrega`, `8c3c5f9`), um commit por parte. **Nada de push nem de publicar:** o site continua na Parte 33. Relatório: `mensagens-claude/2026-11-30-relatorio-fase-extra-noite.md`. Página do grupo: https://claude.ai/artifact/Sae3yUTk5qsDKbGEf1qHjq
  - **Feito:**
    - 34 aprendizados e skills (`0fc64c4`);
    - 35 otimização medida (`da5502c`: 36 mil → 4,4 mil peças por quadro; todos os mobs 30 → 38 FPS);
    - 36 NPCs na base humanoide (`756f6a5`);
    - 37 Painel visual, SQL 009 (`9cd4fd3`);
    - 38 o Ateliê numa página própria e o Banco de Ideias, SQL 010 (`157e33b`);
    - 39 a justa mais bonita e N/M do Jogador 2 (`c8b4202`);
    - 40 multiplayer em rede, protótipo só no dev (`64108ac`; `documentacao/Multiplayer.md`, `testar:rede` 12/12);
    - 41 três propostas de tela inicial em `/?tela-inicial=1|2|3` (`e60d4c5`).
  - **Testes no fim:** 1.224 unitários, lint e build ok, Floresta 109, celular 203, Reino 88, botões 62. Na 1ª vez, a Floresta deu 108/109 com o notebook na bateria; medi a Parte 35 e a versão de agora, uma logo depois da outra, sem piora, e a 2ª vez passou.
  - **Pronta para subir:** 34 e 35. **Precisa do Pablo ver:** 36 a 40. **O Pablo escolhe:** 41.
  - **Esperando:** o Claude do chat rodar os SQL 007, 008, **009** e **010**; o Pablo testar no `npm run dev` (o relatório, seção 5, diz como abrir cada coisa) e dizer "pode subir" por parte.
  - **Próximo passo:** com cada "pode subir", juntar a parte no `entrega` e no `main` (skill `publicar`), rodar tudo e conferir o site. Depois do 009 e do 010, rodar `testar:administracao` e `testar:ideias` com o banco.

- **Agora (29/11/2026, noite): Parte 33 FEITA E PUBLICADA** (`mensagens-claude/2026-11-29-para-o-claude-code-parte-33.md`). Relatório: `mensagens-claude/2026-11-29-relatorio-parte-33.md`. A causa do bug: o notebook do Pablo (ASUS Vivobook 15, ABNT2) não tem Ctrl direito (no lugar, o AltGr, que o Windows manda como Ctrl esquerdo) nem teclado numérico. O Jogador 2 agora ataca com o ponto (`Period`) e defende com a tecla depois dele (`Slash`: ";" no ABNT2; `IntlRo`: "/" do ABNT2); o Ctrl e o Shift da direita e o 1 e o 2 do numérico continuam (`dados/justa.js`, `oQueATeclaFaz` em `regras/justa.js`). A bola do Mago e a explosão a 65% (6,5 / 17 / 58). Testes: 1.195, justa 19/19, armas 17/17, Floresta 109/109, arena 179/191 (tempo). **Próximo passo:** só correções do que o Pablo e o grupo acharem no site, até 03/12.
- **Agora (29/11/2026, tarde): Partes 29 a 32 FEITAS; 29 a 31 PUBLICADAS** (`mensagens-claude/2026-11-29-para-o-claude-code-partes-29-a-32.md`), no ramo **`entrega`** (junto no `main`, `1d01e5b`). Relatório: `mensagens-claude/2026-11-29-relatorio-partes-29-a-32.md`. Página do grupo: https://claude.ai/artifact/UZSZGApwzG5MKjgFFX4t1e. Entrega em 03/12/2026.
  - **Feito:** 29 a tela é o limite (`d631a16`: `visao.larguraDoMundo` 740, `ALCANCE_VISAO` 370, zoom ≈ 2,16, `regras/visao.js`, mira e itens menores), 30 armas espelhadas (`a69f1c0`: o espelho da direita, escudo em pé, arco na frente, aljava nas costas; `testar:armas` 17/17), 31 a justa de ritmo no lugar do duelo (`b8db217`: `regras/justa.js`, `Justa.jsx`, estandarte no Mapa; `testar:justa` 16/16) e 32 o conversor de arte (`npm run converter:arte`, `COMO-CONVERTER.md`; 13/13). Roteiros: Floresta 109, Reino 88, celular 203, botões 58, paredes 6, arte 39, camadas 34, som 30, desempenho 7, criações 11, arena 185/191 (tempo do Edge escondido). Site: a justa no ar, celular no site 174/174.
  - **Decisões:** a câmera 10% mais longe (tudo 10% menor na tela); o bando chamado vem até a borda da tela mais o alerta (por 5 s), mas ninguém ataca de fora da tela; a justa com vida 26 e bônus da quebra 2 (PROVISÓRIOS).
  - **Protótipos refeitos** (63 no claro, 63 no escuro, celular sem nada cortado, com a justa). Contas no jogo local 52/52; no site, o roteiro trava num fim de partida pelo Q com vários Edges escondidos abertos (jogando à mão no site com a conta C, funciona): melhorar a espera do roteiro.
  - **Pendente:** o Uener revisar as falas do cocheiro; o grupo testar a justa (vida 26, bônus 2) e passar a lista final.
  - **Próximo passo:** só correções do que o Pablo e o grupo acharem no site, até 03/12.

- **Agora (29/11/2026): Partes 23 a 28 FEITAS E PUBLICADAS** (`mensagens-claude/2026-11-29-para-o-claude-code-partes-23-a-28.md`), no ramo **`entrega`** (junto no `main`, `c5dad5d`). Relatório: `mensagens-claude/2026-11-29-relatorio-partes-23-a-28.md`. Página do grupo: https://claude.ai/artifact/LmJnoQih3vqgXXJPjLdQun. Entrega em 03/12/2026, 23h59.
  - **Feito:** 23 Floresta recortada do mapa do mundo (`357f6ec`), 24 escala 2,4 e armas pela mira (`afcc967`), 27 duelo para 2 jogadores (`d84e67d`), 26 trava de desempenho (`32df1fd`; 217 mobs juntos: 2 → 52 FPS), 25 Caravana com o cocheiro Seu Tobias (`1d087ee`), 28 documentação (`608aa17`) e protótipos refeitos com o mapa grande abrindo com a Floresta inteira (`47b23e9`). Roteiros: Floresta 109, paredes 6, arte 39, criações 11 (banco 7), Reino 88, celular 205, botões 56, camadas 34, som 30, desempenho 7; arena 181/191 (Edge escondido lento, como desde a Parte 14). Site: configuração ok (o endereço principal com o último main, `c5dad5d`), celular no site 174/174, contas no site 54/54.
  - **Pendente:** o Uener revisar as falas do cocheiro (PROVISÓRIAS em `dados/npcs.js`); a aposta de item no duelo ficou para depois da entrega.
  - **Próximo passo:** só correções do que o Pablo e o grupo acharem no site, até 03/12; passar a `documentacao/Lista_final_da_entrega.md` com o grupo.
- **Agora (28/11/2026, noite): Partes 18 a 22 FEITAS E PUBLICADAS** (`mensagens-claude/2026-11-28-para-o-claude-code-parte-18.md`), no ramo **`entrega`** (junto no `main`). Relatório: `mensagens-claude/2026-11-28-relatorio-partes-18-a-22.md`. Lista final do que conferir antes de entregar (03/12): `documentacao/Lista_final_da_entrega.md`.
  - **Publicadas:** 18 pixel art (`b26cc49`; página https://claude.ai/artifact/FHxoyG2cAtw9dPMtiz86Kd), 19 Floresta em leque (`86fcd22`; https://claude.ai/artifact/VPPQYxU8wQfYMxgy6VxjEJ), 20 fogueira e dia e noite (`0f8af71`; https://claude.ai/artifact/C3vmjShRFsQ5UDK1ihvYBP), 21 criações que entram sozinhas (`d58ca61`; https://claude.ai/artifact/VN6B74B8pqm31ZH6K9wd9a), 22 documentação, README com a equipe e a lista final (`b0ad8cf`; https://claude.ai/artifact/ECf9vKBmbDV5Le5qkFcqMf).
  - **Esperando:** o Claude do chat rodar os SQL **007** (a biblioteca da Administração lista e apaga; a imagem de teste de 1 px fica no armazenamento até lá) e **008** (mob e NPC aprovados chegam ao jogo de todos); o Pablo corrigir a senha do Lucas no `.env.local` (`EQUIPE_LUCAS_SENHA` tem 5 letras: errada) para o `conferir:equipe`; repetir `npm run testar:administracao -- --tela` quando o Pablo não estiver jogando com a conta do dono.
  - **Próximo passo:** depois do 007 e do 008, rodar `npm run testar:administracao -- --tela` e `npm run testar:criacoes` com uma criação de verdade aprovada no banco; depois só correções do que o Pablo e o grupo acharem no site, até 03/12.

- **Agora (28/11/2026): Parte 14 da mensagem de 28/11** (`mensagens-claude/2026-11-28-para-o-claude-code-parte-14-mobile.md`, o jogo no celular), no ramo **`mobile`** (saído do `main`). Publicar só com tudo passando no computador e no celular. Regras novas de trabalho no CLAUDE.md (não parar no meio; avisar antes de cada teste demorado).
  - **Plano:** (14a) detectar toque (`(pointer: coarse)`, não o tamanho) em `regras/toque.js` + `componentes/useToque.js` (`data-toque` na raiz); tela "Gire o celular" em pé. (14b) controles da partida em React (`telas/partida/ControlesDeToque.jsx`): joystick onde o polegar encosta, ataque com mira automática no inimigo mais perto dentro do alcance (arrastar mira; Arqueiro segura e solta), 3 habilidades em arco com a recarga, esquiva, E só com algo perto, botões no alto (mochila, pausa, mapa, "Mais" com Q, F e M); a cena recebe pela ponte (`toque*`) e mistura com o teclado (regra pura da mira em `regras/miraDoToque.js`). (14c) mochila no toque (segurar 0,5 s pega a metade, arrastar para fora joga no chão, botões Usar no Líder e No aliado). (14d) telas e janelas: letra mínima de 12 px só no toque (`max(..cqw, var(--letra-minima))`, 0 no computador), janelas em tela cheia com rolagem, nada cortado de 640 × 360 a 932 × 430. (14e) desempenho: menos partículas no toque, "Modo leve" automático com FPS < 40 por alguns segundos (opção nas Configurações, `modoLeve` nas preferências). (14f) app instalável: `public/manifest.webmanifest`, ícones, service worker escrito à mão (`public/sw.js`, só no site publicado). (14g) roteiro `testar:celular` (emulação de aparelho e toque pelo CDP, sem biblioteca), prints em `documentacao/prototipos/celular/`, documentação (RNF, Alterações, Conceito §16, PDF). (14h) publicar, conferir no site, página do grupo com GIF, relatório.
  - **Parte 14 feita e publicada** (`10bb31e` no `main`, 28/11): `testar:celular` 197/197 (publicado 168/168), contas 54/54, Floresta 109, Reino 86, paredes 12, botões 52, camadas 34, arte 39, som 30; arena 184/191 **igual no `main` antigo** (Edge 158 lento no roteiro longo: investigar). 56 protótipos do celular. Página do grupo: https://claude.ai/artifact/BNSxDP9omxEVzazr7vFydE. Relatório: `mensagens-claude/2026-11-28-relatorio-parte-14.md`.
- **Agora (28/11/2026): Partes 15 a 17** (`mensagens-claude/2026-11-28-para-o-claude-code-parte-15-administracao.md`), no ramo **`administracao`** (saído do `main` depois do celular). Plano da 15 aqui embaixo; o próximo passo está no último item.
  - **Plano da 15:** (15a) `supabase/006_administracao.sql` (papéis dono e ADM com título, registro só de acréscimo, punições, painel, jogadores, balanceamento publicado, criações, armazenamento, ranking com título; **o Claude do chat roda**); serviço `meuPapel`/`minhaPunicao`; no login, conta ADM escolhe "Jogar normalmente" ou "Entrar como dev"; modo dev = cópia do progresso só neste navegador (nada vai para a nuvem nem para o ranking), ferramentas de dev ligadas no site publicado, carregadas à parte; Configurações › Modo dev; `vercel.json` manda qualquer endereço para a Tela inicial. (15b) tela Administração (carregada à parte) com Painel, Jogadores, Equipe e registro, Testes. (15c) Balanceamento: tabela de números com nome em português, metas do simulador na hora, publicar e voltar versão; o jogo lê o publicado por cima de `src/dados`. (15d) Criação (PNG do Ateliê ou desenho), Pendências, Imagens e sons; itens e equipamentos aprovados entram no catálogo; "Mandar para o Claude" (`npm run pendencias`). (15e) documentação e PDF. Depois 16 (Salão, Configurações, botões do canto, teclas) e 17 (amostra de pixel art).
  - **Feito no ramo `administracao` (28/11, sem publicar):** 15 programada (`bf3e834`, `db2fc92`: SQL 006 escrito e NÃO rodado, login com "Como entrar", modo dev de teste, Administração com 8 abas e o Ateliê embutido, `npm run pendencias`, `npm run conferir:equipe`); 16 programada (`915fe5d` teclas novas e roteiros adaptados; `8475e45` Salão, Configurações, botões do canto, mapa grande). 1.121 testes, lint e build ok. **Próximo passo:** com o notebook NA TOMADA, rodar todos os roteiros (arena, Floresta, Reino, paredes, botões, camadas, arte, som, celular) e os prints; documentação (RFs da Administração, RNF de segurança, histórias, casos de uso com Administrador e Dono, matriz, Conceito com a seção Administração, PDF); Parte 17 (amostra de pixel art em `documentacao/arte-amostra/`, não integrar); publicar 15 e 16; relatório `2026-11-XX-relatorio-partes-15-a-17.md`. O SQL 006 é do Claude do chat.
  - **Feito:** contas dos roteiros trocadas (`cc35928`; `conferir:configuracao` ok, `testar:contas` 52/52). Lucas e Uener: contas confirmadas e com perfil (conferido lendo o banco); entrar com elas pede as senhas (com o Pablo).
  - **Feito (28/11, 11h30):** Parte 17 (`bc79a67`, amostra em `documentacao/arte-amostra/`, fora do jogo; página do grupo https://claude.ai/artifact/YCWbMLJ49hpJ8aH96BCZL4); documentação das 15 e 16 (`3b0dc25`: diagrama com Administrador e Dono, UC50 a UC56, HU50 a HU54, RF63 a RF68, RNF16, matriz, Conceito 21.13 e seção 23 com o PDF de 28 páginas, Arquitetura, Guia 7d, roteiros AD e TN) e o cadastro do código de 6 dígitos na aba Equipe. **Próximo passo:** os roteiros na tomada (fila começou 11h34: floresta, reino, paredes, botões, camadas, arte, som, arena; depois celular e os prints dos protótipos), publicar 15 e 16 no `main`, páginas do grupo das 15 e 16 e o relatório `mensagens-claude/2026-11-28-relatorio-partes-15-a-17.md`.
  - **Partes 15 e 16 publicadas** (`8e6b9da` no `main`, 28/11): Floresta 109, Reino 86, paredes 12, botões 54, camadas 34, arte 39, som 30, celular 197 (site 168), contas 52 (site 54), convidado 11/11; arena 184/191 igual antes. Páginas do grupo: Parte 15 https://claude.ai/artifact/WqEqQxZB5j4fEBKHsN3zPh, Parte 16 https://claude.ai/artifact/4rgrojuvEsDy3FAVSJE6QN, Parte 17 https://claude.ai/artifact/YCWbMLJ49hpJ8aH96BCZL4. Relatório: `mensagens-claude/2026-11-28-relatorio-partes-15-a-17.md`. **PARADO, esperando:** o Claude do chat rodar o SQL 006 (depois, eu rodo `npm run conferir:equipe`, que pede `EQUIPE_*` no `.env.local`), a resposta do Pablo sobre a amostra de pixel art e as perguntas do relatório, e a próxima mensagem (Fase 6, entrega em 03/12).

- **Agora (27/11/2026): Parte 13 da mensagem de 27/11** (`mensagens-claude/2026-11-27-para-o-claude-code-parte-13.md`, fechamento para a entrega), no ramo `jogo-dezembro`; no fim, publicar, página do grupo, parar e escrever `mensagens-claude/2026-11-XX-relatorio-parte-13.md`. **Roteiros: rodar na tomada.** **SQL 004 rodado em 27/11** (pelo Claude do chat; os gatilhos `ao_criar_conta` e `ao_confirmar_conta` conferidos).
  - **Plano:** (13a) o Ogro dá 3.000 de ouro (a última parada da Caravana passa a custar mais que a anterior); música e efeitos em código pela Web Audio API (`audio/sintetizador.js`, partituras em `dados/musicas.js`, regra pura `regras/partitura.js`, música de cada tela e efeito de cada ação em `regras/som.js`, roteiro novo `testar:som`); os arquivos do Codex apagados de novo. (13b) o nome do jogo num lugar só (`dados/jogo.js`), na Tela inicial, no título da aba, no carregamento, no README e no Conceito. (13c) `README.md` na raiz do repositório. (13d) SQL 005 que tira as contas de teste (TesteA, TesteB e TesteC) do ranking público, sem apagar as contas (o Pablo roda). (13e) Conceito: seção 16 (a Caravana no lugar do ponto de partida; música e efeitos), seção 17 coerente com a 22, seção 22 com os pergaminhos de treinamento e o XP que diminui; PDF pelo Word. (13f) todos os roteiros, publicar, página do grupo, relatório.
  - **13a feita (commit local, 27/11):** Ogro 300 → 3.000 de ouro (Caravana: 175, 710, 2.815 e **3.115**); 8 músicas (calma, aventura, Floresta, combate, chefe, minijogo, vitória e derrota) e 25 efeitos feitos em código; `testar:som` 30/30 (nada antes do clique, M, música de cada tela, efeitos, WAVs sem estourar); 1.055 testes, lint e build ok. `AGENTS.md`, `.agents/`, `.codex/` e a ref `refs/codex` apagados.
  - **Parte 13 feita e publicada** (`d5c3644` no `main`, 27/11): 13b nome do jogo em `dados/jogo.js` (linha 6), 13c README na raiz, 13d SQL 005 (**rodado em 27/11** pelo Claude do chat; conferido com `conferir:configuracao`), 13e Conceito e PDF (26 páginas; a cópia da pasta ficou presa pelo WPS: `git checkout -- documentacao/ideias/01_Conceito_do_Jogo.pdf` depois de fechar). Roteiros todos na tomada (arena 254, Floresta 109, Reino 86, paredes 12, botões 52, camadas 34, arte 39, som 30); site convidado 11/11, contas 54/54. Página do grupo (toca as músicas): https://claude.ai/artifact/15DMF77mvvHA7W61NH5NoW. **PARADO, esperando o Pablo.** Relatório: `mensagens-claude/2026-11-27-relatorio-parte-13.md` (seção 9: o que falta para a entrega).
- **Agora (26/11/2026): Partes 11, 11b e 12 da mensagem de 26/11** (`mensagens-claude/2026-11-26-para-o-claude-code-partes-11-e-12.md`), no ramo `jogo-dezembro`, com publicação e página do grupo no fim de cada parte; depois da 12, parar e escrever `mensagens-claude/2026-11-XX-relatorio-partes-11-e-12.md`. **Roteiros: rodar na tomada.**
  - **Parte 11 (plano):** (1) Caravana: o preço de cada parada perto do ouro de uma partida típica na região perto dela (regra pura em `regras/caravana.js`, pelos mobs de uma partida típica e o ouro de cada um na região; números em `mundo.caravana`); (2) classes no nível 1: Guerreiro e Arqueiro ~55 de dano por segundo (Arqueiro com crítico maior, alvo único, carga cheia), Mago ~28 por alvo em área, Tanque ~15, Sacerdote ~8, pelos danos e tempos de `combateDeTeste.ataques` (sem mudar a regra dos atributos); (3) o forte acorda por partes: Portão, Pátio e Torre, cada parte é um bando e um território (a parte de dentro do forte), com os pontos de perigo no mapa da pausa; (4) o drop especial do Ogro já existe (Cinto do Ogro, 8%): conferir e marcar; (5) a dica da primeira visita sai do Mercado, da Forja e da Guilda (o teste das dicas aceita a apresentação do NPC); (6) as metas da Parte 8 continuam valendo (se quebrar, ajustar os mobs); simulador, tabela, `Balanceamento.md` e "Alterações".
  - **Parte 11 programada (commit local, 26/11):** DPS no nível 1 (antes → depois): Guerreiro 66,1 → 55,5; Arqueiro 26,8 → 54,6 (crítico 16% → 26%); Mago 20,9 → 27,9 ×3; Tanque 13,9 → 15,6; Sacerdote 6,0 → 8,0. Forte em 3 partes (Portão 3 lanceiros + 2 torres; Pátio 2 lanceiros, 2 arqueiros, 1 xamã; Torre o Orc + 2 torres; um xamã a menos no forte); pontos de perigo no mapa da pausa. Mobs: Alfa 440/32, cura do xamã 125, Difícil ×6,5 de vida e ×3 de dano, `curaDaRegiao` (Difícil ×3). Caravana: 175, 710, 2.815, 2.815 (60% dos mobs da região; o Pouso do Caçador fica no preço do Campo dos Cervos porque o Ogro dá só 300: pergunta para o Pablo). Sem dica no Mercado, Forja e Guilda. 1041 testes, lint e build ok. **Falta: os roteiros (na tomada), publicar e a página do grupo.**
  - **Parte 11b (plano):** a Fazenda e a Mina em canvas com o Líder em blocos (como a pesca): canteiros em etapas (broto, planta, maduro com brilho, murcho) e o bonequinho que vai até o canteiro e colhe; a pedra que racha a cada golpe, faíscas e o minério que pula. Mesmas regras.
  - **Parte 11b programada (commit local, 26/11):** `CenaDaFazenda.jsx` e `CenaDaMina.jsx` (canvas, como a pesca); regras de desenho `etapaDoCanteiro`, `lugarDoCanteiro`, `rachadurasDaPedra` com testes; botões sem cor por cima; roteiro do Reino 10b. 1044 testes, lint e build ok. **Falta: os roteiros (na tomada), publicar 11 e 11b juntas e a página do grupo.**
  - **Parte 12a feita (commit local `fd83c41`, 26/11):** diagramas 02 (UC44 a UC47 feitos, UC28 saiu), 04 (Partida pelo jogo de hoje), 05 (Guilda com a Mestra Isolda) e 06 novo (Caravana), PNGs pelo PlantUML 1.2024.8 (jar no scratchpad); o 03 continua valendo. **Partes 11 e 11b publicadas** (`9ace646` no `main`, 26/11; roteiros todos na tomada; site convidado 11/11, contas 54/54). Página do grupo: https://claude.ai/artifact/TkLKFPD2GS8Un2QQ6BbPhp. Os pontos de perigo do mapa da pausa ficaram menores (só CSS, sai com a Parte 12). **Parte 12 feita (26/11):** 12a diagramas (`fd83c41`), 12b protótipos (`696782a`), 12c requisitos e matriz (`ab0c4ca`), 12d Conceito e PDF (`b6fcae3`); publicada (`1ca36c8` no `main`; site convidado 11/11, contas 54/54). Página do grupo: https://claude.ai/artifact/UQCQsoEjLGPwjsXap4eqN7. **PARADO, esperando o Pablo.** Relatório: `mensagens-claude/2026-11-26-relatorio-partes-11-e-12.md` (seção 11: as perguntas).
  - **Parte 12 (plano):** diagramas (02, 03, 04, 05 e o 06 novo da Caravana) pelo PlantUML; prints de todas as telas (claro e escuro) em `documentacao/prototipos/` com o README; requisitos, histórias e matriz com o estado real; `documentacao/README.md`; `Supabase_passo_a_passo.md`; o Conceito (21.10, Trabalhos futuros, §6 e §11) e o PDF pelo Word; a página do grupo da documentação.
- **Partes 4 a 10 feitas e publicadas (24/11/2026). PARADO, esperando o Pablo e a próxima mensagem** (documentação final: diagramas de atividade, protótipos e o PDF do Conceito). Relatório final: `mensagens-claude/2026-11-24-relatorio-partes-4-a-10.md` (com a tabela da Parte 8 para discutir e as perguntas). Último commit no `main`: `9d0aad2`. Páginas do grupo no relatório (seção 1); a da Parte 10: https://claude.ai/artifact/Ryo7ddT8LFGrdXm2nSneE8.
  - **Esperando o Pablo:** discutir os números da Parte 8 com o grupo; compartilhar as páginas; testar no site (seção 7 do relatório); o Uener revisar as falas dos NPCs. **Roteiros: rodar na tomada.**
- **Agora (22/11/2026): Partes 4 a 10 da mensagem de 22/11** (`mensagens-claude/2026-11-22-para-o-claude-code-partes-4-a-10.md`), no ramo `jogo-dezembro`. Publicar e fazer a página do grupo no fim de cada parte; depois da Parte 10, parar e escrever `mensagens-claude/2026-11-XX-relatorio-partes-4-a-10.md`. Respostas do Pablo: SQL 004 ele roda (não depender); Codex fechado (manter ignorado); velocidade fica; aura existe sempre que houver inimigo perto (em combate); bonecos refeitos (Parte 4).
  - **Parte 4 publicada** (`4967aa8` no `main`, 23/11): bonecos e bichos em blocos; FPS no pior cenário 56 → 60; site tudo certo, contas 54/54. Página do grupo: https://claude.ai/artifact/9SKPsZKrabRBWjN4WC8X8k.
  - **Parte 5 publicada** (`a0782a1` no `main`): Floresta grande e fixa; site tudo certo, convidado 11/11 (as contas deram "Conta em uso": a TesteA estava aberta em outro lugar; repetir). Página: https://claude.ai/artifact/EdHA9zi6L1RiB8BWUB2vEX.
  - **Parte 6a publicada** (`716ca76` no `main`). Página: https://claude.ai/artifact/1JwCr824cwBWh9c7yKMr9T.
  - **Parte 6b publicada** (`2cd915f` no `main`): site tudo certo, contas 54/54. Página: https://claude.ai/artifact/PjdUwBfCeqzhHqWunm3zRp.
  - **Parte 6c publicada** (`7f9af5b` no `main`): site tudo certo, contas 54/54. Página: https://claude.ai/artifact/EjibuiCZfeC5Dh5LwzzM3C.
  - **Parte 6d publicada** (`2fe63ba` no `main`): site tudo certo, contas 54/54. Página: https://claude.ai/artifact/2mprrxTXrufgmZ4o1btHN1.
  - **Parte 7 feita (Caravana):** `regras/caravana.js` (preço = base + por 1.000 px andados pelo caminho em "S", `ordemDoCaminho`; `podeViajar`), paradas em `dados/mundo/floresta.js` (início de graça e as 4 zonas neutras), números em `mundo.caravana`; a tela do Ponto de partida vira a Caravana (sempre aparece; antes → depois; botão apagado com "Falta N de ouro"); o preço é conferido no Começar partida, fica reservado na partida e sai do ouro no fim (`aplicarFimNoProgresso`), como os itens levados: se a partida cair, nada é cobrado (RF12); Resumo com a linha da Caravana; roteiros com `aba.passarPelaCaravana()`. Para a Parte 8: o simulador ainda não conta os goblins. **Roteiros: rodar na tomada.**
  - **Parte 7 publicada** (`0f433a6` no `main`): site tudo certo, convidado 11/11, contas 54/54. Página: https://claude.ai/artifact/TEmeEinEPMKH8pmensPQb1.
  - **Parte 8 publicada** (`e2fdbe6` no `main`): site tudo certo, contas 54/54. Página: https://claude.ai/artifact/SGoTiJrSPhcaEno4tb8RV2.
  - **Parte 9 publicada** (`e38128b` no `main`): site tudo certo, contas 54/54. Página: https://claude.ai/artifact/HBdwBW3iiHxgUqstAeSNxk.
  - **Parte 10 publicada** (`9d0aad2` no `main`): site tudo certo, contas 54/54, convidado 11/11.
- **Partes 0 a 3 feitas e publicadas (22/11/2026). PARADO, esperando o teste do Pablo e a próxima mensagem** (mapa grande, mobs novos, Caravana, NPCs e pesca). Relatório final: `mensagens-claude/2026-11-22-relatorio-partes-0-a-3.md` (com as perguntas). Páginas do grupo: Parte 2 https://claude.ai/artifact/R5VAm1XTKXkhQ7du6XaAJR; Parte 3 https://claude.ai/artifact/SRhTCSGSHBNyxyVgmZob7K.
  - **Esperando o Pablo:** rodar o `programacao/supabase/004_apelido_de_conta_nao_confirmada.sql` (passo a passo no README de `supabase/`) e responder as perguntas da seção 9 do relatório.
- **Agora (21/11/2026): Partes 0 a 3 da mensagem de 20/11** (`mensagens-claude/2026-11-20-para-o-claude-code-partes-0-a-3.md`), no ramo local **`jogo-dezembro`** (saído do `main`). Plano logo abaixo. Depois da Parte 3, parar e escrever `mensagens-claude/2026-11-XX-relatorio-partes-0-a-3.md`.
  - **Prazo (Pablo, 20/11):** entrega em dezembro, sem data fixa. **Não existe congelamento em 22/11**; as datas de 22/11 e 03/12 foram inventadas e saíram daqui e do CLAUDE.md.
  - **Área do Desenvolvedor (D1):** parada no ramo `area-dev` (`ff0718c`). **Nunca vai para o `main`.** O SQL 003 não roda agora.
  - Os arquivos do Pablo que estavam sem commit vieram para o ramo novo em `8cdf10c` (conferidos um a um); os do Codex (`AGENTS.md`, `.agents/`, `.codex/`) foram apagados (o Pablo parou de usar).
  - **Parte 0 publicada** (`96e9947` no `main`; site conferido: `conferir:configuracao` tudo certo, contas 54 de 54). Relatório do grupo: https://claude.ai/artifact/1SuACNcG3J2M5U5pbREY51.
  - **Parte 1 publicada** (`3c4071b` no `main`, 22/11): `conferir:configuracao` tudo certo (com a conferência nova: o site não tem a super velocidade nem o teletransporte), contas 54 de 54. Roteiros no commit `81132c4`: arena 254, Floresta 77 (FPS 60, mínimo 55), Reino 84, camadas 34, paredes 9, botões 52, arte 39. Relatório do grupo: https://claude.ai/artifact/QLTt6PME9N282yRxhWRLz4.
  - **Parte 2 publicada** (`5cb80b3` no `main`): todos os roteiros passando no commit `bd3859b`; FPS no pior cenário 60 antes e depois (mínimo 55 → 54).
  - **Parte 3 publicada** (`7da5785` no `main`): atributos no dano, na cura e na velocidade, dano baixo da aura, imunidade por atacante e o simulador (`npm run simular`); todos os roteiros passando; contas no site 54 de 54.
  - Os arquivos do Codex voltaram em 22/11 (o aplicativo do Codex, aberto, recria cópias do CLAUDE.md): apagados de novo e postos num `.gitignore` na raiz.
  - **Parte 0:** 0a feita (`c46c562`). 0b: tela cheia de mentira nos roteiros do Edge escondido (Reino volta a 84 conferências), semente fixa dos mobs no dev (`window.__sementeDeTeste`, `SEMENTE=sorteio` desliga), o arco da IA confere a linha de tiro de novo ao soltar, lobo e cervo vivos no roteiro da Floresta, fila `partidasParaRegistrar` guardada no navegador (`jogo-rpg:conta:<id>:partidas`), SQL 004 escrito (perfil criado só na confirmação do e-mail; **o Pablo roda**, passo a passo em `programacao/supabase/README.md`). 0c: RF56 a RF62, RNF15, UC44 a UC49, HU44 a HU49 e a matriz como "planejado (11/2026)"; diagramas 02 e 03 refeitos.

- **15/11/2026 — Sacerdote com cetro antigo:** a pose aprovada por Pablo foi convertida para 64 × 64. O cetro segue o recorte original, com haste fina, meia-lua assimétrica, encaixe na mão, cruz de núcleo azul e brilho superior inclinado. PNG, prévia e comando em `programacao/arte-original/sacerdote-64-cetro-antigo-2026-11-15/`. Relatório: `testes/2026-11-15-sacerdote-64-cetro-antigo.md`.

- **15/11/2026 — Sacerdote 64 × 64, revisão 2:** cajado redesenhado com meia-lua aberta, cruz de centro frio e brilho superior dourado. Dobra e friso separam a boina branca do cabelo. Tons quentes corrigem o cinza ao redor dos olhos. Entrega em `programacao/arte-original/sacerdote-64-cajado-meia-lua-2026-11-15/`. [Relatórios e conferências](testes/2026-11-15-sacerdote-64-r2.md).

- **15/11/2026 — Revisão do Sacerdote 64 × 64:** Pablo liberou a revisão do Sacerdote após avaliar a perna do Tanque. A cobertura branca ganhou uma curva baixa com borda dourada legível e o cajado agora tem uma haste dourada contínua junto à mão. Prévia 8×, PNG transparente e JSON em `programacao/arte-original/sacerdote-64-cobertura-cajado-2026-11-15/`. A edição do Sacerdote segue em avaliação. Relatório em `testes/2026-11-15-sacerdote-64.md`.

- **15/11/2026 — Tanque 64 × 64 em avaliação:** perna posterior reconstruída da lateral do tecido azul até a bota, com canela sombreada pela borda do escudo e sola na mesma linha da outra bota. Prévia 8×, PNG e comando novos em `programacao/arte-original/tanque-64-perna-2026-11-15/`. A próxima edição de arte é a cobertura e o cajado do Sacerdote, após a avaliação do Pablo. [Relatórios técnico e do grupo](testes/2026-11-15-tanque-64-perna.md).

- **15/11/2026 — Comandos 64 × 64 corrigidos:** matrizes enviadas por Pablo convertidas para cinco comandos completos no mesmo formato pixel-matrix. Pé do Tanque, elmo fechado/dourado vertical, cobertura/cajado do Sacerdote, furos do Arqueiro e contornos externos. Mago preservado em todos os pixels existentes, apenas contorno adicional. Comandos e PNGs conferidos: 4096/4096 pixels iguais por classe. Saída programacao/arte-original/classes-64-comandos-corrigidos-2026-11-15; relatório testes/2026-11-15-comandos-personagens-64.md. Custo zero; sem integração.

- **15/11/2026 — Refinamento 16 × 16 (rodada 2):** cinco variantes redesenhadas com silhuetas, sombras, rostos e equipamentos mais definidos; 10–13 cores por classe. Chapéu curvo, elmo sombreado, emblema no escudo, capuz branco/cruz dourada e arco sem corda. Saída `programacao/arte-original/classes-pablo-16-r2-2026-11-15/finais/`, relatório `testes/2026-11-15-personagens-16-r2.md`. Arquivos 16/32 anteriores preservados. Avaliação pendente; sem integração, custo zero.

- **15/11/2026 — Teste simplificado 16 × 16:** por pedido do Pablo, cinco miniaturas redesenhadas em grade nativa, com 9–12 cores, divisão marcada entre cabeça, tronco, braços e pés e equipamentos de cada classe. Versões 32 × 32 e aprovações anteriores preservadas. Saída `programacao/arte-original/classes-pablo-16-2026-11-15/finais/`; relatório `testes/2026-11-15-personagens-16.md`. Teste em avaliação, sem integração; zero gerações adicionais.

- **14/11/2026 — Miniaturas, rodada 5:** Mago e Tanque da rodada 4 aprovados pelo Pablo e congelados (arquivos idênticos). Corrigidos somente: frente do elmo com leve orientação à direita; Sacerdote com cabeça anterior restaurada, lateral da roupa fechada e cajado dourado junto à mão; arco do Arqueiro aproximado, corpo e rosto intactos. Saída `programacao/arte-original/classes-pablo-32-r5-2026-11-14/finais/`. Três correções ainda em avaliação; sem integração e sem gerações adicionais. Relatório `testes/2026-11-14-personagens-32-r5.md`.

- **14/11/2026 — Miniaturas 32 × 32, rodada 4:** Mago recebeu o padrão facial do Tanque e simplificação de tons; Guerreiro recebeu fenda em T no elmo; Sacerdote recebeu ajuste de cabelo/cobertura e cajado afastado; Arqueiro recebeu arco inclinado. Tanque intacto, roupa inferior do Sacerdote preservada. Arquivos em `programacao/arte-original/classes-pablo-32-r4-2026-11-14/finais/`. Ainda em avaliação, sem integração; zero gerações adicionais. Relatório: `testes/2026-11-14-personagens-32-r4.md`.

- **Miniaturas 32 × 32, rodada 3 (12/11/2026):** rosto antigo do Tanque selecionado por Pablo restaurado e conferido contra a imagem anexada; rostos de Sacerdote/Arqueiro adaptados, elmo fechado corrigido e dobras do Tanque realçadas. Mago e roupa do Sacerdote preservados. Pasta `programacao/arte-original/classes-pablo-32-r3-2026-11-12/finais/`; [relatórios e conferências](testes/2026-11-12-personagens-32-r3.md). Custo zero, sem integração. Esta referência facial substitui os olhos largos em L da rodada 2.

- **Nova rodada 32 × 32 (12/11/2026):** por pedido explícito, as cinco miniaturas voltam a 32 × 32; referência principal é a imagem própria com reino, elmo fechado da versão 64 e Sacerdote refeito. Olhos escuros em L sem branco, contornos e arco sem corda. Saída em `programacao/arte-original/classes-pablo-32-r2-2026-11-12/finais/`; [relatórios e conferências](testes/2026-11-12-personagens-32-r2.md). Seis gerações, correções pontuais gratuitas. Ainda sem integração. Congelar uma classe apenas quando Pablo mandar parar de alterá-la, preservando seus pixels nas rodadas seguintes.

- **Teste das cinco classes em 64 × 64 concluído em 12/11/2026:** baseado na imagem própria aprovada do Pablo; cinco PNGs transparentes, folha conjunta e prévia ampliada em `programacao/arte-original/classes-pablo-64-final-2026-11-12/`. Ainda aguardam avaliação do teste antes de integrar/animar. Relatório técnico e do grupo: [personagens 64](testes/2026-11-12-personagens-64.md). 10 gerações no lote anterior; finalização pontual gratuita, sem commit ou publicação.

- **Fase 2 aprovada pelo Pablo em 09/10** e publicada: o `main` é o jogo público em `https://jogo-rpg-six.vercel.app` (as variáveis do Supabase valem em Production e Preview). Relatório do grupo: https://claude.ai/artifact/7Wj2tXqwcjaffBpyusPjrD.
- **Regra de publicação (Pablo, 09/10, no CLAUDE.md; troca a das prévias por ramo):** um endereço só, `https://jogo-rpg-six.vercel.app`, que mostra sempre o `main`; a Vercel só publica o `main` (`programacao/vercel.json`). Ramos só locais. No fim de cada fase: todos os testes → com tudo passando, junta no `main` e push → confere o endereço principal (`conferir:configuracao` e `testar:contas:publicado`) → relatórios. Nunca publicar com teste falhando; se quebrar no site, `git revert` na hora e avisar.
- **Fase 3 terminada (09/10) e publicada no endereço principal (10/10):** 3a a 3h feitas (Floresta com câmera, regiões, mobs com território, minimapa e áreas com XP, Ponto de partida, coleta com E, drops e mochila da partida, o Guardião da Floresta e o TEST-005). 660 testes; `testar:navegador` 226 de 226; `testar:floresta` 65 de 65; 60 FPS no pior cenário. Documentação: RF31, RF32, RF35, RF39, RF40, RF42, RF48, RF53, UC28, UC34, UC35, "Alterações do projeto", Balanceamento (seção do mundo), lista de arte, CLAUDE.md e `testes/` (roteiros FL-01 a FL-12).
- **Fase 3 aprovada pelo Pablo em 10/10** no endereço principal. Ele apagou o padrão antigo das prévias no Supabase; o ramo `fase-3` foi apagado do GitHub.
- **Ritmo novo (Pablo, 10/10, no CLAUDE.md):** sem esperar o teste dele entre as fases. No fim de cada fase: todos os testes → junta no `main` → confere o endereço principal (`conferir:configuracao` e `testar:contas:publicado`) → os dois relatórios com o "Teste visual" → segue direto. Ele testa em paralelo; problema que ele mandar para tudo e vem primeiro (corrigir, publicar, continuar). Parar só para o que só ele faz (adiantando o resto) ou decisão do grupo que mude regra.
- **O que falta, em ordem:** Fase 4 (4a a 4m, abaixo) → arte e som (sistema pronto para receber os arquivos; avisar quando for a hora da arte) → Fase 5 (TEST-008, TEST-009, TEST-010, problemas conhecidos, prints das telas, DOC-006) → Fase 6 (TASK-131 e lembrar o Pablo de apagar TesteA e TesteB do ranking).
- **Esperando o Pablo (sem travar nada):** confirmar a proposta do "Painel do Mestre" (seção abaixo). Até lá, ele fica de fora.
- **Fase 4 terminada e publicada (10/10)** no endereço principal (`17f14d9`): partes 4a a 4m. 792 testes; arena 227 de 227; Floresta 68 de 68 (61 FPS); Reino 30 de 30 (novo, com o TEST-006); contas no site 54 de 54. Relatório do grupo: https://claude.ai/code/artifact/d5be35fd-8af7-40ba-9bfd-2a0a4c19c52c. O teste do Pablo é em paralelo (roteiros RE-01 a RE-16).
- **Arte: o jogo está pronto para receber as imagens (10/10, ramo local `arte`).** Partes A1 a A5 feitas (plano abaixo): as imagens salvas em `programacao/src/assets/arte/` com o nome da Lista de Arte e Som entram sozinhas; o que falta continua quadrado ou cinza. `npm run conferir:arte` mostra o que chegou e o que falta (0 de 221 hoje); `npm run testar:arte` confere tudo com imagens de teste (36 de 36). **Avisado o Pablo: é a hora de gerar a arte no PixelLab** (passo a passo no fim da Lista de Arte e Som). O som já estava pronto desde a Fase 4 (falta só ele mandar os arquivos).
- **Fase 4.5, interface intuitiva (pedido do Pablo em 11/10): feita (I1 a I8)**, no ramo local `interface` (saído do `arte`). 828 testes; Reino 41 de 41; arte 39 de 39; arena 227 de 227; Floresta 68 de 68 (60 FPS). Prints de antes e depois (claro e escuro) em `testes-do-navegador/telas/`. **Publicada em 11/10** (`dddd224`, junto com a arte): conferidor tudo certo, `conferir:site` 11 de 11 como convidado; o `testar:contas:publicado` não entrou porque a conta de teste A estava em uso noutra sessão (rodar de novo quando ela estiver livre). Relatório com os prints de antes e depois: https://claude.ai/artifact/TmYLfHmywBgpnYMXXxU95r.
- **Ajustes da versão final (pedido do Pablo em 14/10): partes 0 a 10 feitas e publicadas** (`2425a55` no `main`). 884 testes; arena 235 de 235; Floresta 72 de 72 (60 FPS); Reino 60 de 60; arte 39 de 39; no site: `conferir:configuracao` tudo certo, `testar:contas:publicado` 54 de 54, `conferir:site` 11 de 11. Prints de antes e depois de 36 telas em `testes-do-navegador/telas/` (antes-ajustes e depois-ajustes, claro e escuro). O teste do Pablo é em paralelo (VF-01 a VF-20). Relatório com os prints de antes e depois: https://claude.ai/artifact/X3jwpzrotXQYCQsiWCWdRQ.
- **Agora (14/10): ajustes na partida**, pedido do Pablo (ordem: 2, 3, 1, 4; plano logo abaixo), no ramo local `ajustes-partida`. Feitas as quatro: 2 (`ea05080`), 3 (`2fad81f`), 1 (`1a75d85`) e 4 (`7c41839`). **Publicadas em 14/10** (`dd76b41` no `main`): 920 testes; arena 254 de 254; Floresta 73 de 73 (60 FPS); Reino 68 de 68; paredes 9 de 9; arte 39 de 39; no site, `conferir:configuracao` tudo certo e `testar:contas:publicado` 54 de 54. Relatório do grupo, com os prints: https://claude.ai/artifact/Ftf2kD4f9n54dkuPaHKTHc. O teste do Pablo é em paralelo (AP-01 a AP-11). Plugins do Supabase, da Vercel e o Design instalados (14/10).
- **Arte pelo PixelLab (15 a 19/10):** conectado o MCP "pixellab" (conta trial: 40 gerações, uma por vez). Teste: o ícone da Poção de vida (1 geração). O Mago chibi (boneco, animações, retrato e emblema; 13 gerações) foi **rejeitado pelo Pablo** (o estilo foi escolhido sem consultá-lo): descartado com o ramo local `arte-mago`. Ficaram a skill `gerar-arte`, o importador `scripts/importarPersonagem.mjs`, o emblema da classe (`classe-<id>.png`) e a duração do ataque pela animação. **Gerações usadas: 14 de 40 (sobram 26, mais o bônus diário).**
- **Agora (20/10): visual novo**, pedido do Pablo (plano logo abaixo), no ramo local `visual-novo`. Feitas as partes A (`1e2006f`), B (`021b793`), C (`f83b060`), D (`2f6661a`) e F (testes: Reino 84 de 84 com as áreas clicáveis em 1366×768 e 1920×1080, arena 254, Floresta 73 com 60 FPS, paredes 9, arte 39). **Publicado em 20/10** (`a7f4b58` no `main`): no site, `conferir:configuracao` tudo certo e `testar:contas:publicado` 54 de 54 (o Supabase estava pausado por falta de uso e foi reativado). Gerações do PixelLab neste pedido: 0 (sobram 26 de 40). **A parte E (fundos das telas internas pelo PixelLab) espera o ok do Pablo para o custo.** Personagens no estilo novo e a Floresta por dentro ficam para o próximo pedido. Relatório do grupo, com as imagens do Pablo ao lado do jogo e os prints de antes e depois: https://claude.ai/artifact/BiETywV7fCeHsmPyGDvYWN.
- **Camadas do Reino e do Mapa (20/10)**, no ramo local `camadas`: partes A (`2a057c2`, botões parados), B a F (`677e6d2`) e os scripts da arte (`6db9332`). Gerações do PixelLab: 14 (sobram 12). Não foi publicado: **as peças geradas e recortadas foram rejeitadas pelo Pablo (21/10)**.
- **Troca pelas peças do Pablo (21 e 22/10):** feita no ramo `camadas` (plano logo abaixo). **Publicada em 22/10** (`8008ce1` no `main`, junto com as camadas e os botões parados).
  - No site: `testar:contas:publicado` 54 de 54; as peças novas estão no código publicado. O `conferir:configuracao` ainda dizia "não começou", mas a API do GitHub já mostrava o deploy com sucesso.
  - Relatório do grupo, com o Reino e o Mapa ao lado das imagens principais: https://claude.ai/artifact/Mu7wEQg1i4mTwHFUpmMzAv.
  - A Árvore de Habilidades, a frente dela e as nuvens chegaram durante o trabalho (21/10 à noite) e entraram. Bandeiras e árvores: o Pablo anima depois.
- **Depois: Fase 5** (TEST-008, TEST-009, TEST-010, os problemas conhecidos, os prints dos protótipos em `documentacao/` e o DOC-006).
- **Esperando o Pablo (ajustes de 14/10, sem travar nada):**
  - rodar o `programacao/supabase/002_hora_do_servidor.sql` no SQL Editor (a hora do servidor para as rodadas diárias da conta; até lá, vale a hora do token do login);
  - no Claude Code: `/mcp` para autenticar o Supabase (só leitura, só este projeto) e a Vercel; `/doctor` e `/skill-doctor` (comandos da interface, o Claude não roda);
  - aprovar ou mudar a proposta do escudo do Tanque contra golpes fortes (abaixo, na parte 10).
- **Depois: Fase 5** (polimento e testes): TEST-008, TEST-009, TEST-010, os problemas conhecidos, os prints das telas como protótipos (o `npm run prints` já existe) e o DOC-006.
- **Fase 5** (polimento e testes), sem esperar a arte: a arte entra quando chegar, sem mexer no código. A arte não vai sozinha para o `main`: entra junto com a próxima publicação (a regra é publicar no fim de cada fase; aqui não muda nada no que se vê, então vai com a Fase 5).

### Plano das Partes 4 a 10 (mensagem de 22/11/2026; ramo `jogo-dezembro`)

- **4a · bonecos em blocos:** cabeça+corpo num quadrado arredondado, tronco menor, mãos e pés flutuando, olhinhos, cor da classe; só o chapéu (elmo, chapéu de mago, nada, capuz, mitra). Sem armas na mão: o "soquinho" na direção da mira; os efeitos de ataque como antes; o escudo simples de antes volta (gira com a mira). Tirar o que não for mais usado (armas, saia). FPS de novo. Aura do Sacerdote em combate mesmo com o grupo cheio.
- **4b · mobs em blocos:** lobo, javali e cervo deitados com 4 pés; aranha redonda com patinhas; receitas em `dados/bonecos.js`.
- **5 · Floresta grande e fixa:** polígonos à mão em `dados/mundo/floresta.js` (caminho em "S", ~3 min a ~190 px/s), grade de terreno, mata pela grade, caminho com grades locais, desenho por blocos perto da câmera, minimapa que acompanha o Líder e o mapa inteiro na pausa, a borda da taxa recalibrada, o Guardião fora do mapa; roteiros.
- **6 · mobs novos em levas:** 6a fácil e neutras (Lobo Alfa, animais pacíficos, território pela área, XP quase zero); 6b acampamento goblin (lanceiro, arqueiro, xamã; prioridade de alvo); 6c forte goblin e Orc, Aranha-Mãe; 6d o Ogro.
  - **6a (plano, 23/11):** território pela área: o mob só persegue quem está na zona dele e nunca anda para fora dela (`regras/mobs.js`, `passoNaArea`; `Inimigo.andar`). Bando que acorda junto (`Inimigo.alertarBando`, reaproveitado no acampamento da 6b). Lobo Alfa (maior, mais vida, 2 lobos em volta na Fácil, drop raro "Pelagem do Alfa", missão "O alfa da matilha"). Animais pacíficos (`jogo/entidades/AnimalPacifico.js`, comportamento `pacifico`): o cervo e o coelho nas zonas neutras; nunca atacam, fogem de mob hostil e do grupo (`direcaoDeFuga`), XP 1 e ouro 1; os aliados e a aura não miram neles. Desenho em blocos do Alfa (juba) e do coelho (orelhas longas). Números PROVISÓRIOS em `balanceamento.js`; roteiro da Floresta: o cervo foge em vez de revidar.
  - **6b (plano, 23/11):** dois acampamentos goblin na Média (`dados/mundo/floresta.js`, `acampamentos`: centro, raio, entradas e população), paliçada de troncos com 1 ou 2 entradas e a fogueira no meio (`regras/acampamento.js`, obstáculos `palicada` e `fogueira` desenhados em `jogo/mapas.js`). Goblin Lanceiro (corpo a corpo, bote longo), Goblin Arqueiro (atira) e Goblin Xamã (`jogo/entidades/GoblinXama.js`: atira fraco e cura o goblin mais ferido do acampamento). O acampamento é um bando (acorda junto) e um território: os goblins não saem dele (com folga) e os outros mobs não entram. Os aliados não começam briga com acampamento dormindo; na IA média e avançada o Guerreiro, o Arqueiro e o Mago miram o xamã primeiro (`regras/iaDosAliados.js`, `alvoPrioritario`). Goblins em blocos (boneco verde com orelhas pontudas, capacete, capuz ou cocar, e a arma). Drops e duas missões PROVISÓRIOS; roteiro da Floresta com o acampamento.
- **7 · Caravana:** paradas (início grátis, zonas neutras), preço caro, paga no Começar partida, devolve se cair; RF56 e UC44 feitos.
- **8 · números das regiões:** metas como testes do simulador; mobs fundos mais rápidos que o Líder do começo; curva de XP e XP dos mobs juntos; tabela para o Pablo discutir.
- **9 · NPCs:** comerciante, ferreiro e mestre da Guilda, balão, apresentação (`npcsConhecidos`), falas PROVISÓRIAS, desenho em blocos.
- **10 · pesca visual:** canvas em React no Lago, bonequinho em blocos com vara, boia e o peixe pulando.

### Plano das Partes 0 a 3 (mensagem de 20/11/2026; ramo local `jogo-dezembro`)

Publicar no endereço principal no fim de **cada** parte, com o relatório do grupo em página com prints.

- **Parte 0 · arrumação, consertos e documentação planejada.**
  - 0a: apagar os ramos locais já juntados (`git branch -d`, nunca o `area-dev`); `documentacao/arte-aprovada/` (Mago e Tanque 32 × 32, rodada 4, com README); Guia de Arte com o estado final; CLAUDE.md sem as datas e mais curto; skill `verify` com `testar:botoes`, `testar:camadas` e as intermitentes; `gerar-arte` "fora de uso por enquanto".
  - 0b: tela cheia no Edge escondido (conferir que o pedido foi feito e seguir; as conferências do Reino e das camadas voltam a rodar); semente fixa dos mobs no modo de teste e esperas por condição nos instáveis; fila `partidasParaRegistrar` guardada na cópia local da conta (`salvadorLocal.js`) e mandada no próximo login, com teste; `supabase/004_apelido_de_conta_nao_confirmada.sql` (não rodar) e o passo a passo no README.
  - 0c: RF56 a RF62, RNF15, UC44 a UC49 e histórias como "planejado (11/2026)"; os RFs alterados com a mudança marcada "planejado"; "Alterações do projeto" e matriz; diagrama de casos de uso `02_*` novo (Jogador e Desenvolvedor, pacotes por área, "Extra") e de atividades de Acesso `03_*` pelo `conta/fluxo.js`, PNGs com o mesmo nome.
- **Parte 1 · opções de dev (só no `npm run dev`):** super velocidade 1×/3×/6× na barra de teste (exceção de dev à trava `saltoMaximoPorQuadro`, com teste provando que o jogo de verdade continua travado); teletransporte pelo minimapa e "T + clique" (Líder e grupo em `lugarLivre`, câmera junto); conferência no `conferir:configuracao` de que nada disso existe no site.
- **Parte 2 · bonecos de quadradinho (só os 5 personagens):** receitas em `dados/bonecos.js`; regra pura do braço e da virada (`regras/bonecos.js`) com testes; desenho em `jogo/entidades/` (cabeça grande, corpo, saia, pernas e braços, balanço, andar, atacar, caído; espada, cajado, cetro com orbe, escudo e arco com a corda esticando). Hitbox igual; `usarArte` continua trocando tudo. FPS no pior cenário da Floresta antes e depois.
- **Parte 3 · base do balanceamento:** dano pelo atributo (`efeitoDoAtributo`, curva 1,5: Força na espada, escudo e arco; Inteligência na bola e no meteoro; Sabedoria na cura); velocidade 170 + 1,5 × Agilidade; dano baixo da aura do Sacerdote; imunidade só contra o mesmo atacante; simulador puro `regras/simulador.js` + `npm run simular`; tabela para os níveis 1, 5, 10, 20 e 30; Balanceamento.md e "Alterações do projeto". Números novos provisórios em `balanceamento.js`.

### Plano da troca pelas peças do Pablo (pedido do Pablo em 21/10/2026; ramo local `camadas`)

As imagens dele em `documentacao/Telas/reino_pixel_art/` e `mapa_pixel_art/` são a fonte oficial: só montar (nada no PixelLab, nenhuma cor ou forma mudada, os originais intocados). Resposta do inventário: "faz o que der; depois eu animo bandeiras e árvores".

- **P1 · Tirar o que foi rejeitado:** as peças geradas e recortadas (`src/assets/arte/reino/`, `mapa/`, as máscaras e os pedaços das animações) e os scripts que as faziam (`scripts/arte/`).
- **P2 · As peças dele no jogo:** cópia em WEBP sem perda (conferida pixel a pixel) com nomes organizados (`reino-fundo`, `reino-guilda`, `mapa-bioma-floresta`...); a Lista de Arte e Som diz de qual original veio cada uma.
- **P3 · Encaixe:** escala e posição de cada peça pela menor diferença com a imagem principal (script na pasta temporária); o Reino na medida do fundo dele (1672 × 941) e o Mapa na do oceano (1920 × 1080). Sobreposição com a imagem principal para achar desalinhamento (vai para o relatório).
- **P4 · Reino:** fundo → muralhas, moinho, estandarte e castelo (enfeites) → Guilda, Mercado, Forja e Mochila (clique pelo desenho) → placas em código. **Falta a peça da Árvore de Habilidades** (o fundo não tem a árvore; a peça chegou durante o trabalho e entrou): fica só a placa, que abre a tela; quando a peça chegar com o nome `reino-arvores`, o clique pelo desenho e o contorno entram sozinhos. Animações: as pás do moinho (peça 08), a luz da lanterna, os brilhos na água e a fumaça das chaminés e da Forja. Sem peças: nuvens, bandeiras e árvores (o Pablo anima depois).
- **P5 · Mapa:** oceano → biomas → chão do Planalto → cadeia de montanhas → castelo, fazenda, mina e lago → fumaça do vulcão (peça 12, subindo devagar). Animações em código sobre as peças dele: oceano indo e voltando, lava pulsando (pela cor da própria peça), água da cachoeira descendo, neve na Tundra e o vento nas copas da Floresta.
- **P6 · Nitidez e peso:** uma forma de escalar por tela (a mesma para todas as peças dela); as imagens grandes carregam antes de abrir a tela (o Reino durante as telas de entrada, o Mapa a partir do Reino).
- **P7 · Testes e entrega:** pontos novos do `testar:camadas` (meio de cada prédio, bioma e lugar; entre objetos; 1366×768, 1920×1080 e tela cheia), todos os testes e roteiros, documentação, publicar e os relatórios (o Reino e o Mapa montados ao lado das imagens principais, cada arquivo e onde entrou, o que faltou ou ficou desalinhado).

**Como ficou (21 e 22/10):**
- P1 e P2: as peças rejeitadas e `scripts/arte/` fora; as 27 imagens do Pablo copiadas em WEBP sem perda (Reino 13,6 MB, Mapa 10,1 MB; cada pixel conferido).
- P3: encaixe pela imagem principal. Exceções:
  - a muralha foi encaixada pelo muro do fundo e cortada em duas partes (trás e frente), sem mudar pixel;
  - o moinho foi encaixado com pás e corpo juntos (o mesmo quadro);
  - o chão do Planalto foi encaixado pelo buraco do anel de montanhas;
  - a fumaça do vulcão foi presa na cratera, saindo pela borda de cima como na imagem.
- **Correção do inventário:** o fundo do Reino não tem o moinho nem a Árvore de Habilidades. O moinho entrou com as peças 08 e 09.
- **Peças que chegaram durante o trabalho:**
  - `11_arvore`: é outra árvore, encaixada pelo contorno da árvore da imagem principal;
  - `12_frente_arvore`: encaixada pelo fundo, na frente da base da Árvore;
  - as três nuvens: no tamanho e na altura das nuvens da imagem principal; andam só no céu do fundo e voltam por trás da copa do canto.
- P4 e P5: como planejado. As pás giram pelo CSS. A fumaça do vulcão aparece sempre e, com as animações desligadas, fica parada no lugar. A lava e a água das cachoeiras são tiradas da cor das peças.
- P6: a forma suave em todas as peças (a pixelada serrilhava as peças pequenas). As peças aparecem juntas quando todas chegaram; as imagens carregam antes (`componentes/cenario/preCarregar.js`).
- P7: 932 testes, lint e build ok; `testar:camadas` 34 de 34 (1366×768, 1920×1080 e tela cheia); Reino 84; botões 52; Floresta 73; paredes 9; arte 39.
- **Arena 253 de 254:** a conferência que falha muda de rodada para rodada e é de tempo ("EM RECARGA", corredor estreito, mobs no Tanque).
  - Comparação com uma cópia do código de antes: a partida tem o mesmo tempo por quadro, e o "EM RECARGA" falhou lá também.
  - A acompanhar: o segundo aperto da tecla 1 às vezes não mostra o aviso.

### Plano das camadas do Reino e do Mapa (pedido do Pablo em 20/10/2026; ramo local `camadas`)

Modo contínuo, publicar no fim. PixelLab: até as 26 gerações que restam, na ordem fundo limpo do Reino → peças do Reino → peças do Planalto; se acabarem, parar e dizer o que falta. **Custos achados:** o "apagar e preencher" de verdade (`inpaint_image`) custa 10 a 25 gerações por pedaço e o Pro Flash 9; por isso a limpeza usa a edição Pixen (1 geração por pedaço de até 256 px, em cópia reduzida da área) e só a área apagada volta para a imagem (o resto fica idêntico ao original); peças pelo `create_map_object` com a imagem de fundo como referência de estilo (1 geração cada). Se a limpeza ficar visivelmente pior perto das bordas, parar a parte do PixelLab e mostrar ao Pablo (adiantando o resto).

- **A · Botões parados:** causa: o `.botao:active` do `identidade.css` troca o `transform` e apaga o `translate(-50%, -50%)` de quem é posicionado (o botão pula meio tamanho para a direita e para baixo ao clicar). Nenhum estado do botão mexe em `transform`, margem, borda ou tamanho; a fonte em pixel é pré-carregada e a primeira tela só aparece com ela pronta (com limite de espera). Roteiro novo `npm run testar:botoes`: mede cada botão de cada tela antes e depois do hover, do foco e do clique (apertado) em 1366×768 e 1920×1080, e no tema claro e escuro; diferença 0.
- **B · Fundo limpo do Reino:** a imagem sem os 6 objetos (Guilda, Mercado, Forja, Mochila, Árvore de Habilidades, Castelo), sem as 8 placas e sem as pás do moinho (para girar); nuvens tiradas em código (o céu é um degradê). Arquivo `reino-fundo.webp`.
- **C · Peças do Reino:** os 6 objetos gerados no PixelLab no estilo da imagem e, para comparar, recortados da própria imagem (transparência pela diferença entre a imagem e o fundo limpo). Fica no jogo o que mais parecer a imagem original; o outro vai para `arte-original/` e para o relatório. Placas em código (fundo escuro, borda dourada, fonte em pixel) com os símbolos (coroa, engrenagem, banca, bigorna, estandarte, espadas) em SVG de pixel.
- **D · Reino em camadas no jogo:** fundo → animações → peças → placas. Posições em `dados/posicoes.js` em pixels da imagem original (1670 × 942). Clique pelo desenho: regra pura que acha a peça pelo ponto (a parte não transparente, a de cima primeiro); entre dois objetos não abre nada. Passar o mouse: contorno dourado em volta do desenho (sombra pelo formato da peça), a placa acesa, o cursor e a legenda; nada sai do lugar. Teclado e leitor de tela com o nome de cada lugar. Sem uma peça, o fundo original continua e a área vira o retângulo dela.
- **E · Animações do Reino (código):** bandeiras e estandartes ondulando, nuvens andando, fumaça da Forja e das chaminés, lanterna piscando de leve, brilho na água da fonte e do lago, árvores balançando um pouco, moinho girando. Tudo lento; um canvas só, até 30 quadros por segundo; para com a aba escondida. Respeita o "reduzir movimento" do sistema; opção nova nas Configurações "Animações do cenário: ligadas/desligadas" (campo novo nas preferências pelo `normalizarProgresso`).
- **F · Mapa em camadas:** os 4 biomas recortados da imagem do mapa (sem gerar, sem perder qualidade), cada um com transparência e no lugar exato; atrás, o oceano (o da imagem, sem as ilhas grandes); o Planalto como base. Castelo, Fazenda, Mina e Lago gerados no PixelLab no estilo da imagem; se ficarem piores que o recorte, fica o recorte (avisando). Clique pelo formato, contorno dourado e nome; bloqueados com as cores normais e cadeado com "Em breve" só ao passar o mouse; "Rodadas hoje" nos minijogos. Animações: fumaça do vulcão, lava pulsando, ondas no oceano, cachoeiras correndo, neve na Tundra e árvores balançando.
- **G · Testes e entrega:** roteiro novo do clique pelo formato (meio de cada prédio e bioma abre o lugar certo; entre dois objetos não abre nada; 1366×768, 1920×1080 e tela cheia); todos os testes e roteiros; Guia de Arte, Guia de Interface e Lista de Arte e Som (cada peça, gerada ou recortada); publicar; relatórios com o Reino e o Mapa montados ao lado das imagens originais, cada peça sozinha e uma sequência das animações.

**Como ficou (20/10):**
- A (`2a057c2`): como planejado; `npm run testar:botoes` 52 de 52 (cada botão de cada tela, antes e depois do mouse, do foco e do aperto, em 1366×768 e 1920×1080; os cantos no mesmo lugar em todas as telas; a Tela inicial nos dois temas; a fonte pronta na primeira tela).
- B: 10 áreas apagadas pela edição Pixen (Mochila, Árvore, Forja, Mercado, Guilda, castelo, as placas do Salão, das Configurações e do JOGAR, as pás do moinho), 1 geração cada; a área da Árvore cortava um pinheiro e foi refeita só com a máscara nova (sem gastar). Nuvens tiradas do céu em código (as que ficam inteiras acima das montanhas andam; as outras ficam paradas no fundo).
- C: **as peças são recortes da imagem** (decisão minha, avisada no relatório): a ferramenta de objetos de mapa só aceita a imagem colada no pedido e desenha um objeto diferente; o conjunto tinha que parecer a imagem original. O PixelLab redesenhou as fachadas da Guilda e da Forja atrás das placas (2 gerações); a base da Mochila não ficou boa (1 geração, não entrou). Placas em código com os símbolos em SVG de pixel.
- D, E e F (`677e6d2`): como planejado. Mapa: biomas e lugares do Planalto recortados (o castelo gerado como teste, 1 geração, saiu sem transparência e diferente: ficou o recorte). `npm run testar:camadas` (novo).
- Scripts da arte em `programacao/scripts/arte/` (`6db9332`): refazem tudo a partir de `arte-original/` sem gastar gerações (conferido: geram as mesmas peças).

### Plano do visual novo (pedido do Pablo em 20/10/2026; ramo local `visual-novo`)

Referências do Pablo: a imagem do Reino, a do mapa dos biomas e uma tela do Taskbar Hero (só estilo). Molduras, botões, painéis e efeitos em código (CSS e SVG), sem gastar gerações; o PixelLab só para os fundos das telas internas, **com o custo dito antes e o ok do Pablo**.

- **A · Limpeza e Guia de Arte:** Mago descartado; `Guia_de_Arte.md` refeito do zero com o estilo novo dos personagens (chibi do Taskbar Hero, cabeça perto de metade da altura, olhos grandes, contorno fino marrom-escuro, 2 a 3 tons, cores um pouco dessaturadas com detalhes vivos; vista de cima em 3/4 com frente, costas e direita, esquerda espelhada; 48 px de altura; as 5 classes nas cores-assinatura; retrato 128 e emblema 32) e com o estilo das telas (as duas imagens do Pablo). Skill `gerar-arte` com o fluxo novo (teste de estilo de um boneco de frente antes de tudo). Nada gerado.
- **B · Reino:** a imagem do Pablo é o `fundo-reino` (escala suave, não "pixelada": é ilustração ampliada). Áreas clicáveis invisíveis no lugar exato de cada placa desenhada (Salão da Glória, Configurações, Guilda, Mercado, Forja, Mochila, JOGAR, Árvores de Habilidades), com a placa e o desenho em cima dela (coroa, engrenagem, estandarte, banca, bigorna, mochila, espadas); posições em `dados/posicoes.js` em % da imagem (valem em qualquer tamanho e em tela cheia, porque a tela tem a mesma proporção). Passar o mouse: brilho dourado em volta da placa e o cursor de clique; teclado e leitor de tela com o nome (texto escondido dentro do botão). Sem botões React por cima; a informação que muda (apelido, Líder, ouro, missão) numa faixa discreta no alto, no estilo das placas. O título fica só para o leitor de tela. RNF04 muda para esta tela (com "Alterações do projeto").
- **C · Mapa:** a imagem do Pablo é o `fundo-mapa`. Cada região é um botão recortado no formato dela (`clip-path: polygon`, o clique só vale dentro do contorno) e um contorno em SVG que acende ao passar o mouse, com o nome do lugar: Floresta (liberada), Tundra, Vulcânico e Deserto (cadeado e "Em breve"), e no Planalto o castelo (volta ao Reino), a Fazenda, a Mina e o Lago (minijogos, com "Rodadas hoje"). Saem os botões antigos; a "Arena de teste" continua só no `npm run dev`, num canto.
- **D · Identidade visual em todas as telas:** fonte em pixel de licença livre (Pixelify Sans, OFL, com os arquivos no projeto e a linha nos créditos); placas escuras com borda dourada e texto claro (tema escuro) e pergaminho com borda dourada e texto escuro (tema claro); o botão principal vermelho e dourado como o JOGAR; títulos numa faixa vermelha com borda dourada; painéis de madeira, pergaminho e pedra; janelas com moldura dourada; HUD da partida, telas de carregamento, trilha, dicas, abas, grades, selos e barras no mesmo estilo. Tudo por variáveis de CSS, trocável pela arte (`componentes/ui/arteDaInterface.js`). Guia de Interface atualizado. A clareza da Fase 4.5 continua (trilha, dicas, verbos, confirmações).
- **E · Fundos das telas internas (PixelLab):** proposta de lote com o custo no relatório; **só depois do ok do Pablo**.
- **F · Testes e entrega:** `npm test`, lint, build, todos os roteiros (com as conferências novas das áreas clicáveis do Reino e do Mapa, em 1366×768 e em tela cheia), prints de todas as telas (claro e escuro) e do Reino e do Mapa ao lado das imagens do Pablo; documentação e `testes/`; publicar e os dois relatórios.

### Plano dos ajustes na partida (pedido do Pablo em 14/10/2026; ramo local `ajustes-partida`)

Ordem pedida: 2 (urgente), 3, 1 e 4. Um commit por parte; roteiros do navegador depois da 2 (mexe no movimento de todos) e no fim.

- **2 · Teletransporte do Líder (urgente):** varredura de todas as paredes da Floresta num roteiro permanente (`npm run testar:paredes`): o Líder anda encostado em cada parede de região, nas quinas e na borda, de frente e em diagonal, com um monitor de saltos por quadro. **Causa achada:** `tirarDasParedes` (regras/movimento.js) testava as 4 saídas do bloco e, se a mais perto dava em outra parede, pegava a seguinte, que num bloco de mata de 1.800 px ficava do outro lado (saltos de até 1.735 px na parede de cima da Média; de 37 a 45 px nas árvores do domínio do Boss). Regras novas, com teste: a saída é pelo lado em que entrou menos em cada parede (numa quina os empurrões somam), nunca mais que `correcaoMaximaPorQuadro` (8 px) por quadro; salto máximo por quadro = `velocidadeMaxima` (1200 px/s) × tempo do quadro + correção; o Líder não desliza para o lado na parede nem nos corpos (só segue a parede o que o jogador empurra e para nas quinas); o anti-travamento nunca reposiciona o Líder; o deslize de aliados e mobs anda a 330 px/s, em linha reta.
- **3 · Passar pelos aliados (modo misto):** regra pura nova (`regras/passagemDoLider.js`): o aliado na frente do caminho do Líder sai para o lado antes do encontro (a IA avançada abre mais cedo); encurralado (pedra, mata, borda ou outro aliado do lado para onde sairia), o Líder atravessa só ele, sem colidir; na fuga (F) e no retorno (Q), o Líder atravessa todos; passou, a colisão volta. Aliados nunca ficam um em cima do outro; mobs continuam colidindo.
- **1 · Mochila do Tab no meio da tela:** janela central "MOCHILA" com peso, o mapa escurecido atrás, sem pausar; com ela aberta o Líder não anda, não ataca e não coleta. Grade com o "item na mão" (clique esquerdo pega a pilha, direito a metade, clique noutro quadradinho põe ou troca, clique fora joga no chão como dropado de 30 s, fechar com item na mão devolve). Regra pura `regras/itemNaMao.js` com testes. E e R com o mouse em cima de um consumível. O mesmo componente na Mochila do Reino, com a lixeira com confirmação.
  - **Como (plano da parte 1):** componente comum `componentes/ui/GradeComMao.jsx` (a grade, o item na mão seguindo o mouse, a caixinha com nome e efeito ao passar o mouse, clique esquerdo e direito, lixeira opcional). A arrumação é só da tela (a partida e o save continuam com a lista por item; `acompanharMochila` mantém a grade igual à mochila de verdade). Na partida: `MochilaNaPartida.jsx` vira a janela central, a arrumação fica guardada enquanto durar a partida, clique fora com item na mão manda `descartarItem` (o mesmo descarte de 30 s), Tab ou Esc devolvem; a cena para o Líder (não anda, não ataca, não esquiva, não usa habilidade, não coleta) com a mochila aberta. **Critério do R (decisão minha):** como o mouse está na mochila (não há mira), R usa no aliado de pé que mais precisa daquele item: poção de vida, o mais ferido (menor fração de vida); de mana, o com menos mana; acelerador, o mais perto do Líder; empate, o mais perto do Líder (`aliadoQueMaisPrecisa`, com teste). Na Mochila do Reino: a mesma grade com a lixeira (soltar o item na mão nela abre a confirmação "Descartar N …? Some para sempre"); o filtro passa a destacar os do tipo (os outros ficam apagados), sem esconder; o detalhe mostra o item embaixo do mouse, o da mão ou o último clicado.
- **4 · Escudo contra golpe forte (aprovado como provisório):** bloqueia golpe e projétil de frente com dano até `10 + 1,5 × Força`; acima, o Tanque leva o dano inteiro, aparece "Escudo rompido!" e o escudo treme. Números no balanceamento. Documentação: RF36, UC32, HU32, Alterações, Conceito, Balanceamento.

**Como ficou (14/10):**
- 2 (`ea05080`): causa achada e corrigida (acima); `npm run testar:paredes` virou roteiro permanente (9 de 9; maior passo do Líder 13,9 px por quadro). A correção máxima subiu de 8 para 12 px por quadro na parte 3 (os aliados encurralados saem mais rápido das pedras, ainda sem salto).
- 3 (`2fad81f`): modo misto como pedido; arena seção 37 (campo aberto, corredor de 30 px, canto em L e fuga pelo grupo). A régua de "um em cima do outro" é a mesma da seção 9 (mais de 6 px).
- 1 (`1a75d85`): como planejado. **R no aliado que mais precisa** (decisão minha, avisada no relatório). O "Descartar…" do detalhe continua no Reino (para o teclado), junto da lixeira. A arrumação do Reino vale enquanto a tela está aberta (o save não guarda lugares).
- 4 (`7c41839`): como aprovado (dano inteiro acima do limite). **A investida do Boss foi de 22 para 40** (decisão minha, provisória): com 22, nada da Floresta romperia o escudo do Tanque do começo e o teste pedido ("rompido pelo Boss") não aconteceria; ela batia menos que a mordida de um lobo no domínio do Boss (26). Com Força 20, o escudo segura.

### Plano dos ajustes da versão final (pedido do Pablo em 14/10/2026; ramo local `ajustes-finais`)

Testes rápidos (`npm test`, lint) a cada parte; roteiros do navegador no fim dos grupos (1-2-3, 4-5-8, 6-7, 9-10) e todos antes de publicar. Números novos em `balanceamento.js`, provisórios.

- **0 · Claude Code mais eficiente:** CLAUDE.md enxuto (só fatos e regras curtas); procedimentos viram skills do projeto em `.claude/skills/` (`modo-continuo`, `publicar`, `verify`, `relatorio-de-fase`, `balanceamento`, `run-jogo-rpg` com o driver do Edge escondido); plugins oficiais `skill-creator` e `frontend-design` (escopo local); conexões do Supabase (só leitura, só o projeto `xvldisgdxuhxrfgxvfkf`) e da Vercel configuradas, esperando o Pablo autenticar pelo `/mcp`; plugin `engineering` desligado neste projeto (10 conexões sem uso).
- **1 · Telas intuitivas:** trilha no alto de cada tela ("Reino › Forja"), vinda de `dados/telas.js` e desenhada pelo `Tela.jsx`; Esc = Voltar em toda tela sem janela aberta (na partida continua pausa); dica da primeira visita (curta, fechável; o "?" reabre), com as telas vistas no save (`dicasVistas`, campo novo pelo `normalizarProgresso`); toda ação do Reino confirma no formato "Você comprou 1 Poção de vida · −25 de ouro" (mensagens de `regras/reino.js`); "Como jogar" atualizado (controles, arco do Arqueiro, itens no chão, minijogos). Prints de antes e depois de cada tela.
- **2 · Descartar:** escolher 1, várias (contador) ou todas, com confirmação que mostra o item, a quantidade e o que acontece. Mochila do Reino: some. Mochila da partida (Tab): cai no chão perto do Líder como item dropado (parte 3). Regra pura em `regras/itensNaPartida.js`.
- **3 · Itens no chão:** regra pura nova `regras/itensNoChao.js` (natural nunca some; dropado some 30 s depois de cair; pegar e descartar faz virar dropado com tempo novo; o que fica no chão no fim da partida se perde). Os 60 s do drop e os 30 s do que não coube viram um só valor, `mundo.coleta.msDoItemDropado` = 30000. `ItemNoChao` mostra o anel do tempo no dropado e pisca nos últimos 5 s.
- **4 · Tela cheia:** `regras/telaCheia.js` (quando pedir) + `componentes/telaCheia.js` (pedir, sair, Keyboard Lock do Esc no Chrome e no Edge); entra no clique de Iniciar jogo, Jogar e Começar partida, a menos que esteja desligada nas Configurações (preferência no navegador, como o tema); botão X discreto num canto; se o Esc do navegador tirar da tela cheia no meio da partida, vale como Esc (pausa, se puder) e aparece "Voltar à tela cheia". Falha ou recusa: segue sem erro. O jogo continua escalando para qualquer tamanho (a mira usa o ponto do mundo).
- **5 · HUD transparente:** a faixa escura de cima vira grupos translúcidos nos cantos (Líder e grupo; tempo, pontos, ouro e fuga; minimapa, região e mochila) e a barra de ações embaixo no meio, com a recarga em volta do ícone; os avisos num lugar fixo, no máximo 3. Na Floresta, a câmera passa a mostrar o mundo até o alto da tela (o HUD fica por cima, translúcido); a arena de teste não muda de tamanho.
- **6 · Minijogos diários:** 3 rodadas por dia em cada minijogo (provisório, `minijogos.rodadasPorDia`), renovando à meia-noite de Brasília. Regra pura `regras/rodadasDoDia.js` (dia de Brasília, rodadas que sobram, tempo até renovar). Conta: hora do servidor (diferença calculada no login e no sinal da sessão); convidado: hora do navegador. Contador no save (`minijogosDoDia`, campo novo). Mapa e minijogo mostram "Rodadas hoje: 2 de 3 · renova em 05:12"; sem rodadas, botão apagado com o motivo. Documentação: RF54, UC e HU ligados, Alterações do projeto e Conceito.
- **7 · Hitbox menor:** o corpo que colide vira um círculo no "pé" (raio provisório no balanceamento, bem menor que o desenho); a zona de separação diminui junto; a área que recebe golpes continua do tamanho do corpo. Conferências: grupo passa por corredor estreito, andar no meio do grupo parado não gruda, ninguém em cima de ninguém, tremor e travamento continuam passando.
- **8 · Carregamento:** tela no `index.html` antes do React (nome provisório e barra); ao entrar na partida, progresso real (Phaser, arte e som) e uma dica sorteada (`dados/dicas.js`); fade entre Reino, Mapa e partida; se demorar demais ou falhar, mensagem clara com "Tentar de novo".
- **9 · Arco que carrega (Arqueiro):** regra pura `regras/arco.js` (carga → alcance, velocidade e dano; Agilidade → tempo para carga cheia, quase linear com mínimo; recarga curta depois de soltar; Arqueiro mais lento puxando), com testes em vários valores de Agilidade (carga cheia rende mais por segundo que clicar rápido; tempo cai pouco por ponto e nunca passa do mínimo). Visual: indicador de carga, linha pontilhada do alcance, brilho na carga cheia. Arqueiro aliado carrega conforme o nível da IA. Tiro perfurante sem mudança. Documentação: RF36, UC, HU, Alterações, Conceito, Balanceamento.
- **10 · Tanque:** conferir se os ataques em área (pisão do Boss, explosões, área dos mobs) atingem o Tanque; se não, corrigir (o escudo só bloqueia golpe e projétil de frente) com teste. Anotar como pendência a regra "escudo não segura golpe forte demais sem Força suficiente" (previsto, depende do balanceamento), com proposta para o Pablo aprovar.

**Como ficou (14/10):**
- 0: feito (skills do projeto, plugins skill-creator e frontend-design, conexões do Supabase e da Vercel configuradas esperando o `/mcp` do Pablo, plugin `engineering` desligado aqui).
- 1 a 9: feitos, cada um com o commit dele (`fe56b47`, `5d265c5`, `3a0c3bc`, `878bbf8`, `544ed48`, `f688525`, `94cf2ff`, `b1ee74b` e o da parte 9).
- 7: o corpo ficou um **quadrado** no meio do desenho, não um círculo no pé: as regras de movimento (separação, escorregar, tirar das pedras) tratam o corpo como quadrado e continuam iguais e testadas; dá para descer para o pé quando a arte chegar.
- 10: era defeito mesmo. O pisão do Boss passava pelo bloqueio do escudo; agora o escudo só segura golpe e projétil de frente (`escudoBloqueia`). As explosões e a área dos mobs ainda não existem; quando existirem, entram como `'area'`.

**Proposta para o Pablo aprovar (previsto, depende do balanceamento): escudo contra golpe forte.** O escudo segura o golpe inteiro só se o dano do golpe for até um limite que cresce com a Força do Tanque: `limite = 10 + 1,5 × Força` (com a Força inicial do Tanque, perto de 30 de dano; com Força 100, 160). Golpe acima do limite atravessa: o Tanque leva a parte que passou do limite (e o empurrão inteiro), e aparece "Escudo quebrou!". O pisão (área) continua fora do escudo. Os números entram no `balanceamento.js` quando o grupo fechar os danos dos monstros e do Boss (TASK-012).

### Plano da Fase 4.5: interface intuitiva (pedido do Pablo em 11/10/2026)

Problema: tudo funciona, mas as telas do Reino parecem listas de texto. Cada tela passa a mostrar a ação (comprar, vender, trocar, fabricar, equipar, aceitar missão, contratar), com a Árvore de Habilidades como referência de clareza. **Nenhuma regra do jogo muda**: só a forma de mostrar e de interagir (as operações continuam as de `regras/reino.js`, `regras/guilda.js` e `regras/missoes.js`).

Regras para não ter retrabalho com a pixel art: só formas simples (quadrados, círculos, símbolos e letras na cor da raridade); molduras, botões, quadradinhos, barras e selos usam o mesmo sistema da arte (com a imagem em `src/assets/arte/`, ela aparece; sem ela, a versão simples); ícones de 32 px mostrados em tamanho inteiro (64 px nas grades do Reino, 32 na mochila da partida), nítidos; temas claro e escuro; 1366 × 768.

- **I1 · Base comum:** `dados/interface.js` (cor e símbolo de cada ação, cor de cada raridade, filtros, tamanhos, nomes da arte de interface), `dados/ajuda.js` (o "?" de cada tela), regras puras em `regras/interface.js` com testes (filtro dos itens, comparação de equipamento antes e depois, de onde vem cada item, itens já vistos), componentes em `componentes/ui/` (Painel, Slot, GradeDeItens, BotaoDeAcao, Selo, Barra, Mudanca, SimboloDeAcao) e o "?" em `Tela.jsx` (janela "Como funciona"). A arte da interface entra por variáveis de CSS na raiz (`moldura-painel`, `botao`, `slot`, `slot-escolhido`, `selo`, `barra-fundo`, `barra-cheia`, `cartaz`, `carta`, `silhueta-boneco`, `acao-...`, `tipo-...`, `lugar-...`). Guia em `documentacao/Guia_de_Interface.md`. Avisos de conquista viram um aviso no canto que some sozinho (não tapam mais as abas).
- **I2 · Mochila do Reino:** grade de quadradinhos (ícone, quantidade no canto, borda da raridade), filtros por tipo, detalhe ao lado, descartar com confirmação, tela vazia que explica.
- **I3 · Preparação e mochila da partida (Tab):** a mesma grade, barra de peso; na Preparação, duas grades lado a lado com seta (clicar leva ou devolve 1).
- **I4 · Forja:** Equipar com o boneco e os 7 espaços em volta, a grade do que serve no espaço escolhido e a comparação de atributos antes de equipar ("todas as classes" ou "só Arqueiro"); Comprar e Vender em grade; Fabricar com a receita desenhada (ingredientes "tem/precisa" → seta → resultado; o botão só acende com tudo); aba Catálogo.
- **I5 · Mercado:** balcão com Comprar (ofertas, ouro sempre à vista, "ofertas ★ mudam em N partidas"), Vender (a mochila com o preço de venda em cada quadradinho), Trocar ("você dá" ⇄ "você recebe", com o que tem e o que falta) e Catálogo (tudo do beta; o que nunca foi visto aparece como silhueta, com de onde vem). Para isso o save ganha `itensVistos` pelo `normalizarProgresso` (campo novo, sem formato novo).
- **I6 · Guilda:** quadro de avisos com cartazes (ícone do tipo, objetivo, recompensa), a missão ativa em destaque com barra de progresso, Entregar e Abandonar dizendo o que ganha ou perde; contratos como cartas (retrato, papel, pentágono pequeno, preço; selos bem diferentes para temporário e permanente), confirmar como "assinar o contrato", contratos ativos com as partidas restantes.
- **I7 · Salão da Glória e Reino:** top 3 e a linha do jogador em destaque; no Reino, cada lugar com símbolo e uma linha dizendo o que é (sem mexer nas posições, que dependem da arte do Reino).
- **I8 · Testes e entrega:** `npm test`, lint, build e todos os roteiros (com os ajustes das telas novas e conferências novas da interface no `testar:reino` e no `testar:arte`), roteiros manuais UI-01 em diante, prints de depois (claro e escuro), relatórios com antes e depois, publicação levando o ramo `arte`.
- **Decisões tomadas por conta própria (registradas nos Requisitos, "Alterações do projeto", e no Guia de Interface):**
  - quadradinho de 72 px com o ícone em 64 (2×) nas grades do Reino; 56 e 44 px com o ícone em 32 (1×) no boneco da Forja, na Preparação, nas receitas, nas trocas e na mochila da partida (nunca 1,5×, que borra a pixel art);
  - até o ícone chegar, uma forma por tipo (círculo, quadrado, losango, escudo, pergaminho) na cor do item, com a inicial;
  - Equipar por clique (escolher o espaço no boneco e a peça na grade): arrastar ficou de fora, para não complicar (o clique faz o mesmo e funciona com teclado);
  - o Catálogo mostra em silhueta o que o jogador nunca teve, com "Vem de"; para isso o save ganhou `itensVistos` (o que esteve na Mochila ou equipado), pelo `normalizarProgresso`, sem formato novo; um save antigo já começa com o que tem;
  - botões desativados com o motivo da própria regra (a prévia roda a mesma operação sem mudar nada): "comprar sem ouro" do TEST-006 passa a ser o botão apagado com o motivo, sem clique;
  - os contratos continuam em duas abas (temporário e permanente), agora com cartas bem diferentes (tracejada azul e borda dupla vinho), e "Contratar" abre o contrato para "assinar";
  - a Guilda (abas e conteúdo) passa a ter o conteúdo preso logo abaixo das abas, como as Árvores;
  - o aviso de conquista vai para o canto de cima, à direita, e some sozinho em 6 s (os de problema no salvamento continuam no meio, até o OK): antes ele tapava as abas;
  - os símbolos das ações, dos tipos de missão e dos lugares são caracteres simples (⊖ ⊕ ⇄ ⚒ ⛨ ✎ ! ✓ ✕ ♥ →), trocáveis por imagens de 16 × 16 (`acao-…`, `tipo-…`, `lugar-…`);
  - roteiro novo `npm run prints` (prints de todas as telas, claro e escuro), que também serve para os protótipos da Fase 5.

### Plano da arte (TASK-110 a TASK-116, a parte do código; ramo local `arte`)

Objetivo: quando as imagens chegarem, basta salvá-las numa pasta com o nome da lista; o jogo encontra sozinho e troca o quadrado pela imagem. O que não tiver imagem continua como hoje (quadrados, cinza). Nenhuma regra muda: a hitbox continua separada do desenho.

- **A1 · Achar as imagens:** pasta `programacao/src/assets/arte/` (com subpastas à vontade), PNG (ou WEBP e JPG nos fundos). O nome não liga para maiúsculas, acentos, hífen, sublinhado ou espaço (`Guerreiro_Andando-Baixo.png` = `guerreiro-andando-baixo.png`). A lista do que o jogo procura e os tamanhos na tela ficam em `dados/arte.js`; as contas puras (nome, direção, quadros, o que usar quando falta uma animação) em `regras/arte.js`, com testes.
- **A2 · Bonecos na partida:** cada classe, mob e o Boss pode ter uma faixa por animação e direção (`guerreiro-andando-baixo.png`: quadros quadrados lado a lado; ou quadros soltos `guerreiro-andando-baixo-1.png`, `-2`...). Falta de uma direção usa a outra (esquerda ↔ direita espelhada; cima e os lados caem no baixo); falta de animação usa a parada; só uma imagem (`guerreiro.png`) serve para tudo. Os nomes em inglês do PixelLab (south, north, west, east; idle, walk, attack) também valem. Piscar, aviso dos mobs, caído e marca do Líder continuam (com tinta na imagem).
- **A3 · Floresta:** chão com os tiles (variações de grama juntadas uma vez numa textura grande, tingida por região; ou `grama-facil`, `grama-media`... se vierem prontas), a mata, árvores e pedras (pela medida da pedra: pequena, média ou grande) com profundidade certa (quem passa atrás da copa some atrás dela), itens no chão pelo ícone e as marcas de aviso do Boss.
- **A4 · Telas:** fundo de cada tela (`fundo-inicio`, `fundo-acesso`, `fundo-selecao`, `fundo-reino`, `fundo-mapa`, `fundo-resumo`; e `fundo-<tela>` para qualquer outra), retratos das classes (Seleção e HUD), ícones (itens nas listas e no detalhe, atributos, habilidades, ouro, Pedra de Retorno no HUD) e a cutscene de derrota com `derrota-1` a `derrota-3`.
- **A5 · Conferir e testar:** `npm run conferir:arte` lista o que foi achado, o que falta e o que tem nome ou tamanho estranho. Roteiro `npm run testar:arte`: cria imagens de teste numa pasta fora do git (`src/assets/arte-de-teste/`), abre o jogo e confere que cada parte troca o quadrado pela imagem; no fim apaga a pasta. Documentação: Lista de Arte e Som com os nomes exatos e o passo a passo do PixelLab, CLAUDE.md e `testes/`.
- **Feito (10/10).** Decisões tomadas por conta própria (registradas nos Requisitos, "Alterações do projeto", RNF04):
  - a pasta da arte é `src/assets/arte/` (a lista dizia `public/arte/`): assim o jogo descobre os arquivos sozinho ao montar, como o som;
  - uma imagem por animação e direção (faixa de quadros quadrados numa linha, ou quadros soltos numerados), no lugar de uma folha só por classe: é como o PixelLab entrega, e dá para mandar aos poucos;
  - o que falta não trava: esquerda ↔ direita espelhada, cima e os lados caem no baixo, animação que falta usa a parada, o aviso dos mobs usa o ataque, o desmaiado sem imagem tomba e escurece; nomes em inglês do PixelLab também valem;
  - tamanho na tela fixo por boneco (personagens 48, lobo e cervo 48, aranha 44, javali 56, Boss 128), qualquer que seja o tamanho da imagem, sem borrar os pixels (`dados/arte.js`; não são números de balanceamento);
  - com arte, o Líder troca o contorno branco por um anel no chão; o boneco não balança mais ao andar (a animação faz isso); as árvores ficam na ordem dos bonecos e a copa na frente do Líder fica transparente (45%);
  - chão: 8 × 8 tiles sorteados uma vez numa textura e repetidos (TEST-005: nenhum objeto por tile), tingidos pelo tom de cada região (ou a grama pronta da região, se vier);
  - terra, caminho e água ficam para quando o layout do grupo (TASK-013) tiver caminho ou lago; o tronco caído aparece no lugar de algumas pedras compridas, e o arbusto na beira da mata;
  - no build, a arte e o som viram arquivos separados (não embutidos no código), para não pesar na abertura do jogo.

### Plano da Fase 4 (modo contínuo, liberado pelo Pablo em 09/10)

Reino com dados: TASK-070, TASK-072 a TASK-078, TASK-047, TASK-103, TASK-105, TASK-080, TASK-081 e TEST-006. Sem o Painel do Mestre (esperando o ok do Pablo). O conteúdo que o grupo ainda não entregou (TASK-010 habilidades, TASK-014 catálogo e Mercado, TASK-015 missões e conquistas, TASK-016 minijogos) entra **PROVISÓRIO – substituir pelo do grupo**, sempre em arquivos de dados (`src/dados/`), para trocar sem mexer no código (e para o futuro Painel do Mestre ou planilha, se aprovados). Os números novos vão no `balanceamento.js`. O save só ganha campos novos pelo `normalizarProgresso` (sem formato novo).

- **4a · Catálogo (TASK-070):** completar `dados/itens.js` (função, descrição, peso, preço e raridade em todos): poções de vida e de mana, um acelerador, o pergaminho de redefinição, materiais, uma arma por classe, escudo do Tanque e duas linhas de armadura (cinco peças cada). Receitas da Forja em `dados/receitas.js`; ofertas do Mercado (fixas, rotativas e trocas) em `dados/mercado.js`. **Rotação provisória:** as rotativas mudam a cada 3 partidas jogadas (decisão da TASK-014 em aberto). Testes: todo item completo, receitas e ofertas só com itens que existem, id desconhecido não trava.
- **4b · Mochila do Reino (TASK-072):** lista com quantidade, detalhe (função, descrição, peso) e descartar com confirmação. Regras puras em `regras/mochila.js`.
- **4c · Mochila da partida na Preparação (TASK-073):** capacidade pela Força do grupo, passar itens do Reino para a partida e de volta, bloquear o que passa do limite com o motivo. O que vai junto só sai da Mochila do Reino no fim da partida (se a página fechar no meio, nada some: RF12); o que sobrou e o que foi coletado voltam em todos os resultados (RF50).
- **4d · Itens na partida (TASK-047):** Tab abre a mochila da partida sem pausar; com ela aberta, E usa o item no Líder e R num aliado (**provisório:** o aliado mais perto da mira); poção não levanta desmaiado; a quantidade cai 1 por uso.
- **4e · Mercado (TASK-074):** Comprar (bloqueia sem ouro, com o motivo), Vender, Trocar item por item; ofertas fixas e rotativas; o pergaminho à venda.
- **4f · Forja (TASK-075):** Equipar (armadura para todas as classes, arma e escudo só da própria), Comprar, Vender e Fabricar por receita (mostra o que falta). O bônus do equipamento entra nos atributos da partida. O contrato temporário ganha o equipamento fixo (RF29).
- **4g · Árvores: atributos e pergaminho (TASK-076):** distribuir os pontos de atributo com o pentágono atualizando; aplicados ficam fixos; o pergaminho devolve os pontos e é consumido (habilidades não mudam).
- **4h · Árvores: habilidades (TASK-077):** árvore provisória por classe (10 habilidades em ramos, níveis 1 a 5; a primeira gratuita; a próxima do ramo libera no nível 5 da anterior; até 3 ativas nas teclas 1 a 3; passivas sempre ligadas). As ativas usam alguns efeitos genéricos com números por habilidade e por nível (a habilidade de teste de cada classe vira a primeira da árvore).
- **4i · Missões da Guilda (TASK-078):** quadro provisório (matar, coletar, entregar e explorar, só com conteúdo da Floresta); aceitar, progresso pelos eventos da partida (soma entre partidas), entregar (ouro e XP dividido entre os permanentes; a de entrega consome os itens) e abandonar com a multa de 10% mostrada antes.
- **4j · Conquistas (TASK-103):** lista provisória com condição e recompensa; progresso pelos eventos e pelas estatísticas; recompensa uma vez só; aviso no HUD; aba Conquistas no Salão da Glória (convidado e conta).
- **4k · Som (TASK-105):** um gerenciador de áudio, música por tela e efeitos nos eventos, respeitando Música, Som e o mudo (M); só começa depois do primeiro clique. **Até a TASK-104:** efeitos provisórios gerados pelo próprio navegador (bipes curtos), sem arquivos.
- **4l · Minijogos (TASK-080 e TASK-081):** base comum e uma mecânica provisória de poucos cliques para Fazenda, Mina e Lago (TASK-016 em aberto); recursos próprios para a Mochila do Reino, XP dividido entre os permanentes, sem taxa, ranking nem histórico; volta ao Mapa.
- **Decisões provisórias da Fase 4 (para os relatórios e as "Alterações do projeto"):**
  - 4a: catálogo com 44 itens (`dados/itens.js`), receitas e loja da Forja (`dados/forja.js`), ofertas e trocas do Mercado (`dados/mercado.js`). A "função" de cada item sai dos campos dele (`funcaoDoItem`), sem texto repetido. Equipamento tem bônus de atributos, **defesa** e às vezes redução de recarga (Conceito §10.3). Quem vende recebe 50% do preço; as rotativas mudam a cada 3 partidas, 3 de cada vez (`balanceamento.js`, `mercado`). O Mercado não vende equipamento (só a Forja, RF22). O minério de ferro fica à venda no Mercado, para as receitas de ferro não dependerem dos minijogos. Testes barram troca ou receita que dê lucro (ouro infinito).
  - 4b: todas as telas do Reino mudam o progresso por um caminho só: uma operação pelo nome (`regras/reino.js`, `operacoesDoReino`), aplicada pelo estado (`noReino`) e testada antes pela tela, que mostra o motivo quando não dá. A Mochila descarta 1 ou todos, sempre com confirmação. Novo componente `ListaComDetalhe` (lista que rola e o detalhe ao lado), reaproveitado no Mercado e na Forja. Painel `</> DEV`: "Itens de teste na Mochila e +1000 de ouro" (só no `npm run dev`).
  - 4c: na Preparação só vão poções e aceleradores (o que se usa na partida); o peso conta na capacidade, junto com o que for coletado. A escolha fica guardada entre partidas e é ajustada à Mochila ao começar. Os itens levados só saem da Mochila do Reino no fim (já descontado o que foi usado): se a página fechar no meio, nada some (RF12). O Resumo mostra só o que foi coletado.
  - 4d: Tab abre a mochila da partida numa janela que não pausa, encostada no lado direito (o Líder fica no meio da tela); ↑ ↓ escolhem; E usa no Líder; **R usa no aliado de pé mais perto da mira** (decisão em aberto no card da TASK-047). A escolha é pelo item: quando ele acaba, o próximo E não gasta outro sem querer. Poção não levanta desmaiado e não é gasta com a vida (ou a mana) cheia. Tônico: +25% de velocidade andando (não na esquiva) por 20 s; Elixir: recargas das habilidades 30% mais curtas por 20 s. Com a mochila aberta, o E não pega do chão; Q e F continuam valendo; Esc fecha a mochila antes de pausar.
  - 4e: Mercado com Comprar (fixas e rotativas ★; a rotação é previsível, passa por todas e muda a cada 3 partidas), Vender (metade do preço; equipamento só na Forja) e Trocar (mostra quanto tem de cada item pedido). O minério de ferro e o pergaminho estão sempre à venda.
  - 4f: Forja com Equipar (por personagem permanente; a peça antiga volta para a Mochila; arma e escudo de outra classe dão o motivo), Comprar (só o equipamento comum; o incomum e o raro saem das receitas), Vender (metade do preço; o equipado precisa ser tirado antes) e Fabricar (mostra o que falta). Na partida, os bônus somam aos atributos (até 100), **cada ponto de defesa tira 2% do dano recebido (até 50%)** e a redução de recarga encurta as habilidades (até 30%) (`balanceamento.js`, `equipamentoNaPartida`). O temporário vai com equipamento fixo (`dados/forja.js`, `equipamentoDosTemporarios`: a arma comum da classe e o colete de couro; o Tanque também com o escudo de madeira), mostrado na Guilda.
  - 4g: nas Árvores, cada personagem tem "Atributos" e "Habilidades". Em Atributos, + e − montam a distribuição (o pentágono já mostra como fica) e "Aplicar" fixa; nada passa de 100. O pergaminho (com confirmação) devolve todos os pontos acima dos iniciais da classe e é consumido; as habilidades não mudam. O botão de teste do painel DEV também dá +10 pontos de atributo e +5 de habilidade a cada permanente.
  - 4h: árvore de cada classe em `dados/arvores.js` (PROVISÓRIO até a TASK-010): 10 lugares (raiz e três ramos de três), 4 no beta (a raiz, gratuita e já no nível 1 na tecla 1, e a primeira de cada ramo: 2 ativas e 1 passiva). Cada nível custa 1 ponto; a primeira de cada ramo libera com a raiz no nível 5, e a seguinte de um ramo, com a anterior no 5. Até 3 ativas nas teclas 1 a 3, na ordem escolhida; com as 3 ocupadas, a tela pede qual trocar. A cada nível, dano e cura +15%, bônus de dano +10%, proteção +8%, duração +10% e recarga −4% (`balanceamento.js`, `evolucaoDasHabilidades`). As ativas novas reaproveitam os efeitos que já existiam (golpe em volta, tiro que atravessa ou para no primeiro, queda avisada) com outros números e cores, mais fortalecer (Fúria e Bênção), proteger (Muralha) e curar em área; as passivas somam vida, mana que volta, crítico, defesa ou cura. Os aliados usam só a raiz da classe, em qualquer tecla em que ela estiver. O save antigo (sem habilidades) ganha a raiz no nível 1, na tecla 1.
  - 4i: quadro provisório de 10 missões (`dados/missoes.js`, até a TASK-015): 4 de matar (lobo, aranha, javali e o Guardião), 2 de coletar, 2 de entregar e 2 de explorar, só com o que existe na Floresta. As regras são as da etapa 4 (`regras/guilda.js`); `regras/missoes.js` liga o quadro, as telas e a partida. A partida conta os abates por tipo, os itens coletados e as áreas visitadas (explorar vale visitar depois de aceitar, mesmo área já conhecida); o progresso só entra no save no fim (RF12). O HUD da partida avisa quando a missão avança ("Missão: 2/8 lobo") e quando é cumprida. A de entrega mostra o que há na Mochila agora. Abandonar mostra a multa antes de confirmar.
  - 4j: 12 conquistas provisórias (`dados/conquistas.js`, até a TASK-015), com os exemplos do Conceito §13 (derrotar um Boss, 10.000 monstros, um personagem no nível 100); algumas dão ouro. O progresso sai do save: estatísticas (com 3 novas, `bossesDerrotados`, `grandesVitorias` e `missoesEntregues`, entradas pelo `normalizarProgresso`), nível, áreas descobertas, classes e ouro. O estado confere depois de cada ação fora da partida: a recompensa entra uma vez só e aparece um aviso (as da partida, no fim dela). Aba Conquistas no Salão da Glória, para convidado e conta. O save antigo que já cumpre alguma recebe ao carregar.
  - 4k: o áudio fica pronto para receber os arquivos da Lista de Arte e Som sem mexer em código: basta salvá-los em `programacao/src/assets/audio/` com o nome da lista. Até lá, os efeitos tocam bipes provisórios gerados pelo navegador e a música fica em silêncio. Música por tela (Reino e menus, Floresta, Boss quando a barra dele aparece, Derrota); efeitos de ataque (só o do Líder), acerto, crítico, bloqueio, esquiva, desmaio, levantar, perdido, nível, moeda, fuga e clique dos botões; o mesmo efeito não repete em menos de 60 ms.
  - 4l: minijogos provisórios (`dados/minijogos.js`, até a TASK-016), com a mesma base: rodada de 30 s, cada ponto dá 1 do recurso do lugar e XP (dividido entre todos os permanentes, RF50), e cada ponto tem uma chance de trazer também um item raro. Fazenda: clicar nas plantas maduras antes que murchem (trigo; raro: erva medicinal). Mina: 3 cliques em cada pedra (minério de ferro; raro: cristal). Lago: clicar quando a boia afunda; antes da hora, o peixe foge (peixe; raro: pérola do lago). Itens novos no catálogo: trigo, peixe, cristal e pérola do lago. Não é partida: sem taxa, ranking, histórico nem contrato; sair no meio não dá nada; volta ao Mapa. Números em `balanceamento.js` (`minijogos`).
  - Habilidades no beta (Conceito §18.1): 3 ou 4 por classe; a árvore mostra a estrutura de 10, com as outras marcadas "fora do beta".
- **Para a Fase 5 (anotado na Fase 4):** duas conferências da arena falham de vez em quando, sem relação com a Fase 4: o aperto contra a pedra (às vezes passa dos 6 px entre dois aliados) e a área suja (a ajuda conta uns quadros a mais quando o mob passa da beira dos 250 px). Rever o limite ou a separação.
- **4m · TEST-006 e fechamento:** roteiro do Reino (comprar sem ouro, vender e recomprar, entrega depois de vender, abandonar sem ouro para a multa, arma de outra classe, permanente com temporário ativo, recarregar e conferir), conferências novas nos roteiros do navegador, documentação ("Alterações do projeto"), Balanceamento e publicação.

### Plano da Fase 3 (modo contínuo, pedido do Pablo em 09/10)

Conteúdo provisório (TASK-012 e TASK-013 ainda não chegaram): o layout da Floresta, os mobs, o Boss e os itens ficam em arquivos de dados marcados **PROVISÓRIO – substituir pelo do grupo**. Números novos no `balanceamento.js`.

- **3a · Mundo e câmera (TASK-060):**
  - a partida passa a acontecer num mapa (`dados/mundo/`): a Floresta (7200 × 3600 px, provisória) e a arena de teste, que fica só no `npm run dev` (botão "Arena de teste" no Mapa, usado pelo roteiro do navegador);
  - a câmera segue o Líder e para nos limites; o mundo aparece entre o HUD e a faixa de baixo (ninguém anda embaixo delas);
  - a mira é recalculada a cada quadro pela câmera (com o mouse parado e a câmera andando, ela continua certa);
  - a mata fechada em volta é parede: ninguém atravessa;
  - longe da tela, os mobs "dormem" (não pensam nem andam), para manter os 60 FPS.
- **3b · Regiões (TASK-061):**
  - a Floresta começa estreita na zona segura, perto do Reino, e se abre da esquerda para a direita: fácil, média, difícil e o domínio do Boss;
  - cada região tem um tom de verde (dá para perceber a mudança até a arte chegar);
  - o HUD mostra a região atual;
  - a taxa usa o ponto inicial e a borda reais do mapa, e o domínio do Boss soma os pontos do RF48 (+7 na fuga).
- **3c · Mobs por região (TASK-062):**
  - mobs provisórios: lobo (corpo a corpo), aranha (atira de longe), javali (mais forte, corpo a corpo) e cervo (não hostil: só reage se for atacado), mais fortes nas regiões mais difíceis;
  - cada mob tem raio de detecção e território: persegue quem entra no raio, desiste quando o grupo sai do território dele e volta para casa;
  - a cada partida o bioma reinicia (mobs e recursos voltam);
  - **ninguém nasce em pedra, em cima de outro ou perto do grupo:** os mobs nascem com uma folga em volta (corrige a falha intermitente da Fase 1, dois inimigos nascendo encostados), e o grupo nunca nasce com mob perto.
  - **Aliado longe ou preso (proposta):** se um aliado ficar fora da tela e longe do Líder (ou preso) por alguns segundos, ele reaparece fora da tela, logo além da borda mais próxima de onde estava, num lugar livre com caminho até o Líder, e entra andando. Como acontece fora da vista, o jogador só vê o aliado chegando correndo, sem sumiço nem salto na frente dele. Caído não volta (continua esperando ajuda).
- **3d · Minimapa e descoberta (TASK-063, parte 1):**
  - no quadro reservado do HUD: começa escuro e revela por onde o grupo passa;
  - mostra a dificuldade das regiões descobertas, o Líder e a zona segura;
  - cada região tem áreas com nome; a primeira descoberta de uma área dá XP, dividido como o dos monstros (RF50);
  - o mapa descoberto entra no save (e na nuvem) no fim da partida, como os outros ganhos (RF12).
- **3e · Ponto de partida (TASK-063, parte 2):** a tela só aparece quando houver outra região descoberta e só libera as descobertas; o grupo nasce no início da região escolhida, sem mob perto, e a taxa já começa naquela distância.
- **3f · Coleta, drops e mochila da partida (TASK-064):**
  - catálogo provisório de itens (`dados/itens.js`), já com o equipamento de teste pedido pelo Pablo (capacete, espada, peitoral, calças, botas, manoplas e escudo de teste);
  - recursos no chão (cogumelo, erva, madeira) e drops dos mobs; E pega o mais perto;
  - a mochila da partida tem a capacidade da Força do grupo (RF33); o que não cabe fica no chão por um tempo, pisca e some;
  - os itens vão para a Mochila do Reino no fim, em todos os resultados (RF50), e aparecem no Resumo.
- **3g · Boss da Floresta (TASK-065):** o Guardião da Floresta no domínio dele, com ataques avisados (marca no chão antes do golpe), barra de vida grande no HUD, bônus de Boss na pontuação e pequena chance de deixar um equipamento especial (no painel DEV dá para forçar 100%).
- **3h · TEST-005 e fechamento:**
  - pior cenário (grupo de 5 e o máximo de mobs numa região), com o FPS medido por 2 minutos;
  - roteiro do navegador com as conferências novas; documentação (RF30 a RF41, RF48, RF53 e "Alterações do projeto"); roteiros manuais;
  - publicação no endereço principal (a regra das prévias por ramo foi trocada em 09/10 por um endereço só) e os dois relatórios.

### Proposta para a Fase 4: conteúdo por planilha e "Painel do Mestre" (esperando o ok do Pablo)

Pedido do Pablo em 09/10: poder colocar o conteúdo do grupo de uma vez e ter uma conta de desenvolvedor ("Mestre do RPG").

1. **Conteúdo por planilha:** itens, equipamentos, ofertas do Mercado, mobs e missões numa planilha modelo; `npm run importar:conteudo` põe tudo no jogo de uma vez e aponta os erros (id repetido, preço negativo) com a linha.
2. **Painel do Mestre no jogo:** só para contas marcadas como mestre no banco. Adicionar e editar itens e ofertas do Mercado num formulário, importar uma planilha inteira e dar itens a uma conta de teste. Vale para todos na hora; sem internet, vale o catálogo base do projeto.
3. **Segurança:** só uma linha de SQL rodada pelo Pablo marca uma conta como mestre (o e-mail dele não vai para o GitHub); o banco só deixa mestre mudar o catálogo. A conta pode ser a pessoal dele, com senha forte e própria.

### Plano da Fase 2 (modo contínuo)

- **8a · Base (TASK-091, TASK-092):**
  - `@supabase/supabase-js` (o cliente oficial, previsto no passo a passo que o Pablo delegou em 08/10);
  - URL e chave publicável no `.env.local` (fora do git) e os nomes no `.env.example`;
  - um único módulo cria o cliente (`src/conta/cliente.js`);
  - o SQL inteiro em `programacao/supabase/` (perfis com apelido único, saves com versão, sessão única, partidas e ranking, todos com RLS), que o Pablo roda no SQL Editor;
  - barra de teste só no `npm run dev`;
  - o projeto pronto para a Vercel e `documentacao/Vercel_passo_a_passo.md`.
- **8b · Cadastro, confirmação, login e senha (TASK-093, TASK-094):**
  - apelido único (conferido antes, e o banco recusa repetido);
  - tela Confirme seu e-mail com Reenviar;
  - login com mensagens claras e reenvio para conta não confirmada;
  - Esqueci minha senha e a tela da senha nova;
  - os links de e-mail funcionam no localhost e na Vercel.
- **8c · Sessão única (TASK-095):**
  - uma aba por navegador (trava do navegador);
  - uma sessão por conta no banco, com sinal a cada 1 minuto e expiração em 3;
  - "conta em uso", e a sessão fecha ao sair ou fechar a aba.
- **8d · Save no banco (TASK-096 a TASK-098):**
  - cópia local da conta com `versaoNoBanco`;
  - envio nos momentos de salvamento (começar partida, fim, primeiro personagem, Sair da conta), com a versão conferida no banco;
  - recuperação no login (RF11);
  - passagem do convidado para a conta nova;
  - sem internet ou com o Supabase fora do ar, nada trava: o save local continua, e a conta mostra uma mensagem clara.
- **9a · Salão da Glória (TASK-100 a TASK-102):** partidas registradas no fim, ranking com as 6 abas (aberto sem login, destacando quem está logado) e histórico "Minhas partidas" com 20 por página.
- **TEST-007 e publicação de teste:**
  - testes de unidade com um Supabase falso;
  - roteiro do navegador com o Supabase de verdade: dois navegadores na mesma conta, save antigo recusado, conta A tentando a B, ranking sem login e queda de internet;
  - publicação de teste na Vercel, feita pelo Pablo.
- **O que depende do Pablo, numa parada só:**
  - rodar o SQL;
  - configurar as URLs do Auth (e o SMTP, se o e-mail não chegar para outras pessoas);
  - criar duas contas de teste;
  - publicar na Vercel.

### Plano das partes que fecham a Fase 1 (modo contínuo)

**5d · Sacerdote e níveis da IA (pedido do Pablo em 08/10): FEITO.** 530 testes e 215 conferências no navegador. A aura ficou ligada 50% do tempo com alguém ferido; o ajuste vai como pergunta no fim da fase.
- **Regra nova do Sacerdote, em todos os níveis:** cura sempre que alguém do grupo (Líder, aliados ou ele mesmo) não estiver com a vida cheia, em combate ou fora dele.
- **Ordem:**
  1. levantar caídos;
  2. o mais ferido;
  3. em empate (diferença pequena, provisório no balanceamento), o Líder.
- **O que o nível muda: só a posição e a escolha do alvo.**
  - Básica: vai até quem precisa, mas, errando, escolhe o ferido mais perto em vez do mais ferido.
  - Média: o mais ferido.
  - Avançada: conta como mais urgente quem está sendo atacado e cura do lado de trás do ferido, longe do mob.
- **Regra pura:** `quemCurar` e `posicaoParaCurar` em `regras/iaDosAliados.js`, com testes.
- **Roteiro:** conferência "aliado ferido e Sacerdote livre: a cura começa em até 3 s".
- **Medir quanto tempo o Sacerdote fica sem curar com alguém ferido** (a aura dura 3 s e recarrega em 6 s). Se for demais, propor ao Pablo um ajuste e perguntar antes de mudar.
- **IA de cada nível sem ser atrapalhada pelas outras:**
  - a avançada desvia de longe de quem está parado no caminho;
  - a média dá um passo para o lado quando quase encosta;
  - a básica continua como está (escorrega e destrava);
  - o Guerreiro avançado não fica esperando um Tanque que errou: se o Tanque não está na frente, ele protege o Líder.
- **Regra pura:** `pontoDeDesvio` em `regras/movimento.js`, com testes e uma conferência no roteiro.
- **Documentação:** RF42, UC31, UC37, HU31, HU37, "Alterações do projeto" e o Conceito 21.5.

**5e · DOC-003: FEITO** (RF36, UC32, HU32, Conceito 21.5 e "Alterações do projeto"; as decisões do grupo ficaram marcadas como pendentes).
- Documentar no RF35, no RF36 e no Conceito o ataque de clique de cada classe, a esquiva (sem dano durante o avanço e com recarga) e as cores, como estão hoje.
- O que o grupo precisa decidir fica marcado como pendente e vai na pergunta do fim da fase:
  - se os 5 ataques são os definitivos;
  - se a aura do Sacerdote é ataque básico ou habilidade;
  - a cor do Guerreiro (azul provisório).

**7a · TASK-079, contratos na Guilda: FEITO** (539 testes, 222 conferências no navegador). Também: a lista de arte e som (`documentacao/Lista_de_Arte_e_Som.md`) e o passo a passo do Supabase (`documentacao/Supabase_passo_a_passo.md`) já estão escritos para o fim da fase; o roteiro do navegador ganhou um vigia que para tudo se ficar 4 minutos sem andar (o computador dormiu no meio de uma rodada).
- Abas "Contrato temporário" e "Contrato permanente" usando as regras da `regras/guilda.js`:
  - só aparecem as classes que o jogador não tem;
  - mostram preço, partidas e nível;
  - o permanente encerra o temporário da mesma classe;
  - mostram as partidas restantes de cada temporário;
  - o temporário nunca aparece como Líder na Preparação;
  - a mensagem diz o motivo quando falta ouro.
- O equipamento fixo do temporário espera o catálogo (TASK-070, Fase 4).
- Testes das telas e roteiro: contratar com o ouro ganho na partida e ver o novo aliado na partida seguinte.

**7b · TASK-071, pentágono e HUD do Reino: FEITO** (544 testes, 226 conferências no navegador). A Seleção de classe tem dois passos (ver e escolher), com o pentágono e a descrição; as Árvores mostram o pentágono, o nível e o XP de cada permanente; o HUD do Reino mostra a missão ativa com o progresso.
- **Componente de pentágono** (SVG) com os 5 atributos:
  - na Seleção de classe, com a descrição da classe e o pentágono mudando de forma de uma classe para outra;
  - reaproveitado nas Árvores.
- **HUD do Reino:** apelido (convidado: "Convidado"), Líder, ouro e missão ativa, todos do save.
 Os roteiros de teste manual e o registro dos testes ficam na pasta [`testes/`](testes/). Base: o documento "Auditoria e Backlog do Jogo RPG" (06/10), conferido contra o repositório de verdade na TASK-001.

**Regra deste plano:** cumprir todos os requisitos da pasta `documentacao`. A auditoria sugere cortes (seção 12 dela), mas cortar uma funcionalidade é deixar de cumprir um requisito. Por isso, aqui os cortes só entram se o grupo decidir, e o que for cortado vai para o Conceito como "fora do beta".

## Para depois da entrega (só anotado, não fazer agora; mensagem de 28/11)

- O Reino refeito a partir da imagem antiga do Pablo.
- A aposta de um item entre os dois jogadores do duelo (Parte 27; mensagem de 29/11).
- (O duelo para 2 jogadores e a Caravana com o cocheiro foram feitos nas Partes 25 e 27, em 29/11.)

## 1. Onde o projeto está de verdade (TASK-001)

| Pergunta da TASK-001 | Resposta |
|---|---|
| A etapa 2 foi commitada? | Sim ("Esqueleto Funcional"), e a etapa 3 também ("Telas P1 da parte 3"). O GitHub está no mesmo commit que o computador (`7344f23`). |
| E a etapa 4? | Pronta e testada, mas **ainda não commitada**. |
| O combate foi executado? | **Não.** Não existem `src/jogo/`, `src/dados/ataques.js` nem `src/dados/mobs.js`. O "prompt do combate" não rodou neste repositório. |
| O build passa? | Sim. Lint sem avisos e **231 testes passando** (`npm test`). |
| `base.py` existe? | Não. Os `.md` da documentação são editados à mão. |
| A pasta `docs` antiga existe? | Não, nem no computador nem no GitHub. |
| TODOs e arquivos sem uso | Nenhum TODO. Sem uso: `src/App.css`, `src/assets/` e `public/icons.svg`, sobras do exemplo do Vite (apagadas em 06/10). |

### O que a auditoria não sabia

A auditoria não leu o código. Por isso, vários itens dela estão desatualizados:

- **As etapas 3 e 4 já estão prontas.** Elas incluem salvamento com versão, partida interrompida descartada, uma aba só para o convidado, som e tema salvos, taxa, resultado, pontuação, XP e peso. O Vitest está instalado. A auditoria dá tudo isso como inexistente.
- **O problema 6 da auditoria ("etapas fora de ordem") não aconteceu aqui.** As etapas 3 e 4 vieram antes da 5.
- **I-03 resolvido:** o CLAUDE.md marca a etapa 4 como a atual.
- **I-06 resolvido:** entrar numa conta que já existia não mistura o progresso do convidado.
- **TASK-024:** a regra da aba única usa a trava do navegador (Web Locks). Ela é mais segura que a marca no localStorage sugerida e se solta sozinha quando a aba fecha.
- **TASK-011:** os valores provisórios estão em `src/dados/balanceamento.js`. O `documentacao/Balanceamento.md` é gerado a partir dele (`npm run balanceamento`), e há testes que barram números absurdos.
- **BLOCKER-008 resolvido:** a base da partida não existe, então a TASK-004 começa do zero.

## 2. Situação de cada item do backlog

Legenda: **FEITO** · **FALTA POUCO** (diz o quê) · **A FAZER** · **COM VOCÊS** (não é código: conteúdo, decisão, conta externa) · **BLOQUEADO**.

### EPIC-01 · Verificação e fundação
| Item | Situação |
|---|---|
| TASK-001 Verificar o estado real | FEITO (06/10) |
| TASK-002 Limpar o Vite, CLAUDE.md, commit | FALTA POUCO, COM VOCÊS: só o commit. As sobras do Vite foram apagadas (06/10, com a autorização do Pablo). O CLAUDE.md está atualizado (06/10): Salão da Glória com as Conquistas, Phaser, formato do save, link para este plano e commits com o Pablo |
| TEST-001 Conferir as telas no navegador | FALTA POUCO: 18 telas conferidas por prints no Edge (04/10), sem sobreposição; falta o seu roteiro em 1366×768 |
| TASK-003 Quadro no Trello | COM VOCÊS (posso gerar o texto de cada card) |
| TASK-004 Protótipo de combate | FEITO (06/10) na parte 5a: arena de teste com Phaser 4.2.1, Líder, 5 ataques de teste e 2 inimigos. Teste visual feito pelo Pablo e commit `1143420` |

### EPIC-02 · Documentação sincronizada
| Item | Situação |
|---|---|
| DOC-001 Aplicar as decisões na documentação | FEITO (06/10): Requisitos, Casos de Uso e Histórias com o texto novo e uma seção "Alterações do projeto" no fim de cada um; diagrama 04 atualizado e PNG gerado pelo PlantUML; Conceito com a seção 21 "Alterações do projeto" e o PDF exportado pelo Word; README da documentação |
| DOC-002 Pasta docs antiga | FEITO: ela não existe no GitHub |
| DOC-003 Ataques de clique, esquiva e cores | FEITO (08/10): o RF36, o UC32, a HU32 e o Conceito (21.5) dizem o ataque de clique de cada classe, que a esquiva não deixa levar dano e as cores. FALTA O GRUPO decidir se os 5 ataques são os definitivos, se a aura do Sacerdote é ataque básico ou habilidade, e a cor do Guerreiro |
| DOC-004 Narrativa e Como jogar | COM VOCÊS (texto); posso rascunhar o Como jogar a partir do RF35 |
| DOC-005 README do código | FEITO (06/10): como rodar, pastas, decisões e equipe |
| DOC-006 Revisão final | A FAZER na semana de 23/11 |

### EPIC-03 · Conteúdo e balanceamento (Frente B, até 19/10)
| Item | Situação |
|---|---|
| TASK-010 Habilidades do beta | COM VOCÊS. Até lá, uma habilidade de teste por classe na tecla 1 (feito na 5b, em `src/dados/habilidades.js`) |
| TASK-011 Valores provisórios | FEITO: o `documentacao/Balanceamento.md` é gerado pelo código (agora com os contratos e a multa das missões); falta a aprovação do grupo |
| TASK-012 Mobs e Boss da Floresta | COM VOCÊS (posso propor uma primeira lista) |
| TASK-013 Layout da Floresta | COM VOCÊS (posso propor) |
| TASK-014 Catálogo e rotação do Mercado | COM VOCÊS |
| TASK-015 Missões e conquistas | COM VOCÊS |
| TASK-016 Mecânica dos minijogos | COM VOCÊS |

### EPIC-04 · Estado e salvamento local (etapa 3)
| Item | Situação |
|---|---|
| TASK-020 Modelo do save | FEITO (06/10): habilidades (nível 1 a 5), até 3 ativas e equipamento nos personagens; missão, mochila e contratos com formato conferido ao carregar; formato descrito no CLAUDE.md. O apelido é da conta (etapa 8) |
| TASK-021 Estado real | FEITO |
| TASK-022 Salvamento com versão | FEITO |
| TASK-023 Convidado e partida descartada | FEITO, com o teste do contrato temporário: partida interrompida não muda o ouro nem gasta partida |
| TASK-024 Uma aba por navegador | FEITO |
| TASK-025 Som e tema guardados | FEITO; falta decidir o tema padrão (hoje é o claro) |
| TEST-002 Testes do salvamento | FEITO |

### EPIC-05 · Regras puras com testes (etapa 4)
| Item | Situação |
|---|---|
| TASK-026 Vitest | FEITO |
| TASK-027 Taxa | FEITO, com os exemplos do §12.2 como testes |
| TASK-028 Resultado e pontuação | FEITO |
| TASK-029 XP | FEITO (a sobra vai para o Líder) |
| TASK-030 Mochila | FEITO |
| TASK-031 Regras da Guilda | FEITO (06/10): `src/regras/guilda.js` (aceitar, progresso, entregar, abandonar, contratar), com 19 testes. Cada partida terminada gasta uma partida dos contratos temporários (RF52) |
| TEST-003 Limites das regras | FEITO (06/10): valores negativos, ouro ganho 0 e quantidade 0 testados; limites dos contratos no `balanceamento.test.js`. São 266 testes ao todo |

### EPIC-06 · Partida jogável (etapa 5)
- **TASK-004 (protótipo de combate) e TASK-042 (grupo seguindo o Líder):** FEITO (06/10), parte 5a, com o teste visual do Pablo e o commit `1143420`. Arena de teste com pedras e boneco de treino; Líder com WASD, mira no mouse, esquiva e o ataque de teste da classe; o grupo inteiro do save seguindo em formação; mob vermelho e atirador; HUD e barra de teste em React.
- **Ajustes da 5a (06/10), esperando o teste visual:**
  - Ninguém fica em cima de ninguém: zona de separação em volta de cada corpo, batida entre todos (inclusive aliados com o Líder), outros corpos tratados como parede ao andar e, depois da física, uma correção que desfaz o que ficou um dentro do outro (`regras/movimento.js`). Num aperto forte contra a pedra, as bordas ainda podem se encostar até cerca de 6 px por um instante.
  - Ninguém fica preso: caminho numa grade em volta das pedras (substitui o desvio de uma pedra por vez) e anti-travamento (escorrega, dá a volta e, em último caso, desliza até o ponto livre mais próximo).
  - Ninguém nasce em pedra, fora da borda ou em cima de outro.
  - HUD numa faixa no topo e barra de teste numa faixa embaixo, fora da área jogável.
  - Pedras coladas em L na arena e botão "Juntar todos".
  - Painel de desenvolvimento minimizável ("</> DEV").
  - Roteiro do navegador no repositório: `npm run testar:navegador` (116 conferências; cada rodada usa uma porta livre e fecha o próprio Edge).
- **Parte 5c, a última da partida (07/10):** FEITO, teste visual do Pablo (aprovado em 08/10) e commit `5dcd43f`.
  - **TASK-040 (em combate, pausa e Q):** em combate = dano nos últimos 5 s ou um mob perseguindo o grupo. Esc em combate mostra "Você não pode pausar agora". Q fora de combate começa os 15 s, Q de novo cancela, e o combate faz a contagem voltar a 15 s. O "Voltar ao Reino" da pausa usa a mesma contagem.
  - **TASK-041 (fuga com F):** o primeiro F mostra o custo atual (taxa e ouro), o segundo confirma e Esc cancela. São 5 s, mesmo em combate; se o Líder cair, continua; se todos caírem, é Derrota. Confirmada, não se cancela.
  - **TASK-048 (fim com números reais):** os mobs dão XP e ouro; o fim chama as regras da etapa 4 (resultado, taxa com perdidos e caídos, pontuação, XP). O save recebe ouro, XP, níveis, pontos, monstros e a partida. O Resumo mostra tudo.
  - **TASK-049 (HUD completo):** tempo, pontuação, ouro ganho, custo da fuga, "em combate", foco e mudo, com o lugar do minimapa reservado. As mensagens curtas (crítico, nível, desmaio, perdido, "não pode pausar", retorno) ficam abaixo do HUD. Cabe em 1366×768. Tecla M: mudo.
  - **Relógio da partida:** para na pausa e com a aba escondida (antes, os 30 s do desmaio e as recargas continuavam correndo na pausa).
  - **Crítico:** 5% + 0,5% por ponto de Agilidade, dano ×1,5.
  - **Pendência da 5b.1:** botão "Testar foco" na barra de teste.
  - **TEST-004:** regras novas com testes (`regras/andamentoDaPartida.js`, `regras/ganhosDaPartida.js`, `montarFimDaPartida`) e o roteiro do navegador com os 4 resultados de verdade e os casos de limite.
- **Parte 5b.1, ajustes da IA dos aliados (07/10):** FEITO, teste visual do Pablo e commit `55a6025`.
  - **Sem tremor:** parados, os aliados param em qualquer ponto de uma zona confortável em volta do Líder e só voltam a andar quando ele se afasta além de uma folga. Também têm um detector de tremor e dão passagem ao Líder.
  - **Separação:** só age quando dois corpos se encostam.
  - **Linha de tiro:** Arqueiro e Mago não atiram na pedra de propósito; trocam de alvo ou vão para um lugar livre.
  - **Três níveis de IA, pelo nível de cada personagem:** básica (1 a 29), média (30 a 69) e avançada (70 a 100), com erros sorteados a cada poucos segundos.
    - A avançada tem formação de combate, Arqueiro no inimigo mais forte, recuo andando do golpe avisado e momentos de foco.
    - Os aliados não esquivam.
    - Seletor "IA:" na barra de teste.
  - **Regras:** em `regras/nivelDaIA.js` e `regras/iaDosAliados.js`, com testes.
- **TASK-043 a TASK-046 (parte 5b):** FEITO (06/10), teste visual do Pablo e commit `e0c8d93`.
  - **TASK-043:** IA de cada classe. Tanque atrai, Guerreiro vai no mais próximo, Arqueiro de longe, Mago onde há mais mobs e todos voltam se o Líder se afastar. Os inimigos atacam qualquer um do grupo e os aliados levam dano.
  - **TASK-044:** desmaio de 30 s, ajuda de 5 s com a área limpa, perdido pela Pedra de Retorno (lugar guardado), Retorno forçado se o Líder não for levantado e Derrota quando todos caem. Fica registrado se houve desmaio. A "Derrota em 2 s" saiu.
  - **TASK-045:** Sacerdote cura e levanta, sempre o Líder primeiro, e usa a Ressurreição quando tem mana e recarga.
  - **TASK-046:** mana pela Inteligência, que volta pela Sabedoria; teclas 1 a 3 com custo, recarga e aviso.
  - Regras em `regras/iaDosAliados.js`, `regras/desmaio.js` e `regras/habilidades.js`, com testes.
- **Provisório na partida (anotado para não esquecer):**
  - **Habilidades de teste na tecla 1, até a TASK-010 (19/10):** Giro (Guerreiro), Tiro perfurante (Arqueiro; atravessa os inimigos e para em pedra), Meteoro (Mago) e Provocação (Tanque). A Ressurreição do Sacerdote vem da documentação, mas os números dela são provisórios. As teclas 2 e 3 ficam vazias. Trocar em `src/dados/habilidades.js` e `src/jogo/habilidades/`.
  - **Todos os números novos** (mana, IA, desmaio, separação, travamento) estão no `balanceamento.js` e no `Balanceamento.md`. A área limpa de 250 px foi aprovada pelo Pablo, mas o valor é provisório.
  - **5c (aprovados pelo Pablo em 07/10, mas provisórios):** XP e ouro dos mobs de teste (mob vermelho 20 XP e 12 de ouro; atirador 25 e 15), a borda da arena a 1400 px do ponto inicial (até a etapa 6), o crítico (5% + 0,5% por Agilidade, ×1,5) e o tempo das mensagens do HUD (2,5 s). Os 5 s de "em combate", os 15 s do Q e os 5 s da fuga vêm da documentação (`dados/regras.js`).
  - **IA dos aliados (5b.1):** as faixas de nível, as chances de erro, a zona confortável, o tremor, o foco e o recuo são números provisórios do `balanceamento.js`. Com o XP da 5c, a IA de cada aliado segue o nível dele; o nível ganho vale a partir da partida seguinte.
  - **Minimapa e região:** o lugar no HUD está reservado, sem conteúdo, até a etapa 6. Recursos coletados e itens da partida ficam em zero até a etapa 6 e a TASK-047.
  - **Barra de teste** ("Encher grupo", "Juntar todos", "Recarregar habilidades", "Derrubar aliado", "Derrubar Líder", "Aliados ajudam: sim/não", "IA: pelo nível/básica/média/avançada", "Invencível" só para o Líder, "Testar foco" e os 4 resultados, que agora usam os números reais da partida). Só no `npm run dev`: "Subir nível" e "+300 de ouro", que mexem no que a partida ganhou, e, no painel `</> DEV`, os personagens do save (contratar todas as classes, nível −1/+1/+10 e "Quase subir"), que só funcionam fora da partida. No build do jogo, nada disso existe. Quando a barra sair, a faixa de baixo volta a ser área jogável.
- **TASK-040, TASK-041, TASK-048, TASK-049 e TEST-004:** FEITO na parte 5c (07/10), esperando o teste visual do Pablo.
TASK-047 (itens na partida: Tab, E e R): FEITO na Fase 4 (parte 4d).

### EPIC-07 · Mundo da Floresta (etapa 6)
TASK-060 a TASK-065 e TEST-005: **FEITO (09/10) na Fase 3**, com conteúdo PROVISÓRIO (layout, mobs, Boss e itens) até a TASK-012 e a TASK-013. Publicada no endereço principal em 09/10, esperando o teste do Pablo. O TEST-005 deu 60 FPS de média e mínimo de 59 em 2 minutos de pior cenário (grupo de 5 e 20 mobs da Difícil), numa Intel Iris Xe.

### EPIC-08 · Reino com dados (etapa 7)
- **TASK-079 (contratos):** FEITO (08/10) na parte 7a: abas de contrato temporário e permanente na Guilda, com o ouro, os preços, as partidas restantes e o motivo quando falta ouro; a Preparação mostra quem vai como temporário. O equipamento fixo do temporário (RF29) espera o catálogo (TASK-070, Fase 4).
- **TASK-071 (pentágono):** FEITO (08/10) na parte 7b: componente `Pentagono` na Seleção de classe (com papel e descrição do Conceito §5) e nas Árvores; o HUD do Reino mostra apelido, Líder, ouro e a missão ativa com o progresso.
- **Os outros itens (TASK-070, TASK-072 a TASK-078, TASK-080, TASK-081 e TEST-006):** FEITOS na Fase 4 (10/10), com conteúdo PROVISÓRIO (catálogo, ofertas, receitas, árvores, missões, conquistas e minijogos) até a TASK-010, 014, 015 e 016. O TEST-006 virou roteiro automático (`npm run testar:reino`, os 7 casos) e manual (RE-01 a RE-16).

### EPIC-09 · Contas e Supabase (etapa 8)
- **TASK-090 (prova do e-mail):** COM VOCÊS. Alguém precisa criar um projeto gratuito no Supabase; eu ajudo no resto.
- **TASK-091 a TASK-098 e TEST-007:** A FAZER na Fase 2. Instalar o cliente do Supabase precisa da sua permissão.

### EPIC-10 · Salão da Glória, conquistas e som (etapa 9)
- **TASK-100 a TASK-102 (partidas no banco, ranking e histórico):** A FAZER na Fase 2.
- **TASK-103 (conquistas):** FEITO na Fase 4 (12 provisórias, até a TASK-015).
- **TASK-104 (escolher os sons):** COM VOCÊS.
- **TASK-105 (tocar os sons):** FEITO na Fase 4: o sistema está pronto e recebe os arquivos sozinho (`programacao/src/assets/audio/`); até lá, bipes provisórios.

### EPIC-11 · Arte (etapa 10)
- **TASK-110 a TASK-114 e TASK-116 (gerar a arte):** COM VOCÊS (PixelLab).
- **TASK-111 (integrar o fundo do Reino) e TASK-115 (sprites no jogo):** eu, quando a arte chegar.

### EPIC-12 · Protótipos atualizados
- **TASK-120 (perguntar ao professor):** COM VOCÊS.
- **TASK-121 a TASK-123 (protótipos):** dependem da resposta. Se prints do jogo valerem como protótipo, eu tiro os prints de todas as telas automaticamente, como fiz na etapa 3.

### EPIC-13 · Testes finais e entrega
- **TEST-008 (navegadores e resolução):** eu e vocês.
- **TEST-009 (checklist do professor):** eu preparo, com prints.
- **TEST-010 (regressão final):** vocês executam; eu automatizo parte.
- **TASK-130 (publicar o beta):** BLOQUEADO até escolher a hospedagem.
- **TASK-131 (entrega no GitHub):** eu e você.
- **TASK-132 (apresentação):** BLOQUEADO até saber se ela existe.

## 3. Roadmap novo

Como as etapas 3 e 4 já estão prontas, ganhamos cerca de duas semanas em relação à auditoria. Esse tempo vai para a partida e para as contas, que são as partes mais arriscadas.

| Fase | Datas | O que entra |
|---|---|---|
| 0 · Fechar a base | 06 a 09/10 | TASK-002, TASK-031, acabamentos da TASK-020 e da TEST-003, DOC-001, DOC-005 e o balanceamento em `documentacao`. **Feita em 06/10**; falta o commit |
| 1 · Partida jogável (etapa 5) | 10 a 27/10 | 5a: TASK-004 e TASK-042 (andar, grupo, ataques de cada classe) · 5b: TASK-043 a TASK-046 (IA, desmaio, Sacerdote, uma habilidade) · 5c: TASK-040, TASK-041, TASK-048, TASK-049 e TEST-004 (Q, F, pausa, HUD, fim com números reais) · também TASK-079, TASK-071 e DOC-003 |
| 2 · Contas e Salão da Glória (etapas 8 e 9) | 28/10 a 08/11 | TASK-091 a TASK-098, TEST-007, TASK-100 a TASK-102 |
| 3 · Mundo da Floresta (etapa 6) | 09 a 15/11 | TASK-060 a TASK-065, TEST-005 |
| 4 · Reino com dados (etapa 7) | 09 a 22/11 | TASK-070, TASK-072 a TASK-078, TASK-047, TASK-103, TASK-105, TASK-080 e TASK-081 |
| ~~Congelamento~~ | — | Cancelado pelo Pablo em 20/11: a entrega é em dezembro, sem data fixa |
| 5 · Polimento e testes | 23 a 29/11 | TEST-006, TEST-008, TEST-009, DOC-006, arte integrada (TASK-111, TASK-115), protótipos (TASK-121 a TASK-123), correção de bugs |
| 6 · Entrega | dezembro (sem data fixa) | TEST-010, TASK-131 e, se confirmadas, TASK-130 e TASK-132 |

**Em paralelo, com vocês:**
- conteúdo (TASK-010 a TASK-016) até 19/10;
- prova do e-mail (TASK-090) até 11/10;
- professor (TASK-120) e Trello (TASK-003) até 09/10;
- arte e som de 26/10 a 22/11.

**Atenção às Fases 3 e 4:** as duas ficam na mesma janela e só cabem se outra pessoa da equipe tocar o Reino (Fase 4) em paralelo, com o próprio Claude Code. Os campos do save que o Reino usa já estão reservados, então dá para trabalhar em paralelo sem um atrapalhar o outro. Se ninguém puder, o grupo precisa decidir o que vai para "fora do beta" (ver a regra no topo).

**Caminho crítico:** TASK-004 → TASK-042 → TASK-044 → TASK-048 → TASK-100 → TASK-101 → TEST-010 → TASK-131. Um dia de atraso aqui é um dia de atraso na entrega.

## 4. Próximos passos, em ordem

**Comigo (modo contínuo):**
1. Esperar o teste visual da Fase 1 e ajustar o que o Pablo pedir.
2. Fase 2 (contas e Salão da Glória), quando o Supabase estiver pronto; senão, a Fase 3 (Floresta) antes.

**Com vocês**, já:
- fazer o teste visual da Fase 1 (roteiro no relatório e em `testes/Roteiros.md`) e autorizar o push;
- criar o projeto no Supabase e testar o e-mail (passo a passo em `documentacao/Supabase_passo_a_passo.md`);
- gerar a arte da lista em `documentacao/Lista_de_Arte_e_Som.md` e escolher os sons;
- criar o quadro no Trello (TASK-003);
- perguntar ao professor o formato dos protótipos e se haverá apresentação (TASK-120);
- criar o projeto de teste no Supabase para a prova do e-mail (TASK-090);
- o amigo das habilidades começa a TASK-010.

## 5. Decisões que destravam o trabalho

| # | Decisão | Recomendação ou resposta |
|---|---|---|
| 1 | Tecnologia da partida: Phaser (biblioteca) ou Canvas 2D puro (a auditoria fala em Canvas 2D) | **DECIDIDO: Phaser.** Se existir o "prompt do combate", me mande: sigo os ataques e cores dele. |
| 2 | Commit ao fim de cada tarefa | **DECIDIDO: não.** Os commits ficam com o Pablo. |
| 3 | Imagens dos diagramas | **FEITO:** PlantUML 1.2024.8 (roda no Java 8 do computador), baixado fora do repositório. O PNG antigo do diagrama 04 não tinha sido gerado do `.puml`; o novo é, então os dois agora dizem a mesma coisa. |
| 4 | Conceito em Word e PDF | **FEITO:** o texto original ficou como estava, com a seção 21 "Alterações do projeto" no fim; o PDF foi exportado pelo Word. |
| 5 | Cor do Guerreiro | Por enquanto **azul (provisório)**, como pede o prompt do combate; vermelho é a cor dos inimigos na arena. O protótipo 06 usa vermelho: decisão do grupo |
| 6 | Tema padrão | Escuro, como os protótipos |
| 7 | Horas por semana de cada um e quem pega o Reino em paralelo | Decisão do grupo |
| 8 | Nome do jogo, hospedagem, origem dos sons | Decisão do grupo, até 19/10 |
| 9 | "Área limpa" do desmaio (TASK-044) | **DECIDIDO (06/10):** nenhum inimigo vivo a menos de 250 px (provisório) de quem caiu. A ajuda é automática (ficar parado perto, sem tecla) e a Ressurreição não precisa de área limpa. Já está nos Requisitos (RF43), nos Casos de Uso (UC37), nas Histórias (HU37) e no Conceito (21.5) |
| 10 | HUD | **DECIDIDO (06/10):** faixa no topo, fora da área jogável (ninguém anda embaixo dele) |
| 11 | Nível da IA dos aliados | **DECIDIDO (07/10):** pelo nível de cada personagem (básica 1–29, média 30–69, avançada 70–100), decidido pelo jogo. **Sem opção nas Configurações**: o jogador nunca escolhe (só a barra de teste força, para testar). Momentos de foco na avançada: sim |
| 12 | Esquiva | **DECIDIDO (07/10):** só o Líder esquiva; os aliados, no máximo, recuam andando do golpe avisado (avançada) |
| 13 | Números da 5c | **DECIDIDO (07/10):** crítico de 5% + 0,5% por ponto de Agilidade (×1,5); XP e ouro dos mobs de teste; borda da arena a 1400 px; os 5 s de "em combate" ficam em `dados/regras.js`, porque vêm do RF37 |
| 14 | Fuga e tempo ativo | **DECIDIDO (07/10):** confirmada, a fuga não se cancela, e o aviso dela não pausa. O tempo ativo segue o Conceito §12: só o tempo com dano nos últimos 5 s (ser perseguido sem dano não conta) |
| 15 | Ferramentas de teste | **DECIDIDO (07/10):** o que mexe no save fica no painel `</> DEV` (só no `npm run dev` e só fora da partida); na barra de teste, "Subir nível" e "+ouro" só aparecem no `npm run dev` e mexem só no que a partida ganhou |

## 6. Decisões levadas para a documentação (DOC-001, feito em 06/10)

Todas as decisões abaixo já estão nos Requisitos, nos Casos de Uso, nas Histórias e na seção 21 do Conceito, exceto "a conta de teste não é salva até a etapa 8", que é um detalhe provisório do código e some na etapa 8. Também entraram as decisões da Fase 0: a multa da missão é arredondada para baixo, e a partida usa Phaser (RNF01).

- **Etapa 2 (04/10):**
  - O Salão da Glória reúne Ranking, Histórico e Conquistas.
  - O minijogo volta ao Mapa, e a Preparação tem "Voltar ao Mapa".
  - O convidado tem "Sair do jogo", e Sair recarrega a página.
  - Nas Configurações, "Música" e "Som".
  - Na partida, as Configurações ficam sem as opções de conta.
- **Etapa 3 (05/10):**
  - O jogo também salva ao escolher a classe e ao fechar a aba (RF09).
  - A trava de aba única vale ao entrar como convidado (RF01).
  - A conta de teste não é salva até a etapa 8.
- **Etapa 4 (05/10):**
  - A sobra do XP vai para o Líder.
  - A taxa em moedas e os +10% da Grande Vitória são arredondados para baixo.
  - "Acima do mínimo" quer dizer maior que o mínimo.
  - O XP guardado é o XP dentro do nível atual.
  - O atributo máximo é 100, com a curva de efeito.
- **Etapa 5, parte 5c (07/10):**
  - O mudo (tecla M) é separado da Música e do Som e não vale digitando num campo (RF18, UC14, HU14).
  - Confirmada, a fuga não se cancela (RF46, UC40, HU40).
  - O nível ganho na partida vale a partir da partida seguinte (RF12, RF55, UC41, HU41).
  - No Conceito, a seção 21.5 ganhou: pausa, retorno e fuga; mudo; nível ganho; crítico.
- **Etapa 5, parte 5b.1 (07/10):**
  - A IA dos aliados tem três níveis pelo nível de cada personagem; os aliados não esquivam; parados, não tremem (RF36, RF42, UC31, HU31, Conceito 21.5).
- **Etapa 5, parte 5b (06/10):**
  - Área limpa = nenhum inimigo vivo perto de quem caiu. A ajuda é automática e volta a zero se a área sujar. A Ressurreição não precisa de área limpa (RF43, UC37, HU37, Conceito 21.5).

## 7. Como cada tarefa é feita (definição de pronto)

1. Cumpre o critério de aceitação do card e foi conferida no navegador.
2. `npm run build`, o lint e `npm test` passam.
3. Toda regra nova tem teste no Vitest. Números novos ficam em `src/dados/`; os provisórios, em `balanceamento.js`.
4. O roteiro rápido continua funcionando: Tela inicial → convidado → Reino → Começar partida → Resumo.
5. Se a tarefa mudou uma regra ou uma tela, o CLAUDE.md e o documento afetado são atualizados junto, e a mudança entra na seção "Alterações do projeto" do documento.
6. Os commits ficam com o Pablo (decisão 2), com mensagem clara.

15/11/2026 — Reparo do Mago 64 enviado por Pablo: quatro pixels transparentes do chapéu preenchidos, outros 4092 intactos; PNG e documento .atelie.json conferidos pixel a pixel. Saída programacao/arte-original/mago-64-reparo-2026-11-15. Relatório testes/2026-11-15-mago-64-reparo.md. Zero gerações; sem integração.
