# Relatório da noite da Fase Extra (Partes 34 a 41)

Noite de 30/11 para 01/12/2026, no ramo local `extra`, saído do `entrega` (`8c3c5f9`). **Nada foi para o GitHub nem para a Vercel:** o site continua na Parte 33. Cada parte tem o seu commit local.

Página do grupo (privada; compartilhe pelo botão Share): https://claude.ai/artifact/Sae3yUTk5qsDKbGEf1qHjq

## 1. Resumo

As 8 partes foram feitas, cada uma com o seu commit, e todos os testes passam. As que mudam o que se vê esperam você olhar antes de subir. O Painel e o Banco de Ideias funcionam com dados de exemplo no `npm run dev` e esperam os SQL **009** e **010**. O multiplayer em rede tem um protótipo que funciona entre dois navegadores, e as três ideias de tela inicial estão prontas para você escolher.

## 2. Onde o projeto está

| Etapa ou fase | Situação |
|---|---|
| Etapas 1 a 9, Fase 4.5, Partes 0 a 33 | ✔ (publicadas; o site é o da entrega, Parte 33) |
| Fase Extra, Partes 34 a 41 | ✔ feitas no ramo `extra`, **não publicadas** |
| SQL 007 e 008 (de antes) | falta rodar (o Claude do chat) |
| SQL 009 e 010 (desta noite) | falta rodar (o Claude do chat) |

### Cada parte

| Parte | O que é | Situação | Commit |
|---|---|---|---|
| 34 | Pesquisa (Phaser e desempenho, pixel art, React e Vite, multiplayer) e as skills `desempenho-phaser` e `pixel-art-do-jogo` | **pronta para subir** (só documentação) | `0fc64c4` |
| 35 | Otimização medida | **pronta para subir** | `da5502c` |
| 36 | NPCs na base humanoide do Pablo | **precisa do Pablo ver** (a aparência é sua) | `756f6a5` |
| 37 | Painel visual da Administração | **precisa do Pablo ver**; o SQL 009 antes de subir | `9cd4fd3` |
| 38 | O Ateliê numa página própria e o Banco de Ideias | **precisa do Pablo ver**; o SQL 010 antes de subir | `157e33b` |
| 39 | A justa mais bonita e as teclas N e M | **precisa do Pablo ver** | `c8b4202` |
| 40 | Multiplayer em rede (protótipo) | **precisa do Pablo ver** (no site ele não aparece: só no `npm run dev`) | `64108ac` |
| 41 | Três propostas de tela inicial | **o Pablo escolhe** (no site ela não aparece: só no `npm run dev`) | `e60d4c5` |

Antes delas, há dois commits de arrumação: `ede7aa5` (o `.gitignore` do `treinamento-chatgpt` e a mensagem da noite) e `ac514fe` (a regra da Fase Extra no CLAUDE.md e nas skills).

## 3. O que mudou

### Parte 34: aprendizados e skills
- [documentacao/aprendizados/](../documentacao/aprendizados/) tem 4 textos com fontes:
  - Phaser 4 e desempenho;
  - pixel art;
  - React e Vite;
  - multiplayer.
- Skills novas: [desempenho-phaser](../.claude/skills/desempenho-phaser/SKILL.md) e [pixel-art-do-jogo](../.claude/skills/pixel-art-do-jogo/SKILL.md).

### Parte 35: o jogo mais leve
- O chão da Floresta virou uma camada só, e os corpos invisíveis saíram da lista de desenho. A cada quadro, o jogo reordenava 35.967 peças; agora reordena 4.430.
- A busca de obstáculos usa números no lugar de texto, e o caminho reto olha só os pedaços do mapa por onde passa. Um teste compara 500 caminhos sorteados com o jeito antigo.
- O minijogo, o duelo, a justa e o Salão da Glória baixam só quando abrem.
- O medidor novo é `npm run medir:desempenho -- <nome>` (os números estão na seção 4).
- Um problema achado e resolvido: com o carregamento à parte, o estilo do botão da justa no Mapa só chegava junto com a justa, e no celular o botão tapava o Salão da Glória. A regra foi para o estilo de sempre.

