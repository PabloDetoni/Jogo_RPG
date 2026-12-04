# Roteiro da demonstração de DW2

Para a equipe (Pablo, Uener e Lucas), no dia da apresentação. Tudo no site: **https://jogo-rpg-six.vercel.app**.

## Antes de começar

- Use uma conta **normal** (não a da equipe no modo dev: no modo dev nada vai para o ranking). Se for uma conta da equipe, escolha **"Jogar normalmente"** depois do login.
- Deixe abertas **duas janelas**: uma normal e outra **anônima** (ou outro navegador). A anônima serve para mostrar o jogo sem conta e o recorde em outro navegador.
- O SQL `012_recordes.sql` precisa estar rodado no Supabase. Para conferir, abra `/conta` logado: o recorde aparece em pontos, e não "O recorde chega com a próxima atualização do banco".

## 1. As rotas e a URL inexistente

1. Na janela anônima, abra o site: a tela inicial fica em `/`.
2. Clique em **Iniciar jogo**: o endereço vira `/entrar`, **sem recarregar a página**. Clique em **Criar conta**: o endereço vira `/cadastro`.
3. Clique em **Salão da Glória** (no topo): o endereço vira `/ranking`. O ranking é **público**, sem login.
4. Use o **Voltar** do navegador: ele volta para as telas anteriores.
5. Digite `https://jogo-rpg-six.vercel.app/conta`: sem login, a área protegida manda para `/entrar`.
6. Digite um endereço que não existe, por exemplo `https://jogo-rpg-six.vercel.app/castelo-secreto`. Aparece **"Página não encontrada"**, com o botão **Voltar ao início**.
7. Aperte **F5** em `/ranking` e em `/entrar`: a mesma tela abre de novo.

**Onde está no código:** `programacao/src/rotas/roteador.jsx`, `rotas/JogoComRotas.jsx`, `rotas/PaginaNaoEncontrada.jsx` e `regras/rotasDoJogo.js`.

## 2. Jogar sem conta e precisar entrar para registrar

1. Na janela anônima: **Iniciar jogo → Jogar como convidado → Continuar → escolha uma classe**.
2. **Jogar → Floresta → Partida normal → Começar no início → Começar partida**. Derrote um ou dois monstros e aperte **Q**: o grupo volta ao Reino em 15 s.
3. O **Resumo** mostra **"Entre ou crie uma conta para colocar esta pontuação no ranking"**, com os botões **Entrar** e **Criar conta**.
4. Clique em **Entrar** e entre com a conta. Logo depois do login aparece **"Pontuação registrada! X pontos no ranking."**, junto com o recorde.
5. **Explique:** a pontuação ficou só na memória, no `AuthContext`, e nunca no `localStorage`. Se a página recarregar no meio, ela se perde, como a rubrica pede.

**Onde está no código:** `conta/AuthContext.jsx` (a `pontuacaoPendente`) e `telas/partida/Resumo.jsx`.

## 3. O recorde salvo no Supabase: depois do F5 e em outro navegador

1. Logado, abra `/conta`: aparecem o apelido, o **recorde**, a sessão e o botão **Sair**.
2. Aperte **F5**: a sessão continua (o `AuthContext` usa o `getSession` e o `onAuthStateChange`) e o recorde é o mesmo.
3. Na **outra janela** (a normal), entre com a mesma conta e abra `/conta`: o recorde é o mesmo, porque vem do banco.
4. Clique em **Sair da conta** (o logout) e mostre que `/conta` volta a pedir o login.

## 4. O ranking com os dados do banco, em ordem

1. Abra `/ranking`, no pedestal **Aventureiros mais experientes**: os recordes, um por jogador, **do maior para o menor**.
2. Os 3 primeiros ficam no pódio. A linha "você" fica em destaque. Só aparece o **apelido**, nunca o e-mail.

**Onde está no código:** a função `ranking` no `supabase/012_recordes.sql` (que lê a tabela `recordes`) e `conta/servico.js` (`ranking`).

## 5. Uma pontuação menor não substitui o recorde; uma maior atualiza

1. Veja o recorde atual em `/conta`, por exemplo 300.
2. **A partida curta (menor):** **Jogar → Floresta → Começar partida** e aperte **Q** logo no começo. O Resumo mostra **"Seu recorde continua sendo 300 pontos"**.
3. **A partida maior:** jogue de novo e derrote mais monstros antes de voltar com o **Q**. A pontuação cresce com os monstros e o tempo. Quando ela passa do recorde, o Resumo mostra **"Novo recorde! … (antes: 300)"**.
4. Abra `/conta` e `/ranking`: o recorde novo aparece nos dois.
5. **Explique a proteção no banco:**
   - a função `registrar_recorde` só atualiza se a pontuação for maior;
   - um gatilho (`recorde_so_sobe`) impede o recorde de descer, mesmo num update direto pela API;
   - as políticas RLS só deixam cada conta gravar a própria linha (`conta = auth.uid()`), e ninguém apaga.

## 6. As páginas que usam o estado de autenticação compartilhado

O `AuthContext` (`conta/AuthContext.jsx`) é lido por:
- **`/conta`:** o apelido, a sessão e o Sair;
- **o Resumo:** "Novo recorde" com conta, ou a pontuação pendente sem conta;
- **o Salão da Glória:** o destaque da linha "você";
- **a Administração (`/dev`):** a guarda usa o usuário da sessão.

Mostre o `/conta` logado e o Salão com a linha "você" destacada. Depois, **Sair** e o mesmo Salão sem destaque.

**Os formulários (Zod):**
1. Em `/cadastro`, clique em **Criar conta** com tudo errado: e-mail sem @, senha curta, as duas senhas diferentes e o apelido com espaço.
2. Cada campo mostra a sua mensagem embaixo, e nada é enviado ao Supabase.

Os esquemas ficam em `conta/esquemas.js` e têm testes (`npm test`).
