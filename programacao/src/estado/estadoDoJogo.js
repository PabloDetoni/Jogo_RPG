import { distanciaAteABorda } from '../dados/balanceamento.js'
import { comContratadosNoTipo, tiposDePartida } from '../regras/tipoDePartida.js'
import { motivosDoFim, resultados } from '../dados/resultados.js'
import { montarFimDaPartida } from '../regras/fimDaPartida.js'
import { aplicarFimNoProgresso } from '../regras/ganhosDaPartida.js'
import { contratarPermanente, contratarTemporario, protetorDoSacerdote } from '../regras/guilda.js'
import { aplicarConquistas, avisoDaConquista } from '../regras/conquistas.js'
import { aplicarNoReino } from '../regras/reino.js'
import { capacidadeDaPartida } from '../regras/grupoDaPartida.js'
import { ajustarLevar, deixarNoReino, levarNaPartida } from '../regras/mochila.js'
import { comPedido, controleInicialDaPartida } from './controleDaPartida.js'
import { contratarTodasAsClasses, definirAtributo, itensDeTeste, mudarNivel, quaseSubir } from './ferramentasDeDev.js'
import { navegar } from './navegacao.js'
import { novoPersonagem, progressoInicial } from './progresso.js'
import { modosLeves, opcoesDeCamera, volumeValido } from './preferencias.js'
import { ehDaEquipe, ferramentasDeDevLigadas } from '../regras/administracao.js'
import { dicasDasTelas } from '../dados/ajuda.js'
import { dicaVisivel, registrarItensVistos, telaDeCima } from '../regras/interface.js'
import { custoDaCaravana } from '../regras/caravana.js'
import { floresta as florestaDaCaravana } from '../dados/mundo/floresta.js'

// Os biomas com Caravana (Parte 7)
const mapasDaCaravana = { floresta: florestaDaCaravana }

// Estado global do jogo. Só "progresso" vai para o salvamento (do convidado ou da conta);
// as preferências são salvas à parte (salvamento/preferenciasLocais.js); o resto vive só na memória.
export function criarEstadoInicial(preferencias) {
  return {
    // Telas e janelas
    tela: 'telaInicial',
    anteriores: [], // caminho de telas até aqui, usado pelo Voltar
    janelas: [], // janelas abertas por cima da tela; a última fica no topo
    dicaReaberta: null, // a tela cuja dica o "?" reabriu (ajustes de 14/10); some ao trocar de tela
    avisos: [], // mensagens para o jogador: { id, texto }
    proximoIdDeAviso: 1,

    // Quem está jogando. Toda visita começa na Tela inicial (diagrama de Acesso).
    tipoJogador: 'nenhum', // 'nenhum', 'convidado' ou 'conta'
    // De quem é o save deste navegador: 'convidado', 'conta' (a cópia local da conta, Fase 2) ou null (nada é salvo)
    perfilLocal: null,
    conta: null, // a conta que entrou: { id, email, apelido } (Fase 2); da equipe, também { papel, titulo } (Parte 15)
    // Modo dev (Parte 15): só a equipe. { progressoReal }: o progresso de verdade fica guardado e é o que vai para o
    // navegador e a nuvem; o que se faz no modo dev é uma cópia que some ao sair dele (nada vai para o ranking)
    modoDev: null,
    mensagemDoAcesso: null, // { texto, tipo: 'bom' | 'erro' } para a tela de Login (e-mail confirmado, conta em uso...)

    // O que fica salvo
    progresso: progressoInicial(),

    // Partida
    escolhasDaPartida: { bioma: null, pontoPartida: null, levar: {} }, // levar: { id: quantidade } (Fase 4, TASK-073)
    partidaAtual: null, // { bioma, pontoPartida, lider, iniciadaEm }, de "Começar partida" até o resultado
    controleDaPartida: controleInicialDaPartida(),
    ultimoResultado: null, // contas do fim da partida, mostradas no Resumo (ver encerrarPartida)
    ultimoRecorde: null, // Parte 70: o recorde depois da última partida com conta ({ novoRecorde, anterior, recorde })

    preferencias,

    // Sobe a cada momento de salvamento (RF09); o ProvedorDoJogo grava quando muda
    pedidosDeSalvamento: 0,
    // Conta (Fase 2): sobe nos momentos em que o save também vai para o Supabase (RF10): começar partida, fim da
    // partida e o primeiro personagem; Sair da conta envia por conta própria
    pedidosAoBanco: 0,
    partidasParaRegistrar: [], // partidas de conta terminadas e ainda não gravadas no banco (TASK-100)
    nuvem: null, // conta: { situacao: 'ok' | 'pendente', mensagem } (o último envio ao Supabase)
  }
}

