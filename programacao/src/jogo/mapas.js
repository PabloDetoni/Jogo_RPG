import * as Phaser from 'phaser'
import { coresDaArena } from '../dados/arenaDeTeste.js'
import { arteDaFloresta } from '../dados/arte.js'
import { chaveDaArte, escolherPedra, gramaDaRegiao } from '../regras/arte.js'
import { AGUA, MAR, MONTANHA, retangulosDoTipo } from '../regras/terreno.js'
import { criarSorteio, dentroDaRegiao } from '../regras/mundo.js'
import { imagemDaArte, texturaDaArte } from './arte.js'
import { camadas } from './efeitos.js'
import { mundo } from '../dados/balanceamento.js'

// Desenho da Floresta (Fase 3). Só desenho: as hitboxes dos obstáculos ficam na cena (zonas invisíveis), como pede
// o CLAUDE.md, e trocar a arte depois não mexe no acerto. Até a arte chegar, cada região tem um tom de verde, a mata
// fechada é escura (o fundo da câmera) com copas na beira, as árvores são copas redondas e as pedras, retângulos cinza.
// Com a arte (dados/arte.js, arteDaFloresta), cada parte troca sozinha: o chão vira os tiles de grama (com o tom da
// região), a mata o tile dela, a beira e as árvores as imagens de árvore e arbusto, e as pedras as de pedra (ou um
// tronco caído, nas pedras compridas). As árvores soltas ficam na ordem certa com os bonecos (quem passa atrás some
// atrás da copa, que fica transparente na frente do Líder: CenaArena.atualizarCopas).
//
// Desempenho (TEST-005): cada enfeite é uma imagem feita uma vez só (textura) e só posicionada, o jeito mais barato
// de desenhar. O mapa é dividido em pedaços; a cena esconde os pedaços fora da tela (cena.pedacosDoChao). O chão com
// tiles é uma textura de 8 × 8 tiles sorteados uma vez, repetida (TileSprite), e não um objeto por tile.

const tamanhoDoPedaco = 1200

// Texturas dos enfeites, feitas uma vez por jogo: brancas (a cor vem do tint) ou já pintadas (a árvore)
function criarTexturasDaFloresta(cena, cores) {
  if (cena.textures.exists('floresta-copa')) return
  const desenho = cena.add.graphics()
  // Copa da beira da mata: círculo branco com contorno escuro (o tint dá o verde)
  desenho.fillStyle(0xffffff, 1).fillCircle(66, 66, 64)
  desenho.lineStyle(3, 0x000000, 0.35).strokeCircle(66, 66, 63)
  desenho.generateTexture('floresta-copa', 132, 132)
  desenho.clear()
  // Mancha do chão: elipse branca (o tint dá o verde da região)
  desenho.fillStyle(0xffffff, 1).fillEllipse(128, 64, 256, 128)
  desenho.generateTexture('floresta-mancha', 256, 128)
  desenho.clear()
  // Árvore solta: sombra, tronco, copa e um brilho (desenhada num quadrado de 100; a imagem é esticada ao tamanho)
  desenho.fillStyle(0x000000, 0.22).fillEllipse(56, 86, 112, 44)
  desenho.fillStyle(cores.tronco, 1).fillRect(38, 50, 24, 42)
  desenho.fillStyle(cores.arvore, 1).fillCircle(50, 42, 52)
  desenho.lineStyle(3, coresDaArena.contorno, 0.6).strokeCircle(50, 42, 51)
  desenho.fillStyle(cores.copaClara, 0.85).fillCircle(34, 26, 20)
  desenho.generateTexture('floresta-arvore', 116, 112)
  desenho.clear()
  // Acampamento goblin (Parte 6b): o tronco da paliçada visto de cima (o corte, com os anéis) e as pedras da fogueira
  desenho.fillStyle(0x000000, 0.22).fillCircle(22, 24, 18)
  desenho.fillStyle(cores.palicada, 1).fillCircle(20, 20, 18)
  desenho.lineStyle(2.5, coresDaArena.contorno, 0.9).strokeCircle(20, 20, 17)
  desenho.fillStyle(cores.palicadaClara, 1).fillCircle(20, 20, 11)
  desenho.lineStyle(1.5, cores.palicada, 1).strokeCircle(20, 20, 6)
  desenho.generateTexture('floresta-palicada', 42, 44)
  desenho.clear()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    desenho.fillStyle(cores.fogueiraPedra, 1).fillCircle(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24, 7)
    desenho.lineStyle(1.5, coresDaArena.contorno, 0.8).strokeCircle(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24, 7)
  }
  desenho.fillStyle(0x2b1d1a, 1).fillCircle(32, 32, 17)
  desenho.generateTexture('floresta-fogueira', 64, 64)
  desenho.destroy()
}

