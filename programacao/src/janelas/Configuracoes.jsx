import Botao from '../componentes/Botao.jsx'
import Janela from '../componentes/Janela.jsx'
import IconeDePixel from '../componentes/ui/IconeDePixel.jsx'
import { pedirTelaCheia, sairDaTelaCheia, telaCheiaSuportada } from '../componentes/telaCheia.js'
import { useReduzirMovimento } from '../componentes/cenario/useReduzirMovimento.js'
import { telas } from '../dados/telas.js'
import { useJogo } from '../estado/contexto.js'
import { ehDaEquipe } from '../regras/administracao.js'

// Parte 57: a Qualidade (o modo leve de antes): Leve (quase estático), Detalhado (tudo ligado) e Automático
const opcoesDeQualidade = [
  { valor: 'ligado', nome: 'Leve', explicacao: 'Quase estático: o cenário parado e menos partículas. Para aparelhos mais fracos.' },
  { valor: 'desligado', nome: 'Detalhado', explicacao: 'Tudo ligado: as animações do cenário e todas as partículas.' },
  { valor: 'automatico', nome: 'Automático', explicacao: 'Começa no Detalhado e passa para o Leve sozinho se o jogo cair abaixo de 40 quadros por segundo.' },
]
// Parte 59: a distância da câmera na partida (o alcance dos ataques não muda)
const opcoesDaCamera = [
  { valor: 'perto', nome: 'Perto', explicacao: 'Tudo maior; o alcance dos ataques passa da borda da tela.' },
  { valor: 'normal', nome: 'Normal', explicacao: 'A tela mostra exatamente até onde os ataques alcançam.' },
  { valor: 'longe', nome: 'Longe', explicacao: 'Mostra mais o mundo; um círculo no chão marca até onde os ataques alcançam.' },
  { valor: 'muitoLonge', nome: 'Muito longe', explicacao: 'Mostra ainda mais; o círculo no chão marca o alcance.' },
]

// Uma escolha entre opções (os botões lado a lado; o escolhido fica marcado) e a explicação da escolhida, numa linha
function Escolha({ nome, opcoes, valor, aoEscolher }) {
  const atual = opcoes.find((opcao) => opcao.valor === valor) ?? opcoes[0]
  return (
    <div className="escolha-das-configuracoes" role="radiogroup" aria-label={nome}>
      <span className="escolha-nome">{nome}:</span>
      <div className="botoes-em-linha">
        {opcoes.map((opcao) => (
          <Botao key={opcao.valor} selecionado={opcao.valor === atual.valor} onClick={() => aoEscolher(opcao.valor)}>
            {opcao.nome}
          </Botao>
        ))}
      </div>
      <p className="dica-das-configuracoes">{atual.explicacao}</p>
    </div>
  )
}

// Um interruptor no estilo do jogo: o nome, a trilha com a bolinha e o estado ("Música: ligada"). A bolinha muda de
// lado pelo "left" (nenhum botão mexe em transform: a regra dos botões parados)
function Interruptor({ nome, ligado, texto, aoMudar, desativado = false }) {
  return (
    <button type="button" role="switch" aria-checked={ligado} className={`interruptor${ligado ? ' interruptor-ligado' : ''}`} onClick={aoMudar} disabled={desativado}>
      <span className="interruptor-trilho" aria-hidden="true">
        <span className="interruptor-bolinha" />
      </span>
      <span className="interruptor-texto">
        {nome}: {texto ?? (ligado ? 'ligado' : 'desligado')}
      </span>
    </button>
  )
}

// O controle deslizante de volume (0 a 100)
function Volume({ nome, valor, desativado, aoMudar }) {
  return (
    <label className={`controle-deslizante${desativado ? ' controle-deslizante-apagado' : ''}`}>
      <span>{nome}</span>
      <input type="range" min="0" max="100" step="5" value={valor} disabled={desativado} onChange={(evento) => aoMudar(Number(evento.target.value))} aria-valuetext={`${valor}%`} />
      <span className="controle-deslizante-valor">{valor}%</span>
    </label>
  )
}

