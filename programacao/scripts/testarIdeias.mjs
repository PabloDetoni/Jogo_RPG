// Roteiro do Banco de Ideias e do Ateliê em página própria (Parte 38). Uso: npm run testar:ideias
// 1. No npm run dev, com os dados de EXEMPLO (sem o SQL 010 no banco): o convidado "vira equipe" (só a tela, pelo painel
//    DEV), entra como dev, abre a aba Ideias e: cria uma ideia de chefe com um ataque, comenta, muda o estado, manda uma
//    imagem e um som de referência, abre o Ateliê em tela inteira (Parte 43: /dev/atelie/<id>), salva lá um desenho a partir da
//    base do urso, confere a miniatura e o filtro da lista e "Manda para criações" (a Criação vem preenchida).
// 2. Se o SQL 010 já rodou: o mesmo caminho pelas funções do banco, com uma conta da equipe do .env.local
//    (EQUIPE_UENER_* ou EQUIPE_LUCAS_*), e no fim apaga a ideia que o teste criou.
// Prints em testes-do-navegador/ideias/.
import { createClient } from '@supabase/supabase-js'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { loadEnv } from 'vite'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'
import { criarPng } from './imagens.mjs'

const env = loadEnv('development', process.cwd(), '')
const PASTA = resolve('testes-do-navegador', 'ideias')
mkdirSync(PASTA, { recursive: true })
const vite = await ligarVite(5250)
const navegador = await abrirNavegador('ideias', PASTA)
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})

