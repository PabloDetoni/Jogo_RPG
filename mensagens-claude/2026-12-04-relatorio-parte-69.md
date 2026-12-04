# Relatório da Parte 69 (e da 68)

Para o Pablo e o Claude do chat (noite de 03 para 04/12/2026).

## O que subiu, e quando

| Horário | Commit | O que entrou |
|---|---|---|
| 22h46 (antes de 23h59) | `a133b15` | **69.1**, os bugs da partida |
| 22h57 (antes de 23h59) | `f3e37a6` | **68**: o Reino em HD e os heróis da Caravana |
| 23h07 a 23h21 (antes de 23h59) | `9657648`, `a238361`, `ef2aea3` | **70**: os requisitos de DW2 (relatório à parte: `2026-12-04-relatorio-parte-70.md`) |
| depois da meia-noite | ver abaixo | **69.2**: as telas |

## 69.1, os bugs da partida (no site)

1. **O jogo travava no dash.**
   - Com um roteiro novo (`testar:dash`: 30 dashes em cada um dos 10 lugares, 100 encostado na parede e 100 no meio dos mobs) e o perfil do processador, achei duas causas:
     - o Phaser compilava um shader do WebGL na hora em que um desenho novo aparecia (o pior caso foi um congelamento de 750 ms no meio dos mobs);
     - o texto da contagem do desmaio era redesenhado a cada quadro.
   - A correção:
     - os shaders agora compilam em paralelo (`skipUnreadyShaders`);
     - o texto só é redesenhado quando muda.
   - Resultado: **13/13**, nenhum quadro em que o código passe de 50 ms.
   - Sobraram dois quadros longos, e nenhum é do jogo:
     - no primeiro toque de tecla, o navegador cria o áudio (no jogo de verdade, isso já acontece na tela inicial);
     - um quadro em que o navegador escondido espera a placa de vídeo, sem nenhum código do jogo rodando.
2. **O dash no celular às vezes não saía.** O toque durante o fim da recarga era jogado fora.
   - Agora a esquiva pedida até 0,3 s antes de ficar pronta sai assim que der.
   - O botão ficou maior, e a área do dedo passa um pouco da borda dele.
3. **Os personagens se teleportavam ao clicar no mapa.**
   - Era a ferramenta de dev: no modo dev, clicar no **minimapa** levava o grupo até lá.
   - Agora ela começa **desligada**. Para usar, é preciso ligar o botão **"Teleporte"** da barra de teste, e um aviso vermelho fica na tela enquanto ela está ligada.
   - O T + clique também só funciona com o Teleporte ligado.
4. **Na partida online, os jogadores se teleportavam.**
   - O anfitrião cortava o dash do convidado, porque ele anda bem mais rápido que o passo normal. A posição ficava para trás, e o convidado era puxado de volta.
   - Agora o anfitrião aceita o dash (um crédito de distância, uma vez por recarga).
   - O próprio herói do convidado só é corrigido numa diferença grande (480 px), já que o anfitrião mostra o convidado um pouco no passado.
   - Teste de unidade novo.
   - **Não deu para rodar o `testar:rede`:** ele usa a conta do Pablo como anfitrião, e ela estava em uso no site naquela hora.

## 68 (no site)

- **O Reino:** as imagens novas de dia e de noite, em WEBP. Os polígonos de clique, desenhados por cima da imagem nova, continuam em cima das placas, então não precisaram mudar.
- **A Caravana:** os heróis sentados de 96 px, da altura do Seu Tobias, lado a lado na carroça.
- **Testes:** telas ilustradas 18/18 e Reino 88/88.

## 69.2, as telas

1. **O Mapa:** os nomes dos lugares ficaram 30% menores.
2. **As seções da Guilda, do Mercado e da Forja:** num painel opaco de pergaminho de dia e de madeira escura à noite. O texto não some mais no cenário.
3. **Dentro de uma seção:** embaixo, só o **"Voltar"**, que volta para o lugar. O "Voltar ao Reino" aparece só no lugar, sem seção aberta.
4. **Os NPCs:** o "Ir embora" virou **"Próxima fala"**.
   - Cada NPC tem 12 falas no jeito dele: o Bartolomeu, o Gunnar, a Isolda e o Seu Tobias.
   - As falas dão dicas do jogo e da história: a Igreja e o Sacerdote, o Alfa, a Aranha-Mãe, o Xamã, o Ogro e as regiões.
   - As falas andam em ciclo.
