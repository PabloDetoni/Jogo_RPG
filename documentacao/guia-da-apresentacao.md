# Fractum: guia da apresentação (04/12/2026)

Para o Pablo, o Uener e o Lucas. O que o professor vai olhar em **APS** e em **DW2**, **onde mostrar** cada coisa e **como explicar**
com palavras simples. Leia junto com o passo a passo `documentacao/roteiro-da-demonstracao-dw2.md`.

**Links para deixar abertos:**
- o site: https://jogo-rpg-six.vercel.app
- o GitHub: https://github.com/PabloDetoni/Jogo_RPG
- o Trello: https://trello.com/b/PwxNdgvK/jogo-rpg-scrum

**Sugestão de quem fala o quê:**
- **Pablo:** o jogo, a programação, as rotas, o Context, o Zod e a demonstração;
- **Uener:** a documentação (Conceito, diagramas, histórias e requisitos) e o Supabase (tabelas, RLS e recorde);
- **Lucas:** a criação de conteúdo com IA, o Ateliê, a Administração e as artes.

Cada um vale 10 pontos individuais em DW2: **cada um precisa conseguir explicar a sua parte**.

---

## Parte 1: APS (Análise e Projeto de Sistemas)

### 1.1 As funcionalidades mínimas, e onde mostrar

| O que o professor pede | Onde está no Fractum | Como explicar |
|---|---|---|
| Tela inicial com nome, instruções, "Iniciar jogo" e "Ranking" | A tela da fogueira (`/`): o nome, o **Como jogar**, o **Iniciar jogo** e o **Salão da Glória** | "É a primeira tela. Explica o jogo, deixa começar e mostra o ranking sem precisar de conta." |
| Gameplay completo | A **partida na Floresta**: o grupo de 5 heróis, o Líder que você controla, os aliados com IA, os monstros, os chefes e os itens | "Você controla o Líder com WASD e o mouse; os outros lutam sozinhos. O objetivo é explorar, derrotar monstros e voltar com ouro." |
| Pontuação (pontos, vidas, tempo) | O **HUD**: o tempo, os pontos, o ouro e a vida e a mana de cada herói | "A pontuação vem dos monstros, das regiões descobertas e do tempo em combate, e no fim desconta a taxa." |
| Estados: jogando, pausa, vitória e derrota | O jogo rodando; o **Esc** pausa; o fim tem **Grande Vitória, Vitória, Retorno forçado e Derrota** | "Esc pausa fora de combate. O resultado depende de como você volta: sem ninguém cair é Grande Vitória; se todos caem, é Derrota." |
| Persistência e ranking | O save local e na nuvem; o **Salão da Glória** com 6 rankings e o histórico em **Minhas partidas** | "O progresso fica salvo no navegador e, com conta, no banco. O ranking é público." |
| Feedback ao usuário | Os números de dano, os avisos de "subiu de nível", "em combate" e "missão concluída", os sons e o Resumo da partida | "Tudo o que acontece aparece na tela: dano, nível, ouro e mensagens." |
| Reinício sem recarregar | No Resumo: **Jogar novamente** e **Voltar ao Reino** | "Não precisa dar F5 para jogar de novo." |
| Responsividade (computador e celular) | Abrir no celular deitado: o **joystick**, os botões de toque e as listas que rolam com o dedo | "Funciona no computador e no celular. No celular aparecem os controles de toque." |

### 1.2 Os 5 extras (todos feitos, e valem ponto)

| Extra | Onde mostrar |
|---|---|
| **Níveis de dificuldade** | As regiões fácil, média e difícil da Floresta e a **Caravana**, que leva direto para regiões mais difíceis |
| **Som com mudo** | A música de cada tela, os efeitos e o botão **Som** (e as Configurações) |
| **Conquistas** | Salão da Glória → **Conquistas** |
| **Multiplayer local** | No Mapa → a **arena** → a **Justa** para 2 no mesmo teclado (J1: WASD, E e R; J2: setas, N e M) ou no mesmo celular |
| **Modo escuro e temas** | Configurações → **Tema claro ou escuro**: o claro é **dia** e o escuro é **noite**, com outras imagens de verdade |

