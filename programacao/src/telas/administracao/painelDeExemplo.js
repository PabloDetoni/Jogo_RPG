// Dados de EXEMPLO do Painel da Administração (Parte 37): só no npm run dev, quando o banco ainda não tem o SQL 009.
// O painel mostra uma faixa "EXEMPLO" em cima. Os números são inventados (um sorteio que se repete), para dar para ver
// os gráficos antes de o 009 rodar. Nunca aparecem no site.

function sorteador(semente) {
  let a = semente
  return () => {
    a = (a * 16807) % 2147483647
    return a / 2147483647
  }
}

const hoje = () => new Date()
const diaCurto = (d) => d.toISOString().slice(0, 10)

export function resumoDeExemplo() {
  const agora = Date.now()
  return {
    cadastrados: 42,
    ativos7Dias: 17,
    partidasHoje: 9,
    partidasSemana: 61,
    criacoesPendentes: 3,
    punicoesAtivas: 1,
    linhaDoTempo: [
      { quando: new Date(agora - 20 * 60000).toISOString(), quem: 'Pitufo', titulo: 'Pitufo', papel: 'dono', acao: 'aprovar_criacao', alvo: 'Cogumelo Saltador' },
      { quando: new Date(agora - 3 * 3600000).toISOString(), quem: 'Clks', titulo: 'Linguiçaiolo', papel: 'adm', acao: 'publicar_balanceamento', alvo: 'versão 4' },
      { quando: new Date(agora - 26 * 3600000).toISOString(), quem: 'Uener', titulo: 'Little B', papel: 'adm', acao: 'punir', alvo: 'Trapaceiro99' },
      { quando: new Date(agora - 50 * 3600000).toISOString(), quem: 'Pitufo', titulo: 'Pitufo', papel: 'dono', acao: 'definir_titulo', alvo: 'Clks' },
    ],
  }
}

export function seriesDeExemplo(periodo = '30') {
  const sorteio = sorteador(periodo === '7' ? 7 : periodo === '30' ? 30 : 90)
  const dias = periodo === '7' ? 7 : periodo === '30' ? 30 : 90
  const base = hoje()
  const lista = Array.from({ length: dias }, (_, i) => {
    const d = new Date(base)
    d.setDate(d.getDate() - (dias - 1 - i))
    return diaCurto(d)
  })
  const fator = dias / 30
  return {
    periodo,
    partidasPorDia: lista.map((dia, i) => ({ dia, partidas: Math.round(4 + i * 0.25 + sorteio() * 8) })),
    lideres: { arqueiro: Math.round(48 * fator), guerreiro: Math.round(35 * fator), mago: Math.round(27 * fator), tanque: Math.round(14 * fator), sacerdote: Math.round(9 * fator) },
    resultados: { grandeVitoria: Math.round(12 * fator), vitoria: Math.round(64 * fator), retornoForcado: Math.round(21 * fator), derrota: Math.round(30 * fator) },
    porSemana: Array.from({ length: Math.max(2, Math.ceil(dias / 7)) }, (_, i) => {
      const d = new Date(base)
      d.setDate(d.getDate() - 7 * (Math.ceil(dias / 7) - 1 - i))
      return { semana: diaCurto(d), minutos: Math.round((11 + sorteio() * 6) * 10) / 10, pontuacao: Math.round(900 + i * 60 + sorteio() * 300), partidas: Math.round(30 + sorteio() * 20) }
    }),
    derrubadoPor: { goblinArqueiro: Math.round(14 * fator), aranhaMae: Math.round(11 * fator), loboAlfa: Math.round(9 * fator), ogro: Math.round(7 * fator), lobo: Math.round(5 * fator) },
    regiaoDaQueda: { media: Math.round(19 * fator), dificil: Math.round(15 * fator), dominioDoBoss: Math.round(8 * fator), facil: Math.round(4 * fator) },
    economiaPorDia: lista.map((dia) => ({ dia, ganho: Math.round(800 + sorteio() * 900), gasto: Math.round(300 + sorteio() * 700) })),
    itensMaisComprados: { pocaoDeVida: Math.round(58 * fator), pocaoDeMana: Math.round(31 * fator), tonicoLigeiro: Math.round(22 * fator), elixirDoFoco: Math.round(9 * fator) },
    funil: { criaram: Math.round(24 * fator) || 8, jogaram1: Math.round(19 * fator) || 6, jogaram5: Math.round(9 * fator) || 3, voltaram: Math.round(7 * fator) || 2 },
  }
}
