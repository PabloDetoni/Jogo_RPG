"""Parte 69: a folha de peças dos minijogos (Fazenda, Lago e Mina) com as peças da Floresta do ChatGPT.

Junta numa imagem só as peças de documentacao/arte-chatgpt/floresta/pecas/ que os minijogos usam (a grama, a terra
arada, a água, as cercas, as plantas, os juncos, as pedras, a boca da caverna, a fogueira, os caixotes e os barris) e
escreve o mapa de cada uma (x, y, largura e altura) num JSON. O canvas de cada minijogo desenha as peças dessa folha
(telas/partida/pecasDosMinijogos.js), em escala inteira e sem suavizar.

Uso (na pasta programacao/): python scripts/montarArteDosMinijogos.py [pasta de saída]
Saída padrão: src/assets/arte/minijogos/ (pecas-dos-minijogos.png e pecas-dos-minijogos.json)
"""
import json
import os
import sys

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PECAS = os.path.join(RAIZ, '..', 'documentacao', 'arte-chatgpt', 'floresta', 'pecas')
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'src', 'assets', 'arte', 'minijogos')

# As folhas e as linhas que entram (todas as colunas de cada linha)
FOLHAS = {
    '01a': [1, 2, 3, 4, 5],  # a grama e os tufos
    '02a': [1, 2, 3, 4, 5, 6],  # a terra, a trilha, a lama e o pedregulho
    '03a': [1, 2, 3, 4, 5, 6],  # a água rasa e a funda
    '07a': [1, 2, 3],  # os arbustos (com frutos, na fileira 2)
    '07e': [1, 2, 3, 4],  # os juncos e as taboas da margem
    '08b': [1, 2, 3],  # as ervas (as mudas e as plantas da horta)
    '09a': [1, 2, 3, 4, 5],  # as pedras
    '10b': [1, 2, 3, 4],  # as cercas e os postes
    '13a': [2, 4, 5, 6, 7],  # a fogueira, os caixotes e os barris
    '16b': [1],  # a boca da caverna (a entrada da mina)
}


def main():
    pecas = []
    for folha, linhas in FOLHAS.items():
        for linha in linhas:
            for coluna in (1, 2, 3):
                nome = f'{folha}-L{linha:02d}-C{coluna:02d}'
                caminho = os.path.join(PECAS, folha, nome + '.png')
                if os.path.exists(caminho):
                    pecas.append((nome, Image.open(caminho).convert('RGBA')))
    # prateleiras: as mais altas primeiro, 2 px de folga entre as peças (sem sangrar uma na outra)
    pecas.sort(key=lambda p: (-p[1].height, -p[1].width))
    largura = 512
    x = y = altura_da_prateleira = 0
    lugares = {}
    for nome, imagem in pecas:
        if x + imagem.width > largura:
            x = 0
            y += altura_da_prateleira + 2
            altura_da_prateleira = 0
        lugares[nome] = (x, y, imagem.width, imagem.height)
        x += imagem.width + 2
        altura_da_prateleira = max(altura_da_prateleira, imagem.height)
    altura = y + altura_da_prateleira
    folha = Image.new('RGBA', (largura, altura), (0, 0, 0, 0))
    for nome, imagem in pecas:
        px, py, _, _ = lugares[nome]
        folha.alpha_composite(imagem, (px, py))
    os.makedirs(SAIDA, exist_ok=True)
    folha.save(os.path.join(SAIDA, 'pecas-dos-minijogos.png'), optimize=True)
    with open(os.path.join(SAIDA, 'pecas-dos-minijogos.json'), 'w', encoding='utf-8') as arquivo:
        json.dump({nome: list(lugar) for nome, lugar in sorted(lugares.items())}, arquivo, separators=(',', ':'))
    # os ladrilhos do fundo da tela de cada minijogo (2 × 2 peças, em dobro: 128 × 128), para o CSS repetir
    for jogo, nomes in {'fazenda': ['01a-L01-C01', '01a-L01-C02', '01a-L02-C01', '01a-L01-C01'], 'mina': ['02a-L04-C01', '02a-L04-C02', '02a-L04-C03', '02a-L04-C01'], 'lago': ['03a-L04-C01', '03a-L04-C02', '03a-L04-C03', '03a-L04-C01']}.items():
        ladrilho = Image.new('RGBA', (64, 64))
        for i, nome in enumerate(nomes):
            ladrilho.alpha_composite(dict(pecas)[nome], ((i % 2) * 32, (i // 2) * 32))
        ladrilho.resize((128, 128), Image.NEAREST).save(os.path.join(SAIDA, f'fundo-{jogo}.png'), optimize=True)
    print(f'{len(pecas)} pecas em {largura} x {altura}: {SAIDA}')


if __name__ == '__main__':
    main()
