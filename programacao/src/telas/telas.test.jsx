import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Avisos from '../componentes/Avisos.jsx'
import PainelDev from '../componentes/PainelDev.jsx'
import { ContextoJogo } from '../estado/contexto.js'
import { criarEstadoInicial } from '../estado/estadoDoJogo.js'
import { preferenciasPadrao } from '../estado/preferencias.js'
import { novoPersonagem, progressoInicial } from '../estado/progresso.js'
import { componentesDasJanelas } from '../janelas/index.js'
import { componentesDasTelas as telasDoJogo } from './index.js'
import Minijogo from './partida/Minijogo.jsx'
import Duelo from './partida/Duelo.jsx'
import Justa from './partida/Justa.jsx'
import PartidaOnline from './partida/PartidaOnline.jsx'
import SalaoGloria from './reino/SalaoGloria.jsx'
import PreparacaoDireta, { MochilaDaPartida } from './partida/Preparacao.jsx'
import GuildaDireta from './reino/Guilda.jsx'
import MochilaDireta from './reino/Mochila.jsx'
import ArvoresDiretas from './reino/ArvoresHabilidades.jsx'
import MinhaContaDireta from './conta/MinhaConta.jsx'
import TipoDePartidaDireto from './partida/TipoDePartida.jsx'
import PontoPartidaDireto from './partida/PontoPartida.jsx'
import CutsceneDireta from './partida/CutsceneDerrota.jsx'

// Parte 35: no jogo, estas telas são carregadas à parte (lazy); aqui, os componentes diretos, para desenhar na hora
// (Parte 69: também as de conta, os lugares do Reino, a preparação e o fim da partida)
const componentesDasTelas = {
  ...telasDoJogo,
  fazenda: Minijogo,
  mina: Minijogo,
  lago: Minijogo,
  duelo: Duelo,
  justa: Justa,
  partidaOnline: PartidaOnline,
  salaoGloria: SalaoGloria,
  guilda: GuildaDireta,
  mercado: MercadoDireto,
  forja: ForjaDireta,
  mochila: MochilaDireta,
  arvores: ArvoresDiretas,
  minhaConta: MinhaContaDireta,
  tipoDePartida: TipoDePartidaDireto,
  pontoPartida: PontoPartidaDireto,
  preparacao: PreparacaoDireta,
  cutsceneDerrota: CutsceneDireta,
  resumo: Resumo,
}
import HudDaPartida, { AvisosDaPartida } from './partida/HudDaPartida.jsx'
import Resumo from './partida/Resumo.jsx'
import ArvoreDeHabilidades from './reino/ArvoreDeHabilidades.jsx'
import MochilaNaPartida from './partida/MochilaNaPartida.jsx'
import { useGradeComMao } from '../componentes/ui/useGradeComMao.js'
import { gradeComMao } from '../dados/interface.js'
import { itensDaJanela } from '../regras/itensNaPartida.js'
import Pentagono from '../componentes/Pentagono.jsx'
import { atributosIniciaisDaClasse } from '../dados/classes.js'
import { descreverMissao } from '../dados/missoes.js'
import { paradasComPreco } from '../regras/caravana.js'
import { floresta } from '../dados/mundo/floresta.js'
import { ContratosPermanentes, ContratosTemporarios } from './reino/Contratos.jsx'
import MercadoDireto, { Comprar as ComprarNoMercado } from './reino/Mercado.jsx'
import ForjaDireta, { Equipar } from './reino/Forja.jsx'
import { MissoesDaGuilda } from './reino/Missoes.jsx'
import Administracao from './administracao/Administracao.jsx'

// Desenha cada tela com todas as janelas, os avisos e o painel, para cada tipo de jogador.
// Pega telas que quebram ao aparecer e confere o que cada uma precisa mostrar.

const acoes = new Proxy({}, { get: () => () => {} })
const progresso = {
  ...progressoInicial(),
  personagens: [novoPersonagem('mago'), novoPersonagem('tanque')],
  lider: 'tanque',
  ouro: 120,
  regioesDescobertas: { floresta: ['facil'] },
  estatisticas: { partidasJogadas: 4, monstrosDerrotados: 0 },
}

// componente: desenha só ele no lugar da tela (o conteúdo de uma aba: o Mercado, a Forja e a Guilda começam pela
// conversa com o NPC, Parte 9)
function desenhar(tela, tipoJogador, problema = null, { contas = { disponivel: true, guardada: null }, mudancas = {}, componente = null } = {}) {
  const salvador = {
    inscrever: () => () => {},
    obterInfo: () => ({ versao: 7, salvoEm: '2026-10-05T12:00:00.000Z', problema }),
  }
  const estado = {
    ...criarEstadoInicial(preferenciasPadrao),
    tela,
    tipoJogador,
    perfilLocal: tipoJogador === 'convidado' ? 'convidado' : null,
    progresso,
    escolhasDaPartida: { bioma: 'floresta', pontoPartida: 'inicio' },
    partidaAtual: tela === 'partida' ? { bioma: 'floresta', pontoPartida: 'inicio', lider: 'tanque', iniciadaEm: 'x' } : null,
    ultimoResultado: { resultado: 'retornoForcado', bioma: 'floresta' },
    janelas: Object.keys(componentesDasJanelas),
    avisos: [{ id: 1, texto: 'Aviso de teste' }],
    conta: tipoJogador === 'conta' ? { id: 'u1', email: 'a@b.com', apelido: 'Pablo' } : null,
    ...mudancas,
  }
  const TelaAtual = componente ?? componentesDasTelas[tela]
  return renderToString(
    <ContextoJogo value={{ estado, acoes, salvador, contas }}>
      <TelaAtual />
      {estado.janelas.map((id) => {
        const Janela = componentesDasJanelas[id]
        return <Janela key={id} />
      })}
      <Avisos />
      <PainelDev />
    </ContextoJogo>,
  )
}

