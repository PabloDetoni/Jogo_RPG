// Parte 52: a página de conferência das letras (letras.html), só no npm run dev. Mostra todos os números e as letras em
// todos os tamanhos que o jogo usa (de 12 a 64 px), no peso normal e no negrito, em cima do pergaminho e da placa escura,
// do jeito que aparecem nos botões e nos títulos. ?escuro troca para o tema escuro.
import './index.css'
import './estilo/identidade.css'

const tamanhos = [12, 13, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64]
const amostras = [
  '0123456789',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  'abcdefghijklmnopqrstuvwxyz',
  'Criar Conta · CRIAR CONTA · Configurações · Tela · Comprar por 25 de ouro',
  'Vida 152/152 · Dano 26 → 29 · Nível 25 · 5 de ouro · 2,5 s · 1.256 · 52% · 08:25',
  'ÁÂÃÀÉÊÍÓÔÕÚÇ áâãàéêíóôõúç',
]
const escuro = new URLSearchParams(location.search).has('escuro')
const raiz = document.getElementById('raiz')
raiz.className = 'moldura'
if (escuro) raiz.dataset.tema = 'escuro'
raiz.style.cssText = 'position:static;width:auto;height:auto;min-height:100vh;padding:16px;overflow:visible;background:var(--tela);color:var(--texto)'

const titulo = document.createElement('h1')
titulo.textContent = `Conferência das letras (${escuro ? 'escuro' : 'claro'})`
titulo.style.cssText = 'font-size:28px;margin:0 0 12px'
raiz.append(titulo)

// Antes e depois: só a Pixelify Sans (antes) e a fonte dos números na frente dela (o jogo de agora)
const comparacao = document.createElement('section')
comparacao.style.cssText = 'display:grid;grid-template-columns:6em 1fr;gap:6px 16px;align-items:baseline;margin-bottom:16px'
for (const [nome, familia] of [
  ['Antes', "'Pixelify Sans'"],
  ['Agora', "'Numeros do Jogo', 'Pixelify Sans'"],
]) {
  const rotulo = document.createElement('strong')
  rotulo.textContent = nome
  rotulo.style.cssText = 'font:14px system-ui'
  const linha = document.createElement('div')
  linha.style.cssText = `font-family:${familia};font-size:24px;font-weight:700;padding:4px 8px;border-radius:4px;background:var(--placa);color:var(--texto-da-placa)`
  linha.textContent = '0123456789 · Criar Conta · Bem-vindo · ABCDEFGHIJ · 25 de ouro'
  comparacao.append(rotulo, linha)
}
raiz.append(comparacao)

for (const tamanho of tamanhos) {
  const bloco = document.createElement('section')
  bloco.style.cssText = 'display:grid;grid-template-columns:4em 1fr 1fr;gap:4px 16px;align-items:baseline;margin-bottom:10px'
  const rotulo = document.createElement('span')
  rotulo.textContent = `${tamanho}px`
  rotulo.style.cssText = 'font:12px system-ui;opacity:.7'
  bloco.append(rotulo)
  for (const [fundo, peso] of [
    ['pergaminho', 400],
    ['placa', 700],
  ]) {
    const caixa = document.createElement('div')
    caixa.style.cssText = `font-size:${tamanho}px;font-weight:${peso};line-height:1.25;padding:4px 8px;border-radius:4px;${fundo === 'placa' ? 'background:var(--placa);color:var(--texto-da-placa)' : 'background:var(--painel)'}`
    caixa.innerHTML = (tamanho >= 40 ? amostras.slice(0, 4) : amostras).map((t) => `<div>${t}</div>`).join('')
    bloco.append(caixa)
  }
  raiz.append(bloco)
}
