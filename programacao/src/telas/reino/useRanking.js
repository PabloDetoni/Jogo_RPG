import { useEffect, useState } from 'react'
import { useJogo } from '../../estado/contexto.js'

// Busca no banco quando a tela abre (e quando "chave" muda); "Tentar de novo" busca outra vez.
// Devolve { resposta, tentarDeNovo }; resposta é null enquanto carrega.
export function useBusca(buscar, chave) {
  const [tentativa, setTentativa] = useState(0)
  const [lido, setLido] = useState({ chave: null, resposta: null })
  const marca = `${chave}#${tentativa}`
  useEffect(() => {
    let ativo = true
    Promise.resolve(buscar()).then((resposta) => {
      if (ativo) setLido({ chave: marca, resposta })
    })
    return () => {
      ativo = false
    }
    // buscar muda a cada desenho; quem decide quando buscar de novo é a marca
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marca])
  return { resposta: lido.chave === marca ? lido.resposta : null, tentarDeNovo: () => setTentativa((n) => n + 1) }
}

// Parte 63: o ranking de uma aba (o pódio em cima do desenho do Salão); null enquanto carrega
export function useRanking(aba, classe = null) {
  const { acoes } = useJogo()
  return useBusca(() => acoes.ranking(aba, classe), `${aba}:${classe ?? ''}`).resposta
}

