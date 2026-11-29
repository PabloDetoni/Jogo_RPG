import { useEffect, useMemo, useRef, useState } from 'react'
import Area from '../../componentes/Area.jsx'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import BotaoDeAcao from '../../componentes/ui/BotaoDeAcao.jsx'
import Mudanca from '../../componentes/ui/Mudanca.jsx'
import Npc from '../../componentes/ui/Npc.jsx'
import { biomas } from '../../dados/biomas.js'
import { corDaClasseCss } from '../../dados/classes.js'
import { coresDoMinimapa, coresDaDificuldade } from '../../dados/mundo/minimapa.js'
import { floresta } from '../../dados/mundo/floresta.js'
import { npcDoLugar } from '../../dados/npcs.js'
import { viagemDaCaravana } from '../../dados/interface.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { paradaLiberada, paradasComPreco, podeViajar } from '../../regras/caravana.js'
import { mapaDoBioma } from '../../regras/mapaDaPartida.js'
import { MAR, MONTANHA, AGUA } from '../../regras/terreno.js'
import { useNoReino } from '../reino/useNoReino.js'

const pos = posicoes.pontoPartida
const mapas = { floresta }

// A Caravana (RF56, Parte 7; Parte 25: com o cocheiro, o mapa das paradas e a viagem). O cocheiro se apresenta na
// primeira vez (só passa pelas zonas seguras; quanto mais longe, mais caro; só leva aonde o aventureiro já esteve). Ao
// lado, o mapa da Floresta (o mesmo papel do mapa grande) com as paradas: as de lugares já descobertos dão para escolher;
// as outras ficam apagadas, com cadeado. Cada parada mostra o preço. Escolhida, a carroça leva o grupo pela estrada (a
// cena da viagem, de 3 a 5 s; um clique pula) e o grupo desce na zona segura. O preço sai do ouro no fim da partida; se
// ela cair, nada é cobrado (RF12).
export default function PontoPartida() {
  const { estado, acoes } = useJogo()
  const { fazer } = useNoReino()
  const idDoBioma = estado.escolhasDaPartida.bioma
  const bioma = biomas.find((b) => b.id === idDoBioma)
  const { ouro, regioesDescobertas, npcsConhecidos, personagens } = estado.progresso
  const descobertas = regioesDescobertas?.[idDoBioma] ?? []
  const paradas = paradasComPreco(mapas[idDoBioma])
  const idDoCocheiro = npcDoLugar('caravana')
  const conhecido = (npcsConhecidos ?? []).includes(idDoCocheiro)
  const [viagem, setViagem] = useState(null)
  const noite = estado.preferencias.tema === 'escuro'

  const escolher = (parada) => setViagem(parada)
  if (viagem) {
    const classes = (personagens ?? []).map((p) => p.classe).slice(0, 5)
    return (
      <Tela>
        <CenaDaViagem parada={viagem} classes={classes} noite={noite} aoChegar={() => acoes.escolherPontoPartida(viagem.id)} />
      </Tela>
    )
  }

  return (
    <Tela>
      <Area em={pos.bioma}>Caravana · {bioma?.nome ?? 'nenhum bioma'}</Area>
      {idDoCocheiro && (
        <Area em={pos.cocheiro} className="area-do-npc caravana-cocheiro">
          <Npc id={idDoCocheiro} conhecido={conhecido} aoConhecer={() => fazer('conhecerNpc', idDoCocheiro)} aoEscolher={() => {}} aoSair={() => acoes.irPara('mapa')} />
        </Area>
      )}
      <Area em={pos.paradas} className="caravana">
        <div className="caravana-mapa-e-paradas">
          {idDoBioma && <MapaDaCaravana idDoBioma={idDoBioma} paradas={paradas} descobertas={descobertas} ouro={ouro} aoEscolher={escolher} />}
          {paradas.length === 0 && <p>Escolha um bioma no Mapa para ver as paradas da Caravana.</p>}
          <ol className="caravana-paradas">
            {paradas.map((parada) => {
              const liberada = paradaLiberada(parada, descobertas)
              const { ok, motivo } = liberada ? podeViajar(ouro, parada.preco) : { ok: false, motivo: 'Você ainda não esteve lá: o cocheiro só leva aonde o grupo já foi' }
              return (
                <li key={parada.id} className={`caravana-parada${liberada ? '' : ' caravana-parada-trancada'}`}>
                  <span className="caravana-nome">
                    {!liberada && <Cadeado />}
                    {parada.nome}
                  </span>
                  <span className="caravana-perto">{parada.perto}</span>
                  {parada.preco > 0 ? <Mudanca nome="Ouro:" antes={ouro} depois={ouro - parada.preco} /> : <span className="caravana-gratis">De graça</span>}
                  <BotaoDeAcao acao="viajar" desativado={!ok} motivo={motivo} onClick={() => escolher(parada)}>
                    {parada.preco > 0 ? `Viajar por ${parada.preco} de ouro` : 'Começar no início'}
                  </BotaoDeAcao>
                </li>
              )
            })}
          </ol>
        </div>
      </Area>
      <Botao em={pos.voltarAoMapa} onClick={() => acoes.irPara('mapa')}>
        Voltar ao Mapa
      </Botao>
    </Tela>
  )
}

