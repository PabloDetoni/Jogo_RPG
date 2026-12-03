import { describe, expect, it } from 'vitest'
import { preferenciasPadrao } from './preferencias.js'
import { atualizarEstado, criarEstadoInicial, dadosParaSalvar } from './estadoDoJogo.js'
import { conquistas } from '../dados/conquistas.js'
import { novoPersonagem, progressoInicial } from './progresso.js'

const inicio = () => criarEstadoInicial(preferenciasPadrao)
const fazer = (estado, ...acoes) => acoes.reduce(atualizarEstado, estado)
const novoConvidado = { situacao: 'novo', progresso: progressoInicial(), partidaDescartada: false }
const progressoComMago = { ...progressoInicial(), personagens: [novoPersonagem('mago')], lider: 'mago' }

const irAtePreparacao = [
  { tipo: 'irPara', destino: 'mapa' },
  { tipo: 'escolherBioma', bioma: 'floresta' },
  { tipo: 'escolherTipoDePartida', qual: 'comNpcs' },
  { tipo: 'escolherPontoPartida', pontoPartida: 'inicio' },
]
const comecar = { tipo: 'comecarPartida', agora: '2026-10-05T12:00:00.000Z' }

// Todas as conquistas já concluídas: nos testes que não são sobre elas, nenhuma aparece no meio (Fase 4)
const todasConcluidas = Object.fromEntries(conquistas.map((conquista) => [conquista.id, true]))

// Um convidado novo que já escolheu o Mago e está no Reino (com as conquistas já concluídas)
function convidadoComMago() {
  const estado = fazer(
    inicio(),
    { tipo: 'irPara', destino: 'login' },
    { tipo: 'entrarComoConvidado', carregamento: novoConvidado },
    { tipo: 'escolherClasseInicial', classe: 'mago' },
  )
  return { ...estado, progresso: { ...estado.progresso, conquistas: todasConcluidas } }
}

describe('entrada e classe inicial', () => {
  it('convidado novo vai para a Narrativa (RF07)', () => {
    const e = fazer(inicio(), { tipo: 'entrarComoConvidado', carregamento: novoConvidado })
    expect(e).toMatchObject({ tela: 'narrativaInicial', tipoJogador: 'convidado', perfilLocal: 'convidado' })
  })

  it('escolher a classe cria o personagem, define o Líder, vai ao Reino e pede salvamento', () => {
    const e = convidadoComMago()
    expect(e.tela).toBe('reino')
    expect(e.progresso.personagens).toEqual([novoPersonagem('mago')])
    expect(e.progresso.lider).toBe('mago')
    expect(e.pedidosDeSalvamento).toBe(1)
  })

  it('a escolha da classe não se repete', () => {
    const e = fazer(convidadoComMago(), { tipo: 'escolherClasseInicial', classe: 'tanque' })
    expect(e.progresso.personagens.map((p) => p.classe)).toEqual(['mago'])
    expect(e.pedidosDeSalvamento).toBe(1)
  })

  it('o Líder só pode ser um dos próprios personagens (RF33)', () => {
    expect(fazer(convidadoComMago(), { tipo: 'escolherLider', classe: 'guerreiro' }).progresso.lider).toBe('mago')
  })
})

