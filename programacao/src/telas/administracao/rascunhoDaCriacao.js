// "Mandar para criações" (Parte 38): a ideia aprovada deixa aqui um rascunho (o tipo, o nome, a descrição e o último
// desenho) e a Administração abre a aba Criação, que o pega uma vez só ao abrir (AbaCriacao).
let rascunho = null

export function deixarRascunho(novo) {
  rascunho = novo
}

export function tomarRascunho() {
  const r = rascunho
  rascunho = null
  return r
}

// O PNG do desenho (data:image/png;base64,...) como um arquivo, para o campo Imagem da Criação
export function arquivoDoPng(dataUrl, nome) {
  if (!dataUrl?.startsWith('data:image/png;base64,')) return null
  const bytes = Uint8Array.from(atob(dataUrl.slice('data:image/png;base64,'.length)), (c) => c.charCodeAt(0))
  return new File([bytes], `${nome.replace(/[^\w-]+/g, '-').toLowerCase() || 'desenho'}.png`, { type: 'image/png' })
}