### Parte 36: os NPCs na base humanoide
- A base humanoide foi convertida de novo com o `converter:arte`, com o brilho de volta (7 cores).
- O gerador [gerarNpcs.py](../documentacao/arte-npcs/gerarNpcs.py) "veste" a base em cada NPC:
  - comerciante: chapéu e bigode;
  - cocheiro: boné e bigode;
  - ferreiro: barba;
  - mestre: capuz com sombra.
- Os arquivos do Ateliê de cada NPC ficam em [documentacao/arte-npcs/](../documentacao/arte-npcs/).
- A criação humanoide de 32 × 32 mexe as partes como os heróis (`jogo/desenhoPorPartes.js`).

### Parte 37: o Painel da Administração
- [009_painel_adm.sql](../programacao/supabase/009_painel_adm.sql):
  - a partida passa a guardar o Líder, a região do fim e quem derrubou o grupo;
  - a tabela das compras;
  - as funções `adm_painel_resumo` e `adm_painel_series`.
- A aba Painel tem cartões, filtro de período e gráficos em SVG:
  - partidas por dia, Líder, resultados, duração e pontuação por semana;
  - quem derruba e onde, ouro ganho e gasto, itens mais comprados;
  - o funil dos novos e a linha do tempo da equipe.
- Sem o 009, aparece "Falta rodar o SQL 009" e o painel antigo. No `npm run dev`, aparecem dados de EXEMPLO.

### Parte 38: o Ateliê numa página própria e o Banco de Ideias
- [010_banco_de_ideias.sql](../programacao/supabase/010_banco_de_ideias.sql) cria:
  - as ideias, os desenhos, os arquivos, os comentários e o histórico;
  - as funções `adm_ideia*`, que conferem a equipe e anotam em `registro_adm`.
- A aba Ideias tem:
  - os filtros;
  - a ficha (tipo, título, descrição, ataques);
  - o estado (só o dono aprova e arquiva);
  - os esboços, a imagem e o som;
  - os comentários e o histórico;
  - "Mandar para criações", que abre a aba Criação já preenchida.
- O Ateliê abre em `/?atelie=<ideia>`, só para a equipe, com a barra das bases, "Baixar a base" e "Salvar o desenho na ideia".
- As bases ficam em [documentacao/bases-do-atelie/](../documentacao/bases-do-atelie/): a humanoide do Pablo e, provisórias, urso, javali, cervo, lobo, slime e branco.

### Parte 39: a justa
- O Jogador 2 ataca com **N** e defende com **M**; o ponto, o ";" e as outras teclas continuam valendo. O Jogador 1 continua com E e R. A troca aparece na tela das teclas, no rodapé, no "Como funciona", no README, no RF76 e nos testes.
- O desenho novo fica em `telas/partida/desenhoDaJusta.js`:
  - o Planalto com nuvens, morros, o castelo, a arquibancada com o público pulando e o camarote do rei; de noite, estrelas, lua e tochas;
  - os cavaleiros na base humanoide (`dados/baseHumanoide.js`, a base do Pablo escrita em letras), com elmo, pluma, lança listrada e escudo;
  - poeira, faíscas, tremor da tela, escudo rachando, lança partindo e a queda do cavalo;
  - as pistas com moldura de madeira e friso dourado e a força em pixel em cima de cada cavaleiro.
- O fundo e os cavaleiros são desenhados uma vez e guardados.

### Parte 40: multiplayer em rede
- O desenho completo fica em [documentacao/Multiplayer.md](../documentacao/Multiplayer.md):
  - as mensagens e quem manda em quê;
  - a segurança;
  - os limites do plano grátis;
  - a interpolação;
  - as recompensas e o ranking;
  - o que falta.