describe('partida', () => {
  it('"Começar partida" salva e marca a partida em andamento (RF34)', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar)
    expect(e.tela).toBe('partida')
    expect(e.pedidosDeSalvamento).toBe(2)
    expect(e.anteriores).toEqual([]) // da partida não se volta à preparação
    expect(dadosParaSalvar(e).partidaEmAndamento).toEqual({
      bioma: 'floresta',
      pontoPartida: 'inicio',
      custoDaCaravana: 0, // o início é de graça (Parte 7)
      lider: 'mago',
      iniciadaEm: '2026-10-05T12:00:00.000Z',
    })
  })

  it('durante a partida o progresso não muda (RF12)', () => {
    const antes = fazer(convidadoComMago(), ...irAtePreparacao)
    const durante = fazer(antes, comecar)
    expect(durante.progresso).toBe(antes.progresso)
  })

  it('encerrar: conta a partida, limpa a partida em andamento, salva e vai ao Resumo', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.tela).toBe('resumo')
    expect(e.progresso.estatisticas.partidasJogadas).toBe(1)
    expect(e.partidaAtual).toBeNull()
    expect(e.pedidosDeSalvamento).toBe(3)
    expect(e.ultimoResultado).toMatchObject({ resultado: 'vitoria', bioma: 'floresta', ouroGanho: 0, taxa: 0, ouroRecebido: 0 })
    expect(dadosParaSalvar(e).partidaEmAndamento).toBeNull()
  })

  it('ao fim da partida, cada contrato temporário perde uma partida (RF52)', () => {
    const contratos = [
      { classe: 'arqueiro', partidasRestantes: 2, nivel: 5 },
      { classe: 'sacerdote', partidasRestantes: 1, nivel: 5 },
    ]
    const comContratos = { ...convidadoComMago(), progresso: { ...convidadoComMago().progresso, contratosTemporarios: contratos } }
    const e = fazer(comContratos, ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.progresso.contratosTemporarios).toEqual([{ classe: 'arqueiro', partidasRestantes: 1, nivel: 5 }])
  })

  it('contratado temporário não pode ser Líder (RF29)', () => {
    const base = convidadoComMago()
    const comArqueiro = {
      ...base,
      progresso: { ...base.progresso, contratosTemporarios: [{ classe: 'arqueiro', partidasRestantes: 2, nivel: 5 }] },
    }
    expect(fazer(comArqueiro, { tipo: 'escolherLider', classe: 'arqueiro' }).progresso.lider).toBe('mago')
  })

  it('Derrota (todos desmaiaram) passa pela cutscene', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { como: 'todosDesmaiaram' } })
    expect(e.tela).toBe('cutsceneDerrota')
    expect(e.ultimoResultado).toMatchObject({ resultado: 'derrota', motivo: 'Todos os personagens desmaiaram' })
  })

  // Números da partida como a arena manda (CenaArena.terminar): ponto inicial em (0, 0) e borda a 1000 px
  const lugar = { inicio: { x: 0, y: 0 }, distanciaAteABorda: 1000 }

  it('retorno normal com números reais: Grande Vitória, ouro com +10%, XP, nível e monstros no save (TASK-048)', () => {
    const fim = { como: 'retornoNormal', ...lugar, lider: { x: 400, y: 0 }, ouroGanho: 1500, monstros: 30, segundosAtivos: 100, segundosTotais: 250, xpPorClasse: { mago: 150 } }
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim })
    // base = 30 × 10 + 1500 + 100 = 1900 > 1000 e nenhum desmaio
    expect(e.ultimoResultado).toMatchObject({ resultado: 'grandeVitoria', taxa: 0, ouroRecebido: 1650, pontuacaoBase: 1900, pontuacaoFinal: 2090 })
    expect(e.ultimoResultado).toMatchObject({ monstros: 30, segundosTotais: 250, segundosAtivos: 100, motivo: 'Retorno normal ao Reino' })
    expect(e.ultimoResultado.personagens).toEqual([{ classe: 'mago', xp: 150, nivelAntes: 1, nivel: 2, niveisGanhos: 1 }])
    const mago = e.progresso.personagens[0]
    expect(mago).toMatchObject({ nivel: 2, xp: 50, pontosDeAtributo: 3, pontosDeHabilidade: 1 })
    expect(e.progresso.ouro).toBe(1650)
    expect(e.progresso.estatisticas).toEqual({ partidasJogadas: 1, monstrosDerrotados: 30, bossesDerrotados: 0, grandesVitorias: 1, missoesEntregues: 0 })
  })

  it('Líder não levantado: Retorno forçado, e ele e os perdidos pagam pela distância de onde caíram (RF48)', () => {
    const fim = {
      como: 'liderNaoLevantado',
      motivo: 'Líder não levantado em 30 s',
      ...lugar,
      houveDesmaio: true,
      perdidos: [{ classe: 'tanque', x: 500, y: 0 }], // 1 + 5 × 0,5 = 3,5 → 3%
      caidosNoFim: [{ classe: 'mago', x: 0, y: 0 }], // o Líder caído no fim conta como perdido: 1%
      lider: { x: 0, y: 0 },
      ouroGanho: 200,
    }
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim })
    expect(e.tela).toBe('resumo')
    expect(e.ultimoResultado).toMatchObject({ resultado: 'retornoForcado', motivo: 'Líder não levantado em 30 s', taxa: 4, taxaEmOuro: 8, ouroRecebido: 192 })
    expect(e.ultimoResultado.perdidos).toEqual(['tanque', 'mago'])
    expect(e.progresso.ouro).toBe(192)
    expect(dadosParaSalvar(e).progresso).not.toHaveProperty('perdidos') // o save não muda de formato
  })

  it('XP é mantido em todos os resultados, até na Derrota (RF50)', () => {
    const fim = { como: 'todosDesmaiaram', ...lugar, lider: { x: 1000, y: 0 }, ouroGanho: 100, xpPorClasse: { mago: 40 } }
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim })
    expect(e.ultimoResultado).toMatchObject({ resultado: 'derrota', taxa: 40, ouroRecebido: 60 })
    expect(e.progresso.personagens[0].xp).toBe(40)
  })

  it('Voltar ao Reino pela pausa: fecha a pausa e pede à partida a contagem de 15 s (RF44, RF45)', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'esc' }, { tipo: 'iniciarRetorno' })
    expect(e.janelas).toEqual([])
    expect(e.controleDaPartida.pedido).toEqual({ id: 1, tipo: 'comecarRetorno' })
    expect(e.tela).toBe('partida')
  })

  it('partida sem "Começar" (painel de dev) não conta', () => {
    const e = fazer(convidadoComMago(), { tipo: 'irPara', destino: 'partida' }, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.progresso.estatisticas.partidasJogadas).toBe(0)
  })

  it('sair da tela da partida sem resultado descarta a partida', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'irPara', destino: 'reino' })
    expect(e.partidaAtual).toBeNull()
  })

  it('sem Líder, "Começar partida" é ignorado', () => {
    expect(fazer(inicio(), comecar).tela).toBe('telaInicial')
  })
})