function Cadeado() {
  return (
    <svg className="cadeado" viewBox="0 0 8 9" aria-label="trancada" shapeRendering="crispEdges">
      <path d="M2 4V2.5a2 2 0 0 1 4 0V4" fill="none" stroke="#f0a000" strokeWidth="1" />
      <rect x="1" y="4" width="6" height="5" fill="#f0a000" />
      <rect x="3.5" y="5.5" width="1" height="2" fill="#2b1d1a" />
    </svg>
  )
}

// O mapa das paradas (Parte 25): o papel da Floresta (o formato, as montanhas e o mar; as regiões já descobertas com a
// cor da dificuldade) e uma marca em cada parada (as trancadas apagadas, com cadeado). Clicar numa liberada escolhe.
function MapaDaCaravana({ idDoBioma, paradas, descobertas, ouro, aoEscolher }) {
  const tela = useRef(null)
  const mapa = useMemo(() => mapaDoBioma(idDoBioma), [idDoBioma])
  const { largura, altura } = mapa.tamanho
  useEffect(() => {
    const canvas = tela.current
    const g = canvas?.getContext('2d')
    if (!g || !mapa.terreno) return
    const t = mapa.terreno
    const ex = canvas.width / largura
    const ey = canvas.height / altura
    const passo = 2 // de 2 em 2 casas (o papel não precisa de mais)
    for (let l = 0; l < t.linhas; l += passo) {
      for (let c = 0; c < t.colunas; c += passo) {
        const tipo = t.tipos[l * t.colunas + c]
        let cor = coresDoMinimapa.papel
        if (tipo === MAR) cor = coresDoMinimapa.mar
        else if (tipo === MONTANHA) cor = coresDoMinimapa.montanha
        else if (tipo !== AGUA && tipo !== 0) {
          const regiao = mapa.regioes[tipo - 1]
          if (regiao && regiao.id !== 'campos' && descobertas.includes(regiao.id)) cor = coresDaDificuldade[regiao.dificuldade] ?? cor
        }
        g.fillStyle = cor
        g.fillRect(Math.floor(c * t.celula * ex), Math.floor(l * t.celula * ey), Math.ceil(passo * t.celula * ex) + 1, Math.ceil(passo * t.celula * ey) + 1)
      }
    }
  }, [mapa, largura, altura, descobertas])
  const lugar = (parada) => mapa.regioes.find((r) => r.id === parada.regiao)?.inicio ?? mapa.inicio
  return (
    <div className="caravana-mapa" style={{ aspectRatio: `${largura} / ${altura}` }}>
      <canvas ref={tela} width={520} height={Math.round((520 * altura) / largura)} aria-label="O mapa da Floresta com as paradas da Caravana" />
      {paradas.map((parada) => {
        const p = lugar(parada)
        const liberada = paradaLiberada(parada, descobertas)
        const pode = liberada && podeViajar(ouro, parada.preco).ok
        return (
          <button
            key={parada.id}
            type="button"
            className={`caravana-marca${liberada ? '' : ' caravana-marca-trancada'}`}
            style={{ left: `${(p.x / largura) * 100}%`, top: `${(p.y / altura) * 100}%` }}
            disabled={!pode}
            onClick={() => aoEscolher(parada)}
            title={`${parada.nome} · ${parada.preco > 0 ? `${parada.preco} de ouro` : 'de graça'}${liberada ? '' : ' · trancada: você ainda não esteve lá'}`}
          >
            <span className="caravana-marca-ponto">{liberada ? '⛺' : <Cadeado />}</span>
            <span className="caravana-marca-preco">{parada.preco > 0 ? `${parada.preco}` : 'grátis'}</span>
          </button>
        )
      })}
    </div>
  )
}