- O código: `dados/rede.js`, `regras/rede.js` (17 testes), `rede/sessao.js`, `jogo/redeNaCena.js` e as telas `SalaEmRede` e `PasseioEmRede`.
- A skill [multiplayer](../.claude/skills/multiplayer/SKILL.md).

### Parte 41: as propostas de tela inicial
- O código fica em `telas/acesso/propostas/`, `dados/propostasDaTelaInicial.js` e `estilo/propostasDaTelaInicial.css`.
- Os prints ficam em [documentacao/propostas-da-tela-inicial/](../documentacao/propostas-da-tela-inicial/), com um LEIA-ME.

### Documentação
- CLAUDE.md, com as linhas do multiplayer, da justa e das propostas.
- `08_Requisitos.md`: o RF76 com N e M e as linhas das Partes 39, 40 e 41.
- `testes/Roteiros.md`: PC-08 (a justa) e PC-09 (o passeio em rede).
- `testes/Registro.md`: as linhas das Partes 34 a 41 e a conferência do fim.
- `supabase/README.md`: o 009 e o 010.

## 4. Testes rodados e resultado

| Teste | Resultado |
|---|---|
| Unitários (`npm test`) | **1.224 passando** (eram 1.196 antes da justa). Os novos: N e M, nenhuma tecla repetida, a base humanoide, 17 da rede e 2 das propostas |
| Lint | limpo |
| Build | ok; o pacote principal tem 229 KB comprimido (226 KB depois da Parte 35) |
| `testar:justa` | 22/22 (N e M de teclado de verdade, o rodapé, o quadro em 1,8 ms com a CPU 4× mais lenta) |
| `testar:rede` (novo) | 12/12, com dois navegadores escondidos pelo Supabase Realtime de verdade |
| `prints:propostas` (novo) | 11/11 (as opções de sempre nas 3; claro, escuro e celular sem nada cortado) |
| `testar:ideias` (novo) | 10/10 (a parte do banco pulada: o 010 ainda não rodou) |
| Floresta | 109/109 (veja a observação abaixo) |
| Celular | 203/203 |
| Reino | 88/88 |
| Botões | 62/62 |
| Criações | 11/11 (Parte 36) |
| Arte, armas, paredes, desempenho | 39, 17, 6 e 7 (Parte 35) |
| `testar:administracao` | **não rodado**: usa a conta do dono e espera o 009 |

**O desempenho, medido** (`medir:desempenho`; o número do meio de 3 medições):

| Medida | Antes (Parte 34) | Depois (Parte 35) |
|---|---|---|
| Peças reordenadas por quadro | 35.967 | 4.430 |
| Todos os mobs juntos | 30 FPS | 38 FPS |
| CPU 4× mais lenta | 4 FPS | 6 FPS |
| Floresta normal | 57 FPS | 57 FPS |
| Baixado até a tela inicial (comprimido) | 294 KB | 278 KB |
| Tempo da tela inicial | 300 a 430 ms | 300 a 430 ms (varia muito entre medições) |

**Observação da Floresta.** Na primeira vez, deu 108/109: no pior cenário, o FPS ficou em 44 (o mínimo é 55). Na mesma hora, até a tela inicial ficou mais lenta (628 ms), e ela não depende da Floresta. Então medi a versão da Parte 35 e a de agora, uma logo depois da outra:

| Versão | Floresta normal | Todos os mobs | CPU 4× mais lenta |
|---|---|---|---|
| Parte 35 | 59 FPS | 41 FPS | 6 FPS |
| Agora | 59 FPS | 55 FPS | 11 FPS |

Não piorou. Na segunda vez, a Floresta deu 109/109 com 60 FPS. O notebook estava na bateria (45%, descarregando): para medir, deixe na tomada.

## 5. Teste visual para o Pablo

Tudo no `npm run dev`, em `programacao/`. O site não mudou.

