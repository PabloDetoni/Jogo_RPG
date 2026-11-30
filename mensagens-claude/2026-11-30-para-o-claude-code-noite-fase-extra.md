# Para o Claude Code: a noite de 30/11, Fase Extra (Partes 34 a 41)

**Modelo:** Opus 5.5, esforço **alto** (use **máximo** só no desenho da Parte 40, o multiplayer em rede).

Escrito pelo Claude do chat. O jogo da entrega está **pronto e publicado** (até a Parte 33). Agora começa a
**Fase Extra**: o Pablo tem até a apresentação (04/12) para deixar o jogo melhor, mas **sem arriscar o que já funciona**.
Trabalhe a madrugada inteira, sem parar e sem perguntar. Quando aparecer uma dúvida, decida pelo mais sensato,
siga em frente e anote no relatório. As regras do `CLAUDE.md` (anunciar os testes longos com a hora de início e de fim,
relatórios e página do grupo com prints) continuam valendo, **menos a de publicar**, que muda agora:

---

## REGRA NOVA DA FASE EXTRA (a mais importante desta mensagem)

1. **Nada vai para o GitHub.** Não faça `git push` de nenhum ramo e não publique na Vercel. O site
   `https://jogo-rpg-six.vercel.app` fica **congelado** na versão da Parte 33, que é a da entrega.
2. Trabalhe num ramo local novo, **`extra`**, criado a partir do ramo atual (`entrega`, commit `8c3c5f9`).
   Faça **um commit local por parte**, pequeno e com uma mensagem clara, para o Pablo poder voltar qualquer parte.
3. Atualize o `CLAUDE.md` e a skill `publicar`: **"Fase Extra (desde 30/11): não fazer push nem publicar. Só sobe para o
   GitHub e a Vercel quando o Pablo disser 'pode subir' para uma parte específica. O site é o da entrega."**
   Na skill `modo-continuo`, troque "publique cada parte" por "commit local no ramo `extra`".
4. O Pablo testa **no próprio computador** (`npm run dev`). No relatório, diga exatamente como abrir cada coisa nova
   (o comando, o endereço local, onde clicar).
5. Ao terminar, deixe o ramo `extra` com tudo commitado e passando nos testes. Cada parte fica marcada no relatório como
   **"pronta para subir"** ou **"precisa do Pablo ver"**.
6. **Antes de começar:** o `git status` mostra uns 434 arquivos "mudados" com o mesmo número de linhas tiradas e
   colocadas. Isso parece ser só o fim de linha (CRLF/LF) trocado pelo OneDrive ou pelo Windows. Confira com
   `git diff --ignore-all-space --stat` ou `git diff --ignore-cr-at-eol --stat`.
   - Se for só fim de linha, **não commite isso**. Volte os arquivos (`git checkout -- .` só depois de confirmar que
     não tem mudança de verdade) e acerte o `.gitattributes` (`* text=auto eol=lf`) para não acontecer de novo.
   - Se tiver alguma mudança de verdade (por exemplo nas skills, no `CLAUDE.md` ou no `PLANO.md`), commite separado no
     `extra`, com uma mensagem dizendo o que era.
7. O `.gitignore` ganhou `treinamento-chatgpt/` e `treinamento-chatgpt.zip`. É o material que o Claude do chat montou
   para o ChatGPT. Não mexa nele.

**SQL:** o Claude do chat roda o SQL de manhã pelo MCP do Supabase. Escreva os arquivos novos `009_...sql`, `010_...sql`
(numerados, idempotentes, com RLS e funções `security definer` que conferem `eh_adm`, igual ao `006`) e faça o código
**funcionar mesmo antes de o SQL rodar**: mostre "Falta rodar o SQL 009" de forma amigável, nunca uma tela quebrada.
Para testar à noite sem o banco, use dados de exemplo que só valem no `npm run dev`, nunca no site.

---

## Ordem da noite (prioridade)