// Usado pelo painel de desenvolvimento para alternar o tipo de jogador.
export const proximoTipoJogador = { nenhum: 'convidado', convidado: 'conta', conta: 'convidado' }

// O que vai para o navegador num salvamento.
// Da partida em andamento vai só a descrição: os ganhos dela nunca são salvos antes do fim (RF12).
export function dadosParaSalvar(estado) {
  // no modo dev (Parte 15), o que fica salvo é o progresso de verdade, nunca a cópia de teste
  if (estado.modoDev) return { perfil: estado.perfilLocal, progresso: estado.modoDev.progressoReal, partidaEmAndamento: null }
  const { partidaAtual } = estado
  return {
    perfil: estado.perfilLocal,
    progresso: estado.progresso,
    partidaEmAndamento: partidaAtual && {
      bioma: partidaAtual.bioma,
      pontoPartida: partidaAtual.pontoPartida,
      custoDaCaravana: partidaAtual.custoDaCaravana ?? 0,
      lider: partidaAtual.lider,
      iniciadaEm: partidaAtual.iniciadaEm,
    },
  }
}

const avisoPartidaDescartada =
  'A última partida não terminou (a página fechou no meio) e foi descartada. Nada foi ganho nem perdido.'
const avisoSalvamentoEstragado =
  'Não deu para ler o progresso salvo neste navegador, então o jogo começou do zero. Uma cópia do que estava salvo foi guardada à parte.'
const avisoVersaoMaisNova =
  'Este progresso foi salvo por uma versão mais nova do jogo. Para não estragá-lo, nada será salvo nesta aba.'

// tipo 'conquista' (Fase 4.5): aparece no canto e some sozinho (componentes/Avisos.jsx)
function comAviso(estado, texto, tipo = 'aviso') {
  return {
    ...estado,
    avisos: [...estado.avisos, { id: estado.proximoIdDeAviso, texto, tipo }],
    proximoIdDeAviso: estado.proximoIdDeAviso + 1,
  }
}

function pedirSalvamento(estado) {
  return { ...estado, pedidosDeSalvamento: estado.pedidosDeSalvamento + 1 }
}

// Momento em que a conta envia o save ao Supabase (RF10). Convidado: nada vai para o banco (RF01).
function pedirEnvioAoBanco(estado) {
  return estado.perfilLocal === 'conta' ? { ...estado, pedidosAoBanco: estado.pedidosAoBanco + 1 } : estado
}

const avisoConvidadoParaConta = 'O progresso do convidado deste navegador agora é da sua conta e está salvo na nuvem.'

// Sem personagem é o primeiro acesso: narrativa e escolha da classe (RF07).
function destinoAoEntrar(estado) {
  return estado.progresso.personagens.length > 0 ? 'reino' : 'narrativaInicial'
}

function comProgresso(estado, mudancas) {
  return { ...estado, progresso: { ...estado.progresso, ...mudancas } }
}

