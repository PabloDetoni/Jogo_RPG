import { useEffect, useMemo, useRef, useState } from 'react'
import { mundo } from '../../dados/balanceamento.js'
import { coresDaDificuldade, coresDoMinimapa } from '../../dados/mundo/minimapa.js'
import { mapaDoBioma } from '../../regras/mapaDaPartida.js'
import { centrosDasLevas } from '../../regras/acampamento.js'
import { decodificarNevoa, janelaDoMinimapa, regiaoEm } from '../../regras/mundo.js'
import { AGUA, MAR, MONTANHA, tipoNoTerreno } from '../../regras/terreno.js'
import { pontoDoMinimapa } from '../../regras/opcoesDeDev.js'
import { arrastarVista, centralizar, limitesDoZoom, zoomNoPonto } from '../../regras/zoomDoMapa.js'

// Parte 23: o mapa como papel (como no Minecraft): o formato inteiro da Floresta, a cadeia de montanhas e o mar aparecem
// sempre; o resto da terra fica em papel até o grupo passar por lá.
// Minimapa da partida (Fase 3, RF40; Floresta grande na Parte 5). Começa escuro e revela por onde o grupo passa; cada
// parte descoberta aparece na cor da dificuldade da região (a mata fechada, em verde-escuro). Mostra o Líder, os
// aliados e o pedaço que está na tela. No HUD, uma JANELA do mapa que acompanha o Líder (o mapa grande inteiro ficaria
// pequeno demais); na pausa, o MAPA INTEIRO (MapaInteiro). A cena manda a névoa e as posições 8 vezes por segundo.

// As cores de cada célula, calculadas uma vez por mapa: a da dificuldade da região, ou a da mata
function useCelulas(bioma) {
  const mapa = useMemo(() => mapaDoBioma(bioma), [bioma])
  const { celula } = mundo.minimapa
  const colunas = Math.ceil(mapa.tamanho.largura / celula)
  const linhas = Math.ceil(mapa.tamanho.altura / celula)
  const cores = useMemo(() => {
    const lista = []
    for (let l = 0; l < linhas; l++) {
      for (let c = 0; c < colunas; c++) {
        const ponto = { x: (c + 0.5) * celula, y: (l + 0.5) * celula }
        // Parte 19: o mar, o rio e a mata vêm do terreno; o resto, a cor da dificuldade da região
        const tipo = mapa.borda ? tipoNoTerreno(mapa.terreno, ponto) : null
        if (tipo === MAR) lista.push(coresDoMinimapa.mar)
        else if (tipo === MONTANHA) lista.push(coresDoMinimapa.montanha)
        else if (tipo === AGUA) lista.push(coresDoMinimapa.rio)
        else if (tipo === 0) lista.push(coresDoMinimapa.mata)
        else {
          const regiao = regiaoEm(mapa.regioes, ponto)
          lista.push(regiao ? (coresDaDificuldade[regiao.dificuldade] ?? coresDaDificuldade.segura) : coresDoMinimapa.mata)
        }
      }
    }
    return lista
  }, [mapa, colunas, linhas, celula])
  return { mapa, celula, colunas, linhas, cores }
}

