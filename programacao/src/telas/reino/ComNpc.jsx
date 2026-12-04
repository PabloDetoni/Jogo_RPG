import { useState } from 'react'
import Botao from '../../componentes/Botao.jsx'
import ConteudoComAbas from '../../componentes/ConteudoComAbas.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { cenasDosLugares, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { npcDoLugar, npcs } from '../../dados/npcs.js'
import { useJogo } from '../../estado/contexto.js'
import { falaDaVez, proximaFala } from '../../regras/npcs.js'
import { useNoReino } from './useNoReino.js'

// A última fala de cada NPC (para a próxima visita não repetir a mesma)
const ultimas = {}

// O balão do NPC, no chão livre perto dele (Parte 62: o NPC já está no desenho, o boneco em blocos saiu). Na primeira
// visita, a apresentação com "Continuar (1 de 3)"; depois, "O que vai ser hoje?" e uma fala sorteada.
// Parte 69: "Próxima fala" passa para a fala seguinte, em ciclo (no lugar do antigo "Ir embora"; sair é o Voltar ao Reino)
function BalaoDoNpc({ id, conhecido, aoConhecer, ponto }) {
  const npc = npcs[id]
  const [parte, setParte] = useState(0)
  const [indice, setIndice] = useState(() => {
    if (!conhecido) return null
    const sorteada = falaDaVez(npc, { conhecido: true, ultima: ultimas[id] ?? null })
    ultimas[id] = sorteada.indice
    return sorteada.indice
  })
  const atual = indice !== null ? { apresentacao: false, texto: npc.falas[indice], parte: 0, partes: 1 } : falaDaVez(npc, { conhecido: false, parte })
  const ultimaParte = atual.apresentacao && atual.parte >= atual.partes - 1
  const passarAFala = () => {
    const proxima = proximaFala(npc, indice)
    ultimas[id] = proxima
    setIndice(proxima)
  }
  function continuar() {
    const proxima = parte + 1
    setParte(proxima)
    if (proxima >= npc.apresentacao.length - 1) aoConhecer()
  }
  return (
    <div className="balao-do-npc-no-lugar" style={{ left: `${(ponto.x / tamanhoDasTelas.largura) * 100}%` }}>
      <span className="npc-nome">
        {npc.nome}, {npc.oficio}
      </span>
      <p className="npc-balao" aria-live="polite">
        {conhecido && indice !== null && !atual.apresentacao ? (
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
        {(!atual.apresentacao || ultimaParte) && (
          <Botao className="npc-proxima-fala" onClick={passarAFala}>
            Próxima fala
          </Botao>
        )}
      </div>
      <p className="nota">Clique numa placa para escolher.</p>
    </div>
  )
}

// Um lugar do Reino com NPC (RF57, Parte 9). Parte 62: o lugar é a arte nova (o Mercado com COMPRAR, VENDER e TROCAR; a
// Forja com FABRICAR, EQUIPAR, COMPRAR e VENDER; a Guilda com MISSÕES e CONTRATOS): clicar na placa ou no objeto abre a
// aba da ação (as janelas de sempre). Na primeira visita, as placas brilham uma vez, em sequência. Com uma aba aberta, o
// lugar fica ao fundo e o botão "Voltar" volta para ele (Parte 69). O NPC conhecido fica no save (npcsConhecidos).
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
        <>
          <BalaoDoNpc id={id} conhecido={conhecido} aoConhecer={() => fazer('conhecerNpc', id)} ponto={cena.balao} />
          {/* Parte 69: o Voltar ao Reino só aparece no lugar, sem seção aberta */}
          <Botao em={pos.voltarAoReino} onClick={() => acoes.irPara('reino')}>
            Voltar ao Reino
          </Botao>
        </>
      ) : (
        <>
          {/* Parte 69: a seção num painel opaco (o texto não some no cenário) e, embaixo, só o Voltar (para o lugar) */}
          <ConteudoComAbas pos={pos} abas={abas} inicial={aba} noTopo={noTopo} classeDoConteudo="painel-da-secao" />
          <Botao em={pos.voltarAoReino} className="voltar-ao-lugar" onClick={() => setAba(null)}>
            Voltar
          </Botao>
        </>
      )}
    </>
  )
}