Bônus que vale citar: a **partida online** (até 3 jogadores), a **Administração** da equipe e o **Ateliê** de pixel art.

### 1.3 Os requisitos de projeto

| O que o professor pede | Onde está | Como explicar |
|---|---|---|
| **Diagrama de Casos de Uso com include e extend** | `documentacao/diagramas/` (PNG e PlantUML) | "**Include** é o que acontece **sempre** junto. *UC26 Iniciar partida* inclui *UC27 Selecionar bioma* e *UC29 Selecionar Líder*, e *UC41 Encerrar partida* inclui *UC42 Visualizar resumo* e *UC09 Salvar progresso*. **Extend** é o que acontece **só às vezes**. *UC44 Viajar de Caravana* estende *UC26 Iniciar partida*, só se o jogador escolher; *UC03 Transferir progresso do convidado* estende *UC02 Cadastrar conta*, só se ele jogou antes como convidado; *UC05 Notificar conta em uso* estende *UC04 Autenticar-se*." Mostre esses exemplos no diagrama `02_Diagrama_Casos_de_Uso.png`. |
| **Protótipos de tela** | `documentacao/prototipos/` (claro, escuro e celular) | "Os protótipos foram a base. As telas evoluíram para a arte final em pixel art, mantendo o fluxo e os botões." (Se ele perguntar das diferenças: a arte final veio depois, e os protótipos mostram o fluxo.) |
| **Histórias de usuário** | `documentacao/` (as histórias HU) e os **cartões do Trello** | "Cada caso de uso virou histórias no formato *Como jogador, quero... para...*. Os cartões do Trello têm as histórias." |
| **GitHub** | O repositório e os commits | "Todo o código e a documentação estão lá, com o histórico de cada parte." |
| **Trello com Scrum ou Kanban** | O quadro (ver 1.4) | "Usamos Scrum: backlog do produto, backlog da sprint, fazendo, em teste e pronto." |
| **Boas práticas de código** | Pastas separadas (`telas/`, `componentes/`, `regras/`, `conta/`, `jogo/` e `dados/`), **mais de 1.200 testes automáticos**, lint e regras puras testadas | "As regras do jogo ficam separadas da tela e têm teste. O que é número de balanceamento fica em `dados/`." |

### 1.4 O Trello (o quadro)

O quadro **"Jogo RPG – Scrum"** tem 5 listas, da esquerda para a direita:
1. **Backlog do Produto:** tudo o que o jogo pode ter (ideias e histórias que ainda não entraram).
2. **Backlog da Sprint (atual):** o que foi escolhido para esta sprint.
3. **Fazendo:** o que está em desenvolvimento.
4. **Em teste:** pronto no código, esperando o teste no site.
5. **Pronto:** testado e publicado.

Cada cartão tem um **código** (por exemplo MOBILE-01, ADM-01, MINI-02, VIS-03), a **história de usuário** na descrição, o **responsável** e comentários.
**Como explicar:** "A cada sprint a gente puxava cartões do backlog, movia para Fazendo, testava e passava para Pronto. Os cartões em
'Em teste' são os que ainda iam passar pelo teste visual."

---

## Parte 2: DW2 (Desenvolvimento Web 2), 100 pontos

Para cada critério: **onde está o código**, **o que mostrar no site** e **o que falar**.

### 2.1 React e integração com APS (10)
- **Código:** `programacao/src/telas/` (uma pasta por tela), `componentes/` (as peças reutilizadas, como os botões, as janelas e as placas) e `jogo/`
  (a camada do Phaser, para a partida).
- **Falar:** "A interface é toda em React, com componentes. As props passam os dados de uma tela para as peças dela. A partida usa o
  Phaser dentro do React, porque é um jogo em tempo real. As regras de APS foram mantidas."

**Local de uso:** o site inteiro: Tela inicial → Iniciar jogo → Reino → Mercado (cada tela e cada painel é um componente React).

