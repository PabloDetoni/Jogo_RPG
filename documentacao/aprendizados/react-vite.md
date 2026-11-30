# React + Vite: o pacote e a interface

## Regras

1. **As telas pesadas vêm à parte:** com `React.lazy(() => import('./Tela.jsx'))` e um `<Suspense>`, o Vite gera um
   arquivo separado, que só é baixado quando a tela abre.
   - Já é assim com o Phaser (a partida) e com a Administração.
   - Vale também para a justa, o Ateliê e o Salão da Glória.
   - A Tela inicial precisa ser leve.
2. **Medir o pacote:**
   - o `npm run build` mostra o tamanho de cada arquivo, inclusive comprimido (gzip);
   - para ver o que tem dentro de cada arquivo, o `rollup-plugin-visualizer` (instalado só para o desenvolvimento) gera
     um mapa;
   - sem instalar nada, dá para olhar a pasta `dist/assets`.
3. **A interface por cima do canvas:** o HUD do React só deve mudar quando um valor muda. A ponte manda a situação 8
   vezes por segundo: compare antes do `setState` e use `memo` nos pedaços que não mudam. Nada de `setState` a cada
   quadro.
4. **Imagens:**
   - as peças do Pablo em WebP sem perda (já é assim);
   - a pixel art em PNG com paleta;
   - nunca reduzir uma imagem com suavização.

## Fontes

- [React: lazy](https://react.dev/reference/react/lazy)
- [Vite: build e divisão do código](https://vite.dev/guide/build)
- [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer)
