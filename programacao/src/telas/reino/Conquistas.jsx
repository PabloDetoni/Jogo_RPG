import { conquistas } from '../../dados/conquistas.js'
import { useJogo } from '../../estado/contexto.js'
import { conquistaConcluida, progressoDaConquista } from '../../regras/conquistas.js'

// Aba Conquistas do Salão da Glória (TASK-103; RF17, UC13): para quem já está jogando, convidado ou conta. Parte 16: cada
// uma num cartão com o ícone, o progresso, a recompensa e a data em que foi concluída (as concluídas vêm primeiro).
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })
export function ConquistasDoJogador() {
  const { estado } = useJogo()
  const { progresso } = estado
  const lista = [...conquistas].sort((a, b) => Number(conquistaConcluida(progresso, b.id)) - Number(conquistaConcluida(progresso, a.id)))
  const feitas = conquistas.filter((uma) => conquistaConcluida(progresso, uma.id)).length

  return (
    <div className="conquistas">
      <p>
        Concluídas: <strong>{feitas}</strong> de {conquistas.length}
      </p>
      <span className="conquista-barra conquistas-total" aria-label={`${feitas} de ${conquistas.length} concluídas`}>
        <span style={{ width: `${Math.round((feitas / conquistas.length) * 100)}%` }} />
      </span>
      <ul className="cartoes-de-conquista">
        {lista.map((conquista) => {
          const feita = conquistaConcluida(progresso, conquista.id)
          const { atual, meta } = progressoDaConquista(progresso, conquista)
          const quando = progresso.datasDasConquistas?.[conquista.id]
          return (
            <li key={conquista.id} className={`cartao-de-conquista${feita ? ' conquista-feita' : ''}`}>
              <span className="cartao-de-conquista-icone" aria-hidden="true">
                {conquista.icone ?? '★'}
              </span>
              <span className="cartao-de-conquista-texto">
                <strong className="conquista-nome">{conquista.nome}</strong>
                <span className="nota">{conquista.descricao}</span>
                <span className="conquista-barra" aria-label={`${atual} de ${meta}`}>
                  <span style={{ width: `${Math.round((atual / meta) * 100)}%` }} />
                </span>
                <span className="nota">
                  {feita ? `✔ Concluída${quando ? ` em ${data.format(new Date(quando))}` : ''}` : `${atual.toLocaleString('pt-BR')}/${meta.toLocaleString('pt-BR')}`}
                  {conquista.recompensa?.ouro ? ` · ${conquista.recompensa.ouro.toLocaleString('pt-BR')} de ouro` : ''}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
