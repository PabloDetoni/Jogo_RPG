# Phaser 4: desempenho

**O que mais pesa no nosso jogo** (medido com o `testar:desempenho`, Parte 26): muitos mobs pensando e andando ao
mesmo tempo, a busca de caminho e os objetos criados e destruídos a cada golpe (números de dano, partículas, tiros).

## Regras

1. **Desenho em lotes:** o Phaser 4 junta num só "draw" os sprites que usam a mesma textura, o mesmo modo de mistura e
   o mesmo shader. Trocar de textura a toda hora quebra o lote. Prefira um atlas (uma imagem com várias peças) e
   troque só o quadro (`setFrame`).
2. **`Graphics` redesenhado a cada quadro é caro**, porque ele refaz a geometria no processador.
   - Se o desenho não muda, gere uma textura uma vez (`generateTexture`) e use uma `Image`.
   - Se muda pouco, redesenhe só quando mudar.
3. **O que está fora da câmera:** esconda o que está longe (`setVisible(false)`) e pare a lógica dele
   (`setActive(false)`). O nosso jogo já faz isso:
   - os mobs longe dormem (`raioAtivo`);
   - só os `mobsAtivos` mais perto pensam;
   - os desenhos fora da tela somem (`definirVisivel`).
4. **Reaproveitar em vez de criar e destruir** (pool): números de dano, tiros e partículas são escondidos e usados de
   novo. Criar objetos dentro do `update` gera lixo, e o coletor de lixo do navegador faz o jogo "engasgar".
5. **Timers e tweens que ficam rodando:** todo `tweens.add` com `repeat: -1` e todo `time.addEvent` precisam ser
   parados no `destruir()`. O tween de um objeto destruído continua custando.
6. **Pixel art nítida:**
   - a escala inteira deixa o pixel nítido;
   - o `roundPixels` evita tremer em meio pixel;
   - a textura de pixel art usa o filtro `NEAREST` (`pixelArt: true` na configuração do Phaser, ou
     `texture.setFilter(NEAREST)`).
7. **Medir antes de mexer:**
   - o FPS médio e o mínimo;
   - o maior intervalo entre dois quadros (o "engasgo");
   - a memória (`performance.memory`, no Edge);
   - o perfil do navegador (o `Profiler` pelo protocolo de depuração, o mesmo que os roteiros usam).

## Fontes

- [Phaser 4: conceitos do renderizador](https://phaser.io/tutorials/phaser-4-rendering-concepts)
- [Phaser 4: o renderizador novo](https://phaser.io/news/2026/04/phaser-4-renderer-faster-cleaner-and-built-for-modern-games)
- [Phaser 4: SpriteGPULayer e desempenho](https://phaser.io/news/2026/05/phaser4-spritegpulayer-performance)
- [Guia de desempenho do Phaser (terceiros)](https://generalistprogrammer.com/tutorials/phaser-performance-optimization-guide)
- [PixiJS: dicas de desempenho (o mesmo princípio dos lotes)](https://pixijs.com/8.x/guides/concepts/performance-tips)
