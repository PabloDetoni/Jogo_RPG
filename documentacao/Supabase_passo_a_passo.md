# Supabase: passo a passo para o Pablo

As contas (cadastro, login, sessão única, save na nuvem, ranking e histórico) da Fase 2 usam o Supabase. Algumas coisas só dá para fazer no painel do Supabase, com a conta do Pablo; este arquivo diz exatamente onde clicar. Os nomes dos menus do site podem mudar um pouco.

- **Parte 1 (TASK-090): FEITA em 08/10/2026.** Projeto criado, confirmação de e-mail ligada e e-mails chegando. A URL e a chave publicável estão no `programacao/.env.local` (fora do GitHub).
- **Parte 2 (Fase 2): feita (09/10).** SQL rodado, tabelas protegidas, confirmação de e-mail ligada, Site URL na Vercel, localhost nas Redirect URLs e as duas contas de teste no `.env.local` (o `npm run conferir:configuracao` confere tudo). Desde 09/10 o jogo tem um endereço só: o padrão das prévias (`https://jogo-rpg-*.vercel.app/**`) deve sair das Redirect URLs.

**Para conferir tudo de uma vez** (só lê, não muda nada): dentro de `programacao`, rode `npm run conferir:configuracao`. Ele diz o que está certo e, para o que faltar, o que fazer.

---

## Parte 1 (feita): criar o projeto e testar o e-mail

1. Em https://supabase.com, **New project**: nome `jogo-rpg`, região South America (São Paulo), plano Free, com a senha do banco guardada fora do projeto.
2. **Authentication → Sign In / Providers**: **Email** ligado e **Confirm email** ligado (RF02).
3. Teste do e-mail: convite e recuperação de senha pelo painel. Os dois chegaram.
4. No `programacao/.env.local` (o `.gitignore` não deixa ele ir para o GitHub):

   ```
   VITE_SUPABASE_URL=https://<id-do-projeto>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

   O jogo usa só a chave **publicável**. A chave secreta (secret / service_role) e a senha do banco **nunca** entram no projeto: quem protege os dados são as regras de segurança (RLS) do SQL.

---

## Parte 2 (Fase 2): o que o Pablo faz agora

São uns 20 minutos. No fim, me mande uma frase como "SQL rodado, URLs configuradas e contas de teste no .env.local".

### Passo A · Rodar o SQL (cria as tabelas e as regras de segurança)

1. Abra o painel do Supabase e entre no projeto **jogo-rpg**.
2. No menu da esquerda, clique em **SQL Editor** (ícone `>_`).
3. Clique em **New query** (ou no **+** no alto da lista).
4. No VS Code, abra o arquivo `programacao/supabase/001_contas.sql`, aperte **Ctrl+A** e depois **Ctrl+C**.
5. Volte ao SQL Editor, clique dentro da área de texto, aperte **Ctrl+V** e depois clique em **Run** (ou **Ctrl+Enter**).
6. Se aparecer um aviso de "operação destrutiva" (por causa das linhas `drop policy if exists` e `drop trigger if exists`), clique em **Run this query**: essas linhas só apagam uma regra antiga com o mesmo nome antes de criar de novo. Nenhum dado é apagado.
7. Deve aparecer **Success. No rows returned**.
8. Para conferir: no menu da esquerda, abra **Table Editor**. Devem aparecer as tabelas `perfis`, `sessoes`, `saves` e `partidas`, cada uma **sem** o aviso vermelho "RLS disabled".

Se aparecer um erro vermelho, copie a mensagem e me mande; não tente consertar no painel.

### Passo B · Endereços dos links de e-mail (confirmação e senha nova)

Os links dos e-mails voltam para o endereço de onde o jogo foi aberto (o localhost no seu computador; a Vercel na internet). O Supabase só aceita voltar para os endereços desta lista.

1. No menu da esquerda, abra **Authentication → URL Configuration**.
2. **Site URL:** o endereço principal da Vercel, `https://jogo-rpg-six.vercel.app` (antes da Vercel, era `http://localhost:5173`). Clique em **Save**.
3. Em **Redirect URLs**, clique em **Add URL** para cada um que faltar. A lista tem que ter os três:
   - `http://localhost:5173/**` (o jogo no seu computador, `npm run dev`);
   - `https://jogo-rpg-six.vercel.app/**` (o endereço principal da Vercel);
   - ~~`https://jogo-rpg-*.vercel.app/**`~~ **não use mais** (era das prévias por ramo, que acabaram em 09/10). Um padrão com `*` no `vercel.app` aceita o endereço de qualquer projeto da Vercel com esse começo de nome, de qualquer pessoa: um link de "esqueci minha senha" poderia voltar para o site de outra pessoa. Se ele estiver na lista, apague (o `conferir:configuracao` avisa).
