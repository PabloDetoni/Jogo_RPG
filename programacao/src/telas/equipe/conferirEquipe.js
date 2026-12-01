import { supabase } from '../../conta/cliente.js'
import { modoDevMarcado } from '../../rotas/navegar.js'

// A GUARDA DAS PÁGINAS DA EQUIPE (Parte 43): quem pode abrir "/dev...". A conferência é no banco (eh_adm, a mesma das
// funções da Administração, com o 2º fator), e não só no navegador:
// - sem conta logada (convidado, sem login) ou conta que não é da equipe: "negado" (Página não permitida);
// - da equipe, mas jogando normalmente nesta aba (sem "Entrar como dev"): "entreComoDev";
// - da equipe, no modo dev nesta aba (o estado do jogo ou a marca da aba, que vale depois do F5): "ok".
// No npm run dev, a equipe "de mentira" do painel DEV ("Virar equipe (só a tela)") passa, no modo EXEMPLO (os dados
// de exemplo, só neste navegador); no jogo publicado isso não existe.
// Devolve { situacao, papel, titulo, apelido, exemplo }.
export async function conferirEquipe(estado, { cliente = supabase, dev = import.meta.env.DEV, marca = modoDevMarcado() } = {}) {
  const negado = { situacao: 'negado' }
  if (dev && estado.modoDev && estado.conta?.id === 'dev') {
    return { situacao: 'ok', papel: estado.conta.papel, titulo: estado.conta.titulo ?? null, apelido: estado.conta.apelido ?? 'Dev', exemplo: true }
  }
  if (!cliente) return negado
  let sessao
  try {
    sessao = (await cliente.auth.getSession())?.data?.session ?? null
  } catch {
    return negado
  }
  if (!sessao) return negado
  const [eh, papel] = await Promise.all([cliente.rpc('eh_adm'), cliente.rpc('meu_papel')])
  if (papel?.data?.precisa2fa) return { situacao: 'entreComoDev' }
  if (eh?.error || eh?.data !== true) return negado
  const id = sessao.user?.id
  const devAqui = (estado.modoDev && estado.conta?.id === id) || marca === id
  if (!devAqui) return { situacao: 'entreComoDev' }
  let apelido = estado.conta?.id === id ? estado.conta.apelido : null
  if (!apelido) {
    const perfil = await cliente.from('perfis').select('apelido').eq('id', id).maybeSingle()
    apelido = perfil?.data?.apelido ?? 'Equipe'
  }
  return { situacao: 'ok', papel: papel?.data?.papel ?? null, titulo: papel?.data?.titulo ?? null, apelido, exemplo: false }
}