1. **A justa (Parte 39).**
   - **Abrir:** entre como convidado, Jogar, e clique no estandarte da justa no Planalto.
   - **Fazer:** comece; o Jogador 1 aperta E ou R e o Jogador 2 aperta **N** ou **M**; acerte notas.
   - **O que deve aparecer:**
     - o rodapé diz "atacar N · defender M";
     - a força grande em pixel em cima de cada cavaleiro, pulando a cada acerto (branca no perfeito);
     - poeira na carga;
     - no choque, a tela treme e saem faíscas;
     - no ataque contra ataque, as lanças partem; na defesa quebrada, o escudo racha e solta pedaços;
     - o dano sobe em vermelho;
     - quem perde cai do cavalo.
   - Troque para o tema escuro: aparecem a noite, as estrelas e as tochas.
2. **Os NPCs (Parte 36).**
   - **Abrir:** no Reino, entre no Mercado, na Forja e na Guilda; na Caravana, veja o cocheiro.
   - **O que deve aparecer:** os quatro com o corpo da sua base, as mãos e os pés soltos e um detalhe no rosto.
3. **O Painel (Parte 37).**
   - **Abrir:** no painel `</> DEV`, "Virar equipe (só a tela)", depois "Entrar como dev", depois "⚙ Administração", aba **Painel**.
   - **O que deve aparecer:** a faixa EXEMPLO, os cartões, o filtro 7 dias / 30 dias / tudo e os gráficos nos dois temas.
4. **As Ideias e o Ateliê (Parte 38).**
   - **Abrir:** o mesmo caminho do Painel, aba **Ideias**.
   - **Fazer:**
     - crie uma ideia (por exemplo, um chefe com um ataque);
     - comente;
     - mude o estado;
     - mande uma imagem e um som;
     - clique em "Abrir no Ateliê (página própria)".
   - **O que deve aparecer:**
     - na aba nova, o Ateliê com a barra das bases;
     - "Baixar a base" baixa o arquivo, que abre no Ateliê;
     - "Salvar o desenho na ideia" guarda o desenho;
     - em "Aprovada", aparece "Mandar para criações", que abre a aba Criação preenchida.
5. **Jogar em rede (Parte 40).**
   - **Abrir:** o jogo numa janela normal e numa **InPrivate** (Ctrl+Shift+N). Duas abas da mesma janela não servem.
   - **Fazer:**
     - nas duas, entre como convidado e vá em Jogar;
     - no Mapa, clique em "Sala em rede (protótipo)", no canto de baixo;
     - numa janela, "Abrir sala"; na outra, digite o código e "Entrar na sala";
     - na primeira, "Começar o passeio na Floresta" e ande com W A S D nas duas.
   - **O que deve aparecer:**
     - o herói do outro anda suave e para no mesmo lugar;
     - "Sair da sala" no convidado devolve o herói dele para a IA;
     - "Sair da sala" em quem abriu manda o outro de volta para a sala com o aviso.
6. **As telas iniciais (Parte 41).**
   - **Abrir:** http://localhost:5173/?tela-inicial=1, depois `=2` e `=3`, nos dois temas.
   - **O que deve aparecer:** as três com o nome, Iniciar jogo, Como jogar, o Salão da Glória e as Configurações. Escolha uma, ou fique com a fogueira.

## 6. Decisões tomadas por conta própria

- **Rede:**
  - O herói de cada jogador anda na tela dele e responde na hora. O anfitrião confere cada passo (no máximo a velocidade × o tempo × 1,6, e nunca mais que 420 px/s). Isso é mais simples e mais suave que fazer o convidado esperar o anfitrião; dano, mobs, drops, ouro e XP continuam só com o anfitrião.
  - Partidas em rede **não contam para o ranking**: o resultado sai do navegador do anfitrião, e um jogador forte poderia "carregar" os outros.
  - Na rede, a classe pode repetir. "Um por classe" continua valendo dentro de cada save.
  - Não usei o "modo local" pelas abas: a regra de uma aba do convidado por navegador impede.
  - Não fiz a lista "salas perto de você": ela precisaria guardar o IP no servidor (dado pessoal). Ficou explicado no documento.
  - O protótipo passeia sem mobs. O combate em rede é o próximo passo, como a mensagem previa ("só se der tempo").
  - Sem SQL 011: a sala não grava nada.
