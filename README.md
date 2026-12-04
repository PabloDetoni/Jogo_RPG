# Fractum

**Fractum** é um jogo de aventura feito pela equipe (Pablo, Uener e Lucas) para as disciplinas de Análise e Projeto de Sistemas e de Desenvolvimento Web 2 da UTFPR Campo Mourão. O objetivo é montar um grupo de heróis, explorar a Floresta, vencer os monstros e o chefe Ogro e voltar ao Reino mais forte. São 5 classes (Guerreiro, Mago, Tanque, Sacerdote e Arqueiro); no Reino ficam o Mercado, a Forja, a Guilda, as Árvores de habilidade e o Salão da Glória (o ranking). O que o deixa especial: o dia e a noite (o tema claro e o escuro), a partida online com amigos, a justa para 2 jogadores, os minijogos e uma área de Administração para a equipe.

**Um RPG de fantasia em pixel art, visto de cima, para jogar no navegador do computador, do celular ou do tablet (deitados).** Você monta um grupo de até 5 heróis (Guerreiro, Mago, Tanque, Sacerdote e Arqueiro), controla o Líder, explora a Floresta (o mesmo formato do mapa do mundo: do pé das montanhas até o mar, em mundo aberto, com rios, pontes e penhascos), derrota monstros e o chefe Ogro e volta ao Reino com o ouro para comprar, forjar e evoluir o grupo. No Planalto, um **duelo para 2 jogadores** no mesmo teclado ou celular.

