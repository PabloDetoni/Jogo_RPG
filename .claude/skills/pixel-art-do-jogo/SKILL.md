---
name: pixel-art-do-jogo
description: As regras de estilo da pixel art do Jogo RPG (a régua são os desenhos do Pablo) e como fazer ou conferir um desenho novo - personagem, NPC, mob, item, base do Ateliê - em 32 × 32 com o corpo de bloquinho, as mãos e os pés flutuando e o rosto liso com um detalhe. Use ao desenhar ou revisar arte, ao "fazer um NPC", "uma base do Ateliê", "converter uma imagem" ou "conferir se a arte está no estilo".
---

# Pixel art do Jogo RPG

A **régua** são os desenhos do Pablo, em `documentacao/arte-personagens/` (o `.png` 32 × 32 e a `_previa-8x.png`). As
regras completas para quem desenha fora (o ChatGPT) estão em `treinamento-chatgpt/LEIA-PRIMEIRO.md` (fora do git); o
fundo está em `documentacao/aprendizados/pixel-art.md`. **A aparência é decisão do Pablo**: o que você desenhar é
provisório até ele aprovar.

## Regras (confira cada uma)

1. Grid de verdade: todos os pixels do mesmo tamanho, sem degradê nem suavização.
2. Tamanhos: personagem, NPC e mob 32 × 32; item 16 × 16; chefe 64 × 64.
3. Contorno escuro de 1 px (`#202028`) por fora.
4. No máximo 16 cores, 2 ou 3 tons por cor, com a luz de cima e da esquerda. Use a paleta dos desenhos do Pablo.
5. **O corpo dos heróis** para todo humanoide (NPC também): o mesmo recorte de `dados/herois.js` (`pecasDoHeroi`): o
   corpo de 0 a 21 em y, as mãos em y 22 a 25 (x 6 a 10 e 21 a 25), os pés em y 28 a 31 (x 9 a 14 e 17 a 22).
   Mãos e pés soltos, flutuando.
6. **Rosto de NPC e de mob simples:** liso, sem dois olhos nem boca, com **um detalhe** (barba, chapéu, capuz com
   sombra, bigode, máscara).
7. Olhando para a direita (o jogo espelha); a arma em outro arquivo.
8. Animação de 2 quadros: o corpo desce 1 px e as mãos e os pés mexem (o jogo já faz isso em código, `regras/heroi.js`).

## Fazer um desenho em código (sem o PixelLab)

1. Escreva o desenho como uma grade de letras num script Python (cada letra uma cor), como em
   `documentacao/arte-amostra/gerador/` e `scripts/` (`gerarNpcs.py`, Parte 36).
2. Gere o `.png` 32 × 32, a `_previa-8x.png` e o `.atelie.json` (o formato do Ateliê: `scripts/conversorDeArte.mjs`,
   `projetoDoAtelie`), para o Pablo poder editar no Ateliê.
3. Confira no tamanho real do jogo (um print da partida ou do Reino), não só na prévia.

## Converter uma imagem de fora

```bash
npm run converter:arte -- caminho.png --tamanho 32 --nome <nome>
```

O passo a passo está em `documentacao/arte-personagens/COMO-CONVERTER.md`.
