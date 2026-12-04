# Para o Claude Code: Parte 70, os requisitos de DW2 (URGENTE, 03/12 22h55)

**Modelo:** Opus 5.5, esforço **alto**. **Pare a 69.2 e a 69.3 e faça esta parte AGORA.** Depois volte para a 69.

O Pablo recebeu a **rubrica de Desenvolvimento Web 2** (100 pontos), que vale junto com a de APS. Ela está em
`documentacao/especificacao/avaliacao-dw2-4bimestre.md`. Leia inteira. O jogo já atende boa parte, mas **faltam itens que tiram muitos
pontos**. A entrega é às 23h59 e a **demonstração é amanhã pelo site**: suba cada item assim que estiver testado. O que passar da
meia-noite ainda conta na demonstração. Nunca deixe o `main` quebrado.

Na ordem do que mais pesa e é mais rápido:

## 70.1. Zod nos formulários (critério de 10 pontos; rápido)
- Instale o **`zod`** e declare os esquemas de **cadastro** (e-mail, senha com 8+ caracteres, apelido de 3 a 16 caracteres com letras,
  números ou _, e a confirmação da senha) e de **login** (e-mail e senha), num módulo próprio (`src/conta/esquemas.js`).
- Os formulários usam **campos controlados** e validam com Zod **antes do envio**, mostrando a mensagem **embaixo de cada campo**, em
  português e fácil de entender. O formulário de "Esqueci minha senha" também.
- Testes unitários dos esquemas.

## 70.2. Rotas principais com React Router e a página 404 (critério de 10 pontos)
Hoje só a área `/dev` tem rotas, e o resto do jogo troca de tela pelo estado. A rubrica pede **React Router nas áreas principais** e
uma **página de "não encontrado"**:
- `/` é a tela inicial (o menu);
- `/entrar` é o login;
- `/cadastro` é o cadastro;
- `/ranking` é o Salão da Glória, **público, sem login**;
- `/reino` é o Reino, `/jogar` vai para o mapa, a preparação e a partida;
- `/conta` é a **área protegida simples**: mostra o apelido, o recorde, a sessão ativa e o botão **Sair (logout)**; quem não está logado vai para
  `/entrar`;
- `/dev` continua como está;
- **`*` mostra uma página "Página não encontrada"** no estilo do jogo, com o botão "Voltar ao início". Ela não redireciona sozinha.

A navegação é **sem recarregar** (`<Link>` e `navigate`). O botão Voltar do navegador funciona. Ligue as rotas ao estado que já existe
do jeito mais simples e seguro: por exemplo, a rota escolhe a tela e trocar de tela chama `navigate`. **A partida em andamento não pode
reiniciar** ao trocar de rota. Confira o F5 em cada rota no site (o `vercel.json` já manda para o `index.html`).

## 70.3. Context API da autenticação e a pontuação pendente (critérios de 10 e 15 pontos)
- Crie um **`AuthContext`** (`src/conta/AuthContext.jsx`) com a sessão do Supabase, o usuário, o apelido, o `entrar`, o `sair` e o
  `cadastrar`. As telas que dependem da sessão (o cabeçalho, `/conta`, o Resumo da partida, o Salão e a Administração) leem dele. Ele
  **mantém a sessão ao recarregar** (`onAuthStateChange` e `getSession`).
- **A pontuação pendente:** quando alguém **joga sem conta** (convidado) e termina uma partida, o Resumo mostra "Entre ou crie uma conta para
  colocar esta pontuação no ranking", com os botões **Entrar** e **Criar conta**.
  - A pontuação fica **guardada só no contexto, na memória** (um `PontuacaoPendenteContext` ou um campo do `AuthContext`). **Nunca no
    localStorage.**
  - Quando o login ou o cadastro termina, o jogo **registra essa pontuação** na conta e mostra "Pontuação registrada!" (ou "Seu recorde
    continua sendo X").
  - Se a página recarregar no meio, a pendente se perde, e isso é o esperado pela rubrica.
  - O resto do progresso do convidado continua como hoje.

## 70.4. O recorde de cada jogador (critério de 20 pontos)
A rubrica pede que **a maior pontuação de cada jogador seja o recorde**: na primeira partida cria o registro, e depois só atualiza se a
nova pontuação for **maior**. Uma pontuação menor não substitui.
- Escreva o **`programacao/supabase/012_recordes.sql`**:
  - a tabela `public.recordes` (`conta` como chave, `pontuacao` e `atualizado_em`) com RLS: **leitura pública**; **insert e update só da
    própria linha** (`conta = auth.uid()`); sem delete;
  - uma função `registrar_recorde(p_pontuacao)` que cria ou atualiza só se for maior e devolve `{ novoRecorde, anterior, recorde }`;
  - uma visão ou consulta pública do ranking dos recordes (o apelido e a pontuação, sem e-mail, sem as contas de teste);
  - o preenchimento inicial com a maior pontuação de cada conta em `partidas`.

  **O Claude do chat roda o SQL**: avise no relatório. Até ele rodar, o jogo continua funcionando com o ranking atual.
- **As chamadas ao Supabase** ficam no **módulo de serviço** (`src/conta/servico.js` ou um `servicoRanking.js`), nunca nos
  componentes.
- No fim de cada partida com conta: registra a partida (como hoje) **e** chama `registrar_recorde`. O Resumo mostra
  "**Novo recorde!**" ou "Seu recorde: X".
- No Salão, a aba "Aventureiros mais experientes" (as melhores pontuações) mostra **o recorde de cada jogador**, ordenado do maior para o
  menor, com um por jogador.
- Testes: uma pontuação menor não muda o recorde e uma maior muda. Faça o roteiro no site com uma conta de teste.

## 70.5. README e `.env.example` (critério de 5 pontos)
- Confira se o `README.md` da raiz tem: a apresentação, **como instalar e rodar**, **as variáveis de ambiente**, **como preparar o
  Supabase** (a lista dos SQL de 001 a 012, na ordem, e onde rodar), o **endereço publicado** e uma seção **"Requisitos de DW2: onde está
  cada um"** (as rotas, o AuthContext, o Zod, o serviço e o RLS, com o caminho dos arquivos), que ajuda na demonstração.
- O `.env.example` só com nomes e valores de exemplo, **sem credenciais reais**.

## 70.6. Roteiro da demonstração
Escreva `documentacao/roteiro-da-demonstracao-dw2.md` com os **6 itens que o professor vai pedir** e o passo a passo exato de como
mostrar cada um no site:
1. as rotas e a URL inexistente;
2. jogar sem conta e precisar entrar para registrar;
3. o recorde salvo depois do F5 e em outro navegador;
4. o ranking ordenado;
5. uma pontuação menor não substitui e uma maior atualiza (diga como fazer isso rápido, com uma partida curta ou o modo dev);
6. as páginas que usam o AuthContext.

Relatório curto em `mensagens-claude/2026-12-04-relatorio-parte-70.md`.