// Os arquivos de referência do teste: uma imagem pequena e um som curto (um WAV de silêncio)
const imagem = join(PASTA, 'referencia.png')
writeFileSync(imagem, criarPng(16, 16, (x, y) => ((x + y) % 2 ? [200, 60, 60, 255] : [40, 40, 50, 255])))
const som = join(PASTA, 'referencia.wav')
{
  const amostras = 8000
  const wav = Buffer.alloc(44 + amostras)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + amostras, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(8000, 24)
  wav.writeUInt32LE(8000, 28)
  wav.writeUInt16LE(1, 32)
  wav.writeUInt16LE(8, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(amostras, 40)
  wav.fill(128, 44)
  writeFileSync(som, wav)
}
const baseDoUrso = resolve('public', 'bases-do-atelie', 'base-urso.atelie.json')

// Põe um arquivo num <input type=file> (como escolher no computador)
async function escolherArquivo(aba, seletor, caminho) {
  const { root } = await aba.cdp.enviar('DOM.getDocument', { depth: -1, pierce: true })
  const { nodeId } = await aba.cdp.enviar('DOM.querySelector', { nodeId: root.nodeId, selector: seletor })
  if (!nodeId) throw new Error(`não achei ${seletor}`)
  await aba.cdp.enviar('DOM.setFileInputFiles', { nodeId, files: [caminho] })
}
const digitarEm = (aba, seletor, valor) =>
  aba.avaliar(`(() => {
    const campo = document.querySelector(${JSON.stringify(seletor)})
    const proto = campo instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(campo, ${JSON.stringify(valor)})
    campo.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
const escolherNoSelect = (aba, seletor, valor) =>
  aba.avaliar(`(() => { const s = document.querySelector(${JSON.stringify(seletor)}); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, ${JSON.stringify(valor)}); s.dispatchEvent(new Event('change', { bubbles: true })); return true })()`)
const texto = (aba) => aba.avaliar('document.body.innerText')

try {
  console.log('1. No dev, com os dados de EXEMPLO')
  const aba = await navegador.novaAba('dev')
  await aba.abrir(vite.site)
  await aba.avaliar(`localStorage.removeItem('jogo-rpg:ideias-de-exemplo')`)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial', 15000)
  await aba.clicar('Continuar')
  await pausa(300)
  await aba.clicar('Guerreiro')
  await aba.clicar('Escolher Guerreiro')
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
  await aba.clicar('Virar equipe (só a tela)')
  await aba.esperarTela('Como entrar', 8000).catch(() => {})
  await aba.clicar('Entrar como dev', false)
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
  await aba.clicar('⚙ Administração', false)
  await aba.esperar(`[...document.querySelectorAll('[role=tab]')].some((b) => b.textContent === 'Ideias')`, 'a aba Ideias', 15000)
  await aba.avaliar(`[...document.querySelectorAll('[role=tab]')].find((b) => b.textContent === 'Ideias').click()`)
  await aba.esperar(`document.body.innerText.includes('Nova ideia') && !!document.querySelector('.painel-vazio, .ideias-lista, .painel-falta-sql')`, 'a lista', 8000)
  await aba.esperar(`document.body.innerText.includes('EXEMPLO')`, 'a faixa EXEMPLO', 4000).catch(() => {})
  conferir('sem o SQL 010, no dev, a aba Ideias mostra a faixa EXEMPLO', (await texto(aba)).includes('EXEMPLO'))
  await aba.clicar('＋ Nova ideia')
  await pausa(300)
  await escolherNoSelect(aba, '.ideia-campos select', 'chefe')
  await digitarEm(aba, '.ideia-campos input[type=text]', 'A Árvore Raivosa')
  await digitarEm(aba, '.ideia-descricao textarea', 'Uma grande árvore que vira monstro; ataca com raízes que saem do chão em linha.')
  await aba.clicar('＋ Ataque')
  await pausa(200)
  await digitarEm(aba, '.ideia-ataques input[placeholder=Nome]', 'Raízes em linha')
  await digitarEm(aba, '.ideia-ataques input[placeholder=Dano]', '40')
  await aba.clicar('Criar a ideia')
  await aba.esperar(`!!document.querySelector('[data-ideia-aberta]') && document.querySelector('[data-ideia-aberta]').dataset.ideiaAberta !== 'nova'`, 'a ideia criada', 8000)
  const id = Number(await aba.avaliar(`document.querySelector('[data-ideia-aberta]').dataset.ideiaAberta`))
  const ficha = await texto(aba)
  conferir('a ideia foi criada com o tipo, o autor e o estado "Ideia"; o ataque ficou guardado', id > 0 && ficha.includes('Chefe') && ficha.includes('Você (exemplo)') && ficha.includes('Ideia') && (await aba.avaliar(`document.querySelector('.ideia-ataques input[placeholder=Nome]')?.value`)) === 'Raízes em linha', { id })
  await digitarEm(aba, '.ideia-ficha textarea[aria-label=Comentário]', 'Gostei! As raízes podem avisar no chão antes.')
  await aba.clicar('Comentar')
  await aba.esperar(`document.body.innerText.includes('As raízes podem avisar')`, 'o comentário', 6000)
  await aba.clicar('Em produção')
  await aba.esperar(`document.querySelector('.ideia-estados [aria-pressed=true]')?.textContent === 'Em produção'`, 'o estado novo', 6000)
  const hist = await texto(aba)
  conferir('o comentário aparece e o estado muda; o histórico guarda os dois', hist.includes('As raízes podem avisar') && hist.includes('mudou o estado: ideia → producao') && hist.includes('comentou'))
  await escolherArquivo(aba, '[data-campo=imagem-da-ideia]', imagem)
  await aba.esperar(`document.querySelectorAll('.ideia-arquivos img').length >= 1`, 'a imagem', 8000)
  await escolherArquivo(aba, '[data-campo=som-da-ideia]', som)
  await aba.esperar(`document.querySelectorAll('.ideia-arquivos audio').length >= 1`, 'o som', 8000)
  conferir('a imagem e o som de referência ficam na ideia', true)
  await aba.print('01-ficha-da-ideia')

  console.log('2. O Ateliê em tela inteira (Parte 43: a rota /dev/atelie/<ideia>, na mesma aba)')
  conferir('a ficha da ideia tem endereço próprio (/dev/ideias/<id>)', (await aba.avaliar('location.pathname')) === `/dev/ideias/${id}`, await aba.avaliar('location.pathname'))
  await aba.clicar('Abrir no Ateliê')
  await aba.esperar(`location.pathname === '/dev/atelie/${id}' && !!document.querySelector('.atelie-barra')`, 'a página do Ateliê', 15000)
  const barra = await aba.avaliar(`document.querySelector('.atelie-barra').innerText`)
  conferir('"Abrir no Ateliê" muda a página (mesma aba): o Ateliê da ideia em tela inteira, com as bases, o "Salvar o desenho na ideia" e os dois Voltar', barra.includes('A Árvore Raivosa') && barra.includes('Baixar a base') && barra.includes('Salvar o desenho na ideia') && barra.includes('Voltar para a Administração') && barra.includes('Voltar ao jogo') && (await aba.avaliar(`!!document.querySelector('iframe.atelie-moldura')`)), barra.slice(0, 200))
  const ocupa = await aba.avaliar(`(() => { const r = document.querySelector('.atelie-pagina').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1 })()`)
  conferir('o Ateliê ocupa a página toda', ocupa)
  await escolherNoSelect(aba, '.atelie-barra select', 'urso')
  const linkDaBase = await aba.avaliar(`document.querySelector('.atelie-barra a[download]').getAttribute('href')`)
  const baseBaixa = await aba.avaliar(`fetch(${JSON.stringify(linkDaBase)}).then((r) => r.json()).then((j) => j.document.width)`)
  conferir('a base do urso está no jogo para baixar (32 × 32)', linkDaBase.endsWith('base-urso.atelie.json') && baseBaixa === 32, linkDaBase)
  await escolherArquivo(aba, '[data-campo=desenho-da-ideia]', baseDoUrso)
  await aba.esperar(`document.querySelector('.atelie-bom')`, 'o desenho salvo', 8000)
  await aba.print('02-atelie-em-tela-inteira')
  // o Voltar do navegador volta para a ficha da ideia
  await aba.avaliar('history.back()')
  await aba.esperar(`location.pathname === '/dev/ideias/${id}' && !!document.querySelector('[data-ideia-aberta]')`, 'a ficha de volta', 8000)
  conferir('o Voltar do navegador volta do Ateliê para a ficha da ideia', true)
  // numa aba nova, sem ser da equipe, o endereço do Ateliê não abre: "Página não permitida" e volta para o jogo
  const estranha = await navegador.novaAba('estranha')
  await estranha.cdp.enviar('Page.navigate', { url: `${vite.site}dev/atelie/${id}` })
  await estranha.esperar(`document.body.innerText.includes('Página não permitida')`, 'o aviso', 8000)
  await estranha.esperar(`location.pathname === '/'`, 'a volta para o jogo', 6000)
  conferir('sem ser da equipe, /dev/atelie/<id> mostra "Página não permitida" e volta para o jogo', !(await estranha.avaliar(`!!document.querySelector('.atelie-barra')`)))
  await estranha.fechar()

  console.log('3. A lista, o filtro, a miniatura e "Mandar para criações"')
  await aba.clicar('← Voltar à lista')
  await aba.esperar(`document.querySelectorAll('.ideia-cartao').length >= 1`, 'a lista', 8000)
  const cartao = await aba.avaliar(`(() => { const c = document.querySelector('.ideia-cartao'); return { texto: c.innerText, miniatura: !!c.querySelector('img.ideia-miniatura') } })()`)
  conferir('na lista, a ideia aparece com a miniatura do desenho, o tipo e o estado', cartao.miniatura && cartao.texto.includes('A Árvore Raivosa') && cartao.texto.includes('Em produção'), cartao)
  await escolherNoSelect(aba, '.ideias-filtro label:nth-child(1) select', 'item')
  await pausa(500)
  conferir('o filtro por tipo (Item) esconde a ideia do chefe', (await aba.avaliar(`document.querySelectorAll('.ideia-cartao').length`)) === 0)
  await escolherNoSelect(aba, '.ideias-filtro label:nth-child(1) select', 'chefe')
  await pausa(500)
  await aba.avaliar(`document.querySelector('.ideia-cartao').click()`)
  await aba.esperar(`!!document.querySelector('.ideia-desenhos img')`, 'o desenho na ficha', 8000)
  await aba.clicar('Aprovada')
  await aba.esperar(`document.body.innerText.includes('Mandar para criações')`, 'o botão de mandar', 6000)
  await aba.clicar('Mandar para criações', false)
  await aba.esperar(`document.querySelector('[role=tab][aria-selected=true]')?.textContent === 'Criação'`, 'a aba Criação', 6000)
  const criacao = await aba.avaliar(`({ nome: document.querySelector('.administracao-criacao-formulario input[type=text]')?.value, tipo: document.querySelector('.administracao-criacao-formulario select')?.value })`)
  conferir('"Mandar para criações" abre a Criação preenchida (o tipo mob e o nome da ideia)', criacao.nome === 'A Árvore Raivosa' && criacao.tipo === 'mob', criacao)
  await aba.print('03-criacao-preenchida')

  console.log('4. No banco (só se o SQL 010 já rodou)')
  const url = env.VITE_SUPABASE_URL
  const chave = env.VITE_SUPABASE_PUBLISHABLE_KEY
  const conta = env.EQUIPE_UENER_EMAIL ? { email: env.EQUIPE_UENER_EMAIL, senha: env.EQUIPE_UENER_SENHA } : env.EQUIPE_LUCAS_EMAIL ? { email: env.EQUIPE_LUCAS_EMAIL, senha: env.EQUIPE_LUCAS_SENHA } : null
  if (!url || !chave || !conta) console.log('  (sem o Supabase ou sem uma conta da equipe no .env.local: pulei o banco)')
  else {
    const cliente = createClient(url, chave, { auth: { persistSession: false } })
    const teste = await cliente.rpc('adm_ideias', { p_tipo: null, p_autor: null, p_estado: null })
    if (/does not exist|Could not find the function|PGRST202/i.test(`${teste.error?.message} ${teste.error?.code}`)) console.log('  (o SQL 010 ainda não rodou: o banco fica para depois)')
    else {
      conferir('sem login, o banco recusa as ideias', Boolean(teste.error) || teste.data?.ok === false)
      const { error } = await cliente.auth.signInWithPassword({ email: conta.email, password: conta.senha })
      if (error) console.log(`  (não consegui entrar com a conta da equipe: ${error.message})`)
      else {
        const criada = await cliente.rpc('adm_ideia_salvar', { p_id: null, p_dados: { tipo: 'mob', titulo: '[teste] Cogumelo do roteiro', descricao: 'teste', ataques: [] } })
        const idNoBanco = criada.data?.id
        conferir('a equipe cria uma ideia no banco', Boolean(idNoBanco), criada.error?.message ?? criada.data)
        const urso = JSON.parse(readFileSync(baseDoUrso, 'utf8'))
        const desenho = await cliente.rpc('adm_ideia_desenho', { p_id: idNoBanco, p_nome: 'esboço do teste', p_base: 'urso', p_atelie: urso, p_png: null })
        const aberta = await cliente.rpc('adm_ideia', { p_id: idNoBanco })
        conferir('o desenho fica na ideia, que vira "Esboço", e o histórico guarda tudo', desenho.data?.ok && aberta.data?.ideia?.estado === 'esboco' && aberta.data?.historico?.length >= 2, aberta.error?.message ?? aberta.data?.ideia?.estado)
        const apagou = await cliente.rpc('adm_ideia_apagar', { p_id: idNoBanco })
        conferir('no fim, o teste apaga a ideia que criou', apagou.data?.ok === true, apagou.error?.message ?? apagou.data)
        await cliente.auth.signOut()
      }
    }
  }
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
} finally {
  parar()
  await navegador.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em testes-do-navegador/ideias`)
process.exit(estado.falhas ? 1 : 0)
