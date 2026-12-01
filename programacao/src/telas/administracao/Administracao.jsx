import AbaIdeias from './AbaIdeias.jsx'
import { useState } from 'react'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { nomeComTitulo } from '../../regras/administracao.js'
import AbaBalanceamento from './AbaBalanceamento.jsx'
import { AbaCriacao, AbaImagensESons, AbaPendencias } from './AbaCriacao.jsx'
import AbaEquipe from './AbaEquipe.jsx'
import AbaJogadores from './AbaJogadores.jsx'
import AbaPainel from './AbaPainel.jsx'
import AbaTestes from './AbaTestes.jsx'
import './administracao.css'

const pos = posicoes.administracao

const abas = [
  { id: 'painel', nome: 'Painel', Componente: AbaPainel },
  { id: 'jogadores', nome: 'Jogadores', Componente: AbaJogadores },
  { id: 'equipe', nome: 'Equipe', Componente: AbaEquipe },
  { id: 'balanceamento', nome: 'Balanceamento', Componente: AbaBalanceamento },
  { id: 'criacao', nome: 'Criação', Componente: AbaCriacao },
  // Parte 38: o Banco de Ideias da equipe (SQL 010)
  { id: 'ideias', nome: 'Ideias', Componente: AbaIdeias },
  { id: 'pendencias', nome: 'Pendências', Componente: AbaPendencias },
  { id: 'imagens', nome: 'Imagens e sons', Componente: AbaImagensESons },
  { id: 'testes', nome: 'Testes', Componente: AbaTestes },
]

// Administração (Parte 15, 28/11/2026): só a equipe, no modo dev. As abas falam com o banco pelo servicoAdm.js; o
// banco confere o papel em cada pedido e registra cada ação no registro da equipe.
// Parte 43: é a página "/dev" (telas/equipe/AreaDaEquipe.jsx): a aba vem do endereço (aba, aoMudarAba), quem está
// usando vem da guarda (quem: o banco, também depois do F5) e o "Voltar ao jogo" volta para "/".
export default function Administracao({ aba: abaDaRota = null, aoMudarAba = null, quem = null, idDaIdeia = null, aoAbrirIdeia = null, aoAbrirAtelie = null, aoVoltarAoJogo = null }) {
  const { estado, acoes } = useJogo()
  const [abaLocal, setAbaLocal] = useState('painel')
  const aba = abaDaRota ?? abaLocal
  const setAba = aoMudarAba ?? setAbaLocal
  const [jogadorEscolhido, setJogadorEscolhido] = useState(null)
  const papel = quem?.papel ?? estado.conta?.papel
  const eu = nomeComTitulo({ apelido: quem?.apelido ?? estado.conta?.apelido, titulo: quem?.titulo ?? estado.conta?.titulo, adm: true })
  const Atual = abas.find((a) => a.id === aba)?.Componente ?? AbaPainel
  const abrirJogador = (apelido) => {
    setJogadorEscolhido(apelido)
    setAba('jogadores')
  }

  return (
    <Tela className="tela-administracao" telaId="administracao" semTrilha>
      <div className="administracao" role="region" aria-label="Administração">
        <div className="administracao-topo">
          <span className="administracao-quem">
            {eu.apelido} <span className="marca-adm">{eu.marca}</span> · {papel === 'dono' ? 'dono' : 'ADM'}
          </span>
          <div className="administracao-abas" role="tablist">
            {abas.map((a) => (
              <button key={a.id} type="button" role="tab" className="botao" aria-selected={a.id === aba} onClick={() => setAba(a.id)}>
                {a.nome}
              </button>
            ))}
          </div>
        </div>
        <div className="administracao-conteudo">
          <Atual papel={papel} abrirJogador={abrirJogador} jogadorEscolhido={jogadorEscolhido} abrirAba={setAba} idDaIdeia={idDaIdeia} aoAbrirIdeia={aoAbrirIdeia} aoAbrirAtelie={aoAbrirAtelie} />
        </div>
      </div>
      <Botao em={pos.voltarAoReino} onClick={() => (aoVoltarAoJogo ? aoVoltarAoJogo() : acoes.irPara('reino'))}>
        Voltar ao jogo
      </Botao>
    </Tela>
  )
}