| # | Parte | Por quê |
|---|---|---|
| 34 | Aprender e montar as skills | 45 min no máximo; deixa o resto melhor |
| 35 | Otimização de verdade | o Pablo pediu primeiro |
| 36 | NPCs com o corpo dos heróis, rosto sem olhos e sem boca | erro visual que aparece em todo o Reino |
| 37 | Painel da Administração visual | os dados hoje estão confusos |
| 38 | O Ateliê em página própria + Banco de Ideias da equipe | pedido grande do Pablo |
| 39 | Justa mais bonita + teclas N e M do Jogador 2 | rápido |
| 40 | Multiplayer em rede ("Abrir sala", como a LAN do Minecraft) | o maior; estudo e protótipo |
| 41 | 3 propostas de tela inicial (sem trocar a atual) | o Pablo escolhe |

Se o limite de uso acabar, pare **sempre no fim de uma parte**, com o commit feito. Se faltar tempo, a 40 e a 41 podem
ficar só no estudo e no protótipo.

---

## Parte 34: aprender e montar as skills do projeto (até 45 minutos)

O Pablo quer que você **fique melhor sozinho**: pesquise, aprenda e guarde o que aprendeu de um jeito que as próximas
sessões usem.

1. Pesquise na internet (documentação oficial, artigos e transcrições ou resumos de vídeos bons) e anote só o que for
   **útil para ESTE jogo**:
   - **Phaser 4**, desempenho: draw calls, atlas de texturas, pools de objetos, `setActive` e `setVisible`, culling
     fora da câmera, tilemaps em camadas estáticas, `pixelArt: true` e `roundPixels`, o custo de `Graphics` desenhado
     a cada quadro, timers e tweens vazando, e o coletor de lixo em JS (alocar dentro do `update`).
   - **Pixel art para jogos:** escala inteira, paleta limitada, luz de cima à esquerda, contorno seletivo, animação de
     2 a 4 quadros com squash, rostos minimalistas, e legibilidade em 32 × 32.
   - **React + Vite:** carregar telas à parte (`lazy`), medir o tamanho do pacote (`rollup-plugin-visualizer`, se
     instalar) e evitar re-render da interface por cima do canvas.
   - **Multiplayer no navegador:** WebRTC DataChannel, Supabase Realtime (Broadcast e Presence), servidor com
     autoridade do anfitrião, interpolação e taxa de envio.
2. Escreva o que aprendeu em `documentacao/aprendizados/` (um arquivo por assunto, curto, com as fontes).
3. Crie ou melhore skills em `.claude/skills/`:
   - `desempenho-phaser`: o checklist e as ferramentas de medir;
   - `pixel-art-do-jogo`: as regras de estilo, igual ao `treinamento-chatgpt/LEIA-PRIMEIRO.md`, que você pode ler;
   - `multiplayer`, se a Parte 40 andar.
   Uma skill boa é **curta e com passos que se fazem**, não um texto teórico.
4. Não instale nada pesado. Se uma ferramenta exigir `npm install`, só instale como dependência de desenvolvimento, e se
   valer muito.

## Parte 35: otimização de verdade

O Pablo quer o jogo **leve**, principalmente no celular e em notebook fraco.

1. **Meça antes de mexer.** Rode o `testar:desempenho` e anote o FPS médio e o mínimo, o tempo do quadro, a memória e o
   tamanho do pacote (`npm run build`), em 4 casos: a Floresta normal, todos os mobs juntos, a CPU 4× mais lenta e o
   celular emulado. Meça também o tempo até a tela inicial aparecer.
2. Procure os gargalos com o profiler do navegador (o Edge escondido dos roteiros grava um perfil), não no chute.
3. Os suspeitos de sempre: `Graphics` redesenhado a cada quadro (troque por textura gerada uma vez), objetos criados
   dentro do `update`, mobs fora da tela ainda pensando (a IA dos mobs longe deve dormir ou rodar a cada N quadros),
   colisão de todo mundo com todo mundo (use grade espacial), textos de dano com `Text` novo (use pool ou
   `BitmapText`), o React re-renderizando o HUD a cada quadro (só quando o valor mudar), e as imagens grandes
   (comprima os PNG e JPG das telas, use WebP onde der, sem perder o pixel art: nada de redimensionar com suavização).