const telas = Object.keys(componentesDasTelas)
const tipos = ['nenhum', 'convidado', 'conta']

describe('todas as telas aparecem sem erro', () => {
  for (const tipo of tipos) {
    it.each(telas)(`%s (jogador: ${tipo})`, (tela) => {
      const html = desenhar(tela, tipo)
      expect(html).toContain('Aviso de teste')
      expect(html).toContain('Partidas jogadas: <!-- -->4')
      expect(html).toContain(tipo === 'convidado' ? 'versão 7' : 'nada é salvo')
    })
  }
})

describe('o que cada tela mostra', () => {
  it('Reino: HUD com o Líder e o ouro do progresso', () => {
    const html = desenhar('reino', 'convidado')
    expect(html).toContain('Líder: <!-- -->Tanque')
    expect(html).toContain('Ouro: <!-- -->120')
  })

  it('Login: aviso ao convidado (HU01)', () => {
    expect(desenhar('login', 'nenhum')).toContain('fica só neste navegador e você não aparece no ranking')
  })

  it('Caravana (Partes 7 e 11): o início de graça; só o preço barra, com o antes → depois e o motivo', () => {
    const html = desenhar('pontoPartida', 'convidado')
    expect(html).toContain('Começar no início</button>')
    // Parte 11: a parada mais perto custa a partida típica da Fácil, mais que os 120 de ouro do começo
    const [, clareira] = paradasComPreco(floresta)
    expect(html).toContain(`<span class="mudanca-antes">120</span> → <span class="mudanca-depois">${120 - clareira.preco}`)
    // Parte 25: o cocheiro só leva aonde o grupo já esteve: o convidado novo vê as outras paradas trancadas, com o motivo
    expect(html).toContain('Você ainda não esteve lá')
    expect(html).toContain('caravana-parada-trancada')
    expect(html).toContain('Seu Tobias')
  })

  it('Preparação: o Líder salvo vem selecionado', () => {
    const html = desenhar('preparacao', 'convidado')
    // Parte 63: os heróis nos pedestais; o Líder com aria-pressed (o desenho vem antes do nome para o leitor de tela)
    const pedaco = html.slice(html.indexOf('data-classe="tanque"'), html.indexOf('data-classe="tanque"') + 900)
    expect(pedaco, pedaco).toContain('aria-pressed="true"')
    expect(pedaco).toContain('<span class="so-leitor">Líder: Tanque</span>')
    expect(html).toMatch(/aria-pressed="false"[^>]*>(<img[^>]*>)?(<span class="heroi-sem-desenho">[^<]*<\/span>)?<span class="so-leitor">Líder: Mago/)
  })

  it('Resumo: Retorno forçado em amarelo, com o bioma', () => {
    const html = desenhar('resumo', 'convidado')
    expect(html).toContain('resultado-amarelo')
    expect(html).toContain('Floresta')
    expect(html).toContain('Fuga com a Pedra de Retorno') // sem motivo vindo da partida, o padrão
  })

  it('Partida: Configurações sem opções de conta e sem Salão da Glória', () => {
    const html = desenhar('partida', 'convidado')
    expect(html).toContain('opções de conta não aparecem')
    expect(html).not.toContain('>Sair do jogo</button>')
    expect(html).not.toContain('>Salão da Glória</button>')
  })

  it('Partida: a arena ocupa a caixa (sem título), com HUD e a barra de teste por cima', () => {
    const html = desenhar('partida', 'convidado')
    expect(html).toContain('class="arena"')
    expect(html).not.toContain('<h1')
    expect(html).toContain('Carregando a arena')
    expect(html).toContain('TESTE')
    const botoes = [
      'Grande Vitória',
      'Derrota',
      'Encher grupo',
      'Juntar todos',
      'Criar mob vermelho',
      'Criar atirador',
      'Recarregar habilidades',
      'Derrubar aliado',
      'Derrubar Líder',
      'Guerreiro',
      'Arqueiro',
    ]
    for (const botao of botoes) {
      expect(html).toContain(`>${botao}</button>`)
    }
    expect(html).toContain('>Testar foco</button>')
    expect(html).toContain('Q volta ao Reino · F foge · Esc pausa')
  })

  it('aviso da fuga: custo, F de novo para confirmar e Esc para cancelar (RF46)', () => {
    const html = desenhar('partida', 'convidado')
    expect(html).toContain('Fugir com a Pedra de Retorno?')
    expect(html).toContain('janela-fundo-leve') // não escurece nem pausa
    expect(html).toContain('>Fugir (F)</button>')
  })

  it('Configurações: convidado pode criar conta e sair; conta mostra o apelido e só sai', () => {
    const convidado = desenhar('reino', 'convidado')
    expect(convidado).toContain('>Criar conta</button>')
    expect(convidado).toContain('>Sair do jogo</button>')
    const conta = desenhar('reino', 'conta').replace(/<!-- -->/g, '')
    expect(conta).toContain('>Sair da conta</button>')
    expect(conta).not.toContain('>Criar conta</button>')
    expect(conta).toContain('Conta: <strong>Pablo</strong> (a@b.com)')
    expect(conta).toContain('Pablo · Líder: Tanque') // HUD do Reino com o apelido
  })

  it('Configurações da conta sem internet: avisa que o progresso espera neste navegador (RNF09)', () => {
    const nuvem = { situacao: 'pendente', mensagem: 'Sem conexão com a nuvem agora: seu progresso está guardado neste navegador.' }
    expect(desenhar('reino', 'conta', null, { mudancas: { nuvem } })).toContain('Sem conexão com a nuvem agora')
  })

  it('Painel de desenvolvimento: tem o símbolo de dev e o botão de minimizar', () => {
    const html = desenhar('reino', 'convidado')
    expect(html).toContain('&lt;/&gt;')
    expect(html).toContain('aria-label="Minimizar o painel"')
  })

  it('problema no salvamento aparece como aviso', () => {
    expect(desenhar('reino', 'convidado', 'conflito')).toContain('salvo por outra aba')
  })
})