describe('contas (Fase 2: RF03, RF10, RF11)', () => {
  const conta = { id: 'u1', email: 'a@b.com', apelido: 'Pablo' }
  const doBanco = { ...progressoInicial(), personagens: [novoPersonagem('tanque')], lider: 'tanque', ouro: 300 }

  it('entrar com o progresso escolhido (do banco): vai ao Reino, com o save local da conta', () => {
    const e = fazer(inicio(), { tipo: 'irPara', destino: 'login' }, { tipo: 'entrarNaConta', conta, escolha: { de: 'banco', progresso: doBanco } })
    expect(e).toMatchObject({ tipoJogador: 'conta', perfilLocal: 'conta', conta, tela: 'reino' })
    expect(e.progresso).toBe(doBanco)
    expect(e.partidasParaRegistrar).toEqual([])
  })

  it('entrar com partidas guardadas neste navegador (sem internet antes): elas voltam para a fila (Parte 0b)', () => {
    const guardada = { bioma: 'floresta', resultado: 'vitoria', pontuacao: 9 }
    const e = fazer(inicio(), { tipo: 'entrarNaConta', conta, escolha: { de: 'banco', progresso: doBanco }, partidasGuardadas: [guardada] })
    expect(e.partidasParaRegistrar).toEqual([guardada])
  })

  it('primeiro acesso da conta: narrativa e escolha da classe (RF07); escolher envia ao banco', () => {
    let e = fazer(inicio(), { tipo: 'entrarNaConta', conta, escolha: { de: 'novo', progresso: null } })
    expect(e.tela).toBe('narrativaInicial')
    e = fazer(e, { tipo: 'escolherClasseInicial', classe: 'mago' })
    expect(e.pedidosAoBanco).toBe(1)
  })

  it('progresso do convidado passado para a conta e partida não terminada descartada: os dois avisos', () => {
    const e = fazer(inicio(), { tipo: 'entrarNaConta', conta, escolha: { de: 'convidado', progresso: doBanco, partidaDescartada: true } })
    expect(e.avisos.map((aviso) => aviso.texto)).toEqual([expect.stringContaining('descartada'), expect.stringContaining('convidado')])
  })

  it('conta: começar e terminar a partida enviam ao banco e registram a partida (TASK-100)', () => {
    let e = fazer(inicio(), { tipo: 'entrarNaConta', conta, escolha: { de: 'banco', progresso: doBanco } }, ...irAtePreparacao, comecar)
    expect(e.pedidosAoBanco).toBe(1)
    e = fazer(e, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria', ouroGanho: 50, monstros: 3, segundosAtivos: 12, segundosTotais: 40 } })
    expect(e.pedidosAoBanco).toBe(2)
    expect(e.partidasParaRegistrar).toEqual([
      // Parte 37: o Líder, a região do fim e quem derrubou (o Painel; null quando a partida não diz)
      { bioma: 'floresta', resultado: 'vitoria', pontuacao: e.ultimoResultado.pontuacaoFinal, ouro: 50, monstros: 3, tempo_ativo: 12, tempo_total: 40, lider: e.ultimoResultado.lider ?? expect.any(String), regiao_fim: null, derrubado_por: null },
    ])
    expect(fazer(e, { tipo: 'partidasRegistradas', quantas: 1 }).partidasParaRegistrar).toEqual([])
  })

  it('convidado: nada vai para o banco (RF01)', () => {
    const e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.pedidosAoBanco).toBe(0)
    expect(e.partidasParaRegistrar).toEqual([])
  })

  it('o banco tinha um save mais novo: ele passa a valer, com aviso, e o jogo volta ao Reino', () => {
    const base = fazer(inicio(), { tipo: 'entrarNaConta', conta, escolha: { de: 'banco', progresso: progressoComMago } })
    const e = fazer(base, { tipo: 'usarProgressoDoBanco', progresso: doBanco, aviso: 'Carregado da nuvem.' })
    expect(e.progresso).toBe(doBanco)
    expect(e.tela).toBe('reino')
    expect(e.avisos.at(-1).texto).toBe('Carregado da nuvem.')
  })

  it('mensagem no Login (e-mail confirmado, senha trocada...)', () => {
    const e = fazer(inicio(), { tipo: 'mostrarNoLogin', mensagem: { texto: 'E-mail confirmado!', tipo: 'bom' } })
    expect(e).toMatchObject({ tela: 'login', mensagemDoAcesso: { texto: 'E-mail confirmado!', tipo: 'bom' } })
  })

  it('trocar o tipo pelo painel de dev não liga o salvamento', () => {
    expect(fazer(inicio(), { tipo: 'trocarTipoJogador' })).toMatchObject({ tipoJogador: 'convidado', perfilLocal: null })
  })
})

