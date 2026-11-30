import { useState } from 'react'
import { tocarEfeitoDaOperacao } from '../../audio/gerenciador.js'
import { useJogo } from '../../estado/contexto.js'
import { aplicarNoReino } from '../../regras/reino.js'

// Faz uma operação do Reino (regras/reino.js) e guarda a mensagem do que aconteceu, ou do motivo de não ter dado
// (sem ouro, sem o item...). A regra roda aqui para a mensagem e no estado para mudar o progresso: é a mesma.
// previa (Fase 4.5): roda a mesma regra sem mudar nada, para a tela mostrar antes o que muda (ouro antes e depois) ou
// desativar o botão com o motivo.
// Parte 37 (o Painel da Administração): as compras que entram na economia do painel (SQL 009, tabela compras)
const compras = { comprarNoMercado: 'mercado', comprarNaForja: 'forja' }

export function useNoReino() {
  const { estado, acoes, servico } = useJogo()
  const [mensagem, setMensagem] = useState(null)

  function fazer(operacao, ...argumentos) {
    const resultado = aplicarNoReino(estado.progresso, operacao, argumentos)
    if (!resultado.ok) {
      setMensagem({ texto: resultado.motivo, erro: true })
      return false
    }
    acoes.noReino(operacao, ...argumentos)
    // com conta (fora do modo dev), a compra vai para o painel, sem esperar resposta e sem travar nada
    if (compras[operacao] && estado.perfilLocal === 'conta' && !estado.modoDev && servico?.registrarCompra) {
      servico.registrarCompra({ lugar: compras[operacao], item: String(argumentos[0]), quantidade: Number(argumentos[1] ?? 1), ouro: Math.max(0, (estado.progresso.ouro ?? 0) - (resultado.progresso?.ouro ?? 0)) })
    }
    tocarEfeitoDaOperacao(operacao) // a moeda ao comprar e vender, a bigorna ao fabricar (Parte 13)
    setMensagem({ texto: resultado.mensagem, erro: false })
    return true
  }

  function previa(operacao, ...argumentos) {
    return aplicarNoReino(estado.progresso, operacao, argumentos)
  }

  return { estado, progresso: estado.progresso, mensagem, setMensagem, fazer, previa }
}
