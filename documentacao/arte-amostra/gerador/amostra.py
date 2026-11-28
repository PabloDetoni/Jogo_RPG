# Parte 17: amostra de pixel art para o Pablo aprovar (NÃO integrar). Desenha cada peça pixel a pixel com a paleta dos
# personagens dele (documentacao/arte-personagens), salva PNG, .atelie.json (formato do Ateliê) e prévia 8x, e monta a
# cena de prova (20 x 12 blocos de 32 px, com os 5 personagens no tamanho real), num print de 1366 x 768.
import base64
import json
import math
import os
import random
import sys

from PIL import Image

SAIDA = sys.argv[1]
PERSONAGENS = sys.argv[2]
os.makedirs(SAIDA, exist_ok=True)

# ---------- A paleta (tirada dos personagens do Pablo) ----------
CONTORNO = (32, 32, 40)
VERDE = [(43, 64, 51), (58, 83, 65), (73, 104, 79), (94, 126, 103), (120, 150, 125), (147, 173, 149)]
FOLHA = [(43, 64, 51), (53, 73, 61), (67, 92, 77), (91, 127, 95), (98, 138, 101), (120, 150, 125)]
MARROM = [(112, 72, 53), (141, 91, 67), (190, 133, 86), (199, 148, 103), (215, 165, 117)]
CINZA = [(76, 72, 70), (104, 99, 96), (132, 127, 123), (160, 154, 149), (192, 186, 180)]
AZUL = [(37, 54, 117), (51, 71, 135), (58, 84, 171), (74, 102, 183), (101, 128, 203), (133, 158, 221)]
VERMELHO = [(122, 19, 36), (170, 37, 55), (231, 65, 82)]
OURO = [(247, 197, 50), (253, 214, 68)]
CREME = (233, 230, 211)

paleta_nomeada = (
    [('contorno', 'Contorno', CONTORNO)]
    + [(f'verde{i}', f'Verde {i}', c) for i, c in enumerate(VERDE)]
    + [(f'folha{i}', f'Folha {i}', c) for i, c in enumerate(FOLHA)]
    + [(f'marrom{i}', f'Marrom {i}', c) for i, c in enumerate(MARROM)]
    + [(f'cinza{i}', f'Cinza {i}', c) for i, c in enumerate(CINZA)]
    + [(f'azul{i}', f'Azul {i}', c) for i, c in enumerate(AZUL)]
    + [(f'vermelho{i}', f'Vermelho {i}', c) for i, c in enumerate(VERMELHO)]
    + [(f'ouro{i}', f'Ouro {i}', c) for i, c in enumerate(OURO)]
    + [('creme', 'Creme', CREME)]
)


def nova(l, a):
    return Image.new('RGBA', (l, a), (0, 0, 0, 0))


def px(im, x, y, cor):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), cor + (255,) if len(cor) == 3 else cor)