describe('carregar o convidado', () => {
  it('partida descartada: aviso, pedido de salvamento e Reino', () => {
    const carregamento = { situacao: 'carregado', progresso: progressoComMago, partidaDescartada: true }
    const e = fazer(inicio(), { tipo: 'entrarComoConvidado', carregamento })
    expect(e.tela).toBe('reino')
    expect(e.pedidosDeSalvamento).toBe(1)
    expect(e.avisos).toHaveLength(1)
    expect(e.avisos[0].texto).toContain('descartada')
    expect(fazer(e, { tipo: 'fecharAviso', id: e.avisos[0].id }).avisos).toHaveLength(0)
  })

  it('save estragado: aviso e começa do zero', () => {
    const carregamento = { situacao: 'corrompido', progresso: progressoInicial(), partidaDescartada: false }
    const e = fazer(inicio(), { tipo: 'entrarComoConvidado', carregamento })
    expect(e).toMatchObject({ tela: 'narrativaInicial', perfilLocal: 'convidado' })
    expect(e.avisos).toHaveLength(1)
  })

  it('save de versão mais nova do jogo: aviso e nada é salvo', () => {
    const carregamento = { situacao: 'formatoNovo', progresso: progressoInicial(), partidaDescartada: false }
    const e = fazer(inicio(), { tipo: 'entrarComoConvidado', carregamento })
    expect(e.perfilLocal).toBeNull()
    expect(e.avisos).toHaveLength(1)
  })
})

describe('navegação, janelas e preferências', () => {
  it('Voltar volta para a tela anterior; telas raiz esquecem o caminho', () => {
    let e = fazer(inicio(), { tipo: 'irPara', destino: 'salaoGloria' })
    expect(e.anteriores).toEqual(['telaInicial'])
    e = fazer(e, { tipo: 'voltar' })
    expect(e.tela).toBe('telaInicial')
  })

  it('fora da partida, o Esc fecha a dica da primeira visita e depois faz o mesmo que o Voltar (ajustes de 14/10)', () => {
    let e = fazer(convidadoComMago(), { tipo: 'irPara', destino: 'arvores' })
    expect(e.preferencias.dicasVistas).not.toContain('arvores')
    e = fazer(e, { tipo: 'esc' })
    expect(e.tela).toBe('arvores')
    expect(e.preferencias.dicasVistas).toContain('arvores')
    e = fazer(e, { tipo: 'esc' })
    expect(e.tela).toBe('reino')
    // O "?" reabre; Esc fecha de novo sem sair
    e = fazer(e, { tipo: 'irPara', destino: 'arvores' }, { tipo: 'reabrirDica' })
    expect(e.dicaReaberta).toBe('arvores')
    e = fazer(e, { tipo: 'esc' })
    expect([e.tela, e.dicaReaberta]).toEqual(['arvores', null])
    // Com janela aberta, o Esc fecha só a janela
    e = fazer(e, { tipo: 'abrirJanela', janela: 'configuracoes' }, { tipo: 'esc' })
    expect([e.tela, e.janelas]).toEqual(['arvores', []])
    // No Reino (sem tela de cima), o Esc não sai
    e = fazer(e, { tipo: 'irPara', destino: 'reino' }, { tipo: 'fecharDica' }, { tipo: 'esc' })
    expect(e.tela).toBe('reino')
    // Na Forja (Parte 11: sem dica, quem explica é o NPC), o Esc já volta
    e = fazer(e, { tipo: 'irPara', destino: 'forja' }, { tipo: 'esc' })
    expect(e.tela).toBe('reino')
  })

  it('Esc fecha a janela de cima; na Partida sem janela, pausa', () => {
    let e = fazer(convidadoComMago(), ...irAtePreparacao, comecar, { tipo: 'abrirJanela', janela: 'configuracoes' })
    e = fazer(e, { tipo: 'esc' })
    expect(e.janelas).toEqual([])
    e = fazer(e, { tipo: 'esc' })
    expect(e.janelas).toEqual(['pausa'])
  })

  it('música, som e tema alternam', () => {
    const e = fazer(inicio(), { tipo: 'alternarPreferencia', chave: 'tema' }, { tipo: 'alternarPreferencia', chave: 'musica' })
    expect(e.preferencias).toEqual({ musica: false, som: true, mudo: false, tema: 'escuro', telaCheia: true, animacoesDoCenario: true, modoLeve: 'automatico', camera: 'normal', volumeMusica: 100, volumeSom: 100, dicasVistas: [] })
  })

  it('o mudo (tecla M) alterna sem mexer na música nem no som (RF18)', () => {
    const e = fazer(inicio(), { tipo: 'alternarPreferencia', chave: 'mudo' })
    expect(e.preferencias).toEqual({ musica: true, som: true, mudo: true, tema: 'claro', telaCheia: true, animacoesDoCenario: true, modoLeve: 'automatico', camera: 'normal', volumeMusica: 100, volumeSom: 100, dicasVistas: [] })
    expect(fazer(e, { tipo: 'alternarPreferencia', chave: 'mudo' }).preferencias.mudo).toBe(false)
  })

  it('o modo leve (Parte 14) passa por automático, ligado e desligado', () => {
    const modo = (e) => e.preferencias.modoLeve
    const um = fazer(inicio(), { tipo: 'alternarPreferencia', chave: 'modoLeve' })
    const dois = fazer(um, { tipo: 'alternarPreferencia', chave: 'modoLeve' })
    const tres = fazer(dois, { tipo: 'alternarPreferencia', chave: 'modoLeve' })
    expect([modo(inicio()), modo(um), modo(dois), modo(tres)]).toEqual(['automatico', 'ligado', 'desligado', 'automatico'])
  })
})

