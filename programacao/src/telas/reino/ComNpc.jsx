import { useState } from 'react'
import Botao from '../../componentes/Botao.jsx'
import ConteudoComAbas from '../../componentes/ConteudoComAbas.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { cenasDosLugares, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { npcDoLugar, npcs } from '../../dados/npcs.js'
import { useJogo } from '../../estado/contexto.js'
import { falaDaVez } from '../../regras/npcs.js'
import { useNoReino } from './useNoReino.js'

// A última fala de cada NPC (para a próxima visita não repetir a mesma)
const ultimas = {}

// O balão do NPC, no chão livre perto dele (Parte 62: o NPC já está no desenho, o boneco em blocos saiu). Na primeira
// visita, a apresentação com "Continuar (1 de 3)"; depois, "O que vai ser hoje?" e uma fala sorteada.
function BalaoDoNpc({ id, conhecido, aoConhecer, aoSair, ponto }) {
  const npc = npcs[id]
  const [parte, setParte] = useState(0)
  const [fala] = useState(() => {
    if (!conhecido) return null
    const sorteada = falaDaVez(npc, { conhecido: true, ultima: ultimas[id] ?? null })
    ultimas[id] = sorteada.indice
    return sorteada
  })
  const atual = conhecido && fala ? fala : falaDaVez(npc, { conhecido: false, parte })
  const ultimaParte = atual.apresentacao && atual.parte >= atual.partes - 1
  function continuar() {
    const proxima = parte + 1
    setParte(proxima)
    if (proxima >= npc.apresentacao.length - 1) aoConhecer()
  }
  return (
    <div className="balao-do-npc-no-lugar" style={{ left: `${(ponto.x / tamanhoDasTelas.largura) * 100}%`, top: `${(ponto.y / tamanhoDasTelas.altura) * 100}%` }}>
      <span className="npc-nome">
        {npc.nome}, {npc.oficio}
      </span>
      <p className="npc-balao" aria-live="polite">
        {conhecido ? (
          <>
            <strong>O que vai ser hoje?</strong> {atual.texto}
          </>
        ) : (
          atual.texto
        )}
      </p>
      <div className="botoes-em-linha">
        {atual.apresentacao && !ultimaParte && (
          <Botao className="npc-continuar" onClick={continuar}>
            Continuar ({atual.parte + 1} de {atual.partes})
          </Botao>
        )}
        <Botao onClick={aoSair}>Ir embora</Botao>
      </div>
      <p className="nota">Clique numa placa para escolher.</p>
    </div>
  )
}

// Um lugar do Reino com NPC (RF57, Parte 9). Parte 62: o lugar é a arte nova (o Mercado com COMPRAR, VENDER e TROCAR; a
// Forja com FABRICAR, EQUIPAR, COMPRAR e VENDER; a Guilda com MISSÕES e CONTRATOS): clicar na placa ou no objeto abre a
// aba da ação (as janelas de sempre). Na primeira visita, as placas brilham uma vez, em sequência. Com uma aba aberta, o
// lugar fica ao fundo e o botão "Falar com ..." volta para ele. O NPC conhecido fica no save (npcsConhecidos).
export default function ComNpc({ lugar, pos, abas, noTopo = false }) {
  const { acoes } = useJogo()
  const { estado, fazer } = useNoReino()
  const id = npcDoLugar(lugar)
  const [aba, setAba] = useState(null) // null: no lugar, conversando com o NPC
  const conhecido = (estado.progresso.npcsConhecidos ?? []).includes(id)
  const cena = cenasDosLugares[lugar]
  const npc = npcs[id]
  const escolher = (opcao) => {
    if (!conhecido) fazer('conhecerNpc', id)
    setAba(opcao.aba)
  }
  const areas = npc.menu.map((opcao) => ({ id: opcao.id, nome: opcao.rotulo, pontos: cena.areas[opcao.id], aoAbrir: () => escolher(opcao) })).filter((a) => a.pontos)

  return (
    <>
      <CenaIlustrada
        imagens={telasIlustradas[lugar]}
        noite={estado.preferencias.tema === 'escuro'}
        areas={aba === null ? areas : []}
        brilhoEmSequencia={aba === null && !conhecido}
        className={`cena-do-lugar cena-do-${lugar}${aba === null ? '' : ' cena-ao-fundo'}`}
      />
      {aba === null ? (
        <BalaoDoNpc id={id} conhecido={conhecido} aoConhecer={() => fazer('conhecerNpc', id)} aoSair={() => acoes.irPara('reino')} ponto={cena.balao} />
      ) : (
        <>
          <ConteudoComAbas pos={pos} abas={abas} inicial={aba} noTopo={noTopo} />
          <Botao em={pos.falarComNpc} onClick={() => setAba(null)}>
            Falar com {npc.nome}
          </Botao>
        </>
      )}
    </>
  )
}
