import { useState } from 'react'
import { chavesDaArte, urlDaArte } from '../arte/indice.js'
import { ajudaDasTelas, dicasDasTelas, dicasNoToque } from '../dados/ajuda.js'
import { posicoes } from '../dados/posicoes.js'
import { telas } from '../dados/telas.js'
import { useJogo } from '../estado/contexto.js'
import { fundoDaTela } from '../regras/arte.js'
import { dicaVisivel, trilhaDaTela } from '../regras/interface.js'
import { textoParaOToque } from '../regras/toque.js'
import { useToque } from './useToque.js'
import Botao from './Botao.jsx'
import { estiloPosicao } from './posicao.js'
import { ContextoDaTrilha } from './trilha.js'
import SimboloDaPlaca from './cenario/SimboloDaPlaca.jsx'

const telasComTransicao = new Set(['reino', 'mapa', 'preparacao', 'partida', 'resumo'])

// Fundo de toda tela (cinza; com a arte, a imagem da tela: dados/arte.js, fundosDasTelas), com o nome dela e os botões
// dos cantos. Ajustes de 14/10: a trilha no alto ("Reino › Forja › Equipar"; cada passo de cima leva até ele) e a dica da
// primeira visita (dados/ajuda.js, dicasDasTelas), que fecha com "Entendi" ou Esc; o "?" reabre.
// semTitulo: para a Partida, onde o jogo ocupa a caixa inteira.
// configuracoesEm: outro lugar para o botão Configurações (na Partida, dentro da faixa do HUD).
// imagemDeFundo: um fundo escolhido pela própria tela (a cutscene troca as imagens), no lugar do da lista.
// telaId e semTrilha (Parte 43): para as páginas da equipe, fora do jogo.
// dicaEm: outro lugar para a dica da primeira visita (na Partida, que não tem título, ela fica em cima da barra de ações).
// Visual novo (20/10), para as telas desenhadas (o Reino): semCantos tira o Salão da Glória e as Configurações (os
// botões vêm na imagem), tituloOculto deixa o título só para o leitor de tela e ajudaEm muda o lugar do "?".
export default function Tela({
  className = '',
  semTitulo = false,
  configuracoesEm = posicoes.cantos.configuracoes,
  imagemDeFundo = null,
  dicaEm = null,
  semCantos = false,
  tituloOculto = false,
  ajudaEm = posicoes.cantos.ajuda,
  telaId = null,
  semTrilha = false,
  children,
}) {
  const { estado, acoes } = useJogo()
  // Parte 43: as páginas da equipe (/dev) dizem qual tela são (o jogo por baixo continua na dele) e não têm a trilha
  const idDaTela = telaId ?? estado.tela
  const tela = telas[idDaTela]
  const fundo = imagemDeFundo ?? urlDaArte(fundoDaTela(chavesDaArte, idDaTela))
  const [aba, setAba] = useState(null)
  const trilha = trilhaDaTela(idDaTela, estado.anteriores, aba)
  // No toque (Parte 14), a dica fala do dedo, não do mouse
  const { toque } = useToque()
  const dica = toque ? (dicasNoToque[idDaTela] ?? textoParaOToque(dicasDasTelas[idDaTela])) : dicasDasTelas[idDaTela]
  const mostrarDica = (!semTitulo || dicaEm) && estado.janelas.length === 0 && dicaVisivel(idDaTela, estado.preferencias?.dicasVistas, estado.dicaReaberta, Boolean(dica))
  const temAjuda = Boolean(ajudaDasTelas[idDaTela])
  // Transição suave (ajustes de 14/10): o Reino, o Mapa, a Preparação, a partida e o Resumo entram num fade curto
  const comTransicao = telasComTransicao.has(idDaTela)

  return (
    <div className={`tela ${className}${fundo ? ' tela-com-fundo' : ''}${comTransicao ? ' tela-com-transicao' : ''}`} style={fundo ? { backgroundImage: `url("${fundo}")` } : undefined}>
      {!semTitulo && !semTrilha && trilha.length > 1 && (
        <nav className="trilha posicionado" style={estiloPosicao(posicoes.trilha)} aria-label="Onde você está">
          {trilha.map((passo, indice) => {
            const atual = indice === trilha.length - 1
            return (
              <span key={`${passo.id ?? 'aba'}-${passo.nome}`} className="trilha-passo">
                {indice > 0 && <span className="trilha-separador" aria-hidden="true">›</span>}
                {passo.id && !atual && passo.id !== idDaTela ? (
                  <button type="button" className="trilha-link" onClick={() => acoes.irPara(passo.id)}>
                    {passo.nome}
                  </button>
                ) : (
                  <span aria-current={atual ? 'page' : undefined}>{passo.nome}</span>
                )}
              </span>
            )
          })}
        </nav>
      )}
      {!semTitulo &&
        (tituloOculto ? (
          <h1 className="titulo so-leitor">{tela.nome}</h1>
        ) : (
          <h1 className="titulo posicionado" style={estiloPosicao(posicoes.titulo)}>
            {tela.nome}
          </h1>
        ))}

      <ContextoDaTrilha.Provider value={setAba}>{children}</ContextoDaTrilha.Provider>

      {mostrarDica && (
        <div className={`dica-da-tela posicionado${dicaEm ? ' dica-da-tela-leve' : ''}`} style={estiloPosicao(dicaEm ?? posicoes.dica)} role="note" aria-label={`Dica: ${tela.nome}`}>
          <p>{dica}</p>
          <div className="dica-da-tela-botoes">
            <button type="button" className="botao" onClick={acoes.fecharDica}>
              Entendi
            </button>
            {temAjuda && (
              <button type="button" className="botao botao-discreto" onClick={() => acoes.abrirJanela('ajuda')}>
                Como funciona
              </button>
            )}
          </div>
        </div>
      )}

      {/* O "?" (Fase 4.5; ajustes de 14/10): reabre a dica desta tela; sem dica, abre "Como funciona" (dados/ajuda.js) */}
      {!semTitulo && (dica || temAjuda) && (
        <button
          type="button"
          className="botao botao-ajuda posicionado"
          style={estiloPosicao(ajudaEm)}
          onClick={() => (dica && !mostrarDica ? acoes.reabrirDica() : acoes.abrirJanela('ajuda'))}
          aria-label="Dica e como funciona esta tela"
          title="Dica e como funciona esta tela"
        >
          ?
        </button>
      )}

      {!tela.soConfiguracoes && !semCantos && (
        <Botao em={posicoes.cantos.salaoGloria} className="botao-do-canto" onClick={() => acoes.irPara('salaoGloria')}>
          {/* Parte 16: o símbolo desenhado das placas do Reino (a coroa) ao lado do nome */}
          <span className="botao-do-canto-simbolo botao-do-canto-coroa" aria-hidden="true">
            <SimboloDaPlaca nome="coroa" />
          </span>
          Salão da Glória
        </Botao>
      )}
      {!semCantos && (
        <Botao em={configuracoesEm} className="botao-do-canto" onClick={() => acoes.abrirJanela('configuracoes')}>
          <span className="botao-do-canto-simbolo" aria-hidden="true">
            <SimboloDaPlaca nome="engrenagem" />
          </span>
          Configurações
        </Botao>
      )}
    </div>
  )
}