// A textura grande do chão: 8 × 8 tiles sorteados entre as variações de grama (a primeira aparece mais), com flores de
// vez em quando. Feita uma vez por conjunto de variações; devolve o nome e o lado de um tile na imagem.
function texturaDoChao(cena, chaves, sorteio) {
  const fontes = chaves.map((chave) => cena.textures.get(texturaDaArte(chave)).getSourceImage())
  const lado = Math.max(1, fontes[0].height)
  const nome = `chao:${chaves.join('+')}`
  if (cena.textures.exists(nome)) return { nome, lado }
  const n = arteDaFloresta.tilesPorBloco
  const tela = cena.textures.createCanvas(nome, lado * n, lado * n)
  const pincel = tela.getContext()
  pincel.imageSmoothingEnabled = false
  const chaveDasFlores = chaveDaArte(arteDaFloresta.flores)
  const flores = cena.arte.disponiveis.has(chaveDasFlores) ? cena.textures.get(texturaDaArte(chaveDasFlores)).getSourceImage() : null
  for (let linha = 0; linha < n; linha++) {
    for (let coluna = 0; coluna < n; coluna++) {
      const fonte = sorteio() < 0.6 ? fontes[0] : fontes[Math.floor(sorteio() * fontes.length)]
      pincel.drawImage(fonte, coluna * lado, linha * lado, lado, lado)
      if (flores && sorteio() < arteDaFloresta.chanceDeFlores) pincel.drawImage(flores, coluna * lado, linha * lado, lado, lado)
    }
  }
  tela.refresh()
  tela.setFilter(Phaser.Textures.FilterMode.NEAREST)
  return { nome, lado }
}

