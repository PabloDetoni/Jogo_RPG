import { gastarPartidaDosContratos } from './guilda.js'
import { avancarComEventos } from './missoes.js'
import { juntarNevoas } from './mundo.js'
import { ganharXp } from './xp.js'

// O que a partida deixa no progresso quando termina (TASK-048), em qualquer resultado (RF50: XP e itens ficam):
// - o ouro recebido (já com a taxa e com o bônus da Grande Vitória), menos o preço da Caravana (Parte 7);
// - o XP de cada personagem permanente, com os níveis e os pontos de atributo e de habilidade ganhos (RF55);
// - os monstros derrotados e mais uma partida jogada (RF34);
// - cada contrato temporário perde uma partida (RF52);
// - o mapa descoberto (Fase 3, RF40): a névoa revelada e as áreas somam às de antes, e as regiões descobertas
//   liberam o Ponto de partida (RF32);
// - os itens da mochila da partida vão para a Mochila do Reino (RF50: ficam em todos os resultados). O que foi levado
//   da Mochila do Reino (Fase 4, TASK-073) sai dela agora: o que sobrou dele volta junto com a mochila da partida, e o
//   que foi usado na partida some de vez.
// Vida e mana não ficam no progresso: toda partida começa com elas cheias (RF52).
// fim = { ouroRecebido, xpPorClasse: { classe: xp }, monstros, descobertas: { bioma, nevoa, areas, regioes } | null,
//         itens: [{ id, quantidade }] (a mochila da partida no fim), levados: { id: quantidade },
//         eventos: { abates, coletados, areasVisitadas } (para a missão ativa) }
// Devolve o progresso novo e, para o Resumo, o XP de cada permanente com o nível de antes e o de depois.
export function aplicarFimNoProgresso(
  progresso,
  { ouroRecebido = 0, xpPorClasse = {}, monstros = 0, descobertas = null, itens = [], levados = {}, eventos = null, bossDerrotado = false, grandeVitoria = false, custoDaCaravana = 0, usouContratados = true },
) {
  const xpDosPersonagens = []
  const personagens = progresso.personagens.map((personagem) => {
    const xp = Math.max(0, Math.floor(xpPorClasse[personagem.classe] ?? 0))
    const { personagem: depois, niveisGanhos } = ganharXp(personagem, xp)
    xpDosPersonagens.push({ classe: personagem.classe, xp, nivelAntes: personagem.nivel, nivel: depois.nivel, niveisGanhos })
    return depois
  })
  const { estatisticas } = progresso

  return {
    progresso: {
      ...progresso,
      personagens,
      // a Caravana (Parte 7): o preço reservado no Começar partida sai agora (nunca deixa o ouro negativo)
      ouro: Math.max(0, progresso.ouro + Math.max(0, Math.floor(ouroRecebido)) - Math.max(0, Math.floor(custoDaCaravana))),
      estatisticas: {
        ...estatisticas,
        partidasJogadas: estatisticas.partidasJogadas + 1,
        monstrosDerrotados: estatisticas.monstrosDerrotados + Math.max(0, Math.floor(monstros)),
        // Para as conquistas (Fase 4)
        bossesDerrotados: (estatisticas.bossesDerrotados ?? 0) + (bossDerrotado ? 1 : 0),
        grandesVitorias: (estatisticas.grandesVitorias ?? 0) + (grandeVitoria ? 1 : 0),
      },
      // (Parte 44: na partida normal os contratados ficaram no Reino, e o contrato não gasta)
      contratosTemporarios: usouContratados ? gastarPartidaDosContratos(progresso.contratosTemporarios) : progresso.contratosTemporarios,
      mochila: juntarNaMochila(tirarOsLevados(progresso.mochila, levados), itens),
      // A missão ativa avança com o que a partida contou (Fase 4, TASK-078); o progresso soma entre partidas (RF26)
      missaoAtiva: avancarComEventos(progresso.missaoAtiva, eventos),
      ...juntarDescobertas(progresso, descobertas),
    },
    personagens: xpDosPersonagens,
  }
}

// O que foi levado sai da Mochila do Reino (nunca mais do que havia nela)
function tirarOsLevados(mochila, levados) {
  return mochila
    .map((item) => ({ ...item, quantidade: item.quantidade - Math.min(item.quantidade, Math.max(0, Math.floor(levados?.[item.id] ?? 0))) }))
    .filter((item) => item.quantidade > 0)
}

// Itens da partida somados aos da Mochila do Reino (iguais ficam juntos; quantidade quebrada ou zero não entra)
function juntarNaMochila(mochila, itens) {
  const resultado = mochila.map((item) => ({ ...item }))
  for (const item of itens ?? []) {
    const quantidade = Math.floor(item?.quantidade ?? 0)
    if (typeof item?.id !== 'string' || !item.id || quantidade <= 0) continue
    const igual = resultado.find((outro) => outro.id === item.id)
    if (igual) igual.quantidade += quantidade
    else resultado.push({ id: item.id, quantidade })
  }
  return resultado
}

// O mapa descoberto da partida somado ao de antes (nada se perde, nem em Derrota: RF50 mantém o que se ganhou)
function juntarDescobertas(progresso, descobertas) {
  if (!descobertas?.bioma) return {}
  const { bioma } = descobertas
  const antes = progresso.mapasDescobertos?.[bioma] ?? { nevoa: '', areas: [] }
  const nevoaNova = descobertas.nevoa ?? ''
  // Outra versão do desenho do mapa (Parte 5): a névoa antiga é de outra grade e não se junta; as áreas ficam
  const mesmoMapa = (antes.mapa ?? null) === (descobertas.mapa ?? null)
  const nevoaAntes = mesmoMapa ? antes.nevoa : ''
  const tamanho = Math.max(nevoaAntes.length, nevoaNova.length) * 4
  const regioesAntes = progresso.regioesDescobertas?.[bioma] ?? []
  const rastroAntes = mesmoMapa ? (antes.rastro ?? '') : ''
  const rastroNovo = descobertas.rastro ?? ''
  const rastroJunto = rastroAntes || rastroNovo ? juntarNevoas(rastroAntes, rastroNovo, Math.max(rastroAntes.length, rastroNovo.length) * 4) : null
  return {
    mapasDescobertos: {
      ...progresso.mapasDescobertos,
      [bioma]: {
        ...(descobertas.mapa ? { mapa: descobertas.mapa } : {}),
        nevoa: juntarNevoas(nevoaAntes, nevoaNova, tamanho),
        areas: [...new Set([...antes.areas, ...(descobertas.areas ?? [])])],
        // Parte 49: o rastro do caminho, somado como a névoa (outra versão do mapa: só o novo)
        ...(rastroJunto ? { rastro: rastroJunto } : {}),
      },
    },
    regioesDescobertas: {
      ...progresso.regioesDescobertas,
      [bioma]: [...new Set([...regioesAntes, ...(descobertas.regioes ?? [])])],
    },
  }
}
