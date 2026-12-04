# Relatório da Parte 70: os requisitos de DW2

Para o Pablo e o Claude do chat (03/12/2026, noite).

## O que subiu (e quando)

| Horário | Commit | O que entrou |
|---|---|---|
| 23h07 | `9657648` | **70.1** o Zod nos formulários; **70.4** o recorde (o SQL 012, o serviço e o Resumo); **70.3** o AuthContext com a pontuação pendente |
| 23h19 | `a238361` | **70.2** as rotas principais, a página 404 e a área `/conta`; o Salão e a Administração lendo o AuthContext |
| depois | este commit | **70.5** o README; **70.6** o roteiro da demonstração; o Resumo sem o "registrando..." quando o banco ainda não tem o 012 |

Tudo antes de 23h59, com os testes de unidade (1.291), o lint e o build passando em cada envio.

## Cada item

- **70.1, o Zod (critério de 10 pontos):** os esquemas de cadastro, login e "Esqueci minha senha" ficam em `src/conta/esquemas.js` e têm 6 testes.
  - O cadastro tem 4 campos: e-mail, senha (8 ou mais caracteres), a confirmação da senha e o apelido (3 a 16 caracteres, só letras, números ou _).
  - Os campos são controlados, a validação roda antes do envio e a mensagem aparece embaixo de cada campo.
  - Com erro, nada vai para o Supabase.
- **70.2, as rotas (10 pontos):**
  - `/` (a tela inicial), `/entrar`, `/cadastro` e `/ranking` (público, sem login);
  - `/reino`, `/jogar` (o mapa, a preparação e a partida) e `/conta` (protegida; sem login, vai para `/entrar`);
  - `/dev` continua igual;
  - qualquer outro endereço mostra "Página não encontrada", com o "Voltar ao início".
  - É uma rota só para o jogo inteiro, então trocar de endereço nunca desmonta a partida.
  - O endereço acompanha a tela, e a tela acompanha o endereço, sem recarregar a página.
  - O Voltar e o Avançar do navegador funcionam; na partida, o Voltar não tira o jogador dela.
  - Roteiro novo `testar:rotas:jogo`: **15/15**.
- **70.3, o AuthContext (10 + 15 pontos):** `src/conta/AuthContext.jsx` e o hook em `src/conta/autenticacao.js`.
  - Guarda a sessão (com `getSession` e `onAuthStateChange`), o usuário, o apelido, o `entrar`, o `sair` e o `cadastrar`.
  - O convidado que termina uma partida vê no Resumo "Entre ou crie uma conta para colocar esta pontuação no ranking", com os botões Entrar e Criar conta.
  - A pontuação fica **só na memória** (num `useState` do contexto). Depois do login, ela é registrada e aparece o aviso "Pontuação registrada!", junto com o recorde.
  - Leem o contexto: `/conta`, o Resumo, o Salão (a linha "você") e a Administração.
- **70.4, o recorde (20 pontos):** `programacao/supabase/012_recordes.sql`.
  - A tabela `recordes` tem RLS: leitura pública; inserir e atualizar só a própria linha; sem delete.
  - Um gatilho impede o recorde de descer, mesmo num update direto.
  - A função `registrar_recorde` cria o recorde ou só atualiza se a pontuação for maior.
  - A consulta pública `ranking_de_recordes` mostra o apelido, nunca o e-mail, sem as contas de teste.
  - A aba "Aventureiros mais experientes" passa a ler os recordes.
  - O preenchimento inicial usa a maior pontuação de cada conta em `partidas`.
  - No jogo: o serviço ganhou `registrarRecorde` e `meuRecorde`, chamados depois de cada partida com conta. O Resumo mostra "Novo recorde!" ou "Seu recorde continua sendo X".
  - A regra pura `regras/recorde.js` tem 5 testes: a pontuação menor não muda o recorde e a maior muda.
- **70.5, o README (5 pontos):** novas seções:
  - as variáveis de ambiente;
  - como preparar o Supabase (os SQL de 001 a 012, na ordem; não existe um 003);
  - "Requisitos de DW2: onde está cada um".

  O `.env.example` já tinha só os nomes, sem nenhum valor.
- **70.6:** `documentacao/roteiro-da-demonstracao-dw2.md`, com os 6 itens que o professor vai pedir, passo a passo no site.

## O que precisa ser feito

1. **O Claude do chat:** rodar o **`programacao/supabase/012_recordes.sql`** no SQL Editor. Sem ele:
   - o jogo funciona como antes, com o ranking das partidas;
   - o recorde não é gravado, e `/conta` diz "O recorde chega com a próxima atualização do banco".
2. **O Pablo, antes da apresentação:** seguir o roteiro da demonstração no site com uma conta normal, sem o modo dev:
   - o convidado com a pontuação pendente;
   - a partida curta, que não substitui o recorde;
   - a partida maior, que substitui.

## O que não deu para testar

- O fluxo do recorde com uma conta de verdade no site depende do SQL 012.
- O roteiro com contas (`testar:rotas`, a parte da equipe) parou no passo "Como entrar": a conta do Pablo estava em uso no site naquela hora. As partes sem conta passaram, 12 de 13.