// Fim da partida (TASK-048). "fim" vem da partida (CenaArena.terminar): como acabou, o resultado (só nos botões de
// teste), o motivo, os perdidos e os caídos com o lugar onde caíram, o Líder, o ponto inicial e a borda, o ouro ganho,
// o XP de cada personagem, os monstros e os tempos. As contas são as da etapa 4 (regras/fimDaPartida.js).
// Toda partida conta, até entrar e sair logo em seguida (RF34): ouro recebido, XP, níveis e monstros vão para o
// progresso em qualquer resultado, e cada contrato temporário perde uma partida (regras/ganhosDaPartida.js).
// Partida interrompida (página fechada no meio) não passa por aqui e não ganha nada (RF12).
function encerrarPartida(estado, fim = {}) {
  const { partidaAtual, progresso } = estado
  const bioma = partidaAtual?.bioma ?? null
  const contas = montarFimDaPartida(fim, {
    inicio: fim.inicio ?? { x: 0, y: 0 },
    distanciaAteABorda: fim.distanciaAteABorda ?? distanciaAteABorda[bioma ?? 'floresta'],
  })

  let novo = { ...estado, controleDaPartida: controleInicialDaPartida() }
  let personagens = []
  if (partidaAtual) {
    const aplicado = aplicarFimNoProgresso(progresso, {
      ouroRecebido: contas.ouroRecebido,
      xpPorClasse: fim.xpPorClasse,
      monstros: fim.monstros,
      descobertas: fim.descobertas ?? null,
      itens: fim.itens ?? [],
      levados: partidaAtual.levar ?? {},
      eventos: fim.eventos ?? null,
      bossDerrotado: (fim.bonusDeBoss ?? 0) > 0,
      grandeVitoria: contas.resultado === 'grandeVitoria',
      custoDaCaravana: partidaAtual.custoDaCaravana ?? 0,
      usouContratados: comContratadosNoTipo(partidaAtual.tipo),
    })
    novo = { ...novo, progresso: aplicado.progresso }
    personagens = aplicado.personagens
  }

  novo.ultimoResultado = {
    resultado: contas.resultado,
    motivo: fim.motivo ?? motivosDoFim[contas.como],
    bioma,
    como: contas.como,
    ouroGanho: Math.max(0, Math.floor(fim.ouroGanho ?? 0)),
    taxa: contas.taxa,
    taxaEmOuro: contas.taxaEmOuro,
    ouroRecebido: contas.ouroRecebido,
    custoDaCaravana: partidaAtual?.custoDaCaravana ?? 0,
    pontuacaoBase: contas.pontuacaoBase,
    pontuacaoFinal: contas.pontuacaoFinal,
    monstros: fim.monstros ?? 0,
    // Os itens coletados na partida (TASK-064), sem os que foram levados da Mochila do Reino (Fase 4)
    itens: (fim.coletados ?? fim.itens ?? []).map((item) => ({ id: item.id, quantidade: item.quantidade })),
    segundosTotais: fim.segundosTotais ?? 0,
    segundosAtivos: fim.segundosAtivos ?? 0,
    perdidos: contas.perdidos,
    personagens, // XP de cada permanente: { classe, xp, nivelAntes, nivel, niveisGanhos }
    bonusDeBoss: Math.max(0, Math.floor(fim.bonusDeBoss ?? 0)), // Boss derrotado (RF49)
    // Exploração (Fase 3): as áreas descobertas pela primeira vez nesta partida e o XP que elas deram
    areasNovas: fim.descobertas?.areasNovas ?? [],
    xpDeExploracao: fim.descobertas?.xpDeExploracao ?? 0,
  }

  // Conta: a partida vai para o histórico e o ranking (TASK-100); o convidado nunca grava no banco
  // (Parte 45: a partida online não vale para o ranking)
  if (partidaAtual && estado.perfilLocal === 'conta' && !estado.modoDev && !partidaAtual.online) {
    const registro = {
      bioma,
      resultado: contas.resultado,
      pontuacao: contas.pontuacaoFinal,
      ouro: contas.ouroRecebido,
      monstros: novo.ultimoResultado.monstros,
      tempo_ativo: novo.ultimoResultado.segundosAtivos,
      tempo_total: novo.ultimoResultado.segundosTotais,
      // Parte 37 (SQL 009): o Líder, a região onde acabou e quem derrubou (o Painel da Administração). Sem o 009 no
      // banco, o servico.js grava só os campos de antes
      lider: partidaAtual.lider ?? null,
      regiao_fim: fim.regiaoDoFim ?? null,
      derrubado_por: fim.derrubadoPor ?? null,
    }
    novo = { ...novo, partidasParaRegistrar: [...estado.partidasParaRegistrar, registro] }
  }

  const destino = resultados[contas.resultado].cutscene ? 'cutsceneDerrota' : 'resumo'
  return navegar(pedirEnvioAoBanco(pedirSalvamento({ ...novo, partidaAtual: null, ultimoRecorde: null })), destino)
}

