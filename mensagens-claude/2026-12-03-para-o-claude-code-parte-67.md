# Para o Claude Code: Parte 67, o brilho mais fraco e a Floresta com a arte do ChatGPT (03/12)

**Modelo:** Opus 5.5, esforço **alto**. Cada parte pronta e testada vai para o `main`. Trabalhe sem perguntar.
**Ordem:** faça a **67.1 primeiro**, porque é rápida e o Pablo quer já. Depois termine o que estiver fazendo da 65 e da 66, e então faça a
**67.2**.

## 67.1. O destaque das áreas de clique, bem mais fraco
O brilho dourado ao passar o mouse nas telas novas (Reino, Mapa, Mercado, Forja, Guilda, Salão e Preparação) está **forte demais**.
O Pablo quer:
- **nada de contorno brilhante nem de brilho pulsando**;
- só um **clareado bem fraquinho** na área que vai ser clicada (por exemplo `brightness(1.08)` ou uma camada branca a uns 6 a 8% de
  opacidade, recortada no polígono);
- o cursor de mão (`pointer`) continua, para o jogador saber que dá para clicar;
- no teclado (Tab), o foco continua visível para acessibilidade, mas fino e discreto: 1 px dourado, sem brilho;
- no celular, o toque mostra o mesmo clareado por um instante.
Aplique em todas as telas e suba.

## 67.2. A Floresta da partida com os sprites do ChatGPT
O ChatGPT fez **56 folhas e mais de 900 peças** para a Floresta, mas elas **ainda não aparecem no jogo**: a Floresta da partida continua
com o desenho antigo. Elas estão em **`documentacao/arte-chatgpt/floresta/`**:
- `pecas/<código>/`: as peças recortadas, com fundo transparente;
- `folhas-transparentes/` e `folhas-originais/`: as folhas;
- `indice-de-recortes.csv`: o que cada peça é;
- `plano-da-floresta-chatgpt.md`: o plano dos **11 lugares**, com que folha vai em cada um;
- a prévia de tudo em `documentacao/arte-chatgpt/floresta-todas-as-folhas.png`.

O que fazer:
1. **Troque o desenho dos objetos da Floresta pelas peças**: as árvores (cada região com as suas espécies), as pedras, os arbustos, as
   flores, os cogumelos, os troncos, as ervas coletáveis (a folha 08B), a água e o rio, as pontes, as cachoeiras, as montanhas da borda,
   a costa, o acampamento e o forte goblin, a toca do Alfa, o ninho das aranhas com teias e casulos, o brejo e o covil do Ogro.
   - Siga o plano dos 11 lugares para cada região usar as peças dela.
   - Varie as peças para não repetir.
2. **O chão:** use os tiles de preenchimento (01A grama, 02A terra, 03A água, 05A brejo e 12A areia) no lugar das cores lisas. As
   transições entre um chão e outro são feitas em código, misturando as bordas com um pouco de dither; não precisa ficar perfeito.
3. **Mantenha o jogo igual por baixo:** as colisões, as paredes, as zonas, os mobs, os lugares de cada coisa e o tamanho do mapa.
   Só o desenho muda. A colisão de uma árvore fica no tronco (a copa passa por cima do jogador). Use a ordem de profundidade pelo y.
4. **Escala:** as peças foram feitas para o herói de 32 × 32. Confira com os heróis na tela de agora (Partes 29/30). Use **escala
   inteira** e o mesmo tamanho de pixel em tudo, sem misturar pixel grande com pixel pequeno.
5. **Desempenho é obrigatório:**
   - monte um **atlas** de texturas (uma ou poucas imagens grandes);
   - desenhe o chão numa camada estática;
   - mantenha o culling de quem está fora da tela;
   - no **Modo leve**, use menos peças decorativas e nenhuma animação.

   Rode o `testar:desempenho`, compare com antes e **não pode cair abaixo de 55 FPS** no computador nem travar no celular.
6. **Animações** das folhas que têm quadros: água, cachoeira, fogueiras, bolhas do brejo e vaga-lumes, no Modo detalhado.
7. **O mapa grande (Tab) e o minimapa** podem continuar como estão.
8. Prints de cada um dos 11 lugares, de dia e de noite, e no celular. Rode o `testar:floresta`, o `testar:paredes`, o `testar:armas`
   e o `testar:desempenho`.

**Atenção ao prazo:** a entrega é **hoje às 23h59**. A 67.2 é grande. Trabalhe num ramo `floresta-arte` e só leve para o `main` se tudo
passar até umas **21h30**. Se não ficar pronto, o `main` continua com a Floresta antiga (estável) e a arte nova sobe depois da
apresentação. Diga no relatório em que ponto parou.

Relatório curto: `mensagens-claude/2026-12-03-relatorio-parte-67.md`.