def contornar(im, cor=CONTORNO):
    # o contorno escuro de 1 px em volta de tudo o que não é transparente (como nos personagens)
    l, a = im.size
    cheio = [[im.getpixel((x, y))[3] > 0 for x in range(l)] for y in range(a)]
    for y in range(a):
        for x in range(l):
            if cheio[y][x]:
                continue
            if any(0 <= x + dx < l and 0 <= y + dy < a and cheio[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                im.putpixel((x, y), cor + (255,))
    return im


def tom(rampa, luz):
    # luz de 0 a 1 vira um dos tons da rampa (2 a 3 tons por cor, em faixas)
    i = max(0, min(len(rampa) - 1, int(luz * len(rampa))))
    return rampa[i]


def salvar(nome, im, quadros=None):
    quadros = quadros or [im]
    im.save(os.path.join(SAIDA, f'{nome}.png'))
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(os.path.join(SAIDA, f'{nome}_previa-8x.png'))
    if len(quadros) > 1:
        folha = nova(im.width * len(quadros), im.height)
        for i, q in enumerate(quadros):
            folha.paste(q, (i * im.width, 0))
        folha.save(os.path.join(SAIDA, f'{nome}_quadros.png'))
        folha.resize((folha.width * 8, folha.height * 8), Image.NEAREST).save(os.path.join(SAIDA, f'{nome}_quadros_previa-8x.png'))
    documento = {
        'schemaVersion': '1.3',
        'encoding': 'rgba8-base64-v2',
        'document': {
            'schemaVersion': '1.3',
            'id': f'doc-amostra-{nome}',
            'name': nome,
            'width': im.width,
            'height': im.height,
            'format': 'rgba8',
            'colorSpace': 'srgb',
            'alphaMode': 'binary',
            'revision': 1,
            'palette': {'id': 'paleta-dos-personagens', 'colors': [{'id': i, 'name': n, 'rgba': list(c) + [255]} for i, n, c in paleta_nomeada], 'locked': False},
            'layers': [{'id': 'layer-0', 'name': 'Camada 1', 'visible': True, 'locked': False}],
            'frames': [{'id': f'frame-{i}', 'durationMs': 250, 'cels': {'layer-0': base64.b64encode(q.tobytes()).decode()}} for i, q in enumerate(quadros)],
            'anchor': {'x': im.width // 2, 'y': im.height},
            'history': {'past': [], 'future': []},
            'appliedBatches': [],
        },
    }
    with open(os.path.join(SAIDA, f'{nome}.atelie.json'), 'w', encoding='utf-8') as f:
        json.dump(documento, f, ensure_ascii=False)


# ---------- Blocos 32 x 32 ----------
def grama(semente):
    r = random.Random(semente)
    im = nova(32, 32)
    for y in range(32):
        for x in range(32):
            px(im, x, y, VERDE[2])
    # manchas mais escuras e mais claras, e tufos de 2 px (lâminas)
    for _ in range(3):
        cx, cy, raio = r.randrange(32), r.randrange(32), r.randint(3, 6)
        for y in range(cy - raio, cy + raio):
            for x in range(cx - raio, cx + raio):
                if (x - cx) ** 2 + (y - cy) ** 2 < raio * raio and r.random() < 0.8:
                    px(im, x % 32, y % 32, VERDE[1] if semente % 2 else VERDE[3])
    for _ in range(5 + semente * 2):
        x, y = r.randrange(32), r.randrange(1, 32)
        px(im, x, y, VERDE[4])
        px(im, x, (y - 1) % 32, VERDE[3])
        if r.random() < 0.4:
            px(im, (x + 1) % 32, y, VERDE[0])
    if semente == 3:  # a terceira tem florzinhas
        for _ in range(2):
            x, y = r.randrange(1, 31), r.randrange(1, 31)
            cor = r.choice([OURO[1], CREME, VERMELHO[2]])
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                px(im, x + dx, y + dy, cor if (dx, dy) != (0, 0) else OURO[0])
    return im


def terra():
    r = random.Random(7)
    im = nova(32, 32)
    for y in range(32):
        for x in range(32):
            px(im, x, y, MARROM[2] if r.random() < 0.85 else MARROM[3])
    for _ in range(10):
        x, y = r.randrange(32), r.randrange(32)
        px(im, x, y, MARROM[1])
        px(im, (x + 1) % 32, y, MARROM[1])
    for _ in range(5):  # pedrinhas
        x, y = r.randrange(1, 31), r.randrange(1, 31)
        px(im, x, y, CINZA[3])
        px(im, x + 1, y, CINZA[2])
        px(im, x, y + 1, CINZA[1])
    return im


def agua(quadro):
    im = nova(32, 32)
    for y in range(32):
        for x in range(32):
            px(im, x, y, AZUL[1] if (y // 8) % 2 else AZUL[2])
    # ondinhas que andam um pouco a cada quadro
    for linha in range(4):
        y = linha * 8 + 3
        for x in range(32):
            onda = int(1.5 * math.sin((x + quadro * 4 + linha * 5) / 4))
            if (x + quadro * 3 + linha * 7) % 11 < 6:
                px(im, x, y + onda, AZUL[4])
                if (x + quadro * 3) % 11 < 2:
                    px(im, x, y + onda - 1, AZUL[5])
    return im


def beira(quadro=0):
    # a beira d'água: grama em cima, a barranca de terra e a água embaixo
    im = agua(quadro)
    g = grama(1)
    for y in range(12):
        for x in range(32):
            im.putpixel((x, y), g.getpixel((x, y)))
    for x in range(32):
        borda = 12 + (1 if (x // 5) % 2 else 0)
        px(im, x, borda - 1, VERDE[1])
        px(im, x, borda, MARROM[1])
        px(im, x, borda + 1, MARROM[0])
        px(im, x, borda + 2, CONTORNO)
        if x % 7 == 3:
            px(im, x, borda + 4, AZUL[5])
    return im


# ---------- Objetos ----------
def arvore_redonda():
    im = nova(64, 64)
    # tronco
    for y in range(40, 61):
        for x in range(27, 37):
            luz = (x - 27) / 10
            px(im, x, y, MARROM[0] if luz > 0.7 else MARROM[1] if luz > 0.3 else MARROM[2])
    for x in range(24, 40):
        px(im, x, 60, MARROM[0])
    # copa: três círculos, com luz vindo de cima à esquerda (3 tons)
    for cx, cy, raio in ((32, 24, 20), (20, 32, 13), (44, 32, 13)):
        for y in range(cy - raio, cy + raio + 1):
            for x in range(cx - raio, cx + raio + 1):
                d = (x - cx) ** 2 + (y - cy) ** 2
                if d <= raio * raio:
                    luz = 1 - ((x - (cx - raio * 0.5)) ** 2 + (y - (cy - raio * 0.6)) ** 2) ** 0.5 / (raio * 1.9)
                    px(im, x, y, FOLHA[1] if luz < 0.35 else FOLHA[3] if luz < 0.7 else FOLHA[4])
    r = random.Random(3)
    for _ in range(26):  # folhinhas soltas, para não ficar liso
        x, y = r.randrange(16, 50), r.randrange(8, 44)
        if im.getpixel((x, y))[3]:
            px(im, x, y, FOLHA[5] if y < 26 else FOLHA[2])
    return contornar(im)


def arvore_alta():
    im = nova(64, 96)
    for y in range(74, 93):
        for x in range(28, 36):
            px(im, x, y, MARROM[0] if x > 32 else MARROM[1])
    # pinheiro em quatro andares, cada um um triângulo com luz à esquerda
    for andar, (topo, base, meia) in enumerate(((4, 30, 12), (18, 46, 18), (32, 62, 24), (46, 78, 29))):
        for y in range(topo, base):
            largura = int(meia * (y - topo) / (base - topo)) + 1
            for x in range(32 - largura, 32 + largura):
                rel = (x - (32 - largura)) / (2 * largura)
                cor = FOLHA[4] if rel < 0.3 else FOLHA[3] if rel < 0.65 else FOLHA[1]
                if y > base - 3:
                    cor = FOLHA[1]
                px(im, x, y, cor)
    return contornar(im)


def pedra(semente, raio_x, raio_y):
    im = nova(32, 32)
    r = random.Random(semente)
    cx, cy = 16, 32 - raio_y - 2
    for y in range(32):
        for x in range(32):
            nx, ny = (x - cx) / raio_x, (y - cy) / raio_y
            if nx * nx + ny * ny <= 1 + r.uniform(-0.05, 0.05):
                luz = 1 - ((x - (cx - raio_x * 0.45)) ** 2 + (y - (cy - raio_y * 0.5)) ** 2) ** 0.5 / (max(raio_x, raio_y) * 1.6)
                px(im, x, y, CINZA[1] if luz < 0.3 else CINZA[2] if luz < 0.62 else CINZA[3])
    for _ in range(3):  # rachadinhas
        x, y = r.randrange(cx - raio_x // 2, cx + raio_x // 2), r.randrange(cy - raio_y // 2, cy + raio_y // 2)
        px(im, x, y, CINZA[0])
        px(im, x + 1, y + 1, CINZA[0])
    if semente == 3:  # musgo
        for x in range(cx - raio_x + 2, cx):
            px(im, x, cy - raio_y + 2 + abs(x - cx) // 3, VERDE[3])
    return contornar(im)


def arbusto(com_frutinhas):
    im = nova(32, 32)
    for cx, cy, raio in ((10, 20, 8), (22, 20, 8), (16, 15, 9)):
        for y in range(cy - raio, cy + raio + 1):
            for x in range(cx - raio, cx + raio + 1):
                if (x - cx) ** 2 + (y - cy) ** 2 <= raio * raio and y < 29:
                    luz = 1 - ((x - (cx - 3)) ** 2 + (y - (cy - 4)) ** 2) ** 0.5 / (raio * 1.8)
                    px(im, x, y, FOLHA[1] if luz < 0.35 else FOLHA[3] if luz < 0.7 else FOLHA[4])
    if com_frutinhas:
        for x, y in ((9, 18), (15, 12), (21, 17), (12, 23), (24, 23)):
            px(im, x, y, VERMELHO[2])
            px(im, x + 1, y, VERMELHO[1])
            px(im, x, y + 1, VERMELHO[0])
    return contornar(im)


def tronco_caido():
    im = nova(64, 32)
    for y in range(14, 28):
        for x in range(6, 56):
            rel = (y - 14) / 14
            px(im, x, y, MARROM[3] if rel < 0.25 else MARROM[2] if rel < 0.6 else MARROM[1])
    for x in range(10, 54, 7):  # casca
        for y in range(16, 26, 3):
            px(im, x, y, MARROM[0])
    # a ponta cortada, com os anéis
    for y in range(14, 28):
        for x in range(52, 60):
            d = ((x - 56) / 4) ** 2 + ((y - 21) / 7) ** 2
            if d <= 1:
                px(im, x, y, MARROM[4] if d > 0.55 else MARROM[3] if d > 0.2 else MARROM[1])
    for x in range(18, 24):  # um cogumelo e musgo
        px(im, x, 13, VERDE[3])
    px(im, 40, 12, VERMELHO[2])
    px(im, 41, 12, VERMELHO[2])
    px(im, 40, 13, CREME)
    return contornar(im)


def ponte():
    im = nova(96, 32)
    for x in range(2, 94):
        tabua = (x - 2) // 6
        for y in range(10, 24):
            cor = MARROM[2] if tabua % 2 else MARROM[3]
            if (x - 2) % 6 == 0:
                cor = MARROM[0]
            if y in (10, 23):
                cor = MARROM[1]
            px(im, x, y, cor)
        if x % 3 == 0:
            px(im, x, 14 + (tabua % 3), MARROM[1])  # veios
    for x in range(2, 94):  # o corrimão de corda
        px(im, x, 7, MARROM[1])
        px(im, x, 26, MARROM[1])
    for x in range(4, 94, 18):  # os postes
        for y in range(4, 29):
            px(im, x, y, MARROM[0])
            px(im, x + 1, y, MARROM[1])
    return contornar(im)


# ---------- Gera tudo ----------
pecas = {}
for i in (1, 2, 3):
    pecas[f'bloco-grama-{i}'] = grama(i)
pecas['bloco-terra-trilha'] = terra()
quadros_agua = [agua(q) for q in range(3)]
quadros_beira = [beira(q) for q in range(3)]
pecas['arvore-redonda-64x64'] = arvore_redonda()
pecas['arvore-alta-64x96'] = arvore_alta()
pecas['pedra-1'] = pedra(1, 7, 5)
pecas['pedra-2'] = pedra(2, 11, 8)
pecas['pedra-3-com-musgo'] = pedra(3, 13, 10)
pecas['arbusto'] = arbusto(False)
pecas['arbusto-com-frutinhas'] = arbusto(True)
pecas['tronco-caido-64x32'] = tronco_caido()
pecas['ponte-96x32'] = ponte()
for nome, im in pecas.items():
    salvar(nome, im)
salvar('bloco-agua-animada', quadros_agua[0], quadros_agua)
salvar('bloco-beira-dagua', quadros_beira[0], quadros_beira)

# ---------- A cena de prova: 20 x 12 blocos de 32 px ----------
L, A = 20, 12
cena = nova(L * 32, A * 32)
r = random.Random(11)
rio = {(x, y) for x in range(L) for y in (7, 8)}
trilha = {(x, 5) for x in range(0, 9)} | {(8, y) for y in range(5, 10)} | {(x, 9) for x in range(8, L)} | {(x, 6) for x in range(4, 9)}
for y in range(A):
    for x in range(L):
        if (x, y) in rio:
            bloco = quadros_beira[0] if y == 7 else quadros_beira[0].transpose(Image.FLIP_TOP_BOTTOM)
        elif (x, y) in trilha:
            bloco = pecas['bloco-terra-trilha']
        else:
            bloco = pecas[f'bloco-grama-{r.choice([1, 1, 1, 2, 2, 2, 3])}']
        cena.paste(bloco, (x * 32, y * 32))
# a ponte sobre o rio, em cima da trilha
cena.alpha_composite(pecas['ponte-96x32'], (7 * 32 - 32, 7 * 32 + 16))


def por(nome_ou_im, x, y):
    im = pecas[nome_ou_im] if isinstance(nome_ou_im, str) else nome_ou_im
    cena.alpha_composite(im, (x, y))


por('arvore-alta-64x96', 6, 0)
por('arvore-redonda-64x64', 72, 8)
por('arvore-alta-64x96', 520, -8)
por('arvore-redonda-64x64', 576, 40)
por('arvore-redonda-64x64', 300, 300)
por('arvore-alta-64x96', 560, 280)
por('pedra-3-com-musgo', 160, 40)
por('pedra-1', 420, 120)
por('pedra-2', 470, 300)
por('arbusto', 380, 20)
por('arbusto-com-frutinhas', 120, 290)
por('arbusto', 30, 300)
por('tronco-caido-64x32', 330, 130)
# os 5 personagens do Pablo, no tamanho real (32 x 32), na trilha
for i, nome in enumerate(['guerreiro', 'mago', 'tanque', 'sacerdote', 'arqueiro']):
    p = Image.open(os.path.join(PERSONAGENS, f'{nome}.png')).convert('RGBA')
    cena.alpha_composite(p, (8 + i * 40, 5 * 32 - 14))
cena.save(os.path.join(SAIDA, 'cena-de-prova-640x384.png'))

# o "print" em 1366 x 768: a cena com cada pixel do jogo em 2 x 2 (a escala única), no meio
prova = Image.new('RGBA', (1366, 768), (11, 17, 36, 255))
grande = cena.resize((cena.width * 2, cena.height * 2), Image.NEAREST)
prova.alpha_composite(grande, ((1366 - grande.width) // 2, 0))
prova.save(os.path.join(SAIDA, 'cena-de-prova-1366x768.png'))
print('ok', len(pecas) + 2, 'peças')
