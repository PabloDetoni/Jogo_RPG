# Para o Claude Code: Parte 47, a partida online no fim (01/12)

**Modelo:** Opus 5.5, esforço **alto**. As regras do `CLAUDE.md` continuam valendo, inclusive a da Fase Extra: nada sobe sem o
"pode subir" do Pablo. Trabalhe direto, sem perguntar; decida pelo mais sensato e anote.

O Pablo testou a partida online com duas contas no Chrome e **funcionou**. Ele achou um problema: quando o herói de um dos
jogadores desmaiou, esse jogador **não tinha como assistir nem como sair da partida**. Corrija isso e termine o que o
relatório 42–46 deixou faltando. Tudo no ramo `extra`.

## 47.1. Desmaiar na partida online

Siga a regra do jogo de sempre: o personagem desmaiado tem 30 s para ser levantado e, se ninguém levantar, a Pedra de Retorno
leva ele para o Reino. Na partida online, quem desmaiou vê:
1. **Durante os 30 s:** a contagem grande ("Esperando alguém te levantar: 23 s"), com a câmera ainda no seu herói. Dois botões:
   **"Assistir"** (a câmera segue um dos outros jogadores; com Tab ou as setas troca de jogador) e
   **"Sair com a minha parte"**.
2. **Se for levantado:** volta a jogar normal.
3. **Se ninguém levantar:** aparece a janela "Você foi levado pela Pedra de Retorno", com as opções **"Assistir até o fim"** e
   **"Sair com a minha parte"**.

**"Sair com a minha parte"** encerra a partida **só para esse jogador**, que volta ao Reino e vê o Resumo dele:
- os **itens que ele mesmo pegou** vão para a mochila dele;
- ele recebe **o XP do herói dele até aquele momento** e **a parte dele do ouro até aquele momento**;
- desconta a **taxa de personagem perdido**, a mesma do jogo normal, pela distância. Se ele sair durante os 30 s, antes de a
  Pedra levar, vale a mesma taxa. Mostre a taxa antes de confirmar ("Você sai com X de ouro, Y de XP e estes itens. Taxa: Z%").
- o resultado dele no Resumo é **"Vitória"** ou **"Retorno forçado"**, pela regra que já existe para quem foi perdido.
  Use a mais próxima da regra do jogo e explique no relatório;
- não vale para o ranking (é online), e o save é gravado pelas funções do banco, como já é feito.

Para o resto da sala, aparece um aviso pequeno: "Fulano saiu da partida com a parte dele". O herói dele some da partida. O
**anfitrião** continua com a regra de antes: se ele sair ou cair, todos voltam com o Retorno forçado sem perda. Se for o **anfitrião**
quem desmaiou, ele também pode assistir. Mostre um aviso de que, se ele sair, a partida acaba para todos.

**Assistir:** quem está assistindo vê o mapa e os outros jogadores normalmente, sem controlar nada, e pode sair a qualquer momento com "Sair
com a minha parte". Quando a partida termina, ele recebe o Resumo normal, como quem foi perdido.

## 47.2. O que faltou na Parte 45

1. Os golpes dos monstros aparecem **animados** na tela de quem entrou (o aviso do golpe e a animação), e não só o dano.
2. **Quem entrou pega itens do chão.** O anfitrião confere se o item ainda existe e quem pegou primeiro, e o item vai para a mochila
   da partida daquele jogador.
3. **Testar no celular:** a partida online com os controles de toque. Basta funcionar com 2 jogadores (celular emulado + computador).
4. Entrar no meio da partida fica **para depois**. Anote no `Multiplayer.md`.
5. Com 5 jogadores, meça a banda. Se passar do limite do plano grátis, limite a sala a **3 jogadores** por enquanto e explique.

## 47.3. Testes

Amplie o `testar:rede`:
- um jogador desmaia e é levantado;
- um jogador desmaia, assiste e troca de jogador;
- um jogador sai com a parte dele: confira o save dele (itens, XP, ouro e taxa) e que o save dos outros não mudou;
- um jogador que estava assistindo recebe o Resumo no fim;
- o anfitrião desmaia e assiste;
- os itens pegos por quem entrou;
- os golpes animados;
- o celular.

Todos os testes, o lint e o build passando.

## No fim

- Relatório curto em `mensagens-claude/2026-12-01-relatorio-parte-47.md`, com o passo a passo para o Pablo testar o desmaio e o
  "Sair com a minha parte" com 2 navegadores.
- A pasta `documentacao/arte-chatgpt/` é do Claude do chat (as artes do ChatGPT). **Pode commitar no `extra`**, sem mexer nos
  arquivos.
- Lembrete: a entrega é **03/12 às 23h59**. Se o Pablo der o "pode subir" para as Partes 38, 43, 44, 45 e 47, elas vão juntas para
  o `main`, com todos os roteiros e a conferência do site depois. Deixe o `extra` pronto para isso. A partida online pode ir com
  uma etiqueta **"Beta"** no cartão.