export function desenharFloresta(cena, mapa) {
  const { cores } = mapa
  criarTexturasDaFloresta(cena, cores)
  const sorteio = criarSorteio(mapa.semente + 7)
  const entre = (min, max) => min + (max - min) * sorteio()
  const disponiveis = cena.arte?.disponiveis ?? new Set()
  const { tamanhoDoTile, escalaDaArte } = arteDaFloresta
  // (Parte 18) as variações de cada peça que existem na pasta da arte
  const imagens = (nomes) => nomes.map((nome) => imagemDaArte(cena, nome)).filter(Boolean)
  const umaDe = (lista) => lista[Math.floor(sorteio() * lista.length)]

  // Pedaços do chão: cada enfeite vai para o pedaço onde fica o centro dele (a cena esconde os pedaços fora da tela)
  const pedacos = new Map()
  const guardar = (objeto, x, y) => {
    const c = Math.floor(x / tamanhoDoPedaco)
    const l = Math.floor(y / tamanhoDoPedaco)
    const chave = `${c},${l}`
    if (!pedacos.has(chave)) {
      // Folga: um enfeite pode passar um pouco da beira do pedaço
      pedacos.set(chave, { objetos: [], visivel: true, x0: c * tamanhoDoPedaco - 200, y0: l * tamanhoDoPedaco - 200, x1: (c + 1) * tamanhoDoPedaco + 200, y1: (l + 1) * tamanhoDoPedaco + 200 })
    }
    pedacos.get(chave).objetos.push(objeto)
    return objeto
  }
  // Floresta em leque (Parte 19): o mapa é grande; os retângulos do chão viram pedaços do tamanho dos pedaços da tela,
  // para a cena esconder o que está longe (TEST-005)
  const leque = Boolean(mapa.borda)
  const emPedacos = (r) => {
    if (!leque) return [r]
    const lista = []
    const x0 = r.x - r.largura / 2
    const y0 = r.y - r.altura / 2
    for (let x = x0; x < x0 + r.largura; x = (Math.floor(x / tamanhoDoPedaco) + 1) * tamanhoDoPedaco) {
      const x1 = Math.min(x0 + r.largura, (Math.floor(x / tamanhoDoPedaco) + 1) * tamanhoDoPedaco)
      for (let y = y0; y < y0 + r.altura; y = (Math.floor(y / tamanhoDoPedaco) + 1) * tamanhoDoPedaco) {
        const y1 = Math.min(y0 + r.altura, (Math.floor(y / tamanhoDoPedaco) + 1) * tamanhoDoPedaco)
        lista.push({ x: (x + x1) / 2, y: (y + y1) / 2, largura: x1 - x, altura: y1 - y })
      }
    }
    return lista
  }
  const noPedaco = (objeto, x, y) => (leque ? guardar(objeto, x, y) : objeto)

  // A água (Parte 19): o mar em volta do leque e os rios, animada (3 quadros), embaixo de tudo
  const { largura: larguraDoMapa, altura: alturaDoMapa } = mapa.tamanho
  if (leque) {
    const aguas = imagens(arteDaFloresta.agua.quadros)
    if (aguas.length) {
      const agua = cena.add.tileSprite(larguraDoMapa / 2, alturaDoMapa / 2, larguraDoMapa, alturaDoMapa, aguas[0].textura).setTileScale(escalaDaArte).setDepth(camadas.manchas - 16)
      let quadro = 0
      cena.time.addEvent({
        delay: arteDaFloresta.agua.msPorQuadro,
        loop: true,
        callback: () => {
          // Parte 26: no modo leve, a água e as cachoeiras ficam paradas
          if (cena.ponte?.modoLeve) return
          quadro = (quadro + 1) % aguas.length
          agua.setTexture(aguas[quadro].textura)
          for (const cachoeira of cena.cachoeiras ?? []) cachoeira.imagem.setTexture(cachoeira.quadros[quadro % cachoeira.quadros.length].textura)
        },
      })
    }
  }

  // A mata fechada: o tile dela embaixo das regiões; sem ele, o fundo da câmera (a mesma cor, sem desenhar). No leque, só
  // onde há mata (o resto é água ou chão)
  const mata = imagemDaArte(cena, arteDaFloresta.mata)
  if (leque) {
    for (const r of retangulosDoTipo(mapa.terreno, 0).flatMap(emPedacos)) {
      const objeto = mata
        ? cena.add.tileSprite(r.x, r.y, r.largura, r.altura, mata.textura).setTileScale(escalaDaArte).setTilePosition((r.x - r.largura / 2) / escalaDaArte, (r.y - r.altura / 2) / escalaDaArte)
        : cena.add.rectangle(r.x, r.y, r.largura, r.altura, cores.mata)
      guardar(objeto.setDepth(camadas.manchas - 14), r.x, r.y)
    }
  } else if (mata) {
    cena.add
      .tileSprite(larguraDoMapa / 2, alturaDoMapa / 2, larguraDoMapa, alturaDoMapa, mata.textura)
      .setTileScale(escalaDaArte)
      .setDepth(camadas.manchas - 14)
  }

  // A cadeia de montanhas (Parte 23): o chão de pedra e os picos perto da Floresta
  if (leque) desenharMontanhas(cena, mapa, guardar, emPedacos, escalaDaArte, sorteio)

  // O chão de cada região: os tiles de grama com o tom dela, ou o tom de verde de hoje
  // (de trás para a frente: onde duas zonas se sobrepõem, a primeira da lista fica por cima, como em regiaoEm)
  const comGrama = new Set()
  const chaoDosPoligonos = cena.add.graphics().setDepth(camadas.manchas - 12)
  for (const regiao of [...mapa.regioes].reverse()) {
    const { x0, x1, y0, y1 } = regiao
    const grama = gramaDaRegiao(disponiveis, regiao.id)
    if (grama) {
      comGrama.add(regiao.id)
      const chao = texturaDoChao(cena, grama.chaves, sorteio)
      // Floresta grande (Parte 5): a grama cobre só as casas da zona (retângulos do terreno), não a caixa do polígono
      const indice = mapa.regioes.indexOf(regiao)
      const retangulos = mapa.terreno ? retangulosDoTipo(mapa.terreno, indice + 1).flatMap(emPedacos) : [{ x: (x0 + x1) / 2, y: (y0 + y1) / 2, largura: x1 - x0, altura: y1 - y0 }]
      // (o deslocamento do tile, em px da textura, faz os pedaços vizinhos continuarem o mesmo desenho)
      const escalaDoTile = tamanhoDoTile / chao.lado
      for (const pedaco of retangulos) {
        const objeto = cena.add
          .tileSprite(pedaco.x, pedaco.y, pedaco.largura, pedaco.altura, chao.nome)
          .setTilePosition((pedaco.x - pedaco.largura / 2) / escalaDoTile, (pedaco.y - pedaco.altura / 2) / escalaDoTile)
          .setTileScale(escalaDoTile)
          .setTint(grama.tinta)
          .setDepth(camadas.manchas - 12)
        noPedaco(objeto, pedaco.x, pedaco.y)
      }
    } else if (regiao.poligono) {
      // Floresta grande (Parte 5): o chão é o polígono da zona
      chaoDosPoligonos.fillStyle(regiao.chao, 1).fillPoints(regiao.poligono.map(([x, y]) => ({ x, y })), true)
    } else {
      cena.add.rectangle((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, regiao.chao).setDepth(camadas.manchas - 12)
    }
  }

  // A beira d'água curva, os penhascos sobre o mar e as cachoeiras (Parte 19)
  if (leque) desenharBeiras(cena, mapa, guardar, escalaDaArte)

  // Manchas de verde mais escuro no chão de cada região (só sem os tiles: a grama já tem as variações dela)
  for (const regiao of mapa.regioes.filter((uma) => !comGrama.has(uma.id))) {
    const area = (regiao.x1 - regiao.x0) * (regiao.y1 - regiao.y0)
    const quantas = Math.round(area / 110000)
    for (let i = 0; i < quantas; i++) {
      const x = entre(regiao.x0 + 60, regiao.x1 - 60)
      const y = entre(regiao.y0 + 60, regiao.y1 - 60)
      if (regiao.poligono && !dentroDaRegiao(regiao, { x, y })) continue
      const mancha = cena.add.image(x, y, 'floresta-mancha').setTint(regiao.mancha).setDisplaySize(entre(120, 300), entre(60, 150))
      guardar(mancha.setDepth(camadas.manchas - 6), x, y)
    }
  }

  // Enfeites soltos no chão (Parte 18): cogumelos, pedrinhas, tocos e arbustos, sorteados com a semente do mapa (o chão
  // não parece um ladrilho repetido). Não bloqueiam; ficam embaixo de quem anda.
  const enfeites = imagens(arteDaFloresta.enfeites.nomes)
  if (enfeites.length) {
    for (const regiao of mapa.regioes) {
      const quantos = Math.round(((regiao.x1 - regiao.x0) * (regiao.y1 - regiao.y0)) / arteDaFloresta.enfeites.areaPorEnfeite)
      for (let i = 0; i < quantos; i++) {
        const x = entre(regiao.x0, regiao.x1)
        const y = entre(regiao.y0, regiao.y1)
        if (regiao.poligono && !dentroDaRegiao(regiao, { x, y })) continue
        const imagem = umaDe(enfeites)
        const enfeite = cena.add.image(x, y, imagem.textura).setOrigin(0.5, 0.8).setScale(escalaDaArte).setFlipX(sorteio() < 0.5).setDepth(camadas.manchas - 5)
        cena.enfeitesDoChao = [...(cena.enfeitesDoChao ?? []), enfeite]
        guardar(enfeite, x, y)
      }
    }
  }

  // Copas na beira da mata (com a arte, árvores e arbustos)
  const arvore = imagemDaArte(cena, arteDaFloresta.arvore)
  const arbusto = imagemDaArte(cena, arteDaFloresta.arbusto)
  const daBeira = imagens(arteDaFloresta.arvoresDaBeira)
  const copa = (x, y) => {
    if (daBeira.length) {
      // Parte 18: as árvores da arte, na escala única, viradas para um lado ou outro
      const imagem = umaDe(daBeira)
      guardar(cena.add.image(x, y, imagem.textura).setOrigin(0.5, 0.78).setScale(escalaDaArte).setFlipX(sorteio() < 0.5).setDepth(camadas.manchas - 4), x, y)
      return
    }
    if (arvore || arbusto) {
      const imagem = arbusto && (!arvore || sorteio() < 0.35) ? arbusto : arvore
      const largura = entre(70, 110)
      const objeto = cena.add
        .image(x, y, imagem.textura)
        .setOrigin(0.5, 0.75)
        .setScale(largura / imagem.largura)
        .setFlipX(sorteio() < 0.5)
      guardar(objeto.setDepth(camadas.manchas - 4), x, y)
      return
    }
    const tamanho = entre(76, 132)
    const imagem = cena.add.image(x, y, 'floresta-copa').setTint(sorteio() < 0.5 ? cores.copa : cores.copaClara).setDisplaySize(tamanho, tamanho)
    guardar(imagem.setDepth(camadas.manchas - 4), x, y)
  }

  // Beira da mata (Parte 5): uma copa em cada lado de casa de mata encostado no chão (regras/terreno.js, beiraDaMata)
  for (const ponto of mapa.beiraDaMata ?? []) copa(ponto.x + entre(-14, 14), ponto.y + entre(-14, 14))

  // Árvores e pedras soltas (as hitboxes são os retângulos; o desenho cabe neles)
  cena.copas = []
  const tronco = imagemDaArte(cena, arteDaFloresta.tronco)
  // Parte 18: a árvore pela largura da hitbox (uma faixa de tamanhos para cada variação)
  const faixasDeArvore = arteDaFloresta.arvores.map((faixa) => ({ ate: faixa.ate, imagens: imagens(faixa.nomes) })).filter((faixa) => faixa.imagens.length)
  const arvoreDaLargura = (largura) => {
    const faixa = faixasDeArvore.find((uma) => largura <= uma.ate) ?? faixasDeArvore.at(-1)
    return faixa ? umaDe(faixa.imagens) : arvore
  }
  // (a mata, o rio e o mar são paredes do terreno: desenhados lá em cima, não aqui)
  for (const obstaculo of mapa.obstaculos.filter((um) => um.tipo !== 'mata' && um.tipo !== 'agua' && um.tipo !== 'mar' && um.tipo !== 'montanha')) {
    const { x, y, largura, altura } = obstaculo
    if (obstaculo.tipo === 'arvore') {
      const desenho = arvoreDaLargura(largura)
      if (desenho) {
        // O tronco embaixo, na hitbox, e a copa crescendo para cima; a profundidade é a da base (como os bonecos).
        // Com a arte da Parte 18, na escala única (sem esticar)
        const base = y + altura / 2
        const imagem = cena.add
          .image(x, base + 4, desenho.textura)
          .setOrigin(0.5, 1)
          .setScale(faixasDeArvore.length ? escalaDaArte : (largura * arteDaFloresta.larguraDaArvore) / desenho.largura)
          .setFlipX(sorteio() < 0.5)
          .setDepth(base)
        guardar(imagem, x, y)
        const meia = imagem.displayWidth * 0.42
        cena.copas.push({ imagem, x0: x - meia, x1: x + meia, topo: base - imagem.displayHeight, base, topoDaHitbox: y - altura / 2, atras: false, transparencia: arteDaFloresta.transparenciaDaCopa })
      } else {
        const imagem = cena.add.image(x + largura * 0.06, y, 'floresta-arvore').setDisplaySize(largura * 1.16, altura * 1.12)
        guardar(imagem.setDepth(camadas.manchas - 2), x, y)
      }
      continue
    }
    // Acampamento goblin (Parte 6b): os troncos da paliçada e a fogueira, com o fogo piscando
    if (obstaculo.tipo === 'palicada') {
      guardar(cena.add.image(x, y, 'floresta-palicada').setDisplaySize(largura * 1.2, altura * 1.25).setDepth(camadas.manchas - 2), x, y)
      continue
    }
    if (obstaculo.tipo === 'muro') {
      // Muro do forte (Parte 6c): pedra cinza com a sombra e a beirada clara em cima
      guardar(cena.add.rectangle(x + 5, y + 7, largura, altura, 0x000000, 0.22).setDepth(camadas.manchas - 3), x, y)
      guardar(cena.add.rectangle(x, y, largura, altura, cores.muro).setStrokeStyle(2, coresDaArena.contorno).setDepth(camadas.manchas - 2), x, y)
      guardar(cena.add.rectangle(x, y - altura / 2 + 5, largura - 6, 5, cores.muroClaro).setDepth(camadas.manchas - 1), x, y)
      continue
    }
    if (obstaculo.tipo === 'fogueira') {
      // Parte 29: do tamanho da base (antes 1,6 vez), em proporção com os heróis
      const lado = largura * arteDaFloresta.fogueiraNaTela
      guardar(cena.add.image(x, y, 'floresta-fogueira').setDisplaySize(lado, lado).setDepth(camadas.manchas - 2), x, y)
      const fogo = cena.add.circle(x, y - 2, lado * 0.2, cores.fogo).setDepth(camadas.manchas - 1)
      const miolo = cena.add.circle(x, y, lado * 0.11, cores.fogoClaro).setDepth(camadas.manchas - 1)
      cena.tweens.add({ targets: [fogo, miolo], scale: { from: 0.85, to: 1.15 }, alpha: { from: 0.8, to: 1 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.InOut' })
      guardar(fogo, x, y)
      guardar(miolo, x, y)
      continue
    }
    // Pedra comprida pode virar um tronco caído (só desenho; bloqueia do mesmo jeito)
    const comprida = largura >= altura * 1.8
    const chave = tronco && comprida && sorteio() < 0.5 ? chaveDaArte(arteDaFloresta.tronco) : escolherPedra(disponiveis, largura)
    if (chave) {
      // a pedra (ou o tronco) na escala única da arte, com o pé na base da hitbox; profundidade pela base, como as árvores
      const base = y + altura / 2
      guardar(cena.add.image(x, base + 6, texturaDaArte(chave)).setOrigin(0.5, 1).setScale(escalaDaArte).setFlipX(sorteio() < 0.5).setDepth(base), x, y)
      continue
    }
    guardar(cena.add.rectangle(x + 6, y + 8, largura, altura, 0x000000, 0.22).setDepth(camadas.manchas - 3), x, y)
    guardar(cena.add.rectangle(x, y, largura, altura, cores.pedra).setStrokeStyle(2, coresDaArena.contorno).setDepth(camadas.manchas - 2), x, y)
    guardar(cena.add.rectangle(x, y - altura / 2 + 7, largura - 12, 6, 0xffffff, 0.25).setDepth(camadas.manchas - 1), x, y)
  }

  // As torres do forte (Parte 6c): um tablado de madeira no canto, onde o arqueiro fica (só desenho: não bloqueia)
  for (const acampamento of mapa.acampamentos ?? []) {
    for (const torre of acampamento.torres ?? []) {
      const lado = mundo.forte.torre
      guardar(cena.add.rectangle(torre.x + 6, torre.y + 8, lado, lado, 0x000000, 0.25).setDepth(camadas.manchas - 3), torre.x, torre.y)
      guardar(cena.add.rectangle(torre.x, torre.y, lado, lado, cores.palicada).setStrokeStyle(3, coresDaArena.contorno).setDepth(camadas.manchas - 2), torre.x, torre.y)
      for (const d of [-lado / 4, 0, lado / 4]) guardar(cena.add.rectangle(torre.x, torre.y + d, lado - 8, 2, cores.palicadaClara).setDepth(camadas.manchas - 1), torre.x, torre.y)
    }
  }

  // As pontes sobre os rios (Parte 19): a de tábuas atravessadas, por cima da água e embaixo de quem anda
  for (const ponte of mapa.pontes ?? []) {
    const imagem = imagemDaArte(cena, ponte.deitada ? arteDaFloresta.ponte.deitada : arteDaFloresta.ponte.emPe)
    if (!imagem) {
      guardar(cena.add.rectangle(ponte.x, ponte.y, ponte.largura, ponte.altura * 0.75, cores.tronco).setStrokeStyle(3, coresDaArena.contorno).setDepth(camadas.manchas - 3), ponte.x, ponte.y)
      continue
    }
    // Parte 23: a ponte comprida (rio torto) são cópias da imagem emendadas ao longo do comprimento, na escala da arte
    const comprimentoDaImagem = (ponte.deitada ? imagem.largura : imagem.altura) * escalaDaArte
    const comprimento = ponte.deitada ? ponte.largura : ponte.altura
    const copias = Math.max(1, Math.ceil(comprimento / comprimentoDaImagem))
    const passo = copias > 1 ? (comprimento - comprimentoDaImagem) / (copias - 1) : 0
    for (let i = 0; i < copias; i++) {
      const d = -((copias - 1) * passo) / 2 + i * passo
      const x = ponte.x + (ponte.deitada ? d : 0)
      const y = ponte.y + (ponte.deitada ? 0 : d)
      guardar(cena.add.image(x, y, imagem.textura).setScale(escalaDaArte).setDepth(camadas.manchas - 3), x, y)
    }
  }

  cena.pedacosDoChao = [...pedacos.values()]
}

// As beiras da água (Parte 19). A grade de desenho tem tiles de 40 px (meia casa do terreno); cada canto de tile é
// terra se alguma casa do terreno que encosta nele não é água. Nos tiles da água com canto de terra vai a beira curva
// certa (16 jeitos, pelos cantos, como os autotiles do Stardew Valley); no mar logo abaixo da terra, o penhasco; onde
// o rio encontra o mar, a cachoeira (animada junto com a água).
function desenharBeiras(cena, mapa, guardar, escala) {
  const { terreno } = mapa
  const { colunas, linhas, tipos, celula } = terreno
  const meio = celula / 2
  const tipo = (c, l) => (c < 0 || l < 0 || c >= colunas || l >= linhas ? MAR : tipos[l * colunas + c])
  const ehAgua = (t) => t >= AGUA
  const vizinhas = (i) => (i % 2 === 0 ? [i / 2 - 1, i / 2] : [(i - 1) / 2])
  const terraNoCanto = (i, j) => vizinhas(i).some((c) => vizinhas(j).some((l) => !ehAgua(tipo(c, l))))
  const beira = imagemDaArte(cena, arteDaFloresta.agua.beira)
  const penhasco = imagemDaArte(cena, arteDaFloresta.agua.penhasco)
  const cachoeiras = arteDaFloresta.agua.cachoeira.map((nome) => imagemDaArte(cena, nome)).filter(Boolean)
  cena.cachoeiras = []
  if (beira) {
    const textura = cena.textures.get(beira.textura)
    for (let m = 1; m < 16; m++) if (!textura.has(`m${m}`)) textura.add(`m${m}`, 0, m * 32, 0, 32, 32)
  }
  for (let l = 0; l < linhas; l++) {
    for (let c = 0; c < colunas; c++) {
      const aqui = tipo(c, l)
      if (!ehAgua(aqui)) continue
      // a cachoeira: o rio caindo no mar (a casa de cima é rio)
      if (aqui === MAR && tipo(c, l - 1) === AGUA && cachoeiras.length) {
        for (let a = 0; a < 2; a++) {
          const x = c * celula + a * meio + meio / 2
          const y = l * celula + meio / 2
          const imagem = guardar(cena.add.image(x, y, cachoeiras[0].textura).setScale(escala).setDepth(camadas.manchas - 13), x, y)
          cena.cachoeiras.push({ imagem, quadros: cachoeiras })
        }
        continue
      }
      for (let b = 0; b < 2; b++) {
        for (let a = 0; a < 2; a++) {
          const i = c * 2 + a
          const j = l * 2 + b
          const mascara = (terraNoCanto(i, j) ? 1 : 0) | (terraNoCanto(i + 1, j) ? 2 : 0) | (terraNoCanto(i + 1, j + 1) ? 4 : 0) | (terraNoCanto(i, j + 1) ? 8 : 0)
          if (!mascara) continue
          const x = i * meio + meio / 2
          const y = j * meio + meio / 2
          let objeto
          if (aqui === MAR && mascara === 3 && penhasco) objeto = cena.add.image(x, y, penhasco.textura)
          else if (beira) objeto = cena.add.image(x, y, beira.textura, `m${mascara}`)
          if (objeto) guardar(objeto.setScale(escala).setDepth(camadas.manchas - 13), x, y)
        }
      }
    }
  }
}

// A cadeia de montanhas (Parte 23): a parede de cima e da direita da Floresta, como no mapa do mundo. O chão de pedra em
// todas as casas de montanha e os picos (sorteados, um a cada "passo" px, a profundidade pela base, um na frente do
// outro) só até "faixaDosPicos" px da terra: mais longe, a câmera nunca chega.
function desenharMontanhas(cena, mapa, guardar, emPedacos, escala, sorteio) {
  const { terreno, cores } = mapa
  const { colunas, linhas, tipos, celula } = terreno
  const config = arteDaFloresta.montanha
  const chao = imagemDaArte(cena, config.chao)
  for (const r of retangulosDoTipo(terreno, MONTANHA).flatMap(emPedacos)) {
    const objeto = chao
      ? cena.add.tileSprite(r.x, r.y, r.largura, r.altura, chao.textura).setTileScale(escala).setTilePosition((r.x - r.largura / 2) / escala, (r.y - r.altura / 2) / escala)
      : cena.add.rectangle(r.x, r.y, r.largura, r.altura, cores.montanha ?? 0x8a90a0)
    guardar(objeto.setDepth(camadas.manchas - 14), r.x, r.y)
  }
  const picos = config.picos.map((nome) => imagemDaArte(cena, nome)).filter(Boolean)
  if (!picos.length) return
  // a distância (em casas) de cada casa de montanha até a terra
  const distancia = new Int32Array(colunas * linhas).fill(-1)
  const fila = []
  for (let i = 0; i < tipos.length; i++) {
    if (tipos[i] !== MONTANHA && tipos[i] !== MAR && tipos[i] !== AGUA) {
      distancia[i] = 0
      fila.push(i)
    }
  }
  const maximo = Math.ceil(config.faixaDosPicos / celula)
  for (let k = 0; k < fila.length; k++) {
    const i = fila[k]
    if (distancia[i] >= maximo) continue
    const c = i % colunas
    const l = (i - c) / colunas
    for (const [dc, dl] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc
      const nl = l + dl
      if (nc < 0 || nl < 0 || nc >= colunas || nl >= linhas) continue
      const j = nl * colunas + nc
      if (distancia[j] >= 0 || tipos[j] !== MONTANHA) continue
      distancia[j] = distancia[i] + 1
      fila.push(j)
    }
  }
  const passo = config.passo
  for (let y = passo / 2; y < mapa.tamanho.altura; y += passo * 0.6) {
    const deslocamento = (Math.round(y / passo) % 2) * passo * 0.5
    for (let x = deslocamento; x < mapa.tamanho.largura; x += passo) {
      const px = x + (sorteio() - 0.5) * passo * 0.5
      const py = y + (sorteio() - 0.5) * passo * 0.3
      const c = Math.floor(px / celula)
      const l = Math.floor(py / celula)
      if (c < 0 || l < 0 || c >= colunas || l >= linhas) continue
      const i = l * colunas + c
      if (tipos[i] !== MONTANHA || distancia[i] < 1) continue
      const pico = picos[Math.floor(sorteio() * picos.length)]
      guardar(cena.add.image(px, py, pico.textura).setOrigin(0.5, 0.95).setScale(escala).setFlipX(sorteio() < 0.5).setDepth(py), px, py)
    }
  }
}
