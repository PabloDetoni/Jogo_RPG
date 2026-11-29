// Confere a configuração do Supabase e da Vercel (Fase 2) e se o endereço principal já está com o último main. Uso: npm run conferir:configuracao
// Só lê: não envia e-mail, não cria conta e não muda nada no banco nem na Vercel. Pode rodar quantas vezes quiser.
// Para cada coisa que faltar, diz o que fazer (os passo a passo estão em documentacao/Supabase_passo_a_passo.md e
// documentacao/Vercel_passo_a_passo.md).
import { createClient } from '@supabase/supabase-js'
import { spawnSync } from 'node:child_process'
import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), '')
const URL_DO_SUPABASE = (env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '')
const CHAVE = env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
// O endereço principal do jogo na Vercel (pode trocar no .env.local com ENDERECO_DA_VERCEL)
const VERCEL = (env.ENDERECO_DA_VERCEL || 'https://jogo-rpg-six.vercel.app').replace(/\/$/, '')

let faltas = 0
let avisos = 0
const ok = (texto) => console.log(`  ok    ${texto}`)
const falta = (texto, oQueFazer) => {
  faltas++
  console.log(`  FALTA ${texto}\n        → ${oQueFazer}`)
}
const aviso = (texto, detalhe) => {
  avisos++
  console.log(`  aviso ${texto}${detalhe ? `\n        → ${detalhe}` : ''}`)
}

// ---------- 1. .env.local ----------
console.log('1. Arquivo programacao/.env.local')
if (/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(URL_DO_SUPABASE)) ok(`VITE_SUPABASE_URL = ${URL_DO_SUPABASE}`)
else falta('VITE_SUPABASE_URL vazio ou estranho', 'cole o Project URL do Supabase (Project Settings → API), como https://abcd.supabase.co')
if (CHAVE.startsWith('sb_publishable_')) ok('VITE_SUPABASE_PUBLISHABLE_KEY é a chave publicável')
else if (CHAVE.startsWith('sb_secret_') || CHAVE.includes('service_role')) {
  falta('a chave no .env.local é a SECRETA', 'troque já pela publicável (sb_publishable_...) e, no Supabase, gere uma chave secreta nova (API Keys)')
} else falta('VITE_SUPABASE_PUBLISHABLE_KEY vazia ou estranha', 'cole a chave publicável (começa com sb_publishable_)')

// Parte 15 (28/11): a antiga TesteA virou a conta do Pablo (o dono); os testes usam a B e a C
const contas = ['B', 'C'].map((nome) => ({ nome, email: env[`TESTE_CONTA_${nome}_EMAIL`], senha: env[`TESTE_CONTA_${nome}_SENHA`] }))
const contasPreenchidas = contas.filter((conta) => conta.email && conta.senha)
if (contasPreenchidas.length === 2) ok('as duas contas de teste estão preenchidas')
else {
  falta(
    `contas de teste no .env.local: ${contasPreenchidas.length} de 2`,
    'crie as contas B e C no Supabase (Authentication → Users → Add user → Create new user, com Auto Confirm User) e acrescente TESTE_CONTA_B_EMAIL, TESTE_CONTA_B_SENHA, TESTE_CONTA_C_EMAIL e TESTE_CONTA_C_SENHA (Supabase_passo_a_passo.md, passo D)',
  )
}
if (!URL_DO_SUPABASE || !CHAVE) {
  console.log(`\n${faltas} coisa(s) para arrumar antes de continuar.`)
  process.exit(1)
}

const novoCliente = () => createClient(URL_DO_SUPABASE, CHAVE, { auth: { persistSession: false, autoRefreshToken: false } })
const anonimo = novoCliente()