### 2.2 Rotas e navegação (10)
- **Código:** `src/rotas/roteador.jsx`, `rotas/JogoComRotas.jsx`, `rotas/PaginaNaoEncontrada.jsx` e `regras/rotasDoJogo.js`.
- **As rotas:** `/` (início), `/entrar`, `/cadastro`, `/ranking`, `/reino`, `/jogar`, `/conta` (protegida) e `/dev` (equipe); `*` é a **página não encontrada**.
- **Mostrar:** clicar e ver o endereço mudar **sem recarregar**; o **Voltar** do navegador; digitar `/castelo-secreto` → "Página não encontrada".
- **Falar:** "Usamos o React Router. É uma SPA: troca de página sem recarregar. O ranking e o início são públicos; `/conta` exige login."

**Como funciona por dentro:**
- O roteador tem só duas rotas. `/dev/*` vai para a área da equipe; `*` (qualquer outra) vai para o jogo:
  ```js
  { path: '/dev/*', element: <RotaDaEquipe /> },
  { path: '*', element: <JogoComRotas /> },
  ```
- Dentro do `JogoComRotas`, a lista `rotasDoJogo` (`/`, `/entrar`, `/cadastro`, `/ranking`, `/reino`, `/jogar`, `/conta`) decide se o endereço existe:
  ```js
  const conhecido = rotaConhecida(pathname)
  return conhecido ? <JogoSincronizado /> : <PaginaNaoEncontrada />
  ```
- Cada endereço abre uma tela (`telaDaRota`: `/entrar` → `login`). Quando a tela muda, o `navigate` atualiza o endereço sem recarregar.
- O jogo fica montado o tempo todo (uma rota só para ele), por isso trocar de endereço não reinicia a partida.

**Local de uso:** digitar `/ranking`, `/conta` e `/castelo-secreto`; usar o Voltar do navegador.

### 2.3 Autenticação com Supabase (15)
- **Código:** `src/conta/AuthContext.jsx`, `conta/servico.js` (as chamadas ao Supabase Auth) e `conta/cliente.js` (o único lugar que cria o cliente).
- **Mostrar:**
  - **cadastro** com e-mail, senha e **apelido** (o nome do ranking; o e-mail nunca aparece);
  - **login**;
  - **F5 continua logado**;
  - **/conta**, a área protegida com o **Sair**;
  - jogar **sem conta** e, no fim, o jogo pede para entrar para registrar.
- **Falar:** "A sessão é do Supabase Auth e continua ao recarregar. Dá para jogar sem conta, mas para ir para o ranking precisa entrar."

**Como funciona por dentro (`conta/AuthContext.jsx`):**
```js
supabase.auth.getSession().then(({ data }) => setSessao(data.session ?? null))   // ao abrir (F5)
const { data } = supabase.auth.onAuthStateChange((_evento, nova) => setSessao(nova ?? null))  // entrar, sair, renovar
```
- O `getSession` lê a sessão que o Supabase guardou no navegador, e por isso o F5 continua logado.
- O `onAuthStateChange` avisa cada mudança (login, logout ou o token renovado), e o contexto se atualiza sozinho.
- Entrar, sair e cadastrar chamam o `servico.js`, que usa `signInWithPassword`, `signOut` e `signUp` do Supabase Auth.

**Local de uso:** Iniciar jogo → Criar conta ou Entrar; F5; `/conta` → Sair.

### 2.4 Persistência e ranking (20, o que mais pesa)
- **Banco:**
  - a tabela **`recordes`** (SQL `012_recordes.sql`), com um recorde por jogador;
  - a função **`registrar_recorde`**: cria na primeira vez e depois **só atualiza se a nova pontuação for maior**;
  - um **gatilho** que garante que o recorde nunca desce;
  - o ranking vem da função **`ranking`** (pública).
- **Código:** as chamadas ficam em **`src/conta/servico.js`** (o módulo de serviço, separado das telas).
- **Mostrar:**
  - jogar e ver **"Novo recorde!"**;
  - jogar pior e ver **"Seu recorde continua X"**;
  - F5 ou **outro navegador**: o recorde continua lá;
  - o Salão em ordem do maior para o menor.
- **Falar:** "Nada do ranking fica no localStorage. Tudo está no Supabase. A maior pontuação é o recorde, e uma menor não substitui."