// Situação como o Phaser manda (CenaArena.avisarSituacao), para o HUD completo (TASK-049)
const situacao = {
  classe: 'mago',
  vida: 40,
  vidaMaxima: 80,
  mana: 50,
  manaMaxima: 110,
  caido: true,
  segundosParaLevantar: 21,
  recargaDoAtaque: 1,
  recargaDaEsquiva: 0.5,
  habilidades: [{ nome: 'Meteoro', custo: 35, recarga: 1, semMana: false }, null, null],
  aliados: [{ classe: 'tanque', vida: 90, vidaMaxima: 180, caido: false, fragil: true, ia: 'media' }],
  perdidos: ['arqueiro'],
  emFoco: true,
  tempo: 135,
  pontuacao: 340,
  ouroGanho: 85,
  custoDaFuga: { taxa: 12, ouro: 10 },
  emCombate: true,
  retorno: { segundos: 15, interrompido: true },
  fuga: { segundos: 3 },
}

describe('telas de acesso com contas (Fase 2)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('Login: "Continuar como" aparece quando o navegador lembra a conta; a mensagem do acesso aparece em cima', () => {
    const html = desenhar('login', 'nenhum', null, {
      contas: { disponivel: true, guardada: { id: 'u1', email: 'a@b.com' } },
      mudancas: { mensagemDoAcesso: { texto: 'E-mail confirmado! Agora é só entrar na conta.', tipo: 'bom' } },
    }).replace(/<!-- -->/g, '')
    expect(html).toContain('>Continuar como a@b.com</button>')
    expect(html).toContain('E-mail confirmado!')
    expect(html).toContain('mensagem-do-acesso-bom')
  })

  it('Login sem o Supabase (sem .env.local ou fora do ar): avisa e o convidado continua disponível', () => {
    const html = desenhar('login', 'nenhum', null, { contas: { disponivel: false, guardada: null } })
    expect(html).toContain('As contas estão indisponíveis agora')
    expect(html).toContain('>Jogar como convidado</button>')
  })

  it('Criar conta pelo convidado avisa que o progresso vai junto (RF03); Senha nova e Apelido têm os campos', () => {
    expect(desenhar('criarConta', 'convidado')).toContain('o progresso de convidado deste navegador passa para a conta')
    expect(desenhar('criarConta', 'nenhum')).not.toContain('passa para a conta')
    expect(desenhar('novaSenha', 'nenhum')).toContain('Repita a senha nova')
    expect(desenhar('escolherApelido', 'nenhum')).toContain('>Confirmar apelido</button>')
  })

  it('Salão da Glória: as 6 abas do ranking (Parte 53: nomes de RPG) para todos (até sem login); Minhas partidas só com conta (RF15, RF16)', () => {
    const semLogin = desenhar('salaoGloria', 'nenhum')
    // Parte 63: cada pedestal desenhado é uma aba (um botão no formato dele, com o nome de RPG para o leitor de tela)
    for (const aba of ['Aventureiros mais experientes', 'Equipes mais poderosas', 'Os maiores de cada classe', 'Os mais ricos', 'Os maiores caçadores', 'Os maiores sobreviventes']) {
      expect(semLogin).toContain(`<span class="so-leitor">${aba}</span></button>`)
    }
    expect(semLogin).toContain('Clique num pedestal para ver a lista')
    expect(semLogin).not.toContain('Minhas partidas</button>')
    expect(semLogin).not.toContain('Conquistas</button>')
    const conta = desenhar('salaoGloria', 'conta').replace(/<!-- -->/g, '')
    expect(conta).toContain('Minhas partidas</button>')
    expect(conta).toContain('Conquistas</button>')
  })

  it('jogo publicado (fora do npm run dev): sem a faixa de baixo nem botões de teste (as teclas ficam no HUD, ajustes de 14/10)', () => {
    vi.stubEnv('DEV', false)
    const html = desenhar('partida', 'convidado')
    expect(html).not.toContain('barra-de-teste')
    expect(html).not.toContain('TESTE')
    expect(html).not.toContain('>Grande Vitória</button>')
    expect(html).not.toContain('Invencível')
  })
})

