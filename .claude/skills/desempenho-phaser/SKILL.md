---
name: desempenho-phaser
description: Medir e melhorar o desempenho do Jogo RPG (Phaser 4 + React) - FPS, engasgos, memória, tamanho do pacote e tempo da tela inicial; o checklist dos gargalos de sempre e como provar antes e depois. Use para "otimizar", "o jogo está pesado/lento/travando", "melhorar o FPS", "deixar leve no celular", "diminuir o pacote".
---

# Desempenho do Jogo RPG

Regra de ouro: **medir antes de mexer, e medir de novo depois** com os mesmos roteiros. O jogo não pode mudar em nada
para o jogador. Os caminhos partem de `programacao/`. O fundo teórico está em
`documentacao/aprendizados/phaser-desempenho.md`.

## 1. Medir (sempre os mesmos números)

```bash
npm run testar:desempenho   # todos os mobs juntos: FPS médio, o maior quadro, mobs ativos; computador, CPU 4× e celular
npm run medir:desempenho    # Parte 35: a Floresta normal, o pior caso, a memória, o tempo da tela inicial e o perfil
npm run build               # o tamanho de cada arquivo do pacote (e o gzip)
```

- Anote numa tabela: o caso, o FPS médio e o mínimo, o maior quadro (ms), a memória (MB), o tempo até a tela inicial
  e o tamanho do pacote inicial.
- O Edge escondido usa a placa de vídeo. Com `NAVEGADOR_GPU=0` ele desenha no processador e o FPS cai para uns 25:
  não compare números de jeitos diferentes.
- O perfil (`medir:desempenho`) grava um `.cpuprofile` em `testes-do-navegador/desempenho/`. Leia as funções que mais
  gastam (o "self time") antes de escolher o que mexer.

## 2. O checklist dos gargalos (procure nesta ordem)

1. `Graphics` com `clear()` + desenho a cada quadro: troque por uma textura gerada uma vez, ou redesenhe só quando
   mudar.
2. Objetos criados dentro do `update` (`new`, `{...}`, `[...]`, `filter`/`map` em listas grandes a cada quadro):
   reaproveite ou calcule menos vezes.
3. Mobs longe pensando: só os `mundo.desempenho.mobsAtivos` mais perto agem; os longe dormem (`raioAtivo`).
4. Colisão de todo mundo com todo mundo: use a grade de vizinhança (`regras/vizinhanca.js`).
5. Textos de dano: há um teto (`maximoDeNumeros`); reaproveite em vez de criar.
6. React: o HUD só muda quando o valor muda (compare antes de `setState`); nada por quadro.
7. Pacote: as telas pesadas com `lazy` (a Administração, o Ateliê, a justa, o Salão da Glória, a partida).
8. Imagens: WebP sem perda ou PNG com paleta; nunca reduzir com suavização (a pixel art estraga).

## 3. Provar que nada mudou

```bash
npm test && npm run lint && npm run build
npm run testar:floresta && npm run testar:armas && npm run testar:celular && npm run testar:desempenho
```

Coloque a tabela de antes e depois no relatório, com os mesmos casos.
