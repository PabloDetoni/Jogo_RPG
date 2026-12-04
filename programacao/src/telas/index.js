import { lazy } from 'react'
import ConfirmeEmail from './acesso/ConfirmeEmail.jsx'
import CriarConta from './acesso/CriarConta.jsx'
import EsqueciSenha from './acesso/EsqueciSenha.jsx'
import Login from './acesso/Login.jsx'
import NovaSenha from './acesso/NovaSenha.jsx'
import EscolherApelido from './acesso/EscolherApelido.jsx'
import EscolherModo from './acesso/EscolherModo.jsx'
import Administracao from './administracao/PortaDaAdministracao.jsx'
import NarrativaInicial from './acesso/NarrativaInicial.jsx'
import SelecaoClasse from './acesso/SelecaoClasse.jsx'
import TelaInicial from './acesso/TelaInicial.jsx'
import Mapa from './partida/Mapa.jsx'
import Partida from './partida/Partida.jsx'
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
  partidaOnline: () => import('./partida/PartidaOnline.jsx'),
  salaoGloria: () => import('./reino/SalaoGloria.jsx'),
  // Parte 69 (mais leve): os lugares do Reino, a conta, a preparação e o fim da partida também vêm à parte (o Zod das
  // telas de conta é carregado só ao enviar o formulário: conta/validarFormulario.js); logo depois da primeira tela, o jogo baixa todas em segundo plano (preCarregarTelas), e a troca de tela
  // continua sem espera
  guilda: () => import('./reino/Guilda.jsx'),
  mercado: () => import('./reino/Mercado.jsx'),
  forja: () => import('./reino/Forja.jsx'),
  mochila: () => import('./reino/Mochila.jsx'),
  arvores: () => import('./reino/ArvoresHabilidades.jsx'),
  minhaConta: () => import('./conta/MinhaConta.jsx'),
  tipoDePartida: () => import('./partida/TipoDePartida.jsx'),
  pontoPartida: () => import('./partida/PontoPartida.jsx'),
  preparacao: () => import('./partida/Preparacao.jsx'),
  cutsceneDerrota: () => import('./partida/CutsceneDerrota.jsx'),
  resumo: () => import('./partida/Resumo.jsx'),
}

// Baixa todas as telas à parte em segundo plano (chamado pela App logo depois da primeira tela)
export function preCarregarTelas() {
  for (const carregar of new Set(Object.values(telasCarregadasAParte))) carregar().catch(() => {})
}

const Guilda = lazy(telasCarregadasAParte.guilda)
const Mercado = lazy(telasCarregadasAParte.mercado)
const Forja = lazy(telasCarregadasAParte.forja)
const Mochila = lazy(telasCarregadasAParte.mochila)
const ArvoresHabilidades = lazy(telasCarregadasAParte.arvores)
const MinhaConta = lazy(telasCarregadasAParte.minhaConta)
const TipoDePartida = lazy(telasCarregadasAParte.tipoDePartida)
const PontoPartida = lazy(telasCarregadasAParte.pontoPartida)
const Preparacao = lazy(telasCarregadasAParte.preparacao)
const CutsceneDerrota = lazy(telasCarregadasAParte.cutsceneDerrota)
const Resumo = lazy(telasCarregadasAParte.resumo)
const Minijogo = lazy(telasCarregadasAParte.fazenda)
const Duelo = lazy(telasCarregadasAParte.duelo)
const Justa = lazy(telasCarregadasAParte.justa)
const PartidaOnline = lazy(telasCarregadasAParte.partidaOnline)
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
  minhaConta: MinhaConta,
  administracao: Administracao,

  mapa: Mapa,
  fazenda: Minijogo,
  mina: Minijogo,
  lago: Minijogo,
  duelo: Duelo,
  justa: Justa,
  partidaOnline: PartidaOnline,
  tipoDePartida: TipoDePartida,
  pontoPartida: PontoPartida,
  preparacao: Preparacao,
  partida: Partida,
  cutsceneDerrota: CutsceneDerrota,
  resumo: Resumo,
}