describe('HUD completo da partida (TASK-049)', () => {
  it('tempo, pontos, ouro, custo da fuga, em combate, foco, mudo e o lugar do minimapa', () => {
    const html = renderToString(<HudDaPartida situacao={situacao} mudo />).replace(/<!-- -->/g, '')
    for (const texto of ['Tempo', '02:15', 'Pontos', '340', 'Ouro', '85', 'Fuga (F): ', '12%', '10 de ouro', 'Em combate', 'Foco!', '🔇 Mudo', 'Minimapa', 'Região: —']) {
      expect(html).toContain(texto)
    }
    expect(html).toContain('IA média')
    expect(html).toContain('Arqueiro: perdido')
    expect(renderToString(<HudDaPartida situacao={{ ...situacao, emCombate: false }} />)).toContain('Fora de combate')
  })

  it('abaixo do HUD: contagens do Q e da fuga, Líder caído e as mensagens', () => {
    const mensagens = [{ id: 1, texto: 'Crítico! 45 de dano', tipo: 'critico' }]
    const html = renderToString(<AvisosDaPartida situacao={situacao} mensagens={mensagens} />).replace(/<!-- -->/g, '')
    expect(html).toContain('Fugindo com a Pedra de Retorno em 3 s')
    expect(html).toContain('Em combate: o retorno espera (15 s)')
    expect(html).toContain('O Líder desmaiou: 21 s para ser levantado')
    expect(html).toContain('Crítico! 45 de dano')
  })
})

describe('Resumo cheio de números (RF51, TASK-048)', () => {
  it('ouro, taxa, recebido, pontuação, monstros, tempos, perdidos e o XP de cada um', () => {
    const ultimoResultado = {
      resultado: 'vitoria',
      motivo: 'Retorno normal ao Reino',
      bioma: 'floresta',
      ouroGanho: 200,
      taxa: 4,
      taxaEmOuro: 8,
      ouroRecebido: 192,
      pontuacaoBase: 400,
      pontuacaoFinal: 384,
      monstros: 7,
      itens: [],
      segundosTotais: 245,
      segundosAtivos: 61,
      perdidos: ['tanque'],
      personagens: [
        { classe: 'mago', xp: 120, nivelAntes: 1, nivel: 2, niveisGanhos: 1 },
        { classe: 'guerreiro', xp: 40, nivelAntes: 3, nivel: 3, niveisGanhos: 0 },
      ],
    }
    const estado = { ...criarEstadoInicial(preferenciasPadrao), tela: 'resumo', ultimoResultado }
    const html = renderToString(
      <ContextoJogo value={{ estado, acoes, salvador: { inscrever: () => () => {}, obterInfo: () => ({}) } }}>
        <Resumo />
      </ContextoJogo>,
    ).replace(/<!-- -->/g, '')
    for (const texto of ['Vitória', 'Retorno normal ao Reino', '200', '4% (−8 de ouro)', '192', '384 (base 400)', '7', '04:05', '01:01', 'Tanque']) {
      expect(html).toContain(texto)
    }
    expect(html).toContain('Mago: +120 · subiu para o nível 2!')
    expect(html).toContain('Guerreiro: +40 · nível 3')
    expect(html).toContain('>Jogar novamente</button>')
  })
})

describe('Guilda: contratos (TASK-079) e Preparação', () => {
  const comContrato = {
    ...progresso,
    contratosTemporarios: [{ classe: 'arqueiro', partidasRestantes: 2, nivel: 5 }],
  }
  const desenharCom = (componente, tela = 'guilda') => {
    const estado = { ...criarEstadoInicial(preferenciasPadrao), tela, tipoJogador: 'convidado', progresso: comContrato }
    const salvador = { inscrever: () => () => {}, obterInfo: () => ({}) }
    return renderToString(<ContextoJogo value={{ estado, acoes, salvador }}>{componente}</ContextoJogo>).replace(/<!-- -->/g, '')
  }

  it('temporário: uma carta por classe que o jogador não tem e sem contrato ativo, com o selo, o equipamento fixo e o preço; e os ativos', () => {
    const html = desenharCom(<ContratosTemporarios />)
    // o save tem Mago e Tanque permanentes e o Arqueiro temporário: sobram Guerreiro e Sacerdote
    expect(html).toContain('aria-label="Guerreiro: Contrato temporário"')
    expect(html).toContain('aria-label="Sacerdote: Contrato temporário"')
    expect(html).not.toContain('aria-label="Mago: Contrato temporário"')
    expect(html).not.toContain('aria-label="Arqueiro: Contrato temporário"')
    expect(html).toContain('3 partidas · nível 5 · não ganha XP')
    // o equipamento fixo do temporário (RF29, Fase 4), em quadradinhos
    expect(html).toContain('aria-label="Espada curta"')
    expect(html).toContain('aria-label="Colete de couro"')
    expect(html).toContain('com equipamento fixo')
    expect(html).toContain('200 de ouro')
    expect(html).toContain('Contratar')
    expect(html).toContain('<strong>Arqueiro</strong> nível 5')
    expect(html).toContain('2 partidas restantes')
  })

  it('permanente: carta "para sempre"; o Arqueiro aparece avisando que encerra o temporário', () => {
    const html = desenharCom(<ContratosPermanentes />)
    expect(html).toContain('para sempre · começa no nível 1')
    expect(html).toContain('1000 de ouro')
    expect(html).toContain('aria-label="Arqueiro: Contrato permanente"')
    expect(html).toContain('encerra o contrato temporário')
    expect(html).not.toContain('aria-label="Tanque: Contrato permanente"')
  })

  it('Preparação: o temporário vai junto, mas não aparece como opção de Líder (critério do card)', () => {
    const Preparacao = componentesDasTelas.preparacao
    const html = desenharCom(<Preparacao />, 'preparacao')
    // Parte 63: o temporário aparece no pedestal, marcado "temporário", e o botão dele não faz Líder (desativado)
    expect(html).toMatch(/data-classe="arqueiro"/)
    expect(html).toContain('temporário')
    expect(html).toMatch(/<button type="button" class="heroi-no-pedestal-botao" aria-pressed="false" disabled=""[^>]*>(<img[^>]*>)?(<span class="heroi-sem-desenho">[^<]*<\/span>)?<span class="so-leitor">Líder: Arqueiro/)
    expect(html).toMatch(/<span class="so-leitor">Líder: Tanque/)
  })
})