describe('pausa, retorno e fuga na partida (TASK-040, TASK-041)', () => {
  const naPartida = () => fazer(convidadoComMago(), ...irAtePreparacao, comecar)
  const emCombate = { tipo: 'atualizarAndamento', andamento: { emCombate: true, retornando: false, fugindo: false } }

  it('Esc em combate não pausa: a recusa é contada para a Partida mostrar o aviso (RF44)', () => {
    let e = fazer(naPartida(), emCombate, { tipo: 'esc' })
    expect(e.janelas).toEqual([])
    expect(e.controleDaPartida.recusasDePausa).toBe(1)
    e = fazer(e, { tipo: 'atualizarAndamento', andamento: { emCombate: false, retornando: false, fugindo: false } }, { tipo: 'esc' })
    expect(e.janelas).toEqual(['pausa'])
  })

  it('em combate, Esc ainda fecha a janela aberta antes de tudo', () => {
    const e = fazer(naPartida(), emCombate, { tipo: 'abrirJanela', janela: 'configuracoes' }, { tipo: 'esc' })
    expect(e.janelas).toEqual([])
    expect(e.controleDaPartida.recusasDePausa).toBe(0)
  })

  it('F abre o aviso com o custo; F de novo confirma e pede a fuga à partida (RF46)', () => {
    let e = fazer(naPartida(), { tipo: 'pedirFuga', custo: { taxa: 12, ouro: 10 } })
    expect(e.janelas).toEqual(['confirmarFuga'])
    expect(e.controleDaPartida.custoDaFuga).toEqual({ taxa: 12, ouro: 10 })
    e = fazer(e, { tipo: 'confirmarFuga' })
    expect(e.janelas).toEqual([])
    expect(e.controleDaPartida.pedido).toEqual({ id: 1, tipo: 'fugir' })
  })

  it('Esc (ou Cancelar) fecha o aviso da fuga e nada é pedido', () => {
    const e = fazer(naPartida(), { tipo: 'pedirFuga', custo: { taxa: 7, ouro: 0 } }, { tipo: 'esc' })
    expect(e.janelas).toEqual([])
    expect(e.controleDaPartida.pedido).toBeNull()
    expect(fazer(e, { tipo: 'confirmarFuga' }).controleDaPartida.pedido).toBeNull() // sem aviso aberto, não confirma
  })

  it('o aviso da fuga não abre com outra janela aberta nem depois de a fuga começar', () => {
    const comPausa = fazer(naPartida(), { tipo: 'esc' }, { tipo: 'pedirFuga', custo: null })
    expect(comPausa.janelas).toEqual(['pausa'])
    const fugindo = fazer(naPartida(), { tipo: 'atualizarAndamento', andamento: { emCombate: true, retornando: false, fugindo: true } }, { tipo: 'pedirFuga', custo: null })
    expect(fugindo.janelas).toEqual([])
  })

  it('o controle da partida volta ao começo quando ela acaba', () => {
    const e = fazer(naPartida(), emCombate, { tipo: 'esc' }, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.controleDaPartida.recusasDePausa).toBe(0)
    expect(e.controleDaPartida.andamento.emCombate).toBe(false)
  })
})

