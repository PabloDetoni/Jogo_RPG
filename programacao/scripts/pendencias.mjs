// As criações que a equipe mandou para o Claude na Administração (Parte 15; situação "paraOClaude") viram arquivos em
// mensagens-claude/pendencias/: um .md com tudo (tipo, nome, descrição, campos, efeito, quem e quando) e a imagem, o
// som e o desenho do Ateliê ao lado. Uso: npm run pendencias
// Precisa de uma conta da equipe no programacao/.env.local: ADM_EMAIL e ADM_SENHA (não vão para o git). Só lê.
import { createClient } from '@supabase/supabase-js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), '')
const url = env.VITE_SUPABASE_URL
const chave = env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!url || !chave || !env.ADM_EMAIL || !env.ADM_SENHA) {
  console.log('Faltam no programacao/.env.local: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, ADM_EMAIL e ADM_SENHA (uma conta da equipe).')
  process.exit(1)
}
const PASTA = resolve('..', 'mensagens-claude', 'pendencias')
const cliente = createClient(url, chave, { auth: { persistSession: false } })
const entrou = await cliente.auth.signInWithPassword({ email: env.ADM_EMAIL, password: env.ADM_SENHA })
if (entrou.error) {
  console.log(`Não deu para entrar com a conta da equipe: ${entrou.error.message}`)
  process.exit(1)
}
try {
  const { data, error } = await cliente.rpc('adm_criacoes', { p_situacao: 'paraOClaude' })
  if (error) throw new Error(error.message)
  mkdirSync(PASTA, { recursive: true })
  for (const c of data ?? []) {
    const base = `${String(c.id).padStart(4, '0')}-${c.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').toLowerCase()}`
    const anexos = []
    for (const [campo, extensao] of [
      ['imagem', null],
      ['som', null],
    ]) {
      if (!c[campo]) continue
      const baixado = await cliente.storage.from('administracao').download(c[campo])
      if (baixado.error) continue
      const nome = `${base}-${campo}${extensao ?? c[campo].slice(c[campo].lastIndexOf('.'))}`
      writeFileSync(resolve(PASTA, nome), Buffer.from(await baixado.data.arrayBuffer()))
      anexos.push(nome)
    }
    if (c.desenho) {
      writeFileSync(resolve(PASTA, `${base}.atelie.json`), JSON.stringify(c.desenho, null, 2))
      anexos.push(`${base}.atelie.json`)
    }
    const texto = [
      `# Pendência ${c.id}: ${c.nome} (${c.tipo})`,
      '',
      `Mandada para o Claude pela Administração. Criada por ${c.quem ?? '—'} em ${new Date(c.criada_em).toLocaleString('pt-BR')}.`,
      '',
      `**O que faz (nas palavras da equipe):** ${c.descricao}`,
      '',
      `**Campos:** ${Object.entries(c.campos ?? {}).map(([k, v]) => `${k} = ${v}`).join(' · ') || 'nenhum'}`,
      '',
      `**Efeito:** ${c.efeito ? JSON.stringify(c.efeito) : 'nenhum'}${c.precisa_programacao ? ' (precisa de programação)' : ''}`,
      '',
      c.comentario ? `**Comentário da equipe:** ${c.comentario}\n` : '',
      `**Arquivos:** ${anexos.map((a) => `[${a}](${a})`).join(', ') || 'nenhum'}`,
      '',
      'Para o Claude Code: transformar em código (dados em src/dados, regra pura com teste em src/regras, efeito na partida), marcar a',
      'criação como aprovada na Administração e registrar no PLANO.md.',
      '',
    ].join('\n')
    writeFileSync(resolve(PASTA, `${base}.md`), texto)
    console.log(`${base}.md (${anexos.length} anexo(s))`)
  }
  console.log(`${(data ?? []).length} pendência(s) em ${PASTA}`)
} finally {
  await cliente.auth.signOut()
}
