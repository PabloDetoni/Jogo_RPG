import { useCallback, useEffect, useRef, useState } from 'react'

// Um pedido ao banco com "carregando", a resposta e o erro (Parte 15). carregar() repete o pedido.
export function useCarregar(fazer, dependencias = []) {
  const [estado, setEstado] = useState({ carregando: true, dados: null, erro: null })
  const fazerRef = useRef(fazer)
  useEffect(() => {
    fazerRef.current = fazer
  })
  const comoEstado = (resposta) => ({ carregando: false, dados: resposta.ok ? resposta.dados : null, erro: resposta.ok ? null : resposta.mensagem })
  const carregar = useCallback(async () => {
    setEstado((atual) => ({ ...atual, carregando: true }))
    setEstado(comoEstado(await fazerRef.current()))
  }, [])
  useEffect(() => {
    let vivo = true
    fazerRef.current().then((resposta) => {
      if (vivo) setEstado(comoEstado(resposta))
    })
    return () => {
      vivo = false
    }
  }, dependencias) // eslint-disable-line react-hooks/exhaustive-deps
  return { ...estado, carregar }
}

// Uma ação (corrigir, punir, publicar...): ocupado enquanto vai, e a mensagem de como foi
export function useAcao() {
  const [ocupado, setOcupado] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { texto, tipo: 'bom' | 'erro' }
  const fazer = useCallback(async (pedido, textoDoSucesso) => {
    setOcupado(true)
    const resposta = await pedido()
    setOcupado(false)
    setMensagem(resposta.ok ? { texto: typeof textoDoSucesso === 'function' ? textoDoSucesso(resposta.dados) : textoDoSucesso, tipo: 'bom' } : { texto: resposta.mensagem, tipo: 'erro' })
    return resposta
  }, [])
  return { ocupado, mensagem, fazer, limpar: () => setMensagem(null) }
}

export const dataCurta = (valor) => (valor ? new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—')