describe('Guilda: contratos (TASK-079)', () => {
  const comOuro = (ouro) => {
    const base = convidadoComMago()
    return { ...base, progresso: { ...base.progresso, ouro } }
  }

  it('temporário: paga o ouro, entra com as partidas e o nível do contrato e salva', () => {
    const e = fazer(comOuro(500), { tipo: 'contratar', contrato: 'temporario', classe: 'arqueiro' })
    expect(e.progresso.ouro).toBe(300)
    expect(e.progresso.contratosTemporarios).toEqual([{ classe: 'arqueiro', partidasRestantes: 3, nivel: 5 }])
    expect(e.pedidosDeSalvamento).toBe(2)
  })

  it('sem ouro, nada muda e nada é salvo (a tela mostra o motivo, da mesma regra)', () => {
    const antes = comOuro(50)
    const e = fazer(antes, { tipo: 'contratar', contrato: 'temporario', classe: 'arqueiro' })
    expect(e).toBe(antes)
  })

  it('permanente: nível 1 e encerra o temporário da mesma classe', () => {
    let e = fazer(comOuro(1500), { tipo: 'contratar', contrato: 'temporario', classe: 'arqueiro' })
    e = fazer(e, { tipo: 'contratar', contrato: 'permanente', classe: 'arqueiro' })
    expect(e.progresso.ouro).toBe(300)
    expect(e.progresso.contratosTemporarios).toEqual([])
    expect(e.progresso.personagens.map((p) => [p.classe, p.nivel])).toEqual([['mago', 1], ['arqueiro', 1]])
  })

  it('um temporário com 2 partidas fica com 1 depois de uma partida (critério do card)', () => {
    const base = comOuro(0)
    const comContrato = { ...base, progresso: { ...base.progresso, contratosTemporarios: [{ classe: 'arqueiro', partidasRestantes: 2, nivel: 5 }] } }
    const e = fazer(comContrato, ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.progresso.contratosTemporarios).toEqual([{ classe: 'arqueiro', partidasRestantes: 1, nivel: 5 }])
  })

  it('durante a partida não contrata (o progresso não muda, RF12)', () => {
    const antes = fazer(comOuro(5000), ...irAtePreparacao, comecar)
    expect(fazer(antes, { tipo: 'contratar', contrato: 'permanente', classe: 'tanque' }).progresso).toBe(antes.progresso)
  })
})

describe('operações do Reino (Fase 4)', () => {
  const comMochila = (mochila) => {
    const base = convidadoComMago()
    return { ...base, progresso: { ...base.progresso, mochila } }
  }

  it('descartar muda a Mochila e pede para salvar', () => {
    const antes = comMochila([{ id: 'pocaoDeVida', quantidade: 3 }])
    const e = fazer(antes, { tipo: 'noReino', operacao: 'descartar', argumentos: ['pocaoDeVida', 1] })
    expect(e.progresso.mochila).toEqual([{ id: 'pocaoDeVida', quantidade: 2 }])
    expect(e.pedidosDeSalvamento).toBe(antes.pedidosDeSalvamento + 1)
  })

  it('quando a regra não deixa, nada muda nem é salvo', () => {
    const antes = comMochila([{ id: 'pocaoDeVida', quantidade: 1 }])
    expect(fazer(antes, { tipo: 'noReino', operacao: 'descartar', argumentos: ['pocaoDeVida', 2] })).toBe(antes)
    expect(fazer(antes, { tipo: 'noReino', operacao: 'naoExiste', argumentos: [] })).toBe(antes)
  })

  it('durante a partida nada muda (RF12)', () => {
    const base = comMochila([{ id: 'pocaoDeVida', quantidade: 3 }])
    const antes = fazer(base, ...irAtePreparacao, comecar)
    expect(fazer(antes, { tipo: 'noReino', operacao: 'descartar', argumentos: ['pocaoDeVida', 1] }).progresso).toBe(antes.progresso)
  })
})

