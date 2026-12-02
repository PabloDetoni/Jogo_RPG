# As 3 propostas de tela inicial (Parte 41, 30/11/2026)

A tela inicial do jogo continua sendo a da fogueira. As propostas só aparecem no `npm run dev`, para o Pablo escolher:

| Endereço (com o `npm run dev` ligado) | Proposta | Prints |
|---|---|---|
| `http://localhost:5173/?tela-inicial=1` | **Os heróis na colina**: os 5 heróis em fila no alto de uma colina, respirando, com o nome grande em cima. De noite: estrelas, lua, estrela cadente, o castelo ao longe com as janelas acesas e vaga-lumes. De dia: sol, nuvens e borboletas. | `1-herois-claro.png`, `1-herois-escuro.png`, `1-herois-celular.png` |
| `http://localhost:5173/?tela-inicial=2` | **O mapa do mundo**: a câmera voa devagar pelo mapa do Pablo, da Floresta até o Reino e de volta; o menu numa placa de madeira pregada, com o nome entalhado. De noite, o mapa escurece. | `2-mapa-claro.png`, `2-mapa-escuro.png`, `2-mapa-celular.png` |
| `http://localhost:5173/?tela-inicial=3` | **O portão do Reino**: o Reino do Pablo visto da estrada; os NPCs saem pelo portão e descem o caminho; o menu em placas penduradas por correntes. De noite, as tochas do portão acendem. | `3-portao-claro.png`, `3-portao-escuro.png`, `3-portao-celular.png` |

Todas têm as mesmas opções da tela atual:
- o nome do jogo e a frase;
- Iniciar jogo, que leva ao Login e liga a tela cheia;
- Como jogar, com as instruções;
- nos cantos, o Salão da Glória (o ranking), as Configurações e o "?".

Nenhum botão se move: só o fundo anima. Com "Animações do cenário" desligadas (ou o sistema pedindo menos movimento), elas ficam paradas.

Para trocar a tela inicial por uma delas, basta dizer qual: o Claude passa a proposta para o lugar da fogueira, que fica guardada. Os prints são refeitos com `npm run prints:propostas` (em `programacao/`).

O código fica em:
- `programacao/src/telas/acesso/propostas/`;
- `programacao/src/dados/propostasDaTelaInicial.js`;
- `programacao/src/estilo/propostasDaTelaInicial.css`.
