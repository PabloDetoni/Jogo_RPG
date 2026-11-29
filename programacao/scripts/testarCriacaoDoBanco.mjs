// Roteiro da Parte 21 com o banco de verdade (depois do SQL 008): o dono cria um mob com uma imagem enviada ao
// armazenamento, aprova, e o jogo (npm run dev, como convidado) o lê do banco pelas criacoes_aprovadas e o põe na
// Floresta com o desenho. No fim, a criação é recusada (sai do jogo de todos) e a imagem é apagada.
// Uso: npm run testar:criacoes:banco. Precisa no programacao/.env.local: EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA.
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const env = loadEnv('development', process.cwd(), '')
const MOTIVO = 'teste automático (npm run testar:criacoes:banco)'
if (!env.EQUIPE_DONO_EMAIL || !env.EQUIPE_DONO_SENHA) {
  console.log('Faltam no programacao/.env.local: EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA.')
  process.exit(1)
}
const novoCliente = () => createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
const doDono = novoCliente()
const anonimo = novoCliente()
const CENA = `window.__jogoDaPartida.scene.getScene('arena')`

let navegador = null
let vite = null
let idDaCriacao = null
let caminhoDaImagem = null
const { conferir, estado, parar } = criarConferencias(async () => {
  await limpar()
  process.exit(1)
})

async function limpar() {
  if (idDaCriacao) await doDono.rpc('adm_decidir', { p_id: idDaCriacao, p_situacao: 'recusada', p_comentario: MOTIVO })
  if (caminhoDaImagem) await doDono.storage.from('administracao').remove([caminhoDaImagem])
  await navegador?.fechar()
  await vite?.fechar()
}

try {
  console.log('1. O dono cria e aprova um mob com imagem')
  const entrou = await doDono.auth.signInWithPassword({ email: env.EQUIPE_DONO_EMAIL, password: env.EQUIPE_DONO_SENHA })
  conferir('o dono entra', !entrou.error, entrou.error?.message)
  caminhoDaImagem = `imagens/${Date.now()}-teste-automatico.png`
  const enviada = await doDono.storage.from('administracao').upload(caminhoDaImagem, readFileSync('src/assets/arte/herois/heroi-mago.png'), { contentType: 'image/png' })
  conferir('a imagem vai para o armazenamento', !enviada.error, enviada.error?.message)
  const campos = { corpo: 'quadrupede', comportamento: 'lobo', vida: '400', dano: '10', velocidade: '120', xp: '5', ouro: '2', regiao: 'facil', quantidade: '1' }
  const criada = await doDono.rpc('adm_criar', { p_tipo: 'mob', p_nome: 'Lobo de teste (automático)', p_descricao: MOTIVO, p_campos: campos, p_efeito: null, p_precisa_programacao: false, p_imagem: caminhoDaImagem, p_som: null, p_desenho: null })
  idDaCriacao = criada.data?.id ?? null
  conferir('o mob é criado (vai para as Pendências)', Boolean(idDaCriacao), criada.error?.message)
  const decidida = await doDono.rpc('adm_decidir', { p_id: idDaCriacao, p_situacao: 'aprovada', p_comentario: MOTIVO })
  conferir('o dono aprova', !decidida.error, decidida.error?.message)
  const aprovadas = (await anonimo.rpc('criacoes_aprovadas')).data ?? []
  conferir('sem login, a lista das aprovadas traz o mob (SQL 008)', aprovadas.some((c) => c.id === idDaCriacao && c.tipo === 'mob'), aprovadas.map((c) => `${c.id}:${c.tipo}`))

  console.log('2. O jogo lê do banco e o mob nasce com o desenho')
  vite = await ligarVite(5208)
  navegador = await abrirNavegador('criacoes-banco', 'testes-do-navegador/criacoes-banco')
  const aba = await navegador.novaAba('aba1')
  await aba.abrir(vite.site)
  await aba.avaliar(`(localStorage.removeItem('criacoesDeTeste'), true)`)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial')
  await aba.clicar('Continuar')
  await pausa(300)
  await aba.clicar('Arqueiro')
  await aba.clicar('Escolher Arqueiro')
  await aba.esperarTela('Reino')
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 30000)
  await pausa(1500)
  const tipo = `criado${idDaCriacao}`
  const mob = await aba.avaliar(`(() => { const c = ${CENA}; const m = c.inimigos.find((i) => i.tipo === '${tipo}'); if (!m) return null; c.invencivel = true; c.lider.colocarEm(m.x + 160, m.y); c.cameras.main.centerOn(m.x, m.y); return { regiao: m.regiao, quadrado: m.quadrado.visible, corpo: m.desenhoEmCodigo?.corpo ?? null, textura: c.textures.exists('criado:${tipo}') } })()`)
  conferir('o mob aprovado nasce na Fácil', mob?.regiao === 'facil', mob)
  conferir('com a imagem do armazenamento (sem o quadrado) e o corpo quadrúpede', mob?.textura && !mob.quadrado && mob.corpo === 'quadrupede', mob)
  await pausa(800)
  await aba.print('01-mob-do-banco')
} catch (erro) {
  conferir(`o roteiro chegou ao fim (${erro.message})`, false)
} finally {
  parar()
  await limpar()
  const depois = (await anonimo.rpc('criacoes_aprovadas')).data ?? []
  console.log(`  (limpeza: o mob ${depois.some((c) => c.id === idDaCriacao) ? 'AINDA ESTÁ' : 'saiu'} das aprovadas)`)
  console.log(`\n${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}.`)
  process.exit(estado.falhas ? 1 : 0)
}
