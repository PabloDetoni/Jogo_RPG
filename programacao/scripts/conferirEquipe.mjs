// Confere que as contas da equipe entram no jogo (Parte 15): só entra, lê o próprio apelido e o papel e sai. Não escreve
// nada (nem sessão de jogo, nem save). Uso: npm run conferir:equipe
// As senhas ficam no programacao/.env.local (fora do git): EQUIPE_LUCAS_EMAIL, EQUIPE_LUCAS_SENHA, EQUIPE_UENER_EMAIL,
// EQUIPE_UENER_SENHA (e, se quiser, EQUIPE_DONO_EMAIL e EQUIPE_DONO_SENHA). A que faltar é pulada, com o aviso.
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), '')
const url = env.VITE_SUPABASE_URL
const chave = env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!url || !chave) {
  console.log('Faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no programacao/.env.local.')
  process.exit(1)
}
let falhas = 0
for (const quem of ['DONO', 'LUCAS', 'UENER']) {
  // o dono é a antiga conta TesteA: sem EQUIPE_DONO_*, vale a TESTE_CONTA_A_* que já está no .env.local
  const email = env[`EQUIPE_${quem}_EMAIL`] ?? (quem === 'DONO' ? env.TESTE_CONTA_A_EMAIL : undefined)
  const senha = env[`EQUIPE_${quem}_SENHA`] ?? (quem === 'DONO' ? env.TESTE_CONTA_A_SENHA : undefined)
  if (!email || !senha) {
    console.log(`  pulado ${quem.toLowerCase()}: falta EQUIPE_${quem}_EMAIL e EQUIPE_${quem}_SENHA no .env.local`)
    continue
  }
  const cliente = createClient(url, chave, { auth: { persistSession: false } })
  const entrou = await cliente.auth.signInWithPassword({ email, password: senha })
  if (entrou.error) {
    falhas++
    console.log(`  FALHOU ${quem.toLowerCase()} não entrou: ${entrou.error.message}`)
    continue
  }
  const perfil = await cliente.from('perfis').select('apelido').maybeSingle()
  const papel = await cliente.rpc('meu_papel')
  console.log(`  ok    ${quem.toLowerCase()} entrou: apelido ${perfil.data?.apelido ?? '(sem perfil)'}; papel ${papel.error ? '(o 006 ainda não rodou)' : (papel.data?.papel ?? 'jogador')}${papel.data?.titulo ? `; título ${papel.data.titulo}` : ''}`)
  await cliente.auth.signOut()
}
process.exit(falhas ? 1 : 0)
