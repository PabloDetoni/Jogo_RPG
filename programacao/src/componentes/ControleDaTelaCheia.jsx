import { useEffect, useRef, useState } from 'react'
import { useJogo } from '../estado/contexto.js'
import { botaoDaTelaCheiaNoToque, mostrarVoltarATelaCheia, saidaContaComoEsc } from '../regras/telaCheia.js'
import { useToque } from './useToque.js'
import { estaEmTelaCheia, ouvirTelaCheia, pedirTelaCheia, sairDaTelaCheia, telaCheiaSuportada } from './telaCheia.js'

// O X discreto para sair da tela cheia e o "Voltar à tela cheia" (ajustes de 14/10/2026). Se o navegador tirar o jogo
// da tela cheia sem o jogador pedir (o Esc do Firefox ou do Safari, ou o Esc segurado no Chrome e no Edge), na partida
// isso vale como um Esc: pausa, se puder (regras/telaCheia.js).
export default function ControleDaTelaCheia() {
  const { estado, acoes } = useJogo()
  const [emTelaCheia, setEmTelaCheia] = useState(estaEmTelaCheia)
  const [saiuSemPedir, setSaiuSemPedir] = useState(false)
  const { toque } = useToque()
  const [comoInstalar, setComoInstalar] = useState(false)
  const ultimoEsc = useRef(-Infinity)
  const atual = useRef({ tela: estado.tela })
  useEffect(() => {
    atual.current = { tela: estado.tela }
  }, [estado.tela])

  useEffect(() => {
    const aoApertar = (evento) => {
      if (evento.key === 'Escape') ultimoEsc.current = performance.now()
    }
    window.addEventListener('keydown', aoApertar, true)
    const pararDeOuvir = ouvirTelaCheia(({ emTelaCheia: agora, saidaPedida }) => {
      setEmTelaCheia(agora)
      if (agora) {
        setSaiuSemPedir(false)
        return
      }
      if (!saidaPedida) setSaiuSemPedir(true)
      const naPartida = atual.current.tela === 'partida'
      if (saidaContaComoEsc({ naPartida, saidaPedida, msDesdeOUltimoEsc: performance.now() - ultimoEsc.current })) acoes.esc()
    })
    return () => {
      window.removeEventListener('keydown', aoApertar, true)
      pararDeOuvir()
    }
  }, [acoes])

  // Parte 50: no celular, o botão pequeno "Tela cheia" fica sempre à vista fora dela (sair sem querer não prende mais o
  // jogador); no iPhone, que não tem tela cheia para páginas, o "Instalar" mostra como pôr o jogo na tela de início
  const instalado = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true)
  const noToque = botaoDaTelaCheiaNoToque({ toque, suportada: telaCheiaSuportada(), emTelaCheia, instalado })
  if (noToque === 'instalar') {
    return (
      <>
        <button type="button" className="botao botao-tela-cheia-do-toque" data-tela-cheia="instalar" onClick={() => setComoInstalar((aberto) => !aberto)} aria-expanded={comoInstalar} aria-label="Tela cheia" title="Tela cheia">
          ⛶
        </button>
        {comoInstalar && (
          <div className="como-instalar" role="note" data-como-instalar>
            <p>
              No iPhone, a página não entra em tela cheia. Para jogar sem a barra do navegador: toque em <b>Compartilhar</b> (o quadrado com a seta) e em <b>Adicionar à Tela de Início</b>. O jogo abre de lá como um app, deitado e na tela toda.
            </p>
            <button type="button" className="botao" onClick={() => setComoInstalar(false)}>
              Entendi
            </button>
          </div>
        )}
      </>
    )
  }
  if (!telaCheiaSuportada()) return null
  const voltar = !noToque && mostrarVoltarATelaCheia({ preferencia: estado.preferencias.telaCheia, suportada: true, emTelaCheia, saiuSemPedir })

  return (
    <>
      {emTelaCheia && (
        <button type="button" className="sair-da-tela-cheia" onClick={sairDaTelaCheia} aria-label="Sair da tela cheia" title="Sair da tela cheia (ou F11)">
          ✕
        </button>
      )}
      {noToque === 'telaCheia' && (
        <button
          type="button"
          className="botao botao-tela-cheia-do-toque"
          data-tela-cheia="entrar"
          aria-label="Tela cheia"
          title="Tela cheia"
          onClick={() => {
            setSaiuSemPedir(false)
            pedirTelaCheia(true)
          }}
        >
          ⛶
        </button>
      )}
      {voltar && (
        <button
          type="button"
          className="botao voltar-a-tela-cheia"
          onClick={() => {
            setSaiuSemPedir(false)
            pedirTelaCheia(true)
          }}
        >
          Voltar à tela cheia
        </button>
      )}
    </>
  )
}