// ---------- 2. SQL ----------
console.log('2. Banco (o SQL do programacao/supabase/001_contas.sql)')
const ranking = await anonimo.rpc('ranking', { p_aba: 'ouro' })
if (ranking.error?.code === 'PGRST202') falta('a função ranking não existe', 'rode o 001_contas.sql no SQL Editor (Supabase_passo_a_passo.md, passo A)')
else if (ranking.error) falta(`o ranking deu erro: ${ranking.error.message}`, 'me mande essa mensagem')
else ok(`o ranking abre sem login (${ranking.data.length} jogador(es) nele agora)`)
// Parte 13: as contas de teste (TesteA, TesteB e TesteC) ficam fora do ranking público depois do 005
if (!ranking.error) {
  const deTeste = new Set(['testea', 'testeb', 'testec'])
  const abas = ['ouro', 'melhoresPontuacoes', 'nivelTotal', 'monstros', 'maiorDuracao']
  const vistas = []
  for (const aba of abas) for (const linha of (await anonimo.rpc('ranking', { p_aba: aba, p_limite: 100 })).data ?? []) if (deTeste.has(linha.apelido.toLowerCase())) vistas.push(`${linha.apelido} (${aba})`)
  if (vistas.length) aviso(`as contas de teste ainda aparecem no ranking público: ${[...new Set(vistas)].join(', ')}`, 'rode o 005_contas_de_teste_fora_do_ranking.sql no SQL Editor (programacao/supabase/README.md)')
  else ok('as contas de teste não aparecem no ranking público')
}
const apelido = await anonimo.rpc('apelido_disponivel', { p_apelido: 'NinguemUsaEste123' })
if (apelido.error) falta(`apelido_disponivel deu erro: ${apelido.error.message}`, 'rode o 001_contas.sql de novo')
else ok('a conferência de apelido funciona')
for (const tabela of ['perfis', 'sessoes', 'saves', 'partidas']) {
  const lido = await anonimo.from(tabela).select('*').limit(1)
  if (lido.error?.code === 'PGRST205' || lido.error?.code === '42P01') falta(`a tabela ${tabela} não existe`, 'rode o 001_contas.sql no SQL Editor')
  else if (lido.error) falta(`a tabela ${tabela} deu erro: ${lido.error.message}`, 'me mande essa mensagem')
  else if (lido.data.length > 0) falta(`sem login dá para ler a tabela ${tabela}`, 'a regra de segurança (RLS) não está valendo: rode o 001_contas.sql de novo e me avise')
  else ok(`tabela ${tabela} existe e ninguém sem login lê nada dela`)
}
const salvarSemLogin = await anonimo.rpc('salvar_progresso', { p_sessao: '00000000-0000-4000-8000-000000000000', p_versao: 1, p_formato: 1, p_progresso: {} })
if (salvarSemLogin.error) ok('sem login, ninguém salva progresso')
else falta('sem login deu para chamar o salvar_progresso', 'me avise: a permissão da função está aberta demais')

// ---------- 3. Login por e-mail ----------
console.log('3. Login por e-mail (Authentication)')
const configuracao = await (await fetch(`${URL_DO_SUPABASE}/auth/v1/settings`, { headers: { apikey: CHAVE } })).json()
if (configuracao.external?.email) ok('o login por e-mail está ligado')
else falta('o login por e-mail está desligado', 'Authentication → Sign In / Providers → Email: ligue')
if (configuracao.mailer_autoconfirm === false) ok('a confirmação de e-mail é obrigatória (RF02)')
else falta('a confirmação de e-mail está desligada', 'Authentication → Sign In / Providers → Email: ligue "Confirm email"')
if (configuracao.disable_signup === false) ok('o cadastro de contas novas está aberto')
else falta('o cadastro de contas novas está fechado', 'Authentication → Sign In / Providers: ligue "Allow new users to sign up"')
aviso('a senha mínima (8) não dá para conferir daqui sem mexer numa conta', 'confira no painel: Authentication → Sign In / Providers → Email → Minimum password length = 8')

// ---------- 4. Para onde os links de e-mail voltam ----------
// Um link de confirmação falso: o Supabase responde "link expirado" e manda de volta para o endereço pedido, se ele
// estiver na lista de Redirect URLs, ou para o Site URL, se não estiver. Nenhum e-mail é enviado.
console.log('4. Para onde os links de e-mail voltam (Authentication → URL Configuration)')
async function voltaPara(destino) {
  const resposta = await fetch(`${URL_DO_SUPABASE}/auth/v1/verify?type=signup&token=link-falso-de-conferencia&redirect_to=${encodeURIComponent(destino)}`, {
    headers: { apikey: CHAVE },
    redirect: 'manual',
  })
  return (resposta.headers.get('location') ?? '').split('#')[0]
}
const siteUrl = (await voltaPara('https://endereco-que-nao-esta-na-lista.invalid/')).replace(/\/$/, '')
if (siteUrl === VERCEL) ok(`Site URL = ${siteUrl}`)
else aviso(`Site URL = ${siteUrl || '(nenhum)'}`, `o esperado depois da Vercel é ${VERCEL} (URL Configuration → Site URL)`)
const conferirEndereco = async (destino, nome, padrao) => {
  const volta = await voltaPara(destino)
  if (volta === destino) ok(`${nome} está na lista (${padrao})`)
  else falta(`${nome} NÃO está na lista: o link do e-mail iria para ${volta || 'lugar nenhum'}`, `URL Configuration → Redirect URLs → Add URL: ${padrao} → Save URLs`)
}
await conferirEndereco('http://localhost:5173/conferencia', 'o jogo no seu computador (npm run dev)', 'http://localhost:5173/**')
await conferirEndereco(`${VERCEL}/conferencia`, 'o endereço principal da Vercel', `${VERCEL}/**`)
// Desde 09/10 o jogo tem um endereço só (sem prévias por ramo). Um padrão com * no vercel.app aceitaria o endereço de
// qualquer projeto da Vercel com esse começo de nome, de qualquer pessoa: um link de "esqueci minha senha" pedido para a
// conta de alguém poderia voltar para o site de outra pessoa, levando o acesso junto
const outroProjeto = 'https://jogo-rpg-qualquer-outro-projeto.vercel.app/conferencia'
if ((await voltaPara(outroProjeto)) === outroProjeto) {
  falta(
    'o padrão antigo das prévias (https://jogo-rpg-*.vercel.app/**) ainda está na lista: ele aceita endereços de outros projetos da Vercel',
    'URL Configuration → Redirect URLs → apague https://jogo-rpg-*.vercel.app/** (lixeira) → Save URLs',
  )
} else ok('nenhum endereço de fora do jogo está na lista (sem o padrão das prévias)')

