import { useCallback, useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../audio/gerenciador.js'
import Tela from '../../componentes/Tela.jsx'
import { useToque } from '../../componentes/useToque.js'
import { coresDaJusta, justa as config, pistasDaJusta, telaDaJusta as T, teclasDaJusta } from '../../dados/justa.js'
import { useJogo } from '../../estado/contexto.js'
import { apertarPista, comecarJusta, escolher, forcaNaTela, novaJusta, oQueATeclaFaz, passoDaJusta, textoDaContagem, xDaPista } from '../../regras/justa.js'
import '../../estilo/justa.css'
import { desenharJusta } from './desenhoDaJusta.js'

// A JUSTA para 2 jogadores no mesmo aparelho (Parte 31; troca o duelo da Parte 27, que ficou guardado sem botão).
// Minijogo do Planalto, 8-bit, de lado: os dois cavaleiros em cima e as pistas do ritmo embaixo (a metade de cada um).
// As regras ficam em regras/justa.js; o desenho (um canvas de 320 × 180, pixelado; Parte 39: o Planalto com o público,
// os cavaleiros na base humanoide do Pablo, a poeira, as faíscas, o tremor, o escudo rachando, a moldura de madeira e
// os números de força em pixel), em desenhoDaJusta.js; aqui, as teclas, o toque e o placar (em React, por cima). Não dá XP nem ouro, não entra no ranking, não gasta rodada do dia. O tema decide o céu.

const nomes = coresDaJusta.cavaleiros.map((c) => c.nome)

export default function Justa() {
  const { estado, acoes } = useJogo()
  const { toque } = useToque()
  const noite = estado.preferencias.tema === 'escuro'
  const tela = useRef(null)
  const [inicial] = useState(() => novaJusta({ semente: Math.floor(Math.random() * 100000) + 1 }))
  const jogo = useRef(inicial)
  const antes = useRef(0) // o instante do último passo (0: ainda não andou)
  const [placar, setPlacar] = useState(() => resumo(inicial))

  // O tempo anda até agora (parado com a aba escondida) e os sons do que aconteceu tocam
  const avancar = useCallback(() => {
    const agora = performance.now()
    const ms = document.hidden || !antes.current ? 0 : Math.min(100, agora - antes.current)
    antes.current = agora
    if (ms > 0) jogo.current = passoDaJusta(jogo.current, ms)
    tocar(jogo.current)
  }, [])
  // Uma jogada (apertar uma pista, atacar ou defender, começar): no tempo exato da tecla ou do dedo
  const jogar = useCallback(
    (mudar) => {
      avancar()
      jogo.current = mudar(jogo.current)
      tocar(jogo.current)
    },
    [avancar],
  )

  // As teclas (o mesmo teclado): as pistas, o atacar e o defender de cada um; Enter ou Espaço começam. As setas, o
  // Espaço e o Ctrl não fazem mais nada na página enquanto a justa está aberta.
  useEffect(() => {
    const apertar = (evento) => {
      const tecla = oQueATeclaFaz(evento.code)
      if (!tecla || (tecla.comecar && jogo.current.fase !== 'instrucoes')) return
      evento.preventDefault()
      if (evento.repeat) return
      if (tecla.comecar) jogar(comecarJusta)
      else if (tecla.escolha) jogar((e) => escolher(e, tecla.jogador, tecla.escolha))
      else jogar((e) => apertarPista(e, tecla.jogador, tecla.pista))
    }
    window.addEventListener('keydown', apertar)
    return () => window.removeEventListener('keydown', apertar)
  }, [jogar])

  // O laço: as regras andam no tempo da tela e o desenho acompanha; o placar do React só muda quando precisa
  useEffect(() => {
    let pedido = 0
    let ultimoPlacar = ''
    const quadro = () => {
      avancar()
      desenharJusta(tela.current, jogo.current, noite)
      const novo = resumo(jogo.current)
      const chave = JSON.stringify(novo)
      if (chave !== ultimoPlacar) {
        ultimoPlacar = chave
        setPlacar(novo)
      }
      pedido = requestAnimationFrame(quadro)
    }
    pedido = requestAnimationFrame(quadro)
    if (import.meta.env.DEV) window.__justa = { estado: () => jogo.current, jogar, mudarEstado: (novo) => (jogo.current = novo) }
    return () => cancelAnimationFrame(pedido)
  }, [noite, avancar, jogar])

  // o toque: cada pista e cada botão recebe o seu dedo (multitoque)
  const tocarPista = (jogador, pista) => jogar((e) => apertarPista(e, jogador, pista))
  const escolherNoToque = (jogador, escolha) => jogar((e) => escolher(e, jogador, escolha))

  const jogarDeNovo = () => {
    jogo.current = comecarJusta(novaJusta({ semente: Math.floor(Math.random() * 100000) + 1 }))
    setPlacar(resumo(jogo.current))
  }

  return (
    <Tela className="tela-justa">
      <div className={`justa${toque ? ' justa-no-toque' : ''}`}>
        <div className="justa-placar" aria-live="polite">
          {placar.jogadores.map((j, i) => (
            <div key={i} className={`justa-jogador justa-jogador-${i + 1}`} data-jogador={i + 1}>
              <strong style={{ color: coresDaJusta.cavaleiros[i].claro }}>{nomes[i]}</strong>
              <span className="justa-vida" role="meter" aria-label={`Vida do ${nomes[i]}`} aria-valuemin={0} aria-valuemax={config.vidaMaxima} aria-valuenow={j.vida}>
                <span style={{ width: `${(j.vida / config.vidaMaxima) * 100}%`, background: coresDaJusta.cavaleiros[i].manto }} />
              </span>
              <span className="justa-numeros">
                <span>
                  Força <b className="justa-forca">{j.forca}</b>
                </span>
                <span>Sequência {j.sequencia}</span>
                <span className={`justa-escolha${j.escolheu ? ' feita' : ''}`}>{j.escolhaNaTela}</span>
              </span>
            </div>
          ))}
          <span className="justa-rodada">Rodada {placar.rodada}</span>
        </div>
        <div className="justa-palco">
          <canvas ref={tela} className="justa-tela" width={T.largura} height={T.altura} aria-label="A justa: os dois cavaleiros na arena do Planalto e as pistas do ritmo" />
          {/* o nome de cada pista embaixo dela; no toque, é o botão de tocar a pista */}
          {pistasDaJusta.map((pistas, jogador) =>
            pistas.map((p, pista) => {
              const estilo = { left: `${(xDaPista(jogador, pista, T) / T.largura) * 100}%`, width: `${(T.pistas.largura / T.largura) * 100}%` }
              return toque ? (
                <PistaDeToque key={p.tecla} jogador={jogador} pista={pista} rotulo={p.rotulo} estilo={estilo} aoTocar={tocarPista} />
              ) : (
                <span key={p.tecla} className="justa-pista" style={estilo} aria-hidden="true">
                  {p.rotulo}
                </span>
              )
            }),
          )}
          {placar.aviso && <div className={`justa-aviso justa-aviso-${placar.avisoTipo}`}>{placar.aviso}</div>}
        </div>
        {toque && [0, 1].map((jogador) => <BotoesDeEscolha key={jogador} jogador={jogador} aoEscolher={escolherNoToque} />)}
        {!toque && placar.fase !== 'instrucoes' && (
          <p className="justa-teclas">
            {teclasDaJusta.map((t, i) => (
              <span key={i}>
                <b>{nomes[i]}:</b> pistas {t.pistas} · atacar {t.atacar} · defender {t.defender}
              </span>
            ))}
          </p>
        )}
        {placar.fase === 'instrucoes' && (
          <div className="justa-instrucoes" role="dialog" aria-label="Como jogar a justa">
            <strong>Justa · 2 jogadores</strong>
            <p>As notas caem no ritmo: aperte a pista certa quando a nota chegar na linha. Cada acerto soma força (bem no meio, mais). Durante a rodada, escolha atacar ou defender, quantas vezes quiser: vale a última, e ela fica escondida até o choque. Sem escolher, você defende.</p>
            <div className="justa-instrucoes-colunas">
              {(toque ? ['Toque nas 4 pistas da sua metade e nos botões Atacar e Defender.', 'Toque nas 4 pistas da sua metade e nos botões Atacar e Defender.'] : teclasDaJusta.map((t) => `Pistas: ${t.pistas}. Atacar: ${t.atacar}. Defender: ${t.defender}.${t.outras ? ` (${t.outras[0].toUpperCase()}${t.outras.slice(1)}.)` : ''}`)).map((texto, i) => (
                <div key={i} className={`justa-instrucao justa-instrucao-${i + 1}`}>
                  <b style={{ color: coresDaJusta.cavaleiros[i].claro }}>{nomes[i]}</b>
                  <span>{texto}</span>
                </div>
              ))}
            </div>
            <p className="justa-regras-do-choque">Ataque contra ataque: os dois levam a força do outro. Defesa contra defesa: nada. Ataque contra defesa: com mais força, o ataque quebra a defesa.</p>
            <button type="button" className="botao botao-principal" onClick={() => jogar(comecarJusta)}>
              Começar a justa
            </button>
          </div>
        )}
        {placar.fim && (
          <div className="justa-fim" role="dialog" aria-label="Fim da justa">
            <strong>{placar.fim}</strong>
            <p>Só diversão: a justa não dá XP nem ouro e não entra no ranking.</p>
            <div className="justa-fim-botoes">
              <button type="button" className="botao" onClick={jogarDeNovo}>
                Jogar de novo
              </button>
              <button type="button" className="botao" onClick={() => acoes.irPara('mapa')}>
                Voltar
              </button>
            </div>
          </div>
        )}
        {!placar.fim && (
          <button type="button" className="botao justa-voltar" onClick={() => acoes.irPara('mapa')}>
            Voltar ao Mapa
          </button>
        )}
      </div>
    </Tela>
  )
}

// A pista no toque: a pista inteira é o botão (encostar o dedo já conta, sem esperar soltar)
function PistaDeToque({ jogador, pista, rotulo, estilo, aoTocar }) {
  return (
    <button
      type="button"
      className="justa-pista"
      style={estilo}
      data-jogador={jogador + 1}
      data-pista={pista}
      aria-label={`${nomes[jogador]}: pista ${pista + 1}`}
      onPointerDown={(evento) => {
        evento.preventDefault()
        aoTocar(jogador, pista)
      }}
    >
      {rotulo}
    </button>
  )
}

// O Atacar e o Defender de cada lado, no toque
function BotoesDeEscolha({ jogador, aoEscolher }) {
  return (
    <div className={`justa-escolhas justa-escolhas-${jogador + 1}`}>
      {['atacar', 'defender'].map((escolha) => (
        <button
          key={escolha}
          type="button"
          className={`justa-botao-${escolha}`}
          data-jogador={jogador + 1}
          aria-label={`${nomes[jogador]}: ${escolha === 'atacar' ? 'atacar' : 'defender'}`}
          onPointerDown={(evento) => {
            evento.preventDefault()
            aoEscolher(jogador, escolha)
          }}
        >
          {escolha === 'atacar' ? 'Atacar' : 'Defender'}
        </button>
      ))}
    </div>
  )
}

function tocar(e) {
  for (const som of e.sons) tocarEfeito(som)
  e.sons = []
}

// O que o React mostra por cima: a vida, a força, a sequência, se já escolheu (sem dizer o quê, até o choque) e o aviso
function resumo(e) {
  const choque = e.fase === 'choque' || (e.fase === 'fim' && e.choque)
  const jogadores = e.jogadores.map((j, i) => ({
    vida: Math.round(j.vida * 10) / 10,
    forca: forcaNaTela(choque && e.choque ? e.choque.forcas[i] : j.forca),
    sequencia: j.sequencia,
    escolheu: Boolean(j.escolha),
    escolhaNaTela: choque && e.choque ? (e.choque.escolhas[i] === 'atacar' ? 'Atacou' : 'Defendeu') : ['contagem', 'ritmo', 'investida'].includes(e.fase) ? (j.escolha ? 'escolhido ✓' : 'sem escolha (defende)') : '',
  }))
  let aviso = textoDaContagem(e)
  let avisoTipo = 'contagem'
  if (e.fase === 'investida') aviso = 'À carga!'
  if (choque && e.choque) {
    avisoTipo = 'choque'
    const f = e.choque.forcas.map(forcaNaTela)
    const textos = {
      ataqueContraAtaque: `Ataque contra ataque! ${f[0]} × ${f[1]}`,
      defesaContraDefesa: 'Defesa contra defesa: os escudos batem',
      defesaQuebrada: `${nomes[e.choque.atacante]} quebrou a defesa! ${f[e.choque.atacante]} × ${f[1 - e.choque.atacante]}`,
      defesaSegurou: `A defesa do ${nomes[1 - (e.choque.atacante ?? 0)]} segurou! ${f[1 - (e.choque.atacante ?? 0)]} × ${f[e.choque.atacante ?? 0]}`,
    }
    aviso = textos[e.choque.tipo]
  }
  const fim = e.fase === 'fim' ? (e.vencedor === 'empate' ? 'Empate! Os dois caíram juntos' : `${nomes[e.vencedor]} venceu a justa!`) : null
  return { fase: e.fase, rodada: e.rodada, jogadores, aviso: fim ? null : aviso, avisoTipo, fim }
}
