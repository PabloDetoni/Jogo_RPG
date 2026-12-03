import { useState } from 'react'
import { urlDaArte } from '../../arte/indice.js'
import { comContratadosNoTipo } from '../../regras/tipoDePartida.js'
import Botao from '../../componentes/Botao.jsx'
import Janela from '../../componentes/Janela.jsx'
import Tela from '../../componentes/Tela.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import { pedirTelaCheia } from '../../componentes/telaCheia.js'
import Barra from '../../componentes/ui/Barra.jsx'
import BotaoDeAcao from '../../componentes/ui/BotaoDeAcao.jsx'
import GradeDeItens from '../../componentes/ui/GradeDeItens.jsx'
import IconeDePixel from '../../componentes/ui/IconeDePixel.jsx'
import Painel from '../../componentes/ui/Painel.jsx'
import Simbolo from '../../componentes/ui/Simbolo.jsx'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { heroiGrande, heroiNaCena } from '../../dados/arte.js'
import { biomas } from '../../dados/biomas.js'
import { cenaDaPreparacao, heroisNasCenas, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { floresta } from '../../dados/mundo/floresta.js'
import Mudanca from '../../componentes/ui/Mudanca.jsx'
import { paradasComPreco, podeViajar } from '../../regras/caravana.js'
import { acoes as acoesDaInterface, arteDaAcao } from '../../dados/interface.js'
import { nomeDaClasse } from '../../dados/classes.js'
import { itemDoCatalogo, usavelNaPartida } from '../../dados/itens.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { capacidadeDaPartida } from '../../regras/grupoDaPartida.js'
import { levarNaPartida, pesoDeLevar } from '../../regras/mochila.js'
import { lugaresNosPedestais, prontoParaComecar, recomendacoesDaPreparacao } from '../../regras/preparacao.js'

const pos = posicoes.preparacao
const emPorcentagem = (p) => ({ left: `${(p.x / tamanhoDasTelas.largura) * 100}%`, top: `${(p.y / tamanhoDasTelas.altura) * 100}%` })
const naCaixa = (r) => ({ ...emPorcentagem(r), width: `${(r.largura / tamanhoDasTelas.largura) * 100}%`, height: `${(r.altura / tamanhoDasTelas.altura) * 100}%` })
// Parte 66: o desenho do herói do ChatGPT (com a luz do dia ou da noite) no pedestal; a camada de cada classe foi feita
// para um pedestal, então muda de lado (espelha) quando o herói está do outro lado do portão
function desenhoNoPedestal(classe, indiceDoPedestal, noite) {
  const daCamada = heroisNasCenas.partida.findIndex((caixa) => caixa.classe === classe)
  const caixa = heroisNasCenas.partida[indiceDoPedestal]
  const url = daCamada >= 0 ? urlDaArte(heroiNaCena('partida', noite, daCamada + 1, classe)) : null
  return { caixa, url: url ?? urlDaArte(heroiGrande(classe)), espelhado: daCamada >= 0 && heroisNasCenas.partida[daCamada].espelhar !== caixa.espelhar }
}

// Partes 54 e 63: a Preparação como a escolha de campeão: o portão do Reino (a arte nova, de amanhecer no tema claro e
// de noite no escuro) com os 5 pedestais. Os heróis aparecem desenhados, grandes, em cima dos pedestais:
// 1. "Quem vai nesta partida?": o selo embaixo de cada herói marca e desmarca (por padrão, todos vão);
// 2. "Quem é o Líder?": clicar no herói faz dele o Líder, que vai para o pedestal do meio, com a luz; os outros recuam.
// A carroça "MOCHILA DA PARTIDA" abre a mochila; a faixa de recomendações ajuda; o "Começar partida" diz o que falta.
// Voltar daqui não conta como partida: ao Mapa para trocar de bioma, ou ao Reino para desistir.
export default function Preparacao() {
  const { estado, acoes } = useJogo()
  const { personagens: permanentes, lider, contratosTemporarios } = estado.progresso
  const [mochilaAberta, setMochilaAberta] = useState(false)
  const comContratados = comContratadosNoTipo(estado.escolhasDaPartida?.tipo)
  const ficam = estado.escolhasDaPartida.ficam ?? []
  // A Caravana (Parte 7): a parada escolhida, o preço e se ainda dá (o ouro pode ter mudado)
  const parada = paradasComPreco({ floresta }[estado.escolhasDaPartida.bioma]).find((p) => p.id === estado.escolhasDaPartida.pontoPartida)
  const preco = parada?.preco ?? 0
  const viagem = podeViajar(estado.progresso.ouro, preco)
  const herois = lugaresNosPedestais({ permanentes, temporarios: comContratados ? contratosTemporarios : [], lider, ficam })
  const pronto = prontoParaComecar({ herois, lider, viagem })
  const recomendacoes = recomendacoesDaPreparacao({ herois, levar: estado.escolhasDaPartida.levar ?? {}, mochila: estado.progresso.mochila, parada })
  const noite = estado.preferencias.tema === 'escuro'

  const areas = [{ id: 'mochilaDaPartida', nome: 'Mochila da partida', pontos: cenaDaPreparacao.carroca, aoAbrir: () => setMochilaAberta(true) }]

  return (
    <Tela className="tela-ilustrada tela-preparacao-ilustrada" tituloOculto>
      <CenaIlustrada imagens={telasIlustradas.preparacao} noite={noite} areas={areas} className="cena-da-preparacao">
        {herois.map((heroi) => {
          const desenho = desenhoNoPedestal(heroi.classe, heroi.pedestal, noite)
          return (
            <div key={heroi.classe} className={`heroi-no-pedestal heroi-na-caixa${heroi.lider ? ' heroi-lider' : ''}${heroi.vai ? '' : ' heroi-fica'}`} style={naCaixa(desenho.caixa)} data-classe={heroi.classe}>
              {heroi.lider && <span className="luz-do-lider" aria-hidden="true" />}
              <button
                type="button"
                className="heroi-no-pedestal-botao"
                aria-pressed={heroi.lider}
                disabled={heroi.temporario || !heroi.vai}
                title={heroi.temporario ? 'O contratado temporário vai junto, mas não pode ser o Líder' : heroi.vai ? `Fazer de ${heroi.nome} o Líder` : `${heroi.nome} fica no Reino: marque "Vai" para escolher`}
                onClick={() => acoes.escolherLider(heroi.classe)}
              >
                {desenho.url ? <img src={desenho.url} alt="" draggable={false} className={desenho.espelhado ? 'espelhado' : undefined} /> : <span className="heroi-sem-desenho">{heroi.nome}</span>}
                <span className="so-leitor">{`Líder: ${heroi.nome}`}</span>
              </button>
            </div>
          )
        })}
        {/* o nome, o nível e o "Vai / Fica" ficam embaixo do pedestal (o herói fica em pé em cima dele) */}
        {herois.map((heroi) => {
          const pedestal = cenaDaPreparacao.pedestais[heroi.pedestal]
          return (
            <div key={heroi.classe} className={`placa-no-pedestal${heroi.lider ? ' heroi-lider' : ''}`} style={emPorcentagem({ x: pedestal.x, y: pedestal.y + cenaDaPreparacao.alturaDoPedestal * pedestal.escala })}>
              <span className="placa-do-heroi">
                {heroi.lider && <IconeDePixel nome="coroa" />}
                <strong>{heroi.nome}</strong> nível {heroi.nivel}
                {heroi.lider && <em> · Líder</em>}
                {heroi.temporario && <em>{heroi.protetor ? ' · protetor' : ' · temporário'}</em>}
              </span>
              {!heroi.lider && !heroi.temporario && (
                <button type="button" className={`selo-vai${heroi.vai ? ' selo-vai-sim' : ''}`} aria-pressed={heroi.vai} onClick={() => acoes.alternarQuemVai(heroi.classe)}>
                  {heroi.vai ? `✓ ${heroi.nome} vai` : `${heroi.nome} fica no Reino`}
                </button>
              )}
            </div>
          )
        })}
      </CenaIlustrada>

      <div className="faixa-da-preparacao posicionado" style={{ left: '50%', top: '12%' }}>
        <strong>1. Quem vai nesta partida?</strong> Marque <em>Vai</em> ou <em>Fica</em> embaixo de cada herói. <strong>2. Quem é o Líder?</strong> Clique no herói que você vai controlar.
      </div>
      {recomendacoes.length > 0 && (
        <ul className="recomendacoes-da-preparacao" aria-label="Recomendações">
          {recomendacoes.map((texto) => (
            <li key={texto}>Recomendado: {texto}</li>
          ))}
        </ul>
      )}

      {/* Verbo e resultado (ajustes de 14/10): para onde vai e com quem; sem tudo certo, o que falta */}
      <div className="comecar-partida comecar-na-preparacao posicionado" style={{ left: '50%', top: '88%' }}>
        <BotaoDeAcao
          acao="jogar"
          grande
          desativado={!pronto.ok}
          motivo={pronto.motivo}
          onClick={() => {
            pedirTelaCheia(estado.preferencias.telaCheia)
            acoes.comecarPartida()
          }}
        >
          Começar partida
        </BotaoDeAcao>
        <span className="nota">
          {pronto.ok
            ? `${biomas.find((b) => b.id === estado.escolhasDaPartida.bioma)?.nome ?? 'Bioma'} · ${parada?.nome ?? 'Início do bioma'} · Líder: ${nomeDaClasse(lider)}`
            : pronto.motivo}
          {` · Mochila: ${pesoDeLevar(estado.escolhasDaPartida.levar ?? {})} de peso`}
          {preco > 0 && (
            <>
              {' '}
              · Caravana: {preco} de ouro (sai no fim) · <Mudanca nome="Ouro:" antes={estado.progresso.ouro} depois={estado.progresso.ouro - preco} />
            </>
          )}
        </span>
      </div>
      <Botao em={pos.voltarAoReino} onClick={() => acoes.irPara('reino')}>
        Voltar ao Reino
      </Botao>
      <Botao em={pos.voltarAoMapa} onClick={() => acoes.irPara('mapa')}>
        Voltar ao Mapa
      </Botao>
      {mochilaAberta && (
        <Janela titulo="Mochila da partida" aoFechar={() => setMochilaAberta(false)}>
          <MochilaDaPartida />
          <Botao onClick={() => setMochilaAberta(false)}>Pronto</Botao>
        </Janela>
      )}
    </Tela>
  )
}

// Mochila da partida (TASK-073, RF33; Fase 4.5; Parte 54: a explicação clara e o peso como barra com ícone): duas grades
// lado a lado, com uma seta: à esquerda o que dá para levar da Mochila do Reino (só poções e aceleradores, o que se usa
// na partida), à direita o que vai. Clicar à esquerda leva 1; clicar à direita devolve 1.
export function MochilaDaPartida() {
  const { estado, acoes } = useJogo()
  const { progresso } = estado
  const levar = estado.escolhasDaPartida.levar ?? {}
  const capacidade = capacidadeDaPartida(progresso, progresso.lider, { comContratados: comContratadosNoTipo(estado.escolhasDaPartida?.tipo), ficam: estado.escolhasDaPartida.ficam ?? [] })
  const [motivo, setMotivo] = useState(null)
  const usaveis = progresso.mochila.filter((item) => usavelNaPartida(itemDoCatalogo(item.id)))
  const peso = pesoDeLevar(levar)
  const indo = Object.entries(levar).filter(([, quantidade]) => quantidade > 0)

  function mais(id) {
    const resultado = levarNaPartida(levar, progresso.mochila, id, 1, capacidade)
    setMotivo(resultado.ok ? null : resultado.motivo)
    if (resultado.ok) acoes.levarNaPartida(id, 1)
  }
  function menos(id) {
    setMotivo(null)
    acoes.levarNaPartida(id, -1)
  }

  return (
    <div className="mochila-da-preparacao">
      <p className="explicacao-da-mochila">
        <strong>Clique num item da sua Mochila para levar.</strong> Na partida, você usa com a tecla <kbd>`</kbd> ou <kbd>I</kbd>.
      </p>
      <div className="peso-com-icone">
        <IconeDePixel nome="mochila" tamanho="1.6em" />
        <Barra fracao={peso / Math.max(1, capacidade)} texto={`Peso ${peso} de ${capacidade}`} alerta={peso >= capacidade} rotulo="Peso da mochila da partida" />
      </div>
      <div className="duas-grades">
        <Painel titulo="Mochila do Reino" className="grade-da-preparacao">
          <GradeDeItens
            comFiltros={false}
            tamanho="medio"
            rotulo="O que dá para levar"
            itens={usaveis.map((item) => {
              const sobra = item.quantidade - (levar[item.id] ?? 0)
              return { id: item.id, rotulo: `tem ${sobra}`, apagado: sobra === 0, titulo: `${itemDoCatalogo(item.id).nome}: tem ${sobra} (clique para levar 1)` }
            })}
            aoEscolher={mais}
            vazio="Nenhuma poção nem acelerador na Mochila. Dá para comprar no Mercado."
          />
        </Painel>
        <Simbolo simbolo={acoesDaInterface.levar.simbolo} cor={acoesDaInterface.levar.cor} arte={arteDaAcao('levar')} grande />
        <Painel titulo="Vai na partida" className="grade-da-preparacao">
          <GradeDeItens
            comFiltros={false}
            tamanho="medio"
            rotulo="O que vai na partida"
            itens={indo.map(([id, quantidade]) => ({ id, rotulo: `leva ${quantidade}`, titulo: `${itemDoCatalogo(id)?.nome ?? id}: levando ${quantidade} (clique para devolver 1)` }))}
            aoEscolher={menos}
            vazio="Nada ainda: clique num item à esquerda para levar."
          />
        </Painel>
      </div>
      <p className="nota">A capacidade vem da Força de quem vai. Os itens só saem da Mochila do Reino no fim da partida, e só o que foi usado.</p>
      {motivo && (
        <p className="mensagem-do-reino mensagem-do-reino-erro" role="status">
          {motivo}
        </p>
      )}
    </div>
  )
}
