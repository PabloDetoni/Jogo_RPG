import Icone from '../../componentes/Icone.jsx'
import Tela from '../../componentes/Tela.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import { pedirTelaCheia } from '../../componentes/telaCheia.js'
import { irParaPagina } from '../../rotas/navegar.js'
import { estiloPosicao } from '../../componentes/posicao.js'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { iconeDoOuro } from '../../dados/arte.js'
import { cenaDoReino, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { nomeDaClasse } from '../../dados/classes.js'
import { lugaresDoReino } from '../../dados/interface.js'
import { useJogo } from '../../estado/contexto.js'
import { ehDaEquipe } from '../../regras/administracao.js'
import { missaoEmUmaLinha } from '../../regras/missoes.js'

const nomes = {
  salaoGloria: 'Salão da Glória',
  configuracoes: 'Configurações',
  guilda: 'Guilda',
  mercado: 'Mercado',
  forja: 'Forja',
  mochila: 'Mochila',
  jogar: 'Jogar',
  arvores: 'Árvores de Habilidades',
}
const emPorcentagem = (p) => ({ x: (p.x / tamanhoDasTelas.largura) * 100, y: (p.y / tamanhoDasTelas.altura) * 100 })

// Hub do jogo (RF19). Partes 60 e 61: a imagem nova do Reino (dia e noite), aprovada pelo Pablo, com as placas já
// desenhadas: cada placa e cada prédio (a Guilda, as bancas do Mercado, a Forja, a mochila, a árvore mística, o JOGAR, o
// Salão e as Configurações) é uma área de clique no formato do desenho (dados/cenasIlustradas.js); o castelo não abre
// nada. A faixa (apelido, Líder, ouro e missão) fica no céu, entre as placas de cima.
export default function Reino() {
  const { estado, acoes } = useJogo()
  const { tipoJogador, progresso } = estado
  // O apelido vem da conta (Fase 2); o resto vem do save (TASK-071)
  const apelido = tipoJogador === 'conta' ? (estado.conta?.apelido ?? 'Conta') : 'Convidado'
  const lider = progresso.lider ? nomeDaClasse(progresso.lider) : 'nenhum'
  const missao = missaoEmUmaLinha(progresso) ?? 'nenhuma' // na de entrega, conta o que está na Mochila agora
  const temPontos = progresso.personagens.some((p) => (p.pontosDeAtributo ?? 0) > 0 || (p.pontosDeHabilidade ?? 0) > 0)

  const abrir = {
    salaoGloria: () => acoes.irPara('salaoGloria'),
    configuracoes: () => acoes.abrirJanela('configuracoes'),
    guilda: () => acoes.irPara('guilda'),
    mercado: () => acoes.irPara('mercado'),
    forja: () => acoes.irPara('forja'),
    mochila: () => acoes.irPara('mochila'),
    jogar: () => {
      pedirTelaCheia(estado.preferencias.telaCheia)
      acoes.irPara('mapa')
    },
    arvores: () => acoes.irPara('arvores'),
  }
  const areas = Object.entries(cenaDoReino.areas).map(([id, pontos]) => ({
    id,
    nome: nomes[id],
    pontos,
    aoAbrir: abrir[id],
    dica: lugaresDoReino[id]?.legenda, // o que é o lugar, ao parar o mouse em cima
  }))

  return (
    <Tela className="tela-ilustrada tela-reino tela-reino-ilustrada" semCantos tituloOculto ajudaEm={emPorcentagem(cenaDoReino.ajuda)}>
      <CenaIlustrada imagens={telasIlustradas.reino} noite={estado.preferencias.tema === 'escuro'} areas={areas} className={`cena-do-reino${temPontos ? ' arvore-com-pontos' : ''}`}>
        {/* Parte 56: com pontos para gastar, a árvore brilha e avisa */}
        {temPontos && (
          <span className="aviso-de-pontos" style={{ left: `${(cenaDoReino.avisoDePontos.x / tamanhoDasTelas.largura) * 100}%`, top: `${(cenaDoReino.avisoDePontos.y / tamanhoDasTelas.altura) * 100}%` }}>
            Você tem pontos para gastar
          </span>
        )}
      </CenaIlustrada>
      {/* A faixa do Reino: apelido, Líder, ouro e missão ativa (RF19) */}
      <div className="faixa-do-reino hud-do-reino posicionado" style={estiloPosicao(emPorcentagem(cenaDoReino.hud))}>
        {apelido}
        {ehDaEquipe(estado.conta?.papel) && <span className="marca-adm marca-adm-no-ranking">{estado.conta?.titulo ? `ADM · ${estado.conta.titulo}` : 'ADM'}</span>} · Líder: {lider} · <Icone nome={iconeDoOuro} tamanho="1.1em" />
        Ouro: {progresso.ouro} · Missão: {missao}
      </div>
      {/* Parte 15: a equipe no modo dev abre a Administração daqui; Parte 43: ela é a página "/dev" (protegida) */}
      {estado.modoDev && (
        <button type="button" className="botao botao-da-administracao" onClick={() => irParaPagina('/dev')}>
          ⚙ Administração
        </button>
      )}
    </Tela>
  )
}