// Configurações (RF18; Parte 16: em grupos Som, Tela, Jogo e Conta, com interruptores e o volume deslizante). Tudo fica
// salvo no navegador e vale antes do login. O mudo também fica no botão pequeno do HUD da partida.
export default function Configuracoes() {
  const { estado, acoes } = useJogo()
  const { tipoJogador, preferencias, conta, nuvem } = estado
  const naPartida = telas[estado.tela].naPartida
  const reduzirMovimento = useReduzirMovimento()

  return (
    <Janela titulo="Configurações">
      <div className="configuracoes-grupos">
        <section className="configuracoes-grupo" aria-label="Som">
          <h3>
            <IconeDePixel nome="som" /> Som
          </h3>
          <Interruptor nome="Música" ligado={preferencias.musica} texto={preferencias.musica ? 'ligada' : 'desligada'} aoMudar={() => acoes.alternarPreferencia('musica')} />
          <Volume nome="Volume da música" valor={preferencias.volumeMusica ?? 100} desativado={!preferencias.musica || preferencias.mudo} aoMudar={(valor) => acoes.definirVolume('volumeMusica', valor)} />
          <Interruptor nome="Som" ligado={preferencias.som} aoMudar={() => acoes.alternarPreferencia('som')} />
          <Volume nome="Volume dos efeitos" valor={preferencias.volumeSom ?? 100} desativado={!preferencias.som || preferencias.mudo} aoMudar={(valor) => acoes.definirVolume('volumeSom', valor)} />
          <Interruptor nome="Mudo" ligado={preferencias.mudo} texto={preferencias.mudo ? 'sim' : 'não'} aoMudar={() => acoes.alternarPreferencia('mudo')} />
        </section>

        <section className="configuracoes-grupo" aria-label="Tela">
          <h3>
            <IconeDePixel nome="tela" /> Tela
          </h3>
          <Interruptor nome="Tema" ligado={preferencias.tema === 'escuro'} texto={preferencias.tema} aoMudar={() => acoes.alternarPreferencia('tema')} />
          {/* Ajustes de 14/10: liga e desliga a tela cheia dos botões principais; desligar também sai dela agora */}
          {telaCheiaSuportada() && (
            <Interruptor
              nome="Tela cheia"
              ligado={preferencias.telaCheia}
              texto={preferencias.telaCheia ? 'ligada' : 'desligada'}
              aoMudar={() => {
                if (preferencias.telaCheia) sairDaTelaCheia()
                else pedirTelaCheia(true)
                acoes.alternarPreferencia('telaCheia')
              }}
            />
          )}
          {/* 20/10: o moinho, a fumaça, a água, a lava e a neve do Reino e do Mapa */}
          <Interruptor nome="Animações do cenário" ligado={preferencias.animacoesDoCenario} texto={preferencias.animacoesDoCenario ? 'ligadas' : 'desligadas'} aoMudar={() => acoes.alternarPreferencia('animacoesDoCenario')} />
          {reduzirMovimento && preferencias.animacoesDoCenario && <p className="dica-das-configuracoes">O computador pede menos movimento: o cenário fica parado.</p>}
        </section>

        <section className="configuracoes-grupo" aria-label="Jogo">
          <h3>
            <IconeDePixel nome="jogo" /> Jogo
          </h3>
          {/* Parte 57: a Qualidade (Parte 14: o modo leve, menos partículas e desenho só perto da câmera) */}
          <Escolha nome="Qualidade" opcoes={opcoesDeQualidade} valor={preferencias.modoLeve} aoEscolher={(valor) => acoes.escolherPreferencia('modoLeve', valor)} />
          {/* Parte 59: a distância da câmera */}
          <Escolha nome="Câmera" opcoes={opcoesDaCamera} valor={preferencias.camera ?? 'normal'} aoEscolher={(valor) => acoes.escolherPreferencia('camera', valor)} />
          {/* Parte 15: só a equipe (dono e ADM). O modo dev é um teste: nada dele vai para a nuvem nem para o ranking */}
          {!naPartida && tipoJogador === 'conta' && ehDaEquipe(conta?.papel) && (
            <>
              <Interruptor nome="Modo dev" ligado={Boolean(estado.modoDev)} aoMudar={() => acoes.escolherModo(!estado.modoDev)} />
              {estado.modoDev && (
                <Botao
                  onClick={() => {
                    acoes.fecharJanela()
                    acoes.irPara('administracao')
                  }}
                >
                  Abrir a Administração
                </Botao>
              )}
              <p className="dica-das-configuracoes">
                {estado.modoDev
                  ? 'Ligado: ferramentas de dev e a Administração. O que você fizer agora é um teste e some ao desligar.'
                  : 'Desligado: você joga como qualquer jogador e aparece no ranking.'}
              </p>
            </>
          )}
        </section>

        <section className="configuracoes-grupo" aria-label="Conta">
          <h3>
            <IconeDePixel nome="conta" /> Conta
          </h3>
          {/* Na partida, sem opções de conta: não há atalho para sair dela */}
          {naPartida && <p>As opções de conta não aparecem durante a partida.</p>}
          {!naPartida && tipoJogador === 'nenhum' && <p>Você ainda não entrou no jogo.</p>}
          {!naPartida && tipoJogador === 'convidado' && (
            <>
              <p>Jogando como convidado. O progresso fica salvo só neste navegador.</p>
              <div className="linha">
                <Botao onClick={() => acoes.irPara('criarConta')}>Criar conta</Botao>
                <Botao onClick={acoes.sair}>Sair do jogo</Botao>
              </div>
            </>
          )}
          {!naPartida && tipoJogador === 'conta' && (
            <>
              <p>
                Conta: <strong>{conta?.apelido ?? 'de teste'}</strong>
                {ehDaEquipe(conta?.papel) && <span className="marca-adm marca-adm-no-ranking">{conta?.titulo ? `ADM · ${conta.titulo}` : 'ADM'}</span>}
                {conta?.email ? ` (${conta.email})` : ''}. O progresso fica salvo na nuvem.
              </p>
              {/* Sem internet, o jogo segue e o progresso espera neste navegador (RNF09) */}
              {nuvem?.situacao === 'pendente' && <p className="mensagem-da-guilda-erro">{nuvem.mensagem}</p>}
              <Botao onClick={acoes.sair}>Sair da conta</Botao>
            </>
          )}
        </section>
      </div>

      <Botao onClick={acoes.fecharJanela}>Fechar</Botao>
    </Janela>
  )
}