// ---------- 5. Contas de teste e segurança entre contas ----------
console.log('5. Contas de teste')
const entradas = []
for (const conta of contasPreenchidas) {
  const cliente = novoCliente()
  const { data, error } = await cliente.auth.signInWithPassword({ email: conta.email, password: conta.senha })
  if (error) {
    const oQueFazer =
      error.code === 'email_not_confirmed'
        ? 'a conta não foi confirmada: em Authentication → Users, apague e crie de novo com "Auto Confirm User" marcado'
        : 'confira o e-mail e a senha no .env.local e se a conta existe em Authentication → Users'
    falta(`a conta ${conta.nome} não entra (${error.message})`, oQueFazer)
    continue
  }
  ok(`a conta ${conta.nome} entra`)
  entradas.push({ ...conta, cliente, id: data.user.id })
}
if (entradas.length === 2) {
  const [a, b] = entradas
  const savesQueAVe = (await a.cliente.from('saves').select('conta')).data ?? []
  const saveDaBVistoPorA = (await a.cliente.from('saves').select('conta').eq('conta', b.id)).data ?? []
  const perfisQueAVe = (await a.cliente.from('perfis').select('id')).data ?? []
  if (savesQueAVe.every((linha) => linha.conta === a.id) && saveDaBVistoPorA.length === 0 && perfisQueAVe.every((linha) => linha.id === a.id)) {
    ok('a conta B só enxerga o que é dela (RLS)')
  } else falta('a conta B enxerga dados da C', 'me avise: a regra de segurança não está valendo')
  for (const conta of entradas) {
    const perfil = (await conta.cliente.from('perfis').select('apelido').maybeSingle()).data
    const save = (await conta.cliente.from('saves').select('versao').maybeSingle()).data
    console.log(`        conta ${conta.nome}: apelido ${perfil?.apelido ?? '(ainda não escolhido: o jogo pede no primeiro login)'}; save ${save ? `versão ${save.versao}` : '(ainda não tem)'}`)
  }
}

// ---------- 6. Vercel ----------
console.log('6. Vercel')
// Uma chave secreta de verdade no código: "sb_secret_" seguido da chave (a biblioteca do Supabase só tem o começo,
// "sb_secret_", para conferir o tipo de chave) ou uma chave antiga (JWT) com o papel service_role
function temChaveSecreta(codigo) {
  if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(codigo)) return true
  for (const [jwt] of codigo.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g)) {
    try {
      const conteudo = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'))
      if (conteudo.role === 'service_role') return true
    } catch {
      // não era uma chave
    }
  }
  return false
}

