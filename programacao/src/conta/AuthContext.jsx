import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthContext } from './autenticacao.js'
import { useJogo } from '../estado/contexto.js'
import { mensagemDoRecorde } from '../regras/recorde.js'
import { supabase } from './cliente.js'

// Parte 70 (DW2, "Context API" e "Autenticação"): o estado da autenticação compartilhado pelas páginas que dependem dele
// (o cabeçalho das telas, /conta, o Resumo da partida, o Salão da Glória e a Administração).
// - a sessão do Supabase Auth: lida com getSession() ao abrir e acompanhada por onAuthStateChange (continua ao recarregar,
//   porque o cliente guarda a sessão; isso é o "estado de sessão" que a rubrica deixa com o cliente de autenticação);
// - o usuário, o apelido (o nome no ranking; o e-mail nunca aparece em público) e se há conta logada;
// - entrar, sair e cadastrar: os mesmos do jogo (estado/ProvedorDoJogo.jsx: sessão única, apelido, save na nuvem);
// - a PONTUAÇÃO PENDENTE: quem jogou sem conta e quer pôr a pontuação no ranking. Ela fica SÓ AQUI, na memória (useState),
//   nunca no localStorage; ao terminar o login ou o cadastro, o jogo registra a partida e o recorde na conta e avisa
//   "Pontuação registrada!". Se a página recarregar no meio, ela se perde (é o esperado).
export function ProvedorDeAutenticacao({ children }) {
  const { estado, acoes, servico } = useJogo()
  const [sessao, setSessao] = useState(null)
  const [pontuacaoPendente, setPontuacaoPendente] = useState(null)
  const [avisoDaPontuacao, setAvisoDaPontuacao] = useState(null)
  const registrando = useRef(false)

  // A sessão: a que o cliente já guardou (F5) e cada mudança (entrar, sair, renovar o token)
  useEffect(() => {
    if (!supabase) return undefined
    let ativo = true
    supabase.auth.getSession().then(({ data }) => {
      if (ativo) setSessao(data.session ?? null)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, nova) => setSessao(nova ?? null))
    return () => {
      ativo = false
      data.subscription.unsubscribe()
    }
  }, [])

  // Logado de verdade: a conta entrou no jogo (perfil "conta"); no modo dev da equipe, nada vai para o ranking
  const logado = estado.perfilLocal === 'conta' && Boolean(estado.conta)
  const podeRegistrar = logado && !estado.modoDev

  // A pendente vai para a conta assim que o login (ou o cadastro confirmado) termina
  useEffect(() => {
    if (!pontuacaoPendente || !podeRegistrar || registrando.current || !servico) return
    registrando.current = true
    const partida = pontuacaoPendente
    ;(async () => {
      const gravada = await servico.registrarPartida(partida)
      if (!gravada.ok) {
        setAvisoDaPontuacao({ tipo: 'erro', texto: `Não deu para registrar a pontuação agora: ${gravada.mensagem ?? 'sem conexão'}` })
        registrando.current = false
        return
      }
      setPontuacaoPendente(null)
      const recorde = await servico.registrarRecorde?.(partida.pontuacao)
      const doRecorde = recorde?.ok ? ` ${mensagemDoRecorde(recorde)}` : ''
      setAvisoDaPontuacao({ tipo: 'bom', texto: `Pontuação registrada! ${partida.pontuacao} pontos no ranking.${doRecorde}` })
      registrando.current = false
    })()
  }, [pontuacaoPendente, podeRegistrar, servico])

  const guardarPontuacaoPendente = useCallback((partida) => {
    setAvisoDaPontuacao(null)
    setPontuacaoPendente(partida ?? null)
  }, [])
  const esquecerAviso = useCallback(() => setAvisoDaPontuacao(null), [])

  const valor = useMemo(
    () => ({
      sessao,
      usuario: sessao?.user ?? null,
      apelido: logado ? (estado.conta?.apelido ?? null) : null,
      logado,
      modoDev: Boolean(estado.modoDev),
      entrar: acoes.entrar,
      sair: acoes.sair,
      cadastrar: acoes.cadastrar,
      pontuacaoPendente,
      guardarPontuacaoPendente,
      avisoDaPontuacao,
      esquecerAviso,
    }),
    [sessao, logado, estado.conta, estado.modoDev, acoes, pontuacaoPendente, guardarPontuacaoPendente, avisoDaPontuacao, esquecerAviso],
  )
  return <AuthContext value={valor}>{children}</AuthContext>
}
