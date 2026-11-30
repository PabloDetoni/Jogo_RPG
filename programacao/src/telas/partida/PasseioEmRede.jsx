import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Tela from '../../componentes/Tela.jsx'
import { classes } from '../../dados/classes.js'
import { useJogo } from '../../estado/contexto.js'
import ArenaDaPartida from '../../jogo/ArenaDaPartida.jsx'
import { criarPonte } from '../../jogo/ponte.js'
import { sessaoDeRede } from '../../rede/sessao.js'
import { grupoParaACena } from '../../regras/rede.js'
import '../../estilo/rede.css'

// O PASSEIO EM REDE (Parte 40, protótipo): a Floresta de sempre (a mesma cena da partida), sem os mobs, com o grupo
// da sala. Cada jogador anda com o seu herói; os outros chegam pela rede (jogo/redeNaCena.js). Não há Resumo: o
// passeio não dá nem tira nada do save. Sair (ou o anfitrião sair) volta para a sala.
const lerSituacao = () => sessaoDeRede.situacao
const nomeDaClasse = (id) => classes.find((c) => c.id === id)?.nome ?? '—'

export default function PasseioEmRede() {
  const { acoes } = useJogo()
  const situacao = useSyncExternalStore(sessaoDeRede.ouvir, lerSituacao, lerSituacao)
  const [ponte] = useState(criarPonte)
  // o grupo e o lugar de cada um são do começo do passeio (não mudam no meio)
  const [{ grupo, papel, meuIndice, codigo }] = useState(() => sessaoDeRede.situacao)
  const grupoNaCena = useMemo(() => (grupo ? grupoParaACena(grupo, meuIndice, papel) : null), [grupo, meuIndice, papel])
  const partida = useMemo(() => ({ bioma: 'floresta', pontoPartida: 'inicio', rede: true, semMobs: true }), [])

  // sem sala (recarregou a página, por exemplo): volta para a sala
  useEffect(() => {
    if (!grupoNaCena) acoes.irPara('salaEmRede')
  }, [grupoNaCena, acoes])
  // o anfitrião saiu ou o passeio acabou (F ou Q na partida): volta para a sala
  useEffect(() => {
    const voltar = () => {
      sessaoDeRede.terminarPartida()
      acoes.irPara('salaEmRede')
    }
    const parar = [ponte.ouvir('rede', voltar), ponte.ouvir('fimDaPartida', voltar)]
    return () => parar.forEach((p) => p())
  }, [ponte, acoes])
  // saiu da tela por outro caminho (Esc, a trilha): sai da sala. (Um instante depois: no npm run dev, o React desmonta
  // e monta de novo de propósito, e aí a tela continua)
  const montada = useRef(false)
  useEffect(() => {
    montada.current = true
    return () => {
      montada.current = false
      setTimeout(() => {
        if (!montada.current && sessaoDeRede.situacao.fase === 'jogando') sessaoDeRede.terminarPartida()
      }, 0)
    }
  }, [])

  if (!grupoNaCena) return null
  const meu = grupoNaCena[meuIndice]
  return (
    <Tela className="tela-partida tela-passeio-em-rede" semTitulo>
      <ArenaDaPartida ponte={ponte} grupo={grupoNaCena} partida={partida} />
      <div className="passeio-barra" role="status">
        <span>
          Sala <b>{codigo}</b> · {papel === 'anfitriao' ? 'você abriu a sala' : 'convidado'} · seu herói: <b>{nomeDaClasse(meu?.classe)}</b> · {situacao.membros.length} jogadores
        </span>
        {situacao.aviso && <span className="passeio-aviso">{situacao.aviso}</span>}
        <button type="button" className="botao" onClick={() => ponte.avisar('rede', { acabou: true })}>
          Sair da sala
        </button>
      </div>
      <p className="passeio-dica">W A S D ou as setas: andar. Os outros heróis chegam pela rede.</p>
    </Tela>
  )
}