**Como funciona por dentro (`conta/servico.js`):**
```js
registrarRecorde: (pontuacao) =>
  tentar(async () => {
    const { data, error } = await cliente.rpc('registrar_recorde', { p_pontuacao: Math.max(0, Math.round(Number(pontuacao) || 0)) })
    if (error) return falhou(error)
    return { ok: true, novoRecorde: data?.novoRecorde === true, anterior: data?.anterior ?? null, recorde: data?.recorde ?? null }
  }),
```
- O `rpc` chama a função do banco `registrar_recorde`. Ela cria o recorde na primeira vez e depois só troca se a pontuação for maior.
- O gatilho `recorde_so_sobe` roda antes de cada `update` e impede que o número desça.
- O `servico.js` nunca lança erro: devolve `{ ok, codigo, mensagem }`, e a tela só mostra a mensagem.

**Local de uso:** jogar até o Resumo ("Novo recorde!" ou "Seu recorde continua X"); `/conta`; `/ranking`; F5 ou outro navegador.

### 2.5 Proteção dos dados (10)
- **Banco:** todas as tabelas têm **RLS** (Row Level Security). Na `recordes`, todo mundo **lê**, mas cada um só **cria e atualiza a própria linha**
  (`conta = auth.uid()`), e ninguém apaga. O save e a sessão só mudam pelas funções do banco.
- **Código:** o site usa só a **chave publicável** (`VITE_SUPABASE_PUBLISHABLE_KEY`), **nunca** a chave de serviço. O `.env.example` não tem senha
  real, e o `.env.local` fica fora do Git.
- **Falar:** "Mesmo que alguém mexa no navegador, o banco não deixa gravar o recorde de outra pessoa."

**Como funciona por dentro (`supabase/012_recordes.sql`, linha por linha):**
```sql
alter table public.recordes enable row level security;          -- liga o RLS: sem política, ninguém faz nada
create policy "recordes: leitura pública" on public.recordes
  for select to anon, authenticated using (true);               -- todos leem (o ranking é público)
create policy "recordes: cada um cria o seu" on public.recordes
  for insert to authenticated with check (conta = (select auth.uid()));   -- só cria a linha com o próprio id
create policy "recordes: cada um atualiza o seu" on public.recordes
  for update to authenticated using (conta = (select auth.uid())) with check (conta = (select auth.uid()));
```
- Não há política de `delete`, então ninguém apaga um recorde.
- O `auth.uid()` é o id de quem está logado, tirado do token pelo próprio banco. Não dá para fingir no navegador.
- **Por que a chave publicável pode ficar no site:** ela só identifica o projeto e consegue só o que o RLS deixa. A chave secreta
  (service_role) ignora o RLS, e por isso ela nunca entra no jogo: o `cliente.js` usa `VITE_SUPABASE_PUBLISHABLE_KEY`.

**Local de uso:** mostrar o `012_recordes.sql` no GitHub e o `.env.example` (só os nomes das variáveis).

### 2.6 Context API (10)
- **Código:** **`src/conta/AuthContext.jsx`** (a sessão, o usuário, o apelido, entrar, sair, cadastrar **e a pontuação pendente**) e
  `src/estado/contexto.js` (o estado do jogo, compartilhado pelas telas).
- **Mostrar:** o convidado termina a partida → o Resumo oferece Entrar → depois do login aparece **"Pontuação registrada!"**.
- **Falar:** "A pontuação pendente fica só na memória, no contexto. Não vai para o localStorage. Se recarregar no meio, ela se perde,
  como a especificação pede."

**Como funciona por dentro (`conta/AuthContext.jsx`):**
```js
const [pontuacaoPendente, setPontuacaoPendente] = useState(null)   // só na memória, nunca no localStorage
// quando o login termina, a pendente vai para o banco:
const gravada = await servico.registrarPartida(partida)
setPontuacaoPendente(null)
setAvisoDaPontuacao({ tipo: 'bom', texto: `Pontuação registrada! ${partida.pontuacao} pontos no ranking.` })
```
- O `ProvedorDeAutenticacao` envolve o app todo (`main.jsx`). Qualquer tela lê a sessão com o hook `useAutenticacao()`.
- O Resumo do convidado chama `guardarPontuacaoPendente`. Um `useEffect` espera o login e grava sozinho.
- Como é um `useState`, o F5 apaga a pendente, como a especificação pede.