**▶ Jogar agora: [jogo-rpg-six.vercel.app](https://jogo-rpg-six.vercel.app)** (computador com teclado e mouse, ou celular e tablet deitados, com o toque; dá para instalar como app)

| A Tela inicial (de noite, no tema escuro) | A partida na Floresta |
|---|---|
| ![A Tela inicial em pixel art: os 5 heróis em volta da fogueira, o Reino ao longe e o céu estrelado](documentacao/prototipos/escuro/UC10_tela_inicial.png) | ![A partida: o grupo de 5 heróis em pixel art lutando com a matilha do Lobo Alfa na Floresta](documentacao/prototipos/UC32_partida_com_mobs.png) |
| **O Reino** | **O mapa grande da Floresta (Tab)** |
| ![O Reino com a Guilda, o Mercado, a Forja, a Mochila, as Árvores e o botão Jogar](documentacao/prototipos/UC26_reino.png) | ![O mapa grande em papel: o formato da Floresta, as montanhas, o mar e o que o grupo já descobriu](documentacao/prototipos/UC31_mapa_grande.png) |
| **A Caravana com o cocheiro** | **A justa para 2 jogadores** |
| ![A Caravana: o cocheiro Seu Tobias e o mapa das paradas, com cadeado nas que o grupo ainda não conhece](documentacao/prototipos/UC44_caravana.png) | ![A justa 8-bit no Planalto: os dois cavaleiros em cima e as pistas do ritmo de cada jogador embaixo](documentacao/prototipos/UC57_justa.png) |

## Como jogar

- **Convidado ou conta:** na Tela inicial, clique em *Iniciar jogo*. Como convidado, o progresso fica só neste navegador. Com conta (e-mail, senha e apelido, com confirmação do e-mail), o progresso fica salvo no servidor e você aparece no ranking (Salão da Glória). A conta criada por um convidado leva o progresso dele.
- **O ciclo:** Reino → *Jogar* → Mapa → Floresta → Caravana (onde começar) → Preparação (Líder e mochila) → partida → Resumo (ouro, XP, itens) → Reino.

| Tecla | O que faz |
|---|---|
| W A S D ou as setas | Andar |
| Mouse e clique | Mirar e atacar (o Arqueiro segura o clique para puxar o arco) |
| Espaço | Esquivar (só o Líder) |
| 1, 2, 3 | Habilidades |
| E | Pegar o item do chão; na mochila, usar no Líder (R: no aliado que mais precisa) |
| Tab | Abrir o mapa grande, com zoom e arrastar (o jogo não pausa) |
| ' (aspas, em cima do Tab) ou I | Abrir a mochila (o jogo não pausa) |
| Q | Voltar ao Reino (15 s fora de combate) |
| F | Fugir (5 s, mesmo em combate, pagando parte do ouro) |
| Esc | Fechar a janela; na partida, pausar |

O som liga e desliga no botão **Som** do HUD e nas Configurações; o tema claro é o dia e o escuro, a noite. No celular, o joystick aparece onde o polegar encosta e o ataque mira sozinho no inimigo mais perto.

**A justa para 2 jogadores** (o estandarte no Planalto, no Mapa): dois cavaleiros, um em cada ponta da arena. A cada rodada as notas caem no ritmo e cada acerto na linha soma força. O Jogador 1 usa as pistas **W A S D**, **E** para atacar e **R** para defender; o Jogador 2, as **setas**, **N** para atacar e **M** para defender (também valem o **.** (ponto) para atacar e a tecla depois dele para defender, **;** no teclado brasileiro e **/** no americano, o Ctrl e o Shift da direita e o 1 e o 2 do teclado numérico). Vale a última escolha, que fica escondida até o choque: ataque contra ataque, os dois levam a força do outro; defesa contra defesa, nada; ataque contra defesa, o ataque mais forte quebra a defesa. No celular, a tela se divide em duas metades, cada uma com as 4 pistas e os botões Atacar e Defender.

A Tela inicial tem o *Como jogar* completo, e toda tela tem um **?** que explica o que fazer nela.

## Equipe e disciplinas

- **Equipe e o papel de cada um:**
  - **Pablo Detoni:** a programação, com o Claude (Claude Code), e a arte dos personagens, do Reino e do Mapa.
  - **Uener Peres:** a documentação, o resumo e o projeto com o Supabase.
  - **Lucas Garcia:** a automação com IA e o fluxo do Ateliê (o editor de pixel art usado na Administração).
- **Disciplinas:** Análise e Projeto de Sistemas (TI23L) e Desenvolvimento Web 2.
- **UTFPR**, câmpus Campo Mourão, 2026.

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Interface (telas, menus, HUD) | [React](https://react.dev) com [Vite](https://vite.dev) |
| A partida (o mapa, os heróis e os monstros) | [Phaser 4](https://phaser.io), desenhado no canvas |
| Contas, saves na nuvem e ranking | [Supabase](https://supabase.com) (Postgres com RLS) |
| Site publicado | [Vercel](https://vercel.com) |
| Música e efeitos | Web Audio API do navegador (feitos em código, sem arquivos) |
| Testes | [Vitest](https://vitest.dev) (regras do jogo) e roteiros que jogam num navegador escondido |

## Onde está cada entrega

| Entrega | Onde |
|---|---|
| Conceito do jogo (PDF) | [documentacao/ideias/01_Conceito_do_Jogo.pdf](documentacao/ideias/01_Conceito_do_Jogo.pdf) |
| Diagrama de casos de uso | [documentacao/diagramas/02_Diagrama_Casos_de_Uso.png](documentacao/diagramas/02_Diagrama_Casos_de_Uso.png) |
| Diagramas de atividades | [Acesso](documentacao/diagramas/03_Diagrama_Atividades_Acesso.png), [Partida](documentacao/diagramas/04_Diagrama_Atividades_Partida.png), [Guilda](documentacao/diagramas/05_Diagrama_Atividades_Guilda.png) e [Caravana](documentacao/diagramas/06_Diagrama_Atividades_Caravana.png) |
| Protótipos (todas as telas, tema claro e escuro) | [documentacao/prototipos/](documentacao/prototipos/README.md) |
| Requisitos funcionais e não funcionais | [documentacao/docAdicional/08_Requisitos.md](documentacao/docAdicional/08_Requisitos.md) |
| Descrição dos casos de uso | [documentacao/docAdicional/06_Descricao_dos_Casos_de_Uso.md](documentacao/docAdicional/06_Descricao_dos_Casos_de_Uso.md) |
| Histórias de usuário | [documentacao/docAdicional/07_Historias_de_Usuario.md](documentacao/docAdicional/07_Historias_de_Usuario.md) |
| Matriz de rastreabilidade | [documentacao/docAdicional/09_Matriz_de_Rastreabilidade.md](documentacao/docAdicional/09_Matriz_de_Rastreabilidade.md) |
| Toda a documentação (índice) | [documentacao/README.md](documentacao/README.md) |
| O que conferir antes de entregar | [documentacao/Lista_final_da_entrega.md](documentacao/Lista_final_da_entrega.md) |
| A especificação do professor, item por item | [documentacao/Especificacao_do_professor.md](documentacao/Especificacao_do_professor.md) |
| O código | [programacao/](programacao/) (como ele está organizado: [Arquitetura do código](documentacao/Arquitetura_do_Codigo.md)) |

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) **22.12 ou mais novo**.

```bash
cd programacao
npm install
npm run dev
```

Abra o endereço que aparecer (normalmente http://localhost:5173). Sem configurar nada, o jogo roda inteiro como convidado. Para as contas e o ranking, copie `programacao/.env.example` para `programacao/.env.local` e preencha com a URL e a chave **publicável** de um projeto do Supabase (o passo a passo, com os SQL, está em [documentacao/Supabase_passo_a_passo.md](documentacao/Supabase_passo_a_passo.md)):

```bash
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

O `.env.local` nunca vai para o GitHub, e a chave secreta do Supabase nunca entra no jogo.

## Variáveis de ambiente

O arquivo de exemplo é [programacao/.env.example](programacao/.env.example) (só os nomes, sem nenhuma credencial). Copie para `programacao/.env.local` e preencha:

| Variável | Para que serve |
|---|---|
| `VITE_SUPABASE_URL` | O endereço do projeto do Supabase (`https://<projeto>.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | A chave **publicável** do Supabase (`sb_publishable_...`); a segurança vem das políticas RLS do banco |
| `ENDERECO_DA_VERCEL` (opcional) | Para o `npm run conferir:configuracao` |
| `TESTE_CONTA_*` (opcional) | Contas de teste dos roteiros automáticos; nunca vão para o jogo nem para a Vercel |

Na Vercel, as duas primeiras vão em *Settings → Environment Variables*. A chave secreta (service_role) **nunca** entra no jogo nem no repositório.

## Preparar o Supabase

1. Crie um projeto no [Supabase](https://supabase.com) e copie a URL e a chave publicável para o `.env.local`.
2. No painel do projeto, abra **SQL Editor → New query**, cole cada arquivo de [programacao/supabase/](programacao/supabase/) **inteiro** e clique em **Run**, **nesta ordem** (não existe um 003):

| Arquivo | O que prepara |
|---|---|
| `001_contas.sql` | Perfis (apelido único), saves, sessão única, partidas, ranking e as políticas RLS |
| `002_hora_do_servidor.sql` | A hora do servidor (as rodadas diárias dos minijogos) |
| `004_apelido_de_conta_nao_confirmada.sql` | Libera o apelido de uma conta que nunca confirmou o e-mail |
| `005_contas_de_teste_fora_do_ranking.sql` | As contas de teste fora do ranking público |
| `006_administracao.sql` | Os papéis da equipe (dono e ADM), o registro e as funções da Administração |
| `007_biblioteca_da_administracao.sql` | A biblioteca de imagens e sons da Administração |
| `008_mobs_e_npcs_criados.sql` | Os mobs e NPCs criados pela equipe |
| `009_painel_adm.sql` | O Painel da Administração (compras e dados das partidas) |
| `010_banco_de_ideias.sql` | O Banco de Ideias da equipe |
| `011_build_do_ranking.sql` | O "Ver a build" do 1º de cada classe no Salão da Glória |
| `012_recordes.sql` | **O recorde de cada jogador** (tabela `recordes` com RLS, `registrar_recorde` e o ranking dos recordes) |

3. Em **Authentication → URL Configuration**, ponha o endereço do site (e `http://localhost:5173` para o desenvolvimento) nas URLs de redirecionamento, para os links de confirmação e de senha nova.

O passo a passo com imagens está em [documentacao/Supabase_passo_a_passo.md](documentacao/Supabase_passo_a_passo.md).

## Requisitos de DW2: onde está cada um

| Requisito | Onde está | Onde usar no site |
|---|---|---|
| React e componentes | Telas em [programacao/src/telas/](programacao/src/telas/), componentes comuns em [programacao/src/componentes/](programacao/src/componentes/); a partida em Phaser fica em [programacao/src/jogo/](programacao/src/jogo/) | Todo o site: cada tela é um componente (Tela inicial → Iniciar jogo → Reino → Mercado) |
| Rotas (React Router) | [rotas/roteador.jsx](programacao/src/rotas/roteador.jsx) e [rotas/JogoComRotas.jsx](programacao/src/rotas/JogoComRotas.jsx); a regra de cada endereço em [regras/rotasDoJogo.js](programacao/src/regras/rotasDoJogo.js): `/`, `/entrar`, `/cadastro`, `/ranking` (público), `/reino`, `/jogar`, `/conta` (protegida) e `/dev` (a Administração) | Clicar e ver o endereço mudar sem recarregar; digitar `/ranking`, `/conta` e `/reino`; o Voltar do navegador |
| Página de não encontrado | [rotas/PaginaNaoEncontrada.jsx](programacao/src/rotas/PaginaNaoEncontrada.jsx) (qualquer outro endereço) | Digitar `/castelo-secreto` → "Página não encontrada" com o botão para o início |
| Cadastro, login e logout (Supabase Auth) | [telas/acesso/CriarConta.jsx](programacao/src/telas/acesso/CriarConta.jsx), [Login.jsx](programacao/src/telas/acesso/Login.jsx), o Sair em [/conta](programacao/src/telas/conta/MinhaConta.jsx) e nas Configurações; o fluxo em [conta/fluxo.js](programacao/src/conta/fluxo.js) | Iniciar jogo → Criar conta / Entrar; F5 continua logado; `/conta` → Sair |
| Context API (sessão e pontuação pendente) | [conta/AuthContext.jsx](programacao/src/conta/AuthContext.jsx) e o hook em [conta/autenticacao.js](programacao/src/conta/autenticacao.js); usados no Resumo, no Salão, em `/conta` e na Administração | `/conta` mostra o apelido e o recorde da sessão; o aviso "Pontuação registrada!" depois do login |
| Pontuação pendente (só na memória) | O Resumo do convidado ([telas/partida/Resumo.jsx](programacao/src/telas/partida/Resumo.jsx)) guarda no AuthContext; ao entrar, ela é registrada | Jogar como convidado → **Q** (voltar) → Resumo → **Entrar** → depois do login, "Pontuação registrada!" |
| Formulários com Zod | Os esquemas em [conta/esquemas.js](programacao/src/conta/esquemas.js) (com testes); a mensagem embaixo de cada campo em [componentes/Campo.jsx](programacao/src/componentes/Campo.jsx) | Iniciar jogo → Criar conta → enviar vazio (ou e-mail errado, senha curta, senhas diferentes): a mensagem embaixo de cada campo |
| Módulo de serviço (todas as chamadas ao Supabase) | [conta/servico.js](programacao/src/conta/servico.js) (o cliente nasce só em [conta/cliente.js](programacao/src/conta/cliente.js)) | Mostrar o arquivo `servico.js` no GitHub (nenhuma tela chama o Supabase direto) |
| Recorde e ranking no banco | [supabase/012_recordes.sql](programacao/supabase/012_recordes.sql) e a regra pura [regras/recorde.js](programacao/src/regras/recorde.js) (com testes) | `/conta` (o recorde); Resumo: "Novo recorde!" ou "Seu recorde continua X"; `/ranking` em ordem; F5 ou outro navegador mantém |
| Políticas RLS | Em cada arquivo de [programacao/supabase/](programacao/supabase/); os recordes: leitura pública, gravação só da própria linha, sem delete e um gatilho que não deixa o recorde descer | O arquivo `012_recordes.sql` no GitHub (as `create policy`); a tela Table Editor → recordes no Supabase |
| Roteiro da demonstração | [documentacao/roteiro-da-demonstracao-dw2.md](documentacao/roteiro-da-demonstracao-dw2.md) | Seguir o arquivo, passo a passo |

## Colinha da apresentação

Site: https://jogo-rpg-six.vercel.app · cada linha diz **onde mostrar**.

**APS**
- Tela inicial (nome, como jogar, iniciar, ranking): `/`, a fogueira.
- Gameplay, pontuação e estados: Iniciar jogo → Jogar → Floresta → Caravana → Começar partida; o HUD; **Esc** pausa; o Resumo mostra Vitória ou Derrota.
- Reiniciar sem recarregar: Resumo → **Jogar novamente**.
- Dificuldade (extra): a **Caravana** ("Escolha onde começar": Muito fácil, Fácil, Média, Difícil, Chefe).
- Som com mudo, conquistas, tema claro/escuro, multiplayer local (extras): botão **Som**; Salão da Glória → Conquistas; Configurações → Tema; Mapa → arena → **Justa**.
- Celular: abrir o site no celular deitado (joystick e botões de toque).
- Casos de uso (include/extend), protótipos e histórias: `documentacao/diagramas/`, `documentacao/prototipos/`, o Trello.

**DW2**
- Rotas e 404: digitar `/ranking`, `/conta` e `/castelo-secreto`.
- Auth: Criar conta / Entrar; F5 continua logado; `/conta` → Sair.
- Zod: Iniciar jogo → Criar conta → enviar vazio.
- Context e pontuação pendente: convidado → **Q** → Resumo → Entrar → "Pontuação registrada!".
- Recorde e ranking: `/conta` e o Resumo ("Novo recorde!" / "Seu recorde continua"); `/ranking`.
- RLS e chave publicável: `programacao/supabase/012_recordes.sql` e o `.env.example` (sem a chave secreta).

## Testes

Dentro de `programacao/`:

```bash
npm test             # as regras do jogo (Vitest)
npm run lint         # o padrão do código
npm run build        # monta o site
npm run testar:floresta   # um dos roteiros que jogam sozinhos num Edge escondido
```

Os outros roteiros (`testar:rotas:jogo` (as rotas de DW2), `testar:navegador`, `testar:reino`, `testar:camadas`, `testar:botoes`, `testar:som`, `testar:arte`, `testar:paredes`) estão no [package.json](programacao/package.json), e o registro de cada rodada fica em [testes/Registro.md](testes/Registro.md).