4. Clique em **Save URLs**.

### Passo C · Tamanho mínimo da senha (para bater com o jogo)

1. **Authentication → Sign In / Providers → Email**.
2. Em **Minimum password length**, coloque **8** (o jogo já pede 8). Clique em **Save**.

### Passo D · Duas contas de teste (para o roteiro automático das contas)

O roteiro `npm run testar:contas` entra com duas contas de verdade para conferir a sessão única, o save antigo recusado, a conta A tentando mexer na B, a queda de internet e o ranking (TEST-007).

1. **Authentication → Users → Add user → Create new user**.
2. **Email:** um e-mail seu com um apelido no endereço. No Gmail, colocar `+testea` antes do `@` cria um endereço novo que chega na mesma caixa (por exemplo, `seunome+testea@gmail.com`).
3. **Password:** uma senha com pelo menos 8 caracteres, só para teste.
4. Marque **Auto Confirm User** e clique em **Create user**.
5. Repita com `+testeb` para a conta B.
6. Abra `programacao/.env.local` no VS Code e acrescente, com os seus valores:

   ```
   TESTE_CONTA_A_EMAIL=seunome+testea@gmail.com
   TESTE_CONTA_A_SENHA=senha-da-conta-a
   TESTE_CONTA_B_EMAIL=seunome+testeb@gmail.com
   TESTE_CONTA_B_SENHA=senha-da-conta-b
   ```

7. Salve. Esse arquivo não vai para o GitHub.

No primeiro login, o jogo pede um apelido para essas contas (elas foram criadas pelo painel, sem apelido); o roteiro escolhe `TesteA` e `TesteB` sozinho. Elas aparecem no ranking. Antes da entrega, dá para apagá-las em **Authentication → Users** (os dados delas somem junto).

### Passo E · E-mail próprio (SMTP): só se o e-mail não chegar para outras pessoas

O envio padrão do Supabase serve para testar, mas tem um limite baixo de e-mails por hora e pode só entregar para quem é membro do projeto. **Teste:** peça para o Uener ou o Lucas criar uma conta no jogo. Se o e-mail de confirmação não chegar em uns 5 minutos (veja o spam), configure um e-mail próprio. O mais simples é um Gmail com "senha de app":

