import { lazy, Suspense, useEffect } from 'react'
import Tela from '../../componentes/Tela.jsx'
import { useJogo } from '../../estado/contexto.js'
import { ehDaEquipe } from '../../regras/administracao.js'

// A Administração inteira fica noutro arquivo, baixado só quando a equipe abre esta tela no modo dev (Parte 15).
const Administracao = lazy(() => import('./Administracao.jsx'))

// A porta da Administração: sem ser da equipe no modo dev, ninguém passa (volta ao Reino sem dizer nada). A segurança
// de verdade é do banco: cada pedido confere o papel da conta.
export default function PortaDaAdministracao() {
  const { estado, acoes } = useJogo()
  const pode = ehDaEquipe(estado.conta?.papel) && Boolean(estado.modoDev)
  useEffect(() => {
    if (!pode) acoes.irPara(estado.tipoJogador === 'nenhum' ? 'telaInicial' : 'reino')
  }, [pode]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!pode) return <Tela />
  return (
    <Suspense
      fallback={
        <Tela>
          <p className="administracao-carregando">Abrindo a Administração...</p>
        </Tela>
      }
    >
      <Administracao />
    </Suspense>
  )
}
