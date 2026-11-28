# Amostra de pixel art (Parte 17, 28/11/2026): para o Pablo aprovar

**Só uma amostra. Nada daqui entra no jogo** até o Pablo aprovar o estilo. Feita no estilo dos personagens dele
([arte-personagens](../arte-personagens/README.md)): contorno escuro igual ao deles (32, 32, 40) e 2 a 3 tons por cor,
com a paleta tirada dos próprios personagens (os verdes do Arqueiro, os marrons, os cinzas do Tanque, os azuis do Mago).

## As regras que a amostra segue
- **Escala única:** todo pixel do jogo do mesmo tamanho na tela. Os personagens têm 32 × 32; uma árvore tem 64 × 64 ou
  64 × 96, uma pedra 32 × 32, mas um pixel da árvore é do tamanho de um pixel do cavaleiro.
- **Blocos que se repetem (como no Minecraft):** 32 × 32, encaixando uns nos outros.

## O que tem aqui
Cada peça tem o PNG (o tamanho de verdade), a prévia 8× (`_previa-8x.png`) e o original do Ateliê (`.atelie.json`, que
abre e edita no Ateliê Pixel RPG). A água e a beira têm 3 quadros (`_quadros.png`, a folha com os 3 lado a lado).

| Peça | Tamanho | Arquivo |
|---|---|---|
| Grama (3 variações; a 3 com florzinhas) | 32 × 32 | `bloco-grama-1`, `-2`, `-3` |
| Terra da trilha | 32 × 32 | `bloco-terra-trilha` |
| Água animada (3 quadros) | 32 × 32 | `bloco-agua-animada` |
| Beira d'água (3 quadros; virada, serve para o outro lado do rio) | 32 × 32 | `bloco-beira-dagua` |
| Árvore redonda | 64 × 64 | `arvore-redonda-64x64` |
| Pinheiro | 64 × 96 | `arvore-alta-64x96` |
| Pedras (pequena, média e grande com musgo) | 32 × 32 | `pedra-1`, `pedra-2`, `pedra-3-com-musgo` |
| Arbustos (um com frutinhas) | 32 × 32 | `arbusto`, `arbusto-com-frutinhas` |
| Tronco caído | 64 × 32 | `tronco-caido-64x32` |
| Ponte | 96 × 32 | `ponte-96x32` |

## A cena de prova
- `cena-de-prova-640x384.png`: um pedaço de floresta de 20 × 12 blocos, com os 5 personagens do Pablo no tamanho real.
- `cena-de-prova-1366x768.png`: a mesma cena como apareceria no jogo numa tela de 1366 × 768 (cada pixel em 2 × 2).

## Como foi feita
Desenhada pixel a pixel por um programa (sem gerador de imagem e sem PixelLab), com a paleta e o contorno dos
personagens. Se o Pablo aprovar o estilo, o resto (mobs, NPCs, a Floresta inteira, ícones) segue o mesmo caminho; se
não, as peças abrem no Ateliê para ele ajustar.