// A cena da viagem (Parte 25): a carroça com o grupo andando pela estrada até a parada (de 3 a 5 s, pelo tamanho da
// viagem; um clique ou uma tecla pula) e o grupo descendo na zona segura. 8-bit, num canvas de 320 × 180; o tema decide
// o céu (claro = dia, escuro = noite).
function CenaDaViagem({ parada, classes, noite, aoChegar }) {
  const tela = useRef(null)
  const chegou = useRef(false)
  const ms = parada.preco > 0 ? viagemDaCaravana.msLonga : viagemDaCaravana.msCurta
  useEffect(() => {
    const chegar = () => {
      if (chegou.current) return
      chegou.current = true
      aoChegar()
    }
    let pedido = 0
    const inicio = performance.now()
    const quadro = (agora) => {
      const t = (agora - inicio) / ms
      desenharViagem(tela.current, t, agora, classes, noite)
      if (t >= 1.25) chegar()
      else pedido = requestAnimationFrame(quadro)
    }
    pedido = requestAnimationFrame(quadro)
    const pular = (evento) => {
      if (evento.type === 'keydown' && evento.key === 'Tab') return
      chegar()
    }
    window.addEventListener('keydown', pular)
    return () => {
      cancelAnimationFrame(pedido)
      window.removeEventListener('keydown', pular)
    }
  }, [ms, classes, noite, aoChegar])
  return (
    <div className="caravana-viagem" onClick={() => !chegou.current && ((chegou.current = true), aoChegar())} role="button" tabIndex={0} aria-label={`A viagem da Caravana até ${parada.nome}. Clique para pular.`}>
      <canvas ref={tela} width={320} height={180} />
      <p className="caravana-viagem-legenda">
        A caminho de <strong>{parada.nome}</strong> · clique para pular
      </p>
    </div>
  )
}

function desenharViagem(canvas, t, agora, classes, noite) {
  const g = canvas?.getContext('2d')
  if (!g) return
  g.imageSmoothingEnabled = false
  const ceu = noite ? ['#0b1440', '#2a3570'] : ['#7cc8ff', '#c8ecff']
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i < 3 ? ceu[0] : ceu[1]
    g.fillRect(0, i * 18, 320, 18)
  }
  if (noite) {
    g.fillStyle = '#fff6c8'
    for (let i = 0; i < 20; i++) g.fillRect((i * 67) % 320, (i * 29) % 60, 1, 1)
  }
  // as árvores do fundo passando (paralaxe) e a estrada
  const andou = t * 420
  g.fillStyle = noite ? '#1f4a2a' : '#2f8a40'
  for (let i = -1; i < 9; i++) {
    const x = Math.round(((i * 46 - andou * 0.4) % 368) + 368) % 368 - 24
    g.fillRect(x, 96, 22, 26)
    g.fillRect(x + 4, 88, 14, 10)
    g.fillStyle = noite ? '#4a321d' : '#7a5230'
    g.fillRect(x + 9, 120, 4, 10)
    g.fillStyle = noite ? '#1f4a2a' : '#2f8a40'
  }
  g.fillStyle = noite ? '#2f6a35' : '#5cc85a'
  g.fillRect(0, 126, 320, 54)
  g.fillStyle = noite ? '#6b5a3f' : '#c8a46a'
  g.fillRect(0, 140, 320, 16)
  g.fillStyle = noite ? '#55462f' : '#a8844a'
  for (let i = 0; i < 12; i++) g.fillRect(Math.round(((i * 30 - andou) % 320) + 320) % 320, 147, 8, 2)
  // a carroça: entra pela esquerda e para no meio; no fim, o grupo desce
  const x = Math.round(-80 + Math.min(1, t) * 190)
  const passo = Math.floor(agora / 140) % 2
  const parada = t >= 1
  // o cavalo
  g.fillStyle = '#7a4a26'
  g.fillRect(x + 62, 122, 22, 10)
  g.fillRect(x + 80, 114, 6, 10)
  g.fillRect(x + 84, 112, 8, 6)
  g.fillStyle = '#4a2a14'
  g.fillRect(x + 64 + (parada ? 0 : passo * 2), 132, 3, 9)
  g.fillRect(x + 78 - (parada ? 0 : passo * 2), 132, 3, 9)
  // a carroça com o toldo
  g.fillStyle = '#8a5a2b'
  g.fillRect(x, 118, 58, 14)
  g.fillStyle = '#f0e2c0'
  g.fillRect(x + 4, 100, 50, 18)
  g.fillStyle = '#d8c8a0'
  g.fillRect(x + 4, 100, 50, 3)
  g.fillStyle = '#3a2a12'
  for (const rx of [x + 10, x + 44]) {
    g.fillRect(rx - 5, 130, 10, 10)
    g.fillStyle = '#c8a46a'
    g.fillRect(rx - 1, 134, 2, 2)
    g.fillStyle = '#3a2a12'
  }
  // o cocheiro (chapéu) e o grupo: na carroça viajando; descendo ao chegar
  g.fillStyle = '#8a6438'
  g.fillRect(x + 54, 108, 8, 3)
  g.fillStyle = '#f2c79a'
  g.fillRect(x + 56, 111, 5, 5)
  classes.forEach((classe, i) => {
    const cor = corDaClasseCss(classe) ?? '#888888'
    const desce = parada ? Math.min(1, (t - 1) * 4 + i * -0.2) : 0
    const hx = parada ? x + 10 + i * 9 + Math.max(0, desce) * (14 + i * 8) : x + 8 + i * 9
    const hy = parada ? 104 + Math.max(0, desce) * 36 : 104
    g.fillStyle = cor
    g.fillRect(hx, hy + 5, 6, 7)
    g.fillStyle = '#f2c79a'
    g.fillRect(hx + 1, hy, 4, 5)
  })
}
