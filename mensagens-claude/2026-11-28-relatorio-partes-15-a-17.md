# Relatório das Partes 15 a 17 (Administração, telas e teclas novas, amostra de pixel art)

Escrito para: o Pablo (o técnico) e, na seção 11, o grupo (Uener e Lucas).

## 1. Resumo

A Administração está pronta no jogo: dono e ADMs com título, a escolha "Jogar normalmente" ou "Entrar como dev", o modo dev de teste e as 8 abas. **Ela só passa a funcionar de verdade depois do SQL 006, que ainda não foi rodado** (conferi no banco: não existem as tabelas nem as funções). O Claude do chat roda o SQL 006. Sem ele, o jogo funciona igual para todo mundo: ninguém vira equipe.
A Parte 16 trouxe o Salão da Glória com pódio e cartões, as Configurações com interruptores e volume, os botões do canto com os símbolos e as teclas novas (Tab é o mapa grande, a mochila vai para as aspas ou o I, as setas andam e o M não é mais o mudo).
A Parte 17 é uma amostra de pixel art que está fora do jogo e espera a sua aprovação. As Partes 15 e 16 estão publicadas em https://jogo-rpg-six.vercel.app (`8e6b9da` no `main`).

Páginas do grupo:
- Parte 15: https://claude.ai/artifact/WqEqQxZB5j4fEBKHsN3zPh
- Parte 16: https://claude.ai/artifact/4rgrojuvEsDy3FAVSJE6QN
- Parte 17: https://claude.ai/artifact/YCWbMLJ49hpJ8aH96BCZL4

As páginas são privadas; para mostrar ao grupo, use o botão Share de cada uma.

## 2. Onde o projeto está

| Etapa ou parte | Situação |
|---|---|
| Etapas 1 a 9, Fase 4.5, visual novo, Reino e Mapa em camadas | ✔ |
| Partes 0 a 14 (até o celular) | ✔ publicadas |
| Parte 15 (Administração) | ✔ programada e publicada (`8e6b9da`); **falta rodar o SQL 006** (Claude do chat) |
| Parte 16 (telas e teclas) | ✔ publicada (`8e6b9da`) |
| Parte 17 (amostra de pixel art) | ✔ feita, fora do jogo, esperando a sua aprovação |
| Fase 5 (testes, protótipos, DOC-006) | protótipos refeitos com as telas novas |
| Fase 6 (entrega, 03/12) | falta |

## 3. O que mudou

**Parte 15: a Administração**
- [006_administracao.sql](../programacao/supabase/006_administracao.sql) é o banco da Administração, e **ainda não foi rodado**. Ele traz:
  - os papéis (dono e ADM, com título);
  - o registro, que ninguém apaga;
  - as punições e as versões do balanceamento;
  - as criações e o armazenamento;
  - o ranking com o título e sem as contas punidas.
  - No fim, a seção 10 põe a TesteA como dona com o apelido Pitufo, e Lucas e Uener como ADMs, com os títulos. A seção procura as contas pelo apelido, então nenhum e-mail fica no arquivo.
- [EscolherModo.jsx](../programacao/src/telas/acesso/EscolherModo.jsx) é a tela "Como entrar" (só a equipe vê), com o pedido do código de 6 dígitos quando ele está ligado.
- A pasta [administracao/](../programacao/src/telas/administracao/) tem as 8 abas. Ela é carregada à parte, então quem não é da equipe nunca baixa esse código. Inclui o [SegundoFator.jsx](../programacao/src/telas/administracao/SegundoFator.jsx), que liga e desliga o código de 6 dígitos na aba Equipe.
- Regras com testes:
  - [administracao.js](../programacao/src/regras/administracao.js): quem pode o quê, o título, a punição e a correção com antes → depois;
  - [balanceamentoPublicado.js](../programacao/src/regras/balanceamentoPublicado.js) e [metasDoBalanceamento.js](../programacao/src/regras/metasDoBalanceamento.js): os números publicados e as metas do simulador;
  - [criacoes.js](../programacao/src/regras/criacoes.js): os itens aprovados que entram no catálogo e no Mercado.