// Desenha a janela { x, y, largura, altura } do mapa (em px do mundo) no canvas inteiro
function desenhar(tela, { celula, colunas, linhas, cores, mapa: mapaComPapel }, minimapa, janela) {
  const desenho = tela?.getContext?.('2d')
  if (!desenho || !minimapa) return
  const { width: largura, height: altura } = tela
  const ex = largura / janela.largura
  const ey = altura / janela.altura
  const px = (x) => (x - janela.x) * ex
  const py = (y) => (y - janela.y) * ey
  desenho.fillStyle = coresDoMinimapa.escuro
  desenho.fillRect(0, 0, largura, altura)
  const reveladas = decodificarNevoa(minimapa.nevoa, colunas * linhas)
  const papel = Boolean(mapaComPapel?.borda)
  const c0 = Math.max(0, Math.floor(janela.x / celula))
  const c1 = Math.min(colunas - 1, Math.floor((janela.x + janela.largura) / celula))
  const l0 = Math.max(0, Math.floor(janela.y / celula))
  const l1 = Math.min(linhas - 1, Math.floor((janela.y + janela.altura) / celula))
  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      const i = l * colunas + c
      // o papel (Parte 23): o mar e as montanhas sempre; a terra não descoberta, em papel (o formato aparece desde o começo)
      const sempre = cores[i] === coresDoMinimapa.mar || cores[i] === coresDoMinimapa.montanha
      desenho.fillStyle = reveladas[i] || sempre || !papel ? cores[i] : coresDoMinimapa.papel
      if (!reveladas[i] && !sempre && !papel) continue
      desenho.fillRect(Math.floor(px(c * celula)), Math.floor(py(l * celula)), Math.ceil(celula * ex) + 1, Math.ceil(celula * ey) + 1)
    }
  }
  // Parte 49: o caminho que o grupo já fez, em pontinhos claros (a grade grossa do rastro)
  if (minimapa.rastro && mapaComPapel?.tamanho) {
    const passo = mundo.minimapa.celulaDoRastro
    const colunasDoRastro = Math.ceil(mapaComPapel.tamanho.largura / passo)
    const linhasDoRastro = Math.ceil(mapaComPapel.tamanho.altura / passo)
    const rastro = decodificarNevoa(minimapa.rastro, colunasDoRastro * linhasDoRastro)
    const lado = Math.max(1.5, Math.min(4, passo * ex * 0.35))
    desenho.fillStyle = coresDoMinimapa.rastro
    for (let i = 0; i < rastro.length; i++) {
      if (!rastro[i]) continue
      const x = ((i % colunasDoRastro) + 0.5) * passo
      const y = (Math.floor(i / colunasDoRastro) + 0.5) * passo
      if (x < janela.x || y < janela.y || x > janela.x + janela.largura || y > janela.y + janela.altura) continue
      desenho.fillRect(px(x) - lado / 2, py(y) - lado / 2, lado, lado)
    }
  }
  const { vista } = minimapa
  desenho.strokeStyle = coresDoMinimapa.vista
  desenho.lineWidth = 1
  desenho.strokeRect(px(vista.x) + 0.5, py(vista.y) + 0.5, vista.largura * ex, vista.altura * ey)
  desenho.fillStyle = coresDoMinimapa.aliado
  for (const aliado of minimapa.aliados) desenho.fillRect(px(aliado.x) - 1.5, py(aliado.y) - 1.5, 3, 3)
  desenho.fillStyle = coresDoMinimapa.lider
  desenho.fillRect(px(minimapa.lider.x) - 2.5, py(minimapa.lider.y) - 2.5, 5, 5)
}

// aoClicar (só no npm run dev, RF61): recebe o ponto do mapa onde o minimapa foi clicado (teletransporte)
export default function Minimapa({ bioma, minimapa, aoClicar }) {
  const tela = useRef(null)
  const celulas = useCelulas(bioma)
  const { mapa } = celulas
  // A janela que acompanha o Líder (no mapa pequeno, ela é o mapa inteiro)
  const janela = useMemo(
    () => (minimapa ? janelaDoMinimapa(minimapa.lider, mapa.tamanho, mundo.minimapa.janela) : { x: 0, y: 0, ...mapa.tamanho }),
    [minimapa, mapa],
  )

  useEffect(() => {
    desenhar(tela.current, celulas, minimapa, janela)
  }, [celulas, minimapa, janela])

  if (!aoClicar) return <canvas ref={tela} className="minimapa" width={180} height={90} aria-label="Minimapa da partida" />
  const clicar = (evento) => {
    const caixa = evento.currentTarget.getBoundingClientRect()
    const ponto = pontoDoMinimapa({ x: evento.clientX - caixa.left, y: evento.clientY - caixa.top }, { largura: caixa.width, altura: caixa.height }, janela)
    if (ponto) aoClicar(ponto)
  }
  return (
    <canvas
      ref={tela}
      className="minimapa minimapa-clicavel"
      width={180}
      height={90}
      aria-label="Minimapa da partida (teste: clique para se teletransportar)"
      title="Teste: clique para levar o grupo até aqui"
      onMouseDown={(evento) => evento.preventDefault()}
      onClick={clicar}
    />
  )
}