// Painel "</> DEV": só no npm run dev e só fora da partida (o progresso não muda durante a partida, RF12).
// No build do jogo, import.meta.env.DEV é falso e esta função sempre devolve o estado como estava.
function ferramentaDeDev(estado, acao) {
  if (!ferramentasDeDevLigadas({ dev: import.meta.env.DEV, modoDev: Boolean(estado.modoDev) }) || estado.partidaAtual) return estado
  const ferramentas = {
    devContratarTodas: (progresso) => contratarTodasAsClasses(progresso),
    devMudarNivel: (progresso) => mudarNivel(progresso, acao.classe, acao.quantos),
    devQuaseSubir: (progresso) => quaseSubir(progresso, acao.classe),
    devDefinirAtributo: (progresso) => definirAtributo(progresso, acao.classe, acao.atributo, acao.valor),
    devItensDeTeste: (progresso) => itensDeTeste(progresso),
  }
  return pedirSalvamento({ ...estado, progresso: ferramentas[acao.tipo](estado.progresso) })
}

// Conquistas (Fase 4, TASK-103): depois de cada ação, fora da partida, as que acabaram de ser cumpridas ficam marcadas,
// a recompensa entra uma vez só e aparece um aviso. Durante a partida o progresso não muda (RF12): elas vêm no fim.
export function atualizarEstado(estado, acao) {
  return conferirConquistas(registrarVistos(estado, atualizarSemConquistas(estado, acao)))
}

// Catálogo (Fase 4.5): o que entrou na Mochila ou foi equipado fica marcado como visto (regras/interface.js). Só quando a
// ação mudou o progresso, junto com ela (que já pediu o salvamento).
function registrarVistos(antes, estado) {
  if (estado.partidaAtual || !estado.progresso || estado.progresso === antes.progresso) return estado
  const progresso = registrarItensVistos(estado.progresso)
  return progresso === estado.progresso ? estado : { ...estado, progresso }
}

function fecharDica(estado) {
  const vistas = estado.preferencias?.dicasVistas ?? []
  const dicasVistas = vistas.includes(estado.tela) ? vistas : [...vistas, estado.tela]
  return { ...estado, dicaReaberta: null, preferencias: { ...estado.preferencias, dicasVistas } }
}

function conferirConquistas(estado) {
  if (estado.partidaAtual || estado.tipoJogador === 'nenhum' || !estado.progresso) return estado
  const { progresso, novas } = aplicarConquistas(estado.progresso, new Date().toISOString())
  if (novas.length === 0) return estado
  const comAvisos = novas.reduce((atual, conquista) => comAviso(atual, avisoDaConquista(conquista), 'conquista'), { ...estado, progresso })
  return pedirSalvamento(comAvisos)
}

