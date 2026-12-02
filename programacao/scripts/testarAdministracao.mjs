// Roteiro da Administração com o banco de verdade (Parte 15, depois do SQL 006). Uso: npm run testar:administracao
// Precisa no programacao/.env.local: EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA (a conta do dono), TESTE_CONTA_B_* (uma conta
// comum) e TESTE_CONTA_C_* (a conta que o roteiro corrige, suspende e desfaz). Fala com o Supabase como o jogo: só com a
// chave publicável. Tudo o que muda é desfeito no fim (o ouro volta, a suspensão é desfeita, o balanceamento volta aos
// números do código, a criação de teste é recusada, o arquivo de teste é apagado); o registro guarda tudo (ninguém apaga).
// Parte 1 (banco): a segurança (sem login e conta comum são recusados em tudo) e cada ação do dono.
// Parte 2 (navegador, com --tela): entra como o dono no jogo local, escolhe "Entrar como dev" e abre as 8 abas.
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const env = loadEnv('development', process.cwd(), '')
const URL_DO_SUPABASE = env.VITE_SUPABASE_URL
const CHAVE = env.VITE_SUPABASE_PUBLISHABLE_KEY
const dono = { email: env.EQUIPE_DONO_EMAIL, senha: env.EQUIPE_DONO_SENHA }
const comum = { email: env.TESTE_CONTA_B_EMAIL, senha: env.TESTE_CONTA_B_SENHA, apelido: 'TesteB' }
const alvo = { email: env.TESTE_CONTA_C_EMAIL, senha: env.TESTE_CONTA_C_SENHA, apelido: 'TesteC' }
if (!URL_DO_SUPABASE || !CHAVE || !dono.email || !dono.senha || !comum.email || !comum.senha || !alvo.email || !alvo.senha) {
  console.log('Faltam no programacao/.env.local: EQUIPE_DONO_EMAIL/SENHA, TESTE_CONTA_B_EMAIL/SENHA e TESTE_CONTA_C_EMAIL/SENHA.')
  process.exit(1)
}
const COM_TELA = process.argv.includes('--tela')
const { conferir, estado, parar } = criarConferencias(() => process.exit(1))
const MOTIVO = 'teste automático (npm run testar:administracao)'

const novoCliente = () => createClient(URL_DO_SUPABASE, CHAVE, { auth: { persistSession: false, autoRefreshToken: false } })
async function entrar(conta) {
  const cliente = novoCliente()
  const { error } = await cliente.auth.signInWithPassword({ email: conta.email, password: conta.senha })
  if (error) throw new Error(`não entrou (${error.message})`)
  return cliente
}
const recusado = (r) => Boolean(r.error) || r.data?.ok === false
const ouroDe = (jogador) => Number(jogador?.save?.progresso?.ouro ?? NaN)

