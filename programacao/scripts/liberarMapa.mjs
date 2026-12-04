// Parte 72: libera o mapa inteiro da Floresta no save real da conta do dono (Pitufo), para a apresentação. Uso:
//   npm run liberar:mapa            (avisa, espera 5 s e grava)
//   npm run liberar:mapa -- --ver   (só mostra o que mudaria, sem gravar)
// Entra com EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA do programacao/.env.local e grava pelo caminho normal do jogo: abre a
// sessão (a sessão única; se a conta estiver aberta em outro lugar, para e avisa), lê o save, junta a névoa toda
// revelada, todas as áreas e todas as regiões da Floresta (o que libera todas as paradas da Caravana) e salva com a
// versão seguinte pelo salvar_progresso. O resto do save (ouro, personagens, itens) não muda.
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'
import { mundo } from '../src/dados/balanceamento.js'
import { floresta } from '../src/dados/mundo/floresta.js'
import { mapaDoBioma } from '../src/regras/mapaDaPartida.js'
import { codificarNevoa, juntarNevoas, decodificarNevoa } from '../src/regras/mundo.js'
import { paradaLiberada } from '../src/regras/caravana.js'

const soVer = process.argv.includes('--ver')
const env = loadEnv('development', process.cwd(), '')
const url = env.VITE_SUPABASE_URL
const chave = env.VITE_SUPABASE_PUBLISHABLE_KEY
const email = env.EQUIPE_DONO_EMAIL ?? env.TESTE_CONTA_A_EMAIL
const senha = env.EQUIPE_DONO_SENHA ?? env.TESTE_CONTA_A_SENHA
if (!url || !chave || !email || !senha) {
  console.log('Faltam no programacao/.env.local: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA.')
  process.exit(1)
}

// O mapa inteiro, pelas regras do jogo (a mesma grade da névoa e do rastro que a partida usa)
const bioma = 'floresta'
const mapa = mapaDoBioma(bioma)
const grade = (celula) => Math.ceil(mapa.tamanho.largura / celula) * Math.ceil(mapa.tamanho.altura / celula)
const tudo = (celula) => codificarNevoa(new Uint8Array(grade(celula)).fill(1))
const todasAsAreas = (mapa.areas ?? []).map((area) => area.id)
const todasAsRegioes = (mapa.regioes ?? []).map((regiao) => regiao.id)

if (!soVer) {
  console.log('Atenção: a conta do dono não pode estar aberta em outro lugar (a sessão única). Feche o jogo no navegador.')
  console.log('Gravando em 5 s (Ctrl+C para cancelar)...')
  await new Promise((pronto) => setTimeout(pronto, 5000))
}

const cliente = createClient(url, chave, { auth: { persistSession: false } })
const entrou = await cliente.auth.signInWithPassword({ email, password: senha })
if (entrou.error) {
  console.log(`Não entrou: ${entrou.error.message}`)
  process.exit(1)
}
const sessao = randomUUID()
let abriu = false
try {
  if (!soVer) {
    const aberta = await cliente.rpc('abrir_sessao', { p_sessao: sessao })
    if (aberta.error) throw new Error(`abrir a sessão: ${aberta.error.message}`)
    if (aberta.data !== 'ok') throw new Error(aberta.data === 'em_uso' ? 'a conta está aberta em outro lugar (sessão em uso). Saia do jogo no navegador e espere 3 minutos.' : `sessão: ${aberta.data}`)
    abriu = true
  }
  const lido = await cliente.from('saves').select('versao, formato, progresso').maybeSingle()
  if (lido.error) throw new Error(`ler o save: ${lido.error.message}`)
  if (!lido.data) throw new Error('a conta ainda não tem save no banco (jogue uma vez antes)')
  const { versao, formato, progresso } = lido.data
  const antes = progresso.mapasDescobertos?.[bioma] ?? { nevoa: '', areas: [] }
  const mesmoMapa = (antes.mapa ?? null) === (mapa.versaoDoMapa ?? null)
  const totalDaNevoa = grade(mundo.minimapa.celula)
  const novo = {
    ...progresso,
    mapasDescobertos: {
      ...progresso.mapasDescobertos,
      [bioma]: {
        ...antes,
        ...(mapa.versaoDoMapa ? { mapa: mapa.versaoDoMapa } : {}),
        nevoa: juntarNevoas(mesmoMapa ? antes.nevoa : '', tudo(mundo.minimapa.celula), totalDaNevoa),
        // o rastro (o caminho já feito) fica como estava: é o que o grupo andou de verdade
        ...(mesmoMapa && antes.rastro ? { rastro: antes.rastro } : {}),
        areas: [...new Set([...(antes.areas ?? []), ...todasAsAreas])],
      },
    },
    regioesDescobertas: {
      ...progresso.regioesDescobertas,
      [bioma]: [...new Set([...(progresso.regioesDescobertas?.[bioma] ?? []), ...todasAsRegioes])],
    },
  }
  const reveladas = (texto, total) => decodificarNevoa(texto, total).reduce((s, b) => s + b, 0)
  const paradas = floresta.caravana.filter((parada) => paradaLiberada(parada, novo.regioesDescobertas[bioma])).length
  console.log(`Névoa: ${reveladas(mesmoMapa ? antes.nevoa : '', totalDaNevoa)} -> ${reveladas(novo.mapasDescobertos[bioma].nevoa, totalDaNevoa)} de ${totalDaNevoa} células`)
  console.log(`Áreas: ${(antes.areas ?? []).length} -> ${novo.mapasDescobertos[bioma].areas.length}; regiões: ${(progresso.regioesDescobertas?.[bioma] ?? []).length} -> ${novo.regioesDescobertas[bioma].length}`)
  console.log(`Paradas da Caravana liberadas: ${paradas} de ${floresta.caravana.length}; ouro (não muda): ${progresso.ouro}`)
  if (soVer) {
    console.log('Só vendo (--ver): nada foi gravado.')
  } else {
    const salvo = await cliente.rpc('salvar_progresso', { p_sessao: sessao, p_versao: versao + 1, p_formato: formato, p_progresso: novo })
    if (salvo.error) throw new Error(`salvar: ${salvo.error.message}`)
    if (salvo.data?.aceito !== true) throw new Error(`o banco recusou (motivo: ${salvo.data?.motivo})`)
    console.log(`Gravado: versão ${versao} -> ${salvo.data.versao}. Agora, no site: entre com a conta (se já estava aberta no navegador, saia e entre de novo).`)
  }
} catch (erro) {
  console.log(`Parou: ${erro.message}`)
  process.exitCode = 1
} finally {
  if (abriu) await cliente.rpc('fechar_sessao', { p_sessao: sessao })
  await cliente.auth.signOut()
}
