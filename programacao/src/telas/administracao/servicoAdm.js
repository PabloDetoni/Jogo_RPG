import { supabase } from '../../conta/cliente.js'

// Os pedidos da Administração ao Supabase (Parte 15; funções do supabase/006_administracao.sql). Como o servico.js,
// nunca lança erro: devolve { ok, ... } ou { ok: false, mensagem }. O banco confere se a conta é ADM em cada pedido;
// a tela só mostra o que ele devolve. Carregado à parte: quem não é da equipe nunca baixa este arquivo.
const motivos = {
  naoAchou: 'Não achei ninguém com esse apelido.',
  ehODono: 'Ninguém mexe na conta do dono.',
  soODono: 'Só o dono pode fazer isso com alguém da equipe.',
  propriaConta: 'Não dá para fazer isso com a própria conta.',
  semMotivo: 'Escreva o motivo (pelo menos 3 letras).',
  prazo: 'O prazo vai de 1 a 3650 dias.',
  tituloLongo: 'O título tem no máximo 24 letras.',
  naoEhAdm: 'Essa conta não é da equipe.',
  ehDaEquipe: 'Contas da equipe não viram conta de teste.',
  formato: 'Os dados vieram num formato errado.',
  precisaProgramacao: 'Esta criação usa um efeito que não existe na lista: mande para o Claude em vez de aprovar.',
  situacao: 'Escolha uma decisão válida.',
  tipo: 'Escolha suspensão ou banimento.',
}

function traduzir(erro) {
  const texto = String(erro?.message ?? erro ?? '')
  if (/só para ADM|só o dono|42501/i.test(texto)) return 'O banco recusou: esta conta não tem permissão (ou falta o código de 6 dígitos nesta entrada).'
  if (/function .* does not exist|Could not find the function|PGRST202/i.test(texto)) return 'A Administração ainda não está no banco: falta rodar o supabase/006_administracao.sql.'
  if (/fetch|network|Failed/i.test(texto)) return 'Sem conexão com o banco agora. Tente de novo.'
  return texto || 'Algo deu errado.'
}

async function chamar(funcao, parametros = {}) {
  if (!supabase) return { ok: false, mensagem: 'Sem o Supabase configurado.' }
  try {
    const { data, error } = await supabase.rpc(funcao, parametros)
    // (faltaFuncao: a função não está no banco, falta rodar um SQL; a tela avisa sem quebrar)
    if (error) return { ok: false, mensagem: traduzir(error), faltaFuncao: /does not exist|Could not find the function|PGRST202/i.test(`${error.message} ${error.code}`) }
    if (data && typeof data === 'object' && !Array.isArray(data) && data.ok === false) return { ok: false, mensagem: motivos[data.motivo] ?? data.motivo, dados: data }
    return { ok: true, dados: data }
  } catch (erro) {
    return { ok: false, mensagem: traduzir(erro) }
  }
}

export const servicoAdm = {
  painel: () => chamar('adm_painel'),
  // Parte 37 (SQL 009): os cartões e a linha do tempo; as séries dos gráficos no período ('7', '30' ou 'tudo')
  painelResumo: () => chamar('adm_painel_resumo'),
  painelSeries: (periodo) => chamar('adm_painel_series', { p_periodo: periodo }),
  registro: (limite = 100) => chamar('adm_registro', { p_limite: limite }),
  equipe: () => chamar('adm_equipe'),
  definirAdm: (apelido, adm, titulo = null) => chamar('adm_definir_adm', { p_apelido: apelido, p_adm: adm, p_titulo: titulo }),
  definirTitulo: (apelido, titulo) => chamar('adm_definir_titulo', { p_apelido: apelido, p_titulo: titulo }),
  buscarJogadores: (busca = '') => chamar('adm_buscar_jogadores', { p_busca: busca, p_limite: 50 }),
  jogador: (apelido) => chamar('adm_jogador', { p_apelido: apelido }),
  corrigir: (apelido, progresso, resumo, motivo) => chamar('adm_corrigir_progresso', { p_apelido: apelido, p_progresso: progresso, p_resumo: resumo, p_motivo: motivo }),
  punir: (apelido, tipo, dias, motivo) => chamar('adm_punir', { p_apelido: apelido, p_tipo: tipo, p_dias: dias, p_motivo: motivo }),
  desfazerPunicao: (apelido, motivo) => chamar('adm_desfazer_punicao', { p_apelido: apelido, p_motivo: motivo }),
  marcarTeste: (apelido, teste) => chamar('adm_marcar_teste', { p_apelido: apelido, p_teste: teste }),
  zerarRankingDeTeste: (motivo) => chamar('adm_zerar_ranking_de_teste', { p_motivo: motivo }),
  publicarBalanceamento: (numeros, nota) => chamar('adm_publicar_balanceamento', { p_numeros: numeros, p_nota: nota }),
  versoesDoBalanceamento: () => chamar('adm_versoes_do_balanceamento'),
  voltarBalanceamento: (versao, motivo) => chamar('adm_voltar_balanceamento', { p_versao: versao, p_motivo: motivo }),
  criar: (c) =>
    chamar('adm_criar', {
      p_tipo: c.tipo,
      p_nome: c.nome,
      p_descricao: c.descricao,
      p_campos: c.campos ?? {},
      p_efeito: c.efeito ?? null,
      p_precisa_programacao: Boolean(c.precisaProgramacao),
      p_imagem: c.imagem ?? null,
      p_som: c.som ?? null,
      p_desenho: c.desenho ?? null,
    }),
  criacoes: (situacao = null) => chamar('adm_criacoes', { p_situacao: situacao }),
  decidir: (id, situacao, comentario) => chamar('adm_decidir', { p_id: id, p_situacao: situacao, p_comentario: comentario }),

  // Imagens e sons (o armazenamento "administracao"): envia e devolve o caminho e o endereço público
  async enviarArquivo(arquivo, pasta) {
    if (!supabase) return { ok: false, mensagem: 'Sem o Supabase configurado.' }
    try {
      const limpo = arquivo.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '-').toLowerCase()
      const caminho = `${pasta}/${Date.now()}-${limpo}`
      const { error } = await supabase.storage.from('administracao').upload(caminho, arquivo, { contentType: arquivo.type, upsert: false })
      if (error) return { ok: false, mensagem: traduzir(error) }
      return { ok: true, caminho, url: supabase.storage.from('administracao').getPublicUrl(caminho).data.publicUrl }
    } catch (erro) {
      return { ok: false, mensagem: traduzir(erro) }
    }
  },
  async listarArquivos(pasta) {
    if (!supabase) return { ok: false, mensagem: 'Sem o Supabase configurado.' }
    try {
      const { data, error } = await supabase.storage.from('administracao').list(pasta, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } })
      if (error) return { ok: false, mensagem: traduzir(error) }
      return {
        ok: true,
        arquivos: (data ?? []).filter((a) => a.name && !a.name.startsWith('.')).map((a) => ({ nome: a.name, caminho: `${pasta}/${a.name}`, url: supabase.storage.from('administracao').getPublicUrl(`${pasta}/${a.name}`).data.publicUrl, tamanho: a.metadata?.size ?? 0 })),
      }
    } catch (erro) {
      return { ok: false, mensagem: traduzir(erro) }
    }
  },
  urlDoArquivo: (caminho) => (supabase && caminho ? supabase.storage.from('administracao').getPublicUrl(caminho).data.publicUrl : null),
}