let doDono = null
const desfazer = []
try {
  console.log('1. A segurança: sem login e conta comum não fazem nada')
  const anonimo = novoCliente()
  const doComum = await entrar(comum)
  doDono = await entrar(dono)
  for (const [nome, cliente] of [
    ['sem login', anonimo],
    ['conta comum', doComum],
  ]) {
    conferir(`${nome}: o painel é recusado`, recusado(await cliente.rpc('adm_painel')))
    // Parte 37 (SQL 009): as funções novas do painel também recusam (sem o 009, elas nem existem: também é recusa)
    conferir(`${nome}: o resumo do painel novo é recusado`, recusado(await cliente.rpc('adm_painel_resumo')))
    conferir(`${nome}: as séries do painel novo são recusadas`, recusado(await cliente.rpc('adm_painel_series', { p_periodo: '30' })))
    conferir(`${nome}: buscar jogadores é recusado`, recusado(await cliente.rpc('adm_buscar_jogadores', { p_busca: '', p_limite: 5 })))
    conferir(`${nome}: dar ADM é recusado`, recusado(await cliente.rpc('adm_definir_adm', { p_apelido: comum.apelido, p_adm: true, p_titulo: 'x' })))
    conferir(`${nome}: punir é recusado`, recusado(await cliente.rpc('adm_punir', { p_apelido: alvo.apelido, p_tipo: 'banimento', p_dias: null, p_motivo: MOTIVO })))
    conferir(`${nome}: publicar o balanceamento é recusado`, recusado(await cliente.rpc('adm_publicar_balanceamento', { p_numeros: {}, p_nota: 'x' })))
    const papeis = await cliente.from('papeis').select('*')
    conferir(`${nome}: a tabela dos papéis não se lê pela API`, Boolean(papeis.error) || (papeis.data ?? []).length === 0, papeis.error?.code)
    const registro = await cliente.from('registro_adm').select('*')
    conferir(`${nome}: o registro não se lê pela API`, Boolean(registro.error) || (registro.data ?? []).length === 0, registro.error?.code)
  }
  const meuComum = await doComum.rpc('meu_papel')
  conferir('a conta comum não tem papel', !meuComum.error && meuComum.data?.papel == null, meuComum.data)
  conferir('o balanceamento publicado se lê sem login (o jogo de todos usa)', !(await anonimo.rpc('balanceamento_atual')).error)
  conferir('as criações aprovadas se leem sem login', !(await anonimo.rpc('criacoes_aprovadas')).error)

  console.log('2. O dono e a equipe')
  const meu = await doDono.rpc('meu_papel')
  conferir('o dono é o dono, com o título Pitufo', meu.data?.papel === 'dono' && meu.data?.titulo === 'Pitufo', meu.data)
  const equipe = (await doDono.rpc('adm_equipe')).data ?? []
  const deQuem = Object.fromEntries(equipe.map((m) => [m.apelido, `${m.papel}:${m.titulo}`]))
  conferir('a equipe: Pitufo dono, Lucas ADM "Little B", Clks ADM "Linguiçaiolo"', deQuem.Pitufo === 'dono:Pitufo' && deQuem.Lucas === 'adm:Little B' && deQuem.Clks === 'adm:Linguiçaiolo', deQuem)
  conferir('ninguém tira o dono (nem ele mesmo)', recusado(await doDono.rpc('adm_definir_adm', { p_apelido: 'Pitufo', p_adm: false, p_titulo: null })))
  conferir('o dono não pune a si mesmo', recusado(await doDono.rpc('adm_punir', { p_apelido: 'Pitufo', p_tipo: 'suspensao', p_dias: 1, p_motivo: MOTIVO })))
  const titulo = await doDono.rpc('adm_definir_titulo', { p_apelido: 'Lucas', p_titulo: 'Little B' })
  conferir('o dono define o título (o mesmo de hoje, "Little B")', !recusado(titulo), titulo.error?.message)
  const longo = await doDono.rpc('adm_definir_titulo', { p_apelido: 'Lucas', p_titulo: 'x'.repeat(30) })
  conferir('título com mais de 24 letras é recusado', recusado(longo))

  console.log('3. Painel e jogadores')
  const painel = await doDono.rpc('adm_painel')
  conferir('o painel traz os números', !painel.error && painel.data?.cadastrados > 0 && Array.isArray(painel.data?.partidasPorDia), painel.error?.message ?? { cadastrados: painel.data?.cadastrados, partidas: painel.data?.partidasPorDia?.length })
  // Parte 37: o painel novo (só depois do SQL 009)
  const resumo = await doDono.rpc('adm_painel_resumo')
  if (/does not exist|Could not find the function|PGRST202/i.test(`${resumo.error?.message} ${resumo.error?.code}`)) console.log('  (o SQL 009 ainda não rodou: o painel novo fica para depois)')
  else {
    const series = await doDono.rpc('adm_painel_series', { p_periodo: '30' })
    conferir('o painel novo traz os cartões e a linha do tempo', !resumo.error && resumo.data?.cadastrados > 0 && Array.isArray(resumo.data?.linhaDoTempo), resumo.error?.message ?? resumo.data)
    conferir('as séries trazem 30 dias de partidas, os resultados e o funil', !series.error && series.data?.partidasPorDia?.length === 30 && typeof series.data?.funil?.criaram === 'number', series.error?.message ?? Object.keys(series.data ?? {}))
  }
  const busca = (await doDono.rpc('adm_buscar_jogadores', { p_busca: alvo.apelido, p_limite: 5 })).data ?? []
  conferir('a busca acha a TesteC pelo apelido', busca.some((j) => j.apelido === alvo.apelido), busca.map((j) => j.apelido))
  const antes = (await doDono.rpc('adm_jogador', { p_apelido: alvo.apelido })).data
  conferir('o jogador vem com o save, as partidas e as punições', Boolean(antes?.save?.progresso) && Array.isArray(antes?.partidas), Object.keys(antes ?? {}))

  console.log('4. Corrigir o ouro (e voltar)')
  const ouroAntes = ouroDe(antes)
  const corrigido = { ...antes.save.progresso, ouro: ouroAntes + 1 }
  const semMotivo = await doDono.rpc('adm_corrigir_progresso', { p_apelido: alvo.apelido, p_progresso: corrigido, p_resumo: {}, p_motivo: '' })
  conferir('corrigir sem motivo é recusado', recusado(semMotivo))
  const correcao = await doDono.rpc('adm_corrigir_progresso', { p_apelido: alvo.apelido, p_progresso: corrigido, p_resumo: { antes: { ouro: ouroAntes }, depois: { ouro: ouroAntes + 1 } }, p_motivo: MOTIVO })
  const depois = (await doDono.rpc('adm_jogador', { p_apelido: alvo.apelido })).data
  conferir(`o ouro da TesteC foi de ${ouroAntes} para ${ouroAntes + 1}`, !recusado(correcao) && ouroDe(depois) === ouroAntes + 1, ouroDe(depois))
  const volta = await doDono.rpc('adm_corrigir_progresso', { p_apelido: alvo.apelido, p_progresso: { ...depois.save.progresso, ouro: ouroAntes }, p_resumo: { antes: { ouro: ouroAntes + 1 }, depois: { ouro: ouroAntes } }, p_motivo: MOTIVO })
  conferir('e voltou', !recusado(volta) && ouroDe((await doDono.rpc('adm_jogador', { p_apelido: alvo.apelido })).data) === ouroAntes)

  console.log('5. Suspender e desfazer')
  const suspensao = await doDono.rpc('adm_punir', { p_apelido: alvo.apelido, p_tipo: 'suspensao', p_dias: 1, p_motivo: MOTIVO })
  conferir('o dono suspende a TesteC por 1 dia', !recusado(suspensao), suspensao.error?.message ?? suspensao.data)
  desfazer.push(() => doDono.rpc('adm_desfazer_punicao', { p_apelido: alvo.apelido, p_motivo: MOTIVO }))
  const doAlvo = await entrar(alvo)
  const punicao = (await doAlvo.rpc('minha_punicao')).data
  conferir('a TesteC vê o motivo e o prazo', punicao?.tipo === 'suspensao' && punicao?.motivo === MOTIVO && Boolean(punicao?.ate), punicao)
  const sessao = await doAlvo.rpc('abrir_sessao', { p_sessao: crypto.randomUUID() })
  conferir('e não abre sessão de jogo', sessao.data === 'punida', sessao.data ?? sessao.error?.message)
  const desfeita = await desfazer.pop()()
  conferir('desfeita a suspensão', !recusado(desfeita) && (desfeita.data?.desfeitas ?? 0) >= 1, desfeita.data)
  conferir('a TesteC volta a jogar', (await doAlvo.rpc('minha_punicao')).data == null)
  await doAlvo.auth.signOut()

  console.log('6. Balanceamento: publicar e voltar')
  const atualAntes = (await anonimo.rpc('balanceamento_atual')).data
  // publica uma versão vazia ({}): nenhum número muda no jogo de ninguém
  const publicada = await doDono.rpc('adm_publicar_balanceamento', { p_numeros: {}, p_nota: MOTIVO })
  conferir('o dono publica uma versão (vazia: nada muda no jogo)', !recusado(publicada) && publicada.data?.versao > 0, publicada.data ?? publicada.error?.message)
  desfazer.push(() => doDono.rpc('adm_voltar_balanceamento', { p_versao: atualAntes?.versao ?? 0, p_motivo: MOTIVO }))
  const lida = (await anonimo.rpc('balanceamento_atual')).data
  conferir('qualquer um lê a versão publicada', lida?.versao === publicada.data?.versao, lida?.versao)
  const versoes = (await doDono.rpc('adm_versoes_do_balanceamento')).data ?? []
  conferir('a lista de versões tem a nova', versoes.some((v) => v.versao === publicada.data?.versao && v.ativa))
  const voltou = await desfazer.pop()()
  conferir(`voltou ao que valia antes (${atualAntes ? `versão ${atualAntes.versao}` : 'os números do código'})`, !recusado(voltou) && ((await anonimo.rpc('balanceamento_atual')).data?.versao ?? null) === (atualAntes?.versao ?? null))

  console.log('7. Criação e Pendências')
  const criada = await doDono.rpc('adm_criar', { p_tipo: 'item', p_nome: 'Poção de teste', p_descricao: MOTIVO, p_campos: { preco: 1 }, p_efeito: { tipo: 'curarVida', valor: 1 }, p_precisa_programacao: false, p_imagem: null, p_som: null, p_desenho: null })
  conferir('o dono cria um item', !recusado(criada) && criada.data?.id > 0, criada.data ?? criada.error?.message)
  const pendentes = (await doDono.rpc('adm_criacoes', { p_situacao: 'pendente' })).data ?? []
  conferir('o item aparece nas Pendências', pendentes.some((c) => c.id === criada.data?.id))
  const precisa = await doDono.rpc('adm_criar', { p_tipo: 'mob', p_nome: 'Mob de teste', p_descricao: MOTIVO, p_campos: {}, p_efeito: null, p_precisa_programacao: true, p_imagem: null, p_som: null, p_desenho: null })
  conferir('o que precisa de programação não é aprovado direto', recusado(await doDono.rpc('adm_decidir', { p_id: precisa.data?.id, p_situacao: 'aprovada', p_comentario: MOTIVO })))
  for (const id of [criada.data?.id, precisa.data?.id]) if (id) await doDono.rpc('adm_decidir', { p_id: id, p_situacao: 'recusada', p_comentario: MOTIVO })
  const aprovadas = (await anonimo.rpc('criacoes_aprovadas')).data ?? []
  conferir('recusados, não entram no jogo', !aprovadas.some((c) => c.id === criada.data?.id))

  console.log('8. Imagens e sons')
  const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))
  const caminho = `teste/${Date.now()}-teste.png`
  const enviado = await doDono.storage.from('administracao').upload(caminho, png, { contentType: 'image/png' })
  conferir('o dono envia uma imagem', !enviado.error, enviado.error?.message)
  const doComumEnvio = await doComum.storage.from('administracao').upload(`teste/${Date.now()}-comum.png`, png, { contentType: 'image/png' })
  conferir('a conta comum não envia', Boolean(doComumEnvio.error))
  const lista = await doDono.storage.from('administracao').list('teste')
  conferir('a biblioteca lista o arquivo', !lista.error && (lista.data ?? []).some((a) => caminho.endsWith(a.name)), lista.error?.message ?? (lista.data ?? []).length)
  const apagado = await doDono.storage.from('administracao').remove([caminho])
  conferir('e apaga', !apagado.error && (apagado.data ?? []).length === 1, apagado.error?.message ?? (apagado.data ?? []).length)

  console.log('9. O registro')
  const registro = (await doDono.rpc('adm_registro', { p_limite: 40 })).data ?? []
  const acoes = new Set(registro.map((r) => r.acao))
  conferir('o registro tem as ações do roteiro (corrigir, suspender, publicar, criar)', ['corrigiu_progresso', 'suspendeu', 'desfez_punicao', 'publicou_balanceamento', 'voltou_balanceamento', 'criou', 'decidiu_criacao'].every((a) => acoes.has(a)), [...acoes])
  const apagar = await doDono.from('registro_adm').delete().gte('id', 0)
  conferir('nem o dono apaga o registro', Boolean(apagar.error) || (apagar.data ?? []).length === 0, apagar.error?.code)
  await doComum.auth.signOut()

  if (COM_TELA) await pelaTela()
} catch (erro) {
  conferir(`o roteiro chegou ao fim (${erro.message})`, false)
} finally {
  for (const passo of desfazer.reverse()) await passo().catch(() => {})
  await doDono?.auth.signOut().catch(() => {})
}
parar()
console.log(`
${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}.`)
process.exit(estado.falhas ? 1 : 0)