function atualizarSemConquistas(estado, acao) {
  switch (acao.tipo) {
    case 'irPara':
      return navegar(estado, acao.destino)

    // Parte 43: numa página da equipe (/dev, já conferida pela guarda das rotas e pelo banco), a tela do jogo vira a da
    // Administração, para o título, o "?" e a dica serem dela. De volta em "/", o jogo sai dela (telas/index.js).
    case 'paginaDaEquipe':
      return { ...estado, tela: 'administracao', janelas: [], dicaReaberta: null }

    case 'voltar':
      if (estado.anteriores.length === 0) return estado
      return navegar(estado, estado.anteriores.at(-1))

    case 'abrirJanela':
      if (estado.janelas.at(-1) === acao.janela) return estado
      return { ...estado, janelas: [...estado.janelas, acao.janela] }

    case 'fecharJanela':
      return { ...estado, janelas: estado.janelas.slice(0, -1) }

    // Esc fecha a janela de cima (inclusive o aviso da fuga, que assim é cancelada); na Partida, sem janela
    // aberta, pausa (RF35). Em combate não pausa: a Partida mostra "Você não pode pausar agora" (RF44).
    // Fora da partida (ajustes de 14/10): sem janela, o Esc fecha a dica da primeira visita, se estiver aberta; senão, faz
    // o mesmo que o Voltar da tela (a tela de cima da trilha, regras/interface.js). Sem tela de cima, nada.
    case 'esc': {
      if (estado.janelas.length > 0) return { ...estado, janelas: estado.janelas.slice(0, -1) }
      if (estado.tela !== 'partida') {
        if (dicaVisivel(estado.tela, estado.preferencias?.dicasVistas, estado.dicaReaberta, Boolean(dicasDasTelas[estado.tela]))) return fecharDica(estado)
        const destino = telaDeCima(estado.tela, estado.anteriores)
        return destino && estado.tela !== 'cutsceneDerrota' ? navegar(estado, destino) : estado
      }
      const controle = estado.controleDaPartida
      if (controle.andamento.emCombate) {
        return { ...estado, controleDaPartida: { ...controle, recusasDePausa: controle.recusasDePausa + 1 } }
      }
      return { ...estado, janelas: ['pausa'] }
    }

    // A dica da primeira visita (ajustes de 14/10): "Entendi" fecha e lembra neste navegador; o "?" reabre
    case 'fecharDica':
      return fecharDica(estado)

    case 'reabrirDica':
      return { ...estado, dicaReaberta: estado.tela }

    case 'mostrarAviso':
      return comAviso(estado, acao.texto)

    case 'fecharAviso':
      return { ...estado, avisos: estado.avisos.filter((aviso) => aviso.id !== acao.id) }

    // "Jogar como convidado": o progresso vem do navegador (o ProvedorDoJogo carrega e manda aqui).
    case 'entrarComoConvidado': {
      const { carregamento } = acao
      let novo = {
        ...estado,
        tipoJogador: 'convidado',
        perfilLocal: carregamento.situacao === 'formatoNovo' ? null : 'convidado',
        progresso: carregamento.progresso,
        partidaAtual: null,
      }
      if (carregamento.partidaDescartada) novo = pedirSalvamento(comAviso(novo, avisoPartidaDescartada))
      if (carregamento.situacao === 'corrompido') novo = comAviso(novo, avisoSalvamentoEstragado)
      if (carregamento.situacao === 'formatoNovo') novo = comAviso(novo, avisoVersaoMaisNova)
      return navegar(novo, destinoAoEntrar(novo))
    }

    // A conta entrou (src/conta/fluxo.js já conferiu a senha, a sessão única e escolheu o progresso, RF03 e RF11).
    // escolha: { de: 'local' | 'banco' | 'convidado' | 'novo', progresso, partidaDescartada }
    case 'entrarNaConta': {
      const { conta, escolha } = acao
      let novo = {
        ...estado,
        tipoJogador: 'conta',
        perfilLocal: 'conta',
        conta,
        progresso: escolha.progresso ?? progressoInicial(),
        partidaAtual: null,
        mensagemDoAcesso: null,
        // as partidas que ficaram guardadas neste navegador sem internet (Parte 0b) voltam para a fila
        partidasParaRegistrar: Array.isArray(acao.partidasGuardadas) ? acao.partidasGuardadas : [],
        nuvem: { situacao: 'ok', mensagem: null },
      }
      if (escolha.partidaDescartada) novo = comAviso(novo, avisoPartidaDescartada)
      if (escolha.de === 'convidado') novo = comAviso(novo, avisoConvidadoParaConta)
      // Parte 15: a equipe escolhe "Jogar normalmente" ou "Entrar como dev"
      if (ehDaEquipe(conta?.papel)) return navegar({ ...novo, modoDev: null }, 'escolherModo')
      return navegar({ ...novo, modoDev: null }, destinoAoEntrar(novo))
    }

    // Parte 15: "Jogar normalmente" (dev: false) ou "Entrar como dev" (dev: true), no login ou pelas Configurações.
    // Sair do modo dev devolve o progresso de verdade (o que se fez no modo dev some).
    case 'escolherModo': {
      if (!ehDaEquipe(estado.conta?.papel) || estado.partidaAtual) return estado
      let novo = estado
      if (acao.dev && !estado.modoDev) novo = { ...estado, modoDev: { progressoReal: estado.progresso } }
      if (!acao.dev && estado.modoDev) novo = { ...estado, progresso: estado.modoDev.progressoReal, modoDev: null }
      return estado.tela === 'escolherModo' ? navegar(novo, destinoAoEntrar(novo)) : novo
    }

    // Mensagem na tela de Login (e-mail confirmado, senha trocada, conta em uso, link expirado...)
    case 'mostrarNoLogin':
      return navegar({ ...estado, mensagemDoAcesso: acao.mensagem }, 'login')

    // Conta: como foi o último envio ao Supabase ({ situacao: 'ok' | 'pendente', mensagem })
    case 'atualizarNuvem':
      return { ...estado, nuvem: acao.nuvem }

    // O banco tinha um save mais novo que este navegador: ele passa a valer (RF10, TASK-096)
    case 'usarProgressoDoBanco':
      return navegar(comAviso(pedirSalvamento({ ...estado, progresso: acao.progresso, partidaAtual: null }), acao.aviso), 'reino')

    // Partidas já gravadas no banco saem da fila
    case 'partidasRegistradas':
      return { ...estado, partidasParaRegistrar: estado.partidasParaRegistrar.slice(acao.quantas) }
    // Parte 70 (DW2): o banco respondeu o recorde da última partida registrada
    case 'recordeRegistrado':
      return { ...estado, ultimoRecorde: acao.recorde ?? null }

    // Só para o painel de desenvolvimento: muda o que as telas mostram, não o que é salvo
    case 'trocarTipoJogador':
      return { ...estado, tipoJogador: proximoTipoJogador[estado.tipoJogador] }

    // Só no npm run dev (Parte 15): a conta de agora vira "dono" só na tela, para ver a tela "Como entrar" e a
    // Administração antes do SQL 006 (o banco continua recusando tudo o que não for da equipe de verdade)
    case 'devVirarEquipe':
      if (!import.meta.env.DEV) return estado
      return navegar({ ...estado, tipoJogador: 'conta', conta: { ...(estado.conta ?? { id: 'dev', email: null, apelido: 'Dev' }), papel: 'dono', titulo: 'Teste' } }, 'escolherModo')

    // A classe inicial é permanente e vira o primeiro Líder (RF07). A escolha não se repete.
    // Parte 55: quem começa com o Sacerdote (que não ataca) ganha o protetor: um Guerreiro com contrato temporário de
    // graça por algumas partidas (a Igreja paga a Guilda; regras/guilda.js, protetorDoSacerdote).
    case 'escolherClasseInicial': {
      if (estado.progresso.personagens.length > 0) return navegar(estado, 'reino')
      const comProtetor = acao.classe === 'sacerdote' ? { contratosTemporarios: [protetorDoSacerdote()] } : {}
      return navegar(
        pedirEnvioAoBanco(pedirSalvamento(comProgresso(estado, { personagens: [novoPersonagem(acao.classe)], lider: acao.classe, ...comProtetor }))),
        'reino',
      )
    }

    // A Caravana (RF56, Parte 7) aparece sempre: só o preço barra (as regiões descobertas ficam para o minimapa e as
    // conquistas). A arena de teste (só no npm run dev) vai direto para a Preparação.
    case 'escolherBioma': {
      const direto = acao.bioma === 'arena'
      return navegar(
        { ...estado, escolhasDaPartida: { ...estado.escolhasDaPartida, bioma: acao.bioma, pontoPartida: 'inicio' } },
        direto ? 'preparacao' : 'tipoDePartida',
      )
    }

    // Parte 44: a escolha do tipo de partida, depois do bioma: normal (só os seus personagens) ou com NPCs (com os
    // contratados) seguem para a Caravana; online (só com conta) abre a partida online (Parte 45)
    case 'escolherTipoDePartida': {
      if (!tiposDePartida.includes(acao.qual)) return estado
      if (acao.qual === 'online' && !(estado.tipoJogador === 'conta' && estado.conta?.id)) return estado
      const escolhasDaPartida = { ...estado.escolhasDaPartida, tipo: acao.qual }
      return navegar({ ...estado, escolhasDaPartida }, acao.qual === 'online' ? 'partidaOnline' : 'pontoPartida')
    }

    case 'escolherPontoPartida':
      return navegar(
        { ...estado, escolhasDaPartida: { ...estado.escolhasDaPartida, pontoPartida: acao.pontoPartida } },
        'preparacao',
      )

    // O Líder é sempre um personagem permanente (RF33)
    case 'escolherLider': {
      if (!estado.progresso.personagens.some((p) => p.classe === acao.classe)) return estado
      // Parte 54: o Líder sempre vai na partida (se estava marcado para ficar no Reino, passa a ir)
      const ficam = (estado.escolhasDaPartida.ficam ?? []).filter((classe) => classe !== acao.classe)
      return comProgresso({ ...estado, escolhasDaPartida: { ...estado.escolhasDaPartida, ficam } }, { lider: acao.classe })
    }

    // Parte 54: "Quem vai nesta partida?": marca e desmarca um personagem permanente (o Líder sempre vai; os contratados
    // temporários vão sempre). Por padrão, todos vão.
    case 'alternarQuemVai': {
      const { progresso, escolhasDaPartida } = estado
      if (acao.classe === progresso.lider || !progresso.personagens.some((p) => p.classe === acao.classe)) return estado
      const ficam = escolhasDaPartida.ficam ?? []
      const novos = ficam.includes(acao.classe) ? ficam.filter((c) => c !== acao.classe) : [...ficam, acao.classe]
      return { ...estado, escolhasDaPartida: { ...escolhasDaPartida, ficam: novos } }
    }

    // Preparação (TASK-073): o que vai da Mochila do Reino para a da partida (quantidade negativa = deixar no Reino).
    // Só o que se usa na partida, até o que existe e até caber na capacidade (a Força do grupo); senão, nada muda e a
    // tela mostra o motivo, que vem da mesma regra (regras/mochila.js).
    case 'levarNaPartida': {
      const { progresso, escolhasDaPartida } = estado
      const levar = escolhasDaPartida.levar ?? {}
      if (acao.quantidade < 0) return { ...estado, escolhasDaPartida: { ...escolhasDaPartida, levar: deixarNoReino(levar, acao.id, -acao.quantidade) } }
      const resultado = levarNaPartida(levar, progresso.mochila, acao.id, acao.quantidade, capacidadeDaPartida(progresso, progresso.lider, { comContratados: comContratadosNoTipo(estado.escolhasDaPartida.tipo) }))
      return resultado.ok ? { ...estado, escolhasDaPartida: { ...escolhasDaPartida, levar: resultado.levar } } : estado
    }

    // "Começar partida" salva o progresso (RF34), já marcando a partida em andamento. O que vai na mochila da partida é
    // conferido de novo com a Mochila do Reino de agora (a escolha fica guardada entre partidas).
    // A Caravana (Parte 7): o preço da parada é conferido aqui (sem ouro, não começa) e fica reservado na partida; ele
    // sai do ouro só no fim (encerrarPartida). Se a partida cair, nada é cobrado (RF12).
    case 'comecarPartida': {
      const { lider, personagens, mochila, ouro } = estado.progresso
      if (!personagens.some((p) => p.classe === lider)) return estado
      const custoDaViagem = custoDaCaravana(mapasDaCaravana[estado.escolhasDaPartida.bioma], estado.escolhasDaPartida.pontoPartida)
      if (custoDaViagem > ouro) return estado
      const levar = ajustarLevar(estado.escolhasDaPartida.levar, mochila, capacidadeDaPartida(estado.progresso, lider, { comContratados: comContratadosNoTipo(estado.escolhasDaPartida.tipo) }))
      const partidaAtual = { ...estado.escolhasDaPartida, levar, lider, iniciadaEm: acao.agora, custoDaCaravana: custoDaViagem }
      return navegar(pedirEnvioAoBanco(pedirSalvamento({ ...estado, partidaAtual, controleDaPartida: controleInicialDaPartida() })), 'partida')
    }

    // Parte 45: a partida online começa para todos juntos (o anfitrião mandou "começou"): sem Caravana nem mochila
    // levada; o Líder é o herói de quem joga (um personagem do próprio save). Não vale para o ranking (encerrarPartida).
    case 'comecarPartidaOnline': {
      if (!estado.progresso.personagens.some((p) => p.classe === acao.lider) || !(estado.tipoJogador === 'conta' && estado.conta?.id)) return estado
      const partidaAtual = { bioma: acao.bioma ?? 'floresta', pontoPartida: 'inicio', levar: {}, lider: acao.lider, tipo: 'online', online: true, iniciadaEm: acao.agora, custoDaCaravana: 0 }
      return navegar(pedirSalvamento({ ...estado, partidaAtual, controleDaPartida: controleInicialDaPartida() }), 'partida')
    }

    // "Voltar ao Reino" da pausa: não tem atalho, passa pela contagem de 15 s do Q, que roda na partida (RF44, RF45).
    case 'iniciarRetorno':
      return comPedido({ ...estado, janelas: [] }, 'comecarRetorno')

    // A partida avisou que "em combate", "retornando" ou "fugindo" mudou
    case 'atualizarAndamento':
      return { ...estado, controleDaPartida: { ...estado.controleDaPartida, andamento: { ...acao.andamento } } }

    // Primeiro F: abre o aviso com o custo atual da fuga, sem pausar (RF46). Só sem outra janela aberta e se a
    // fuga ainda não começou (uma por partida).
    case 'pedirFuga': {
      const controle = estado.controleDaPartida
      if (estado.tela !== 'partida' || estado.janelas.length > 0 || controle.andamento.fugindo) return estado
      return { ...estado, janelas: ['confirmarFuga'], controleDaPartida: { ...controle, custoDaFuga: acao.custo ?? null } }
    }

    // Segundo F (ou o botão do aviso): confirma a fuga. Esc ou Cancelar fecham o aviso e nada acontece.
    case 'confirmarFuga':
      if (estado.janelas.at(-1) !== 'confirmarFuga') return estado
      return comPedido({ ...estado, janelas: estado.janelas.slice(0, -1) }, 'fugir')

    case 'encerrarPartida':
      return encerrarPartida(estado, acao.fim)

    // Guilda (TASK-079): contrato temporário ou permanente. Sem ouro (ou classe que não pode), nada muda; a tela
    // mostra o motivo, que vem da mesma regra. Contratar é um momento de salvamento (o ouro muda).
    case 'contratar': {
      if (estado.partidaAtual) return estado
      const regra = acao.contrato === 'temporario' ? contratarTemporario : contratarPermanente
      const resultado = regra(estado.progresso, acao.classe)
      return resultado.ok ? pedirSalvamento({ ...estado, progresso: resultado.progresso }) : estado
    }

    // Mochila, Mercado, Forja, Árvores e Guilda (Fase 4): a operação pelo nome (regras/reino.js). Se a regra não
    // deixar (sem ouro, sem o item...), nada muda; a tela mostra o motivo, que vem da mesma regra. Durante a partida,
    // nada muda (RF12). Cada operação é um momento de salvamento no navegador.
    case 'noReino': {
      if (estado.partidaAtual) return estado
      const resultado = aplicarNoReino(estado.progresso, acao.operacao, acao.argumentos)
      if (!resultado.ok) return estado
      const salvo = pedirSalvamento({ ...estado, progresso: resultado.progresso })
      // A rodada do minijogo vai já para o banco (ajustes de 14/10): o contador do dia vale em qualquer navegador
      return acao.operacao === 'comecarRodadaDoMinijogo' ? pedirEnvioAoBanco(salvo) : salvo
    }

    case 'devContratarTodas':
    case 'devMudarNivel':
    case 'devQuaseSubir':
    case 'devDefinirAtributo':
    case 'devItensDeTeste':
      return ferramentaDeDev(estado, acao)

    // Música, som e mudo ligam/desligam (o mudo também pela tecla M); o tema alterna entre claro e escuro.
    // Parte 16: os controles deslizantes do volume (0 a 100)
    // Partes 57 e 59: escolher uma opção das Configurações (a Qualidade, que é o modo leve, e a distância da câmera)
    case 'escolherPreferencia': {
      const validas = { modoLeve: modosLeves, camera: opcoesDeCamera }[acao.chave]
      if (!validas?.includes(acao.valor)) return estado
      return { ...estado, preferencias: { ...estado.preferencias, [acao.chave]: acao.valor } }
    }

    case 'definirVolume': {
      if (acao.chave !== 'volumeMusica' && acao.chave !== 'volumeSom') return estado
      return { ...estado, preferencias: { ...estado.preferencias, [acao.chave]: volumeValido(Number(acao.valor), estado.preferencias[acao.chave]) } }
    }

    case 'alternarPreferencia': {
      const { preferencias } = estado
      // o tema troca entre claro e escuro; o modo leve (Parte 14) passa por automático, ligado e desligado
      const proximoModoLeve = modosLeves[(modosLeves.indexOf(preferencias.modoLeve) + 1) % modosLeves.length]
      const valor =
        acao.chave === 'tema'
          ? preferencias.tema === 'claro' ? 'escuro' : 'claro'
          : acao.chave === 'modoLeve'
            ? proximoModoLeve
            : !preferencias[acao.chave]
      return { ...estado, preferencias: { ...preferencias, [acao.chave]: valor } }
    }

    default:
      throw new Error(`Ação desconhecida: ${acao.tipo}`)
  }
}
