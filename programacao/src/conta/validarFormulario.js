// Parte 69 (mais leve): os formulários de conta validam com o Zod (conta/esquemas.js), mas o Zod só é baixado na hora
// do primeiro envio (import dinâmico): ele fica fora do carregamento inicial do jogo. Devolve o mesmo de validar():
// { ok, dados, erros }. qual: 'cadastro', 'login' ou 'email'.
export async function validarFormulario(qual, dados) {
  const { esquemaDoCadastro, esquemaDoEmail, esquemaDoLogin, validar } = await import('./esquemas.js')
  const esquema = { cadastro: esquemaDoCadastro, login: esquemaDoLogin, email: esquemaDoEmail }[qual]
  return validar(esquema, dados)
}
