import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import { estiloPosicao } from '../../componentes/posicao.js'
import { pedirTelaCheia } from '../../componentes/telaCheia.js'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { cenaDaTelaInicial, heroisNasCenas, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { heroiNaCena } from '../../dados/arte.js'
import { urlDaArte } from '../../arte/indice.js'
import { jogo } from '../../dados/jogo.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { useReduzirMovimento } from '../../componentes/cenario/useReduzirMovimento.js'
import { animacoesLigadas } from '../../regras/cenario.js'

const pos = posicoes.telaInicial
// Parte 66: o texto curto da história, só para ler (a Igreja patrocina os corajosos pela Guilda)
const historia =
  'O Reino vive cercado de florestas, desertos, gelo e fogo. A Igreja patrocina os corajosos pela Guilda dos Aventureiros: quem se alista ganha um grupo, um lugar à fogueira e uma estrada. Esta noite, cinco heróis esperam o amanhecer.'

const emPorcentagem = (r) => ({
  left: `${(r.x / tamanhoDasTelas.largura) * 100}%`,
  top: `${(r.y / tamanhoDasTelas.altura) * 100}%`,
  width: `${(r.largura / tamanhoDasTelas.largura) * 100}%`,
  height: `${(r.altura / tamanhoDasTelas.altura) * 100}%`,
})

// Parte 61: o acampamento com os 5 heróis e a fogueira (a arte nova, de dia no tema claro e de noite no escuro). O nome
// do jogo fica no céu e os botões no chão de terra, do React. A fogueira tremula por cima (um brilho em código) e, à
// noite, algumas estrelas piscam. As 3 propostas de tela inicial da Parte 41 saíram.
export default function TelaInicial() {
  const { estado, acoes } = useJogo()
  const noite = estado.preferencias.tema === 'escuro'
  const animada = animacoesLigadas(estado.preferencias.animacoesDoCenario, useReduzirMovimento(), estado.preferencias.modoLeve)

  return (
    // O nome do jogo grande no lugar do título da tela (Parte 13: o professor pede a Tela inicial com o nome)
    <Tela tituloOculto className="tela-inicial-com-fogueira tela-inicial-ilustrada">
      <CenaIlustrada imagens={telasIlustradas.telaInicial} noite={noite} areas={[]} className={`cena-da-tela-inicial${animada ? '' : ' cena-parada'}`}>
        {/* Parte 66: os 5 heróis do ChatGPT sentados em volta da fogueira (com a luz do dia ou da noite) */}
        {heroisNasCenas.clareira.map((caixa, n) => (
          <img key={caixa.classe} className="heroi-na-cena" src={urlDaArte(heroiNaCena('clareira', noite, n + 1, caixa.classe)) ?? undefined} alt="" draggable={false} style={emPorcentagem(caixa)} />
        ))}
        <div className="brilho-da-fogueira" style={emPorcentagem(cenaDaTelaInicial.fogueira)} aria-hidden="true" />
        {noite &&
          cenaDaTelaInicial.estrelas.map(([x, y], n) => (
            <span key={n} className="estrela-que-pisca" style={{ left: `${(x / tamanhoDasTelas.largura) * 100}%`, top: `${(y / tamanhoDasTelas.altura) * 100}%`, animationDelay: `${(n * 0.37) % 2.4}s` }} aria-hidden="true" />
          ))}
      </CenaIlustrada>
      <p className="historia-do-reino" style={emPorcentagem(heroisNasCenas.narrativa)}>
        {historia}
      </p>
      <div className="nome-do-jogo posicionado" style={estiloPosicao(pos.nome)}>
        <p className="nome-do-jogo-titulo" role="heading" aria-level="2">
          {jogo.nome}
        </p>
        <p className="nome-do-jogo-frase">{jogo.frase}</p>
      </div>
      {/* A tela cheia entra neste clique (ajustes de 14/10; o navegador só deixa no momento de um clique) */}
      <Botao
        em={pos.iniciarJogo}
        onClick={() => {
          pedirTelaCheia(estado.preferencias.telaCheia)
          acoes.irPara('login')
        }}
      >
        Iniciar jogo
      </Botao>
      <Botao em={pos.comoJogar} onClick={() => acoes.abrirJanela('comoJogar')}>
        Como jogar
      </Botao>
    </Tela>
  )
}