describe('mochila da partida na Preparação (Fase 4, TASK-073)', () => {
  const comPocoes = (quantidade) => {
    const base = convidadoComMago()
    return { ...base, progresso: { ...base.progresso, mochila: [{ id: 'pocaoDeVida', quantidade }, { id: 'peleDeLobo', quantidade: 3 }] } }
  }

  it('leva e deixa poções; o que não pode (pele, mais do que tem) não muda nada', () => {
    let e = fazer(comPocoes(2), ...irAtePreparacao, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: 1 }, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: 1 })
    expect(e.escolhasDaPartida.levar).toEqual({ pocaoDeVida: 2 })
    expect(fazer(e, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: 1 })).toBe(e)
    expect(fazer(e, { tipo: 'levarNaPartida', id: 'peleDeLobo', quantidade: 1 })).toBe(e)
    e = fazer(e, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: -1 })
    expect(e.escolhasDaPartida.levar).toEqual({ pocaoDeVida: 1 })
    expect(e.progresso.mochila[0].quantidade).toBe(2) // escolher não tira nada da Mochila do Reino
  })

  it('a partida começa com o que vai, e o fim devolve o que sobrou; o Resumo mostra só o coletado', () => {
    let e = fazer(comPocoes(4), ...irAtePreparacao, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: 3 }, comecar)
    expect(e.partidaAtual.levar).toEqual({ pocaoDeVida: 3 })
    expect(e.progresso.mochila.find((item) => item.id === 'pocaoDeVida').quantidade).toBe(4) // durante a partida, nada muda (RF12)
    // usou 2 das 3 poções e coletou 1 pele
    e = fazer(e, {
      tipo: 'encerrarPartida',
      fim: { resultado: 'vitoria', itens: [{ id: 'pocaoDeVida', quantidade: 1 }, { id: 'peleDeLobo', quantidade: 1 }], coletados: [{ id: 'peleDeLobo', quantidade: 1 }] },
    })
    expect(e.progresso.mochila).toEqual([
      { id: 'pocaoDeVida', quantidade: 2 },
      { id: 'peleDeLobo', quantidade: 4 },
    ])
    expect(e.ultimoResultado.itens).toEqual([{ id: 'peleDeLobo', quantidade: 1 }])
  })

  it('a escolha fica guardada, mas ao começar é ajustada à Mochila de agora', () => {
    const e = fazer(comPocoes(3), ...irAtePreparacao, { tipo: 'levarNaPartida', id: 'pocaoDeVida', quantidade: 3 })
    const semPocoes = { ...e, progresso: { ...e.progresso, mochila: [{ id: 'pocaoDeVida', quantidade: 1 }] } }
    expect(fazer(semPocoes, comecar).partidaAtual.levar).toEqual({ pocaoDeVida: 1 })
  })
})

describe('conquistas (Fase 4, TASK-103)', () => {
  const semConquistas = () => {
    const base = convidadoComMago()
    return { ...base, progresso: { ...base.progresso, conquistas: {} } }
  }

  it('a primeira partida conclui "Primeiros passos": o ouro entra uma vez só, com aviso, e salva', () => {
    const e = fazer(semConquistas(), ...irAtePreparacao, comecar, { tipo: 'encerrarPartida', fim: { resultado: 'vitoria' } })
    expect(e.progresso.conquistas.primeirosPassos).toBe(true)
    expect(e.avisos.some((aviso) => aviso.texto === 'Conquista: Primeiros passos (+20 de ouro)')).toBe(true)
    const outra = fazer(e, { tipo: 'irPara', destino: 'reino' })
    expect(outra.progresso.ouro).toBe(e.progresso.ouro)
  })

  it('durante a partida nada é concedido (RF12): só no fim', () => {
    const naPartida = fazer(semConquistas(), ...irAtePreparacao, comecar)
    expect(naPartida.progresso.conquistas).toEqual({})
  })
})

describe('painel DEV: mexe no save só fora da partida (5c)', () => {
  it('contratar todas as classes cria os permanentes que faltam e salva', () => {
    const e = fazer(convidadoComMago(), { tipo: 'devContratarTodas' })
    expect(e.progresso.personagens.map((p) => p.classe)).toEqual(['mago', 'guerreiro', 'tanque', 'sacerdote', 'arqueiro'])
    expect(e.progresso.lider).toBe('mago')
    expect(e.pedidosDeSalvamento).toBe(2)
  })

  it('nível +/- e "quase subir"', () => {
    let e = fazer(convidadoComMago(), { tipo: 'devMudarNivel', classe: 'mago', quantos: 28 })
    expect(e.progresso.personagens[0]).toMatchObject({ nivel: 29, xp: 0 })
    e = fazer(e, { tipo: 'devQuaseSubir', classe: 'mago' })
    expect(e.progresso.personagens[0]).toMatchObject({ nivel: 29, xp: 2899 })
    e = fazer(e, { tipo: 'devMudarNivel', classe: 'mago', quantos: -100 })
    expect(e.progresso.personagens[0].nivel).toBe(1)
  })

  it('durante a partida não mexe em nada (RF12)', () => {
    const antes = fazer(convidadoComMago(), ...irAtePreparacao, comecar)
    const depois = fazer(antes, { tipo: 'devContratarTodas' }, { tipo: 'devMudarNivel', classe: 'mago', quantos: 5 })
    expect(depois.progresso).toBe(antes.progresso)
  })

  it('avisos têm ids diferentes', () => {
    const e = fazer(inicio(), { tipo: 'mostrarAviso', texto: 'a' }, { tipo: 'mostrarAviso', texto: 'b' })
    expect(new Set(e.avisos.map((a) => a.id)).size).toBe(2)
  })

  it('ação desconhecida dá erro claro', () => {
    expect(() => atualizarEstado(inicio(), { tipo: 'voar' })).toThrow('voar')
  })
})

