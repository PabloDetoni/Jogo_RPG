// Parte 70 (DW2): o recorde de cada jogador é a maior pontuação dele. A mesma regra do banco (supabase/012_recordes.sql,
// registrar_recorde), aqui para os testes e para o jogo saber o que mostrar no Resumo. Funções puras.

// O recorde depois de uma partida: sem recorde, a pontuação vira o recorde; depois, só uma MAIOR substitui
export function atualizarRecorde(anterior, pontuacao) {
  if (anterior === null || anterior === undefined) return { novoRecorde: true, anterior: null, recorde: pontuacao }
  if (pontuacao > anterior) return { novoRecorde: true, anterior, recorde: pontuacao }
  return { novoRecorde: false, anterior, recorde: anterior }
}

// O que o Resumo e a pontuação pendente dizem
export function mensagemDoRecorde(resultado) {
  if (!resultado) return null
  if (resultado.novoRecorde) return resultado.anterior === null ? `Novo recorde! ${resultado.recorde} pontos (o seu primeiro).` : `Novo recorde! ${resultado.recorde} pontos (antes: ${resultado.anterior}).`
  return `Seu recorde continua sendo ${resultado.recorde} pontos.`
}

// A partida de quem jogou sem conta, para ficar pendente na memória (o mesmo formato do registro das partidas de conta)
export function partidaPendente(fim) {
  if (!fim || typeof fim.pontuacaoFinal !== 'number') return null
  return {
    bioma: fim.bioma,
    resultado: fim.resultado,
    pontuacao: fim.pontuacaoFinal,
    ouro: fim.ouroRecebido ?? 0,
    monstros: fim.monstros ?? 0,
    tempo_ativo: fim.segundosAtivos ?? 0,
    tempo_total: fim.segundosTotais ?? 0,
  }
}
