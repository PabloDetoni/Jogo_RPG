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


// Parte 66: a classe de cada um dos 3 primeiros, para desenhar o herói no pódio. Na aba das classes, a própria classe;
// nas outras, a do personagem de maior nível do jogador (pela função build_do_ranking do SQL 011, uma por classe;
// guardado por apelido). Sem o banco, ninguém aparece desenhado (o pedestal fica vazio).
const classesGuardadas = new Map()
const todasAsClasses = ['guerreiro', 'mago', 'tanque', 'sacerdote', 'arqueiro']
async function classeDeMaiorNivel(acoes, apelido) {
  if (classesGuardadas.has(apelido)) return classesGuardadas.get(apelido)
  const builds = await Promise.all(todasAsClasses.map((classe) => Promise.resolve(acoes.buildDoRanking?.(apelido, classe)).catch(() => null)))
  let melhor = null
  builds.forEach((resposta, n) => {
    const nivel = resposta?.ok ? Number(resposta.build?.nivel ?? 0) : -1
    if (nivel > 0 && (!melhor || nivel > melhor.nivel)) melhor = { classe: todasAsClasses[n], nivel }
  })
  classesGuardadas.set(apelido, melhor?.classe ?? null)
  return melhor?.classe ?? null
}

export function useClassesDoPodio(apelidos, classeFixa = null) {
  const { acoes } = useJogo()
  const chave = `${apelidos.join('|')}#${classeFixa ?? ''}`
  const [lido, setLido] = useState({ chave: null, classes: [] })
  useEffect(() => {
    if (classeFixa) return undefined
    let ativo = true
    Promise.all(apelidos.map((apelido) => (apelido ? classeDeMaiorNivel(acoes, apelido) : null))).then((classes) => {
      if (ativo) setLido({ chave, classes })
    })
    return () => {
      ativo = false
    }
    // as ações e a lista mudam a cada desenho; quem decide quando buscar de novo é a chave
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])
  if (classeFixa) return apelidos.map((apelido) => (apelido ? classeFixa : null))
  return lido.chave === chave ? lido.classes : []
}
