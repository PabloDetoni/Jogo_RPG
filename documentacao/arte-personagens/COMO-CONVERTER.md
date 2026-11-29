# Como converter uma imagem do ChatGPT em pixel art de verdade

Para o Claude do chat ou o Claude Code. O Pablo pede uma arte ao ChatGPT, manda a imagem e diz "gostei desta". A
imagem vem "falsa": pixels de tamanhos diferentes, bordas borradas, fundo e tamanho errados. O comando abaixo a
transforma em pixel art de verdade, no grid do jogo, pronta para abrir no Ateliê.

## 1. Converter

Salve a imagem como PNG (se vier em JPG ou WEBP, abra no Paint e salve como PNG) e rode, na pasta `programacao/`:

```bash
npm run converter:arte -- caminho/da/imagem.png --tamanho 32 --nome cavaleiro-negro
```

- `--tamanho`: **32** para personagens e mobs, **16** para itens, **64** para chefes.
- `--itens`: grava em `documentacao/arte-itens/` (sem ele, em `documentacao/arte-personagens/`). Item fica no meio do
  grid; personagem fica com o pé embaixo.
- `--cores 16`: o máximo de cores (de 2 a 24; 16 é o normal). `--sem-cores-do-jogo`: não puxa as cores para as dos
  desenhos do Pablo.

Saem 4 arquivos com o nome dado:

| Arquivo | Para quê |
|---|---|
| `<nome>.atelie.json` | o projeto do Ateliê (abre e edita lá: aba Criação da Administração, ou `public/atelie/`) |
| `<nome>.png` | o PNG no tamanho do grid (o que entra no jogo) |
| `<nome>_previa-8x.png` | a prévia ampliada 8 vezes, com o xadrez de transparência atrás |
| `<nome>_lado-a-lado.png` | o original do ChatGPT e o resultado, lado a lado |

O comando também diz, numa linha, o que fez: o fundo que tirou (cor sólida, xadrez falso ou já transparente), o
tamanho do "pixel grande" que achou, quantas cores ficaram, quantos pixels soltos tirou e quantos pontos do contorno
fechou.

## 2. O que o conversor faz

1. **Tira o fundo:** a cor sólida ou o xadrez falso de transparência que domina a borda, num preenchimento a partir da
   borda (a mesma cor dentro do desenho fica).
2. **Acha o "pixel grande"** pelo espaçamento das bordas de cor (numa borda borrada, vale o meio dela) e põe o desenho
   no **grid real** do tamanho pedido. Se a imagem não tem uma grade clara, o desenho inteiro é encaixado no grid.
3. **Cada célula vira um pixel de uma cor só:** a cor que ocupa mais do miolo da célula, nunca meio pixel nem cor
   misturada. Um "pixel" bem maior que os outros vira vários pixels inteiros (2 × 2, por exemplo). Desenho maior que o
   grid diminui pela cor que ocupa mais de cada pedaço.
4. **Reduz a paleta:** junta as cores quase iguais (o ruído), deixa no máximo 16 a 24 e puxa cada uma para a cor dos
   desenhos do Pablo mais perto, quando estiver perto.
5. **Limpa:** tira os pixels soltos (sem nenhum vizinho) e fecha o contorno escuro, quando o desenho tem contorno.

Um desenho que já é pixel art de verdade (do tamanho do grid, transparente e com poucas cores, como os do Pablo) sai
idêntico.

## 3. Mostrar ao Pablo e ajustar

1. Mostre o `<nome>_lado-a-lado.png` e o `<nome>_previa-8x.png` ao Pablo.
2. Pergunte o que ele quer mudar: **uma cor** (qual e para qual), **um pedaço que ficou vazio ou sobrando**, **a
   proporção** (mais alto, mais largo, a cabeça maior), **o tamanho do grid**.
3. Ajuste:
   - cor, pedaço vazio ou pixel errado: no `<nome>.atelie.json`, que abre no Ateliê (ou, pelo código, mude os pixels da
     camada `layer-0`: RGBA em base64, linha por linha, 4 bytes por pixel) e exporte o PNG de novo;
   - proporção ou grid: rode o comando de novo com outro `--tamanho`, ou recorte a imagem original antes;
   - cores demais ou de menos: rode com outro `--cores`.
4. Repita até o Pablo aprovar. A arte aprovada vai para `documentacao/arte-aprovada/` e, para entrar no jogo, para
   `programacao/src/assets/arte/` com o nome da `documentacao/Lista_de_Arte_e_Som.md`.

## 4. Conferir o conversor

```bash
npm run converter:arte -- --testar
```

Gera duas imagens de exemplo (um desenho com "pixels" de 11, 12 e 13 px no xadrez falso e o mesmo desenho borrado e
com ruído no fundo branco), converte e confere que voltam ao desenho certo; converte também os 11 desenhos do Pablo e
confere que saem idênticos. Os arquivos ficam em `programacao/testes-do-navegador/converter-arte/`.
