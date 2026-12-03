import { useState } from 'react'
import { caixaDoPoligono, recorteDoPoligono } from '../../regras/cenaIlustrada.js'

// Partes 60 a 63: uma tela ilustrada (a arte do ChatGPT aprovada pelo Pablo, 1600 × 900). A imagem cobre a tela sem
// esticar (a moldura é 16:9 como ela; se não for, sobra para fora, como "cover") e as áreas de clique são polígonos
// desenhados sobre o próprio desenho, em pixels da imagem (dados/cenasIlustradas.js). Cada área é um botão de verdade
// (teclado, leitor de tela e os roteiros acham pelo nome), recortado no formato do polígono (clip-path: fora dele, o
// clique passa para o que estiver embaixo); o contorno dourado brilha por cima (um SVG sem clique) ao passar o mouse
// e no foco do teclado. Tema claro usa a imagem do dia e o escuro, a da noite (sem a da noite, escurece a do dia).
// areas: [{ id, nome, pontos: [[x, y], ...], bloqueado, aoAbrir, placa: { x, y, texto, detalhe } }]
// "brilhoEmSequencia": na primeira visita, as áreas brilham uma vez, uma depois da outra (Parte 62).
export default function CenaIlustrada({ imagens, noite = false, tamanho = { largura: 1600, altura: 900 }, areas, className = '', brilhoEmSequencia = false, placasSempre = false, children, aoFocar }) {
  // Parte 67.1: o mouse (ou o dedo) em cima e o foco do teclado são separados: um não apaga o outro
  const [sobOMouse, setSobOMouse] = useState(null)
  const [comFoco, setComFoco] = useState(null)
  const [focada, setFocada] = useState(null) // o foco visível do teclado (o contorno fino de 1 px)
  const acesa = sobOMouse ?? comFoco
  const passar = (id) => {
    setSobOMouse(id)
    aoFocar?.(id ?? comFoco)
  }
  const imagem = noite && imagens.noite ? imagens.noite : imagens.dia
  const escurecer = noite && !imagens.noite
  return (
    <div className={`cena-ilustrada${escurecer ? ' cena-ilustrada-escurecida' : ''}${brilhoEmSequencia ? ' cena-ilustrada-primeira-visita' : ''} ${className}`} style={{ '--proporcao-da-cena': tamanho.largura / tamanho.altura }}>
      <div className="cena-ilustrada-palco">
        <img className="cena-ilustrada-fundo" src={imagem} alt="" draggable={false} />
        <svg className="cena-ilustrada-contornos" viewBox={`0 0 ${tamanho.largura} ${tamanho.altura}`} preserveAspectRatio="none" aria-hidden="true">
          {areas.map((area, n) => (
            <polygon
              key={area.id}
              data-contorno={area.id}
              points={area.pontos.map((p) => p.join(',')).join(' ')}
              className={`contorno-da-area${sobOMouse === area.id || comFoco === area.id ? ' contorno-aceso' : ''}${focada === area.id ? ' contorno-focado' : ''}${area.bloqueado ? ' contorno-bloqueado' : ''}`}
              style={{ '--ordem-do-brilho': n }}
            />
          ))}
        </svg>
        {areas.map((area) => {
          const caixa = caixaDoPoligono(area.pontos)
          return (
            <button
              key={area.id}
              type="button"
              data-lugar={area.id}
              className={`area-da-cena${area.bloqueado ? ' area-bloqueada' : ''}`}
              style={{
                left: `${(caixa.x / tamanho.largura) * 100}%`,
                top: `${(caixa.y / tamanho.altura) * 100}%`,
                width: `${(caixa.largura / tamanho.largura) * 100}%`,
                height: `${(caixa.altura / tamanho.altura) * 100}%`,
                clipPath: recorteDoPoligono(area.pontos, caixa),
              }}
              aria-disabled={area.bloqueado || undefined}
              title={[area.nome, area.dica ?? area.placa?.detalhe].filter(Boolean).join(': ')}
              onClick={() => !area.bloqueado && area.aoAbrir?.()}
              onPointerEnter={() => passar(area.id)}
              onPointerLeave={() => passar(null)}
              onFocus={(evento) => {
                setComFoco(area.id)
                aoFocar?.(area.id)
                if (evento.target.matches?.(':focus-visible')) setFocada(area.id)
              }}
              onBlur={() => {
                setComFoco(null)
                setFocada(null)
              }}
            >
              <span className="so-leitor">{area.nome}</span>
            </button>
          )
        })}
        {/* o nome do lugar (nas cenas sem placa desenhada, como o Mapa): ao passar o mouse, ou sempre no toque */}
        {areas
          .filter((area) => area.placa)
          .map((area) => (
            <div
              key={area.id}
              className={`placa-da-area${acesa === area.id || placasSempre ? ' placa-da-area-visivel' : ''}${area.bloqueado ? ' placa-da-area-bloqueada' : ''}`}
              style={{ left: `${(area.placa.x / tamanho.largura) * 100}%`, top: `${(area.placa.y / tamanho.altura) * 100}%` }}
              aria-hidden="true"
            >
              {area.placa.icone}
              <strong>{area.placa.texto ?? area.nome}</strong>
              {area.placa.detalhe && <span>{area.placa.detalhe}</span>}
            </div>
          ))}
        {children}
      </div>
    </div>
  )
}
