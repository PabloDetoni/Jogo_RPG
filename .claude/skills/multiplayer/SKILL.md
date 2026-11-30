---
name: multiplayer
description: O multiplayer em rede do Jogo RPG ("Abrir sala" com código, Supabase Realtime, o anfitrião manda no jogo, interpolação) - onde fica cada parte, as regras de segurança, os limites do plano grátis e como testar com dois navegadores. Use para "multiplayer", "jogar em rede", "sala", "jogar com amigo", "combate em rede", "WebRTC" ou ao mexer em rede/, regras/rede.js ou jogo/redeNaCena.js.
---

# Multiplayer em rede (Parte 40, protótipo no ramo `extra`)

O desenho completo fica em `documentacao/Multiplayer.md`; leia antes de mexer. O resumo:

- **Sala com código**: o navegador não acha computadores na rede sozinho. Um jogador abre a sala (é o **anfitrião** e manda no jogo) e os outros entram com o código de 5 letras (sem I, O, 0 e 1).
- **Transporte**: Supabase Realtime, um canal `sala-<código>`; o Broadcast (evento `m`) leva as mensagens e o Presence diz quem está. Não há SQL: a sala não grava nada.
- **Quem manda**: cada jogador anda com o próprio herói (responde na hora); o anfitrião **confere cada passo** (`passoPlausivel`) e é o único que calcula mobs, dano, drops, ouro e XP. Partidas em rede **não contam para o ranking**.
- **Tudo o que chega passa por `lerMensagem`** (`regras/rede.js`). Mensagem nova = um tipo novo lá, com teste em `rede.test.js`. Números (ritmos, prazos, limites) só em `dados/rede.js`.
- **Andar suave**: os outros aparecem 150 ms no passado, entre os dois últimos estados (`lugarNaTrilha`). Os heróis "pelaRede" ficam fora de `andantes()` e `aliados` (nem IA nem empurrões) e são postos no lugar da trilha a cada quadro (`redeNaCena.antesDeMover`).
- **Plano grátis**: 100 mensagens por segundo no projeto inteiro. Uma sala de 2 cabe com folga; uma de 5 não (baixar o ritmo ou usar WebRTC). Mande só quando muda (`precisaMandar`).

## Onde fica

`dados/rede.js`, `regras/rede.js` (+ teste), `rede/sessao.js` (a sala; no dev, `window.__salaEmRede`), `jogo/redeNaCena.js` (na `CenaArena`, com `partida.rede`; `partida.semMobs` tira os mobs), `telas/partida/SalaEmRede.jsx` e `PasseioEmRede.jsx` (carregadas à parte; o botão no Mapa só no `npm run dev`).

## Testar

- `npm run testar:rede` (cerca de 3 min): dois navegadores escondidos separados, pelo Realtime de verdade. Confere a sala, o código, os dois andando, a suavidade, a trapaça cortada, a IA voltando e o anfitrião saindo.
- À mão: `npm run dev`, uma janela normal e uma InPrivate (duas abas da mesma janela não servem: o convidado só fica em uma aba por navegador).

## Cuidados

- No `npm run dev`, o React monta, desmonta e monta de novo cada tela (StrictMode). Sair da sala ao desmontar precisa esperar um instante (veja `montada` nas duas telas), senão a tela sai da sala logo ao abrir.
- `sair()` muda a fase na hora, antes de esperar o servidor; senão a tela da sala vê um "jogando" velho e volta para o passeio.
- Os prazos sem notícia só começam depois de `msParaCarregar`: a Floresta demora mais a abrir num computador que no outro.