- Modo dev: é uma cópia do progresso. O save guarda o progresso de verdade, e as partidas do modo dev não vão para o ranking.
- Sem endereço para a Administração: [main.jsx](../programacao/src/main.jsx) e [vercel.json](../programacao/vercel.json) mandam todo caminho para a Tela inicial.
- O Ateliê Pixel RPG está embutido em `public/atelie/` e abre dentro da aba Criação.
- Ferramentas novas: `npm run pendencias` (gera os arquivos em `mensagens-claude/pendencias/`) e `npm run conferir:equipe` (confere os papéis e os títulos).

**Parte 16: telas e teclas**
- Teclas da partida:
  - Tab abre o mapa grande, com zoom e arrastar ([zoomDoMapa.js](../programacao/src/regras/zoomDoMapa.js));
  - a mochila abre com as aspas ou com o I;
  - as setas também andam;
  - o mudo virou o botão "Som" do HUD.
- [Ranking.jsx](../programacao/src/telas/reino/Ranking.jsx): o pódio e as Conquistas em cartões com a data. A data vem do campo novo `datasDasConquistas`, que entra pelo `normalizarProgresso`; o formato do save não mudou.
- [Configuracoes.jsx](../programacao/src/janelas/Configuracoes.jsx): as opções em grupos, com interruptores e o volume da música e dos efeitos.
- Os botões do canto ganharam a coroa e a engrenagem desenhadas.

**Parte 17:** a pasta [arte-amostra/](../documentacao/arte-amostra/README.md) tem:
- os blocos, as árvores, as pedras, os arbustos, o tronco e a ponte, cada um em PNG e no `.atelie.json`;
- a cena de prova em 1366 × 768.

**Documentação:**
- o [diagrama de casos de uso](../documentacao/diagramas/02_Diagrama_Casos_de_Uso.png), com os atores Administrador e Dono e os UC48 a UC56;
- os casos de uso, as histórias HU48 a HU54, os RF63 a RF68, o RNF16 (segurança) e a matriz;
- o Conceito: a seção 23 "Administração" (nova), a 21.13 e a tabela das teclas, com o PDF de 28 páginas;
- a Arquitetura, o Guia de Interface (7d), os roteiros manuais AD-01 a AD-09 e TN-01 a TN-06, e o CLAUDE.md.

## 4. Testes rodados

| Teste | Resultado |
|---|---|
| Unitários (Vitest) | 1.121 de 1.121 |
| Lint e build | ok (o Ateliê já montado ficou fora do lint) |
| Floresta | 109 de 109 (o passo 10 agora usa um aliado de pé: caído não volta, de propósito) |
| Reino | 86 de 86 |
| Paredes | 12 de 12 |
| Botões | 54 de 54 (a Administração fica fora: o convidado volta ao Reino) |
| Camadas | 34 de 34 |
| Arte | 39 de 39 |
| Som | 30 de 30 (o mudo pelas Configurações) |
| Celular, no computador | 197 de 197, depois de três ajustes: o botão Mapa abre o mapa grande; em 640 × 360, o "?", o Salão e a Mochila da Preparação mudaram de lugar no toque; e o que fica fora da janela do mapa por causa do zoom não conta como cortado |
| Arena (`testar:navegador`) | **184 de 191**: as mesmas 7 falhas da Parte 14 (ver a seção 8) |
| Contas | 52 de 52 no computador e 54 de 54 no site. O roteiro passou a aceitar o pódio: com até 3 jogadores não há tabela, e a própria conta tem o selo "você" |
| Celular, no site | 168 de 168 |
| Site como convidado | 11 de 11 |
| Configuração (Supabase e Vercel) | ok, e o site está com o último `main` |
| Protótipos | 60 prints no tema claro, 60 no escuro e 60 no celular, nada cortado |
| A Administração com o banco | **não testada**: o SQL 006 ainda não foi rodado. As abas Balanceamento e Criação, que não dependem do banco, foram conferidas nos prints |

## 5. Teste para o Pablo

**Antes:** o Claude do chat roda o SQL 006. Sem ele, ninguém vê nada da equipe.