4. O pacote: carregue à parte a Administração, o Ateliê, a justa e o Salão da Glória. A tela inicial tem que abrir rápido.
5. **Meça de novo** e coloque a tabela de antes e depois no relatório. O jogo não pode mudar em nada para o jogador
   (os testes, o lint e o build passando, e o `testar:floresta`, o `testar:armas`, o `testar:celular` e o
   `testar:desempenho` também).

## Parte 36: os NPCs com o corpo dos heróis

O Pablo viu que Bartolomeu, Camargo, Gamar e os outros NPCs estão **"meio redondinhos"**. Eles têm que ter
**exatamente o mesmo físico e o mesmo jeito de sprite dos heróis**: o mesmo tamanho de 32 × 32 (com a escala nova), o
corpo em bloquinho, a cabeça grande, as **mãos e os pés flutuando** e a mesma animação de 2 quadros.

- **Rosto: os NPCs NÃO têm dois olhos nem boca.** O rosto é liso, com **um detalhe só** que diz quem ele é: o Gamar com uma
  barba grande, o cocheiro com um chapéu e um bigode, o mestre da Guilda com um capuz e sombra, e por aí vai.
  Mantenha as cores de roupa de cada um, que já existem.
- Use os desenhos do Pablo em `documentacao/arte-personagens/` como régua de proporção e de pixel. Faça os NPCs no mesmo
  formato do Ateliê (`.atelie.json`, `.png` e prévia) em `documentacao/arte-npcs/`, para o Pablo poder editar.
- O `desenhoDaCriacao.js` (NPC criado pela Administração, corpo humanoide) passa a usar o mesmo corpo.
- Os mobs não mudam agora. Se algum monstro simples tiver dois olhos e boca desenhados, anote no relatório para a
  próxima rodada de arte.
- Print antes e depois de cada NPC no Reino.

## Parte 37: o Painel da Administração, visual e claro

Hoje os dados estão em tabelas e confusos. Crie uma aba **"Painel"** como **primeira aba** da Administração, com gráficos
fáceis de entender e textos curtos que dizem o que cada um significa.

1. **Cartões no topo:** jogadores cadastrados, jogadores ativos nos últimos 7 dias, partidas hoje e na semana, criações
   pendentes de aprovação, e punições ativas.
2. **Gráficos** (desenhados à mão em SVG, ou com uma biblioteca leve, se valer; respeite o tema claro e escuro e o
   celular):
   - partidas por dia (últimos 30 dias, em linha);
   - a classe mais escolhida como Líder (barras);
   - o resultado das partidas: Grande Vitória, Vitória, Retorno forçado e Derrota (barras empilhadas ou rosca);
   - a duração média da partida e a pontuação média por semana;
   - onde os grupos morrem: qual mob ou região mais derruba (barras);
   - a economia: ouro ganho e gasto por dia, e os itens mais comprados no Mercado;
   - o funil de novos jogadores: criou a conta → jogou 1 partida → jogou 5 → voltou no outro dia.
3. **Linha do tempo da equipe:** as últimas ações do `registro_adm` com ícone, nome, título e o que foi feito, legível.
4. **Filtro de período:** 7 dias, 30 dias ou tudo.
5. Os dados vêm de **funções novas no SQL `009_painel_adm.sql`** (`adm_painel_resumo`, `adm_painel_series(periodo)`),
   que só o ADM e o dono podem chamar e que devolvem números já somados. Nada de baixar tabelas inteiras. Se alguma
   informação (por exemplo "onde morreu") não estiver sendo salva hoje, salve a partir de agora (no fim da partida,
   junto com o que já é salvo) e mostre "sem dados ainda" até aparecerem.
6. Com o banco sem o 009, o painel mostra dados de exemplo **com uma faixa "EXEMPLO"** só no dev.

## Parte 38: o Ateliê em página própria e o Banco de Ideias da equipe

O Pablo quer que a criação de conteúdo fique **organizada e salva no banco**, com a equipe vendo o trabalho uma da outra.

**38.1. O Ateliê abre em página própria** (aba nova do navegador, tela inteira), e não mais só no iframe pequeno.
Ele continua acessível só para a equipe:
- como o jogo não tem endereços (tudo volta para `/`), abra por um botão da Administração que gera uma aba com um
  estado próprio (por exemplo `/?atelie=<id-da-ideia>`, que a `main.jsx` só aceita para quem tem a sessão de ADM; para
  os outros volta para a tela inicial como hoje);