5. **O Salão:** a tabela usa a largura toda, com colunas proporcionais, as linhas alternando de cor, a linha "você" em destaque e os números à direita.
6. **Os minijogos em pixel art,** com as peças da Floresta do ChatGPT e o herói desenhado (o Líder):
   - **a Fazenda:** a grama, a cerca, o caminho de terra e os canteiros de terra arada, com as plantas em pixel (o broto, a planta, o arbusto com frutos maduro e o murcho);
   - **o Lago:** o céu, a outra margem com os arbustos, a água rasa e a funda, o píer, os juncos e o peixe em pixel;
   - **a Mina:** o chão de pedregulho, a boca da caverna, as rochas, as tochas animadas, os caixotes, os barris, os trilhos e a pedra grande em pixel.

   A tela inteira virou o cenário de cada minijogo, e os textos ficam num pergaminho. As regras dos minijogos não mudaram.

## 69.3, a revisão geral (no site)

**O celular:** o `testar:celular` passou, **259/259**, no Pixel 7 e no iPhone 14 deitados e em 640 × 360 e 932 × 430. Antes de passar, ele achou dois problemas meus, que corrigi:
- no Mercado, a borda do painel novo encostava nas abas;
- no Resumo do convidado, o quadro da pontuação pendente batia no título. No toque, ele virou um botão só, "Entrar para o ranking".

**Mais leve** (`npm run medir:desempenho`, no mesmo computador):

| | Antes (depois da 69.2) | Depois |
|---|---|---|
| JS no carregamento inicial | 1.174 KB (353 KB comprimidos) | **1.015 KB (306 KB)** |
| Baixado até a tela inicial | 1.955 KB | **1.581 KB** |
| Tempo até a tela inicial (produção) | 1,20 s | **0,97 s** |
| Floresta, o jogo normal (FPS médio / mínimo) | 51 / 38 | 54 / 43 |
| Floresta com todos os mobs juntos (FPS médio) | 14 | 16 |

- **O que mudou:**
  - os lugares do Reino (Guilda, Mercado, Forja, Mochila e Árvores), a `/conta`, o Tipo de partida, a Caravana, a Preparação, o Resumo e a cutscene passaram a carregar à parte;
  - todos baixam em segundo plano 1,2 s depois da primeira tela, então a troca de tela continua sem espera;
  - o Zod só é baixado quando um formulário de conta é enviado pela primeira vez.
- **O que já estava certo:** as imagens das telas já baixavam só a do tema atual (dia ou noite), e as fontes e os sons já ficam guardados pelo app instalável (o service worker).
- A diferença de FPS é pequena e está dentro da variação da máquina.

**O que saiu:**
- `componentes/ListaComDetalhe.jsx`: nenhuma tela usava;
- `scripts/gravarAnimacoes.mjs`: gravava as camadas antigas do Reino e do Mapa, que saíram na Parte 61;
- o comando `prints:propostas`, que apontava para um script que já não existia.

A documentação e a arte em `documentacao/` ficaram intactas. As imagens de `src/assets` também ficaram todas, porque o jogo monta o nome delas no código.

**A conferência final:**

| Teste | Resultado |
|---|---|
| Unitários | 1.292 |
| Lint e build | sem erro |
| Reino | 88/88 |
| Celular | 259/259 |
| Rotas | 15/15 (local e no site) |
| Dash | 13/13 |
| Telas ilustradas | 18/18 |
| No site: `conferir:site` | 11/11 |
| No site: rotas | 15/15 |
| No site: a partida online (TesteB e TesteC, `testar:rede:publicado`) | 8/8 |
| No site: celular | 171/171 |

O README e a lista da entrega (`documentacao/Lista_final_da_entrega.md`) foram atualizados: os SQL até o 012 e os itens de DW2.

## A Floresta com a arte do ChatGPT (Parte 67.2)

Continua no ramo `floresta-arte`, fora do site. Ela ainda tem os defeitos que os prints mostraram: a ponte do Brejo e o lodo em quadrados. E o tempo da noite foi para as Partes 68 a 70, que valem nota. Não é estável o bastante para a apresentação.

## O que o Pablo precisa conferir antes da apresentação

1. **O SQL 012** (o recorde) precisa estar rodado; quem roda é o Claude do chat.
2. **No site, entre com uma conta normal e jogue uma partida curta:**
   - o dash, muitas vezes, encostado nas paredes;
   - no celular, o dash com o dedo.
3. **Mercado, Forja e Guilda:** abrir uma seção e voltar com o "Voltar". Conversar com o NPC usando a "Próxima fala".
4. **Os três minijogos.**
5. **Seguir o roteiro da demonstração de DW2:** `documentacao/roteiro-da-demonstracao-dw2.md`.