**Entrar como dev**
1. Abra https://jogo-rpg-six.vercel.app e entre com a sua conta (a antiga TesteA, que agora é o Pitufo).
2. Depois da senha aparece "Como entrar":
   - **Jogar normalmente:** o jogo de todo mundo;
   - **Entrar como dev:** no alto aparece o selo "MODO DEV · teste", e o Reino ganha o botão "⚙ Administração".
3. Para trocar sem sair, vá em Configurações → Jogo → "Modo dev". Ao desligar, tudo o que você fez no modo dev some, e volta o seu progresso de verdade.

**O que conferir em cada aba da Administração**
- **Painel:** os números e o gráfico de barras das partidas por dia.
- **Jogadores:**
  - busque "TesteC";
  - corrija o ouro: sem motivo, o botão fica apagado; com motivo, aparece o antes → depois;
  - suspenda por 1 dia e tente entrar com a TesteC: ela vê o motivo e o prazo;
  - desfaça a suspensão.
- **Equipe:**
  - mude o título de um ADM: o novo título aparece no ranking, com a marca ADM;
  - o registro mostra tudo o que você fez;
  - aqui também fica "Ligar o código de 6 dígitos" (é opcional).
- **Balanceamento:**
  - mude um número e veja as metas ficarem verdes ou vermelhas;
  - publique e abra o jogo em outra aba: o número novo vale lá;
  - volte para a versão anterior.
- **Criação:**
  - desenhe no Ateliê, baixe o PNG e crie um item com o efeito "curar vida".
- **Pendências:**
  - aprove o item: ele aparece no Mercado;
  - "Mandar para o Claude" deixa a criação pronta para o `npm run pendencias`.
- **Imagens e sons:** o que foi enviado aparece aqui.
- **Testes:** marque a TesteC como conta de teste (ela sai do ranking), dê ouro a ela e use "Zerar o ranking de teste".

**Teclas novas** (numa partida na Floresta)
- **Tab:** abre o mapa grande, centrado em você. A roda do mouse e os botões + e − dão zoom, e dá para arrastar. Tab fecha, e o jogo não pausa.
- **Aspas (a tecla em cima do Tab) ou I:** abrem a mochila.
- **Setas:** andam como o W A S D.
- **M:** não faz mais nada. O mudo fica no botão "🔊 Som" do HUD e nas Configurações.

**Telas novas**
- **Salão da Glória:** pódio com os 3 primeiros ("lugar vago" quando falta gente) e a sua linha destacada. As Conquistas aparecem em cartões, com a data das que você já concluiu.
- **Configurações:** grupos Som, Tela, Jogo e Conta, com interruptores e o volume deslizante.

## 6. Decisões tomadas por conta própria

- **O código de 6 dígitos fica na aba Equipe.** Assim ele fica dentro do código que só a equipe baixa. Na tela "Como entrar", ele é pedido quando está ligado.
- **"Criar conta de teste" é feito pelo cadastro normal.** Criar conta pelo navegador exigiria a chave secreta, que nunca vai para o jogo. A aba Testes explica o passo a passo (o mesmo e-mail com "+teste" funciona) e marca a conta como de teste.
- **Aprovar um mob, um NPC ou um som ainda pede programação.** O jogo não tem como montar sozinho um mob novo com comportamento. Item e equipamento com efeito da lista entram direto.
- **O Ateliê ficou embutido inteiro**, numa cópia montada em `public/atelie/`, sem nenhuma biblioteca nova. O PNG baixado do Ateliê vai no campo da imagem; os dois não conversam direto.

## 7. Pendências

**Comigo:** nada, até o SQL 006 rodar. Depois dele: rodar o `npm run conferir:equipe` (pede as senhas abaixo) e testar a Administração de verdade (as abas que usam o banco só foram conferidas com a mensagem de "falta o SQL 006").

**Com o Claude do chat:** rodar o `programacao/supabase/006_administracao.sql` (passo J do [Supabase_passo_a_passo.md](../documentacao/Supabase_passo_a_passo.md)). Depois, eu rodo o `npm run conferir:equipe`.