- o desenho salva **no banco**, e não só no arquivo, ligado à ideia.

**38.2. O Banco de Ideias**, uma aba nova "Ideias" na Administração. Cada ideia tem:
- o **tipo**: chefe, mob, NPC, item, equipamento, personagem, bioma, som, mecânica ou outro;
- o **título** e o **autor** (com o título de ADM: Pitufo, Little B, Linguiçaiolo);
- a **descrição escrita**: o que é e como funciona (por exemplo: "uma grande árvore que vira monstro; ataca com
  raízes que saem do chão em linha e solta folhas cortantes em leque");
- os **ataques e o comportamento**, numa lista (nome, descrição, dano sugerido e recarga, tudo texto livre);
- o **esboço**: um ou mais desenhos do Ateliê;
- os **sons** de referência: upload de áudio curto (até 1 a 2 MB, no Storage, numa pasta nova do bucket
  `administracao`, com a mesma regra de acesso);
- imagens de referência: upload, como prints e desenhos do ChatGPT;
- o **estado**: Ideia → Esboço → Em produção → Pronto para aprovar → Aprovada / Arquivada;
- **comentários** dos outros ADMs (com o nome e a data);
- o **histórico**: quem mudou o quê e quando.

Lista com filtro por tipo, autor e estado, e com uma miniatura do esboço. O Pablo, como dono, vê e comenta tudo;
os ADMs também veem tudo da equipe. Uma ideia "Aprovada" pode virar uma **criação** do fluxo que já existe (botão
"Mandar para criações", que preenche o que der).

**38.3. Bases para começar o desenho.** Ao criar um desenho no Ateliê a partir de uma ideia, escolha uma base:
- **humanoide** (o corpo dos heróis, sem arma, com o rosto liso);
- **quadrúpedes**: urso, javali, cervo e lobo (corpo em bloco, de lado, olhando para a direita, 4 patas curtas);
- **amorfo** (slime);
- **em branco**.
As bases ficam em `documentacao/bases-do-atelie/` como `.atelie.json`. Faça versões provisórias boas agora; o Pablo vai
mandar a base humanoide dele e tentar fazer as dos quadrúpedes, e elas vão **substituir** as provisórias (deixe isso
fácil: é só trocar o arquivo).

**SQL `010_banco_de_ideias.sql`:** as tabelas `ideias`, `ideias_desenhos` (o JSON do Ateliê e o PNG), `ideias_arquivos`
(os sons e as imagens no Storage), `ideias_comentarios` e `ideias_historico`, todas com RLS para a equipe. Grave no
`registro_adm` cada ação importante. Teste com o roteiro `testar:ideias`, que roda localmente com os dados de exemplo
e, se o 010 já tiver rodado, no banco com as contas da equipe do `.env.local` (no fim, apague o que o teste criou).

## Parte 39: a justa mais bonita e as teclas novas do Jogador 2

1. **Teclas novas do Jogador 2:** **N = atacar** e **M = defender**, como o Pablo pediu. O ponto e o `;` ficam como
   alternativa. O **Jogador 1 continua com E e R.** Atualize a tela das teclas, o rodapé, o "Como funciona", o README e
   os testes.
2. **Visual:** deixe a justa com a cara do resto do jogo:
   - o Planalto de fundo em pixel art, com céu, nuvens e público simples;
   - os cavaleiros no estilo dos heróis (o corpo em bloco, as mãos flutuando, a lança e o escudo com as cores de cada
     jogador);
   - poeira na corrida, faíscas e um "tremor" de tela no choque, e o escudo rachando quando a defesa quebra;
   - as pistas das notas com moldura de madeira, igual aos painéis do jogo;
   - os números de força grandes e em pixel.
   Mantenha o desempenho no celular.

## Parte 40: multiplayer em rede ("Abrir sala", como a LAN do Minecraft)

**A verdade técnica, para o relatório:** um jogo de navegador **não consegue** procurar computadores na rede local
sozinho, como o Minecraft faz (o navegador não tem acesso direto à rede). Dá para chegar no mesmo resultado assim:
1. **Um jogador "Abre a sala"** (ele é o anfitrião e o Líder do grupo). O jogo mostra um **código curto** (4 a 6
   letras) e um **QR code**.
2. **Os outros "Entram na sala"** com o código. Bônus: uma lista "Salas abertas perto de você", com as salas que saem do
   mesmo endereço de internet, que é como uma rede de casa aparece. Isso só se der para fazer com segurança e sem
   expor nada.
3. A conexão passa pelo **Supabase Realtime** (Broadcast para as mensagens e Presence para quem está na sala). Se
   ficar lento, a melhoria é o **WebRTC** (o Realtime só apresenta os jogadores e a partida vai direto de um para
   outro, ainda mais rápido na mesma rede). Comece pelo Realtime, que é mais simples e já existe no projeto.
4. **O anfitrião manda no jogo:** só ele simula a partida (os mobs, o dano, os drops). Cada convidado controla **um herói
   do grupo** no lugar da IA e manda só os comandos (o movimento, a mira e as habilidades), umas 20 vezes por segundo.
   O anfitrião devolve o estado umas 10 a 15 vezes por segundo, e os convidados **interpolam** para ficar suave.
5. De 2 a 5 jogadores (um por classe). Se alguém cair, a IA volta a controlar aquele herói. Se o anfitrião cair, a
   partida acaba para todos com o "Retorno forçado" e sem perda.
6. A recompensa: cada um ganha a sua parte no próprio save. O ranking conta só para o anfitrião, ou não conta nas
   partidas em rede; decida, anote e explique.

**Nesta noite:**
- (a) Escreva o desenho completo em `documentacao/Multiplayer.md`: as mensagens, quem manda em quê, a segurança (ninguém
  trapaceia mandando "ganhei 1000 de ouro": o ouro é sempre o anfitrião que calcula, e o save de cada um continua
  passando pelas funções do banco) e os limites do Realtime no plano grátis (mensagens por segundo e conexões; pesquise
  os números atuais).
- (b) Faça um **protótipo** no ramo `extra`: abrir a sala, entrar com o código, e 2 jogadores andando juntos na
  Floresta, cada um com o seu herói, vendo o outro se mover suave. Combate em rede só se der tempo.
- (c) Teste com 2 abas do navegador (e 2 navegadores escondidos no roteiro `testar:rede`).
- Se precisar de SQL (por exemplo uma tabela de salas), use o `011_salas.sql`.

## Parte 41: 3 propostas de tela inicial (sem trocar a atual)

O Pablo achou a tela inicial atual (a da fogueira) **"não tão agradável"**. **Não a troque.** Faça **3 propostas
diferentes**, que dá para ver no dev com `/?tela-inicial=1`, `2` e `3`, e um print de cada no claro, no escuro e no
celular, na página do grupo. Por exemplo:
- os 5 heróis em volta da fogueira, animados, com o nome do jogo grande em pixel e a noite estrelada (ou o dia, no tema
  claro);
- uma vista do mapa do mundo, com a câmera passando devagar pela Floresta e pelo Reino e o menu numa placa de madeira;
- o portão do Reino, com os NPCs andando, e o menu como placas penduradas.
Todas com as mesmas opções que existem hoje (o nome, as instruções, Iniciar e Ranking da especificação do professor).
O Pablo escolhe depois.

---

## No fim da noite

- **Relatório** em `mensagens-claude/2026-11-30-relatorio-fase-extra-noite.md`, curto, com:
  - para cada parte, o que foi feito e se está **pronta para subir** ou **precisa do Pablo ver**;
  - a tabela de desempenho de antes e depois;
  - a lista dos SQL novos para o Claude do chat rodar;
  - como o Pablo abre cada coisa nova no `npm run dev`;
  - o que você aprendeu e quais skills criou;
  - as decisões que tomou sozinho.
- **Página do grupo** nova (artefato) com os prints de antes e depois de cada parte e as 3 propostas de tela inicial.
- O ramo `extra` com tudo commitado, **sem push**. Confira duas vezes: `git log origin/entrega..extra` mostra os commits
  só no local, e o `git status` está limpo.