1. Na conta Google que vai enviar os e-mails (pode ser uma conta nova só para o jogo), ligue a **Verificação em duas etapas** (https://myaccount.google.com/security).
2. Abra https://myaccount.google.com/apppasswords, dê o nome `Supabase` e clique em **Criar**. Copie a senha de 16 letras que aparece.
3. No Supabase: **Authentication → Emails → SMTP Settings** (ou **Project Settings → Authentication → SMTP**), ligue **Enable Custom SMTP** e preencha:
   - **Sender email:** o Gmail que vai enviar;
   - **Sender name:** o nome do jogo (por enquanto, `Jogo RPG`);
   - **Host:** `smtp.gmail.com`;
   - **Port:** `465`;
   - **Username:** o mesmo Gmail;
   - **Password:** a senha de app de 16 letras.
4. Clique em **Save**. Depois, em **Authentication → Rate Limits**, confira o limite de e-mails por hora (30 já basta para os testes).
5. Peça para a pessoa tentar de novo (no Login, o botão **Reenviar e-mail de confirmação** aparece quando a conta ainda não foi confirmada).

### Passo F (opcional) · E-mails em português

Os e-mails padrão vêm em inglês. Para traduzir: **Authentication → Emails → Templates**.

- **Confirm signup**, assunto `Confirme seu e-mail`, corpo:

  ```html
  <h2>Bem-vindo ao jogo!</h2>
  <p>Clique no link abaixo para confirmar o seu e-mail e começar a jogar com a sua conta:</p>
  <p><a href="{{ .ConfirmationURL }}">Confirmar meu e-mail</a></p>
  <p>Se você não criou uma conta, ignore este e-mail.</p>
  ```

- **Reset password**, assunto `Crie uma senha nova`, corpo:

  ```html
  <h2>Senha nova</h2>
  <p>Clique no link abaixo para criar uma senha nova para a sua conta:</p>
  <p><a href="{{ .ConfirmationURL }}">Criar senha nova</a></p>
  <p>Se você não pediu, ignore este e-mail: a senha continua a mesma.</p>
  ```

Não mude o `{{ .ConfirmationURL }}`: é ele que leva de volta ao jogo.

---

## Parte 3: os SQL que vieram depois (002, 004 e 005)

Cada arquivo de `programacao/supabase/` roda **uma vez**, em ordem, do mesmo jeito do Passo A (painel do Supabase → **SQL Editor** → **New query** → colar o arquivo inteiro → **Run**). Todos podem rodar de novo sem estragar nada. Arquivo já rodado não se edita: uma mudança vira um arquivo novo.

| Arquivo | Para que serve | Situação |
|---|---|---|
| `001_contas.sql` | Perfis (apelido), sessão única, saves com versão, partidas e o ranking público (Passo A) | rodado |
| `002_hora_do_servidor.sql` | A hora do servidor: as 3 rodadas por dia dos minijogos renovam à meia-noite de Brasília pela hora do banco, e não pelo relógio do computador (não lê nem escreve tabela nenhuma) | rodado |
| `003_...` | **Só para a Área do Desenvolvedor** (extra, fora do beta): existe só no ramo `area-dev` e **não deve ser rodado** no projeto do jogo | não rodar |
| `004_apelido_de_conta_nao_confirmada.sql` | O apelido passa a ser reservado só quando a conta **confirma o e-mail**: quem se cadastra e nunca confirma não prende mais o apelido | **rodado em 27/11/2026** (os gatilhos `ao_criar_conta` e `ao_confirmar_conta` conferidos) |
| `005_contas_de_teste_fora_do_ranking.sql` | As contas de teste (TesteA, TesteB e TesteC) saem do ranking público, sem apagar nada (cada uma ainda se vê quando está logada, para o roteiro das contas) | **rodado em 27/11/2026** (pelo Claude do chat; o ranking público mostra só as contas reais) |
| `006_administracao.sql` | A Administração (Parte 15): dono e ADM com título, registro das ações, suspensão e banimento, balanceamento publicado, criações e o armazenamento de imagens e sons; a TesteA vira Pitufo (dono) | rodado em 28/11 (pelo Pablo) |
| `007_biblioteca_da_administracao.sql` | A equipe lista e apaga os arquivos da biblioteca de imagens e sons (o 006 só deixava enviar) | **falta rodar** (o Claude do chat roda; Passo K) |
| `008_mobs_e_npcs_criados.sql` | Os mobs e NPCs criados na Administração (com o corpo e o comportamento da lista pronta) entram sozinhos no jogo depois de aprovados | **falta rodar** (o Claude do chat roda; Passo L) |

### Passo G · Rodar o 002 (se o projeto for novo)

1. SQL Editor → New query → cole `programacao/supabase/002_hora_do_servidor.sql` inteiro → **Run**. Deve aparecer "Success. No rows returned".
2. Conferir (opcional), numa query nova: `select public.hora_do_servidor();` mostra a hora de agora.

### Passo H · Rodar o 004

1. SQL Editor → New query → cole `programacao/supabase/004_apelido_de_conta_nao_confirmada.sql` inteiro → **Run**. Deve aparecer "Success" (ou o número de perfis presos que foram soltos).
2. Conferir (opcional), numa query nova:
   ```sql
   select tgname from pg_trigger where tgrelid = 'auth.users'::regclass and not tgisinternal;
   ```
   Tem que listar `ao_criar_conta` e `ao_confirmar_conta`.
3. Teste (opcional): crie uma conta com um apelido novo e **não** confirme o e-mail; numa aba anônima, a tela Criar conta tem que aceitar o mesmo apelido.
4. Avise o Claude que rodou (ele marca no `PLANO.md` e em `programacao/supabase/README.md`).

### Passo J · Rodar o 006 (a Administração) · rodado em 28/11

1. SQL Editor → New query → cole `programacao/supabase/006_administracao.sql` inteiro → **Run**. Deve aparecer "Success".
2. Conferir quem é quem (deve listar **Pitufo** como dono e **Lucas** e **Uener** como adm, com os títulos Pitufo, Little B e Linguiçaiolo):
   `select p.apelido, pa.papel, pa.titulo from public.papeis pa join public.perfis p on p.id = pa.conta;`
3. Conferir que a antiga TesteA virou **Pitufo** e voltou ao ranking: `select apelido, fora_do_ranking from public.perfis order by 1;`
4. Dentro de `programacao/`: `npm run conferir:configuracao` (tudo certo) e `npm run conferir:equipe` (o dono entra com papel "dono").
5. No jogo: entre com a conta do Pablo; depois da senha aparece **"Jogar normalmente"** ou **"Entrar como dev"**.

O que o 006 faz: a tabela dos papéis (dono vitalício e ADM, com título), o registro das ações da equipe (ninguém altera
nem apaga), suspensão e banimento (a conta punida não abre sessão nem registra partida), as funções da Administração
(painel, jogadores, correção do save com motivo, equipe, balanceamento publicado com versões, criações e pendências,
testes), o armazenamento "administracao" para imagens e sons (só ADM envia) e o ranking com o título e a marca de ADM.
Os e-mails não estão no arquivo: o dono e os ADMs são marcados pelo apelido de hoje (TesteA → Pitufo, Lucas, Uener).

Depois do 006, os roteiros usam as contas **TesteB** e **TesteC** (a TesteA é a conta do Pablo). Para o `npm run conferir:equipe`
conferir as contas do Lucas e do Uener, ponha no `programacao/.env.local` (fora do git) `EQUIPE_LUCAS_EMAIL`,
`EQUIPE_LUCAS_SENHA`, `EQUIPE_UENER_EMAIL` e `EQUIPE_UENER_SENHA`. Para o `npm run pendencias`, `ADM_EMAIL` e `ADM_SENHA`
(uma conta da equipe).


### Passo K · Rodar o 007 (a biblioteca da Administração) · falta (o Claude do chat roda)

1. SQL Editor → New query → cole `programacao/supabase/007_biblioteca_da_administracao.sql` inteiro → **Run**. Deve aparecer "Success".
2. Conferir: `select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'administracao%';` lista 4 políticas (envia, troca, apaga e lista).
3. Depois, no `programacao/`: `npm run testar:administracao` (a parte "Imagens e sons" passa a listar e apagar).

### Passo L · Rodar o 008 (mobs e NPCs criados entram no jogo) · falta (o Claude do chat roda)

1. SQL Editor → New query → cole `programacao/supabase/008_mobs_e_npcs_criados.sql` inteiro → **Run**. Deve aparecer "Success".
2. Conferir: `select public.criacoes_aprovadas();` devolve a lista (mesmo vazia: `[]`).
3. Depois, um mob criado e aprovado na Administração (com o corpo e o comportamento) nasce na região escolhida na próxima partida.
### Passo I · Rodar o 005 (as contas de teste fora do ranking) · feito em 27/11

1. SQL Editor → New query → cole `programacao/supabase/005_contas_de_teste_fora_do_ranking.sql` inteiro → **Run**. Deve aparecer "Success" (ou "3 rows affected": as três contas marcadas).
2. Conferir: abra o Salão da Glória no site sem entrar numa conta: TesteA, TesteB e TesteC não aparecem em nenhuma aba. Ou, dentro de `programacao/`, `npm run conferir:configuracao` diz "as contas de teste não aparecem no ranking público".
3. As contas continuam existindo e os roteiros das contas continuam funcionando. Para pôr uma conta de volta no ranking: `update public.perfis set fora_do_ranking = false where apelido = 'TesteA';`.
4. Avise o Claude que rodou.

Depois de qualquer SQL, `npm run conferir:configuracao` (dentro de `programacao/`) confere o Supabase e a Vercel sem mudar nada.

---

## Como fica a segurança (resumo)

- Cada conta só lê o próprio perfil, o próprio save e as próprias partidas (RLS).
- Ninguém escreve direto no save nem na sessão: só as funções do SQL, que conferem quem está logado, a sessão ativa e a versão do save (uma versão antiga nunca passa por cima de uma mais nova).
- O ranking é público (até sem login), mas mostra só apelido e números.
- O jogo publicado só tem a chave publicável. A chave secreta não está em lugar nenhum do projeto.

Detalhes de cada tabela e função: `programacao/supabase/README.md`.