async function conferirSite(endereco, nome) {
  let pagina
  try {
    // Sem seguir o redirecionamento: um site protegido manda para o login da Vercel (e conferir aquela página enganaria)
    const resposta = await fetch(`${endereco}/`, { redirect: 'manual' })
    const destino = resposta.headers.get('location') ?? ''
    const pedeLogin = resposta.status === 401 || resposta.status === 403 || (resposta.status >= 300 && resposta.status < 400 && /vercel\.com\/(sso|login)/.test(destino))
    if (pedeLogin) {
      falta(
        `${nome} pede login da Vercel (Deployment Protection ligada)`,
        'Vercel → projeto → Settings → Deployment Protection → Vercel Authentication: Disabled → Save',
      )
      return
    }
    if (!resposta.ok) {
      falta(`${nome} respondeu ${resposta.status}`, 'abra o projeto na Vercel e veja se o último deployment deu certo')
      return
    }
    pagina = await resposta.text()
  } catch (erro) {
    falta(`${nome} não abre (${erro.message})`, 'confira o endereço')
    return
  }
  ok(`${nome} abre (${endereco})`)
  const arquivos = [...pagina.matchAll(/assets\/[^"]+\.js/g)].map((achado) => achado[0])
  let codigo = ''
  for (const arquivo of arquivos) codigo += await (await fetch(`${endereco}/${arquivo}`)).text()
  if (temChaveSecreta(codigo)) falta(`${nome} tem uma chave SECRETA no código`, 'troque a variável na Vercel pela publicável e gere uma chave secreta nova no Supabase')
  const temContas = codigo.includes('Minhas partidas')
  if (!temContas) {
    aviso(`${nome} ainda está com o código da Fase 1 (sem as contas)`, 'normal até a Fase 2 ir para o GitHub; aí a Vercel monta de novo sozinha')
    return
  }
  if (codigo.includes(URL_DO_SUPABASE) && codigo.includes(CHAVE)) ok(`${nome}: as variáveis do Supabase estão certas (as mesmas do .env.local)`)
  else if (codigo.includes('.supabase.co')) falta(`${nome}: as variáveis do Supabase são diferentes das do .env.local`, 'Vercel → Settings → Environment Variables: confira os dois valores e faça Redeploy')
  else falta(`${nome}: faltam as variáveis do Supabase`, 'Vercel → Settings → Environment Variables: VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (marcadas para Production), depois Redeploy')
  // Desde a Parte 15 (RF61 e a Administração), a barra de teste, a super velocidade e o teletransporte vão no código do site
  // de propósito, mas só ligam para a equipe no modo dev (ferramentasDeDevLigadas, com teste). O que importa aqui é o painel
  // DEV (só no npm run dev) não estar no site; que o convidado não vê a barra, o testar:celular:publicado confere.
  if (codigo.includes('painel-dev-mini')) falta(`${nome} tem o painel DEV`, 'me avise: no jogo publicado ele não deveria existir')
  else ok(`${nome} não tem o painel DEV`)
  const opcoesDeDev = ['Invencível vale só', 'Super velocidade', 'minimapa-clicavel'].filter((marca) => codigo.includes(marca))
  if (opcoesDeDev.length > 0) ok(`${nome}: a barra de teste e as opções de dev estão no código só para a equipe no modo dev (Parte 15)`)
  else aviso(`${nome}: a barra de teste não está no código`, 'a equipe no modo dev não vai ter as ferramentas no site: me avise')
}
await conferirSite(VERCEL, 'o endereço principal')

// O endereço principal está com o último commit do main? A Vercel avisa o GitHub de cada publicação (o repositório é
// público, então dá para perguntar sem senha)
async function conferirUltimoDoMain() {
  const remoto = spawnSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).stdout.trim()
  const repositorio = remoto.match(/github\.com[:/](.+?)(\.git)?$/)?.[1]
  const sha = spawnSync('git', ['ls-remote', 'origin', 'refs/heads/main'], { encoding: 'utf8' }).stdout.split(/\s/)[0]
  if (!repositorio || !sha) {
    aviso('não deu para ver o último commit do main no GitHub', 'confira a internet e o git')
    return
  }
  const curto = sha.slice(0, 7)
  try {
    const github = (caminho) => fetch(`https://api.github.com/repos/${repositorio}/${caminho}`, { headers: { Accept: 'application/vnd.github+json' } }).then((r) => r.json())
    const publicacoes = (await github(`deployments?sha=${sha}`)).filter((publicacao) => /^production$/i.test(publicacao.environment))
    let estado = 'ainda não começou'
    for (const publicacao of publicacoes) {
      const [ultimo] = await github(`deployments/${publicacao.id}/statuses?per_page=1`)
      if (ultimo?.state === 'success') {
        ok(`o endereço principal está com o último main (${curto})`)
        return
      }
      if (ultimo) estado = ultimo.state
    }
    const montando = ['ainda não começou', 'pending', 'queued', 'in_progress'].includes(estado)
    falta(
      `o endereço principal ainda não está com o último main (${curto}; na Vercel: ${estado})`,
      montando ? 'a Vercel ainda está montando: espere 1 ou 2 minutos e rode de novo' : 'Vercel → projeto → Deployments: abra o do commit e veja o erro',
    )
  } catch (erro) {
    aviso(`não deu para perguntar ao GitHub se o main já foi publicado (${erro.message})`, 'veja em Vercel → projeto → Deployments')
  }
}
await conferirUltimoDoMain()

console.log(`\n${faltas === 0 ? 'Tudo certo' : `${faltas} coisa(s) para arrumar`}${avisos ? ` · ${avisos} aviso(s)` : ''}.`)
process.exit(faltas === 0 ? 0 : 1)
