// O TIPO DE PARTIDA (Parte 44): normal (só os seus personagens), com NPCs (com os contratados da Guilda) ou online
// (com outros jogadores, Parte 45). Regra pura: os cartões, o que cada um faz e o motivo de estar cinza.
export const tiposDePartida = ['normal', 'comNpcs', 'online']

// online: a partida online existe neste jogo? (no main, só depois do "pode subir" da Parte 45; no ramo extra, sim)
export function cartoesDoTipoDePartida(estado, { online = true } = {}) {
  const contratados = (estado.progresso?.contratosTemporarios ?? []).map((c) => c.classe)
  const comConta = estado.tipoJogador === 'conta' && Boolean(estado.conta?.id)
  return [
    {
      id: 'normal',
      nome: 'Partida normal',
      descricao: 'Você e os seus personagens, os aliados com a IA. Os contratados ficam no Reino.',
      botao: 'Jogar a partida normal',
      ok: true,
    },
    {
      id: 'comNpcs',
      nome: 'Partida com NPCs',
      descricao: 'Os seus personagens e os contratados da Guilda (o contrato gasta uma partida).',
      botao: 'Jogar com os contratados',
      contratados,
      ok: contratados.length > 0,
      motivo: 'Contrate um NPC na Guilda primeiro',
    },
    {
      id: 'online',
      nome: 'Partida online',
      etiqueta: 'Beta', // Parte 47: a etiqueta no cartão (a partida online ainda está sendo testada)
      descricao: 'Com até 2 amigos, cada um no seu computador. Não vale para o ranking.',
      botao: 'Jogar online',
      ok: online && comConta,
      motivo: !online ? 'Em breve' : 'Crie uma conta para jogar online',
    },
  ]
}

// Os contratados da Guilda vão junto (e o contrato gasta) em toda partida que não é a "normal" (sem tipo, como antes)
export const comContratadosNoTipo = (tipo) => tipo !== 'normal'