// Parte 2: a tela, no jogo local, como o dono
async function pelaTela() {
  console.log('10. Na tela: Como entrar → Entrar como dev → as 8 abas')
  const vite = await ligarVite(5201)
  const navegador = await abrirNavegador('administracao', 'testes-do-navegador/administracao')
  try {
    const aba = await navegador.novaAba('aba1')
    await aba.abrir(vite.site)
    await aba.clicar('Iniciar jogo')
    await aba.esperarTela('Login')
    const digitar = (rotulo, valor) =>
      aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
    await digitar('E-mail', dono.email)
    await digitar('Senha', dono.senha)
    await aba.clicar('Entrar')
    await aba.esperarTela('Como entrar', 20000).catch(async (erro) => {
      await aba.print('erro-depois-da-senha')
      console.log(`  (tela: ${await aba.avaliar(`document.querySelector('.tela .titulo')?.textContent`)}; texto: ${(await aba.avaliar(`document.body.innerText`)).slice(0, 300).replace(/\s+/g, ' ')})`)
      throw erro
    })
    conferir('depois da senha, o dono vê "Como entrar"', true)
    await aba.print('01-como-entrar')
    await aba.clicar('Entrar como dev')
    await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
    await pausa(800)
    conferir('no modo dev, o selo "MODO DEV" aparece', await aba.avaliar(`document.body.innerText.includes('MODO DEV')`))
    // o clicar lança erro se não acha o botão (não devolve nada)
    conferir('e o Reino tem o botão da Administração', await aba.clicar('⚙ Administração', false).then(() => true, () => false))
    await aba.esperar(`!!document.querySelector('.administracao [role=tab]')`, 'a Administração', 15000)
    conferir('Parte 43: a Administração é a página /dev (rota de verdade)', (await aba.avaliar('location.pathname')) === '/dev', await aba.avaliar('location.pathname'))
    const enderecos = { Painel: '/dev', Jogadores: '/dev/jogadores', Equipe: '/dev/equipe', Balanceamento: '/dev/balanceamento', 'Criação': '/dev/criacoes', 'Pendências': '/dev/pendencias', 'Imagens e sons': '/dev/imagens', Testes: '/dev/testes' }
    for (const nome of ['Painel', 'Jogadores', 'Equipe', 'Balanceamento', 'Criação', 'Pendências', 'Imagens e sons', 'Testes']) {
      await aba.avaliar(`([...document.querySelectorAll('[role=tab]')].find((t) => t.textContent.trim() === ${JSON.stringify(nome)})?.click(), true)`)
      await pausa(1800)
      const texto = await aba.avaliar(`document.querySelector('.administracao')?.innerText ?? ''`)
      const erro = /ainda não está no banco|recusou|Algo deu errado|Sem conexão/.test(texto)
      conferir(`a aba ${nome} abre sem erro do banco`, !erro && texto.length > 40, erro ? texto.slice(0, 160) : undefined)
      if (nome === 'Equipe') conferir('a Equipe mostra os títulos', ['Little B', 'Linguiçaiolo', 'Pitufo'].every((t) => texto.includes(t)))
      conferir(`a aba ${nome} tem o endereço ${enderecos[nome]}`, (await aba.avaliar('location.pathname')) === enderecos[nome], await aba.avaliar('location.pathname'))
      await aba.print(`02-${nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\W+/g, '-')}`)
    }
    // sai do modo dev e da conta (a sessão do dono fica livre)
    // o Voltar do navegador volta para a aba anterior; "Voltar ao jogo" volta para "/" com o jogo como estava (o Reino)
    await aba.avaliar('history.back()')
    await aba.esperar(`location.pathname === '/dev/imagens'`, 'a aba anterior', 8000)
    conferir('o Voltar do navegador volta para a aba anterior da Administração', true)
    await aba.clicar('Voltar ao jogo')
    await aba.esperar(`location.pathname === '/' && !!document.querySelector('.tela-reino')`, 'o Reino', 10000)
    conferir('"Voltar ao jogo" volta para "/" com o jogo como estava (o Reino, logado, no modo dev)', await aba.avaliar(`document.body.innerText.includes('MODO DEV')`))
    await pausa(500)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
    await aba.esperar(`[...document.querySelectorAll('[role=switch]')].some((b) => b.textContent.trim().startsWith('Modo dev'))`, 'o interruptor do modo dev', 8000).catch(() => {})
    await aba.avaliar(`([...document.querySelectorAll('[role=switch]')].find((b) => b.textContent.startsWith('Modo dev'))?.click(), true)`)
    await pausa(800)
    const semSelo = !(await aba.avaliar(`document.body.innerText.includes('MODO DEV')`))
    if (!semSelo) {
      await aba.print('erro-modo-dev')
      console.log(`  (interruptores: ${await aba.avaliar(`[...document.querySelectorAll('[role=switch]')].map((b) => b.textContent.trim()).join(' | ')`)}; tela: ${await aba.avaliar(`document.querySelector('.tela .titulo')?.textContent`)})`)
    }
    conferir('desligar o modo dev tira o selo', semSelo)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
    await pausa(1500)
  } finally {
    await navegador.fechar()
    await vite.fechar()
  }
}