- **Justa:** o encontro dos cavaleiros no choque ficou mais longe do meio (22 px, antes 14), porque os cavalos ficaram mais compridos. O aviso do choque desceu para cima das pistas, para não tapar os cavaleiros.
- **Propostas:** as três abrem só no `npm run dev` e o código delas some do jogo publicado. Nenhum botão se move; só o fundo anima.
- **Ideias:** o Ateliê é um programa pronto que não fala com o banco. O caminho escolhido é baixar a base, desenhar, salvar uma cópia no computador e mandar o arquivo para a ideia; o PNG sai sozinho do arquivo.
- **Git:** o problema dos finais de linha (CRLF) não apareceu (o `git status` ficou limpo), então não mexi no `.gitattributes`.

## 7. Pendências

**Com o Claude do chat:** rodar os SQL **007**, **008**, **009** e **010**, nessa ordem, em `programacao/supabase/`.

**Com o Pablo:**
1. Ver as partes 36 a 41 no `npm run dev` (seção 5) e dizer "pode subir" para cada uma que aprovar. A 34 e a 35 já podem subir.
2. Escolher a tela inicial (fogueira, 1, 2 ou 3).
3. Depois do 009 e do 010, rodar:
   - `npm run testar:administracao`, com a conta do dono;
   - `npm run testar:ideias`, que testa a parte do banco com as senhas `EQUIPE_*` do `.env.local`.
4. Para medir o desempenho, deixar o notebook na tomada.

**Com o grupo:**
- opinar na tela inicial e na regra do ranking em rede;
- testar a justa com N e M quando subir.

## 8. Problemas conhecidos e riscos

- **Arte:**
  - os goblins, o ogro e o orc ainda têm cabeça e olhos redondos (a próxima rodada de arte);
  - os heróis diferem um pouco da base (o Tanque, por exemplo, tem a cabeça maior e mais redonda). Ficaram como estavam, como o adendo pedia.
- **Rede:**
  - uma sala de 5 passa do limite de 100 mensagens por segundo do plano grátis (a saída é o WebRTC, explicado no documento);
  - no passeio, a faixa de baixo da tela fica escura (é o lugar do HUD da partida);
  - a reconexão é simples: a IA assume e o jogador volta pela sala.
- **Painel e Ideias:** só funcionam de verdade depois do 009 e do 010.
- **Proposta 1 no celular:** a caixa do nome encosta no "?" (só a caixa invisível; o desenho não se sobrepõe).
- **Medidas de FPS:** variam muito com a bateria e o calor do notebook.

## 9. Próximo passo

Esperar o seu "pode subir" por parte e o SQL rodado. Para subir: juntar as partes aprovadas no `entrega` e no `main`, rodar tudo e conferir o site. Depois, se vocês quiserem, o combate em rede (seção 9 do `Multiplayer.md`).

## 10. Commits (ramo `extra`, só locais)

```
e60d4c5 Parte 41: 3 propostas de tela inicial, sem trocar a atual
64108ac Parte 40: multiplayer em rede (protótipo, só no npm run dev)
c8b4202 Parte 39: a justa mais bonita - N ataca e M defende
157e33b Parte 38: o Ateliê em página própria e o Banco de Ideias
9cd4fd3 Parte 37: o Painel da Administração visual
756f6a5 Parte 36: os NPCs vestem a base humanoide do Pablo
da5502c Parte 35: otimização medida
0fc64c4 Parte 34: aprendizados e as skills desempenho-phaser e pixel-art-do-jogo
ac514fe Fase Extra: a regra nova no CLAUDE.md e nas skills
ede7aa5 Fase Extra: o .gitignore e a mensagem da noite
```

E o commit deste relatório e do PLANO. Conferência: `git log entrega..extra` mostra só estes commits, e o `git status` fica limpo. Nenhum push.
