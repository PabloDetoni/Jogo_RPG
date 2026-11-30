# Multiplayer no navegador

O desenho do jogo (as mensagens, quem manda em quê, a segurança, as contas do plano grátis e o protótipo da Parte 40) fica em [../Multiplayer.md](../Multiplayer.md).

## O que dá e o que não dá

- O navegador **não procura computadores na rede local** sozinho, como o Minecraft faz, porque não tem acesso direto à
  rede. O jeito é uma sala com **código**: um jogador abre a sala e os outros entram com o código (ou com o QR code).
- **Supabase Realtime** (já está no projeto), que passa pelo servidor do Supabase:
  - o *Broadcast* manda mensagens entre quem está na mesma sala;
  - o *Presence* diz quem está nela.
- **WebRTC DataChannel:** uma conexão direta entre os navegadores, mais rápida, principalmente na mesma rede. Ele
  precisa de alguém para apresentar os dois, e o Realtime serve para isso. Fica para depois.

## Os limites do Realtime no plano grátis

Números de dezembro de 2026. Confira a página antes de confiar neles.

| O quê | Limite |
|---|---|
| Conexões ao mesmo tempo | 200 |
| Mensagens por segundo (no projeto inteiro) | 100 |
| Entradas em canal por segundo | 100 |
| Mensagens do Presence por segundo | 20 |
| Tamanho de uma mensagem do Broadcast | 256 KB |
| Mensagens por mês | 2 milhões |

Quando passa do limite, o Supabase desconecta e o cliente reconecta sozinho. Abuso constante pode suspender o projeto.

**O que isso quer dizer para o jogo:** numa sala de 5 jogadores, o anfitrião manda 10 estados por segundo e cada um dos
4 convidados manda 10 comandos por segundo. São 50 mensagens por segundo, então só **2 salas cheias** cabem ao mesmo
tempo no plano grátis. Juntar os comandos e mandar só quando mudam ajuda muito.

## Como sincronizar

- **O anfitrião manda no jogo** (ele é o "servidor"): só ele simula os mobs, o dano, os drops e o ouro. Os outros mandam
  só comandos (andar, mirar, atacar). Assim ninguém trapaceia mandando "ganhei 1000 de ouro".
- **Interpolação:** os outros jogadores aparecem um pouquinho no passado (uns 100 ms), entre os dois últimos estados
  recebidos. Assim eles andam suave mesmo com 10 estados por segundo.

## Fontes

- [Supabase: limites do Realtime](https://supabase.com/docs/guides/realtime/limits)
- [Supabase: cotas do Realtime](https://supabase.com/docs/guides/realtime/quotas)
- [Gabriel Gambetta: arquitetura cliente-servidor](https://gabrielgambetta.com/client-server-game-architecture.html)
- [Gabriel Gambetta: interpolação de entidades](https://gabrielgambetta.com/entity-interpolation.html)
