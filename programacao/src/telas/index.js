import { lazy } from 'react'
import ConfirmeEmail from './acesso/ConfirmeEmail.jsx'
import CriarConta from './acesso/CriarConta.jsx'
import EscolherApelido from './acesso/EscolherApelido.jsx'
import EscolherModo from './acesso/EscolherModo.jsx'
import Administracao from './administracao/PortaDaAdministracao.jsx'
import EsqueciSenha from './acesso/EsqueciSenha.jsx'
import Login from './acesso/Login.jsx'
import NarrativaInicial from './acesso/NarrativaInicial.jsx'
import NovaSenha from './acesso/NovaSenha.jsx'
import SelecaoClasse from './acesso/SelecaoClasse.jsx'
import TelaInicial from './acesso/TelaInicial.jsx'
import CutsceneDerrota from './partida/CutsceneDerrota.jsx'
import Mapa from './partida/Mapa.jsx'
import Partida from './partida/Partida.jsx'
import PontoPartida from './partida/PontoPartida.jsx'
import TipoDePartida from './partida/TipoDePartida.jsx'
import Preparacao from './partida/Preparacao.jsx'
import Resumo from './partida/Resumo.jsx'
import ArvoresHabilidades from './reino/ArvoresHabilidades.jsx'
import Forja from './reino/Forja.jsx'
import Guilda from './reino/Guilda.jsx'
import Mercado from './reino/Mercado.jsx'
import Mochila from './reino/Mochila.jsx'
import Reino from './reino/Reino.jsx'
// Parte 35 (desempenho): as telas que ninguém precisa ao abrir o jogo vêm em arquivos à parte, baixados só quando a
// tela abre (a App mostra a moldura vazia por um instante). A Administração já era assim (PortaDaAdministracao).
// Os testes das telas usam os componentes diretos (telas.test.jsx).
export const telasCarregadasAParte = {
  fazenda: () => import('./partida/Minijogo.jsx'),
  mina: () => import('./partida/Minijogo.jsx'),
  lago: () => import('./partida/Minijogo.jsx'),
  duelo: () => import('./partida/Duelo.jsx'),
  justa: () => import('./partida/Justa.jsx'),
  salaEmRede: () => import('./partida/SalaEmRede.jsx'),
  partidaOnline: () => import('./partida/SalaEmRede.jsx'),
  passeioEmRede: () => import('./partida/PasseioEmRede.jsx'),
  salaoGloria: () => import('./reino/SalaoGloria.jsx'),
}
const Minijogo = lazy(telasCarregadasAParte.fazenda)
const Duelo = lazy(telasCarregadasAParte.duelo)
const Justa = lazy(telasCarregadasAParte.justa)
const SalaEmRede = lazy(telasCarregadasAParte.salaEmRede)
const PartidaOnline = lazy(telasCarregadasAParte.partidaOnline)
const PasseioEmRede = lazy(telasCarregadasAParte.passeioEmRede)
const SalaoGloria = lazy(telasCarregadasAParte.salaoGloria)

// Qual componente desenhar para cada tela de dados/telas.js
export const componentesDasTelas = {
  telaInicial: TelaInicial,
  login: Login,
  criarConta: CriarConta,
  confirmeEmail: ConfirmeEmail,
  esqueciSenha: EsqueciSenha,
  novaSenha: NovaSenha,
  escolherApelido: EscolherApelido,
  escolherModo: EscolherModo,
  narrativaInicial: NarrativaInicial,
  selecaoClasse: SelecaoClasse,

  reino: Reino,
  guilda: Guilda,
  mercado: Mercado,
  forja: Forja,
  mochila: Mochila,
  arvores: ArvoresHabilidades,
  salaoGloria: SalaoGloria,
  administracao: Administracao,

  mapa: Mapa,
  fazenda: Minijogo,
  mina: Minijogo,
  lago: Minijogo,
  duelo: Duelo,
  justa: Justa,
  salaEmRede: SalaEmRede,
  partidaOnline: PartidaOnline,
  passeioEmRede: PasseioEmRede,
  tipoDePartida: TipoDePartida,
  pontoPartida: PontoPartida,
  preparacao: Preparacao,
  partida: Partida,
  cutsceneDerrota: CutsceneDerrota,
  resumo: Resumo,
}