// O mapa inteiro, com a névoa do que não foi descoberto (na pausa: Partida.jsx)
// aoFechar (Parte 14, o botão Mapa do toque): o mapa abre no meio, sem pausar, com o botão Fechar
export function MapaInteiro({ bioma, minimapa, aoFechar }) {
  const tela = useRef(null)
  const celulas = useCelulas(bioma)
  const { largura, altura } = celulas.mapa.tamanho
  const perigos = useMemo(
    () => (celulas.mapa.acampamentos ?? []).filter((um) => um.levas).flatMap((forte) => centrosDasLevas(forte).map((centro) => ({ ...centro, id: `${forte.id}-${centro.id}`, nome: `${centro.nome} do ${forte.nome}` }))),
    [celulas.mapa],
  )
  useEffect(() => {
    desenhar(tela.current, celulas, minimapa, { x: 0, y: 0, largura, altura })
  }, [celulas, minimapa, largura, altura])
  return (
    <div className={`mapa-inteiro${aoFechar ? ' mapa-inteiro-do-toque' : ''}`} aria-label="Mapa inteiro">
      <span className="mapa-inteiro-titulo">Mapa · {celulas.mapa.nome}</span>
      <div className="mapa-inteiro-desenho">
        <canvas ref={tela} width={Math.round((520 * largura) / Math.max(largura, altura))} height={Math.round((520 * altura) / Math.max(largura, altura))} />
        {/* As partes do forte (Parte 11): pontos de perigo, cada uma acorda quando o grupo chega nela */}
        {perigos.map((perigo) => (
          <span key={perigo.id} className="ponto-de-perigo" style={{ left: `${(perigo.x / largura) * 100}%`, top: `${(perigo.y / altura) * 100}%` }} aria-label={`Perigo: ${perigo.nome}`} title={`Perigo: ${perigo.nome}`}>
            !
          </span>
        ))}
      </div>
      {aoFechar && (
        <button type="button" className="botao mapa-inteiro-fechar" onClick={aoFechar}>
          Fechar o mapa
        </button>
      )}
    </div>
  )
}