**Com você, Pablo:**
1. Para eu conferir as contas do Lucas e do Uener, ponha estas variáveis no `programacao/.env.local` (o arquivo nunca vai para o GitHub):
   - `EQUIPE_LUCAS_EMAIL` e `EQUIPE_LUCAS_SENHA`;
   - `EQUIPE_UENER_EMAIL` e `EQUIPE_UENER_SENHA`;
   - `EQUIPE_DONO_EMAIL` e `EQUIPE_DONO_SENHA`, porque o e-mail da antiga TesteA não está mais no arquivo.
2. Para o `npm run pendencias`, ponha `ADM_EMAIL` e `ADM_SENHA`, de uma conta da equipe.
3. Diga se aprova o estilo da amostra de pixel art.

**Com o grupo:** o Lucas e o Uener entram com as próprias contas, escolhem "Entrar como dev" e testam a Administração.

## 8. Problemas conhecidos e riscos

- **Sem o SQL 006**, as abas da Administração que usam o banco dizem "A Administração ainda não está no banco: falta rodar o supabase/006_administracao.sql". O jogo comum não muda.
- **A arena (`testar:navegador`) dá 184 de 191**: são as mesmas 7 falhas da Parte 14, que também aparecem no `main` antigo. O Edge fica lento no roteiro longo (cai para uns 14 FPS), e as conferências de tempo falham. Não é das Partes 15 e 16.
- **O código de 6 dígitos não foi testado com um app autenticador de verdade**, porque não dá para ler o QR daqui. Ele usa o próprio cadastro do Supabase.

## 9. Perguntas

1. **O estilo da amostra de pixel art serve?** Se servir, eu sigo com os mobs, os NPCs, a Floresta inteira e os ícones do mesmo jeito.
2. **O código de 6 dígitos deve ser obrigatório para o dono?** Hoje ele é opcional para todos, como a mensagem pediu.
3. **Quando aprovar um mob ou um NPC na Pendência, pode ficar como "Mandar para o Claude"?** Ou você quer que eu faça os mobs aprovados entrarem sozinhos, com um comportamento de uma lista pronta (como o do lobo ou o do goblin)?

## 10. Próximo passo

Rodar o `conferir:equipe` depois do SQL 006 e esperar a próxima mensagem (Fase 6: a entrega em 03/12).

**Commits:** `cc35928`, `bf3e834`, `db2fc92` (Parte 15); `915fe5d`, `8475e45` (Parte 16); `bc79a67` (Parte 17); `3b0dc25` (documentação e o código de 6 dígitos); `602fdbe` (roteiros e o toque em 640 × 360); `b6e4acc` (protótipos); `8e6b9da` (merge no `main`).

## 11. Para o grupo (Uener e Lucas)

**O jogo agora tem uma área da equipe.** O Pablo é o dono, e vocês dois são ADMs com título:
- Lucas, "Little B";
- Uener, "Linguiçaiolo".

Isso vale assim que o banco for atualizado (o Claude do chat faz isso).

**Como entrar:** ao entrar com a conta de vocês, o jogo pergunta "Jogar normalmente" ou "Entrar como dev".
- **Jogar normalmente:** o jogo de todo mundo, que conta para o ranking.
- **Entrar como dev:** liga as ferramentas de teste (velocidade, teletransporte, subir nível, ouro) e o botão "Administração". Tudo o que vocês fizerem nesse modo é só um teste: some quando o modo é desligado e não vai para o ranking.

**O que a Administração tem:**
- os números do jogo;
- a busca de jogadores, para corrigir dados ou suspender uma conta;
- os números do balanceamento, que dá para mudar e publicar, vendo na hora se as metas continuam valendo;
- o Ateliê, para desenhar um item novo e mandar para aprovação.

**Outras mudanças no jogo:**
- O Salão da Glória ganhou um pódio.
- As Configurações ficaram em grupos, com botões de ligar e desligar.
- Tab abre o mapa grande, a mochila vai para a tecla das aspas (ou o I), as setas andam e o M não é mais o mudo.
- Saiu uma amostra de pixel art da Floresta, no estilo dos personagens do Pablo. O Pablo decide se aprova antes de qualquer coisa entrar no jogo.

**O que vocês precisam fazer:** depois de o banco ser atualizado, entrar com a conta de vocês, escolher "Entrar como dev" e testar a Administração.