describe('Pentágono, Seleção de classe e HUD do Reino (TASK-071)', () => {
  const forma = (html) => html.match(/data-forma="([^"]+)"/)[1]

  it('o pentágono muda de forma do Tanque para o Arqueiro (critério do card)', () => {
    const tanque = renderToString(<Pentagono valores={atributosIniciaisDaClasse('tanque')} maximo={25} />)
    const arqueiro = renderToString(<Pentagono valores={atributosIniciaisDaClasse('arqueiro')} maximo={25} />)
    expect(forma(tanque)).not.toBe(forma(arqueiro))
    expect(tanque).toContain('Vitalidade 18')
    expect(arqueiro).toContain('Agilidade 22')
  })

  it('valor no máximo chega na ponta; zero fica no centro', () => {
    const cheio = forma(renderToString(<Pentagono valores={{ vitalidade: 10 }} maximo={10} />))
    const [x, y] = cheio.split(' ')[0].split(',').map(Number)
    expect(x).toBeCloseTo(120)
    expect(y).toBeCloseTo(48) // centro 120, raio 72: a ponta de cima
    expect(cheio.split(' ')[1]).toBe('120.0,120.0') // Força 0: no centro
  })

  it('Seleção de classe: descrição, papel e pentágono da classe vista, e o botão de escolher', () => {
    const html = desenhar('selecaoClasse', 'convidado').replace(/<!-- -->/g, '')
    expect(html).toContain('DPS principal')
    expect(html).toContain('Equilibrado, rápido e constante')
    expect(html).toContain('class="pentagono"')
    expect(html).toContain('>Escolher Guerreiro</button>')
  })

  it('HUD do Reino: a missão ativa com o progresso', () => {
    expect(descreverMissao({ tipo: 'matar', alvo: 'lobo', quantidade: 10, progresso: 4 })).toBe('Derrotar 10 lobo (4/10)')
    expect(descreverMissao({ tipo: 'explorar', alvo: 'lago', quantidade: 1, progresso: 1 })).toBe('Explorar lago (feito)')
    expect(descreverMissao(null)).toBeNull()
    expect(desenhar('reino', 'convidado').replace(/<!-- -->/g, '')).toContain('Missão: nenhuma')
  })

  it('Árvores: a ficha do personagem com o pentágono, o nível e o XP', () => {
    const html = desenhar('arvores', 'convidado').replace(/<!-- -->/g, '')
    expect(html).toContain('class="pentagono"')
    expect(html).toContain('XP 0 / 100')
    expect(html).toContain('Pontos livres: <strong>0</strong> de atributo · 0 de habilidade')
  })

  it('Árvores: atributos com − e +, Aplicar e o pergaminho (TASK-076)', () => {
    const mago = { ...progresso.personagens[0], pontosDeAtributo: 3 }
    const html = desenhar('arvores', 'convidado', null, {
      mudancas: { progresso: { ...progresso, personagens: [mago, progresso.personagens[1]], mochila: [{ id: 'pergaminhoDeRedefinicao', quantidade: 2 }] } },
    }).replace(/<!-- -->/g, '')
    expect(html).toContain('Pontos livres: <strong>3</strong>')
    for (const nome of ['Vitalidade', 'Força', 'Sabedoria', 'Inteligência', 'Agilidade']) expect(html).toContain(nome)
    expect(html).toContain('Aplicar')
    expect(html).toContain('Usar pergaminho (tem 2)')
    expect(html).toContain('só o pergaminho de redefinição')
  })
})