**Local de uso:** jogar como convidado → **Q** → Resumo → **Entrar** → aparece "Pontuação registrada!".

### 2.7 Formulários e validação com Zod (10)
- **Código:** **`src/conta/esquemas.js`** (os esquemas do Zod do cadastro, do login e do e-mail), `esquemas.test.js` (os testes) e `validarFormulario.js`.
- **Mostrar:** no cadastro, enviar vazio, um e-mail errado, uma senha curta e senhas diferentes. **A mensagem aparece embaixo de cada campo**.
- **Falar:** "Os campos são controlados pelo React e o Zod valida antes de enviar."

**Como funciona por dentro (`conta/esquemas.js`):**
```js
export const esquemaDoCadastro = z.object({ email, senha, confirmacao: z.string().min(1, 'Repita a senha para confirmar.'), apelido })
  .refine((dados) => dados.senha === dados.confirmacao, { path: ['confirmacao'], message: 'As duas senhas não são iguais.' })

const resultado = esquema.safeParse(dados)          // não lança erro: devolve success ou a lista de problemas
for (const problema of resultado.error.issues) erros[problema.path[0]] = problema.message
```
- Cada campo tem as regras e a mensagem dele (o e-mail com `z.email`, a senha com o mínimo, o apelido com 3 a 16 letras e o `regex`).
- O `refine` confere as duas senhas e põe o erro no campo `confirmacao`.
- O `safeParse` não para o programa. Os erros viram `{ campo: mensagem }`, e o `Campo` mostra cada um embaixo do seu campo.

**Local de uso:** Iniciar jogo → Criar conta → enviar vazio; depois um e-mail errado, uma senha curta e senhas diferentes.

### 2.8 Repositório, README e publicação (5)
- **README.md** na raiz: a apresentação, como instalar e rodar, as **variáveis de ambiente**, **como preparar o Supabase (os SQL de 001 a 012 em ordem)**,
  o **endereço publicado** e onde está cada requisito de DW2.
- **`.env.example`**: os nomes das variáveis, sem credenciais.
- **Publicado na Vercel:** https://jogo-rpg-six.vercel.app

**Local de uso:** o README no GitHub (a tabela "Requisitos de DW2" com a coluna "Onde usar no site" e a "Colinha da apresentação") e o site publicado.

### 2.9 Demonstração e compreensão individual (10 cada um)
Cada um precisa saber explicar **a sua parte** e **um pedaço técnico**. Treinem estas perguntas que o professor pode fazer:
- "Por que usar o RLS se o site já confere o login?" → *Porque o navegador pode ser alterado; quem garante a segurança é o banco.*
- "Onde fica a pontuação pendente?" → *No contexto (memória), nunca no localStorage.*
- "Como o recorde só sobe?" → *A função só atualiza se for maior, e o gatilho impede que ele desça.*
- "Para que serve o Zod?" → *Para declarar as regras do formulário num lugar só e mostrar o erro em cada campo.*
- "O que é uma SPA?" → *Uma página que troca de tela sem recarregar; o React Router cuida disso.*
- "Por que a chave publicável pode ir no site?" → *Porque ela só consegue o que o RLS deixa.*

---

## Ordem sugerida da apresentação (10 a 15 min)

1. **Pablo (2 min):** o Fractum em uma frase e a tela inicial (o nome, como jogar, iniciar e o ranking).
2. **Pablo (4 min):** uma partida rápida, o Reino (Mercado, Forja, Guilda), o dia e a noite, a Justa e o celular.
3. **Uener (3 min):** o diagrama de casos de uso (include e extend), as histórias, o Trello com Scrum e o Supabase (as tabelas, o RLS e o recorde).
4. **Pablo ou Uener (3 min):** o roteiro de DW2 (as rotas e o 404, o convidado e o registrar, o recorde maior e menor, o F5 e o outro navegador).
5. **Lucas (2 min):** a criação de conteúdo com IA (o ChatGPT nas artes), o Ateliê e a Administração.
6. Perguntas.

**Antes de começar:** abrir o site e logar uma vez (o banco "acorda"), com o notebook na tomada e o som ligado.
