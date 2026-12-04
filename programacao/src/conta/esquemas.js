import { z } from 'zod'
import { regraDoApelido, tamanhoMinimoDaSenha } from '../regras/contas.js'

// Parte 70 (DW2, "Formulários e validação"): as regras dos formulários de conta declaradas com o Zod. Os formulários
// (telas/acesso/CriarConta, Login, EsqueciSenha) usam campos controlados e chamam validar() ANTES de enviar; cada
// mensagem aparece embaixo do campo dela. As mesmas regras do banco: senha de 8+, apelido de 3 a 16 letras, números ou _.

const email = z
  .string()
  .trim()
  .min(1, 'Escreva o seu e-mail.')
  .pipe(z.email('Confira o e-mail (exemplo: nome@gmail.com).'))

const senha = z.string().min(tamanhoMinimoDaSenha, `A senha precisa ter pelo menos ${tamanhoMinimoDaSenha} caracteres.`)

const apelido = z
  .string()
  .trim()
  .min(3, 'O apelido precisa de 3 caracteres ou mais.')
  .max(16, 'O apelido pode ter até 16 caracteres.')
  .regex(regraDoApelido, 'Só letras, números ou _ (sem espaços).')

export const esquemaDoCadastro = z
  .object({
    email,
    senha,
    confirmacao: z.string().min(1, 'Repita a senha para confirmar.'),
    apelido,
  })
  .refine((dados) => dados.senha === dados.confirmacao, { path: ['confirmacao'], message: 'As duas senhas não são iguais.' })

export const esquemaDoLogin = z.object({
  email,
  senha: z.string().min(1, 'Escreva a sua senha.'),
})

export const esquemaDoEmail = z.object({ email })

// Valida os dados com um esquema: { ok: true, dados } ou { ok: false, erros: { campo: 'mensagem' } } (a primeira de cada)
export function validar(esquema, dados) {
  const resultado = esquema.safeParse(dados)
  if (resultado.success) return { ok: true, dados: resultado.data, erros: {} }
  const erros = {}
  for (const problema of resultado.error.issues) {
    const campo = String(problema.path[0] ?? 'formulario')
    if (!erros[campo]) erros[campo] = problema.message
  }
  return { ok: false, erros }
}