// O mapa grande (Parte 16, tecla Tab; no toque, o botão Mapa): o mapa inteiro com a névoa, o "você está aqui", zoom pela
// roda do mouse e pelos botões + e −, e arrastar com o mouse ou o dedo. Não pausa. Fecha com Tab, Esc ou "Fechar o mapa".
export function MapaGrande({ bioma, minimapa, aoFechar }) {
  const tela = useRef(null)
  const caixa = useRef(null)
  const arrasto = useRef(null)
  const celulas = useCelulas(bioma)
  const { largura, altura } = celulas.mapa.tamanho
  const [vista, setVista] = useState({ escala: 1, x: 0, y: 0 })
  const lado = 1040
  const perigos = useMemo(
    () => (celulas.mapa.acampamentos ?? []).filter((um) => um.levas).flatMap((forte) => centrosDasLevas(forte).map((centro) => ({ ...centro, id: `${forte.id}-${centro.id}`, nome: `${centro.nome} do ${forte.nome}` }))),
    [celulas.mapa],
  )
  useEffect(() => {
    desenhar(tela.current, celulas, minimapa, { x: 0, y: 0, largura, altura })
  }, [celulas, minimapa, largura, altura])
  const tamanho = () => {
    const r = caixa.current?.getBoundingClientRect()
    return r ? { largura: r.width, altura: r.height } : { largura: 1, altura: 1 }
  }
  const aqui = minimapa?.lider ? { x: minimapa.lider.x / largura, y: minimapa.lider.y / altura } : null
  // Ao abrir: no mapa de papel (a Floresta recortada, Parte 23), o formato inteiro; na arena de teste, aproximado e
  // com o "você está aqui" no meio. "Onde estou" aproxima em qualquer um.
  const abriu = useRef(false)
  const papel = Boolean(celulas.mapa.borda)
  useEffect(() => {
    if (abriu.current || !aqui) return undefined
    const quadro = requestAnimationFrame(() => {
      abriu.current = true
      if (!papel) setVista(centralizar({ escala: 2.5, x: 0, y: 0 }, aqui, tamanho()))
    })
    return () => cancelAnimationFrame(quadro)
  })
  const zoom = (fator, ponto = null) => {
    const t = tamanho()
    setVista((atual) => zoomNoPonto(atual, fator, ponto ?? { x: t.largura / 2, y: t.altura / 2 }, t))
  }
  const emVoce = () => {
    const t = tamanho()
    setVista((atual) => (aqui ? centralizar({ ...atual, escala: Math.max(2, atual.escala) }, aqui, t) : atual))
  }
  return (
    <div className="mapa-grande" role="dialog" aria-label="Mapa grande">
      <div className="mapa-grande-topo">
        <strong>Mapa · {celulas.mapa.nome}</strong>
        <span className="mapa-grande-botoes">
          <button type="button" className="botao" onClick={() => zoom(limitesDoZoom.passo)} aria-label="Aproximar">
            +
          </button>
          <button type="button" className="botao" onClick={() => zoom(1 / limitesDoZoom.passo)} aria-label="Afastar">
            −
          </button>
          <button type="button" className="botao" onClick={emVoce} disabled={!aqui}>
            Onde estou
          </button>
          <button type="button" className="botao" onClick={aoFechar}>
            Fechar o mapa
          </button>
        </span>
      </div>
      <div
        ref={caixa}
        className="mapa-grande-janela"
        style={{ aspectRatio: `${largura} / ${altura}` }}
        onWheel={(evento) => {
          const r = caixa.current.getBoundingClientRect()
          zoom(evento.deltaY < 0 ? limitesDoZoom.passo : 1 / limitesDoZoom.passo, { x: evento.clientX - r.left, y: evento.clientY - r.top })
        }}
        onPointerDown={(evento) => {
          evento.currentTarget.setPointerCapture?.(evento.pointerId)
          arrasto.current = { id: evento.pointerId, x: evento.clientX, y: evento.clientY }
        }}
        onPointerMove={(evento) => {
          const a = arrasto.current
          if (!a || a.id !== evento.pointerId) return
          const dx = evento.clientX - a.x
          const dy = evento.clientY - a.y
          arrasto.current = { ...a, x: evento.clientX, y: evento.clientY }
          setVista((atual) => arrastarVista(atual, dx, dy, tamanho()))
        }}
        onPointerUp={() => (arrasto.current = null)}
        onPointerCancel={() => (arrasto.current = null)}
      >
        <div className="mapa-grande-desenho" style={{ transform: `translate(${vista.x}px, ${vista.y}px) scale(${vista.escala})` }}>
          <canvas ref={tela} width={Math.round((lado * largura) / Math.max(largura, altura))} height={Math.round((lado * altura) / Math.max(largura, altura))} />
          {perigos.map((perigo) => (
            <span key={perigo.id} className="ponto-de-perigo" style={{ left: `${(perigo.x / largura) * 100}%`, top: `${(perigo.y / altura) * 100}%` }} title={`Perigo: ${perigo.nome}`}>
              !
            </span>
          ))}
          {aqui && (
            <span className="voce-esta-aqui" style={{ left: `${aqui.x * 100}%`, top: `${aqui.y * 100}%`, '--escala': vista.escala }}>
              Você está aqui
            </span>
          )}
        </div>
      </div>
      <p className="mapa-grande-dica">Roda do mouse ou + e −: zoom · arraste para andar pelo mapa · Tab ou Esc fecha · o jogo não pausa</p>
    </div>
  )
}