describe('Floresta no HUD e no Resumo (Fase 3)', () => {
  const daFloresta = {
    ...situacao,
    caido: false,
    regiao: { nome: 'Domínio do Boss', dificuldade: 'boss', dominioDeBoss: true },
    mochila: { peso: 20, capacidade: 20 },
    itemPerto: { nome: 'Pele de lobo', quantidade: 2, cabe: false },
    boss: { nome: 'Guardião da Floresta', vida: 1200, vidaMaxima: 2400 },
  }

  it('HUD: região em destaque no domínio do Boss e a mochila cheia', () => {
    const html = renderToString(<HudDaPartida situacao={daFloresta} />).replace(/<!-- -->/g, '')
    expect(html).toMatch(/hud-regiao hud-regiao-boss" title="Região: Domínio do Boss">Domínio do Boss</)
    expect(html).toContain('Mochila 20/20')
    expect(html).toContain('hud-mochila-cheia')
  })

  it('avisos: a barra grande do Boss; o "não cabe" da mochila fica em cima da barra de ações (ajustes de 14/10)', () => {
    const html = renderToString(<AvisosDaPartida situacao={daFloresta} mensagens={[]} />).replace(/<!-- -->/g, '')
    expect(html).toContain('Guardião da Floresta')
    expect(html).toContain('width:50%')
    const noHud = renderToString(<HudDaPartida situacao={{ ...situacao, ...daFloresta }} />).replace(/<!-- -->/g, '')
    expect(noHud).toContain('Mochila cheia: não cabe Pele de lobo')
    const cabe = renderToString(<HudDaPartida situacao={{ ...situacao, ...daFloresta, itemPerto: { nome: 'Cogumelo', quantidade: 1, cabe: true } }} />)
    expect(cabe).toContain('E: pegar Cogumelo')
  })

  it('Resumo: os itens com nome, a exploração e o Boss', () => {
    const ultimoResultado = {
      resultado: 'vitoria',
      bioma: 'floresta',
      itens: [{ id: 'peleDeLobo', quantidade: 2 }, { id: 'cogumelo', quantidade: 1 }],
      areasNovas: ['clareiraDasFlores', 'bosqueDosLobos'],
      xpDeExploracao: 60,
      bonusDeBoss: 500,
      personagens: [],
      perdidos: [],
    }
    const estado = { ...criarEstadoInicial(preferenciasPadrao), tela: 'resumo', ultimoResultado }
    const html = renderToString(
      <ContextoJogo value={{ estado, acoes, salvador: { inscrever: () => () => {}, obterInfo: () => ({}) } }}>
        <Resumo />
      </ContextoJogo>,
    ).replace(/<!-- -->/g, '')
    expect(html).toContain('Pele de lobo ×2, Cogumelo ×1')
    expect(html).toContain('2 áreas novas (+60 XP)')
    expect(html).toContain('derrotado (+500 pontos)')
  })
})

describe('Mochila do Reino (Fase 4, TASK-072)', () => {
  const comMochila = (mochila) => desenhar('mochila', 'convidado', null, { mudancas: { progresso: { ...progresso, mochila } } }).replace(/<!-- -->/g, '')

  it('a grade mostra os itens com a quantidade e o detalhe do primeiro: função, descrição e peso (consumíveis primeiro)', () => {
    const html = comMochila([
      { id: 'peleDeLobo', quantidade: 5 },
      { id: 'pocaoDeVida', quantidade: 3 },
    ])
    expect(html).toContain('aria-label="Pele de lobo ×5"')
    expect(html.indexOf('Poção de vida')).toBeLessThan(html.indexOf('Pele de lobo'))
    expect(html).toContain('Consumíveis')
    expect(html).toContain('Recupera 40% da vida')
    expect(html).toContain('Peso 1')
    // Descartar escolhe a quantidade depois do clique (ajustes de 14/10)
    expect(html).toContain('Descartar…')
    expect(html).toContain('peso total 13')
  })

  it('vazia, explica de onde vêm os itens; item fora do catálogo aparece pelo id', () => {
    expect(comMochila([])).toContain('Sua mochila está vazia')
    expect(comMochila([{ id: 'itemVelho', quantidade: 1 }])).toContain('não existe mais no catálogo')
  })
})

describe('Preparação: mochila da partida (Fase 4, TASK-073)', () => {
  it('mostra a barra de peso e as duas grades (o que dá para levar → o que vai); o que não é usável não aparece', () => {
    // Parte 63: a mochila da partida abre pela carroça (uma janela); aqui, o conteúdo dela
    const html = desenhar('preparacao', 'convidado', null, {
      componente: MochilaDaPartida,
      mudancas: {
        progresso: { ...progresso, mochila: [{ id: 'pocaoDeVida', quantidade: 3 }, { id: 'peleDeLobo', quantidade: 2 }] },
        escolhasDaPartida: { bioma: 'floresta', pontoPartida: 'inicio', levar: { pocaoDeVida: 2 } },
      },
    }).replace(/<!-- -->/g, '')
    expect(html).toContain('Clique num item da sua Mochila para levar')
    expect(html).toMatch(/Peso 2 de \d+/)
    expect(html).toContain('Poção de vida: tem 1 (clique para levar 1)')
    expect(html).toContain('Poção de vida: levando 2 (clique para devolver 1)')
    expect(html).not.toContain('Pele de lobo')
  })

  it('sem poções, explica onde comprar', () => {
    expect(desenhar('preparacao', 'convidado', null, { componente: MochilaDaPartida })).toContain('Dá para comprar no Mercado')
    // e a recomendação na Preparação
    expect(desenhar('preparacao', 'convidado')).toContain('compre poções de vida no Mercado')
  })
})

describe('mochila da partida com Tab (Fase 4, TASK-047; estilo Minecraft nos ajustes da partida, 14/10)', () => {
  // Como na Partida: a grade com o item na mão sai da lista da mochila, os usáveis primeiro
  function MochilaDeTeste({ mochila }) {
    const grade = useGradeComMao(itensDaJanela(mochila.itens).map(({ id, quantidade }) => ({ id, quantidade })), gradeComMao.partida)
    return <MochilaNaPartida mochila={mochila} grade={grade} aoSoltarNoChao={() => {}} />
  }
  const desenharMochila = (mochila) => renderToString(<MochilaDeTeste mochila={mochila} />).replace(/<!-- -->/g, '')
  const mochila = { peso: 4, capacidade: 20, itens: [{ id: 'peleDeLobo', quantidade: 2 }, { id: 'pocaoDeVida', quantidade: 1 }] }

  it('janela "MOCHILA" no meio, com o peso usado e a capacidade, e o mapa escurecido atrás', () => {
    const html = desenharMochila(mochila)
    expect(html).toContain('MOCHILA')
    expect(html).toContain('Peso 4 / 20')
    expect(html).toContain('janela-fundo-mochila')
    expect(html).not.toContain('janela-fundo-ao-lado')
  })

  it('a grade: poções primeiro, a quantidade no nome, e os quadradinhos vazios (18 no mínimo)', () => {
    const html = desenharMochila(mochila)
    expect(html.indexOf('aria-label="Poção de vida"')).toBeLessThan(html.indexOf('aria-label="Pele de lobo ×2"'))
    expect(html.match(/class="celula-da-grade"/g)).toHaveLength(gradeComMao.partida.minimo)
    expect(html.match(/aria-label="Quadradinho vazio"/g)).toHaveLength(gradeComMao.partida.minimo - 2)
  })

  it('explica o mouse e as teclas; vazia, explica como pegar itens do chão', () => {
    expect(desenharMochila(mochila)).toContain('botão direito: pega a metade')
    expect(desenharMochila(mochila)).toContain('clique fora da janela: joga no chão')
    expect(desenharMochila({ peso: 0, capacidade: 20, itens: [] })).toContain('Vazia')
  })
})

describe('os NPCs do Reino (Parte 9, RF57)', () => {
  it('na primeira visita, o Mercado começa pela apresentação do comerciante, com o menu e o Voltar ao Reino', () => {
    const html = desenhar('mercado', 'convidado').replace(/<!-- -->/g, '')
    expect(html).toContain('Bartolomeu')
    expect(html).toContain('Ora, ora! Um cliente novo!')
    expect(html).toContain('Continuar (1 de 3)')
    // Parte 62: as placas desenhadas são os botões (o nome fica para o leitor de tela); o NPC já está no desenho
    for (const opcao of ['Comprar', 'Vender', 'Trocar']) expect(html).toContain(`<span class="so-leitor">${opcao}</span></button>`)
    expect(html).toContain('Voltar ao Reino</button>')
    expect(html).not.toContain('Ir embora')
    expect(html).toContain('cena-ilustrada-primeira-visita')
  })

  it('o NPC conhecido não se apresenta de novo: diz uma das falas dele', () => {
    const mudancas = { progresso: { ...progresso, npcsConhecidos: ['ferreiro'] } }
    const html = desenhar('forja', 'convidado', null, { mudancas }).replace(/<!-- -->/g, '')
    expect(html).toContain('Gunnar')
    expect(html).not.toContain('Continuar (')
    expect(html).toContain('O que vai ser hoje?')
    for (const opcao of ['Equipar', 'Comprar', 'Vender', 'Fabricar']) expect(html).toContain(`<span class="so-leitor">${opcao}</span></button>`)
    // Parte 69: o NPC conhecido tem a "Próxima fala"
    expect(html).toContain('Próxima fala</button>')
  })

  it('a Guilda começa pela mestra, com Missões e Contratos', () => {
    const html = desenhar('guilda', 'convidado').replace(/<!-- -->/g, '')
    expect(html).toContain('Mestra Isolda')
    for (const opcao of ['Missões', 'Contratos']) expect(html).toContain(`<span class="so-leitor">${opcao}</span></button>`)
    expect(html).toContain('Voltar ao Reino</button>')
  })
})

describe('Mercado (Fase 4, TASK-074)', () => {
  it('a aba Comprar mostra o ouro, as ofertas com preço (rotativas com ★) e quando elas mudam', () => {
    const html = desenhar('mercado', 'convidado', null, { componente: ComprarNoMercado }).replace(/<!-- -->/g, '')
    expect(html).toContain('Seu ouro: 120')
    expect(html).toContain('aria-label="Poção de vida: 25 de ouro"')
    expect(html).toContain('★')
    expect(html).toMatch(/mudam em \d+ partidas?/)
    expect(html).toContain('Comprar por 25 de ouro')
    expect(html).toMatch(/Seu ouro:<\/span> <span class="mudanca-antes">120<\/span> → <span class="mudanca-depois">95/)
  })
})

describe('Forja (Fase 4, TASK-075)', () => {
  it('a aba Equipar mostra o personagem, os 7 espaços, os atributos com o bônus e o que serve na Mochila', () => {
    const mago = { ...progresso.personagens[0], equipamento: { arma: 'cajadoDeCarvalho' } }
    const html = desenhar('forja', 'convidado', null, {
      componente: Equipar,
      mudancas: { progresso: { ...progresso, personagens: [mago, progresso.personagens[1]], mochila: [{ id: 'espadaCurta', quantidade: 1 }] } },
    }).replace(/<!-- -->/g, '')
    expect(html).toContain('Mago')
    for (const espaco of ['Capacete', 'Peitoral', 'Calças', 'Botas', 'Manoplas', 'Escudo']) expect(html).toContain(`aria-label="${espaco}: vazio"`)
    expect(html).toContain('aria-label="Arma: Cajado de carvalho"')
    expect(html).toContain('(+3)')
    expect(html).toContain('Para o espaço Arma')
    // a espada (só do Guerreiro) aparece apagada, com o motivo; o cajado equipado pode ser tirado, com o antes e depois
    expect(html).toContain('Espada curta (Espada curta é só para Guerreiro.)')
    expect(html).toContain('Tirar Cajado de carvalho')
    expect(html).toMatch(/Inteligência<\/span> <span class="mudanca-antes">\d+<\/span>/)
  })

})

describe('árvore de habilidades (Fase 4, TASK-077)', () => {
  const desenharArvore = (personagem) => {
    const estado = { ...criarEstadoInicial(preferenciasPadrao), tela: 'arvores', tipoJogador: 'convidado', progresso: { ...progresso, personagens: [personagem] } }
    const salvador = { inscrever: () => () => {}, obterInfo: () => ({}) }
    return renderToString(
      <ContextoJogo value={{ estado, acoes, salvador }}>
        <ArvoreDeHabilidades personagem={personagem} />
      </ContextoJogo>,
    ).replace(/<!-- -->/g, '')
  }

  it('a raiz, os três ramos (com os de fora do beta), os pontos, as teclas e o detalhe da escolhida', () => {
    const html = desenharArvore({ ...novoPersonagem('mago'), pontosDeHabilidade: 2 })
    for (const nome of ['Meteoro', 'Descarga elétrica', 'Explosão de fogo', 'Mente clara', 'Tempestade']) expect(html).toContain(nome)
    expect(html).toContain('fora do beta')
    expect(html).toContain('Pontos de habilidade: <strong>2</strong>')
    expect(html).toContain('Teclas: 1 Meteoro · 2 — · 3 —')
    expect(html).toContain('Evoluir para o nível 2 (1 ponto)')
    expect(html).toContain('Tirar da tecla 1')
    expect(html).toContain('no-bloqueada')
  })
})

describe('Guilda: missões (Fase 4, TASK-078)', () => {
  it('sem missão ativa, o quadro com um cartaz por missão: tipo, objetivo, recompensa e Aceitar', () => {
    const html = desenhar('guilda', 'convidado', null, { componente: MissoesDaGuilda }).replace(/<!-- -->/g, '')
    expect(html).toContain('aria-label="Caçar lobos"')
    expect(html).toContain('Matar')
    expect(html).toContain('Derrotar 8 lobo')
    expect(html).toContain('+80 de ouro')
    expect(html).toContain('+120 XP')
    expect(html).toContain('Aceitar')
  })

  it('com missão ativa, o progresso, a recompensa, Entregar e Abandonar; o HUD do Reino mostra a linha', () => {
    const missaoAtiva = { id: 'pelesParaOCurtidor', tipo: 'entregar', alvo: 'peleDeLobo', quantidade: 4, progresso: 0, recompensa: { ouro: 90, xp: 100 } }
    const mudancas = { progresso: { ...progresso, missaoAtiva, mochila: [{ id: 'peleDeLobo', quantidade: 2 }] } }
    const html = desenhar('guilda', 'convidado', null, { mudancas, componente: MissoesDaGuilda }).replace(/<!-- -->/g, '')
    expect(html).toContain('Sua missão: Peles para o curtidor')
    expect(html).toContain('Entregar 4 Pele de lobo (2/4)')
    expect(html).toContain('2 de 4')
    expect(html).toContain('Entregar: +90 de ouro e +100 XP')
    expect(html).toContain('ainda não foi cumprida')
    expect(html).toContain('Abandonar (multa de 9)')
    expect(desenhar('reino', 'convidado', null, { mudancas }).replace(/<!-- -->/g, '')).toContain('Entregar 4 Pele de lobo (2/4)')
  })
})

describe('Salão da Glória: conquistas (Fase 4, TASK-103)', () => {
  it('para o convidado: a lista com o progresso, a recompensa e as concluídas marcadas', () => {
    const mudancas = { progresso: { ...progresso, conquistas: { primeirosPassos: true } } }
    const html = desenhar('salaoGloria', 'convidado', null, { mudancas }).replace(/<!-- -->/g, '')
    expect(html).toContain('Conquistas')
  })
})

describe('minijogos do Planalto (Fase 4, TASK-080 e TASK-081)', () => {
  it('cada um mostra o nome, a regra, que não conta como partida, e Começar', () => {
    for (const [tela, texto] of [
      ['fazenda', 'Fazenda: Colheita'],
      ['mina', 'Mina: Quebrar pedras'],
      ['lago', 'Lago: Pescaria'],
    ]) {
      const html = desenhar(tela, 'convidado').replace(/<!-- -->/g, '')
      expect(html, tela).toContain(texto)
      expect(html, tela).toContain('Não conta como partida')
      expect(html, tela).toContain('Começar')
      expect(html, tela).toContain('Voltar ao Mapa')
    }
  })
})

describe('a equipe (Parte 15)', () => {
  const dono = { id: 'u1', email: 'a@b.com', apelido: 'Pitufo', papel: 'dono', titulo: 'Pitufo' }
  it('Como entrar: Jogar normalmente ou Entrar como dev, com a marca de ADM', () => {
    const html = desenhar('escolherModo', 'conta', null, { mudancas: { conta: dono } })
    expect(html).toContain('Jogar normalmente')
    expect(html).toContain('Entrar como dev')
    expect(html).toContain('ADM · Pitufo')
  })
  it('as Configurações da equipe mostram o Modo dev; as de um jogador comum, não', () => {
    expect(desenhar('reino', 'conta', null, { mudancas: { conta: dono } })).toContain('Modo dev<!-- -->: <!-- -->desligado')
    expect(desenhar('reino', 'conta')).not.toContain('Modo dev:')
  })
  it('no modo dev: o selo, a Administração no Reino e nas Configurações', () => {
    const html = desenhar('reino', 'conta', null, { mudancas: { conta: dono, modoDev: { progressoReal: progresso } } })
    expect(html).toContain('Abrir a Administração')
    expect(html).toContain('⚙ Administração')
  })
  it('a porta da Administração não abre para quem não é da equipe no modo dev', () => {
    expect(desenhar('administracao', 'conta')).not.toContain('>Jogadores</button>')
  })
  it('a Administração mostra as 8 abas', () => {
    const html = desenhar('administracao', 'conta', null, { mudancas: { conta: dono, modoDev: { progressoReal: progresso } }, componente: Administracao })
    for (const aba of ['Painel', 'Jogadores', 'Equipe', 'Balanceamento', 'Criação', 'Pendências', 'Imagens e sons', 'Testes']) expect(html, aba).toContain(`>${aba}</button>`)
  })
})

