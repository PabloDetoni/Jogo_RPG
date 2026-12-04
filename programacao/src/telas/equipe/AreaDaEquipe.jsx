import { lazy, Suspense, useEffect, useState } from 'react'
import { matchPath, Navigate, Route, Routes, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { Moldura } from '../../App.jsx'
import { useJogo } from '../../estado/contexto.js'
import { useAutenticacao } from '../../conta/autenticacao.js'
import { enderecoDaAba, enderecosDasAbas } from '../administracao/enderecosDasAbas.js'
import { conferirEquipe } from './conferirEquipe.js'
import '../../estilo/paginasDaEquipe.css'

// AS PÁGINAS DA EQUIPE (Parte 43): "/dev" (a Administração), "/dev/<aba>" (painel, jogadores, equipe, registro,
// balanceamento, criacoes, ideias, pendencias, imagens, testes), "/dev/ideias/<id>" e "/dev/atelie[/<ideia>]" (o Ateliê em
// tela inteira). Na mesma aba do jogo, com o histórico do navegador; o estado do jogo fica em volta (main.jsx), então ir
// e voltar não perde a conta, o modo dev nem o desenho aberto (o Ateliê fica montado enquanto se está em "/dev").
// A guarda (conferirEquipe, no banco) vale para todas: quem não pode vê "Página não permitida" por 2 s e volta para "/"
// sem deixar a página no histórico.
const Administracao = lazy(() => import('../administracao/Administracao.jsx'))
const AtelieDaEquipe = lazy(() => import('./AtelieDaEquipe.jsx'))

const msDoAviso = 2000 // quanto tempo o "Página não permitida" fica na tela

export default function AreaDaEquipe() {
  const { estado, acoes } = useJogo()
  const navegar = useNavigate()
  const local = useLocation()
  const [conferencia, setConferencia] = useState({ situacao: 'conferindo' })

  // a guarda: no banco, uma vez por entrada na área (e de novo se a conta mudar). Parte 70 (DW2): a conta logada vem do
  // AuthContext (o usuário da sessão do Supabase); sem ele, do estado do jogo
  const { usuario } = useAutenticacao()
  const idDaConta = usuario?.id ?? estado.conta?.id ?? null
  useEffect(() => {
    let vivo = true
    conferirEquipe(estado).then((r) => vivo && setConferencia(r))
    return () => {
      vivo = false
    }
  }, [idDaConta]) // eslint-disable-line react-hooks/exhaustive-deps

  // não pode: o aviso por 2 s e de volta para o jogo, trocando o endereço (replace: a página some do histórico)
  const negado = conferencia.situacao === 'negado' || conferencia.situacao === 'entreComoDev'
  useEffect(() => {
    if (!negado) return undefined
    const relogio = setTimeout(() => navegar('/', { replace: true }), msDoAviso)
    return () => clearTimeout(relogio)
  }, [negado, navegar])

  // pode: o jogo por baixo fica na tela da Administração (o título, o "?", a dica)
  const pode = conferencia.situacao === 'ok'
  useEffect(() => {
    if (pode) acoes.paginaDaEquipe()
  }, [pode]) // eslint-disable-line react-hooks/exhaustive-deps

  // Esc nas páginas da equipe só fecha a janela aberta (não mexe na tela do jogo por baixo)
  const janelasAbertas = estado.janelas.length
  useEffect(() => {
    const aoApertar = (evento) => {
      if (evento.key !== 'Escape') return
      evento.stopPropagation()
      if (janelasAbertas > 0) acoes.fecharJanela()
    }
    window.addEventListener('keydown', aoApertar, true)
    return () => window.removeEventListener('keydown', aoApertar, true)
  }, [janelasAbertas, acoes])

  // o Ateliê fica montado depois da primeira visita (o desenho aberto continua aberto entre as páginas da equipe)
  const rotaDoAtelie = matchPath('/dev/atelie/:ideia?', local.pathname)
  const [atelieMontado, setAtelieMontado] = useState(false)
  if (rotaDoAtelie && !atelieMontado && pode) setAtelieMontado(true)
  const [atelieSujo, setAtelieSujo] = useState(false)

  if (conferencia.situacao === 'conferindo') return <p className="pagina-da-equipe-carregando">Conferindo o acesso...</p>
  if (negado) {
    return (
      <div className="pagina-nao-permitida" role="alert">
        <strong>{conferencia.situacao === 'entreComoDev' ? 'Entre como dev para abrir esta página' : 'Página não permitida'}</strong>
        <p>{conferencia.situacao === 'entreComoDev' ? 'Na tela "Escolher o modo", clique em "Entrar como dev". Voltando para o jogo...' : 'Esta página é só da equipe do jogo. Voltando para o jogo...'}</p>
      </div>
    )
  }

  const quem = { apelido: conferencia.apelido, titulo: conferencia.titulo, papel: conferencia.papel }
  const ir = (caminho) => navegar(caminho)
  return (
    <>
      <AvisoAoSair sujo={atelieSujo} />
      {!rotaDoAtelie && (
        <Routes>
          <Route index element={<PaginaDaAdministracao quem={quem} ir={ir} aba="painel" />} />
          <Route path="ideias/:id" element={<PaginaDaIdeia quem={quem} ir={ir} />} />
          <Route path=":endereco" element={<PaginaDaAba quem={quem} ir={ir} />} />
          <Route path="*" element={<Navigate to="/dev" replace />} />
        </Routes>
      )}
      {atelieMontado && (
        <Suspense fallback={null}>
          <AtelieDaEquipe visivel={Boolean(rotaDoAtelie)} idDaIdeia={Number(rotaDoAtelie?.params.ideia) || null} exemplo={conferencia.exemplo} ir={ir} aoMudarSujo={setAtelieSujo} />
        </Suspense>
      )}
    </>
  )
}

// "/dev/<endereço>": a aba pelo endereço (endereço que não existe volta para "/dev")
function PaginaDaAba({ quem, ir }) {
  const { endereco } = useParams()
  if (!enderecosDasAbas[endereco]) return <Navigate to="/dev" replace />
  return <PaginaDaAdministracao quem={quem} ir={ir} aba={enderecosDasAbas[endereco]} />
}

function PaginaDaIdeia({ quem, ir }) {
  const { id } = useParams()
  const idDaIdeia = id === 'nova' ? 'nova' : Number(id) || null
  if (!idDaIdeia) return <Navigate to="/dev/ideias" replace />
  return <PaginaDaAdministracao quem={quem} ir={ir} aba="ideias" idDaIdeia={idDaIdeia} />
}

function PaginaDaAdministracao({ quem, ir, aba, idDaIdeia = null }) {
  return (
    <Moldura className="moldura-da-equipe">
      <Suspense fallback={<p className="administracao-carregando">Abrindo a Administração...</p>}>
        <Administracao
          aba={aba}
          quem={quem}
          idDaIdeia={idDaIdeia}
          aoMudarAba={(id) => ir(enderecoDaAba(id) ? `/dev/${enderecoDaAba(id)}` : '/dev')}
          aoAbrirIdeia={(id) => ir(id ? `/dev/ideias/${id}` : '/dev/ideias')}
          aoAbrirAtelie={(id) => ir(id ? `/dev/atelie/${id}` : '/dev/atelie')}
          aoVoltarAoJogo={() => ir('/')}
        />
      </Suspense>
    </Moldura>
  )
}

// Com um desenho não salvo no Ateliê, sair das páginas da equipe (para o jogo ou outro site) pergunta antes
function AvisoAoSair({ sujo }) {
  const bloqueio = useBlocker(({ nextLocation }) => sujo && !nextLocation.pathname.startsWith('/dev'))
  useEffect(() => {
    if (!sujo) return undefined
    const aoSair = (evento) => {
      evento.preventDefault()
      evento.returnValue = ''
    }
    window.addEventListener('beforeunload', aoSair)
    return () => window.removeEventListener('beforeunload', aoSair)
  }, [sujo])
  if (bloqueio.state !== 'blocked') return null
  return (
    <div className="aviso-ao-sair" role="dialog" aria-modal="true" aria-label="Desenho não salvo">
      <div className="aviso-ao-sair-caixa">
        <strong>O desenho do Ateliê não foi salvo na ideia</strong>
        <p>Se sair agora, o que você desenhou depois do último "Salvar o desenho na ideia" fica só na biblioteca do Ateliê neste navegador.</p>
        <div className="aviso-ao-sair-botoes">
          <button type="button" className="atelie-botao" onClick={() => bloqueio.reset()}>
            Ficar no Ateliê
          </button>
          <button type="button" className="atelie-botao atelie-salvar" onClick={() => bloqueio.proceed()}>
            Sair sem salvar
          </button>
        </div>
      </div>
    </div>
  )
}
