import { useEffect, useState } from 'react'
import { urlDaArte } from '../../arte/indice.js'
import { cenaDaCaravana } from '../../dados/cenasIlustradas.js'
import { useToque } from '../useToque.js'

// Parte 64: a viagem da Caravana em camadas (a arte nova, de dia no tema claro e de noite no escuro): o céu, as árvores
// distantes e as árvores de perto com a estrada passam em velocidades diferentes (paralaxe, caravana.json), o cavalo e
// a carroça alternam 2 quadros e os heróis que vão na partida aparecem sentados na carroça, com o Seu Tobias
// conduzindo. Serve também de tela de carregamento (animação em vez de tela parada). "parado": sem movimento (o
// "Animações do cenário" desligado ou o sistema pedindo menos movimento).
// Parte 73: no toque (celular e tablet), o fundo fica parado (sem paralaxe: no celular ele parecia andar para o lado
// errado); só o cavalo, a carroça e os heróis mexem.
export default function ViagemDaCaravana({ classes = [], noite = false, parado = false, children }) {
  const { toque } = useToque()
  const [quadro, setQuadro] = useState(0)
  useEffect(() => {
    if (parado) return undefined
    const relogio = setInterval(() => setQuadro((q) => 1 - q), cenaDaCaravana.msPorQuadro)
    return () => clearInterval(relogio)
  }, [parado])
  const tema = noite ? 'noite' : 'dia'
  const { tela, camadas, carroca, cavalo, lugaresNaCarroca } = cenaDaCaravana
  const emTela = (r) => ({
    left: `${(r.x / tela.largura) * 100}%`,
    top: `${(r.y / tela.altura) * 100}%`,
    width: `${(r.largura / tela.largura) * 100}%`,
    height: `${(r.altura / tela.altura) * 100}%`,
  })
  const sentados = classes.slice(0, lugaresNaCarroca.length)
  return (
    <div className={`viagem-da-caravana${parado || toque ? ' viagem-parada' : ''}`}>
      <div className="viagem-palco">
        {camadas.map((camada) => (
          <div
            key={camada.nome}
            className="viagem-camada"
            style={{
              backgroundImage: `url("${urlDaArte(`caravana-${tema}-${camada.nome}`)}")`,
              '--duracao-da-camada': `${(cenaDaCaravana.segundosPorVoltaDaEstrada / camada.velocidade).toFixed(2)}s`,
            }}
            aria-hidden="true"
          />
        ))}
        {/* os heróis ficam atrás da borda da carroça: só a cabeça e o peito aparecem */}
        {sentados.map((classe, i) => {
          const lugar = lugaresNaCarroca[i]
          return (
            <img
              key={classe}
              className="viagem-heroi"
              src={urlDaArte(`sentado-${classe}`) ?? urlDaArte(`heroi-grande-${classe}`)}
              alt=""
              draggable={false}
              style={{ ...emTela({ x: carroca.x + lugar.x - lugar.lado / 2, y: carroca.y + lugar.y, largura: lugar.lado, altura: lugar.lado }), translate: `0 ${quadro && !parado ? '-1.2%' : '0'}` }}
            />
          )
        })}
        <img className="viagem-sprite" src={urlDaArte(`caravana-${tema}-carroca-vazia-0${quadro + 1}`)} alt="" draggable={false} style={emTela(carroca)} />
        <img className="viagem-sprite" src={urlDaArte(`caravana-${tema}-cavalo-0${quadro + 1}`)} alt="" draggable={false} style={emTela(cavalo)} />
        {!parado && !toque && <span className="viagem-poeira" style={emTela({ x: carroca.x - 40, y: carroca.y + carroca.altura - 70, largura: 120, altura: 70 })} aria-hidden="true" />}
      </div>
      {children}
    </div>
  )
}
