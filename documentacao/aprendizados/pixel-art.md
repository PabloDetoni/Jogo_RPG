# Pixel art do jogo

A régua são os desenhos do Pablo, em `documentacao/arte-personagens/`. As regras completas para quem desenha fora
(o ChatGPT) estão em `treinamento-chatgpt/LEIA-PRIMEIRO.md`, que fica fora do git.

## Regras

1. **Grid de verdade:** todos os pixels do mesmo tamanho, sem degradê, borrado ou suavização nas linhas retas. Para
   ampliar, só por um número inteiro.
2. **Tamanhos:**
   - personagem, NPC e mob: 32 × 32;
   - item: 16 × 16;
   - chefe: 64 × 64.

   Num 32 × 32, a cabeça grande (o estilo "cabeçudinho") ajuda a reconhecer o personagem pequeno na tela.
3. **Contorno:** escuro, de 1 pixel (`#202028`), por fora. Por dentro, o contorno pode ser a cor mais escura da parte da
   frente (o contorno seletivo), o que deixa o desenho menos "pesado".
4. **Poucas cores:** até 16 por desenho, com 2 ou 3 tons por cor. A luz vem de cima e da esquerda: o tom claro em cima
   e o escuro embaixo.
5. **Rostos:** os NPCs e os mobs simples não têm dois olhos nem boca. O rosto é liso, com **um detalhe** que diz quem é
   (uma barba, um chapéu, um capuz com sombra). Assim ele fica legível em 32 × 32 e combina com os heróis.
6. **Corpo:** um bloquinho com as mãos e os pés soltos, flutuando. Desenhado sempre olhando para a direita (o jogo
   espelha), com a arma em outro arquivo.
7. **Animação:** 2 quadros (o corpo desce 1 px e as mãos e os pés mexem). O ataque tem de 2 a 4 quadros.
8. **Legibilidade antes de enfeite:** confira o desenho no tamanho real do jogo (os 32 px na escala da partida), e não
   só na prévia ampliada 8 vezes.

## Fontes

- [Lospec: contornos em pixel art](https://lospec.com/articles/pixel-art-outlines)
- [Lospec: contornos com cor (o contorno seletivo)](https://lospec.com/articles/pixel-art-outlines-part-2-using-color)
- [Oito jeitos de melhorar personagens em pixel art](https://www.moddb.com/games/innkeep/tutorials/eight-ways-to-improve-your-pixel-art-characters)
- [Pixel art para game dev](https://alaingalvan.medium.com/pixel-art-design-for-game-dev-32d22c83a296)