describe('Floresta: Ponto de partida e mapa descoberto (Fase 3, RF32, RF40)', () => {
  it('a Caravana (Parte 7) aparece sempre, com o início escolhido de começo', () => {
    // (Parte 44: entre o Mapa e a Caravana, a escolha do tipo de partida)
    const e = fazer(convidadoComMago(), { tipo: 'irPara', destino: 'mapa' }, { tipo: 'escolherBioma', bioma: 'floresta' })
    expect(e.tela).toBe('tipoDePartida')
    const depois = fazer(e, { tipo: 'escolherTipoDePartida', qual: 'normal' })
    expect(depois.tela).toBe('pontoPartida')
    expect(depois.escolhasDaPartida.pontoPartida).toBe('inicio')
  })

  it('Caravana: sem ouro não começa; com ouro, o preço fica reservado e sai só no fim (em qualquer resultado)', () => {
    const ate = [{ tipo: 'irPara', destino: 'mapa' }, { tipo: 'escolherBioma', bioma: 'floresta' }, { tipo: 'escolherTipoDePartida', qual: 'normal' }, { tipo: 'escolherPontoPartida', pontoPartida: 'neutraDaEntrada' }]
    const pobre = fazer(convidadoComMago(), ...ate, comecar)
    expect(pobre.partidaAtual).toBeFalsy()
    const rico = { ...convidadoComMago(), progresso: { ...convidadoComMago().progresso, ouro: 1000 } }
    let e = fazer(rico, ...ate, comecar)
    const preco = e.partidaAtual.custoDaCaravana
    expect(preco).toBeGreaterThan(0)
    expect(e.progresso.ouro).toBe(1000) // ainda não saiu (RF12)
    expect(dadosParaSalvar(e).partidaEmAndamento.custoDaCaravana).toBe(preco)
    e = fazer(e, { tipo: 'encerrarPartida', fim: { como: 'todosDesmaiaram' } })
    expect(e.progresso.ouro).toBe(1000 - preco)
    expect(e.ultimoResultado.custoDaCaravana).toBe(preco)
  })

  it('o fim da partida guarda o mapa descoberto; na próxima, a Caravana aparece', () => {
    let e = fazer(convidadoComMago(), ...irAtePreparacao, comecar)
    e = fazer(e, {
      tipo: 'encerrarPartida',
      fim: { resultado: 'vitoria', descobertas: { bioma: 'floresta', nevoa: 'ff', areas: ['clareiraDasFlores'], areasNovas: ['clareiraDasFlores'], regioes: ['facil'], xpDeExploracao: 30 } },
    })
    expect(e.progresso.regioesDescobertas.floresta).toEqual(['facil'])
    expect(e.progresso.mapasDescobertos.floresta).toEqual({ nevoa: 'ff', areas: ['clareiraDasFlores'] })
    expect(e.ultimoResultado).toMatchObject({ areasNovas: ['clareiraDasFlores'], xpDeExploracao: 30 })
    e = fazer(e, { tipo: 'irPara', destino: 'mapa' }, { tipo: 'escolherBioma', bioma: 'floresta' }, { tipo: 'escolherTipoDePartida', qual: 'normal' })
    expect(e.tela).toBe('pontoPartida')
  })

  it('Parte 44: a partida normal deixa os contratados no Reino (o contrato não gasta); a com NPCs leva e gasta; a online só com conta', () => {
    const comContrato = (e) => ({ ...e, progresso: { ...e.progresso, ouro: 500, contratosTemporarios: [{ classe: 'tanque', partidasRestantes: 2 }] } })
    const ate = (qual) => [{ tipo: 'irPara', destino: 'mapa' }, { tipo: 'escolherBioma', bioma: 'floresta' }, { tipo: 'escolherTipoDePartida', qual }, { tipo: 'escolherPontoPartida', pontoPartida: 'inicio' }, comecar, { tipo: 'encerrarPartida', fim: { como: 'retornoQ' } }]
    const normal = fazer(comContrato(convidadoComMago()), ...ate('normal'))
    expect(normal.progresso.contratosTemporarios).toEqual([{ classe: 'tanque', partidasRestantes: 2 }])
    const comNpcs = fazer(comContrato(convidadoComMago()), ...ate('comNpcs'))
    expect(comNpcs.progresso.contratosTemporarios).not.toEqual([{ classe: 'tanque', partidasRestantes: 2 }])
    const convidadoOnline = fazer(convidadoComMago(), { tipo: 'irPara', destino: 'mapa' }, { tipo: 'escolherBioma', bioma: 'floresta' }, { tipo: 'escolherTipoDePartida', qual: 'online' })
    expect(convidadoOnline.tela).toBe('tipoDePartida')
  })

  it('a arena de teste (só no npm run dev) vai direto para a Preparação', () => {
    expect(fazer(convidadoComMago(), { tipo: 'escolherBioma', bioma: 'arena' }).tela).toBe('preparacao')
  })
})
